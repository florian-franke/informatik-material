import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const root=process.cwd(),out=path.join(root,'tmp/informatik-ausblick-check');
const {chromium}=await import('file:///C:/Users/Franke/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs');
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const context=await browser.newContext({viewport:{width:1440,height:810},offline:true,reducedMotion:'reduce'});
const page=await context.newPage(),errors=[],requests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
const url=pathToFileURL(path.join(root,'inf12/informatik-ausblick.html')).href;
const slides=JSON.parse(await fs.readFile(path.join(out,'slides.json'),'utf8'));
const states=slides.flatMap((s,index)=>Array.from({length:s.steps+1},(_,step)=>({index,step})));
const state=()=>page.locator('.slide.active').evaluate(s=>({index:Number(s.dataset.index),step:Number(s.dataset.step)}));
const issues=[];
await page.goto(url);
assert.equal(await page.locator('.slide').count(),17);
assert.equal(await page.locator('[data-kind="comparison"]').count(),2);
for(const [n,s] of states.entries()){
 assert.deepEqual(await state(),s);
 if(s.step===0){const actual=await page.locator('.slide.active [data-show]').evaluateAll(es=>Math.max(0,...es.map(e=>Number(e.dataset.show))));assert.equal(actual,slides[s.index].steps,'All declared reveal steps must exist');}
 const found=await page.locator('.slide.active').evaluate(slide=>{
  const issues=[],bounds=slide.getBoundingClientRect();
  const visible=e=>{const s=getComputedStyle(e);return s.visibility==='visible'&&s.display!=='none'&&Number(s.opacity)>0;};
  const elements=[...slide.querySelectorAll('svg text,h1,.caption,.hours,.chapter,.sources a,.sources p')].filter(visible);
  for(const e of elements){const b=e.getBoundingClientRect();if(b.left<bounds.left-1||b.right>bounds.right+1||b.top<bounds.top-1||b.bottom>bounds.bottom+1)issues.push({type:'outside',text:e.textContent,box:{left:b.left,right:b.right,top:b.top,bottom:b.bottom}});}
  const texts=elements.filter(e=>e.matches('svg text,h1,.hours,.chapter'));
  const caption=slide.querySelector('.caption').getBoundingClientRect();
  for(const e of slide.querySelectorAll('.sources p,.sources a'))if(e.getBoundingClientRect().bottom>caption.top-8)issues.push({type:'caption-overlap',text:e.textContent});
  const boundsOf=e=>{if(e instanceof SVGElement)return e.getBoundingClientRect();const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect();};
  for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){if(texts[i].textContent===texts[j].textContent)continue;const a=boundsOf(texts[i]),b=boundsOf(texts[j]);const iw=Math.min(a.right,b.right)-Math.max(a.left,b.left),ih=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(iw>2&&ih>Math.min(a.height,b.height)*.25)issues.push({type:'text-overlap',a:texts[i].textContent,b:texts[j].textContent});}
  for(const e of slide.querySelectorAll('[data-show]')){const expected=Number(e.dataset.show)<=Number(slide.dataset.step)&&(!e.hasAttribute('data-hide')||Number(slide.dataset.step)<Number(e.dataset.hide));if(visible(e)!==expected)issues.push({type:'reveal'});}
  return issues;
 });
 if(found.length)issues.push({state:s,issues:found});
 if(s.step===slides[s.index].steps)await page.screenshot({path:path.join(out,`slide-${String(s.index+1).padStart(2,'0')}.png`)});
 if(s.index===3)await page.screenshot({path:path.join(out,`list-${s.step}.png`)});
 if(n<states.length-1)await page.locator('#next').click();
}
assert.equal(await page.locator('#next').isDisabled(),true);
for(let n=states.length-2;n>=0;n--){await page.locator('#previous').click();assert.deepEqual(await state(),states[n]);}
assert.equal(await page.locator('#previous').isDisabled(),true);
// Keyboard navigation also works after a navigation button received focus.
await page.keyboard.press('ArrowRight');
assert.deepEqual(await state(),{index:0,step:1});
await page.keyboard.press('ArrowLeft');assert.deepEqual(await state(),states[0]);
await page.locator('.slide.active h1').click();assert.deepEqual(await state(),{index:0,step:1});
await page.locator('#notesButton').click();assert.equal(await page.locator('#notes').evaluate(e=>e.open),true);assert.deepEqual(await state(),{index:0,step:1});
await page.keyboard.press('Escape');await page.locator('#contentsButton').click();await page.locator('[data-jump="10"]').click();assert.deepEqual(await state(),{index:10,step:0});
for(const s of states){await page.goto(url+`#folie-${s.index+1}${s.step?'-schritt-'+s.step:''}`);assert.deepEqual(await state(),s);}
for(const size of [{width:960,height:540},{width:1920,height:1080},{width:1366,height:768}]){await page.setViewportSize(size);await page.goto(url+'#folie-9-schritt-3');const stage=await page.locator('#stage').boundingBox();assert.ok(stage.x>=-1&&stage.y>=-1&&stage.x+stage.width<=size.width+1&&stage.y+stage.height<=size.height+1);}
await page.emulateMedia({media:'print'});
assert.equal(await page.locator('.slide:visible').count(),17);
await page.pdf({path:path.join(out,'print-check.pdf'),preferCSSPageSize:true,printBackground:true});
const pdf=await fs.readFile(path.join(out,'print-check.pdf'));
assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,17,'Print output must have exactly 17 pages');
await page.emulateMedia({media:'screen'});
await page.setViewportSize({width:1440,height:1620});
const sheet='<!doctype html><html><head><style>body{margin:0;background:#dce4eb;display:grid;grid-template-columns:repeat(3,480px)}figure{margin:0;padding:6px;position:relative}img{width:468px;display:block}figcaption{font:14px Arial;text-align:center;padding:3px}</style></head><body>'+slides.map((s,i)=>`<figure><img src="slide-${String(i+1).padStart(2,'0')}.png"><figcaption>${i+1}. ${s.title}</figcaption></figure>`).join('')+'</body></html>';
await fs.writeFile(path.join(out,'contact-sheet.html'),sheet);
await page.goto(pathToFileURL(path.join(out,'contact-sheet.html')).href);await page.screenshot({path:path.join(out,'contact-sheet.png'),fullPage:true});
assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
await fs.writeFile(path.join(out,'issues.json'),JSON.stringify({states:states.length,issues,errors,requests},null,2));
console.log(JSON.stringify({states:states.length,issueStates:issues.length,issues,errors,requests},null,2));
await browser.close();
