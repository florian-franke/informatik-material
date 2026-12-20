/* Sitzplan Claude – Sitzplanansicht, Zoom/Gesten, Aktionsmenü, Bewertungsdialoge im Sitzplanbereich. */
(function () {
  'use strict';
  var SP = window.SP, D = SP.D, h = SP.h, btn = SP.btn, tap = SP.tap, field = SP.field, ses = SP.ses;
  var CW = 170, CH = 120, PAD = 7, CARD_W = CW - 2 * PAD, CARD_H = CH - 2 * PAD;
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif';
  var dom = null; // {vp, world, side, planmain}

  function cls() { return SP.cls(); }
  function plan() { var c = cls(); return c ? D.activePlan(c) : null; }

  // ------------------------------------------------------------------ Namensgröße (vorab berechnet, nicht beim Zoomen)
  var measureCtx = null, fitCache = {};
  function textW(t) {
    if (!measureCtx) { measureCtx = document.createElement('canvas').getContext('2d'); }
    measureCtx.font = '800 100px ' + FONT;
    return measureCtx.measureText(t).width;
  }
  /** Größte passende Schrift für bis zu zwei Zeilen anhand der tatsächlichen Textmaße. */
  function fitName(text, maxW, maxH) {
    var key = text + '|' + maxW + '|' + maxH;
    if (fitCache[key]) { return fitCache[key]; }
    var MAX = 46, MIN = 12;
    var best = { size: Math.min(MAX, maxH / 1.15, maxW * 100 / Math.max(1, textW(text))), lines: [text] };
    var parts = [];
    var re = /[^\s-]+-?|\s+/g, m;
    while ((m = re.exec(text))) { if (!/^\s+$/.test(m[0])) { parts.push(m[0]); } }
    for (var i = 1; i < parts.length; i++) {
      var a = parts.slice(0, i).join(' ').replace(/- /g, '-'), b = parts.slice(i).join(' ').replace(/- /g, '-');
      var w = Math.max(textW(a), textW(b));
      var s = Math.min(MAX, maxH / 2 / 1.1, maxW * 100 / Math.max(1, w));
      if (s > best.size) { best = { size: s, lines: [a, b] }; }
    }
    if (best.size < MIN) { best = { size: MIN, lines: best.lines.length > 1 && maxH >= 2 * MIN * 1.1 ? best.lines : [text] }; }
    best.size = Math.floor(best.size * 0.94);
    fitCache[key] = best;
    return best;
  }

  // ------------------------------------------------------------------ Kennwerte je Schüler
  function studentInfo(c, sid, date) {
    var notes = D.currentNotes(c, sid);
    var grades = D.validGrades(c, sid);
    return {
      notes: notes, grades: grades, count: grades.length, ready: notes.length >= 2,
      untold: grades.filter(function (g) { return g.toldVersion !== g.version; }).length,
      sick: D.sickState(c, sid, date), sickCount: D.sickCount(c, sid, date)
    };
  }
  SP.studentInfo = studentInfo;
  function pips(n) { if (!n) { return ''; } var s = ''; for (var i = 0; i < Math.min(n, 5); i++) { s += '●'; } return n > 5 ? s + '+' : s; }

  function seatCard(seat, c, p, labels, infoCache, date) {
    var style = 'left:' + (seat.x * CW + PAD) + 'px;top:' + (seat.y * CH + PAD) + 'px;width:' + CARD_W + 'px;height:' + CARD_H + 'px';
    if (!seat.studentId) {
      return h('div', { class: 'seat free', 'data-seat': seat.id, style: style, role: 'button', 'aria-label': 'Freier Platz' }, 'frei');
    }
    var sid = seat.studentId;
    var inf = infoCache[sid] || (infoCache[sid] = studentInfo(c, sid, date));
    var label = labels[sid] || '?';
    var k = ['seat'];
    if (inf.sick === 'sick') { k.push('sick'); } else if (inf.sick === 'lastsick' || inf.sick === 'lastSick') { k.push('lastsick'); }
    // Noch nicht mitgeteilte Note: gelb (hell bei einer, kräftig ab zwei Noten) statt grau, bis sie mitgeteilt ist
    else if (inf.untold) { k.push(inf.count >= 2 ? 'u2' : 'u1'); }
    else if (inf.count >= 2) { k.push('g2'); } else if (inf.count === 1) { k.push('g1'); }
    if (inf.ready) { k.push('ready'); }
    var el = h('div', { class: k.join(' '), 'data-seat': seat.id, style: style, role: 'button' });
    var top = h('div', { class: 'top' }, h('span', { class: 'pips', title: 'Anzahl Noten' }, pips(inf.count)), inf.ready ? h('span', { class: 'star' }, '★') : null,
      inf.sickCount >= 2 ? h('span', { class: 'kc' }, inf.sickCount + 'k') : null);
    el.appendChild(top);
    var used = 18 + 6 + (inf.ready ? 6 : 0);
    var bottom = [];
    if (inf.notes.length) {
      var shown = inf.notes.slice(-6), more = inf.notes.length - shown.length;
      bottom.push(h('div', { class: 'sy' }, more > 0 ? h('span', { class: 'more' }, '…') : null, shown.map(function (n) { return SP.sym(n.symbol); }).join('')));
      used += 22;
    }
    if (inf.grades.length) {
      bottom.push(h('div', { class: 'gl' }, inf.grades.slice(-3).map(function (g) { return h('b', { class: g.toldVersion === g.version ? 'told' : 'untold' }, SP.letter(g.value) + (g.toldVersion === g.version ? '' : '!')); })));
      used += 24;
    }
    if (inf.sick) { bottom.push(h('div', { class: 'sk' }, inf.sick === 'sick' ? 'Krank' : 'Letzte Stunde krank')); used += 16; }
    var f = fitName(label, CARD_W - 14, CARD_H - used);
    el.appendChild(h('div', { class: 'nm', style: 'font-size:' + f.size + 'px' }, f.lines.map(function (l) { return h('span', null, l); })));
    bottom.forEach(function (b) { el.appendChild(b); });
    if (p.computerRoom) { el.appendChild(h('span', { class: 'roomhint' }, '⧉')); }
    var desc = label + (inf.count ? ', Noten: ' + inf.grades.map(function (g) { return SP.letter(g.value); }).join(' ') : '') +
      (inf.untold ? ', ' + inf.untold + ' Note(n) noch nicht mitgeteilt' : '') + (inf.ready ? ', Note möglich' : '') + (inf.sick === 'sick' ? ', krank' : inf.sick ? ', letzte Stunde krank' : '');
    el.setAttribute('aria-label', desc);
    return el;
  }

  // ------------------------------------------------------------------ Ansicht
  function build(root) {
    var c = cls(), p = plan();
    var edit = ses.mode === 'edit';
    var planSel = h('select', { 'aria-label': 'Aktiver Sitzplan', onchange: function () {
      var id = planSel.value;
      SP.commit(null, function () { cls().activePlanId = id; }, { noUndo: true, silent: true, noRender: true });
      SP.render(true);
    } });
    c.plans.forEach(function (x) { planSel.appendChild(h('option', { value: x.id, selected: x.id === p.id }, 'Plan: ' + x.name + (x.computerRoom ? ' (Computerraum)' : ''))); });
    var undoB = null;
    var tb;
    if (edit) {
      // Bearbeitungsmodus: obere App-Leiste ausgeblendet (mehr Platz für Plan und Namensliste),
      // Klasse, Rückgängig und Speicherstatus stehen dafür hier.
      undoB = btn('↶ Rückgängig', function () { SP.undo(); });
      tb = h('div', { class: 'toolbar' }, h('div', { class: 'row' },
        h('span', { class: 'focuslbl' }, c.name + ' · bearbeiten'),
        planSel,
        btn('Pläne …', function () { planMenu(); }),
        btn('Raster / Verteilung', function () { SP.rasterDialog(); }),
        btn('Gesamter Sitzplan', function () { fitView(true); }),
        h('span', { class: 'spacer' }),
        undoB,
        h('span', { id: 'savestate2', class: 'savestate' }),
        btn('Fertig', function () { setMode('lesson'); }, 'primary')
      ));
    } else {
      tb = h('div', { class: 'toolbar' }, h('div', { class: 'row' },
        planSel,
        btn('Pläne …', function () { planMenu(); }),
        h('span', { class: 'modeswitch', role: 'group', 'aria-label': 'Modus' },
          h('button', { type: 'button', class: 'on', 'aria-pressed': 'true', onclick: tap(function () { setMode('lesson'); }) }, 'Unterricht'),
          h('button', { type: 'button', 'aria-pressed': 'false', onclick: tap(function () { setMode('edit'); }) }, 'Sitzplan bearbeiten')),
        btn('Gesamter Sitzplan', function () { fitView(true); }, 'primary'),
        h('span', { class: 'spacer' }),
        btn('Legende', function () { legendDialog(); }, 'ghost')
      ));
    }
    root.appendChild(tb);
    var portrait = window.innerWidth < window.innerHeight;
    var vp = h('div', { class: 'vp', id: 'vp' });
    var world = h('div', { class: 'world ' + (edit ? 'edit' : 'lesson') });
    vp.appendChild(world);
    var side = h('aside', { class: 'side', 'aria-label': 'Namen' });
    var pm = h('div', { class: pmClass(portrait, edit) }, vp, side);
    root.appendChild(pm);
    dom = { vp: vp, world: world, side: side, pm: pm, planId: p.id, portrait: portrait, edit: edit, undoB: undoB };
    installGestures(vp);
    update();
    requestAnimationFrame(function () { initialView(); });
  }
  function setMode(m) { ses.mode = m; SP.render(true); }
  function pmClass(portrait, edit) { return 'planmain' + (portrait ? ' portrait' : '') + (edit ? ' editing' : ''); }
  function updateEditBar() {
    if (!dom || !dom.undoB) { return; }
    var last = ses.undo.length ? ses.undo[ses.undo.length - 1].label : null;
    dom.undoB.disabled = !last;
    dom.undoB.setAttribute('aria-label', last ? 'Rückgängig: ' + last : 'Rückgängig (nichts vorhanden)');
    SP.updateSave();
  }

  function update() {
    if (!dom) { return; }
    var c = cls(), p = plan();
    if (!c || !p) { return; }
    if (p.id !== dom.planId) { SP.render(true); return; }
    var date = SP.entryDate();
    var labels = D.seatLabels(c);
    var edit = ses.mode === 'edit';
    var world = dom.world;
    world.style.width = p.cols * CW + 'px';
    world.style.height = p.rows * CH + 'px';
    world.style.backgroundSize = CW + 'px ' + CH + 'px';
    // Nur geänderte Sitzplätze neu zeichnen (Schlüssel aus allem, was die Karte anzeigt)
    var cache = {}, keep = {}, prev = dom.seatEls || {}, next = {};
    var frameKey = edit ? '' : p.cols + 'x' + p.rows;
    if (dom.frameKey !== frameKey) {
      var fr = world.querySelector('.gridframe');
      if (fr) { world.removeChild(fr); }
      if (!edit) { world.insertBefore(h('div', { class: 'gridframe', style: 'width:' + p.cols * CW + 'px;height:' + p.rows * CH + 'px' }), world.firstChild); }
      dom.frameKey = frameKey;
    }
    p.seats.forEach(function (s) {
      var key = s.id + '|' + s.x + '|' + s.y + '|' + p.computerRoom;
      if (s.studentId) {
        var inf = cache[s.studentId] || (cache[s.studentId] = studentInfo(c, s.studentId, date));
        key += '|' + s.studentId + '|' + labels[s.studentId] + '|' + inf.notes.map(function (n) { return n.symbol; }).join('') +
          '|' + inf.grades.map(function (g) { return g.value; }).join('') + '|' + inf.sick + '|' + inf.sickCount + '|' + inf.ready;
      }
      var el = prev[key];
      if (el && !keep[key]) { keep[key] = true; }
      else { el = seatCard(s, c, p, labels, cache, date); world.appendChild(el); }
      next[key] = el;
    });
    Object.keys(prev).forEach(function (k) { if (!next[k] && prev[k].parentNode === world) { world.removeChild(prev[k]); } });
    dom.seatEls = next;
    var old = dom.vp.querySelector('.emptyhint');
    if (old) { old.parentNode.removeChild(old); }
    if (!p.seats.length) {
      dom.vp.appendChild(h('div', { class: 'emptyhint' }, edit ? 'Leere Rasterfelder antippen, um Sitzplätze anzulegen – oder „Raster / Verteilung“ für eine automatische Verteilung.' : 'Dieser Plan hat noch keine Sitzplätze. Wechsle zu „Sitzplan bearbeiten“.'));
    }
    renderSide(c, p, labels, edit, date);
    updateEditBar();
    applyTransform();
  }

  function renderSide(c, p, labels, edit, date) {
    var side = dom.side, st = side.querySelector('.list') ? side.querySelector('.list').scrollTop : 0;
    side.innerHTML = '';
    var studs = D.activeStudents(c).slice().sort(function (a, b) { return labels[a.id].localeCompare(labels[b.id], 'de'); });
    var max = D.maxSeats(p);
    var withCount = studs.map(function (s) { return { s: s, n: D.seatsOfStudent(p, s.id).length }; });
    withCount.sort(function (a, b) { return (a.n > 0) - (b.n > 0); });
    side.appendChild(h('h3', null, 'Namen (' + studs.length + ')'));
    side.appendChild(h('div', { class: 'hint' }, edit ? 'Namen am Griff ⠿ auf einen Platz ziehen · leeres Feld antippen = Platz anlegen · Platz ziehen = verschieben · Platz antippen = zuordnen/entfernen.' + (p.computerRoom ? ' Computerraum: bis zu zwei Plätze je Schüler.' : '') : 'Antippen öffnet die Eingabe – auch für Schüler ohne Platz.'));
    var list = h('div', { class: 'list' });
    withCount.forEach(function (x) {
      var s = x.s, n = x.n;
      var status = p.computerRoom ? n + '/2 Plätze' : (n ? 'hat Platz' : 'ohne Platz');
      var canDrag = edit && n < max;
      var item = h('div', { class: 'nameitem' + (n === 0 ? ' noseat' : '') + (n >= max ? ' full' : ''), role: 'button', 'aria-label': labels[s.id] + ', ' + status });
      if (edit) {
        var hd = h('span', { class: 'handle' + (canDrag ? '' : ' off'), 'aria-hidden': 'true' }, '⠿');
        if (canDrag) { installNameDrag(hd, s.id, labels[s.id]); }
        item.appendChild(hd);
      }
      item.appendChild(h('span', { class: 'lbl' }, labels[s.id]));
      item.appendChild(h('span', { class: 'st' }, status));
      item.addEventListener('click', tap(function () {
        if (!edit) { SP.actionMenu(s.id); }
        else { SP.toast(canDrag ? 'Zum Zuordnen am Griff ⠿ auf einen Platz ziehen oder einen Platz antippen.' : 'Alle möglichen Plätze sind belegt (' + status + ').', false); }
      }));
      list.appendChild(item);
    });
    side.appendChild(list);
    list.scrollTop = st;
  }

  // ------------------------------------------------------------------ Zoom & Verschieben (ändert keine Sitzkoordinaten)
  function z() { var p = plan(); return ses.zoom[p.id] || (ses.zoom[p.id] = { s: 1, tx: 0, ty: 0, fit: true }); }
  /** Höchstens einmal je Bildschirmbild schreiben – viele Fingerbewegungen pro Bild werden zusammengefasst. */
  var rafPending = false;
  function writeTransform() {
    rafPending = false;
    if (!dom) { return; }
    var q = z();
    dom.world.style.transform = 'translate3d(' + q.tx + 'px,' + q.ty + 'px,0) scale(' + q.s + ')';
  }
  function applyTransform(now) {
    if (!dom) { return; }
    if (now) { writeTransform(); return; }
    if (rafPending) { return; }
    rafPending = true;
    requestAnimationFrame(writeTransform);
  }
  /** Während einer Geste als eigene Grafikebene verschieben (flüssig); danach wieder scharf neu zeichnen. */
  function setMoving(on) {
    if (!dom) { return; }
    if (on) { dom.world.classList.add('moving'); } else { dom.world.classList.remove('moving'); }
  }
  function fitView(manual) {
    if (!dom) { return; }
    var p = plan(), q = z();
    var vw = dom.vp.clientWidth, vh = dom.vp.clientHeight;
    if (!vw || !vh) { return; }
    var x0, y0, x1, y1;
    if (p.seats.length) {
      x0 = Infinity; y0 = Infinity; x1 = -Infinity; y1 = -Infinity;
      p.seats.forEach(function (s) { x0 = Math.min(x0, s.x); y0 = Math.min(y0, s.y); x1 = Math.max(x1, s.x + 1); y1 = Math.max(y1, s.y + 1); });
      if (ses.mode === 'edit') { x0 = 0; y0 = 0; x1 = Math.max(x1, p.cols); y1 = Math.max(y1, p.rows); }
    } else { x0 = 0; y0 = 0; x1 = p.cols; y1 = p.rows; }
    var m = 0.25;
    var bx = (x0 - m) * CW, by = (y0 - m) * CH, bw = (x1 - x0 + 2 * m) * CW, bh = (y1 - y0 + 2 * m) * CH;
    var s = Math.min(vw / bw, vh / bh, 2.5);
    q.s = s; q.tx = (vw - bw * s) / 2 - bx * s; q.ty = (vh - bh * s) / 2 - by * s; q.fit = true;
    applyTransform();
    if (manual) { saveViewSoon(); }
  }
  function initialView() {
    var p = plan();
    if (!p || !dom) { return; }
    var q = z();
    if (q.restored === undefined && SP.S.settings.restoreLastZoom && p.view && dom.vp.clientWidth) {
      var vw = dom.vp.clientWidth, vh = dom.vp.clientHeight;
      q.s = p.view.s; q.tx = vw / 2 - p.view.cx * q.s; q.ty = vh / 2 - p.view.cy * q.s; q.fit = false; q.restored = true;
      applyTransform();
      return;
    }
    if (q.fit || q.restored === undefined) { q.restored = false; fitView(false); } else { applyTransform(); }
  }
  SP.resetPlanView = function () { ses.zoom = {}; };
  var viewTimer = null;
  function saveViewSoon() {
    clearTimeout(viewTimer);
    viewTimer = setTimeout(function () {
      if (!dom) { return; }
      var q = z(), vw = dom.vp.clientWidth, vh = dom.vp.clientHeight, pid = plan().id;
      var v = { s: Math.round(q.s * 1000) / 1000, cx: Math.round((vw / 2 - q.tx) / q.s), cy: Math.round((vh / 2 - q.ty) / q.s) };
      SP.commit(null, function () { var pp = D.planById(cls(), pid); if (pp) { pp.view = v; } }, { noUndo: true, silent: true, noRender: true });
    }, 900);
  }
  SP.onResize = function () {
    if (ses.view !== 'plan' || !dom) { return; }
    var portrait = window.innerWidth < window.innerHeight;
    if (portrait !== dom.portrait) { dom.portrait = portrait; dom.pm.className = pmClass(portrait, dom.edit); }
    setTimeout(function () { if (z().fit) { fitView(false); } }, 60);
  };

  function seatFromEl(el) {
    while (el && el !== document.body) { if (el.getAttribute && el.getAttribute('data-seat')) { return el; } el = el.parentNode; }
    return null;
  }
  function toWorld(cx, cy) {
    var r = dom.vp.getBoundingClientRect(), q = z();
    return { x: (cx - r.left - q.tx) / q.s, y: (cy - r.top - q.ty) / q.s };
  }
  function installGestures(vp) {
    var pts = {}, g = null, rect = null;
    function count() { return Object.keys(pts).length; }
    function two() { var k = Object.keys(pts); return [pts[k[0]], pts[k[1]]]; }
    // Position des Sichtfensters nur bei Gestenbeginn messen (kein erzwungenes Layout bei jeder Bewegung)
    function vpRect() { if (!rect) { rect = vp.getBoundingClientRect(); } return rect; }
    var dragRaf = false;
    function writeDrag() {
      dragRaf = false;
      if (!g || g.type !== 'drag') { return; }
      g.seatEl.style.transform = 'translate3d(' + g.ddx + 'px,' + g.ddy + 'px,0)';
    }
    vp.addEventListener('pointerdown', function (e) {
      if (e.button) { return; }
      try { vp.setPointerCapture(e.pointerId); } catch (x) { /* ignorieren */ }
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var q = z();
      if (count() === 1) {
        rect = null;
        g = { type: 'tap', sx: e.clientX, sy: e.clientY, seatEl: seatFromEl(e.target), multi: false, tx: q.tx, ty: q.ty };
      } else if (count() === 2) {
        var p2 = two();
        if (g && g.type === 'drag') { cancelSeatDrag(g); }
        g = g || {};
        g.type = 'pinch'; g.multi = true;
        g.d0 = Math.max(10, Math.hypot(p2[0].x - p2[1].x, p2[0].y - p2[1].y));
        g.m0 = { x: (p2[0].x + p2[1].x) / 2, y: (p2[0].y + p2[1].y) / 2 };
        g.s0 = q.s; g.tx0 = q.tx; g.ty0 = q.ty;
        setMoving(true);
      }
    });
    vp.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId] || !g) { return; }
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var q = z();
      if (g.type === 'pinch' && count() >= 2) {
        var r = vpRect(), p2 = two();
        var d = Math.max(10, Math.hypot(p2[0].x - p2[1].x, p2[0].y - p2[1].y));
        var mid = { x: (p2[0].x + p2[1].x) / 2, y: (p2[0].y + p2[1].y) / 2 };
        var ns = Math.max(0.12, Math.min(4, g.s0 * d / g.d0));
        var wx = (g.m0.x - r.left - g.tx0) / g.s0, wy = (g.m0.y - r.top - g.ty0) / g.s0;
        q.s = ns; q.tx = mid.x - r.left - wx * ns; q.ty = mid.y - r.top - wy * ns; q.fit = false;
        applyTransform();
        return;
      }
      var dx = e.clientX - g.sx, dy = e.clientY - g.sy;
      if (g.type === 'tap' && Math.abs(dx) + Math.abs(dy) > 10) {
        g.type = (ses.mode === 'edit' && g.seatEl) ? 'drag' : 'pan';
        if (g.type === 'drag') { g.seatEl.classList.add('dragging'); g.ddx = 0; g.ddy = 0; } else { setMoving(true); }
      }
      if (g.type === 'pan') { q.tx = g.tx + dx; q.ty = g.ty + dy; q.fit = false; applyTransform(); }
      if (g.type === 'drag') {
        // Platz per Transformation verschieben (kein Neuberechnen des Layouts); Koordinaten erst beim Loslassen
        g.ddx = dx / q.s; g.ddy = dy / q.s;
        if (!dragRaf) { dragRaf = true; requestAnimationFrame(writeDrag); }
      }
    });
    function end(e) {
      if (!pts[e.pointerId]) { return; }
      delete pts[e.pointerId];
      if (!g) { return; }
      if (e.type === 'pointercancel') {
        if (g.type === 'drag') { cancelSeatDrag(g); }
        if (!count()) { setMoving(false); g = null; }
        return;
      }
      if (g.type === 'tap' && !g.multi && !count()) { handleTap(e, g); }
      else if (g.type === 'drag' && !count()) { finishSeatDrag(g); }
      if (!count()) {
        if (g.type === 'pan' || g.type === 'pinch') { setMoving(false); saveViewSoon(); }
        g = null;
      }
    }
    vp.addEventListener('pointerup', end);
    vp.addEventListener('pointercancel', end);
    var wheelEnd = null;
    vp.addEventListener('wheel', function (e) {
      e.preventDefault();
      var q = z(), r = vp.getBoundingClientRect();
      var ns = Math.max(0.12, Math.min(4, q.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
      var wx = (e.clientX - r.left - q.tx) / q.s, wy = (e.clientY - r.top - q.ty) / q.s;
      q.s = ns; q.tx = e.clientX - r.left - wx * ns; q.ty = e.clientY - r.top - wy * ns; q.fit = false;
      setMoving(true);
      applyTransform();
      clearTimeout(wheelEnd);
      wheelEnd = setTimeout(function () { setMoving(false); }, 250);
      saveViewSoon();
    }, { passive: false });
  }
  function cancelSeatDrag(g) { if (g.seatEl) { g.seatEl.classList.remove('dragging'); g.seatEl.style.transform = ''; } g.ddx = 0; g.ddy = 0; }
  function finishSeatDrag(g) {
    var seatId = g.seatEl.getAttribute('data-seat');
    var nx = Math.round((parseFloat(g.seatEl.style.left) + (g.ddx || 0) - PAD) / CW), ny = Math.round((parseFloat(g.seatEl.style.top) + (g.ddy || 0) - PAD) / CH);
    var pid = plan().id;
    var pp = plan(), seat = D.byId(pp.seats, seatId);
    // Vorschau zurücksetzen; bei Erfolg ersetzt die neue Karte die alte im selben Schritt
    cancelSeatDrag(g);
    if (seat && seat.x === nx && seat.y === ny) { return; }
    SP.commit('Platz verschoben', function () { D.moveSeat(D.planById(cls(), pid), seatId, nx, ny); });
  }
  function handleTap(e, g) {
    // Android erzeugt nach dem Loslassen noch einen „click“ an derselben Stelle. Er darf nicht
    // auf einer Schaltfläche des gerade geöffneten Dialogs landen (z. B. „Note direkt eingeben“).
    SP.swallowClicks();
    var c = cls(), p = plan();
    var seatEl = g.seatEl;
    if (seatEl) {
      var seat = D.byId(p.seats, seatEl.getAttribute('data-seat'));
      if (!seat) { return; }
      if (ses.mode === 'edit') { seatEditDialog(seat.id); return; }
      if (seat.studentId) { SP.actionMenu(seat.studentId); } else { assignDialog(seat.id); }
      return;
    }
    if (ses.mode === 'edit') {
      var w = toWorld(e.clientX, e.clientY);
      var x = Math.floor(w.x / CW), y = Math.floor(w.y / CH);
      if (D.inGrid(p, x, y) && !D.seatAt(p, x, y)) {
        var pid = p.id;
        SP.commit('Platz angelegt', function () { D.addSeat(D.planById(cls(), pid), x, y); });
      }
    }
  }

  // ------------------------------------------------------------------ Drag-and-drop aus der Namensleiste
  function installNameDrag(handle, sid, label) {
    var ghost = null, target = null, pid = null;
    function seatAtPoint(x, y) {
      var el = document.elementFromPoint(x, y);
      return el ? seatFromEl(el) : null;
    }
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      try { handle.setPointerCapture(e.pointerId); } catch (x) { /* ignorieren */ }
      pid = e.pointerId;
      ghost = h('div', { class: 'drag-ghost' }, label);
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      document.body.appendChild(ghost);
    });
    handle.addEventListener('pointermove', function (e) {
      if (!ghost || e.pointerId !== pid) { return; }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      var t = seatAtPoint(e.clientX, e.clientY);
      if (t !== target) { if (target) { target.classList.remove('droptarget'); } target = t; if (t) { t.classList.add('droptarget'); } }
    });
    function stop(e) {
      if (!ghost || e.pointerId !== pid) { return; }
      ghost.parentNode.removeChild(ghost); ghost = null;
      if (target) {
        target.classList.remove('droptarget');
        var seatId = target.getAttribute('data-seat'), planId = plan().id;
        target = null;
        if (e.type === 'pointerup') { doAssign(planId, seatId, sid); }
      }
    }
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
    handle.addEventListener('click', function (e) { e.stopPropagation(); });
  }
  function doAssign(planId, seatId, sid) {
    var labels = D.seatLabels(cls());
    SP.commit(labels[sid] + ' zugeordnet', function () {
      var c = cls();
      D.assignSeat(c, D.planById(c, planId), seatId, sid);
    });
  }

  // ------------------------------------------------------------------ Zuordnungsdialoge
  function studentOptions(c, p, seat) {
    var labels = D.seatLabels(c), max = D.maxSeats(p);
    return D.activeStudents(c).slice().sort(function (a, b) { return labels[a.id].localeCompare(labels[b.id], 'de'); }).map(function (s) {
      var n = D.seatsOfStudent(p, s.id).length;
      var mine = seat && seat.studentId === s.id;
      var status = p.computerRoom ? ' (' + n + '/2 Plätze)' : n ? (mine ? ' (dieser Platz)' : ' (hat Platz – wird getauscht/versetzt)') : ' (ohne Platz)';
      return { id: s.id, label: labels[s.id] + status, disabled: !mine && p.computerRoom && n >= max };
    });
  }
  function assignDialog(seatId) {
    SP.modal({
      title: 'Platz zuordnen', cls: 'narrow', live: true,
      build: function (body, m) {
        var c = cls(), p = plan(), seat = D.byId(p.seats, seatId);
        if (!seat) { m.close(); return; }
        var sel = h('select');
        sel.appendChild(h('option', { value: '' }, '– Schüler wählen –'));
        studentOptions(c, p, seat).forEach(function (o) { sel.appendChild(h('option', { value: o.id, disabled: o.disabled, selected: seat.studentId === o.id }, o.label)); });
        body.appendChild(field('Schüler für diesen Platz', sel));
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }), btn('Zuordnen', function () {
          if (!sel.value) { return; }
          var pid = p.id, sid = sel.value;
          if (SP.tryCommit(err, D.seatLabels(c)[sid] + ' zugeordnet', function () { var cc = cls(); D.assignSeat(cc, D.planById(cc, pid), seatId, sid); })) { m.close(); }
        }, 'primary')));
      }
    });
  }
  function seatEditDialog(seatId) {
    SP.modal({
      title: 'Sitzplatz bearbeiten', cls: 'narrow', live: true,
      build: function (body, m) {
        var c = cls(), p = plan(), seat = D.byId(p.seats, seatId);
        if (!seat) { m.close(); return; }
        var labels = D.seatLabels(c);
        body.appendChild(h('p', null, 'Platz in Spalte ' + (seat.x + 1) + ', Reihe ' + (seat.y + 1) + (seat.studentId ? ' – belegt mit ' + labels[seat.studentId] : ' – frei')));
        var sel = h('select');
        sel.appendChild(h('option', { value: '' }, '– frei –'));
        studentOptions(c, p, seat).forEach(function (o) { sel.appendChild(h('option', { value: o.id, disabled: o.disabled, selected: seat.studentId === o.id }, o.label)); });
        var err = h('div', { class: 'err hidden' });
        var pid = p.id;
        sel.addEventListener('change', function () {
          var v = sel.value;
          SP.tryCommit(err, v ? labels[v] + ' zugeordnet' : 'Platz freigegeben', function () {
            var cc = cls(), pp = D.planById(cc, pid);
            if (v) { D.assignSeat(cc, pp, seatId, v); } else { D.unassignSeat(pp, seatId); }
          });
        });
        body.appendChild(field('Zuordnung (Dropdown)', sel));
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row' },
          seat.studentId ? btn('Platz freigeben', function () { SP.commit('Platz freigegeben', function () { D.unassignSeat(D.planById(cls(), pid), seatId); }); }) : null,
          btn('Platz entfernen', function () { m.close(); SP.commit('Platz entfernt', function () { D.removeSeat(D.planById(cls(), pid), seatId); }); }, 'danger'),
          h('span', { class: 'spacer' }),
          btn('Fertig', function () { m.close(); }, 'primary')));
      }
    });
  }

  // ------------------------------------------------------------------ Aktionsmenü (außerhalb der Zoomtransformation)
  SP.actionMenu = function (sid) {
    var settings = SP.S.settings;
    var c0 = cls();
    var st = { date: SP.entryDate(), showSuggest: settings.suggestEnabled && settings.suggestOnRetap, pickOther: false };
    SP.modal({
      title: 'Eingabe', cls: 'action', live: true, state: st,
      build: function (body, m) {
        var c = cls();
        var s = c ? D.byId(c.students, sid) : null;
        if (!s || s.archived) { m.close(); return; }
        var set = SP.S.settings;
        var label = D.seatLabels(c)[sid];
        m.setTitle('Eingabe für ' + label);
        var inf = studentInfo(c, sid, st.date);
        var sg = D.suggestion(c, sid, set);
        // Kopf
        body.appendChild(h('div', { class: 'amhead' },
          h('span', { class: 'who' }, label),
          inf.ready ? h('span', { class: 'tag ready' }, '★ Note möglich') : null,
          inf.sick === 'sick' ? h('span', { class: 'tag sick' }, 'Krank') : inf.sick ? h('span', { class: 'tag lastsick' }, 'Letzte Stunde krank') : null,
          h('span', { class: 'tag' }, inf.count ? 'Noten: ' + inf.grades.map(function (g) { return SP.letter(g.value); }).join(' ') : 'noch keine Note'),
          h('span', { class: 'tag' }, 'Krank bisher: ' + inf.sickCount)));
        // Mitteilungsstatus: zweite Berührung nach dem Antippen des Schülers schaltet um (in beide Richtungen)
        if (inf.grades.length) {
          var shownG = inf.grades.slice(-4);
          body.appendChild(h('div', { class: 'toldrow', role: 'group', 'aria-label': 'Mitteilungsstatus der Noten' },
            h('span', { class: 'q' }, 'Mitgeteilt?'),
            shownG.map(function (g) {
              var told = g.toldVersion === g.version, gid = g.id, lt = SP.letter(g.value);
              return h('button', { type: 'button', class: 'chip ' + (told ? 'told' : 'untold'), 'aria-label': 'Note ' + lt + ': ' + (told ? 'mitgeteilt – antippen für noch nicht mitgeteilt' : 'noch nicht mitgeteilt – antippen für mitgeteilt'),
                onclick: tap(function () { SP.commit((told ? 'Mitteilung zurückgenommen: ' : 'Mitgeteilt: ') + lt + ' für ' + label, function () { D.setTold(cls(), gid, !told); }); }) },
                h('span', { class: 'v' }, lt), h('span', { class: 'tx' }, told ? 'mitgeteilt ✓' : 'noch nicht mitgeteilt'));
            }),
            inf.grades.length > shownG.length ? h('span', { class: 'muted small' }, 'ältere im Verlauf') : null));
        }
        var dateInp = h('input', { type: 'date', value: st.date || '', 'aria-label': 'Datum für neue Einträge' });
        dateInp.addEventListener('change', function () { st.date = dateInp.value || null; m.rebuild(); });
        body.appendChild(h('div', { class: 'datefield' }, h('label', null, 'Datum:'), dateInp,
          h('span', { class: 'muted small', style: 'margin-left:8px' }, st.date ? D.fmtWdShort(st.date) + (D.lessonByDate(c, st.date) ? '' : ' – neuer Termin wird beim Speichern angelegt') : 'Bitte Datum wählen')));
        body.appendChild(h('div', null, h('span', { class: 'muted' }, 'Aktueller Durchgang: '),
          inf.notes.length ? h('span', { class: 'curnotes' }, inf.notes.map(function (n) { return SP.sym(n.symbol); }).join(' ')) : h('span', { class: 'muted' }, '– noch keine Notiz –')));
        // Vorschlag
        if (sg && st.showSuggest) {
          body.appendChild(h('div', { class: 'suggest', role: 'group', 'aria-label': 'Notenvorschlag' },
            h('span', { class: 'q' }, 'Vorschlag:'),
            sg.grades.map(function (v, i) {
              return [i ? h('span', { class: 'muted', style: 'margin:0 4px' }, 'oder') : null,
                h('button', { class: 'letter', type: 'button', 'aria-label': 'Buchstabe ' + SP.letter(v) + ' vergeben', onclick: tap(function () { giveGrade(m, sid, v, st.date); }) }, SP.letter(v) + (sg.grades.length === 1 ? '?' : ''))];
            }),
            sg.grades.length > 1 ? h('span', { class: 'q', style: 'margin-left:4px' }, '?') : null,
            h('span', { class: 'spacer' }),
            btn('Andere Note', function () { SP.letterPicker(sid, st.date, 'Andere Note'); }),
            btn('Vorschlag schließen ×', function () { st.showSuggest = false; m.rebuild(); }, 'ghost')));
        } else if (sg && set.suggestEnabled) {
          body.appendChild(h('div', { class: 'row' }, btn('Vorschlag anzeigen', function () { st.showSuggest = true; m.rebuild(); })));
        }
        // Symbole
        var noDate = !st.date;
        body.appendChild(h('div', { class: 'symrow' },
          [['+', 'p', 'positiv'], ['o', 'n', 'neutral'], ['-', 'm', 'negativ']].map(function (x) {
            return h('button', { class: 'sym ' + x[1], type: 'button', disabled: noDate, 'aria-label': 'Notiz ' + x[2] + ' (' + SP.sym(x[0]) + ')', onclick: tap(function () { addSymbol(m, sid, x[0], st); }) }, SP.sym(x[0]));
          })));
        var last = D.lastNote(c, sid);
        var sickHere = st.date && D.lessonByDate(c, st.date) && D.sickRecord(c, sid, D.lessonByDate(c, st.date).id);
        var open = D.openRound(c, sid);
        body.appendChild(h('div', { class: 'row morebtns' },
          btn('Note direkt eingeben', function () { SP.letterPicker(sid, st.date, 'Note direkt eingeben', { direct: true }); }, '', { disabled: noDate }),
          btn('Notiz mit Anmerkung', function () { SP.noteDialog({ sid: sid, date: st.date, ctx: 'plan' }); }, '', { disabled: noDate }),
          btn('Letzte Notiz bearbeiten', function () { SP.noteDialog({ noteId: last.id, ctx: 'plan' }); }, '', { disabled: !last }),
          btn('Verlauf', function () { SP.history(sid, 'plan'); }),
          btn(sickHere ? 'Krankmeldung für diesen Termin entfernen' : 'Für diesen Termin krank markieren', function () {
            var d = st.date;
            if (sickHere) { SP.commit('Krankmeldung ' + D.fmtShort(d) + ' entfernt', function () { D.unmarkSick(cls(), sid, d); }); }
            else { SP.commit(label + ': krank am ' + D.fmtShort(d), function () { D.markSick(cls(), sid, d); }); }
          }, '', { disabled: noDate }),
          btn('Weiterer Durchgang', function () { SP.commit('Weiterer Durchgang für ' + label, function () { D.startRound(cls(), sid); }); }, '', { disabled: !!open || !D.roundsOf(c, sid).length, title: open ? 'Es läuft bereits ein offener Durchgang.' : '' }),
          btn('Spitzname', function () { SP.nicknameDialog(sid); })));
        if (!open && D.roundsOf(c, sid).length) {
          body.appendChild(h('p', { class: 'small muted' }, 'Der letzte Durchgang ist abgeschlossen. Eine neue Notiz beginnt automatisch einen weiteren Durchgang.'));
        }
      }
    });
    void c0;
  };
  function addSymbol(m, sid, sym, st) {
    var c = cls();
    var label = D.seatLabels(c)[sid];
    var d = st.date;
    var created = false;
    SP.commit(SP.sym(sym) + ' für ' + label + ' (' + D.fmtShort(d) + ')', function () { created = D.addNote(cls(), sid, sym, d, '').lessonCreated; });
    var set = SP.S.settings;
    var sg = D.suggestion(cls(), sid, set);
    if (sg && set.suggestAfterNote) { st.showSuggest = true; m.rebuild(); }
    else { m.close(); }
    if (created) { SP.toast('Neuer Termin ' + D.fmtShort(d) + ' angelegt · ' + SP.sym(sym) + ' für ' + label, true); }
  }
  function giveGrade(m, sid, value, date, opts) {
    var label = D.seatLabels(cls())[sid];
    SP.commit('Note ' + SP.letter(value) + ' für ' + label + SP.gradeOptText(opts), function () { D.giveGrade(cls(), sid, value, date, opts); });
    if (m) { m.close(); }
  }
  /** Buchstabenauswahl (nur Buchstaben, keine Ziffern). Abbrechen erzeugt weder Durchgang noch Note. */
  /** Optionen bei direkter Noteneingabe: Herkunft „Abfrage“ sowie Status gleich beim Anlegen. */
  SP.gradeOptions = function (st) {
    function box(key, text) {
      var cb = h('input', { type: 'checkbox', checked: !!st[key] });
      cb.addEventListener('change', function () { st[key] = cb.checked; });
      return h('label', { class: 'check' }, cb, text);
    }
    return h('div', { class: 'gradeopts', role: 'group', 'aria-label': 'Angaben zur Note' },
      box('abfrage', 'Note aus einer Abfrage'),
      box('told', 'dem Schüler bereits mitgeteilt'),
      box('transferred', 'bereits ins Schulsystem übertragen'));
  };
  SP.gradeOptsFrom = function (st) { return st.direct ? { source: st.abfrage ? 'abfrage' : '', told: !!st.told, transferred: !!st.transferred } : {}; };
  SP.gradeOptText = function (o) {
    if (!o) { return ''; }
    var t = [];
    if (o.source === 'abfrage') { t.push('Abfrage'); }
    if (o.told) { t.push('mitgeteilt'); }
    if (o.transferred) { t.push('übertragen'); }
    return t.length ? ' (' + t.join(', ') + ')' : '';
  };
  SP.letterPicker = function (sid, date, title, opts) {
    var st = { date: date, direct: !!(opts && opts.direct), abfrage: false, told: false, transferred: false };
    SP.modal({
      title: title, cls: 'narrow', state: st,
      build: function (body, m) {
        var c = cls(), label = D.seatLabels(c)[sid];
        body.appendChild(h('p', null, 'Note für ', h('b', null, label), ' auswählen. Ein Tipp speichert die Note und schließt den aktuellen Durchgang.'));
        var di = h('input', { type: 'date', value: st.date || '' });
        di.addEventListener('change', function () { st.date = di.value; });
        body.appendChild(h('div', { class: 'datefield' }, h('label', null, 'Datum:'), di));
        if (st.direct) { body.appendChild(SP.gradeOptions(st)); }
        body.appendChild(h('div', { class: 'lettergrid' }, [1, 2, 3, 4, 5, 6].map(function (v) {
          return h('button', { class: 'letter', type: 'button', 'aria-label': 'Buchstabe ' + SP.letter(v), onclick: tap(function () {
            if (!st.date) { SP.alert('Bitte ein Datum wählen.'); return; }
            m.close();
            SP.modals.slice().forEach(function (x) { if (x.o.cls === 'action') { x.close(); } });
            giveGrade(null, sid, v, st.date, SP.gradeOptsFrom(st));
          }) }, SP.letter(v));
        })));
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); })));
      }
    });
  };

  // ------------------------------------------------------------------ Notiz mit Anmerkung / Notiz bearbeiten (beide Kontexte)
  /** o: {sid, date, ctx} für neue Notiz oder {noteId, ctx} zum Bearbeiten. ctx 'plan' zeigt nur Vor-/Spitznamen. */
  SP.noteDialog = function (o) {
    var c0 = cls();
    var existing = o.noteId ? D.byId(c0.notes, o.noteId) : null;
    var st = { symbol: existing ? existing.symbol : null, date: existing ? D.lessonDate(c0, existing.lessonId) : o.date, roundId: o.roundId || null };
    var sid = existing ? existing.studentId : o.sid;
    SP.modal({
      title: existing ? 'Notiz bearbeiten' : 'Notiz mit Anmerkung', state: st,
      build: function (body, m) {
        var c = cls();
        var s = D.byId(c.students, sid);
        var who = o.ctx === 'plan' ? D.seatLabels(c)[sid] : D.fullName(s);
        body.appendChild(h('p', null, h('b', null, who)));
        var symRow = h('div', { class: 'symrow' });
        function drawSyms() {
          symRow.innerHTML = '';
          [['+', 'p', 'positiv'], ['o', 'n', 'neutral'], ['-', 'm', 'negativ']].forEach(function (x) {
            symRow.appendChild(h('button', { class: 'sym ' + x[1] + (st.symbol === x[0] ? ' sel' : ''), type: 'button', 'aria-pressed': String(st.symbol === x[0]), 'aria-label': 'Symbol ' + x[2], onclick: tap(function () { st.symbol = x[0]; drawSyms(); }) }, SP.sym(x[0])));
          });
        }
        drawSyms();
        body.appendChild(symRow);
        var ta = SP.textarea(existing ? existing.text : '', D.NOTE_TEXT_MAX);
        body.appendChild(field('Anmerkung (optional, mehrzeilig)', ta.el, ta.count));
        var di = h('input', { type: 'date', value: st.date || '' });
        di.addEventListener('change', function () { st.date = di.value; });
        body.appendChild(field('Datum (Unterrichtstermin)', di));
        if (!existing && o.ctx === 'list') {
          var rounds = D.roundsOf(c, sid);
          var closed = rounds.filter(function (r) { return r.closedAt; });
          if (closed.length) {
            var rs = h('select');
            rs.appendChild(h('option', { value: '' }, '– Durchgang ausdrücklich wählen –'));
            var open = D.openRound(c, sid);
            rs.appendChild(h('option', { value: 'open', selected: st.roundId === 'open' }, open ? 'Durchgang ' + D.roundNumber(c, open) + ' (offen)' : 'Neuer Durchgang (wird angelegt)'));
            closed.forEach(function (r) {
              var g = D.byId(c.grades, r.gradeId);
              rs.appendChild(h('option', { value: r.id, selected: st.roundId === r.id }, 'Durchgang ' + D.roundNumber(c, r) + ' (abgeschlossen' + (g ? ', Note ' + g.value : '') + ')'));
            });
            rs.addEventListener('change', function () { st.roundId = rs.value || null; });
            body.appendChild(field('Zugehöriger Bewertungsdurchgang', rs));
            body.appendChild(h('p', { class: 'small muted' }, 'Eine nachträgliche Notiz in einem abgeschlossenen Durchgang ändert die Note nicht, markiert den Durchgang aber zur Prüfung.'));
          } else { st.roundId = 'open'; }
        }
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        var row = h('div', { class: 'row' });
        if (existing) {
          row.appendChild(btn('Notiz löschen', function () {
            SP.confirm('Notiz löschen', 'Diese Beobachtung einschließlich ihrer Anmerkung löschen? (Rückgängig ist möglich.)', 'Löschen', function () {
              m.close();
              SP.commit('Notiz gelöscht', function () { D.deleteNote(cls(), o.noteId); });
            }, true);
          }, 'danger'));
        }
        row.appendChild(h('span', { class: 'spacer' }));
        row.appendChild(btn('Abbrechen', function () { m.close(); }));
        row.appendChild(btn(existing ? 'Symbol, Text und Datum speichern' : 'Notiz speichern', function () {
          if (!st.symbol) { err.textContent = 'Bitte ein Symbol (+, o oder −) wählen.'; err.classList.remove('hidden'); return; }
          if (!st.date) { err.textContent = 'Bitte ein Datum wählen.'; err.classList.remove('hidden'); return; }
          if (!existing && o.ctx === 'list' && !st.roundId) { err.textContent = 'Bitte den zugehörigen Durchgang ausdrücklich wählen.'; err.classList.remove('hidden'); return; }
          var text = ta.el.value, sym = st.symbol, date = st.date, rid = st.roundId;
          var ok;
          if (existing) {
            var textOnly = sym === existing.symbol && date === D.lessonDate(c, existing.lessonId);
            ok = SP.tryCommit(err, textOnly ? 'Anmerkung gespeichert' : 'Notiz geändert', function () { D.editNote(cls(), o.noteId, { symbol: sym, text: text, date: date }); });
          } else {
            ok = SP.tryCommit(err, SP.sym(sym) + ' mit Anmerkung gespeichert', function () { D.addNote(cls(), sid, sym, date, text, rid); });
          }
          if (ok) {
            m.close();
            if (!existing && o.ctx === 'plan') {
              var set = SP.S.settings;
              SP.modals.slice().forEach(function (x) { if (x.o.cls === 'action') { if (D.suggestion(cls(), sid, set) && set.suggestAfterNote) { x.state.showSuggest = true; x.rebuild(); } else { x.close(); } } });
            }
          }
        }, 'primary'));
        body.appendChild(row);
      }
    });
  };

  SP.nicknameDialog = function (sid) {
    var c = cls(), s = D.byId(c.students, sid);
    SP.modal({
      title: 'Spitzname', cls: 'narrow',
      build: function (body, m) {
        var inp = h('input', { type: 'text', maxlength: '100', value: s.nickname || '' });
        body.appendChild(h('p', { class: 'small muted' }, 'Im Sitzplan erscheint der Spitzname statt des Vornamens. Ohne Spitzname wird der Vorname angezeigt.'));
        body.appendChild(field('Spitzname', inp));
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' },
          s.nickname ? btn('Spitzname löschen', function () { if (SP.tryCommit(err, 'Spitzname gelöscht', function () { D.setNickname(cls(), sid, ''); })) { m.close(); } }, 'danger') : null,
          btn('Abbrechen', function () { m.close(); }),
          btn('Speichern', function () { var v = inp.value; if (SP.tryCommit(err, 'Spitzname gespeichert', function () { D.setNickname(cls(), sid, v); })) { m.close(); } }, 'primary')));
      }
    });
  };

  // ------------------------------------------------------------------ Verlauf (ctx 'plan': Vor-/Spitzname + Buchstaben; ctx 'list': voller Name + Zahlen)
  SP.history = function (sid, ctx) {
    SP.modal({
      title: 'Verlauf', cls: 'wide', live: true,
      build: function (body, m) {
        var c = cls(), s = D.byId(c.students, sid);
        if (!s) { m.close(); return; }
        var who = ctx === 'plan' ? D.seatLabels(c)[sid] : D.fullName(s);
        m.setTitle('Verlauf: ' + who);
        var gradeText = function (g) { return (ctx === 'plan' ? SP.letter(g.value) : 'Note ' + g.value) + (g.source === 'abfrage' ? ' · Abfrage' : ''); };
        var rounds = D.roundsOf(c, sid).slice().reverse();
        if (!rounds.length) { body.appendChild(h('p', { class: 'muted' }, 'Noch keine Notizen oder Noten.')); }
        rounds.forEach(function (r) {
          var nr = D.roundNumber(c, r);
          var g = r.gradeId ? D.byId(c.grades, r.gradeId) : null;
          var notes = D.notesOfRound(c, r.id);
          var head = h('div', { class: 'rh' }, 'Durchgang ' + nr + ' · ' + (r.closedAt ? 'abgeschlossen' : 'offen') + ' · ' + notes.length + ' Notiz' + (notes.length === 1 ? '' : 'en'),
            g ? h('span', { class: 'badge gl' }, gradeText(g)) : null,
            g ? h('span', { class: 'muted small', style: 'margin-left:8px' }, 'am ' + D.fmtLong(D.lessonDate(c, g.lessonId))) : null,
            r.needsReview ? h('span', { class: 'badge warn' }, '⚠ Note prüfen (Notizen geändert)') : null,
            h('span', { class: 'spacer' }),
            r.needsReview ? btn('Prüfung erledigt', function () { SP.commit('Prüfmarkierung entfernt', function () { D.clearReview(cls(), r.id); }); }) : null,
            g && ctx === 'list' ? btn('Note bearbeiten', function () { SP.gradeDialog(g.id); }) : null);
          var box = h('div', { class: 'round' + (r.closedAt ? '' : ' open') }, head);
          notes.forEach(function (n) {
            box.appendChild(h('div', { class: 'noteitem' },
              h('span', { class: 's ' + SP.symClass(n.symbol) }, SP.sym(n.symbol)),
              h('span', { class: 'd' }, D.fmtWdShort(D.lessonDate(c, n.lessonId))),
              h('span', { class: 't' }, n.text ? '✎ ' + n.text : h('span', { class: 'muted' }, '–')),
              btn('Bearbeiten', function () { SP.noteDialog({ noteId: n.id, ctx: ctx }); })));
          });
          body.appendChild(box);
        });
        var others = D.validGrades(c, sid).filter(function (g) { var r = D.byId(c.rounds, g.roundId); return !r || r.gradeId !== g.id; });
        if (others.length) {
          body.appendChild(h('h3', { style: 'margin-top:10px' }, 'Weitere Noten'));
          others.forEach(function (g) { body.appendChild(h('div', { class: 'box' }, gradeText(g) + ' am ' + D.fmtLong(D.lessonDate(c, g.lessonId)), ctx === 'list' ? btn('Bearbeiten', function () { SP.gradeDialog(g.id); }) : null)); });
        }
        var sd = D.sickDates(c, sid);
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Krankmeldungen: ' + sd.length + ' Termin' + (sd.length === 1 ? '' : 'e') + ' insgesamt'),
          sd.length ? sd.map(function (d) {
            return h('div', { class: 'row' }, h('span', { style: 'margin:4px 8px;min-width:120px' }, D.fmtWdShort(d) + D.fmtLong(d).slice(6)),
              btn('entfernen', function () { SP.commit('Krankmeldung ' + D.fmtShort(d) + ' entfernt', function () { D.unmarkSick(cls(), sid, d); }); }, 'danger'));
          }) : h('p', { class: 'muted' }, 'Keine.')));
      }
    });
  };

  // ------------------------------------------------------------------ Planverwaltung, Raster, Vorlagen
  function planMenu() {
    SP.modal({
      title: 'Sitzpläne dieser Klasse', live: true,
      build: function (body, m) {
        var c = cls(), p = plan();
        body.appendChild(h('p', null, 'Aktiver Plan: ', h('b', null, p.name), '. Alle Pläne teilen Klassenliste, Notizen, Durchgänge und Noten; nur Plätze, Raster, Computerraum-Option und Ausschnitt gehören zum Plan.'));
        body.appendChild(h('div', { class: 'row' }, c.plans.map(function (x) {
          return btn((x.id === p.id ? '● ' : '') + x.name, function () { SP.commit(null, function () { cls().activePlanId = x.id; }, { noUndo: true, silent: true }); SP.render(true); }, x.id === p.id ? 'on' : '');
        })));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Plan'), h('div', { class: 'row' },
          btn('Neuer leerer Plan', function () { SP.prompt('Neuer leerer Plan', 'Planname', D.suggestPlanName(cls()), 'Anlegen', function (v) { orThrow('Plan angelegt', function () { D.addPlan(cls(), v); }); SP.render(true); }); }),
          btn('Aktuellen Plan kopieren', function () { var pid = plan().id; SP.prompt('Plan kopieren', 'Name der Kopie', plan().name + ' (Kopie)', 'Kopieren', function (v) { checkName(v); SP.commit('Plan kopiert', function () { D.copyPlan(cls(), pid, v); }); SP.render(true); }); }),
          btn('Umbenennen', function () { var pid = plan().id; SP.prompt('Plan umbenennen', 'Planname', plan().name, 'Umbenennen', function (v) { checkName(v, pid); SP.commit('Plan umbenannt', function () { D.renamePlan(cls(), pid, v); }); }); }),
          btn('Plan löschen', function () {
            var pid = plan().id, name = plan().name;
            if (cls().plans.length <= 1) { SP.alert('Mindestens ein Sitzplan muss erhalten bleiben.'); return; }
            SP.confirm('Plan löschen', 'Den Plan „' + name + '“ löschen? Nur die Plätze dieses Plans werden entfernt. Schüler, Notizen, Durchgänge, Noten und Termine bleiben vollständig erhalten.', 'Plan löschen', function () {
              SP.commit('Plan gelöscht', function () { D.deletePlan(cls(), pid); }); SP.render(true);
            }, true);
          }, 'danger'))));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Raumvorlagen (klassenübergreifend, ohne Schüler)'), h('div', { class: 'row' },
          btn('Raum als leere Vorlage speichern', function () {
            var pid = plan().id;
            if (!plan().seats.length) { SP.alert('Eine Raumvorlage braucht mindestens einen Sitzplatz.'); return; }
            SP.prompt('Raum als leere Vorlage speichern', 'Name der Raumvorlage', plan().name, 'Vorlage speichern', function (v) {
              orThrow('Raumvorlage gespeichert', function () { D.saveTemplate(SP.S, D.planById(cls(), pid), v); });
            }, D.TEMPLATE_NAME_MAX);
          }),
          btn('Neuer Sitzplan aus Raumvorlage', function () { templatePicker(); }),
          btn('Raumvorlagen verwalten', function () { SP.templateManager(); }))));
      }
    });
  }
  /** Commit, dessen Fehler an den aufrufenden Eingabedialog weitergereicht wird. */
  function orThrow(label, fn) { SP.commit(label, fn, { onError: function (msg) { throw new Error(msg); } }); }
  SP.orThrow = orThrow;
  function checkName(v, exceptId) {
    var c = cls(), t = D.trim(v);
    if (!t) { throw new Error('Bitte einen Plannamen eingeben.'); }
    if (t.length > 80) { throw new Error('Der Planname ist zu lang (höchstens 80 Zeichen).'); }
    c.plans.forEach(function (p) { if (p.id !== exceptId && p.name.toLowerCase() === t.toLowerCase()) { throw new Error('Ein Plan mit diesem Namen existiert bereits.'); } });
  }
  function templatePicker() {
    SP.modal({
      title: 'Neuer Sitzplan aus Raumvorlage', live: true,
      build: function (body, m) {
        if (!SP.S.templates.length) { body.appendChild(h('p', { class: 'muted' }, 'Noch keine Raumvorlage gespeichert. Richte einen Raum ein und wähle „Raum als leere Vorlage speichern“.')); return; }
        body.appendChild(h('p', null, 'Es wird ein zusätzlicher, leerer Sitzplan dieser Klasse angelegt. Danach stehen nur die Schüler dieser Klasse zur Zuordnung bereit.'));
        SP.S.templates.forEach(function (t) {
          body.appendChild(h('div', { class: 'box row' }, h('span', { style: 'flex:1 1 auto;margin:4px' }, h('b', null, t.name), ' · ' + t.seats.length + ' Plätze · Raster ' + t.cols + ' × ' + t.rows + (t.computerRoom ? ' · Computerraum' : '')),
            btn('Verwenden', function () {
              var tid = t.id;
              SP.prompt('Planname', 'Name des neuen Plans', uniqueName(t.name), 'Plan anlegen', function (v) {
                checkName(v);
                SP.commit('Plan aus Vorlage angelegt', function () { D.planFromTemplate(SP.S, cls(), tid, v); });
                m.close(); ses.zoom = {}; SP.render(true);
              });
            }, 'primary')));
        });
      }
    });
  }
  function uniqueName(base) {
    var c = cls(), n = base, i = 2;
    while (c.plans.some(function (p) { return p.name.toLowerCase() === n.toLowerCase(); })) { n = base + ' ' + i; i++; }
    return n;
  }
  SP.templateManager = function () {
    SP.modal({
      title: 'Raumvorlagen verwalten', live: true,
      build: function (body) {
        if (!SP.S.templates.length) { body.appendChild(h('p', { class: 'muted' }, 'Keine Raumvorlagen vorhanden.')); }
        body.appendChild(h('p', { class: 'small muted' }, 'Umbenennen oder Löschen einer Vorlage verändert keine daraus erzeugten Klassenpläne.'));
        SP.S.templates.forEach(function (t) {
          body.appendChild(h('div', { class: 'box row' }, h('span', { style: 'flex:1 1 auto;margin:4px' }, h('b', null, t.name), ' · ' + t.seats.length + ' Plätze' + (t.computerRoom ? ' · Computerraum' : '')),
            btn('Umbenennen', function () { SP.prompt('Vorlage umbenennen', 'Name', t.name, 'Umbenennen', function (v) { orThrow('Vorlage umbenannt', function () { D.renameTemplate(SP.S, t.id, v); }); }, D.TEMPLATE_NAME_MAX); }),
            btn('Löschen', function () { SP.confirm('Vorlage löschen', 'Die Raumvorlage „' + t.name + '“ löschen? Bereits erzeugte Pläne bleiben unverändert.', 'Löschen', function () { SP.commit('Vorlage gelöscht', function () { D.deleteTemplate(SP.S, t.id); }); }, true); }, 'danger')));
        });
      }
    });
  };

  /** „Raster / Verteilung“ – auch über Einstellungen → Sitzplan-Einstellungen (aktuelle Klasse) erreichbar. */
  SP.rasterDialog = function () {
    var p0 = plan();
    if (!p0) { return; }
    var st = { perRow: 6, two: p0.computerRoom };
    SP.modal({
      title: 'Raster / Verteilung – Plan „' + p0.name + '“', state: st,
      build: function (body, m) {
        var c = cls(), p = D.planById(c, p0.id);
        if (!p) { m.close(); return; }
        var cols = h('input', { type: 'number', min: '1', max: String(D.GRID_MAX), value: String(p.cols), inputmode: 'numeric' });
        var rows = h('input', { type: 'number', min: '1', max: String(D.GRID_MAX), value: String(p.rows), inputmode: 'numeric' });
        var cr = h('input', { type: 'checkbox', checked: p.computerRoom });
        var err1 = h('div', { class: 'err hidden' });
        body.appendChild(h('div', { class: 'section' }, h('h3', null, '1. Raster und Computerraum'),
          h('p', { class: 'small' }, '„Rasterspalten“ ist die Breite, „Rasterzeilen“ die Höhe des Karorasters. Das sind keine Schülerzahlen – ein größeres Raster erzeugt keine Plätze. Speichern übernimmt nur Maße und Computerraum-Option; vorhandene Plätze bleiben an ihrer Position. Beim Verkleinern müssen alle Plätze im neuen Raster liegen.'),
          h('div', { class: 'grid2' }, field('Rasterspalten (Breite)', cols), field('Rasterzeilen (Höhe)', rows)),
          h('label', { class: 'check' }, cr, 'Computerraum: zwei Sitzplätze pro Schüler (nur dieser Plan)'),
          err1,
          h('div', { class: 'row' }, btn('Sitzplan-Einstellungen speichern', function () {
            var f = { cols: parseInt(cols.value, 10), rows: parseInt(rows.value, 10), computerRoom: cr.checked }, pid = p.id;
            if (SP.tryCommit(err1, 'Sitzplan-Einstellungen gespeichert', function () { var cc = cls(); D.savePlanSettings(cc, D.planById(cc, pid), f); })) { m.close(); }
          }, 'primary'))));
        var per = h('input', { type: 'number', min: '1', max: String(D.GRID_MAX), value: String(st.perRow), inputmode: 'numeric' });
        var r1 = h('input', { type: 'radio', name: 'dist', checked: !st.two });
        var r2 = h('input', { type: 'radio', name: 'dist', checked: st.two });
        var prev = h('div', { class: 'info' });
        function upd() {
          st.perRow = parseInt(per.value, 10) || 0; st.two = r2.checked;
          var n = D.activeStudents(c).length;
          if (!n || st.perRow < 1) { prev.textContent = n ? 'Bitte „Sitze pro Reihe“ angeben.' : 'Die Klasse hat noch keine aktiven Schüler.'; return; }
          var gr = Math.ceil(n / st.perRow);
          var used = st.two ? 2 * gr : gr;
          var gridRows = Math.max(6, st.two ? 2 * gr + 1 : gr), gridCols = Math.max(8, st.perRow);
          prev.textContent = n + ' Schüler mit ' + st.perRow + ' Sitzen pro Reihe ergeben ' + (st.two ? 2 * n + ' Plätze in ' + used + ' belegten Reihen (zwei Gruppen)' : n + ' Plätze in ' + used + ' belegten Reihen') +
            '. Das Raster wird automatisch auf ' + gridCols + ' × ' + gridRows + ' gesetzt (mindestens 8 Spalten und 6 Zeilen – daher können leere Randfelder entstehen).';
        }
        [per, r1, r2].forEach(function (x) { x.addEventListener('input', upd); x.addEventListener('change', upd); });
        upd();
        body.appendChild(h('div', { class: 'section' }, h('h3', null, '2. Automatische Neuverteilung'),
          h('p', { class: 'small' }, '„Sitze pro Reihe“ steuert nur diese Neuverteilung. Sie ersetzt nach Bestätigung alle Plätze und Zuordnungen dieses Plans; Notizen und Noten bleiben erhalten. Danach können Plätze einzeln verschoben werden.'),
          field('Sitze pro Reihe', per),
          h('label', { class: 'check' }, r1, 'je ein Platz pro Schüler'),
          h('label', { class: 'check' }, r2, 'je zwei Plätze pro Schüler (Computerraum, zwei aufeinanderfolgende Gruppen)'),
          prev,
          h('div', { class: 'row' }, btn('Neu verteilen …', function () {
            var per2 = st.perRow, two = st.two, pid = p.id;
            SP.confirm('Automatisch neu verteilen?', 'Alle ' + p.seats.length + ' Plätze und Zuordnungen des Plans „' + p.name + '“ werden ersetzt.' + (two ? ' Die Computerraum-Option wird eingeschaltet.' : '') + ' Bewertungen bleiben erhalten.', 'Neu verteilen', function () {
              m.close();
              SP.commit('Plan neu verteilt', function () { var cc = cls(); D.autoDistribute(cc, D.planById(cc, pid), per2, two, cc.sort); });
              ses.zoom = {}; SP.render(true);
            }, true);
          }))));
      }
    });
  };

  function legendDialog() {
    SP.modal({
      title: 'Legende', cls: 'narrow',
      build: function (body) {
        var items = [
          ['#ffffff', 'weiß: noch keine Note'], ['#d6dbe0', 'hellgrau: eine Note'], ['#4b5563', 'dunkelgrau: zwei oder mehr Noten'],
          ['#fde68a', 'hellgelb: eine Note, noch nicht mitgeteilt (danach hellgrau)'], ['#f59e0b', 'kräftig gelb: zwei oder mehr Noten, mindestens eine noch nicht mitgeteilt (danach dunkelgrau)'],
          ['#2563eb', 'blau „Krank“: für das Eintragsdatum krank gemeldet'], ['#dbeafe', 'hellblau „Letzte Stunde krank“: im vorherigen Termin krank'],
          ['#d4a017', 'goldener Rahmen mit ★: Note möglich (ab zwei Notizen im offenen Durchgang)']
        ];
        items.forEach(function (it) { body.appendChild(h('div', { class: 'check' }, h('span', { class: 'sw', style: 'display:inline-block;width:26px;height:20px;border-radius:5px;border:1px solid #888;margin-right:10px;background:' + it[0] }), it[1])); });
        body.appendChild(h('p', null, '●● = Anzahl vergebener Noten · Kästchen mit Buchstaben = zuletzt vergebene Noten (gelb mit ! = noch nicht mitgeteilt, grün = mitgeteilt; umschalten: Schüler antippen → Notenfeld unter „Mitgeteilt?“) · ' + '+ o − = Notizen des offenen Durchgangs · „2k“ = Anzahl Kranktermine (ab zwei) · ⧉ = Computerraum-Plan.'));
      }
    });
  }

  SP.views.plan = { build: build, update: update };
})();
