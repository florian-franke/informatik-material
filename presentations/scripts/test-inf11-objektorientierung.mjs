import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(root, 'presentations/modules/inf11-aufgabe-6-0-objektorientierung');
const deck = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
const out = path.join(root, 'tmp/inf11-objektorientierung-check');
await fs.mkdir(out, {recursive:true});
const {chromium} = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'playwright/index.mjs')).href);
const browser = await chromium.launch({headless:true, executablePath:process.env.CODEX_BROWSER_EXECUTABLE});
const context = await browser.newContext({viewport:{width:1280,height:720}, offline:true});
const page = await context.newPage();
const errors = [], requests = [], issues = [];
context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
page.on('pageerror', e => errors.push(e.message));
context.on('request', request => {if (/^https?:/.test(request.url())) requests.push(request.url());});
const url = pathToFileURL(path.join(root, deck.outputHtml)).href;
const stepCounts = [1, 6, 5, 3, 2];
const states = stepCounts.flatMap((max, index) => Array.from({length:max+1}, (_, step) => ({index, step})));
const state = () => page.locator('#deck>.slide.active').evaluate(s => ({index:Number(s.id.split('-')[1])-1, step:Number(s.dataset.revealed)}));
const isShown = locator => locator.evaluate(e => getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none');
async function reveals(scope, step) {
  for (const element of await scope.locator('.reveal-step').all()) {
    const threshold = Number(await element.getAttribute('data-step'));
    assert.equal(await isShown(element), threshold <= step);
    assert.equal(await element.getAttribute('aria-hidden'), String(threshold > step));
  }
}
async function layout(scope) {
  return scope.evaluate(slide => {
    const issues = [], bounds = slide.getBoundingClientRect();
    const visible = e => getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).display !== 'none';
    for (const e of slide.querySelectorAll('.prompt,.java,.object-title,.attributes,th,td,.solution li,.solution p,.getter-example p')) {
      if (!visible(e)) continue;
      const r = e.getBoundingClientRect();
      if (r.left < bounds.left-1 || r.right > bounds.right+1 || r.top < bounds.top-1 || r.bottom > bounds.bottom+1) issues.push({slide:slide.getAttribute('aria-label'), type:'outside', text:e.textContent});
      if (e.scrollWidth > e.clientWidth+2 || e.scrollHeight > e.clientHeight+2) issues.push({slide:slide.getAttribute('aria-label'), type:'overflow', text:e.textContent});
    }
    const prompt = slide.querySelector('.prompt').getBoundingClientRect();
    const content = slide.querySelector('.content').getBoundingClientRect();
    if (prompt.bottom > content.top) issues.push({slide:slide.id, type:'prompt overlap'});
    const blocks = [...slide.querySelector('.content').children].filter(visible);
    for (let i=0; i<blocks.length-1; i++) if (blocks[i].getBoundingClientRect().bottom > blocks[i+1].getBoundingClientRect().top+1) issues.push({slide:slide.id, type:'content overlap'});
    return issues;
  });
}

try {
  assert.equal(deck.slides.length, 5);
  assert.deepEqual(deck.slides.map(s => s.originalSlide ?? null), [1, 2, null, 3, 4]);
  assert.equal(deck.slides[2].direction, 'terms-to-code');
  assert.notEqual(deck.slides[2].declaration, deck.slides[1].declaration);
  for (const slide of deck.slides) {
    assert.equal(slide.kind, 'question');
    assert.match(slide.question, /^(Beschreibe|Ordne|Erkläre|Ergänze) /);
    assert.ok(slide.solution);
  }
  const source = await fs.readFile(path.resolve(root, deck.sources[0]), 'utf8');
  const taskData = await fs.readFile(path.resolve(root, deck.sources[1]), 'utf8');
  const sheet = await fs.readFile(path.resolve(root, deck.sources[2]), 'utf8');
  const compact = value => value.replace(/\s+/g, '');
  const returnSlide = deck.slides.find(s => s.type === 'return-output');
  const completeSlide = deck.slides.find(s => s.type === 'complete-code');
  for (const method of returnSlide.methods) assert.ok(compact(source).includes(compact(method)), 'Methodenrumpf muss Hund.java entsprechen.');
  for (const [i, object] of deck.slides[0].objects.entries()) {
    assert.ok(source.includes(`Hund ${object.variable} = new Hund(${object.age}, "${object.name}");`));
    const after = deck.slides[0].solution.objects[i];
    assert.equal(after.name, object.name);
    assert.equal(after.age, i === 0 ? 6 : object.age);
  }
  assert.ok(source.includes('alter = neuesAlter;'));
  assert.ok(source.includes('name = neuerName;'));
  for (const line of completeSlide.solution.code.split('\n')) {
    assert.ok(sheet.includes(line));
    assert.ok(taskData.includes(line));
  }
  for (const signature of [...deck.slides.filter(s => s.type === 'signature').map(s => s.declaration), ...completeSlide.declarations]) assert.ok(source.includes(signature));
  assert.ok(sheet.includes(returnSlide.solution.code));
  const html = await fs.readFile(path.join(root, deck.outputHtml), 'utf8');
  assert.ok(html.endsWith(await fs.readFile(path.join(root, deck.referenceModule, 'navigation.html'), 'utf8')), 'Vorhandene Navigation unverändert übernehmen.');
  assert.ok(html.includes(await fs.readFile(path.join(root, deck.referenceModule, 'reference.css'), 'utf8')));
  assert.doesNotMatch(html, /<(script|link|img)\b[^>]*(src|href)\s*=/i);

  // Capture the actual reference for a visual comparison with the new deck.
  const reference = await context.newPage();
  await reference.goto(pathToFileURL(path.join(root, deck.sourcePresentation)).href);
  await reference.screenshot({path:path.join(out, 'reference-question.png')});
  await reference.click('#next');
  await reference.screenshot({path:path.join(out, 'reference-solution.png')});
  await reference.close();

  await page.goto(url);
  assert.equal(await page.locator('#deck>.slide').count(), 5);
  assert.equal(await page.locator('#deck>.slide .prompt').count(), 5);
  assert.deepEqual(await page.locator('#deck>.slide').evaluateAll(slides => slides.map(s => Math.max(...[...s.querySelectorAll('.reveal-step')].map(e => Number(e.dataset.step))))), stepCounts);
  for (const card of await page.locator('#deck .object-card').all()) {
    assert.equal(await card.evaluate(e => getComputedStyle(e).borderRadius), '16px');
    assert.equal(await card.evaluate(e => getComputedStyle(e).overflow), 'hidden');
  }
  assert.ok(await page.locator('#previous').isDisabled());
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  for (const [n, expected] of states.entries()) {
    assert.deepEqual(await state(), expected);
    const slide = page.locator('#deck>.slide.active');
    assert.equal(await slide.locator('.prompt').textContent(), deck.slides[expected.index].question);
    assert.equal(await page.locator('#counter').evaluate(e => e.value), `${expected.index+1} / 5`);
    await reveals(slide, expected.step);
    issues.push(...await layout(slide));
    await presenter.waitForFunction(({index,step,max}) => document.querySelector('#presenter-status').value === `Folie ${index+1} / 5 · ${step ? 'Lösung'+(max > 1 ? ` ${step} / ${max}` : '') : 'Aufgabe'}`, {...expected, max:stepCounts[expected.index]});
    const current = presenter.locator('#presenter-current-stage .slide');
    assert.equal(await current.getAttribute('aria-label'), deck.slides[expected.index].title);
    await reveals(current, expected.step);
    issues.push(...await layout(current));
    if (n < states.length-1) {
      const upcoming = states[n+1], preview = presenter.locator('#presenter-next-stage .slide');
      assert.equal(await preview.getAttribute('aria-label'), deck.slides[upcoming.index].title);
      await reveals(preview, upcoming.step);
      issues.push(...await layout(preview));
    } else assert.ok(await presenter.locator('#presenter-next-stage .presenter-empty').isVisible());
    if (expected.index === 4) {
      for (const [i, line] of (await slide.locator('.exercise-line').all()).entries()) assert.equal(await isShown(line), expected.step < i+1);
    }
    await page.screenshot({path:path.join(out, `${expected.index+1}-${expected.step}.png`)});
    if (n === 0 || n === states.length-1) await presenter.screenshot({path:path.join(out, `presenter-${n}.png`)});
    if (n < states.length-1) await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  for (let n=states.length-2; n>=0; n--) {
    await page.click('#previous');
    assert.deepEqual(await state(), states[n]);
    await reveals(page.locator('#deck>.slide.active'), states[n].step);
  }
  assert.ok(await page.locator('#previous').isDisabled());
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelector('#deck>.slide.active').dataset.revealed === '1');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => document.querySelector('#deck>.slide.active').dataset.revealed === '0');
  for (const [key, expected] of [['ArrowRight',states[1]], ['PageDown',states[2]], ['PageUp',states[1]], ['ArrowLeft',states[0]], ['Space',states[1]], ['End',states.at(-1)], ['Home',states[0]]]) {
    await page.keyboard.press(key);
    assert.deepEqual(await state(), expected);
  }
  await presenter.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('#deck>.slide.active').dataset.revealed === '1');
  for (const expected of states) {
    await page.goto(url + `#folie-${expected.index+1}${expected.step ? '-schritt-'+expected.step : ''}`);
    await page.reload();
    assert.deepEqual(await state(), expected);
  }
  for (const viewport of [{width:1024,height:768}, {width:1920,height:1080}]) {
    await page.setViewportSize(viewport);
    for (const expected of states) {
      await page.goto(url + `#folie-${expected.index+1}${expected.step ? '-schritt-'+expected.step : ''}`);
      issues.push(...await layout(page.locator('#deck>.slide.active')));
    }
    await page.screenshot({path:path.join(out, `screen-${viewport.width}.png`)});
  }
  const report = {slides:deck.slides.length, states:states.length, solutionSteps:stepCounts, browserErrors:errors, networkRequests:requests, layoutIssues:issues, offline:true, sourceComparison:'passed', navigation:'passed', presenter:'passed', scaling:'passed'};
  await fs.writeFile(path.join(out, 'validation.json'), JSON.stringify(report, null, 2));
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  assert.deepEqual(issues, []);
  console.log(JSON.stringify(report));
} finally {
  await browser.close();
}
