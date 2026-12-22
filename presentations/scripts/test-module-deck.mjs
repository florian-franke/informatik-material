import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const htmlPath = path.resolve(process.argv[2] ?? '');
const manifestPath = path.resolve(process.argv[3] ?? '');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: browserExecutable } = process.env;
if (!modules || !browserExecutable) throw new Error('Browserlaufzeit fehlt');

const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: browserExecutable });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  assert.equal(await page.locator('.slide').count(), manifest.slides.length);

  for (let index = 0; index < manifest.slides.length; index++) {
    const definition = manifest.slides[index];
    assert.equal(definition.kind, 'module');
    const resource = manifest.resources[definition.resources[0]];
    const slide = page.locator('.slide').nth(index);
    assert.equal(await slide.locator('header').textContent(), definition.title);
    assert.equal(await slide.locator('.module-instruction').textContent(), definition.instruction);
    assert.equal(await slide.locator('.resource-link').textContent(), resource.displayUrl);
    assert.equal(await slide.locator('.resource-link').getAttribute('href'), resource.url);
    assert.equal(await slide.locator('.qr-link').getAttribute('href'), resource.url);
    assert.equal(await slide.locator('.qr-link img').evaluate(image => image.complete && image.naturalWidth > 0), true);
    if (definition.feature) {
      assert.equal(await slide.locator('.module-feature-label').textContent(), definition.feature.label);
      assert.equal(await slide.locator('.module-feature-background').evaluate(image => image.complete && image.naturalWidth > 0), true);
    }
    assert.equal(await slide.locator('.code').count(), resource.teacherCode ? 1 : 0);
    if (resource.teacherCode) {
      assert.ok((await slide.locator('.code').textContent()).includes(resource.teacherCode));
      assert.equal(await slide.locator('.code').evaluate(code => getComputedStyle(code).visibility), 'hidden');
      const geometry = await slide.evaluate(element => {
        const code = element.querySelector('.code').getBoundingClientRect();
        const qr = element.querySelector('.qr-link').getBoundingClientRect();
        const canvas = element.getBoundingClientRect();
        return {
          codeRight: code.right,
          canvasRight: canvas.right,
          overlapsQr: code.left < qr.right && code.right > qr.left && code.top < qr.bottom && code.bottom > qr.top,
        };
      });
      assert.ok(geometry.codeRight <= geometry.canvasRight, `Folie ${index + 1}: Lehrercode ragt rechts hinaus`);
      assert.equal(geometry.overlapsQr, false, `Folie ${index + 1}: Lehrercode überlappt QR-Code`);
    }
  }

  const state = () => page.evaluate(() => ({
    index: [...document.querySelectorAll('.slide')].indexOf(document.querySelector('.slide.active')),
    codes: document.querySelectorAll('.slide.active .code.revealed').length,
  }));
  for (let index = 0; index < manifest.slides.length; index++) {
    const resource = manifest.resources[manifest.slides[index].resources[0]];
    assert.deepEqual(await state(), { index, codes: 0 });
    if (resource.teacherCode) {
      await page.click('#next');
      assert.deepEqual(await state(), { index, codes: 1 });
    }
    if (index < manifest.slides.length - 1) await page.click('#next');
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log(`${manifest.id}: ${manifest.slides.length} Folien, Links, QR-Bilder und Einblendschritte geprüft.`);
} finally {
  await browser.close();
}
