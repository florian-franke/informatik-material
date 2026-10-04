import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceDir = path.resolve(scriptDir, '../..');
const manifestPath = path.resolve(scriptDir, '../modules/phy11-zentripetalkraft-experiment/presentation.json');
const moduleDir = path.dirname(manifestPath);
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
const outputPath = path.resolve(workspaceDir, manifest.outputHtml);
if (!outputPath.startsWith(workspaceDir + path.sep) || path.extname(outputPath) !== '.html') {
  throw new Error('Ausgabe muss eine HTML-Datei im Arbeitsbereich sein.');
}
try { await fs.access(outputPath); throw new Error(`Ausgabe existiert bereits: ${outputPath}`); }
catch (error) { if (error.code !== 'ENOENT') throw error; }

const esc = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const inline = value => esc(value).replaceAll('&lt;sub&gt;', '<sub>').replaceAll('&lt;/sub&gt;', '</sub>');
const sourceHtml = {};
for (const [key, source] of Object.entries(manifest.sources)) {
  const url = new URL(source.url);
  if (url.protocol !== 'https:') throw new Error(`HTTPS-Adresse erforderlich: ${key}`);
  const qrPath = path.resolve(moduleDir, source.qr);
  if (!qrPath.startsWith(moduleDir + path.sep) || path.extname(qrPath) !== '.svg') {
    throw new Error(`Ungültiger QR-Pfad: ${key}`);
  }
  const qr = (await fs.readFile(qrPath)).toString('base64');
  sourceHtml[key] = `<a class="source" href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">
      <span>${esc(source.label)}<small>${esc(source.url)}</small></span>
      <img src="data:image/svg+xml;base64,${qr}" alt="QR-Code: ${esc(source.label)}">
    </a>`;
}

function renderSlide(slide, index) {
  if (!slide.title) throw new Error(`Folie ${index + 1}: Titel fehlt`);
  let content;
  switch (slide.kind) {
    case 'intro':
      content = `<div class="intro-question">${inline(slide.question)}</div><p class="intro-subline">${esc(slide.subline)}</p>`;
      break;
    case 'sources':
      content = `<p class="source-instruction">${esc(slide.instruction)}</p><div class="source-list">${sourceHtml.video}${sourceHtml.wiki}</div>`;
      break;
    case 'devices':
      content = `<p class="lead">${esc(slide.intro)}</p><ol class="device-list">${slide.devices.map(item => `<li>${esc(item)}</li>`).join('')}</ol><p class="note">${esc(slide.note)}</p>`;
      break;
    case 'setup':
      content = `<div class="setup-grid"><ol class="steps">${slide.steps.map(item => `<li>${esc(item)}</li>`).join('')}</ol>
        <svg class="orbit" viewBox="0 0 360 360" role="img" aria-label="Handy auf einer Kreisbahn mit festem Abstand r zur Drehachse">
          <circle cx="180" cy="180" r="126" fill="none" stroke="#2264ae" stroke-width="7" stroke-dasharray="13 12"/>
          <circle cx="180" cy="180" r="11" fill="#153b68"/><line x1="180" y1="180" x2="306" y2="180" stroke="#173b65" stroke-width="5"/>
          <rect x="281" y="150" width="52" height="80" rx="8" fill="#fff" stroke="#173b65" stroke-width="5"/>
          <text x="229" y="164" font-size="32" font-family="Arial" fill="#153b68">r</text>
          <text x="117" y="337" font-size="23" font-family="Arial" fill="#153b68">Drehachse</text>
        </svg></div><p class="note">${esc(slide.note)}</p>`;
      break;
    case 'sensor':
      content = `<p class="lead">${esc(slide.intro)}</p><div class="quantities">${slide.quantities.map(item =>
        `<div><strong>${esc(item.symbol)}</strong><span>${esc(item.name)}<small>${esc(item.unit)}</small></span></div>`).join('')}</div>
        <p class="bridge">${inline(slide.bridge)}</p><p class="note">${esc(slide.note)}</p>`;
      break;
    case 'task':
      content = `<ol class="steps task-steps">${slide.steps.map(item => `<li>${esc(item)}</li>`).join('')}</ol><p class="note">${esc(slide.note)}</p>`;
      break;
    case 'analysis':
      content = `<ol class="questions">${slide.questions.map(item => `<li>${inline(item)}</li>`).join('')}</ol>
        <svg class="axes" viewBox="0 0 980 170" role="img" aria-label="Zwei leere Koordinatensysteme für a gegen ω und a gegen ω²">
          <g stroke="#173b65" stroke-width="4" fill="none"><path d="M65 130V20M65 130H425M555 130V20M555 130H915"/></g>
          <g fill="#173b65" font-family="Arial" font-size="28"><text x="37" y="29">a</text><text x="401" y="163">ω</text><text x="527" y="29">a</text><text x="875" y="163">ω²</text></g>
        </svg><p class="note">${esc(slide.note)}</p>`;
      break;
    case 'result':
      content = `<p class="result-statement">${esc(slide.statement)}</p><p class="formula">${inline(slide.formula)}</p>
        <p class="detail">${inline(slide.detail)}</p><p class="consequence">${esc(slide.consequence)}</p>
        <p class="note">${inline(slide.note)}</p>`;
      break;
    default: throw new Error(`Folie ${index + 1}: Unbekannter Typ ${slide.kind}`);
  }
  return `<section class="slide ${esc(slide.kind)}${index === 0 ? ' active' : ''}" id="folie-${index + 1}" aria-label="Folie ${index + 1}: ${esc(slide.title)}"${index === 0 ? '' : ' aria-hidden="true"'}>
    <header>${inline(slide.title)}</header><div class="content">${content}</div>
    <div class="slide-number">${index + 1} / ${manifest.slides.length}</div>
  </section>`;
}

const slidesHtml = manifest.slides.map(renderSlide).join('\n');
const html = `<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Zentripetalkraft und Winkelgeschwindigkeit – Experiment</title>
  <style>
    :root { --scale: 1; }
    * { box-sizing: border-box; }
    html, body { width: 100%; height: 100%; margin: 0; }
    body { display: grid; place-items: center; overflow: hidden; background: #142235; font-family: Arial, sans-serif; }
    #shell { width: calc(1280px * var(--scale)); height: calc(720px * var(--scale)); }
    #deck { position: relative; width: 1280px; height: 720px; transform: scale(var(--scale)); transform-origin: top left; }
    .slide { display: none; position: absolute; inset: 0; overflow: hidden; color: #12345a; background: linear-gradient(90deg, #148fe5, #d5efff); }
    .slide.active { display: block; }
    .slide header { height: 65px; padding: 11px 30px 0; color: #fff; background: #2e62ed; font: 35px/1.2 Arial, sans-serif; }
    .slide .content { position: absolute; inset: 65px 0 0; }
    .slide-number { position: absolute; right: 24px; bottom: 15px; font-size: 18px; color: #234e79; }
    .intro-question { margin: 120px 95px 0; max-width: 1090px; font-size: 60px; line-height: 1.15; font-weight: 700; }
    .intro-subline { margin: 45px 100px; font-size: 34px; }
    .source-instruction { margin: 35px 70px 24px; font-size: 30px; line-height: 1.2; }
    .source-list { display: grid; gap: 22px; padding: 0 70px; }
    .source { display: flex; justify-content: space-between; align-items: center; height: 205px; padding: 12px 26px; color: #102f53; background: #fff; border-left: 10px solid #2e62ed; text-decoration: none; font-size: 36px; font-weight: 700; }
    .source:hover, .source:focus-visible { text-decoration: underline; }
    .source small { display: block; max-width: 740px; margin-top: 10px; overflow-wrap: anywhere; font-size: 21px; font-weight: 400; }
    .source img { width: 176px; height: 176px; }
    .lead { margin: 42px 90px 22px; font-size: 37px; line-height: 1.2; }
    .device-list { display: grid; grid-template-columns: 1fr 1fr; column-gap: 90px; row-gap: 27px; margin: 34px 110px 0 145px; padding: 0; font-size: 39px; font-weight: 700; }
    .device-list li { padding-left: 8px; }
    .note { position: absolute; left: 78px; right: 78px; bottom: 48px; margin: 0; padding: 18px 22px; background: #ffffffd9; border-left: 8px solid #2e62ed; font-size: 27px; line-height: 1.2; }
    .setup-grid { display: grid; grid-template-columns: minmax(0, 1fr) 380px; align-items: center; gap: 25px; margin: 45px 55px 0 85px; }
    .steps { margin: 0; padding-left: 56px; font-size: 33px; line-height: 1.24; }
    .steps li { margin-bottom: 32px; padding-left: 12px; }
    .orbit { width: 360px; height: 360px; }
    .quantities { display: flex; gap: 45px; margin: 43px 90px 0; }
    .quantities > div { display: flex; align-items: center; width: 500px; padding: 18px 25px; background: #fff; border-left: 9px solid #2e62ed; }
    .quantities strong { margin-right: 28px; font-size: 69px; }
    .quantities span { font-size: 29px; font-weight: 700; }
    .quantities small { display: block; margin-top: 4px; font-size: 25px; font-weight: 400; }
    .bridge { margin: 47px 90px 0; font-size: 35px; line-height: 1.25; }
    .task-steps { margin: 78px 95px 0; font-size: 37px; }
    .task-steps li { margin-bottom: 45px; }
    .questions { margin: 48px 94px 0; padding-left: 55px; font-size: 34px; line-height: 1.2; }
    .questions li { margin-bottom: 23px; padding-left: 8px; }
    .axes { display: block; width: 980px; height: 170px; margin: 10px auto 0; }
    .result-statement { margin: 55px 92px 0; font-size: 35px; }
    .formula { margin: 35px 90px 0; font-size: 79px; font-weight: 700; color: #103c7b; }
    .detail { margin: 18px 96px 0; font-size: 45px; }
    .consequence { margin: 35px 95px 0; font-size: 37px; font-weight: 700; }
    nav { position: absolute; right: 18px; top: 11px; display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: 8px; background: #ffffffeb; font: 16px Arial, sans-serif; }
    nav button { min-width: 38px; height: 34px; border: 1px solid #8c99a8; border-radius: 5px; background: #fff; color: #182737; font: 21px Arial, sans-serif; cursor: pointer; }
    nav #open-presenter { width: auto; padding: 0 10px; font-size: 16px; }
    nav button:disabled { opacity: .4; cursor: default; }
    nav output { min-width: 52px; text-align: center; }
    #presenter-shell { display: none; }
    body.presenter-mode { display: block; overflow: auto; color: #fff; }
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
      nav, #presenter-shell { display: none !important; }
    }
  </style>
</head>
<body>
  <div id="shell"><main id="deck">${slidesHtml}
    <nav aria-label="Foliennavigation">
      <button id="open-presenter" type="button">Referentenansicht</button>
      <button id="previous" type="button" aria-label="Zurück">‹</button>
      <output id="counter" aria-live="polite"></output>
      <button id="next" type="button" aria-label="Weiter">›</button>
    </nav>
  </main></div>
  <div id="presenter-shell">
    <div class="presenter-toolbar"><h1>Referentenansicht</h1><output id="presenter-status"></output>
      <button id="presenter-previous" type="button">Zurück</button><button id="presenter-next" type="button">Weiter</button></div>
    <div class="presenter-grid">
      <section class="presenter-panel"><h2>Aktuelle Folie</h2><div class="presenter-stage" id="presenter-current-stage"></div></section>
      <section class="presenter-panel"><h2>Nächste Folie</h2><div class="presenter-stage" id="presenter-next-stage"></div></section>
    </div>
  </div>
  <script>
    const slides = [...document.querySelectorAll('.slide')];
    const presenterMode = new URLSearchParams(location.search).get('presenter') === '1';
    const previous = document.getElementById('previous');
    const next = document.getElementById('next');
    const counter = document.getElementById('counter');
    let current = 0;
    let presenterWindow = null;
    function fit() { document.documentElement.style.setProperty('--scale', Math.max(.1, Math.min(innerWidth / 1280, innerHeight / 720))); }
    function sendState() { if (presenterWindow && !presenterWindow.closed) presenterWindow.postMessage({ channel: 'physics-presentation', type: 'state', index: current }, '*'); }
    function show(index, updateHash = true) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      slides.forEach((slide, i) => { slide.classList.toggle('active', i === current); slide.setAttribute('aria-hidden', String(i !== current)); });
      counter.value = (current + 1) + ' / ' + slides.length;
      previous.disabled = current === 0; next.disabled = current === slides.length - 1;
      if (updateHash) history.replaceState(null, '', '#folie-' + (current + 1));
      sendState();
    }
    function advance() { if (current < slides.length - 1) show(current + 1); }
    function back() { if (current > 0) show(current - 1); }
    function scalePresenter() {
      document.querySelectorAll('.presenter-stage').forEach(stage => {
        const slide = stage.querySelector('.slide');
        if (slide) slide.style.transform = 'scale(' + stage.clientWidth / 1280 + ')';
      });
    }
    function showPresenterSlide(stage, index) {
      if (index >= slides.length) { stage.innerHTML = '<div class="presenter-empty">Keine weitere Folie</div>'; return; }
      const clone = slides[index].cloneNode(true);
      clone.removeAttribute('id'); clone.classList.add('active'); clone.setAttribute('aria-hidden', 'false');
      stage.replaceChildren(clone); scalePresenter();
    }
    if (presenterMode) {
      document.body.classList.add('presenter-mode');
      const currentStage = document.getElementById('presenter-current-stage');
      const nextStage = document.getElementById('presenter-next-stage');
      const status = document.getElementById('presenter-status');
      const presenterPrevious = document.getElementById('presenter-previous');
      const presenterNext = document.getElementById('presenter-next');
      presenterPrevious.disabled = presenterNext.disabled = true;
      addEventListener('message', event => {
        if (event.source !== window.opener || event.data?.channel !== 'physics-presentation' || event.data.type !== 'state') return;
        showPresenterSlide(currentStage, event.data.index); showPresenterSlide(nextStage, event.data.index + 1);
        status.value = 'Folie ' + (event.data.index + 1) + ' / ' + slides.length;
        presenterPrevious.disabled = event.data.index === 0;
        presenterNext.disabled = event.data.index === slides.length - 1;
      });
      presenterPrevious.addEventListener('click', () => window.opener?.postMessage({ channel: 'physics-presentation', type: 'back' }, '*'));
      presenterNext.addEventListener('click', () => window.opener?.postMessage({ channel: 'physics-presentation', type: 'advance' }, '*'));
      addEventListener('keydown', event => {
        const type = ['ArrowRight', 'PageDown', ' '].includes(event.key) ? 'advance' : ['ArrowLeft', 'PageUp'].includes(event.key) ? 'back' : null;
        if (type) { event.preventDefault(); window.opener?.postMessage({ channel: 'physics-presentation', type }, '*'); }
      });
      new ResizeObserver(scalePresenter).observe(currentStage);
      new ResizeObserver(scalePresenter).observe(nextStage);
      window.opener?.postMessage({ channel: 'physics-presentation', type: 'ready' }, '*');
    } else {
      previous.addEventListener('click', back); next.addEventListener('click', advance);
      document.getElementById('open-presenter').addEventListener('click', () => {
        if (presenterWindow && !presenterWindow.closed) { presenterWindow.focus(); sendState(); return; }
        const url = new URL(location.href); url.searchParams.set('presenter', '1'); url.hash = '';
        presenterWindow = window.open(url.href, 'physics-presenter', 'width=1400,height=850');
        if (presenterWindow) presenterWindow.focus();
      });
      addEventListener('message', event => {
        if (event.source !== presenterWindow || event.data?.channel !== 'physics-presentation') return;
        if (event.data.type === 'ready') sendState();
        if (event.data.type === 'advance') advance();
        if (event.data.type === 'back') back();
      });
      addEventListener('keydown', event => {
        if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); advance(); }
        if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); back(); }
        if (event.key === 'Home') show(0);
        if (event.key === 'End') show(slides.length - 1);
      });
      addEventListener('hashchange', () => { const match = location.hash.match(/^#folie-(\\d+)$/); if (match) show(Number(match[1]) - 1, false); });
      addEventListener('resize', fit);
      fit(); const match = location.hash.match(/^#folie-(\\d+)$/); show(match ? Number(match[1]) - 1 : 0, false);
    }
  </script>
</body>
</html>`;
await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, html, { flag: 'wx' });
console.log(outputPath);
