import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const manifest=JSON.parse(await fs.readFile('presentations/modules/inf9-aufgabe-2-distinct-limit/presentation.json','utf8'));
const {chromium}=await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES,'playwright/index.mjs')).href);
const browser=await chromium.launch({headless:true,executablePath:process.env.CODEX_BROWSER_EXECUTABLE,timeout:20000});
const out=path.resolve('tmp/inf9-distinct-limit-check');
const url=pathToFileURL(path.resolve(manifest.outputHtml)).href;
const errors=[],issues=[];
const counts=[4,3,2,3,4,3];
const states=counts.flatMap((max,index)=>Array.from({length:max+1},(_,step)=>({index,step})));
assert.equal(states.length,25);
try {
 const context=await browser.newContext({viewport:{width:1280,height:720},offline:true});
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),step:Math.max(0,...[...document.querySelectorAll('#deck > .slide.active .revealed')].map(e=>Number(e.dataset.step))),counter:document.querySelector('#counter').value}));
 const expected=n=>({...states[n],counter:`${states[n].index+1} / 6`});
 const checkReveals=async(scope,i,step)=>{
  const reveals=scope.locator('.reveal-step');
  const maxStep = await reveals.evaluateAll(els => Math.max(...els.map(e => Number(e.dataset.step))));
  assert.equal(maxStep, counts[i]);
  assert.ok(await reveals.evaluateAll((els,step)=>els.every(e=>getComputedStyle(e).visibility===(Number(e.dataset.step)<=step?'visible':'hidden')),step));
  if(i===4){assert.equal(await scope.locator('table').count(),0);assert.equal(await scope.locator('.cloze-slot > .cloze-answer').count(),3);}
 };
 for(const [width,height] of [[1280,720],[960,540],[1920,1080]]){
  await page.setViewportSize({width,height});await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(),6);
  assert.ok(await page.locator('#previous').isDisabled());
  for(let n=0;n<states.length;n++){
   const {index:i,step}=states[n],slide=page.locator('#deck > .slide.active');
   assert.deepEqual(await state(),expected(n));
   assert.equal(await slide.locator('.question-prompt').textContent(),manifest.slides[i].question);
   await checkReveals(slide,i,step);
   const problems=await slide.evaluate(slide=>{
    const canvas=slide.getBoundingClientRect(),problems=[];
    const visible=e=>getComputedStyle(e).visibility==='visible'&&e.getClientRects().length;
    for(const e of slide.querySelectorAll('*')){
     if(!visible(e))continue;const r=e.getBoundingClientRect();
     if(r.left<canvas.left-1||r.right>canvas.right+1||r.top<canvas.top-1||r.bottom>canvas.bottom+1)problems.push(`overflow: ${e.className||e.tagName}`);
     if(e.clientWidth&&!e.children.length&&e.scrollWidth>e.clientWidth+2)problems.push(`text overflow: ${e.textContent}`);
    }
    const groups=[...slide.children].filter(e=>visible(e)&&e.matches('header,.question-text,.sql-context,.question-solution,.fill-table-wrap,.cloze-context'));
    for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){
     const x=groups[a].getBoundingClientRect(),y=groups[b].getBoundingClientRect();
     if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)problems.push(`overlap: ${groups[a].className} / ${groups[b].className}`);
    }return problems;
   });
   if(problems.length)issues.push({width,i,step,problems});
   if(width===1280)await page.screenshot({path:path.join(out,`${i+1}-step-${step}.png`)});
   if(n<states.length-1)await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  for(let n=states.length-2;n>=0;n--){await page.click('#previous');assert.deepEqual(await state(),expected(n));}
 }
 await page.setViewportSize({width:1280,height:720});
 for(const key of ['ArrowRight','PageDown','Space'])await page.keyboard.press(key);
 assert.deepEqual(await state(),expected(3));
 for(const key of ['ArrowLeft','PageUp'])await page.keyboard.press(key);
 assert.deepEqual(await state(),expected(1));await page.keyboard.press('Home');
 const popup=context.waitForEvent('page');await page.click('#open-presenter');const presenter=await popup;
 await presenter.waitForFunction(()=>document.querySelector('#presenter-status').value.includes('Folie 1 / 6'));
 for(let n=0;n<states.length;n++){
  const current=presenter.locator('#presenter-current-stage'),next=presenter.locator('#presenter-next-stage');
  assert.equal(await current.locator('header').textContent(),manifest.slides[states[n].index].title);
  await checkReveals(current,states[n].index,states[n].step);
  if(n===states.length-1){assert.equal(await next.locator('.presenter-empty').count(),1);assert.ok(await presenter.locator('#presenter-next').isDisabled());}
  else{
   const {index:i,step:s}=states[n+1];
   assert.equal(await next.locator('header').textContent(),manifest.slides[i].title);await checkReveals(next,i,s);
   await presenter.click('#presenter-next');
   await page.waitForFunction(expected=>location.hash===expected,`#folie-${i+1}${s?'-schritt-'+s:''}`);
   await presenter.waitForFunction(expected=>document.querySelector('#presenter-status').value===expected,`Folie ${i+1} / 6 · Frage ${s} / ${counts[i]}`);
  }
 }
 await presenter.click('#presenter-previous');await page.waitForFunction(()=>Math.max(0,...[...document.querySelectorAll('#deck > .slide.active .revealed')].map(e=>Number(e.dataset.step)))===2);await presenter.close();
 await page.keyboard.press('End');assert.deepEqual(await state(),expected(states.length-1));
 await page.goto(url+'#folie-3-schritt-1');assert.deepEqual(await state(),expected(states.findIndex(s=>s.index===2&&s.step===1)));
 assert.deepEqual(errors,[]);
 const report={slides:6,states:states.length,viewports:3,offline:true,navigation:'passed',presenter:'passed',hash:'passed',errors,issues};
 await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));assert.deepEqual(issues,[]);
}finally{await browser.close();}
