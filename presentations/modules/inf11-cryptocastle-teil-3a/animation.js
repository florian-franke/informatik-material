// Animations are sequences of semantic frames. Navigation, presenter previews
// and reduced motion render the final frame of the current outer step.
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Folie 2: Cäsar-Geheimtext zählen ----------
const CAESAR = 'NOBCMRKDJNOBBSDDOBVSOQDSXNOWUOVVOBEXDOBNOBKVDOXLEBQWKEOB';
function caesarFrames(step) {
  if (step !== 1) return [];
  return [...Array.from({ length: CAESAR.length }, (_, i) => ({ count: i + 1, ms: 110, group: 'count' })), { count: CAESAR.length, done: true, ms: 600 }];
}
const lastCaesarFrame = step => caesarFrames(step).length - 1;
function renderCaesar(root, step, frameIndex) {
  const frame = step === 1 ? caesarFrames(1)[Math.max(0, frameIndex)] : null;
  const counted = step === 0 ? 0 : step >= 2 ? CAESAR.length : frameIndex < 0 ? 0 : frame.count;
  const done = step >= 2 || Boolean(frame?.done);
  const counts = {};
  for (const c of CAESAR.slice(0, counted)) counts[c] = (counts[c] || 0) + 1;
  root.querySelectorAll('.c-cell').forEach((cell, i) => {
    cell.classList.toggle('cur', step === 1 && !done && i === counted - 1);
    cell.classList.toggle('counted', i < counted);
  });
  root.querySelectorAll('.vcol').forEach(col => {
    const n = counts[col.dataset.letter] || 0;
    col.querySelector('.vbar').style.height = `${n * 18}px`;
    col.querySelector('.vcount').textContent = n ? String(n) : '';
    col.classList.toggle('max', done && col.dataset.letter === 'O');
  });
  const status = root.querySelector('.caesar-status');
  status.textContent = step === 0 ? '' : done ? 'Fertig gezählt: O kommt 11-mal vor, B 9-mal, D 6-mal.' : `Zählen: Zeichen ${counted} von ${CAESAR.length} ist ${CAESAR[counted - 1]}.`;
  root.dataset.counted = String(counted);
}

// ---------- Folie 4: Vorgehen der Häufigkeitsanalyse ----------
const TOOL_TEXT = [
  'Raer aeorhrnnmeor Hranr ae lenrh Smex ano nrsore smlo cxrh yasx.',
  'Ae noassrh Emolh naex msor Hlaere lex nmebor Mssrre gl reoxrfpre.',
  'Me xrh raere Nraor sartre Nrre, me xrh mexrhre xafjor Saexre.',
  'Hranrexr elogre xre Omt, lu gl srhere, gl srnre lex gl hmnore.'
];
const TOOL_LETTERS = TOOL_TEXT.join('').toLowerCase().replace(/[^a-z]/g, '');
const CT_TOP = ['r', 'e', 'a', 'o', 'n', 'x', 'h', 's', 'm', 'l'];
const DE_TOP = ['e', 'n', 'i', 's', 'r', 'a', 't', 'd', 'h', 'u'];
const LONG_WORD = 'aeorhrnnmeor';
function toolFrames(step) {
  if (step === 1) return [
    ...Array.from({ length: TOOL_LETTERS.length }, (_, i) => ({ count: i + 1, ms: 28, group: 'count', status: `Zählen: ${i + 1} von ${TOOL_LETTERS.length} Buchstaben.` })),
    { count: TOOL_LETTERS.length, done: true, ms: 700, status: 'Ergebnis: R 44-mal, E 36-mal, A 16-mal … von 204 Buchstaben.' }
  ];
  if (step === 2) return [
    { map: { r: 'e' }, focus: 'r', ms: 1500, status: 'Häufigstes Zeichen R ↦ e, den häufigsten Buchstaben im Deutschen.' },
    { map: { e: 'n' }, focus: 'e', ms: 1500, status: 'Zweithäufigstes Zeichen E ↦ n.' },
    { map: { a: 'i' }, focus: 'a', ms: 1700, status: 'Dritthäufigstes Zeichen A ↦ i. Das erste Wort heißt jetzt »eine«.' },
    { ms: 900, status: 'Kein Cäsar: R ↦ e wäre 13 zurück, E ↦ n aber 9 vor. Also beliebige Zuordnung.' }
  ];
  if (step === 3) return [
    { words: ['xrh'], ms: 1700, status: 'Wortmuster: »XeH« steht zweimal da, vermutlich »der«.' },
    { words: ['xrh'], map: { x: 'd', h: 'r' }, ms: 1500, status: 'Also X ↦ d und H ↦ r.' },
    { words: ['lex'], ms: 1700, status: 'Jetzt steht zweimal »Lnd« da, vermutlich »und«.' },
    { words: ['lex'], map: { l: 'u' }, ms: 900, status: 'Also L ↦ u.' }
  ];
  if (step === 4) return [
    { words: [LONG_WORD], probe: { o: 's' }, focus: 'o', ms: 1800, status: 'Probeweise nach Rang: O (Platz 4) ↦ s.' },
    { words: [LONG_WORD], wrong: true, ms: 1800, status: '»insereNNMnse« ergibt kein Wort. Annahme verwerfen!' },
    { words: [LONG_WORD], unprobe: 'o', map: { o: 't' }, focus: 'o', ms: 1800, status: 'Korrektur: O ↦ t ergibt »intereNNMnte«.' },
    { words: [LONG_WORD], map: { n: 's', m: 'a' }, ms: 900, status: 'Das passt zu »interessante«: N ↦ s und M ↦ a.' }
  ];
  if (step === 5) return [
    { words: ['gl', 'cxrh', 'yasx'], map: { g: 'z', c: 'o', y: 'w', s: 'l' }, ms: 2200, status: 'Weitere Wortmuster: »zu« (G ↦ z), »oder« (C ↦ o), »wild« (Y ↦ w, S ↦ l).' },
    { words: ['nmebor', 'reoxrfpre', 'sartre', 'xafjor', 'lu'], map: { b: 'f', f: 'c', p: 'k', t: 'g', j: 'h', u: 'm' }, ms: 900, status: 'Rest: sanfte, entdecken, liegen, dichte, um. Der Klartext ist vollständig.' }
  ];
  return [];
}
const lastToolFrame = step => toolFrames(step).length - 1;
function toolState(step, frameIndex) {
  const st = { counted: 0, done: false, map: {}, probe: {}, wrong: false, words: [], focus: null, status: '' };
  for (let s = 1; s <= step; s++) {
    const frames = toolFrames(s);
    const last = s < step ? frames.length - 1 : frameIndex;
    for (let k = 0; k <= last && k < frames.length; k++) {
      const f = frames[k];
      st.words = f.words ?? [];
      st.focus = f.focus ?? null;
      st.wrong = Boolean(f.wrong) || (st.wrong && !f.unprobe && Object.keys(st.probe).length > 0);
      if (f.count) st.counted = f.count;
      if (f.done) st.done = true;
      if (f.map) Object.assign(st.map, f.map);
      if (f.probe) Object.assign(st.probe, f.probe);
      if (f.unprobe) { delete st.probe[f.unprobe]; st.wrong = false; }
      st.status = f.status;
    }
  }
  return st;
}
const SVG_NS = 'http://www.w3.org/2000/svg';
const ROW = (i) => 46 + i * 27;
function renderTool(root, step, frameIndex) {
  const st = toolState(step, frameIndex);
  const counts = {};
  for (const c of TOOL_LETTERS.slice(0, st.counted)) counts[c] = (counts[c] || 0) + 1;
  root.querySelectorAll('.t-ch').forEach(span => {
    const c = span.dataset.c, n = Number(span.dataset.n);
    span.classList.remove('dec', 'probe', 'wrong', 'cur');
    if (st.map[c]) { span.textContent = st.map[c]; span.classList.add('dec'); }
    else if (st.probe[c]) { span.textContent = st.probe[c]; span.classList.add('probe'); if (st.wrong) span.classList.add('wrong'); }
    else span.textContent = c.toUpperCase();
    if (step === 1 && !st.done && n === st.counted - 1) span.classList.add('cur');
  });
  root.querySelectorAll('.t-word').forEach(w => w.classList.toggle('hl', st.words.includes(w.dataset.w)));
  root.querySelectorAll('.ct-row').forEach(row => {
    const c = row.dataset.c, n = counts[c] || 0;
    row.querySelector('.ct-bar').setAttribute('width', String(n * 6));
    const label = row.querySelector('.ct-count');
    label.textContent = n ? String(n) : '';
    label.setAttribute('x', String(36 + n * 6 + 8));
    row.classList.toggle('top', st.done && c === 'r');
    row.classList.toggle('mapped', Boolean(st.map[c]));
    row.classList.toggle('probed', Boolean(st.probe[c]));
    row.classList.toggle('focus', st.focus === c);
  });
  const used = new Set(Object.values(st.map));
  root.querySelectorAll('.de-row').forEach(row => {
    const p = row.dataset.p;
    row.classList.toggle('mapped', used.has(p));
    row.classList.toggle('probed', Object.values(st.probe).includes(p));
  });
  const lines = root.querySelector('.map-lines');
  lines.replaceChildren();
  const addLine = (c, p, cls) => {
    const i = CT_TOP.indexOf(c), j = DE_TOP.indexOf(p);
    if (i < 0 || j < 0) return;
    const line = document.createElementNS(SVG_NS, 'line');
    line.setAttribute('x1', '362'); line.setAttribute('y1', String(ROW(i)));
    line.setAttribute('x2', '556'); line.setAttribute('y2', String(ROW(j)));
    line.setAttribute('class', cls);
    lines.append(line);
  };
  Object.entries(st.map).forEach(([c, p]) => addLine(c, p, 'map-line' + (st.focus === c ? ' focus' : '')));
  Object.entries(st.probe).forEach(([c, p]) => addLine(c, p, 'map-line probe' + (st.wrong ? ' wrong' : '')));
  root.querySelector('.tool-status').textContent = step ? st.status : '';
  root.dataset.counted = String(st.counted);
  root.dataset.decoded = Object.keys(st.map).sort().join('');
}

// ---------- Gemeinsame Animationssteuerung ----------
function makeController(root, render, getFrames, canPlay) {
  let outer = 0, frame = -1, playing = false, timer = 0;
  const playButton = root.querySelector('[data-animation="play"]');
  const stepButton = root.querySelector('[data-animation="step"]');
  const final = () => getFrames(outer).length - 1;
  const update = () => {
    playButton.textContent = playing ? 'Pause' : frame >= final() ? 'Nochmal' : 'Start';
    playButton.disabled = final() < 0;
    stepButton.disabled = frame >= final();
    root.querySelector('[data-animation="restart"]').disabled = final() < 0;
    root.dataset.animationPlaying = String(playing);
    root.dataset.animationFrame = String(frame);
  };
  function pause() { playing = false; clearTimeout(timer); update(); }
  function draw() { render(root, outer, frame); update(); }
  function finish() { pause(); frame = final(); draw(); }
  function tick() {
    if (!playing) return;
    if (frame >= final()) { pause(); return; }
    frame++; draw();
    if (frame >= final()) { pause(); return; }
    timer = setTimeout(tick, getFrames(outer)[frame]?.ms ?? 700);
  }
  function play() {
    if (reducedMotion()) { finish(); return; }
    if (frame >= final()) frame = -1;
    playing = true; tick();
  }
  root.querySelector('.animation-controls').addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    const action = button.dataset.animation;
    if (action === 'play') playing ? pause() : play();
    if (action === 'step') {
      pause();
      if (frame < final()) {
        frame++;
        const frames = getFrames(outer);
        // Das Zählen gilt beim manuellen Vorführen als eine einzige Phase.
        while (frame < final() && frames[frame].group && frames[frame + 1]?.group === frames[frame].group) frame++;
        draw();
      }
    }
    if (action === 'restart') { pause(); frame = -1; draw(); play(); }
  });
  return {
    sync(step, fresh) {
      if (step === outer && !fresh) return;
      pause(); outer = step;
      if (fresh && canPlay(step) && !reducedMotion()) { frame = -1; play(); }
      else { frame = final(); draw(); }
    }, finish, pause
  };
}
const caesarController = makeController(document.querySelector('.caesar-slide'), renderCaesar, caesarFrames, step => step === 1);
const toolController = makeController(document.querySelector('.tool-slide'), renderTool, toolFrames, step => step >= 1);
renderCaesar(document.querySelector('.caesar-slide'), 0, -1);
renderTool(document.querySelector('.tool-slide'), 0, -1);
