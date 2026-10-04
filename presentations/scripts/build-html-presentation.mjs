import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(scriptDir, '../..');
const manifestPath = path.resolve(process.argv[2] ?? path.join(workspaceDir, 'presentations/modules/inf10-datenbanken/presentation.json'));
const manifestDir = path.dirname(manifestPath);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
if (manifest.outputHtml !== undefined &&
    (typeof manifest.outputHtml !== 'string' || !manifest.outputHtml.trim() || path.isAbsolute(manifest.outputHtml))) {
  throw new Error('outputHtml muss ein relativer Pfad im Arbeitsbereich sein');
}
const defaultOutput = manifest.outputHtml
  ? path.resolve(workspaceDir, manifest.outputHtml)
  : path.join(workspaceDir, 'presentations/output', `${manifest.id}.html`);
const outputPath = path.resolve(process.argv[3] ?? defaultOutput);

if (!/^[a-z0-9][a-z0-9-]*$/.test(manifest.id)) throw new Error('Ungültige Modul-ID');
if (!outputPath.startsWith(workspaceDir + path.sep) || path.extname(outputPath).toLowerCase() !== '.html') {
  throw new Error('Die HTML-Ausgabe muss im Arbeitsbereich liegen');
}
if (!Array.isArray(manifest.slides) || manifest.slides.length === 0) throw new Error('Keine Folien definiert');

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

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
  const size = single ? (displayUrl.length > 38 ? 34 : 61) : displayUrl.length > 34 ? 43 : 55;
  const code = resource.teacherCode
    ? `<p class="code reveal-step" data-step="1">${escapeHtml(resource.codeLabel ?? 'Lehrercode')}: ${escapeHtml(resource.teacherCode)}</p>`
    : '';
  return `<div class="resource ${single ? 'single' : placement}" style="--link-size:${size}px">
    <a class="resource-link" href="${escapeHtml(resource.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(displayUrl)}</a>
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

function renderQuestionSolution(solution, slideNumber) {
  if (solution.kind === 'bullets' && Array.isArray(solution.items) &&
      solution.items.length > 0 && solution.items.every(item => typeof item === 'string' && item.trim())) {
    return `<ul>${solution.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  }
  if (solution.kind === 'class-diagram' &&
      ['left', 'right', 'leftMultiplicity', 'rightMultiplicity'].every(key => typeof solution[key] === 'string' && solution[key].trim())) {
    return `<div class="class-diagram" role="img" aria-label="${escapeHtml(solution.left)} ${escapeHtml(solution.leftMultiplicity)} zu ${escapeHtml(solution.right)} ${escapeHtml(solution.rightMultiplicity)}">
      <div class="class-box">${escapeHtml(solution.left)}</div>
      <div class="class-relation"><span>${escapeHtml(solution.leftMultiplicity)}</span><span>${escapeHtml(solution.rightMultiplicity)}</span></div>
      <div class="class-box">${escapeHtml(solution.right)}</div>
    </div>`;
  }
  throw new Error(`Folie ${slideNumber}: Ungültige Lösung`);
}

async function renderSlide(slide, index) {
  if (!slide.title) throw new Error(`Folie ${index + 1}: Titel erforderlich`);
  let content;
  let slideClass = '';
  if (slide.kind === 'visual') {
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
    slideClass = ' question-slide';
    const hasSolution = slide.solution !== undefined;
    content = `<div class="question-text${hasSolution ? '' : ' reveal-step'}"${hasSolution ? '' : ' data-step="1"'}>${slide.lead ? `<p class="question-lead">${escapeHtml(slide.lead)}</p>` : ''}
      <p class="question-prompt">${escapeHtml(slide.question)}</p></div>`;
    if (hasSolution) {
      content += `<div class="question-solution reveal-step" data-step="1"><h2>Lösung</h2>${renderQuestionSolution(slide.solution, index + 1)}</div>`;
    }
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
    }
  }
  return `<section class="slide${slideClass}${index === 0 ? ' active' : ''}" id="folie-${index + 1}" aria-label="Folie ${index + 1}: ${escapeHtml(slide.title)}" ${index === 0 ? '' : 'aria-hidden="true"'}>
    <header>${escapeHtml(slide.title)}</header>
    ${content}
  </section>`;
}

const slidesHtml = (await Promise.all(manifest.slides.map(renderSlide))).join('\n');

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
    .resource.single .code { left: 20px; top: 434px; font-size: 56px; }
    .resource.single .qr-link { left: 752px; top: 96px; width: 512px; height: 512px; }
    .resource.top .resource-link { left: 72px; top: 167px; width: 758px; }
    .resource.top .code { left: 95px; top: 259px; }
    .resource.top .qr-link { left: 912px; top: 95px; width: 250px; height: 250px; }
    .resource.bottom .resource-link { left: 72px; top: 486px; width: 758px; }
    .resource.bottom .code { left: 95px; top: 577px; }
    .resource.bottom .qr-link { left: 910px; top: 382px; width: 300px; height: 300px; }
    .module-slide .resource.single .resource-link { left: 72px; top: 228px; width: 730px; }
    .module-slide .resource.single .qr-link { left: 880px; top: 170px; width: 320px; height: 320px; }
    .module-instruction { position: absolute; left: 88px; top: 354px; margin: 0; font: 48px/1.2 Arial, sans-serif; }
    .module-slide .resource.single .code { left: 88px; top: 520px; font: 34px/1.2 Arial, sans-serif; }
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
    .class-diagram { display: flex; align-items: center; justify-content: center; margin: 12px 0 0; }
    .class-box { display: grid; place-items: center; width: 255px; height: 105px; border: 3px solid #193653; background: #f5faff; font-weight: bold; text-align: center; }
    .class-relation { display: flex; align-items: center; justify-content: space-between; width: 250px; height: 3px; background: #193653; }
    .class-relation span { position: relative; top: -23px; background: #fff; padding: 0 5px; font-size: 29px; }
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
      const presenterPrevious = document.getElementById('presenter-previous');
      const presenterNext = document.getElementById('presenter-next');
      presenterPrevious.disabled = true;
      presenterNext.disabled = true;
      function renderPresenter(index, step) {
        showPresenterSlide(currentStage, index, step);
        const total = stepCount(index);
        if (step < total) showPresenterSlide(nextStage, index, step + 1);
        else showPresenterSlide(nextStage, index + 1, 0);
        const stepLabel = slides[index].classList.contains('question-slide') ? 'Frage' : slides[index].classList.contains('repeat-slide') ? 'Einblendungen' : 'Lehrercodes';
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
  </script>
</body>
</html>`;

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, html, { flag: process.argv.includes('--overwrite') ? 'w' : 'wx' });
console.log(outputPath);
