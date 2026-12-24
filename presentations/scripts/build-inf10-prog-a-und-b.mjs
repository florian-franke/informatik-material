import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Wiederholungen Informatik 10, Programmierung Aufgabe 4 bis 7: je drei Aufgaben zu Teil a und
// zum Projekt Spielstand (Teil b). Aufruf mit der Aufgabennummer, ohne Nummer werden alle erzeugt.
export const DECKS = {
  4: { id: 'inf10-prog-aufgabe-4-for-und-spielstand', titel: 'Aufgabe 4a und 4b · for-Wiederholung und Projekt Spielstand' },
  5: { id: 'inf10-prog-aufgabe-5-string-array', titel: 'Aufgabe 5a und 5b · Das String-Array und Projekt Spielstand' },
  6: { id: 'inf10-prog-aufgabe-6-int-array', titel: 'Aufgabe 6a und 6b · Das int-Array und Projekt Spielstand' },
  7: { id: 'inf10-prog-aufgabe-7-methoden', titel: 'Aufgabe 7a und 7b · Methoden und Projekt Spielstand' },
};
const scripts = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scripts, '../..');

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const numbers = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(DECKS);
  for (const number of numbers) {
    const deck = DECKS[number];
    if (!deck) throw new Error(`Unbekannte Aufgabennummer: ${number}`);
    const moduleDir = path.join(root, 'presentations/modules', deck.id);
    const manifestPath = path.join(moduleDir, 'presentation.json');
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
    execFileSync(process.execPath, [path.join(scripts, 'build-html-presentation.mjs'), manifestPath, '--overwrite'], { stdio: 'inherit' });
    const output = path.join(root, manifest.outputHtml);
    const css = await fs.readFile(path.join(moduleDir, 'layout.css'), 'utf8');
    let html = await fs.readFile(output, 'utf8');
    // Die Referentenansicht kopiert die Folien ohne id; layout.css spricht sie daher über data-folie an.
    const sections = html.match(/ id="folie-\d+"/g) ?? [];
    if (sections.length !== manifest.slides.length) throw new Error(`${sections.length} Folien-IDs statt ${manifest.slides.length}.`);
    html = html.replace(/ id="folie-(\d+)"/g, ' id="folie-$1" data-folie="$1"')
      .replace(/<title>[^<]*<\/title>/, () => `<title>Informatik 10 · Programmierung · ${deck.titel}</title>`)
      .replace('</style>', () => `${css}\n  </style>`);
    await fs.writeFile(output, html, 'utf8');
  }
}
