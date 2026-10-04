import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const htmlPath = path.resolve(process.argv[2] ?? '');
const manifestPath = path.resolve(process.argv[3] ?? 'presentations/modules/inf10-datenbanken/presentation.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: browserExecutable } = process.env;
if (!modules || !browserExecutable) throw new Error('Browserlaufzeit fehlt');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: browserExecutable });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  assert.equal(await page.locator('.slide').count(), 7);
  const decodedQr = await page.evaluate(async () => {
    if (!('BarcodeDetector' in window)) return null;
    const detector = new BarcodeDetector({ formats: ['qr_code'] });
    const results = await detector.detect(document.querySelector('.slide img'));
    return results.map(result => result.rawValue);
  });
  if (decodedQr) {
    assert.deepEqual(decodedQr, ['https://bycs.link/Inf-10']);
    console.log('QR-Code dekodiert: ' + decodedQr[0]);
  } else {
    console.log('BarcodeDetector nicht verfügbar; QR-Datei visuell geladen.');
  }

  for (let index = 0; index < manifest.slides.length; index++) {
    const definition = manifest.slides[index];
    const item = manifest.resources[definition.resources[0]];
    const slide = page.locator('.slide').nth(index);
    assert.equal(await slide.locator('header').textContent(), definition.title);
    assert.equal(await slide.locator('.resource-link').textContent(), 'bycs.link/Inf-10');
    assert.equal(await slide.locator('.resource-link').getAttribute('href'), 'https://bycs.link/Inf-10');
    assert.equal(await slide.locator('.qr-link').getAttribute('href'), 'https://bycs.link/Inf-10');
    assert.equal(await slide.locator('.module-instruction').textContent(), definition.instruction);
    assert.equal(await slide.locator('.code').count(), item.teacherCode ? 1 : 0);
    if (item.teacherCode) assert.ok((await slide.locator('.code').textContent()).includes(item.teacherCode));
    assert.equal(await slide.locator('img').evaluate(image => image.complete && image.naturalWidth > 0), true);
  }

  const state = () => page.evaluate(() => ({
    slide: [...document.querySelectorAll('.slide')].indexOf(document.querySelector('.slide.active')),
    codes: document.querySelectorAll('.slide.active .code.revealed').length,
  }));
  assert.deepEqual(await state(), { slide: 0, codes: 0 });
  await page.click('#next');
  assert.deepEqual(await state(), { slide: 0, codes: 1 });
  await page.click('#next');
  assert.deepEqual(await state(), { slide: 1, codes: 0 });

  const popupPromise = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popupPromise;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.getElementById('presenter-status')?.value?.includes('Folie 2 / 7'));
  assert.equal(await presenter.locator('#presenter-current-stage .module-instruction').textContent(), 'Klicke auf Aufgabe 2.');
  assert.equal(await presenter.locator('#presenter-next-stage .code.revealed').count(), 1);
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => document.querySelectorAll('.slide.active .code.revealed').length === 1);
  assert.deepEqual(await state(), { slide: 1, codes: 1 });
  await presenter.close();

  await page.goto(pathToFileURL(htmlPath).href + '#folie-7', { waitUntil: 'load' });
  assert.deepEqual(await state(), { slide: 6, codes: 0 });
  assert.equal(await page.locator('#next').isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log('Sieben Modulfolien, Links, QR-Bilder, Codes und Referentenansicht geprüft.');
} finally {
  await browser.close();
}

