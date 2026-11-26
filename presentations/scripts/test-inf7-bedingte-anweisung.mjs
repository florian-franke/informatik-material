import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(await fs.readFile(path.join(workspace, 'presentations/modules/inf7-bedingte-anweisung/presentation.json'), 'utf8'));
const key = (x,y) => `${x},${y}`;

// Verify the actual routes, true and false branches and the one-object capacity.
function simulate(nodes, board) {
  let [x,y] = board.start;
  let carrying = false;
  const items = new Set((board.items ?? []).map(p => key(...p)));
  const targets = new Set((board.targets ?? []).map(p => key(...p)));
  const done = new Set();
  const free = board.free ? new Set(board.free.map(p => key(...p))) : null;
  const checks = { true:0, false:0 };
  let up = 0;
  function run(sequence) {
    for (const node of sequence) {
      if (typeof node !== 'string' && node.condition) {
        const value = node.condition === 'auf markiertem Feld?' ? targets.has(key(x,y))
          : node.condition === 'Hindernis rechts?' ? !free.has(key(x+1,y))
          : node.condition === 'auf Fisch?' ? items.has(key(x,y))
          : node.condition === 'auf Insel?' ? targets.has(key(x,y)) : undefined;
        assert.notEqual(value, undefined, 'Bedingung ist bekannt');
        checks[value]++;
        if (value) run(node.then);
        else if (node.else) run(node.else);
      } else if (typeof node !== 'string' && node.repeat) {
        for (let i=0;i<node.repeat;i++) run(node.body);
      } else if (node === 'gehe nach rechts') x++;
      else if (node === 'gehe nach oben') { y--; up++; }
      else if (node === 'färbe das Feld') {
        assert.ok(targets.has(key(x,y)), 'Unmarkiertes Feld bleibt ungefärbt');
        done.add(key(x,y));
      } else if (node === 'fange Fisch') {
        assert.equal(carrying, false, 'Höchstens ein Fisch');
        assert.ok(items.delete(key(x,y)), 'Fangen nur auf Fisch');
        carrying = true;
      } else if (node === 'liefere Fisch ab') {
        assert.ok(carrying, 'Es wird ein Fisch getragen');
        assert.ok(targets.has(key(x,y)) && !done.has(key(x,y)), 'Abliefern auf freier Insel');
        done.add(key(x,y));
        carrying = false;
      } else throw new Error('Unbekannter Befehl: '+node);
      assert.ok(x>=0 && x<board.width && y>=0 && y<board.height, 'Roboter bleibt im Spielfeld');
      if (free) assert.ok(free.has(key(x,y)), 'Roboter bleibt auf dem freien Waldweg');
    }
  }
  run(nodes);
  assert.deepEqual([x,y], board.end ?? board.start);
  assert.equal(carrying, board.finishCarrying ?? false);
  assert.equal(items.size, 0);
  if (!board.captureOnly) assert.deepEqual([...done].sort(), [...targets].sort());
  return {checks,up};
}

for (const marked of [true,false]) simulate(manifest.slides[0].solution, {
  start:[0,0], width:1,height:1,targets:marked?[[0,0]]:[]
});
for (const fish of [true,false]) simulate(manifest.slides[1].solution, {
  start:[0,0],width:1,height:1,items:fish?[[0,0]]:[],captureOnly:true,finishCarrying:fish
});
const paint = {start:[0,1],end:[15,1],width:16,height:3,targets:[3,6,7,8,11,12,14].map(x=>[x,1])};
assert.deepEqual(simulate(manifest.slides[2].solution, paint).checks,{true:7,false:8});
assert.throws(()=>simulate(manifest.slides[2].wrong,paint),/Unmarkiertes Feld/);
const free = [[1,7],[2,7],[3,7], ...[3,4,5,6].map(x=>[x,6]), ...[6,7].map(x=>[x,5]),
  ...[7,8,9,10].map(x=>[x,4]), ...[10,11,12].map(x=>[x,3]), ...[12,13,14,15].map(x=>[x,2]), ...[15,16,17].map(x=>[x,1])];
assert.equal(simulate(manifest.slides[3].solution,{start:[1,7],end:[17,1],width:19,height:9,free}).up,6);
simulate(manifest.slides[4].solution, {start:[0,1],end:[17,1],width:18,height:3,items:[1,4,9,13,15].map(x=>[x,1]),targets:[3,7,10,14,16].map(x=>[x,1])});

const modules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath = process.env.CODEX_BROWSER_EXECUTABLE;
assert.ok(modules && executablePath, 'Browser-Laufzeit erforderlich');
const {chromium} = await import(pathToFileURL(path.join(modules,'playwright/index.mjs')).href);
const browser = await chromium.launch({headless:true,executablePath});
const screenshots = path.join(workspace,'tmp/inf7-bedingte-anweisung');
await fs.mkdir(screenshots,{recursive:true});
try {
  const context = await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const page = await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const url=pathToFileURL(path.join(workspace,manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(),6);
  assert.equal(await page.locator('#deck .ns-empty svg path[d="M0 100 L100 0"]').count(),6);
  assert.ok(!(await page.locator('#deck').textContent()).includes('∅'));
  assert.ok(await page.locator('#deck img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
  assert.ok(await page.locator('#previous').isDisabled());
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  presenter.on('pageerror',error=>errors.push(error.message));
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage .question-solution')?.classList.contains('revealed'));

  async function checkLayout() {
    const bad=await page.locator('.slide.active .question-text, .slide.active .board, .slide.active .palette, .slide.active .question-solution, .slide.active .wrong-diagram, .slide.active .copy-note, .slide.active .block, .slide.active .ns-command, .slide.active .ns-condition, .slide.active .closing-instruction, .slide.active .summary-main-link, .slide.active .summary-extra-link').evaluateAll(els=>els.filter(el=>{
      if(getComputedStyle(el).visibility==='hidden')return false;
      const r=el.getBoundingClientRect();
      return r.bottom>708||r.top<65||r.left<0||r.right>1280||el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2;
    }).map(el=>({class:el.className,text:el.textContent,rect:el.getBoundingClientRect().toJSON()})));
    assert.deepEqual(bad,[],'Kein Inhalt abgeschnitten');
  }
  for(const [i,slide] of manifest.slides.entries()) {
    const active=page.locator('#deck > .slide.active');
    assert.equal(await active.locator('header').textContent(),slide.title);
    assert.equal(await active.locator('.question-solution').evaluate(el=>getComputedStyle(el).visibility),'hidden');
    assert.equal(await active.locator('.palette .block').count(),slide.blocks.length);
    const before=await active.locator('.palette').boundingBox();
    const wrongBefore=i===2 ? await active.locator('.wrong-diagram').boundingBox() : null;
    if(i<2) {
      assert.equal(await active.locator('.field-pointer').count(),2);
      assert.ok(await active.locator('.scenario-cell').evaluateAll(cells=>cells.every(cell=>getComputedStyle(cell).borderTopWidth==='4px')));
    }
    await checkLayout();
    await page.screenshot({path:path.join(screenshots,`aufgabe-${i+1}.png`)});
    await page.click('#next');
    assert.equal(await active.locator('.question-solution').evaluate(el=>getComputedStyle(el).visibility),'visible');
    assert.equal(await active.locator('.palette').evaluate(el=>getComputedStyle(el).visibility),'visible');
    assert.deepEqual(await active.locator('.palette').boundingBox(),before);
    assert.equal(await page.locator('#counter').textContent(),`${i+1} / 6`);
    if(i===0) assert.equal(await active.locator('.copy-note').textContent(),manifest.copyNote);
    if(i===2) {
      assert.deepEqual(await active.locator('.wrong-diagram').boundingBox(),wrongBefore,'Fehlerhafter Vorschlag bleibt an derselben Stelle');
      assert.equal(await active.locator('.wrong-diagram .ns-loop-body .ns-loop .ns-loop-head').evaluate(el=>getComputedStyle(el).textDecorationLine),'line-through');
      assert.equal(await active.locator('.question-solution .struktogram').evaluate(el=>getComputedStyle(el).outlineColor),'rgb(35, 131, 68)');
    }
    await checkLayout();
    await page.screenshot({path:path.join(screenshots,`loesung-${i+1}.png`)});
    await page.click('#previous');
    assert.equal(await active.locator('.question-solution.revealed').count(),0);
    if(i===2) assert.equal(await active.locator('.wrong-diagram .ns-loop-body .ns-loop .ns-loop-head').evaluate(el=>getComputedStyle(el).textDecorationLine),'none');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
  }
  const closing=page.locator('#deck > .slide.active');
  assert.equal(await closing.locator('.closing-instruction strong').textContent(),'Aufgaben zu bedingter Anweisung');
  assert.equal(await closing.locator('.summary-main-link a').getAttribute('href'),'https://bycs.link/Inf7');
  assert.equal(await closing.locator('.summary-extra-link').evaluate(el=>getComputedStyle(el).visibility),'hidden');
  await page.screenshot({path:path.join(screenshots,'abschluss.png')});
  await presenter.click('#presenter-next');
  await page.waitForFunction(()=>document.querySelector('.slide.active .summary-extra-link')?.classList.contains('revealed'));
  assert.equal(await closing.locator('.summary-extra-link a').getAttribute('href'),'https://bycs.link/Inf7-Wdh3');
  await checkLayout();
  await page.screenshot({path:path.join(screenshots,'abschluss-mit-zusatz.png')});
  assert.ok(await page.locator('#next').isDisabled());
  await presenter.waitForFunction(()=>document.querySelector('#presenter-next-stage')?.textContent==='Keine weitere Folie');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(()=>!document.querySelector('.slide.active .summary-extra-link')?.classList.contains('revealed'));
  await presenter.click('#presenter-previous');
  await page.waitForFunction(()=>document.querySelector('.slide.active header')?.textContent==='Fischen');
  assert.equal(await page.locator('.slide.active .question-solution.revealed').count(),1);
  await page.keyboard.press('Home');
  assert.ok(await page.locator('#previous').isDisabled());
  await page.keyboard.press('End');
  assert.ok(await page.locator('#next').isDisabled());
  await page.goto(url+'#folie-3-schritt-1');
  assert.equal(await page.locator('.slide.active .wrong-diagram').count(),1);
  assert.equal(await page.locator('.slide.active .question-solution.revealed').count(),1);
  await page.setViewportSize({width:1920,height:1080});
  await page.screenshot({path:path.join(screenshots,'fehlersuche-1080p.png')});
  assert.deepEqual(errors,[]);
  console.log('Alle fünf Algorithmen, Fehlervorschlag, sechs Folien, Offline-Bilder, Paletten, Klickfolge, Links, Tastatur, Hash und Referentenansicht geprüft. Screenshots: '+screenshots);
} finally { await browser.close(); }
