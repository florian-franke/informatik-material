import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'presentations/modules/inf11-aufgabe-5-2-perzeptron-genauer');
const deck=JSON.parse(await fs.readFile(path.join(dir,'presentation.json'),'utf8'));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reveal=step=>`class="reveal-step" data-step="${step}"`;
const lines=s=>esc(s).replaceAll('\n','<br>');
const mathText=s=>esc(s)
  .replace(/w([₁₂ᵢ]) (neu|alt)/g,(_,index,age)=>`w<sub>${{'₁':'1','₂':'2','ᵢ':'i'}[index]}, ${age}</sub>`)
  .replace(/θ (neu|alt)/g,'θ<sub>$1</sub>');
const steps=s=>s.solution.progressive?s.solution.items.length:s.tableReveal==='rows'?s.rows.length:1;
function table(s){
  return `<table class="review-table"><thead><tr>${s.headers.map(h=>`<th scope="col">${lines(h)}</th>`).join('')}</tr></thead><tbody>${s.rows.map((r,i)=>`<tr data-row="${i}">${r.map((v,j)=>`<${j?'td':'th scope="row"'}>${typeof v==='object'?`<span ${reveal(s.tableReveal==='rows'?i+1:1)}>${lines(v.answer)}</span>`:lines(v)}</${j?'td':'th'}>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const neuron=await fs.readFile(path.join(dir,'neuron.svg'),'utf8');
const zeroNeuron=await fs.readFile(path.join(dir,'neuron-zero.svg'),'utf8');
const diagram=(svg,i)=>svg.replaceAll('decision-','decision-'+i+'-').replace('<svg ','<svg style="--neuron-arrow:url(#decision-'+i+'-arrowhead)" ');
function slide(s,i){
  const sol=s.solution.progressive
    ?`<div class="solution">${s.solution.items.map((v,n)=>`<p ${reveal(n+1)}>${mathText(v)}</p>`).join('')}</div>`
    :`<div class="solution reveal-step" data-step="${steps(s)}">${s.type==='knowledge'?`<ul>${s.solution.items.map(v=>`<li>${mathText(v)}</li>`).join('')}</ul>`:s.solution.items.map(v=>`<p>${mathText(v)}</p>`).join('')}</div>`;
  const lead=`<p class="context-text">${esc(s.lead)}</p>`;
  let content;
  if(s.type==='calculate')content=`${lead}<div class="neuron">${diagram(neuron,i)}</div>${table(s)}${sol}`;
  else if(s.type==='zero')content=`${lead}<div class="neuron reveal-step" data-step="1">${diagram(zeroNeuron,i)}</div>${sol}`;
  else if(s.type==='correction')content=`${lead}<div class="columns"><div>${table(s)}</div>${sol}</div>`;
  else if(['table','epoch'].includes(s.type))content=`${lead}${table(s)}${sol}`;
  else if(s.type==='update')content=`${lead}<div class="columns"><div class="formulas">${s.formulas.map(v=>`<p>${mathText(v)}</p>`).join('')}</div>${sol}</div>`;
  else content=`${lead}${sol}${s.caution?`<p class="caution reveal-step" data-step="${steps(s)}">${esc(s.caution)}</p>`:''}`;
  return `<section class="slide question-slide review-${s.type==='table'?'table-slide':s.type}" id="folie-${i+1}" data-notes="${esc(s.notes)}" aria-label="${esc(s.title)}"><header>${esc(s.title)}</header><p class="prompt">${esc(s.question)}</p><div class="content">${content}</div></section>`;
}
// Keep the exact 5.1 typography, colors, slide dimensions and navigation.
const css=await fs.readFile(path.join(dir,'reference.css'),'utf8');
const extra=`
.content{position:absolute;left:36px;right:36px;top:170px;bottom:25px;font-size:28px;line-height:1.3}
.context-text{font-size:27px;margin:0 0 26px;max-width:1170px}
.content .solution{font-size:29px;line-height:1.32}.content .solution p{margin:0 0 24px}
.columns{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start}
.review-table{border-collapse:collapse;background:white;font-size:28px;line-height:1.2;width:max-content;max-width:100%;margin:0 auto 26px}
.review-table th,.review-table td{border:1px solid #9bb1c9;padding:17px 23px;text-align:center;white-space:nowrap}
.review-table thead th{background:#e8eff8;font-weight:bold}.review-table tbody th{font-weight:normal}
.review-table tbody tr:nth-child(even){background:#f3f6f9}.review-table .reveal-step{color:#174ea6}
.review-correction .content .solution{font-size:28px}.review-correction .review-table th,.review-correction .review-table td{padding:18px 17px}
.review-calculate .context-text{font-size:25px;margin-bottom:6px}.review-calculate .neuron{width:900px;height:255px;margin:0 auto 5px}
.neuron svg{display:block;width:100%;height:100%;font-family:Arial,sans-serif;color:#102f53}
.neuron svg text{fill:#102f53;font-size:22px;text-anchor:middle}.neuron svg line{stroke:#174a63;stroke-width:3;marker-end:var(--neuron-arrow)}
.neuron svg path{fill:#174a63}.neuron svg circle,.neuron svg rect{fill:#eaf3f7;stroke:#2e7698;stroke-width:2}
.neuron svg [class*="-core"] line{marker-end:none}.neuron svg [class*="-weight"]{font-size:27px}
.review-calculate .review-table{font-size:26px;margin-bottom:13px}.review-calculate .review-table th,.review-calculate .review-table td{padding:11px 27px}
.review-calculate .content .solution{font-size:26px;text-align:center}
.review-table+.solution{text-align:center}
.review-table tbody td{min-width:85px}
.review-algebra .solution{margin-top:30px}.review-algebra .solution p:nth-child(-n+2){font-size:37px;margin-bottom:16px}.review-algebra .solution p:last-child{margin-top:28px}
.caution{font-size:24px;margin-top:29px;max-width:1150px;color:#664214}
.formulas{font-size:31px}.formulas p{margin:15px 0 39px}.review-update .content .solution{font-size:28px}.review-update .content .solution p{margin-bottom:21px}
.review-epoch .review-table{font-size:25px}.review-epoch .review-table th,.review-epoch .review-table td{padding:19px 18px}.review-epoch .review-table th:nth-child(1){min-width:95px}.review-epoch .solution{font-size:29px}
.review-knowledge .solution{margin-top:35px;max-width:1120px;font-size:33px}.review-knowledge ul{margin:0;padding-left:37px}.review-knowledge li{margin:0 0 27px;padding-left:6px}
.review-table .reveal-step[aria-hidden=true]{user-select:none}
.review-zero .neuron{width:1100px;height:280px;margin:0 auto 15px}.review-zero .context-text{font-size:26px;margin-bottom:20px}
.review-zero .content .solution{font-size:27px;text-align:center}.review-zero .content .solution p{margin-bottom:13px}
.review-zero .neuron [data-decision="comparison"]{font-size:18px}
.solution sub,.formulas sub{font-size:70%;line-height:0;vertical-align:sub}
`;
const navigation=await fs.readFile(path.join(dir,'navigation.html'),'utf8');
const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><style>${css}${extra}</style></head><body><div id="shell"><main id="deck">${deck.slides.map(slide).join('\n')}${navigation}`;
for(const relative of [deck.outputHtml,deck.collectionHtml]){
  const output=path.resolve(root,relative);
  if(!output.startsWith(root+path.sep))throw new Error('Ausgabepfad außerhalb des Arbeitsbereichs');
  await fs.mkdir(path.dirname(output),{recursive:true});
  await fs.writeFile(output,html,{flag:process.argv.includes('--overwrite')?'w':'wx'});
  console.log(output);
}
