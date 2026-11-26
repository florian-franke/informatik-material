import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const scripts = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scripts, '../..');
const moduleDir = path.join(root, 'presentations/modules/inf9-aufgabe-8-objektkarte');
const manifestPath = path.join(moduleDir, 'presentation.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
execFileSync(process.execPath, [path.join(scripts, 'build-html-presentation.mjs'), manifestPath, '--overwrite'], { stdio: 'inherit' });
const output = path.join(root, manifest.outputHtml);
const html = await fs.readFile(output, 'utf8');
await fs.writeFile(output, html
  .replace(/<title>[^<]*<\/title>/, '<title>Informatik 9 · Aufgabe 8 · Objektkarten wiederholen</title>'), 'utf8');
console.log('Titel gesetzt.');
