import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(await fs.readFile(path.join(workspace, 'presentations/modules/inf7-wiederholung-feste-anzahl/presentation.json'), 'utf8'));
const key = (x, y) => `${x},${y}`;
const boards = [
  { width: 14, height: 3, start: [1, 1], items: [[2, 1]], targets: [[12, 1]], end: [12, 1], type: 'marble' },
  { width: 11, height: 3, start: [0, 1], targets: Array.from({ length: 9 }, (_, i) => [i + 1, 1]), end: [9, 1], type: 'paint' },
  { width: 13, height: 3, start: [0, 1], items: [1, 4, 7, 10].map(x => [x, 1]), targets: [2, 5, 8, 11].map(x => [x, 1]), end: [12, 1], type: 'fish' },
  { width: 15, height: 4, start: [1, 2], targets: [], end: [13, 2], type: 'walk', blocked: [
    ...Array.from({ length: 15 }, (_, x) => [x, 0]), ...Array.from({ length: 15 }, (_, x) => [x, 3]),
    ...[0, 1, 5, 9, 13, 14].map(x => [x, 1]), ...[0, 3, 7, 11, 14].map(x => [x, 2]),
  ] },
];

function simulate(nodes, board) {
  let [x, y] = board.start;
  let carrying = false;
  const remaining = new Set((board.items ?? []).map(([a, b]) => key(a, b)));
  const targets = new Set(board.targets.map(([a, b]) => key(a, b)));
  const completed = new Set();
  const conditionChecks = { true: 0, false: 0 };
  const blocked = new Set((board.blocked ?? []).map(([a, b]) => key(a, b)));
  function run(sequence) {
    for (const node of sequence) {
      if (typeof node !== 'string') {
        if (node.condition) {
          assert.equal(node.condition, 'auf markiertem Feld?');
          const marked = targets.has(key(x, y));
          conditionChecks[marked]++;
          if (marked) run(node.then);
          else if (node.else) run(node.else);
          continue;
        }
        for (let i = 0; i < node.repeat; i++) run(node.body);
        continue;
      }
      if (node === 'gehe nach rechts') x++;
      else if (node === 'gehe nach oben') y--;
      else if (node === 'gehe nach unten') y++;
      else if (node === 'hebe Murmel auf' || node === 'fange Fisch') {
        assert.equal(carrying, false, 'Nur ein Objekt darf getragen werden');
        assert.ok(remaining.delete(key(x, y)), 'Aufheben erfordert ein Objekt auf dem Feld');
        carrying = true;
      } else if (node === 'lege Murmel ab' || node === 'liefere Fisch ab') {
        assert.ok(carrying, 'Abliefern erfordert ein getragenes Objekt');
        assert.ok(targets.has(key(x, y)) && !completed.has(key(x, y)), 'Abliefern nur am freien Ziel');
        completed.add(key(x, y));
        carrying = false;
      } else if (node === 'färbe das Feld') {
        assert.ok(targets.has(key(x, y)), 'Nur markierte Felder färben');
        completed.add(key(x, y));
      } else throw new Error('Unbekannter Befehl: ' + node);
      assert.ok(x >= 0 && x < board.width && y >= 0 && y < board.height, 'Roboter bleibt im Spielfeld');
      assert.ok(!blocked.has(key(x, y)), 'Roboter läuft nicht gegen Bäume');
    }
  }
  run(nodes);
  assert.deepEqual([x, y], board.end);
  assert.equal(carrying, false);
  assert.equal(remaining.size, 0);
  assert.deepEqual([...completed].sort(), [...targets].sort());
  return conditionChecks;
}
assert.deepEqual(manifest.slides.slice(0, 3).map(slide => slide.title), ['Struktogramm: eine Sequenz', 'Muster malen', 'Murmeln']);
const findSlide = title => manifest.slides.find(slide => slide.title === title);
['Murmeln', 'Muster malen', 'Mehr Wiederholungen', 'Zick-Zack'].forEach((title, i) => simulate(findSlide(title).solution.nodes, boards[i]));
assert.ok(findSlide('Struktogramm: eine Sequenz').solution.nodes.every(node => typeof node === 'string'));
simulate(findSlide('Struktogramm: eine Sequenz').solution.nodes, {
  width: 8, height: 7, start: [3, 4], end: [5, 3], targets: [],
  blocked: [[3, 3], [5, 4]],
});
assert.deepEqual(simulate(findSlide('Bedingung und Wiederholung').solution.nodes, {
  width: 16, height: 3, start: [0, 1], end: [15, 1], type: 'paint',
  targets: [3, 6, 7, 8, 11, 12, 14].map(x => [x, 1]),
}), { true: 7, false: 8 });

const modules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath = process.env.CODEX_BROWSER_EXECUTABLE;
if (!modules || !executablePath) throw new Error('Browser-Laufzeit fehlt');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshotDir = path.join(workspace, 'presentations/.build/inf7-wiederholung-feste-anzahl');
await fs.mkdir(screenshotDir, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(), 9);
  assert.ok(await page.locator('#deck img').evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0)));
  assert.ok(await page.locator('#previous').isDisabled());
  const popupPromise = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popupPromise;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage .question-solution')?.classList.contains('revealed'));

  for (const [i, slide] of manifest.slides.slice(0, -1).entries()) {
    assert.equal(await page.locator('.slide.active header').textContent(), slide.title);
    assert.equal(await page.locator('.slide.active .question-solution').evaluate(el => getComputedStyle(el).visibility), 'hidden');
    await page.screenshot({ path: path.join(screenshotDir, `aufgabe-${i + 1}.png`) });
    await page.click('#next');
    assert.equal(await page.locator('.slide.active header').textContent(), slide.title);
    assert.equal(await page.locator('.slide.active .question-solution').evaluate(el => getComputedStyle(el).visibility), 'visible');
    assert.equal(await page.locator('#counter').textContent(), `${i + 1} / 9`);
    const overflows = await page.locator('.slide.active .question-text, .slide.active .robot-review-board, .slide.active .question-solution, .slide.active .ns-command, .slide.active .conditional-rule').evaluateAll(elements => elements.filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.bottom > 710 || rect.right > 1275 || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    }).map(el => el.className));
    assert.deepEqual(overflows, [], 'Kein Inhalt abgeschnitten');
    await page.screenshot({ path: path.join(screenshotDir, `loesung-${i + 1}.png`) });
    await page.click('#previous');
    assert.equal(await page.locator('.slide.active .question-solution.revealed').count(), 0);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
  }
  assert.equal(await page.locator('.slide.active header').textContent(), 'Jugendwettbewerb Informatik');
  assert.equal(await page.locator('.slide.active .summary-main-link a').textContent(), 'bycs.link/Inf7');
  assert.equal(await page.locator('.slide.active .summary-main-link a').getAttribute('href'), 'https://bycs.link/Inf7');
  assert.equal(await page.locator('.slide.active .summary-extra-link').evaluate(el => getComputedStyle(el).visibility), 'hidden');
  await page.screenshot({ path: path.join(screenshotDir, 'abschluss-ohne-hinweis.png') });
  await page.click('#next');
  assert.equal(await page.locator('.slide.active .summary-extra-link.revealed').textContent(), 'Für die Schnellen: bycs.link/Inf7-Wdh3.');
  assert.equal(await page.locator('.slide.active .summary-extra-link a').getAttribute('href'), 'https://bycs.link/Inf7-Wdh3');
  await page.screenshot({ path: path.join(screenshotDir, 'abschluss-mit-hinweis.png') });
  assert.ok(await page.locator('#next').isDisabled());
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage')?.textContent === 'Keine weitere Folie');
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => !document.querySelector('.slide.active .summary-extra-link')?.classList.contains('revealed'));
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => document.querySelector('.slide.active header')?.textContent === 'Bedingung und Wiederholung');
  assert.equal(await page.locator('.slide.active .question-solution.revealed').count(), 1);
  await page.keyboard.press('Home');
  assert.ok(await page.locator('#previous').isDisabled());
  await page.keyboard.press('End');
  assert.ok(await page.locator('#next').isDisabled());
  await page.goto(url + '#folie-4-schritt-1');
  assert.equal(await page.locator('.slide.active .question-solution.revealed').count(), 1);
  assert.deepEqual(errors, []);
  console.log('Sechs Programme gegen die Spielfelder geprüft, einschließlich wahr/falsch; neun Folien, neue Reihenfolge, Einblendungen, Kurzlinks, Tastatur, Hash und Referentenansicht geprüft. Bilder: ' + screenshotDir);
} finally { await browser.close(); }
