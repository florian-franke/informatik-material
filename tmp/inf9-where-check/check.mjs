import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = process.cwd();
const output = path.join(root, 'tmp/inf9-where-check');
const manifest = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules/inf9-aufgabe-4-where/presentation.json'), 'utf8'));
const { chromium } = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: process.env.CODEX_BROWSER_EXECUTABLE });
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(root, manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(), 5);
  const state = () => page.evaluate(() => ({ hash: location.hash || '#folie-1', count: document.querySelectorAll('#deck > .slide.active .reveal-step.revealed').length }));
  const states = [];
  for (let i = 0; i < 5; i++) {
    const slide = page.locator('#deck > .slide.active');
    assert.equal(await slide.locator('.question-prompt').isVisible(), true);
    assert.equal(await slide.locator('.reveal-step.revealed').count(), 0);
    await page.screenshot({ path: path.join(output, `${i + 1}-frage.png`) });
    const steps = await slide.evaluate(el => Math.max(...[...el.querySelectorAll('.reveal-step')].map(x => Number(x.dataset.step))));
    for (let step = 0; step <= steps; step++) {
      if (step) await page.locator('#next').click();
      states.push(await state());
      const issues = await slide.evaluate(el => {
        const canvas = el.getBoundingClientRect();
        const selectors = ['.question-text', '.sql-context', '.question-solution', '.cloze-context'];
        const nodes = selectors.flatMap(s => [...el.querySelectorAll(s)]).filter(x => getComputedStyle(x).visibility === 'visible');
        const issues = [];
        for (const node of nodes) {
          const r = node.getBoundingClientRect();
          if (r.left < canvas.left - 1 || r.right > canvas.right + 1 || r.bottom > canvas.bottom + 1) issues.push(`overflow: ${node.className} ${r.bottom}`);
          if (node.scrollWidth > node.clientWidth + 1) issues.push(`horizontal overflow: ${node.className}`);
        }
        for (let a = 0; a < nodes.length; a++) for (let b = a + 1; b < nodes.length; b++) {
          const x = nodes[a].getBoundingClientRect(), y = nodes[b].getBoundingClientRect();
          if (x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) issues.push(`overlap: ${nodes[a].className}, ${nodes[b].className}`);
        }
        return issues;
      });
      assert.deepEqual(issues, [], `Folie ${i + 1}, Schritt ${step}`);
    }
    await page.screenshot({ path: path.join(output, `${i + 1}-loesung.png`) });
    if (i < 4) await page.keyboard.press('ArrowRight');
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  for (let index = states.length - 2; index >= 0; index--) {
    await page.keyboard.press('ArrowLeft');
    assert.deepEqual(await state(), states[index]);
  }
  assert.equal(await page.locator('#previous').isDisabled(), true);
  for (const size of [{ width: 960, height: 540 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size);
    await page.reload();
    const box = await page.locator('#deck > .slide.active').boundingBox();
    assert.ok(box.x >= -1 && box.y >= -1 && box.x + box.width <= size.width + 1 && box.y + box.height <= size.height + 1);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url + '#folie-3-schritt-1');
  assert.equal((await state()).hash, '#folie-3-schritt-1');
  assert.equal(await page.locator('#deck > .slide.active .cloze-answer.revealed').count(), 1);
  const popupPromise = page.waitForEvent('popup');
  await page.locator('#open-presenter').click();
  const presenter = await popupPromise;
  await presenter.waitForLoadState();
  await presenter.locator('#presenter-current-stage .slide').waitFor();
  assert.equal(await presenter.locator('#presenter-current-stage .cloze-answer.revealed').count(), 1);
  assert.equal(await presenter.locator('#presenter-next-stage .cloze-answer.revealed').count(), 2);
  await presenter.locator('#presenter-next').click();
  await page.waitForFunction(() => location.hash === '#folie-3-schritt-2');
  await presenter.close();
  assert.deepEqual(errors, []);
  console.log(`Browser: 5 Folien, ${states.length} Zustände vorwärts/rückwärts, Offlinebetrieb, Skalierung, gespeicherter Zustand und Referentenansicht geprüft.`);
} finally { await browser.close(); }


