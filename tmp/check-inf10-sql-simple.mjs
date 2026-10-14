import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const manifest = JSON.parse(await fs.readFile('presentations/modules/inf10-aufgabe-5-sql-wiederholung/presentation.json', 'utf8'));
assert.equal(manifest.slides.length, 6);
assert.ok(!/\b(AND|OR)\b/.test(JSON.stringify(manifest.slides)));
const url = pathToFileURL(path.resolve(manifest.outputHtml)).href;
const out = path.resolve('tmp/inf10-sql-simple-check');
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
  assert.equal(await page.locator('#deck > .slide').count(), 6);
  assert.ok(await page.locator('#previous').isDisabled());
  const problems = [];
  for (let index = 0; index < 6; index++) {
    assert.equal((await state()).index, index);
    assert.equal((await state()).revealed, 0);
    assert.equal(await page.locator('.slide.active .question-prompt').textContent(), manifest.slides[index].question);
    for (const solved of [false, true]) {
      if (solved) await page.click('#next');
      assert.deepEqual(await state(), { index, revealed: solved ? 1 : 0, counter: `${index + 1} / 6` });
      const layout = await page.locator('#deck > .slide.active').evaluate(slide => {
        const boundary = slide.getBoundingClientRect();
        const visible = el => getComputedStyle(el).visibility === 'visible';
        const issues = [...slide.querySelectorAll('p,li,pre,h2')].filter(visible).flatMap(el => {
          const r = el.getBoundingClientRect();
          return r.bottom > boundary.bottom + 1 || r.right > boundary.right + 1 || r.left < boundary.left - 1 || el.scrollWidth > el.clientWidth + 1 ? [el.textContent.trim()] : [];
        });
        const blocks = [...slide.querySelectorAll('.question-text,.sql-context,.question-solution')].filter(visible);
        for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
          const a = blocks[i].getBoundingClientRect(), b = blocks[j].getBoundingClientRect();
          if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push('Overlapping content blocks');
        }
        return issues;
      });
      problems.push(...layout.map(text => ({ slide: index + 1, solved, text })));
      await page.screenshot({ path: path.join(out, `${index + 1}-${solved ? 'solution' : 'question'}.png`) });
    }
    if (index < 5) await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  for (let index = 5; index >= 0; index--) {
    await page.click('#previous');
    assert.deepEqual(await state(), { index, revealed: 0, counter: `${index + 1} / 6` });
    if (index > 0) {
      await page.click('#previous');
      assert.equal((await state()).revealed, 1);
      assert.equal((await state()).index, index - 1);
    }
  }
  assert.ok(await page.locator('#previous').isDisabled());
  await page.keyboard.press('Space');
  assert.equal((await state()).revealed, 1);
  await page.keyboard.press('PageDown');
  assert.equal((await state()).index, 1);
  await page.keyboard.press('ArrowRight');
  assert.equal((await state()).revealed, 1);
  await page.keyboard.press('ArrowLeft');
  assert.equal((await state()).revealed, 0);
  await page.keyboard.press('PageUp');
  assert.equal((await state()).index, 0);
  await page.keyboard.press('Home');
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.includes('Folie 1 / 6'));
  assert.equal(await presenter.locator('#presenter-current-stage .revealed').count(), 0);
  assert.equal(await presenter.locator('#presenter-next-stage .revealed').count(), 1);
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelector('.slide.active .revealed'));
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage header').textContent === 'Mitglieder aus Deutschland');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => !document.querySelector('.slide.active .revealed'));
  await page.keyboard.press('End');
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage .presenter-empty'));
  await presenter.close();
  await page.goto(url + '#folie-3-schritt-1');
  assert.equal((await state()).index, 2);
  assert.equal((await state()).revealed, 1);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.screenshot({ path: path.join(out, 'cloze-large.png') });
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ slides: 6, states: 12, browserErrors: errors, layoutProblems: problems, navigation: 'passed', presenter: 'passed', hash: 'passed' }));
  assert.deepEqual(problems, []);
} finally { await browser.close(); }
