// Erzeugt Übungsblatt + Musterlösung „Kontrollstrukturen kombinieren“ (Inf 7, Übung zur Kurzarbeit).
// Aufruf vom Repository-Wurzelordner: node presentations/scripts/build-inf7-kurzarbeit-kontrollstrukturen.mjs
// Druckt die HTML-Seiten mit Microsoft Edge (headless) als PDF. Anderer Browser: EDGE_PATH setzen.
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'inf7/Arbeitshefte-Kapitel');
const BASENAME = 'Inf7-Kurzarbeit-Uebung-Kontrollstrukturen';
const BROWSER = process.env.EDGE_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- Struktogramme ----------
// Knoten: "Anweisung" | {if, then, else?, err?} | {loop, body, err?}
function badge(node) { return node.err ? `<span class="err-badge">${node.err}</span>` : ''; }
function seq(nodes) { return `<div class="ns-seq">${nodes.map(node).join('')}</div>`; }
function node(n) {
  if (typeof n === 'string') return `<div class="ns-cmd">${esc(n)}</div>`;
  if (n.cmd) return `<div class="ns-cmd${n.err ? ' err' : ''}">${esc(n.cmd)}${badge(n)}</div>`;
  if (n.if) {
    const empty = '<div class="ns-empty"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 L100 100 M0 100 L100 0"/></svg></div>';
    return `<div class="ns-if${n.err ? ' err' : ''}"><div class="ns-if-head"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 0 L500 100 L1000 0"/></svg>` +
      `<span class="cond">${esc(n.if)}</span><span class="t">WAHR</span><span class="f">FALSCH</span>${badge(n)}</div>` +
      `<div class="ns-branches">${seq(n.then)}${n.else ? seq(n.else) : empty}</div></div>`;
  }
  if (n.loop) {
    return `<div class="ns-loop${n.err ? ' err' : ''}"><div class="ns-loop-head">wiederhole solange ${esc(n.loop)}${badge(n)}</div><div class="ns-loop-body">${seq(n.body)}</div></div>`;
  }
  throw new Error('Unbekannter Knoten: ' + JSON.stringify(n));
}
const strukto = (nodes, cls = '') => `<div class="ns ${cls}">${seq(nodes)}</div>`;

// ---------- Roboterwelt ----------
// Zellcodes: R Roboter, M Murmel, K markiert, F gefärbt, L Loch, W Mauer; '' leer
const C = 40;
function robot() {
  return `<g><line x1="20" y1="4" x2="20" y2="9" stroke="#2b4a63" stroke-width="1.6"/><circle cx="20" cy="4" r="2" fill="#2b4a63"/>` +
    `<rect x="9" y="9" width="22" height="17" rx="4" fill="#bfe0f5" stroke="#2b4a63" stroke-width="1.6"/>` +
    `<circle cx="15.5" cy="16.5" r="2" fill="#2b4a63"/><circle cx="24.5" cy="16.5" r="2" fill="#2b4a63"/>` +
    `<line x1="16" y1="21.5" x2="24" y2="21.5" stroke="#2b4a63" stroke-width="1.4"/>` +
    `<rect x="11" y="28" width="18" height="5" rx="2" fill="#2b4a63"/></g>`;
}
function cell(code, x, y) {
  const has = ch => code.includes(ch);
  let s = `<g transform="translate(${x * C} ${y * C})">`;
  if (has('W')) {
    s += `<rect x="1" y="1" width="${C - 2}" height="${C - 2}" fill="#a8693d" stroke="#6e3f1f" stroke-width="1"/>` +
      `<path d="M1 14 H39 M1 27 H39 M20 1 V14 M11 14 V27 M29 14 V27 M20 27 V39" stroke="#6e3f1f" stroke-width="1" fill="none"/>`;
    return s + '</g>';
  }
  s += `<rect x="0" y="0" width="${C}" height="${C}" fill="${has('F') ? '#ffd45c' : '#fff'}" stroke="#9bb4c8" stroke-width="1"/>`;
  if (has('L')) s += `<circle cx="20" cy="20" r="11" fill="#111"/>`;
  if (has('K')) s += `<path d="M34 29 L38 33 L34 37 L30 33 Z" fill="#8a4b1c"/>`;
  if (has('M')) s += has('R') ? `<circle cx="31" cy="31" r="5.5" fill="#f39c33" stroke="#b8661a" stroke-width="1.2"/>`
    : `<circle cx="20" cy="20" r="8" fill="#f39c33" stroke="#b8661a" stroke-width="1.4"/>`;
  if (has('R')) s += robot();
  return s + '</g>';
}
// Zeichenbare Symbole (für Handzeichnungen der Schüler)
const INK = '#182c3d';
function sketchCell(code, x, y) {
  const has = ch => code.includes(ch);
  const ln = (x1, y1, x2, y2, w = 1.6) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/>`;
  let s = `<g transform="translate(${x * C} ${y * C})"><rect x="0" y="0" width="${C}" height="${C}" fill="#fff" stroke="#9bb4c8" stroke-width="1"/>`;
  if (has('W')) return s + `<rect x="3" y="3" width="34" height="34" fill="none" stroke="${INK}" stroke-width="1.8"/>` + ln(3, 3, 37, 37, 1.8) + ln(3, 37, 37, 3, 1.8) + '</g>';
  if (has('F')) for (let k = 8; k < 80; k += 8) s += k <= 40 ? ln(0, k, k, 0, 1) : ln(k - 40, 40, 40, k - 40, 1);
  if (has('L')) s += `<circle cx="20" cy="20" r="10" fill="${INK}"/>`;
  if (has('K')) s += ln(31, 31, 37, 37, 1.5) + ln(31, 37, 37, 31, 1.5);
  if (has('M')) s += has('R') ? `<circle cx="8" cy="33" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`
    : `<circle cx="20" cy="20" r="9" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
  if (has('R')) s += `<rect x="9" y="6" width="22" height="22" fill="#fff" stroke="${INK}" stroke-width="1.8"/>` +
    `<circle cx="16" cy="14" r="1.7" fill="${INK}"/><circle cx="24" cy="14" r="1.7" fill="${INK}"/>` +
    `<path d="M14.5 19.5 Q20 25 25.5 19.5" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  return s + '</g>';
}
// rows: Array von Zeilen, jede Zeile Array von Zellcodes; mm: Kantenlänge einer Zelle in mm
function world(rows, mm = 8, sketch = false) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  let s = '';
  rows.forEach((r, y) => r.forEach((c, x) => { if (c !== null) s += (sketch ? sketchCell : cell)(c, x, y); }));
  return `<svg class="world" viewBox="-1 -1 ${w * C + 2} ${h * C + 2}" style="width:${w * mm}mm;height:${h * mm}mm">${s}</svg>`;
}
const col = codes => codes.map(c => [c]);
function card(items, cls = '') {
  return `<div class="card ${cls}">${items.map(([svg, label]) => `<figure>${svg}<figcaption>${esc(label)}</figcaption></figure>`).join('')}</div>`;
}
const legend = `<div class="legend"><p class="legend-title">So zeichnest du:</p><div class="legend-grid">` + [
  ['R', 'Roboter: Quadrat mit Smiley'], ['W', 'Mauer: Feld mit Kreuz'], ['M', 'Murmel: Kreis'],
  ['K', 'markiert: kleines Kreuz in der Ecke'], ['F', 'gefärbt: schraffiert'], ['L', 'Loch: ausgemalter Kreis']]
  .map(([c, l]) => `<span>${world([[c]], 7, true)} ${l}</span>`).join('') + `</div></div>`;

// ---------- Inhalte ----------
const A1 = [{ loop: 'rechts kein Hindernis ist', body: [
  { if: 'Liegt auf dem aktuellen Feld eine Murmel?', then: ['Hebe die Murmel auf.'], else: ['Lege eine Murmel ab.'] },
  { if: 'Ist das aktuelle Feld markiert?', then: ['Färbe das aktuelle Feld.'] },
  'Gehe ein Feld nach rechts.',
] }];
const A1_START = [['R', 'M', 'K', 'MK', '', 'W']];
const A1_END = [['M', '', 'MKF', 'KF', 'R', 'W']];

const A2_FALSCH = [{ loop: 'der Roboter auf einem Loch steht', err: 1, body: [
  { if: 'Liegt auf dem aktuellen Feld eine Murmel?', then: ['Hebe die Murmel auf.', { cmd: 'Gehe ein Feld nach unten.', err: 2 }] },
  { cmd: 'Lege eine Murmel ab.', err: 3 },
] }];
const stripErr = nodes => nodes.map(n => typeof n === 'string' ? n : n.cmd ? n.cmd : n.if
  ? { if: n.if, then: stripErr(n.then), ...(n.else ? { else: stripErr(n.else) } : {}) }
  : { loop: n.loop, body: stripErr(n.body) });
const A2_RICHTIG = [
  { loop: 'der Roboter nicht auf einem Loch steht', body: [
    { if: 'Liegt auf dem aktuellen Feld eine Murmel?', then: ['Hebe die Murmel auf.'] },
    'Gehe ein Feld nach unten.',
  ] },
  'Lege eine Murmel ab.',
];
const A2_FALL1 = col(['R', '', 'M', '', 'L']);
const A2_FALL2 = col(['R', 'M', 'M', 'L']);

const A3_LOESUNG = [
  { loop: 'oben kein Hindernis ist', body: [
    { if: 'Ist das aktuelle Feld markiert?', then: ['Färbe das aktuelle Feld.'] },
    'Gehe ein Feld nach oben.',
  ] },
  'Lege eine Murmel ab.',
];
const A3_ALT = [
  { loop: 'oben kein Hindernis ist', body: [
    { if: 'Ist das aktuelle Feld markiert?', then: ['Färbe das aktuelle Feld.'] },
    'Gehe ein Feld nach oben.',
  ] },
  { if: 'Ist das aktuelle Feld markiert?', then: ['Färbe das aktuelle Feld.'] },
  'Lege eine Murmel ab.',
];
const A3_FALL1 = col(['W', '', 'K', '', 'K', 'R']);
const A3_FALL2 = col(['W', '', 'K', 'RK']);
const A3_FALL1_END = col(['W', 'RM', 'KF', '', 'KF', '']);
const A3_FALL2_END = col(['W', 'RM', 'KF', 'KF']);

const BONUS = [
  { loop: 'rechts kein Hindernis ist', body: ['Gehe ein Feld nach rechts.'] },
  { if: 'Liegt auf dem aktuellen Feld eine Murmel?', then: ['Hebe die Murmel auf.'], else: ['Lege eine Murmel ab.'] },
];
const BONUS_LOESUNG = [['R', '', '', '', 'M', 'W', '', '']];
const emptyGrid = (w, h) => Array.from({ length: h }, () => Array(w).fill(''));

// ---------- Simulation (Kontrolle der Struktogramme) ----------
function simulate(nodes, rows, maxSteps = 200) {
  const g = rows.map(r => r.map(c => c ?? 'W'));
  let ry, rx;
  g.forEach((r, y) => r.forEach((c, x) => { if (c.includes('R')) { ry = y; rx = x; } }));
  g[ry][rx] = g[ry][rx].replace('R', '');
  let steps = 0, carried = 0;
  const at = (y, x) => (y < 0 || y >= g.length || x < 0 || x >= g[y].length) ? 'W' : g[y][x];
  const dirs = { rechts: [0, 1], links: [0, -1], oben: [-1, 0], unten: [1, 0] };
  const cond = c => {
    let m;
    if ((m = c.match(/^(rechts|links|oben|unten) kein Hindernis ist$/))) return !at(ry + dirs[m[1]][0], rx + dirs[m[1]][1]).includes('W');
    if (c === 'der Roboter auf einem Loch steht') return at(ry, rx).includes('L');
    if (c === 'der Roboter nicht auf einem Loch steht') return !at(ry, rx).includes('L');
    if (c === 'Liegt auf dem aktuellen Feld eine Murmel?') return at(ry, rx).includes('M');
    if (c === 'Ist das aktuelle Feld markiert?') return at(ry, rx).includes('K');
    throw new Error('Unbekannte Bedingung: ' + c);
  };
  const run = list => list.forEach(n => {
    if (++steps > maxSteps) throw new Error('ENDLOS');
    const t = typeof n === 'string' ? n : n.cmd;
    if (t) {
      let m;
      if ((m = t.match(/^Gehe ein Feld nach (\w+)\.$/))) {
        const [dy, dx] = dirs[m[1]];
        if (at(ry + dy, rx + dx).includes('W')) throw new Error('Roboter läuft gegen Mauer');
        ry += dy; rx += dx;
      } else if (t === 'Hebe die Murmel auf.') {
        if (!g[ry][rx].includes('M')) throw new Error('Keine Murmel zum Aufheben');
        g[ry][rx] = g[ry][rx].replace('M', ''); carried++;
      } else if (t === 'Lege eine Murmel ab.') { if (!g[ry][rx].includes('M')) g[ry][rx] += 'M'; carried--; }
      else if (t === 'Färbe das aktuelle Feld.') { if (!g[ry][rx].includes('F')) g[ry][rx] += 'F'; }
      else throw new Error('Unbekannte Anweisung: ' + t);
    } else if (n.if) run(cond(n.if) ? n.then : (n.else ?? []));
    else while (cond(n.loop)) run(n.body);
  });
  run(nodes);
  const norm = c => [...c].sort().join('');
  g[ry][rx] += 'R';
  return { grid: g.map(r => r.map(norm)), steps, carried };
}
function expectGrid(nodes, start, end, label) {
  const res = simulate(nodes, start).grid;
  const norm = c => [...c].sort().join('');
  const want = end.map(r => r.map(c => norm(c ?? 'W')));
  if (JSON.stringify(res) !== JSON.stringify(want)) throw new Error(`${label}: erwartet ${JSON.stringify(want)}, erhalten ${JSON.stringify(res)}`);
  console.log(`OK  ${label}`);
}
expectGrid(A1, A1_START, A1_END, 'Aufgabe 1 Beispielflur');
expectGrid(A2_RICHTIG, A2_FALL1, col(['', '', '', '', 'LMR']), 'Aufgabe 2 Fall 1 (korrigiert)');
expectGrid(A2_RICHTIG, A2_FALL2, col(['', '', '', 'LMR']), 'Aufgabe 2 Fall 2 (korrigiert)');
expectGrid(A3_LOESUNG, A3_FALL1, A3_FALL1_END, 'Aufgabe 3 Fall 1');
expectGrid(A3_LOESUNG, A3_FALL2, A3_FALL2_END, 'Aufgabe 3 Fall 2');
expectGrid(A3_ALT, A3_FALL1, A3_FALL1_END, 'Aufgabe 3 Alternative Fall 1');
{
  const r = simulate(BONUS, BONUS_LOESUNG);
  if (r.carried !== 1 || r.grid[0][4] !== 'R') throw new Error('Bonuslösung passt nicht');
  console.log('OK  Bonus: 4 Schritte, Murmel aufgehoben');
}
// Fehlerhaftes Struktogramm: in beiden Fällen falsch (Schleife läuft nicht → Murmel am Start abgelegt)
for (const [f, n] of [[A2_FALL1, 1], [A2_FALL2, 2]]) {
  const r = simulate(stripErr(A2_FALSCH), f);
  if (r.grid.some(row => row[0].includes('L') && row[0].includes('R'))) throw new Error('Fehlerhaftes Struktogramm löst Fall ' + n);
}
console.log('OK  Fehlerhaftes Struktogramm erreicht das Loch nicht');

// ---------- Seitenbausteine ----------
const header = right => `<div class="hdr"><span>INFORMATIK 7 | ALGORITHMIK</span><span>${right}</span></div>`;
const footer = (n, total) => `<div class="ftr"><span>Gestaltung nach dem Arbeitsheft von Dr. Wolfgang Pfeffer und Patrick Löffler</span><span>${n} / ${total}</span></div>`;
const lines = h => h === 'fill' ? '<div class="lines fill"></div>' : `<div class="lines" style="height:${h}mm"></div>`;
const dots = h => h === 'fill' ? '<div class="dots fill"></div>' : `<div class="dots" style="height:${h}mm"></div>`;
const task = (nr, title, extra = '') => `<h2>${nr ? nr + '. ' : ''}${title}${extra}</h2>`;
const erinnerung = `<div class="merk"><h3>Erinnerung</h3><div class="patterns">
  <div><p class="pt">Bedingte Wiederholung</p>${strukto([{ loop: 'Bedingung', body: ['Sequenz'] }], 'mini')}</div>
  <div><p class="pt">Einseitig bedingte Anweisung</p>${strukto([{ if: 'Bedingung erfüllt?', then: ['Anweisung(en)'] }], 'mini')}</div>
  <div><p class="pt">Zweiseitig bedingte Anweisung</p>${strukto([{ if: 'Bedingung erfüllt?', then: ['Anweisung(en) 1'], else: ['Anweisung(en) 2'] }], 'mini')}</div>
</div><p class="merk-text">Die Bedingung einer Wiederholung wird <b>vor jedem Durchlauf</b> geprüft. Solange sie wahr ist, wird die Sequenz ausgeführt. Ist sie falsch, geht das Programm nach der Wiederholung weiter.</p></div>`;

const a2Text = `<p>Der Roboter soll nach unten gehen, bis er auf einem Loch steht. Unterwegs soll er jede Murmel aufheben, die auf seinem Weg liegt. Auf dem Loch angekommen, legt er eine Murmel ab. Das Programm soll für beide Fälle funktionieren.</p>`;
const a2Cards = card([[world(A2_FALL1, 7.5), 'Fall 1'], [world(A2_FALL2, 7.5), 'Fall 2']], 'tall');
const a3Text = `<p>Der Roboter steht unten in einer Spalte. Er soll nach oben gehen, bis über ihm eine Mauer ist. Unterwegs färbt er jedes markierte Feld. Oben angekommen legt er eine Murmel ab. Das Programm soll für beide Fälle funktionieren.</p>`;
const a3Cards = card([[world(A3_FALL1, 7), 'Fall 1'], [world(A3_FALL2, 7), 'Fall 2']], 'tall');
const a3Check = `<ul class="check"><li>genau eine bedingte Wiederholung (<i>wiederhole solange …</i>)</li><li>in der Wiederholung mindestens eine bedingte Anweisung</li><li>außerhalb der Wiederholung noch eine Anweisung oder bedingte Anweisung</li></ul>`;
const bonusText = `<p>Am Ende hat der Roboter genau <b>4 Schritte</b> gemacht, steht direkt vor einer Mauer und hat dabei <b>eine Murmel aufgehoben</b>. Zeichne in das Raster eine Startsituation (Roboter, Mauer, Murmel), die zu Struktogramm und Beschreibung passt. Verwende die Symbole unten.</p>`;

const worksheet = [
  `<section class="page">${header('Übung zur Kurzarbeit')}
  <h1>Kontrollstrukturen kombinieren</h1>
  <div class="name"><span>Name</span><i class="l1"></i><span>Klasse</span><i class="l2"></i><span>Datum</span><i class="l3"></i></div>
  ${erinnerung}
  ${task(1, 'Beschreibe das Struktogramm')}
  <p>Der Roboter hat genug Murmeln dabei. Beschreibe in ganzen Sätzen, was er macht. Gehe auf die Wiederholung und auf <b>beide</b> Bedingungen ein: Was passiert, wenn die Bedingung wahr ist, was, wenn sie falsch ist? Wann hört der Roboter auf? Was passiert mit dem Feld direkt vor der Mauer?</p>
  <div class="row">${card([[world(A1_START, 8), 'Beispiel: ein Flur']])}${strukto(A1, 'grow')}</div>
  ${lines('fill')}
  ${footer(1, 3)}</section>`,

  `<section class="page">${header('Übung zur Kurzarbeit')}
  ${task(2, 'Finde und korrigiere die Fehler')}
  ${a2Text}
  <div class="row">${a2Cards}${strukto(stripErr(A2_FALSCH), 'grow')}</div>
  <p><b>a)</b> Das Struktogramm enthält <b>genau 3 Fehler</b>. Markiere sie im Struktogramm und erkläre jeweils kurz, was der Roboter falsch machen würde.</p>
  ${lines(55)}
  <p><b>b)</b> Zeichne das korrigierte Struktogramm.</p>
  ${dots('fill')}
  ${footer(2, 3)}</section>`,

  `<section class="page">${header('Übung zur Kurzarbeit')}
  ${task(3, 'Entwirf ein Struktogramm')}
  <div class="row"><div class="grow">${a3Text}<p style="margin-top:2mm">Dein Struktogramm muss enthalten:</p>${a3Check}</div>${a3Cards}</div>
  ${dots('fill')}
  <div class="bonus-box">${task('', '★ Für die Schnellen: Zeichne die passende Welt')}
  <div class="row">${strukto(BONUS, 'bonus')}<div class="grow">${bonusText}</div></div>
  <div class="row" style="align-items:center;margin-top:2.5mm">${world(emptyGrid(10, 2), 9)}</div>${legend}<div></div></div>
  ${footer(3, 3)}</section>`,
];

const solution = [
  `<section class="page">${header('Musterlösung')}
  <h1>Kontrollstrukturen kombinieren</h1>
  ${task(1, 'Beschreibe das Struktogramm')}
  <div class="row">${strukto(A1, 'grow small')}</div>
  <div class="sol"><p>Der Roboter wiederholt die folgenden Schritte, <b>solange rechts von ihm kein Hindernis</b> ist. Zuerst prüft er, ob auf seinem Feld eine Murmel liegt. <b>Wenn ja</b>, hebt er sie auf, <b>sonst</b> legt er eine Murmel ab. Danach prüft er, ob das Feld markiert ist. <b>Wenn ja</b>, färbt er es, sonst macht er hier nichts. Dann geht er ein Feld nach rechts.</p>
  <p>Die Bedingung wird vor jedem Durchlauf geprüft. Sobald rechts eine Mauer ist, hört der Roboter auf. Das Feld <b>direkt vor der Mauer</b> wird deshalb nicht mehr bearbeitet: Der Roboter steht dort, verändert es aber nicht.</p>
  <p class="muted">Kurz gesagt: Auf jedem Feld bis vor die Mauer wird „Murmel / keine Murmel“ vertauscht, markierte Felder werden gefärbt.</p></div>
  <div class="card wide"><figure>${world(A1_START, 8)}<figcaption>vorher</figcaption></figure><span class="arrow">→</span><figure>${world(A1_END, 8)}<figcaption>nachher</figcaption></figure></div>

  ${task(2, 'Finde und korrigiere die Fehler')}
  <div class="row">${strukto(A2_FALSCH, 'grow small')}${strukto(A2_RICHTIG, 'grow small ok')}</div>
  <ol class="sol errs">
    <li><b>Bedingung der Wiederholung verdreht:</b> Es muss „solange der Roboter <b>nicht</b> auf einem Loch steht“ heißen. So läuft die Schleife gar nicht, weil der Roboter am Start nicht auf einem Loch steht.</li>
    <li><b>„Gehe ein Feld nach unten.“ steht im WAHR-Zweig:</b> Der Roboter würde nur weitergehen, wenn auf seinem Feld eine Murmel liegt. Auf einem leeren Feld bleibt er für immer stehen (Endlosschleife). Der Schritt gehört nach der bedingten Anweisung in die Wiederholung.</li>
    <li><b>„Lege eine Murmel ab.“ steht in der Wiederholung:</b> Der Roboter würde auf jedem Feld eine Murmel ablegen. Die Anweisung gehört <b>nach</b> die Wiederholung, also aufs Loch.</li>
  </ol>
  ${footer(1, 2)}</section>`,

  `<section class="page">${header('Musterlösung')}
  ${task(3, 'Entwirf ein Struktogramm')}
  <div class="row">${strukto(A3_LOESUNG, 'grow small ok')}
    <div class="card"><figure>${world(A3_FALL1_END, 6.5)}<figcaption>Fall 1 nachher</figcaption></figure><figure>${world(A3_FALL2_END, 6.5)}<figcaption>Fall 2 nachher</figcaption></figure></div></div>
  <div class="sol"><p>Die Wiederholung läuft, solange über dem Roboter keine Mauer ist. In jedem Durchlauf wird das aktuelle Feld geprüft und – falls markiert – gefärbt, dann geht der Roboter nach oben. <b>Außerhalb</b> der Wiederholung (danach) legt er die Murmel ab.</p>
  <p class="muted">Hinweis: Das oberste Feld wird in der Schleife nicht mehr geprüft. In beiden Fällen ist es nicht markiert, daher reicht die Lösung oben. Soll auch ein markiertes oberstes Feld gefärbt werden, ergänzt man nach der Wiederholung dieselbe bedingte Anweisung noch einmal:</p></div>
  <div class="row">${strukto(A3_ALT, 'grow small')}</div>

  ${task('', '★ Für die Schnellen: Zeichne die passende Welt')}
  <div class="row">${strukto(BONUS, 'bonus small')}<div class="grow">${world(BONUS_LOESUNG, 8.5, true)}
  <div class="sol"><p>Der Roboter startet <b>4 Felder</b> vor der Mauer. Auf dem Feld direkt vor der Mauer liegt eine Murmel, die er nach der Wiederholung aufhebt.</p>
  <p class="muted">Weitere Murmeln auf den Feldern dazwischen sind erlaubt – sie spielen keine Rolle, weil der Roboter in der Wiederholung nur geht. Ohne Murmel vor der Mauer würde er eine ablegen statt aufheben.</p></div></div></div>
  ${footer(2, 2)}</section>`,
];

const CSS = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: #fff; }
body { font-family: Arial, Helvetica, sans-serif; color: #182c3d; font-size: 10.5pt; line-height: 1.38; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 11mm 16mm 18mm; position: relative; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; gap: 2.4mm; }
.page:last-child { page-break-after: auto; }
.hdr { display: flex; justify-content: space-between; font-size: 8.5pt; color: #005999; border-bottom: 1px solid #9bb4c8; padding-bottom: 1.6mm; }
.hdr span:first-child { font-weight: bold; }
.ftr { position: absolute; left: 16mm; right: 16mm; bottom: 9mm; display: flex; justify-content: space-between; font-size: 7.5pt; color: #556575; border-top: 1px solid #9bb4c8; padding-top: 1.6mm; }
h1 { font-size: 23pt; color: #005999; margin: 2mm 0 0; }
h2 { font-size: 13pt; color: #005999; margin: 2.5mm 0 0; }
p { margin: 0; }
.name { display: flex; align-items: flex-end; gap: 2mm; font-size: 8.5pt; color: #556575; }
.name i { border-bottom: 1px solid #9bb4c8; height: 4mm; } .l1 { flex: 3; } .l2 { flex: 1; } .l3 { flex: 1.5; }
.name span:not(:first-child) { margin-left: 4mm; }
.merk { background: #fff6e5; border: 1px solid #e8a33d; padding: 2.5mm 4mm 3mm; }
.merk h3 { margin: 0 0 1.5mm; font-size: 10.5pt; color: #005999; }
.patterns { display: grid; grid-template-columns: 1fr 1.1fr 1.1fr; gap: 4mm; align-items: start; }
.pt { font-size: 8pt; font-weight: bold; color: #556575; margin-bottom: 1mm; }
.merk-text { margin-top: 2mm; font-size: 9.5pt; }
.row { display: flex; gap: 5mm; align-items: flex-start; }
.grow { flex: 1; min-width: 0; }
.card { background: #eaf3f9; border: 1px solid #c3d6e4; border-radius: 3mm; padding: 2.5mm 3.5mm; display: flex; gap: 5mm; align-items: flex-end; flex: none; }
.card figure { margin: 0; text-align: center; }
.card figcaption { font-size: 7.5pt; color: #556575; margin-top: 1mm; }
.card.wide { align-self: center; align-items: center; }
.arrow { font-size: 16pt; color: #005999; }
svg.world { display: block; }
.lines { border: 1px solid #c3d6e4; background-image: linear-gradient(#c3d6e4 1px, transparent 1px), linear-gradient(90deg, #c3d6e4 1px, transparent 1px); background-size: 5mm 5mm; flex: none; }
.dots { border: 1px solid #c3d6e4; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='1.1' fill='%238fa5b6'/%3E%3C/svg%3E"); background-size: 4mm 4mm; flex: none; }
.fill { flex: 1 1 auto; min-height: 20mm; }
.bonus-box { border: 1.5px dashed #e8a33d; border-radius: 3mm; padding: 1mm 4mm 3.5mm; flex: none; }
.bonus-box h2 { margin-bottom: 2mm; }
.legend { display: block !important; margin-top: 3mm !important; }
.legend-title { font-size: 8.5pt; font-weight: bold; color: #556575; margin-bottom: 1.5mm; }
.legend-grid { display: grid; grid-template-columns: repeat(3, auto); gap: 2mm 6mm; justify-content: start; font-size: 8.5pt; color: #182c3d; }
.check { margin: 1mm 0 0; padding-left: 0; list-style: none; font-size: 9.5pt; }
.check li::before { content: '☐ '; color: #005999; font-size: 11pt; }
.legend { display: flex; flex-wrap: wrap; gap: 1mm 4mm; margin-top: 2mm; font-size: 8pt; color: #556575; }
.legend span { display: inline-flex; align-items: center; gap: 1.2mm; }
.sol { font-size: 10pt; display: flex; flex-direction: column; gap: 1.5mm; }
.sol p, .errs li { color: #182c3d; }
.muted { color: #556575 !important; font-size: 9pt; }
.errs { margin: 0; padding-left: 6mm; display: flex; flex-direction: column; gap: 1.2mm; }
.errs li::marker { color: #c0392b; font-weight: bold; }
/* Struktogramme */
.ns { border: 1.3px solid #182c3d; background: #fff; font-size: 10pt; line-height: 1.25; }
.ns.mini { font-size: 8pt; } .ns.mini .ns-cmd { padding: 1.3mm 2mm; } .ns.mini .ns-if-head { height: 10mm; } .ns.mini .ns-loop-head { padding: 1.3mm 2mm; } .ns.mini .ns-loop-body { margin-left: 5mm; }
.ns.small { font-size: 9pt; }
.ns.bonus { width: 92mm; flex: none; font-size: 9pt; }
.ns.ok { border-color: #1e7d46; box-shadow: 0 0 0 1px #1e7d46; }
.ns-seq { display: flex; flex-direction: column; }
.ns-seq > * + * { border-top: 1px solid #182c3d; }
.ns-cmd { padding: 2mm 3mm; text-align: center; position: relative; }
.ns-if-head { position: relative; height: 15mm; }
.ns-if-head svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.ns-if-head path, .ns-empty path { fill: none; stroke: #182c3d; stroke-width: 1; vector-effect: non-scaling-stroke; }
.ns-empty path { stroke: #556575; }
.cond { position: absolute; left: 0; right: 0; top: 1mm; text-align: center; padding: 0 17%; }
.t, .f { position: absolute; bottom: 0.8mm; font-size: 0.72em; font-weight: bold; }
.t { left: 2mm; } .f { right: 2mm; }
.ns-branches { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid #182c3d; }
.ns-branches > * + * { border-left: 1px solid #182c3d; }
.ns-branches > .ns-seq { justify-content: center; }
.ns-empty { position: relative; min-height: 7mm; }
.ns-empty svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.ns-loop-head { padding: 2mm 3mm; position: relative; }
.ns-loop-body { margin-left: 7mm; border-left: 1px solid #182c3d; border-top: 1px solid #182c3d; }
.err-badge { display: none; }
.sol-page .err-badge, .show-err .err-badge { display: inline-flex; }
.show-err .err { outline: 2px solid #c0392b; outline-offset: -2px; }
.show-err .ns-if.err .ns-if-head, .show-err .ns-loop.err > .ns-loop-head { outline: 2px solid #c0392b; outline-offset: -2px; }
.show-err .ns-if.err, .show-err .ns-loop.err { outline: none; }
.err-badge { position: absolute; right: 1.2mm; top: 50%; transform: translateY(-50%); width: 4.6mm; height: 4.6mm; border-radius: 50%; background: #c0392b; color: #fff; font-size: 7.5pt; font-weight: bold; align-items: center; justify-content: center; }
.ns-if-head .err-badge { top: auto; bottom: 0.6mm; transform: none; right: 14mm; }
`;

// Fehlermarkierung nur in der Lösung zeigen. Im Arbeitsblatt werden err-Felder ohnehin entfernt.
const html = (title, pages, cls = '') => `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body class="${cls}">${pages.join('\n')}</body></html>`;

const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'inf7-kurzarbeit-'));
const run = promisify(execFile);
for (const [suffix, pages, cls, title] of [
  ['Arbeitsblatt', worksheet, '', 'Kontrollstrukturen kombinieren – Übung zur Kurzarbeit'],
  ['Musterloesung', solution, 'show-err', 'Kontrollstrukturen kombinieren – Musterlösung'],
]) {
  const htmlPath = path.join(tmp, `${BASENAME}-${suffix}.html`);
  const pdfPath = path.join(OUT, `${BASENAME}-${suffix}.pdf`);
  await fs.writeFile(htmlPath, html(title, pages, cls), 'utf8');
  if (process.env.KEEP_HTML) await fs.copyFile(htmlPath, path.join(process.env.KEEP_HTML, path.basename(htmlPath)));
  await run(BROWSER, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`, pathToFileURL(htmlPath).href], { timeout: 60000 });
  console.log('PDF ', path.relative(ROOT, pdfPath));
}
await fs.rm(tmp, { recursive: true, force: true });
