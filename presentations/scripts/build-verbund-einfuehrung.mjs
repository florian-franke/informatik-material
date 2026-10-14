import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const input = path.resolve(process.argv.slice(2).find(arg => !arg.startsWith('--')) ?? path.join(root, 'presentations/modules/inf10-verbund-einfuehrung/presentation.json'));
const deck = JSON.parse(await fs.readFile(input, 'utf8'));
const output = path.resolve(root, deck.outputHtml);
if (!output.startsWith(root + path.sep) || path.extname(output) !== '.html') throw new Error('Ungültiger Ausgabepfad');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pos = o => `left:${o.x}px;top:${o.y}px;width:${o.w}px;${o.size ? `font-size:${o.size}px;` : ''}`;
const reveal = o => o.step ? ` data-step="${o.step}" class="reveal-step ${esc(o.class ?? '')}"` : ` class="${esc(o.class ?? '')}"`;
function rich(value) {
  if (Array.isArray(value)) return value.map(part => typeof part === 'string' ? esc(part) : `<span class="${esc(part.class ?? '')}">${esc(part.text)}</span>`).join('');
  return esc(value);
}
function table(o) {
  const source = o.source ? deck.tables[o.source] : o;
  const columns = o.columns ?? source.columns;
  const rows = o.rows ?? source.rows;
  const mark = (r, c) => o.highlights?.find(h => h.row === r && h.column === c);
  const attrs = (r, c) => {
    const h = mark(r, c);
    return h ? ` data-highlight-step="${h.step ?? 0}"` : '';
  };
  return `<figure class="table-figure ${esc(o.class ?? '')}" style="${pos(o)}"${o.step ? ` data-step="${o.step}"` : ''}>
    <table style="font-size:${o.size ?? 25}px" data-source="${esc(o.source ?? 'result')}">
      <caption>${esc(o.name ?? o.source ?? '')}</caption>
      <colgroup>${columns.map(c => `<col${c.width ? ` style="width:${c.width}px"` : ''}>`).join('')}</colgroup>
      <thead><tr>${columns.map(c => `<th scope="col" class="${esc(c.relation ?? '')} ${esc(c.role ?? '')}">${rich(c.label ?? c.name)}${c.role ? `<small>${c.role === 'pk' ? 'Primärschlüssel' : 'Fremdschlüssel'}</small>` : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row, r) => `<tr${o.rejectRows?.includes(r) ? ` data-reject-step="${o.rejectStep ?? 1}"` : ''}>${row.map((cell, c) => `<td class="${esc(columns[c].relation ?? '')} ${esc(columns[c].role ?? '')}"${attrs(r, c)}>${rich(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    ${o.note ? `<figcaption>${esc(o.note)}</figcaption>` : ''}
  </figure>`;
}
function element(o) {
  if (o.kind === 'table') return table(o);
  if (o.kind === 'connection') return `<svg ${reveal(o)} style="position:absolute;inset:0;width:1280px;height:720px;pointer-events:none" viewBox="0 0 1280 720" role="img" aria-label="${esc(o.label)}"><path d="${esc(o.path)}" fill="none" stroke="${o.relation === 'song' ? '#225ec7' : '#946300'}" stroke-width="4" stroke-linejoin="round"/><circle cx="${o.start[0]}" cy="${o.start[1]}" r="5" fill="${o.relation === 'song' ? '#225ec7' : '#946300'}"/><circle cx="${o.end[0]}" cy="${o.end[1]}" r="5" fill="${o.relation === 'song' ? '#225ec7' : '#946300'}"/></svg>`;
  if (o.kind === 'sql') return `<pre ${reveal(o)} style="${pos(o)}">${o.lines.map(line => `<span ${reveal(line)}>${rich(line.text)}</span>`).join('')}</pre>`;
  if (o.kind === 'qr') return `<a class="qr" style="${pos(o)}" href="${esc(deck.resource.url)}" target="_blank" rel="noopener noreferrer"><img src="${deck.qrData}" alt="QR-Code für ${esc(deck.resource.displayUrl)}"></a>`;
  if (o.kind === 'link') return `<p ${reveal(o)} style="${pos(o)}"><a href="${esc(deck.resource.url)}" target="_blank" rel="noopener noreferrer">${esc(deck.resource.displayUrl)}</a></p>`;
  return `<p ${reveal(o)} style="${pos(o)}">${rich(o.text)}</p>`;
}
const qrPath = path.resolve(root, deck.resource.qr);
if (!qrPath.startsWith(root + path.sep)) throw new Error('QR-Pfad außerhalb des Arbeitsbereichs');
deck.qrData = `data:image/svg+xml;base64,${(await fs.readFile(qrPath)).toString('base64')}`;
const slides = deck.slides.map((slide, i) => `<section class="slide" id="folie-${i + 1}" aria-label="${esc(slide.title)}" data-notes="${esc(slide.notes)}"><header><h1>${esc(slide.title)}</h1></header>${slide.elements.map(element).join('\n')}<p class="footnote">${esc(slide.footnote ?? '')}</p></section>`).join('\n');
const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><meta name="robots" content="noindex,nofollow">
<style>
:root{--scale:1;--ink:#152f4b;--blue:#225ec7;--gold:#845800}*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0}body{display:grid;place-items:center;overflow:hidden;background:#142235;font-family:Arial,sans-serif;color:var(--ink)}#shell{width:calc(1280px * var(--scale));height:calc(720px * var(--scale))}#deck{position:relative;width:1280px;height:720px;transform:scale(var(--scale));transform-origin:top left}.slide{display:none;position:absolute;inset:0;overflow:hidden;background:#f7fbff}.slide.active{display:block}header{position:absolute;left:0;top:0;right:0;height:105px;background:#225ec7;color:white;padding:25px 50px}h1{margin:0;font-size:40px;line-height:1.15;letter-spacing:-.02em}p,pre{position:absolute;margin:0;font-size:30px;line-height:1.3}.prompt{font-weight:bold}.muted{color:#51657b}.song{color:var(--blue)}.playlist{color:var(--gold)}.strong{font-weight:bold}.rule{font-weight:bold;font-size:34px}.table-figure{position:absolute;margin:0}table{width:100%;border-collapse:collapse;table-layout:fixed;background:#fff;line-height:1.15}caption{height:38px;text-align:left;font-size:27px;font-weight:bold;color:var(--ink)}th,td{border:1.5px solid #9bb1c9;text-align:left;padding:9px 12px;overflow-wrap:normal}th{height:66px;background:#eaf0f6;font-size:23px}td{height:48px}th small{display:block;font-size:18px;margin-top:5px;font-weight:normal}th.song,td.song{background:#e5efff;color:#174997}th.playlist,td.playlist{background:#fff0c9;color:#704a00}th.pk{border-bottom:4px solid currentColor}th.fk{border-bottom:4px dashed currentColor}td.highlighted{box-shadow:inset 0 0 0 4px currentColor;font-weight:bold}tr.rejected td{opacity:.34;text-decoration:line-through}figcaption{font-size:21px;line-height:1.25;color:#51657b;margin-top:12px}.reveal-step,[data-step]{visibility:hidden}.revealed{visibility:visible!important}pre{font:28px/1.5 Consolas,'Courier New',monospace;white-space:pre;margin:0}pre>span{display:block;line-height:1.45}pre>span+span{margin-top:-.7em}.sql-flat{padding:17px 22px;border-left:5px solid #9bb1c9;background:#fff}.equation{font:29px/1.3 Consolas,'Courier New',monospace}.footnote{left:50px;bottom:47px;font-size:19px;color:#51657b}.qr img{display:block;width:100%;height:auto}.qr{position:absolute}a{color:var(--blue);text-underline-offset:6px}nav{position:absolute;bottom:5px;right:20px;display:flex;align-items:center;gap:9px;padding:4px 8px;background:#f7fbff;font-size:16px}nav button,.toolbar button{border:1px solid #8b9db0;background:#fff;border-radius:4px;padding:6px 12px;color:var(--ink);font:16px Arial;cursor:pointer}button:disabled{opacity:.4;cursor:default}#counter{min-width:118px;text-align:center}#presenter-shell{display:none}.presenter-mode{display:block;overflow:auto;color:white}.presenter-mode #shell{display:none}.presenter-mode #presenter-shell{display:block;padding:22px}.toolbar{display:flex;gap:20px;align-items:center;margin-bottom:20px}.toolbar h2{font-size:24px;margin:0 auto 0 0}.presenter-grid{display:grid;grid-template-columns:2fr 1fr;gap:22px}.panel h2{font-size:20px;font-weight:normal}.stage{position:relative;aspect-ratio:16/9;overflow:hidden;background:#263b51}.stage .slide{display:block;width:1280px;height:720px;inset:0 auto auto 0;transform-origin:top left}.notes{max-width:1100px;font-size:22px;line-height:1.5;white-space:pre-line}.empty{display:grid;place-items:center;height:100%}@media(max-width:850px){.presenter-grid{grid-template-columns:1fr}.toolbar{flex-wrap:wrap}}@media print{@page{size:13.333in 7.5in;margin:0}html,body{display:block;width:auto;height:auto;overflow:visible;background:white;print-color-adjust:exact;-webkit-print-color-adjust:exact}#shell,#deck{width:1280px;height:auto;transform:none}.slide,.slide.active{display:block;position:relative;width:1280px;height:720px;break-after:page}.slide:last-of-type{break-after:auto}[data-step]{visibility:visible}nav,#presenter-shell{display:none!important}}
.slide{color:var(--ink)}th{height:76px;white-space:pre-line}pre>span+span{margin-top:0}.compact th{height:54px}.compact td{padding:6px 12px}.footnote{bottom:7px;width:790px;font-size:17px;line-height:1.2}
</style></head><body><div id="shell"><main id="deck">${slides}<nav aria-label="Foliennavigation"><button id="open-presenter">Referentenansicht</button><button id="previous" aria-label="Zurück">‹</button><output id="counter" aria-live="polite"></output><button id="next" aria-label="Weiter">›</button></nav></main></div>
<div id="presenter-shell"><div class="toolbar"><h2>Referentenansicht</h2><output id="presenter-status"></output><button id="presenter-previous">Zurück</button><button id="presenter-next">Weiter</button></div><div class="presenter-grid"><section class="panel"><h2>Aktuelle Folie</h2><div class="stage" id="presenter-current-stage"></div></section><section class="panel"><h2>Nächster Klick</h2><div class="stage" id="presenter-next-stage"></div></section></div><h2>Gesprächsimpulse und Hinweise</h2><div class="notes" id="presenter-notes"></div></div>
<script>
const slides=[...document.querySelectorAll('#deck>.slide')];let current=0,step=0,presenter=null;
const previous=document.querySelector('#previous'),next=document.querySelector('#next'),counter=document.querySelector('#counter');
const total=i=>Math.max(0,...[...slides[i].querySelectorAll('[data-step],[data-highlight-step],[data-reject-step]')].map(e=>Number(e.dataset.step??e.dataset.highlightStep??e.dataset.rejectStep)));
function paint(slide,s){slide.querySelectorAll('[data-step]').forEach(e=>{const visible=Number(e.dataset.step)<=s;e.classList.toggle('revealed',visible);e.setAttribute('aria-hidden',String(!visible))});slide.querySelectorAll('[data-highlight-step]').forEach(e=>e.classList.toggle('highlighted',Number(e.dataset.highlightStep)<=s));slide.querySelectorAll('[data-reject-step]').forEach(e=>e.classList.toggle('rejected',Number(e.dataset.rejectStep)<=s));}
function fit(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/720));document.querySelectorAll('.stage').forEach(stage=>{if(stage.firstElementChild?.classList.contains('slide'))stage.firstElementChild.style.transform='scale('+stage.clientWidth/1280+')'})}
function send(){if(presenter&&!presenter.closed)presenter.postMessage({channel:'verbund-intro',type:'state',index:current,step},'*')}
function show(i,s=0,hash=true){current=Math.max(0,Math.min(slides.length-1,i));step=Math.max(0,Math.min(total(current),s));slides.forEach((slide,n)=>{slide.classList.toggle('active',n===current);slide.setAttribute('aria-hidden',String(n!==current));paint(slide,n===current?step:0)});counter.value=(current+1)+' / '+slides.length+' · '+step+'/'+total(current);previous.disabled=current===0&&step===0;next.disabled=current===slides.length-1&&step===total(current);if(hash)history.replaceState(null,'','#folie-'+(current+1)+'-schritt-'+step);send()}
function advance(){if(step<total(current))show(current,step+1);else if(current<slides.length-1)show(current+1)}function back(){if(step>0)show(current,step-1);else if(current>0)show(current-1,total(current-1))}
const isPresenter=new URLSearchParams(location.search).get('presenter')==='1';
function cloneTo(stage,i,s){if(i>=slides.length){stage.innerHTML='<div class="empty">Keine weitere Folie</div>';return}const clone=slides[i].cloneNode(true);clone.removeAttribute('id');clone.classList.add('active');clone.setAttribute('aria-hidden','false');paint(clone,s);stage.replaceChildren(clone);fit()}
function renderPresenter(i,s){cloneTo(document.querySelector('#presenter-current-stage'),i,s);cloneTo(document.querySelector('#presenter-next-stage'),s<total(i)?i:i+1,s<total(i)?s+1:0);document.querySelector('#presenter-status').value='Folie '+(i+1)+' / '+slides.length+' · Schritt '+s+' / '+total(i);document.querySelector('#presenter-notes').textContent=slides[i].dataset.notes;document.querySelector('#presenter-previous').disabled=i===0&&s===0;document.querySelector('#presenter-next').disabled=i===slides.length-1&&s===total(i)}
function fromHash(){const m=location.hash.match(/^#folie-(\\d+)(?:-schritt-(\\d+))?$/);show(m?Number(m[1])-1:0,m?Number(m[2]??0):0,false)}
addEventListener('beforeprint',()=>slides.forEach((slide,i)=>paint(slide,total(i))));addEventListener('afterprint',()=>show(current,step,false));
if(isPresenter){document.body.classList.add('presenter-mode');fromHash();renderPresenter(current,step);document.querySelector('#presenter-previous').onclick=()=>window.opener?.postMessage({channel:'verbund-intro',type:'command',command:'back'},'*');document.querySelector('#presenter-next').onclick=()=>window.opener?.postMessage({channel:'verbund-intro',type:'command',command:'advance'},'*');window.opener?.postMessage({channel:'verbund-intro',type:'ready'},'*');new ResizeObserver(fit).observe(document.querySelector('#presenter-current-stage'));}
else{previous.onclick=back;next.onclick=advance;document.querySelector('#open-presenter').onclick=()=>{if(presenter&&!presenter.closed){presenter.focus();send();return}const url=new URL(location.href);url.searchParams.set('presenter','1');presenter=window.open(url.href,'verbund-intro-presenter','width=1450,height=950')};addEventListener('hashchange',fromHash);fromHash();fit()}
addEventListener('resize',fit);addEventListener('message',event=>{const d=event.data;if(d?.channel!=='verbund-intro')return;if(isPresenter&&event.source===window.opener&&d.type==='state')renderPresenter(d.index,d.step);else if(!isPresenter&&event.source===presenter){if(d.type==='ready')send();if(d.type==='command'){if(d.command==='advance')advance();if(d.command==='back')back();if(d.command==='home')show(0);if(d.command==='end')show(slides.length-1,total(slides.length-1))}}});
addEventListener('keydown',event=>{if(event.target.closest('a,input,textarea,select')||(['Enter',' '].includes(event.key)&&event.target.closest('button')))return;const command=['ArrowRight','PageDown',' '].includes(event.key)?'advance':['ArrowLeft','PageUp'].includes(event.key)?'back':event.key==='Home'?'home':event.key==='End'?'end':null;if(!command)return;event.preventDefault();if(isPresenter)window.opener?.postMessage({channel:'verbund-intro',type:'command',command},'*');else if(command==='advance')advance();else if(command==='back')back();else if(command==='home')show(0);else show(slides.length-1,total(slides.length-1))});
</script></body></html>`;
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, html, { flag: process.argv.includes('--overwrite') ? 'w' : 'wx' });
console.log(output);
