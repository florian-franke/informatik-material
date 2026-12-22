import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zu Programmierung Aufgabe 3a und 3b (while, Projekt Spielstand): zuerst
// Quelldaten, Java-Beispiele (nachgerechnet) und die Übereinstimmung von Code und Struktogramm,
// danach mit Playwright alle Zustände.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');
const slides = manifest.slides;
const SLIDES = 12;
// Begriffsfolien (Folie 2 mit Auftrag: Begründung, dann Merksatz); 5 und 4 Stichpunkte; 3 Tabellenzeilen + Hinweis; 4 Lücken + Hinweis;
// 5 Codezeilen + Hinweis; 4 Stichpunkte; 5 Lücken + Hinweis; 6 Codezeilen + Hinweis;
// 6 Struktogrammschritte (Kopf und Balken gemeinsam) + Hinweis.
const STEPS = [0, 2, 0, 5, 4, 4, 5, 6, 4, 6, 7, 7];
const STATES = STEPS.reduce((sum, steps) => sum + steps + 1, 0);
const plain = text => text.replace(/`/g, '');

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.inlineCode, true);
assert.equal(slides.length, SLIDES);
assert.equal(STATES, 62);
assert.deepEqual(slides.slice(0, 3).map(slide => [slide.kind, slide.title]), [
  ['code-struktogram', 'Bedingte Wiederholung (while)'],
  ['code-struktogram', 'Endlosschleife'],
  ['code-struktogram', 'Zählvariable'],
]);
assert.deepEqual(slides.slice(0, 3).map(slide => slide.question), [undefined, 'Begründe, warum es sich hierbei um eine Endlosschleife handelt.', undefined]);
const tasks = slides.slice(3);
assert.equal(tasks[5].question, 'Beschreibe, was das Programm bei Ausführung macht.');
assert.deepEqual(tasks.map(slide => slide.question.split(/[ ,]/)[0]),
  ['Beschreibe', 'Beschreibe', 'Ergänze', 'Ergänze', 'Schreibe', 'Beschreibe', 'Ergänze', 'Schreibe', 'Zeichne']);
assert.deepEqual(tasks.map(slide => slide.solution.kind),
  ['bullets', 'bullets', 'table-fill', 'code-fill', 'code', 'bullets', 'code-fill', 'code', 'struktogram']);
tasks.forEach((slide, index) => assert.ok(slide.kind === 'question' && slide.title.startsWith(`${index + 1} · `)));
// Struktogramm eingeblendet: erste Beschreibe-Aufgabe und erste Lückenaufgabe, sonst nicht.
assert.deepEqual(tasks.map(slide => Boolean(slide.context?.struktogram)), [true, false, false, true, false, false, false, false, false]);
assert.equal(tasks[7].context.kind, 'struktogram');
assert.equal(tasks[8].solution.notation, 'java');
// Farben nur auf den statischen Folien.
slides.slice(0, 3).forEach(slide => assert.deepEqual(Object.keys(slide.code.branchLines).sort(), ['body', 'loop']));

const filled = lines => lines.map(line => typeof line === 'string' ? line : line.map(part => typeof part === 'string' ? part : part.answer).join(''));
const code = {
  intro: slides.slice(0, 3).map(slide => slide.code.lines),
  task: [tasks[0].context.lines, tasks[1].context.lines, tasks[2].context.code.lines, filled(tasks[3].context.lines), tasks[4].solution.lines,
    tasks[5].context.lines, filled(tasks[6].context.lines), tasks[7].solution.lines, tasks[8].context.lines],
};
const allLines = [...code.intro, ...code.task].flat().join('\n');
assert.doesNotMatch(allLines, /\bfor\b|\bdo\b|\bbreak\b|while \(true\)|\bif\b|&&|\|\||\+=|Math|\[|\bi\b|schritte|Start!|zahl \* zahl/);
assert.doesNotMatch(allLines.replace('!= 600', '').replace('Oben!', ''), /!/); // nur `!=` in Aufgabe 6
assert.match(code.task[5].join('\n'), /!= 600/);
// Spielstand: andere Punkte und Ziele als im Lernmodul (dort 120 Punkte, 50 pro Runde, bis 1000).
for (const lines of [code.task[5], code.task[6], code.task[7]]) assert.doesNotMatch(lines.join('\n'), /\+ 50;|< 1000|!= 1000/);

// Java ohne Klasse nachrechnen: int-Division ganzzahlig, Schleifen nach 1000 Prüfungen als endlos werten.
function run(lines, replacements = []) {
  const output = [];
  let source = lines.map(line => line.replace(/\s*\/\/.*$/, '')).join('\n');
  for (const [from, to] of replacements) source = source.replace(from, to);
  const script = source.replace(/\b(int|String) /g, 'let ')
    .replace(/(\w+) = (\w+) \/ (\d+);/g, '$1 = Math.trunc($2 / $3);')
    .replace(/while \((.*?)\)(;| \{)/g, 'while (guard() && ($1))$2')
    .replace(/System\.out\.println/g, 'print');
  let checks = 0;
  try {
    Function('print', 'guard', script)(value => output.push(String(value)), () => { if (++checks > 1000) throw new Error('endlos'); return true; });
  } catch (error) {
    if (error.message === 'endlos') return 'endlos';
    throw error;
  }
  return output;
}
assert.deepEqual(run(code.intro[0]), ['20', '30', '40', 'Ziel erreicht']);
assert.equal(run(code.intro[1]), 'endlos');
assert.deepEqual(run(code.intro[2]), ['3 Wochen']);
assert.deepEqual(run(code.task[0]), ['2', '4', '6', '8', 'Oben!']);
assert.deepEqual(run([...code.task[0], 'System.out.println(stufe);']).at(-1), '10');
assert.equal(run(code.task[1]), 'endlos');
assert.deepEqual(run(code.task[1], [['); {', ') {']]), ['5']);
assert.deepEqual(run(code.task[2]), ['3 Spieltage']);
assert.deepEqual(run(code.task[2], [['teams = 80', 'teams = 4']]), ['0 Spieltage']);
// Tabelle: Werte bei jeder Prüfung der Bedingung.
{
  let teams = 80, spieltage = 0;
  const rows = [];
  for (;;) { rows.push([String(teams), String(spieltage), String(teams > 5)]); if (!(teams > 5)) break; teams = Math.trunc(teams / 3); spieltage++; }
  assert.deepEqual(tasks[2].context.rows.map(row => row.slice(1).map(cell => typeof cell === 'string' ? cell : cell.answer)), rows);
  assert.deepEqual(tasks[2].context.rows.map(row => row[0]), ['1', '2', '3', '4']);
}
assert.deepEqual(run(code.task[3]), [...Array(5).fill('Glas füllen'), 'Rest: 0']);
assert.deepEqual(run(code.task[3], [['>=', '>']]), [...Array(4).fill('Glas füllen'), 'Rest: 200']);
assert.deepEqual(run(code.task[4]), ['64', '32', '16', '8', '4', '2']);
assert.match(code.task[4].join('\n'), /\/ 2;/); // Kopfrechnen: halbieren
const swapped = run([code.task[4][0], code.task[4][1], code.task[4][3], code.task[4][2], code.task[4][4]]); // Erhöhung vor der Ausgabe
assert.deepEqual([swapped[0], swapped.at(-1)], ['32', '1']);
assert.equal(run(code.task[5]), 'endlos');
assert.deepEqual(run(code.task[5], [['!=', '<']]), ['16 Runden']);
assert.deepEqual(run(code.task[6]), ['Ben braucht 11 Runden und hat 535 Punkte.']);
assert.deepEqual(run(code.task[7]), ['1120', '1220', '1320', 'Ziel erreicht']);
assert.deepEqual(run(code.task[8]), ['100 Minuten']);

// Struktogramm aus dem Code ableiten und mit den Moduldaten vergleichen.
function parse(lines) {
  const nodes = [];
  const statement = line => line.trim().replace(/\s*\/\/.*$/, '').replace(/^(int|String) /, '')
    .replace(/^System\.out\.println\((.*)\);$/, 'gib $1 aus').replace(/^(\w+)\+\+;$/, '$1 = $1 + 1').replace(/;$/, '');
  for (let position = 0; position < lines.length; position++) {
    const loop = lines[position].replace(/\s*\/\/.*$/, '').match(/^while \((.*)\) \{$/);
    if (!loop) { nodes.push(statement(lines[position])); continue; }
    const body = [];
    while (lines[++position].trim() !== '}') body.push(statement(lines[position]));
    nodes.push({ while: loop[1], body });
  }
  return nodes;
}
const words = { 'wasser mindestens 200': 'wasser >= 200', 'wasser um 200 verringern': 'wasser = wasser - 200' };
const normalize = nodes => nodes.map(node => typeof node === 'string' ? words[node] ?? node : { while: words[node.while] ?? node.while, body: normalize(node.body) });
slides.slice(0, 3).forEach((slide, index) => assert.deepEqual(normalize(slide.nodes), parse(code.intro[index])));
assert.deepEqual(normalize(tasks[0].context.struktogram), parse(code.task[0]));
assert.deepEqual(normalize(tasks[3].context.struktogram), parse(code.task[3]));
assert.doesNotMatch(JSON.stringify(tasks[3].context.struktogram), /[<>]=?|- 200/);
assert.deepEqual(normalize(tasks[7].context.nodes), parse(code.task[7]));
assert.deepEqual(normalize(tasks[8].solution.nodes), parse(code.task[8]));
// Farbkopplung: Kopfzeile und Rumpfzeilen der Schleife.
slides.slice(0, 3).forEach(slide => {
  const head = slide.code.lines.findIndex(line => line.startsWith('while'));
  const end = slide.code.lines.indexOf('}');
  assert.deepEqual(slide.code.branchLines, { loop: [head], body: Array.from({ length: end - head - 1 }, (_, k) => head + 1 + k) });
});

// Merksätze und Begriffe gegen die Lernmodule und das Sicherungsblatt.
const text = async file => (await fs.readFile(path.join(material, file), 'utf8')).replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const pageA = await text('aufgabe3.html');
const pageB = await text('aufgabe3-spielstand.html');
for (const phrase of ['Sie wird vor jedem Durchlauf geprüft.', 'geht es nach der schließenden Klammer weiter', 'so ändern, dass die Bedingung irgendwann falsch wird',
  'Ist die Bedingung schon am Anfang falsch, läuft der Rumpf kein einziges Mal.', 'zählt die Durchläufe', 'kein Strichpunkt']) {
  assert.ok(pageA.includes(phrase), `Lernmodul 3a geändert: ${phrase}`);
}
for (const phrase of ['Prüfe in der Bedingung lieber mit < oder > als mit !=', 'läuft erst, wenn die Bedingung false ist – und dann genau einmal',
  'Die Bedingung sagt, wann es weitergeht']) {
  assert.ok(pageB.includes(phrase), `Lernmodul 3b geändert: ${phrase}`);
}
const sheet = await fs.readFile(path.join(material, 'sicherungsblatt-aufgabe-3-loesungen.tex'), 'utf8');
for (const phrase of ['\\textsf{wiederhole solange}', '\\colorlet{WhileCondBg}{Sky}', '\\colorlet{WhileBodyBg}{Mint}', '{EAF3FA}', '{E8F5EF}']) {
  assert.ok(sheet.includes(phrase), `Sicherungsblatt geändert: ${phrase}`);
}

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-prog-bedingte-wiederholung/zustaende');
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
  assert.equal(await deck.title(), 'Informatik 10 · Programmierung · Aufgabe 3 · Bedingte Wiederholung');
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
    for (const element of slide.querySelectorAll('.code-text, .code-line, .inline-code, li, p, .code-gap, .cs-command > span, .cs-while-head > span')) {
      const box = element.closest('.cs-cell, pre, .question-solution, .question-text, .code-fill-context, .code-struktogram-rule')?.getBoundingClientRect();
      if (!box || !visible(element)) continue;
      if (textRects(element).some(rect => rect.right > box.right - 3 * scale && !element.closest('.question-text, .code-fill-note') || rect.right > box.right + 1 || rect.left < box.left - 1 || rect.bottom > box.bottom + 1))
        problems.push(`Textüberlauf: ${element.textContent}`);
    }
    // Schleifenkopf: „wiederhole solange“ und Bedingung in einer Zeile.
    for (const head of slide.querySelectorAll('.cs-while-head')) {
      if (!visible(head)) continue;
      const [label, condition] = [...head.children].map(child => textRects(child));
      if (label.length !== 1 || condition.length !== 1 || Math.abs(label[0].top - condition[0].top) > 6 * scale) problems.push(`Schleifenkopf umgebrochen: ${head.textContent}`);
    }
    // Ausgabetexte nicht mitten im Wort umbrechen.
    for (const literal of slide.querySelectorAll('.cs-literal')) if (visible(literal) && textRects(literal).length > 1) problems.push(`Ausgabetext umgebrochen: ${literal.textContent}`);
    for (const element of slide.querySelectorAll('.code-struktogram, .code-context, .struktogram-code, .code-solution'))
      if (parseFloat(getComputedStyle(element).fontSize) < 20) problems.push(`Schrift kleiner als 20 px: ${element.className}`);
    // Kopf und Streifen sind eine Fläche: Der Rumpf beginnt rechts vom Streifen und endet unten
    // und rechts bündig mit der Schleife; im Streifen liegt keine weitere Zelle (kein waagrechter Strich).
    for (const loop of slide.querySelectorAll('.cs-while')) {
      if (!visible(loop)) continue;
      const outer = loop.getBoundingClientRect(), body = loop.querySelector('.cs-while-body').getBoundingClientRect();
      if (body.left - outer.left < 25 * scale || Math.abs(body.right - outer.right) > 1 || Math.abs(body.bottom - outer.bottom) > 1) problems.push('Schleife: Rumpf nicht rechts unten bündig');
      for (const cell of loop.querySelectorAll('.cs-cell')) if (cell.getBoundingClientRect().left < body.left - 1) problems.push('Schleife: Zelle im Streifen');
    }
    const groups = [...slide.querySelectorAll('.question-text, .code-context, .code-struktogram, .struktogram-code, .code-struktogram-result, .code-fill-note, .fill-table, .table-note, .question-solution, .code-struktogram-rule')]
      .filter(element => visible(element) && !element.parentElement.closest('.question-solution'));
    for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
      const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
        problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
    }
    return problems;
  });
  // Farben wie im Sicherungsblatt: Kopf und Balken #EAF3FA, Rumpf #E8F5EF; in den Aufgaben ungefärbt.
  const colors = await deck.evaluate(() => {
    const bg = selector => [...document.querySelectorAll(selector)].map(element => getComputedStyle(element).backgroundColor);
    return { head: bg('#folie-1 .cs-while'), body: bg('#folie-1 .cs-while-body .cs-command'),
      code: bg('#folie-1 .struktogram-code .code-line').slice(1, 4), task: bg('#folie-4 .code-struktogram .cs-cell') };
  });
  assert.deepEqual(colors.head, ['rgb(234, 243, 250)']);
  assert.equal(await deck.locator('.cs-while-bar').count(), 0);
  assert.deepEqual(colors.body, ['rgb(232, 245, 239)', 'rgb(232, 245, 239)']);
  assert.deepEqual(colors.code, ['rgb(234, 243, 250)', 'rgb(232, 245, 239)', 'rgb(232, 245, 239)']);
  assert.ok(colors.task.every(color => color === 'rgb(255, 255, 255)'));
  assert.equal(await deck.locator('#folie-1 .cs-while-label').textContent(), 'wiederhole solange');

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
      if (slides[index].question) assert.equal(await deck.locator('#deck > .slide.active .question-prompt').textContent(), plain(slides[index].question));
      if (index === 1) {
        // Folie 2: Struktogramm und Code sofort, Begründung (Schritt 1) und Merksatz (Schritt 2) erst danach.
        assert.equal(await deck.locator('#folie-2 .code-struktogram').isVisible(), true);
        assert.equal(await deck.locator('#folie-2 .code-struktogram-result').evaluate(item => item.dataset.step), '1');
        assert.equal(await deck.locator('#folie-2 .code-struktogram-rule').evaluate(item => item.dataset.step), '2');
      }
      if (index === 11) {
        // Verborgene Struktogrammteile zeigen weder Text noch Linien; nichts verschiebt sich.
        const cells = await deck.locator('#folie-12 .code-struktogram *').evaluateAll(items => items.filter(item => getComputedStyle(item).visibility === 'visible' && item.closest('.cs-cell')).map(item => Number(item.closest('.cs-cell').dataset.step)));
        assert.ok(cells.every(value => value <= step));
        const uncelled = await deck.locator('#folie-12 .code-struktogram, #folie-12 .cs-while-head, #folie-12 .cs-while-body').evaluateAll(items => items.every(item => { const style = getComputedStyle(item); return style.borderTopStyle === 'none' && style.outlineStyle === 'none'; }));
        assert.equal(uncelled, true);
        const rects = await deck.locator('#folie-12 .cs-cell').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
        assert.equal(rects.length, 6);
        if (geometry) assert.deepEqual(rects, geometry);
        geometry = rects;
        // Kopf und Streifen erscheinen gemeinsam in Schritt 3.
        assert.deepEqual(await deck.locator('#folie-12 .cs-while').evaluateAll(items => items.map(item => item.dataset.step)), ['3']);
      }
      if (index === 10 && step === 0) {
        assert.equal(await deck.locator('#folie-11 .code-struktogram .cs-cell:visible').count(), 5);
        assert.equal(await deck.locator('#folie-11 .code-solution .code-line:visible').count(), 0);
      }
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await deck.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await deck.click('#next');
    }
    if (index < SLIDES - 1) await deck.click('#next');
  }
  assert.equal(states, STATES);
  assert.equal(await deck.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await deck.click('#previous');
    }
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 1, revealed: 2, counter: `2 / ${SLIDES}` });
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight']) await deck.keyboard.press(key);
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
      if (index === 9 && step === total) await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht-aufgabe-7.png') });
      if (index < SLIDES - 1 || step < total) await deck.click('#next');
    }
  }
  assert.equal(await presenter.locator('#presenter-next').isDisabled(), true);
  await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
  // Skalierung: alle Endzustände bei kleinerer und größerer Fläche.
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await deck.setViewportSize(viewport);
    // Die Folie skaliert beim resize-Ereignis; erst danach messen.
    await deck.waitForFunction(({ width, height }) => { const r = document.getElementById('deck').getBoundingClientRect(); return r.right <= width + 1 && r.bottom <= height + 1 && r.left >= -1 && r.top >= -1; }, viewport);
    const box = await deck.locator('#deck').boundingBox();
    assert.ok(box.x >= -1 && box.y >= -1 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1);
    for (let index = 0; index < SLIDES; index++) {
      await deck.evaluate(([i, s]) => { location.hash = `#folie-${i}-schritt-${s}`; }, [index + 1, STEPS[index]]);
      await deck.waitForFunction(i => document.querySelector('#deck > .slide.active').id === `folie-${i}`, index + 1);
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ viewport: viewport.width, slide: index + 1, issues });
      await deck.screenshot({ path: path.join(screenshots, `${viewport.width}-${String(index + 1).padStart(2, '0')}.png`) });
    }
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
