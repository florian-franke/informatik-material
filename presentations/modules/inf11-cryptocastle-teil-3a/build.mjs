import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../../..');
const wdh = path.join(root, 'inf11/2-Codierung/Wiederholungspräsentationen');
const first = await fs.readFile(path.join(wdh, 'Inf11-Cryptocastle-Skript-1-Winkeralphabet-Caesar.html'), 'utf8');
const baseStyle = first.slice(first.indexOf('<style>') + 7, first.indexOf('.steps{'));
const presenter = first.slice(first.indexOf('<div id="presenter-shell">'), first.indexOf('<script>'));
const navigation = first.slice(first.indexOf('    <nav aria-label="Präsentationssteuerung">'), first.indexOf('<div id="presenter-shell">'));
let controls = first.slice(first.indexOf('    // ---------- Foliensteuerung'), first.indexOf('  </script>'));
const replaceOnce = (needle, value) => {
  if (!controls.includes(needle)) throw new Error('Vorlage geändert: ' + needle.slice(0, 60));
  controls = controls.replace(needle, value);
};
replaceOnce("    addEventListener('beforeprint', () => setBrute(TARGET));", "    addEventListener('beforeprint', () => { caesarController.finish(); toolController.finish(); });");
const syncStart = controls.indexOf('      const bruteIndex =');
const syncEnd = controls.indexOf('      counter.value', syncStart);
controls = controls.slice(0, syncStart) + `      const fresh = updateHash && oldIndex === current && revealed === oldRevealed + 1;
      caesarController.sync(current === 1 ? revealed : 0, fresh && current === 1);
      toolController.sync(current === 3 ? revealed : 0, fresh && current === 3);
` + controls.slice(syncEnd);
replaceOnce("      if (slides[index] === bruteSlide) renderBrute(clone, step > 0 ? TARGET : 0);", "      if (index === 1) renderCaesar(clone, step, lastCaesarFrame(step));\n      if (index === 3) renderTool(clone, step, lastToolFrame(step));");
// Leertaste und Eingabe auf den Animationsknöpfen nicht als Weiter werten.
controls = controls.replaceAll("        if (['ArrowRight', 'PageDown', ' '].includes(event.key))", "        if (event.target.closest('button') && [' ', 'Enter'].includes(event.key)) return;\n        if (['ArrowRight', 'PageDown', ' '].includes(event.key))");
replaceOnce("      if (presenterWindow && !presenterWindow.closed) {", "      if (!presenterMode && presenterWindow && !presenterWindow.closed) {");

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const reveal = (step, content, className = '', tag = 'div') => `<${tag} class="reveal-step ${className}" data-step="${step}">${content}</${tag}>`;
const pct = v => v.toFixed(2).replace('.', ',') + ' %';
const GERMAN = [['E', 17.40], ['N', 9.78], ['I', 7.55], ['S', 7.27], ['R', 7.00], ['A', 6.51], ['T', 6.15], ['D', 5.08], ['H', 4.76], ['U', 4.35], ['L', 3.44], ['C', 3.06], ['G', 3.01], ['M', 2.53], ['O', 2.51], ['B', 1.89], ['W', 1.89], ['F', 1.66], ['K', 1.21], ['Z', 1.13], ['P', 0.79], ['V', 0.67], ['J', 0.27], ['Y', 0.04], ['X', 0.03], ['Q', 0.02]];
const qr = async file => 'data:image/png;base64,' + (await fs.readFile(path.join(root, 'inf11/2-Codierung/material-CuV', file))).toString('base64');
const qrTool = await qr('qr-info-bw-haeufigkeitsanalyse.png');
const qrText = await qr('qr-geheimtext-haeufigkeitsanalyse.png');
const buttons = (step = 1) => reveal(step, '<button type="button" data-animation="play">Start</button><button type="button" data-animation="step">Schritt</button><button type="button" data-animation="restart" title="Diesen Ablauf neu starten">Neu starten</button>', 'animation-controls');

const TOOL_TEXT = [
  'Raer aeorhrnnmeor Hranr ae lenrh Smex ano nrsore smlo cxrh yasx.',
  'Ae noassrh Emolh naex msor Hlaere lex nmebor Mssrre gl reoxrfpre.',
  'Me xrh raere Nraor sartre Nrre, me xrh mexrhre xafjor Saexre.',
  'Hranrexr elogre xre Omt, lu gl srhere, gl srnre lex gl hmnore.'
];
const PLAIN = 'Eine interessante Reise in unser Land ist selten laut oder wild. In stiller Natur sind alte Ruinen und sanfte Alleen zu entdecken. An der einen Seite liegen Seen, an der anderen dichte Linden. Reisende nutzen den Tag, um zu lernen, zu lesen und zu rasten.';
const CAESAR = 'NOBCMRKDJNOBBSDDOBVSOQDSXNOWUOVVOBEXDOBNOBKVDOXLEBQWKEOB';
const CAESAR_PLAIN = 'DER SCHATZ DER RITTER LIEGT IN DEM KELLER UNTER DER ALTEN BURGMAUER';

const notes = [
  'Quelle: Sicherungsblatt Teil 3, Abschnitt 1 (Definition, Diagramme, Vorgehen); PPTX-Folie 8, Fragen 1 und 2. Korrektur: Die PPTX spricht von „symmetrischen“ Verfahren; die einfache Häufigkeitsanalyse greift monoalphabetische Verschlüsselungen an. Drei Weiter-Schritte: Name und al-Kindi, Grundidee mit Hervorhebung des E-Balkens, Vorgehen. Typische Fehler: „Das häufigste Zeichen ist sicher E“ – es liefert nur eine Vermutung; Verwechslung mit Brute Force.',
  'Zu Sicherungsblatt Teil 3, Abschnitt 2. Neues Beispiel, nicht aus dem Skript (dort 48 Zeichen, Verschiebung 7). Vier Weiter-Schritte: Zählanimation, Annahme O ↦ E mit Verschiebung 14 − 4 = 10, Klartext, Kontrolle. Start/Pause, Schritt (Zählen als eine Phase) und Neu starten. Häufigkeiten: O 11, B 9, D 6, N 4, V 4, E 3, K 3, S 3, X 3, Q 2, W 2, C 1, J 1, L 1, M 1, R 1, U 1. Klartext: ' + CAESAR_PLAIN + '. Typische Fehler: Verschiebung in falsche Richtung; 4 − 14 rechnen; A = 1 statt 0; bei Gleichstand (N/V) raten, statt am Text zu prüfen.',
  'Quelle: Sicherungsblatt Teil 3, Abschnitt 3 (Zuordnungsalphabet, EEEE-Vergleich, Merke: Sicherheit und Grenzen, Vergleichstabelle). Das Skript nutzt für Vigenère den Schlüssel TURM (XYVQ), die Folie BURG. Vier Weiter-Schritte. 26! = 403 291 461 126 605 635 584 000 000 ≈ 4 · 10²⁶. Beliebige Zuordnung aus dem Skript (QWERTZ…): E ↦ T. Vigenère: E = 4; +1 → F, +20 → Y, +17 → V, +6 → K. Der Kasiski-Test kommt im Escape-Room nicht vor und wird nicht behandelt. Typische Fehler: großer Schlüsselraum = sicher; Häufigkeitsanalyse funktioniere bei jedem Verfahren.',
  'Zu Sicherungsblatt Teil 3, Abschnitt 4; nach PPTX-Folie 8 (Überschrift korrigiert: monoalphabetisch statt „symmetrisch“). Zuerst knobeln die Schülerinnen und Schüler mit dem Werkzeug tools.info-bw.de/haeufigkeitsanalyse; die Seite zeigt beim ersten Aufruf eine Bot-Abfrage, die sie selbst bestätigen. Der zweite QR-Code enthält den Geheimtext als Text. Fünf Weiter-Schritte animieren das Vorgehen: Zählen, Häufigste zuordnen, Wortmuster, Probieren und Korrigieren (O ↦ s verworfen, O ↦ t), Ergänzen. Häufigkeiten: R 44, E 36, A 16, O 15, N 14, X 14, H 13, S 13, M 12, L 12, G 5, F 2, T 2, C 1, Y 1, B 1, P 1, J 1, U 1 (204 Buchstaben). Zuordnung: r→e, e→n, a→i, o→t, n→s, x→d, h→r, s→l, m→a, l→u, g→z, f→c, t→g, c→o, y→w, b→f, p→k, j→h, u→m. Klartext: ' + PLAIN + ' Kein Escape-Room-Rätselcode. Typische Fehler: nach R ↦ e eine Cäsar-Verschiebung annehmen; Groß- und Kleinschreibung im Werkzeug als verschiedene Zeichen werten.'
];
const slide = (n, title, question, content, extra = '') => `<section class="slide question-slide ${extra}" id="folie-${n}" data-notes="${esc(notes[n - 1])}" aria-label="${n} ${title}"><header>${n} ${title}</header><p class="prompt">${question}</p>${content}</section>`;

// Folie 1: Balkendiagramm rechts neben den Lösungsfeldern.
const principleChart = `<figure class="de-chart"><figcaption>Häufigste Buchstaben im Deutschen</figcaption><svg viewBox="0 0 560 446" width="560" height="446" role="img" aria-label="Balkendiagramm: E 17,40 %, N 9,78 %, I 7,55 %, S 7,27 %, R 7,00 %, A 6,51 %, T 6,15 %, D 5,08 %, H 4,76 %, U 4,35 %">${reveal(2, '', 'e-mark', 'rect').replace('<rect', '<rect x="2" y="3" width="554" height="40" rx="6"').replace('></rect>', '/>')}${GERMAN.slice(0, 10).map(([l, v], i) => { const y = 6 + i * 44; return `<text class="bar-letter" x="18" y="${y + 27}" text-anchor="middle">${l}</text><rect class="bar ${i === 0 ? 'bar-top' : ''}" x="42" y="${y + 4}" width="${(v * 23).toFixed(1)}" height="30"/><text class="bar-value" x="${(42 + v * 23 + 10).toFixed(1)}" y="${y + 27}">${pct(v)}</text>`; }).join('')}</svg></figure>`;
const slide1 = slide(1, 'Das Prinzip der Häufigkeitsanalyse', '<b>Nenne</b> das Verfahren, mit dem man monoalphabetische Verschlüsselungen ohne Schlüssel knacken kann, und <b>erkläre</b> sein Prinzip.',
  `<ol class="principle-steps">${reveal(1, '<b>Häufigkeitsanalyse</b>, zuerst beschrieben von al&#8209;Kindi (9. Jh.)', '', 'li')}${reveal(2, 'Buchstaben kommen unterschiedlich oft vor, im Deutschen <b>E</b> mit Abstand am häufigsten. Monoalphabetisch wird jeder Buchstabe immer gleich ersetzt: Das <b>Häufigkeitsmuster bleibt erhalten</b>.', '', 'li')}${reveal(3, '<b>Vorgehen:</b><ol><li>Zeichen im Geheimtext zählen.</li><li>Häufigstes → E, zweithäufigstes → N … probeweise ersetzen.</li><li>Wortmuster ergänzen, Fehler korrigieren.</li></ol>', '', 'li')}</ol>${principleChart}${reveal(2, 'Häufigstes Geheimtextzeichen steht vermutlich für <b>E</b>.', 'e-callout')}`, 'principle-slide');

// Folie 2: Cäsar-Geheimtext zählen.
const groups = CAESAR.match(/.{1,8}/g);
const cell = (c, i) => `<span class="c-cell" data-i="${i}">${c}</span>`;
const groupHtml = (g, gi) => `<span class="c-group">${[...g].map((c, k) => cell(c, gi * 8 + k)).join('')}</span>`;
const vchart = `<div class="vchart" aria-label="Häufigkeiten im Geheimtext">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(l => `<div class="vcol" data-letter="${l}"><span class="vcount"></span><span class="vbar"></span><span class="vlabel">${l}</span></div>`).join('')}</div>`;
const bracket = `<svg class="shift-bracket reveal-step" data-step="2" viewBox="0 0 884 56" width="884" height="56" aria-hidden="true"><path d="M153 4 V20 H493 V4"/><path class="tip" d="M146 12 L153 2 L160 12"/><text x="323" y="47" text-anchor="middle">O ↦ E: 14 − 4 = 10 Stellen</text></svg>`;
const slide2 = slide(2, 'Cäsar mit einem Treffer knacken', '<b>Entschlüssele</b> den Cäsar-Geheimtext mithilfe einer Häufigkeitsanalyse.',
  `<div class="c-cipher"><div class="c-row">${groups.slice(0, 4).map((g, i) => groupHtml(g, i)).join('')}</div><div class="c-row">${groups.slice(4).map((g, i) => groupHtml(g, i + 4)).join('')}</div></div>${reveal(1, '', 'animation-status caesar-status', 'p')}${vchart}${bracket}<div class="c-side">${reveal(2, 'Annahme: <b>O ↦ E</b><br>Verschiebung<br>14 − 4 = <b>10</b>', 'c-assume')}${reveal(4, 'Kontrolle: B ↦ R, D ↦ T sind häufige Buchstaben. Bei Cäsar genügt <b>ein Treffer</b>.', 'c-check')}</div>${reveal(3, `Alle Buchstaben 10 Stellen zurück:<br><span class="mono">${CAESAR_PLAIN}</span>`, 'c-plain')}${buttons()}`, 'caesar-slide');

// Folie 3: Schlüsselraum und Grenzen.
const cells = (text, kind, step) => [...text].map(c => `<span class="letter-cell ${kind}">${step ? `<span class="reveal-step" data-step="${step}">${c}</span>` : c}</span>`).join('');
const slide3 = slide(3, 'Großer Schlüsselraum – trotzdem unsicher?', '<b>Begründe</b>, warum eine beliebige Zuordnung trotz sehr vieler Schlüssel mit der Häufigkeitsanalyse knackbar ist, Vigenère aber nicht direkt.',
  `${reveal(1, '<b>Brute Force scheidet aus:</b> 26 · 25 · 24 · … · 1 = <b>26! ≈ 4 · 10²⁶</b> Zuordnungen (Cäsar: nur 26).', 'bf-line')}<div class="cmp-row mono-row"><span class="cmp-label">Beliebige Zuordnung<br><small>Skript: E ↦ T</small></span>${cells('EEEE', 'plain-cell')}<span class="cmp-arrow">→</span>${cells('TTTT', 'out-cell', 2)}</div>${reveal(2, 'Gleiches E → immer <b>T</b>. Das Häufigkeitsmuster bleibt erhalten, nur die Buchstaben heißen anders.', 'cmp-text cmp-text-1')}<div class="cmp-row mono-row second"><span class="cmp-label">Vigenère<br><small>Schlüssel BURG</small></span>${cells('EEEE', 'plain-cell')}<span class="cmp-arrow">→</span>${cells('FYVK', 'out-cell', 3)}</div>${reveal(3, 'E wird zu <b>F, Y, V, K</b>. Die Häufigkeiten verwischen, die Häufigkeitsanalyse greift <b>nicht direkt</b>.', 'cmp-text cmp-text-2')}${reveal(4, '<b>Merke:</b> Ein großer Schlüsselraum allein macht ein Verfahren nicht sicher. Entscheidend ist, ob der Geheimtext Muster verrät. Die Häufigkeitsanalyse liefert Hinweise und braucht einen langen Text.', 'merke-box')}`, 'limits-slide');

// Folie 4: nach PPTX-Folie 8 mit QR-Codes und Vorgehens-Animation.
const freqTables = `<div class="freq-tables">${[GERMAN.slice(0, 9), GERMAN.slice(9, 18), GERMAN.slice(18)].map((block, b) => `<table class="freq"><thead><tr><th>Platz</th><th>Buchstabe</th><th>Anteil</th></tr></thead><tbody>${block.map(([l, v], i) => `<tr><td>${b * 9 + i + 1}.</td><td>${l}</td><td>${pct(v)}</td></tr>`).join('')}</tbody></table>`).join('')}</div>`;
let n = 0;
const toolText = TOOL_TEXT.map(line => `<div class="t-line">${line.replace(/[A-Za-z]+/g, word => `<span class="t-word" data-w="${word.toLowerCase()}">${[...word].map(c => `<span class="t-ch" data-c="${c.toLowerCase()}" data-n="${n++}">${c.toUpperCase()}</span>`).join('')}</span>`)}</div>`).join('');
const CT_TOP = [['R', 44], ['E', 36], ['A', 16], ['O', 15], ['N', 14], ['X', 14], ['H', 13], ['S', 13], ['M', 12], ['L', 12]];
const row = i => 46 + i * 27;
const toolChart = `<svg class="tool-chart" viewBox="0 0 960 306" width="960" height="306" role="img" aria-label="Links die zehn häufigsten Geheimtextzeichen, rechts die zehn häufigsten Buchstaben im Deutschen; Linien zeigen Zuordnungen"><text class="chart-title" x="0" y="20">Geheimtext: Anzahl</text><text class="chart-title" x="560" y="20">Deutsch: Anteil</text><g class="map-lines"></g>${CT_TOP.map(([l], i) => `<g class="ct-row" data-c="${l.toLowerCase()}"><rect class="row-mark" x="2" y="${row(i) - 13}" width="344" height="26" rx="4"/><text class="row-letter" x="16" y="${row(i) + 7}" text-anchor="middle">${l}</text><rect class="ct-bar" x="36" y="${row(i) - 10}" width="0" height="20"/><text class="ct-count" x="44" y="${row(i) + 7}"></text></g>`).join('')}${GERMAN.slice(0, 10).map(([l, v], i) => `<g class="de-row" data-p="${l.toLowerCase()}"><rect class="row-mark" x="564" y="${row(i) - 13}" width="394" height="26" rx="4"/><text class="row-letter" x="578" y="${row(i) + 7}" text-anchor="middle">${l}</text><rect class="de-bar ${i === 0 ? 'bar-top' : ''}" x="598" y="${row(i) - 10}" width="${(v * 15).toFixed(1)}" height="20"/><text class="de-value" x="${(598 + v * 15 + 8).toFixed(1)}" y="${row(i) + 7}">${pct(v)}</text></g>`).join('')}</svg>`;
const phases = ['Zählen', 'Häufigste zuordnen', 'Wortmuster', 'Probieren &amp; korrigieren', 'Ergänzen'];
const stage = `<div class="tool-stage reveal-step" data-step="1"><ol class="proc-steps">${phases.map((p, i) => `<li class="reveal-step" data-step="${i + 1}" data-now="${i + 1}">${p}</li>`).join('')}</ol><div class="tool-text" aria-label="Geheimtext; entschlüsselte Zeichen klein, unbekannte groß">${toolText}</div><p class="animation-status tool-status" aria-live="polite"></p>${toolChart}</div>`;
const qrColumn = `<div class="qr-col"><a class="qr" href="https://tools.info-bw.de/haeufigkeitsanalyse/" target="_blank" rel="noopener noreferrer"><img src="${qrTool}" alt="QR-Code zum Werkzeug Häufigkeitsanalyse"><b>Werkzeug</b><span>tools.info-bw.de/<br>haeufigkeitsanalyse</span></a><div class="qr"><img src="${qrText}" alt="QR-Code mit dem verschlüsselten Text"><b>Verschlüsselter Text</b></div>${buttons()}</div>`;
const slide4 = slide(4, 'Monoalphabetische Verschlüsselung knacken', '<b>Führe</b> mit dem Werkzeug eine Häufigkeitsanalyse des verschlüsselten Textes durch und <b>entschlüssele</b> ihn.', `${freqTables}${stage}${qrColumn}`, 'tool-slide');

const style = await fs.readFile(path.join(directory, 'style.css'), 'utf8');
const animation = await fs.readFile(path.join(directory, 'animation.js'), 'utf8');
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Häufigkeitsanalyse · Inf11 Cryptocastle Skript 3a</title><style>${baseStyle}\n${style}</style></head><body><div id="shell"><main id="deck">${[slide1, slide2, slide3, slide4].join('\n')}\n${navigation}${presenter}<script>\n${animation}\n${controls}\n</script></body></html>`;
const output = path.join(wdh, 'Inf11-Cryptocastle-Skript-3a-Haeufigkeitsanalyse.html');
await fs.writeFile(output, html);
console.log(output);
