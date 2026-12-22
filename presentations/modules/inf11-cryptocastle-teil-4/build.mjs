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
replaceOnce("    addEventListener('beforeprint', () => setBrute(TARGET));", "    addEventListener('beforeprint', () => renderConv(slides[1], CONV_TOTAL, false));");
const syncStart = controls.indexOf('      const bruteIndex =');
const syncEnd = controls.indexOf('      counter.value', syncStart);
if (syncStart < 0 || syncEnd < 0) throw new Error('Vorlage geändert: Synchronisation');
controls = controls.slice(0, syncStart) + `      const convStep = current === 1 ? revealed : 0;
      const fresh = updateHash && oldIndex === current && revealed === oldRevealed + 1 && current === 1;
      if (fresh || convStep !== Number(slides[1].dataset.syncedStep ?? -1)) renderConv(slides[1], convStep, fresh);
      slides[1].dataset.syncedStep = convStep;
` + controls.slice(syncEnd);
replaceOnce("      if (slides[index] === bruteSlide) renderBrute(clone, step > 0 ? TARGET : 0);", "      if (index === 1) renderConv(clone, step, false);");
controls = controls.replaceAll("        if (['ArrowRight', 'PageDown', ' '].includes(event.key))", "        if (event.target.closest('button') && [' ', 'Enter'].includes(event.key)) return;\n        if (['ArrowRight', 'PageDown', ' '].includes(event.key))");
replaceOnce("      if (presenterWindow && !presenterWindow.closed) {", "      if (!presenterMode && presenterWindow && !presenterWindow.closed) {");

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const reveal = (step, content, className = '', tag = 'div') => `<${tag} class="reveal-step ${className}" data-step="${step}">${content}</${tag}>`;
const z = (value, base) => `${value}<sub>${base}</sub>`;

const notes = [
  'Quelle: Sicherungsblatt Teil 4, Abschnitte 2 und 3 (je eine Richtung pro Feld); PPTX-Folie 9 (Zahlen umwandeln). Vier Weiter-Schritte, je ein Ergebnis a–d; die Rechenwege zeigt Folie 2. Lösungen: 45₁₀ = 101101₂, 1011010₂ = 90₁₀, 174₁₀ = AE₁₆, 1F4₁₆ = 500₁₀. Typische Fehler: die rechte Stelle als Stelle 1 zählen; den Rest statt des Quotienten als Ziffer notieren; F nicht als 15 werten; falscher Startstellenwert.',
  'Quelle: Sicherungsblatt Teil 4, Abschnitt 2 (Binär/Hex → Dezimal) und Abschnitt 3 mit Merke „Jeder Quotient zählt Bündel“. 27 Weiter-Schritte, nichts läuft automatisch. Schema bei a und c: zuerst die Zahl als Balken, dann der zu große Stellenwert als Balken (passt nicht → Start beim nächstkleineren), danach je Stellenwert der Bündel-Balken im Vergleich mit dem Rest; passt er, folgt ein eigener Klick für den Rest (Bündel wird abgetrennt). a) 45₁₀ → Binär, 13 Klicks: Balken 45; 64 passt nicht → Start bei 32; 45 : 32 = 1, Rest 13; 13 : 16 = 0; 13 : 8 = 1, Rest 5; 5 : 4 = 1, Rest 1; 1 : 2 = 0; 1 : 1 = 1, Rest 0; Ablesen 101101₂. Die abgetrennten Bündel 32 + 8 + 4 + 1 ergeben wieder die 45 Einheiten. b) 1011010₂ → Dezimal, 4 Klicks: Stellenwerte von rechts, Produkte, Summe 64 + 16 + 8 + 2, Ergebnis 90₁₀. c) 174₁₀ → Hex, 7 Klicks: Balken 174; 256 passt nicht → Start bei 16; 174 : 16 = 10 (zehn Bündel nummeriert) → A; Rest 174 − 10 · 16 = 14; 14 : 1 = 14 → E; Rest 0; Ergebnis AE₁₆. d) 1F4₁₆ → Dezimal, 3 Klicks: Stellenwerte und F = 15, Produkte 256 / 240 / 4, Summe 500₁₀. Fehlvorstellungen: „Der Rest wird zur Ziffer“ (der Quotient ist die Ziffer) und „Die rechte Stelle hat die Nummer 1“. Das Verfahren „fortgesetzt durch 2 teilen, Reste von unten lesen“ (Korrektur zu PPTX-Folie 11) nutzt das Sicherungsblatt nicht.',
  'Quelle: Sicherungsblatt Teil 4, Abschnitt 1 (Stellenwerttafel, Merke „So entsteht der Zahlenwert“); PPTX-Folie 9 fragt nach der Wertigkeit der 0. und 1. Stelle, die dritte Frage wiederholt irrtümlich Stelle 1 (gemeint ist Stelle 2). Vier Weiter-Schritte: Binärzeile, Hexadezimalzeile, Begründung Binär mit Bündelgrafik, Begründung Hexadezimal mit A–F. Typische Fehler: Stelle 0 mit b¹ beginnen; 16² = 32 rechnen; die Ziffer 10 als zwei Zeichen schreiben.',
  'Nach PPTX-Folie 10, mit eigener Zahl und als Aufgabe mit fehlerhafter Lösung. Drei Weiter-Schritte: Fehler benennen (markierte Exponenten), Stellenwerttafel mit Stelle 1 und Stelle 0, richtige Rechnung 35₁₀. Die Originalfolie enthält selbst einen Rechenfehler: 1 · 16² + 1 · 16¹ wären 272, nicht 256. Diesen Fehler nicht auf der Folie zeigen. Fehlvorstellung: „Die rechte Stelle hat die Nummer 1“.',
  'Nach PPTX-Folie 11, mit eigener Zahl und eingebettet in die Aufgabe, 58₁₀ in eine Hexadezimalzahl umzuwandeln. Drei Weiter-Schritte: Fehler benennen (markierter Satz), Rechentabelle wie im Sicherungsblatt (58 : 16 = 3 Rest 10 → Ziffer 3; 10 : 1 = 10 → Ziffer A), Ergebnis 3A₁₆ mit Probe; A3₁₆ wäre 163₁₀. Die Originalfolie rechnet „256/20 = 12 R16“ und liest Reste von unten nach oben – ein anderes Verfahren als das Sicherungsblatt; nicht auf der Folie zeigen. Fehlvorstellung: „Beim Teilen durch Stellenwerte wird der Rest zur Ziffer“.',
  'Quelle: Sicherungsblatt Teil 4, Abschnitt 4 (Viererblöcke, 16 = 2⁴). Vier Weiter-Schritte: von rechts gruppieren mit ergänzter Null, Blockwerte 6 und E, 2D₁₆ → 0010 1101 → 101101₂ (Rückbezug auf Aufgabe 1a: 45₁₀), Begründung. Probe über Dezimal: 1101110₂ = 64 + 32 + 8 + 4 + 2 = 110 = 6 · 16 + 14. Typischer Fehler: von links gruppieren, 1101 | 110 → D6₁₆ = 214₁₀ statt 110₁₀. Führende Nullen dürfen beim Zurückwandeln stehen bleiben; sie ändern den Wert nicht.'
];
const slide = (n, title, question, content, extra = '') => `<section class="slide question-slide ${extra}" id="folie-${n}" data-notes="${esc(notes[n - 1])}" aria-label="${n} ${title}"><header>${n} ${title}</header><p class="prompt">${question}</p>${content}</section>`;

// Folie 1: vier Umrechnungen.
const card = (k, label, from, to, step) => `<div class="conv-card card-${k}"><div class="card-label"><span class="card-key">${k}</span>${label}</div><div class="card-row"><span class="src-box">${from}</span><span class="card-arrow">→</span><span class="res-slot">${reveal(step, to, 'res-box', 'span')}</span></div></div>`;
const slide1 = slide(1, 'Zahlen umrechnen', '<b>Wandle</b> die Zahlen in das angegebene Zahlensystem <b>um</b>. Notiere den Rechenweg.',
  card('a', 'Dezimal → Binär', z(45, 10), z(101101, 2), 1)
  + card('b', 'Binär → Dezimal', z(1011010, 2), z(90, 10), 2)
  + card('c', 'Dezimal → Hexadezimal', z(174, 10), z('AE', 16), 3)
  + card('d', 'Hexadezimal → Dezimal', z('1F4', 16), z(500, 10), 4), 'cards-slide');

// Folie 2: Rechenwege, vollständig per Skript gezeichnet (animation.js).
const slide2 = slide(2, 'Rechenwege Schritt für Schritt', '<b>Erkläre</b> die Rechenwege aus Aufgabe 1 Schritt für Schritt.',
  `<div class="conv-stage" aria-live="polite"></div><span class="reveal-step step-marker" data-step="27" aria-hidden="true"></span>`, 'conv-slide');

// Folie 3: Stellenwerttafel.
const SUP = ['⁰', '¹', '²', '³'];
const pvRow = (name, base, step) => `<tr><th>${name}</th>${[3, 2, 1, 0].map(k => `<td>${reveal(step, `${base}${SUP[k]} = <b>${base ** k}</b>`, '', 'span')}</td>`).join('')}</tr>`;
const units = (count, x, y, size, pitch, cls) => Array.from({ length: count }, (_, i) => `<rect class="${cls}" x="${x + i * pitch}" y="${y}" width="${size}" height="${size}" rx="2"/>`).join('');
const arrow = (x, y) => `<path class="bundle-arrow" d="M${x} ${y} h46 m-12 -9 l12 9 l-12 9"/>`;
const binBundle = `<svg class="pv-graphic" viewBox="0 0 520 70" width="520" height="70" aria-label="Zwei Einer ergeben einen Zweier">${units(2, 4, 16, 34, 40, 'unit-one')}${arrow(98, 33)}<rect class="unit-bundle" x="166" y="16" width="74" height="34" rx="3"/><text class="bundle-num" x="203" y="41" text-anchor="middle">2</text><text class="bundle-text" x="258" y="41">2 Einer = 1 Zweier</text></svg>`;
const hexBundle = `<svg class="pv-graphic" viewBox="0 0 520 70" width="520" height="70" aria-label="Sechzehn Einer ergeben einen Sechzehner">${units(16, 4, 22, 15, 17, 'unit-one')}${arrow(290, 30)}<rect class="unit-bundle" x="352" y="13" width="60" height="34" rx="3"/><text class="bundle-num" x="382" y="38" text-anchor="middle">16</text><text class="bundle-text" x="4" y="66">16 Einer = 1 Sechzehner</text></svg>`;
const hexDigits = `<div class="hex-digits">${[...'0123456789ABCDEF'].map((d, i) => `<span class="${i > 9 ? 'hx-letter' : ''}">${d}</span>`).join('')}</div>`;
const slide3 = slide(3, 'Das Stellenwertprinzip', '<b>Nenne</b> die Stellenwerte der Stellen 0 bis 3 im Binär- und im Hexadezimalsystem. <b>Begründe</b>, warum das Binärsystem zwei und das Hexadezimalsystem sechzehn Ziffern braucht.',
  `<table class="pv-table"><thead><tr><th></th><th>Stelle 3</th><th>Stelle 2</th><th>Stelle 1</th><th>Stelle 0</th></tr></thead><tbody>${pvRow('Binär (Basis 2)', 2, 1)}${pvRow('Hexadezimal (Basis 16)', 16, 2)}</tbody></table>`
  + reveal(3, `<p><b>b Einheiten</b> einer Stelle ergeben <b>eine Einheit</b> der nächsten Stelle links. Eine Stelle braucht deshalb nur die Ziffern 0 bis b − 1.<br>Binär: <b>0 und 1</b>.</p>${binBundle}`, 'pv-expl pv-expl-bin')
  + reveal(4, `<p>Hexadezimal: Ziffernwerte <b>0 bis 15</b>. Jede Stelle braucht ein einzelnes Zeichen, deshalb stehen <b>A–F für 10–15</b>.</p>${hexDigits}${hexBundle}`, 'pv-expl pv-expl-hex'), 'pv-slide');

// Folien 4 und 5: je eine fehlerhafte Lösung zu einer Aufgabe.
const fixTask = text => `<div class="fix-task"><b>Aufgabe:</b> ${text}</div>`;
const slide4 = slide(4, 'Fehler finden: Hexadezimal → Dezimal', '<b>Korrigiere</b> die Lösung. <b>Begründe</b> den Fehler.',
  fixTask(`Wandle ${z(23, 16)} in eine Dezimalzahl um.`)
  + `<div class="bubble fix-bubble"><span class="bubble-key">?</span>„${z(23, 16)} = 2 · 16<span class="err">²</span> + 3 · 16<span class="err">¹</span> = 512 + 48 = ${z(560, 10)}“</div>`
  + reveal(1, '<b>Fehler:</b> Die rechte Stelle hat die Nummer 0, nicht 1. Die Exponenten sind um eins zu groß.', 'fix-box fix-wrong fix-first')
  + reveal(2, `<table class="fix-table"><tr><th></th><th>Stelle 1</th><th>Stelle 0</th></tr><tr><th>Stellenwert</th><td>16¹ = 16</td><td>16⁰ = 1</td></tr><tr><th>Ziffer</th><td class="src">2</td><td class="src">3</td></tr><tr><th>Beitrag</th><td>2 · 16 = 32</td><td>3 · 1 = 3</td></tr></table>`, 'fix-side')
  + reveal(3, `<b>Richtig:</b> 2 · 16¹ + 3 · 16⁰ = 32 + 3 = <span class="res-chip">${z(35, 10)}</span>`, 'fix-box fix-right fix-second'), 'fix-slide');
const slide5 = slide(5, 'Fehler finden: Dezimal → Hexadezimal', '<b>Korrigiere</b> die Lösung. <b>Begründe</b> den Fehler.',
  fixTask(`Wandle ${z(58, 10)} in eine Hexadezimalzahl um.`)
  + `<div class="bubble fix-bubble"><span class="bubble-key">?</span>„Ich rechne 58 : 16 = 3 Rest 10. <span class="err">Der Rest ist die erste Ziffer</span>, also ${z(58, 10)} = ${z('A3', 16)}.“</div>`
  + reveal(1, '<b>Fehler:</b> Der Quotient 3 ist die Ziffer der 16er-Stelle. Der Rest 10 wird auf die Einerstelle verteilt.', 'fix-box fix-wrong fix-first')
  + reveal(2, '<table class="fix-table"><tr><th>Stellenwert</th><th>Division</th><th>Rest</th><th>Ziffer</th></tr><tr><td>16¹ = 16</td><td>58 : 16 = <b>3</b></td><td>10</td><td class="res">3</td></tr><tr><td>16⁰ = 1</td><td>10 : 1 = <b>10</b></td><td>0</td><td class="res">A</td></tr></table>', 'fix-side')
  + reveal(3, `<b>Richtig:</b> ${z(58, 10)} = <span class="res-chip">${z('3A', 16)}</span><br><small>Probe: 3 · 16 + 10 = 58. ${z('A3', 16)} wäre ${z(163, 10)}.</small>`, 'fix-box fix-right fix-second'), 'fix-slide');

// Folie 6: Viererblöcke.
const bitCells = (bits, padded = 0) => [...bits].map((b, i) => `<span class="bit${i < padded ? ' pad' : ''}">${b}</span>`).join('');
const weights = '<span class="weights"><span>8</span><span>4</span><span>2</span><span>1</span></span>';
const block = (bits, padded, value) => `<span class="block"><span class="block-bits">${bitCells(bits, padded)}</span>${reveal(2, weights, 'block-weights', 'span')}${reveal(2, value, 'block-value', 'span')}</span>`;
const slide6 = slide(6, 'Viererblöcke', `<b>Wandle</b> ${z(1101110, 2)} direkt in Hexadezimal und ${z('2D', 16)} direkt in Binär <b>um</b>. <b>Begründe</b>, warum ein Viererblock genau einer Hexziffer entspricht.`,
  `<div class="vb-label vb-label-1">${z(1101110, 2)} → Hexadezimal</div>`
  + reveal(1, `${block('0110', 1, '6')}<span class="block-sep">|</span>${block('1110', 0, '14 → E')}<span class="pad-note">von rechts gruppiert, links eine <b>0</b> ergänzt</span>`, 'vb-row vb-row-1')
  + reveal(2, `= <span class="res-chip">${z('6E', 16)}</span>`, 'vb-result vb-result-1')
  + `<div class="vb-label vb-label-2">${z('2D', 16)} → Binär</div>`
  + reveal(3, `<span class="hexcol"><span class="hexdigit">2</span><span class="down">↓</span><span class="block-bits">${bitCells('0010', 2)}</span></span><span class="hexcol"><span class="hexdigit">D <small>= 13 = 8 + 4 + 1</small></span><span class="down">↓</span><span class="block-bits">${bitCells('1101')}</span></span><span class="vb-result-2"><span>= <span class="res-chip">${z(101101, 2)}</span></span><small>führende Nullen entfallen<br>(= ${z(45, 10)} aus Aufgabe 1a)</small></span>`, 'vb-row vb-row-2')
  + reveal(4, '<b>Begründung:</b> 16 = 2⁴. Vier Bits mit den Gewichten 8, 4, 2, 1 ergeben die Werte 0 bis 15 – genau den Umfang einer Hexziffer.', 'merke-box'), 'blocks-slide');

const style = await fs.readFile(path.join(directory, 'style.css'), 'utf8');
const animation = await fs.readFile(path.join(directory, 'animation.js'), 'utf8');
const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zahlensysteme · Inf11 Cryptocastle Skript 4</title><style>${baseStyle}\n${style}</style></head><body><div id="shell"><main id="deck">${[slide1, slide2, slide3, slide4, slide5, slide6].join('\n')}\n${navigation}${presenter}<script>\n${animation}\n${controls}\n</script></body></html>`;
const output = path.join(wdh, 'Inf11-Cryptocastle-Skript-4-Zahlensysteme.html');
await fs.writeFile(output, html);
console.log(output);
