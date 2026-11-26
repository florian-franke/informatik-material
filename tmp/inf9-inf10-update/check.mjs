import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.cwd();
const id=process.argv[2],grade=Number(process.argv[3]);
const modules='C:/Users/Franke/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')).href);
const {default:sharp}=await import(pathToFileURL(path.join(modules,'sharp/dist/index.mjs')).href);
const deck=JSON.parse(await fs.readFile(`presentations/modules/${id}/presentation.json`,'utf8'));
const website=path.resolve(root,`../unterricht/faecher/informatik/klasse-${grade}`);
const index=await fs.readFile(path.join(website,'index.html'),'utf8');
const linked=[...index.matchAll(/class="module-button" href="([^"]+)"/g)].map(m=>m[1].split('#')[0]);
const actual=deck.slides.filter(s=>!s.resources[0].includes('quiz')&&!['datenbanken','programmierung'].includes(s.resources[0])).map(s=>deck.resources[s.resources[0]].websitePath.replace(`faecher/informatik/klasse-${grade}/`,''));
assert.deepEqual(actual,linked);
const codes=await fs.readFile('../unterricht/lehrercodes-dekodierung.tex','utf8');
const codeResources=Object.values(deck.resources).filter(r=>r.teacherCode);

for(const r of Object.values(deck.resources)){const html=await fs.readFile(path.resolve(root,'../unterricht',r.websitePath),'utf8');const found=[...new Set(html.match(/M[A-Z0-9]{3}-[A-Z0-9]{4}/g)??[])];assert.deepEqual(found,r.teacherCode?[r.teacherCode]:[],r.websitePath);}
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const url=pathToFileURL(path.join(root,deck.outputHtml)).href;
const out=`tmp/inf9-inf10-update/${id}`;await fs.mkdir(out,{recursive:true});
const states=deck.slides.flatMap((s,index)=>Array.from({length:deck.resources[s.resources[0]].teacherCode?2:1},(_,step)=>({index,step})));
const issues=[];const errors=[];const screenshots=[];
try{
  const context=await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck>.slide')].findIndex(s=>s.classList.contains('active')),step:document.querySelectorAll('#deck>.slide.active .reveal-step.revealed').length}));
  for(const viewport of [{width:1280,height:720},{width:1024,height:768},{width:1920,height:1080}]){
    await page.setViewportSize(viewport);await page.goto(url);
    for(let n=0;n<states.length;n++){
      assert.deepEqual(await state(),states[n]);
      const found=await page.locator('#deck>.slide.active').evaluate(s=>{
        const problems=[];const b=s.getBoundingClientRect();
        for(const e of s.querySelectorAll('header,.resource-link,.module-instruction,.code,.qr-link')){
          if(getComputedStyle(e).visibility==='hidden')continue;
          const r=e.getBoundingClientRect();
          if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollWidth>e.clientWidth+2)problems.push({text:e.textContent,type:'overflow'});
        }
        return problems;
      });
      issues.push(...found.map(p=>({...p,...states[n],viewport})));
      if(viewport.width===1280){
        const last=n===states.length-1||states[n+1].index!==states[n].index;
        if(last){const p=`${out}/slide-${String(states[n].index+1).padStart(2,'0')}.png`;await page.screenshot({path:p});screenshots.push(p);}
      }
      if(n<states.length-1)await page.keyboard.press('ArrowRight');
    }
    for(let n=states.length-2;n>=0;n--){await page.keyboard.press('ArrowLeft');assert.deepEqual(await state(),states[n]);}
  }
  await page.setViewportSize({width:1280,height:720});
  const index60=deck.slides.findIndex(s=>s.resources[0]===(grade===10?'aufgabe10':'programmierung-aufgabe1'));
  await page.goto(url+`#folie-${index60+1}`);
  const popup=context.waitForEvent('page');await page.click('#open-presenter');const presenter=await popup;
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .code.revealed'));
  assert.ok((await presenter.locator('#presenter-next-stage .code.revealed').textContent()).includes(deck.resources[deck.slides[index60].resources[0]].teacherCode));
  await presenter.click('#presenter-next');await page.waitForFunction(()=>document.querySelector('#deck>.slide.active .code.revealed'));
  assert.deepEqual(await state(),{index:index60,step:1});
  await page.reload();assert.deepEqual(await state(),{index:index60,step:1});
  await presenter.close();
  const qr=await page.evaluate(async()=>{
    if(!('BarcodeDetector' in window))return 'BarcodeDetector unavailable';
    const detector=new BarcodeDetector({formats:['qr_code']});
    return (await detector.detect(document.querySelector('#deck>.slide.active img'))).map(r=>r.rawValue);
  });
  if(Array.isArray(qr))assert.deepEqual(qr,[grade===10?'https://bycs.link/Inf-10':'https://bycs.link/Inf9']);
  assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
  for(let i=0;i<screenshots.length;i+=4){
    const batch=screenshots.slice(i,i+4);const images=await Promise.all(batch.map(async(p,j)=>({input:await sharp(p).resize(768,432).toBuffer(),left:(j%2)*768,top:Math.floor(j/2)*432})));
    await sharp({create:{width:1536,height:864,channels:3,background:'white'}}).composite(images).png().toFile(`${out}/contact-${i+1}.png`);
  }
  await fs.writeFile(`${out}/validation.json`,JSON.stringify({slides:deck.slides.length,tasks:linked.length,codes:codeResources.length,states:states.length,viewports:3,qr,issues,errors},null,2));
  console.log(JSON.stringify({slides:deck.slides.length,tasks:linked.length,codes:codeResources.length,states:states.length,qr,issues}));
}finally{await browser.close();}
