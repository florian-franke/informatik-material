import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const deck = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules/inf11-aufgabe-6-2-perzeptron/presentation.json'), 'utf8'));
const packages = process.env.CODEX_PRESENTATION_NODE_MODULES;
if (!packages) throw new Error('CODEX_PRESENTATION_NODE_MODULES muss auf die verfügbare Node-Paketablage zeigen.');
const {chromium} = await import(pathToFileURL(path.join(packages, 'playwright/index.mjs')).href);
const browser = await chromium.launch({headless:true, executablePath:process.env.CODEX_BROWSER_EXECUTABLE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const context = await browser.newContext({viewport:{width:1280, height:720}, offline:true});
const page = await context.newPage();
const out = path.join(root, 'tmp/inf11-perzeptron-implementieren-check');
await fs.mkdir(out, {recursive:true});
const url = pathToFileURL(path.join(root, deck.outputHtml)).href;
const errors = [], requests = [];
context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
page.on('pageerror', e => errors.push(e.message));
context.on('request', r => {if (/^https?:/.test(r.url())) requests.push(r.url());});
const expected = deck.slides.flatMap((s, index) => Array.from({length:s.solution.steps + 1}, (_, step) => ({index, step})));
const state = () => page.evaluate(() => ({index:[...document.querySelectorAll('#deck > .slide')].findIndex(s => s.classList.contains('active')), step:Number(document.querySelector('#deck > .slide.active').dataset.revealed)}));

async function verify(scope, step) {
  for (const el of await scope.locator('.reveal-step').all()) {
    assert.equal(await el.evaluate(e => getComputedStyle(e).visibility === 'visible'), Number(await el.getAttribute('data-step')) <= step);
  }
  for (const gap of await scope.locator('.gap').all()) {
    const answerStep = Number(await gap.locator('.answer').getAttribute('data-step'));
    assert.equal(await gap.locator('.placeholder').evaluate(e => getComputedStyle(e).visibility === 'visible'), step < answerStep);
    assert.equal(await gap.locator('.answer').evaluate(e => {
      const answer = e.getBoundingClientRect(), gap = e.parentElement.getBoundingClientRect();
      return answer.left >= gap.left && answer.right <= gap.right + 1 && answer.top >= gap.top && answer.bottom <= gap.bottom + 1;
    }), true, 'Die Antwort muss unmittelbar im Lückenbereich liegen.');
  }
  // Class-card checks apply to both presenter clones and audience slides.
  const title = await scope.locator('header').textContent();
  const slide = deck.slides.find(s => s.title === title);
  assert.equal(await scope.locator('.class-card').count(), slide.classCard ? 1 : 0);
  if (slide.classCard) {
    assert.equal(await scope.locator('.class-card').isVisible(), true);
    assert.equal(await scope.locator('.class-card').evaluate(e => getComputedStyle(e).visibility), 'visible');
    for (const method of deck.classCard.methods) assert.ok((await scope.locator('.class-card').textContent()).includes(method));
  }
}

async function layout() {
  const issues = await page.locator('#deck > .slide.active').evaluate(slide => {
    const issues = [], bounds = slide.getBoundingClientRect();
    const visible = e => getComputedStyle(e).visibility !== 'hidden';
    const box = e => e.getBoundingClientRect();
    const contentBounds = box(slide.querySelector('.content'));
    for (const e of slide.querySelectorAll('header,.prompt,.context-note,.solution p,.solution li,.java,.class-card,.class-card h2,.class-card div div,.card-note')) {
      if (!visible(e)) continue;
      const r = box(e);
      if (r.left < bounds.left - 1 || r.top < bounds.top - 1 || r.right > bounds.right + 1 || r.bottom > bounds.bottom + 1) issues.push(`outside: ${e.textContent}`);
      if (e instanceof HTMLElement && e.scrollWidth > e.clientWidth + 2) issues.push(`overflow: ${e.textContent}`);
      if (e.closest('.content') && r.bottom > contentBounds.bottom + 1) issues.push(`content overflow: ${e.textContent}`);
    }
    const prompt = box(slide.querySelector('.prompt')), content = box(slide.querySelector('.content'));
    if (prompt.bottom > content.top) issues.push('prompt/content overlap');
    const children = [...slide.querySelector('.content').children].filter(visible);
    for (let i = 0; i + 1 < children.length; i++) if (box(children[i]).bottom > box(children[i + 1]).top + 1) issues.push('content blocks overlap');
    const columns = slide.querySelector('.code-columns');
    if (columns && box(columns.firstElementChild).right > box(columns.lastElementChild).left + 1) issues.push('code/explanation overlap');
    for (const columns of slide.querySelectorAll('.with-card,.describe-columns')) {
      if (box(columns.firstElementChild).right > box(columns.lastElementChild).left + 1) issues.push('columns overlap');
    }
    const cardColumn = slide.querySelector('.card-column');
    if (cardColumn) {
      const children = [...cardColumn.children].filter(visible);
      for (let i = 0; i + 1 < children.length; i++) if (box(children[i]).bottom > box(children[i + 1]).top + 1) issues.push('card/explanation overlap');
    }
    // The fixed top-right navigation must not cover any title text.
    const range = document.createRange();
    range.selectNodeContents(slide.querySelector('header'));
    if (range.getBoundingClientRect().right > document.querySelector('nav').getBoundingClientRect().left - 5) issues.push('title/navigation overlap');
    return issues;
  });
  assert.deepEqual(issues, [], `Layout at ${JSON.stringify(await state())}`);
}

try {
  assert.equal(deck.slides.length, 5);
  assert.equal(expected.length, 25);
  assert.equal(deck.solutionReveal, 'step-by-step');
  const source = await fs.readFile(path.resolve(root, deck.sources.at(-1)), 'utf8');
  const moduleSource = await fs.readFile(path.resolve(root, deck.sources[0]), 'utf8');
  const normalize = text => text.replace(/\s+/g, ' ').trim();
  assert.ok(normalize(moduleSource).includes(normalize(deck.slides[0].code.join('\n'))));
  for (const index of [2, 3, 4]) {
    for (const answer of Object.values(deck.slides[index].solution.answers)) assert.ok(source.includes(answer.text), `Source mismatch: ${answer.text}`);
    const answerSteps = Object.values(deck.slides[index].solution.answers).map(a => a.step);
    assert.equal(new Set(answerSteps).size, answerSteps.length, 'Pro Klick genau eine Codelücke.');
    const solved = deck.slides[index].code.join('\n').replace(/\[\[([A-F])\]\]/g, (_, key) => deck.slides[index].solution.answers[key].text);
    for (const line of solved.split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('//'))) assert.ok(source.includes(line), `Solved code mismatch: ${line}`);
  }
  for (const attribute of ['x_1','x_2']) assert.ok(moduleSource.includes(`private double ${attribute};`));
  assert.ok(moduleSource.includes('private int label;'));
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(), 5);
  assert.equal(await page.locator('#previous').isDisabled(), true);
  const stable = new Map();
  for (let n = 0; n < expected.length; n++) {
    const s = expected[n];
    assert.deepEqual(await state(), s);
    assert.ok((await page.locator('#deck > .slide.active .prompt').innerText()).length > 20);
    await verify(page.locator('#deck > .slide.active'), s.step);
    await layout();
    const bounds = await page.locator('#deck > .slide.active .gap').evaluateAll(els => els.map(e => {const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height];}));
    if (s.step === 0) stable.set(s.index, bounds);
    else assert.deepEqual(bounds, stable.get(s.index), 'Code gaps must not move on reveal');
    await page.screenshot({path:path.join(out, `${s.index + 1}-${s.step}.png`)});
    if (n < expected.length - 1) await page.locator('#next').click();
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  for (let n = expected.length - 2; n >= 0; n--) {
    await page.locator('#previous').click();
    assert.deepEqual(await state(), expected[n]);
  }
  for (const key of ['ArrowRight', 'PageDown', ' ']) await page.keyboard.press(key);
  assert.deepEqual(await state(), {index:0, step:3});
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await state(), {index:0, step:2});
  await page.keyboard.press('End');
  assert.deepEqual(await state(), expected.at(-1));
  await page.keyboard.press('Home');
  assert.deepEqual(await state(), expected[0]);
  for (const s of expected) {
    await page.goto(`${url}#folie-${s.index + 1}${s.step ? '-schritt-' + s.step : ''}`);
    assert.deepEqual(await state(), s);
  }
  for (const viewport of [{width:960, height:540}, {width:1920, height:1080}]) {
    await page.setViewportSize(viewport);
    for (const s of expected) {
      await page.evaluate(s => {location.hash = `folie-${s.index + 1}${s.step ? '-schritt-' + s.step : ''}`;}, s);
      await page.waitForFunction(s => Number(document.querySelector('#deck > .slide.active').dataset.revealed) === s.step && document.querySelector('#deck > .slide.active').id === `folie-${s.index + 1}`, s);
      await layout();
    }
  }
  await page.setViewportSize({width:1280, height:720});
  await page.keyboard.press('Home');
  const popupPromise = page.waitForEvent('popup');
  await page.locator('#open-presenter').click();
  const popup = await popupPromise;
  await popup.waitForSelector('#presenter-current-stage .slide');
  for (let n = 0; n < expected.length; n++) {
    const s = expected[n], next = expected[n + 1];
    await popup.waitForFunction(s => document.querySelector('#presenter-current-stage .slide header')?.textContent === s.title && Number(document.querySelector('#presenter-current-stage .slide')?.dataset.revealed) === s.step, {...s, title:deck.slides[s.index].title});
    await verify(popup.locator('#presenter-current-stage .slide'), s.step);
    if (next) {
      assert.equal(await popup.locator('#presenter-next-stage header').textContent(), deck.slides[next.index].title);
      await verify(popup.locator('#presenter-next-stage .slide'), next.step);
      await popup.locator('#presenter-next').click();
    } else assert.equal(await popup.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
  }
  await popup.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('#deck > .slide.active').dataset.revealed === '6');
  assert.deepEqual(await state(), {index:4, step:6});
  await popup.screenshot({path:path.join(out, 'presenter.png')});
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  await fs.writeFile(path.join(out, 'report.json'), JSON.stringify({slides:5, states:expected.length, viewports:[960,1280,1920], offline:true, presenter:true, classCards:true, stableInlineGaps:true, errors, requests}, null, 2));
  console.log(`5 Folien, ${expected.length} Ansichten: Quellenabgleich, Layout, Klassenkarten, Lücken, Offlinebetrieb, Navigation und Referentenansicht geprüft.`);
} finally {
  await browser.close();
}
