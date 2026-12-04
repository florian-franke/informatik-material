import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zum Projekt Spielstand (Aufgabe 1+, Reiter 6 Gesamtcode):
// zuerst die Quelldaten gegen Lernmodul und Musterlösung und die Java-Beispiele
// durch Nachrechnen (mit Ganzzahldivision), danach mit Playwright alle Zustände.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-prog-aufgabe-1-spielstand/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');
const slides = manifest.slides;
const SLIDES = 5;
// Einblendschritte: 3 Stichpunkte, 5 Lücken + Hinweis, 4 Lücken + Hinweis,
// 2 Codezeilen + Hinweis, 1 Codezeile + Hinweis.
const STEPS = [3, 6, 5, 3, 2];
const plain = text => text.replace(/`/g, '');

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.inlineCode, true);
assert.equal(slides.length, SLIDES);
assert.ok(slides.every(slide => slide.kind === 'question' && !/\bDeute\b/.test(slide.question)));
// Reihenfolge: Code beschreiben, Lückencode ergänzen, Codezeile selbst schreiben.
assert.deepEqual(slides.map(slide => slide.solution.kind), ['bullets', 'code-fill', 'code-fill', 'code', 'code']);
assert.ok(slides[0].question.startsWith('Beschreibe'));
assert.ok(slides.slice(1, 3).every(slide => slide.question.startsWith('Ergänze die Lücken')));
assert.ok(slides.slice(3).every(slide => slide.question.startsWith('Schreibe')));

// Musterlösung 6a aus dem Lernmodul: Aufgabe 1 zeigt genau deren drei Berechnungen.
const page = await fs.readFile(path.join(material, 'aufgabe1-spielstand.html'), 'utf8');
const solutionBlock = page.slice(page.indexOf('<dt>6a Gesamtcode:</dt>'));
const reference = solutionBlock.slice(solutionBlock.indexOf('String spieler1'), solutionBlock.indexOf('</code>'))
  .replace(/&gt;/g, '>').trim().split('\n');
assert.equal(reference.length, 12);
assert.deepEqual(slides[0].context.lines, [reference[6], reference[8], reference[10]]);
assert.ok(page.includes('Die Ausgaben sind <code>355</code>, ungefähr <code>118.33</code> und <code>true</code>.'));

// Java-Anweisungen ohne Klasse nachrechnen. Division zweier int-Werte schneidet ab.
const startValues = { spieler1: 'Mia', spieler2: 'Ben', spieler3: 'Ali', punkte1: 120, punkte2: 95, punkte3: 140 };
function run(lines, vars = { ...startValues }) {
  const ints = new Set(Object.keys(vars).filter(name => Number.isInteger(vars[name])));
  const output = [];
  const isInt = operand => /^\d+$/.test(operand) || ints.has(operand);
  const evaluate = expression => {
    const prepared = expression.replace(/(\w+(?:\.\d+)?) \/ (\w+(?:\.\d+)?)/g, (all, a, b) =>
      isInt(a) && isInt(b) ? `Math.trunc(${a} / ${b})` : `(${a} / ${b})`);
    return Function(...Object.keys(vars), `return (${prepared});`)(...Object.values(vars));
  };
  for (const line of lines) {
    let match;
    if ((match = line.match(/^(int|double|String|boolean) (\w+) = (.+);$/))) {
      if (match[1] === 'int') ints.add(match[2]);
      vars[match[2]] = evaluate(match[3]);
    } else if ((match = line.match(/^(\w+) = (.+);$/))) {
      assert.ok(match[1] in vars, `${match[1]} nicht deklariert`);
      vars[match[1]] = evaluate(match[2]);
    } else if ((match = line.match(/^System\.out\.println\((.+)\);$/))) {
      output.push(String(evaluate(match[1])));
    } else {
      throw new Error(`Nicht unterstützt: ${line}`);
    }
  }
  return { output, vars };
}
const filled = lines => lines.map(line => typeof line === 'string' ? line : line.map(part => typeof part === 'string' ? part : part.answer).join(''));

// Aufgabe 1: Werte wie in den Stichpunkten.
const described = run(slides[0].context.lines).vars;
assert.deepEqual([described.gesamt, described.durchschnitt, described.highscoreGeknackt], [355, 355 / 3, true]);
assert.deepEqual(slides[0].solution.items.map(item => item.highlightLine), [0, 1, 2]);

// Aufgabe 2 und 3: Lücken gefüllt ergeben gültigen Code und die genannte Ausgabe.
assert.deepEqual(run(filled(slides[1].context.lines)).output, ['116.25']);
assert.ok(slides[1].solution.note.startsWith('Ausgabe: `116.25`'));
assert.equal(Math.trunc(465 / 4), 116);
assert.deepEqual(run(filled(slides[2].context.lines)).output, ['Ben: false']);
assert.ok(slides[2].solution.note.startsWith('Ausgabe: `Ben: false`'));
// Alle Lückenantworten passen in die einheitliche Lückenbreite von 9 Zeichen.
assert.ok(slides.slice(1, 3).flatMap(slide => slide.context.lines.flat()).filter(part => typeof part === 'object').every(part => part.answer.length <= 9));

// Aufgabe 4 und 5: Musterlösungen.
assert.deepEqual(slides[3].solution.lines, ['int punkte = 0;', 'punkte = punkte + 15;']);
assert.equal(run(slides[3].solution.lines).vars.punkte, 15);
assert.deepEqual(run(slides[4].solution.lines).output, ['Ali hat 140 Punkte.']);
assert.ok(slides[4].question.includes('`Ali hat 140 Punkte.`'));

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-prog-spielstand');
await fs.mkdir(screenshots, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const deck = await context.newPage();
  const errors = [];
  const layoutIssues = [];
  deck.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
  await deck.goto(url);
  assert.equal(await deck.locator('#deck > .slide').count(), SLIDES);
  const state = () => deck.evaluate(() => {
    const match = location.hash.match(/^#folie-(\d+)(?:-schritt-(\d+))?$/);
    return {
      index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
      revealed: match ? Number(match[2] ?? 0) : 0,
      counter: document.getElementById('counter').value,
    };
  });
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  let states = 0;
  for (let index = 0; index < SLIDES; index++) {
    for (let step = 0; step <= STEPS[index]; step++) {
      states++;
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      const visibleSteps = await deck.locator('#deck > .slide.active .reveal-step').evaluateAll(items =>
        items.filter(item => getComputedStyle(item).visibility === 'visible').map(item => Number(item.dataset.step)));
      assert.ok(visibleSteps.every(value => value <= step), `Folie ${index + 1}: keine vorzeitige Lösung`);
      assert.equal(await deck.locator('#deck > .slide.active .question-prompt').textContent(), plain(slides[index].question));
      if (index === 1 || index === 2) {
        const gaps = await deck.locator(`#folie-${index + 1} .code-gap-answer.revealed`).count();
        assert.equal(gaps, Math.min(step, STEPS[index] - 1));
      }
      const issues = await deck.evaluate(() => {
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
        const range = document.createRange();
        for (const element of slide.querySelectorAll('.code-text, .inline-code, li, .code-solution .code-line, p, .code-gap')) {
          if (!visible(element)) continue;
          const box = element.closest('pre, .question-solution, .question-text, .code-fill-context');
          if (!box) continue;
          range.selectNodeContents(element);
          if ([...range.getClientRects()].some(rect => rect.right > box.getBoundingClientRect().right + 1))
            problems.push(`Textüberlauf: ${element.textContent}`);
        }
        const groups = [...slide.children].filter(element => visible(element) && element.matches('.question-text, .code-context, .code-fill-context, .question-solution'));
        for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
          const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
            problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
        }
        return problems;
      });
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await deck.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await deck.click('#next');
    }
    if (index < SLIDES - 1) await deck.click('#next');
  }
  assert.equal(states, STEPS.reduce((sum, steps) => sum + steps + 1, 0));
  assert.equal(await deck.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await deck.click('#previous');
    }
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 0, revealed: 3, counter: `1 / ${SLIDES}` });
  await deck.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: STEPS[SLIDES - 1], counter: `${SLIDES} / ${SLIDES}` });
  await deck.keyboard.press('Home');
  await deck.goto(`${url}#folie-3-schritt-2`);
  assert.deepEqual(await state(), { index: 2, revealed: 2, counter: `3 / ${SLIDES}` });
  await deck.keyboard.press('Home');

  const popupEvent = deck.waitForEvent('popup');
  await deck.click('#open-presenter');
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
      if (index < SLIDES - 1 || step < total) await deck.click('#next');
    }
  }
  assert.equal(await presenter.locator('#presenter-next').isDisabled(), true);
  await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await deck.setViewportSize(viewport);
    const geometry = await deck.locator('#deck').boundingBox();
    assert.ok(geometry.x >= -1 && geometry.y >= -1 && geometry.x + geometry.width <= viewport.width + 1 && geometry.y + geometry.height <= viewport.height + 1);
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
