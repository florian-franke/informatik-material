import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DECKS } from './build-inf10-prog-a-und-b.mjs';

// Prüft die Wiederholungen zu Aufgabe 4 bis 7: Schema, Programme (werden ausgeführt), Züge, Klickfolge
// und Layout. Aufruf mit der Aufgabennummer; mehrere Nummern können parallel laufen.
const number = process.argv[2];
const deckInfo = DECKS[number];
assert.ok(deckInfo, 'Aufruf mit 4, 5, 6 oder 7');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const manifest = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules', deckInfo.id, 'presentation.json'), 'utf8'));
const { slides } = manifest;
const htmlPath = path.join(root, manifest.outputHtml);
const lessonDir = path.resolve(root, '../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE');

// Vorgegebene Variablen (stehen auf der Folie im Zug oder in der Einleitung) und erwartete Ausgaben.
const GESUCHT = 'String gesucht = "Mia";\nint position = 0;';
const EXPECTED = {
  4: { outputs: [['Anzahl: 4'], ['100', '85', '70', '55', '40', '25', 'Bitte laden!'], ['Summe: 275'], ['Beste Runde: 3'], ['Punkte: 820, über 100: 4'], ['Beste Punktzahl: 52']] },
  5: { setup: { 5: GESUCHT }, outputs: [['Katze', '4'], ['Halt: Ulm', 'Halt: Hof', 'Halt: Bonn', 'Halt: Kiel', 'Ziel: Kiel'], ['Anzahl: 3'], ['Position: 2'], ['Mia fährt in Wagen 0.'], ['Platz 1: Ali', 'Platz 2: Mia', 'Platz 3: Ben']] },
  6: { outputs: [['0', '7'], ['3.25'], ['Bestzeit: 11 s'], ['Sieger: Ben'], ['Ben: 150', 'Lea: 135'], ['Mia: 80 Punkte', 'Ben: 125 Punkte', 'Ali: 95 Punkte']] },
  7: { outputs: [['24', 'Fertig'], ['9'], ['In Hof sind es 5 Grad.', 'In Ulm sind es 8 Grad.'], ['97.5'], ['140'], ['Gewonnen!']] },
}[number];

const lineText = line => typeof line === 'string' ? line : line.map(part => typeof part === 'string' ? part : part.answer).join('');
const codeOf = slide => (slide.solution.kind === 'code' ? slide.solution.lines : slide.context.lines).map(lineText).join('\n');
const declare = train => `${train.type} ${train.name} = {${train.cells.map(cell => train.type === 'String[]' ? JSON.stringify(cell) : cell).join(', ')}};`;

// Übersetzt die hier verwendete Java-Teilmenge nach JavaScript. Ganzzahldivision kommt nicht vor (wird geprüft).
function run(java) {
  for (const line of java.split('\n')) if (/\/(?!\/)/.test(line.replace(/\/\/.*$/, '').replace(/"[^"]*"/g, ''))) assert.match(line, /1\.0 \*/, 'Division nur als Kommazahl');
  const js = java
    .replace(/^(?:void|int|double|boolean) (\w+)\(([^)]*)\) \{$/gm, (_, name, parameters) =>
      `function ${name}(${parameters.split(',').map(parameter => parameter.trim().split(' ').pop()).join(', ')}) {`)
    .replace(/new String\[(\d+)\]/g, 'Array($1).fill(null)').replace(/new int\[(\d+)\]/g, 'Array($1).fill(0)')
    .replace(/^(\s*)(?:int|String)\[\] (\w+) = \{(.*)\};$/gm, '$1let $2 = [$3];')
    .replace(/\b(?:int|String)\[\] (?=\w+ =)/g, 'let ').replace(/\b(?:int|double|String|boolean) (?=\w+ =)/g, 'let ')
    .replace(/System\.out\.println/g, 'println');
  const output = [];
  vm.runInNewContext(js, { println: value => output.push(String(value)) }, { timeout: 1000 });
  return output;
}
const program = (slide, index, code = codeOf(slide)) => {
  const given = slide.trains && slide.trains.reveal !== 'last' ? slide.trains.items.filter(train => !code.includes(`[] ${train.name} =`)).map(declare) : [];
  return [...given, EXPECTED.setup?.[index + 1], code].filter(Boolean).join('\n');
};

// Schema: a und b je beschreiben, Lücken, schreiben.
assert.equal(slides.length, 6);
assert.deepEqual(slides.map(slide => slide.solution.kind), ['bullets', 'code-fill', 'code', 'bullets', 'code-fill', 'code']);
const visibleText = slide => [slide.lead, slide.question, slide.solution.note, ...(slide.solution.items ?? []).map(item => item.text ?? item)].filter(Boolean).join(' ');
slides.forEach((slide, index) => {
  assert.ok(slide.title.startsWith(`${index + 1} · `) && slide.title.includes('Spielstand:') === index > 2, slide.title);
  assert.match(slide.question, /^(Beschreibe|Ergänze|Schreibe) .*\.$/);
  assert.doesNotMatch(slide.question, /\b(wie|was|warum|welche\w*|wo|ob|wann|wer|wofür|wozu)\b|\?/i, 'keine W-Frage');
  assert.deepEqual(run(program(slide, index)), EXPECTED.outputs[index], slide.title);
  assert.doesNotMatch(codeOf(slide), /\+=|-=|%|break|static|class|equals/);
  // Markierte Zeile und genannte Zeilennummer stimmen überein.
  for (const item of slide.solution.items ?? []) if (typeof item === 'object') assert.equal(Number(item.text.match(/^Zeile (\d+)/)[1]), item.highlightLine + 1);
});
if (number === '4') {
  // Struktogramme zu den Aufgaben 1 und 2; Aufgabe 2 nennt Bedingung und Veränderung in Worten.
  const [first, second] = slides.map(slide => slide.context?.struktogram);
  assert.deepEqual(first, ['anzahl = 0', 'i = 3', { while: 'i <= 15', body: ['anzahl = anzahl + 1'], change: 'i = i + 4' }, 'gib "Anzahl: " + anzahl aus']);
  assert.deepEqual(second, ['akku = 100', { while: 'akku größer als 20', body: ['akku ausgeben'], change: 'akku um 15 verkleinern' }, 'gib "Bitte laden!" aus']);
  // Punkte in der Einleitung von Aufgabe 4, Hinweise mit falschen Fassungen.
  assert.deepEqual([1, 2, 3, 4, 5].map(runde => 90 - 10 * (runde - 3) ** 2), [50, 80, 90, 80, 50]);
  assert.deepEqual(run(codeOf(slides[4]).replace('summe + p', 'p')), ['Punkte: 120, über 100: 4']);
  assert.deepEqual(run(codeOf(slides[2]).replace('<=', '<')), ['Summe: 225']);
}
if (number === '5' || number === '6') {
  // Der späte Zug zeigt den Endzustand des Programms aus Aufgabe 1.
  const [train] = slides[0].trains.items;
  assert.deepEqual(run(`${codeOf(slides[0])}\nSystem.out.println(JSON.stringify(${train.name}));`).at(-1), JSON.stringify(train.cells));
}
if (number === '5') {
  assert.deepEqual(run(program(slides[3], 3).replace('gesucht = "Ben"', 'gesucht = "Tom"')), ['Position: -1']);
  assert.deepEqual(run(program(slides[4], 4).replace('position = 0', 'position = -1')), ['Mia fährt nicht mit.']);
}
if (number === '6') {
  assert.deepEqual(run(program(slides[2], 2).replace('min = zeiten[0]', 'min = 0')), ['Bestzeit: 0 s']);
  assert.deepEqual(run(program(slides[4], 4).replace('> highscore', '>= highscore')), ['Mia: 130', 'Ben: 150', 'Lea: 135']);
}
if (number === '7') {
  assert.deepEqual(run(program(slides[3], 3).replace('return 1.0 * summe(feld) / feld.length', 'return summe(feld)')), ['390']);
  assert.deepEqual(run(program(slides[5], 5).replace('>= ziel', '> ziel')), []);
}
// Programme aus Teil a stehen nicht wörtlich im Lernmodul; Teil b bleibt im Projekt Spielstand.
const lesson = (await fs.readFile(path.join(lessonDir, `aufgabe${number}.html`), 'utf8')).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
for (const slide of slides.slice(0, 3)) assert.ok(!lesson.includes(codeOf(slide).replace(/\s+/g, ' ')), `${slide.title}: Programm aus dem Lernmodul`);
if (number !== '7') for (const slide of slides.slice(3)) assert.match(visibleText(slide) + codeOf(slide) + JSON.stringify(slide.trains ?? ''), /Mia|Ben|Ali/);

const gapCount = slide => slide.context.lines.flat().filter(part => typeof part === 'object').length;
const STEPS = slides.map(slide => ({ bullets: () => slide.solution.items.length, code: () => slide.solution.lines.length + 1, 'code-fill': () => gapCount(slide) + 1 })[slide.solution.kind]() + (slide.trains?.reveal === 'last' ? 1 : 0));
const STATES = STEPS.reduce((sum, steps) => sum + steps + 1, 0);
const html = await fs.readFile(htmlPath, 'utf8');
assert.ok(!/(?:src|href)="https?:/.test(html), 'eigenständige Datei');
console.log(`Aufgabe ${number}: Inhalte geprüft, ${slides.length} Folien, ${STATES} Zustände (${STEPS.map(steps => steps + 1).join(' + ')}).`);

const modules = process.env.CODEX_PRESENTATION_NODE_MODULES, executablePath = process.env.CODEX_BROWSER_EXECUTABLE;
if (!modules || !executablePath) {
  console.log('Browserprüfung übersprungen (CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE fehlen).');
  process.exit(0);
}
const { chromium } = createRequire(path.join(modules, 'package.json'))('playwright');
const screenshots = path.join(root, 'tmp/inf10-wdh-4-bis-7/zustaende', number);
await fs.rm(screenshots, { recursive: true, force: true });
await fs.mkdir(screenshots, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const deck = await context.newPage();
  const errors = [], issues = [];
  deck.on('pageerror', error => errors.push(error.message));
  await deck.goto(pathToFileURL(htmlPath).href);
  const state = () => deck.evaluate(() => {
    const active = document.querySelector('#deck > .slide.active');
    const steps = [...active.querySelectorAll('.reveal-step')].map(item => [Number(item.dataset.step), getComputedStyle(item).visibility === 'visible']);
    return { slide: Number(active.id.replace('folie-', '')), steps, max: Math.max(...steps.map(([step]) => step)) };
  });
  const layout = () => deck.evaluate(() => {
    const slide = document.querySelector('#deck > .slide.active'), frame = slide.getBoundingClientRect(), scale = frame.width / 1280, found = [];
    const visible = element => getComputedStyle(element).visibility === 'visible' && element.getClientRects().length > 0;
    const nav = document.querySelector('#next').getBoundingClientRect();
    const boxes = [...slide.querySelectorAll('header, .question-text, .train-figure, .code-context, .code-struktogram, .code-fill-note, .question-solution')].filter(visible);
    for (const box of boxes) {
      const r = box.getBoundingClientRect();
      if (r.left < frame.left - 1 || r.right > frame.right + 1 || r.bottom > frame.bottom - 4 * scale || r.top < frame.top - 1) found.push(`außerhalb: ${box.getAttribute('class')} ${Math.round((r.bottom - frame.top) / scale)}`);
      if (box.scrollWidth > box.clientWidth + 1 && box.clientWidth) found.push(`Überlauf: ${box.getAttribute('class')}`);
      const code = box.matches('.code-context') ? box : box.querySelector('.code-solution');
      if (code) {
        const inner = code.getBoundingClientRect();
        if (parseFloat(getComputedStyle(code).fontSize) < 20) found.push('Code kleiner als 20 px');
        for (const line of code.querySelectorAll('.code-line')) { const range = document.createRange(); range.selectNodeContents(line); if (range.getBoundingClientRect().right > inner.right + 1 && !line.querySelector('.code-mark')) found.push(`Zeile zu lang: ${line.textContent}`); }
        for (const text of code.querySelectorAll('.code-text')) if (text.getBoundingClientRect().right > inner.right + 1) found.push(`Zeile zu lang: ${text.textContent}`);
      }
    }
    const list = slide.querySelector('.question-solution ul');
    if (list && parseFloat(getComputedStyle(list).fontSize) < 22) found.push('Lösung kleiner als 22 px');
    for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
      if (boxes[a].contains(boxes[b]) || boxes[b].contains(boxes[a])) continue;
      const x = boxes[a].getBoundingClientRect(), y = boxes[b].getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) found.push(`Überlappung: ${boxes[a].getAttribute('class')} / ${boxes[b].getAttribute('class')}`);
    }
    return found;
  });
  const expectState = async (index, step) => {
    const current = await state();
    assert.equal(current.slide, index + 1);
    assert.equal(current.max, STEPS[index], `Folie ${index + 1}: Klickschritte`);
    assert.ok(current.steps.every(([value, visible]) => visible === (value <= step)), `Folie ${index + 1}, Schritt ${step}: falsche Sichtbarkeit`);
    for (let value = 1; value <= STEPS[index]; value++) assert.ok(current.steps.some(([own]) => own === value), `Folie ${index + 1}: leerer Schritt ${value}`);
  };
  const popup = deck.waitForEvent('popup');
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  await deck.click('#open-presenter');
  const presenter = await popup;
  presenter.on('pageerror', error => errors.push(error.message));
  for (let index = 0; index < slides.length; index++) for (let step = 0; step <= STEPS[index]; step++) {
    await expectState(index, step);
    const found = await layout();
    if (found.length) issues.push({ index: index + 1, step, found });
    await presenter.waitForFunction(([value, title]) => document.getElementById('presenter-status').value.includes(value) && document.querySelector('#presenter-current-stage header').textContent === title, [`Frage ${step} / ${STEPS[index]}`, slides[index].title]);
    const nextTitle = step < STEPS[index] ? slides[index].title : slides[index + 1]?.title;
    if (nextTitle) assert.equal(await presenter.locator('#presenter-next-stage header').textContent(), nextTitle);
    else assert.equal(await presenter.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
    if (step === 0 || step === STEPS[index]) await deck.screenshot({ path: path.join(screenshots, `${index + 1}-${step === 0 ? 'frage' : 'loesung'}.png`) });
    if (index === 3 && step === STEPS[index]) await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
    if (index < slides.length - 1 || step < STEPS[index]) await deck.click('#next');
  }
  await presenter.close();
  assert.equal(await deck.locator('#next').isDisabled(), true);
  for (let index = slides.length - 1; index >= 0; index--) for (let step = STEPS[index]; step >= 0; step--) {
    await expectState(index, step);
    if (index > 0 || step > 0) await deck.keyboard.press('ArrowLeft');
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await deck.keyboard.press(key);
  await expectState(0, 3);
  await deck.keyboard.press('End');
  await expectState(5, STEPS[5]);
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await deck.setViewportSize(viewport);
    await deck.waitForFunction(({ width, height }) => { const r = document.getElementById('deck').getBoundingClientRect(); return r.right <= width + 1 && r.bottom <= height + 1 && (r.width > width * .8 || r.height > height * .8); }, viewport);
    for (let index = 0; index < slides.length; index++) {
      await deck.evaluate(hash => { location.hash = hash; }, `#folie-${index + 1}-schritt-${STEPS[index]}`);
      await deck.waitForFunction(id => document.querySelector('#deck > .slide.active').id === id, `folie-${index + 1}`);
      const found = await layout();
      if (found.length) issues.push({ viewport: viewport.width, index: index + 1, found });
    }
  }
  assert.deepEqual(errors, []);
  if (issues.length) console.log(JSON.stringify(issues, null, 1));
  assert.equal(issues.length, 0, `Aufgabe ${number}: Überlauf oder Überlappung`);
  console.log(`Aufgabe ${number}: Browserprüfung bestanden.`);
} finally {
  await browser.close();
}
