import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderStruktogram } from './struktogram.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const manifest=JSON.parse(await fs.readFile(path.join(root,'presentations/modules/inf7-bedingte-wiederholung/presentation.json'),'utf8'));
const [announcement,...lessonSlides]=manifest.slides;
const slideCount=manifest.slides.length+1;
const practice=manifest.slides.find(s=>s.kind==='practice').solution;
const leftStart=manifest.slides.find(s=>s.boards);
const rule=manifest.slides.find(s=>s.kind==='rule').solution;
const zero=manifest.slides.find(s=>s.kind==='zero').solution;

function simulate(nodes,board) {
  let x=board.start,carrying=board.carrying??false,marble=board.marble,moves=0,checks=0,delivered=false;
  function test(condition) {
    checks++;
    if(condition==='auf Loch')return x===board.hole;
    if(condition==='auf Murmel')return x===marble;
    throw new Error('Unbekannte Bedingung');
  }
  function run(sequence) {
    for(const node of sequence) {
      if(typeof node!=='string') {
        while(!test(node.until)) {
          assert.ok(checks<100,'Keine Endlosschleife');
          run(node.body);
        }
      } else if(node==='gehe nach rechts') {
        x++;moves++;
        assert.ok(x<board.width,'Im Spielfeld bleiben');
      } else if(node==='hebe Murmel auf') {
        assert.equal(x,marble,'Nur auf Murmel aufheben');
        assert.equal(carrying,false);
        marble=null;carrying=true;
      } else if(node==='lege Murmel ab') {
        assert.equal(x,board.hole,'Nur im Loch ablegen');
        assert.ok(carrying);carrying=false;delivered=true;
      } else throw new Error('Unbekannter Befehl');
    }
  }
  run(nodes);
  assert.equal(x,board.hole);
  return {moves,checks,carrying,delivered};
}
const cases=[{start:0,marble:1,hole:9,width:13},{start:2,marble:3,hole:8,width:13}];
assert.deepEqual(cases.map(board=>simulate(practice,board).moves),[9,6]);
for(const board of cases) {
  const result=simulate(practice,board);
  assert.ok(result.delivered);
  assert.equal(result.carrying,false);
}
assert.equal(practice[0],'gehe nach rechts');
assert.equal(practice[1],'hebe Murmel auf');
assert.deepEqual(leftStart.boards.map(board=>simulate(leftStart.solution,board).moves),[9,8]);
assert.ok(leftStart.boards.every(board=>board.start===0));
assert.throws(()=>simulate(practice,leftStart.boards[1]),/Nur auf Murmel aufheben/);
for(const board of leftStart.boards) assert.ok(simulate(leftStart.solution,board).delivered);
assert.deepEqual(cases.map(board=>simulate(rule,board).moves),[9,6]);
assert.deepEqual(cases.map(board=>simulate(zero,{...board,start:board.marble,carrying:true}).moves),manifest.slides.find(s=>s.kind==='problem').distances);
assert.deepEqual(simulate(zero,{start:9,hole:9,width:13}),{moves:0,checks:1,carrying:false,delivered:false});
assert.ok(renderStruktogram(rule,1).includes('ns-until'));
assert.throws(()=>renderStruktogram([{until:'auf Loch',body:[]}],1),/Ungültige/);
assert.ok(renderStruktogram([{until:'<auf Loch>',body:['gehe nach rechts']}],1).includes('&lt;auf Loch&gt;'));

const modules=process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath=process.env.CODEX_BROWSER_EXECUTABLE;
assert.ok(modules&&executablePath);
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')).href);
const browser=await chromium.launch({headless:true,executablePath});
const screenshots=path.join(root,'tmp/inf7-bedingte-wiederholung');
await fs.mkdir(screenshots,{recursive:true});
try {
  const context=await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url=pathToFileURL(path.join(root,manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(),slideCount);
  assert.equal(await page.locator('#deck > .slide').evaluateAll(slides=>new Set(slides.map(s=>s.id)).size),slideCount);
  assert.ok(await page.locator('#deck img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
  assert.ok(await page.locator('#previous').isDisabled());
  assert.equal(await page.locator('#folie-1.active h1').textContent(),announcement.title);
  assert.equal(await page.locator('#counter').textContent(),`1 / ${slideCount}`);
  const popup=context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter=await popup;
  presenter.on('pageerror',e=>errors.push(e.message));
  await presenter.waitForFunction(title=>document.querySelector('#presenter-current-stage h1')?.textContent===title,announcement.title);
  await page.click('#next');
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .question-solution')?.classList.contains('revealed'));

  async function layout() {
    const bad=await page.locator('.slide.active .question-text,.slide.active .palette,.slide.active .board,.slide.active .board-pair,.slide.active .rule-block,.slide.active .current-field,.slide.active .question-solution,.slide.active .ns-command,.slide.active .ns-loop-head,.slide.active .rule-note,.slide.active .summary-extra-link,.slide.active .assigned-task,.slide.active .assigned-order,.slide.active .closing-task-screenshot,.slide.active .fast-finishers').evaluateAll(els=>els.filter(el=>{
      if(getComputedStyle(el).visibility==='hidden')return false;
      const r=el.getBoundingClientRect();
      return r.top<65||r.bottom>708||r.left<0||r.right>1280||el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2;
    }).map(el=>({class:el.className,text:el.textContent,rect:el.getBoundingClientRect().toJSON()})));
    assert.deepEqual(bad,[],'Kein Inhalt abgeschnitten');
  }
  for(const [i,slide] of lessonSlides.entries()) {
    const active=page.locator('#deck > .slide.active');
    assert.equal(await active.locator('header').textContent(),slide.title);
    assert.equal(await active.locator('.palette .block').count(),8);
    assert.equal(await active.locator('.question-solution').evaluate(el=>getComputedStyle(el).visibility),'hidden');
    await layout();
    await page.screenshot({path:path.join(screenshots,`aufgabe-${i+1}.png`)});
    await page.click('#next');
    assert.equal(await active.locator('.question-solution.revealed').count(),1);
    assert.equal(await active.locator('.palette').evaluate(el=>getComputedStyle(el).visibility),'visible');
    assert.equal(await page.locator('#counter').textContent(),`${i+2} / ${slideCount}`);
    if(slide.kind==='zero')assert.equal(await active.locator('.zero-count').textContent(),'0 Schritte');
    if(slide.kind==='practice')assert.equal(await active.locator('.ns-until').count(),slide.boards?2:1);
    if(slide.boards) {
      assert.deepEqual(await active.locator('.marble-row').evaluateAll(rows=>rows.map(row=>Number(row.dataset.start))),[0,0]);
      assert.deepEqual(await active.locator('.marble-row').evaluateAll(rows=>rows.map(row=>[...row.querySelectorAll('.marble-cell')].findIndex(cell=>cell.querySelector('.marble-sprite')))),[1,3]);
    }
    await layout();
    await page.screenshot({path:path.join(screenshots,`loesung-${i+1}.png`)});
    await page.click('#previous');
    assert.equal(await active.locator('.question-solution.revealed').count(),0);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
  }
  const active=page.locator('#deck > .slide.active');
  assert.equal(await active.locator('.summary-main-link a').getAttribute('href'),'https://bycs.link/Inf7');
  assert.equal(await active.locator('.assigned-task').textContent(),manifest.closingSlide.task);
  assert.equal(await active.locator('.assigned-order').textContent(),'Bearbeitet zuerst alle 2-Sterne-Versionen.');
  assert.equal(await active.locator('.fast-finishers h2').textContent(),'Für die Schnellen');
  assert.equal(await active.locator('.extension-order').textContent(),'Danach die 3- und 4-Sterne-Versionen.');
  assert.ok(await active.locator('.fast-finishers h2').isVisible());
  assert.ok(await active.locator('.closing-task-screenshot img').evaluate(img=>img.complete&&img.naturalWidth===516&&img.naturalHeight===312));
  assert.equal(await active.locator('.summary-extra-link').evaluate(el=>getComputedStyle(el).visibility),'hidden');
  await page.screenshot({path:path.join(screenshots,'abschluss.png')});
  await presenter.click('#presenter-next');
  await page.waitForFunction(()=>document.querySelector('.slide.active .summary-extra-link')?.classList.contains('revealed'));
  assert.equal(await active.locator('.summary-extra-link a').getAttribute('href'),'https://bycs.link/Inf7-Wdh4');
  await layout();
  await page.screenshot({path:path.join(screenshots,'abschluss-mit-zusatz.png')});
  assert.ok(await page.locator('#next').isDisabled());
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage')?.textContent==='Keine weitere Folie');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(()=>!document.querySelector('.slide.active .summary-extra-link')?.classList.contains('revealed'));
  await presenter.click('#presenter-previous');
  await page.waitForFunction(()=>document.querySelector('.slide.active header')?.textContent==='Murmel ablegen: Start ganz links');
  assert.equal(await page.locator('.slide.active .question-solution.revealed').count(),1);
  await page.keyboard.press('Home');
  assert.ok(await page.locator('#previous').isDisabled());
  await page.keyboard.press('End');
  assert.ok(await page.locator('#next').isDisabled());
  await page.goto(url+'#folie-5-schritt-1');
  assert.equal(await page.locator('.slide.active .zero-count').textContent(),'0 Schritte');
  assert.deepEqual(errors,[]);
  for(const viewport of [{width:960,height:540},{width:1920,height:1080}]) {
    await page.setViewportSize(viewport);
    for(const number of [6,7,8]) {
      await page.goto(url+`#folie-${number}-schritt-1`);
      assert.equal(await page.locator('#counter').textContent(),`${number} / ${slideCount}`);
      const fits=await page.locator('.slide.active .board-pair,.slide.active .question-solution,.slide.active .palette,.slide.active .assigned-task,.slide.active .assigned-order,.slide.active .closing-task-screenshot,.slide.active .fast-finishers').evaluateAll(els=>els.every(el=>{
        const r=el.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1;
      }));
      assert.ok(fits,'Geänderte Folien passen auch skaliert');
    }
  }
  console.log('Ankündigung, Originalfälle, Offline-Bilder, Layout, Blockpaletten, Navigation, Links und Referentenansicht geprüft. '+screenshots);
} finally {await browser.close();}
