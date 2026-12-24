import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderDataFlow } from './data-flow-diagram.mjs';
import { renderStruktogram, renderCodeStruktogram, codeStruktogramStyles, codeStruktogramLoopStyles, codeStruktogramForStyles } from './struktogram.mjs';
import { renderRelationships, renderRecursiveRelationship, relationshipStyles } from './relationship-diagram.mjs';
import { renderParticleMixing, shiftSteps, particleMixingStyles, particleMixingScript } from './particle-mixing.mjs';
import { renderTrains, trainStyles } from './array-train.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(scriptDir, '../..');
const positionalArgs = process.argv.slice(2).filter(arg => arg !== '--overwrite');
const manifestPath = path.resolve(positionalArgs[0] ?? path.join(workspaceDir, 'presentations/modules/inf10-datenbanken/presentation.json'));
const manifestDir = path.dirname(manifestPath);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
if (manifest.outputHtml !== undefined &&
    (typeof manifest.outputHtml !== 'string' || !manifest.outputHtml.trim() || path.isAbsolute(manifest.outputHtml))) {
  throw new Error('outputHtml muss ein relativer Pfad im Arbeitsbereich sein');
}
const defaultOutput = manifest.outputHtml
  ? path.resolve(workspaceDir, manifest.outputHtml)
  : path.join(workspaceDir, 'presentations/output', `${manifest.id}.html`);
const outputPath = path.resolve(positionalArgs[1] ?? defaultOutput);

if (!/^[a-z0-9][a-z0-9-]*$/.test(manifest.id)) throw new Error('Ungültige Modul-ID');
if (!outputPath.startsWith(workspaceDir + path.sep) || path.extname(outputPath).toLowerCase() !== '.html') {
  throw new Error('Die HTML-Ausgabe muss im Arbeitsbereich liegen');
}
if (!Array.isArray(manifest.slides) || manifest.slides.length === 0) throw new Error('Keine Folien definiert');
if (manifest.solutionReveal !== undefined && !['all-at-once', 'step-by-step'].includes(manifest.solutionReveal)) {
  throw new Error('solutionReveal muss all-at-once oder step-by-step sein');
}
const stepwiseSolutions = manifest.solutionReveal === 'step-by-step';
const solutionStep = step => stepwiseSolutions ? ` class="reveal-step" data-step="${step}"` : '';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

// Optional (manifest.inlineCode: true): `…` in Frage, Einleitung, Stichpunkten und
// Hinweisen erscheint als Code. Ohne das Merkmal bleibt jeder Text unverändert.
const richText = value => manifest.inlineCode
  ? String(value).split(/(`[^`]+`)/).map(part => /^`[^`]+`$/.test(part)
    ? `<code class="inline-code">${escapeHtml(part.slice(1, -1))}</code>` : escapeHtml(part)).join('')
  : escapeHtml(value);

// Java-Hervorhebung für context/solution.kind "code" und codeColumns in Ausfülltabellen.
const javaKeywords = new Set(['int', 'double', 'String', 'boolean', 'true', 'false', 'if', 'else', 'while', 'for', 'new', 'void', 'return']);
function highlightJava(line) {
  return String(line).split(/("(?:[^"\\]|\\.)*"|\/\/.*$|\b[A-Za-z_]\w*(?:\.\w+)*\b|\b\d+(?:\.\d+)?\b)/).map((part, index) => {
    if (index % 2 === 0) return escapeHtml(part);
    if (part.startsWith('"')) return `<span class="java-string">${escapeHtml(part)}</span>`;
    if (part.startsWith('//')) return `<span class="java-comment">${escapeHtml(part)}</span>`;
    if (/^\d/.test(part)) return `<span class="java-number">${escapeHtml(part)}</span>`;
    if (javaKeywords.has(part)) return `<span class="java-keyword">${escapeHtml(part)}</span>`;
    if (part === 'System.out.println') return `<span class="java-builtin">${escapeHtml(part)}</span>`;
    return escapeHtml(part);
  }).join('');
}
const validCodeLines = lines => Array.isArray(lines) && lines.length > 0 && lines.every(line => typeof line === 'string' && line.trim());
// Optional (solution.kind "code-fill"): Eine Zeile des Code-Kontexts darf eine Teileliste sein,
// Java-Text als Zeichenkette und { answer } für eine Lücke. Mindestens eine Zeile hat eine Lücke.
const isCodeGap = part => Boolean(part) && typeof part === 'object' && typeof part.answer === 'string' && part.answer.trim() !== '';
const validCodeFillLines = lines => Array.isArray(lines) && lines.length > 0 && lines.some(Array.isArray) &&
  lines.every(line => (typeof line === 'string' && line.trim()) || (Array.isArray(line) && line.length > 0 &&
    line.every(part => typeof part === 'string' || isCodeGap(part)) && line.some(isCodeGap)));

const resources = new Map();
const websiteRoot = path.resolve(workspaceDir, '../unterricht');
for (const [id, resource] of Object.entries(manifest.resources ?? {})) {
  const url = new URL(resource.url);
  if (url.protocol !== 'https:') throw new Error(`HTTPS-Adresse erforderlich: ${id}`);
  const qrPath = path.resolve(manifestDir, resource.qr ?? '');
  if (!qrPath.startsWith(workspaceDir + path.sep)) throw new Error(`QR-Datei außerhalb des Arbeitsbereichs: ${id}`);
  const extension = path.extname(qrPath).toLowerCase();
  const type = extension === '.svg' ? 'image/svg+xml' : extension === '.png' ? 'image/png' : null;
  if (!type) throw new Error(`QR-Datei muss SVG oder PNG sein: ${id}`);
  if (resource.websitePath) {
    const websiteFile = path.resolve(websiteRoot, resource.websitePath);
    if (!websiteFile.startsWith(websiteRoot + path.sep)) throw new Error(`Website-Pfad außerhalb des Repositories: ${id}`);
    await fs.access(websiteFile);
  }
  const qrData = (await fs.readFile(qrPath)).toString('base64');
  resources.set(id, { ...resource, qrSrc: `data:${type};base64,${qrData}` });
}

function renderResource(id, placement, single) {
  const resource = resources.get(id);
  if (!resource) throw new Error(`Unbekannte Ressource: ${id}`);
  const displayUrl = resource.displayUrl ?? resource.url;
  const longLink = displayUrl.length > 38;
  const size = single ? (longLink ? 24 : displayUrl.length > 18 ? 44 : 61) : displayUrl.length > 34 ? 43 : 55;
  const linkStyle = longLink ? ' style="white-space:normal;overflow-wrap:anywhere;line-height:1.15"' : '';
  const code = resource.teacherCode
    ? `<p class="code reveal-step" data-step="1"><span class="code-label">${escapeHtml(resource.codeLabel ?? 'Lehrercode')}:</span> <strong class="code-value">${escapeHtml(resource.teacherCode)}</strong></p>`
    : '';
  return `<div class="resource ${single ? 'single' : placement}" style="--link-size:${size}px">
    <a class="resource-link" href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer"${linkStyle}>${escapeHtml(displayUrl)}</a>
    ${code}
    <a class="qr-link" href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer" aria-label="QR-Code: ${escapeHtml(resource.url)}">
      <img src="${resource.qrSrc}" alt="QR-Code für ${escapeHtml(resource.url)}">
    </a>
  </div>`;
}

async function embedVisual(relativePath, slideNumber) {
  if (typeof relativePath !== 'string') throw new Error(`Folie ${slideNumber}: Bildpfad fehlt`);
  const imagePath = path.resolve(manifestDir, relativePath);
  if (!imagePath.startsWith(manifestDir + path.sep)) throw new Error(`Folie ${slideNumber}: Bild außerhalb des Modulordners`);
  const type = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' }[path.extname(imagePath).toLowerCase()];
  if (!type) throw new Error(`Folie ${slideNumber}: PNG, JPEG, WebP oder SVG erforderlich`);
  return `data:${type};base64,${(await fs.readFile(imagePath)).toString('base64')}`;
}

const nonEmptyText = value => typeof value === 'string' && value.trim();

// Optional (context.kind "images"): ein oder zwei Bilder nebeneinander, sofort sichtbar.
async function renderImageContext(context, slideNumber) {
  if (!Array.isArray(context.images) || ![1, 2].includes(context.images.length) ||
      !context.images.every(item => nonEmptyText(item?.image) && nonEmptyText(item.alt) &&
        (item.caption === undefined || nonEmptyText(item.caption)))) {
    throw new Error(`Folie ${slideNumber}: Ein oder zwei Bilder mit Alternativtext erforderlich`);
  }
  const figures = await Promise.all(context.images.map(async item =>
    `<figure class="image-context-item"><img src="${await embedVisual(item.image, slideNumber)}" alt="${escapeHtml(item.alt)}">${item.caption === undefined ? '' : `<figcaption>${escapeHtml(item.caption)}</figcaption>`}</figure>`));
  return `<div class="image-context" style="--image-count: ${context.images.length}">${figures.join('')}</div>`;
}

// Optional (solution.kind "columns"): zuerst alle Spaltenüberschriften gemeinsam, danach jede
// Spalte mit Bild und Text einzeln; optional caption (mit der ersten Spalte) und note zuletzt.
// Noch verborgene Spalten halten ihren Platz frei.
async function renderColumnSolution(solution, slideNumber) {
  if (!Array.isArray(solution.columns) || solution.columns.length < 2 || solution.columns.length > 4 ||
      !solution.columns.every(column => nonEmptyText(column?.label) && nonEmptyText(column.image) &&
        nonEmptyText(column.alt) && nonEmptyText(column.text)) ||
      (solution.caption !== undefined && !nonEmptyText(solution.caption)) ||
      (solution.note !== undefined && !nonEmptyText(solution.note))) {
    throw new Error(`Folie ${slideNumber}: Spalten mit Überschrift, Bild und Text erforderlich`);
  }
  const step = value => stepwiseSolutions ? value : 1;
  const columns = await Promise.all(solution.columns.map(async (column, columnIndex) =>
    `<div class="solution-column"><p class="solution-column-label reveal-step" data-step="1">${richText(column.label)}</p><div class="solution-column-body reveal-step" data-step="${step(columnIndex + 2)}"><img src="${await embedVisual(column.image, slideNumber)}" alt="${escapeHtml(column.alt)}"><p>${richText(column.text)}</p></div></div>`));
  const caption = solution.caption === undefined ? ''
    : `<p class="solution-columns-caption reveal-step" data-step="${step(2)}">${richText(solution.caption)}</p>`;
  const note = solution.note === undefined ? ''
    : `<p class="solution-columns-note reveal-step" data-step="${step(solution.columns.length + 2)}">${richText(solution.note)}</p>`;
  return `<div class="solution-columns" style="--column-count: ${solution.columns.length}">${columns.join('')}</div>${caption}${note}`;
}

// Optional (slide.leadMarks): Textstellen der Einleitung werden mit dem genannten Lösungsschritt
// markiert. Jede Angabe { text, step } markiert alle Vorkommen von text.
function renderLead(slide, slideNumber) {
  if (slide.leadMarks === undefined) return richText(slide.lead);
  if (!Array.isArray(slide.leadMarks) || !slide.leadMarks.length || !slide.leadMarks.every(mark =>
    nonEmptyText(mark?.text) && Number.isInteger(mark.step) && mark.step >= 1 && slide.lead.includes(mark.text))) {
    throw new Error(`Folie ${slideNumber}: Markierungen benötigen Text aus der Einleitung und einen Schritt`);
  }
  const steps = new Map(slide.leadMarks.map(mark => [mark.text, stepwiseSolutions ? mark.step : 1]));
  const pattern = new RegExp(`(${slide.leadMarks.map(mark => mark.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  return slide.lead.split(pattern).map((part, partIndex) => partIndex % 2
    ? `<span class="lead-mark">${richText(part)}<span class="lead-mark-bg reveal-step" data-step="${steps.get(part)}" aria-hidden="true"></span></span>`
    : richText(part)).join('');
}

// Tabellenschemata nebeneinander: als Aufgabenkontext (mit einzeln
// aufdeckbaren Bewertungen) oder als Lösung mit mehreren Möglichkeiten.
function renderSchemaCards(schemas, slideNumber, { verdicts = false, stepCards = false } = {}) {
  if (!Array.isArray(schemas) || schemas.length < 1 || schemas.length > 3 ||
      !schemas.every(schema => (schema.title === undefined || nonEmptyText(schema.title)) &&
        Array.isArray(schema.tables) && schema.tables.length > 0 &&
        schema.tables.every(table => nonEmptyText(table.name) && Array.isArray(table.columns) && table.columns.length > 0 &&
          table.columns.every(column => nonEmptyText(column.name) && nonEmptyText(column.type))) &&
        (!verdicts || (nonEmptyText(schema.verdict) && typeof schema.correct === 'boolean')))) {
    throw new Error(`Folie ${slideNumber}: Ungültige Tabellenschemata`);
  }
  const cards = schemas.map((schema, index) => {
    const tables = schema.tables.map(table =>
      `<pre class="schema-block"><code>${escapeHtml(table.name)} (\n${table.columns.map(column => `  ${escapeHtml(column.name)}: ${escapeHtml(column.type)}`).join('\n')}\n)</code></pre>`
    ).join('');
    const step = stepwiseSolutions ? index + 1 : 1;
    const verdict = verdicts
      ? `<p class="schema-verdict ${schema.correct ? 'correct' : 'incorrect'} reveal-step" data-step="${step}">${escapeHtml(schema.verdict)}</p>`
      : '';
    const cardStep = stepCards && stepwiseSolutions ? ` reveal-step" data-step="${step}` : '';
    return `<div class="schema-card${cardStep}">${schema.title ? `<h3>${escapeHtml(schema.title)}</h3>` : ''}${tables}${verdict}</div>`;
  }).join('');
  return `<div class="schema-cards" style="--schema-count:${schemas.length};--schema-font:${schemas.length === 3 ? 18 : 24}px">${cards}</div>`;
}

function schemaNote(solution, stepCount, slideNumber) {
  if (solution.note === undefined) return '';
  if (!nonEmptyText(solution.note)) throw new Error(`Folie ${slideNumber}: Ungültiger Hinweis`);
  return `<p class="schema-cards-note reveal-step" data-step="${stepwiseSolutions ? stepCount + 1 : 1}">${escapeHtml(solution.note)}</p>`;
}

function renderQuestionSolution(solution, slideNumber) {
  if (solution.kind === 'relationships') return renderRelationships(solution, slideNumber);
  if (solution.kind === 'schemas') {
    return renderSchemaCards(solution.schemas, slideNumber, { stepCards: true }) +
      schemaNote(solution, solution.schemas.length, slideNumber);
  }
  if (solution.kind === 'cards') return renderCardSolution(solution, slideNumber);
  if (solution.kind === 'table') return renderSourceTables({ tables: [solution], fitContent: solution.fitContent }, slideNumber);
  // notation "java": Schreibweise der Sicherungsblätter, einzeln aufgedeckt, danach optional note.
  if (solution.kind === 'struktogram' && solution.notation === 'java') {
    const { html, lastStep } = renderCodeStruktogram(solution.nodes, slideNumber, {
      label: 'Lösung als Struktogramm', ...(stepwiseSolutions ? { firstStep: 1 } : {}),
    });
    if (solution.note !== undefined && !nonEmptyText(solution.note)) throw new Error(`Folie ${slideNumber}: Ungültiger Hinweis`);
    return html + (solution.note === undefined ? ''
      : `<p class="struktogram-note reveal-step" data-step="${stepwiseSolutions ? lastStep + 1 : 1}">${richText(solution.note)}</p>`);
  }
  if (solution.kind === 'struktogram') return renderStruktogram(solution.nodes, slideNumber);
  if (solution.kind === 'data-flow') {
    if (typeof solution.term !== 'string' || !solution.term.trim()) {
      throw new Error(`Folie ${slideNumber}: Termdarstellung erforderlich`);
    }
    return `${renderDataFlow(solution, slideNumber, 'solution')}<pre class="dfd-term"><code>${escapeHtml(solution.term)}</code></pre>`;
  }
  // Stichpunkte sind Zeichenketten oder { text, highlightLine } (Markierung im Code-Kontext).
  if (solution.kind === 'bullets' && Array.isArray(solution.items) &&
      solution.items.length > 0 && solution.items.every(item => (typeof item === 'string' && item.trim()) ||
        (item && typeof item.text === 'string' && item.text.trim() && Number.isInteger(item.highlightLine)))) {
    return `<ul>${solution.items.map((item, index) => `<li${solutionStep(index + 1)}>${richText(typeof item === 'string' ? item : item.text)}</li>`).join('')}</ul>`;
  }
  if (solution.kind === 'code' && solution.language === 'java' && validCodeLines(solution.lines)) {
    const lines = solution.lines.map((line, index) =>
      `<span class="code-line${stepwiseSolutions ? ' reveal-step' : ''}"${stepwiseSolutions ? ` data-step="${index + 1}"` : ''}>${highlightJava(line)}</span>`).join('');
    const note = solution.note === undefined ? ''
      : `<p class="code-note${stepwiseSolutions ? ' reveal-step' : ''}"${stepwiseSolutions ? ` data-step="${solution.lines.length + 1}"` : ''}>${richText(solution.note)}</p>`;
    return `<pre class="code-solution"><code>${lines}</code></pre>${note}`;
  }
  if (solution.kind === 'class-diagram' &&
      ['left', 'right', 'leftMultiplicity', 'rightMultiplicity'].every(key => typeof solution[key] === 'string' && solution[key].trim())) {
    return `<div class="class-diagram" role="img" aria-label="${escapeHtml(solution.left)} ${escapeHtml(solution.leftMultiplicity)} zu ${escapeHtml(solution.right)} ${escapeHtml(solution.rightMultiplicity)}">
      <div class="class-box">${escapeHtml(solution.left)}</div>
      <div class="class-relation"><span>${escapeHtml(solution.leftMultiplicity)}</span><span>${escapeHtml(solution.rightMultiplicity)}</span></div>
      <div class="class-box">${escapeHtml(solution.right)}</div>
    </div>`;
  }
  if (solution.kind === 'schema' && typeof solution.name === 'string' && solution.name.trim() &&
      Array.isArray(solution.columns) && solution.columns.length > 0 &&
      solution.columns.every(column => typeof column.name === 'string' && column.name.trim() &&
        typeof column.type === 'string' && column.type.trim())) {
    const columns = solution.columns.map(column =>
      `  ${escapeHtml(column.name)}: ${escapeHtml(column.type)}`
    ).join('\n');
    const note = solution.note ? `<p class="schema-note">${escapeHtml(solution.note)}</p>` : '';
    return `<pre class="schema-code"><code>${escapeHtml(solution.name)} (\n${columns}\n)</code></pre>${note}`;
  }
  if (solution.kind === 'sql' && Array.isArray(solution.lines) && solution.lines.length > 0 &&
      solution.lines.every(line => typeof line === 'string' && line.trim())) {
    const note = solution.note ? `<p class="sql-note${stepwiseSolutions ? ' reveal-step' : ''}"${stepwiseSolutions ? ` data-step="${solution.lines.length + 1}"` : ''}>${escapeHtml(solution.note)}</p>` : '';
    const lines = solution.lines.map((line, index) => stepwiseSolutions
      ? `<span${solutionStep(index + 1)}>${escapeHtml(line)}</span>` : escapeHtml(line));
    return `<pre class="sql-code"><code>${lines.join('\n')}</code></pre>${note}`;
  }
  if (solution.kind === 'tree-diagram' && Array.isArray(solution.nodes) && Array.isArray(solution.edges)) {
    const nodes = new Map(solution.nodes.map(node => [node.id, node]));
    if (nodes.size !== solution.nodes.length || !solution.nodes.every(node =>
        typeof node.id === 'string' && typeof node.label === 'string' &&
        ['decision', 'leaf'].includes(node.type) &&
        [node.x, node.y, node.width].every(Number.isFinite)) ||
        !solution.edges.every(edge => nodes.has(edge.from) && nodes.has(edge.to) &&
          typeof edge.label === 'string' && [edge.labelX, edge.labelY].every(Number.isFinite))) {
      throw new Error(`Folie ${slideNumber}: Ungültiges Baumdiagramm`);
    }
    const edges = solution.edges.map(edge => {
      const from = nodes.get(edge.from);
      const to = nodes.get(edge.to);
      return `<line x1="${from.x}" y1="${from.y + 25}" x2="${to.x}" y2="${to.y - 25}"/><text class="edge-label" x="${edge.labelX}" y="${edge.labelY}">${escapeHtml(edge.label)}</text>`;
    }).join('');
    const boxes = solution.nodes.map(node =>
      `<g class="${node.type}"><rect x="${node.x - node.width / 2}" y="${node.y - 25}" width="${node.width}" height="50" rx="7"/><text x="${node.x}" y="${node.y + 8}">${escapeHtml(node.label)}</text></g>`
    ).join('');
    return `<svg class="fish-tree-svg" viewBox="0 0 1104 360" role="img" aria-label="Vollständiger Entscheidungsbaum für die neun Trainingsfische">${edges}${boxes}</svg>`;
  }
  throw new Error(`Folie ${slideNumber}: Ungültige Lösung`);
}

function renderFillTable(context, solution, slideNumber) {
  if (!Array.isArray(context.headers) || context.headers.length < 2 ||
      !Array.isArray(context.rows) || context.rows.length === 0 ||
      !context.rows.every(row => Array.isArray(row) && row.length === context.headers.length) ||
      solution.kind !== 'table-fill') {
    throw new Error(`Folie ${slideNumber}: Ungültige Ausfülltabelle`);
  }
  // Optional: codeColumns setzt Spalten als Java-Code; revealByRow deckt alle Lücken einer Zeile gemeinsam auf.
  const codeColumns = context.codeColumns ?? [];
  if (!Array.isArray(codeColumns) || !codeColumns.every(column => Number.isInteger(column) && column >= 0 && column < context.headers.length) ||
      (context.revealByRow !== undefined && typeof context.revealByRow !== 'boolean')) {
    throw new Error(`Folie ${slideNumber}: Ungültige Angaben zu codeColumns oder revealByRow`);
  }
  let answerStep = 0;
  let rowStep = null;
  const cell = (item, column) => {
    if (typeof item === 'string') {
      return codeColumns.includes(column) ? `<td class="code-cell"><code>${highlightJava(item)}</code></td>` : `<td>${escapeHtml(item)}</td>`;
    }
    if (!item || typeof item.answer !== 'string' || !item.answer.trim()) {
      throw new Error(`Folie ${slideNumber}: Ungültige Tabellenzelle`);
    }
    const step = !stepwiseSolutions ? 1 : context.revealByRow ? (rowStep ??= ++answerStep) : ++answerStep;
    if (item.wrong !== undefined) {
      if (typeof item.wrong !== 'string' || !item.wrong.trim()) throw new Error(`Folie ${slideNumber}: Ungültiger Fehlerwert`);
      return `<td class="correction-cell"><span class="wrong">${escapeHtml(item.wrong)}</span><strong class="corrected reveal-step" data-step="${step}"> → ${escapeHtml(item.answer)}</strong></td>`;
    }
    return `<td class="answer-cell"><span class="blank-slot" aria-hidden="true">___</span><strong class="filled reveal-step" data-step="${step}">${escapeHtml(item.answer)}</strong></td>`;
  };
  const rows = context.rows.map(row => { rowStep = null; return `<tr>${row.map(cell).join('')}</tr>`; }).join('');
  const note = solution.note ? `<p class="table-note reveal-step" data-step="${stepwiseSolutions ? answerStep + 1 : 1}">${richText(solution.note)}</p>` : '';
  // Optional: breitere erste Spalte, z. B. für SQL-Anweisungen ("62%"). Ohne Angabe bleibt es bei 38 %.
  const firstWidth = context.firstColumnWidth;
  if (firstWidth !== undefined && (typeof firstWidth !== 'string' || !/^[1-9]\d%$/.test(firstWidth))) {
    throw new Error(`Folie ${slideNumber}: firstColumnWidth muss eine Prozentangabe wie "62%" sein`);
  }
  const headerCell = (header, column) => `<th scope="col"${column === 0 && firstWidth ? ` style="width:${firstWidth}"` : ''}>${escapeHtml(header)}</th>`;
  // Optional: context.code { lines, lineNumbers? } zeigt das Programm links neben der Tabelle.
  let code = '';
  if (context.code !== undefined) {
    if (!validCodeLines(context.code?.lines) || (context.code.lineNumbers !== undefined && typeof context.code.lineNumbers !== 'boolean')) {
      throw new Error(`Folie ${slideNumber}: Ungültiger Code neben der Ausfülltabelle`);
    }
    code = `<pre class="code-context fill-table-code${context.code.lineNumbers ? ' with-line-numbers' : ''}"><code>${context.code.lines.map((line, lineIndex) =>
      `<span class="code-line">${context.code.lineNumbers ? `<span class="code-line-number" aria-hidden="true">${lineIndex + 1}</span>` : ''}<span class="code-text">${highlightJava(line)}</span></span>`).join('')}</code></pre>`;
  }
  return `${code}<div class="fill-table-wrap"><table class="fill-table"><thead><tr>${context.headers.map(headerCell).join('')}</tr></thead><tbody>${rows}</tbody></table>${note}</div>`;
}

function renderCloze(context, solution, slideNumber) {
  if (solution?.kind !== 'cloze-fill' || !Array.isArray(context.sentences) || !context.sentences.length ||
      !context.sentences.every(sentence => Array.isArray(sentence) && sentence.length &&
        sentence.some(part => typeof part === 'object' && part !== null) &&
        sentence.every(part => typeof part === 'string' || (part && typeof part.answer === 'string' && part.answer.trim())))) {
    throw new Error(`Folie ${slideNumber}: Ungültiger Lückentext`);
  }
  let answerStep = 0;
  const sentences = context.sentences.map(sentence => `<p>${sentence.map(part => {
    if (typeof part === 'string') return escapeHtml(part);
    const step = stepwiseSolutions ? ++answerStep : 1;
    return `<span class="cloze-slot"><span class="cloze-placeholder" aria-hidden="true">…</span><strong class="cloze-answer reveal-step" data-step="${step}">${escapeHtml(part.answer)}</strong></span>`;
  }).join('')}</p>`).join('');
  const note = solution.note ? `<p class="cloze-note reveal-step" data-step="${stepwiseSolutions ? answerStep + 1 : 1}">${escapeHtml(solution.note)}</p>` : '';
  return `<div class="cloze-context">${sentences}${note}</div>`;
}

// Objekt- und Klassenkarten (context.kind "cards", solution.kind "card-fill" oder "cards").
// Kopf und Zeilen sind Text, leer ("") oder eine Teileliste wie im Lückentext: Zeichenketten
// und { answer, step?, blank? }. Lücken ohne step werden fortlaufend aufgedeckt; blank: true
// zeigt vor dem Aufdecken weder Platzhalter noch Unterstrich (leere Karte).
// { strike, step } steht sofort da und wird beim genannten Schritt durchgestrichen.
// labels: [{ target: "head" | "body", text, step }] beschriftet die Bereiche links der Karte.
function renderCards(cards, slideNumber, { firstStep = 1, cardSteps = false } = {}) {
  const validPart = part => typeof part === 'string' ||
    (nonEmptyText(part?.strike) && Number.isInteger(part.step) && part.step > 0) || (part && typeof part.answer === 'string' && part.answer.trim() &&
    (part.step === undefined || (Number.isInteger(part.step) && part.step > 0)) &&
    (part.blank === undefined || typeof part.blank === 'boolean'));
  const validContent = content => typeof content === 'string' || (Array.isArray(content) && content.length > 0 && content.every(validPart));
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > 3 || !cards.every(card =>
      ['object', 'class'].includes(card.shape) && (card.neutral === undefined || typeof card.neutral === 'boolean') &&
      (card.tag === undefined || nonEmptyText(card.tag)) && validContent(card.head ?? '') &&
      Array.isArray(card.lines) && card.lines.length > 0 && card.lines.every(validContent) &&
      (card.labels === undefined || (Array.isArray(card.labels) && card.labels.every(label =>
        ['head', 'body'].includes(label.target) && nonEmptyText(label.text) &&
        (label.step === undefined || (Number.isInteger(label.step) && label.step > 0))))))) {
    throw new Error(`Folie ${slideNumber}: Ungültige Karten`);
  }
  let autoStep = firstStep - 1;
  let maxStep = 0;
  const stepOf = explicit => {
    const step = !stepwiseSolutions ? 1 : explicit ?? ++autoStep;
    maxStep = Math.max(maxStep, step);
    return step;
  };
  const content = value => (typeof value === 'string' ? [value] : value).map(part => {
    if (typeof part === 'string') return escapeHtml(part);
    const step = stepOf(part.step);
    if (part.strike) return `<span class="card-strike">${escapeHtml(part.strike)}<span class="card-strike-line reveal-step" data-step="${step}" aria-hidden="true"></span></span>`;
    return `<span class="card-gap${part.blank ? ' blank' : ''}"><span class="card-placeholder" aria-hidden="true">${part.blank ? '' : '…'}</span><strong class="card-answer reveal-step" data-step="${step}">${escapeHtml(part.answer)}</strong></span>`;
  }).join('');
  const html = cards.map((card, cardIndex) => {
    // Beschriftungen ohne step sind sofort sichtbar.
    const label = target => (card.labels ?? []).filter(item => item.target === target).map(item => item.step === undefined
      ? `<span class="card-label">${escapeHtml(item.text)}</span>`
      : `<span class="card-label reveal-step" data-step="${stepOf(item.step)}">${escapeHtml(item.text)}</span>`).join('');
    const lines = card.lines.map(line => `<li>${content(line) || '&nbsp;'}</li>`).join('');
    const cardStep = cardSteps ? ` reveal-step" data-step="${stepOf(cardIndex + 1)}` : '';
    return `<figure class="model-card ${card.shape}-card${card.neutral ? ' neutral-card' : ''}${card.labels ? ' with-card-labels' : ''}${cardStep}">${card.tag ? `<figcaption>${escapeHtml(card.tag)}</figcaption>` : ''}
      <div class="card-box"><div class="card-head">${label('head')}<span class="card-head-text">${content(card.head ?? '') || '&nbsp;'}</span></div><ul class="card-lines">${label('body')}${lines}</ul></div></figure>`;
  }).join('');
  return { html: `<div class="model-cards" style="--card-count:${cards.length}">${html}</div>`, maxStep };
}

function renderCardSolution(solution, slideNumber) {
  // Karte erscheint mit Kopf beim ersten Schritt, danach jede Attributzeile einzeln.
  const cards = solution.cards?.map(card => ({
    ...card,
    lines: Array.isArray(card.lines) ? card.lines.map(line => typeof line === 'string' ? [{ answer: line, blank: true }] : line) : card.lines,
  }));
  const { html, maxStep } = renderCards(cards, slideNumber, { firstStep: 2 });
  if (solution.note !== undefined && !nonEmptyText(solution.note)) throw new Error(`Folie ${slideNumber}: Ungültiger Hinweis`);
  const note = solution.note ? `<p class="card-note${stepwiseSolutions ? ' reveal-step' : ''}"${stepwiseSolutions ? ` data-step="${maxStep + 1}"` : ''}>${richText(solution.note)}</p>` : '';
  return `<div class="card-solution">${html}${note}</div>`;
}

function renderSourceTables(context, slideNumber) {
  if (!Array.isArray(context.tables) || context.tables.length < 1 || context.tables.length > 3 ||
      !context.tables.every(table => typeof table.name === 'string' && table.name.trim() &&
        Array.isArray(table.headers) && table.headers.length > 0 &&
        table.headers.every(header => typeof header === 'string' && header.trim()) &&
        Array.isArray(table.rows) && table.rows.length > 0 &&
        table.rows.every(row => Array.isArray(row) && row.length === table.headers.length &&
          row.every(cell => typeof cell === 'string')) &&
        (table.columnKeys === undefined || (Array.isArray(table.columnKeys) &&
          table.columnKeys.length === table.headers.length && table.columnKeys.every(key => [null, 'PS', 'FS'].includes(key)))))) {
    throw new Error(`Folie ${slideNumber}: Ungültige Ausgangstabellen`);
  }
  return `<div class="source-tables${context.fitContent ? ' tables-fit-content' : ''}" style="--table-count:${context.tables.length}">${context.tables.map(table => {
    const cellClass = column => table.rows.every(row => /^-?\d+(?:[,.]\d+)?$/.test(row[column])) ? ' class="numeric-cell"' : '';
    return `<table class="source-table"><caption>${escapeHtml(table.name)}</caption><thead><tr>${table.headers.map((header, column) => `<th scope="col"${cellClass(column)}>${escapeHtml(header)}${table.columnKeys?.[column] ? `<span class="column-key" title="${table.columnKeys[column] === 'PS' ? 'Primärschlüssel' : 'Fremdschlüssel'}">${table.columnKeys[column]}</span>` : ''}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map((cell, column) => `<td${cellClass(column)}>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }).join('')}</div>`;
}

async function renderSlide(slide, index) {
  if (!slide.title) throw new Error(`Folie ${index + 1}: Titel erforderlich`);
  let content;
  let slideClass = '';
  if (slide.kind === 'relationship-summary') {
    if (![slide.emphasis, slide.explanation, slide.strongExplanation].every(value => typeof value === 'string' && value.trim())) {
      throw new Error(`Folie ${index + 1}: Erläuterung zur rekursiven Beziehung erforderlich`);
    }
    slideClass = ' relationship-summary-slide';
    // diagram.kind "pair": einfache Beziehung zwischen zwei Klassen, sonst rekursiv.
    const diagram = slide.diagram?.kind === 'pair'
      ? `<div class="summary-relationship">${renderRelationships({ diagrams: [{ nodes: slide.diagram.nodes, relations: [slide.diagram.relation] }] }, index + 1)}</div>`
      : renderRecursiveRelationship(slide.diagram, index + 1);
    if (slide.diagram?.kind === 'pair') slideClass += ' with-pair-summary';
    content = `${diagram}
      <p class="recursive-emphasis"><strong>${escapeHtml(slide.emphasis)}</strong></p>
      <p class="recursive-explanation">${escapeHtml(slide.explanation)}<strong>${escapeHtml(slide.strongExplanation)}</strong></p>`;
  } else if (slide.kind === 'code-struktogram') {
    // Statische Folie: Struktogramm links, Java-Code rechts, Merksatz darunter. Kein Einblendschritt.
    // branchLines: if/else (Zweige), loop (Kopfzeile der Schleife) und body (Rumpfzeilen).
    // Optional für die for-Schleife: change (Zeile der Veränderung, etwa i++; der while-Fassung)
    // und forHead (Zeilen for (A; B; C) {, in denen nur B und C ihre Farbe erhalten).
    // Leerzeilen trennen etwa zwei Fassungen desselben Programms.
    // Optional result: kurze Ergebniszeile unter dem Code. Optional question: Auftrag über der
    // Darstellung; dann erscheinen result und rule erst mit je einem Weiter-Klick.
    const branches = slide.code?.branchLines ?? {};
    const branchKeys = ['if', 'else', 'loop', 'body', 'change', 'forHead'];
    const branchOf = line => branchKeys.find(branch => branch !== 'forHead' && branches[branch]?.includes(line));
    const forHeadPattern = /^(\s*for \()([^;]*)(;\s*)([^;]*)(;\s*)([^)]*)(\)\s*\{\s*)$/;
    const codeLines = slide.code?.lines;
    if (slide.code?.language !== 'java' || !Array.isArray(codeLines) || !codeLines.every(line => typeof line === 'string') ||
        !validCodeLines(codeLines.filter(line => line.trim())) || !nonEmptyText(slide.rule) ||
        !(branches.forHead ?? []).every(line => forHeadPattern.test(codeLines[line] ?? '')) ||
        (slide.result !== undefined && !nonEmptyText(slide.result)) ||
        (slide.question !== undefined && !nonEmptyText(slide.question)) ||
        !Object.entries(branches).every(([branch, lines]) => branchKeys.includes(branch) && Array.isArray(lines) &&
          lines.every(line => Number.isInteger(line) && line >= 0 && line < slide.code.lines.length))) {
      throw new Error(`Folie ${index + 1}: Java-Code, Struktogramm und Merksatz erforderlich`);
    }
    // relationship-summary-slide: gleiche Beschriftung „Darstellung“ in der Referentenansicht.
    const asks = slide.question !== undefined;
    slideClass = asks ? ' question-slide code-struktogram-slide with-code-struktogram-question' : ' relationship-summary-slide code-struktogram-slide';
    let askStep = 0;
    const reveal = () => asks ? [' reveal-step', ` data-step="${stepwiseSolutions ? ++askStep : 1}"`] : ['', ''];
    const forHead = line => line.match(forHeadPattern).slice(1).map((part, partIndex) => partIndex === 3 || partIndex === 5
      ? `<span class="cs-for-${partIndex === 3 ? 'cond' : 'change'}">${highlightJava(part)}</span>` : highlightJava(part)).join('');
    const lines = slide.code.lines.map((line, lineIndex) =>
      `<span class="code-line${branchOf(lineIndex) ? ` cs-${branchOf(lineIndex)}-branch` : ''}">${!line.trim() ? ' '
        : branches.forHead?.includes(lineIndex) ? forHead(line) : highlightJava(line)}</span>`).join('');
    const codePre = `<pre class="struktogram-code"><code>${lines}</code></pre>`;
    const codeColumn = slide.result === undefined ? codePre
      : (([revealClass, data]) => `<div class="struktogram-code-column">${codePre}<p class="code-struktogram-result${revealClass}"${data}>${richText(slide.result)}</p></div>`)(reveal());
    const [ruleClass, ruleData] = reveal();
    const question = asks ? `<div class="question-text"><p class="question-prompt">${richText(slide.question)}</p></div>\n      ` : '';
    content = `${question}<div class="code-struktogram-row">${renderCodeStruktogram(slide.nodes, index + 1, { branchColors: true }).html}${codeColumn}</div>
      <p class="code-struktogram-rule${ruleClass}"${ruleData}>${richText(slide.rule)}</p>`;
  } else if (slide.kind === 'visual') {
    if (!['login-button', 'login-form', 'task'].includes(slide.visualStyle)) {
      throw new Error(`Folie ${index + 1}: Unbekannter Bildstil`);
    }
    const imageSrc = await embedVisual(slide.image, index + 1);
    if (slide.reveal && (typeof slide.reveal.text !== 'string' || !slide.reveal.text.trim())) {
      throw new Error(`Folie ${index + 1}: Einblendtext erforderlich`);
    }
    const reveal = slide.reveal
      ? `<p class="code visual-code reveal-step" data-step="1">${escapeHtml(slide.reveal.label ?? 'Code')}: <strong>${escapeHtml(slide.reveal.text)}</strong></p>`
      : '';
    let sequence = '';
    if (slide.sequenceStep !== undefined) {
      if (!Array.isArray(manifest.sequence) || manifest.sequence.length !== 3 || ![1, 2, 3].includes(slide.sequenceStep)) {
        throw new Error(`Folie ${index + 1}: Genau drei Sequenzschritte erforderlich`);
      }
      sequence = `<div class="sequence-line" aria-label="Reihenfolge: ${manifest.sequence.map(escapeHtml).join(', ')}">${manifest.sequence.map((name, step) =>
        `<div class="sequence-item${step + 1 === slide.sequenceStep ? ' current' : ''}"><span class="sequence-number">${step + 1}</span><span>${escapeHtml(name)}</span></div>${step < 2 ? '<span class="sequence-arrow" aria-hidden="true">→</span>' : ''}`
      ).join('')}</div>`;
    }
    slideClass = ` visual-slide ${slide.visualStyle}`;
    content = `<figure class="visual-figure"><img src="${imageSrc}" alt="${escapeHtml(slide.imageAlt ?? slide.title)}"></figure>${reveal}${sequence}`;
  } else if (slide.kind === 'question') {
    if (typeof slide.question !== 'string' || !slide.question.trim() ||
        (slide.lead !== undefined && (typeof slide.lead !== 'string' || !slide.lead.trim()))) {
      throw new Error(`Folie ${index + 1}: Fragetext erforderlich`);
    }
    const paths = slide.context?.kind === 'tree-paths' ? slide.context.paths : null;
    const fillTable = slide.context?.kind === 'fill-table' ? slide.context : null;
    const cloze = slide.context?.kind === 'cloze' ? slide.context : null;
    const sqlContext = slide.context?.kind === 'sql' ? slide.context : null;
    const sourceTables = slide.context?.kind === 'tables' ? slide.context : null;
    const dataFlow = slide.context?.kind === 'data-flow' ? slide.context : null;
    const robotBoard = slide.context?.kind === 'robot-board' ? slide.context : null;
    const conditionalRule = slide.context?.kind === 'conditional-rule' ? slide.context : null;
    const schemaContext = slide.context?.kind === 'schemas' ? slide.context : null;
    const codeContext = slide.context?.kind === 'code' ? slide.context : null;
    const cardContext = slide.context?.kind === 'cards' ? slide.context : null;
    const imageContext = slide.context?.kind === 'images' ? slide.context : null;
    const particleMixing = slide.context?.kind === 'particle-mixing' ? slide.context : null;
    if (particleMixing && slide.solution?.kind !== 'bullets') throw new Error(`Folie ${index + 1}: Teilchenanimation benötigt eine Stichpunktlösung`);
    if (cardContext && ((cardContext.layout !== undefined && cardContext.layout !== 'right') ||
        (slide.solution?.kind === 'card-fill' && cardContext.layout !== undefined))) {
      throw new Error(`Folie ${index + 1}: Ungültige Kartenanordnung`);
    }
    if (slide.solution?.kind === 'card-fill' && !cardContext) {
      throw new Error(`Folie ${index + 1}: card-fill benötigt einen Karten-Kontext`);
    }
    const struktogramContext = slide.context?.kind === 'struktogram' ? slide.context : null;
    if (struktogramContext && slide.solution?.kind !== 'code') {
      throw new Error(`Folie ${index + 1}: Struktogramm-Kontext benötigt eine Code-Lösung`);
    }
    const codeFill = slide.solution?.kind === 'code-fill';
    if (codeFill && (!codeContext || (slide.solution.note !== undefined && (typeof slide.solution.note !== 'string' || !slide.solution.note.trim())))) {
      throw new Error(`Folie ${index + 1}: code-fill benötigt einen Code-Kontext mit Lücken`);
    }
    if (codeContext && (codeContext.language !== 'java' || !(codeFill ? validCodeFillLines(codeContext.lines) : validCodeLines(codeContext.lines)) ||
        (codeContext.lineNumbers !== undefined && typeof codeContext.lineNumbers !== 'boolean') ||
        (codeContext.layout !== undefined && codeContext.layout !== 'stacked') ||
        (codeContext.highlightLines !== undefined && (!Array.isArray(codeContext.highlightLines) ||
          !codeContext.highlightLines.every(line => Number.isInteger(line) && line >= 0 && line < codeContext.lines.length))))) {
      throw new Error(`Folie ${index + 1}: Ungültiger Code-Kontext`);
    }
    // Stichpunkte mit highlightLine markieren beim Aufdecken die genannte Codezeile (nullbasiert).
    const stepMarks = new Map();
    (slide.solution?.kind === 'bullets' ? slide.solution.items : []).forEach((item, itemIndex) => {
      if (typeof item === 'string') return;
      if (!codeContext || !Number.isInteger(item?.highlightLine) || item.highlightLine < 0 || item.highlightLine >= codeContext.lines.length) {
        throw new Error(`Folie ${index + 1}: highlightLine benötigt eine Zeile im Code-Kontext`);
      }
      stepMarks.set(item.highlightLine, stepwiseSolutions ? itemIndex + 1 : 1);
    });
    if (slide.solution?.kind === 'schema-verdicts' && !schemaContext) {
      throw new Error(`Folie ${index + 1}: Bewertungen benötigen einen Schema-Kontext`);
    }
    if (robotBoard && (typeof robotBoard.alt !== 'string' || !robotBoard.alt.trim() || !['struktogram', 'bullets'].includes(slide.solution?.kind))) {
      throw new Error(`Folie ${index + 1}: Aufgabenbild und Lösung erforderlich`);
    }
    if (conditionalRule && (typeof conditionalRule.alt !== 'string' || !conditionalRule.alt.trim() ||
        !Array.isArray(conditionalRule.items) || !conditionalRule.items.every(item => typeof item === 'string' && item.trim()) ||
        slide.solution?.kind !== 'struktogram')) {
      throw new Error(`Folie ${index + 1}: Erläuterung und Struktogramm zur Bedingung erforderlich`);
    }
    if (sqlContext && (!Array.isArray(sqlContext.lines) || sqlContext.lines.length === 0 ||
        !sqlContext.lines.every(line => typeof line === 'string' && line.trim()))) {
      throw new Error(`Folie ${index + 1}: Ungültiger SQL-Kontext`);
    }
    if (sqlContext?.highlightLines !== undefined && (!Array.isArray(sqlContext.highlightLines) ||
        !sqlContext.highlightLines.every(line => Number.isInteger(line) && line >= 0 && line < sqlContext.lines.length))) {
      throw new Error(`Folie ${index + 1}: Ungültige SQL-Markierung`);
    }
    if (slide.context !== undefined && !fillTable && !cloze && !sqlContext && !sourceTables && !dataFlow && !robotBoard && !conditionalRule && !schemaContext && !codeContext && !cardContext && !struktogramContext && !imageContext && !particleMixing &&
        (!Array.isArray(paths) || paths.length !== 2 ||
         !paths.every(path => ['name', 'test', 'answer', 'result'].every(key => typeof path[key] === 'string' && path[key].trim())))) {
      throw new Error(`Folie ${index + 1}: Ungültige Baum-Pfade`);
    }
    slideClass = ` question-slide${paths ? ' with-tree-paths' : ''}${fillTable ? ' with-fill-table' : ''}${sqlContext ? ' with-sql-context' : ''}${slide.solution?.kind === 'tree-diagram' ? ' with-fish-tree' : ''}${slide.solution?.kind === 'schema' ? ' with-schema' : ''}${slide.solution?.kind === 'sql' ? ' with-sql-solution' : ''}`;
    if (dataFlow) slideClass += ' with-data-flow';
    if (slide.solution?.kind === 'data-flow') slideClass += ' with-data-flow-solution';
    if (robotBoard) slideClass += ' with-robot-board';
    if (conditionalRule) slideClass += ' with-robot-board with-conditional-rule';
    if (sourceTables) slideClass += ' with-source-tables';
    if (sqlContext?.tables !== undefined) slideClass += ' with-sql-tables';
    if (cloze) slideClass += ' with-cloze';
    if (sourceTables?.compact) slideClass += ' with-compact-tables';
    if (slide.solution?.kind === 'relationships') slideClass += ' with-relationships';
    if (slide.solution?.kind === 'relationships' && slide.solution.diagrams?.length === 2) slideClass += ' with-relationship-comparison';
    if (slide.solution?.kind === 'table') slideClass += ' with-table-solution';
    if (schemaContext) slideClass += ' with-schema-context';
    if (slide.solution?.kind === 'schemas') slideClass += ' with-schema-solution';
    if (codeContext) slideClass += ` with-code-context${codeContext.layout === 'stacked' ? ' with-code-stacked' : ''}`;
    if (slide.solution?.kind === 'code') slideClass += ' with-code-solution';
    if (codeFill) slideClass += ' with-code-fill';
    if (struktogramContext) slideClass += ' with-struktogram-context';
    if (slide.solution?.kind === 'struktogram' && slide.solution.notation === 'java') slideClass += ' with-code-struktogram-solution';
    if (fillTable?.codeColumns !== undefined) slideClass += ' with-code-table';
    if (fillTable?.code !== undefined) slideClass += ' with-fill-table-code';
    if (cardContext) slideClass += ` with-card-context${cardContext.layout === 'right' ? ' with-cards-right' : ''}`;
    if (slide.solution?.kind === 'card-fill') slideClass += ' with-card-fill';
    if (slide.solution?.kind === 'cards') slideClass += ' with-card-solution';
    if (imageContext) slideClass += ' with-image-context';
    if (slide.solution?.kind === 'columns') slideClass += ' with-column-solution';
    if (particleMixing) slideClass += ' with-particle-mixing';
    if (slide.leadMarks !== undefined && slide.lead === undefined) throw new Error(`Folie ${index + 1}: Markierungen benötigen eine Einleitung`);
    const hasSolution = slide.solution !== undefined;
    content = `<div class="question-text${hasSolution ? '' : ' reveal-step'}"${hasSolution ? '' : ' data-step="1"'}>${slide.lead ? `<p class="question-lead">${renderLead(slide, index + 1)}</p>` : ''}
      <p class="question-prompt">${richText(slide.question)}</p></div>`;
    if (codeContext) {
      const highlighted = new Set(codeContext.highlightLines ?? []);
      // Lücken (code-fill) werden in Leserichtung aufgedeckt, danach folgt der optionale Hinweis.
      let gapStep = 0;
      const codeText = line => typeof line === 'string' ? highlightJava(line) : line.map(part => typeof part === 'string'
        ? highlightJava(part)
        : `<span class="code-gap"><span class="code-gap-placeholder" aria-hidden="true"></span><strong class="code-gap-answer reveal-step" data-step="${stepwiseSolutions ? ++gapStep : 1}">${highlightJava(part.answer)}</strong></span>`).join('');
      const lines = codeContext.lines.map((line, lineIndex) => {
        const mark = stepMarks.has(lineIndex) ? `<span class="code-mark reveal-step" data-step="${stepMarks.get(lineIndex)}" aria-hidden="true"></span>` : '';
        const number = codeContext.lineNumbers ? `<span class="code-line-number" aria-hidden="true">${lineIndex + 1}</span>` : '';
        return `<span class="code-line${highlighted.has(lineIndex) ? ' code-highlight' : ''}">${mark}${number}<span class="code-text">${codeText(line)}</span></span>`;
      }).join('');
      const codePre = `<pre class="code-context${codeContext.lineNumbers ? ' with-line-numbers' : ''}"><code>${lines}</code></pre>`;
      // Optional: passendes Struktogramm rechts neben dem Code, sofort sichtbar.
      const codeBlock = codeContext.struktogram === undefined ? codePre
        : `<div class="code-struktogram-row">${codePre}${renderCodeStruktogram(codeContext.struktogram, index + 1).html}</div>`;
      const fillNote = codeFill && slide.solution.note !== undefined
        ? `<p class="code-fill-note reveal-step" data-step="${stepwiseSolutions ? gapStep + 1 : 1}">${richText(slide.solution.note)}</p>` : '';
      content += codeFill ? `<div class="code-fill-context">${codeBlock}${fillNote}</div>` : codeBlock;
    }
    if (struktogramContext) content += `<div class="struktogram-context">${renderCodeStruktogram(struktogramContext.nodes, index + 1).html}</div>`;
    if (paths) {
      content += `<div class="tree-paths" aria-label="Entscheidungswege der beiden Bäume">${paths.map(path =>
        `<div class="tree-path"><strong>${escapeHtml(path.name)}</strong><span class="tree-test">${escapeHtml(path.test)}</span><span class="tree-answer">${escapeHtml(path.answer)}</span><span class="tree-result">${escapeHtml(path.result)}</span></div>`
      ).join('')}</div>`;
    }
    if (sqlContext) {
      const highlighted = new Set(sqlContext.highlightLines ?? []);
      const sqlBlock = `<pre class="sql-context"><code>${sqlContext.lines.map((line, lineIndex) => highlighted.has(lineIndex)
        ? `<mark class="sql-highlight">${escapeHtml(line)}</mark>` : escapeHtml(line)).join('\n')}</code></pre>`;
      // Optional: Tabellenausschnitt unter der Anweisung, sofort sichtbar.
      content += sqlContext.tables === undefined ? sqlBlock
        : `<div class="sql-tables-context">${sqlBlock}${renderSourceTables({ tables: sqlContext.tables, fitContent: true }, index + 1)}</div>`;
    }
    if (sourceTables) content += renderSourceTables(sourceTables, index + 1);
    if (dataFlow) content += `<figure class="dfd-context">${renderDataFlow(dataFlow, index + 1, 'context')}</figure>`;
    if (imageContext) content += await renderImageContext(imageContext, index + 1);
    // Teilchenanimation: Schritt 1 startet sie, die Lösung folgt ab Schritt 2.
    if (particleMixing) content += renderParticleMixing(particleMixing, index + 1, escapeHtml);
    if (robotBoard) content += `<figure class="robot-review-board"><img src="${await embedVisual(robotBoard.image, index + 1)}" alt="${escapeHtml(robotBoard.alt)}"></figure>`;
    if (conditionalRule) content += `<div class="conditional-rule"><img src="${await embedVisual(conditionalRule.image, index + 1)}" alt="${escapeHtml(conditionalRule.alt)}"><ul>${conditionalRule.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>`;
    if (fillTable) content += renderFillTable(fillTable, slide.solution, index + 1);
    if (cloze) content += renderCloze(cloze, slide.solution, index + 1);
    if (schemaContext) {
      const verdicts = slide.solution?.kind === 'schema-verdicts';
      content += `<div class="schema-context">${renderSchemaCards(schemaContext.schemas, index + 1, { verdicts })}${verdicts ? schemaNote(slide.solution, schemaContext.schemas.length, index + 1) : ''}</div>`;
    }
    if (cardContext) {
      const { html: cardsHtml, maxStep } = renderCards(cardContext.cards, index + 1);
      let note = '';
      if (slide.solution?.kind === 'card-fill' && slide.solution.note !== undefined) {
        if (!nonEmptyText(slide.solution.note)) throw new Error(`Folie ${index + 1}: Ungültiger Hinweis`);
        note = `<p class="card-note reveal-step" data-step="${stepwiseSolutions ? maxStep + 1 : 1}">${richText(slide.solution.note)}</p>`;
      }
      content += `<div class="card-context">${cardsHtml}${note}</div>`;
      // Optionaler Hinweis nach den Stichpunkten, über die ganze Breite am unteren Rand.
      if (cardContext.layout === 'right' && slide.solution?.kind === 'bullets' && slide.solution.note !== undefined) {
        if (!nonEmptyText(slide.solution.note)) throw new Error(`Folie ${index + 1}: Ungültiger Hinweis`);
        content += `<p class="card-bottom-note reveal-step" data-step="${stepwiseSolutions ? slide.solution.items.length + 1 : 1}">${richText(slide.solution.note)}</p>`;
      }
    }
    if (hasSolution && !['table-fill', 'cloze-fill', 'schema-verdicts', 'card-fill', 'code-fill'].includes(slide.solution.kind)) {
      const solutionHtml = slide.solution.kind === 'columns'
        ? await renderColumnSolution(slide.solution, index + 1)
        : renderQuestionSolution(slide.solution, index + 1);
      content += particleMixing
        ? `<div class="question-solution reveal-step" data-step="2"><h2>Lösung</h2>${shiftSteps(solutionHtml, 1)}</div>`
        : `<div class="question-solution reveal-step" data-step="1"><h2>${conditionalRule ? 'Struktogramm' : 'Lösung'}</h2>${solutionHtml}</div>`;
    }
    // Optional (slide.trains): Arrays als Zug, sofort sichtbar oder mit reveal "last" als letzter Klick.
    if (slide.trains !== undefined) {
      const lastStep = Math.max(0, ...[...content.matchAll(/data-step="(\d+)"/g)].map(match => Number(match[1])));
      if (slide.trains?.reveal === 'last' && !hasSolution) throw new Error(`Folie ${index + 1}: Spätes Zugbild benötigt eine Lösung`);
      content += renderTrains(slide.trains, index + 1, escapeHtml, lastStep + 1);
      slideClass += ` with-trains${slide.trains.items.length === 2 ? ' with-two-trains' : ''}`;
    }
  } else if (slide.kind === 'link-summary') {
    for (const link of [slide.link, slide.additionalLink]) {
      if (!link || typeof link.text !== 'string' || !link.text.trim() || new URL(link.url).protocol !== 'https:') {
        throw new Error(`Folie ${index + 1}: HTTPS-Link mit Beschriftung erforderlich`);
      }
    }
    if (typeof slide.additionalLink.label !== 'string' || !slide.additionalLink.label.trim()) {
      throw new Error(`Folie ${index + 1}: Beschriftung für zusätzlichen Link erforderlich`);
    }
    if (slide.tasks !== undefined && (!Array.isArray(slide.tasks) || !slide.tasks.length ||
        !slide.tasks.every(task => typeof task === 'string' && task.trim()) ||
        typeof slide.instruction !== 'string' || !slide.instruction.trim())) {
      throw new Error(`Folie ${index + 1}: Aufgabenliste mit Arbeitsauftrag erforderlich`);
    }
    slideClass = ` link-summary-slide${slide.tasks ? ' with-summary-tasks' : ''}`;
    const tasks = slide.tasks ? `<div class="summary-tasks"><p>${escapeHtml(slide.instruction)}</p><ol>${slide.tasks.map(task => `<li>${escapeHtml(task)}</li>`).join('')}</ol></div>` : '';
    content = `<p class="summary-main-link"><a href="${escapeHtml(slide.link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(slide.link.text)}</a></p>${tasks}<p class="summary-extra-link reveal-step" data-step="1">${escapeHtml(slide.additionalLink.label)}: <a href="${escapeHtml(slide.additionalLink.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(slide.additionalLink.text)}</a>.</p>`;
  } else if (slide.kind === 'repeat-example') {
    slideClass = ' repeat-slide repeat-example';
    const board = await embedVisual(slide.image, index + 1);
    content = `<figure class="repeat-board"><img src="${board}" alt="Roboter links, Murmel daneben und Loch zehn Felder weiter rechts"></figure>
      <div class="repeat-start" aria-label="Zur Murmel gehen und sie aufheben">
        <div class="robot-block reveal-step" data-step="1">gehe nach rechts</div>
        <div class="robot-block reveal-step" data-step="2">hebe Murmel auf</div>
      </div>
      <div class="repeat-many" aria-label="Danach zehnmal derselbe Baustein: gehe nach rechts">
        ${Array.from({ length: 10 }, (_, i) => `<div class="robot-block reveal-step" data-step="${i + 3}">gehe nach rechts</div>`).join('')}
      </div>
      <p class="repeat-punchline reveal-step" data-step="13">10-mal denselben Baustein ziehen?</p>`;
  } else if (slide.kind === 'repeat-rule') {
    slideClass = ' repeat-slide repeat-rule';
    const board = await embedVisual(slide.image, index + 1);
    content = `<figure class="repeat-board"><img src="${board}" alt="Roboter, Murmel und Loch aus der Wiederholungsaufgabe"></figure>
      <div class="repeat-solution" aria-label="Wiederhole zehnmal: gehe nach rechts">
        <div class="loop-shell reveal-step" data-step="1">
          <div class="loop-head">wiederhole <strong>10</strong> mal</div>
          <div class="loop-body"><div class="robot-block reveal-step" data-step="2">gehe nach rechts</div></div>
        </div>
        <div class="repeat-payoff reveal-step" data-step="3"><strong>1×</strong><span>ziehen</span><small>10× ausführen</small></div>
      </div>
      <p class="repeat-rule-note reveal-step" data-step="4">Die Zahl bestimmt die Wiederholungen.</p>`;
  } else if (slide.kind === 'repeat-task') {
    if (!Array.isArray(manifest.repeatTasks) || manifest.repeatTasks.length !== 4 ||
        !Number.isInteger(slide.repeatTaskStep) || slide.repeatTaskStep < 1 || slide.repeatTaskStep > 4) {
      throw new Error(`Folie ${index + 1}: Vier Wiederholungsaufgaben und ein gültiger Schritt erforderlich`);
    }
    const task = manifest.repeatTasks[slide.repeatTaskStep - 1];
    if (slide.title !== `Wiederholung mit fester Anzahl: ${task}`) {
      throw new Error(`Folie ${index + 1}: Titel und Wiederholungsaufgabe stimmen nicht überein`);
    }
    slideClass = ' repeat-slide repeat-task';
    content = `<p class="repeat-task-instruction">Öffne im Arbeitsheft die Aufgabe <strong>${escapeHtml(task)}</strong> und löse sie.${slide.repeatTaskStep < 4 ? ' Danach folgt die nächste Aufgabe.' : ''}</p>
      <ol class="repeat-task-list" aria-label="Aufgabenfolge: ${manifest.repeatTasks.map(escapeHtml).join(', ')}">${manifest.repeatTasks.map((name, taskIndex) =>
        `<li class="${taskIndex + 1 === slide.repeatTaskStep ? 'current' : ''}"${taskIndex + 1 === slide.repeatTaskStep ? ' aria-current="step"' : ''}>${escapeHtml(name)}</li>`
      ).join('')}</ol>`;
  } else {
    if (slide.kind && !['resources', 'module'].includes(slide.kind)) throw new Error(`Folie ${index + 1}: Unbekannter Folientyp`);
    if (!Array.isArray(slide.resources) || ![1, 2].includes(slide.resources.length)) {
      throw new Error(`Folie ${index + 1}: Ein oder zwei Ressourcen erforderlich`);
    }
    if (slide.kind === 'module' && (slide.resources.length !== 1 || typeof slide.instruction !== 'string' || !slide.instruction.trim())) {
      throw new Error(`Folie ${index + 1}: Modulfolien benötigen eine Ressource und eine Anweisung`);
    }
    const [first, second] = slide.resources;
    content = second
      ? renderResource(first, 'top', false) + renderResource(second, 'bottom', false)
      : renderResource(first, 'single', true);
    if (slide.kind === 'module') {
      slideClass = ' module-slide';
      content += `<p class="module-instruction">${escapeHtml(slide.instruction)}</p>`;
      if (slide.feature !== undefined) {
        if (!nonEmptyText(slide.feature?.label) || resources.get(first).teacherCode) {
          throw new Error(`Folie ${index + 1}: Hervorgehobene Modulfolie benötigt eine Kennzeichnung und keinen Lehrercode`);
        }
        const background = await embedVisual(slide.feature.background, index + 1);
        slideClass += ' module-feature';
        content = `<img class="module-feature-background" src="${background}" alt="">
      <p class="module-feature-label">${escapeHtml(slide.feature.label)}</p>
      ${content}`;
      }
    }
  }
  // Optional (slide.layoutClass): zusätzliche Klasse für das Modullayout, z. B. größere Bilder.
  if (slide.layoutClass !== undefined) {
    if (typeof slide.layoutClass !== 'string' || !/^[a-z][a-z0-9-]*$/.test(slide.layoutClass)) throw new Error(`Folie ${index + 1}: Ungültige layoutClass`);
    slideClass += ` ${slide.layoutClass}`;
  }
  return `<section class="slide${slideClass}${index === 0 ? ' active' : ''}" id="folie-${index + 1}" aria-label="Folie ${index + 1}: ${escapeHtml(slide.title)}"${slide.speakerNote ? ` data-speaker-note="${escapeHtml(slide.speakerNote)}"` : ''} ${index === 0 ? '' : 'aria-hidden="true"'}>
    <header>${escapeHtml(slide.title)}</header>
    ${content}
  </section>`;
}

const slidesHtml = (await Promise.all(manifest.slides.map(renderSlide))).join('\n');

// Nur eingebunden, wenn ein Modul Schema-Karten verwendet; andere Ausgaben bleiben unverändert.
// SQL-Kontext mit Tabellenausschnitt darunter (context.kind "sql" mit optionalen "tables").
// Nur eingebunden, wenn eine Folie dieses Merkmal nutzt.
const sqlTableStyles = `
    .with-sql-tables .question-text { top: 96px; font-size: 33px; }
    .with-sql-tables .question-lead { margin-bottom: 10px; font-size: 26px; }
    .sql-tables-context { position: absolute; left: 88px; right: 88px; top: 228px; display: flex; flex-direction: column; align-items: center; gap: 18px; }
    .sql-tables-context > .sql-context { position: static; align-self: stretch; padding: 12px 24px; font-size: 27px; }
    .sql-tables-context > .source-tables { position: static; }
    .sql-tables-context .source-table caption { padding-bottom: 8px; font-size: 25px; }
    .sql-tables-context .source-table th { height: 36px; font-size: 22px; }
    .sql-tables-context .source-table td { height: 36px; padding: 3px 10px; font-size: 24px; }
    .with-sql-tables .question-solution { top: auto; bottom: 22px; min-height: 0; padding: 12px 28px; font-size: 26px; }
    .with-sql-tables .question-solution h2 { margin-bottom: 6px; font-size: 22px; }
    .with-sql-tables .question-solution li + li { margin-top: 4px; }
`;

const schemaCardStyles = `
    .with-schema-context .question-text, .with-schema-solution .question-text { top: 95px; font-size: 33px; }
    .with-schema-context .question-lead, .with-schema-solution .question-lead { margin-bottom: 10px; font-size: 26px; }
    .schema-context { position: absolute; left: 24px; right: 24px; top: 200px; }
    .with-schema-context:has(.question-lead) .schema-context { top: 245px; }
    .schema-cards { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; width: max-content; max-width: 100%; margin: 0 auto; gap: 12px; }
    .schema-card { padding: 10px 10px 12px; background: #fff; box-shadow: 0 6px 18px #0b4a7540; color: #102f53; }
    .schema-card h3 { margin: 0 0 8px; color: #2e62ed; font: bold 25px/1.2 Arial, sans-serif; }
    .schema-block { margin: 0; font: var(--schema-font)/1.3 Consolas, 'Courier New', monospace; white-space: pre; }
    .schema-block + .schema-block { margin-top: 12px; }
    .schema-verdict { contain: inline-size; margin: 12px 0 0; padding: 7px 10px; border-left: 6px solid; font: bold 22px/1.25 Arial, sans-serif; }
    .schema-verdict.correct { border-color: #1f8a4c; background: #e8f5ef; }
    .schema-verdict.incorrect { border-color: #b23a48; background: #fbecee; }
    .schema-cards-note { margin: 18px 0 0; text-align: center; font: bold 27px/1.25 Arial, sans-serif; color: #102f53; }
    .with-schema-solution .question-solution { top: 225px; min-height: 0; padding: 14px 28px 18px; }
    .with-schema-solution .question-solution h2 { margin-bottom: 10px; font-size: 24px; }
    .with-schema-solution .schema-cards { gap: 40px; }
    .with-schema-solution .schema-card { box-shadow: none; border: 2px solid #97b5cc; }
    .with-schema-solution .question-solution .schema-block { font-size: 22px; line-height: 1.2; }
    .with-schema-solution .question-solution .schema-block + .schema-block { margin-top: 8px; }
    .with-schema-solution .schema-cards-note { font-size: 26px; }
    .with-schema-context.with-schema-solution:has(.question-solution.revealed) > .schema-context { visibility: hidden; }
    .with-pair-summary .summary-relationship { position: absolute; left: 88px; right: 88px; top: 170px; font-family: Arial, sans-serif; }
    .with-pair-summary .relationship-node { flex-basis: 300px; height: 110px; font-size: 36px; }
    .with-pair-summary .relationship-edge { max-width: 320px; }
    .with-pair-summary .relationship-edge > span { font-size: 34px; top: -42px; }
    .with-pair-summary .relationship-edge small { font-size: 28px; top: 16px; }
    .with-pair-summary .recursive-emphasis { top: 390px; font-size: 36px; line-height: 1.3; }
    .with-pair-summary .recursive-explanation { top: 525px; font-size: 32px; }
    @media print { .with-schema-context.with-schema-solution > .schema-context { visibility: hidden; } }
`;

// Java-Code (context/solution.kind "code", codeColumns) und Inline-Code (inlineCode).
// Nur eingebunden, wenn eine Folie oder das Modul dieses Merkmal nutzt.
const codeStyles = `
    .inline-code { padding: 0 .18em; border-radius: 4px; background: #eaf3f7; font-family: Consolas, 'Courier New', monospace; font-size: .95em; white-space: nowrap; }
    .question-prompt .inline-code { background: #ffffffb3; }
    .java-keyword { color: #0b4fb3; font-weight: bold; }
    .java-string { color: #a3410f; }
    .java-number { color: #116452; }
    .java-builtin { color: #6a3d9a; }
    .java-comment { color: #5c7080; font-style: italic; }
    .code-line { display: block; position: relative; }
    .code-line > .code-text, .code-line > .code-line-number { position: relative; }
    .code-mark { position: absolute; inset: 0 -12px; border-radius: 4px; background: #ffe39a; box-shadow: inset 5px 0 0 #e0a800; }
    .code-highlight { background: #ffe39a; }
    .code-line-number { display: inline-block; width: 1.4em; margin-right: .7em; color: #7a8ea3; text-align: right; }
    .with-code-context .question-text { left: 60px; right: 60px; top: 100px; font-size: 34px; }
    .with-code-context .question-lead { margin-bottom: 12px; font-size: 27px; }
    .code-context { position: absolute; left: 60px; width: 600px; top: 255px; margin: 0; padding: 16px 24px; background: #fff; box-shadow: 0 6px 18px #0b4a7540; color: #102f53; font: 23px/1.55 Consolas, 'Courier New', monospace; white-space: pre; }
    .with-code-context .question-solution { left: 680px; right: 40px; top: 255px; min-height: 0; padding: 14px 24px 16px; font-size: 24px; line-height: 1.3; }
    .with-code-context .question-solution h2 { margin-bottom: 8px; font-size: 22px; }
    .with-code-context .question-solution ul { padding-left: 26px; }
    .with-code-context .question-solution li + li { margin-top: 12px; }
    .with-code-context .question-solution .inline-code { font-size: .9em; }
    .with-code-stacked .code-context { right: 60px; width: auto; top: 205px; padding: 12px 24px; }
    .with-code-stacked:has(.question-lead) .code-context { top: 245px; }
    .with-code-stacked .question-solution { left: 60px; right: 60px; top: auto; bottom: 24px; padding: 12px 26px 14px; }
    .with-code-stacked .question-solution li + li { margin-top: 6px; }
    .with-code-solution .question-text { top: 96px; font-size: 34px; }
    .with-code-solution .question-solution { top: 260px; min-height: 0; padding: 16px 30px 18px; }
    .with-code-solution .question-solution h2 { margin-bottom: 10px; font-size: 24px; }
    .code-solution { margin: 0; color: #102f53; font: 29px/1.35 Consolas, 'Courier New', monospace; white-space: pre; }
    .code-note { margin: 16px 0 0; font-size: 26px; line-height: 1.3; }
    .fill-table .code-cell { text-align: left; }
    .fill-table .code-cell code { color: #102f53; font: 26px/1.2 Consolas, 'Courier New', monospace; white-space: pre; }
`;
// Objekt- und Klassenkarten (context.kind "cards", solution.kind "cards"); Farben wie in den
// Sicherungsblättern: Objektkarten abgerundet und orange, Klassenkarten eckig und blaugrau.
const cardStyles = `
    .with-card-context .question-text, .with-card-solution .question-text { top: 100px; font-size: 35px; }
    .with-card-context .question-lead, .with-card-solution .question-lead { margin-bottom: 12px; font-size: 27px; }
    .card-context { position: absolute; left: 70px; right: 70px; top: 235px; display: flex; align-items: flex-start; justify-content: center; gap: 44px; }
    .with-card-context:has(.question-lead) .card-context { top: 275px; }
    .model-cards { display: flex; align-items: flex-start; justify-content: center; gap: 90px; }
    .model-card { margin: 0; }
    .model-card figcaption { margin: 0 0 8px; text-align: center; color: #102f53; font: bold 30px/1.1 Arial, sans-serif; }
    .card-box { min-width: 400px; border: 3px solid #9a5b00; border-radius: 26px; background: #fff1dc; color: #3b2400; font: 27px/1.2 Consolas, 'Courier New', monospace; box-shadow: 0 6px 18px #0b4a7540; }
    .class-card .card-box { border-color: #526a84; border-radius: 0; background: #fff; color: #19334b; }
    .neutral-card .card-box { border-color: #193653; background: #fff; color: #102f53; }
    .card-head { position: relative; min-height: 56px; padding: 11px 20px; border-bottom: 3px solid #9a5b00; border-radius: 23px 23px 0 0; background: #ffc067; text-align: center; font-weight: bold; }
    .class-card .card-head { border-bottom-color: #526a84; border-radius: 0; background: #edf3f9; }
    .neutral-card .card-head { border-bottom-color: #193653; background: #eaf3f7; }
    .card-lines { position: relative; margin: 0; padding: 6px 0; list-style: none; }
    .card-lines li { min-height: 42px; padding: 5px 20px; white-space: pre; }
    .card-gap { display: inline-grid; min-width: 64px; padding: 0 6px; border-bottom: 2px solid #55718d; text-align: center; vertical-align: baseline; }
    .card-gap.blank { display: inline; min-width: 0; padding: 0; border-bottom: 0; text-align: left; }
    .card-gap.blank .card-placeholder { display: none; }
    .card-placeholder, .card-answer { grid-area: 1 / 1; }
    .card-gap:has(.card-answer.revealed) .card-placeholder { visibility: hidden; }
    .card-gap:not(.blank):has(.card-answer.revealed) { border-bottom-color: #116452; background: #e0f4ed; color: #075244; }
    .card-label { position: absolute; right: calc(100% + 24px); top: 50%; transform: translateY(-50%); padding: 4px 14px; border-radius: 6px; background: #2e62ed; color: #fff; font: bold 24px/1.25 Arial, sans-serif; white-space: nowrap; }
    .card-label::after { content: ''; position: absolute; left: 100%; top: 50%; border: 10px solid transparent; border-left-color: #2e62ed; transform: translateY(-50%); }
    .card-note { max-width: 520px; margin: 0; align-self: center; color: #102f53; font: bold 27px/1.3 Arial, sans-serif; }
    .with-cards-right .card-context { left: auto; right: 60px; top: 250px; }
    .with-cards-right .card-box { min-width: 450px; font-size: 29px; }
    .with-cards-right .question-solution { left: 60px; right: auto; width: 540px; top: 235px; min-height: 0; padding: 18px 26px; font-size: 29px; }
    .with-cards-right .question-solution li + li { margin-top: 16px; }
    .with-card-context:not(.with-cards-right):not(.with-card-fill) .question-solution { top: auto; bottom: 28px; min-height: 0; padding: 14px 28px; font-size: 28px; }
    .with-card-context:not(.with-cards-right):not(.with-card-fill) .question-solution h2 { margin-bottom: 6px; font-size: 23px; }
    .with-card-context:not(.with-cards-right):not(.with-card-fill) .question-solution li + li { margin-top: 4px; }
    .with-card-solution .question-text { top: 90px; font-size: 32px; }
    .with-card-solution .question-lead { font-size: 25px; }
    .with-card-solution .question-solution { top: 305px; min-height: 0; padding: 12px 30px 18px; }
    .with-card-solution .question-solution h2 { margin-bottom: 8px; font-size: 22px; }
    .card-solution { display: flex; align-items: center; gap: 44px; }
    .card-solution .model-card .card-box { box-shadow: none; }
`;
// Durchgestrichene Kartenzeilen und Hinweis unter Karte und Stichpunkten: nur bei Verwendung eingebunden.
const cardStrikeStyles = `
    .card-strike { position: relative; }
    .card-strike:has(.card-strike-line.revealed) { color: #c43b47; }
    .card-strike-line { position: absolute; left: -4px; right: -4px; top: 50%; height: 2px; background: #c43b47; }
    @media print { .card-strike { color: #c43b47; } }
`;
const cardBottomNoteStyles = `
    .card-bottom-note { position: absolute; left: 60px; right: 60px; bottom: 24px; margin: 0; padding: 12px 24px; border-left: 8px solid #f3b33d; background: #fff; color: #102f53; font: bold 27px/1.3 Arial, sans-serif; box-shadow: 0 6px 18px #0b4a7540; }
`;
const usesCards = manifest.slides.some(slide => slide.context?.kind === 'cards' || slide.solution?.kind === 'cards');
// Lückencode (solution.kind "code-fill"): Code über die ganze Breite, Lücken gleich breit.
const codeFillStyles = `
    .code-fill-context { position: absolute; left: 60px; right: 60px; top: 250px; }
    .with-code-fill:has(.question-lead) .code-fill-context { top: 290px; }
    .code-fill-context .code-context { position: static; width: auto; padding: 14px 26px; font-size: 27px; line-height: 1.6; }
    .code-gap { display: inline-grid; min-width: 10ch; padding: 0 .3ch; border-bottom: 3px solid #55718d; text-align: center; vertical-align: baseline; line-height: 1.3; }
    .code-gap-placeholder, .code-gap-answer { grid-area: 1 / 1; }
    .code-gap-placeholder::before { content: '\\200b'; }
    .code-gap-answer { font-weight: normal; }
    .code-gap:has(.code-gap-answer.revealed) { border-bottom-color: #116452; background: #e0f4ed; }
    .code-fill-note { margin: 18px 0 0; color: #102f53; font: bold 27px/1.3 Arial, sans-serif; }
`;
const usesCodeFill = manifest.slides.some(slide => slide.solution?.kind === 'code-fill');
// Bildkontext (context.kind "images"): Bilder oben nebeneinander, Lösung darunter über die ganze Breite.
const imageContextStyles = `
    .with-image-context .question-text { top: 78px; font-size: 32px; }
    .image-context { position: absolute; left: 70px; right: 70px; top: 164px; display: grid; grid-template-columns: repeat(var(--image-count), minmax(0, 1fr)); gap: 28px; }
    .image-context-item { margin: 0; padding: 8px 10px 4px; border: 1px solid #c7d8e8; border-radius: 8px; background: #fff; text-align: center; }
    .image-context-item img { display: block; width: 100%; height: 165px; object-fit: contain; }
    .image-context-item figcaption { margin-top: 2px; color: #102f53; font: bold 22px/1.2 Arial, sans-serif; }
    .with-image-context .question-solution { top: 378px; bottom: 14px; min-height: 0; padding: 10px 28px; font-size: 24px; line-height: 1.25; }
    .with-image-context .question-solution h2 { margin-bottom: 4px; font-size: 22px; }
    .with-image-context .question-solution li + li { margin-top: 6px; }
`;
// Spaltenlösung (solution.kind "columns"): Überschriften gemeinsam, danach jede Spalte einzeln.
const columnSolutionStyles = `
    .with-column-solution .question-text { top: 90px; font-size: 34px; }
    .with-column-solution .question-solution { left: 50px; right: 50px; top: 200px; bottom: 16px; min-height: 0; padding: 12px 24px; font-size: 24px; line-height: 1.25; }
    .with-column-solution .question-solution h2 { margin-bottom: 4px; font-size: 22px; }
    .solution-columns { display: grid; grid-template-columns: repeat(var(--column-count), minmax(0, 1fr)); gap: 24px; }
    .solution-column-label { margin: 0 0 6px; color: #2e62ed; font: bold 28px/1.2 Arial, sans-serif; text-align: center; }
    .solution-column-body img { display: block; width: 100%; height: 180px; object-fit: contain; }
    .solution-column-body p { margin: 8px 0 0; }
    .solution-columns-caption { margin: 6px 0 0; color: #4a6178; font-size: 20px; text-align: right; }
    .solution-columns-note { margin: 8px 0 0; padding: 8px 16px; border-left: 6px solid #f3b33d; background: #fff8e6; font-weight: bold; }
`;
// Ausfülltabelle mit Code daneben (context.code): Code links, Tabelle rechts, Hinweis unter der Tabelle.
const fillTableCodeStyles = `
    .with-fill-table-code .fill-table-code { top: 255px; width: 605px; font-size: 21px; }
    .with-fill-table-code .fill-table-wrap { left: 690px; right: 60px; top: 255px; }
    .with-fill-table-code .table-note { position: absolute; left: -630px; right: 0; top: calc(100% + 24px); margin: 0; font-size: 26px; line-height: 1.3; }
    .with-fill-table-code .fill-table th:first-child, .with-fill-table-code .fill-table td:first-child { width: auto; text-align: center; }
`;
// Markierung in der Einleitung (slide.leadMarks): Hintergrund erscheint mit dem Lösungsschritt.
const leadMarkStyles = `
    .lead-mark { position: relative; isolation: isolate; }
    .lead-mark-bg { position: absolute; inset: -1px -4px; z-index: -1; border-radius: 4px; background: #ffd76a; box-shadow: inset 0 -4px 0 #d97706; }
`;

const usesCode = manifest.inlineCode === true || manifest.slides.some(slide =>
  slide.context?.kind === 'code' || slide.solution?.kind === 'code' || slide.context?.codeColumns !== undefined || slide.kind === 'code-struktogram' ||
  (slide.context?.kind === 'fill-table' && slide.context.code !== undefined));

const moduleFeatureStyles = `
    .module-feature { isolation: isolate; background: #102a24; color: #fff6e3; }
    .module-feature-background { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .module-feature::before { content: ''; position: absolute; inset: 0; z-index: 1;
      background: linear-gradient(90deg, transparent, #081d19b3 22%, #081d1977 72%, #081d1940); }
    .module-feature header, .module-feature .resource, .module-feature .module-feature-label,
    .module-feature .module-instruction { z-index: 2; }
    .module-feature header { position: absolute; left: 222px; top: 254px; width: 624px; height: auto; padding: 0;
      background: none; color: inherit; font: bold 72px/1.05 Georgia, serif; letter-spacing: -2px; }
    .module-feature-label { position: absolute; left: 226px; top: 196px; margin: 0;
      color: #ffda91; font: bold 23px/1.2 Arial, sans-serif; letter-spacing: 3px; text-transform: uppercase; }
    .module-feature .module-instruction { left: 226px; top: 355px; width: 580px; color: #fff6e3;
      font: 30px/1.36 Arial, sans-serif; text-wrap: pretty; }
    .module-feature .resource.single .resource-link { left: 226px; top: 478px; width: auto; height: 58px; gap: 20px;
      padding: 0 22px; border: 0; border-radius: 6px; background: #ffda91; color: #1a2a20; font: bold 23px/1 Arial, sans-serif; }
    .module-feature .resource-link::after { content: '↗'; font-size: 24px; }
    .module-feature .resource.single .qr-link { left: 872px; top: 167px; width: 328px; height: auto;
      padding: 10px; border: 1px solid #e8c581; border-radius: 15px; background: #fff;
      box-shadow: 0 14px 40px #03120cb3; }
    .module-feature .qr-link img { height: auto; }
    .module-feature a:focus-visible { outline: 4px solid #ffda91; outline-offset: 6px; }
`;

const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(manifest.id)} – Lernmodul-Präsentation</title>
  <style>
    :root { --scale: 1; }
    * { box-sizing: border-box; }
    html, body { width: 100%; height: 100%; margin: 0; }
    body { display: grid; place-items: center; overflow: hidden; background: #142235; }
    #shell { width: calc(1280px * var(--scale)); height: calc(720px * var(--scale)); }
    #deck { width: 1280px; height: 720px; position: relative; transform: scale(var(--scale)); transform-origin: top left; }
    .slide { display: none; position: absolute; inset: 0; overflow: hidden; background: linear-gradient(90deg, #148fe5, #d5efff); }
    .slide.active { display: block; }
    .slide header { height: 65px; padding: 11px 30px 0; background: #2e62ed; color: #fff; font: 35px/1.2 Arial, sans-serif; }
    .resource { position: absolute; inset: 0; font-family: 'Times New Roman', serif; color: #000; }
    .resource-link { position: absolute; display: flex; align-items: center; height: 86px; padding: 0 10px; border: 2px solid #000; background: #fff; color: #000; font-size: var(--link-size); line-height: 1; text-decoration: none; white-space: nowrap; }
    .resource-link:hover, .resource-link:focus-visible { text-decoration: underline; }
    .code { position: absolute; margin: 0; font-size: 48px; line-height: 1.2; white-space: nowrap; }
    .reveal-step { visibility: hidden; }
    .reveal-step.revealed { visibility: visible; }
    .qr-link { position: absolute; display: block; }
    .qr-link img { display: block; width: 100%; height: 100%; }
    .resource.single .resource-link { left: 10px; top: 335px; width: 734px; height: 88px; }
    .resource.single .code { left: 20px; top: 434px; font-size: 40px; }
    .resource.single .qr-link { left: 752px; top: 96px; width: 512px; height: 512px; }
    .resource.top .resource-link { left: 72px; top: 167px; width: 758px; }
    .resource.top .code { left: 95px; top: 259px; font-size: 30px; }
    .resource.top .qr-link { left: 912px; top: 95px; width: 250px; height: 250px; }
    .resource.bottom .resource-link { left: 72px; top: 486px; width: 758px; }
    .resource.bottom .code { left: 95px; top: 572px; font-size: 30px; }
    .resource.bottom .qr-link { left: 910px; top: 382px; width: 300px; height: 300px; }
    .module-slide .resource.single .resource-link { left: 72px; top: 228px; width: 730px; }
    .module-slide .resource.single .qr-link { left: 880px; top: 170px; width: 320px; height: 320px; }
    .module-instruction { position: absolute; left: 88px; top: 354px; margin: 0; font: 48px/1.2 Arial, sans-serif; }
    .module-slide .resource.single .code { left: 88px; top: 436px; font: 34px/1.2 Arial, sans-serif; }${manifest.slides.some(slide => slide.kind === 'module' && slide.feature) ? moduleFeatureStyles : ''}
    .code-label, .code-value { display: block; }
    .code-value { width: fit-content; margin-top: 8px; padding: 2px 20px; border: 3px solid #000; background: #fff; font: 700 76px/1.05 Consolas, 'Courier New', monospace; letter-spacing: 4px; }
    .resource.single .code-value { font-size: 104px; }
    .module-slide .resource.single .code-value { font-size: 120px; }
    .visual-figure { position: absolute; margin: 0; }
    .visual-figure img { display: block; width: 100%; height: auto; }
    .visual-slide.login-button .visual-figure { left: 380px; top: 235px; width: 520px; }
    .visual-slide.login-form .visual-figure { left: 120px; top: 190px; width: 1040px; }
    .visual-slide.task .visual-figure { left: 165px; top: 180px; width: 950px; box-shadow: 0 6px 18px #0b4a7540; }
    .visual-code { left: 135px; top: 405px; font: 68px/1.2 Arial, sans-serif; }
    .visual-code strong { font-family: Consolas, monospace; letter-spacing: 3px; }
    .question-slide { color: #102f53; font-family: Arial, sans-serif; }
    .question-text { position: absolute; left: 88px; right: 88px; top: 160px; font: 40px/1.2 Arial, sans-serif; }
    .question-lead { margin: 0 0 22px; font-size: 31px; }
    .question-prompt { margin: 0; font-weight: 700; }
    .question-solution { position: absolute; left: 88px; right: 88px; top: 365px; min-height: 220px; padding: 24px 32px; border-left: 8px solid #2e62ed; background: #fff; box-shadow: 0 6px 18px #0b4a7540; font: 32px/1.3 Arial, sans-serif; }
    .question-solution h2 { margin: 0 0 15px; font-size: 26px; color: #2e62ed; }
    .question-solution ul { margin: 0; padding-left: 36px; }
    .question-solution li + li { margin-top: 10px; }
    .with-robot-board { background: #fffefb; }
    .with-robot-board .question-text { left: 60px; right: 60px; top: 108px; font-size: 34px; }
    .with-robot-board .question-lead { font-size: 29px; margin-bottom: 14px; font-weight: normal; }
    .robot-review-board { position: absolute; left: 50px; top: 260px; width: 590px; height: 365px; margin: 0; display: flex; align-items: center; }
    .robot-review-board img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .with-robot-board .question-solution { left: 695px; right: 50px; top: 248px; padding: 0; border: 0; background: transparent; box-shadow: none; min-height: 0; }
    .with-robot-board .question-solution h2 { font-size: 25px; margin: 0 0 12px; }
    .struktogram { border: 2px solid #19334b; background: #fff; font: 28px/1.15 Arial, sans-serif; color: #19334b; }
    .ns-node + .ns-node { border-top: 2px solid #19334b; }
    .ns-command, .ns-loop-head { padding: 10px 17px; }
    .ns-loop-head { background: #d8f1f0; }
    .ns-loop-body { margin-left: 25px; border-left: 2px solid #19334b; border-top: 2px solid #19334b; }
    .ns-if-head { position: relative; height: 106px; background: #edf4fb; }
    .ns-if-head svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ns-if-head path { fill: none; stroke: #19334b; stroke-width: 2; vector-effect: non-scaling-stroke; }
    .ns-condition { position: absolute; top: 10px; left: 10px; right: 10px; text-align: center; font-size: 26px; }
    .ns-true, .ns-false { position: absolute; bottom: 9px; font-size: 24px; }
    .ns-true { left: 25px; }
    .ns-false { right: 25px; }
    .ns-branches { display: grid; grid-template-columns: 1fr 1fr; border-top: 2px solid #19334b; }
    .ns-branches > div + div { border-left: 2px solid #19334b; }
    .ns-branches .ns-command { padding: 12px 13px; font-size: 26px; }
    .ns-empty { text-align: center; }
    .conditional-rule { position: absolute; left: 60px; top: 280px; width: 550px; font: 29px/1.3 Arial, sans-serif; }
    .conditional-rule img { width: 330px; height: auto; display: block; margin-bottom: 32px; }
    .conditional-rule ul { margin: 0; padding-left: 28px; }
    .conditional-rule li + li { margin-top: 16px; }
    .with-conditional-rule .question-solution { top: 300px; }
    .link-summary-slide { background: #fffefb; color: #102f53; font-family: Arial, sans-serif; }
    .link-summary-slide a { color: #16639c; text-underline-offset: 8px; }
    .summary-main-link { position: absolute; left: 95px; top: 230px; margin: 0; font-size: 78px; font-weight: bold; }
    .summary-extra-link { position: absolute; left: 95px; top: 435px; margin: 0; font-size: 40px; }
    .with-summary-tasks .summary-main-link { top: 118px; font-size: 72px; }
    .summary-tasks { position: absolute; left: 95px; right: 95px; top: 245px; font-size: 32px; line-height: 1.25; }
    .summary-tasks p { margin: 0 0 15px; }
    .summary-tasks ol { margin: 0; padding-left: 43px; }
    .summary-tasks li + li { margin-top: 7px; }
    .with-summary-tasks .summary-extra-link { top: 575px; }
    .with-data-flow .question-text, .with-data-flow-solution .question-text { top: 105px; font-size: 35px; }
    .with-data-flow .question-lead, .with-data-flow-solution .question-lead { margin-bottom: 14px; font-size: 29px; }
    .dfd-context { position: absolute; left: 70px; top: 258px; width: 610px; height: 420px; margin: 0; }
    .dfd-svg { display: block; width: 100%; height: 100%; overflow: visible; font: 27px Arial, sans-serif; fill: #102f53; }
    .dfd-svg ellipse { fill: #fff; stroke: #193653; stroke-width: 2.5; }
    .dfd-edge { fill: none; stroke: #193653; stroke-width: 2.5; }
    .dfd-number { fill: #2e62ed; font-weight: bold; }
    .with-data-flow .question-solution { left: 710px; right: 65px; top: 270px; min-height: 0; padding: 20px 24px; font-size: 29px; }
    .with-data-flow .question-solution li + li { margin-top: 17px; }
    .with-data-flow-solution .question-solution { left: 70px; right: 65px; top: 258px; height: 420px; padding: 0; border: 0; background: none; box-shadow: none; }
    .with-data-flow-solution .question-solution h2 { display: none; }
    .with-data-flow-solution .dfd-svg { width: 610px; }
    .dfd-term { position: absolute; left: 645px; right: 0; top: 90px; margin: 0; padding: 20px 14px; background: #fff; font: 27px/1.6 Consolas, 'Courier New', monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
    .with-tree-paths .question-text { top: 115px; font-size: 36px; }
    .with-tree-paths .question-lead { margin-bottom: 14px; }
    .tree-paths { position: absolute; left: 88px; right: 88px; top: 306px; display: grid; gap: 18px; font: 27px/1.1 Arial, sans-serif; }
    .tree-path { display: grid; grid-template-columns: 135px 360px 105px 1fr; gap: 20px; align-items: center; }
    .tree-path strong { color: #102f53; font-size: 30px; }
    .tree-test, .tree-result { display: grid; place-items: center; min-height: 62px; padding: 8px 12px; border: 2px solid #193653; background: #fff; text-align: center; }
    .tree-answer { color: #193653; font-weight: bold; text-align: center; }
    .tree-answer::after { content: '→'; margin-left: 6px; }
    .with-tree-paths .question-solution { top: 510px; min-height: 170px; padding: 17px 28px; font-size: 26px; }
    .with-tree-paths .question-solution h2 { margin-bottom: 7px; font-size: 23px; }
    .with-tree-paths .question-solution li + li { margin-top: 3px; }
    .with-fill-table .question-text { top: 108px; font-size: 35px; }
    .with-fill-table .question-lead { margin-bottom: 12px; font-size: 28px; }
    .fill-table-wrap { position: absolute; left: 88px; right: 88px; top: 315px; font: 27px/1.15 Arial, sans-serif; }
    .fill-table { width: 100%; border-collapse: collapse; background: #fff; box-shadow: 0 6px 18px #0b4a7540; }
    .fill-table th, .fill-table td { height: 54px; padding: 6px 15px; border: 2px solid #97b5cc; text-align: center; }
    .fill-table th { background: #eaf3f7; color: #102f53; font-size: 25px; }
    .fill-table th:first-child, .fill-table td:first-child { width: 38%; text-align: left; }
    .fill-table .answer-cell { position: relative; }
    .fill-table .blank-slot { color: #6c8193; }
    .fill-table .filled { position: absolute; inset: 0; display: grid; place-items: center; background: #fff; color: #143b60; }
    .fill-table .corrected { color: #143b60; }
    .fill-table .correction-cell:has(.corrected.revealed) .wrong { text-decoration: line-through; color: #8b4850; }
    .table-note { margin: 14px 0 0; font-size: 28px; font-weight: bold; }
    .with-cloze .question-text { top: 108px; font-size: 35px; }
    .cloze-context { position: absolute; left: 88px; right: 88px; top: 280px; font: 35px/1.6 Arial, sans-serif; }
    .cloze-context > p { margin: 0 0 28px; }
    .cloze-slot { display: inline-grid; min-width: 100px; padding: 0 12px; border-bottom: 2px solid #102f53; vertical-align: baseline; text-align: center; white-space: nowrap; }
    .cloze-placeholder, .cloze-answer { grid-area: 1 / 1; }
    .cloze-slot:has(.cloze-answer.revealed) .cloze-placeholder { visibility: hidden; }
    .cloze-context .cloze-note { margin-top: 32px; font-size: 28px; font-weight: bold; }
    .with-fish-tree .question-text { top: 92px; font-size: 32px; }
    .with-fish-tree .question-lead { margin-bottom: 12px; font-size: 26px; }
    .with-fish-tree .question-solution { top: 300px; min-height: 382px; padding: 8px 15px; }
    .with-fish-tree .question-solution h2 { margin: 0; font-size: 23px; }
    .fish-tree-svg { display: block; width: 100%; height: 340px; overflow: visible; font-family: Arial, sans-serif; }
    .fish-tree-svg line { stroke: #193653; stroke-width: 2.5; }
    .fish-tree-svg .decision rect { fill: #eaf3f7; stroke: #193653; stroke-width: 2.5; }
    .fish-tree-svg .leaf rect { fill: #f2f3f4; stroke: #66727a; stroke-width: 2.5; }
    .fish-tree-svg g text { fill: #102f53; font-size: 23px; font-weight: bold; text-anchor: middle; }
    .fish-tree-svg .edge-label { fill: #102f53; font-size: 19px; text-anchor: middle; paint-order: stroke; stroke: #fff; stroke-width: 5; stroke-linejoin: round; }
    .with-schema .question-text { top: 105px; font-size: 35px; }
    .with-schema .question-lead { margin-bottom: 14px; font-size: 29px; }
    .with-schema .question-solution { top: 300px; min-height: 370px; padding: 15px 32px; }
    .with-schema .question-solution h2 { margin-bottom: 7px; font-size: 24px; }
    .schema-code { margin: 0; font: 29px/1.18 Consolas, 'Courier New', monospace; white-space: pre; }
    .schema-note { margin: 9px 0 0; font-size: 26px; font-weight: bold; }
    .with-sql-context .question-text { top: 118px; font-size: 38px; }
    .sql-context { position: absolute; left: 88px; right: 88px; top: 285px; margin: 0; padding: 20px 28px; background: #fff; box-shadow: 0 6px 18px #0b4a7540; color: #102f53; font: 31px/1.24 Consolas, 'Courier New', monospace; }
    .with-sql-context .question-solution { top: 485px; min-height: 190px; padding: 16px 28px; font-size: 27px; }
    .with-sql-context .question-solution h2 { margin-bottom: 8px; font-size: 23px; }
    .with-sql-context .question-solution li + li { margin-top: 5px; }
    .with-sql-solution .question-text { top: 135px; font-size: 38px; }
    .with-sql-solution .question-lead { margin-bottom: 15px; font-size: 30px; }
    .with-sql-solution .question-solution { top: 335px; min-height: 305px; padding: 20px 30px; }
    .with-sql-solution .question-solution h2 { margin-bottom: 12px; font-size: 24px; }
    .sql-code { margin: 0; color: #102f53; font: 31px/1.25 Consolas, 'Courier New', monospace; white-space: pre; }
    .with-sql-context.with-sql-solution .question-text { top: 118px; }
    .with-sql-context.with-sql-solution .question-solution { top: 485px; min-height: 190px; padding: 16px 28px; }
    .with-sql-context.with-sql-solution .question-solution h2 { margin-bottom: 8px; font-size: 23px; }
    .with-sql-context.with-sql-solution .sql-code { font-size: 27px; line-height: 1.24; }
    .sql-note { margin: 16px 0 0; font-size: 27px; }
    .with-source-tables .question-text { top: 105px; font-size: 35px; }
    .with-source-tables .question-lead { margin-bottom: 10px; font-size: 27px; }
    .source-tables { position: absolute; left: 70px; right: 70px; top: 250px; display: grid; grid-template-columns: repeat(var(--table-count), minmax(0, 1fr)); gap: 24px; align-items: start; }
    .source-table { width: 100%; border-collapse: collapse; background: #fff; font: 26px/1.15 Arial, sans-serif; }
    .source-table caption { padding: 0 0 12px; color: #102f53; text-align: left; font-size: 29px; font-weight: bold; }
    .source-table th, .source-table td { height: 42px; padding: 5px 10px; border: 2px solid #97b5cc; text-align: left; white-space: nowrap; }
    .source-table th { background: #eaf3f7; font-size: 24px; }
    .source-table .numeric-cell { text-align: right; }
    .source-tables.tables-fit-content { display: flex; justify-content: center; }
    .source-tables.tables-fit-content .source-table { width: max-content; }
    .column-key { display: block; margin-top: 3px; font-size: 18px; font-weight: normal; }
    .with-compact-tables .question-text { top: 100px; font-size: 33px; }
    .with-compact-tables .question-lead { font-size: 26px; margin-bottom: 12px; }
    .with-compact-tables > .source-tables { top: 230px; }
    .with-compact-tables > .source-tables .source-table caption { font-size: 27px; padding-bottom: 10px; }
    .with-compact-tables > .source-tables .source-table th { font-size: 23px; }
    .with-compact-tables > .source-tables .source-table td { height: 37px; font-size: 25px; padding: 3px 10px; }
    .with-source-tables.with-compact-tables .question-solution { top: 530px; font-size: 27px; }
    .with-compact-tables:has(> .source-tables tr:nth-child(4)):not(:has(> .source-tables tr:nth-child(5))) .question-solution { top: 490px; }
    .with-compact-tables:not(:has(> .source-tables tr:nth-child(4))) .question-solution { top: 450px; }
    .with-source-tables .question-solution { top: 520px; min-height: 0; padding: 16px 28px; font-size: 28px; }
    .with-source-tables .question-solution h2 { margin-bottom: 8px; font-size: 23px; }
    .with-source-tables .question-solution li + li { margin-top: 5px; }
    .with-table-solution .question-solution { top: 235px; min-height: 0; }
    .with-source-tables.with-compact-tables.with-table-solution .question-solution { top: 235px; }
    .with-table-solution .question-solution .source-tables { position: static; }
    .with-table-solution .question-solution .source-table caption { font-size: 26px; }
    .with-table-solution .question-solution .source-table th, .with-table-solution .question-solution .source-table td { height: 49px; text-align: left; }
    .with-table-solution:has(.question-solution.revealed) > .source-tables { visibility: hidden; }
    .class-diagram { display: flex; align-items: center; justify-content: center; margin: 12px 0 0; }
    .class-box { display: grid; place-items: center; width: 255px; height: 105px; border: 3px solid #193653; background: #f5faff; font-weight: bold; text-align: center; }
    .class-relation { display: flex; align-items: center; justify-content: space-between; width: 250px; height: 3px; background: #193653; }
    .class-relation span { position: relative; top: -23px; background: #fff; padding: 0 5px; font-size: 29px; }
${manifest.slides.some(slide => slide.solution?.kind === 'relationships' || slide.kind === 'relationship-summary') ? relationshipStyles : ''}${manifest.slides.some(slide => slide.context?.kind === 'schemas' || slide.solution?.kind === 'schemas' || slide.diagram?.kind === 'pair') ? schemaCardStyles : ''}${manifest.slides.some(slide => slide.context?.kind === 'sql' && slide.context.tables !== undefined) ? sqlTableStyles : ''}${usesCode ? codeStyles : ''}${usesCodeFill ? codeFillStyles : ''}${slidesHtml.includes('class="train-figure') ? trainStyles : ''}${usesCards ? cardStyles : ''}${slidesHtml.includes('class="card-strike"') ? cardStrikeStyles : ''}${slidesHtml.includes('class="card-bottom-note ') ? cardBottomNoteStyles : ''}${slidesHtml.includes('class="code-struktogram"') ? codeStruktogramStyles : ''}${/cs-while|cs-loop-branch|code-struktogram-result|with-code-struktogram-question/.test(slidesHtml) ? codeStruktogramLoopStyles : ''}${/cs-change-branch|cs-for-cond/.test(slidesHtml) ? codeStruktogramForStyles : ''}${slidesHtml.includes('fill-table-code') ? fillTableCodeStyles : ''}${slidesHtml.includes('class="image-context"') ? imageContextStyles : ''}${slidesHtml.includes('class="solution-columns"') ? columnSolutionStyles : ''}${slidesHtml.includes('class="lead-mark"') ? leadMarkStyles : ''}${slidesHtml.includes('class="particle-mixing"') ? particleMixingStyles : ''}
    .sequence-line { position: absolute; left: 66px; right: 66px; top: 430px; display: flex; align-items: center; justify-content: center; gap: 12px; font-family: Arial, sans-serif; }
    .sequence-item { display: flex; align-items: center; justify-content: center; gap: 12px; width: 330px; height: 135px; padding: 16px; border: 2px solid #000; background: #fff; font-size: 30px; text-align: center; white-space: nowrap; }
    .sequence-item.current { border: 6px solid #2e62ed; font-weight: bold; }
    .sequence-number { font-size: 42px; }
    .sequence-arrow { color: #17355b; font-size: 49px; line-height: 1; }
    .repeat-slide { font-family: Arial, sans-serif; color: #102f53; }
    .repeat-slide header { font-size: 32px; padding-right: 280px; }
    .repeat-board { position: absolute; left: 100px; top: 105px; width: 1080px; margin: 0; }
    .repeat-board img { display: block; width: 100%; height: auto; }
    .robot-block { display: flex; align-items: center; justify-content: center; min-height: 51px; border-radius: 11px; background: #824aa9; box-shadow: 0 4px 0 #5e337f; color: white; font-size: 26px; white-space: nowrap; }
    .repeat-start { position: absolute; left: 92px; top: 398px; display: flex; gap: 18px; }
    .repeat-start .robot-block { width: 275px; }
    .repeat-many { position: absolute; left: 92px; right: 92px; top: 477px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 15px 12px; }
    .repeat-many .robot-block { min-width: 0; font-size: 22px; }
    .repeat-punchline { position: absolute; left: 92px; bottom: 23px; margin: 0; font-size: 35px; font-weight: 700; }
    .repeat-solution { position: absolute; left: 150px; right: 150px; top: 405px; display: flex; align-items: center; gap: 130px; }
    .loop-shell { width: 500px; min-height: 190px; border-radius: 13px; background: #3bb2b2; box-shadow: 0 6px 0 #238787; }
    .loop-head { padding: 20px 30px 10px; color: #fff; font-size: 42px; }
    .loop-head strong { display: inline-block; min-width: 70px; padding: 0 7px; border-radius: 8px; background: #e8f4f5; color: #103c43; text-align: center; }
    .loop-body { min-height: 95px; padding: 10px 30px 22px 65px; }
    .loop-body .robot-block { width: 350px; height: 60px; }
    .repeat-payoff { display: grid; justify-items: start; color: #102f53; }
    .repeat-payoff strong { font-size: 92px; line-height: 1; }
    .repeat-payoff span { margin-left: 10px; font-size: 34px; font-weight: bold; }
    .repeat-payoff small { margin-top: 14px; font-size: 29px; }
    .repeat-rule-note { position: absolute; left: 150px; bottom: 30px; margin: 0; font-size: 33px; font-weight: 700; }
    .repeat-task-instruction { margin: 52px 88px 0; font-size: 39px; line-height: 1.25; }
    .repeat-task-list { display: grid; gap: 16px; margin: 45px 100px 0 142px; padding: 0; font-size: 33px; }
    .repeat-task-list li { padding: 10px 20px 10px 12px; }
    .repeat-task-list li.current { background: #fff; border-left: 9px solid #2e62ed; font-weight: bold; }
    nav { position: absolute; right: 18px; top: 11px; display: flex; gap: 8px; align-items: center; padding: 5px 8px; border-radius: 8px; background: #ffffffeb; font: 16px Arial, sans-serif; }
    nav button { min-width: 38px; height: 34px; border: 1px solid #8c99a8; border-radius: 5px; background: #fff; color: #182737; font: 21px Arial, sans-serif; cursor: pointer; }
    nav #open-presenter { width: auto; padding: 0 10px; font-size: 16px; }
    nav button:disabled { opacity: .4; cursor: default; }
    nav output { min-width: 52px; text-align: center; }
    #presenter-shell { display: none; }
    body.presenter-mode { display: block; overflow: auto; color: #fff; font-family: Arial, sans-serif; }
    body.presenter-mode #shell { display: none; }
    body.presenter-mode #presenter-shell { display: block; width: 100%; padding: 20px 24px 28px; }
    .presenter-toolbar { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
    .presenter-toolbar h1 { margin: 0 auto 0 0; font-size: 24px; }
    .presenter-toolbar output { font-size: 17px; }
    .presenter-toolbar button { min-width: 96px; padding: 9px 14px; border: 1px solid #aebccd; border-radius: 6px; background: #fff; color: #182737; font: 17px Arial, sans-serif; cursor: pointer; }
    .presenter-toolbar button:disabled { opacity: .4; cursor: default; }
    .presenter-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 24px; }
    .presenter-panel { min-width: 0; }
    .presenter-notes { grid-column: 1 / -1; padding: 14px 18px; border-left: 4px solid #70b7ff; background: #26364a; font-size: 18px; line-height: 1.45; }
    .presenter-notes[hidden] { display: none; }
    .presenter-panel h2 { margin: 0 0 10px; font-size: 20px; font-weight: normal; }
    .presenter-stage { position: relative; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; background: #26364a; box-shadow: 0 8px 24px #0006; }
    .presenter-stage .slide { display: block; width: 1280px; height: 720px; inset: 0 auto auto 0; transform-origin: top left; }
    .presenter-empty { display: grid; place-items: center; height: 100%; color: #ccd6e1; font-size: 20px; }
    @media (max-width: 900px) { .presenter-grid { grid-template-columns: 1fr; } .presenter-toolbar { flex-wrap: wrap; } }
    @media print {
      @page { size: 13.333in 7.5in; margin: 0; }
      html, body { width: auto; height: auto; overflow: visible; display: block; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      #shell, #deck { width: 1280px; height: auto; transform: none; }
      .slide, .slide.active { display: block; position: relative; width: 1280px; height: 720px; break-after: page; page-break-after: always; }
      .slide:last-child { break-after: auto; page-break-after: auto; }
      .reveal-step { visibility: visible; }
      .with-table-solution > .source-tables { visibility: hidden; }
      .fill-table .blank-slot { visibility: hidden; }
      .fill-table .wrong { text-decoration: line-through; }
      nav { display: none; }
      #presenter-shell { display: none !important; }
    }
  </style>
</head>
<body>
  <div id="shell"><main id="deck">${slidesHtml}
    <nav aria-label="Foliennavigation">
      <button id="open-presenter" type="button" title="Referentenansicht in einem zweiten Fenster öffnen">Referentenansicht</button>
      <button id="previous" type="button" aria-label="Vorherige Folie">‹</button>
      <output id="counter" aria-live="polite"></output>
      <button id="next" type="button" aria-label="Nächster Schritt">›</button>
    </nav>
  </main></div>
  <div id="presenter-shell">
    <div class="presenter-toolbar">
      <h1>Referentenansicht</h1>
      <output id="presenter-status" aria-live="polite"></output>
      <button id="presenter-previous" type="button">Zurück</button>
      <button id="presenter-next" type="button">Weiter</button>
    </div>
    <div class="presenter-grid">
      <section class="presenter-panel" aria-label="Aktuelle Folie">
        <h2>Aktuelle Folie</h2>
        <div class="presenter-stage" id="presenter-current-stage"></div>
      </section>
      <section class="presenter-panel" aria-label="Nächste Folie">
        <h2>Nächste Folie</h2>
        <div class="presenter-stage" id="presenter-next-stage"></div>
      </section>
      <section class="presenter-notes" id="presenter-notes" aria-label="Sprechernotiz" hidden></section>
    </div>
  </div>
  <script>
    const slides = [...document.querySelectorAll('.slide')];
    const presenterMode = new URLSearchParams(location.search).get('presenter') === '1';
    const previous = document.getElementById('previous');
    const next = document.getElementById('next');
    const counter = document.getElementById('counter');
    let current = 0;
    let revealed = 0;
    let presenterWindow = null;
    const stepCount = index => Math.max(0, ...[...slides[index].querySelectorAll('.reveal-step')].map(item => Number(item.dataset.step)));
    function fit() {
      const scale = Math.min(innerWidth / 1280, innerHeight / 720);
      document.documentElement.style.setProperty('--scale', Math.max(0.1, scale));
    }
    function sendPresenterState() {
      if (presenterWindow && !presenterWindow.closed) {
        presenterWindow.postMessage({ channel: 'module-presentation', type: 'state', index: current, revealed }, '*');
      }
    }
    function show(index, step = 0, updateHash = true) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      revealed = Math.max(0, Math.min(stepCount(current), step));
      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === current);
        slide.setAttribute('aria-hidden', String(i !== current));
        slide.querySelectorAll('.reveal-step').forEach(item => {
          item.classList.toggle('revealed', i === current && Number(item.dataset.step) <= revealed);
        });
      });
      counter.value = (current + 1) + ' / ' + slides.length;
      previous.disabled = current === 0 && revealed === 0;
      next.disabled = current === slides.length - 1 && revealed === stepCount(current);
      if (updateHash) history.replaceState(null, '', '#folie-' + (current + 1) + (revealed ? '-schritt-' + revealed : ''));
      sendPresenterState();
    }
    function advance() {
      if (revealed < stepCount(current)) show(current, revealed + 1);
      else if (current < slides.length - 1) show(current + 1);
    }
    function back() {
      if (revealed > 0) show(current, revealed - 1);
      else if (current > 0) show(current - 1, stepCount(current - 1));
    }
    function scalePresenterSlides() {
      document.querySelectorAll('.presenter-stage').forEach(stage => {
        const slide = stage.querySelector('.slide');
        if (slide) slide.style.transform = 'scale(' + stage.clientWidth / 1280 + ')';
      });
    }
    function showPresenterSlide(stage, index, step) {
      if (index >= slides.length) {
        const empty = document.createElement('div');
        empty.className = 'presenter-empty';
        empty.textContent = 'Keine weitere Folie';
        stage.replaceChildren(empty);
        return;
      }
      const clone = slides[index].cloneNode(true);
      clone.removeAttribute('id');
      // SVG references must point to this preview, not to the hidden main deck.
      const svgIds = new Map();
      clone.querySelectorAll('svg [id]').forEach(element => {
        const originalId = element.id;
        element.id = stage.id + '-' + originalId;
        svgIds.set(originalId, element.id);
      });
      clone.querySelectorAll('svg, svg *').forEach(element => {
        [...element.attributes].forEach(attribute => {
          const value = attribute.value.replace(/url\\(#([^)]+)\\)/g, (match, id) =>
            svgIds.has(id) ? 'url(#' + svgIds.get(id) + ')' : match);
          if (value !== attribute.value) element.setAttribute(attribute.name, value);
        });
      });
      clone.classList.add('active');
      clone.setAttribute('aria-hidden', 'false');
      clone.querySelectorAll('.reveal-step').forEach(item => {
        item.classList.toggle('revealed', Number(item.dataset.step) <= step);
      });
      stage.replaceChildren(clone);
      scalePresenterSlides();
    }
    if (presenterMode) {
      document.body.classList.add('presenter-mode');
      const currentStage = document.getElementById('presenter-current-stage');
      const nextStage = document.getElementById('presenter-next-stage');
      const status = document.getElementById('presenter-status');
      const notes = document.getElementById('presenter-notes');
      const presenterPrevious = document.getElementById('presenter-previous');
      const presenterNext = document.getElementById('presenter-next');
      presenterPrevious.disabled = true;
      presenterNext.disabled = true;
      function renderPresenter(index, step) {
        showPresenterSlide(currentStage, index, step);
        const note = slides[index].dataset.speakerNote;
        notes.hidden = !note;
        notes.textContent = note ?? '';
        const total = stepCount(index);
        if (step < total) showPresenterSlide(nextStage, index, step + 1);
        else showPresenterSlide(nextStage, index + 1, 0);
        const stepLabel = slides[index].classList.contains('question-slide') ? 'Frage' : slides[index].classList.contains('relationship-summary-slide') ? 'Darstellung' : slides[index].classList.contains('repeat-slide') || slides[index].classList.contains('link-summary-slide') ? 'Einblendungen' : 'Lehrercodes';
        status.value = 'Folie ' + (index + 1) + ' / ' + slides.length + ' · ' + stepLabel + ' ' + step + ' / ' + total;
        presenterPrevious.disabled = index === 0 && step === 0;
        presenterNext.disabled = index === slides.length - 1 && step === total;
      }
      addEventListener('message', event => {
        if (event.source !== window.opener || event.data?.channel !== 'module-presentation' || event.data.type !== 'state') return;
        renderPresenter(event.data.index, event.data.revealed);
      });
      presenterPrevious.addEventListener('click', () => window.opener?.postMessage({ channel: 'module-presentation', type: 'command', command: 'back' }, '*'));
      presenterNext.addEventListener('click', () => window.opener?.postMessage({ channel: 'module-presentation', type: 'command', command: 'advance' }, '*'));
      addEventListener('keydown', event => {
        const command = ['ArrowRight', 'PageDown', ' '].includes(event.key) ? 'advance' : ['ArrowLeft', 'PageUp'].includes(event.key) ? 'back' : null;
        if (command) {
          event.preventDefault();
          window.opener?.postMessage({ channel: 'module-presentation', type: 'command', command }, '*');
        }
      });
      new ResizeObserver(scalePresenterSlides).observe(currentStage);
      new ResizeObserver(scalePresenterSlides).observe(nextStage);
      window.opener?.postMessage({ channel: 'module-presentation', type: 'ready' }, '*');
    } else {
      previous.addEventListener('click', back);
      next.addEventListener('click', advance);
      document.getElementById('open-presenter').addEventListener('click', () => {
        if (presenterWindow && !presenterWindow.closed) {
          presenterWindow.focus();
          sendPresenterState();
          return;
        }
        const presenterUrl = new URL(location.href);
        presenterUrl.searchParams.set('presenter', '1');
        presenterUrl.hash = '';
        presenterWindow = window.open(presenterUrl.href, 'module-presenter', 'width=1400,height=850');
        if (presenterWindow) presenterWindow.focus();
      });
      addEventListener('message', event => {
        if (event.source !== presenterWindow || event.data?.channel !== 'module-presentation') return;
        if (event.data.type === 'ready') sendPresenterState();
        if (event.data.type === 'command' && event.data.command === 'advance') advance();
        if (event.data.type === 'command' && event.data.command === 'back') back();
      });
      addEventListener('keydown', event => {
        if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); advance(); }
        if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); back(); }
        if (event.key === 'Home') show(0);
        if (event.key === 'End') show(slides.length - 1, stepCount(slides.length - 1));
      });
      addEventListener('hashchange', () => {
        const match = location.hash.match(/^#folie-(\\d+)(?:-schritt-(\\d+))?$/);
        if (match) show(Number(match[1]) - 1, Number(match[2] ?? 0), false);
      });
      addEventListener('resize', fit);
      fit();
      const match = location.hash.match(/^#folie-(\\d+)(?:-schritt-(\\d+))?$/);
      show(match ? Number(match[1]) - 1 : 0, match ? Number(match[2] ?? 0) : 0, false);
    }
  </script>${slidesHtml.includes('class="particle-mixing"') ? particleMixingScript : ''}
</body>
</html>`;

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, html.replace(/^[ \t]+$/gm, ''), { flag: process.argv.includes('--overwrite') ? 'w' : 'wx' });
console.log(outputPath);
