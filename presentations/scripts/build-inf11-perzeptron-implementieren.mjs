import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'presentations/modules/inf11-aufgabe-6-2-perzeptron');
const deck = JSON.parse(await fs.readFile(path.join(dir, 'presentation.json'), 'utf8'));
if (deck.slides.length !== 5) throw new Error('Genau fünf Aufgaben sind erforderlich.');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const reveal = (step, classes = '') => `class="reveal-step ${classes}" data-step="${step}"`;
const paragraph = item => `<p ${reveal(item.step)}>${esc(item.text)}</p>`;
const items = slide => (slide.solution.items || []).map(paragraph).join('');
const java = code => `<pre class="java"><code>${esc(code)}</code></pre>`;

function classCard() {
  const card = deck.classCard;
  return `<aside class="class-card" aria-label="Klassenkarte Datenpunkt"><h2>${esc(card.name)}</h2><div class="class-attributes">${card.attributes.map(a => `<div>${esc(a)}</div>`).join('')}</div><div class="class-methods">${card.methods.map(m => `<div>${esc(m)}</div>`).join('')}</div></aside>`;
}

function gapCode(slide) {
  const code = slide.code.map(line => line.split(/(\[\[[A-F]\]\])/).map(part => {
    const match = part.match(/^\[\[([A-F])\]\]$/);
    if (!match) return esc(part);
    const key = match[1], answer = slide.solution.answers[key];
    if (!answer) throw new Error(`Lösung ${key} fehlt.`);
    // Hidden answers reserve their final size, so revealing never shifts the code.
    return `<span class="gap" data-gap="${key}"><span class="placeholder">/* ${key} */</span><span ${reveal(answer.step, 'answer')}>${esc(answer.text)}</span></span>`;
  }).join('')).join('\n');
  return `<pre class="java gap-code"><code>${code}</code></pre>`;
}

function content(slide) {
  const lead = slide.lead ? `<p class="context-note">${esc(slide.lead)}</p>` : '';
  if (slide.type === 'describe') return `<div class="describe-columns">${java(slide.code.join('\n'))}<ul class="solution description">${slide.solution.items.map(item => `<li ${reveal(item.step)}>${esc(item.text)}</li>`).join('')}</ul></div>`;
  if (slide.type === 'parameters') return `<div class="with-card"><div class="main-column"><div class="signatures">${slide.code.map(java).join('')}</div><div class="solution parameter-explanations">${items(slide)}<div ${reveal(slide.solution.getterStep, 'getter-explanation')}>${java(slide.solution.getter)}<p>${esc(slide.solution.getterExplanation)}</p></div></div></div>${classCard()}</div>`;
  if (slide.type === 'sum') return `${lead}<div class="with-card"><div class="main-column">${gapCode(slide)}</div>${classCard()}</div>`;
  if (slide.type === 'output') return `${lead}${gapCode(slide)}<div class="solution output-explanation">${items(slide)}</div>`;
  if (slide.type === 'train') return `${lead}<div class="with-card"><div class="main-column">${gapCode(slide)}<p class="card-note">${esc(slide.cardNote)}</p></div><div class="card-column">${classCard()}<div class="solution training-explanation">${items(slide)}</div></div></div>`;
  throw new Error(`Unbekannter Folientyp: ${slide.type}`);
}

const slides = deck.slides.map((slide, i) => {
  if (slide.kind !== 'question' || !slide.question || !slide.solution) throw new Error('Aufgabe oder Lösung fehlt.');
  const usedSteps = [...Object.values(slide.solution.answers || {}).map(a => a.step), ...(slide.solution.items || []).map(a => a.step), ...(slide.solution.getterStep ? [slide.solution.getterStep] : [])].sort((a,b) => a-b);
  if (JSON.stringify(usedSteps) !== JSON.stringify(Array.from({length:slide.solution.steps}, (_,i) => i+1))) throw new Error('Jeder Lösungsschritt muss einzeln belegt sein.');
  return `<section class="slide question-slide type-${slide.type}" id="folie-${i + 1}" data-notes="${esc(slide.notes)}" aria-label="${esc(slide.title)}"><header>${esc(slide.title)}</header><p class="prompt">${esc(slide.question)}</p><div class="content">${content(slide)}</div></section>`;
}).join('\n');
const reference = path.resolve(root, deck.referenceModule);
const css = await fs.readFile(path.join(reference, 'reference.css'), 'utf8');
const navigation = await fs.readFile(path.join(reference, 'navigation.html'), 'utf8');
const localCss = await fs.readFile(path.join(dir, 'styles.css'), 'utf8');
const output = path.resolve(root, deck.outputHtml);
if (!output.startsWith(root + path.sep)) throw new Error('Ausgabe außerhalb des Repositorys.');
await fs.mkdir(path.dirname(output), {recursive:true});
await fs.writeFile(output, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><style>${css}\n${localCss}</style></head><body><div id="shell"><main id="deck">${slides}${navigation}`, {flag:process.argv.includes('--overwrite') ? 'w' : 'wx'});
console.log(output);
