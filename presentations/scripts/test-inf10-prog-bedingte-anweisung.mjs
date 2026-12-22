import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zu Programmierung Aufgabe 2, Reiter 1 bis 3: zuerst Quelldaten,
// Java-Beispiele (nachgerechnet) und die Übereinstimmung von Code und Struktogramm,
// danach mit Playwright alle Zustände.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');
const slides = manifest.slides;
const SLIDES = 10;
// 3 statische Folien; 4 Stichpunkte; 4 Stichpunkte; 4 Lücken + Hinweis; zweimal 5 Codezeilen
// + Hinweis; 5 Struktogrammteile + Hinweis; 7 Codezeilen + Hinweis.
const STEPS = [0, 0, 0, 4, 4, 5, 6, 6, 6, 8];
const plain = text => text.replace(/`/g, '');

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.inlineCode, true);
assert.equal(slides.length, SLIDES);
assert.deepEqual(slides.slice(0, 3).map(slide => [slide.kind, slide.title]), [
  ['code-struktogram', 'Einseitig bedingte Anweisung (if)'],
  ['code-struktogram', 'Zweiseitig bedingte Anweisung (if, else)'],
  ['code-struktogram', 'Weitere Bedingungen (if, else if, else)'],
]);
const tasks = slides.slice(3);
assert.deepEqual(tasks.map(slide => slide.question.split(/[ ,]/)[0]), ['Beschreibe', 'Beschreibe', 'Ergänze', 'Schreibe', 'Schreibe', 'Zeichne', 'Schreibe']);
assert.deepEqual(tasks.map(slide => slide.solution.kind), ['bullets', 'bullets', 'code-fill', 'code', 'code', 'struktogram', 'code']);
tasks.forEach((slide, index) => assert.ok(slide.kind === 'question' && slide.title.startsWith(`${index + 1} · `)));
// Struktogramm eingeblendet: erste Beschreibe-Aufgabe und Lückenaufgabe, nicht bei der zweiten.
assert.deepEqual(tasks.map(slide => Boolean(slide.context?.struktogram)), [true, false, true, false, false, false, false]);
assert.equal(tasks[4].context.kind, 'struktogram');
assert.equal(tasks[6].context.kind, 'struktogram');
assert.deepEqual(tasks[6].context.nodes, tasks[5].solution.nodes);
assert.deepEqual(tasks[6].solution.lines, tasks[5].context.lines);

const filled = lines => lines.map(line => typeof line === 'string' ? line : line.map(part => typeof part === 'string' ? part : part.answer).join(''));
const code = {
  intro: slides.slice(0, 3).map(slide => slide.code.lines),
  task: [tasks[0].context.lines, tasks[1].context.lines, filled(tasks[2].context.lines), tasks[3].solution.lines, tasks[4].solution.lines, tasks[5].context.lines],
};
const allLines = [...code.intro, ...code.task].flat().join('\n');
assert.doesNotMatch(allLines, /&&|\|\||\bswitch\b|\bequals\b|\bwhile\b|\bfor\b|Math|\?|\bmax\b|\b[abc]\b|[Ss]pieler|highscore/);

// Java ohne Klasse nachrechnen (nur int, if/else und println; hier keine Division).
function run(lines, vars = {}) {
  const output = [];
  const script = lines.join('\n').replace(/\bint /g, 'let ').replace(/System\.out\.println/g, 'print');
  Function('print', ...Object.keys(vars), script)(value => output.push(String(value)), ...Object.values(vars));
  return output;
}
const entry = age => code.intro.map(lines => run(lines, { alter: age })[0] ?? '');
assert.deepEqual(entry(4), ['Eintritt frei', 'Eintritt frei', 'Eintritt frei']);
assert.deepEqual(entry(12), ['', '5 Euro', '3 Euro']);
assert.deepEqual(entry(30), ['', '5 Euro', '5 Euro']);
assert.deepEqual(run(code.task[0]), ['Bitte laden.']);
assert.deepEqual(run(code.task[1]), ['Level geschafft!', 'Spielende']);
assert.deepEqual(run(code.task[1].map(line => line.replace('; {', ' {'))), ['Spielende']);
for (const [heim, gast, result] of [[2, 2, 'Unentschieden'], [3, 1, 'Heimsieg'], [1, 3, 'Gastsieg']]) assert.deepEqual(run(code.task[2], { heim, gast }), [result]);
for (const [wurf1, wurf2, result] of [[31, 28, '31'], [28, 31, '31'], [30, 30, '30']]) assert.deepEqual(run(code.task[3], { wurf1, wurf2 }), [result]);
assert.deepEqual(run(code.task[4]), ['Preis: 35']);
for (const [grad, result] of [[-5, 'fest'], [0, 'flüssig'], [20, 'flüssig'], [99, 'flüssig'], [100, 'gasförmig'], [120, 'gasförmig']]) assert.deepEqual(run(code.task[5], { grad }), [result]);

// Struktogramm aus dem Code ableiten und mit den Moduldaten vergleichen.
function parse(lines) {
  let position = 0;
  const statement = line => line.trim().replace(/^int /, '').replace(/^System\.out\.println\((.*)\);$/, 'gib $1 aus').replace(/;$/, '');
  function conditional(line) {
    const node = { condition: line.match(/if \((.*)\) \{$/)[1], then: block() };
    const end = lines[position++].trim();
    if (end.startsWith('} else if')) node.else = [conditional(end)];
    else if (end === '} else {') { node.else = block(); assert.equal(lines[position++].trim(), '}'); }
    else assert.equal(end, '}');
    return node;
  }
  function block() {
    const nodes = [];
    while (position < lines.length && !lines[position].trim().startsWith('}')) {
      const line = lines[position++];
      nodes.push(line.trim().startsWith('if ') ? conditional(line.trim()) : statement(line));
    }
    return nodes;
  }
  return block();
}
const words = { 'heim größer als gast': 'heim > gast', 'heim gleich gast': 'heim == gast' };
const normalize = nodes => nodes.map(node => typeof node === 'string' ? node : {
  condition: words[node.condition] ?? node.condition, then: normalize(node.then), ...(node.else ? { else: normalize(node.else) } : {}),
});
slides.slice(0, 3).forEach((slide, index) => assert.deepEqual(normalize(slide.nodes), parse(code.intro[index])));
assert.deepEqual(normalize(tasks[0].context.struktogram), parse(code.task[0]));
assert.deepEqual(normalize(tasks[2].context.struktogram), parse(code.task[2]));
assert.doesNotMatch(JSON.stringify(tasks[2].context.struktogram), /[<>]|==/);
assert.deepEqual(normalize(tasks[4].context.nodes), parse(code.task[4]));
assert.deepEqual(normalize(tasks[5].solution.nodes), parse(code.task[5]));

// Merksätze und Begriffe gegen das Lernmodul.
const page = (await fs.readFile(path.join(material, 'aufgabe2.html'), 'utf8')).replace(/<[^>]+>/g, '');
for (const text of ['Ist die Bedingung dann false, wird der if-Teil übersprungen.', 'Ist die Bedingung true, läuft der if-Teil.', 'es läuft immer genau einer davon',
  'ist eine bedingte Anweisung, die nichts tut. Der Block danach läuft dann immer.', '= ist eine Wertzuweisung, == ein Vergleich.']) {
  assert.ok(page.includes(text), `Lernmodul geändert: ${text}`);
}

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-prog-bedingte-anweisung/zustaende');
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
  const layoutCheck = () => deck.evaluate(() => {
    const slide = document.querySelector('#deck > .slide.active');
    const canvas = slide.getBoundingClientRect();
    const scale = canvas.width / 1280;
    const visible = element => getComputedStyle(element).visibility === 'visible' && element.getClientRects().length;
    const problems = [];
    for (const element of slide.querySelectorAll('*')) {
      if (!visible(element)) continue;
      const rect = element.getBoundingClientRect();
      if (rect.left < canvas.left - 1 || rect.right > canvas.right + 1 || rect.top < canvas.top - 1 || rect.bottom > canvas.bottom + 1)
        problems.push(`Außerhalb der Folie: ${element.className || element.tagName}`);
    }
    const range = document.createRange();
    const textRects = element => { range.selectNodeContents(element); return [...range.getClientRects()]; };
    for (const element of slide.querySelectorAll('.code-text, .code-line, .inline-code, li, p, .code-gap, .cs-command > span')) {
      const box = element.closest('.cs-command, pre, .question-solution, .question-text, .code-fill-context, .code-struktogram-rule')?.getBoundingClientRect();
      if (!box || !visible(element)) continue;
      if (textRects(element).some(rect => rect.right > box.right - 3 * scale && !element.closest('.question-text, .code-fill-note') || rect.right > box.right + 1 || rect.left < box.left - 1 || rect.bottom > box.bottom + 1))
        problems.push(`Textüberlauf: ${element.textContent}`);
    }
    // Bedingungen und true/false dürfen die Diagonalen nicht berühren.
    for (const head of slide.querySelectorAll('.cs-head')) {
      if (!visible(head)) continue;
      const box = head.getBoundingClientRect();
      const tip = Number(head.querySelector('path').getAttribute('d').match(/L([\d.]+) 100/)[1]) / 1000;
      const left = y => box.left + box.width * tip * ((y - box.top) / box.height);
      const right = y => box.right - box.width * (1 - tip) * ((y - box.top) / box.height);
      const condition = textRects(head.querySelector('.cs-condition'))[0];
      const yes = textRects(head.querySelector('.cs-true'))[0], no = textRects(head.querySelector('.cs-false'))[0];
      const gap = 3 * scale;
      if (condition.left < left(condition.bottom) + gap || condition.right > right(condition.bottom) - gap) problems.push(`Bedingung berührt Diagonale: ${head.textContent}`);
      if (yes.right > left(yes.top) - gap && yes.right > left(yes.top + 5 * scale) - gap) problems.push(`true berührt Diagonale: ${head.textContent}`);
      if (no.left < right(no.top + 5 * scale) + gap) problems.push(`false berührt Diagonale: ${head.textContent}`);
    }
    for (const element of slide.querySelectorAll('.code-struktogram, .cs-true, .code-context, .struktogram-code, .code-solution'))
      if (parseFloat(getComputedStyle(element).fontSize) < 20) problems.push(`Schrift kleiner als 20 px: ${element.className}`);
    // Beide Spalten enden auf gleicher Höhe.
    for (const branches of slide.querySelectorAll('.cs-branches')) {
      const ends = [...branches.querySelectorAll(':scope > .cs-branch')].map(branch => branch.lastElementChild.getBoundingClientRect().bottom);
      if (Math.abs(ends[0] - ends[1]) > 1) problems.push('Spalten ungleich hoch');
    }
    const groups = [...slide.querySelectorAll('.question-text, .code-context, .code-struktogram, .struktogram-code, .code-fill-note, .question-solution, .code-struktogram-rule')]
      .filter(element => visible(element) && !element.parentElement.closest('.question-solution'));
    for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
      const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
        problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
    }
    return problems;
  });
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  let states = 0;
  for (let index = 0; index < SLIDES; index++) {
    let geometry;
    for (let step = 0; step <= STEPS[index]; step++) {
      states++;
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      const steps = await deck.locator('#deck > .slide.active .reveal-step').evaluateAll(items =>
        items.map(item => ({ step: Number(item.dataset.step), visible: getComputedStyle(item).visibility === 'visible' })));
      assert.ok(steps.every(item => item.visible === (item.step <= step)), `Folie ${index + 1}, Schritt ${step}: genau die aufgedeckten Teile sind sichtbar`);
      for (let value = 1; value <= STEPS[index]; value++) assert.ok(steps.some(item => item.step === value), `Folie ${index + 1}: Schritt ${value} fehlt`);
      if (index >= 3) assert.equal(await deck.locator('#deck > .slide.active .question-prompt').textContent(), plain(slides[index].question));
      if (index === 8) {
        // Verborgene Struktogrammteile zeigen weder Text noch Linien; nichts verschiebt sich.
        const cells = await deck.locator('#folie-9 .code-struktogram *').evaluateAll(items => items.filter(item => getComputedStyle(item).visibility === 'visible' && item.closest('.cs-cell')).map(item => Number(item.closest('.cs-cell').dataset.step)));
        assert.ok(cells.every(value => value <= step));
        const uncelled = await deck.locator('#folie-9 .code-struktogram, #folie-9 .cs-if, #folie-9 .cs-branches, #folie-9 .cs-branch').evaluateAll(items => items.every(item => { const style = getComputedStyle(item); return style.borderTopStyle === 'none' && style.outlineStyle === 'none'; }));
        assert.equal(uncelled, true);
        const rects = await deck.locator('#folie-9 .cs-cell').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
        assert.equal(rects.length, 5);
        if (geometry) assert.deepEqual(rects, geometry);
        geometry = rects;
      }
      if (index === 9 && step === 0) {
        assert.equal(await deck.locator('#folie-10 .code-struktogram .cs-cell:visible').count(), 5);
        assert.equal(await deck.locator('#folie-10 .code-solution .code-line:visible').count(), 0);
      }
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await deck.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await deck.click('#next');
    }
    if (index < SLIDES - 1) await deck.click('#next');
  }
  assert.equal(states, 49);
  assert.equal(await deck.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await deck.click('#previous');
    }
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ', 'ArrowRight']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 3, revealed: 1, counter: `4 / ${SLIDES}` });
  for (const key of ['ArrowLeft', 'ArrowLeft']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 2, revealed: 0, counter: `3 / ${SLIDES}` });
  await deck.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: STEPS[SLIDES - 1], counter: `${SLIDES} / ${SLIDES}` });
  await deck.goto(`${url}#folie-6-schritt-2`);
  assert.deepEqual(await state(), { index: 5, revealed: 2, counter: `6 / ${SLIDES}` });
  await deck.keyboard.press('Home');

  const popupEvent = deck.waitForEvent('popup');
  await deck.click('#open-presenter');
  const presenter = await popupEvent;
  presenter.on('pageerror', error => errors.push(error.message));
  for (let index = 0; index < SLIDES; index++) {
    for (let step = 0; step <= STEPS[index]; step++) {
      const total = STEPS[index];
      await presenter.waitForFunction(({ index, step, total, count }) => {
        const value = document.getElementById('presenter-status').value;
        return value.startsWith(`Folie ${index + 1} / ${count}`) && (total === 0 || value.endsWith(`· Frage ${step} / ${total}`));
      }, { index, step, total, count: SLIDES });
      assert.equal(await presenter.locator('#presenter-current-stage header').textContent(), slides[index].title);
      const nextTitle = step < total ? slides[index].title : slides[index + 1]?.title;
      if (nextTitle) assert.equal(await presenter.locator('#presenter-next-stage header').textContent(), nextTitle);
      else assert.equal(await presenter.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
      if (index === 0) await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht-statisch.png') });
      if (index < SLIDES - 1 || step < total) await deck.click('#next');
    }
  }
  assert.equal(await presenter.locator('#presenter-next').isDisabled(), true);
  await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
  // Skalierung: alle Endzustände bei kleinerer und größerer Fläche.
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await deck.setViewportSize(viewport);
    const box = await deck.locator('#deck').boundingBox();
    assert.ok(box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1);
    for (let index = 0; index < SLIDES; index++) {
      await deck.evaluate(([i, s]) => { location.hash = `#folie-${i}-schritt-${s}`; }, [index + 1, STEPS[index]]);
      await deck.waitForFunction(i => document.querySelector('#deck > .slide.active').id === `folie-${i}`, index + 1);
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ viewport: viewport.width, slide: index + 1, issues });
    }
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
