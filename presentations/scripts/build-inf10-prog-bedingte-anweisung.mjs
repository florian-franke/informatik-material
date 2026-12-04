import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const scripts = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scripts, '../..');
const moduleDir = path.join(root, 'presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung');
const manifestPath = path.join(moduleDir, 'presentation.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
execFileSync(process.execPath, [path.join(scripts, 'build-html-presentation.mjs'), manifestPath, '--overwrite'], { stdio: 'inherit' });
const output = path.join(root, manifest.outputHtml);
const css = await fs.readFile(path.join(moduleDir, 'layout.css'), 'utf8');
let html = await fs.readFile(output, 'utf8');
const sketches = [
  [6, 'torzaehler.svg', 'Fußballtor und Anzeigetafel mit je 2 Toren für Heim und Gast'],
  [7, 'weitwurf.svg', 'Zwei Würfe vom selben Abwurfpunkt. Wurf 2 landet weiter entfernt als Wurf 1.'],
];
for (const [slide, file, alt] of sketches) {
  const source = await fs.readFile(path.join(moduleDir, file));
  const start = html.indexOf(`id="folie-${slide}"`);
  const end = html.indexOf('</section>', start);
  if (start === -1 || end === -1) throw new Error(`Folie ${slide} für die Skizze ${file} fehlt.`);
  const sketch = `\n    <img class="task-sketch" src="data:image/svg+xml;base64,${source.toString('base64')}" alt="${alt}">\n`;
  html = html.slice(0, end) + sketch + html.slice(end);
}
// Die Referentenansicht kopiert die Folien ohne id; layout.css spricht sie daher über data-folie an.
const sections = html.match(/ id="folie-\d+"/g) ?? [];
if (sections.length !== manifest.slides.length) throw new Error(`${sections.length} Folien-IDs statt ${manifest.slides.length}.`);
html = html.replace(/ id="folie-(\d+)"/g, ' id="folie-$1" data-folie="$1"');
await fs.writeFile(output, html
  .replace(/<title>[^<]*<\/title>/, '<title>Informatik 10 · Programmierung · Aufgabe 2 · Bedingte Anweisung</title>')
  .replace('</style>', `${css}\n  </style>`), 'utf8');
console.log('Modullayout eingebettet.');
