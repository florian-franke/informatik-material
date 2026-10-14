import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import sharp from 'file:///C:/Users/ffran/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp/dist/index.mjs';

const output = path.resolve('tmp/class-presentations-check');
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const findings = [];
try {
  for (const id of ['inf10-datenbanken', 'inf11-ki', 'phy11-kreisbewegungen']) {
    const manifest = JSON.parse(await fs.readFile(`presentations/modules/${id}/presentation.json`, 'utf8'));
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(pathToFileURL(path.resolve(manifest.outputHtml)).href);
    const count = manifest.slides.length;
    const tiles = [];
    for (let index = 0; index < count; index++) {
      await page.evaluate(({ index }) => show(index, stepCount(index)), { index });
      const issues = await page.locator('.slide.active').evaluate(slide => {
        const result = [];
        const qr = slide.querySelector('.qr-link').getBoundingClientRect();
        for (const item of slide.querySelectorAll('header, .resource-link, .module-instruction, .code-label')) {
          const box = item.getBoundingClientRect();
          if (item.scrollWidth > item.clientWidth + 2 || item.scrollHeight > item.clientHeight + 2) result.push(`${item.className || 'header'}: Textüberlauf`);
          if (item.matches('.module-instruction, .code-label') && box.left < qr.right && box.right > qr.left && box.top < qr.bottom && box.bottom > qr.top) result.push(`${item.className}: Überlappung mit QR-Code`);
          if (box.right > 1280 || box.bottom > 720) result.push(`${item.className || 'header'}: außerhalb der Folie`);
        }
        return result;
      });
      if (issues.length) findings.push({ id, slide: index + 1, issues });
      const file = path.join(output, `${id}-${String(index + 1).padStart(2, '0')}.png`);
      await page.screenshot({ path: file });
      tiles.push(await sharp(file).resize(640, 360).toBuffer());
    }
    for (let start = 0; start < tiles.length; start += 4) {
      await sharp({ create: { width: 1280, height: 720, channels: 3, background: '#fff' } })
        .composite(tiles.slice(start, start + 4).map((input, n) => ({ input, left: (n % 2) * 640, top: Math.floor(n / 2) * 360 })))
        .png().toFile(path.join(output, `${id}-contact-${start + 1}.png`));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(JSON.stringify(findings, null, 2));
