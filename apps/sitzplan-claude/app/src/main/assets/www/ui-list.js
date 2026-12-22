/* Sitzplan Claude – Klassenliste (Tabelle mit fester Datumszeile), Schülerverwaltung, Import, Termine. */
(function () {
  'use strict';
  var SP = window.SP, D = SP.D, h = SP.h, btn = SP.btn, tap = SP.tap, field = SP.field, esc = SP.esc, ses = SP.ses;
  // Maße bei Zoom 100 %; die Klassenliste skaliert sie mit der gespeicherten Zoomstufe (SP.S.ui.listZoom)
  var COLW = 128, LEFTW = 330, HEADH = 46, LZ = 1;
  function setDims() {
    LZ = (SP.S && SP.S.ui && SP.S.ui.listZoom) || 1;
    COLW = Math.round(128 * LZ); LEFTW = Math.round(330 * LZ); HEADH = Math.round(46 * LZ);
  }
  function px(n) { return Math.round(n * LZ); }
  var MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  var dom = null;
  function cls() { return SP.cls(); }

  // ------------------------------------------------------------------ Ansicht
  function build(root) {
    var c = cls();
    var months = [];
    c.lessons.forEach(function (L) { var k = L.date.slice(0, 7); if (months.indexOf(k) < 0) { months.push(k); } });
    if (ses.listMonth !== 'all' && months.indexOf(ses.listMonth) < 0) { ses.listMonth = 'all'; }
    var msel = h('select', { 'aria-label': 'Zeitraum', onchange: function () { ses.listMonth = msel.value; renderGrid(true); } });
    msel.appendChild(h('option', { value: 'all', selected: ses.listMonth === 'all' }, 'Zeitraum: alle Termine'));
    months.forEach(function (k) { var p = k.split('-'); msel.appendChild(h('option', { value: k, selected: ses.listMonth === k }, MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0])); });
    var sortSel = h('select', { 'aria-label': 'Sortierung', onchange: function () { var v = sortSel.value; SP.commit(null, function () { cls().sort = v; }, { noUndo: true, silent: true }); } });
    [['last', 'Sortierung: Nachname, Vorname'], ['first', 'Sortierung: Vorname, Nachname']].forEach(function (o) { sortSel.appendChild(h('option', { value: o[0], selected: (c.sort || 'last') === o[0] }, o[1])); });
    var arch = h('input', { type: 'checkbox', checked: ses.showArchived, onchange: function () { ses.showArchived = arch.checked; renderGrid(false); } });
    root.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'row' },
      msel,
      btn('Zum Eintragsdatum', function () { scrollToEntry(); }),
      sortSel,
      btn('Schüler hinzufügen', function () { SP.addStudentsDialog(); }, 'primary', { 'aria-label': 'Schüler hinzufügen oder importieren' }),
      btn('Termine & Stundenplan', function () { SP.scheduleDialog(); }),
      btn('Als Abhakliste kopieren', function () { copyAsChecklist(); }),
      h('label', { class: 'check', style: 'margin:0 8px' }, arch, 'Archivierte zeigen'),
      h('span', { class: 'zoomgrp', role: 'group', 'aria-label': 'Zoom der Klassenliste' },
        btn('−', function () { zoomBy(1 / 1.15); }, '', { 'aria-label': 'Klassenliste verkleinern' }),
        btn(Math.round(((SP.S.ui && SP.S.ui.listZoom) || 1) * 100) + ' %', function () { setZoom(1); }, 'zpct', { 'aria-label': 'Zoom auf 100 % zurücksetzen' }),
        btn('+', function () { zoomBy(1.15); }, '', { 'aria-label': 'Klassenliste vergrößern' })))));
    root.appendChild(h('div', { class: 'legend' },
      h('span', { class: 'sw', style: 'background:#fde68a' }), 'gelb = noch nicht mitgeteilt',
      h('span', { class: 'sw', style: 'background:#86efac' }), 'grün = mitgeteilt (Tipp schaltet um, lang drücken = korrigieren) · ',
      'A Abfrage · Ü übertragen · Ü? prüfen · ✎ Anmerkung · K krank · Zelle antippen = bearbeiten'));
    setDims();
    var corner = h('div', { class: 'corner' }, h('span', { style: 'width:' + px(38) + 'px;text-align:right;padding-right:8px' }, 'Nr.'), h('span', { style: 'flex:1 1 auto' }, 'Name'), h('span', { style: 'width:' + px(130) + 'px;text-align:center' }, 'Schulsystem'));
    var ghead = h('div', { class: 'ghead' }), gleft = h('div', { class: 'gleft' }), gbody = h('div', { class: 'gbody' });
    var g4 = h('div', { class: 'g4', style: 'grid-template-columns:' + LEFTW + 'px 1fr;grid-template-rows:' + HEADH + 'px 1fr;--lz:' + LZ }, corner, ghead, gleft, gbody);
    root.appendChild(g4);
    dom = { ghead: ghead, gleft: gleft, gbody: gbody, g4: g4, corner: corner };
    // Synchrones Scrollen in beide Richtungen
    var lock = false;
    function sync(src) {
      if (lock) { return; }
      lock = true;
      if (src === gbody) { ghead.scrollLeft = gbody.scrollLeft; gleft.scrollTop = gbody.scrollTop; }
      else if (src === ghead) { gbody.scrollLeft = ghead.scrollLeft; }
      else if (src === gleft) { gbody.scrollTop = gleft.scrollTop; }
      lock = false;
    }
    gbody.addEventListener('scroll', function () { sync(gbody); });
    ghead.addEventListener('scroll', function () { sync(ghead); });
    gleft.addEventListener('scroll', function () { sync(gleft); });
    installGridEvents();
    installZoom();
    renderGrid(true);
  }
  function update() { renderGrid(false); }

  // ------------------------------------------------------------------ Zoom (Pinch, Strg+Mausrad, −/+)
  /** Neue Zoomstufe anwenden; der Inhaltspunkt unter (cx, cy) – relativ zum Eintragsbereich – bleibt an seiner Stelle. */
  function setZoom(z, cx, cy) {
    if (!dom) { return; }
    var old = LZ;
    SP.commit(null, function () { D.setListZoom(SP.S, z); }, { noUndo: true, silent: true, noRender: true });
    setDims();
    if (LZ === old) { return; }
    var r = LZ / old, b = dom.gbody;
    if (cx === undefined) { cx = b.clientWidth / 2; cy = b.clientHeight / 2; }
    var nl = (b.scrollLeft + cx) * r - cx, nt = (b.scrollTop + cy) * r - cy;
    // Spaltenbreiten, Zeilenhöhen und Schrift neu setzen und alles neu aufbauen
    dom.g4.style.gridTemplateColumns = LEFTW + 'px 1fr';
    dom.g4.style.gridTemplateRows = HEADH + 'px 1fr';
    dom.g4.style.setProperty('--lz', String(LZ));
    var sp = dom.corner.children;
    sp[0].style.width = px(38) + 'px'; sp[2].style.width = px(130) + 'px';
    dom.shape = null;
    renderGrid(false);
    b.scrollLeft = Math.max(0, nl); b.scrollTop = Math.max(0, nt);
    dom.ghead.scrollLeft = b.scrollLeft; dom.gleft.scrollTop = b.scrollTop;
    var pct = document.querySelector('.zoomgrp .zpct');
    if (pct) { pct.textContent = Math.round(LZ * 100) + ' %'; }
  }
  function zoomBy(f) { setZoom(LZ * f); }
  function installZoom() {
    var pz = null;
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy) || 1; }
    function layers() { return [dom.gbody.firstChild, dom.gleft.firstChild, dom.ghead.firstChild].filter(function (x) { return x; }); }
    function preview(sc) {
      layers().forEach(function (el) { el.style.transformOrigin = '0 0'; el.style.transform = sc === 1 ? '' : 'scale(' + sc + ')'; });
    }
    // Zwei Finger: Vorschau per Skalierung (flüssig), beim Loslassen neue Zoomstufe übernehmen und neu aufbauen
    dom.g4.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        var rc = dom.gbody.getBoundingClientRect();
        pz = { d0: dist(e.touches), z0: LZ, z: LZ,
          cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - rc.left, cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - rc.top };
      }
    }, { passive: true });
    dom.g4.addEventListener('touchmove', function (e) {
      if (!pz || e.touches.length !== 2) { return; }
      if (e.cancelable) { e.preventDefault(); }
      pz.z = Math.min(D.LIST_ZOOM_MAX, Math.max(D.LIST_ZOOM_MIN, pz.z0 * dist(e.touches) / pz.d0));
      preview(pz.z / pz.z0);
    }, { passive: false });
    function end(e) {
      if (!pz || (e.touches && e.touches.length >= 2)) { return; }
      var q = pz; pz = null;
      preview(1);
      SP.swallowClicks();
      if (Math.abs(q.z - q.z0) > 0.01) { setZoom(q.z, q.cx, q.cy); }
    }
    dom.g4.addEventListener('touchend', end);
    dom.g4.addEventListener('touchcancel', end);
    // Strg+Mausrad bzw. Touchpad-Pinch am PC
    dom.g4.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) { return; }
      e.preventDefault();
      var rc = dom.gbody.getBoundingClientRect();
      setZoom(LZ * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - rc.left, e.clientY - rc.top);
    }, { passive: false });
  }

  function visibleLessons(c) {
    return c.lessons.filter(function (L) { return ses.listMonth === 'all' || L.date.slice(0, 7) === ses.listMonth; });
  }
  function rowStudents(c) {
    var list = D.sortStudents(c.students.filter(function (s) { return ses.showArchived || !s.archived; }), c.sort || 'last');
    return list.filter(function (s) { return !s.archived; }).concat(list.filter(function (s) { return s.archived; }));
  }

  /**
   * Leistung: Leere Zellen sind kein eigenes Element (Rasterlinien als Hintergrund, Tipp per x-Position),
   * und bei Aktualisierungen werden nur geänderte Zeilen ersetzt.
   */
  function renderGrid(scrollEntry) {
    if (!dom) { return; }
    setDims();
    var c = cls();
    var sl = dom.gbody.scrollLeft, stp = dom.gbody.scrollTop;
    var lessons = visibleLessons(c);
    var students = rowStudents(c);
    var entry = SP.entryDate();
    var width = Math.max(lessons.length * COLW, 10);
    // Kopf
    var hh = '<div class="ghin" style="width:' + width + 'px;height:' + HEADH + 'px">';
    var entryIdx = -1;
    lessons.forEach(function (L, i) {
      if (L.date === entry) { entryIdx = i; }
      var cl = 'hc' + (L.date === entry ? ' entry' : '') + (L.date === ses.today ? ' today' : '');
      hh += '<div class="' + cl + '" data-l="' + L.id + '" style="left:' + (i * COLW) + 'px;width:' + COLW + 'px">' +
        esc(D.fmtWdShort(L.date)) + '<small>' + (L.date === ses.today ? 'heute' : L.date.slice(0, 4)) + (L.extra ? ' · Zusatz' : '') + (L.date === entry ? ' · Eintrag' : '') + '</small></div>';
    });
    hh += '</div>';
    // Indizes
    var idx = {};
    function slot(sid, lid) { var a = idx[sid] || (idx[sid] = {}); return a[lid] || (a[lid] = { notes: [], grades: [], sick: false }); }
    D.sortedNotes(c, c.notes).forEach(function (n) { slot(n.studentId, n.lessonId).notes.push(n); });
    c.grades.forEach(function (g) { if (!g.deleted) { slot(g.studentId, g.lessonId).grades.push(g); } });
    c.sick.forEach(function (s) { slot(s.studentId, s.lessonId).sick = true; });
    var colOf = {};
    lessons.forEach(function (L, j) { colOf[L.id] = j; });
    var rows = students.map(function (s, i) {
      var cells = idx[s.id] || {};
      var maxH = px(46), used = [];
      Object.keys(cells).forEach(function (lid) {
        if (colOf[lid] === undefined) { return; }
        var x = cells[lid];
        used.push(lid);
        var hgt = px(8 + (x.notes.length ? 20 : 0) + x.grades.length * 40 + (x.sick ? 22 : 0));
        if (hgt > maxH) { maxH = hgt; }
      });
      used.sort(function (a, b) { return colOf[a] - colOf[b]; });
      var open = D.openTransfers(c, s.id).length;
      var sick = D.sickCount(c, s.id);
      var rowCls = s.archived ? ' arch' : '';
      var lhtml = '<div class="lrow' + rowCls + '" style="height:' + maxH + 'px" data-s="' + s.id + '">' +
        '<span class="no">' + (i + 1) + '</span>' +
        '<span class="nm" data-nm="' + s.id + '"><b>' + esc(D.fullName(s)) + '</b><small>' + (s.nickname ? '(' + esc(s.nickname) + ') ' : '') +
        (sick ? 'krank: ' + sick + ' · ' : '') + D.validGrades(c, s.id).length + ' Noten' + (s.archived ? ' · archiviert' : '') + '</small></span>' +
        '<button type="button" class="tr ' + (open ? 'has' : 'done') + '" data-tr="' + s.id + '"' + (open ? '' : ' disabled') + '>' +
        (open ? open + ' offen – übertragen' : 'alles übertragen ✓') + '</button></div>';
      var bhtml = '<div class="brow' + rowCls + '" data-row="' + s.id + '" style="height:' + maxH + 'px;width:' + width + 'px">';
      used.forEach(function (lid) {
        var x = cells[lid], j = colOf[lid];
        var inner = '';
        if (x.notes.length) {
          inner += '<div class="sy">' + x.notes.map(function (n) { return '<span class="' + SP.symClass(n.symbol) + '">' + SP.sym(n.symbol) + '</span>' + (n.text ? '<span class="pen" title="Anmerkung">✎</span>' : ''); }).join('') + '</div>';
        }
        x.grades.forEach(function (g) {
          var st = D.gradeStatus(g);
          inner += '<button type="button" class="chip ' + (st.told ? 'told' : 'untold') + '" data-g="' + g.id + '" aria-label="Note ' + g.value + ', ' + (st.told ? 'mitgeteilt' : 'noch nicht mitgeteilt') + '">' +
            '<span class="v">' + g.value + '</span>' + (g.source === 'abfrage' ? '<span class="ab" title="aus einer Abfrage">A</span>' : '') + '<span class="tx">' + (st.told ? 'mitgeteilt' : 'nicht mitgeteilt') + '</span>' +
            '<span class="tf">' + (st.transferred ? 'Ü' : st.transferReview ? 'Ü?' : '') + '</span></button>';
        });
        if (x.sick) { inner += '<span class="kk">K · krank</span>'; }
        bhtml += '<div class="gc' + (j === entryIdx ? ' entry' : '') + '" data-s="' + s.id + '" data-l="' + lid + '" style="left:' + (j * COLW) + 'px;width:' + COLW + 'px">' + inner + '</div>';
      });
      bhtml += '</div>';
      return { id: s.id, l: lhtml, b: bhtml };
    });
    dom.lessons = lessons;
    var shape = width + '|' + entryIdx + '|' + rows.map(function (r) { return r.id; }).join(',');
    if (!dom.rows || dom.shape !== shape || dom.headHtml !== hh) {
      // Vollständig neu aufbauen (Spalten, Reihenfolge oder Eintragsspalte geändert)
      var lh = rows.map(function (r) { return r.l; }).join(''), bh = rows.map(function (r) { return r.b; }).join('');
      if (!students.length) { lh = '<div style="padding:16px" class="muted">Noch keine Schüler. „Schüler hinzufügen“ wählen.</div>'; }
      if (!lessons.length) { bh = '<div style="padding:16px" class="muted">Keine Termine im gewählten Zeitraum.</div>' + bh; }
      var ec = entryIdx >= 0 ? '<div class="entrycol" style="left:' + (entryIdx * COLW) + 'px;width:' + COLW + 'px"></div>' : '';
      dom.ghead.innerHTML = hh;
      dom.gleft.innerHTML = '<div class="glin">' + lh + '</div><div style="height:24px"></div>';
      dom.gbody.innerHTML = '<div class="gbin" style="width:' + width + 'px;background-size:' + COLW + 'px 100%">' + ec + '<div class="grows">' + bh + '</div><div style="height:24px"></div></div>';
      dom.shape = shape; dom.headHtml = hh;
      dom.rows = rows;
    } else {
      // Nur geänderte Zeilen ersetzen
      var lin = dom.gleft.firstChild, bin = dom.gbody.querySelector('.grows');
      var tmp = document.createElement('div');
      rows.forEach(function (r, i) {
        var old = dom.rows[i];
        if (old.l !== r.l) { tmp.innerHTML = r.l; lin.replaceChild(tmp.firstChild, lin.children[i]); }
        if (old.b !== r.b) { tmp.innerHTML = r.b; bin.replaceChild(tmp.firstChild, bin.children[i]); }
      });
      dom.rows = rows;
    }
    if (scrollEntry) { scrollToEntry(); }
    else { dom.gbody.scrollLeft = sl; dom.gbody.scrollTop = stp; dom.ghead.scrollLeft = sl; dom.gleft.scrollTop = stp; }
  }
  function scrollToEntry() {
    var c = cls(), e = SP.entryDate();
    if (!dom || !e) { return; }
    var i = visibleLessons(c).map(function (L) { return L.date; }).indexOf(e);
    if (i < 0 && ses.listMonth !== 'all') { ses.listMonth = 'all'; SP.render(true); return; }
    var x = Math.max(0, i * COLW - dom.gbody.clientWidth / 2 + COLW / 2);
    dom.gbody.scrollLeft = x; dom.ghead.scrollLeft = x;
  }

  function closest(el, attr, stop) {
    while (el && el !== stop) { if (el.getAttribute && el.getAttribute(attr)) { return el; } el = el.parentNode; }
    return null;
  }
  function installGridEvents() {
    var press = null;
    dom.gbody.addEventListener('pointerdown', function (e) {
      var chip = closest(e.target, 'data-g', dom.gbody);
      if (!chip) { return; }
      press = { id: chip.getAttribute('data-g'), x: e.clientX, y: e.clientY, fired: false };
      press.timer = setTimeout(function () { press.fired = true; SP.gradeDialog(press.id); }, 600);
    });
    function cancelPress(e) { if (press && (!e || e.type !== 'pointermove' || Math.abs(e.clientX - press.x) + Math.abs(e.clientY - press.y) > 10)) { clearTimeout(press.timer); if (e && e.type !== 'pointerup') { press.moved = true; } } }
    dom.gbody.addEventListener('pointermove', cancelPress);
    dom.gbody.addEventListener('pointercancel', cancelPress);
    dom.gbody.addEventListener('pointerup', function () { if (press) { clearTimeout(press.timer); } });
    dom.gbody.addEventListener('click', tap(function (e) {
      var chip = closest(e.target, 'data-g', dom.gbody);
      if (chip) {
        var gid = chip.getAttribute('data-g');
        if (press && press.id === gid && (press.fired || press.moved)) { press = null; return; }
        press = null;
        var on = false;
        SP.commit('Mitteilungsstatus geändert', function () { on = D.toggleTold(cls(), gid); });
        SP.toast(on ? 'Note als mitgeteilt markiert (grün)' : 'Note als noch nicht mitgeteilt markiert (gelb)', true);
        return;
      }
      var cell = closest(e.target, 'data-l', dom.gbody);
      if (cell) { SP.cellDialog(cell.getAttribute('data-s'), cell.getAttribute('data-l')); return; }
      // Leere Zelle: Termin aus der Tipp-Position bestimmen (leere Zellen haben kein eigenes Element)
      var row = closest(e.target, 'data-row', dom.gbody);
      if (row && dom.lessons) {
        var j = Math.floor((e.clientX - row.getBoundingClientRect().left) / COLW);
        var L = dom.lessons[j];
        if (L) { SP.cellDialog(row.getAttribute('data-row'), L.id); }
      }
    }));
    dom.ghead.addEventListener('click', tap(function (e) {
      var hc = closest(e.target, 'data-l', dom.ghead);
      if (hc) { lessonDialog(hc.getAttribute('data-l')); }
    }));
    dom.gleft.addEventListener('click', tap(function (e) {
      var tr = closest(e.target, 'data-tr', dom.gleft);
      if (tr) {
        var sid = tr.getAttribute('data-tr'), n = 0;
        SP.commit('Noten als übertragen markiert', function () { n = D.markAllTransferred(cls(), sid); });
        SP.toast(n + ' Note' + (n === 1 ? '' : 'n') + ' als ins Schulsystem übertragen markiert', true);
        return;
      }
      var nm = closest(e.target, 'data-nm', dom.gleft);
      if (nm) { SP.studentDialog(nm.getAttribute('data-nm')); }
    }));
  }

  // ------------------------------------------------------------------ Zelle (Schüler × Termin)
  SP.cellDialog = function (sid, lessonId) {
    SP.modal({
      title: 'Einträge', cls: 'wide', live: true,
      build: function (body, m) {
        var c = cls(), s = D.byId(c.students, sid), L = D.byId(c.lessons, lessonId);
        if (!s || !L) { m.close(); return; }
        m.setTitle(D.fullName(s) + ' – ' + D.WD_NAMES[D.weekday(L.date)] + ' ' + D.fmtLong(L.date));
        var notes = D.sortedNotes(c, c.notes.filter(function (n) { return n.studentId === sid && n.lessonId === lessonId; }));
        var grades = c.grades.filter(function (g) { return g.studentId === sid && g.lessonId === lessonId && !g.deleted; });
        var sick = D.sickRecord(c, sid, lessonId);
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Notizen an diesem Termin'),
          notes.length ? notes.map(function (n) {
            var r = D.byId(c.rounds, n.roundId);
            return h('div', { class: 'noteitem' }, h('span', { class: 's ' + SP.symClass(n.symbol) }, SP.sym(n.symbol)),
              h('span', { class: 't' }, n.text ? '✎ ' + n.text : h('span', { class: 'muted' }, 'ohne Anmerkung'), h('div', { class: 'small muted' }, 'Durchgang ' + D.roundNumber(c, r) + (r.closedAt ? ' (abgeschlossen)' : ' (offen)'))),
              btn('Bearbeiten', function () { SP.noteDialog({ noteId: n.id, ctx: 'list' }); }));
          }) : h('p', { class: 'muted' }, 'Keine.')));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Noten an diesem Termin'),
          grades.length ? grades.map(function (g) {
            var st = D.gradeStatus(g);
            return h('div', { class: 'box row' },
              h('b', { style: 'font-size:22px;margin:4px 10px' }, 'Note ' + g.value), g.source === 'abfrage' ? h('span', { class: 'badge' }, 'aus Abfrage') : null,
              h('button', { type: 'button', class: 'chip ' + (st.told ? 'told' : 'untold'), style: 'width:auto;margin:4px', onclick: tap(function () { SP.commit('Mitteilungsstatus geändert', function () { D.toggleTold(cls(), g.id); }); }) },
                h('span', { class: 'tx' }, st.told ? 'mitgeteilt (' + D.fmtStamp(g.toldAt) + ') – umschalten' : 'noch nicht mitgeteilt – umschalten')),
              h('label', { class: 'check', style: 'margin:0 10px' }, h('input', { type: 'checkbox', checked: st.transferred, onchange: function (e) { var on = e.target.checked; SP.commit(on ? 'Als übertragen markiert' : 'Übertragung zurückgenommen', function () { D.setTransferred(cls(), g.id, on); }); } }),
                st.transferred ? 'ins Schulsystem übertragen (' + D.fmtStamp(g.transferredAt) + ')' : st.transferReview ? 'Übertragung prüfen (geänderte Note)' : 'noch nicht übertragen'),
              btn('Korrigieren', function () { SP.gradeDialog(g.id); }));
          }) : h('p', { class: 'muted' }, 'Keine.')));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Krank'),
          h('div', { class: 'row' }, h('span', { style: 'margin:4px 8px' }, sick ? 'K · krank an diesem Termin' : 'nicht krank gemeldet'),
            btn(sick ? 'Krankmeldung entfernen' : 'Für diesen Termin krank markieren', function () {
              var d = L.date;
              if (sick) { SP.commit('Krankmeldung entfernt', function () { D.unmarkSick(cls(), sid, d); }); }
              else { SP.commit('Krank markiert', function () { D.markSick(cls(), sid, d); }); }
            }, sick ? 'danger' : ''),
            h('span', { class: 'muted small', style: 'margin:4px 8px' }, 'Insgesamt: ' + D.sickCount(c, sid) + ' Kranktermin(e)'))));
        var open = D.openRound(c, sid);
        var openNotes = open ? D.notesOfRound(c, open.id).length : 0;
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Neu eintragen'),
          h('div', { class: 'row' },
            btn('Notiz mit Anmerkung', function () { SP.noteDialog({ sid: sid, date: L.date, ctx: 'list' }); }, 'primary'),
            btn('Note vergeben (Durchgang ' + (open ? D.roundNumber(c, open) + ', ' + openNotes + ' Notizen' : '–') + ')', function () { numberPicker(sid, L.date, true); }, '', { disabled: openNotes < 2, title: openNotes < 2 ? 'Reguläre Note ab zwei Notizen im offenen Durchgang' : '' }),
            btn('Note direkt eintragen', function () { numberPicker(sid, L.date, false); }),
            btn('Verlauf', function () { SP.history(sid, 'list'); })),
          openNotes < 2 ? h('p', { class: 'small muted' }, 'Eine reguläre Note setzt zwei Notizen im offenen Durchgang voraus. „Note direkt eintragen“ ist jederzeit möglich und erfindet keine Notizen.') : null));
      }
    });
  };
  function numberPicker(sid, date, regular) {
    var st = { date: date, direct: !regular, abfrage: false, told: false, transferred: false };
    SP.modal({
      title: regular ? 'Note vergeben' : 'Note direkt eintragen', cls: 'narrow', state: st,
      build: function (body, m) {
        var c = cls(), s = D.byId(c.students, sid);
        body.appendChild(h('p', null, D.fullName(s)));
        var di = h('input', { type: 'date', value: st.date });
        di.addEventListener('change', function () { st.date = di.value; });
        body.appendChild(field('Datum der Note', di));
        if (st.direct) { body.appendChild(SP.gradeOptions(st)); }
        var err = h('div', { class: 'err hidden' });
        body.appendChild(h('div', { class: 'lettergrid' }, [1, 2, 3, 4, 5, 6].map(function (v) {
          return h('button', { class: 'letter', type: 'button', style: 'font-style:normal', onclick: tap(function () {
            var d = st.date;
            var o = SP.gradeOptsFrom(st);
            o.requireReady = regular;
            if (SP.tryCommit(err, 'Note ' + v + ' eingetragen' + SP.gradeOptText(o), function () { D.giveGrade(cls(), sid, v, d, o); })) { m.close(); }
          }) }, String(v));
        })));
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); })));
      }
    });
  }
  /** Note korrigieren: Zahl (neue Version → Mitteilung/Übertragung offen), Datum (Status bleiben), Status, ungültig. */
  SP.gradeDialog = function (gid) {
    SP.modal({
      title: 'Note korrigieren', cls: 'narrow', live: true,
      build: function (body, m) {
        var c = cls(), g = D.byId(c.grades, gid);
        if (!g || g.deleted) { m.close(); return; }
        var s = D.byId(c.students, g.studentId), st = D.gradeStatus(g);
        body.appendChild(h('p', null, D.fullName(s), h('br'), 'Note ' + g.value + ' · Version ' + g.version + ' · vergeben ' + D.fmtStamp(g.createdAt)));
        var vs = h('select');
        [1, 2, 3, 4, 5, 6].forEach(function (v) { vs.appendChild(h('option', { value: String(v), selected: v === g.value }, 'Note ' + v)); });
        var di = h('input', { type: 'date', value: D.lessonDate(c, g.lessonId) });
        body.appendChild(h('div', { class: 'grid2' }, field('Notenzahl', vs), field('Datumsspalte', di)));
        body.appendChild(h('p', { class: 'small muted' }, 'Eine geänderte Notenzahl gilt als neue Version: noch nicht mitgeteilt und noch nicht übertragen. Eine reine Datumskorrektur erhält beide Status.'));
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row' }, btn('Änderung speichern', function () {
          var v = parseInt(vs.value, 10), d = di.value;
          if (SP.tryCommit(err, 'Note korrigiert', function () { D.editGrade(cls(), gid, { value: v, date: d }); })) { m.close(); }
        }, 'primary')));
        body.appendChild(h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: g.source === 'abfrage', onchange: function (e) { var on = e.target.checked; SP.commit(on ? 'Als Abfrage-Note gekennzeichnet' : 'Kennzeichnung Abfrage entfernt', function () { D.editGrade(cls(), gid, { source: on ? 'abfrage' : '' }); }); } }), 'Note aus einer Abfrage'));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Status (unabhängig voneinander)'),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.told, onchange: function (e) { var on = e.target.checked; SP.commit('Mitteilungsstatus geändert', function () { D.setTold(cls(), gid, on); }); } }), 'dem Schüler mitgeteilt' + (st.told ? ' (' + D.fmtStamp(g.toldAt) + ')' : '')),
          h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: st.transferred, onchange: function (e) { var on = e.target.checked; SP.commit('Übertragungsstatus geändert', function () { D.setTransferred(cls(), gid, on); }); } }), 'ins Schulsystem übertragen' + (st.transferred ? ' (' + D.fmtStamp(g.transferredAt) + ')' : st.transferReview ? ' – Übertragung prüfen (Note geändert)' : ''))));
        if (g.history.length > 1) {
          body.appendChild(h('p', { class: 'small muted' }, 'Versionen: ' + g.history.map(function (x) { return 'V' + x.version + ': ' + x.value + ' (' + D.fmtStamp(x.at) + ')'; }).join(' · ')));
        }
        body.appendChild(h('div', { class: 'row end' }, btn('Note für ungültig erklären', function () {
          SP.confirm('Note ungültig', 'Diese Note für ungültig erklären? Sie zählt dann nicht mehr (auch nicht für die Graufärbung). Rückgängig ist möglich.', 'Ungültig erklären', function () {
            m.close(); SP.commit('Note für ungültig erklärt', function () { D.invalidateGrade(cls(), gid); });
          }, true);
        }, 'danger')));
      }
    });
  };

  // ------------------------------------------------------------------ Termin (Spaltenkopf)
  function lessonDialog(lessonId) {
    SP.modal({
      title: 'Termin', cls: 'narrow', live: true,
      build: function (body, m) {
        var c = cls(), L = D.byId(c.lessons, lessonId);
        if (!L) { m.close(); return; }
        var used = D.lessonUsed(c, L.id);
        m.setTitle('Termin ' + D.WD_LONG[D.weekday(L.date)] + ', ' + D.fmtLong(L.date));
        body.appendChild(h('p', null, (L.extra ? 'Zusatztermin' : 'Regulärer Unterrichtstermin') + (used ? ' · enthält Einträge' : ' · noch leer')));
        body.appendChild(h('div', { class: 'row' }, btn('Als Eintragsdatum verwenden', function () { SP.setManualEntry(L.date); m.close(); })));
        var di = h('input', { type: 'date', value: L.date });
        var err = h('div', { class: 'err hidden' });
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Datum der ganzen Spalte ändern'),
          h('p', { class: 'small muted' }, 'Alle Notizen, Noten und Krankmeldungen dieses Termins wandern mit (stabile Termin-ID). Gibt es am Zieldatum schon einen Termin, werden beide ohne Verlust zusammengeführt. Status und Erfassungszeitpunkte bleiben erhalten.'),
          field('Neues Datum', di), err,
          h('div', { class: 'row' }, btn('Datum ändern …', function () {
            var nd = di.value;
            if (!D.isISO(nd) || nd === L.date) { return; }
            var target = D.lessonByDate(cls(), nd);
            SP.confirm('Datum ändern', D.fmtLong(L.date) + ' → ' + D.fmtLong(nd) + (target ? '\nAm Zieldatum existiert bereits ein Termin. Die Einträge werden zusammengeführt (Krankmeldungen je Schüler nur einmal).' : ''), 'Übernehmen', function () {
              SP.commit('Datumsspalte geändert', function () { D.changeLessonDate(cls(), lessonId, nd); });
              m.close();
            });
          }))));
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Termin entfernen'),
          used ? h('p', { class: 'small muted' }, 'Dieser Termin enthält Einträge und ist deshalb vor dem Löschen geschützt.') :
            btn('Termin löschen / als unterrichtsfrei markieren', function () {
              var d = L.date;
              SP.commit('Termin ' + D.fmtShort(d) + ' entfernt', function () { D.removeLessonDate(cls(), d); });
              m.close();
            }, 'danger')));
      }
    });
  }

  // ------------------------------------------------------------------ Schüler
  SP.studentDialog = function (sid) {
    SP.modal({
      title: 'Schüler', live: false,
      build: function (body, m) {
        var c = cls(), s = D.byId(c.students, sid);
        if (!s) { m.close(); return; }
        m.setTitle(D.fullName(s));
        var ln = h('input', { type: 'text', maxlength: '100', value: s.lastName }), fn = h('input', { type: 'text', maxlength: '100', value: s.firstName });
        var nn = h('input', { type: 'text', maxlength: '100', value: s.nickname }), ex = h('input', { type: 'text', maxlength: '100', value: s.extId });
        if (s.legacyName) { body.appendChild(h('div', { class: 'info' }, 'Alter gemeinsamer Name: „' + s.legacyName + '“. Bitte Vor- und Nachnamen einmalig getrennt ergänzen.')); }
        body.appendChild(h('div', { class: 'grid2' }, field('Nachname', ln), field('Vorname', fn), field('Spitzname (optional, ersetzt den Vornamen im Sitzplan)', nn), field('Externe Schüler-ID (optional)', ex)));
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row' },
          btn('Speichern', function () {
            var f = { lastName: ln.value, firstName: fn.value, nickname: nn.value, extId: ex.value };
            if (SP.tryCommit(err, 'Schülerdaten gespeichert', function () { D.updateStudent(cls(), sid, f); })) { m.close(); }
          }, 'primary'),
          btn('Verlauf', function () { SP.history(sid, 'list'); }),
          h('span', { class: 'spacer' }),
          s.archived ? btn('Wiederherstellen', function () { m.close(); SP.commit('Schüler wiederhergestellt', function () { D.restoreStudent(cls(), sid); }); }) :
            D.studentHasEntries(c, sid) ? btn('Archivieren …', function () {
              SP.confirm('Archivieren', D.fullName(s) + ' archivieren? Alle Notizen, Noten und Krankmeldungen bleiben erhalten; die Sitzplätze in allen Plänen werden freigegeben.', 'Archivieren', function () {
                m.close(); SP.commit('Schüler archiviert', function () { D.archiveStudent(cls(), sid); });
              }, true);
            }, 'danger') : btn('Entfernen …', function () {
              SP.confirm('Entfernen', D.fullName(s) + ' hat noch keine Einträge und wird vollständig entfernt.', 'Entfernen', function () {
                m.close(); SP.commit('Schüler entfernt', function () { D.deleteStudent(cls(), sid); });
              }, true);
            }, 'danger')));
      }
    });
  };

  SP.addStudentsDialog = function () {
    SP.modal({
      title: 'Schüler hinzufügen / importieren', cls: 'wide',
      build: function (body, m) {
        // Einzeln
        var ln = h('input', { type: 'text', maxlength: '100' }), fn = h('input', { type: 'text', maxlength: '100' });
        var nn = h('input', { type: 'text', maxlength: '100' }), ex = h('input', { type: 'text', maxlength: '100' });
        var err = h('div', { class: 'err hidden' }), ok = h('div', { class: 'info hidden' });
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Einzelner Schüler'),
          h('div', { class: 'grid2' }, field('Nachname (Pflicht)', ln), field('Vorname (Pflicht)', fn), field('Spitzname (optional)', nn), field('Externe Schüler-ID (optional)', ex)),
          err, ok,
          h('div', { class: 'row' }, btn('Hinzufügen', function () {
            var f = { lastName: ln.value, firstName: fn.value, nickname: nn.value, extId: ex.value };
            err.classList.add('hidden');
            if (SP.tryCommit(err, D.trim(f.lastName) + ', ' + D.trim(f.firstName) + ' hinzugefügt', function () { D.addStudent(cls(), f); })) {
              ok.textContent = 'Hinzugefügt: ' + D.trim(f.lastName) + ', ' + D.trim(f.firstName) + '. Nächsten Schüler eingeben oder Dialog schließen.';
              ok.classList.remove('hidden');
              ln.value = ''; fn.value = ''; nn.value = ''; ex.value = '';
              ln.focus();
            }
          }, 'primary'))));
        // Mehrere
        var ta = h('textarea', { placeholder: 'Mustermann;Anna\nMeier;Bo' });
        ta.style.minHeight = '140px';
        var ord = h('select');
        ord.appendChild(h('option', { value: 'last-first' }, 'Nachname, dann Vorname'));
        ord.appendChild(h('option', { value: 'first-last' }, 'Vorname, dann Nachname'));
        var sep = h('select');
        [['auto', 'automatisch erkennen'], [';', 'Semikolon ;'], [',', 'Komma ,'], ['\t', 'Tabulator']].forEach(function (o) { sep.appendChild(h('option', { value: o[0] }, o[1])); });
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Mehrere Namen auf einmal'),
          h('p', { class: 'small muted' }, 'Eine Zeile je Schüler, zwei Spalten getrennt durch Semikolon, Komma oder Tabulator (z. B. aus einer Tabelle kopiert).'),
          field('Namen (eine Zeile je Schüler)', ta),
          h('div', { class: 'grid2' }, field('Reihenfolge der Spalten', ord), field('Trennzeichen', sep)),
          h('div', { class: 'row' }, btn('Vorschau …', function () {
            var p = D.parseMultiline(ta.value, ord.value, sep.value);
            importPreview({ rows: p.rows, mapping: p.mapping, source: 'Mehrzeileneingabe', onDone: function () { m.close(); } });
          }))));
        // CSV
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'CSV-Datei importieren'),
          h('p', { class: 'small muted' }, 'Empfohlenes Format: erste Zeile „Nachname;Vorname“, danach z. B. „Mustermann;Anna“. Semikolon oder Komma, UTF-8 (mit oder ohne BOM). Optional weitere Spalten für Spitzname und externe Schüler-ID. Vor der Übernahme erscheint immer eine Vorschau.'),
          h('div', { class: 'row' }, btn('CSV-Datei auswählen …', function () {
            SP.B.pickCsv(function (e, data) {
              if (e) { if (e !== 'cancel') { SP.alert('Die Datei konnte nicht gelesen werden: ' + e); } return; }
              var file = SP.pickedFile(data);
              csvPreview(file.bytes, file.name, function () { m.close(); });
            });
          }, 'primary'))));
      }
    });
  };

  /** Ergebnis der Dateiauswahl → { name, bytes } */
  SP.pickedFile = function (data) {
    var info = JSON.parse(data), bin = atob(info.base64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) { bytes[i] = bin.charCodeAt(i); }
    return { name: info.name, bytes: bytes };
  };
  SP.decodeText = decode;
  function decode(bytes, enc) {
    try { return D.stripBOM(new TextDecoder(enc, { fatal: enc === 'utf-8' }).decode(bytes)); }
    catch (e) { return null; }
  }
  function csvPreview(bytes, name, onDone) {
    var st = { enc: 'utf-8', delim: 'auto', header: true, mapping: null };
    var text0 = decode(bytes, 'utf-8');
    if (text0 === null) { st.enc = 'windows-1252'; }
    SP.modal({
      title: 'CSV-Import: ' + name, cls: 'wide', state: st,
      build: function (body, m) {
        var text = decode(bytes, st.enc);
        var encSel = h('select', { onchange: function () { st.enc = encSel.value; st.mapping = null; m.rebuild(); } });
        [['utf-8', 'UTF-8 (empfohlen)'], ['windows-1252', 'Windows-1252 / ANSI (ältere Excel-Dateien)']].forEach(function (o) { encSel.appendChild(h('option', { value: o[0], selected: st.enc === o[0] }, o[1])); });
        var dSel = h('select', { onchange: function () { st.delim = dSel.value; st.mapping = null; m.rebuild(); } });
        [['auto', 'automatisch'], [';', 'Semikolon ;'], [',', 'Komma ,']].forEach(function (o) { dSel.appendChild(h('option', { value: o[0], selected: st.delim === o[0] }, o[1])); });
        var hdr = h('input', { type: 'checkbox', checked: st.header, onchange: function () { st.header = hdr.checked; st.mapping = null; m.rebuild(); } });
        body.appendChild(h('div', { class: 'grid2' }, field('Zeichenkodierung', encSel), field('Trennzeichen', dSel)));
        body.appendChild(h('label', { class: 'check' }, hdr, 'Erste Zeile enthält Spaltenüberschriften (sonst ausdrücklich „ohne Überschriften“)'));
        if (text === null) { body.appendChild(h('div', { class: 'err' }, 'Die Datei ist kein gültiges UTF-8. Bitte „Windows-1252 / ANSI“ wählen.')); return; }
        var rows;
        try { rows = D.parseCSV(text, st.delim === 'auto' ? D.detectDelimiter(text) : st.delim); }
        catch (e) { body.appendChild(h('div', { class: 'err' }, e.message)); return; }
        if (!rows.length) { body.appendChild(h('div', { class: 'err' }, 'Die Datei ist leer.')); return; }
        var ncol = 0;
        rows.forEach(function (r) { ncol = Math.max(ncol, r.cells.length); });
        var headers = [];
        for (var i = 0; i < ncol; i++) { headers.push(st.header ? (D.trim(rows[0].cells[i]) || 'Spalte ' + (i + 1)) : 'Spalte ' + (i + 1)); }
        if (!st.mapping) {
          st.mapping = st.header ? D.guessColumns(rows[0].cells) : { last: ncol >= 2 ? 0 : -1, first: ncol >= 2 ? 1 : -1, nick: -1, ext: -1 };
        }
        var mp = st.mapping;
        function colSel(key, label, optional) {
          var s = h('select', { onchange: function () { mp[key] = parseInt(s.value, 10); m.rebuild(); } });
          s.appendChild(h('option', { value: '-1', selected: mp[key] < 0 }, optional ? '– nicht importieren –' : '– bitte zuordnen –'));
          headers.forEach(function (hd, j) { s.appendChild(h('option', { value: String(j), selected: mp[key] === j }, hd)); });
          return field(label, s);
        }
        body.appendChild(h('div', { class: 'section' }, h('h3', null, 'Spalten zuordnen'),
          h('div', { class: 'grid2' }, colSel('last', 'Nachname (Pflicht)'), colSel('first', 'Vorname (Pflicht)'), colSel('nick', 'Spitzname (optional)', true), colSel('ext', 'Externe Schüler-ID (optional)', true))));
        previewTable(body, m, st.header ? rows.slice(1) : rows, mp, onDone);
      }
    });
  }
  function importPreview(o) {
    SP.modal({
      title: 'Vorschau: ' + o.source, cls: 'wide',
      build: function (body, m) { previewTable(body, m, o.rows, o.mapping, o.onDone); }
    });
  }
  function previewTable(body, m, rows, mapping, onDone) {
    var c = cls();
    var an = D.analyzeRows(rows, mapping, c);
    var dec = m.state.dec || (m.state.dec = {});
    if (an.errors.length) {
      body.appendChild(h('div', { class: 'err' }, h('b', null, 'Es wird nichts importiert, solange Fehler bestehen:'),
        h('ul', null, an.errors.map(function (e) { return h('li', null, (e.line ? 'Zeile ' + e.line + ': ' : '') + e.msg); }))));
    }
    var dups = an.entries.filter(function (e) { return e.matches.length || e.dupInFile; }).length;
    body.appendChild(h('p', null, an.entries.length + ' Zeilen gelesen' + (dups ? ' · ' + dups + ' mögliche Dublette(n) – bitte Zuordnung prüfen' : '') + '.'));
    var tb = h('tbody');
    an.entries.forEach(function (e, i) {
      var cellDec = null;
      if (e.matches.length) {
        if (dec[i] === undefined) { dec[i] = e.matches[0]; }
        var sel = h('select', { onchange: function () { dec[i] = sel.value; } });
        e.matches.forEach(function (id) { var s = D.byId(c.students, id); sel.appendChild(h('option', { value: id, selected: dec[i] === id }, 'Vorhandenem zuordnen: ' + D.fullName(s) + (s.extId ? ' (ID ' + s.extId + ')' : ''))); });
        sel.appendChild(h('option', { value: 'new', selected: dec[i] === 'new' }, 'Als neuen Schüler anlegen'));
        sel.appendChild(h('option', { value: 'skip', selected: dec[i] === 'skip' }, 'Zeile überspringen'));
        cellDec = sel;
      } else {
        if (dec[i] === undefined) { dec[i] = 'new'; }
        cellDec = 'neu' + (e.dupInFile ? ' (Name mehrfach in der Datei)' : '');
      }
      tb.appendChild(h('tr', { class: e.problems.length ? 'bad' : (e.matches.length || e.dupInFile) ? 'dup' : '' },
        h('td', null, String(e.line)), h('td', null, e.lastName), h('td', null, e.firstName), h('td', null, e.nickname), h('td', null, e.extId),
        h('td', null, e.problems.length ? e.problems.join(', ') : cellDec)));
    });
    body.appendChild(h('div', { style: 'overflow:auto;max-height:46vh' }, h('table', { class: 'prev' },
      h('thead', null, h('tr', null, ['Zeile', 'Nachname', 'Vorname', 'Spitzname', 'ID', 'Übernahme'].map(function (t) { return h('th', null, t); }))), tb)));
    var err = h('div', { class: 'err hidden' });
    body.appendChild(err);
    body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }),
      btn('Importieren', function () {
        var res = null;
        if (SP.tryCommit(err, 'Import übernommen', function () { res = D.applyImport(cls(), an, dec); })) {
          m.close(); if (onDone) { onDone(); }
          SP.alert('Import abgeschlossen: ' + res.created + ' neu angelegt, ' + res.linked + ' vorhandenen zugeordnet, ' + res.skipped + ' übersprungen.\n\nHinweis: Die eingelesene Originaldatei wird außerhalb der App weder verschlüsselt noch gelöscht.');
        }
      }, 'primary', { disabled: an.errors.length > 0 })));
  }

  function copyAsChecklist() {
    var c = cls();
    SP.prompt('Als Abhakliste kopieren', 'Bezeichnung der Liste (z. B. Rücklauf Elternbrief)', 'Abhakliste ' + c.name + ' ' + D.fmtShort(ses.today), 'Kopieren', function (v) {
      SP.orThrow('Abhakliste angelegt', function () { D.checklistFromClass(SP.S, cls(), v); });
      SP.show('check');
    }, D.LIST_NAME_MAX);
  }

  // ------------------------------------------------------------------ Termine & Stundenplan
  SP.scheduleDialog = function () {
    SP.modal({
      title: 'Termine & Stundenplan', live: true,
      build: function (body) {
        var c = cls();
        var wds = D.currentWeekdays(c);
        var used = c.lessons.filter(function (L) { return D.lessonUsed(c, L.id); }).length;
        body.appendChild(h('div', { class: 'box' },
          h('div', null, 'Schuljahr: ' + D.fmtLong(c.start) + ' bis ' + D.fmtLong(c.end)),
          h('div', null, 'Aktuelle Unterrichtstage: ' + wds.map(function (w) { return D.WD_LONG[w]; }).join(', ')),
          h('div', null, c.lessons.length + ' Termine, davon ' + used + ' mit Einträgen; ' + c.excluded.length + ' ausgeschlossene Tage.'),
          c.rules.length > 1 ? h('div', { class: 'small muted' }, 'Stundenplanregeln: ' + c.rules.map(function (r) { return r.weekdays.map(function (w) { return D.WD_NAMES[w]; }).join('/') + ' ' + D.fmtShort(r.from) + '–' + (r.to ? D.fmtShort(r.to) : 'Ende'); }).join(' · ')) : null));
        body.appendChild(h('div', { class: 'row' },
          btn('Unterrichtstage ändern …', function () { changeWeekdaysDialog(); }, 'primary'),
          btn('Sondertermin anlegen …', function () {
            datePrompt('Sondertermin anlegen', ses.today, 'Anlegen', function (d) { SP.orThrow('Sondertermin ' + D.fmtShort(d) + ' angelegt', function () { D.addExtraLesson(cls(), d); }); });
          }),
          btn('Freien Tag ausschließen …', function () {
            datePrompt('Unterrichtsfreien Tag ausschließen', ses.today, 'Ausschließen', function (d) { SP.orThrow('Tag ' + D.fmtShort(d) + ' ausgeschlossen', function () { D.removeLessonDate(cls(), d); }); });
          })));
        body.appendChild(h('p', { class: 'small muted' }, 'Mehrere Stunden am selben Tag teilen sich eine Datumsspalte. Termine mit Einträgen werden nie gelöscht. Einzelne Spalten lassen sich über ihren Kopf in der Klassenliste verschieben.'));
      }
    });
  };
  function datePrompt(title, value, okLabel, onOk) {
    SP.modal({
      title: title, cls: 'narrow',
      build: function (body, m) {
        var di = h('input', { type: 'date', value: value });
        var err = h('div', { class: 'err hidden' });
        body.appendChild(field('Datum', di));
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }), btn(okLabel, function () {
          try { if (!D.isISO(di.value)) { throw new Error('Bitte ein Datum wählen.'); } onOk(di.value); m.close(); }
          catch (e) { err.textContent = e.message; err.classList.remove('hidden'); }
        }, 'primary')));
      }
    });
  }
  function weekdayBoxes(selected) {
    var boxes = {};
    var row = h('div', { class: 'wdrow' });
    [1, 2, 3, 4, 5, 6].forEach(function (w) {
      var cb = h('input', { type: 'checkbox', checked: selected.indexOf(w) >= 0 });
      boxes[w] = cb;
      row.appendChild(h('label', null, cb, D.WD_LONG[w]));
    });
    return { el: row, get: function () { return Object.keys(boxes).map(Number).filter(function (w) { return boxes[w].checked; }); }, boxes: boxes };
  }
  function changeWeekdaysDialog() {
    var st = { mode: null, wds: null, mapping: {} };
    SP.modal({
      title: 'Unterrichtstage ändern', cls: 'wide', state: st,
      build: function (body, m) {
        var c = cls(), old = D.currentWeekdays(c);
        if (!st.mode) {
          body.appendChild(h('p', null, 'Bisher: ' + old.map(function (w) { return D.WD_LONG[w]; }).join(', ') + '. Welcher Vorgang liegt vor?'));
          body.appendChild(btn('Neuer Stundenplan – ab heute', function () { st.mode = 'new'; m.rebuild(); }, 'big block'));
          body.appendChild(h('p', { class: 'small muted', style: 'margin:0 8px 12px' }, 'Alte Regel endet gestern, neue gilt ab heute (' + D.fmtLong(ses.today) + '). Vergangene Termine bleiben unverändert; unbenutzte künftige Termine werden angepasst, befüllte bleiben als Zusatztermine erhalten.'));
          body.appendChild(btn('Eingabefehler – bisherige Datumszuordnung korrigieren', function () { st.mode = 'fix'; m.rebuild(); }, 'big block'));
          body.appendChild(h('p', { class: 'small muted', style: 'margin:0 8px' }, 'Die Wochentage waren von Anfang an falsch. Die bisherigen Termine werden mit allen Einträgen auf die richtigen Tage verschoben (mit Vorschau).'));
          return;
        }
        var wb = weekdayBoxes(st.wds || old);
        body.appendChild(h('h3', null, st.mode === 'new' ? 'Neuer Stundenplan ab heute' : 'Datumszuordnung korrigieren'));
        body.appendChild(field('Neue Unterrichtstage', wb.el));
        var mapBox = h('div');
        var prev = h('div');
        var err = h('div', { class: 'err hidden' });
        function getWds() { return wb.get(); }
        function drawMap() {
          mapBox.innerHTML = '';
          if (st.mode !== 'fix') { return; }
          var nw = getWds();
          var ambiguous = nw.length !== old.length;
          mapBox.appendChild(h('p', { class: 'small' }, ambiguous ? 'Die Anzahl der Tage ändert sich – bitte jede bisherige Spalte ausdrücklich zuordnen.' : 'Vorbelegt nach Reihenfolge in der Woche. Bitte prüfen.'));
          old.forEach(function (w, i) {
            var sel = h('select', { onchange: function () { st.mapping[w] = sel.value === '' ? '' : parseInt(sel.value, 10); } });
            if (st.mapping[w] === undefined || (st.mapping[w] !== 0 && st.mapping[w] !== '' && nw.indexOf(st.mapping[w]) < 0)) { st.mapping[w] = ambiguous ? '' : nw[i]; }
            sel.appendChild(h('option', { value: '', selected: st.mapping[w] === '' }, '– bitte wählen –'));
            nw.forEach(function (x) { sel.appendChild(h('option', { value: String(x), selected: st.mapping[w] === x }, D.WD_LONG[x])); });
            sel.appendChild(h('option', { value: '0', selected: st.mapping[w] === 0 }, 'entfällt (leere Termine löschen, befüllte behalten)'));
            mapBox.appendChild(field('Bisherige ' + D.WD_LONG[w] + '-Termine gehören zu', sel));
          });
        }
        Object.keys(wb.boxes).forEach(function (k) { wb.boxes[k].addEventListener('change', function () { st.wds = getWds(); drawMap(); prev.innerHTML = ''; }); });
        drawMap();
        body.appendChild(mapBox);
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row' }, btn('Zurück', function () { st.mode = null; m.rebuild(); }), btn('Vorschau', function () {
          err.classList.add('hidden'); prev.innerHTML = '';
          var probe = D.clone(cls()), res;
          try { res = st.mode === 'new' ? D.applyNewSchedule(probe, getWds(), ses.today) : D.applyScheduleCorrection(probe, st.mapping, getWds()); }
          catch (e) { err.textContent = e.message; err.classList.remove('hidden'); return; }
          var items = [];
          if (st.mode === 'new') {
            items.push('Neue Termine ab heute: ' + res.added.length);
            if (res.removed.length) { items.push('Entfallende leere künftige Termine: ' + res.removed.map(D.fmtShort).join(', ')); }
            if (res.kept.length) { items.push('Befüllte künftige Termine bleiben als Zusatztermine: ' + res.kept.map(D.fmtShort).join(', ')); }
          } else {
            items.push(res.changes.length + ' Termine werden verschoben, z. B. ' + res.changes.slice(0, 6).map(function (x) { return D.fmtWdShort(x.from) + ' → ' + D.fmtWdShort(x.to); }).join(', ') + (res.changes.length > 6 ? ' …' : ''));
            if (res.merges.length) { items.push('Zusammengeführt (ohne Verlust): ' + res.merges.map(function (x) { return D.fmtShort(x.from) + ' → ' + D.fmtShort(x.to); }).join(', ')); }
            if (res.removed.length) { items.push('Leere Termine entfallen: ' + res.removed.length); }
            if (res.keptExtra.length) { items.push('Befüllte Termine bleiben als Zusatztermine: ' + res.keptExtra.map(D.fmtShort).join(', ')); }
            if (res.added.length) { items.push('Neue Termine: ' + res.added.length); }
          }
          items.push('Notizen, Noten, Durchgänge, Krankmeldungen sowie Mitteilungs- und Übertragungsstatus bleiben vollständig erhalten.');
          var wds = getWds(), mp = D.clone(st.mapping), mode = st.mode;
          prev.appendChild(h('div', { class: 'info' }, h('ul', null, items.map(function (t) { return h('li', null, t); }))));
          prev.appendChild(h('div', { class: 'row' }, btn('Änderung übernehmen', function () {
            if (SP.tryCommit(err, mode === 'new' ? 'Neuer Stundenplan ab heute' : 'Datumszuordnung korrigiert', function () {
              if (mode === 'new') { D.applyNewSchedule(cls(), wds, ses.today); } else { D.applyScheduleCorrection(cls(), mp, wds); }
            })) { m.close(); }
          }, 'primary')));
        }, 'primary')));
        body.appendChild(prev);
      }
    });
  }
  SP.weekdayBoxes = weekdayBoxes;

  SP.views.list = { build: build, update: update };
})();
