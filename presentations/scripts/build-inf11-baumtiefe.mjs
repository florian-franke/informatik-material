import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const dir=path.join(root,'presentations/modules/inf11-aufgabe-4-baumtiefe');
const deck=JSON.parse(await fs.readFile(path.join(dir,'presentation.json'),'utf8'));
const output=path.resolve(root,deck.outputHtml);
if(!output.startsWith(root+path.sep)) throw new Error('Ausgabepfad außerhalb des Arbeitsbereichs');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const step='class="reveal-step" data-step="1"';
export function predict(f,depth){
 if(depth===1)return f.scales==='Blau'?'friedlich':'feindselig';
 if(f.scales==='Orange')return f.belly==='Schwarz'?'friedlich':'feindselig';
 if(f.pattern==='Ohne')return 'friedlich';
 return depth===2||f.belly==='Schwarz'?'feindselig':'friedlich';
}
function group(f,d){
 if(d===1)return f.scales==='Blau'?'A':'B';
 if(f.scales==='Orange')return f.belly==='Schwarz'?'C':'D';
 if(f.pattern==='Ohne')return 'A';
 return d===2?'B':f.belly==='Schwarz'?'B1':'B2';
}
function resultTable(s){
 return `<table class="results"><colgroup><col style="width:18%"><col style="width:39%"><col style="width:43%"></colgroup><thead><tr>${deck.resultHeaders.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${[1,2,3].map(d=>{
  const err=deck.training.filter(f=>predict(f,d)!==f.label).length;
  const acc=100*deck.test.filter(f=>predict(f,d)===f.label).length/deck.test.length;
  return `<tr${s.depth===d?' class="current-depth"':''}><th scope="row">${d}</th><td data-result="errors-${d}">${s.errorsKnown>=d?`${err} von 9`:s.errorReveal===d?`<span ${step}>${err} von 9</span>`:''}</td><td data-result="accuracy-${d}">${s.testKnown>=d?`4 von 5 = ${acc} %`:s.testReveal===d?`<span ${step}>4 von 5 = ${acc} %</span>`:''}</td></tr>`;
 }).join('')}</tbody></table>`;
}
function tree(d,focus){
 const nodes=[]; const edges=[];
 const decision=(id,label,x,y,w=160)=>nodes.push({id,label,x,y,w,h:44});
 const leaf=(id,label,pct,x,y,w=132)=>{
  const fish=deck.training.filter(f=>group(f,d)===id);
  nodes.push({id,label:`${id}: ${label}`,pct,x,y,w,h:d===1?108:76,fish:fish.map(f=>f.id),leaf:true,selected:d===1&&((focus==='Blau'&&id==='A')||(focus==='Orange'&&id==='B'))});
 };
 const edge=(from,to,label,x,y)=>edges.push({from,to,label,x,y});
 decision('root','Schuppenfarbe',300,28,210);
 if(d===1){leaf('A','friedlich','60 %',150,236,265);leaf('B','feindselig','75 %',450,236,265);edge('root','A','Blau',185,128);edge('root','B','Orange',422,128);}
 else{
  decision('pattern','Muster',150,112);decision('belly','Bauchfarbe',450,112);
  edge('root','pattern','Blau',208,74);edge('root','belly','Orange',399,74);
  leaf('A','friedlich','100 %',70,214);edge('pattern','A','Ohne',81,168);
  leaf('C','friedlich','100 %',385,214);leaf('D','feindselig','100 %',525,214);
  edge('belly','C','Schwarz',379,168);edge('belly','D','Weiß',524,168);
  if(d===2){leaf('B','feindselig','67 %',235,214);edge('pattern','B','Punkte',235,168);}
  else{
   decision('deep','Bauchfarbe',235,214,155);edge('pattern','deep','Punkte',235,168);
   leaf('B1','feindselig','100 %',173,328,144);leaf('B2','friedlich','100 %',325,328,144);
   edge('deep','B1','Schwarz',160,271);edge('deep','B2','Weiß',309,271);
  }
 }
 const byId=new Map(nodes.map(n=>[n.id,n]));
 return `<svg class="tree" viewBox="0 0 600 385" role="img" aria-label="Entscheidungsbaum der maximalen Tiefe ${d} mit zugeordneten Trainingsfischen"><title>Entscheidungsbaum, maximale Tiefe ${d}</title>${edges.map(e=>{const a=byId.get(e.from),b=byId.get(e.to);return `<path d="M ${a.x} ${a.y+a.h/2} L ${b.x} ${b.y-b.h/2}"/><text class="edge-label" x="${e.x}" y="${e.y}">${esc(e.label)}</text>`;}).join('')}${nodes.map(n=>`<g class="${n.leaf?'leaf '+(n.label.includes('feindselig')?'hostile':'peaceful'):'decision'}${n.selected?' selected':''}" data-node="${n.id}"><rect x="${n.x-n.w/2}" y="${n.y-n.h/2}" width="${n.w}" height="${n.h}" rx="4"/>${n.leaf?`<text x="${n.x}" y="${n.y-(d===1?22:16)}">${esc(n.label)}</text><text x="${n.x}" y="${n.y+(d===1?7:7)}">${n.pct}</text><text class="fish-ids" x="${n.x}" y="${n.y+(d===1?39:29)}">${n.fish.join(', ')}</text>`:`<text x="${n.x}" y="${n.y+7}">${esc(n.label)}</text>`}</g>`).join('')}</svg>`;
}
function trainingTable(s){
 let fish=deck.training;
 if(s.focus)fish=fish.filter(f=>f.scales===s.focus);
 else fish=[...fish].sort((a,b)=>group(a,s.depth).localeCompare(group(b,s.depth))||Number(a.id.slice(1))-Number(b.id.slice(1)));
 return `<div class="fish-data ${s.focus?'focus-data':''}"><h2>${s.focus?`Blatt ${s.focus==='Blau'?'A':'B'}: Schuppenfarbe ${s.focus}`:'Trainingsfische mit tatsächlichem Label'}</h2><table class="fish-table"><thead><tr>${(s.focus?['Fisch','Muster','Bauch','Flossen','Label']:['Blatt','Fisch','Muster','Bauch','Schuppen','Flossen','Label']).map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${fish.map(f=>`<tr data-fish="${f.id}"${predict(f,s.depth)!==f.label?' data-error="true"':''}>${(s.focus?[f.id,f.pattern,f.belly,f.fins,f.label]:[group(f,s.depth),f.id,f.pattern,f.belly,f.scales,f.fins,f.label]).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function tests(s){
 return `<div class="test-data"><table class="test-table"><caption>Dieselben fünf Testfische für alle drei Bäume</caption><thead><tr>${['Fisch','Muster','Bauchfarbe','Schuppen','Flossen','Label','Vorhersage'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${deck.test.map(f=>`<tr data-fish="${f.id}"${predict(f,s.depth)!==f.label?' data-error="true"':''}>${[f.id,f.pattern,f.belly,f.scales,f.fins,f.label].map(v=>`<td>${esc(v)}</td>`).join('')}<td>${esc(predict(f,s.depth))}</td></tr>`).join('')}</tbody></table></div>`;
}
function solution(s){return `<div class="solution reveal-step" data-step="1">${s.solution.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`;}
const slides=deck.slides.map((s,i)=>`<section class="slide question-slide ${s.kind}-slide" id="folie-${i+1}" data-notes="${esc(s.notes)}" aria-label="${esc(s.title)}"><header>${esc(s.title)}</header><p class="prompt">${esc(s.question)}</p>${s.kind==='training'?`${tree(s.depth,s.focus)}${trainingTable(s)}`:s.kind==='test'?tests(s):s.statement?`<blockquote>${esc(s.statement)}</blockquote>`:''}${resultTable(s)}${solution(s)}</section>`).join('\n');
let nav=await fs.readFile(path.join(dir,'navigation.html'),'utf8');
nav=nav.replace('    </div>\n  </div>\n  <script>','    </div><div class="presenter-notes" id="presenter-notes"></div>\n  </div>\n  <script>');
nav=nav.replace("const stepLabel =", "document.getElementById('presenter-notes').textContent = slides[index].dataset.notes;\n        const stepLabel =");
nav=nav.replace("const stepLabel = slides[index].classList.contains('question-slide') ? 'Frage' : slides[index].classList.contains('repeat-slide') ? 'Einblendungen' : 'Lehrercodes';","const stepLabel = 'Lösung';");
nav=nav.replace("slide.classList.toggle('active', i === current);","slide.classList.toggle('active', i === current);\n        slide.classList.toggle('solved', i === current && revealed > 0);");
nav=nav.replace("clone.classList.add('active');","clone.classList.add('active');\n      clone.classList.toggle('solved', step > 0);");
nav=nav.replace("        slide.querySelectorAll('.reveal-step').forEach(item => {\n          item.classList.toggle('revealed', i === current && Number(item.dataset.step) <= revealed);", "        slide.querySelectorAll('.reveal-step').forEach(item => {\n          item.setAttribute('aria-hidden', String(!(i === current && Number(item.dataset.step) <= revealed)));\n          item.classList.toggle('revealed', i === current && Number(item.dataset.step) <= revealed);");
nav=nav.replace("    function fit() {", "    addEventListener('beforeprint', () => slides.forEach(s => s.classList.add('solved')));\n    addEventListener('afterprint', () => show(current, revealed, false));\n    function fit() {");
const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><style>
:root{--scale:1;--ink:#102f53;--blue:#2e62ed}*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%}body{display:grid;place-items:center;overflow:hidden;background:#142235;font-family:Arial,sans-serif;color:var(--ink)}#shell{width:calc(1280px * var(--scale));height:calc(720px * var(--scale))}#deck{position:relative;width:1280px;height:720px;transform:scale(var(--scale));transform-origin:top left}.slide{color:var(--ink);display:none;position:absolute;inset:0;overflow:hidden;background:#f7fbff}.slide.active{display:block}header{height:65px;padding:11px 30px 0;background:var(--blue);color:white;font-size:35px;line-height:1.2}.prompt{position:absolute;left:30px;right:30px;top:86px;margin:0;font-size:29px;font-weight:bold;line-height:1.22}.tree{position:absolute;left:20px;top:145px;width:600px;height:385px}.tree path{stroke:#193653;stroke-width:2.5;fill:none}.tree text{fill:#142b42;font-size:21px;font-weight:bold;text-anchor:middle}.tree .edge-label{font-weight:normal;paint-order:stroke;stroke:#f7fbff;stroke-width:7px;stroke-linejoin:round}.tree rect{stroke:#617383;stroke-width:2}.tree .decision rect{fill:#f9bd15}.tree .peaceful rect{fill:#c0f1d9}.tree .hostile rect{fill:#ffd1d9}.tree .selected rect{stroke:#2e62ed;stroke-width:4}.tree .fish-ids{font-size:17px;font-weight:normal}.fish-data{position:absolute;left:642px;right:25px;top:150px}.fish-data h2{font-size:23px;margin:0 0 9px}.fish-table{font-size:19px;white-space:nowrap}.fish-table th{font-size:18px}.fish-table th,.fish-table td{height:29px;padding:4px 5px}.focus-data{top:179px}.focus-data .fish-table{font-size:24px}.focus-data .fish-table th{font-size:21px}.focus-data .fish-table th,.focus-data .fish-table td{height:43px;padding:7px}.data-note{font-size:20px;margin:9px 0 0}.results{position:absolute;left:30px;top:542px;width:1220px;table-layout:fixed;font-size:25px}.results th,.results td{text-align:center;padding:7px 12px;height:34px}.results thead th{height:58px;font-size:22px;font-weight:bold}.results tbody th{font-weight:normal}.results .current-depth th{background:#dce9ff;font-weight:bold}.results .current-depth td{background:#eef4ff}.results td:has(.reveal-step){color:#154ba4;font-weight:bold}table{border-collapse:collapse;background:white}th,td{border:1px solid #9bb1c9;text-align:left}thead th{background:#e8eff8}tbody tr:nth-child(even){background:#f3f6f9}.solved tr[data-error] td{background:#ffe2dc;color:#7b2716;font-weight:bold}.solution{position:absolute;left:30px;right:30px;top:461px;font-size:23px;line-height:1.25;color:#174ea6}.solution p{margin:0 0 5px}.reveal-step{visibility:hidden}.reveal-step.revealed{visibility:visible}.test-data{position:absolute;left:30px;right:30px;top:160px}.test-table{width:100%;font-size:25px;table-layout:fixed}.test-table caption{text-align:left;font-size:24px;margin-bottom:10px}.test-table th{font-size:21px}.test-table th,.test-table td{height:44px;padding:8px 10px}.test-table th:first-child{width:7%}.test-table th:nth-child(2){width:12%}.test-table th:nth-child(3){width:15%}.test-table th:nth-child(4){width:13%}.test-table th:nth-child(5){width:12%}.test-table th:nth-child(6){width:19%}.test-table th:nth-child(7){width:22%}.test-slide .solution{top:477px;font-size:24px}.reflection-slide .results{top:289px}.reflection-slide blockquote{position:absolute;left:50px;right:50px;top:157px;margin:0;padding:16px 20px;border-left:5px solid #90add3;font-size:30px;line-height:1.25;background:#edf3fa}.reflection-slide .solution{top:494px;font-size:29px;line-height:1.3}.reflection-slide .solution p+p{margin-top:18px}.reflection-slide:not(:has(blockquote)) .results{top:195px}.reflection-slide:not(:has(blockquote)) .solution{top:420px;font-size:30px}nav{position:absolute;right:18px;top:11px;display:flex;gap:8px;align-items:center;padding:5px 8px;border-radius:8px;background:#ffffffeb;font:16px Arial}nav button{min-width:38px;height:34px;border:1px solid #8c99a8;border-radius:5px;background:white;color:#182737;font:21px Arial;cursor:pointer}nav #open-presenter{padding:0 10px;font-size:16px}button:disabled{opacity:.4;cursor:default}nav output{min-width:62px;text-align:center}#presenter-shell{display:none}body.presenter-mode{display:block;overflow:auto;color:white}body.presenter-mode #shell{display:none}body.presenter-mode #presenter-shell{display:block;width:100%;padding:20px 24px 28px}.presenter-toolbar{display:flex;align-items:center;gap:16px;margin-bottom:18px}.presenter-toolbar h1{margin:0 auto 0 0;font-size:24px}.presenter-toolbar button{padding:9px 14px;font:17px Arial}.presenter-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px}.presenter-panel{min-width:0}.presenter-panel h2{font-size:20px;font-weight:normal}.presenter-stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#26364a}.presenter-stage .slide{display:block;width:1280px;height:720px;inset:0 auto auto 0;transform-origin:top left}.presenter-empty{display:grid;place-items:center;height:100%;color:#ccd6e1;font-size:20px}.presenter-notes{font-size:23px;line-height:1.45;margin-top:25px;max-width:1100px}@media(max-width:900px){.presenter-grid{grid-template-columns:1fr}.presenter-toolbar{flex-wrap:wrap}}@media print{@page{size:13.333in 7.5in;margin:0}html,body{width:auto;height:auto;overflow:visible;display:block;background:white;print-color-adjust:exact;-webkit-print-color-adjust:exact}#shell,#deck{width:1280px;height:auto;transform:none}.slide,.slide.active{display:block;position:relative;width:1280px;height:720px;break-after:page}.slide:last-of-type{break-after:auto}.reveal-step{visibility:visible}nav,#presenter-shell{display:none!important}}
.results{line-height:1.12}.results th,.results td{padding:2px 12px}.results thead th{padding:4px 12px}.training-slide .tree{top:133px;height:375px}.training-slide .solution{top:510px}.training-slide .solution p{margin:0}.test-slide .test-data{top:151px}.test-slide .test-table th,.test-slide .test-table td{height:42px;padding:6px 10px}.test-slide .solution{top:454px}
</style></head><body><div id="shell"><main id="deck">${slides}\n${nav}`;
await fs.mkdir(path.dirname(output),{recursive:true});
await fs.writeFile(output,html,{flag:process.argv.includes('--overwrite')?'w':'wx'});
console.log(output);


