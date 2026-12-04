// Eigener Generator für die Erklärpräsentation „Maximum von drei Zahlen“ (Inf10, Aufgabe 2, Reiter 4a).
// Navigation und Referentenansicht folgen build-verbund-einfuehrung.mjs. Neu ist der Codeaufbau:
// Zeilen und Zeilenteile haben from/until; Zeilenposition und Klammerlinien ergeben sich je Schritt.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const deck = JSON.parse(await fs.readFile(path.join(root, 'presentations/modules/inf10-prog-maximum-drei-zahlen/presentation.json'), 'utf8'));
const output = path.resolve(root, deck.outputHtml);
if (!output.startsWith(root + path.sep) || path.extname(output) !== '.html') throw new Error('Ungültiger Ausgabepfad');

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rich = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const timing = o => `${o.from ? ` data-from="${o.from}"` : ''}${o.until ? ` data-until="${o.until}"` : ''}`;
const java = s => /^\s*\/\//.test(s) ? `<i>${esc(s)}</i>` : esc(s).replace(/\b(if|else)\b/g, '<b>$1</b>');
const place = o => `left:${o.x}px;top:${o.y}px;width:${o.w}px;${o.h ? `height:${o.h}px;` : ''}`;

function code(o) {
  const braces = {};
  const lines = o.lines.map((line, row) => {
    const text = line.parts.map(p => typeof p === 'string' ? p : p.text ?? p.brace).join('');
    const indent = text.match(/^ */)[0].length;
    let column = 0;
    const parts = line.parts.map(part => {
      const p = typeof part === 'string' ? { text: part } : part;
      const from = p.from ?? line.from;
      const at = column;
      column += (p.text ?? p.brace).length;
      if (p.brace) {
        if (!deck.pairs[p.pair]) throw new Error(`Unbekanntes Klammerpaar ${p.pair}`);
        const side = p.brace === '{' ? 'open' : 'close';
        const pair = braces[p.pair] ??= {};
        if (pair[side]) throw new Error(`Klammerpaar ${p.pair} doppelt`);
        pair[side] = { row, column: at, indent, from };
        return `<span class="brace ${side}" data-pair="${p.pair}" style="--pair:${deck.pairs[p.pair]}"${timing({ from })}>${p.brace}</span>`;
      }
      return `<span class="part"${timing({ from })}${p.mark ? ` data-mark="${p.mark}" data-mark-from="${p.markFrom}"` : ''}>${java(p.text)}</span>`;
    }).join('');
    const dots = line.dotsUntil ? `<span class="dots" data-dots="${'·'.repeat(indent)}"${timing({ from: line.from, until: line.dotsUntil })}></span>` : '';
    return `<div class="code-line" data-row="${row}"${timing(line)}>${dots}${parts}\n</div>`;
  }).join('');
  const rails = Object.entries(braces).map(([id, p]) => {
    if (!p.open || !p.close) {
      if (o.fragment) return '';
      throw new Error(`Klammerpaar ${id} ist unvollständig`);
    }
    if (p.open.indent !== p.close.column || p.open.from !== p.close.from) throw new Error(`Klammerpaar ${id}: Einrückung oder Schritt passt nicht`);
    return `<span class="rail" data-pair="${id}" data-open="${p.open.row}" data-close="${p.close.row}"${timing({ from: p.open.from })} style="--pair:${deck.pairs[id]};left:${p.open.indent}ch;width:${p.open.column - p.open.indent + 1}ch"></span>`;
  }).join('');
  const levels = o.levelsFrom ? [0, 1, 2].map(n => `<span class="level level-${n}" data-level="${n}" ${timing({ from: o.levelsFrom, until: o.levelsUntil })} style="left:${n * 4}ch"></span>`).join('') : '';
  return `<div class="code-box" data-name="${o.name}"${o.fragment ? ' data-fragment' : ''}${o.focusEnd ? ` data-focus-end="${o.focusEnd}"` : ''}${o.checkStep ? ` data-check-step="${o.checkStep}"` : ''}${timing(o)} style="${place(o)}font-size:${o.size}px;--row:${o.row}px"><div class="code-area">${levels}${rails}${lines}</div></div>`;
}
function element(o) {
  if (o.kind === 'code') return code(o);
  if (o.kind === 'box') return `<div class="box" style="${place(o)}"></div>`;
  if (o.kind === 'paths') return `<svg class="paths" viewBox="0 0 1280 720" role="img" aria-label="${esc(o.label)}">${o.d.map(d => `<path d="${esc(d)}"/>`).join('')}</svg>`;
  if (o.kind === 'text') return `<p class="${esc(o.class ?? '')}" style="${place(o)}"${timing(o)}>${rich(o.text)}</p>`;
  throw new Error(`Unbekanntes Element ${o.kind}`);
}
const slides = deck.slides.map((slide, i) => `<section class="slide" id="folie-${i + 1}" aria-label="${esc(slide.title)}" data-notes="${esc(slide.notes)}"><header><h1>${esc(slide.title)}</h1></header><div class="values">${deck.values.map(v => `<code>${esc(v)}</code>`).join('')}</div>${slide.elements.map(element).join('\n')}</section>`).join('\n');

const css = `
:root{--scale:1;--ink:#152f4b;--blue:#225ec7}*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0}
body{display:grid;place-items:center;overflow:hidden;background:#142235;font-family:Arial,sans-serif;color:var(--ink)}
#shell{width:calc(1280px * var(--scale));height:calc(720px * var(--scale))}
#deck{position:relative;width:1280px;height:720px;transform:scale(var(--scale));transform-origin:top left}
.slide{display:none;position:absolute;inset:0;overflow:hidden;background:#f7fbff;color:var(--ink)}.slide.active{display:block}
header{position:absolute;left:0;top:0;right:0;height:84px;background:var(--blue);color:#fff;padding:18px 50px}
h1{margin:0;font-size:40px;line-height:1.2;letter-spacing:-.02em}
code,.code-box,.condition{font-family:Consolas,'Courier New',monospace}
.values{position:absolute;left:0;right:0;top:84px;height:46px;padding:0 50px;display:flex;gap:56px;align-items:center;background:#e5eefb}.values code{font-size:26px;font-weight:bold}
p{position:absolute;margin:0;text-wrap:balance;font-size:30px;line-height:1.35}p code{white-space:nowrap}.small{font-size:25px;line-height:1.3}.strong,.rule{font-weight:bold}.center{text-align:center}.right{text-align:right}
.side{padding-left:20px;border-left:5px solid #9bb1c9}.condition{font-size:36px;font-weight:bold}.branch{font-size:28px;font-weight:bold}
.box{position:absolute;background:#fff;border:2.5px solid #5b7796;border-radius:10px}.paths{position:absolute;inset:0;width:1280px;height:720px;pointer-events:none}.paths path{fill:none;stroke:#5b7796;stroke-width:3}
.code-box{position:absolute;background:#f5f7f9;border:1.5px solid #b9c7d5;border-radius:8px;color:#1e2935;line-height:var(--row)}
.code-area{position:absolute;left:1.9em;top:30px;right:0;bottom:0}
.code-line{position:absolute;left:0;top:0;height:var(--row);white-space:pre}
.code-line i{color:#51657b}
.brace{position:relative;display:inline-block;color:var(--pair);font-weight:bold;border-radius:4px}
.brace::after{content:attr(data-pair);position:absolute;top:50%;width:1.3em;height:1.3em;margin-top:-.65em;border-radius:50%;background:var(--pair);color:#fff;font:bold .64em/1.3em Arial,sans-serif;text-align:center}
.brace.open::after{left:calc(100% + .35em)}.brace.close::after{right:calc(100% + .35em)}
.brace.focus{background:color-mix(in srgb,var(--pair) 24%,white)}
.rail{position:absolute;border:solid var(--pair);border-width:2px 0 0 2px;pointer-events:none}.rail.focus{border-width:4px 0 0 4px}
.dots{position:absolute;left:0;top:0;color:#7a8b9c;font-weight:bold}.dots::before{content:attr(data-dots)}
.level{position:absolute;top:-30px;bottom:0;width:4ch;background:#edf2f6}.level-1{background:#e0e8ef}.level-2{background:#d3dee8}
.level::before{content:attr(data-level);position:absolute;left:0;right:0;top:3px;text-align:center;font:bold 20px/24px Arial,sans-serif;color:#33475b}
[data-mark].marked{text-decoration:underline 2px;text-underline-offset:4px}[data-mark=dashed].marked{text-decoration-style:dashed}
[data-from],[data-until]{visibility:hidden}.shown{visibility:inherit}
@keyframes write{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes appear{from{opacity:0}to{opacity:1}}
@keyframes glow{0%,100%{background:transparent;box-shadow:none}30%,70%{background:color-mix(in srgb,var(--pair) 45%,white);box-shadow:0 0 0 5px color-mix(in srgb,var(--pair) 45%,white)}}
.animate .code-line{transition:transform .35s ease}.animate .rail{transition:top .35s ease,height .35s ease}
.animate .part.new{animation:write .35s .2s both}
.animate p.new,.animate .brace.new,.animate .rail.new,.animate .level.new,.animate .dots.new,.animate .code-box.new{animation:appear .35s .2s both}
.animate .code-box.new *{animation:none}
.animate .brace.check{animation:glow .6s calc(var(--order) * .55s) both}
nav{position:absolute;bottom:5px;right:20px;display:flex;align-items:center;gap:9px;padding:2px 8px;font-size:16px}
nav button,.toolbar button{border:1px solid #8b9db0;background:#fff;border-radius:4px;padding:5px 12px;color:var(--ink);font:16px Arial;cursor:pointer}button:disabled{opacity:.4;cursor:default}#counter{min-width:118px;text-align:center}
#presenter-shell{display:none}.presenter-mode{display:block;overflow:auto;color:#fff}.presenter-mode #shell{display:none}.presenter-mode #presenter-shell{display:block;padding:22px}
.toolbar{display:flex;gap:20px;align-items:center;margin-bottom:20px}.toolbar h2{font-size:24px;margin:0 auto 0 0}.presenter-grid{display:grid;grid-template-columns:2fr 1fr;gap:22px}.panel h2{font-size:20px;font-weight:normal}
.stage{position:relative;aspect-ratio:16/9;overflow:hidden;background:#263b51}.stage .slide{display:block;width:1280px;height:720px;inset:0 auto auto 0;transform-origin:top left}.notes{max-width:1100px;font-size:22px;line-height:1.5;white-space:pre-line}.empty{display:grid;place-items:center;height:100%}
@media(max-width:850px){.presenter-grid{grid-template-columns:1fr}.toolbar{flex-wrap:wrap}}
@media print{@page{size:13.333in 7.5in;margin:0}html,body{display:block;width:auto;height:auto;overflow:visible;background:#fff;print-color-adjust:exact;-webkit-print-color-adjust:exact}#shell,#deck{width:1280px;height:auto;transform:none}.slide,.slide.active{display:block;position:relative;width:1280px;height:720px;break-after:page}.slide:last-of-type{break-after:auto}nav,#presenter-shell{display:none!important}}
`;

// Läuft im Browser und wird als Funktionstext in die HTML-Datei übernommen.
function client() {
  const CHANNEL = 'maximum-drei-zahlen';
  const $ = s => document.querySelector(s);
  const slides = [...document.querySelectorAll('#deck>.slide')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, step = 0, presenter = null, timer = 0;
  const total = i => Math.max(0, ...[...slides[i].querySelectorAll('[data-from]')].map(e => Number(e.dataset.from)));
  const isOn = (e, s) => Number(e.dataset.from ?? 0) <= s && s < Number(e.dataset.until ?? Infinity);

  // Zeichnet genau den Zustand eines Schritts, unabhängig davon, welcher vorher sichtbar war.
  function paint(slide, s) {
    slide.querySelectorAll('[data-from],[data-until]').forEach(e => {
      const on = isOn(e, s);
      e.classList.toggle('shown', on);
      e.classList.toggle('new', on && s > 0 && Number(e.dataset.from ?? 0) === s);
      if (on) e.removeAttribute('aria-hidden'); else e.setAttribute('aria-hidden', 'true');
    });
    slide.querySelectorAll('.rail,.dots,.level').forEach(e => e.setAttribute('aria-hidden', 'true'));
    slide.querySelectorAll('[data-mark]').forEach(e => e.classList.toggle('marked', Number(e.dataset.markFrom) <= s));
    slide.querySelectorAll('.code-box').forEach(box => {
      const height = parseFloat(box.style.getPropertyValue('--row'));
      const rows = [];
      let row = 0;
      box.querySelectorAll('.code-line').forEach(line => {
        rows.push(row);
        line.style.transform = 'translateY(' + row * height + 'px)';
        if (isOn(line, s)) row++;
      });
      const braces = [...box.querySelectorAll('.brace')];
      const newest = s < Number(box.dataset.focusEnd ?? 0) ? Math.max(0, ...braces.map(b => Number(b.dataset.from ?? 0)).filter(n => n <= s)) : 0;
      const focused = e => newest > 0 && Number(e.dataset.from ?? 0) === newest;
      const order = [...new Set(braces.map(b => b.dataset.pair))];
      braces.forEach(b => {
        b.classList.toggle('focus', focused(b));
        b.classList.toggle('check', Number(box.dataset.checkStep) === s);
        b.style.setProperty('--order', order.indexOf(b.dataset.pair));
      });
      box.querySelectorAll('.rail').forEach(rail => {
        const open = rows[rail.dataset.open], close = rows[rail.dataset.close];
        rail.classList.toggle('focus', focused(rail));
        rail.style.top = (open + 1) * height - 3 + 'px';
        rail.style.height = Math.max(0, close - open - 1) * height + 6 + 'px';
      });
    });
  }
  function fit() {
    document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1280, innerHeight / 720));
    document.querySelectorAll('.stage').forEach(stage => {
      if (stage.firstElementChild?.classList.contains('slide')) stage.firstElementChild.style.transform = 'scale(' + stage.clientWidth / 1280 + ')';
    });
  }
  function send() { if (presenter && !presenter.closed) presenter.postMessage({ channel: CHANNEL, type: 'state', index: current, step }, '*'); }
  function stopAnimation() { clearTimeout(timer); timer = 0; slides.forEach(s => s.classList.remove('animate')); }
  function show(i, s = 0, hash = true, animate = false) {
    const running = timer !== 0;
    stopAnimation();
    current = Math.max(0, Math.min(slides.length - 1, i));
    step = Math.max(0, Math.min(total(current), s));
    if (animate && !running && !reduced.matches) {
      const slide = slides[current];
      slide.classList.add('animate');
      slide.getBoundingClientRect();
      timer = setTimeout(stopAnimation, slide.querySelector('[data-check-step="' + step + '"]') ? 2900 : 600);
    }
    slides.forEach((slide, n) => {
      slide.classList.toggle('active', n === current);
      slide.setAttribute('aria-hidden', String(n !== current));
      paint(slide, n === current ? step : 0);
    });
    $('#counter').value = (current + 1) + ' / ' + slides.length + ' · ' + step + '/' + total(current);
    $('#previous').disabled = current === 0 && step === 0;
    $('#next').disabled = current === slides.length - 1 && step === total(current);
    if (hash) history.replaceState(null, '', '#folie-' + (current + 1) + '-schritt-' + step);
    send();
  }
  const commands = {
    advance() { if (step < total(current)) show(current, step + 1, true, true); else if (current < slides.length - 1) show(current + 1); },
    back() { if (step > 0) show(current, step - 1); else if (current > 0) show(current - 1, total(current - 1)); },
    home() { show(0); },
    end() { show(slides.length - 1, total(slides.length - 1)); },
  };
  const isPresenter = new URLSearchParams(location.search).get('presenter') === '1';
  function cloneTo(stage, i, s) {
    if (i >= slides.length) { stage.innerHTML = '<div class="empty">Keine weitere Folie</div>'; return; }
    const clone = slides[i].cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.remove('animate');
    clone.classList.add('active');
    clone.setAttribute('aria-hidden', 'false');
    paint(clone, s);
    stage.replaceChildren(clone);
    fit();
  }
  function renderPresenter(i, s) {
    const more = s < total(i);
    cloneTo($('#presenter-current-stage'), i, s);
    cloneTo($('#presenter-next-stage'), more ? i : i + 1, more ? s + 1 : 0);
    $('#presenter-status').value = 'Folie ' + (i + 1) + ' / ' + slides.length + ' · Schritt ' + s + ' / ' + total(i);
    $('#presenter-notes').textContent = slides[i].dataset.notes;
    $('#presenter-previous').disabled = i === 0 && s === 0;
    $('#presenter-next').disabled = i === slides.length - 1 && !more;
  }
  function fromHash() {
    const m = location.hash.match(/^#folie-(\d+)(?:-schritt-(\d+))?$/);
    show(m ? Number(m[1]) - 1 : 0, m ? Number(m[2] ?? 0) : 0, false);
  }
  const command = name => isPresenter ? window.opener?.postMessage({ channel: CHANNEL, type: 'command', command: name }, '*') : commands[name]();
  addEventListener('beforeprint', () => { stopAnimation(); slides.forEach((slide, i) => paint(slide, total(i))); });
  addEventListener('afterprint', () => show(current, step, false));
  if (isPresenter) {
    document.body.classList.add('presenter-mode');
    fromHash();
    renderPresenter(current, step);
    $('#presenter-previous').onclick = () => command('back');
    $('#presenter-next').onclick = () => command('advance');
    window.opener?.postMessage({ channel: CHANNEL, type: 'ready' }, '*');
    new ResizeObserver(fit).observe($('#presenter-current-stage'));
  } else {
    $('#previous').onclick = commands.back;
    $('#next').onclick = commands.advance;
    $('#open-presenter').onclick = () => {
      if (presenter && !presenter.closed) { presenter.focus(); send(); return; }
      const url = new URL(location.href);
      url.searchParams.set('presenter', '1');
      presenter = window.open(url.href, CHANNEL + '-presenter', 'width=1450,height=950');
    };
    addEventListener('hashchange', fromHash);
    fromHash();
    fit();
  }
  addEventListener('resize', fit);
  addEventListener('message', event => {
    const d = event.data;
    if (d?.channel !== CHANNEL) return;
    if (isPresenter && event.source === window.opener && d.type === 'state') renderPresenter(d.index, d.step);
    else if (!isPresenter && event.source === presenter) {
      if (d.type === 'ready') send();
      if (d.type === 'command' && Object.hasOwn(commands, d.command)) commands[d.command]();
    }
  });
  addEventListener('keydown', event => {
    if (['Enter', ' '].includes(event.key) && event.target.closest?.('button')) return;
    const name = { ArrowRight: 'advance', PageDown: 'advance', ' ': 'advance', ArrowLeft: 'back', PageUp: 'back', Home: 'home', End: 'end' }[event.key];
    if (!name) return;
    event.preventDefault();
    command(name);
  });
}

const html = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(deck.title)}</title><meta name="robots" content="noindex,nofollow">
<style>${css}</style></head><body><div id="shell"><main id="deck">${slides}<nav aria-label="Foliennavigation"><button id="open-presenter">Referentenansicht</button><button id="previous" aria-label="Zurück">‹</button><output id="counter" aria-live="polite"></output><button id="next" aria-label="Weiter">›</button></nav></main></div>
<div id="presenter-shell"><div class="toolbar"><h2>Referentenansicht</h2><output id="presenter-status"></output><button id="presenter-previous">Zurück</button><button id="presenter-next">Weiter</button></div><div class="presenter-grid"><section class="panel"><h2>Aktuelle Folie</h2><div class="stage" id="presenter-current-stage"></div></section><section class="panel"><h2>Nächster Klick</h2><div class="stage" id="presenter-next-stage"></div></section></div><h2>Gesprächsimpulse und Hinweise</h2><div class="notes" id="presenter-notes"></div></div>
<script>(${client.toString()})();</script></body></html>`;
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, html, { flag: process.argv.includes('--overwrite') ? 'w' : 'wx' });
console.log(output);
