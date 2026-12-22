import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { qrSvg } from './qr.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, '../../..');
const wdh = path.join(root, 'inf11/2-Codierung/Wiederholungspräsentationen');
const outputDir = path.join(root, 'inf11/2-Codierung/Cäsar-Programmierung');

// Grundlayout, Navigation, Referentenansicht und Foliensteuerung aus der Wiederholung Teil 1 (wie Teil 2, 3a und 4).
const first = await fs.readFile(path.join(wdh, 'Inf11-Cryptocastle-Skript-1-Winkeralphabet-Caesar.html'), 'utf8');
const baseStyle = first.slice(first.indexOf('<style>') + 7, first.indexOf('.steps{'));
const presenter = first.slice(first.indexOf('<div id="presenter-shell">'), first.indexOf('<script>'));
const navigation = first.slice(first.indexOf('    <nav aria-label="Präsentationssteuerung">'), first.indexOf('<div id="presenter-shell">'));
let controls = first.slice(first.indexOf('    // ---------- Foliensteuerung'), first.indexOf('  </script>'));
const replaceOnce = (needle, value) => {
  if (!controls.includes(needle) || controls.indexOf(needle) !== controls.lastIndexOf(needle)) throw new Error('Vorlage geändert: ' + needle.slice(0, 60));
  controls = controls.replace(needle, value);
};
replaceOnce("    addEventListener('beforeprint', () => setBrute(TARGET));",
  "    addEventListener('beforeprint', () => slides.forEach((slide, i) => SYNC[slide.id]?.(slide, stepCount(i), false)));");
const syncStart = controls.indexOf('      const bruteIndex =');
const syncEnd = controls.indexOf('      counter.value', syncStart);
if (syncStart < 0 || syncEnd < 0) throw new Error('Vorlage geändert: Synchronisation');
controls = controls.slice(0, syncStart) + `      slides.forEach((slide, i) => {
        if (!SYNC[slide.id]) return;
        const step = i === current ? revealed : 0;
        const fresh = updateHash && i === current && oldIndex === current && revealed === oldRevealed + 1;
        if (fresh || step !== Number(slide.dataset.syncedStep ?? -1)) SYNC[slide.id](slide, step, fresh);
        slide.dataset.syncedStep = step;
      });
` + controls.slice(syncEnd);
replaceOnce('      if (slides[index] === bruteSlide) renderBrute(clone, step > 0 ? TARGET : 0);', '      SYNC[slides[index].id]?.(clone, step, false);');
// Tastatur: Leertaste/Enter auf einem Knopf löst nur den Knopf aus. Liegt der Fokus in der Scheibe, blättern
// Leertaste und Pfeiltasten nicht weiter (Bild auf/ab und die Knöpfe der Navigation funktionieren weiter).
replaceOnce("        if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); advance(); }",
  "        if (event.target.closest?.('.disc-ui') && [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;\n"
  + "        if (event.target.closest?.('button') && [' ', 'Enter'].includes(event.key)) return;\n"
  + "        if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); advance(); }");
replaceOnce('      if (presenterWindow && !presenterWindow.closed) {\n        presenterWindow.postMessage', '      if (!presenterMode && presenterWindow && !presenterWindow.closed) {\n        presenterWindow.postMessage');

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const reveal = (step, content, className = '', tag = 'div') => `<${tag} class="reveal-step ${className}" data-step="${step}">${content}</${tag}>`;
const m = text => `<code class="mono">${esc(text)}</code>`;

// ---------- Fachliche Kontrolle aller Beispiele (bricht den Bau bei einem Fehler ab) ----------
const ABC = 'abcdefghijklmnopqrstuvwxyz';
const shift = (c, k) => ABC.includes(c) && c.length === 1 ? ABC[(ABC.indexOf(c) + k) % 26] : c;
const enc = (t, k) => [...t.toLowerCase()].map(c => shift(c, k)).join('');
const check = (label, actual, expected) => { if (actual !== expected) throw new Error(`${label}: ${actual} statt ${expected}`); };
check('hallo + 3', enc('hallo', 3), 'kdoor');
check('w + 6', enc('w', 6), 'c');
check('kdoor + 23', enc('kdoor', 23), 'hallo');
check('y + 3', enc('y', 3), 'b');
check('guten tag! + 3', enc('guten tag!', 3), 'jxwhq wdj!');
check('jxwhq wdj! + 23', enc('jxwhq wdj!', 23), 'guten tag!');
check('Position w', String(ABC.indexOf('w')), '22');
check('Position y', String(ABC.indexOf('y')), '24');
check('Position k', String(ABC.indexOf('k')), '10');
check('Position h', String(ABC.indexOf('h')), '7');

// ---------- Startcode Caesar.java, zeichengleich aus aufgabe2.html (Reiter 7, iframe) ----------
const CAESAR_JAVA = `public class Caesar {

    /* Verschiebt den Buchstaben letter um shift Felder weiter. */
    public static char shift(char letter, int shift) {
        if (letter >= 'a' && letter <= 'z') { // Sonderzeichen nicht verändern
            // Position berechnen, weiterdrehen, zurück in einen Buchstaben
        }
        return letter;
    }

    /* Verschlüsselt den Klartext mit dem Schlüssel verschiebung. */
    public static String verschluesseln(String klartext, int verschiebung) {
        String geheimtext = "";
        klartext = klartext.toLowerCase(); // alles in Kleinbuchstaben umwandeln
        // Jedes Zeichen verschieben und an geheimtext anhängen
        return geheimtext;
    }

    /* Entschlüsselt den Geheimtext mit dem Schlüssel verschiebung. */
    public static String entschluesseln(String geheimtext, int verschiebung) {
        String klartext = "";
        geheimtext = geheimtext.toLowerCase(); // alles in Kleinbuchstaben umwandeln
        // Jedes Zeichen zurückdrehen und an klartext anhängen
        return klartext;
    }
}`;
const KEYWORDS = new Set(['public', 'static', 'class', 'char', 'int', 'String', 'if', 'return', 'for']);
function highlightJava(line) {
  return line.replace(/(\/\/.*$|\/\*.*?\*\/)|('(?:\\.|[^'])')|("(?:\\.|[^"])*")|(\b\d+\b)|(\b[A-Za-z_]\w*\b)|([^'"/\w]+|\/)/g,
    (all, comment, chr, str, num, word) => {
      if (comment) return `<span class="jc">${esc(comment)}</span>`;
      if (chr || str) return `<span class="js">${esc(chr || str)}</span>`;
      if (num) return `<span class="jn">${num}</span>`;
      if (word && KEYWORDS.has(word)) return `<span class="jk">${word}</span>`;
      return esc(all);
    });
}
// Rolle je Zeile (1-basiert): Schritt und Kennzeichen am Rand.
const SYMBOL = { 1: '①', 2: '②', 3: '③', 4: '④', 5: '✎' };
const ROLES = { 4: 1, 12: 1, 20: 1, 5: 2, 13: 3, 14: 3, 21: 3, 22: 3, 8: 4, 16: 4, 24: 4, 6: 5, 15: 5, 23: 5 };
const GAPS = { 6: 'Lücke 1', 15: 'Lücke 2', 23: 'Lücke 3' };
const codeLines = CAESAR_JAVA.split('\n').map((line, i) => {
  const n = i + 1, role = ROLES[n];
  const gutter = role ? reveal(role, SYMBOL[role], 'gut', 'span') : '<span class="gut"></span>';
  const badge = GAPS[n] ? reveal(5, '✎ ' + GAPS[n], 'gap-badge', 'span') : '';
  return `<div class="code-line${GAPS[n] ? ' gap' : ''}"${role ? ` data-now="${role}"` : ''}>${gutter}<code>${highlightJava(line) || ' '}</code>${badge}</div>`;
}).join('');

// ---------- QR-Code ----------
const URL_AUFGABE = 'https://franke-schule.de/faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/aufgabe2.html';
const qrDataUri = 'data:image/svg+xml;base64,' + Buffer.from(qrSvg(URL_AUFGABE)).toString('base64');

// ---------- Folien ----------
const notes = [
  'Ziel: Cäsar-Verfahren an der Scheibe wiederholen (Skript Teil 1). Drei Klicks: Scheibe dreht auf Schlüssel 3 (unter a steht d) · h wird markiert, darunter die Rechnung 7 + 3 = 10 → k · Geheimtext kdoor. Erwartet: „Ich suche h außen und lese innen k ab“; Positionen 7, 0, 11, 11, 14 → 10, 3, 14, 14, 17. Typische Fehler: Scheibe in die falsche Richtung drehen (Ergebnis exiil = Schlüssel −3); Positionen ab 1 statt ab 0 zählen. Die Scheibe ist bedienbar: inneren Ring ziehen, − und + oder Pfeiltasten auf dem Ring; Klick auf einen Außenbuchstaben zeigt die Rechnung Position + Schlüssel. Solange der Fokus in der Scheibe liegt, blättern Leertaste und Pfeiltasten nicht weiter: dann den Weiter-Knopf, Bild ab oder einen Klick neben die Scheibe nutzen. Bezug: Reiter 1 im Modul.',
  'Ziel: Übergang über z hinaus – die Scheibe ist ein Kreis (Vorbereitung auf Modulo, Reiter 1 und 2). Vier Klicks: w steht auf Position 22 · 22 + 6 = 28, Zeiger läuft 23, 24, 25, Zahlen 26–28 gibt es nicht · nach 25 weiter bei 0: 26 → 0, 27 → 1, 28 → 2 · Scheibe dreht auf Schlüssel 6, unter w steht c (Position 2). Erwartet: „Nach z geht es wieder bei a weiter.“ Typische Fehler: 28 als Position stehen lassen; bei 1 statt 0 weiterzählen (Ergebnis d). Das Wort Modulo noch nicht nennen – das kommt in Reiter 2. Beispiel bewusst nicht aus Reiter 1 (dort k + 5, x + 5, y + 3).',
  'Ziel: Entschlüsseln wiederholen und die Idee für Lücke 3 vorbereiten. Vier Klicks: innen k suchen, außen h ablesen (3 Felder zurück) · Klartext hallo · 3 zurück auf dem äußeren Ring (gestrichelt, von k = 10 nach h = 7) · Zeiger läuft 23 Felder vorwärts und landet ebenfalls auf h (durchgezogen). Erwartet: „3 zurück und 23 vorwärts ergeben zusammen eine volle Runde: 3 + 23 = 26.“ Typischer Fehler: beim Entschlüsseln vorwärts drehen (Ergebnis ngrru). Folie 8 greift die Erkenntnis wieder auf. Warum ein negativer Schlüssel im Programm scheitert, klärt Reiter 6 – hier nicht vorwegnehmen.',
  'Ziel: Überblick über die Klasse Caesar, bevor der Code kommt. Vier Klicks: shift (bekommt einen Buchstaben und den Schlüssel, gibt einen Buchstaben zurück: char → char) · verschluesseln (String → String) · entschluesseln (String → String) · grüne Markierung ✎ Lücke 1–3: In allen drei Methoden ergänzen die Schülerinnen und Schüler Code (Reiter 4–6). Grün mit ✎ ist dieselbe Markierung wie auf dem Sicherungsblatt. Erwartet: „verschluesseln ruft für jedes Zeichen shift auf.“ Typische Fehlvorstellung: verschluesseln verschiebt den ganzen Text auf einmal. Das Hauptprogramm testet mit den erwarteten Ausgaben aus Reiter 7.',
  'Ziel: Den Startcode lesen, bevor die Lücken gefüllt werden. Fünf Klicks, jeweils blau hinterlegt und am Rand nummeriert: ① Methodenköpfe (Name, Parameter, Rückgabetyp) · ② die Bedingung „nur a bis z“: Leerzeichen und Satzzeichen bleiben unverändert · ③ String geheimtext = ""; bzw. String klartext = ""; (das Ergebnis startet leer) und toLowerCase() (darum reichen Kleinbuchstaben) · ④ die return-Zeilen geben das Ergebnis zurück · ✎ die drei Lückenkommentare = Lücke 1, 2, 3 (grün wie auf dem Sicherungsblatt). Der Code ist zeichengleich mit Caesar.java aus Reiter 7. Erwartet: „Ohne Ergänzung gibt verschluesseln einen leeren Text zurück.“ Bezug: Reiter 4–7.',
  'Ziel: Lücke 1 in Worten vorbereiten, ohne Java-Zeile. Vier Klicks: ① Buchstabe → Position: y → 24 · ② weiterdrehen, nach z vorne weiter: 24 + 3 = 27 → 1 (Zeiger auf der Mini-Scheibe) · ③ Position → Buchstabe: 1 → b · Kasten „Deine Werkzeuge“: Buchstaben sind Zahlen (Reiter 3) und Rest beim Teilen % (Reiter 2). Erwartet: drei Schritte in eigenen Worten. y + 3 ist das durchgehende Beispiel des Moduls. Typische Fehler: Schritt 1 vergessen und mit dem Zeichencode 121 rechnen; Ergebnis als Zahl statt als Buchstabe zurückgeben; "a" statt \'a\'. Die fertigen Zeilen erarbeitet Reiter 4.',
  'Ziel: Lücke 2 als Ablauf verstehen: Schleife über alle Zeichen, jedes Zeichen durch shift, hinten anhängen. Acht Klicks, nichts läuft automatisch: Indizes 0–9 (Länge 10) · i = 0: g → j, geheimtext „“ → „j“ · i = 1: u → x · i = 2: t → w · i = 3 und 4 · i = 5: Leerzeichen bleibt Leerzeichen (shift lässt alles außer a–z unverändert) · Sprung zum Ende: „jxwhq wdj!“ · Kasten „Deine Werkzeuge“ (for, charAt(i), length(), +). Erwartet: „Für jeden Index i hole ich das Zeichen, verschiebe es und hänge es hinten an.“ Typische Fehler: Indizes ab 1 zählen; Schleife bis zur Länge einschließlich; Ergebnis von shift nicht anhängen. Bezug: Reiter 5. Die fertigen Zeilen nicht nennen.',
  'Ziel: Lücke 3 auf Lücke 2 zurückführen. Drei Klicks: gleicher Aufbau (Schleife, holen, verschieben, anhängen) · einziger Unterschied: der Schlüssel – nicht 3 zurück, sondern 23 vorwärts (Rückgriff auf Folie 3) · allgemein: vorwärts um 26 minus Schlüssel, Probe: jxwhq wdj! mit 23 vorwärts ergibt guten tag!. Erwartet: „Ich verschiebe vorwärts um 26 minus Schlüssel.“ Hinweis: Warum -verschiebung scheitert (bei a, b, c entstehen ^, _ und `), klärt Reiter 6 – nicht vorwegnehmen. Fehlvorstellung: Rückwärts verschieben geht mit negativem Schlüssel.',
  'Ziel: Arbeitsauftrag und Ablauf. Drei Klicks decken die Stolpersteine auf: \'a\' statt "a" (Reiter 3/4) · i < length(), weil der letzte Index eins kleiner als die Länge ist (Reiter 5) · Ergebnis zuweisen, nicht nur berechnen (Reiter 4–6). Fahrplan: Reiter 1–3 Vorbereitung, 4–6 die drei Lücken, 7 Gesamtcode in der Online-IDE testen (optional: Uzradymfuw! knacken), 8 Abschlussquiz. Link und QR-Code führen zu ' + URL_AUFGABE + ' (QR-Code mit Decoder geprüft).'
];
const slide = (n, title, prompt, content, extra = '') => `<section class="slide question-slide ${extra}" id="folie-${n}" data-notes="${esc(notes[n - 1])}" aria-label="${n} ${esc(title)}"><header>${n} ${title}</header>${prompt ? `<p class="prompt">${prompt}</p>` : ''}${content}</section>`;

const discUi = (style, label) => `<div class="disc-ui interactive" style="${style}"><svg class="disc" role="img" aria-label="${label}"></svg>`
  + `<div class="disc-bar"><button type="button" data-disc="minus" aria-label="Schlüssel um eins verkleinern">−</button><output class="key-out" aria-live="polite">Schlüssel: 0</output><button type="button" data-disc="plus" aria-label="Schlüssel um eins vergrößern">+</button></div>`
  + `<p class="calc" aria-live="polite"></p></div>`;
const boxes = (label, cls, letters, stepOf) => `<div class="row"><span class="label ${cls}">${label}</span>${[...letters].map((c, i) => `<span class="box ${cls}">${stepOf ? reveal(stepOf(i), c, '', 'span') : c}</span>`).join('')}</div>`;

// Teil 1 – Wiederholung Cäsar
const slide1 = slide(1, 'Wiederholung: Cäsar-Scheibe', `<b>Verschlüssele</b> ${m('hallo')} mit dem Schlüssel 3.`,
  discUi('left:30px;top:132px', 'Cäsar-Scheibe')
  + `<div class="panel" style="top:150px">${boxes('Klartext', 'plain', 'hallo')}${boxes('Geheimtext', 'cipher', 'kdoor', i => i === 0 ? 2 : 3)}</div>`
  + `<ul class="steps" style="top:320px">`
  + reveal(1, '<b>Schlüssel 3:</b> Den inneren Ring drehen, bis unter a das d steht.', '', 'li')
  + reveal(2, '<b>h</b> außen suchen: Position 7. 7 + 3 = 10 → innen <b class="cipher">k</b>.', '', 'li')
  + reveal(3, 'Jeden Buchstaben außen suchen, innen ablesen: <b class="cipher mono">kdoor</b>', '', 'li')
  + '</ul>', 'disc-slide');

const strip = `<div class="strip reveal-step" data-step="2" data-state="0" aria-label="Zählen von 22 bis 28">`
  + `<div class="srow"><span class="slabel">gezählt</span>${[22, 23, 24, 25, 26, 27, 28].map(n => `<span class="scell${n > 25 ? ' over' : ''}">${n}</span>`).join('')}</div>`
  + `<div class="srow"><span class="slabel">Position</span>${[22, 23, 24, 25].map(n => `<span class="scell">${n}</span>`).join('')}${[0, 1, 2].map(n => `<span class="scell over"><span class="q">?</span><span class="w">${n}</span></span>`).join('')}</div>`
  + `<div class="srow"><span class="slabel">Buchstabe</span>${[...'wxyz'].map(c => `<span class="scell plain">${c}</span>`).join('')}${[...'abc'].map(c => `<span class="scell over plain"><span class="q">–</span><span class="w">${c}</span></span>`).join('')}</div></div>`;
const slide2 = slide(2, 'Wiederholung: Über z hinaus', `<b>Verschlüssele</b> ${m('w')} mit dem Schlüssel 6.`,
  discUi('left:30px;top:132px', 'Cäsar-Scheibe')
  + `<ul class="steps" style="top:150px">`
  + reveal(1, '<b>w</b> steht außen auf Position 22.', '', 'li')
  + reveal(2, '22 + 6 = 28 – aber Position 28 gibt es nicht.', '', 'li')
  + `</ul>${strip}<ul class="steps" style="top:520px">`
  + reveal(3, 'Nach 25 geht es bei 0 weiter: 26 → 0, 27 → 1, 28 → 2.', '', 'li')
  + reveal(4, 'Ergebnis: <b class="cipher">c</b> (Position 2) – unter w steht innen c.', '', 'li')
  + '</ul>' + reveal(4, '<b>Die Scheibe ist ein Kreis:</b> Nach 25 kommt wieder 0.', 'merke', 'p'), 'disc-slide');

const swatch = cls => `<svg class="swatch" viewBox="0 0 34 24" aria-hidden="true"><rect class="mark ${cls}" x="2" y="2" width="30" height="20" rx="4"/></svg>`;
const slide3 = slide(3, 'Wiederholung: Entschlüsseln', `<b>Entschlüssele</b> ${m('kdoor')} mit dem Schlüssel 3.`,
  discUi('left:30px;top:132px', 'Cäsar-Scheibe')
  + `<div class="panel" style="top:150px">${boxes('Geheimtext', 'cipher', 'kdoor')}${boxes('Klartext', 'plain', 'hallo', i => i === 0 ? 1 : 2)}</div>`
  + `<ul class="steps" style="top:320px">`
  + reveal(1, 'Innen <b class="cipher">k</b> suchen, außen ablesen: <b>h</b> – 3 Felder zurück.', '', 'li')
  + reveal(3, `${swatch('back')} <b>3 zurück:</b> von k (Position 10) nach h (Position 7).`, '', 'li')
  + reveal(4, `${swatch('path')} <b>23 vorwärts:</b> von k fast einmal rundherum – auch nach h.`, '', 'li')
  + '</ul>' + reveal(4, '<b>3 zurück landet am selben Feld wie 23 vorwärts.</b> Denn 3&nbsp;+&nbsp;23&nbsp;=&nbsp;26 ist eine volle Runde.', 'merke', 'p'), 'disc-slide');

// Teil 2 – Das Projekt
const method = (cls, name, gets, returns, example, gap, step) => `<div class="method ${cls}"><div class="m-title">${m(name)}${reveal(4, '✎ ' + gap, 'gap-tag', 'span')}</div>`
  + reveal(step, `<div class="m-row"><span class="m-key">bekommt</span>${m(gets)}</div><div class="m-row"><span class="m-key">gibt zurück</span>${m(returns)}</div><div class="m-row m-ex"><span class="m-key">Beispiel</span>${example}</div>`, 'm-body')
  + reveal(4, '', 'gap-bg') + '</div>';
const slide4 = slide(4, 'Projekt: Die Klasse Caesar', '<b>Beschreibe</b>, was jede Methode bekommt und zurückgibt.',
  `<div class="main-box"><div class="m-title">${m('Hauptprogramm.java')}</div><p>ruft die Methoden mit Beispielen auf und zeigt das Ergebnis</p></div>`
  + `<div class="class-frame"><span class="class-label">${m('Caesar.java')} · Klasse ${m('Caesar')}</span></div>`
  + `<svg class="map-arrows" viewBox="0 0 1280 720" aria-hidden="true"><defs><marker id="arrow-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#174a63"/></marker></defs>`
  + `<path d="M262 250 H318"/><path d="M545 412 L700 508"/><path d="M1015 412 L860 508"/></svg>`
  + `<span class="arrow-label" style="left:262px;top:212px">testet</span><span class="arrow-label" style="left:650px;top:430px;width:260px;text-align:center">ruft für jedes Zeichen auf</span>`
  + method('m-ver', 'verschluesseln', 'String klartext, int verschiebung', 'String', `${m('"guten tag!"')}, 3 → ${m('"jxwhq wdj!"')}`, 'Lücke 2', 2)
  + method('m-ent', 'entschluesseln', 'String geheimtext, int verschiebung', 'String', `${m('"jxwhq wdj!"')}, 3 → ${m('"guten tag!"')}`, 'Lücke 3', 3)
  + method('m-shift', 'shift', 'char letter, int shift', 'char', `${m("'y'")}, 3 → ${m("'b'")}`, 'Lücke 1', 1)
  + reveal(4, '<span class="gap-sample">✎</span> grün hinterlegt: <b>hier ergänzt du</b> – wie auf dem Sicherungsblatt', 'gap-legend'), 'map-slide');

const legend = [
  [1, '①', '<b>Methodenköpfe:</b> Name, Parameter, Rückgabetyp'],
  [2, '②', '<b>nur a bis z</b> wird verschoben, alles andere bleibt'],
  [3, '③', '<b>Ergebnis startet leer</b>, Text wird klein geschrieben'],
  [4, '④', '<b>return</b> gibt das Ergebnis zurück'],
  [5, '✎', '<b>Lücke 1, 2, 3:</b> hier ergänzt du']
].map(([s, sym, text]) => reveal(s, `<span class="sym">${sym}</span><span>${text}</span>`, '', 'li')).join('');
const slide5 = slide(5, 'Projekt: Der Startcode', '',
  `<div class="code-box" aria-label="Startcode Caesar.java">${codeLines}</div>`
  + `<p class="side-prompt"><b>Beschreibe</b>, was der Startcode schon erledigt.</p><ol class="code-legend">${legend}</ol>`
  + reveal(5, 'Der Rahmen steht. Du füllst drei Stellen.', 'merke code-merke', 'p'), 'code-slide');

// Teil 3 – Vorabüberlegungen zu den Lücken
const tools = (items, style = '') => `<div class="tools reveal-step" data-step="${items.step}" style="${style}"><b class="tools-title">Deine Werkzeuge</b>${items.list.map(([name, text]) => `<div class="tool"><span class="tool-name">${name}</span><span>${text}</span></div>`).join('')}</div>`;
const slide6 = slide(6, 'Lücke 1: shift', `<b>Beschreibe</b> die drei Schritte von ${m('y')} zu ${m('b')} beim Schlüssel 3.`,
  `<div class="disc-ui no-inner mini" style="left:30px;top:150px"><svg class="disc" role="img" aria-label="Scheibe mit den Buchstaben a bis z"></svg></div>`
  + `<div class="chain"><span class="chip plain">y</span>`
  + reveal(1, '<span class="link">①</span><span class="chip num">24</span>', 'chain-part', 'span')
  + reveal(2, '<span class="link">②</span><span class="chip num">1</span>', 'chain-part', 'span')
  + reveal(3, '<span class="link">③</span><span class="chip cipher">b</span>', 'chain-part', 'span') + '</div>'
  + `<ol class="steps numbered" style="top:270px">`
  + reveal(1, '<span class="sym">①</span><span><b>Buchstabe → Position:</b> y steht auf Position 24.</span>', '', 'li')
  + reveal(2, '<span class="sym">②</span><span><b>Weiterdrehen, nach z vorne weiter:</b> 24 + 3 = 27, nach 25 geht es bei 0 weiter → 1.</span>', '', 'li')
  + reveal(3, '<span class="sym">③</span><span><b>Position → Buchstabe:</b> 1 → b.</span>', '', 'li')
  + '</ol>'
  + tools({ step: 4, list: [['Buchstaben sind Zahlen', `${m("'a'")} hat die Nummer 97, ${m("'b'")} die 98, … (Reiter 3)`], ['Rest beim Teilen', `${m('%')} (Reiter 2)`]] }, 'left:450px;top:540px;width:800px'), 'chain-slide');

const cells = (cls, label, text) => `<div class="str-row ${cls}"><span class="str-label">${m(label)}</span>${[...text].map(c => `<span class="cell">${c === ' ' ? '␣' : esc(c)}</span>`).join('')}</div>`;
const slide7 = slide(7, 'Lücke 2: verschluesseln', `<b>Beschreibe</b> Zeichen für Zeichen den Weg von ${m('"guten tag!"')} zu ${m('"jxwhq wdj!"')}.`,
  cells('klar', 'klartext', 'guten tag!')
  + reveal(1, `<span class="str-label">Index ${m('i')}</span>${Array.from({ length: 10 }, (_, i) => `<span class="idx">${i}</span>`).join('')}`, 'idx-row')
  + '<div class="now-tag" hidden></div>'
  + `<div class="machine idle"><span class="cell m-in plain"></span><span class="m-arrow">→</span><span class="m-box">${m('shift')}<small>Schlüssel 3</small></span><span class="m-arrow">→</span><span class="cell m-out cipher"></span><span class="m-arrow m-append">→ hinten anhängen</span></div>`
  + cells('geheim', 'geheimtext', '          ')
  + '<p class="anim-status" aria-live="polite"></p>'
  + tools({ step: 8, list: [['Schleife über alle Zeichen', m('for')], ['Zeichen an Stelle i', m('charAt(i)')], ['Anzahl der Zeichen', m('length()')], ['hinten anhängen', m('+')]] }, 'left:30px;top:606px;width:1220px'), 'anim-slide');

const row = (text, mark, markStep, cls = '') => `<div class="cmp-row ${cls}"><span>${text}</span>${mark ? reveal(markStep, mark, 'cmp-mark', 'span') : ''}</div>`;
const slide8 = slide(8, 'Lücke 3: entschluesseln', `<b>Nenne</b> den einzigen Unterschied zu ${m('verschluesseln')}.`,
  `<div class="cmp-card" style="left:30px"><div class="m-title">${m('verschluesseln')}</div>`
  + row('Schleife über alle Zeichen') + row('Zeichen an Stelle i holen') + row('verschieben: <b>3 vorwärts</b>', '', 0, 'diff') + row('hinten anhängen') + '</div>'
  + `<div class="cmp-card" style="left:650px"><div class="m-title">${m('entschluesseln')}</div>`
  + row('Schleife über alle Zeichen', '= gleich', 1) + row('Zeichen an Stelle i holen', '= gleich', 1)
  + `<div class="cmp-row diff"><span>verschieben: ${reveal(2, '<b>nicht 3 zurück, sondern 23 vorwärts</b>', '', 'span')}</span>${reveal(2, '≠ anders', 'cmp-mark neq', 'span')}</div>`
  + row('hinten anhängen', '= gleich', 1) + '</div>'
  + reveal(2, '↺ Folie 3: 3 zurück landet am selben Feld wie 23 vorwärts.', 'back-ref')
  + reveal(3, `<b>Allgemein:</b> vorwärts um <b>26 − Schlüssel</b>.<table class="key-table"><tr><th>Schlüssel</th><td>3</td><td>5</td><td>10</td></tr><tr><th>vorwärts um</th><td>23</td><td>21</td><td>16</td></tr></table>`
    + `<span class="probe">Probe: ${m('jxwhq wdj!')} mit 23 vorwärts → ${m('guten tag!')}</span>`, 'merke general'), 'cmp-slide');

const timeline = [
  ['1–3', 'Vorbereitung', 'Scheibe, Modulo, Buchstaben als Zahlen', ''],
  ['4–6', 'Die drei Lücken', '✎ shift, verschluesseln, entschluesseln', 'gapseg'],
  ['7', 'Gesamtcode testen', 'Online-IDE, Hauptprogramm starten', ''],
  ['8', 'Quiz', 'Abschlussquiz', '']
].map(([tabs, title, sub, cls]) => `<li class="seg ${cls}"><span class="seg-tabs">Reiter ${tabs}</span><b>${title}</b><span class="seg-sub">${sub}</span></li>`).join('');
const linkText = URL_AUFGABE.replace('https://', '').replaceAll('/', '/<wbr>');
const slide9 = slide(9, 'Los geht’s', '<b>Bearbeite</b> Aufgabe 2 Reiter für Reiter.',
  `<ol class="timeline" aria-label="Fahrplan">${timeline}</ol>`
  + `<div class="stones"><b class="stones-title">Drei Stolpersteine</b><ol>`
  + reveal(1, `<span class="sym">1</span><span>${m("'a'")} statt ${m('"a"')}: Ein einzelnes Zeichen steht in einfachen Anführungszeichen.</span>`, '', 'li')
  + reveal(2, `<span class="sym">2</span><span>${m('i < length()')}: Der letzte Index ist eins kleiner als die Länge.</span>`, '', 'li')
  + reveal(3, '<span class="sym">3</span><span>Ergebnis zuweisen, nicht nur berechnen: Sonst bleibt die Variable unverändert.</span>', '', 'li')
  + '</ol></div>'
  + `<div class="resource"><a class="qr-link" href="${URL_AUFGABE}" target="_blank" rel="noopener noreferrer" aria-label="QR-Code: ${URL_AUFGABE}"><img src="${qrDataUri}" alt="QR-Code für ${URL_AUFGABE}" width="200" height="200"></a>`
  + `<a class="resource-link" href="${URL_AUFGABE}" target="_blank" rel="noopener noreferrer">${linkText}</a></div>`, 'go-slide');

const style = await fs.readFile(path.join(directory, 'style.css'), 'utf8');
const scheibe = await fs.readFile(path.join(directory, 'scheibe.js'), 'utf8');
const folien = await fs.readFile(path.join(directory, 'folien.js'), 'utf8');
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cäsar-Verschlüsselung programmieren · Einführung · Inf11 Aufgabe 2</title><style>${baseStyle}\n${style}</style></head><body><div id="shell"><main id="deck">${[slide1, slide2, slide3, slide4, slide5, slide6, slide7, slide8, slide9].join('\n')}\n${navigation}${presenter}<script>\n${scheibe}\n${folien}\n${controls}\n</script></body></html>`;

// Keine der zu ergänzenden Zeilen darf vollständig erscheinen (Lückentext Reiter 4–6 bleibt wertvoll).
const flat = html.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, '');
for (const forbidden of ["letter-'a'", 'letter-97', '(pos+shift)%26', "(char)(neuPos+'a')", 'inti=0', 'i<klartext.length()', 'i<geheimtext.length()', 'klartext.charAt(i)', 'geheimtext.charAt(i)', 'geheimtext=geheimtext+', 'klartext=klartext+', '26-verschiebung', 'shift(next', 'geheimtext+=', 'klartext+=', 'charnext=', 'intneuPos=', 'intpos=']) {
  if (flat.includes(forbidden)) throw new Error('Lückenzeile verraten: ' + forbidden);
}

await fs.mkdir(outputDir, { recursive: true });
const output = path.join(outputDir, 'einfuehrungs-praesentation.html');
await fs.writeFile(output, html);
console.log(output);
