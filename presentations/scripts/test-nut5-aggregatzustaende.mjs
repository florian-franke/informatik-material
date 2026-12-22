import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prüft die NuT-5-Wiederholung „Teilchenmodell und Aggregatzustände“: zuerst Quelldaten,
// Merksätze (Abgleich mit Präsentation und Arbeitsblatt) und Teilchenbilder, danach mit
// Playwright alle Zustände, Referentenansicht und Skalierung.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(workspace, 'presentations/modules/nut5-aggregatzustaende');
const manifest = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/natur-und-technik/klasse-5/1-Teilchenmodell');
const slides = manifest.slides;
const SLIDES = 3;
// 5 Stichpunkte; Überschriften + 3 Spalten + Hinweis; 4 Stichpunkte.
const STEPS = [5, 5, 4];

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.outputHtml, 'nut5/1-Teilchenmodell/Wiederholungspräsentationen/NuT5-Lernmodul-1-Aggregatzustaende.html');
assert.equal(slides.length, SLIDES);
slides.forEach((slide, index) => assert.ok(slide.kind === 'question' && slide.title.startsWith(`${index + 1} · `)));
assert.deepEqual(slides.map(slide => slide.question.split(' ')[0]), ['Erkläre', 'Nenne', 'Beurteile']);
assert.match(slides[1].question, /Beschreibe sie mit Hilfe des Teilchenmodells\.$/);
assert.match(slides[2].question, /Entscheide, ob sie stimmt, und begründe deine Entscheidung\.$/);
assert.deepEqual(slides.map(slide => slide.solution.kind), ['bullets', 'columns', 'bullets']);
assert.equal(slides[0].context.kind, 'images');
assert.equal(slides[0].solution.items.length, 5);
assert.equal(slides[2].solution.items.length, 4);
assert.equal(slides[2].solution.items[0], 'Die Aussage stimmt nicht.');
assert.deepEqual(slides[2].leadMarks, [{ text: 'Luft', step: 3 }]);
assert.match(slides[2].solution.items[2], /^Falsch ist: Zwischen den Teilchen ist keine Luft, sondern leerer Raum\./);
assert.equal(slides[2].lead, 'Tom sagt: „Die Teilchen bewegen sich mal mehr, mal weniger. Im festen Zustand ist wenig bis keine Luft zwischen den Teilchen. Im gasförmigen Zustand ist viel Luft zwischen den Teilchen.“');

// Sichtbare Texte ohne Toms Zitat: keine Atome, Moleküle oder Dampf; „Luft zwischen“ nur im Zitat.
const texts = slides.flatMap(slide => [slide.question, ...(slide.solution.items ?? []),
  ...(slide.solution.columns ?? []).flatMap(column => [column.label, column.text, column.alt]),
  slide.solution.note, slide.solution.caption, ...(slide.context?.images ?? []).flatMap(image => [image.alt, image.caption])]).filter(Boolean);
for (const text of texts) {
  assert.doesNotMatch(text, /Atom|Molekül|Dampf/, text);
  assert.doesNotMatch(text, /Luft zwischen/, text);
}
// Bilder und Alternativtexte verraten den Vorgang nicht.
for (const image of slides[0].context.images) {
  assert.doesNotMatch(image.alt + image.caption, /schmilz|schmelz|trockn|verdunst|verdampf/i);
  const svg = await fs.readFile(path.join(moduleDir, image.image), 'utf8');
  assert.doesNotMatch(svg, /schmilz|schmelz|trockn|verdunst|verdampf|Dampf/i, image.image);
}
assert.deepEqual(slides[0].context.images.map(image => image.caption), ['Bild 1', 'Bild 2']);

// Merksätze zeichengleich mit Präsentation (Folie 7) und Arbeitsblatt A3 (Lösungsfassung).
const presentation = await fs.readFile(path.join(material, 'praesentation-erste-stunde-teilchenmodell.html'), 'utf8');
const sheet = (await fs.readFile(path.join(material, 'arbeitsblatt-1-teilchenmodell-loesungen.tex'), 'utf8'))
  .replace(/\\luecke\{[^}]*\}\{([^}]*)\}/g, '$1');
const rules = {
  fest: 'Die Teilchen schwingen um feste Plätze.',
  flüssig: 'Die Teilchen bleiben nahe beieinander und wechseln ihre Nachbarn.',
  gasförmig: 'Die Teilchen sind weit voneinander entfernt und bewegen sich frei durch den verfügbaren Raum.',
};
assert.deepEqual(slides[1].solution.columns.map(column => [column.label, column.text]), Object.entries(rules));
const forces = 'Kräfte zwischen den Teilchen sorgen in festen und flüssigen Stoffen für Zusammenhalt.';
for (const rule of [...Object.values(rules), forces]) {
  assert.ok(presentation.includes(rule), `Präsentation: ${rule}`);
  assert.ok(sheet.includes(rule), `Arbeitsblatt: ${rule}`);
}
assert.ok(slides[1].solution.note.startsWith(forces));
assert.ok(presentation.includes('Zwischen den Teilchen ist im einfachen Modell leerer Raum – keine Luft.'));
// Aufgabe 1 übernimmt die Pfützen-Erklärung aus der Präsentation (Folie 10).
assert.ok(presentation.includes('Beim Trocknen verlassen Teilchen die flüssige Pfütze und verteilen sich gasförmig in der Umgebung.'));
assert.ok(slides[0].solution.items[3].includes('verlassen die flüssige Pfütze und verteilen sich gasförmig in der Umgebung.'));

// Teilchenkästen: gleiche Anzahl, Größe und Farbe; mittlerer Nachbarabstand wächst.
const particleStats = [];
for (const column of slides[1].solution.columns) {
  const svg = await fs.readFile(path.join(moduleDir, column.image), 'utf8');
  const group = svg.match(/<g class="teilchen" fill="([^"]+)" stroke="([^"]+)"[^>]*>([\s\S]*?)<\/g>/);
  assert.ok(group, column.image);
  assert.deepEqual([group[1], group[2]], ['#df8b35', '#8c4b14']);
  assert.ok(!/fill=/.test(group[3]), 'Teilchen ohne eigene Farbe');
  const circles = [...group[3].matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"\/>/g)].map(m => m.slice(1).map(Number));
  const nearest = circles.map(([x, y], i) => Math.min(...circles.filter((_, j) => j !== i).map(([u, v]) => Math.hypot(x - u, y - v))));
  particleStats.push({ count: circles.length, radii: new Set(circles.map(c => c[2])), mean: nearest.reduce((a, b) => a + b) / nearest.length, min: Math.min(...nearest) });
  // Teilchen überlappen nicht und liegen im Kasten (Rahmen 4…296 × 4…196).
  assert.ok(Math.min(...nearest) >= 2 * circles[0][2] + 4, `${column.image}: Teilchen berühren sich`);
  assert.ok(circles.every(([x, y, r]) => x - r >= 7 && x + r <= 293 && y - r >= 7 && y + r <= 193), `${column.image}: außerhalb`);
  assert.ok(!/<(rect|path)[^>]*fill="(?!#fff)/.test(svg), `${column.image}: keine gefärbte Füllung zwischen Teilchen`);
}
assert.ok(particleStats.every(stat => stat.count === particleStats[0].count && stat.radii.size === 1 && [...stat.radii][0] === [...particleStats[0].radii][0]));
assert.ok(particleStats[0].mean < particleStats[1].mean && particleStats[1].mean < particleStats[2].mean,
  `Abstände: ${particleStats.map(stat => stat.mean.toFixed(1)).join(' < ')}`);

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/nut5-aggregatzustaende/zustaende');
await fs.mkdir(screenshots, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const deck = await context.newPage();
  const errors = [];
  const layoutIssues = [];
  deck.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
  await deck.goto(url);
  assert.equal(await deck.title(), 'Natur und Technik 5 · Teilchenmodell · Aggregatzustände');
  assert.equal(await deck.locator('#deck > .slide').count(), SLIDES);
  // Alle Bilder sind eingebettet und geladen.
  const images = await deck.locator('#deck img').evaluateAll(items => items.map(item => ({ data: item.src.startsWith('data:image/svg+xml;base64,'), loaded: item.complete && item.naturalWidth > 0 })));
  assert.equal(images.length, 5);
  assert.ok(images.every(image => image.data && image.loaded), 'Bilder eingebettet und geladen');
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
    for (const element of slide.querySelectorAll('li, p, figcaption')) {
      const box = element.closest('.question-solution, .question-text, .image-context-item, .solution-column')?.getBoundingClientRect();
      if (!box || !visible(element)) continue;
      if (textRects(element).some(rect => rect.right > box.right + 1 || rect.left < box.left - 1 || rect.bottom > box.bottom + 1))
        problems.push(`Textüberlauf: ${element.textContent}`);
      // Berechnete Schriftgröße auf der Grundfläche 1280 × 720 (vor der Skalierung).
      if (parseFloat(getComputedStyle(element).fontSize) < 20) problems.push(`Schrift kleiner als 20 px: ${element.textContent}`);
    }
    // Wörter werden nicht mitten im Wort getrennt.
    for (const element of slide.querySelectorAll('li, p')) if (getComputedStyle(element).hyphens === 'auto') problems.push('Silbentrennung aktiv');
    const groups = [...slide.querySelectorAll('.question-text, .image-context, .question-solution')].filter(visible);
    for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
      const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
        problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
    }
    // Spalten der Lösung überlappen nicht.
    const columns = [...slide.querySelectorAll('.solution-column')].map(column => column.getBoundingClientRect());
    for (let a = 1; a < columns.length; a++) if (columns[a].left < columns[a - 1].right) problems.push('Spalten überlappen');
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
      assert.equal(await deck.locator('#deck > .slide.active .question-prompt').textContent(), slides[index].question);
      // Frage (und Kontext) sind in jedem Zustand sichtbar.
      assert.ok(await deck.locator('#deck > .slide.active .question-text').isVisible());
      if (index === 0) {
        const visibleImages = await deck.locator('#folie-1 .image-context img').evaluateAll(items => items.filter(item => getComputedStyle(item).visibility === 'visible').length);
        assert.equal(visibleImages, 2);
      }
      if (index === 1) {
        // Teilchenkästen erst mit ihrem Klick; verborgene Spalten halten ihren Platz frei.
        const shown = await deck.locator('#folie-2 .solution-column-body img').evaluateAll(items => items.map(item => getComputedStyle(item).visibility === 'visible'));
        assert.deepEqual(shown, [0, 1, 2].map(column => step >= column + 2));
        const rects = await deck.locator('#folie-2 .solution-column, #folie-2 .solution-column-body, #folie-2 .solution-columns-note').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
        if (geometry) assert.deepEqual(rects, geometry);
        geometry = rects;
      }
      if (index === 2) {
        const marks = await deck.locator('#folie-3 .lead-mark-bg').evaluateAll(items => items.map(item => getComputedStyle(item).visibility === 'visible'));
        assert.deepEqual(marks, [step >= 3, step >= 3]);
        assert.deepEqual(await deck.locator('#folie-3 .lead-mark').allTextContents(), ['Luft', 'Luft']);
      }
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await deck.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await deck.click('#next');
    }
    if (index < SLIDES - 1) await deck.click('#next');
  }
  assert.equal(states, 17);
  assert.equal(await deck.locator('#next').isDisabled(), true);
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index > 0 || step > 0) await deck.click('#previous');
    }
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (let i = 0; i < 6; i++) await deck.keyboard.press(['ArrowRight', 'PageDown', ' '][i % 3]);
  assert.deepEqual(await state(), { index: 1, revealed: 0, counter: `2 / ${SLIDES}` });
  for (const key of ['ArrowLeft', 'PageUp']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 0, revealed: 4, counter: `1 / ${SLIDES}` });
  await deck.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: STEPS[SLIDES - 1], counter: `${SLIDES} / ${SLIDES}` });
  await deck.goto(`${url}#folie-2-schritt-3`);
  assert.deepEqual(await state(), { index: 1, revealed: 3, counter: `2 / ${SLIDES}` });
  await deck.keyboard.press('Home');
  assert.deepEqual(await state(), { index: 0, revealed: 0, counter: `1 / ${SLIDES}` });

  const popupEvent = deck.waitForEvent('popup');
  await deck.click('#open-presenter');
  const presenter = await popupEvent;
  presenter.on('pageerror', error => errors.push(error.message));
  for (let index = 0; index < SLIDES; index++) {
    for (let step = 0; step <= STEPS[index]; step++) {
      const total = STEPS[index];
      await presenter.waitForFunction(({ index, step, total, count }) => {
        const value = document.getElementById('presenter-status').value;
        return value.startsWith(`Folie ${index + 1} / ${count}`) && value.endsWith(`· Frage ${step} / ${total}`);
      }, { index, step, total, count: SLIDES });
      assert.equal(await presenter.locator('#presenter-current-stage header').textContent(), slides[index].title);
      const nextTitle = step < total ? slides[index].title : slides[index + 1]?.title;
      if (nextTitle) assert.equal(await presenter.locator('#presenter-next-stage header').textContent(), nextTitle);
      else assert.equal(await presenter.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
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
      await deck.screenshot({ path: path.join(screenshots, `skalierung-${viewport.width}-folie-${index + 1}.png`) });
    }
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, particles: particleStats.map(stat => ({ count: stat.count, mean: Number(stat.mean.toFixed(1)) })), navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
