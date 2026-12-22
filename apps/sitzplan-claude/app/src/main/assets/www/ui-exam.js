/* Sitzplan Claude – Leistungsnachweise: Punktetabelle, Nachschrift, Notenschlüssel, CSV, Punkteverteilung. */
(function () {
  'use strict';
  var SP = window.SP, D = SP.D, h = SP.h, btn = SP.btn, tap = SP.tap, field = SP.field, ses = SP.ses, esc = SP.esc;
  var DIRECT_MAX = 15;          // bis zu dieser Punktzahl hat jeder halbe Punkt eine eigene Schaltfläche
  ses.exam = {};                // je Klasse zuletzt geöffneter Leistungsnachweis
  var sel = null;               // ausgewählte Zelle { sid, tid }
  var dir = 'row';              // Weiterspringen: 'row' = nächste Aufgabe, 'col' = nächster Schüler
  var half = false;             // „+ ½“ für die nächste Zahl vorgemerkt
  var dom = null;

  function exam() {
    var c = SP.cls();
    if (!c || !c.exams.length) { return null; }
    return D.examById(c, ses.exam[c.id]) || ordered(c)[0];
  }
  /** Neueste zuerst. */
  function ordered(c) { return c.exams.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.createdAt < b.createdAt ? 1 : -1); }); }
  function num(n) { return n === null ? '–' : D.fmtPoints(n); }
  function avg(n) { return n === null ? '–' : D.fmtAvg(n); }
  function gradeText(r) { return r.grade ? r.grade + (r.tend === '-' ? '−' : r.tend) : ''; }

  // ------------------------------------------------------------------ Ansicht
  function build(root) {
    var c = SP.cls(), x = exam();
    dom = null; sel = null; half = false;
    var pick = h('select', { 'aria-label': 'Leistungsnachweis auswählen', onchange: function () { ses.exam[c.id] = pick.value; SP.render(true); } });
    if (!x) { pick.appendChild(h('option', { value: '' }, 'Kein Leistungsnachweis')); }
    ordered(c).forEach(function (e) { pick.appendChild(h('option', { value: e.id, selected: x && e.id === x.id }, e.title + ' · ' + D.fmtLong(e.date))); });
    root.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'row' }, pick,
      btn('Neu …', function () { examDialog(); }, 'primary'),
      x ? btn('Aufgaben & Punkte', function () { tasksDialog(false); }) : null,
      x ? btn('Notenschlüssel', function () { keyDialog(false); }) : null,
      x ? btn('Punkteverteilung', function () { showKey(); }) : null,
      x ? btn('CSV-Export', function () { exportCsv(); }) : null,
      btn('CSV-Import', function () { importCsv(); }),
      x ? btn('Mehr …', function () { moreDialog(); }) : null)));
    if (!x) {
      root.appendChild(h('div', { class: 'welcome' }, h('h2', null, 'Leistungsnachweise'),
        h('p', null, 'Für jede Schulaufgabe oder Stegreifaufgabe eine Punktetabelle: Die Schüler der Klasse stehen automatisch darin, Summe, Note und Durchschnitt werden berechnet.'),
        btn('Ersten Leistungsnachweis anlegen', function () { examDialog(); }, 'primary big')));
      return;
    }
    var scroll = h('div', { class: 'xscroll' }), pad = h('div', { class: 'xpad hidden' });
    root.appendChild(scroll);
    root.appendChild(pad);
    dom = { scroll: scroll, pad: pad, pick: pick, id: x.id, clsId: c.id, sig: '' };
    scroll.addEventListener('click', onTableClick);
    refresh();
  }
  /** Aufbau, der nur bei geänderten Schülern oder Aufgaben neu erzeugt wird; sonst werden einzelne Zeilen getauscht. */
  function refresh() {
    var c = SP.cls(), x = exam();
    if (!dom || !x || x.id !== dom.id) { return; }
    if (sel && !cellTask(x)) { sel = null; }
    var html = '<div class="xtop">' + tableHTML(c, x, false) + '<div class="xside">' + keyHTML(c, x, false) + '</div></div>' + makeupHTML(c, x);
    var tmp = document.createElement('div');
    tmp.innerHTML = html;
    var sig = Array.prototype.map.call(tmp.querySelectorAll('[data-k]'), function (e) { return e.getAttribute('data-k'); }).join('|') + '#' + tmp.children.length;
    if (sig !== dom.sig) {
      var t = dom.scroll.scrollTop, l = dom.scroll.scrollLeft;
      dom.scroll.innerHTML = '';
      while (tmp.firstChild) { dom.scroll.appendChild(tmp.firstChild); }
      dom.scroll.scrollTop = t; dom.scroll.scrollLeft = l;
      dom.sig = sig;
    } else {
      var a = dom.scroll.querySelectorAll('[data-k]'), b = tmp.querySelectorAll('[data-k]');
      for (var i = 0; i < a.length; i++) { if (a[i].outerHTML !== b[i].outerHTML) { a[i].parentNode.replaceChild(b[i], a[i]); } }
    }
    renderPad();
  }
  function update(root) {
    var x = exam(), c = SP.cls();
    if (!dom || !x || dom.id !== x.id || dom.clsId !== c.id || !dom.scroll.isConnected) { root.innerHTML = ''; build(root); return; }
    var o = dom.pick.options[dom.pick.selectedIndex];
    if (dom.pick.options.length !== c.exams.length || o.textContent !== x.title + ' · ' + D.fmtLong(x.date)) { root.innerHTML = ''; build(root); return; }
    refresh();
  }

  function tableHTML(c, x, sick) {
    var part = D.examPart(x, sick), list = D.examStudents(c, x, sick), st = D.examStats(c, x, sick);
    var k = sick ? 'n' : 'h';
    var s = '<table class="xt"><thead><tr data-k="' + k + 'head' + part.tasks.map(function (t) { return t.id; }).join(',') + '"><th class="nr">Nr.</th><th class="nm">Name</th>';
    part.tasks.forEach(function (t) { s += '<th>' + esc(t.label) + '<small>' + num(t.max) + '</small></th>'; });
    s += '<th class="sum">Summe<small>' + num(part.total) + '</small></th><th class="gr">Note</th><th></th></tr></thead><tbody>';
    list.forEach(function (stu, i) {
      var r = D.examRow(x, stu.id);
      s += '<tr data-k="' + k + stu.id + '"><td class="nr">' + (i + 1) + '</td><th class="nm" scope="row">' + esc(D.fullName(stu)) + (stu.archived ? ' <small>(archiviert)</small>' : '') + '</th>';
      part.tasks.forEach(function (t, j) {
        var on = sel && sel.sid === stu.id && sel.tid === t.id;
        s += '<td class="pt' + (on ? ' sel' : '') + (r.points[j] === null ? ' empty' : '') + '" data-s="' + stu.id + '" data-t="' + t.id + '" role="button" aria-label="' + esc(D.fullName(stu) + ', Aufgabe ' + t.label + ': ' + (r.points[j] === null ? 'leer' : num(r.points[j]))) + '">' + D.fmtPoints(r.points[j]) + '</td>';
      });
      s += '<td class="sum">' + D.fmtPoints(r.sum) + '</td><td class="gr' + (r.grade > 4 ? ' low' : '') + '">' + (gradeText(r) || (r.filled ? '<small>' + r.missing + ' offen</small>' : '')) + '</td>' +
        '<td class="act"><button type="button" class="btn" data-sick="' + stu.id + '">' + (sick ? 'zur Hauptliste' : 'krank') + '</button></td></tr>';
    });
    if (!list.length) { s += '<tr data-k="' + k + 'none"><td></td><td colspan="' + (part.tasks.length + 4) + '" class="none">' + (sick ? 'Niemand als krank markiert.' : 'Keine Schüler.') + '</td></tr>'; }
    s += '</tbody><tfoot><tr data-k="' + k + 'foot"><td class="nr"></td><th class="nm">Durchschnitt</th>';
    st.taskAvg.forEach(function (a) { s += '<td>' + num(a) + '</td>'; });
    return s + '<td class="sum">' + num(st.avgSum) + '</td><td class="gr">' + avg(st.avgGrade) + '</td><td></td></tr></tfoot></table>';
  }
  function keyHTML(c, x, sick) {
    var part = D.examPart(x, sick), st = D.examStats(c, x, sick), k = sick ? 'n' : 'h';
    var s = '<div class="xkey" data-k="' + k + 'key"><div class="kt"><b>Notenschlüssel</b> <span class="kmode">' + (part.manual ? 'manuell angepasst' : 'automatisch') + '</span></div><table><thead><tr><th>Note</th><th>Punkte</th><th>Anzahl</th></tr></thead><tbody>';
    D.gradeRanges(part.bounds, part.total).forEach(function (r) { s += '<tr><th>' + r.grade + '</th><td>' + D.rangeText(r) + '</td><td>' + st.counts[r.grade] + '</td></tr>'; });
    return s + '</tbody></table><div class="ks"><span>Notendurchschnitt <b>' + avg(st.avgGrade) + '</b></span><span>Bewertet <b>' + st.n + '</b></span>' +
      '<span>Anteil 5 und 6 <b>' + (st.low === null ? '–' : num(st.low) + ' %') + '</b></span>' + (st.open ? '<span class="warn">Unvollständig <b>' + st.open + '</b></span>' : '') + '</div></div>';
  }
  function makeupHTML(c, x) {
    var n = D.examStudents(c, x, true).length;
    if (!n && !x.makeup.own) { return ''; }
    return '<div class="xh" data-k="nh"><h3>Nachschrift</h3><span class="muted small">' + (x.makeup.own ? 'mit eigenen Aufgaben' : 'gleiche Aufgaben wie die Hauptliste') + '</span>' +
      '<button type="button" class="btn" data-act="makeup">Aufgaben der Nachschrift</button>' + (x.makeup.own ? '<button type="button" class="btn" data-act="mkey">Notenschlüssel</button>' : '') + '</div><div class="xtop">' +
      tableHTML(c, x, true) + (x.makeup.own ? '<div class="xside">' + keyHTML(c, x, true) + '</div>' : '') + '</div>';
  }

  // ------------------------------------------------------------------ Eingabe
  var lastAct = 0;
  function onTableClick(e) {
    var b = e.target.closest('button'), td = e.target.closest('td.pt');
    if (b) {
      if (Date.now() - lastAct < 320) { return; }
      lastAct = Date.now();
      if (b.dataset.sick) { toggleSick(b.dataset.sick); }
      else if (b.dataset.act === 'makeup') { makeupDialog(); }
      else if (b.dataset.act === 'mkey') { keyDialog(true); }
      return;
    }
    if (!td) { return; }
    var same = sel && sel.sid === td.dataset.s && sel.tid === td.dataset.t;
    sel = same ? null : { sid: td.dataset.s, tid: td.dataset.t };
    half = false;
    SP.hideToast();       // sonst verdeckt die Meldung das Eingabefeld
    refresh();
    reveal();
  }
  function isSick(x, sid) { return D.examRow(x, sid).sick; }
  function cellTask(x) { return D.byId(D.examPart(x, isSick(x, sel.sid)).tasks, sel.tid); }
  function toggleSick(sid) {
    var x = exam(), on = !isSick(x, sid), s = D.byId(SP.cls().students, sid), id = x.id;
    sel = null;
    SP.commit(D.fullName(s) + (on ? ': krank → Nachschrift' : ': zurück in der Hauptliste'), function () { D.setExamSick(SP.cls(), id, sid, on); });
  }
  function next() {
    var x = exam(), sick = isSick(x, sel.sid), t = D.examPart(x, sick).tasks, s = D.examStudents(SP.cls(), x, sick);
    var ti = t.findIndex(function (a) { return a.id === sel.tid; }), si = s.findIndex(function (a) { return a.id === sel.sid; });
    if (dir === 'row') { ti++; if (ti >= t.length) { ti = 0; si++; } } else { si++; if (si >= s.length) { si = 0; ti++; } }
    sel = si < s.length && ti < t.length ? { sid: s[si].id, tid: t[ti].id } : null;
  }
  function put(v) {
    var id = exam().id, at = sel;
    if (!at) { return; }
    half = false;
    SP.commit('Punkte geändert', function () { D.setExamPoint(SP.cls(), id, at.sid, at.tid, v); }, { silent: true, noRender: true });
    if (v !== null) { next(); }
    SP.renderHeader();
    refresh();
    reveal();
  }
  /** Ausgewählte Zelle so verschieben, dass sie nicht unter Kopfzeile, Namensspalte oder Eingabefeld liegt. */
  function reveal() {
    var td = dom.scroll.querySelector('td.sel');
    if (!td) { return; }
    var b = dom.scroll.getBoundingClientRect(), r = td.getBoundingClientRect(), tr = td.parentNode;
    var left = b.left + tr.children[1].getBoundingClientRect().width + 8, top = b.top + td.closest('table').tHead.getBoundingClientRect().height + 4;
    if (r.top < top) { dom.scroll.scrollTop -= top - r.top; } else if (r.bottom > b.bottom - 4) { dom.scroll.scrollTop += r.bottom - b.bottom + 4; }
    if (r.left < left) { dom.scroll.scrollLeft -= left - r.left; } else if (r.right > b.right - 8) { dom.scroll.scrollLeft += r.right - b.right + 8; }
  }
  function renderPad() {
    var p = dom.pad, x = exam();
    p.innerHTML = '';
    p.classList.toggle('hidden', !sel);
    if (!sel) { return; }
    var t = cellTask(x), sid = sel.sid, s = D.byId(SP.cls().students, sid), row = D.examRow(x, sid), cur = (D.examResult(x, sid) || { points: {} }).points[t.id];
    // Zahlenfelder ohne Doppeltipp-Sperre: gleiche Punktzahl für mehrere Schüler muss schnell nacheinander gehen.
    function key(v, label) { return h('button', { class: 'pk' + (cur === v ? ' on' : ''), type: 'button', 'aria-label': D.fmtPoints(v) + ' Punkte', onclick: function () { put(v); } }, label || D.fmtPoints(v)); }
    p.appendChild(h('div', { class: 'row' },
      h('span', { class: 'who' }, D.fullName(s)), h('span', { class: 'what' }, 'Aufgabe ' + t.label + ' · max. ' + D.fmtPoints(t.max)),
      h('span', { class: 'spacer' }),
      btn(dir === 'row' ? 'Weiter: Aufgabe →' : 'Weiter: Schüler ↓', function () { dir = dir === 'row' ? 'col' : 'row'; renderPad(); }, '', { 'aria-label': 'Nach der Eingabe weiter zu: ' + (dir === 'row' ? 'nächste Aufgabe' : 'nächster Schüler') + '. Umschalten' }),
      btn('Leeren', function () { put(null); }, '', { disabled: cur === undefined }),
      btn('Rest = 0', function () { var id = x.id; SP.commit('Leere Felder mit 0 gefüllt', function () { D.fillExamZeros(SP.cls(), id, sid); }, { silent: true }); }, '', { disabled: !row.missing }),
      btn('Fertig', function () { sel = null; refresh(); }, 'primary')));
    var i, a = h('div', { class: 'pks' });
    if (t.max <= DIRECT_MAX) {
      for (i = 0; i <= t.max; i++) { a.appendChild(h('div', { class: 'pc' }, key(i), i + 0.5 <= t.max ? key(i + 0.5) : null)); }
    } else {
      a.className = 'pks big';
      a.appendChild(h('button', { class: 'pk half' + (half ? ' on' : ''), type: 'button', 'aria-pressed': String(half), onclick: function () { half = !half; renderPad(); } }, '+ ½'));
      for (i = 0; i <= t.max; i++) { if (!half || i + 0.5 <= t.max) { a.appendChild(key(half ? i + 0.5 : i)); } }
    }
    p.appendChild(a);
  }

  // ------------------------------------------------------------------ Anlegen, Aufgaben, Notenschlüssel
  function errBox() { return h('div', { class: 'err hidden', role: 'alert' }); }
  function show(err, msg) { err.textContent = msg; err.classList.remove('hidden'); }
  function nextLabel(rows, sub) {
    var last = rows.length ? D.trim(rows[rows.length - 1].label) : '', m = /^(.*?)(\d+)([a-y]?)$/.exec(last);
    if (!m) { return rows.length ? '' : '1'; }
    if (!sub) { return m[1] + (parseInt(m[2], 10) + 1); }
    if (!m[3]) { rows[rows.length - 1].label = last + 'a'; return last + 'b'; }
    return m[1] + m[2] + String.fromCharCode(m[3].charCodeAt(0) + 1);
  }
  /** Bearbeitbare Aufgabenliste; get() liefert die Werte für die Fachlogik. */
  function taskEditor(tasks) {
    var rows = tasks.map(function (t) { return { id: t.id, label: t.label, max: D.fmtPoints(t.max) }; });
    var box = h('div', { class: 'xtasks' }), sum = h('div', { class: 'info' });
    function get() { return rows.map(function (r) { var n = D.parsePoints(r.max); return { id: r.id, label: r.label, max: n === null ? NaN : n }; }); }
    function total() {
      var t = 0, ok = rows.length > 0;
      get().forEach(function (r) { if (r.max > 0) { t += r.max; } else { ok = false; } });
      sum.textContent = 'Maximum: ' + D.fmtPoints(t) + ' BE' + (ok ? ' · automatischer Schlüssel ab: ' + D.autoBounds(t).map(function (b, i) { return 'Note ' + (5 - i) + ': ' + D.fmtPoints(b); }).join(', ') : ' (noch unvollständig)');
    }
    function draw(focus) {
      box.innerHTML = '';
      rows.forEach(function (r, i) {
        var a = h('input', { type: 'text', maxlength: String(D.EXAM_LABEL_MAX), autocomplete: 'off', 'aria-label': 'Bezeichnung der ' + (i + 1) + '. Aufgabe', value: r.label, oninput: function () { r.label = a.value; } });
        var b = h('input', { type: 'text', inputmode: 'decimal', maxlength: '6', autocomplete: 'off', placeholder: 'BE', 'aria-label': 'Maximale Punkte der ' + (i + 1) + '. Aufgabe', value: r.max, oninput: function () { r.max = b.value; total(); } });
        box.appendChild(h('div', { class: 'xtask' }, a, b, btn('×', function () { rows.splice(i, 1); draw(); }, 'danger', { 'aria-label': 'Aufgabe ' + (r.label || i + 1) + ' entfernen' })));
        if (focus && i === rows.length - 1) { setTimeout(function () { b.focus(); b.scrollIntoView({ block: 'nearest' }); }, 30); }
      });
      total();
    }
    function add(sub) { var l = nextLabel(rows, sub); rows.push({ label: l, max: '' }); draw(true); }
    draw();
    return { get: get, el: h('div', null, h('div', { class: 'xtask xthead' }, h('span', null, 'Aufgabe'), h('span', null, 'Max. BE'), h('span')), box,
      h('div', { class: 'row' }, btn('+ nächste Aufgabe', function () { add(false); }), btn('+ Teilaufgabe', function () { add(true); })), sum) };
  }
  function examDialog() {
    var c = SP.cls(), n = 1;
    while (c.exams.some(function (x) { return x.title.indexOf(n + '. ') === 0; })) { n++; }
    SP.modal({
      title: 'Neuer Leistungsnachweis – ' + c.name,
      build: function (body, m) {
        var title = h('input', { type: 'text', maxlength: String(D.EXAM_TITLE_MAX), autocomplete: 'off', value: n + '. Schulaufgabe' });
        var date = SP.dateInput(SP.entryDate() || ses.today, 'Datum'), ed = taskEditor([{ label: '1', max: null }]), err = errBox();
        body.appendChild(h('div', { class: 'grid2' }, field('Bezeichnung', title), field('Datum', date.input, null, date.el)));
        body.appendChild(ed.el);
        if (/(^|\D)1[23](\D|$)|^\s*Q/i.test(c.name)) { body.appendChild(h('p', { class: 'small muted' }, 'Der Notenschlüssel gilt bis Jahrgangsstufe 11 (Noten 1 bis 6). Die Oberstufe folgt mit einem späteren Update.')); }
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }), btn('Anlegen', function () {
          var id = null, f = { title: title.value, date: date.get(), tasks: ed.get() };
          if (SP.tryCommit(err, 'Leistungsnachweis angelegt', function () { id = D.createExam(SP.cls(), f).id; }, { noRender: true })) { ses.exam[c.id] = id; m.close(); SP.render(true); }
        }, 'primary')));
      }
    });
  }
  function tasksDialog(sick) {
    var x = exam(), id = x.id, part = D.examPart(x, sick);
    SP.modal({
      title: (sick ? 'Nachschrift: ' : '') + 'Aufgaben & Punkte – ' + x.title,
      build: function (body, m) {
        var ed = taskEditor(part.tasks), err = errBox();
        body.appendChild(ed.el);
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }), btn('Speichern', function () {
          var list = ed.get(), gone = part.tasks.filter(function (t) { return !D.byId(list, t.id); }), n = D.pointsOnTasks(exam(), gone.map(function (t) { return t.id; }));
          function save() {
            var reset = false;
            if (SP.tryCommit(err, 'Aufgaben gespeichert', function () { reset = D.setExamTasks(SP.cls(), id, sick, list); }, { noRender: true })) {
              m.close(); SP.render(true);
              if (reset) { SP.alert('Der manuell angepasste Notenschlüssel passt nicht mehr zum neuen Maximum und wird wieder automatisch berechnet.', 'Notenschlüssel'); }
            }
          }
          if (n) { SP.confirm('Aufgabe entfernen', 'Mit ' + gone.map(function (t) { return '„' + t.label + '“'; }).join(', ') + ' werden auch ' + n + ' bereits eingetragene Punktwerte gelöscht.', 'Entfernen und speichern', save, true); } else { save(); }
        }, 'primary')));
      }
    });
  }
  function keyDialog(sick) {
    var x = exam(), id = x.id, part = D.examPart(x, sick);
    SP.modal({
      title: (sick ? 'Nachschrift: ' : '') + 'Notenschlüssel – maximal ' + D.fmtPoints(part.total) + ' BE',
      build: function (body, m) {
        var vals = part.bounds.map(D.fmtPoints), auto = D.autoBounds(part.total), err = errBox(), rows = h('div', { class: 'xbounds' }), mode = h('div', { class: 'info' });
        function read() { return vals.map(function (v) { var n = D.parsePoints(v); return n === null ? NaN : n; }); }
        function draw() {
          rows.innerHTML = '';
          var outs = [], rng = [];
          function upd() {
            var b = read(), bad = D.boundsError(b, part.total);
            var r = bad ? null : D.gradeRanges(b, part.total);
            outs.forEach(function (o, i) { o.textContent = r ? D.rangeText(r[i]) : '–'; });
            err.classList.toggle('hidden', !bad);
            if (bad) { err.textContent = bad; }
            mode.textContent = !bad && b.every(function (v, i) { return v === auto[i]; }) ? 'Automatisch: 5 ab 20 %, 4 ab 40 %, 3 ab 55 %, 2 ab 70 %, 1 ab 85 %, jeweils auf halbe BE aufgerundet.' : 'Manuell angepasst. Der Schlüssel bleibt so, auch wenn sich Punkte der Schüler ändern.';
          }
          [6, 5, 4, 3, 2, 1].forEach(function (g) {
            var out = h('span', { class: 'rg' }), i = 5 - g, mid;
            outs.push(out);
            if (g === 6) { mid = h('span', { class: 'fix' }, 'ab 0'); }
            else {
              var inp = h('input', { type: 'text', inputmode: 'decimal', maxlength: '6', autocomplete: 'off', value: vals[i], 'aria-label': 'Note ' + g + ' ab Punkten', oninput: function () { vals[i] = inp.value; upd(); } });
              var step = function (d) { return function () { var n = D.parsePoints(vals[i]); if (n === null || isNaN(n)) { n = auto[i]; } vals[i] = inp.value = D.fmtPoints(Math.max(0.5, Math.min(part.total, n + d))); upd(); }; };
              mid = h('span', { class: 'st' }, h('button', { class: 'btn', type: 'button', 'aria-label': 'Grenze für Note ' + g + ' um 0,5 senken', onclick: step(-0.5) }, '−'), inp, h('button', { class: 'btn', type: 'button', 'aria-label': 'Grenze für Note ' + g + ' um 0,5 erhöhen', onclick: step(0.5) }, '+'));
            }
            rows.appendChild(h('div', { class: 'xb' }, h('b', null, 'Note ' + g), mid, out));
          });
          upd();
        }
        draw();
        body.appendChild(mode);
        body.appendChild(rows);
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' },
          btn('Automatisch berechnen', function () { vals = auto.map(D.fmtPoints); draw(); }), h('span', { class: 'spacer' }),
          btn('Abbrechen', function () { m.close(); }),
          btn('Speichern', function () { var b = read(); if (SP.tryCommit(err, 'Notenschlüssel gespeichert', function () { D.setExamBounds(SP.cls(), id, sick, b); })) { m.close(); } }, 'primary')));
      }
    });
  }
  function makeupDialog() {
    var x = exam(), id = x.id;
    if (!x.makeup.own) {
      SP.confirm('Nachschrift mit eigenen Aufgaben', 'Die Nachschrift nutzt bisher Aufgaben, Punkte und Notenschlüssel der Hauptliste. Eigene Aufgaben starten als Kopie davon; bereits eingetragene Nachschrift-Punkte bleiben erhalten.', 'Eigene Aufgaben anlegen', function () {
        SP.commit('Eigene Aufgaben für die Nachschrift', function () { D.setMakeupOwn(SP.cls(), id, true); });
        tasksDialog(true);
      });
      return;
    }
    SP.modal({
      title: 'Aufgaben der Nachschrift', cls: 'narrow',
      build: function (body, m) {
        body.appendChild(btn('Aufgaben & Punkte bearbeiten', function () { m.close(); tasksDialog(true); }, 'primary block big'));
        body.appendChild(btn('Wieder Aufgaben der Hauptliste verwenden', function () {
          m.close();
          var n = D.pointsOnTasks(x, x.makeup.tasks.map(function (t) { return t.id; }));
          SP.confirm('Aufgaben der Hauptliste verwenden', 'Die eigenen Aufgaben der Nachschrift' + (n ? ' und ' + n + ' dort eingetragene Punktwerte' : '') + ' werden gelöscht.', 'Umstellen', function () { SP.commit('Nachschrift nutzt die Aufgaben der Hauptliste', function () { D.setMakeupOwn(SP.cls(), id, false); }); }, n > 0);
        }, 'block big'));
      }
    });
  }
  function moreDialog() {
    var x = exam(), id = x.id;
    SP.modal({
      title: x.title,
      build: function (body, m) {
        var title = h('input', { type: 'text', maxlength: String(D.EXAM_TITLE_MAX), autocomplete: 'off', value: x.title }), date = SP.dateInput(x.date, 'Datum'), err = errBox();
        body.appendChild(h('div', { class: 'grid2' }, field('Bezeichnung', title), field('Datum', date.input, null, date.el)));
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row' },
          btn('Leistungsnachweis löschen …', function () {
            SP.confirm('Leistungsnachweis löschen', '„' + x.title + '“ mit allen Punkten und Noten löschen? Schüler und mündliche Noten bleiben unverändert.', 'Löschen', function () {
              m.close(); SP.commit('Leistungsnachweis gelöscht', function () { D.deleteExam(SP.cls(), id); }, { noRender: true }); SP.render(true);
            }, true);
          }, 'danger'),
          h('span', { class: 'spacer' }), btn('Abbrechen', function () { m.close(); }),
          btn('Speichern', function () { var f = { title: title.value, date: date.get() }; if (SP.tryCommit(err, 'Gespeichert', function () { D.renameExam(SP.cls(), id, f); })) { m.close(); } }, 'primary')));
      }
    });
  }

  // ------------------------------------------------------------------ Dateien
  function fileName(c, x, start, ext) { return (start + '-' + c.name + '-' + x.title + '-' + x.date).replace(/[^A-Za-z0-9ÄÖÜäöüß.\-]+/g, '-').replace(/\.?-+/g, '-') + ext; }
  function save(text, name, mime, title) {
    SP.B.saveText(text, name, mime, function (e, saved) {
      if (e === 'cancel') { SP.toast('Speichern abgebrochen', false); return; }
      if (e) { SP.alert('Die Datei wurde nicht gespeichert: ' + e); return; }
      SP.toast(title + ': ' + saved, false);
    });
  }
  function exportCsv() {
    SP.confirm('Als CSV-Datei exportieren', 'Die Datei enthält Namen, Punkte und Noten unverschlüsselt. Speichere sie nur an einem geschützten Ort und lösche sie, wenn du sie nicht mehr brauchst.\n\nAm Laptop lässt sie sich mit Excel bearbeiten und wieder speichern (Dateityp „CSV UTF-8“). Summen und Noten berechnet die App beim Import neu.', 'Speicherort wählen', function () {
      var c = SP.cls(), x = exam();
      save('\uFEFF' + D.examToCSV(c, x), fileName(c, x, 'Leistungsnachweis', '.csv'), 'text/csv', 'CSV gespeichert');
    });
  }
  function importCsv() {
    SP.B.pickCsv(function (e, data) {
      if (e) { if (e !== 'cancel') { SP.alert('Die Datei konnte nicht gelesen werden: ' + e); } return; }
      var f = SP.pickedFile(data);
      if (f.bytes[0] === 0x50 && f.bytes[1] === 0x4B) { SP.alert('„' + f.name + '“ ist eine Excel-Arbeitsmappe. Bitte in Excel „Speichern unter“ mit dem Dateityp „CSV UTF-8 (durch Trennzeichen getrennt)“ wählen und diese Datei importieren.', 'Keine CSV-Datei'); return; }
      var text = SP.decodeText(f.bytes, 'utf-8');
      if (text === null) { text = SP.decodeText(f.bytes, 'windows-1252'); }
      importPreview(D.parseExamCSV(text, SP.cls()), f.name);
    });
  }
  function importPreview(p, name) {
    var c = SP.cls(), x = exam();
    function list(cls, title, items) { return items.length ? h('div', { class: cls }, h('b', null, title), h('ul', null, items.map(function (t) { return h('li', null, t); }))) : null; }
    SP.modal({
      title: 'CSV-Import: ' + name,
      build: function (body, m) {
        if (p.errors.length) {
          body.appendChild(h('p', null, 'Die Datei wurde nicht übernommen. Bitte korrigieren und erneut importieren:'));
          body.appendChild(list('err', p.errors.length + (p.errors.length === 1 ? ' Fehler' : ' Fehler gefunden'), p.errors));
          var w = list('box', 'Hinweise', p.warnings);
          if (w) { body.appendChild(w); }
          body.appendChild(h('div', { class: 'row end' }, btn('Schließen', function () { m.close(); }, 'primary')));
          return;
        }
        var n = 0;
        p.main.rows.concat(p.makeup.rows).forEach(function (r) { r.points.forEach(function (v) { if (v !== null) { n++; } }); });
        body.appendChild(h('div', { class: 'info' }, '✓ Format und Werte sind in Ordnung.'));
        body.appendChild(h('p', null, h('b', null, p.title), ' vom ' + D.fmtLong(p.date) + ': ' + p.main.tasks.length + ' Aufgaben, maximal ' + D.fmtPoints(p.main.total) + ' BE, ' + p.main.rows.length + ' Schüler in der Hauptliste, ' + p.makeup.rows.length + ' in der Nachschrift, ' + n + ' Punktwerte, Notenschlüssel ' + (p.main.bounds ? 'manuell angepasst' : 'automatisch') + '.'));
        var warn = list('box', 'Hinweise', p.warnings), err = errBox();
        if (warn) { body.appendChild(warn); }
        body.appendChild(err);
        function apply(id, label) {
          var nid = null;
          if (SP.tryCommit(err, label, function () { nid = D.applyExamImport(SP.cls(), id, p).id; }, { noRender: true })) { ses.exam[c.id] = nid; m.close(); SP.render(true); }
        }
        if (x) { body.appendChild(h('p', { class: 'small muted' }, '„Ersetzen“ überschreibt alle Aufgaben, Punkte und Grenzen von „' + x.title + '“ vom ' + D.fmtLong(x.date) + '.')); }
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }),
          btn('Als neuen Leistungsnachweis anlegen', function () { apply(null, 'Leistungsnachweis importiert'); }, x ? '' : 'primary'),
          x ? btn('„' + x.title + '“ ersetzen', function () { apply(x.id, 'Leistungsnachweis ersetzt'); }, 'primary') : null));
      }
    });
  }

  /** Bildschirmfüllende Punkteverteilung ohne Schülernamen, Aufbau wie die Punkteverteilung-*.html-Dateien. */
  function showKey() {
    var c = SP.cls(), x = exam(), part = D.examPart(x, false), st = D.examStats(c, x, false);
    SP.modal({
      title: x.title + ' · ' + c.name, cls: 'full',
      build: function (body) {
        body.appendChild(h('div', { class: 'xshow' },
          h('div', { class: 'sh' }, h('h1', null, 'Punkteverteilung'), h('p', null, 'Maximal ' + D.fmtPoints(part.total) + ' Punkte')),
          h('table', null, h('thead', null, h('tr', null, h('th', null, 'Note'), h('th', null, 'Punkte'))),
            h('tbody', null, D.gradeRanges(part.bounds, part.total).map(function (r) { return h('tr', null, h('th', null, String(r.grade)), h('td', null, D.rangeText(r))); }))),
          h('div', { class: 'av' }, 'Notendurchschnitt: ', h('b', null, avg(st.avgGrade)))));
        body.appendChild(h('div', { class: 'row end' },
          st.open ? h('span', { class: 'muted small' }, st.open + ' Schüler mit unvollständigen Punkten sind nicht im Durchschnitt enthalten.') : null, h('span', { class: 'spacer' }),
          btn('Als HTML-Datei speichern …', function () { save(D.examKeyHTML(c, x), fileName(c, x, 'Punkteverteilung', '.html'), 'text/html', 'Punkteverteilung gespeichert'); }, 'primary')));
      }
    });
  }

  SP.views.exam = { build: build, update: update };
})();
