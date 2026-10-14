import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const html = path.resolve('inf9/1-Tabellenkalkulation/5b-DFD-mit-WENN/wiederholungs-praesentation.html');
const url = pathToFileURL(html).href;
const out = path.resolve('tmp/inf9-dfd-wenn-check');
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  const state = () => page.evaluate(() => ({
    index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
    revealed: document.querySelectorAll('#deck > .slide.active .reveal-step.revealed').length,
    counter: document.querySelector('#counter').value,
  }));
  assert.equal(await page.locator('#deck > .slide').count(), 7);
  assert.ok(await page.locator('#previous').isDisabled());
  const problems = [];
  for (let index = 0; index < 7; index++) {
    assert.equal((await state()).index, index);
    assert.equal((await state()).revealed, 0);
    for (const solved of [false, true]) {
      if (solved) await page.click('#next');
      assert.equal((await state()).counter, `${index + 1} / 7`);
      assert.equal((await state()).revealed > 0, solved);
      const cropped = await page.locator('.slide.active').evaluate(slide => {
        const boundary = slide.getBoundingClientRect();
        return [...slide.querySelectorAll('p,li,pre,table,svg')].filter(el => getComputedStyle(el).visibility === 'visible')
          .filter(el => { const r = el.getBoundingClientRect(); return r.bottom > boundary.bottom + 1 || r.right > boundary.right + 1 || r.left < boundary.left - 1; })
          .map(el => ({ tag: el.tagName, text: el.textContent.trim(), rect: el.getBoundingClientRect().toJSON() }));
      });
      problems.push(...cropped.map(item => ({ index: index + 1, solved, ...item })));
      await page.screenshot({ path: path.join(out, `${index + 1}-${solved ? 'solution' : 'question'}.png`) });
    }
    if (index < 6) await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  await page.keyboard.press('ArrowLeft');
  assert.equal((await state()).revealed, 0);
  await page.keyboard.press('PageUp');
  assert.equal((await state()).index, 5);
  assert.ok((await state()).revealed > 0);
  await page.keyboard.press('Home');
  assert.equal((await state()).index, 0);
  await page.keyboard.press('Space');
  assert.ok((await state()).revealed > 0);
  await page.keyboard.press('PageDown');
  assert.equal((await state()).index, 1);
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.includes('Folie 2 / 7'));
  assert.equal(await presenter.locator('#presenter-current-stage .revealed').count(), 0);
  assert.equal(await presenter.locator('#presenter-next-stage .revealed').count(), 1);
  assert.equal(await presenter.locator('#presenter-next-stage .dfd-svg').count(), 1);
  assert.equal(await presenter.locator('#presenter-current-stage .dfd-edge').first().getAttribute('marker-end'), 'url(#presenter-current-stage-dfd-arrow-2-context)');
  assert.equal(await presenter.locator('#presenter-next-stage .dfd-edge').first().getAttribute('marker-end'), 'url(#presenter-next-stage-dfd-arrow-2-context)');
  await presenter.screenshot({ path: path.join(out, 'presenter.png') });
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelector('.slide.active .revealed'));
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage header').textContent === 'Notengeld berechnen');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => !document.querySelector('.slide.active .revealed'));
  await page.keyboard.press('End');
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage .presenter-empty'));
  await presenter.close();
  await page.goto(url + '#folie-5-schritt-1');
  assert.equal((await state()).index, 4);
  assert.ok((await state()).revealed > 0);
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(out, 'print-check.pdf'), preferCSSPageSize: true, printBackground: true });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ slides: 7, states: 14, browserErrors: errors, layoutProblems: problems, presenter: 'passed', keyboard: 'passed', hash: 'passed' }, null, 2));
  assert.deepEqual(problems, []);
} finally { await browser.close(); }
