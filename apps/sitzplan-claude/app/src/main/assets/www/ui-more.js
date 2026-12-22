/* Sitzplan Claude – Abhaklisten, Einstellungen, Klassen, Sicherung. */
(function () {
  'use strict';
  var SP = window.SP, D = SP.D, h = SP.h, btn = SP.btn, tap = SP.tap, field = SP.field, ses = SP.ses;

  // ------------------------------------------------------------------ Abhaklisten
  var cdom = null;
  function selList() { var cl = SP.S.checklists; return cl.selectedId ? D.listById(SP.S, cl.selectedId) : null; }
  function buildCheck(root) {
    var cl = SP.S.checklists;
    var l = selList();
    var sel = h('select', { 'aria-label': 'Abhakliste auswählen', onchange: function () {
      var id = sel.value;
      SP.commit(null, function () { SP.S.checklists.selectedId = id || null; }, { noUndo: true, silent: true, noRender: true });
      SP.render(true);
    } });
    if (!cl.lists.length) { sel.appendChild(h('option', { value: '' }, 'Keine Abhakliste vorhanden')); }
    cl.lists.slice().reverse().forEach(function (x) {
      var p = D.checkProgress(x);
      sel.appendChild(h('option', { value: x.id, selected: l && x.id === l.id }, optLabel(x, p)));
    });
    var tb = h('div', { class: 'toolbar' }, h('div', { class: 'row' }, sel,
      l ? btn('Umbenennen', function () { var id = l.id; SP.prompt('Liste umbenennen', 'Bezeichnung', l.name, 'Umbenennen', function (v) { SP.orThrow('Liste umbenannt', function () { D.renameChecklist(SP.S, id, v); }); SP.render(true); }, D.LIST_NAME_MAX); }) : null,
      l ? btn('Neue leere Kopie', function () { var id = l.id; SP.prompt('Neue leere Kopie', 'Bezeichnung der neuen Liste', l.name + ' (neu)', 'Kopie anlegen', function (v) { SP.orThrow('Leere Kopie angelegt', function () { D.checklistEmptyCopy(SP.S, id, v); }); SP.render(true); }, D.LIST_NAME_MAX); }) : null,
      l ? btn('Liste löschen', function () { var id = l.id; SP.confirm('Liste löschen', 'Die Abhakliste „' + l.name + '“ mit allen Häkchen und Notizen löschen? Klassen und andere Listen bleiben unverändert.', 'Löschen', function () { SP.commit('Liste gelöscht', function () { D.deleteChecklist(SP.S, id); }); SP.render(true); }, true); }, 'danger') : null,
      SP.cls() ? btn('Aus aktueller Klasse kopieren', function () {
        SP.prompt('Als Abhakliste kopieren', 'Bezeichnung der Liste', 'Abhakliste ' + SP.cls().name + ' ' + D.fmtShort(ses.today), 'Kopieren', function (v) { SP.orThrow('Abhakliste angelegt', function () { D.checklistFromClass(SP.S, SP.cls(), v); }); SP.render(true); }, D.LIST_NAME_MAX);
      }, 'primary') : null));
    root.appendChild(tb);
    if (!l) {
      root.appendChild(h('div', { class: 'welcome' }, h('h2', null, 'Abhaklisten'),
        h('p', null, 'Für Rückläufer, eingesammelte Unterschriften oder Anwesenheit am Wandertag: Die Namen der aktiven Klasse werden als eigenständige Liste kopiert – ohne Noten, Notizen, Krankdaten oder Sitzplätze.')));
      cdom = null;
      return;
    }
    var prog = h('div', { class: 'progress', 'aria-live': 'polite' });
    root.appendChild(h('div', { class: 'legend' }, prog, 'Quelle: ' + (l.source || '–') + ' · angelegt ' + D.fmtStamp(l.createdAt) + ' · Häkchen antippen speichert sofort.'));
    var list = h('div', { class: 'cl-list' });
    root.appendChild(list);
    cdom = { list: list, prog: prog, listId: l.id, sel: sel };
    l.entries.forEach(function (e) { list.appendChild(checkRow(l.id, e)); });
    updateProgress();
  }
  function checkRow(listId, e) {
    var row = h('div', { class: 'crow' + (e.checked ? ' on' : ''), 'data-e': e.id });
    row.appendChild(h('span', { class: 'no' }, String(e.no)));
    row.appendChild(h('button', { class: 'cb', type: 'button', role: 'checkbox', 'aria-checked': String(e.checked), 'aria-label': e.name + ' abhaken', onclick: tap(function () {
      var eid = e.id;
      SP.commit('Häkchen geändert', function () { D.toggleCheck(SP.S, listId, eid); }, { noRender: true, silent: true });
      refreshRow(eid);
      SP.toast(D.byId(D.listById(SP.S, listId).entries, eid).checked ? 'Abgehakt: ' + e.name : 'Häkchen entfernt: ' + e.name, true);
    }) }, e.checked ? '✓' : ''));
    row.appendChild(h('div', { class: 'nm' }, h('b', null, e.name), e.text ? h('div', { class: 't' }, '✎ ' + e.text) : null));
    row.appendChild(btn(e.text ? 'Notiz ändern' : 'Notiz', function () { checkNoteDialog(listId, e.id); }));
    return row;
  }
  /** Nur die betroffene Zeile ersetzen – die Scrollposition bleibt erhalten. */
  function refreshRow(eid) {
    if (!cdom) { return; }
    var l = D.listById(SP.S, cdom.listId);
    if (!l) { SP.render(true); return; }
    var e = D.byId(l.entries, eid);
    var old = cdom.list.querySelector('[data-e="' + eid + '"]');
    if (old && e) { old.parentNode.replaceChild(checkRow(l.id, e), old); }
    updateProgress();
    SP.renderHeader();
  }
  function optLabel(x, p) { return x.name + ' · ' + (x.source || 'ohne Quelle') + ' · ' + p.checked + '/' + p.total; }
  function updateProgress() {
    if (!cdom) { return; }
    var l = D.listById(SP.S, cdom.listId);
    if (!l) { return; }
    var p = D.checkProgress(l);
    cdom.prog.textContent = p.checked + ' von ' + p.total + ' abgehakt';
    var o = cdom.sel && cdom.sel.options[cdom.sel.selectedIndex];
    if (o && o.value === l.id) { o.textContent = optLabel(l, p); }
  }
  function updateCheck(root) {
    // Nach Rückgängig o. Ä.: Zeilen neu aufbauen, Scrollposition behalten
    if (!cdom || !selList() || selList().id !== cdom.listId) { root.innerHTML = ''; buildCheck(root); return; }
    var st = cdom.list.scrollTop;
    var l = selList();
    cdom.list.innerHTML = '';
    l.entries.forEach(function (e) { cdom.list.appendChild(checkRow(l.id, e)); });
    cdom.list.scrollTop = st;
    updateProgress();
  }
  function checkNoteDialog(listId, eid) {
    var l = D.listById(SP.S, listId), e = D.byId(l.entries, eid);
    SP.modal({
      title: 'Notiz: ' + e.name,
      build: function (body, m) {
        var ta = SP.textarea(e.text, D.NOTE_TEXT_MAX);
        body.appendChild(field('Notiz (mehrzeilig, leeren entfernt nur die Notiz)', ta.el, ta.count));
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        body.appendChild(h('div', { class: 'row end' },
          e.text ? btn('Notiz entfernen', function () { if (SP.tryCommit(err, 'Notiz entfernt', function () { D.setCheckText(SP.S, listId, eid, ''); }, { noRender: true })) { m.close(); refreshRow(eid); } }, 'danger') : null,
          btn('Abbrechen', function () { m.close(); }),
          btn('Notiz speichern', function () { var v = ta.el.value; if (SP.tryCommit(err, 'Notiz gespeichert', function () { D.setCheckText(SP.S, listId, eid, v); }, { noRender: true })) { m.close(); refreshRow(eid); } }, 'primary')));
      }
    });
  }
  SP.views.check = { build: buildCheck, update: updateCheck };

  // ------------------------------------------------------------------ Einstellungen
  function buildSettings(root) {
    var page = h('div', { class: 'page' });
    root.appendChild(page);
    var set = SP.S.settings;
    // Notenbuchstaben
    var inputs = [];
    var lerr = h('div', { class: 'err hidden' });
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Notenbuchstaben im Sitzplan'),
      h('p', { class: 'small muted' }, 'Im Sitzplan erscheinen Noten nur als Buchstaben. Intern wird immer die Notenzahl gespeichert; eine Änderung betrifft nur die Anzeige. „o“ ist für das neutrale Symbol reserviert.'),
      h('div', { class: 'letters' }, [1, 2, 3, 4, 5, 6].map(function (v) {
        var inp = h('input', { type: 'text', maxlength: '1', value: set.gradeLetters[v - 1], autocapitalize: 'off', autocomplete: 'off' });
        inputs.push(inp);
        return field('Note ' + v, inp);
      })),
      lerr,
      h('div', { class: 'row' }, btn('Buchstaben speichern', function () {
        var vals = inputs.map(function (i) { return i.value; });
        lerr.classList.add('hidden');
        SP.tryCommit(lerr, 'Notenbuchstaben gespeichert', function () { SP.S.settings.gradeLetters = D.checkLetters(vals); });
      }, 'primary'), btn('Standard (z y x w v u)', function () { SP.commit('Notenbuchstaben zurückgesetzt', function () { SP.S.settings.gradeLetters = D.DEFAULT_LETTERS.slice(); }); SP.render(true); }))));
    // Vorschläge
    function toggle(key, label) {
      var cb = h('input', { type: 'checkbox', checked: set[key], onchange: function () { var v = cb.checked; SP.commit('Einstellung gespeichert', function () { SP.S.settings[key] = v; }, { noRender: true }); } });
      return h('label', { class: 'check' }, cb, label);
    }
    var tbody = h('tbody');
    var sels = {};
    D.COMBOS.forEach(function (k) {
      var p = k.split(',').map(Number), combo = [];
      for (var i = 0; i < p[0]; i++) { combo.push('+'); }
      for (i = 0; i < p[1]; i++) { combo.push('o'); }
      for (i = 0; i < p[2]; i++) { combo.push('−'); }
      var cur = set.rules[k] || [];
      var a = h('select', { 'aria-label': 'Erster Vorschlag für ' + combo.join(' ') }), b = h('select', { 'aria-label': 'Zweiter Vorschlag für ' + combo.join(' ') });
      a.appendChild(h('option', { value: '' }, 'kein Vorschlag'));
      b.appendChild(h('option', { value: '' }, '– (nur eine Note)'));
      [1, 2, 3, 4, 5, 6].forEach(function (v) {
        a.appendChild(h('option', { value: String(v), selected: cur[0] === v }, 'Note ' + v));
        b.appendChild(h('option', { value: String(v), selected: cur[1] === v }, 'oder Note ' + v));
      });
      sels[k] = [a, b];
      tbody.appendChild(h('tr', null, h('td', { class: 'combo' }, combo.join(' ')), h('td', null, a, b)));
    });
    var rerr = h('div', { class: 'err hidden' });
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Notenvorschläge'),
      toggle('suggestEnabled', 'Notenvorschläge verwenden'),
      toggle('suggestAfterNote', 'Nach neuer Notiz automatisch anzeigen'),
      toggle('suggestOnRetap', 'Beim erneuten Antippen wieder anzeigen'),
      h('p', { class: 'small muted' }, 'Gezählt werden die letzten drei Notizen des offenen Durchgangs; die Reihenfolge innerhalb dieser drei ist egal. Vorschläge sind unverbindlich, eine Note wird nie automatisch vergeben. Regeländerungen wirken auf neue Vorschläge, nicht auf vergebene Noten.'),
      h('table', { class: 'rules' }, h('thead', null, h('tr', null, h('th', null, 'Kombination'), h('th', null, 'Vorschlag (Notenzahlen)'))), tbody),
      rerr,
      h('div', { class: 'row' }, btn('Regeln speichern', function () {
        var rules = {};
        D.COMBOS.forEach(function (k) { var v = []; var a = sels[k][0].value, b = sels[k][1].value; if (a) { v.push(parseInt(a, 10)); if (b) { v.push(parseInt(b, 10)); } } rules[k] = v; });
        rerr.classList.add('hidden');
        SP.tryCommit(rerr, 'Vorschlagsregeln gespeichert', function () { SP.S.settings.rules = D.checkRules(rules); });
      }, 'primary'), btn('Standardregeln wiederherstellen …', function () {
        SP.confirm('Standardregeln', 'Alle zehn Vorschlagsregeln auf den Auslieferungszustand zurücksetzen? Vergebene Noten bleiben unverändert.', 'Wiederherstellen', function () {
          SP.commit('Standardregeln wiederhergestellt', function () { SP.S.settings.rules = D.clone(D.DEFAULT_RULES); }); SP.render(true);
        });
      }))));
    // Sitzplan
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Sitzplan'),
      toggle('restoreLastZoom', 'Beim Öffnen die letzte Zoomposition statt des gesamten Sitzplans zeigen (Standard: aus)'),
      SP.cls() ? h('div', { class: 'row' }, btn('Sitzplan-Einstellungen (aktuelle Klasse) …', function () { SP.rasterDialog(); }), btn('Raumvorlagen verwalten …', function () { SP.templateManager(); })) : null));
    // Klassen
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Klassen'),
      SP.S.classes.map(function (c) {
        return h('div', { class: 'row' }, h('span', { style: 'flex:1 1 auto;margin:4px' }, [c.name, c.subject, c.schoolYear].filter(function (x) { return x; }).join(' · ') + ' – ' + c.students.filter(function (s) { return !s.archived; }).length + ' Schüler, ' + c.plans.length + ' Plan/Pläne'),
          btn('Bearbeiten', function () { SP.classDialog(c.id); }));
      }),
      h('div', { class: 'row' }, btn('Neue Klasse anlegen', function () { SP.classDialog(null); }, 'primary'))));
    // Sicherheit & Sicherung
    var info = SP.B.info();
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Passwort & Sicherung'),
      h('div', { class: 'row' },
        btn('App-Passwort ändern …', function () {
          SP.B.changePassword(function (e) {
            if (e === 'cancel') { return; }
            if (e) { SP.alert('Das Passwort wurde nicht geändert: ' + e); return; }
            SP.toast('App-Passwort geändert. Die Daten bleiben erhalten.', false);
          });
        }),
        btn('Sicherung exportieren / importieren …', function () { SP.backupDialog(); }),
        btn('Sperren', function () { SP.lock(); })),
      h('p', { class: 'small muted' }, 'Die App ist bis zum ausdrücklichen Sperren oder bis zum Beenden der App entsperrt – auch bei Bildschirm-Aus und im Hintergrund.')));
    page.appendChild(h('div', { class: 'card' }, h('h2', null, 'Info'),
      h('p', { class: 'small' }, 'Sitzplan Claude ' + D.APP_VERSION + ' · Datenversion ' + D.DATA_VERSION + ' · Kryptografieformat ' + D.CRYPTO_FORMAT + (info.iterations ? ' · PBKDF2-HMAC-SHA256 mit ' + info.iterations + ' Iterationen, AES-256-GCM' : '') + (info.version ? ' · Build ' + info.version : '') + (info.unlockMs ? ' · Schlüsselberechnung beim letzten Entsperren: ' + info.unlockMs + ' ms' : '')),
      h('p', { class: 'small muted' }, 'Vollständig lokal: keine Internetberechtigung, kein Konto, keine Werbung, keine Analyse oder Synchronisation.')));
  }
  SP.views.settings = { build: buildSettings };

  // ------------------------------------------------------------------ Klasse anlegen / bearbeiten
  SP.classDialog = function (classId) {
    var c = classId ? D.classById(SP.S, classId) : null;
    var defStart = D.defaultSchoolStart(D.todayISO());
    var sy = parseInt(defStart.slice(0, 4), 10);
    SP.modal({
      title: c ? 'Klasse bearbeiten' : 'Neue Klasse',
      build: function (body, m) {
        var nm = h('input', { type: 'text', maxlength: '100', value: c ? c.name : '' });
        var su = h('input', { type: 'text', maxlength: '100', value: c ? c.subject : '' });
        var yr = h('input', { type: 'text', maxlength: '100', value: c ? c.schoolYear : sy + '/' + String(sy + 1).slice(2) });
        // Datumsfelder im Format TT.MM.JJJJ; Beginn standardmäßig der 15.09. des laufenden Schuljahres
        var st = SP.dateInput(c ? c.start : defStart, 'Beginn des Schuljahres');
        var en = SP.dateInput(c ? c.end : (sy + 1) + '-07-31', 'Ende des Schuljahres');
        body.appendChild(h('div', { class: 'grid2' },
          field('Klassenbezeichnung', nm), field('Fach (optional)', su), field('Schuljahr', yr), h('div'),
          field('Beginn des Schuljahres (TT.MM.JJJJ)', st.input, null, st.el), field('Ende des Schuljahres (TT.MM.JJJJ)', en.input, null, en.el)));
        var wb = null;
        if (!c) {
          wb = SP.weekdayBoxes([]);
          body.appendChild(field('Unterrichtswochentage', wb.el));
          body.appendChild(h('p', { class: 'small muted' }, 'Aus Zeitraum und Wochentagen entstehen die Datumsspalten. Freie Tage und Sondertermine lassen sich später unter Klassenliste → „Termine & Stundenplan“ anpassen. Die Klasse startet mit einem leeren „Sitzplan 1“.'));
        } else {
          body.appendChild(h('p', { class: 'small muted' }, 'Unterrichtstage ändern: Klassenliste → „Termine & Stundenplan“.'));
        }
        var err = h('div', { class: 'err hidden' });
        body.appendChild(err);
        var row = h('div', { class: 'row' });
        if (c) {
          row.appendChild(btn('Klasse löschen …', function () {
            SP.confirm('Klasse löschen', 'Die Klasse „' + c.name + '“ mit ALLEN Schülern, Plänen, Notizen, Noten, Krankdaten und Leistungsnachweisen endgültig löschen? Das lässt sich nur direkt danach über „Rückgängig“ oder aus einer Sicherung wiederherstellen.', 'Endgültig löschen', function () {
              m.close();
              SP.commit('Klasse gelöscht', function () { D.deleteClass(SP.S, classId); });
              ses.classId = SP.S.ui.lastClassId;
              SP.render(true);
            }, true);
          }, 'danger'));
        }
        row.appendChild(h('span', { class: 'spacer' }));
        row.appendChild(btn('Abbrechen', function () { m.close(); }));
        row.appendChild(btn(c ? 'Speichern' : 'Klasse anlegen', function () {
          var f = { name: nm.value, subject: su.value, schoolYear: yr.value, start: st.get(), end: en.get(), weekdays: wb ? wb.get() : null };
          var newId = null;
          if (SP.tryCommit(err, c ? 'Klasse gespeichert' : 'Klasse angelegt', function () {
            if (c) { D.updateClass(D.classById(SP.S, classId), f); } else { newId = D.createClass(SP.S, f).id; }
          })) {
            m.close();
            SP.modals.slice().forEach(function (x) { if (x.o.title === 'Klasse wählen') { x.close(); } });
            if (newId) { SP.openClass(newId); SP.show('list'); } else { SP.render(true); }
          }
        }, 'primary'));
        body.appendChild(row);
      }
    });
  };

  // ------------------------------------------------------------------ Sicherung
  SP.backupDialog = function () {
    SP.modal({
      title: 'Sicherung',
      build: function (body, m) {
        var sum = D.summarize(SP.S);
        body.appendChild(h('p', null, 'Eine Sicherung enthält den vollständigen Datenbestand: ' + sum.classes + ' Klasse(n), ' + sum.students + ' Schüler, ' + sum.plans + ' Sitzpläne, ' + sum.templates + ' Raumvorlage(n), ' + sum.lists + ' Abhakliste(n), alle Notizen, Noten, Krankdaten und Einstellungen.'));
        body.appendChild(h('div', { class: 'info small' }, 'Die Datei (Endung .sitzplan) wird mit einem eigenen Sicherungspasswort (mindestens 8 Zeichen, nur einmal eingeben) verschlüsselt (AES-256-GCM). Dieses Passwort bleibt für die Datei gültig, auch wenn das App-Passwort später geändert wird. ' +
          'Wichtig: Deinstallation oder „App-Daten löschen“ entfernt den internen Bestand – nur eine separat gespeicherte Sicherung ermöglicht dann die Wiederherstellung.'));
        body.appendChild(h('div', { class: 'row' },
          btn('Sicherung exportieren …', function () { m.close(); SP.exportBackup(); }, 'primary big'),
          btn('Sicherung importieren …', function () { m.close(); importBackup(); }, 'big')));
      }
    });
  };
  SP.exportBackup = function (after) {
    var payload = JSON.stringify({ format: 'sitzplan-claude-daten', dataVersion: D.DATA_VERSION, app: D.APP_VERSION, exportedAt: D.nowISO(), data: SP.S });
    SP.B.exportBackup(payload, 'Sitzplan-Sicherung-' + ses.today + '.sitzplan', function (e) {
      if (e === 'cancel') { SP.toast('Export abgebrochen', false); return; }
      if (e) { SP.alert('Export fehlgeschlagen: ' + e); return; }
      SP.alert('Die verschlüsselte Sicherung wurde gespeichert. Bewahre Datei und Sicherungspasswort getrennt und sicher auf.', 'Sicherung exportiert');
      if (after) { after(); }
    });
  };
  function importBackup() {
    SP.B.importBackup(function (e, text) {
      if (e === 'cancel') { return; }
      if (e) { SP.alert('Import nicht möglich: ' + e + '\nDer vorhandene Datenbestand bleibt unverändert.', 'Import abgebrochen'); return; }
      var data, errs;
      try {
        var env = JSON.parse(text);
        if (!env || env.format !== 'sitzplan-claude-daten' || !env.data) { throw new Error('Die Datei enthält keine Sitzplan-Claude-Daten.'); }
        data = D.migrate(env.data);
        errs = D.validateState(data);
        if (errs.length) { throw new Error('Die Daten sind unvollständig oder widersprüchlich:\n• ' + errs.slice(0, 8).join('\n• ')); }
        var exportedAt = env.exportedAt;
      } catch (x) { SP.alert('Import nicht möglich: ' + x.message + '\nDer vorhandene Datenbestand bleibt unverändert.', 'Import abgebrochen'); return; }
      var a = D.summarize(data), b = D.summarize(SP.S);
      SP.modal({
        title: 'Sicherung wiederherstellen?', cls: 'narrow',
        build: function (body, m) {
          body.appendChild(h('p', null, 'Sicherung vom ' + D.fmtStamp(exportedAt) + ': ' + a.classes + ' Klasse(n), ' + a.students + ' Schüler, ' + a.plans + ' Pläne, ' + a.notes + ' Notizen, ' + a.grades + ' Noten, ' + a.exams + ' Leistungsnachweis(e), ' + a.templates + ' Raumvorlage(n), ' + a.lists + ' Abhakliste(n).'));
          body.appendChild(h('div', { class: 'err' }, 'Der aktuelle Bestand (' + b.classes + ' Klasse(n), ' + b.students + ' Schüler, ' + b.notes + ' Notizen, ' + b.grades + ' Noten, ' + b.exams + ' Leistungsnachweis(e)) wird vollständig ersetzt.'));
          body.appendChild(h('div', { class: 'row' },
            btn('Vorher aktuellen Stand sichern …', function () { SP.exportBackup(); }),
            h('span', { class: 'spacer' }),
            btn('Abbrechen', function () { m.close(); }),
            btn('Bestand ersetzen', function () {
              m.close();
              SP.closeAllModals();
              SP.S = data;
              SP.json = JSON.stringify(data);
              ses.undo = []; ses.zoom = {}; ses.entry = {};
              ses.classId = data.ui.lastClassId && D.classById(data, data.ui.lastClassId) ? data.ui.lastClassId : (data.classes[0] ? data.classes[0].id : null);
              SP.persist();
              SP.render(true);
              SP.toast('Sicherung wiederhergestellt', false);
            }, 'danger solid')));
        }
      });
    });
  }
})();
