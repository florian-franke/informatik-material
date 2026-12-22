import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Wiederholung Informatik 10, Programmierung Aufgabe 3a und 3b (bedingte Wiederholung mit while,
// Projekt Spielstand). Erzeugt die HTML-Datei über den gemeinsamen Generator und bettet das
// Modullayout ein.
const scripts = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scripts, '../..');
const moduleDir = path.join(root, 'presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung');
const manifestPath = path.join(moduleDir, 'presentation.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
execFileSync(process.execPath, [path.join(scripts, 'build-html-presentation.mjs'), manifestPath, '--overwrite'], { stdio: 'inherit' });
const output = path.join(root, manifest.outputHtml);
const css = await fs.readFile(path.join(moduleDir, 'layout.css'), 'utf8');
let html = await fs.readFile(output, 'utf8');
// Die Referentenansicht kopiert die Folien ohne id; layout.css spricht sie daher über data-folie an.
const sections = html.match(/ id="folie-\d+"/g) ?? [];
if (sections.length !== manifest.slides.length) throw new Error(`${sections.length} Folien-IDs statt ${manifest.slides.length}.`);
html = html.replace(/ id="folie-(\d+)"/g, ' id="folie-$1" data-folie="$1"');
await fs.writeFile(output, html
  .replace(/<title>[^<]*<\/title>/, '<title>Informatik 10 · Programmierung · Aufgabe 3 · Bedingte Wiederholung</title>')
  .replace('</style>', `${css}\n  </style>`), 'utf8');
console.log('Modullayout eingebettet.');
