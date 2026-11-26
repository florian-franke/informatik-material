import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderRelationships } from './relationship-diagram.mjs';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const modulePath = path.join(workspace, 'presentations/modules/inf10-aufgabe-8-nm-beziehungen/presentation.json');
const manifest = JSON.parse(await fs.readFile(modulePath, 'utf8'));
const material = path.resolve(workspace, '../unterricht/faecher/informatik/klasse-10/1-Datenbanken');
const data = await import(pathToFileURL(path.join(material, 'beziehungsarten-daten.mjs')).href);
const { SONG_VERBUND_TABLES: songs } = await import(pathToFileURL(path.join(material, 'song-verbund-daten.mjs')).href);
const rows = (source, columns) => source.map(row => columns.map(column => String(row[column])));
assert.equal(manifest.slides.length, 10);
const last = manifest.slides.length - 1;
const stepCount = index => manifest.slides[index].solution ? 1 : 0;
assert.equal(manifest.slides.filter(slide => slide.kind === 'question').length, 9);
assert.equal(manifest.slides[last].kind, 'relationship-summary');
assert.equal(manifest.slides[last].diagram.name, 'users');
assert.equal(manifest.slides.some(slide => slide.title === 'Zwei 1:n-Beziehungen'), false);
for (const slide of manifest.slides) {
  assert.equal(/\bDeute\b/.test(slide.question ?? ''), false);
  for (const table of slide.context?.tables ?? []) assert.equal(table.columnKeys, undefined);
}
assert.deepEqual(manifest.slides[7].solution.diagrams.map(diagram => diagram.nodes), [['users', 'photos'], ['users', 'photos']]);
assert.deepEqual(manifest.slides[7].solution.diagrams[1].relations, [{ leftMultiplicity: 'n', rightMultiplicity: 'm', label: 'kann liken' }]);
assert.deepEqual(manifest.slides[0].context.tables[1].rows,
  rows([...songs.Song_in_Playlist, { song_id: 1, playlist_id: 2 }], ['song_id', 'playlist_id']));
for (const [index, source, columns] of [[0, data.SCHUELER, ['id', 'name']], [1, data.TEILNAHME, ['schueler_id', 'ag_id']], [2, data.AG, ['id', 'name']]]) {
  assert.deepEqual(manifest.slides[3].context.tables[index].rows, rows(source, columns));
}
assert.equal(manifest.slides[4].context.tables[0].rows.some(row => row[0] === '2' && row[1] === '3'), false);
assert.deepEqual(manifest.slides[4].solution.rows, [['2', '3']]);
assert.deepEqual(manifest.slides[6].context.tables[1].rows, rows(data.INSTAHUB_LIKES, ['user_id', 'photo_id']));
const following = data.INSTAHUB_FOLLOWS.find(row => row.id === 947);
assert.deepEqual(manifest.slides[8].context.tables[1].rows, rows([following], ['following_id', 'follower_id']));
assert.throws(() => renderRelationships({ diagrams: [{ nodes: ['a', 'b'], relations: [] }] }, 1), /Ungültige/);
assert.ok(renderRelationships({ diagrams: [{ nodes: ['<A>', 'B'], relations: [{ leftMultiplicity: '1', rightMultiplicity: 'n' }] }] }, 1).includes('&lt;A&gt;'));

const { CODEX_PRESENTATION_NODE_MODULES: modules, CODEX_BROWSER_EXECUTABLE: executablePath } = process.env;
assert.ok(modules && executablePath, 'Browser-Laufzeit erforderlich');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath });
const screenshots = path.join(workspace, 'tmp/inf10-nm-beziehungen');
await fs.mkdir(screenshots, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  const errors = [];
  const layoutIssues = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(workspace, manifest.outputHtml)).href;
  await page.goto(url);
  assert.equal(await page.locator('#deck > .slide').count(), 10);
  assert.equal(await page.locator('.column-key').count(), 0);
  const state = () => page.evaluate(() => ({
    index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
    revealed: document.querySelectorAll('#deck > .slide.active .question-solution.revealed').length,
    counter: document.getElementById('counter').value,
  }));
  assert.equal(await page.locator('#previous').isDisabled(), true);
  for (let index = 0; index < 10; index++) {
    for (let step = 0; step <= stepCount(index); step++) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / 10` });
      if (manifest.slides[index].kind === 'question') {
        assert.equal(await page.locator('#deck > .slide.active .question-prompt').textContent(), manifest.slides[index].question);
      } else {
        assert.equal(await page.locator('#deck > .slide.active .question-prompt').count(), 0);
        assert.equal(await page.locator('#deck > .slide.active .recursive-class-name').textContent(), 'users');
        assert.equal(await page.locator('#deck > .slide.active .recursive-emphasis strong').textContent(), 'rekursive Beziehung');
        assert.equal(await page.locator('#deck > .slide.active .recursive-explanation strong').textContent(), 'verschiedenen Objekten');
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
        const groups = [...slide.children].filter(element => visible(element) && element.matches('.question-text, .source-tables, .question-solution'));
        for (let a = 0; a < groups.length; a++) for (let b = a + 1; b < groups.length; b++) {
          const x = groups[a].getBoundingClientRect(), y = groups[b].getBoundingClientRect();
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2)
            problems.push(`Überlappung: ${groups[a].className} / ${groups[b].className}`);
        }
        return problems;
      });
      if (issues.length) layoutIssues.push({ slide: index + 1, step, issues });
      await page.screenshot({ path: path.join(screenshots, `${String(index + 1).padStart(2, '0')}-${step ? 'loesung' : 'frage'}.png`) });
      if (manifest.slides[index].context?.fitContent || manifest.slides[index].solution?.fitContent) {
        const geometry = await page.locator('#deck > .slide.active .source-tables.tables-fit-content').filter({ visible: true }).evaluateAll(groups => groups.map(group => {
          const table = group.querySelector('table').getBoundingClientRect();
          const slide = group.closest('.slide').getBoundingClientRect();
          return { width: table.width, offset: Math.abs((table.left + table.right) / 2 - (slide.left + slide.right) / 2) };
        }));
        assert.ok(geometry.length > 0);
        assert.ok(geometry.every(table => table.width < 500 && table.offset < 6), 'Tabelle nutzt natürliche Breite und bleibt zentriert');
      }
      if (step < stepCount(index)) await page.click('#next');
    }
    if (index < 9) await page.click('#next');
  }
  assert.equal(await page.locator('#next').isDisabled(), true);
  // Every button state is also reachable in exactly the reverse order.
  for (let index = 9; index >= 0; index--) {
    for (let step = stepCount(index); step >= 0; step--) {
      assert.deepEqual(await state(), { index, revealed: step, counter: `${index + 1} / 10` });
      if (index > 0 || step > 0) await page.click('#previous');
    }
  }
  assert.equal(await page.locator('#previous').isDisabled(), true);
  for (const key of ['ArrowRight', 'PageDown', ' ']) await page.keyboard.press(key);
  assert.deepEqual(await state(), { index: 1, revealed: 1, counter: '2 / 10' });
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('PageUp');
  assert.deepEqual(await state(), { index: 0, revealed: 1, counter: '1 / 10' });
  await page.keyboard.press('End');
  assert.deepEqual(await state(), { index: 9, revealed: 0, counter: '10 / 10' });
  await page.keyboard.press('Home');
  await page.goto(`${url}#folie-7-schritt-1`);
  assert.deepEqual(await state(), { index: 6, revealed: 1, counter: '7 / 10' });
  await page.keyboard.press('Home');
  const popupEvent = page.waitForEvent('popup');
  await page.click('#open-presenter');
  const presenter = await popupEvent;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.getElementById('presenter-status').value.includes('Folie 1'));
  const preview = async (selector, title, solutionVisible) => {
    assert.equal(await presenter.locator(`${selector} header`).textContent(), title);
    const solution = presenter.locator(`${selector} .question-solution`);
    if (await solution.count()) assert.equal(await solution.evaluate(el => getComputedStyle(el).visibility), solutionVisible ? 'visible' : 'hidden');
    else assert.equal(await presenter.locator(`${selector} .recursive-relationship`).count(), 1);
  };
  for (let index = 0; index < 10; index++) {
    for (let step = 0; step <= stepCount(index); step++) {
      const label = manifest.slides[index].kind === 'question' ? 'Frage' : 'Darstellung';
      const total = stepCount(index);
      await presenter.waitForFunction(({ index, step, label, total }) => document.getElementById('presenter-status').value === `Folie ${index + 1} / 10 · ${label} ${step} / ${total}`, { index, step, label, total });
      await preview('#presenter-current-stage', manifest.slides[index].title, Boolean(step));
      if (step < total) await preview('#presenter-next-stage', manifest.slides[index].title, true);
      else if (index < 9) await preview('#presenter-next-stage', manifest.slides[index + 1].title, false);
      else assert.equal(await presenter.locator('#presenter-next-stage').innerText(), 'Keine weitere Folie');
      if (index < 9 || step < total) {
        if (index === 0 && !step) await presenter.click('#presenter-next');
        else await page.click('#next');
      }
    }
  }
  assert.equal(await presenter.locator('#presenter-next').isDisabled(), true);
  await presenter.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('#deck > .slide.active').id === 'folie-9');
  assert.deepEqual(await state(), { index: 8, revealed: 1, counter: '9 / 10' });
  await presenter.screenshot({ path: path.join(screenshots, 'referentenansicht.png') });
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    const geometry = await page.locator('#deck').boundingBox();
    assert.ok(geometry.x >= -1 && geometry.y >= -1 && geometry.x + geometry.width <= viewport.width + 1 && geometry.y + geometry.height <= viewport.height + 1);
  }
  const referencePath = path.join(workspace, 'inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-7-Verbund.html');
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(pathToFileURL(referencePath).href);
  await page.screenshot({ path: path.join(screenshots, 'referenz-verbund.png') });
  const regressionPath = path.join(workspace, 'tmp/inf10-verbund-regression.html');
  if (await fs.access(regressionPath).then(() => true, () => false)) {
    const sectionHtml = html => html.replace(/\r\n/g, '\n').match(/<section class="slide[\s\S]*?(?=\s*<nav aria-label="Foliennavigation")/)[0];
    assert.equal(sectionHtml(await fs.readFile(regressionPath, 'utf8')), sectionHtml(await fs.readFile(referencePath, 'utf8')), 'Bestehende Verbund-Folien behalten ihre Inhalte und HTML-Struktur');
  }
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ layoutIssues, screenshots, slides: 10, states: 19, navigation: 'OK', presenter: 'OK', sourceData: 'OK', offline: 'OK' }, null, 2));
  assert.deepEqual(layoutIssues, [], 'Überlauf oder überlappende Inhalte');
} finally {
  await browser.close();
}
