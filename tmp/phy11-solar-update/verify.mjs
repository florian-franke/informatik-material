import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.CODEX_PRESENTATION_NODE_MODULES + '/playwright/index.mjs').href);
import { createRequire } from 'node:module';
const require = createRequire(process.env.CODEX_PRESENTATION_NODE_MODULES + '/package.json');
const sharp = require('sharp');

const manifest = JSON.parse(await fs.readFile('presentations/modules/phy11-kreisbewegungen/presentation.json', 'utf8'));
const output = 'tmp/phy11-solar-update';
const url = pathToFileURL(`${process.cwd()}/phy11/1-Kreisbewegungen/phy11-kreisbewegungen.html`).href;
const root = '../unterricht/';
const index = await fs.readFile(`${root}faecher/physik/klasse-11/index.html`, 'utf8');
for (const match of index.matchAll(/href="((?:1-Kreisbewegungen|2-Photovoltaik)\/aufgabe\d+\.html)"/g)) {
  assert.ok(Object.values(manifest.resources).some(r => r.websitePath === `faecher/physik/klasse-11/${match[1]}`), `Aufgabe fehlt: ${match[1]}`);
}
for (const r of Object.values(manifest.resources)) {
  const source = await fs.readFile(root + r.websitePath, 'utf8');
  const code = source.match(/unlockSolution\(event, '([^']+)'/);
  if (r.websitePath.endsWith('/aufgabe8.html')) {
    assert.equal(r.teacherCode, 'R6QW-D8H3');
    assert.equal(code?.[1], 'R4VP-DNH6');
    assert.ok(r.codeLabel.includes('vorgemerkt'));
    const registry = await fs.readFile('tmp/phy11-update/lehrercodes-dekodierung.tex', 'utf8');
    assert.ok(registry.includes(r.teacherCode));
    const notes = manifest.slides.find(s => s.resources.includes('aufgabe8')).notes;
    assert.ok(notes.includes(r.teacherCode) && notes.includes(code[1]));
  } else {
    assert.equal(r.teacherCode, code?.[1], `Code: ${r.websitePath}`);
  }
}
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
try {
  const context = await browser.newContext();
  await context.route(/^https?:/, route => route.abort());
  const page = await context.newPage();
  const errors=[]; page.on('pageerror', error => errors.push(error.message));
  const states=manifest.slides.flatMap((s,i) => manifest.resources[s.resources[0]].teacherCode ? [[i,0],[i,1]] : [[i,0]]);
  assert.equal(states.length,23);
  const images=[];
  for(const [width,height] of [[1280,720],[960,540],[1920,1080]]) {
    await page.setViewportSize({width,height});
    for(const [i,step] of states) {
      await page.goto(`${url}#folie-${i+1}-schritt-${step}`);
      const problems=await page.locator('.slide.active').evaluate(slide=>{
        const box=slide.getBoundingClientRect();
        const elements=[...slide.querySelectorAll('header,.resource-link,.qr-link,.module-instruction,.code')].filter(e=>getComputedStyle(e).visibility!=='hidden');
        const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom}};
        const entries=elements.map(e=>({name:e.className||e.tagName,box:rect(e)}));
        const problems=[];
        for(const e of entries) if(e.box.x<box.x-1||e.box.y<box.y-1||e.box.right>box.right+1||e.box.bottom>box.bottom+1) problems.push(`Außerhalb: ${e.name}`);
        for(let a=0;a<entries.length;a++) for(let b=a+1;b<entries.length;b++) {
          const x=entries[a].box,y=entries[b].box;
          if(x.x<y.right-1&&x.right>y.x+1&&x.y<y.bottom-1&&x.bottom>y.y+1) problems.push(`Überlappung: ${entries[a].name}/${entries[b].name}`);
        }
        const range=document.createRange();range.selectNodeContents(slide.querySelector('header'));
        if(range.getBoundingClientRect().right>document.querySelector('#deck > nav').getBoundingClientRect().left) problems.push('Titel überlappt Navigation');
        return problems;
      });
      assert.deepEqual(problems,[],`Folie ${i+1}/${step}, ${width}`);
      if(width===1280) {const name=`${output}/${String(i+1).padStart(2,'0')}-${step}.png`;await page.screenshot({path:name});images.push(name);}
    }
  }
  await page.setViewportSize({width:1280,height:720});
  await page.goto(url);
  const state=()=>page.evaluate(()=>[Number(document.querySelector('.slide.active').id.replace('folie-',''))-1,document.querySelectorAll('.slide.active .code.revealed').length]);
  for(let n=0;n<states.length;n++){assert.deepEqual(await state(),states[n]);if(n<states.length-1)await page.keyboard.press('ArrowRight');}
  assert.equal(await page.locator('#next').isDisabled(),true);
  for(let n=states.length-1;n>=0;n--){assert.deepEqual(await state(),states[n]);if(n)await page.keyboard.press('ArrowLeft');}
  assert.equal(await page.locator('#previous').isDisabled(),true);
  await page.goto(`${url}#folie-13-schritt-0`);
  const popup=context.waitForEvent('page'); await page.click('#open-presenter'); const presenter=await popup;
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .code.revealed'));
  assert.equal(await presenter.locator('#presenter-next-stage .code-value').innerText(),'R6QW-D8H3');
  await presenter.click('#presenter-next');await page.waitForFunction(()=>location.hash==='#folie-13-schritt-1');
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage header')?.textContent.includes('Photovoltaik'));
  await presenter.click('#presenter-next');await page.waitForFunction(()=>location.hash==='#folie-14');
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage header')?.textContent.includes('Maximum Power Point'));
  await presenter.click('#presenter-next');await page.waitForFunction(()=>location.hash==='#folie-15');
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage')?.textContent.includes('Keine weitere Folie'));
  await presenter.click('#presenter-previous');await page.waitForFunction(()=>location.hash==='#folie-14');
  await presenter.click('#presenter-previous');await page.waitForFunction(()=>location.hash==='#folie-13-schritt-1');
  await presenter.close();assert.deepEqual(errors,[]);
  const tiles=await Promise.all(images.map(async(input,i)=>({input:await sharp(input).resize(384,216).toBuffer(),left:(i%4)*384,top:Math.floor(i/4)*216})));
  await sharp({create:{width:1536,height:Math.ceil(images.length/4)*216,channels:3,background:'#fff'}}).composite(tiles).png().toFile(`${output}/all-states.png`);
  console.log('Aufgabenabdeckung, 7 aktive Sicherungsblatt-Codes und ein vorgemerkter Code, 23 Zustände bei 3 Bildschirmgrößen, Offlinebetrieb, Vorwärts-/Rückwärtsnavigation und Referentenansicht geprüft.');
} finally {await browser.close();}
