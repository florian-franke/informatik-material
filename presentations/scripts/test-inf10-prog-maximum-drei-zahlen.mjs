import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const deck = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules/inf10-prog-maximum-drei-zahlen/presentation.json'), 'utf8'));
const modules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const executablePath = process.env.CODEX_BROWSER_EXECUTABLE;
assert.ok(modules && executablePath, 'CODEX_PRESENTATION_NODE_MODULES und CODEX_BROWSER_EXECUTABLE setzen.');
const { chromium } = await import(pathToFileURL(path.join(modules, 'playwright/index.mjs')).href);

const STEPS = [7, 10, 9, 6];
const EXPECTED = {
  nested: 'if (a > b) {\n    if (a > c) {\n        System.out.println(a);\n    } else {\n        System.out.println(c);\n    }\n} else if (b > c) {\n    System.out.println(b);\n} else {\n    System.out.println(c);\n}',
  und: 'if (a > b && a > c) {\n    System.out.println(a);\n} else if (b > c) {\n    System.out.println(b);\n} else {\n    System.out.println(c);\n}',
};
const run = (java, a, b, c) => {
  const out = [];
  new Function('a', 'b', 'c', 'println', java.replaceAll('System.out.println', 'println'))(a, b, c, v => out.push(v));
  return out;
};
function checkMaximum(java, name) {
  let n = 0;
  for (const a of [12, 18, 47]) for (const b of [12, 18, 47]) for (const c of [12, 18, 47]) {
    assert.deepEqual(run(java, a, b, c), [Math.max(a, b, c)], `${name}: ${a}, ${b}, ${c}`);
    n++;
  }
  assert.equal(n, 27);
}

// Liest den sichtbaren Zustand aus der Seite: Code je Codefeld, Klammern, Linien und Texte.
const readState = () => {
  const slide = document.querySelector('#deck>.slide.active');
  const scale = slide.getBoundingClientRect().width / 1280;
  const visible = e => getComputedStyle(e).visibility === 'visible';
  const rect = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(v => Math.round(v / scale)); };
  return {
    id: slide.id,
    texts: [...slide.querySelectorAll('p')].filter(visible).map(e => e.textContent),
    boxes: [...slide.querySelectorAll('.code-box')].filter(visible).map(box => ({
      name: box.dataset.name,
      fragment: 'fragment' in box.dataset,
      rect: rect(box),
      size: parseFloat(getComputedStyle(box).fontSize),
      lines: [...box.querySelectorAll('.code-line')].filter(visible).map(line => ({
        rect: rect(line),
        parts: [...line.querySelectorAll('.part,.brace')].filter(visible).map(p => ({ text: p.textContent, pair: p.dataset.pair ?? null, focus: p.classList.contains('focus'), rect: rect(p) })),
      })),
      rails: [...box.querySelectorAll('.rail')].filter(visible).map(r => ({ pair: r.dataset.pair, rect: rect(r) })),
      dots: [...box.querySelectorAll('.dots')].filter(visible).length,
      levels: [...box.querySelectorAll('.level')].filter(visible).length,
      marks: box.querySelectorAll('.marked').length,
    })),
  };
};
const codeOf = box => box.lines.map(l => l.parts.map(p => p.text).join('').trimEnd()).join('\n');

const near = (a, b, tolerance, message) => assert.ok(Math.abs(a - b) <= tolerance, `${message}: ${a} statt ${b}`);
function checkBox(box, where) {
  let open = box.fragment ? ['1'] : [];
  const seen = {};
  box.lines.forEach((line, row) => {
    if (row) near(line.rect[1], box.lines[row - 1].rect[3], 1, `${where}: Zeilenabstand ${row + 1}`);
    const text = line.parts.map(p => p.text).join('');
    const depth = open.length - (text.trimStart().startsWith('}') ? 1 : 0);
    assert.equal(text.match(/^ */)[0].length, 4 * depth, `${where}: Einrückung „${text}“`);
    for (const p of line.parts.filter(p => p.pair)) {
      const pair = seen[p.pair] ??= {};
      const side = p.text === '{' ? 'open' : 'close';
      assert.ok(!pair[side], `${where}: Paar ${p.pair} doppelt`);
      pair[side] = { rect: p.rect, line: line.rect, focus: p.focus };
      if (side === 'open') open.push(p.pair);
      else assert.equal(open.pop(), p.pair, `${where}: falsch verschachtelt`);
    }
    assert.ok(line.rect[2] <= box.rect[2] && line.rect[3] <= box.rect[3] && line.rect[0] >= box.rect[0], `${where}: Zeile ragt aus dem Codefeld`);
  });
  assert.deepEqual(open, [], `${where}: Klammern nicht geschlossen`);
  const code = codeOf(box);
  const complete = Object.entries(seen).filter(([, p]) => p.open && p.close);
  if (!box.fragment) {
    assert.equal(code.split('{').length, code.split('}').length, `${where}: ungleiche Klammerzahl`);
    assert.equal(complete.length, Object.keys(seen).length);
  }
  assert.deepEqual(box.rails.map(r => r.pair).sort(), complete.map(([id]) => id).sort(), `${where}: Linien passen nicht zu den sichtbaren Paaren`);
  for (const { pair, rect } of box.rails) {
    const { open: o, close: c } = seen[pair];
    near(rect[1], o.line[3], 5, `${where}: Linie ${pair} oben`);
    near(rect[3], c.line[1], 5, `${where}: Linie ${pair} unten`);
    near(rect[0], c.rect[0], 2, `${where}: Linie ${pair} links`);
    assert.ok(rect[2] >= o.rect[0] && rect[2] <= o.rect[2] + 2, `${where}: Linie ${pair} endet nicht unter {`);
    // Zeilen zwischen den Klammern beginnen rechts der senkrechten Linie.
    for (const line of box.lines.filter(l => l.rect[1] > o.line[1] && l.rect[1] < c.line[1])) {
      const text = line.parts.map(p => p.text).join('');
      const charWidth = (line.rect[2] - line.rect[0]) / Math.max(1, text.length);
      if (text.trim()) assert.ok(line.rect[0] + text.match(/^ */)[0].length * charWidth > rect[0] + 10, `${where}: Linie ${pair} läuft durch Text`);
    }
  }
}

const layoutProblems = () => {
  const slide = document.querySelector('#deck>.slide.active');
  const visible = e => getComputedStyle(e).visibility === 'visible';
  const bounds = slide.getBoundingClientRect();
  const problems = [];
  const blocks = [...slide.querySelectorAll('h1,.values,p,.code-box'), document.querySelector('#deck nav')].filter(visible).map(e => {
    const range = document.createRange();
    range.selectNodeContents(e);
    const r = e.matches('p') ? range.getBoundingClientRect() : e.getBoundingClientRect();
    return { name: e.matches('p') ? e.textContent : e.className || e.tagName, r };
  });
  blocks.forEach(({ name, r }, i) => {
    if (r.left < bounds.left - 1 || r.top < bounds.top - 1 || r.right > bounds.right + 1 || r.bottom > bounds.bottom + 1) problems.push('außerhalb: ' + name);
    blocks.slice(i + 1).forEach(o => {
      if (Math.min(r.right, o.r.right) - Math.max(r.left, o.r.left) > 1 && Math.min(r.bottom, o.r.bottom) - Math.max(r.top, o.r.top) > 1) problems.push('Überlappung: ' + name + ' / ' + o.name);
    });
  });
  return problems;
};

const browser = await chromium.launch({ headless: true, executablePath });
const out = path.join(root, 'tmp/inf10-prog-maximum-drei-zahlen');
await fs.mkdir(out, { recursive: true });
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const requests = [];
  context.on('request', r => { if (!r.url().startsWith('file:')) requests.push(r.url()); });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const url = pathToFileURL(path.join(root, deck.outputHtml)).href;
  await page.goto(url);
  const settled = () => page.waitForFunction(() => !document.querySelector('.animate'));
  assert.ok(await page.locator('#previous').isDisabled());

  // 1. Vorwärts per Klick: jeder Zustand einzeln.
  const states = [];
  for (const [i, steps] of STEPS.entries()) {
    for (let s = 0; s <= steps; s++) {
      if (i || s) await page.click('#next');
      await settled();
      const where = `Folie ${i + 1} Schritt ${s}`;
      assert.ok((await page.evaluate(() => document.querySelector('#counter').value)).includes(`${i + 1} / 4 · ${s}/${steps}`), where);
      const state = await page.evaluate(readState);
      state.boxes.forEach(box => checkBox(box, `${where} ${box.name}`));
      assert.deepEqual(await page.evaluate(layoutProblems), [], where);
      states.push({ i, s, state });
      await page.screenshot({ path: path.join(out, `folie-${i + 1}-schritt-${String(s).padStart(2, '0')}.png`) });
    }
  }
  assert.equal(states.length, 36);
  assert.ok(await page.locator('#next').isDisabled());
  const at = (i, s) => states.find(x => x.i === i - 1 && x.s === s).state;

  // 2. Kein Schritt ohne sichtbare Änderung.
  for (let k = 1; k < states.length; k++) {
    if (states[k].s) assert.notDeepEqual(states[k].state, states[k - 1].state);
  }

  // 3. Fachliche Prüfung am sichtbaren Code.
  const box = (i, s, name) => at(i, s).boxes.find(b => b.name === name);
  const nested = codeOf(box(3, 9, 'main'));
  const und = codeOf(box(4, 6, 'und'));
  assert.equal(nested, EXPECTED.nested);
  assert.equal(codeOf(box(4, 0, 'main')), nested);
  assert.equal(und, EXPECTED.und);
  const long = nested.slice(0, nested.indexOf('} else if')) + codeOf(box(3, 9, 'long'));
  for (const [name, java] of Object.entries({ nested, und, long })) checkMaximum(java, name);
  assert.deepEqual(box(2, 10, 'main').lines, box(3, 0, 'main').lines, 'Folie 3 beginnt nicht wie Folie 2 endet');
  assert.deepEqual(box(2, 10, 'main').rect, box(3, 0, 'main').rect);
  assert.equal((nested.match(/\{/g) ?? []).length, 5);
  assert.equal((und.match(/\{/g) ?? []).length, 3);
  assert.deepEqual(at(1, 0).texts.filter(t => /[<>?]/.test(t)), [], 'Folie 1 zeigt Bedingungen zu früh');
  for (const name of ['main', 'long', 'und']) for (const { state } of states) for (const b of state.boxes.filter(b => b.name === name)) assert.ok(b.size >= (name === 'main' && ['folie-2', 'folie-3'].includes(state.id) ? 26 : 20));
  let source = 'nicht vorhanden';
  const sheet = await fs.readFile(path.resolve(root, deck.sources[0]), 'utf8').catch(e => { if (e.code === 'ENOENT') return null; throw e; });
  if (sheet !== null) {
    const plain = sheet.replaceAll('\r\n', '\n').replaceAll('&gt;', '>').replaceAll('&lt;', '<');
    assert.ok(plain.includes(`System.out.print("Die größte Zahl ist: ");\n${long}`), 'Langform entspricht nicht der Musterlösung 4a');
    source = 'Musterlösung 4a stimmt überein';
  }

  // 4. Rückwärts, direkter Hash und reduzierte Bewegung liefern dieselben Zustände.
  for (let k = states.length - 2; k >= 0; k--) {
    await page.keyboard.press(k % 2 ? 'ArrowLeft' : 'PageUp');
    assert.equal(await page.locator('.animate').count(), 0);
    assert.deepEqual(await page.evaluate(readState), states[k].state, `zurück ${k}`);
  }
  for (const { i, s, state } of states) {
    await page.evaluate(h => { location.hash = h; }, `#folie-${i + 1}-schritt-${s}`);
    await page.waitForFunction(v => document.querySelector('#counter').value.startsWith(v), `${i + 1} / 4 · ${s}/`);
    assert.deepEqual(await page.evaluate(readState), state, `Hash ${i + 1}/${s}`);
  }
  const still = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const stillPage = await still.newPage();
  await stillPage.goto(url);
  for (const { state } of states) {
    assert.equal(await stillPage.locator('.animate').count(), 0);
    assert.deepEqual(await stillPage.evaluate(readState), state);
    await stillPage.keyboard.press(' ');
  }
  await still.close();

  // Die Einrückstreifen gehören nur zu Schritt 7 der dritten Folie.
  for (const { i, s, state } of states) for (const b of state.boxes) assert.equal(b.levels, i === 2 && s === 7 && b.name === 'main' ? 3 : 0);

  // 5. Animation läuft beim Vorwärtsgehen; ein weiterer Klick bricht sie sofort ab.
  await page.evaluate(() => { location.hash = '#folie-3-schritt-1'; });
  await page.waitForFunction(() => document.querySelector('#counter').value.startsWith('3 / 4 · 1/'));
  const jump = await page.evaluate(() => {
    const line = [...document.querySelectorAll('.slide.active [data-name=main] .code-line')].at(-1);
    const top = () => line.getBoundingClientRect().top;
    const before = top();
    document.querySelector('#next').click();
    const start = top();
    const running = !!document.querySelector('.animate');
    document.querySelector('#next').click();
    return { before, start, running, stopped: !document.querySelector('.animate'), end: top() };
  });
  assert.ok(jump.running && jump.stopped);
  near(jump.start, jump.before, 2, 'Zeile springt statt zu gleiten');
  assert.ok(jump.end > jump.before + 80);
  assert.deepEqual(await page.evaluate(readState), at(3, 3));

  // 6. Kopierter Code enthält weder Nummernmarken noch verborgene Teile.
  await page.evaluate(() => { location.hash = '#folie-3-schritt-9'; });
  await page.waitForFunction(() => document.querySelector('#counter').value.startsWith('3 / 4 · 9/'));
  const copied = await page.evaluate(() => {
    getSelection().selectAllChildren(document.querySelector('.slide.active [data-name=main] .code-area'));
    const text = getSelection().toString();
    getSelection().removeAllRanges();
    return text;
  });
  assert.equal(copied.replaceAll('\r', '').split('\n').filter(l => l.trim()).join('\n'), nested);

  // 7. Referentenansicht: beide Vorschauen, Notizen, Steuerung, Ende.
  await page.keyboard.press('Home');
  const [presenter] = await Promise.all([context.waitForEvent('page'), page.click('#open-presenter')]);
  presenter.on('pageerror', e => errors.push(e.message));
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.startsWith('Folie 1 / 4 · Schritt 0'));
  const stageText = id => presenter.evaluate(id => [...document.querySelectorAll(`#${id} p,#${id} .part,#${id} .brace`)].filter(e => getComputedStyle(e).visibility === 'visible').map(e => e.textContent).join('|'), id);
  let currentText = await stageText('presenter-current-stage');
  for (let k = 1; k < states.length; k++) {
    const expected = await stageText('presenter-next-stage');
    await presenter.click('#presenter-next');
    await presenter.waitForFunction(v => document.querySelector('#presenter-status').value.startsWith(v), `Folie ${states[k].i + 1} / 4 · Schritt ${states[k].s} /`);
    currentText = await stageText('presenter-current-stage');
    assert.equal(currentText, expected, `Vorschau ${k}`);
    assert.ok((await presenter.locator('#presenter-notes').textContent()).length > 100);
  }
  assert.equal(await presenter.locator('#presenter-next-stage .empty').count(), 1);
  assert.ok(await presenter.locator('#presenter-next').isDisabled());
  await presenter.screenshot({ path: path.join(out, 'referentenansicht.png'), fullPage: true });
  await presenter.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => document.querySelector('#counter').value.startsWith('4 / 4 · 5/'));
  await presenter.close();

  // 8. Skalierung und Druck.
  for (const [width, height] of [[1024, 768], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const { i, s } of states) {
      await page.evaluate(h => { location.hash = h; }, `#folie-${i + 1}-schritt-${s}`);
      await page.waitForFunction(v => document.querySelector('#counter').value.startsWith(v), `${i + 1} / 4 · ${s}/`);
      assert.deepEqual(await page.evaluate(layoutProblems), [], `${width} × ${height}, Folie ${i + 1} Schritt ${s}`);
    }
    const r = await page.locator('#deck').evaluate(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; });
    assert.ok(r[0] >= -1 && r[1] >= -1 && r[2] <= width + 1 && r[3] <= height + 1);
  }
  await page.pdf({ path: path.join(out, 'druck.pdf'), preferCSSPageSize: true, printBackground: true });

  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log(JSON.stringify({ folien: STEPS.length, zustaende: states.length, maximum: '3 Fassungen × 27 Kombinationen', quelle: source, netzwerk: 'keine Zugriffe', referentenansicht: 'geprüft' }));
} finally { await browser.close(); }
