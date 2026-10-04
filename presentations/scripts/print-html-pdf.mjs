import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(scriptDir, '../..');
const htmlPath = path.resolve(process.argv[2] ?? '');
const pdfPath = path.resolve(process.argv[3] ?? htmlPath.replace(/\.html$/i, '.pdf'));
const runtimeModules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const browserExecutable = process.env.CODEX_BROWSER_EXECUTABLE;

if (!runtimeModules || !browserExecutable) {
  throw new Error('CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE müssen gesetzt sein.');
}
if (!htmlPath.startsWith(workspaceDir + path.sep) || path.extname(htmlPath).toLowerCase() !== '.html') {
  throw new Error('HTML-Eingabe muss im Arbeitsbereich liegen');
}
if (!pdfPath.startsWith(workspaceDir + path.sep) || path.extname(pdfPath).toLowerCase() !== '.pdf') {
  throw new Error('PDF-Ausgabe muss im Arbeitsbereich liegen');
}
try { await fs.access(pdfPath); throw new Error(`Ausgabe existiert bereits: ${pdfPath}`); } catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const { chromium } = await import(pathToFileURL(path.join(runtimeModules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: browserExecutable });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
  const imagesReady = await page.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0));
  if (!imagesReady) throw new Error('Mindestens ein QR-Code konnte nicht geladen werden');
  await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: true });
  console.log(pdfPath);
} finally {
  await browser.close();
}
