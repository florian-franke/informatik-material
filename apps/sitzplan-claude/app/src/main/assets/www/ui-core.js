/* Sitzplan Claude – Oberflächen-Kern: Zustand, Speichern, Rückgängig, Dialoge, Kopfzeile. */
(function () {
  'use strict';
  var D = window.Domain, B = window.SPBridge;
  var SP = window.SP = {};
  SP.D = D; SP.B = B;

  // ------------------------------------------------------------------ Laufzeitzustand
  SP.S = null;           // fachlicher Datenbestand (wird verschlüsselt gespeichert)
  SP.json = '';          // zuletzt übernommener Stand als JSON
  var ses = SP.ses = {
    classId: null, view: 'plan', mode: 'lesson', today: D.todayISO(),
    entry: {}, undo: [], saving: false, pending: false, saveSeq: 0, savedSeq: 0, saveError: null,
    zoom: {}, listMonth: 'all', showArchived: false
  };

  // ------------------------------------------------------------------ DOM-Hilfen
  function append(el, c) {
    if (c === null || c === undefined || c === false) { return; }
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    if (typeof c === 'string' || typeof c === 'number') { el.appendChild(document.createTextNode(String(c))); return; }
    el.appendChild(c);
  }
  function h(tag, a) {
    var el = document.createElement(tag);
    if (a) {
      Object.keys(a).forEach(function (k) {
        var v = a[k];
        if (v === null || v === undefined || v === false) { return; }
        if (k === 'class') { el.className = v; }
        else if (k === 'text') { el.textContent = v; }
        else if (k === 'html') { el.innerHTML = v; }
        else if (k.slice(0, 2) === 'on') { el.addEventListener(k.slice(2), v); }
        else if (k === 'value') { el.value = v; }
        else if (k === 'checked') { el.checked = !!v; }
        else if (k === 'disabled') { el.disabled = !!v; }
        else { el.setAttribute(k, v === true ? '' : v); }
      });
    }
    for (var i = 2; i < arguments.length; i++) { append(el, arguments[i]); }
    return el;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  /** Schützt vor doppelter Auslösung desselben Bedienereignisses (z. B. Geister-Klick). */
  function tap(fn) {
    var last = 0;
    return function (e) {
      var t = Date.now();
      if (t - last < 320) { return; }
      last = t;
      fn(e);
    };
  }
  function btn(label, onClick, cls, attrs) {
    var a = Object.assign({ class: 'btn ' + (cls || ''), type: 'button', onclick: tap(onClick) }, attrs || {});
    return h('button', a, label);
  }
  var fieldSeq = 0;
  /** Eingabefeld mit dauerhaft sichtbarer, verknüpfter Beschriftung. */
  /** Beschriftetes Feld; „shown“ ersetzt optional das angezeigte Element (z. B. Datumsfeld mit Kalender), die Beschriftung bleibt mit „input“ verknüpft. */
  function field(label, input, extra, shown) {
    var id = input.id || ('f' + (++fieldSeq));
    input.id = id;
    return h('div', { class: 'field' }, h('label', { for: id }, label), shown || input, extra || null);
  }
  function textarea(value, max) {
    var ta = h('textarea', { maxlength: String(max || D.NOTE_TEXT_MAX) });
    ta.value = value || '';
    var cnt = h('div', { class: 'count' });
    function upd() { cnt.textContent = ta.value.length + ' / ' + (max || D.NOTE_TEXT_MAX) + ' Zeichen'; }
    ta.addEventListener('input', upd);
    upd();
    return { el: ta, count: cnt };
  }
  /** Nach einer Touch-Geste, die einen Dialog öffnet, liefert Android noch einen „click“ an derselben Stelle.
   *  Für kurze Zeit werden deshalb alle Klicks verworfen, damit keine Schaltfläche im neuen Dialog auslöst. */
  var swallowUntil = 0;
  SP.swallowClicks = function (ms) { swallowUntil = Date.now() + (ms || 450); };
  document.addEventListener('click', function (e) {
    if (Date.now() < swallowUntil) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  /**
   * Datumsfeld im Format TT.MM.JJJJ mit Kalender-Schaltfläche. Über der Schaltfläche liegt ein unsichtbares
   * natives Datumsfeld: Antippen öffnet unter Android direkt das System-Datumsmenü (wie bei der Noteneingabe).
   * get() liefert den internen Datumswert oder – bei ungültiger Eingabe – den eingegebenen Text (die Fachlogik meldet den Fehler).
   */
  function dateInput(iso, label) {
    var txt = h('input', { type: 'text', maxlength: '10', autocomplete: 'off', placeholder: 'TT.MM.JJJJ', value: iso ? D.fmtLong(iso) : '' });
    var pick = h('input', { type: 'date', class: 'dpick', tabindex: '-1', 'aria-label': (label || 'Datum') + ' im Kalender wählen' });
    function cur() { return D.parseDE(txt.value); }
    function sync() { var v = cur(); pick.value = v || iso || D.todayISO(); }
    pick.addEventListener('pointerdown', sync);
    pick.addEventListener('focus', sync);
    pick.addEventListener('click', function () { sync(); try { if (pick.showPicker) { pick.showPicker(); } } catch (e) { /* Android öffnet den Dialog selbst */ } });
    pick.addEventListener('change', function () { if (pick.value) { txt.value = D.fmtLong(pick.value); txt.dispatchEvent(new Event('input')); } });
    var el = h('div', { class: 'dateinput' }, txt, h('span', { class: 'dcal' }, h('span', { 'aria-hidden': 'true' }, '📅 Kalender'), pick));
    return { el: el, input: txt, get: function () { var v = cur(); return v || D.trim(txt.value); } };
  }
  SP.h = h; SP.esc = esc; SP.tap = tap; SP.btn = btn; SP.field = field; SP.textarea = textarea; SP.dateInput = dateInput;
  SP.sym = function (s) { return s === '-' ? '−' : s; };
  SP.symClass = function (s) { return s === '+' ? 'sp' : s === 'o' ? 'sn' : 'sm'; };

  // ------------------------------------------------------------------ Zugriff
  SP.cls = function () { return SP.S ? D.classById(SP.S, ses.classId) : null; };
  SP.letter = function (v) { return D.letterOf(SP.S.settings, v); };
  /** Aktives Eintragsdatum: manuelle Wahl der laufenden Sitzung, sonst heute bzw. letzter Unterrichtstag. */
  SP.entryDate = function () {
    var cls = SP.cls();
    if (!cls) { return null; }
    var e = ses.entry[cls.id];
    if (e && e.manual && e.day === ses.today && D.lessonByDate(cls, e.date)) { return e.date; }
    return D.defaultEntryDate(cls, ses.today);
  };
  SP.setManualEntry = function (date) {
    var cls = SP.cls();
    if (!cls) { return; }
    if (date === null) { delete ses.entry[cls.id]; } else { ses.entry[cls.id] = { date: date, manual: true, day: ses.today }; }
    SP.render();
  };
  SP.openClass = function (id) {
    ses.entry = {}; // Klassenwechsel beendet manuelle Datumswahl
    ses.classId = id;
    SP.commit(null, function () { SP.S.ui.lastClassId = id; }, { noUndo: true, silent: true });
    if (SP.resetPlanView) { SP.resetPlanView(); }
    SP.render();
  };

  // ------------------------------------------------------------------ Übernehmen & Speichern
  /**
   * Führt eine fachliche Änderung atomar aus: Bei einem Fehler wird der vorherige Stand vollständig wiederhergestellt.
   * Danach wird verschlüsselt gespeichert; die Anzeige „gespeichert“ erscheint erst nach Bestätigung der nativen Seite.
   */
  SP.commit = function (label, fn, opts) {
    opts = opts || {};
    var prev = SP.json, res;
    try { res = fn(); }
    catch (e) {
      // Atomar: teilweise ausgeführte Änderungen verwerfen. Objekte immer per ID neu holen, nie zwischenspeichern.
      SP.S = JSON.parse(prev);
      SP.render();
      var msg = e && e.message ? e.message : String(e);
      if (opts.onError) { opts.onError(msg); } else { SP.alert(msg); }
      return undefined;
    }
    var next = JSON.stringify(SP.S);
    if (next === prev) { if (!opts.noRender) { SP.render(); } return res; }
    SP.json = next;
    if (!opts.noUndo) {
      ses.undo.push({ label: label || 'Änderung', json: prev });
      var total = 0;
      for (var i = ses.undo.length - 1; i >= 0; i--) {
        total += ses.undo[i].json.length;
        if (ses.undo.length - i > 25 || total > 60000000) { ses.undo.splice(0, i + 1); break; }
      }
    }
    SP.persist();
    if (!opts.noRender) { SP.render(); }
    if (label && !opts.silent) { SP.toast(label, !opts.noUndo); }
    return res;
  };
  SP.persist = function () {
    ses.saveSeq++;
    if (ses.saving) { ses.pending = true; SP.updateSave(); return; }
    doSave();
  };
  function doSave() {
    var seq = ses.saveSeq, json = SP.json;
    ses.saving = true; ses.pending = false;
    SP.updateSave();
    B.save(json, function (err) {
      ses.saving = false;
      if (err) { ses.saveError = err; }
      else { ses.saveError = null; ses.savedSeq = seq; }
      if (!err && (ses.pending || ses.savedSeq !== ses.saveSeq)) { doSave(); return; }
      SP.updateSave();
      if (err) {
        SP.alert('Speichern fehlgeschlagen: ' + err + '\nDie letzte Änderung ist NICHT gespeichert.', 'Nicht gespeichert', [
          { label: 'Erneut speichern', primary: true, fn: function () { SP.persist(); } }
        ]);
      }
    });
  }
  SP.saveText = function () {
    if (ses.saveError) { return { cls: 'err', text: '⚠ Nicht gespeichert' }; }
    if (ses.saving || ses.pending || ses.savedSeq !== ses.saveSeq) { return { cls: 'busy', text: 'Speichert …' }; }
    return { cls: 'ok', text: '✓ Gespeichert' };
  };
  SP.updateSave = function () {
    var t = SP.saveText();
    ['savestate', 'savestate2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.className = 'savestate ' + t.cls; el.textContent = t.text; }
    });
    var ts = document.querySelector('#toast .st');
    if (ts) { ts.className = 'st ' + t.cls; ts.textContent = t.cls === 'ok' ? 'gespeichert ✓' : t.cls === 'busy' ? 'speichert …' : 'nicht gespeichert!'; }
  };
  SP.undo = function () {
    var u = ses.undo.pop();
    if (!u) { return; }
    SP.S = JSON.parse(u.json);
    SP.json = u.json;
    SP.persist();
    SP.render();
    SP.toast('Rückgängig: ' + u.label, false);
  };

  // ------------------------------------------------------------------ Hinweis-Leiste
  var toastTimer = null;
  SP.toast = function (msg, undoable) {
    var t = document.getElementById('toast');
    t.innerHTML = '';
    t.appendChild(h('span', { class: 'msg' }, msg));
    t.appendChild(h('span', { class: 'st' }));
    if (undoable) { t.appendChild(btn('Rückgängig', function () { hideToast(); SP.undo(); })); }
    t.classList.remove('hidden');
    SP.updateSave();
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, undoable ? 6500 : 3500);
  };
  SP.hideToast = hideToast;
  function hideToast() { var t = document.getElementById('toast'); if (t) { t.classList.add('hidden'); } }

  // ------------------------------------------------------------------ Dialoge
  var modals = SP.modals = [];
  /** o: {title, build(body, m), cls, live, onClose} – live-Dialoge werden nach jeder Änderung neu aufgebaut. */
  SP.modal = function (o) {
    var back = h('div', { class: 'modal-back' });
    var title = h('h2', null, o.title || '');
    var box = h('div', { class: 'modal ' + (o.cls || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': o.title || 'Dialog' });
    var body = h('div', { class: 'modal-body' });
    var m = {
      o: o, body: body, box: box, state: o.state || {},
      close: function () {
        var i = modals.indexOf(m);
        if (i >= 0) { modals.splice(i, 1); }
        if (back.parentNode) { back.parentNode.removeChild(back); }
        if (o.onClose) { o.onClose(); }
      },
      rebuild: function () {
        var st = body.scrollTop;
        body.innerHTML = '';
        o.build(body, m);
        body.scrollTop = st;
      },
      setTitle: function (t) { title.textContent = t; box.setAttribute('aria-label', t); }
    };
    box.appendChild(h('div', { class: 'modal-head' }, title, h('button', { class: 'x', type: 'button', 'aria-label': 'Schließen', onclick: tap(function () { m.close(); }) }, '×')));
    box.appendChild(body);
    back.appendChild(box);
    // Hintergrund schließt nur, wenn die Berührung nach dem Öffnen auf dem Hintergrund begonnen hat.
    // So schließt der nachgelagerte Android-Klick des öffnenden Antippens das Fenster nicht sofort wieder.
    var downOnBack = false;
    back.addEventListener('pointerdown', function (e) { downOnBack = e.target === back; });
    back.addEventListener('click', function (e) { if (e.target === back && downOnBack) { m.close(); } downOnBack = false; });
    document.getElementById('overlays').appendChild(back);
    modals.push(m);
    m.rebuild();
    // Läuft gerade die Klicksperre nach einem Antippen, gilt sie ab dem fertigen Aufbau (langsame Geräte)
    if (Date.now() < swallowUntil) { SP.swallowClicks(); }
    return m;
  };
  SP.refreshModals = function () { modals.slice().forEach(function (m) { if (m.o.live && modals.indexOf(m) >= 0) { m.rebuild(); } }); };
  SP.closeAllModals = function () { modals.slice().forEach(function (m) { m.close(); }); };

  SP.alert = function (msg, title, extra) {
    SP.modal({
      title: title || 'Hinweis', cls: 'narrow',
      build: function (body, m) {
        body.appendChild(h('p', { class: 'pre' }, msg));
        var r = h('div', { class: 'row end' });
        (extra || []).forEach(function (b) { r.appendChild(btn(b.label, function () { m.close(); b.fn(); }, b.primary ? 'primary' : '')); });
        r.appendChild(btn('OK', function () { m.close(); }, extra && extra.length ? '' : 'primary'));
        body.appendChild(r);
      }
    });
  };
  SP.confirm = function (title, msg, okLabel, onOk, danger) {
    SP.modal({
      title: title, cls: 'narrow',
      build: function (body, m) {
        body.appendChild(h('p', { class: 'pre' }, msg));
        body.appendChild(h('div', { class: 'row end' },
          btn('Abbrechen', function () { m.close(); }),
          btn(okLabel, function () { m.close(); onOk(); }, danger ? 'danger solid' : 'primary')));
      }
    });
  };
  /** Einzeiliges Eingabefeld mit Beschriftung. onOk(value) darf werfen – die Meldung erscheint im Dialog. */
  SP.prompt = function (title, label, value, okLabel, onOk, maxLen) {
    SP.modal({
      title: title, cls: 'narrow',
      build: function (body, m) {
        var inp = h('input', { type: 'text', maxlength: String(maxLen || 100), autocomplete: 'off' });
        inp.value = value || '';
        var err = h('div', { class: 'err hidden' });
        function ok() {
          try { onOk(inp.value); m.close(); }
          catch (e) { err.textContent = e.message; err.classList.remove('hidden'); }
        }
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { ok(); } });
        body.appendChild(field(label, inp));
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' }, btn('Abbrechen', function () { m.close(); }), btn(okLabel || 'Speichern', ok, 'primary')));
        setTimeout(function () { inp.focus(); }, 50);
      }
    });
  };
  /** Commit innerhalb eines Dialogs: Fehler werden im Dialog angezeigt statt als eigener Hinweis. */
  SP.tryCommit = function (errEl, label, fn, opts) {
    var ok = true;
    SP.commit(label, fn, Object.assign({}, opts || {}, {
      onError: function (msg) { ok = false; errEl.textContent = msg; errEl.classList.remove('hidden'); }
    }));
    return ok;
  };

  // ------------------------------------------------------------------ Kopfzeile & Ansichten
  var hdr, tabs, main;
  SP.views = {};
  function headerDateText(cls) {
    var e = SP.entryDate();
    if (!cls) { return { text: 'Heute: ' + D.fmtShort(ses.today), warn: false }; }
    if (!e) { return { text: 'Heute: ' + D.fmtShort(ses.today) + ' – kein Eintragsdatum, bitte wählen', warn: true }; }
    if (e === ses.today) { return { text: 'Heute: ' + D.fmtShort(ses.today) + ' – Eintrag für heute', warn: false }; }
    return { text: 'Heute: ' + D.fmtShort(ses.today) + ' – Eintrag für: ' + D.fmtWdShort(e), warn: true };
  }
  SP.renderHeader = function () {
    var cls = SP.cls();
    hdr.innerHTML = '';
    var compact = (ses.view === 'list' || ses.view === 'exam') && !!cls;
    var focus = ses.view === 'plan' && ses.mode === 'edit' && !!cls;
    var appEl = document.getElementById('app');
    appEl.className = compact ? 'compact' : focus ? 'focus' : '';
    var dt = headerDateText(cls);
    var clsLabel = cls ? [cls.name, cls.subject, cls.schoolYear].filter(function (x) { return x; }).join(' · ') : 'Keine Klasse';
    var undoLast = ses.undo.length ? ses.undo[ses.undo.length - 1].label : null;
    var st = SP.saveText();
    if (compact) { renderCompactHeader(cls, dt, clsLabel, undoLast, st); return; }
    hdr.appendChild(h('div', { class: 'row' },
      h('span', { class: 'brand' }, 'Sitzplan', h('small', null, 'Claude')),
      btn('Klasse: ' + clsLabel + ' ▾', function () { SP.classPicker(); }, 'accent', { 'aria-label': 'Aktive Klasse: ' + clsLabel + '. Klasse wechseln' }),
      cls ? btn(dt.text, function () { SP.entryDateDialog(); }, 'datechip' + (dt.warn ? ' warn' : ''), { 'aria-label': dt.text + '. Eintragsdatum ändern' }) : null,
      h('span', { class: 'spacer' }),
      btn('↶', function () { SP.undo(); }, '', { disabled: !undoLast, title: undoLast ? 'Rückgängig: ' + undoLast : 'Rückgängig', 'aria-label': undoLast ? 'Rückgängig: ' + undoLast : 'Rückgängig (nichts vorhanden)' }),
      h('span', { id: 'savestate', class: 'savestate ' + st.cls }, st.text),
      btn('Einstellungen', function () { SP.show('settings'); }),
      btn('Sicherung', function () { SP.backupDialog(); }),
      btn('Sperren', function () { SP.lock(); })
    ));
    tabs.innerHTML = '';
    VIEWS.forEach(function (t) {
      tabs.appendChild(h('button', { class: 'tab' + (ses.view === t[0] ? ' active' : ''), type: 'button', onclick: tap(function () { SP.show(t[0]); }) }, t[1]));
    });
  };
  var VIEWS = [['plan', 'Sitzplan'], ['list', 'Klassenliste'], ['exam', 'Leistungsnachweise', 'LNW'], ['check', 'Abhaklisten'], ['settings', 'Einstellungen']];
  /** Eine einzige schmale Zeile mit Ansichten, Klasse, Datum und den wichtigsten Schaltflächen –
   *  damit möglichst viel Klassenliste auf den Bildschirm passt. */
  function renderCompactHeader(cls, dt, clsLabel, undoLast, st) {
    tabs.innerHTML = '';
    hdr.appendChild(h('div', { class: 'row' },
      h('span', { class: 'ctabs', role: 'group', 'aria-label': 'Ansichten' }, VIEWS.map(function (t) {
        return h('button', { class: 'ctab' + (ses.view === t[0] ? ' active' : ''), type: 'button', 'aria-pressed': String(ses.view === t[0]), 'aria-label': t[1], onclick: tap(function () { SP.show(t[0]); }) }, t[2] || t[1]);
      })),
      btn(cls.name + ' ▾', function () { SP.classPicker(); }, 'accent', { 'aria-label': 'Aktive Klasse: ' + clsLabel + '. Klasse wechseln' }),
      btn(dt.text, function () { SP.entryDateDialog(); }, 'datechip' + (dt.warn ? ' warn' : ''), { 'aria-label': dt.text + '. Eintragsdatum ändern' }),
      h('span', { class: 'spacer' }),
      btn('↶', function () { SP.undo(); }, '', { disabled: !undoLast, title: undoLast ? 'Rückgängig: ' + undoLast : 'Rückgängig', 'aria-label': undoLast ? 'Rückgängig: ' + undoLast : 'Rückgängig (nichts vorhanden)' }),
      h('span', { id: 'savestate', class: 'savestate ' + st.cls }, st.text),
      btn('Sperren', function () { SP.lock(); })
    ));
  }
  SP.show = function (view) {
    ses.view = view;
    SP.render(true);
  };
  /** full = Ansicht neu aufbauen; sonst nur Inhalte aktualisieren (Zoom und Scrollpositionen bleiben). */
  SP.render = function (full) {
    if (!SP.S) { return; }
    SP.renderHeader();
    var cls = SP.cls();
    var key = ses.view + '|' + (cls ? cls.id : '') + '|' + ses.mode;
    var v = SP.views[ses.view];
    if (!cls && ses.view !== 'settings' && ses.view !== 'check') {
      main.innerHTML = '';
      main.dataset.key = '';
      main.appendChild(h('div', { class: 'welcome' },
        h('h2', null, 'Willkommen'),
        h('p', null, 'Lege zuerst eine Klasse an. Danach kannst du Schüler eintragen oder importieren und den Sitzplan einrichten.'),
        btn('Neue Klasse anlegen', function () { SP.classDialog(null); }, 'primary big')));
    } else if (full || main.dataset.key !== key || !v.update) {
      main.innerHTML = '';
      main.dataset.key = key;
      v.build(main);
    } else {
      v.update(main);
    }
    SP.refreshModals();
  };

  SP.lock = function () {
    SP.closeAllModals();
    if (ses.saving || ses.pending) {
      // erst nach abgeschlossenem Speichern sperren
      var tries = 0;
      var iv = setInterval(function () { if (!(ses.saving || ses.pending) || ++tries > 100) { clearInterval(iv); B.lock(); } }, 50);
      return;
    }
    B.lock();
  };

  // ------------------------------------------------------------------ Klassenauswahl & Eintragsdatum
  SP.classPicker = function () {
    SP.modal({
      title: 'Klasse wählen', live: true,
      build: function (body, m) {
        if (!SP.S.classes.length) { body.appendChild(h('p', { class: 'muted' }, 'Noch keine Klasse vorhanden.')); }
        SP.S.classes.forEach(function (c) {
          var label = [c.name, c.subject, c.schoolYear].filter(function (x) { return x; }).join(' · ');
          body.appendChild(h('div', { class: 'row' },
            btn((c.id === ses.classId ? '● ' : '') + label, function () { m.close(); SP.openClass(c.id); }, 'big ' + (c.id === ses.classId ? 'on' : ''), { style: 'flex:1 1 auto;justify-content:flex-start' }),
            btn('Bearbeiten', function () { SP.classDialog(c.id); })));
        });
        body.appendChild(h('div', { class: 'row', style: 'margin-top:8px' }, btn('Neue Klasse anlegen', function () { m.close(); SP.classDialog(null); }, 'primary')));
      }
    });
  };
  SP.entryDateDialog = function () {
    var cls = SP.cls();
    if (!cls) { return; }
    SP.modal({
      title: 'Eintragsdatum', live: true, cls: 'narrow',
      build: function (body, m) {
        cls = SP.cls();
        var cur = SP.entryDate();
        body.appendChild(h('p', null, 'Heute ist ' + D.WD_LONG[D.weekday(ses.today)] + ', ' + D.fmtLong(ses.today) + '. ',
          cur ? 'Einträge gehen derzeit an: ' + D.fmtWdShort(cur) + ' ' + D.fmtLong(cur).slice(6) + '.' : 'Es gibt noch keinen vergangenen Unterrichtstermin.'));
        var sel = h('select');
        var lessons = cls.lessons.slice().reverse();
        lessons.forEach(function (L) {
          var o = h('option', { value: L.date }, D.fmtWdShort(L.date) + D.fmtLong(L.date).slice(6) + (L.date > ses.today ? ' (Zukunft)' : '') + (L.extra ? ' – Zusatztermin' : ''));
          if (L.date === cur) { o.selected = true; }
          sel.appendChild(o);
        });
        if (!cur) { sel.insertBefore(h('option', { value: '', selected: true }, '– bitte wählen –'), sel.firstChild); }
        body.appendChild(field('Unterrichtstermin auswählen', sel));
        body.appendChild(h('div', { class: 'row' },
          btn('Übernehmen', function () { if (sel.value) { SP.setManualEntry(sel.value); m.close(); } }, 'primary'),
          btn('Heute / letzter Unterrichtstag', function () { SP.setManualEntry(null); m.close(); })));
        if (!D.lessonByDate(cls, ses.today)) {
          body.appendChild(h('div', { class: 'box' },
            h('p', { class: 'small' }, 'Heute ist kein Unterrichtstermin. Für eine Vertretung oder Sonderstunde kann ein Sondertermin angelegt werden.'),
            btn('Sondertermin für heute anlegen', function () {
              SP.commit('Sondertermin ' + D.fmtShort(ses.today) + ' angelegt', function () { D.addExtraLesson(SP.cls(), ses.today); });
              SP.setManualEntry(ses.today);
              m.close();
            })));
        }
      }
    });
  };

  // ------------------------------------------------------------------ Start
  function dayWatch() {
    var t = D.todayISO();
    if (t !== ses.today) { ses.today = t; ses.entry = {}; SP.render(); }
  }
  SP.onBack = function () {
    if (modals.length) { modals[modals.length - 1].close(); return true; }
    if (ses.view !== 'plan') { SP.show('plan'); return true; }
    return false;
  };
  window.SPApp = { onBack: function () { return SP.onBack(); } };

  SP.start = function () {
    var app = document.getElementById('app');
    if (B.dev) { app.appendChild(h('div', { class: 'devbanner' }, 'Browser-Testmodus: keine Verschlüsselung, nur zur Entwicklung')); }
    hdr = h('header', { class: 'hdr' });
    tabs = h('nav', { class: 'tabs', 'aria-label': 'Ansichten' });
    main = h('main', { class: 'main' });
    app.appendChild(hdr); app.appendChild(tabs); app.appendChild(main);
    var raw = '';
    try { raw = B.load() || ''; } catch (e) {
      // Nichts überschreiben: der gespeicherte Bestand bleibt unverändert liegen
      main.appendChild(h('div', { class: 'welcome' }, h('h2', null, 'Gespeicherte Daten nicht lesbar'), h('p', null, e.message + ' – Es wurde nichts verändert oder überschrieben. Bitte sperren und erneut entsperren.'), btn('Sperren', function () { B.lock(); }, 'primary')));
      return;
    }
    var data;
    if (!raw) { data = D.emptyState(); }
    else {
      try {
        data = D.migrate(JSON.parse(raw));
        var errs = D.validateState(data);
        if (errs.length) { SP.alert('Der Datenbestand enthält Unstimmigkeiten:\n• ' + errs.slice(0, 10).join('\n• '), 'Prüfung des Datenbestands'); }
      } catch (e2) {
        main.appendChild(h('div', { class: 'welcome' }, h('h2', null, 'Datenbestand nicht lesbar'), h('p', null, e2.message)));
        return;
      }
    }
    SP.S = data;
    SP.json = JSON.stringify(data);
    if (!raw || raw !== SP.json) { SP.persist(); }
    ses.classId = data.ui.lastClassId && D.classById(data, data.ui.lastClassId) ? data.ui.lastClassId : (data.classes[0] ? data.classes[0].id : null);
    SP.render(true);
    setInterval(dayWatch, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { dayWatch(); } });
    window.addEventListener('resize', function () { if (SP.onResize) { SP.onResize(); } });
  };
})();
