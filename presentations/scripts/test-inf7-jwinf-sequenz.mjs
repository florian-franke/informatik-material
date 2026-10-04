import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const presentationDir = path.resolve(scriptDir, '..');
const manifestPath = path.join(presentationDir, 'modules/inf7-jwinf-sequenz/presentation.json');
const runtimeModules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const browserExecutable = process.env.CODEX_BROWSER_EXECUTABLE;
if (!runtimeModules || !browserExecutable) {
  throw new Error('CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE fehlen');
}

const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const htmlPath = path.resolve(presentationDir, '..', manifest.outputHtml);
const target = 'https://jwinf.de/contest/public/491/arbeitsheft';
assert.equal(manifest.resources.arbeitsheft.url, target);
const qrSource = await fs.readFile(path.join(path.dirname(manifestPath), 'make-qr.py'), 'utf8');
assert.ok(qrSource.includes(`URL = "${target}"`), 'QR-Generator und sichtbarer Link müssen dieselbe URL verwenden');

const { chromium } = await import(pathToFileURL(path.join(runtimeModules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: browserExecutable });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  const screenshotDir = await fs.mkdtemp(path.join(os.tmpdir(), 'inf7-jwinf-qa-'));

  async function slideState() {
    return page.evaluate(() => {
      const slide = document.querySelector('.slide.active');
      return {
        title: slide.querySelector('header')?.textContent,
        visibleCodes: [...slide.querySelectorAll('.code')].filter(code => getComputedStyle(code).visibility === 'visible').length,
        activeStep: slide.querySelector('.sequence-item.current .sequence-number')?.textContent ?? null,
      };
    });
  }
  async function capture(number, suffix = '') {
    await page.screenshot({ path: path.join(screenshotDir, `folie-${number}${suffix}.png`) });
  }

  assert.equal(await page.locator('.slide').count(), 12);
  assert.deepEqual(await slideState(), { title: 'Arbeitsheft öffnen', visibleCodes: 0, activeStep: null });
  assert.equal(await page.locator('.slide.active .resource-link').getAttribute('href'), target);
  assert.equal(await page.locator('.slide.active .qr-link').getAttribute('href'), target);
  assert.ok(await page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)));
  await capture(1);

  await page.click('#next');
  assert.equal((await slideState()).title, 'Login oben rechts');
  await capture(2);
  await page.click('#next');
  assert.deepEqual(await slideState(), { title: 'Code eingeben, dann Login', visibleCodes: 0, activeStep: null });
  await capture(3);

  const popupPromise = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popupPromise;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.getElementById('presenter-status')?.value === 'Folie 3 / 12 · Lehrercodes 0 / 1');
  assert.equal(await presenter.locator('#presenter-next-stage .code.revealed').count(), 1);
  await presenter.screenshot({ path: path.join(screenshotDir, 'referentenansicht-vor-code.png') });

  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelectorAll('.slide.active .code.revealed').length === 1);
  assert.deepEqual(await slideState(), { title: 'Code eingeben, dann Login', visibleCodes: 1, activeStep: null });
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage header')?.textContent === 'Sequenz: Murmeln');
  await capture(3, '-mit-code');

  for (const [index, name] of manifest.sequence.entries()) {
    await page.click('#next');
    assert.deepEqual(await slideState(), { title: `Sequenz: ${name}`, visibleCodes: 0, activeStep: String(index + 1) });
    const labels = await page.locator('.slide.active .sequence-item span:last-child').allTextContents();
    assert.deepEqual(labels, manifest.sequence);
    await capture(index + 4);
  }
  await page.click('#next');
  assert.equal((await slideState()).title, 'Viele gleiche Bausteine');
  assert.equal(await page.locator('.slide.active .repeat-board img').count(), 1);
  assert.equal(await page.locator('.slide.active .robot-block.revealed').count(), 0);
  await capture(7);
  for (let step = 1; step <= 13; step++) {
    await page.click('#next');
    assert.equal(await page.locator('.slide.active .robot-block.revealed').count(), Math.min(step, 12));
    assert.equal(await page.locator('.slide.active .repeat-punchline.revealed').count(), step === 13 ? 1 : 0);
    if (step === 12) {
      await presenter.waitForFunction(() => document.getElementById('presenter-status')?.value === 'Folie 7 / 12 · Einblendungen 12 / 13');
      assert.equal(await presenter.locator('#presenter-next-stage .repeat-punchline.revealed').count(), 1);
    }
  }
  await capture(7, '-vollstaendig');
  await page.click('#next');
  assert.equal((await slideState()).title, 'Wiederholung mit fester Anzahl');
  assert.equal(await page.locator('.slide.active .loop-shell.revealed').count(), 0);
  await capture(8);
  for (let step = 1; step <= 4; step++) {
    await page.click('#next');
    assert.equal(await page.locator('.slide.active .loop-shell.revealed').count(), 1);
    assert.equal(await page.locator('.slide.active .loop-body .robot-block.revealed').count(), step >= 2 ? 1 : 0);
    assert.equal(await page.locator('.slide.active .repeat-payoff.revealed').count(), step >= 3 ? 1 : 0);
    assert.equal(await page.locator('.slide.active .repeat-rule-note.revealed').count(), step >= 4 ? 1 : 0);
  }
  await capture(8, '-vollstaendig');
  await page.click('#previous');
  assert.equal(await page.locator('.slide.active .repeat-rule-note.revealed').count(), 0);
  await page.click('#next');
  for (const [index, name] of manifest.repeatTasks.entries()) {
    await page.click('#next');
    assert.equal((await slideState()).title, `Wiederholung mit fester Anzahl: ${name}`);
    assert.equal(await page.locator('.slide.active .repeat-task-list li.current').textContent(), name);
    assert.deepEqual(await page.locator('.slide.active .repeat-task-list li').allTextContents(), manifest.repeatTasks);
    await capture(index + 9);
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage')?.textContent === 'Keine weitere Folie');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => document.querySelector('.slide.active header')?.textContent === 'Wiederholung mit fester Anzahl: Mehr Wiederholungen');
  assert.deepEqual(errors, []);
  console.log('Zwölf Folien, URL/QR-Link, Einblendung, beide Aufgabenfolgen, Offline-Bilder und Referentenansicht geprüft. Prüfbilder: ' + screenshotDir);
} finally {
  await browser.close();
}
