import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'presentations/modules/inf11-aufgabe-5-1-perzeptron-grafisch');
const deck = JSON.parse(await fs.readFile(path.join(dir, 'presentation.json'), 'utf8'));
const output = path.resolve(root, deck.outputHtml);
if (!output.startsWith(root + path.sep)) throw new Error('Ausgabepfad außerhalb des Arbeitsbereichs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => String(Math.round(n * 1000) / 1000).replace('.', ',').replace('-', '−');
const reveal = 'class="reveal-step" data-step="1"';
const legend = `<div class="legend"><span class="safe-symbol">●</span> U1/U2: ungefährlich, Soll 1<br><span class="danger-symbol">◆</span> G1/G2: gefährlich, Soll 0</div>`;

// Clip the open upper half-plane against the plot rectangle.
function upperPolygon(g, xMax, yMax) {
  const input = [[0,0],[xMax,0],[xMax,yMax],[0,yMax]], result = [];
  const d = p => p[1] - g.m * p[0] - g.b;
  for (let i=0; i<input.length; i++) {
    const a=input[i], b=input[(i+1)%input.length], da=d(a), db=d(b);
    if (da>=0) result.push(a);
    if ((da<0)!==(db<0)) {
      const t=da/(da-db);
      result.push([a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])]);
    }
  }
  return result;
}

function graph(g, id, compact=false) {
  const W=compact?590:660, H=compact?470:510;
  const xMax=g.xMax??7, yMax=g.yMax??5;
  const scale=Math.min((W-145)/xMax,(H-155)/yMax);
  const left=75, bottom=H-90, px=x=>left+x*scale, py=y=>bottom-y*scale;
  const lineEnd=Math.min(xMax,(yMax-g.b)/g.m);
  const tag=(content,mode)=>mode==='reveal'?`<g ${reveal}>${content}</g>`:content;
  let area='';
  if (g.shade) {
    const vertices=upperPolygon(g,xMax,yMax).map(([x,y])=>`${px(x)},${py(y)}`).join(' ');
    const labelX=g.m===1?0.65:xMax===3?0.5:2.9;
    area=tag(`<polygon class="fire-area" data-area-m="${g.m}" data-area-b="${g.b}" points="${vertices}"/><text class="area-label" x="${px(labelX)}" y="${py(yMax-.3)}">Ausgabe 1</text>`,g.shade);
  }
  const grid=[];
  for(let x=0;x<=xMax;x+=.5)grid.push(`<line class="${x%1?'minor':'major'}" x1="${px(x)}" y1="${py(yMax)}" x2="${px(x)}" y2="${bottom}"/>`);
  for(let y=0;y<=yMax;y+=.5)grid.push(`<line class="${y%1?'minor':'major'}" x1="${left}" y1="${py(y)}" x2="${px(xMax)}" y2="${py(y)}"/>`);
  const ticks=[];
  for(let x=0;x<=xMax;x++)ticks.push(`<line x1="${px(x)}" y1="${bottom-5}" x2="${px(x)}" y2="${bottom+5}"/><text x="${px(x)}" y="${bottom+27}" text-anchor="middle">${x}</text>`);
  for(let y=1;y<=yMax;y++)ticks.push(`<line x1="${left-5}" y1="${py(y)}" x2="${left+5}" y2="${py(y)}"/><text x="${left-15}" y="${py(y)+7}" text-anchor="end">${y}</text>`);
  if(g.readPoints) ticks.push(`<line x1="${left-6}" y1="${py(.5)}" x2="${left+6}" y2="${py(.5)}"/><text x="${left-15}" y="${py(.5)+7}" text-anchor="end">0,5</text>`);
  let line=tag(`<line class="boundary${g.strict?' strict':''}" data-m="${g.m}" data-b="${g.b}" x1="${left}" y1="${py(g.b)}" x2="${px(lineEnd)}" y2="${py(g.m*lineEnd+g.b)}"/>`,g.line);
  let intercept='';
  if(g.intercept)intercept=tag(`<circle class="intercept" cx="${left}" cy="${py(g.b)}" r="6"/><line class="intercept-tick" x1="${left-9}" y1="${py(g.b)}" x2="${left+9}" y2="${py(g.b)}"/><text class="intercept-label" x="${left-15}" y="${py(g.b)+7}" text-anchor="end">${fmt(g.b)}</text>`,g.line);
  let triangle='';
  if(g.triangle) {
    triangle=tag(`<path class="slope-triangle" d="M ${left},${py(g.b)} L ${px(2)},${py(g.b)} L ${px(2)},${py(2*g.m+g.b)}"/><text class="triangle-label" x="${px(1)}" y="${bottom+52}" text-anchor="middle">Δx = 2</text><text class="triangle-label" x="${px(2)+13}" y="${py(g.b+g.m)+7}">Δy = ${fmt(2*g.m)}</text>`,g.triangle);
  }
  const points=g.points==='none'?[]:g.points==='boundary'?[
    {name:'T1',x:2,y:1,neutral:true,dx:14,dy:25},
    {name:'T2',label:'T2 (2|1,75)',x:2,y:1.75,neutral:true,dx:-16,dy:9,anchor:'end'},
    {name:'U2',x:2,y:2,target:1,dx:14,dy:-18}
  ]: [...deck.training];
  if(g.points==='animals')points.push({name:'Hase',x:2,y:4,neutral:true,dx:17,dy:8},{name:'Fuchs',x:5,y:3,neutral:true,dx:17,dy:8});
  const marks=points.map(p=>{
    const X=px(p.x),Y=py(p.y),r=compact?8:9;
    const mark=p.neutral?`<circle class="neutral-point" cx="${X}" cy="${Y}" r="${r}"/>`:p.target?`<circle class="safe-point" cx="${X}" cy="${Y}" r="${r}"/>`:`<path class="danger-point" d="M ${X},${Y-r-2} L ${X+r+2},${Y} L ${X},${Y+r+2} L ${X-r-2},${Y} Z"/>`;
    const dx=p.dx??15,dy=p.dy??(p.name==='U2'?(g.readPoints?-18:26):-14);
    const error=g.error===p.name?`<circle class="reveal-step error-ring" data-step="1" cx="${X}" cy="${Y}" r="19"/>`:'';
    return `<g data-point="${p.name}" data-x="${p.x}" data-y="${p.y}"${p.neutral?'':` data-target="${p.target}"`}>${error}${mark}<text class="point-label" x="${X+dx}" y="${Y+dy}" text-anchor="${p.anchor??'start'}">${p.label??p.name}</text></g>`;
  }).join('');
  const readings=g.readPoints?[[0,g.b],[2,2*g.m+g.b]].map(([x,y])=>`<circle class="reading-point" cx="${px(x)}" cy="${py(y)}" r="6"/><text class="point-label" x="${px(x)+15}" y="${py(y)-(x===0?38:17)}">(${fmt(x)}|${fmt(y)})</text>`).join(''):'';
  const morph=g.to?` data-morph-from-m="${g.m}" data-morph-from-b="${g.b}" data-morph-to-m="${g.to.m}" data-morph-to-b="${g.to.b}" data-plot-left="${left}" data-plot-bottom="${bottom}" data-plot-scale="${scale}" data-x-max="${xMax}" data-y-max="${yMax}"`:'';
  const overlay=g.overlay?`<g ${reveal}><line class="scaled-boundary" data-factor="2" x1="${left}" y1="${py(g.overlay.b)}" x2="${px(Math.min(xMax,(yMax-g.overlay.b)/g.overlay.m))}" y2="${py(Math.min(yMax,g.overlay.m*xMax+g.overlay.b))}"/></g>`:'';
  return `<svg class="plot${compact?' compact':''}"${morph} viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">Koordinatensystem: Zahnlänge und Augengröße</title><desc id="${id}-desc">${g.line==='reveal'?'Die korrigierte Gerade erscheint beim Lösungsklick.':`Trenngerade mit Steigung ${fmt(g.m)} und Achsenabschnitt ${fmt(g.b)}.`} ${g.shade==='reveal'?'Die Seite oberhalb der Trenngeraden erscheint beim Lösungsklick.':''}</desc>${area}<g class="grid">${grid.join('')}</g><g class="axes"><line x1="${left}" y1="${bottom}" x2="${px(xMax)+20}" y2="${bottom}"/><path d="M ${px(xMax)+12},${bottom-5} L ${px(xMax)+20},${bottom} L ${px(xMax)+12},${bottom+5}"/><line x1="${left}" y1="${bottom}" x2="${left}" y2="${py(yMax)-20}"/><path d="M ${left-5},${py(yMax)-12} L ${left},${py(yMax)-20} L ${left+5},${py(yMax)-12}"/></g><g class="ticks">${ticks.join('')}</g><text class="axis-label" x="${left}" y="28">y = x₂: Augengröße</text><text class="axis-label" x="${px(xMax/2)}" y="${H-19}" text-anchor="middle">x = x₁: Zahnlänge</text>${line}${overlay}${triangle}${intercept}${readings}${marks}</svg>`;
}

function table(type) {
  const neuron=type==='neuron-check';
  const headers=neuron?['Punkt','Summe a','a > 1?','Ausgabe']:['Punkt','Vergleich','Wahr?','Ausgabe'];
  const rows=deck.training.map(p=>{
    const rhs=.5*p.x+.5, sum=-p.x+2*p.y;
    const values=neuron?[`${p.x?'−'+p.x:'0'} + 2 · ${p.y} = ${fmt(sum)}`,sum>1?'ja':'nein',p.target]:[`${p.y} > ${fmt(rhs)}`,p.target?'ja':'nein',p.target];
    return `<tr data-row="${p.name}"><th scope="row">${p.name}<small>(${p.x}|${p.y})</small></th>${values.map(v=>`<td><span ${reveal}>${esc(v)}</span></td>`).join('')}</tr>`;
  }).join('');
  return `<table class="check-table${neuron?' neuron-table':''}"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
}

function renderSlide(s,i) {
  const id=`folie-${i+1}`;
  const sol=s.solution.progressive
    ?`<div class="solution">${s.solution.items.map((t,n)=>`<p class="reveal-step" data-step="${n+1}">${esc(t)}</p>`).join('')}</div>`
    :`<div class="solution reveal-step" data-step="1">${s.solution.items.map(t=>`<p>${esc(t)}</p>`).join('')}</div>`;
    const leads=s.lead?`<div class="lead">${s.lead.split('\n').map(t=>`<p>${esc(t)}</p>`).join('')}</div>`:'';
    const data=s.type==='animals'||s.graph.points==='training'?legend:'';
    const correctionLead=s.type==='correction'?`<div class="lead correction-lead"><div class="before-correction">${s.lead.split('\n').map(t=>`<p>${esc(t)}</p>`).join('')}</div></div>`:leads;
    const content=`<div class="graph-main">${graph(s.graph,id)}</div><div class="side">${correctionLead}${data}${['verify','neuron-check'].includes(s.type)?table(s.type):''}${sol}</div>`;
  return `<section class="slide question-slide ${s.type}-slide" id="${id}" data-notes="${esc(s.notes)}" aria-label="${esc(s.title)}"><header>${esc(s.title)}</header><p class="prompt">${esc(s.question)}</p>${content}</section>`;
}

const css=`
:root{--scale:1;--ink:#102f53;--blue:#2e62ed}*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%}body{display:grid;place-items:center;overflow:hidden;background:#142235;font-family:Arial,sans-serif;color:var(--ink)}#shell{width:calc(1280px * var(--scale));height:calc(720px * var(--scale))}#deck{position:relative;width:1280px;height:720px;transform:scale(var(--scale));transform-origin:top left}.slide{display:none;position:absolute;inset:0;overflow:hidden;background:#f7fbff}.slide.active{display:block}header{height:65px;padding:11px 30px 0;background:var(--blue);color:white;font-size:35px;line-height:1.2}.prompt{position:absolute;left:30px;right:30px;top:86px;margin:0;font-size:29px;font-weight:bold;line-height:1.22}.graph-main{position:absolute;left:20px;top:176px;width:660px;height:510px}.plot{display:block;width:100%;height:auto}.plot text{fill:var(--ink);font-family:Arial,sans-serif;font-size:22px}.plot .axis-label{font-size:24px}.grid .minor{stroke:#e3eaf2;stroke-width:1}.grid .major{stroke:#bfcddb;stroke-width:1.3}.axes,.ticks line{stroke:#193653;fill:none;stroke-width:2.2}.boundary{stroke:#2456b8;stroke-width:4;fill:none}.boundary.strict{stroke-dasharray:10 7}.fire-area{fill:#badbd0;fill-opacity:.52}.plot .area-label{font-size:24px;fill:#175541;font-weight:bold;paint-order:stroke;stroke:#f7fbff;stroke-width:4}.safe-point{fill:#d9f5e7;stroke:#177048;stroke-width:3}.danger-point{fill:#ffe0c9;stroke:#ae5319;stroke-width:3}.neutral-point{fill:white;stroke:#174ea6;stroke-width:3}.plot .point-label{font-size:24px;font-weight:bold;paint-order:stroke;stroke:#f7fbff;stroke-width:5;stroke-linejoin:round}.reading-point,.intercept{fill:#2456b8;stroke:white;stroke-width:2}.intercept-tick{stroke:#2456b8;stroke-width:2}.plot .intercept-label{fill:#2456b8;font-weight:bold;font-size:22px}.slope-triangle{fill:none;stroke:#753a94;stroke-width:3}.plot .triangle-label{fill:#753a94;font-size:21px;font-weight:bold;paint-order:stroke;stroke:#f7fbff;stroke-width:4}.error-ring{fill:none;stroke:#bc2936;stroke-width:4}.side{position:absolute;left:712px;right:30px;top:188px}.lead{font-size:28px;line-height:1.3;margin-bottom:27px}.lead p{margin:0 0 12px}.legend{font-size:23px;line-height:1.55;margin-bottom:28px}.safe-symbol{color:#177048;font-size:27px}.danger-symbol{color:#ae5319;font-size:27px}.solution{font-size:28px;line-height:1.28;color:#174ea6}.solution p{margin:0 0 22px}.solution p:last-child{margin-bottom:0}.reveal-step{visibility:hidden}.reveal-step.revealed{visibility:visible}.read-line-slide .side{top:207px}.read-line-slide .solution{font-size:32px;margin-top:56px}.read-line-slide .solution p:last-child{margin-top:38px;font-weight:bold}.inequality-slide .solution{font-size:26px}.inequality-slide .solution p{margin-bottom:22px}.boundary-slide .side{top:190px}.boundary-slide .lead{font-size:26px}.boundary-slide .solution{font-size:26px}.boundary-slide .solution p{margin-bottom:26px}.error-slide .boundary{stroke:#ad601c}.error-slide .solution{margin-top:38px}.parameters-slide .lead{font-size:27px;margin-bottom:18px}.parameters-slide .legend{margin-bottom:22px}.parameters-slide .solution{font-size:28px}.parameters-slide .solution p{margin-bottom:14px}.parameters-slide .solution p:last-child{font-weight:bold;margin-top:26px}.paired{position:absolute;left:25px;right:25px;top:161px;display:flex;gap:50px}.graph-column{width:590px}.graph-column h2{font-size:24px;font-weight:normal;margin:0 0 3px;text-align:center}.paired .plot{height:436px}.paired .graph-column:first-child .boundary{stroke:#ad601c}.paired .graph-column:first-child .intercept{fill:#ad601c}.paired .graph-column:first-child .intercept-label{fill:#ad601c}.equation{font-size:29px;text-align:center;margin:0 0 8px;font-weight:bold}.parameters{font-size:24px;text-align:center;margin:0}.pair-legend{position:absolute;left:30px;bottom:8px;right:30px;text-align:center}.pair-legend .legend{font-size:20px;line-height:1.2;margin:0}.pair-legend .legend br{display:none}.pair-legend .danger-symbol{margin-left:38px}.check-table{width:100%;border-collapse:collapse;background:white;font-size:24px;table-layout:fixed;margin-bottom:27px}.check-table th,.check-table td{border:1px solid #9bb1c9;text-align:center;padding:12px 4px;height:79px}.check-table thead th{background:#e8eff8;font-size:21px;height:51px}.check-table th:nth-child(1){width:20%}.check-table th:nth-child(2){width:37%}.check-table th:nth-child(3){width:19%}.check-table th:nth-child(4){width:24%}.check-table small{display:block;font-size:19px;font-weight:normal;margin-top:7px}.check-table td{color:#174ea6}.check-table tbody tr:nth-child(even){background:#f3f6f9}.verify-slide .side{top:186px}.verify-slide .legend{margin-bottom:20px}.verify-slide .solution,.neuron-check-slide .solution{font-size:25px}.neuron-check-slide .lead{font-size:25px;margin-bottom:20px}.neuron-check-slide .legend{display:none}.neuron-table{font-size:23px}.neuron-table th:nth-child(1){width:19%}.neuron-table th:nth-child(2){width:41%}.neuron-table th:nth-child(3){width:18%}.neuron-table th:nth-child(4){width:22%}.scale-slide .lead{font-size:27px}.scale-slide .solution{font-size:27px}
nav{position:absolute;right:18px;top:11px;display:flex;gap:8px;align-items:center;padding:5px 8px;border-radius:8px;background:#ffffffeb;font:16px Arial}nav button{min-width:38px;height:34px;padding:0 9px;border:1px solid #8c99a8;border-radius:5px;background:white;color:#182737;font:16px Arial;cursor:pointer}nav output{min-width:62px;text-align:center}button:disabled{opacity:.4;cursor:default}#presenter-shell{display:none}body.presenter-mode{display:block;overflow:auto;color:white}body.presenter-mode #shell{display:none}body.presenter-mode #presenter-shell{display:block;width:100%;padding:20px 24px 28px}.presenter-toolbar{display:flex;align-items:center;gap:16px;margin-bottom:18px}.presenter-toolbar h1{margin:0 auto 0 0;font-size:24px}.presenter-toolbar button{padding:9px 14px;font:17px Arial}.presenter-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:24px}.presenter-panel{min-width:0}.presenter-panel h2{font-size:20px;font-weight:normal}.presenter-stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#26364a}.presenter-stage .slide{display:block;width:1280px;height:720px;inset:0 auto auto 0;transform-origin:top left;color:var(--ink)}.presenter-empty{display:grid;place-items:center;height:100%;color:#ccd6e1;font-size:20px}.presenter-notes{font-size:23px;line-height:1.45;margin-top:25px;max-width:1100px}@media(max-width:900px){.presenter-grid{grid-template-columns:1fr}.presenter-toolbar{flex-wrap:wrap}}@media print{@page{size:13.333in 7.5in;margin:0}html,body{width:auto;height:auto;overflow:visible;display:block;background:white;print-color-adjust:exact;-webkit-print-color-adjust:exact}#shell,#deck{width:1280px;height:auto;transform:none}.slide,.slide.active{display:block;position:relative;width:1280px;height:720px;break-after:page}.slide:last-of-type{break-after:auto}.reveal-step{visibility:visible}nav,#presenter-shell{display:none!important}}
`;
const finalCss = css + '.check-table th,.check-table td{height:65px;padding:6px 4px;line-height:1.05}.check-table small{margin-top:4px}.check-table thead th{height:51px}.scaled-boundary{stroke:#b45a15;stroke-width:2;stroke-dasharray:10 7}.correction-slide .solution{font-size:27px}.correction-slide .solved .before-correction{display:none}.correction-slide.solved .correction-lead{display:none}.correction-slide:not(.solved) .boundary{stroke:#ad601c}';
const navigation = await fs.readFile(path.join(dir, 'navigation.html'), 'utf8');
const html=`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><style>${finalCss}</style></head><body><div id="shell"><main id="deck">${deck.slides.map(renderSlide).join('\n')}${navigation}`;
await fs.mkdir(path.dirname(output),{recursive:true});
await fs.writeFile(output,html,{flag:process.argv.includes('--overwrite')?'w':'wx'});
console.log(output);
