import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const moduleDir = path.join(root, 'presentations/modules/inf11-aufgabe-6-0-objektorientierung');
const deck = JSON.parse(await fs.readFile(path.join(moduleDir, 'presentation.json'), 'utf8'));
if (deck.slides.length !== 5) throw new Error('Es müssen fünf Aufgaben einschließlich der neuen Umkehraufgabe sein.');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const code = (value, classes = '') => `<pre class="java ${classes}"><code>${esc(value)}</code></pre>`;
const reveal = (step = 1, extra = '') => `class="reveal-step ${extra}" data-step="${step}"`;
const bullets = items => `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>`;
const objectCard = object => `<div class="object-card"><div class="object-title">${esc(object.variable)}: Hund</div><div class="attributes"><div${object.changed ? ' class="changed"' : ''}>alter = ${object.age}</div><div>name = "${esc(object.name)}"</div></div></div>`;

function content(slide) {
  if (slide.type === 'objects') return `${code(slide.call, 'call')}<div class="comparison"><div><h2>Vor dem Aufruf</h2><div class="object-pair">${slide.objects.map(objectCard).join('')}</div></div><div ${reveal()}><h2>Nach dem Aufruf</h2><div class="object-pair">${slide.solution.objects.map(objectCard).join('')}</div></div></div><div class="solution reveal-step" data-step="1">${bullets(slide.solution.items)}</div>`;
  if (slide.type === 'signature') {
    const reverse = slide.direction === 'terms-to-code';
    return `${code(slide.declaration + '\n' + slide.call)}<table class="assignment${reverse ? ' reverse-assignment' : ''}"><thead><tr><th scope="col">${reverse ? 'Fachbegriff' : 'Bestandteil'}</th><th scope="col">${reverse ? 'Bestandteil' : 'Fachbegriff'}</th></tr></thead><tbody>${slide.solution.rows.map(([part, answer], i) => `<tr><th scope="row">${reverse ? esc(part) : `<code>${esc(part)}</code>`}</th><td><span ${reveal(i + 1)}>${reverse && !answer.startsWith('Keine:') ? `<code>${esc(answer)}</code>` : esc(answer)}</span></td></tr>`).join('')}</tbody></table>`;
  }
  if (slide.type === 'return-output') return `<div class="method-columns">${slide.methods.map((method, i) => `<div>${code(method)}<div ${reveal(i + 1, 'solution')}><p>${esc(slide.solution.items[i])}</p></div></div>`).join('')}</div><div ${reveal(3, 'getter-example')}><p>${esc(slide.solution.lead)}</p>${code(slide.solution.code)}</div>`;
  if (slide.type === 'complete-code') {
    const answers = slide.solution.code.split('\n');
    const exercise = slide.exerciseCode.split('\n');
    if (answers.length !== exercise.length || answers.length !== slide.solution.items.length) throw new Error('Jede Codezeile braucht eine Lösung und eine Erläuterung.');
    const lines = exercise.map((line, i) => `<span class="answer-slot"><span class="exercise-line">${esc(line)}</span><span ${reveal(i + 1, 'answer-line')}>${esc(answers[i])}</span></span>`).join('');
    return `${code(slide.declarations.join('\n'), 'declarations')}<pre class="java code-answer"><code>${lines}</code></pre><div class="solution explanation"><ul>${slide.solution.items.map((item, i) => `<li ${reveal(i + 1)}>${esc(item)}</li>`).join('')}</ul></div>`;
  }
  throw new Error(`Unbekannter Folientyp: ${slide.type}`);
}

const slides = deck.slides.map((slide, index) => {
  if (slide.kind !== 'question' || !slide.question || !slide.solution) throw new Error('Frage und Lösung fehlen.');
  return `<section class="slide question-slide oop-${slide.type}" id="folie-${index + 1}" data-notes="${esc(slide.notes)}" aria-label="${esc(slide.title)}"><header>${esc(slide.title)}</header><p class="prompt">${esc(slide.question)}</p><div class="content">${content(slide)}</div></section>`;
}).join('\n');

// Reuse the reference styling and its navigation without changing either file.
const reference = path.join(root, deck.referenceModule);
const css = await fs.readFile(path.join(reference, 'reference.css'), 'utf8');
const navigation = await fs.readFile(path.join(reference, 'navigation.html'), 'utf8');
const localCss = `
.content{position:absolute;left:36px;right:36px;top:190px;bottom:26px;font-size:28px;line-height:1.3}
.java{margin:0;padding:18px 24px;border:1px solid #9bb1c9;background:white;color:var(--ink);font:28px/1.45 Consolas,"Courier New",monospace;white-space:pre}
.java code,code{font-family:Consolas,"Courier New",monospace}
.solution{font-size:28px;line-height:1.32;color:#174ea6}.solution ul{margin:0;padding-left:31px}.solution li{padding-left:3px;margin:0 0 17px}.solution p{margin:0}
.call{width:max-content;margin:0 auto 24px;font-size:32px;padding:12px 25px}
.comparison{display:grid;grid-template-columns:1fr 1fr;gap:38px}.comparison h2{margin:0 0 13px;text-align:center;font-size:26px;font-weight:normal}
.object-pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.object-card{border:2px solid #567da6;border-radius:16px;overflow:hidden;background:white;min-width:0}.object-title{border-bottom:1px solid #567da6;padding:12px 6px;background:#e8eff8;text-align:center;font:22px/1.2 Consolas,"Courier New",monospace;text-decoration:underline;text-underline-offset:4px}.attributes{padding:14px 12px;font:24px/1.5 Consolas,"Courier New",monospace}.changed{color:#174ea6;font-weight:bold}
.oop-objects .content>.solution{margin-top:36px}
.oop-signature .prompt{font-size:28px}.oop-signature .content{top:178px}.oop-signature .java{width:max-content;margin:0 auto 20px;padding:12px 25px;font-size:29px}
.assignment{border-collapse:collapse;margin:0 auto;width:max-content;background:white;font-size:25px}.assignment th,.assignment td{padding:10px 22px;border:1px solid #9bb1c9;height:47px;text-align:left}.assignment thead th{background:#e8eff8}.assignment tbody th{font-weight:normal;min-width:245px}.assignment td{min-width:530px;color:#174ea6}.assignment tbody tr:nth-child(even){background:#f3f6f9}
.method-columns{display:grid;grid-template-columns:410px 1fr;gap:26px}.method-columns .java{font-size:23px;padding:17px 17px;min-height:177px}.method-columns .solution{margin-top:25px;font-size:28px}.method-columns .solution p{margin:0}
.getter-example{margin:31px 0 0}.getter-example p{margin:0 0 13px;font-size:27px;color:#174ea6}.getter-example .java{width:max-content;font-size:31px;color:#174ea6}
.oop-complete-code .content{top:190px}.declarations{font-size:26px;line-height:1.6;padding:16px 22px}.java.code-answer{margin-top:30px;font-size:32px;line-height:1.6;padding:18px 24px}.answer-slot{display:block;position:relative}.answer-line{position:absolute;inset:0;color:#174ea6}.answer-slot:has(.answer-line.revealed) .exercise-line{visibility:hidden}.explanation{margin-top:29px;font-size:27px}
@media print{.exercise-line{visibility:hidden}}
`;
const output = path.resolve(root, deck.outputHtml);
if (!output.startsWith(root + path.sep)) throw new Error('Ausgabepfad außerhalb des Arbeitsbereichs.');
await fs.mkdir(path.dirname(output), {recursive:true});
await fs.writeFile(output, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><style>${css}\n${localCss}</style></head><body><div id="shell"><main id="deck">${slides}${navigation}`, {flag:process.argv.includes('--overwrite') ? 'w' : 'wx'});
console.log(output);
