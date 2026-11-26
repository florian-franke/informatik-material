import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderStruktogram } from './struktogram.mjs';

const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(workspace, 'presentations/modules/inf7-bedingte-wiederholung');
const manifest = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
const recapManifest = JSON.parse(await fs.readFile(path.join(workspace, 'presentations/modules/inf7-bedingte-anweisung/presentation.json'), 'utf8'));
const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const assets = path.join(moduleDir, 'assets');
await fs.mkdir(assets, { recursive: true });
const images = new Map();
for (const name of ['contentn/jwinf11.PNG', 'contentn/jwinf27.PNG', 'contentn/jwinf27a.PNG', 'content/bedwdh.png']) {
  const data = await fs.readFile(path.join(workspace, manifest.sourceFolder, name));
  const basename = path.basename(name);
  await fs.writeFile(path.join(assets, basename), data);
  images.set(basename, `data:image/png;base64,${data.toString('base64')}`);
}
function diagram(nodes, number) {
  return renderStruktogram(nodes, number).replaceAll('>∅</div>', '><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100 L100 0"/></svg></div>');
}
function palette(blocks) {
  return `<div class="palette" role="group" aria-label="Verfügbare Blöcke">${blocks.map(block => `<span class="block ${block.kind}">${escape(block.label)}</span>`).join('')}</div>`;
}
function boards(cases) {
  if(cases) return `<div class="board-pair">${cases.map((board,i)=>`<figure><figcaption>Fall ${i===0?'A':'B'}</figcaption><div class="marble-row" role="img" aria-label="Roboter in Spalte ${board.start}, Murmel in ${board.marble}, Loch in ${board.hole}; Spalten ab 0 gezählt" data-start="${board.start}" data-marble="${board.marble}" data-hole="${board.hole}"><div class="marble-fields" style="grid-template-columns:repeat(${board.width},1fr)">${Array.from({length:board.width},(_,x)=>`<span class="marble-cell">${x===board.marble?'<span class="marble-sprite"></span>':x===board.hole?'<span class="marble-hole"></span>':''}</span>`).join('')}</div><span class="marble-robot" style="left:calc(4px + ${board.start} * 47px)" aria-hidden="true"></span></div></figure>`).join('')}</div>`;
  return `<div class="board-pair">${['jwinf27.PNG','jwinf27a.PNG'].map((name,i)=>`<figure><figcaption>Fall ${i===0?'A':'B'}</figcaption><img src="${images.get(name)}" alt="${i===0?'Roboter in Spalte 0, Murmel in 1, Loch in 9':'Roboter in Spalte 2, Murmel in 3, Loch in 8'}; Spalten ab 0 gezählt"></figure>`).join('')}</div>`;
}
function renderSlide(slide, index) {
  const number=index+1;
  const active=index===0?' active':'';
  if(slide.kind==='announcement') {
    const title=escape(slide.title);
    return `<section class="slide loop-announcement${active}" id="folie-${number}" aria-label="Folie ${number}: ${title}"><h1>${title}</h1></section>`;
  }
  let context='';
  let solution='';
  if(slide.kind==='recap') {
    context=`<figure class="board"><img src="${images.get('jwinf11.PNG')}" alt="Roboter vor einer Reihe mit markierten und unmarkierten Feldern"></figure>`;
  } else if(['problem','practice'].includes(slide.kind)) context=boards(slide.boards);
  else if(slide.kind==='rule') {
    context=`<figure class="rule-block"><img src="${images.get('bedwdh.png')}" alt="JwInf-Baustein: Wiederhole bis Bedingung erfüllt, mache Anweisungen"></figure><figure class="board"><img src="${images.get('jwinf27.PNG')}" alt="Roboter und Murmel links, Loch rechts"></figure>`;
  } else if(slide.kind==='zero') {
    context='<figure class="current-field" role="img" aria-label="Der Roboter steht auf dem eingerahmten Feld mit dem Loch; der Pfeil zeigt seinen aktuellen Standort"><span class="robot-sprite" aria-hidden="true"></span><span class="field-pointer" aria-hidden="true"></span><div class="scenario-cell"><span class="hole" aria-hidden="true"></span></div></figure>';
  }
  if(slide.kind==='problem') {
    solution=`<p class="distance-label">Schritte ab der Murmel:</p><div class="distances">${slide.distances.map((n,i)=>`<div><span>Fall ${i===0?'A':'B'}</span><strong>${n}</strong></div>`).join('')}</div><p class="rule-note">Wiederholen, bis das Loch erreicht ist.</p>`;
  } else {
    solution=`<h2>Struktogramm</h2>${diagram(slide.solution,number)}${slide.kind==='zero'?'<p class="zero-count">0 Schritte</p>':''}${slide.note?`<p class="rule-note">${escape(slide.note)}</p>`:''}`;
  }
  return `<section class="slide question-slide conditional-review loop-intro ${slide.kind}${active}" id="folie-${number}" aria-label="Folie ${number}: ${escape(slide.title)}"><header>${escape(slide.title)}</header><div class="question-text"><p class="question-lead">${escape(slide.goal)}</p><p class="question-prompt">${escape(slide.question)}</p></div>${context}${palette(slide.kind==='recap'?recapManifest.slides[2].blocks:manifest.blocks)}<div class="question-solution reveal-step" data-step="1">${solution}</div></section>`;
}
async function closing() {
  const s=manifest.closingSlide;
  for(const link of [s.link,s.additionalLink]) if(new URL(link.url).protocol!=='https:')throw new Error('HTTPS-Link erforderlich');
  const screenshot=await fs.readFile(path.join(moduleDir,s.screenshot.file));
  return `<section class="slide link-summary-slide conditional-closing loop-closing" id="folie-${manifest.slides.length+1}"><header>${escape(s.title)}</header><p class="summary-main-link"><a href="${escape(s.link.url)}" target="_blank" rel="noopener noreferrer">${escape(s.link.text)}</a></p><p class="closing-instruction"><strong>${escape(s.instruction)}</strong></p><p class="assigned-task">${escape(s.task)}</p><p class="assigned-order">${escape(s.order)}</p><figure class="closing-task-screenshot"><img src="data:image/png;base64,${screenshot.toString('base64')}" alt="${escape(s.screenshot.alt)}"></figure><div class="fast-finishers"><h2>${escape(s.extension.title)}</h2><p class="extension-order">${escape(s.extension.order)}</p><p class="summary-extra-link reveal-step" data-step="1"><a href="${escape(s.additionalLink.url)}" target="_blank" rel="noopener noreferrer">${escape(s.additionalLink.text)}</a></p></div></section>`;
}

let html=await fs.readFile(path.join(workspace,manifest.template),'utf8');
if(!html.includes('<main id="deck">'))throw new Error('Vorlage hat sich geändert');
const closingSlide=await closing();
html=html.replace(/(<main id="deck">)[\s\S]*?(<nav aria-label="Foliennavigation">)/,(_,start,nav)=>`${start}${manifest.slides.map(renderSlide).join('\n')}${closingSlide}${nav}`);
html=html.replace('</style>',`${await fs.readFile(path.join(moduleDir,'styles.css'),'utf8')}\n:root { --marble-board: url("${images.get('jwinf27.PNG')}"); }\n</style>`);
html=html.replace(/<title>.*?<\/title>/,'<title>Inf7 · Bedingte Wiederholung</title>');
const output=path.resolve(workspace,manifest.outputHtml);
if(!output.startsWith(workspace+path.sep))throw new Error('Ausgabe außerhalb des Repositorys');
await fs.mkdir(path.dirname(output),{recursive:true});
await fs.writeFile(output,html);
console.log(output);
