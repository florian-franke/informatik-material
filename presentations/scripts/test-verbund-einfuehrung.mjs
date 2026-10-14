import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const deck = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules/inf10-verbund-einfuehrung/presentation.json'), 'utf8'));
const modules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath = process.env.CODEX_BROWSER_EXECUTABLE;
assert.ok(modules && executablePath, 'CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);

// Compare the presentation snapshot to the binding source, when the sibling
// teaching repository is available. Rebuilding the deck itself needs no sibling.
const original = path.resolve(root, deck.sources.find(s => s.endsWith('song-verbund-daten.mjs')));
let sourceCheck = 'snapshot only';
try {
  await fs.access(original);
  const { SONG_VERBUND_TABLES } = await import(pathToFileURL(original).href);
  for (const [name, table] of Object.entries(deck.tables)) {
    assert.deepEqual(table.rows, SONG_VERBUND_TABLES[name].map(row => table.columns.map(column => String(row[column.name]))));
  }
  sourceCheck = 'matched original module';
} catch (error) { if (error.code !== 'ENOENT') throw error; }

const db = new DatabaseSync(':memory:');
for (const [name, table] of Object.entries(deck.tables)) {
  db.exec(`CREATE TABLE ${name} (${table.columns.map(column => `${column.name} ${column.name.endsWith('id') ? 'INTEGER' : 'TEXT'}`).join(', ')});`);
  const insert = db.prepare(`INSERT INTO ${name} VALUES (${table.columns.map(() => '?').join(', ')});`);
  table.rows.forEach(row => insert.run(...row));
}
const flat = value => Array.isArray(value) ? value.map(part => typeof part === 'string' ? part : part.text).join('') : value;
const query = slide => slide.elements.find(e => e.kind === 'sql').lines.map(line => flat(line.text)).join('\n');
const full = query(deck.slides[10]);
const first = full.split('\n').slice(0, 3).join('\n');
assert.equal(db.prepare(query(deck.slides[6])).all().length, 32);
assert.equal(db.prepare(first).all().length, 8);
assert.equal(db.prepare(full).all().length, 4);
assert.equal(db.prepare(full.replace('AND', 'OR')).all().length, 20);
const pairs = deck.slides[11].elements.find(e => e.kind === 'table').rows;
// Alias duplicate output names only for the comparison, preserving deck SQL.
const actualPairs = db.prepare(query(deck.slides[11]).replace('SELECT Song.titel, Playlist.titel', 'SELECT Song.titel AS song, Playlist.titel AS playlist')).all().map(row => [row.song, row.playlist]);
assert.deepEqual(actualPairs.sort(), pairs.toSorted());
const excerpt = db.prepare(first.replace('SELECT *', 'SELECT Song.id AS song_id, Song.titel AS song, Song_in_Playlist.song_id AS fk_song, Song_in_Playlist.playlist_id AS fk_playlist, Playlist.id AS playlist_id, Playlist.titel AS playlist')).all().map(row => Object.values(row).map(String));
for (const i of [7, 8]) {
  const table = deck.slides[i].elements.find(e => e.kind === 'table');
  table.rows.forEach(row => assert.ok(excerpt.some(actual => JSON.stringify(actual) === JSON.stringify(row))));
}
db.close();

const browser = await chromium.launch({ headless: true, executablePath });
const out = path.join(root, 'tmp/inf10-verbund-einfuehrung-check');
await fs.mkdir(out, { recursive: true });
let states = 0;
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = pathToFileURL(path.join(root, deck.outputHtml)).href;
  await page.goto(url);
  const state = () => page.evaluate(() => ({ index: current, step }));
  const counts = await page.locator('#deck>.slide').evaluateAll(slides => slides.map(slide => Math.max(0, ...[...slide.querySelectorAll('[data-step],[data-highlight-step],[data-reject-step]')].map(e => Number(e.dataset.step ?? e.dataset.highlightStep ?? e.dataset.rejectStep)))));
  assert.equal(counts.length, 14);
  assert.ok(await page.locator('#previous').isDisabled());
  const problems = [];
  for (let i = 0; i < counts.length; i++) {
    for (let step = 0; step <= counts[i]; step++) {
      if (step) await page.click('#next');
      assert.deepEqual(await state(), { index: i, step });
      const layout = await page.locator('.slide.active').evaluate(slide => {
        const boundary = slide.getBoundingClientRect();
        const visible = element => getComputedStyle(element).visibility === 'visible';
        const problems = [];
        for (const element of [...slide.querySelectorAll('p,pre,figure,h1,th,td')].filter(visible)) {
          const rect = element.getBoundingClientRect();
          if (rect.right > boundary.right + 1 || rect.bottom > boundary.bottom + 1 || element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 2) problems.push('Overflow: ' + element.textContent.trim());
        }
        const blocks = [...slide.querySelectorAll(':scope>p,:scope>pre,:scope>figure')].filter(visible);
        for (let a = 0; a < blocks.length; a++) for (let b = a + 1; b < blocks.length; b++) {
          const x = blocks[a].getBoundingClientRect(), y = blocks[b].getBoundingClientRect();
          if (x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top) problems.push('Overlap: ' + blocks[a].textContent.trim() + ' / ' + blocks[b].textContent.trim());
        }
        return problems;
      });
      problems.push(...layout.map(problem => ({ slide: i + 1, step, problem })));
      await page.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}-${step}.png`) });
      states++;
    }
    if (i < counts.length - 1) await page.click('#next');
  }
  assert.ok(await page.locator('#next').isDisabled());
  assert.deepEqual(problems, []);
  for (let i = counts.length - 1; i >= 0; i--) {
    for (let step = counts[i]; step > 0; step--) {
      await page.click('#previous');
      assert.deepEqual(await state(), { index: i, step: step - 1 });
    }
    if (i > 0) {
      await page.click('#previous');
      assert.deepEqual(await state(), { index: i - 1, step: counts[i - 1] });
    }
  }
  assert.ok(await page.locator('#previous').isDisabled());
  await page.goto(url + '#folie-2-schritt-1');
  assert.deepEqual(await state(), { index: 1, step: 1 });
  assert.equal(await page.locator('.slide.active svg.revealed').count(), 1);
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  presenter.on('pageerror', error => errors.push(error.message));
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.includes('Folie 2 / 14'));
  assert.equal(await presenter.locator('#presenter-current-stage svg.revealed').count(), 1);
  assert.equal(await presenter.locator('#presenter-next-stage svg.revealed').count(), 2);
  assert.equal(await presenter.locator('#presenter-current-stage td.highlighted').count(), 4);
  assert.equal(await presenter.locator('#presenter-next-stage td.highlighted').count(), 6);
  assert.ok((await presenter.locator('#presenter-notes').textContent()).includes('Klick 2'));
  await presenter.click('#presenter-next');
  await page.waitForFunction(() => step === 2);
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => step === 1);
  await presenter.screenshot({ path: path.join(out, 'presenter.png') });
  await page.keyboard.press('Home');
  assert.deepEqual(await state(), { index: 0, step: 0 });
  // Space keeps the native action when a navigation button has keyboard focus.
  // The slide itself must have focus for the global advance shortcut.
  await page.locator('.slide.active header').click();
  await page.keyboard.press('Space');
  assert.deepEqual(await state(), { index: 0, step: 1 });
  await page.keyboard.press('PageDown');
  assert.deepEqual(await state(), { index: 1, step: 0 });
  await page.keyboard.press('ArrowRight');
  assert.deepEqual(await state(), { index: 1, step: 1 });
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await state(), { index: 1, step: 0 });
  await page.keyboard.press('PageUp');
  assert.deepEqual(await state(), { index: 0, step: 1 });
  await page.keyboard.press('End');
  await presenter.waitForFunction(() => document.querySelector('#presenter-next-stage .empty'));
  assert.equal(await page.locator('a.qr').getAttribute('href'), deck.resource.url);
  assert.equal(await page.locator('a.qr img').evaluate(image => image.complete && image.naturalWidth > 0), true);
  assert.equal(await page.locator('a.qr img').getAttribute('src'), `data:image/svg+xml;base64,${(await fs.readFile(path.join(root, deck.resource.qr))).toString('base64')}`);
  await page.setViewportSize({ width: 1920, height: 1080 });
  assert.equal(await page.locator('#deck').evaluate(deck => Math.round(deck.getBoundingClientRect().width)), 1920);
  // Printing must paint the final highlights and rejected rows on all slides.
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  assert.equal(await page.locator('#folie-9 tr.rejected').count(), 2);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await presenter.close();
  assert.deepEqual(errors, []);
  assert.equal(states, 44);
  console.log(JSON.stringify({ slides: counts.length, states, sqlRows: [32, 8, 4, 20], data: sourceCheck, navigation: 'passed', presenter: 'passed', layoutProblems: problems, browserErrors: errors }));
} finally { await browser.close(); }
