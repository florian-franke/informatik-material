import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zu Programmierung Aufgabe 4a (for-Wiederholung): zuerst Quelldaten,
// Java-Beispiele (nachgerechnet) und die Übereinstimmung von Code und Struktogramm, danach mit
// Playwright alle Zustände.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');
const slides = manifest.slides;
const SLIDES = 9;
// Drei statische Begriffsfolien; 4 Stichpunkte; 7 Tabellenzeilen + Hinweis; 5 Lücken + Hinweis;
// 8 Codezeilen + Hinweis; 4 Codezeilen + Hinweis; 6 Struktogrammschritte (Kopf und Streifen gemeinsam) + Hinweis.
const STEPS = [0, 0, 0, 4, 8, 6, 9, 5, 7];
const STATES = STEPS.reduce((sum, steps) => sum + steps + 1, 0);
const plain = text => text.replace(/`/g, '');

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.inlineCode, true);
assert.equal(slides.length, SLIDES);
assert.equal(STATES, 48);
assert.deepEqual(slides.slice(0, 3).map(slide => [slide.kind, slide.title, slide.question]), [
  ['code-struktogram', 'Die for-Wiederholung', undefined],
  ['code-struktogram', 'for und while', undefined],
  ['code-struktogram', 'Summieren', undefined],
]);
const tasks = slides.slice(3);
assert.deepEqual(tasks.map(slide => slide.question.split(/[ ,]/)[0]), ['Beschreibe', 'Bestimme', 'Ergänze', 'Schreibe', 'Schreibe', 'Zeichne']);
assert.deepEqual(tasks.map(slide => slide.solution.kind), ['bullets', 'table-fill', 'code-fill', 'code', 'code', 'struktogram']);
tasks.forEach((slide, index) => assert.ok(slide.kind === 'question' && slide.title.startsWith(`${index + 1} · `)));
// Struktogramm eingeblendet: erste Beschreibe-Aufgabe und erste Lückenaufgabe, sonst nicht.
assert.deepEqual(tasks.map(slide => Boolean(slide.context?.struktogram)), [true, false, true, false, false, false]);
assert.equal(tasks[4].context.kind, 'struktogram');
assert.equal(tasks[5].solution.notation, 'java');
// Farben nur auf den statischen Folien.
assert.ok(tasks.every(slide => !JSON.stringify(slide).includes('branchLines')));

const filled = lines => lines.map(line => typeof line === 'string' ? line : line.map(part => typeof part === 'string' ? part : part.answer).join(''));
const code = {
  intro: slides.slice(0, 3).map(slide => slide.code.lines),
  task: [tasks[0].context.lines, null, filled(tasks[2].context.lines), tasks[3].solution.lines, tasks[4].solution.lines, tasks[5].context.lines],
};
const programs = [...code.intro, ...code.task.filter(Boolean)];
const allLines = programs.flat().join('\n');
assert.doesNotMatch(allLines, /\bdo\b|\bbreak\b|&&|\|\||\+=|-=|%|Math|\[|while \(true\)/);
programs.forEach(lines => assert.ok(lines.filter(line => /^\s*for \(/.test(line)).length <= 1, 'keine verschachtelten Schleifen'));
// Keine Programme und Köpfe aus dem Lernmodul.
assert.doesNotMatch(allLines, /k < 10|i <= 100|> 37|i <= 5;|i <= 20; i = i \+ 2|int i = 10; i > 0; i--/);
const moduleHeads = ['for (int i = 0; i < 5; i++)', 'for (int i = 1; i <= 5; i++)', 'for (int i = 0; i <= 5; i++)', 'for (int i = 10; i > 0; i--)',
  'for (int i = 0; i < 10; i = i + 2)', 'for (int i = 5; i < 5; i++)', 'for (int i = 1; i < 100; i = i * 2)'];
const heads = tasks[1].context.rows.map(row => row[0]);
assert.ok(heads.every(head => !moduleHeads.includes(head)));

// Java ohne Klasse nachrechnen; Schleifen nach 1000 Prüfungen gelten als endlos.
function run(lines, replacements = []) {
  const output = [];
  let source = lines.join('\n');
  for (const [from, to] of replacements) source = source.replace(from, to);
  const script = source.replace(/\b(int|String) /g, 'let ')
    .replace(/for \((.*?); (.*?); (.*?)\) \{/g, 'for ($1; guard() && ($2); $3) {')
    .replace(/while \((.*?)\) \{/g, 'while (guard() && ($1)) {')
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
assert.deepEqual(run(code.intro[0]), ['1', '2', '3', '4']);
assert.deepEqual(run(code.intro[1].slice(0, 3)), ['1', '2', '3', '4']);
assert.deepEqual(run(code.intro[1].slice(4)), ['1', '2', '3', '4']);
assert.deepEqual(run(code.intro[2]), ['Summe: 10']);
assert.deepEqual(run(code.task[0]), ['10', '7', '4', '1', 'Los!']);
// Durchläufe je Kopf.
assert.deepEqual(tasks[1].context.rows.map(row => row[1].answer),
  heads.map(head => String(run([`int durchlaeufe = 0;`, `${head} {`, '    durchlaeufe++;', '}', 'System.out.println(durchlaeufe);'])[0])));
assert.deepEqual(tasks[1].context.rows.map(row => row[1].answer), ['8', '8', '9', '8', '4', '0', '6']);
assert.deepEqual(run(code.task[2]), ['200 m']);
assert.deepEqual(run(code.task[2], [['meter = meter + 25', 'meter = 25']]), ['25 m']);
assert.deepEqual(run(code.task[3]), ['Summe: 465', 'Kleiner als 12: 11']);
assert.deepEqual(run(code.task[4]), ['20', '15', '10', '5', '0', 'Ende']);
assert.deepEqual(run(code.task[5]), ['240 Plätze']);
// Lückenantworten in Leserichtung.
assert.deepEqual(tasks[2].context.lines.flatMap(line => Array.isArray(line) ? line.filter(part => typeof part !== 'string').map(part => part.answer) : []),
  ['for', '<=', 'bahn++', 'meter + 25', 'meter']);

// Struktogramm aus dem Code ableiten: for wird zu Initialisierung, Schleife und Veränderung als
// letztem Rumpfblock; die while-Fassung ergibt dasselbe Struktogramm.
const statement = line => line.trim().replace(/^(int|String) /, '').replace(/^System\.out\.println\((.*)\);$/, 'gib $1 aus')
  .replace(/^(\w+)\+\+;?$/, '$1 = $1 + 1').replace(/^(\w+)--;?$/, '$1 = $1 - 1').replace(/;$/, '');
function parse(lines) {
  const nodes = [];
  for (let position = 0; position < lines.length; position++) {
    const forLoop = lines[position].match(/^for \((.*?); (.*?); (.*?)\) \{$/);
    const whileLoop = lines[position].match(/^while \((.*)\) \{$/);
    if (!forLoop && !whileLoop) { nodes.push(statement(lines[position])); continue; }
    const body = [];
    while (lines[++position].trim() !== '}') body.push(statement(lines[position]));
    if (forLoop) nodes.push(statement(forLoop[1]), { while: forLoop[2], body: [...body, statement(forLoop[3])] });
    else nodes.push({ while: whileLoop[1], body });
  }
  return nodes;
}
const words = { 'bahn höchstens 8': 'bahn <= 8', 'meter um 25 erhöhen': 'meter = meter + 25', 'bahn um 1 erhöhen': 'bahn = bahn + 1' };
const normalize = nodes => nodes.map(node => typeof node === 'string' ? words[node] ?? node
  : { while: words[node.while] ?? node.while, body: normalize([...node.body, ...(node.change ? [node.change] : [])]) });
slides.slice(0, 3).forEach(slide => assert.ok(slide.nodes.some(node => node.change), 'Veränderung als eigener Block'));
assert.deepEqual(normalize(slides[0].nodes), parse(code.intro[0]));
assert.deepEqual(normalize(slides[1].nodes), parse(code.intro[1].slice(0, 3)));
assert.deepEqual(normalize(slides[1].nodes), parse(code.intro[1].slice(4)));
assert.deepEqual(normalize(slides[2].nodes), parse(code.intro[2]));
assert.deepEqual(normalize(tasks[0].context.struktogram), parse(code.task[0]));
assert.deepEqual(normalize(tasks[2].context.struktogram), parse(code.task[2]));
assert.doesNotMatch(JSON.stringify(tasks[2].context.struktogram), /[<>]=?|\+ 25|\+\+|\bfor\b/);
assert.deepEqual(normalize(tasks[4].context.nodes), parse(code.task[4]));
assert.deepEqual(normalize(tasks[5].solution.nodes), parse(code.task[5]));
// Farbkopplung: for-Kopf, Rumpf, Kopf und Veränderung der while-Fassung.
assert.deepEqual(slides[0].code.branchLines, { forHead: [0], body: [1] });
assert.deepEqual(slides[1].code.branchLines, { forHead: [0], body: [1, 6], loop: [5], change: [7] });
assert.deepEqual(slides[2].code.branchLines, { forHead: [1], body: [2] });

// Merksätze und Begriffe gegen das Lernmodul und das Sicherungsblatt.
const page = (await fs.readFile(path.join(material, 'aufgabe4.html'), 'utf8')).replace(/<script[\s\S]*?<\/script>/g, '')
  .replace(/<\/?(code|strong|em|b|span)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
for (const phrase of ['Die Initialisierung läuft einmal; dann wird die Bedingung geprüft, der Rumpf ausgeführt, die Variable verändert und die Bedingung erneut geprüft.',
  'Zwischen den drei Teilen stehen genau zwei Strichpunkte', 'Eine im Kopf mit int angelegte Zählvariable gilt nur in der Schleife.',
  'Jede for-Schleife lässt sich als while-Schleife schreiben.', 'for passt, wenn die Anzahl der Durchläufe vorher feststeht.',
  'läuft genau n-mal', 'Bei <= zählt der Endwert mit; bei anfangs falscher Bedingung gibt es keinen Durchlauf.',
  'Zum Summieren steht summe = 0 vor der Schleife; im Rumpf entsteht der neue Wert mit summe = summe + ….',
  'Die Ergebnisse werden nach der Schleife ausgegeben.']) {
  assert.ok(page.includes(phrase), `Lernmodul 4a geändert: ${phrase}`);
}
const sheet = await fs.readFile(path.join(material, 'sicherungsblatt-aufgabe-4-loesungen.tex'), 'utf8');
for (const phrase of ['\\textsf{wiederhole solange}', '\\colorlet{ForCondBg}{Sky}', '\\colorlet{ForChangeBg}{KeyBg}',
  // seit 19.12.2026 im Sicherungsblatt: Initialisierung grün, Rumpf weiß (wie Lernmodul 4a)
  '\\colorlet{ForInitBg}{InitBg}', '\\colorlet{ForBodyBg}{white}', '{EDF7EE}', '{EAF3FA}', '{FFF3D6}', 'summe = summe + p;', 'Genau zwei ; im Kopf.']) {
  assert.ok(sheet.includes(phrase), `Sicherungsblatt geändert: ${phrase}`);
}

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-prog-for-wiederholung/zustaende');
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
  assert.equal(await deck.title(), 'Informatik 10 · Programmierung · Aufgabe 4a · Die for-Wiederholung');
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
  // Farben wie im Sicherungsblatt 4: Initialisierung weiß, Kopf und Streifen #EAF3FA, Rumpf #E8F5EF,
  // Veränderung #FFF3D6; im Code Bedingung und Veränderung im for-Kopf; in den Aufgaben ungefärbt.
  const colors = await deck.evaluate(() => {
    const bg = selector => [...document.querySelectorAll(selector)].map(element => getComputedStyle(element).backgroundColor);
    return { cells: bg('#folie-1 .code-struktogram .cs-cell'), forHead: bg('#folie-1 .cs-for-cond, #folie-1 .cs-for-change'),
      code: bg('#folie-1 .struktogram-code .code-line'), whileCode: bg('#folie-2 .struktogram-code .code-line').slice(4),
      task: bg('#folie-4 .code-struktogram .cs-cell, #folie-6 .code-struktogram .cs-cell, #folie-8 .code-struktogram .cs-cell, #folie-9 .code-struktogram .cs-cell') };
  });
  const [white, sky, mint, keyBg, none] = ['rgb(255, 255, 255)', 'rgb(234, 243, 250)', 'rgb(232, 245, 239)', 'rgb(255, 243, 214)', 'rgba(0, 0, 0, 0)'];
  assert.deepEqual(colors.cells, [white, sky, mint, keyBg]);
  assert.deepEqual(colors.forHead, [sky, keyBg]);
  assert.deepEqual(colors.code, [none, mint, none]);
  assert.deepEqual(colors.whileCode, [none, sky, mint, keyBg, none]);
  assert.ok(colors.task.length === 22 && colors.task.every(color => color === white));
  assert.equal(await deck.locator('#folie-1 .cs-while-label').textContent(), 'wiederhole solange');
  assert.equal(await deck.locator('#folie-1 .java-keyword', { hasText: 'for' }).count(), 1);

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
      if (index === 8) {
        // Verborgene Struktogrammteile zeigen weder Text noch Linien; nichts verschiebt sich.
        const cells = await deck.locator('#folie-9 .code-struktogram *').evaluateAll(items => items.filter(item => getComputedStyle(item).visibility === 'visible' && item.closest('.cs-cell')).map(item => Number(item.closest('.cs-cell').dataset.step)));
        assert.ok(cells.every(value => value <= step));
        const uncelled = await deck.locator('#folie-9 .code-struktogram, #folie-9 .cs-while-head, #folie-9 .cs-while-body').evaluateAll(items => items.every(item => { const style = getComputedStyle(item); return style.borderTopStyle === 'none' && style.outlineStyle === 'none'; }));
        assert.equal(uncelled, true);
        const rects = await deck.locator('#folie-9 .cs-cell').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
        assert.equal(rects.length, 6);
        if (geometry) assert.deepEqual(rects, geometry);
        geometry = rects;
        // Kopf und Streifen erscheinen gemeinsam in Schritt 3.
        assert.deepEqual(await deck.locator('#folie-9 .cs-while').evaluateAll(items => items.map(item => item.dataset.step)), ['3']);
      }
      if (index === 7 && step === 0) {
        assert.equal(await deck.locator('#folie-8 .code-struktogram .cs-cell:visible').count(), 5);
        assert.equal(await deck.locator('#folie-8 .code-solution .code-line:visible').count(), 0);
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
  assert.deepEqual(await state(), { index: 3, revealed: 0, counter: `4 / ${SLIDES}` });
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 3, revealed: 3, counter: `4 / ${SLIDES}` });
  for (const key of ['ArrowLeft', 'ArrowLeft']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 3, revealed: 1, counter: `4 / ${SLIDES}` });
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
      if (index === 5 && step === total) await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht-aufgabe-3.png') });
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
