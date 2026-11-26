import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const out = path.resolve('tmp/inf9-update-20261030');
const manifest = JSON.parse(await fs.readFile('presentations/modules/inf9-tabellenkalkulation/presentation.json', 'utf8'));
const website = path.resolve('../unterricht');
const classPath = 'faecher/informatik/klasse-9/';
const source = await fs.readFile(path.join(website, classPath, 'index.html'), 'utf8');
const linked = [...source.matchAll(/class="module-button" href="([^"]+)"/g)].map(m => classPath + m[1]);
assert.deepEqual(manifest.slides.filter(s => !['datenbanken','programmierung'].includes(s.resources[0])).map(s => manifest.resources[s.resources[0]].websitePath), linked);
const keyCard = await fs.readFile(path.join(website, 'lehrercodes-dekodierung.tex'), 'utf8');
for (const r of Object.values(manifest.resources)) {
  const html = await fs.readFile(path.join(website, r.websitePath), 'utf8');
  const codes = [...new Set([...html.matchAll(/unlockSolution\(event,\s*'([A-Z0-9]{4}-[A-Z0-9]{4})'/g)].map(m => m[1]))];
  assert.deepEqual(codes, r.teacherCode ? [r.teacherCode] : [], r.websitePath);
  if (r.teacherCode) assert.ok(keyCard.includes(r.teacherCode), r.websitePath);
}
const {chromium} = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'playwright/index.mjs')).href);
const {default:sharp} = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'sharp/dist/index.mjs')).href);
const browser = await chromium.launch({headless:true, executablePath:process.env.CODEX_BROWSER_EXECUTABLE});
const before = process.argv.includes('--before');
const url = pathToFileURL(path.resolve(before ? 'tmp/inf9-update-20261030/before.html' : manifest.outputHtml)).href;
const states = manifest.slides.flatMap((s,index) => Array.from({length:manifest.resources[s.resources[0]].teacherCode ? 2 : 1}, (_,step) => ({index,step})));
const errors = [], issues = [], screenshots = [];
try {
  const context = await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  const state = () => page.evaluate(() => ({index:[...document.querySelectorAll('#deck>.slide')].findIndex(e=>e.classList.contains('active')),step:document.querySelectorAll('#deck>.slide.active .reveal-step.revealed').length}));
  for (const [width,height] of before ? [[1280,720]] : [[1280,720],[960,540],[1920,1080]]) {
    await page.setViewportSize({width,height});
    await page.goto(url);
    assert.ok(await page.locator('#previous').isDisabled());
    for (let n=0;n<states.length;n++) {
      assert.deepEqual(await state(), states[n]);
      const slide = page.locator('#deck>.slide.active');
      const resource = manifest.resources[manifest.slides[states[n].index].resources[0]];
      if (!before) assert.equal(await slide.locator('header').textContent(), manifest.slides[states[n].index].title);
      assert.equal(await slide.locator('.resource-link').getAttribute('href'), resource.url);
      assert.equal(await slide.locator('.qr-link').getAttribute('href'), resource.url);
      assert.ok(await slide.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0));
      if (resource.teacherCode) {
        assert.ok((await slide.locator('.code').textContent()).includes(resource.teacherCode));
        assert.equal(await slide.locator('.code').evaluate(e=>getComputedStyle(e).visibility), states[n].step ? 'visible' : 'hidden');
      }
      const geometry = await slide.evaluate(s => {
        const b=s.getBoundingClientRect(), issues=[];
        const elements=[...s.querySelectorAll('header,.resource-link,.module-instruction,.code,.qr-link')].filter(e=>getComputedStyle(e).visibility!=='hidden');
        for (const e of elements) {
          const r=e.getBoundingClientRect();
          if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollWidth>e.clientWidth+2) issues.push('overflow: '+e.className);
        }
        const blocks=elements.filter(e=>e.tagName!=='HEADER');
        for(let a=0;a<blocks.length;a++)for(let c=a+1;c<blocks.length;c++) {
          const x=blocks[a].getBoundingClientRect(),y=blocks[c].getBoundingClientRect();
          if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2) issues.push('overlap: '+blocks[a].className+' / '+blocks[c].className);
        }
        return issues;
      });
      issues.push(...geometry.map(issue=>({width,...states[n],issue})));
      if(width===1280) {
        const file=path.join(out,`${before?'before':'after'}-${String(states[n].index+1).padStart(2,'0')}-${states[n].step}.png`);
        await page.screenshot({path:file});screenshots.push(file);
      }
      if(n<states.length-1)await page.click('#next');
    }
    assert.ok(await page.locator('#next').isDisabled());
    for(let n=states.length-2;n>=0;n--){await page.click('#previous');assert.deepEqual(await state(),states[n]);}
  }
  if(!before) {
    await page.setViewportSize({width:1280,height:720});
    await page.keyboard.press('End');assert.deepEqual(await state(),states.at(-1));
    await page.keyboard.press('Home');assert.deepEqual(await state(),states[0]);
    await page.keyboard.press('Space');assert.deepEqual(await state(),states[1]);
    await page.keyboard.press('PageUp');assert.deepEqual(await state(),states[0]);
    await page.keyboard.press('PageDown');assert.deepEqual(await state(),states[1]);
    await page.goto(url+'#folie-15-schritt-1');assert.deepEqual(await state(),{index:14,step:1});
    await page.reload();assert.deepEqual(await state(),{index:14,step:1});
    await page.keyboard.press('Home');
    const popup=context.waitForEvent('page');await page.click('#open-presenter');const presenter=await popup;
    for(let n=0;n<states.length;n++) {
      const current=states[n],next=states[n+1];
      await presenter.waitForFunction(expected=>document.querySelector('#presenter-status')?.value.startsWith(`Folie ${expected.index+1} / 19 · Lehrercodes ${expected.step} /`),current);
      assert.equal(await presenter.locator('#presenter-current-stage header').textContent(),manifest.slides[current.index].title);
      assert.equal(await presenter.locator('#presenter-current-stage .code.revealed').count(),current.step);
      if(next) {
        assert.equal(await presenter.locator('#presenter-next-stage header').textContent(),manifest.slides[next.index].title);
        assert.equal(await presenter.locator('#presenter-next-stage .code.revealed').count(),next.step);
        await presenter.click('#presenter-next');
        await page.waitForFunction(expected=>location.hash===expected,`#folie-${next.index+1}${next.step?'-schritt-'+next.step:''}`);
      } else assert.equal(await presenter.locator('#presenter-next-stage .presenter-empty').count(),1);
    }
    await presenter.click('#presenter-previous');await page.waitForFunction(()=>location.hash==='#folie-19');
    await presenter.close();
    assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
  }
  for(let i=0;i<screenshots.length;i+=6){
    const batch=screenshots.slice(i,i+6);
    const composite=await Promise.all(batch.map(async(file,j)=>({input:await sharp(file).resize(640,360).toBuffer(),left:(j%2)*640,top:Math.floor(j/2)*360})));
    await sharp({create:{width:1280,height:Math.ceil(batch.length/2)*360,channels:3,background:'white'}}).composite(composite).png().toFile(path.join(out,`${before?'before':'after'}-contact-${i+1}.png`));
  }
  const report={slides:manifest.slides.length,tasks:linked.length,codes:Object.values(manifest.resources).filter(r=>r.teacherCode).length,states:states.length,offline:true,errors,issues};
  await fs.writeFile(path.join(out,`${before?'before':'after'}-report.json`),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
} finally {await browser.close();}
