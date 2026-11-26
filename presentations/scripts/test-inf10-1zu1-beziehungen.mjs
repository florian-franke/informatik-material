import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die Wiederholung zu Aufgabe 10 (1:1-Beziehungen): zuerst die Quelldaten
// gegen das Lernmodul, danach mit Playwright alle Zustände der HTML-Ausgabe.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-aufgabe-10-1zu1-beziehungen/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/1-Datenbanken');
const data = await import(pathToFileURL(path.join(material, 'beziehungsarten-daten.mjs')).href);
const rows = (source, columns) => source.map(row => columns.map(column => String(row[column])));
const slides = manifest.slides;
const SLIDES = 6;
// Einblendschritte je Folie: Diagramm gemeinsam, Stichpunkte einzeln, Bewertungen einzeln + Hinweis,
// Stichpunkte einzeln, Möglichkeiten einzeln + Hinweis, statische Merksatzfolie ohne Schritt.
const STEPS = [1, 3, 4, 3, 3, 0];
const stepCount = index => STEPS[index];

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(slides.length, SLIDES);
// Manifest: höchstens sechs Fragen je Wiederholungspräsentation.
assert.equal(slides.filter(slide => slide.kind === 'question').length, 5);
for (const slide of slides) {
  assert.equal(/\bDeute\b/.test(slide.question ?? ''), false);
  for (const table of slide.context?.tables ?? []) assert.equal(table.columnKeys, undefined);
}
assert.deepEqual(slides[0].solution.diagrams[0].nodes, ['Klasse', 'Klassenleiter']);
assert.deepEqual(slides[0].solution.diagrams[0].relations, [{ leftMultiplicity: '1', rightMultiplicity: '1', label: '◁ leitet' }]);

// Schema A, B und C stammen aus beziehungsarten-eins-zu-eins.js.
const script = await fs.readFile(path.join(material, 'beziehungsarten-eins-zu-eins.js'), 'utf8');
const sourceSchemas = Object.fromEntries([...script.matchAll(/\["(Schema [ABC])", ("(?:[^"\\]|\\.)*"), ("(?:[^"\\]|\\.)*")\]/g)]
  .map(([, title, a, b]) => [title, [JSON.parse(a), JSON.parse(b)]]));
const normalize = text => text.replace(/\s+/g, '');
const schemaText = table => `${table.name}(${table.columns.map(column => `${column.name}:${column.type}`).join('')})`;
assert.deepEqual(slides[2].context.schemas.map(schema => schema.title), ['Schema A', 'Schema B', 'Schema C']);
for (const schema of slides[2].context.schemas) {
  assert.deepEqual(schema.tables.map(schemaText).map(normalize), sourceSchemas[schema.title].map(normalize), schema.title);
}
assert.deepEqual(slides[2].context.schemas.map(schema => schema.correct), [true, true, false]);
assert.equal(slides[2].solution.kind, 'schema-verdicts');

// Schema-C-Auszug aus der Rückmeldung des Lernmoduls: klasse 1 -> Klassenleiter 3 -> klasse 2.
const koh = data.KLASSENLEITER.find(leiter => leiter.id === 3);
assert.deepEqual(slides[3].context.tables[0].rows, [['1', data.KLASSE[0].name, '3']]);
assert.deepEqual(slides[3].context.tables[1].rows, [['3', koh.kuerzel, '2']]);

// Schlüssel und Schloss: Attribute, Datentypen und Fremdschlüssel aus beziehungsarten-daten.mjs.
const tableColumns = name => Object.entries(data.SCHLUESSEL_SCHLOSS_TABLES[name]).map(([column, type]) => ({ name: column, type }));
assert.deepEqual(slides[4].context.schemas.map(schema => schema.tables[0]),
  ['schluessel', 'schloss'].map(name => ({ name, columns: tableColumns(name) })));
assert.deepEqual(slides[4].solution.schemas.map(schema => schema.title), ['Möglichkeit A', 'Möglichkeit B']);
['schluessel', 'schloss'].forEach((withForeignKey, index) => {
  const foreignKey = data.SCHLUESSEL_SCHLOSS_FOREIGN_KEYS[withForeignKey];
  assert.deepEqual(slides[4].solution.schemas[index].tables, ['schluessel', 'schloss'].map(name => ({
    name,
    columns: name === withForeignKey
      ? [...tableColumns(name), { name: `${foreignKey.name}[${foreignKey.ref}]`, type: foreignKey.type }]
      : tableColumns(name),
  })));
});
assert.equal(slides[5].kind, 'relationship-summary');
assert.equal(slides[5].diagram.kind, 'pair');
assert.equal(slides[5].strongExplanation, 'aber nicht in beiden gleichzeitig.');

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-1zu1-beziehungen');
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
  assert.equal(await page.locator('.column-key').count(), 0);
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
    for (let step = 0; step <= stepCount(index); step++) {
      states++;
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      const visibleSteps = await page.locator('#deck > .slide.active .reveal-step').evaluateAll(items =>
        items.filter(item => getComputedStyle(item).visibility === 'visible').map(item => Number(item.dataset.step)));
      assert.ok(visibleSteps.every(value => value <= step), `Folie ${index + 1}: keine vorzeitige Lösung`);
      if (slides[index].kind === 'question') {
        assert.equal(await page.locator('#deck > .slide.active .question-prompt').textContent(), slides[index].question);
      } else {
        assert.equal(await page.locator('#deck > .slide.active .relationship-node').count(), 2);
      }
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
          if (!element.children.length && element.textContent.trim() && element.scrollWidth > element.clientWidth + 2 && element.clientWidth)
            problems.push(`Textüberlauf: ${element.textContent}`);
        }
        const groups = [...slide.children].filter(element => visible(element) && element.matches('.question-text, .source-tables, .schema-context, .question-solution'));
        for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
          const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
            problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
        }
        return problems;
      });
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await page.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < stepCount(index)) await page.click('#next');
    }
    if (index < SLIDES - 1) await page.click('#next');
  }
  assert.equal(states, STEPS.reduce((sum, steps) => sum + steps + 1, 0));
  assert.equal(await page.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = stepCount(index); step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await page.click('#previous');
    }
  }
  assert.equal(await page.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await page.keyboard.press(key);
  assert.deepEqual(await state(), { index: 1, revealed: 1, counter: `2 / ${SLIDES}` });
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('PageUp');
  assert.deepEqual(await state(), { index: 0, revealed: 1, counter: `1 / ${SLIDES}` });
  await page.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: 0, counter: `${SLIDES} / ${SLIDES}` });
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
    for (let step = 0; step <= stepCount(index); step++) {
      const label = slides[index].kind === 'question' ? 'Frage' : 'Darstellung';
      const total = stepCount(index);
      await presenter.waitForFunction(({ index, step, label, total, count }) =>
        document.getElementById('presenter-status').value === `Folie ${index + 1} / ${count} · ${label} ${step} / ${total}`,
      { index, step, label, total, count: SLIDES });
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
