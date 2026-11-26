import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zu Programmierung Aufgabe 1 (Variablen und Datentypen):
// zuerst die Quelldaten gegen Lernmodul und Sicherungsblatt und die Java-Beispiele
// durch Nachrechnen, danach mit Playwright alle Zustände der HTML-Ausgabe.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-prog-aufgabe-1-variablen/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');
const slides = manifest.slides;
const SLIDES = 5;
// Einblendschritte: 5 Fachbegriffe + Hinweis, 4 Tabellenzeilen + Hinweis, 3 Fehler,
// 4 Stichpunkte, 5 Codezeilen + Hinweis.
const STEPS = [6, 5, 3, 4, 6];
const plain = text => text.replace(/`/g, '');

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.inlineCode, true);
assert.equal(slides.length, SLIDES);
assert.ok(slides.every(slide => slide.kind === 'question' && !/\bDeute\b/.test(slide.question)));

const sheet = await fs.readFile(path.join(material, 'sicherungsblatt-aufgabe-1-loesungen.tex'), 'utf8');
const spec = await fs.readFile(path.join(material, 'aufgabe1-spezifikation.md'), 'utf8');
for (const term of ['Deklaration', 'Initialisierung', 'Wertzuweisung']) assert.ok(sheet.includes(term), term);
for (const cause of ['Der Wert passt nicht zum Datentyp', 'wurde nicht deklariert', 'hat beim Lesen noch keinen Wert']) {
  assert.ok(spec.includes(cause), cause);
}

// Keine Bezeichner aus dem Lernmodul (neue Situationen).
const allCode = [
  ...slides[0].context.rows.map(row => row[0]), ...slides[1].context.rows.map(row => row[1]),
  ...slides[2].context.lines, ...slides[3].context.lines, ...slides[4].solution.lines,
].join('\n');
for (const name of ['a', 'b', 'sum', 'summe', 'name', 'text', 'punkte', 'spieler1', 'gesamt', 'r', 't', 'm1', 'anzeige']) {
  assert.equal(new RegExp(`\\b${name}\\b`).test(allCode), false, `Bezeichner aus dem Lernmodul: ${name}`);
}

// Aufgabe 1: Fachbegriffe in Programmreihenfolge.
assert.deepEqual(slides[0].context.rows.map(row => [row[0], row[1].answer]), [
  ['int leben;', 'Deklaration'],
  ['leben = 3;', 'Initialisierung'],
  ['String level = "Wald";', 'Deklaration und Initialisierung'],
  ['leben = leben - 1;', 'Wertzuweisung'],
  ['level = "Höhle";', 'Wertzuweisung'],
]);

// Java-Anweisungen ohne Klasse nachrechnen (nur die hier verwendeten Sprachmittel).
function run(lines) {
  const vars = {};
  const output = [];
  const trace = [];
  const evaluate = expression => Function(...Object.keys(vars), `return (${expression});`)(...Object.values(vars));
  for (const line of lines) {
    let match;
    if ((match = line.match(/^(?:int|double|String|boolean) (\w+) = (.+);$/)) || (match = line.match(/^(\w+) = (.+);$/))) {
      vars[match[1]] = evaluate(match[2]);
    } else if ((match = line.match(/^(\w+)\+\+;$/))) {
      vars[match[1]] += 1;
    } else if ((match = line.match(/^System\.out\.println\((.+)\);$/))) {
      output.push(String(evaluate(match[1])));
    } else {
      throw new Error(`Nicht unterstützt: ${line}`);
    }
    trace.push({ ...vars });
  }
  return { output, trace };
}

// Aufgabe 2: Schreibtischlauf.
const traceRows = slides[1].context.rows;
const { trace } = run(traceRows.map(row => row[1]));
traceRows.forEach((row, index) => {
  const cell = value => typeof value === 'string' ? value : value.answer;
  assert.equal(cell(row[2]), String(trace[index].muenzen), `muenzen nach Zeile ${index + 1}`);
  assert.equal(cell(row[3]), index === 0 ? '–' : String(trace[index].bonus), `bonus nach Zeile ${index + 1}`);
});
assert.ok(traceRows.slice(1).every(row => typeof row[2] === 'object' && typeof row[3] === 'object'));

// Aufgabe 3: genau die Zeilen 4, 6 und 7 sind fehlerhaft und werden einzeln markiert.
const errorLines = slides[2].context.lines;
assert.deepEqual(slides[2].solution.items.map(item => item.highlightLine), [3, 5, 6]);
assert.match(errorLines[3], /^double \w+ = "[^"]*";$/);
assert.ok(!errorLines.slice(0, 5).some(line => /^personen\b|^(?:int|double) personen\b/.test(line)));
assert.equal(errorLines[0], 'String ziel;');
assert.ok(!errorLines.slice(1, 6).some(line => /^ziel =/.test(line)));
const corrected = ['String ziel = "Berlin";', ...errorLines.slice(1, 3), 'double preis = 12.5;', errorLines[4],
  'int personen = schueler + lehrkraefte;', errorLines[6]];
assert.deepEqual(run(corrected).output, ['Fahrt nach Berlin']);

// Aufgabe 4 und 5: Ausgaben.
assert.deepEqual(run(slides[3].context.lines).output, ['Kira erreicht Level 3!']);
assert.equal(slides[3].solution.items[0], 'Ausgabe: `Kira erreicht Level 3!`');
assert.deepEqual(run(slides[4].solution.lines).output, ['Bello ist jetzt 5 Jahre alt.']);

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-prog-variablen');
await fs.mkdir(screenshots, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  const errors = [];
  const layoutIssues = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(), SLIDES);
  const state = () => page.evaluate(() => {
    const match = location.hash.match(/^#folie-(\d+)(?:-schritt-(\d+))?$/);
    return {
      index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
      revealed: match ? Number(match[2] ?? 0) : 0,
      counter: document.getElementById('counter').value,
    };
  });
  assert.equal(await page.locator('#previous').isDisabled(), true);
  let states = 0;
  for (let index = 0; index < SLIDES; index++) {
    for (let step = 0; step <= STEPS[index]; step++) {
      states++;
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      const visibleSteps = await page.locator('#deck > .slide.active .reveal-step').evaluateAll(items =>
        items.filter(item => getComputedStyle(item).visibility === 'visible').map(item => Number(item.dataset.step)));
      assert.ok(visibleSteps.every(value => value <= step), `Folie ${index + 1}: keine vorzeitige Lösung`);
      assert.equal(await page.locator('#deck > .slide.active .question-prompt').textContent(), plain(slides[index].question));
      if (index === 2) assert.equal(await page.locator('#folie-3 .code-mark.revealed').count(), step);
      const issues = await page.evaluate(() => {
        const slide = document.querySelector('#deck > .slide.active');
        const canvas = slide.getBoundingClientRect();
        const visible = element => getComputedStyle(element).visibility === 'visible' && element.getClientRects().length;
        const problems = [];
        for (const element of slide.querySelectorAll('*')) {
          if (!visible(element)) continue;
          const rect = element.getBoundingClientRect();
          if (rect.left < canvas.left - 1 || rect.right > canvas.right + 1 || rect.top < canvas.top - 1 || rect.bottom > canvas.bottom + 1)
            problems.push(`Außerhalb der Folie: ${element.className || element.tagName}`);
        }
        // Code und Text dürfen nicht über ihren Kasten hinauslaufen.
        const range = document.createRange();
        for (const element of slide.querySelectorAll('.code-text, .inline-code, li, td code, .code-solution .code-line, p')) {
          if (!visible(element)) continue;
          const box = element.closest('pre, .question-solution, td, .question-text, .fill-table-wrap');
          if (!box) continue;
          range.selectNodeContents(element);
          if ([...range.getClientRects()].some(rect => rect.right > box.getBoundingClientRect().right + 1))
            problems.push(`Textüberlauf: ${element.textContent}`);
        }
        const groups = [...slide.children].filter(element => visible(element) && element.matches('.question-text, .code-context, .fill-table-wrap, .question-solution'));
        for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
          const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
            problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
        }
        return problems;
      });
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await page.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await page.click('#next');
    }
    if (index < SLIDES - 1) await page.click('#next');
  }
  assert.equal(states, STEPS.reduce((sum, steps) => sum + steps + 1, 0));
  assert.equal(await page.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await page.click('#previous');
    }
  }
  assert.equal(await page.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await page.keyboard.press(key);
  assert.deepEqual(await state(), { index: 0, revealed: 3, counter: `1 / ${SLIDES}` });
  await page.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: STEPS[SLIDES - 1], counter: `${SLIDES} / ${SLIDES}` });
  await page.keyboard.press('Home');
  await page.goto(`${url}#folie-3-schritt-2`);
  assert.deepEqual(await state(), { index: 2, revealed: 2, counter: `3 / ${SLIDES}` });
  await page.keyboard.press('Home');

  const popupEvent = page.waitForEvent('popup');
  await page.click('#open-presenter');
  const presenter = await popupEvent;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.getElementById('presenter-status').value.includes('Folie 1'));
  for (let index = 0; index < SLIDES; index++) {
    for (let step = 0; step <= STEPS[index]; step++) {
      const total = STEPS[index];
      await presenter.waitForFunction(({ index, step, total, count }) =>
        document.getElementById('presenter-status').value === `Folie ${index + 1} / ${count} · Frage ${step} / ${total}`,
      { index, step, total, count: SLIDES });
      assert.equal(await presenter.locator('#presenter-current-stage header').textContent(), slides[index].title);
      const nextTitle = step < total ? slides[index].title : slides[index + 1]?.title;
      if (nextTitle) assert.equal(await presenter.locator('#presenter-next-stage header').textContent(), nextTitle);
      else assert.equal(await presenter.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
      if (index < SLIDES - 1 || step < total) await page.click('#next');
    }
  }
  assert.equal(await presenter.locator('#presenter-next').isDisabled(), true);
  await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.locator('#deck').boundingBox();
    assert.ok(geometry.x >= -1 && geometry.y >= -1 && geometry.x + geometry.width <= viewport.width + 1 && geometry.y + geometry.height <= viewport.height + 1);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
