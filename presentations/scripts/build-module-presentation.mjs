import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const workspaceDir = path.resolve(import.meta.dirname, '../..');
const manifestPath = path.resolve(process.argv[2] ?? path.join(workspaceDir, 'presentations/modules/inf10-datenbanken/presentation.json'));
const manifestDir = path.dirname(manifestPath);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));

const runtimeModules = process.env.CODEX_PRESENTATION_NODE_MODULES;
const skillDir = process.env.CODEX_PRESENTATION_SKILL_DIR;
const pythonExecutable = process.env.CODEX_PRESENTATION_PYTHON;
if (!runtimeModules || !skillDir || !pythonExecutable) {
  throw new Error('CODEX_PRESENTATION_NODE_MODULES, CODEX_PRESENTATION_SKILL_DIR und CODEX_PRESENTATION_PYTHON müssen gesetzt sein.');
}
process.env.RUNTIME_NODE_MODULES = runtimeModules;

const { Presentation, PresentationFile, FileBlob } = await import(
  pathToFileURL(path.join(runtimeModules, '@oai/artifact-tool/dist/artifact_tool.mjs')).href
);
const { finalizePresentation } = await import(
  pathToFileURL(path.join(skillDir, 'container_tools/artifact_tool_utils.mjs')).href
);

if (!/^[a-z0-9][a-z0-9-]*$/.test(manifest.id)) throw new Error('Ungültige Modul-ID');
if (!Array.isArray(manifest.slides) || manifest.slides.length === 0) throw new Error('Keine Folien definiert');
if (!manifest.resources || typeof manifest.resources !== 'object') throw new Error('Keine Ressourcen definiert');

const resources = new Map();
const websiteRoot = path.resolve(workspaceDir, '../unterricht');
for (const [id, item] of Object.entries(manifest.resources)) {
  if (!/^https:\/\//.test(item.url ?? '')) throw new Error(`Ungültige HTTPS-Adresse bei ${id}`);
  if (item.websitePath) {
    const websiteFile = path.resolve(websiteRoot, item.websitePath);
    if (!websiteFile.startsWith(websiteRoot + path.sep)) throw new Error(`Website-Pfad außerhalb des Repositories: ${id}`);
    await fs.access(websiteFile);
  }
  const qrPath = path.resolve(manifestDir, item.qr ?? '');
  if (!qrPath.startsWith(workspaceDir + path.sep)) throw new Error(`QR-Datei außerhalb des Arbeitsbereichs: ${id}`);
  const qr = await fs.readFile(qrPath);
  const extension = path.extname(qrPath).toLowerCase();
  const contentType = extension === '.svg' ? 'image/svg+xml' : extension === '.png' ? 'image/png' : null;
  if (!contentType) throw new Error(`QR-Datei muss SVG oder PNG sein: ${id}`);
  resources.set(id, { ...item, qr, contentType });
}

const outputPath = path.resolve(process.argv[3] ?? path.join(workspaceDir, 'presentations/output', `${manifest.id}.pptx`));
if (!outputPath.startsWith(workspaceDir + path.sep)) throw new Error('Ausgabe muss im Arbeitsbereich liegen');
if (path.extname(outputPath).toLowerCase() !== '.pptx') throw new Error('Ausgabe muss eine PPTX-Datei sein');
const pdfPath = outputPath.replace(/\.pptx$/i, '.pdf');
for (const file of [outputPath, pdfPath]) {
  try { await fs.access(file); throw new Error(`Ausgabe existiert bereits: ${file}`); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const buildDir = path.join(workspaceDir, 'presentations/.build', manifest.id);
await fs.mkdir(buildDir, { recursive: true });
await fs.mkdir(path.dirname(outputPath), { recursive: true });

const W = 1280;
const H = 720;
const blue = '#2E62ED';
const black = '#000000';
const deck = Presentation.create({ slideSize: { width: W, height: H } });

function addText(slide, name, value, box, style, link) {
  const shape = slide.shapes.add({
    geometry: 'textbox', name, position: box,
    fill: style.boxFill ?? 'none',
    line: style.boxLine ?? { style: 'solid', fill: 'none', width: 0 },
  });
  shape.text = value;
  shape.text.style = {
    typeface: style.font,
    fontSize: style.size,
    color: style.color ?? black,
    autoFit: 'none',
    wrap: 'none',
    verticalAlignment: 'middle',
    alignment: style.align ?? 'left',
    insets: { left: style.inset ?? 8, right: 4, top: 0, bottom: 0 },
  };
  if (link) {
    const range = shape.text.get(value);
    range.link = { uri: link, isExternal: true };
    range.underline = 'none';
  }
  return shape;
}

function addQr(slide, id, item, box) {
  slide.images.add({
    blob: item.qr,
    contentType: item.contentType,
    alt: `QR-Code für ${item.url}`,
    fit: 'contain',
    position: box,
  });
}

function addResource(slide, id, item, placement, single) {
  const codeText = item.teacherCode ? `${item.codeLabel ?? 'Lehrercode'}: ${item.teacherCode}` : null;
  const linkSize = single ? 61 : item.url.length > 34 ? 43 : 55;
  const linkBox = single
    ? { left: 10, top: 335, width: 734, height: 88 }
    : { left: 72, top: placement === 'top' ? 167 : 486, width: 758, height: 86 };
  addText(slide, `${id}-link`, item.displayUrl ?? item.url, linkBox, {
    font: 'Times New Roman', size: linkSize, inset: 10,
    boxFill: '#FFFFFF', boxLine: { style: 'solid', fill: black, width: 2 },
  }, item.url);
  if (codeText) {
    const codeBox = single
      ? { left: 20, top: 434, width: 730, height: 66 }
      : { left: 95, top: placement === 'top' ? 259 : 577, width: 730, height: 70 };
    addText(slide, `${id}-teacher-code`, codeText, codeBox, {
      font: 'Times New Roman', size: single ? 56 : 48, inset: 0,
    });
  }
  const qrBox = single
    ? { left: 752, top: 96, width: 512, height: 512 }
    : placement === 'top'
      ? { left: 912, top: 95, width: 250, height: 250 }
      : { left: 910, top: 382, width: 300, height: 300 };
  addQr(slide, id, item, qrBox);
}

function addModule(slide, id, item, instruction) {
  addText(slide, `${id}-link`, item.displayUrl ?? item.url,
    { left: 72, top: 228, width: 730, height: 86 },
    { font: 'Times New Roman', size: 61, inset: 10,
      boxFill: '#FFFFFF', boxLine: { style: 'solid', fill: black, width: 2 } }, item.url);
  addQr(slide, id, item, { left: 880, top: 170, width: 320, height: 320 });
  addText(slide, `${id}-instruction`, instruction,
    { left: 88, top: 354, width: 750, height: 68 },
    { font: 'Arial', size: 48, inset: 0 });
  if (item.teacherCode) {
    addText(slide, `${id}-teacher-code`, `${item.codeLabel ?? 'Lehrercode'}: ${item.teacherCode}`,
      { left: 88, top: 520, width: 1050, height: 55 },
      { font: 'Arial', size: 34, inset: 0 });
  }
}

for (const [slideIndex, definition] of manifest.slides.entries()) {
  if (!definition.title || !Array.isArray(definition.resources) || ![1, 2].includes(definition.resources.length)) {
    throw new Error(`Folie ${slideIndex + 1}: Titel und ein oder zwei Ressourcen erforderlich`);
  }
  if (definition.kind === 'module' && (definition.resources.length !== 1 || typeof definition.instruction !== 'string' || !definition.instruction.trim())) {
    throw new Error(`Folie ${slideIndex + 1}: Modulfolien benötigen eine Ressource und eine Anweisung`);
  }
  const slide = deck.slides.add();
  slide.background.fill = 'linear(0deg, #148FE5 0%, #D5EFFF 100%)';
  slide.shapes.add({
    geometry: 'rect', name: 'blauer-kopfbereich',
    position: { left: 0, top: 0, width: W, height: 65 },
    fill: blue, line: { style: 'solid', fill: 'none', width: 0 },
  });
  addText(slide, 'folientitel', definition.title,
    { left: 25, top: 8, width: 1200, height: 50 },
    { font: 'Arial', size: 35, color: '#FFFFFF', inset: 6 });

  if (definition.kind === 'module') {
    const id = definition.resources[0];
    const item = resources.get(id);
    if (!item) throw new Error(`Folie ${slideIndex + 1}: unbekannte Ressource ${id}`);
    addModule(slide, id, item, definition.instruction);
  } else if (definition.resources.length === 1) {
    const id = definition.resources[0];
    const item = resources.get(id);
    if (!item) throw new Error(`Folie ${slideIndex + 1}: unbekannte Ressource ${id}`);
    addResource(slide, id, item, 'middle', true);
  } else {
    for (const [index, id] of definition.resources.entries()) {
      const item = resources.get(id);
      if (!item) throw new Error(`Folie ${slideIndex + 1}: unbekannte Ressource ${id}`);
      addResource(slide, id, item, index === 0 ? 'top' : 'bottom', false);
    }
  }
  slide.speakerNotes.textFrame.setText([
    `Modul: ${manifest.id}`,
    ...definition.resources.map(id => {
      const item = resources.get(id);
      return `${id}: ${item.url}${item.websitePath ? `; Website-Pfad: ${item.websitePath}` : ''}${item.teacherCode ? `; Lehrercode für das Sicherungsblatt: ${item.teacherCode}` : ''}`;
    }),
    manifest.teacherCodeSource ? `Lehrercodes: ${manifest.teacherCodeSource}` : '',
  ].filter(Boolean).join('\n'));
}

const sourcePath = manifest.sourcePresentation ? path.resolve(manifestDir, manifest.sourcePresentation) : null;
const sourceSha256 = sourcePath ? crypto.createHash('sha256').update(await fs.readFile(sourcePath)).digest('hex') : null;
if (manifest.teacherCodeSource) await fs.access(path.resolve(manifestDir, manifest.teacherCodeSource));
const candidatePath = path.join(buildDir, 'candidate.pptx');
await (await PresentationFile.exportPptx(deck)).save(candidatePath);
const fontPolicy = sourcePath
  ? { basis: 'reference', families: ['Arial', 'Times New Roman'], referencePath: sourcePath, referenceSha256: sourceSha256 }
  : { basis: 'design', families: ['Arial', 'Times New Roman'] };
await finalizePresentation({
  workspaceDir,
  candidatePath,
  finalPath: outputPath,
  pythonExecutable,
  integrityValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(skillDir, 'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs: ['--expected-slide-size-emu', '12192000,6858000', '--validate-heading-fit'],
  explicitTotalSlideCount: manifest.slides.length,
  requiredNativeTableOwnerSlides: [],
  requiredNativeChartOwnerSlides: [],
  fontPolicy,
  verifyArtifactToolImport: true,
  receiptPath: path.join(buildDir, `${path.basename(outputPath)}.validation.json`),
});

const finalDeck = await PresentationFile.importPptx(await FileBlob.load(outputPath));
const previewPaths = [];
for (let i = 0; i < finalDeck.slides.items.length; i++) {
  const png = await finalDeck.slides.getItem(i).export({ format: 'png', scale: 2 });
  const previewPath = path.join(buildDir, `slide-${i + 1}.png`);
  await fs.writeFile(previewPath, new Uint8Array(await png.arrayBuffer()));
  previewPaths.push(previewPath);
}
await new Promise((resolve, reject) => execFile(
  pythonExecutable,
  [path.join(import.meta.dirname, 'export-slides-pdf.py'), pdfPath, ...previewPaths],
  (error, stdout, stderr) => error ? reject(new Error(stderr || error.message)) : resolve(stdout),
));
console.log(`${outputPath}\n${pdfPath}`);
