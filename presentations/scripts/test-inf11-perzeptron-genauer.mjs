import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'presentations/modules/inf11-aufgabe-5-2-perzeptron-genauer');
const deck=JSON.parse(await fs.readFile(path.join(dir,'presentation.json'),'utf8'));
const {chromium}=await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES,'playwright/index.mjs')).href);
const browser=await chromium.launch({headless:true,executablePath:process.env.CODEX_BROWSER_EXECUTABLE});
const context=await browser.newContext({viewport:{width:1280,height:720},offline:true});
const page=await context.newPage();
const out=path.join(root,'tmp/inf11-perzeptron-genauer-check');await fs.mkdir(out,{recursive:true});
const errors=[],issues=[];let states=0;
const count=deck.slides.length;
const total=s=>s.solution.progressive?s.solution.items.length:s.tableReveal==='rows'?s.rows.length:1;
const expectedStates=deck.slides.flatMap((s,index)=>Array.from({length:total(s)+1},(_,step)=>({index,step})));
async function reveals(scope,step){
  for(const el of await scope.locator('.reveal-step').all())assert.equal(await el.evaluate(e=>getComputedStyle(e).visibility==='visible'),Number(await el.getAttribute('data-step'))<=step);
}
page.on('pageerror',e=>errors.push(e.message));
const url=pathToFileURL(path.join(root,deck.outputHtml)).href;
const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck>.slide')].findIndex(s=>s.classList.contains('active')),step:Number(document.querySelector('#deck>.slide.active').dataset.revealed)}));
async function layout(){return page.locator('#deck>.slide.active').evaluate(s=>{
  const issues=[],b=s.getBoundingClientRect();
  for(const e of s.querySelectorAll('.prompt,.context-text,.solution p,.solution li,.caution,th,td,svg text')){
    if(getComputedStyle(e).visibility!=='visible')continue;
    const r=e.getBoundingClientRect();
    if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1)issues.push({slide:s.id,type:'outside',text:e.textContent});
    if(e instanceof HTMLElement&&e.scrollWidth>e.clientWidth+2)issues.push({slide:s.id,type:'overflow',text:e.textContent});
  }
  const prompt=s.querySelector('.prompt').getBoundingClientRect(),content=s.querySelector('.content').getBoundingClientRect();
  if(prompt.bottom>content.top)issues.push({slide:s.id,type:'prompt overlap'});
  // Check adjacent vertical blocks, including the full table and solution.
  const groups=[...s.querySelector('.content').children].filter(e=>getComputedStyle(e).visibility==='visible');
  for(let i=0;i<groups.length-1;i++)if(groups[i].getBoundingClientRect().bottom>groups[i+1].getBoundingClientRect().top+1)issues.push({slide:s.id,type:'content overlap'});
  return issues;
});}
try{
  assert.equal(count,11);
  assert.deepEqual(deck.slides.map(s=>s.originalSlide),[1,2,3,3,4,5,5,6,7,9,8]);
  assert.deepEqual(deck.slides[1].headers.slice(-2),['Soll','Ist']);
  assert.deepEqual(deck.slides[3].headers.slice(-2),['Soll','Ist']);
  for(const s of deck.slides){assert.match(s.question,/^(Berechne|Erkläre|Bestimme|Forme|Vervollständige|Gib)/);assert.ok(s.solution.items.length);}
  const website=process.env.CODEX_WEBSITE_ROOT||path.resolve(root,'../unterricht');
  const math=await import(pathToFileURL(path.join(website,'faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/perzeptron/logic/perceptron.mjs')).href);
  assert.deepEqual(math.runEpoch().map(r=>[r.sum,r.output,r.delta,r.w1,r.w2,r.threshold]),[[4,1,0,1,1,1],[5,1,-1,-3,0,2],[-18,0,0,-3,0,2],[0,0,1,-3,4,1]]);
  const rows=[[0,0,0],[0,1,0],[1,0,1],[1,1,1]];
  for(const [w1,w2,threshold] of [[3,0,1],[3,2,2]])for(const [x1,x2,t] of rows)assert.equal(math.calculate({w1,w2,threshold,x1,x2}).output,t);
  // Old slide 2 cannot be solved by lowering only s to 1.
  assert.deepEqual(rows.map(([x1,x2])=>math.calculate({w1:1.5,w2:-2.5,threshold:1,x1,x2}).output),[0,0,1,0]);
  // New weight example: all values and outputs agree, and w₂ alone fixes the error.
  for(const [i,[x1,x2,t]] of rows.entries()){
    const before=math.calculate({w1:3,w2:3.5,threshold:2,x1,x2});
    assert.equal(before.output,Number(deck.slides[3].rows[i][4]));
    assert.equal(math.calculate({w1:3,w2:2,threshold:2,x1,x2}).output,t);
  }
  assert.equal(math.calculate({w1:100,w2:-100,threshold:-.5,x1:0,x2:0}).output,1);
  assert.deepEqual([.5,1,1.5].map(x2=>math.calculate({x1:.25,x2,w1:4,w2:2,threshold:3}).output),[0,0,1]);
  await page.goto(url);assert.ok(await page.locator('#previous').isDisabled());
  const popup=context.waitForEvent('page');await page.click('#open-presenter');
  const presenter=await popup;presenter.on('pageerror',e=>errors.push(e.message));
  for(const [n,{index:i,step}] of expectedStates.entries()){
    assert.deepEqual(await state(),{index:i,step});states++;
    assert.equal(await page.locator('#counter').evaluate(e=>e.value),`${i+1} / ${count}`);
    assert.equal(await page.locator('#deck>.slide.active .prompt').textContent(),deck.slides[i].question);
    await reveals(page.locator('#deck>.slide.active'),step);
    issues.push(...await layout());
    await presenter.waitForFunction(({i,step,count,max})=>document.querySelector('#presenter-status').value===`Folie ${i+1} / ${count} · ${step?'Lösung'+(max>1?` ${step} / ${max}`:''):'Aufgabe'}`,{i,step,count,max:total(deck.slides[i])});
    const current=presenter.locator('#presenter-current-stage .slide');
    assert.equal(await current.getAttribute('aria-label'),deck.slides[i].title);await reveals(current,step);
    if(n===expectedStates.length-1)assert.ok(await presenter.locator('#presenter-next-stage .presenter-empty').isVisible());
    else{
      const upcoming=expectedStates[n+1],next=presenter.locator('#presenter-next-stage .slide');
      assert.equal(await next.getAttribute('aria-label'),deck.slides[upcoming.index].title);
      await reveals(next,upcoming.step);
    }
    if(i===2)assert.equal(await page.locator('#deck>.slide.active .neuron').evaluate(e=>getComputedStyle(e).visibility==='visible'),step>0);
    if(i===6)assert.equal(await page.locator('#deck>.slide.active td .reveal-step').count(),0);
    if(i===8){assert.equal(await page.locator('#deck>.slide.active .formulas sub').count(),4);if(step)assert.equal(await page.locator('#deck>.slide.active .solution sub').count(),3);}
    await page.screenshot({path:path.join(out,`${i+1}-${step}.png`)});
    if(n<expectedStates.length-1)await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  await presenter.screenshot({path:path.join(out,'presenter.png')});
  for(let n=expectedStates.length-2;n>=0;n--){await page.click('#previous');assert.deepEqual(await state(),expectedStates[n]);}
  await presenter.click('#presenter-next');await page.waitForFunction(()=>document.querySelector('#deck>.slide.active').dataset.revealed==='1');
  await presenter.click('#presenter-previous');await page.waitForFunction(()=>document.querySelector('#deck>.slide.active').dataset.revealed==='0');
  await page.keyboard.press('ArrowRight');assert.deepEqual(await state(),{index:0,step:1});
  await page.keyboard.press('PageDown');assert.deepEqual(await state(),{index:1,step:0});
  await page.keyboard.press('PageUp');assert.deepEqual(await state(),{index:0,step:1});
  await page.keyboard.press('Home');assert.deepEqual(await state(),{index:0,step:0});
  await page.keyboard.press('Space');assert.deepEqual(await state(),{index:0,step:1});
  await page.keyboard.press('End');assert.deepEqual(await state(),{index:count-1,step:1});
  await page.goto(url+'#folie-5-schritt-1');await page.reload();assert.deepEqual(await state(),{index:4,step:1});
  for(const viewport of [{width:1024,height:768},{width:1920,height:1080}]){
    await page.setViewportSize(viewport);
    for(let i=1;i<=count;i++){
      await page.goto(url+`#folie-${i}-schritt-${total(deck.slides[i-1])}`);issues.push(...await layout());
    }
    await page.screenshot({path:path.join(out,`screen-${viewport.width}.png`)});
  }
  const ref=await context.newPage();await ref.goto(pathToFileURL(path.join(process.env.CODEX_REFERENCE_ROOT||root,deck.sourcePresentation)).href);
  await ref.screenshot({path:path.join(out,'reference-question.png')});await ref.click('#next');await ref.screenshot({path:path.join(out,'reference-solution.png')});
  const modulePage=await context.newPage();
  await modulePage.goto(pathToFileURL(path.join(website,'faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe5-2.html')).href);
  await modulePage.locator('#learn').evaluate(e=>e.hidden=false);
  assert.deepEqual(await modulePage.locator('#learn .formula-grid .math sub').allTextContents(),['i, neu','i, alt','i','neu','alt']);
  await modulePage.locator('#learn .formula-grid').screenshot({path:path.join(out,'lernmodul-tiefstellung.png')});
  assert.deepEqual(errors,[]);assert.deepEqual(issues,[]);
  const report={slides:count,states,issues,browserErrors:errors,offline:true,sourceMath:'passed',navigation:'passed',presenter:'passed',scaling:'passed'};
  await fs.writeFile(path.join(out,'validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();}
