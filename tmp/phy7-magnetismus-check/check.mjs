import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const manifest = JSON.parse(await fs.readFile('presentations/modules/phy7-magnetismus/presentation.json', 'utf8'));
const output = path.resolve('tmp/phy7-magnetismus-check');
const url = pathToFileURL(path.resolve(manifest.outputHtml)).href;
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  const state = () => page.evaluate(() => ({
    index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
    revealed: document.querySelectorAll('#deck > .slide.active .reveal-step.revealed').length,
    counter: document.querySelector('#counter').value
  }));
  assert.equal(await page.locator('#deck > .slide').count(), 5);
  assert.ok(await page.locator('#previous').isDisabled());
  for (let index = 0; index < 5; index++) {
    for (const solved of [false, true]) {
      if (solved) await page.click('#next');
      assert.deepEqual(await state(), { index, revealed: Number(solved), counter: `${index + 1} / 5` });
      assert.equal(await page.locator('.slide.active .question-prompt').textContent(), manifest.slides[index].question);
      const problems = await page.locator('#deck > .slide.active').evaluate(slide => {
        const bounds = slide.getBoundingClientRect();
        const visible = el => getComputedStyle(el).visibility === 'visible';
        const elements = [...slide.querySelectorAll('p,li,h2,header,.question-solution')].filter(visible);
        const failures = elements.filter(el => {
          const r = el.getBoundingClientRect();
          return r.bottom > bounds.bottom + 1 || r.right > bounds.right + 1 || r.left < bounds.left - 1 || el.scrollWidth > el.clientWidth + 1;
        }).map(el => el.textContent.trim());
        const solution = slide.querySelector('.question-solution');
        if (visible(solution) && slide.querySelector('.question-text').getBoundingClientRect().bottom > solution.getBoundingClientRect().top) failures.push('Question overlaps solution');
        const title = slide.querySelector('header');
        const range = document.createRange();
        range.selectNodeContents(title);
        if (range.getBoundingClientRect().right > document.querySelector('nav').getBoundingClientRect().left) failures.push('Title overlaps navigation');
        return failures;
      });
      assert.deepEqual(problems, [], `Layout on slide ${index + 1}, solution: ${solved}`);
      await page.screenshot({ path: path.join(output, `${index + 1}-${solved ? 'solution' : 'question'}.png`) });
    }
    if (index < 4) await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  for (let step = 8; step >= 0; step--) {
    await page.click('#previous');
    assert.deepEqual(await state(), { index: Math.floor(step / 2), revealed: step % 2, counter: `${Math.floor(step / 2) + 1} / 5` });
  }
  assert.ok(await page.locator('#previous').isDisabled());
  for (const [key, index, revealed] of [['ArrowRight',0,1],['PageDown',1,0],['Space',1,1],['ArrowLeft',1,0],['PageUp',0,1],['Home',0,0],['End',4,1],['Home',0,0]]) {
    await page.keyboard.press(key);
    assert.equal((await state()).index, index);
    assert.equal((await state()).revealed, revealed);
  }
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.includes('Folie 1 / 5'));
  assert.equal(await presenter.locator('#presenter-current-stage .revealed').count(), 0);
  assert.equal(await presenter.locator('#presenter-next-stage .revealed').count(), 1);
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelector('.slide.active .revealed'));
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage header').textContent === 'Magnetismus: Reichweite');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => !document.querySelector('.slide.active .revealed'));
  await page.keyboard.press('End');
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage .presenter-empty'));
  await presenter.screenshot({ path: path.join(output, 'presenter.png') });
  await presenter.close();
  await page.goto(url + '#folie-3-schritt-1');
  assert.equal((await state()).index, 2);
  assert.equal((await state()).revealed, 1);
  for (const viewport of [{width:1920,height:1080},{width:1024,height:768}]) {
    await page.setViewportSize(viewport);
    await page.waitForFunction(() => {
      const r = document.querySelector('#deck').getBoundingClientRect();
      return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
    });
  }
  assert.deepEqual(errors, []);
  console.log('Verified: 5 questions / 10 states, layout, forward/back navigation, keyboard, presenter synchronization, hash links, viewport scaling.');
} finally {
  await browser.close();
}
