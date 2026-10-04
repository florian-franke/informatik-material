import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.join(moduleDir, 'assets');
const runtimeModules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const browserExecutable = process.env.CODEX_BROWSER_EXECUTABLE;
if (!runtimeModules || !browserExecutable) {
  throw new Error('CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE fehlen');
}

const { chromium } = await import(pathToFileURL(path.join(runtimeModules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: browserExecutable });
try {
  await fs.mkdir(assetsDir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const response = await page.goto('https://jwinf.de/contest/public/491/arbeitsheft', {
    waitUntil: 'domcontentloaded', timeout: 30000,
  });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(assetsDir, 'gruppencode-eingabe.png'),
    clip: { x: 790, y: 0, width: 500, height: 65 } });
  const controls = await page.locator('a, button, input').evaluateAll(elements => elements
    .filter(element => /login|murmeln|plattformen|lichter anzünden/i.test(element.innerText))
    .slice(0, 20)
    .map(element => ({ tag: element.tagName, text: element.innerText.trim(), href: element.getAttribute('href'), html: element.outerHTML.slice(0, 400) })));
  const taskHtml = await page.evaluate(() => {
    const names = ['Sequenz: Murmeln', 'Sequenz: Plattformen', 'Sequenz: Lichter anzünden'];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const name = names.find(item => node.nodeValue.trim() === item);
      if (!name) continue;
      const element = node.parentElement;
      const rect = element.getBoundingClientRect();
      element.setAttribute('data-capture-task', String(found.length + 1));
      found.push({ name, x: rect.x, y: rect.y, width: rect.width, height: rect.height });
    }
    return found;
  });
  for (const [index] of taskHtml.entries()) {
    await page.locator(`[data-capture-task="${index + 1}"]`).screenshot({ path: path.join(assetsDir, `sequenz-${index + 1}.png`) });
  }
  const loginButton = page.locator('input[type="submit"]');
  const loginCount = await loginButton.count();
  if (loginCount) {
    await page.evaluate(() => { document.body.style.zoom = '2.5'; });
    await loginButton.first().screenshot({ path: path.join(assetsDir, 'login-button.png') });
  }
  console.log(JSON.stringify({ status: response?.status(), url: page.url(), loginCount, controls, taskHtml }, null, 2));
} finally {
  await browser.close();
}
