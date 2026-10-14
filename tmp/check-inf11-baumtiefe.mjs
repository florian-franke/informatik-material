import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const deck=JSON.parse(await fs.readFile('presentations/modules/inf11-aufgabe-4-baumtiefe/presentation.json','utf8'));
const out='tmp/inf11-baumtiefe-check';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const context=await browser.newContext({viewport:{width:1280,height:720}});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const url=pathToFileURL(path.resolve(deck.outputHtml)).href;
await page.goto(url);
const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck>.slide')].findIndex(s=>s.classList.contains('active')),solved:document.querySelector('#deck>.slide.active').classList.contains('solved')}));
const issues=[];
try{
assert.equal(await page.locator('#deck>.slide').count(),12);assert.ok(await page.locator('#previous').isDisabled());
for(let i=0;i<12;i++){
 for(const solved of [false,true]){
  if(solved)await page.click('#next');assert.deepEqual(await state(),{index:i,solved});
  const s=deck.slides[i];
  for(const d of [1,2,3]){
   assert.equal((await page.locator(`.slide.active [data-result="errors-${d}"]`).innerText()).trim(),(s.errorsKnown>=d||solved&&s.errorReveal===d)?`${[3,1,0][d-1]} von 9`:'');
   assert.equal((await page.locator(`.slide.active [data-result="accuracy-${d}"]`).innerText()).trim(),(s.testKnown>=d||solved&&s.testReveal===d)?'4 von 5 = 80 %':'');
  }
  issues.push(...await page.locator('#deck>.slide.active').evaluate(slide=>{
   const boundary=slide.getBoundingClientRect();const visible=e=>getComputedStyle(e).visibility==='visible';const found=[];
   for(const e of [...slide.querySelectorAll('header,p,blockquote,table,th,td')].filter(visible)){
    const r=e.getBoundingClientRect();if(r.right>boundary.right+1||r.bottom>boundary.bottom+1||r.left<boundary.left-1||e.scrollWidth>e.clientWidth+2)found.push({text:e.textContent.trim(),type:'bounds'});
   }
   const blocks=[...slide.querySelectorAll('.prompt,.tree,.fish-data,.test-data,.results,.solution,blockquote')].filter(visible);
   for(let a=0;a<blocks.length;a++)for(let b=a+1;b<blocks.length;b++){
    const x=blocks[a].getBoundingClientRect(),y=blocks[b].getBoundingClientRect();if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top)found.push({type:'overlap',blocks:[blocks[a].className.baseVal??blocks[a].className,blocks[b].className.baseVal??blocks[b].className]});
   }return found.map(f=>({...f,slide:slide.id}));
  }));
  await page.screenshot({path:`${out}/${i+1}-${solved?'solution':'question'}.png`});
 }
 if(i<11)await page.click('#next');
}
assert.ok(await page.locator('#next').isDisabled());
for(let i=11;i>=0;i--){await page.click('#previous');assert.deepEqual(await state(),{index:i,solved:false});if(i>0){await page.click('#previous');assert.deepEqual(await state(),{index:i-1,solved:true});}}
await page.keyboard.press('ArrowRight');assert.deepEqual(await state(),{index:0,solved:true});await page.keyboard.press('PageDown');assert.equal((await state()).index,1);await page.keyboard.press('PageUp');assert.equal((await state()).index,0);await page.keyboard.press('Home');assert.equal((await state()).solved,false);
const popup=context.waitForEvent('page');await page.click('#open-presenter');const presenter=await popup;await presenter.waitForFunction(()=>document.querySelector('#presenter-status').value.includes('Folie 1 / 12'));
assert.equal(await presenter.locator('#presenter-current-stage .solution.revealed').count(),0);assert.equal(await presenter.locator('#presenter-next-stage .solution.revealed').count(),1);assert.ok((await presenter.locator('#presenter-notes').textContent()).includes('Testgenauigkeit'));
await presenter.click('#presenter-next');await page.waitForFunction(()=>document.querySelector('.slide.active').classList.contains('solved'));await presenter.waitForFunction(()=>document.querySelector('#presenter-current-stage .slide').classList.contains('solved'));
await presenter.screenshot({path:`${out}/presenter.png`});await presenter.click('#presenter-previous');await page.waitForFunction(()=>!document.querySelector('.slide.active').classList.contains('solved'));
await page.keyboard.press('End');await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .presenter-empty'));await presenter.close();
await page.goto(url+'#folie-4-schritt-1');assert.deepEqual(await state(),{index:3,solved:true});
await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:`${out}/depth3-large.png`});
console.log(JSON.stringify({slides:12,states:24,issues,browserErrors:errors,navigation:'passed',presenter:'passed',results:'passed'}));assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
}finally{await browser.close();}
