import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const modules=process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath=process.env.CODEX_BROWSER_EXECUTABLE;
if(!modules||!executablePath)throw new Error('CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')).href);
const deck=JSON.parse(await fs.readFile('presentations/modules/inf11-aufgabe-5-1-perzeptron-grafisch/presentation.json','utf8'));
const out='tmp/inf11-perzeptron-grafisch-check/revision-3';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath});
const context=await browser.newContext({viewport:{width:1280,height:720}});
const page=await context.newPage(), errors=[], issues=[];
page.on('pageerror',e=>errors.push(e.message));
const url=pathToFileURL(path.resolve(deck.outputHtml)).href;
const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck>.slide')].findIndex(s=>s.classList.contains('active')),step:Number(document.querySelector('#deck>.slide.active').dataset.revealed??0)}));
const visible=selector=>page.locator(selector).evaluate(e=>getComputedStyle(e).visibility==='visible');

const totalSteps=s=>s.solution.progressive?s.solution.items.length:1;
const count=deck.slides.length;
let states=0;
const waitMorph=()=>page.waitForFunction(()=>![...document.querySelectorAll('#deck>.slide.active svg')].some(s=>s.dataset.animating==='true'));
try {
  assert.equal(count,6);
  assert.deepEqual(deck.slides.map(s=>s.type),['read-line','inequality','correction','parameters','neuron-check','scale']);
  const correction=deck.slides[2].graph;
  for(const [g,expected] of [[correction,3],[correction.to,4]])assert.equal(deck.training.filter(p=>Number(p.y>g.m*p.x+g.b)===p.target).length,expected);
  for(const p of deck.training)assert.equal(Number(-p.x+2*p.y>1),p.target);
  // Doubling weights AND threshold keeps the coefficients of y = mx + b unchanged.
  assert.equal(-(-1)/2,-(-2)/4);assert.equal(1/2,2/4);
  for(const s of deck.slides){assert.match(s.question,/^(Bestimme|Erkläre|Korrigiere|Forme|Berechne|Untersuche)/);assert.ok(!s.question.includes('?'));}
  await page.goto(url);
  assert.equal(await page.locator('#deck>.slide').count(),count);
  assert.ok(await page.locator('#previous').isDisabled());
  for(let i=0;i<count;i++) {
    for(let step=0;step<=totalSteps(deck.slides[i]);step++) {
      if(i===2 && step===1)await page.evaluate(()=>{
        window.morphSamples=[];window.morphLine=document.querySelector('.slide.active .boundary');
        window.morphObserver=new MutationObserver(()=>window.morphSamples.push(Number(window.morphLine.dataset.m)));
        window.morphObserver.observe(window.morphLine,{attributes:true});
      });
      if(step)await page.click('#next');
      await waitMorph();states++;
      assert.deepEqual(await state(),{index:i,step});
      assert.equal(await page.locator('#counter').evaluate(e=>e.value),(i+1)+' / '+count);
      assert.equal(await page.locator('.slide.active .prompt').textContent(),deck.slides[i].question);
      assert.equal(await page.locator('.slide.active svg').count(),1);
      if(i===0)assert.equal(await page.locator('.slide.active [data-point]').count(),4);
      if(i===1)assert.equal(await visible('.slide.active .fire-area'),step>0);
      if(i===2) {
        assert.equal(Number(await page.locator('.slide.active .boundary').getAttribute('data-m')),step?0.5:1);
        assert.equal(Number(await page.locator('.slide.active .boundary').getAttribute('data-b')),step?0.5:0.25);
        assert.equal(Number(await page.locator('.slide.active .fire-area').getAttribute('data-area-m')),step?0.5:1);
        assert.equal(await visible('.slide.active .fire-area'),true);
        const classes=await page.locator('.slide.active svg').evaluate(svg=>{
          const polygon=[...svg.querySelector('.fire-area').points].map(p=>[p.x,p.y]);
          const inside=(x,y)=>{
            let result=false;
            for(let a=0,b=polygon.length-1;a<polygon.length;b=a++) {
              const [xa,ya]=polygon[a],[xb,yb]=polygon[b];
              if((ya>y)!==(yb>y)&&x<(xb-xa)*(y-ya)/(yb-ya)+xa)result=!result;
            }
            return result;
          };
          return [...svg.querySelectorAll('[data-point]')].map(p=>{
            const shape=p.querySelector('circle,path').getBBox();
            return Number(inside(shape.x+shape.width/2+.01,shape.y+shape.height/2))===Number(p.dataset.target);
          });
        });
        assert.equal(classes.filter(Boolean).length,step?4:3);
        if(step===1) {
          const motion=await page.evaluate(()=>{
            window.morphObserver.disconnect();
            return {sameLine:window.morphLine===document.querySelector('.slide.active .boundary'),intermediate:window.morphSamples.some(m=>m>0.5 && m<1)};
          });
          assert.deepEqual(motion,{sameLine:true,intermediate:true});
        }
      }
      if(i===3)assert.equal(await page.locator('.slide.active .solution p.revealed').count(),step);
      if(i===4)for(const p of deck.training)assert.equal((await page.locator('.slide.active [data-row="'+p.name+'"] td').last().innerText()).trim(),step?String(p.target):'');
      if(i===5) {
        assert.equal(await visible('.slide.active .scaled-boundary'),step>0);
        const endpoints=await page.locator('.slide.active svg').evaluate(svg=>['x1','x2','y1','y2'].map(a=>[svg.querySelector('.boundary').getAttribute(a),svg.querySelector('.scaled-boundary').getAttribute(a)]));
        for(const [a,b] of endpoints)assert.ok(Math.abs(Number(a)-Number(b))<1e-8);
      }
      issues.push(...await page.locator('.slide.active').evaluate(slide=>{
        const boundary=slide.getBoundingClientRect(),found=[];
        const visible=e=>getComputedStyle(e).visibility==='visible';
        for(const e of [...slide.querySelectorAll('p,table,th,td,h2,svg text')].filter(visible)) {
          const r=e.getBoundingClientRect();
          if(r.left<boundary.left-1||r.right>boundary.right+1||r.top<boundary.top||r.bottom>boundary.bottom+1)found.push({slide:slide.id,text:e.textContent,type:'outside'});
          if(e instanceof HTMLElement && e.scrollWidth>e.clientWidth+2)found.push({slide:slide.id,text:e.textContent,type:'overflow'});
        }
        const blocks=[...slide.querySelectorAll('.prompt,.graph-main,.side,.paired,.pair-legend')].filter(visible);
        for(let a=0;a<blocks.length;a++)for(let b=a+1;b<blocks.length;b++){
          const x=blocks[a].getBoundingClientRect(),y=blocks[b].getBoundingClientRect();
          if(x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top)found.push({slide:slide.id,type:'overlap',blocks:[blocks[a].className,blocks[b].className]});
        }
        return found;
      }));
      await page.screenshot({path:`${out}/${i+1}-${step?'step-'+step:'question'}.png`});
    }
    if(i<count-1)await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  for(let i=count-1;i>=0;i--) {
    for(let step=totalSteps(deck.slides[i])-1;step>=0;step--) {
      await page.click('#previous');await waitMorph();assert.deepEqual(await state(),{index:i,step});
    }
    if(i>0){await page.click('#previous');await waitMorph();assert.deepEqual(await state(),{index:i-1,step:totalSteps(deck.slides[i-1])});}
  }
  await page.keyboard.press('ArrowRight');assert.deepEqual(await state(),{index:0,step:1});
  await page.keyboard.press('PageDown');assert.deepEqual(await state(),{index:1,step:0});
  await page.keyboard.press('PageUp');assert.deepEqual(await state(),{index:0,step:1});
  await page.keyboard.press('Home');assert.deepEqual(await state(),{index:0,step:0});
  await page.keyboard.press('Space');assert.deepEqual(await state(),{index:0,step:1});
  await page.goto(url+'#folie-3');
  const popup=context.waitForEvent('page');await page.click('#open-presenter');
  const presenter=await popup;presenter.on('pageerror',e=>errors.push(e.message));
  await presenter.waitForFunction(()=>document.querySelector('#presenter-status').value.includes('Folie 3 / 6'));
  assert.equal(await presenter.locator('#presenter-current-stage .boundary').getAttribute('data-m'),'1');
  assert.equal(await presenter.locator('#presenter-next-stage .boundary').getAttribute('data-m'),'0.5');
  assert.ok((await presenter.locator('#presenter-notes').textContent()).includes('Sicherungsblatt'));
  await presenter.click('#presenter-next');await page.waitForFunction(()=>document.querySelector('#deck>.slide.active').dataset.revealed==='1');await waitMorph();
  await presenter.screenshot({path:out+'/presenter-correction.png'});
  await presenter.click('#presenter-previous');await page.waitForFunction(()=>document.querySelector('#deck>.slide.active').dataset.revealed==='0');await waitMorph();
  await page.goto(url+'#folie-4-schritt-2');
  await presenter.waitForFunction(()=>document.querySelector('#presenter-status').value.includes('Lösung 2 / 4'));
  assert.equal(await presenter.locator('#presenter-current-stage .solution p.revealed').count(),2);
  assert.equal(await presenter.locator('#presenter-next-stage .solution p.revealed').count(),3);
  await presenter.screenshot({path:out+'/presenter-progressive.png'});
  await page.keyboard.press('End');await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .presenter-empty'));
  await presenter.close();
  await page.goto(url+'#folie-3-schritt-1');assert.deepEqual(await state(),{index:2,step:1});
  await page.setViewportSize({width:1920,height:1080});await page.screenshot({path:out+'/correction-large.png'});
  await page.setViewportSize({width:1024,height:768});await page.goto(url+'#folie-4-schritt-4');await page.screenshot({path:out+'/small-screen.png'});
  assert.deepEqual(errors,[]);assert.equal(states,15);
  await fs.writeFile(out+'/validation.json',JSON.stringify({slides:count,states,issues,browserErrors:errors,navigation:'passed',presenter:'passed',correction:'passed',progressive:'passed',factor2:'passed'},null,2));
  console.log(JSON.stringify({slides:count,states,issues,browserErrors:errors}));
  assert.deepEqual(issues,[]);
} finally {await browser.close();}
