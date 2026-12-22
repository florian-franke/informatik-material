import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Natur und Technik 5 · Teilchenmodell · Aggregatzustände: erzeugt die Präsentation mit dem
// gemeinsamen Generator und bettet danach das Modullayout und den Seitentitel ein.
const scripts = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scripts, '../..');
const moduleDir = path.join(root, 'presentations/modules/nut5-aggregatzustaende');
const manifestPath = path.join(moduleDir, 'presentation.json');
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
execFileSync(process.execPath, [path.join(scripts, 'build-html-presentation.mjs'), manifestPath, '--overwrite'], { stdio: 'inherit' });
const output = path.join(root, manifest.outputHtml);
const css = await fs.readFile(path.join(moduleDir, 'layout.css'), 'utf8');
const html = await fs.readFile(output, 'utf8');
await fs.writeFile(output, html
  .replace(/<title>[^<]*<\/title>/, '<title>Natur und Technik 5 · Teilchenmodell · Aggregatzustände</title>')
  .replace('</style>', `${css}\n  </style>`), 'utf8');
console.log('Modullayout eingebettet.');
