import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderStruktogram } from './struktogram.mjs';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(workspace, 'presentations/modules/inf7-bedingte-anweisung');
const manifest = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const assetDir = path.join(moduleDir, 'assets');
await fs.mkdir(assetDir, { recursive: true });
const images = new Map();
for (const name of ['jwinf11.PNG', 'jwinf14.PNG', 'jwinf23.PNG']) {
  const data = await fs.readFile(path.join(workspace, manifest.sourceImages, name));
  await fs.writeFile(path.join(assetDir, name), data);
  images.set(name, `data:image/png;base64,${data.toString('base64')}`);
}

function scenario(kind) {
  const labels = kind === 'paint' ? ['markiert', 'unmarkiert'] : ['mit Fisch', 'ohne Fisch'];
  return `<div class="scenario-pair ${kind}" role="group" aria-label="Zwei mögliche Ausgangssituationen auf dem aktuellen Feld">${labels.map((label, i) =>
    `<figure class="scenario-case" aria-label="Der Roboter steht auf dem eingegrenzten Feld: ${label}"><span class="robot-sprite" aria-hidden="true"></span><span class="field-pointer" aria-hidden="true"></span><div class="scenario-cell" role="img" aria-label="Aktuelles Feld: ${label}">${i === 0 ? `<span class="${kind === 'paint' ? 'marking' : 'fish-sprite'}" aria-hidden="true"></span>` : ''}</div><figcaption>${label}</figcaption></figure>`
  ).join('')}</div>`;
}

function diagram(nodes, number) {
  // A continuous diagonal across the empty branch is the Nassi–Shneiderman empty instruction.
  return renderStruktogram(nodes, number).replaceAll('>∅</div>', '><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L100 0"/></svg></div>');
}

function renderSlide(slide, index) {
  const number = index + 1;
  const classes = ['slide', 'question-slide', 'conditional-review', slide.scenario ? 'simple' : '', slide.wrong ? 'error-task' : '', index === 3 ? 'labyrinth' : '', slide.capacity ? 'fishing' : '', index === 0 ? 'active' : ''].filter(Boolean).join(' ');
  const palette = `<div class="palette" role="group" aria-label="Verfügbare Blöcke">${slide.blocks.map(block => `<span class="block ${block.kind}">${escape(block.label)}</span>`).join('')}</div>`;
  const board = slide.scenario ? scenario(slide.scenario) : `<figure class="board"><img src="${images.get(slide.image)}" alt="${escape(slide.imageAlt)}"></figure>`;
  const wrong = slide.wrong ? `<div class="wrong-diagram">${diagram(slide.wrong, number).replace('Lösung als Struktogramm', 'Fehlerhafter Vorschlag als Struktogramm')}</div>` : '';
  const solution = `<div class="question-solution reveal-step" data-step="1"><h2>${slide.wrong ? 'Korrektur' : 'Struktogramm'}</h2>${diagram(slide.solution, number)}${slide.copyNote ? `<p class="copy-note">${escape(manifest.copyNote)}</p>` : ''}${slide.wrong ? '<p class="correction-note">Nur auf markierten Feldern färben.</p>' : ''}</div>`;
  return `<section class="${classes}" id="folie-${number}" aria-label="Aufgabe ${number}: ${escape(slide.title)}"><header>${escape(slide.title)}</header><div class="question-text"><p class="question-lead">${escape(slide.goal)}</p><p class="question-prompt">${escape(slide.question)}</p></div>${board}${slide.capacity ? '<div class="carry-limit" role="img" aria-label="Höchstens einen Fisch tragen"><span class="fish-sprite" aria-hidden="true"></span> ≤ 1</div>' : ''}${palette}${wrong}${solution}</section>`;
}

function closingSlide() {
  const slide = manifest.closingSlide;
  for (const link of [slide.link, slide.additionalLink]) {
    if (new URL(link.url).protocol !== 'https:') throw new Error('HTTPS-Link erforderlich');
  }
  return `<section class="slide link-summary-slide conditional-closing" id="folie-6" aria-label="Folie 6: Jugendwettbewerb Informatik"><header>${escape(slide.title)}</header><p class="summary-main-link"><a href="${escape(slide.link.url)}" target="_blank" rel="noopener noreferrer">${escape(slide.link.text)}</a></p><p class="closing-instruction"><strong>${escape(slide.instruction)}</strong></p><p class="summary-extra-link reveal-step" data-step="1">Für die Schnellen: <a href="${escape(slide.additionalLink.url)}" target="_blank" rel="noopener noreferrer">${escape(slide.additionalLink.text)}</a></p></section>`;
}

if (manifest.slides.length !== 5) throw new Error('Genau fünf Aufgaben erforderlich');
let html = await fs.readFile(path.join(workspace, manifest.template), 'utf8');
if (!html.includes('<main id="deck">') || !html.includes('<nav aria-label="Foliennavigation">')) throw new Error('Vorlagenstruktur hat sich geändert');
// Retain the reference's tested scaling, hash navigation, keyboard and presenter synchronization.
html = html.replace(/(<main id="deck">)[\s\S]*?(<nav aria-label="Foliennavigation">)/, (_, start, nav) => `${start}${manifest.slides.map(renderSlide).join('\n')}\n${closingSlide()}\n${nav}`);
const css = await fs.readFile(path.join(moduleDir, 'styles.css'), 'utf8');
html = html.replace('</style>', `${css}\n:root { --paint-board: url("${images.get('jwinf11.PNG')}"); --fish-board: url("${images.get('jwinf23.PNG')}"); }\n</style>`);
html = html.replace(/<title>.*?<\/title>/, '<title>Inf7 · Bedingte Anweisung</title>');
html = html.replace('aria-label="Vorherige Folie">‹', 'aria-label="Zurück">Zurück').replace('aria-label="Nächster Schritt">›', 'aria-label="Weiter">Weiter');
const output = path.resolve(workspace, manifest.outputHtml);
if (!output.startsWith(workspace + path.sep)) throw new Error('Ausgabe außerhalb des Repositorys');
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, html);
console.log(output);
