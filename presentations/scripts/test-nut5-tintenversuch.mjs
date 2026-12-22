import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createParticleMixing } from './particle-mixing.mjs';

// Prüft die NuT-5-Wiederholung „Tintenversuch und Protokoll“: zuerst Quelldaten, Merksätze
// (Abgleich mit der Präsentation der ersten Stunde), Fotos und die Teilchensimulation, danach
// mit Playwright alle Zustände, die Animation, die Referentenansicht und die Skalierung.
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(workspace, 'presentations/modules/nut5-tintenversuch');
const manifest = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/natur-und-technik/klasse-5/1-Teilchenmodell');
const slides = manifest.slides;
const SLIDES = 7;
// 4 + 4 + 4 + 5 Stichpunkte; Animation + 2 Stichpunkte; 5 Tabellenzeilen; 5 Lücken + Hinweis.
const STEPS = [4, 4, 4, 5, 3, 5, 6];
const ANIMATION = 4;

// --- Quelldaten -----------------------------------------------------------
assert.equal(manifest.solutionReveal, 'step-by-step');
assert.equal(manifest.outputHtml, 'nut5/1-Teilchenmodell/Wiederholungspräsentationen/NuT5-Lernmodul-2-Tintenversuch.html');
assert.ok(slides.length <= 8);
assert.equal(slides.length, SLIDES);
slides.forEach((slide, index) => assert.ok(slide.kind === 'question' && slide.title.startsWith(`${index + 1} · `)));
assert.deepEqual(slides.map(slide => slide.question.split(/[ ,]/)[0]), ['Beschreibe', 'Beschreibe', 'Nenne', 'Erkläre', 'Beobachte', 'Nenne', 'Ordne']);
assert.deepEqual(slides.map(slide => slide.context?.kind ?? null), [null, 'images', 'images', null, 'particle-mixing', 'fill-table', 'fill-table']);
assert.deepEqual(slides.map(slide => slide.solution.kind), ['bullets', 'bullets', 'bullets', 'bullets', 'bullets', 'table-fill', 'table-fill']);

// Sichtbare Texte und Sprechernotizen: keine Atome, Moleküle, Dampf, Diffusion, „Luft zwischen“.
const cellText = cell => typeof cell === 'string' ? cell : cell.answer;
const texts = slides.flatMap(slide => [slide.title, slide.question, slide.lead, slide.speakerNote, ...(slide.solution.items ?? []), slide.solution.note,
  ...(slide.context?.images ?? []).flatMap(image => [image.alt, image.caption]), slide.context?.caption,
  ...(slide.context?.boxes ?? []).map(box => box.label), ...(slide.context?.headers ?? []),
  ...(Array.isArray(slide.context?.rows) ? slide.context.rows.flat().map(cellText) : [])]).filter(Boolean);
for (const text of texts) assert.doesNotMatch(text, /Atom|Molekül|Dampf|Diffusion|Luft zwischen|Kelvin|°C/, text);
// Beobachtung ohne Teilchen; Fotos verraten die Temperatur nicht.
for (const item of slides[1].solution.items) assert.doesNotMatch(item, /Teilchen/, item);
for (const slide of slides.slice(1, 3)) {
  assert.deepEqual(slide.context.images.map(image => image.caption), ['Glas A', 'Glas B']);
  assert.deepEqual(slide.context.images.map(image => image.image), ['foto-glas-a.jpg', 'foto-glas-b.jpg']);
  for (const image of slide.context.images) assert.doesNotMatch(image.alt + image.caption, /warm|kalt|heiß/i);
}
assert.equal(slides[3].title, '4 · Erklärung mit dem Teilchenmodell');
assert.equal(slides[1].solution.items[2], 'In Glas A ist warmes Wasser. Dort verteilt sich die Tinte schneller.');
assert.equal(slides[2].solution.items[1], 'Verschieden ist nur die Temperatur des Wassers.');

// Merksätze zeichengleich mit der ersten Stunde (Folie 7 flüssig, Folie 8 wärmer).
const presentation = await fs.readFile(path.join(material, 'praesentation-erste-stunde-teilchenmodell.html'), 'utf8');
const rules = ['Die Teilchen bleiben nahe beieinander und wechseln ihre Nachbarn.', 'Bei höherer Temperatur bewegen sich die Teilchen im Mittel schneller.'];
for (const rule of rules) {
  assert.ok(presentation.includes(rule), `Präsentation: ${rule}`);
  assert.ok(slides[3].solution.items.some(item => item.includes(rule)), `Folie 4: ${rule}`);
}

// Protokoll: fünf Teile in der richtigen Reihenfolge; Zuordnung gemischt, jeder Teil genau einmal.
const parts = ['Titel', 'Aufbau', 'Durchführung', 'Beobachtung', 'Auswertung'];
assert.deepEqual(slides[5].context.rows.map(row => row[0].answer), parts);
assert.deepEqual(slides[6].context.rows.map(row => row[1].answer), ['Beobachtung', 'Titel', 'Auswertung', 'Durchführung', 'Aufbau']);
const teilchenRows = slides[6].context.rows.filter(row => /Teilchen/.test(row[0]));
assert.ok(teilchenRows.length && teilchenRows.every(row => row[1].answer === 'Auswertung'), 'Sätze mit Teilchen gehören in die Auswertung');

// Fotos: zwei JPEG-Ausschnitte, gleich hoch, längere Seite höchstens 900 px, zusammen unter 300 KB.
const jpegSize = buffer => {
  assert.equal(buffer.readUInt16BE(0), 0xffd8, 'JPEG');
  for (let offset = 2; offset < buffer.length;) {
    const marker = buffer.readUInt16BE(offset);
    if (marker >= 0xffc0 && marker <= 0xffc3) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    offset += 2 + buffer.readUInt16BE(offset + 2);
  }
  throw new Error('JPEG ohne Größenangabe');
};
const photos = await Promise.all(['foto-glas-a.jpg', 'foto-glas-b.jpg'].map(name => fs.readFile(path.join(moduleDir, name))));
const sizes = photos.map(jpegSize);
assert.equal(sizes[0].height, sizes[1].height);
assert.ok(sizes.every(size => Math.max(size.width, size.height) <= 900));
assert.ok(photos[0].length + photos[1].length < 300 * 1024);
await fs.access(path.join(moduleDir, 'foto-tintenversuch-original.jpg'));

// Teilchensimulation (derselbe Quelltext wie im Browser).
const animation = slides[ANIMATION].context;
assert.deepEqual(animation.boxes.map(box => box.label), ['kaltes Wasser', 'warmes Wasser']);
const config = { columns: animation.columns, rows: animation.rows, tracer: animation.tracer, seed: animation.seed, duration: animation.duration };
const simulations = animation.boxes.map(box => createParticleMixing(config, box.speed));
const snapshot = simulation => simulation.particles.map(particle => [particle.x, particle.y, particle.tracer]);
const startPositions = simulations.map(snapshot);
assert.deepEqual(startPositions[0], startPositions[1], 'gleiche Startanordnung');
const startSpread = simulations.map(simulation => simulation.spread());
simulations.forEach(simulation => simulation.advanceTo(config.duration));
const endPositions = simulations.map(snapshot);
const endSpread = simulations.map(simulation => simulation.spread());
for (const simulation of simulations) {
  assert.equal(simulation.particles.length, config.columns * config.rows);
  assert.equal(simulation.particles.filter(particle => particle.tracer).length, config.tracer);
  assert.ok(simulation.particles.every(p => p.x - simulation.radius >= 4 && p.x + simulation.radius <= simulation.width - 4 &&
    p.y - simulation.radius >= 4 && p.y + simulation.radius <= simulation.height - 4), 'Teilchen bleiben im Kasten');
  const nearest = simulation.particles.map((p, i) => Math.min(...simulation.particles.filter((_, j) => j !== i).map(q => Math.hypot(p.x - q.x, p.y - q.y))));
  assert.ok(Math.min(...nearest) >= 2 * simulation.radius, 'Teilchen überlappen nicht');
}
assert.ok(endSpread[1] > 1.8 * endSpread[0], `Verteilung kalt ${endSpread[0].toFixed(1)}, warm ${endSpread[1].toFixed(1)}`);
assert.ok(endSpread[1] > 2 * startSpread[1], 'Im warmen Wasser verteilt sich die Tinte deutlich');
const again = createParticleMixing(config, animation.boxes[1].speed);
again.advanceTo(config.duration);
assert.deepEqual(snapshot(again), endPositions[1], 'deterministisch');

// --- Browserprüfung -------------------------------------------------------
const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Quelldaten OK. Für die Browserprüfung CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/nut5-tintenversuch/zustaende');
await fs.rm(screenshots, { recursive: true, force: true });
await fs.mkdir(screenshots, { recursive: true });
const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
const close = (a, b) => a.every((box, i) => box.every((p, j) => Math.abs(p.x - b[i][j][0]) < 0.11 && Math.abs(p.y - b[i][j][1]) < 0.11));
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const deck = await context.newPage();
  const errors = [];
  const layoutIssues = [];
  deck.on('pageerror', error => errors.push(error.message));
  await deck.goto(url);
  assert.equal(await deck.title(), 'Natur und Technik 5 · Teilchenmodell · Tintenversuch');
  assert.equal(await deck.locator('#deck > .slide').count(), SLIDES);
  const images = await deck.locator('#deck img').evaluateAll(items => items.map(item => ({ data: item.src.startsWith('data:image/jpeg;base64,'), loaded: item.complete && item.naturalWidth > 0 })));
  assert.equal(images.length, 4);
  assert.ok(images.every(image => image.data && image.loaded), 'Fotos eingebettet und geladen');
  const animationState = () => deck.evaluate(() => window.particleMixing.state(0));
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
    const visible = element => getComputedStyle(element).visibility === 'visible' && element.getClientRects().length;
    const problems = [];
    for (const element of slide.querySelectorAll('*')) {
      if (!visible(element)) continue;
      const rect = element.getBoundingClientRect();
      if (rect.left < canvas.left - 1 || rect.right > canvas.right + 1 || rect.top < canvas.top - 1 || rect.bottom > canvas.bottom + 1)
        problems.push(`Außerhalb der Folie: ${element.className?.baseVal ?? element.className ?? element.tagName}`);
    }
    const range = document.createRange();
    const textRects = element => { range.selectNodeContents(element); return [...range.getClientRects()]; };
    for (const element of slide.querySelectorAll('li, p, figcaption, th, td, .filled, button')) {
      const box = (element.matches('td, th') ? element : element.closest('td, .question-solution, .question-text, .image-context-item, .particle-box, .particle-mixing-bar'))?.getBoundingClientRect();
      if (!box || !visible(element)) continue;
      if (textRects(element).some(rect => rect.right > box.right + 1 || rect.left < box.left - 1 || rect.bottom > box.bottom + 1 || rect.top < box.top - 1))
        problems.push(`Textüberlauf: ${element.textContent}`);
      if (parseFloat(getComputedStyle(element).fontSize) < 20) problems.push(`Schrift kleiner als 20 px: ${element.textContent}`);
    }
    for (const element of slide.querySelectorAll('li, p, td')) if (getComputedStyle(element).hyphens === 'auto') problems.push('Silbentrennung aktiv');
    const groups = [...slide.querySelectorAll('.question-text, .image-context, .particle-mixing, .fill-table-wrap, .question-solution')].filter(visible);
    for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
      const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
      if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
        problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
    }
    return problems;
  });

  // Vorwärts durch alle Zustände.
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
      assert.ok(await deck.locator('#deck > .slide.active .question-text').isVisible());
      if (index === 1 || index === 2) {
        const shown = await deck.locator('#deck > .slide.active .image-context img').evaluateAll(items => items.filter(item => getComputedStyle(item).visibility === 'visible').length);
        assert.equal(shown, 2);
      }
      if (index === ANIMATION) {
        // Kästen springen nicht beim Aufdecken der Lösung.
        const rects = await deck.locator('#deck > .slide.active .particle-box svg').evaluateAll(items => items.map(item => { const r = item.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
        if (geometry) assert.deepEqual(rects, geometry);
        geometry = rects;
        const current = await animationState();
        if (step === 0) {
          assert.equal(current.phase, 'start');
          assert.equal(current.running, false, 'vor Schritt 1 läuft keine Animation');
          assert.ok(close(current.boxes, startPositions), 'Anfangszustand');
          assert.equal(await deck.locator('.particle-mixing-restart').isVisible(), false);
        }
        if (step === 1) {
          assert.equal(current.running, true, 'Schritt 1 startet die Animation');
          await deck.waitForTimeout(800);
          const later = await animationState();
          assert.ok(later.time > 300 && !close(later.boxes, startPositions), 'Teilchen bewegen sich');
          assert.ok(later.boxes.every(box => box.length === config.columns * config.rows && box.filter(p => p.tracer).length === config.tracer && new Set(box.map(p => p.r)).size === 1));
          // „Nochmal“ startet neu und löst kein Weiter aus.
          await deck.click('.particle-mixing-restart');
          assert.deepEqual(await state(), { index, revealed: 1, counter: `${index + 1} / ${SLIDES}` });
          assert.ok((await animationState()).time < 300, 'Neustart');
          await deck.waitForFunction(() => window.particleMixing.state(0).phase === 'done', null, { timeout: config.duration + 5000 });
          const done = await animationState();
          assert.equal(done.running, false);
          assert.ok(close(done.boxes, endPositions), 'Endzustand wie die Simulation');
        }
      }
      const issues = await layoutCheck();
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await deck.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-schritt-${step}.png`) });
      if (step < STEPS[index]) await deck.click('#next');
    }
    if (index < SLIDES - 1) await deck.click('#next');
    if (index === ANIMATION) assert.equal((await animationState()).running, false, 'nach dem Verlassen keine Animation');
  }
  assert.equal(states, 38);
  assert.equal(await deck.locator('#next').isDisabled(), true);
  // Rückwärts durch alle Zustände; vor Schritt 1 wieder der Anfangszustand.
  for (let index = SLIDES - 1; index >= 0; index--) {
    for (let step = STEPS[index]; step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / ${SLIDES}` });
      if (index === ANIMATION && step === 0) {
        const current = await animationState();
        assert.ok(current.phase === 'start' && !current.running && close(current.boxes, startPositions), 'rückwärts: Anfangszustand');
      }
      if (index > 0 || step > 0) await deck.click('#previous');
    }
  }
  assert.equal(await deck.locator('#previous').isDisabled(), true);
  for (let i = 0; i < 6; i++) await deck.keyboard.press(['ArrowRight', 'PageDown', ' '][i % 3]);
  assert.deepEqual(await state(), { index: 1, revealed: 1, counter: `2 / ${SLIDES}` });
  for (const key of ['ArrowLeft', 'PageUp']) await deck.keyboard.press(key);
  assert.deepEqual(await state(), { index: 0, revealed: 4, counter: `1 / ${SLIDES}` });
  await deck.keyboard.press('End');
  assert.deepEqual(await state(), { index: SLIDES - 1, revealed: STEPS[SLIDES - 1], counter: `${SLIDES} / ${SLIDES}` });
  await deck.goto(`${url}#folie-5-schritt-2`);
  assert.deepEqual(await state(), { index: ANIMATION, revealed: 2, counter: `5 / ${SLIDES}` });
  assert.equal((await animationState()).running, true, 'Hash mit Schritt 2 startet die Animation');
  // Druck: Endzustand ohne Animation.
  await deck.evaluate(() => dispatchEvent(new Event('beforeprint')));
  const printed = await animationState();
  assert.ok(!printed.running && close(printed.boxes, endPositions), 'Druck zeigt den Endzustand');
  await deck.evaluate(() => dispatchEvent(new Event('afterprint')));
  await deck.keyboard.press('Home');
  assert.deepEqual(await state(), { index: 0, revealed: 0, counter: `1 / ${SLIDES}` });

  // Referentenansicht: Kopie der Animation vor Schritt 1 im Anfangs-, danach im Endzustand.
  const popupEvent = deck.waitForEvent('popup');
  await deck.click('#open-presenter');
  const presenter = await popupEvent;
  presenter.on('pageerror', error => errors.push(error.message));
  const stagePositions = stage => presenter.locator(`#${stage} .particle-box-particles`).evaluateAll(groups => groups.map(group => [...group.children].map(circle => ({ x: Number(circle.getAttribute('cx')), y: Number(circle.getAttribute('cy')) }))));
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
      if (index === ANIMATION) {
        assert.ok(close(await stagePositions('presenter-current-stage'), step === 0 ? startPositions : endPositions), `Referentenansicht Schritt ${step}`);
        if (step < total) assert.ok(close(await stagePositions('presenter-next-stage'), endPositions), 'Vorschau nach dem Klick');
        if (step === 1) await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht-animation.png') });
      }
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

  // Bewegung reduzieren: Schritt 1 zeigt sofort den Endzustand.
  const reducedContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, reducedMotion: 'reduce' });
  const reduced = await reducedContext.newPage();
  reduced.on('pageerror', error => errors.push(error.message));
  await reduced.goto(`${url}#folie-5-schritt-1`);
  const still = await reduced.evaluate(() => window.particleMixing.state(0));
  assert.ok(!still.running && still.phase === 'done' && close(still.boxes, endPositions), 'reduzierte Bewegung: Endzustand ohne Animation');

  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: SLIDES, states, spread: { start: Number(startSpread[0].toFixed(1)), kalt: Number(endSpread[0].toFixed(1)), warm: Number(endSpread[1].toFixed(1)) }, photos: sizes, navigation: 'OK', animation: 'OK', presenter: 'OK', reducedMotion: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
