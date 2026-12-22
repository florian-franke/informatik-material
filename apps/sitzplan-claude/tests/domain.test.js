/* Automatisierte Prüfung der Fachregeln: node tests/domain.test.js */
'use strict';
var assert = require('assert');
var path = require('path');
var D = require(path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www', 'domain.js'));

var passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('  ok  ' + name); }
  catch (e) { failed++; console.log('  FEHLER ' + name + '\n     ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n     ') : e)); }
}
function throws(fn, re) {
  var ok = false;
  try { fn(); } catch (e) { ok = true; if (re) { assert.ok(re.test(e.message), 'Meldung passt nicht: ' + e.message); } }
  assert.ok(ok, 'Fehler erwartet');
}
function mkState() {
  var st = D.emptyState();
  var cls = D.createClass(st, { name: '7a', subject: 'Informatik', schoolYear: '2026/27', start: '2026-09-07', end: '2027-07-23', weekdays: [1, 3] });
  return { st: st, cls: cls };
}
function addStudents(cls, n) {
  var out = [];
  for (var i = 0; i < n; i++) { out.push(D.addStudent(cls, { lastName: 'Nach' + i, firstName: 'Vor' + i })); }
  return out;
}

console.log('Fachlogik Sitzplan Claude ' + D.APP_VERSION);

// ---------------------------------------------------------------- Vorschläge
test('Alle zehn Kombinationen entsprechen der Standardtabelle (alle Reihenfolgen)', function () {
  var rules = D.defaultSettings().rules;
  var expect = { '+++': [1], '++o': [1, 2], '++-': [], '+oo': [2], '+o-': [], '+--': [], 'ooo': [2, 3], 'oo-': [3], 'o--': [4], '---': [5, 6] };
  Object.keys(expect).forEach(function (k) {
    var syms = k.split('');
    var perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    perms.forEach(function (p) {
      var s = [syms[p[0]], syms[p[1]], syms[p[2]]];
      assert.deepStrictEqual(D.suggestionForSymbols(s, rules), expect[k], k + ' als ' + s.join(''));
    });
  });
});
test('„+ + + −“ → letzte drei „+ + −“ → kein Vorschlag', function () {
  assert.deepStrictEqual(D.suggestionForSymbols(['+', '+', '+', '-'], D.DEFAULT_RULES), []);
});
test('„− + o o“ → letzte drei „+ o o“ → Note 2', function () {
  assert.deepStrictEqual(D.suggestionForSymbols(['-', '+', 'o', 'o'], D.DEFAULT_RULES), [2]);
});
test('Vorschlag erst ab drei Notizen, nur im offenen Durchgang; Buchstaben z/y', function () {
  var m = mkState(), cls = m.cls, set = m.st.settings;
  var s = D.addStudent(cls, { lastName: 'Müller', firstName: 'Max' });
  D.addNote(cls, s.id, '+', '2026-09-07');
  D.addNote(cls, s.id, '+', '2026-09-07');
  assert.strictEqual(D.suggestion(cls, s.id, set), null);
  assert.ok(D.isReady(cls, s.id), 'Bereitschaft ab zwei Notizen');
  D.addNote(cls, s.id, 'o', '2026-09-09');
  var sg = D.suggestion(cls, s.id, set);
  assert.deepStrictEqual(sg.grades, [1, 2]);
  assert.strictEqual(sg.grades.map(function (g) { return D.letterOf(set, g); }).join(' oder '), 'z oder y');
  set.suggestEnabled = false;
  assert.strictEqual(D.suggestion(cls, s.id, set), null);
});
test('Ergänzte Regel für „+ + −“ wirkt anschließend; bestehende Noten bleiben', function () {
  var m = mkState(), cls = m.cls, set = m.st.settings;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  D.giveGrade(cls, s.id, 4, '2026-09-07');
  ['+', '+', '-'].forEach(function (x) { D.addNote(cls, s.id, x, '2026-09-09'); });
  assert.strictEqual(D.suggestion(cls, s.id, set), null);
  set.rules = D.checkRules(Object.assign({}, set.rules, { '2,0,1': [2] }));
  assert.deepStrictEqual(D.suggestion(cls, s.id, set).grades, [2]);
  assert.strictEqual(D.validGrades(cls, s.id)[0].value, 4);
});

// ---------------------------------------------------------------- Durchgänge & Noten
test('Note schließt Durchgang; neuer Durchgang zählt alte Notizen nicht; Tageswechsel beendet nichts', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  D.addNote(cls, s.id, '+', '2026-09-07');
  D.addNote(cls, s.id, '+', '2026-09-09');
  assert.strictEqual(D.currentNotes(cls, s.id).length, 2, 'über Tage gesammelt');
  D.giveGrade(cls, s.id, 2, '2026-09-09');
  assert.strictEqual(D.openRound(cls, s.id), null);
  assert.strictEqual(D.currentNotes(cls, s.id).length, 0);
  D.addNote(cls, s.id, 'o', '2026-09-14');
  assert.strictEqual(D.currentNotes(cls, s.id).length, 1);
  assert.strictEqual(D.roundsOf(cls, s.id).length, 2);
});
test('Direkte Note ohne Symbolnotizen erfindet keine Beobachtungen; zweite direkte Note legt neuen Durchgang an', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  D.giveGrade(cls, s.id, 3, '2026-09-07');
  D.giveGrade(cls, s.id, 2, '2026-09-09');
  assert.strictEqual(cls.notes.length, 0);
  assert.strictEqual(D.roundsOf(cls, s.id).length, 2);
  assert.strictEqual(D.gradeCount(cls, s.id), 2);
  throws(function () { D.giveGrade(cls, s.id, 2, '2026-09-14', { requireReady: true }); }, /zwei Notizen/);
});
test('Direkte Note aus Abfrage: Herkunft gespeichert, änderbar ohne neue Version; unbekannte Herkunft abgewiesen', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var g = D.giveGrade(cls, s.id, 2, '2026-09-07', { source: 'abfrage' }).grade;
  assert.strictEqual(g.source, 'abfrage');
  assert.strictEqual(cls.notes.length, 0);
  var g2 = D.giveGrade(cls, s.id, 3, '2026-09-09').grade;
  assert.strictEqual(g2.source, '');
  D.setTold(cls, g.id, true);
  D.editGrade(cls, g.id, { source: '' });
  assert.strictEqual(g.source, '');
  assert.strictEqual(g.version, 1);
  assert.strictEqual(D.gradeStatus(g).told, true);
  throws(function () { D.giveGrade(cls, s.id, 2, '2026-09-14', { source: 'test' }); }, /Herkunft/);
  assert.deepStrictEqual(D.validateState(m.st), []);
  var bad = D.clone(m.st); bad.classes[0].grades[0].source = 'x';
  assert.ok(D.validateState(bad).some(function (e) { return /Herkunft/.test(e); }));
});
test('Direkte Note mit Status: bereits mitgeteilt und/oder übertragen; Notenänderung setzt beide zurück', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var a = D.giveGrade(cls, s.id, 2, '2026-09-07', { told: true }).grade;
  assert.deepStrictEqual(D.gradeStatus(a), { told: true, transferred: false, transferReview: false });
  assert.ok(a.toldAt);
  var b = D.giveGrade(cls, s.id, 4, '2026-09-09', { transferred: true }).grade;
  assert.deepStrictEqual(D.gradeStatus(b), { told: false, transferred: true, transferReview: false });
  assert.strictEqual(D.openTransfers(cls, s.id).length, 1);
  var c = D.giveGrade(cls, s.id, 1, '2026-09-14', { told: true, transferred: true, source: 'abfrage' }).grade;
  assert.deepStrictEqual(D.gradeStatus(c), { told: true, transferred: true, transferReview: false });
  D.editGrade(cls, c.id, { value: 2 });
  assert.deepStrictEqual(D.gradeStatus(c), { told: false, transferred: false, transferReview: true });
  assert.strictEqual(c.source, 'abfrage');
});
test('Graufärbung zählt nur gültige Noten; ungültige Note öffnet Durchgang wieder', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var g = D.giveGrade(cls, s.id, 3, '2026-09-07').grade;
  assert.strictEqual(D.gradeCount(cls, s.id), 1);
  D.invalidateGrade(cls, g.id);
  assert.strictEqual(D.gradeCount(cls, s.id), 0);
  assert.ok(D.openRound(cls, s.id));
});
test('Mitteilungs- und Übertragungsstatus sind unabhängig; Notenänderung setzt beide zurück; Datumskorrektur erhält beide', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var g1 = D.giveGrade(cls, s.id, 3, '2026-09-07').grade;
  var g2 = D.giveGrade(cls, s.id, 2, '2026-09-07').grade;
  D.toggleTold(cls, g1.id);
  assert.ok(D.gradeStatus(g1).told);
  assert.ok(!D.gradeStatus(g2).told, 'zweite Note am selben Tag bleibt gelb');
  assert.ok(!D.gradeStatus(g1).transferred, 'Mitteilung setzt keine Übertragung');
  assert.strictEqual(D.openTransfers(cls, s.id).length, 2);
  assert.strictEqual(D.markAllTransferred(cls, s.id), 2);
  assert.ok(!D.gradeStatus(g2).told, 'Übertragung setzt keine Mitteilung');
  D.editGrade(cls, g1.id, { date: '2026-09-09' });
  assert.ok(D.gradeStatus(g1).told && D.gradeStatus(g1).transferred, 'Datumskorrektur erhält Status');
  D.editGrade(cls, g1.id, { value: 4 });
  var st = D.gradeStatus(g1);
  assert.ok(!st.told && !st.transferred && st.transferReview, 'neue Version offen / prüfen');
  assert.strictEqual(g1.version, 2);
  assert.strictEqual(D.openTransfers(cls, s.id).length, 1);
});
test('Textänderung an Notiz ändert weder Symbol, Reihenfolge, Zeitstempel noch Note/Status', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var n1 = D.addNote(cls, s.id, '+', '2026-09-07', 'erste').note;
  var n2 = D.addNote(cls, s.id, '-', '2026-09-07', 'zweite\nZeile').note;
  var g = D.giveGrade(cls, s.id, 2, '2026-09-07').grade;
  D.setTold(cls, g.id, true);
  var before = JSON.stringify({ o: n1.order, c: n1.createdAt, s: n1.symbol, r: cls.rounds });
  D.editNote(cls, n1.id, { text: '' });
  assert.strictEqual(n1.text, '');
  assert.strictEqual(JSON.stringify({ o: n1.order, c: n1.createdAt, s: n1.symbol, r: cls.rounds }), before);
  assert.ok(D.gradeStatus(g).told);
  assert.strictEqual(n2.text, 'zweite\nZeile');
  D.editNote(cls, n1.id, { symbol: 'o' });
  assert.ok(D.roundsOf(cls, s.id)[0].needsReview, 'Symboländerung im abgeschlossenen Durchgang → prüfen');
  assert.strictEqual(g.value, 2, 'Note bleibt unverändert');
  throws(function () { D.editNote(cls, n1.id, { text: new Array(2002).join('x') }); }, /2000/);
  D.editNote(cls, n1.id, { text: new Array(2001).join('x') });
  assert.strictEqual(n1.text.length, 2000);
});
test('Rückdatierte Notiz wird nach Unterrichtsdatum eingeordnet, nicht nach Erfassung', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  D.addNote(cls, s.id, '+', '2026-09-14');
  D.addNote(cls, s.id, '-', '2026-09-07');
  assert.deepStrictEqual(D.currentNotes(cls, s.id).map(function (n) { return n.symbol; }), ['-', '+']);
});

// ---------------------------------------------------------------- Eintragsdatum
test('Eintragsdatum: heute, sonst letzter vergangener Termin, nie Zukunft', function () {
  var m = mkState(), cls = m.cls; // Mo + Mi
  assert.strictEqual(D.defaultEntryDate(cls, '2026-09-09'), '2026-09-09');
  assert.strictEqual(D.defaultEntryDate(cls, '2026-09-10'), '2026-09-09');
  assert.strictEqual(D.defaultEntryDate(cls, '2026-09-13'), '2026-09-09');
  assert.strictEqual(D.defaultEntryDate(cls, '2026-09-01'), null);
});

// ---------------------------------------------------------------- Krank
test('Krank: blau, hellblau nur im unmittelbaren Folgetermin, Zähler 2k, idempotent', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  assert.ok(D.markSick(cls, s.id, '2026-09-09').added);
  assert.ok(!D.markSick(cls, s.id, '2026-09-09').added, 'doppelt zählt nicht');
  assert.strictEqual(D.sickState(cls, s.id, '2026-09-09'), 'sick');
  assert.strictEqual(D.sickState(cls, s.id, '2026-09-14'), 'lastSick', 'nächster Termin (Montag, 5 Kalendertage später)');
  assert.strictEqual(D.sickState(cls, s.id, '2026-09-16'), null);
  assert.strictEqual(D.sickCount(cls, s.id, '2026-09-16'), 1);
  D.markSick(cls, s.id, '2026-09-14');
  assert.strictEqual(D.sickState(cls, s.id, '2026-09-14'), 'sick');
  assert.strictEqual(D.sickCount(cls, s.id, '2026-09-14'), 2);
  assert.strictEqual(D.sickCount(cls, s.id, '2026-09-09'), 1, 'Zähler bis Eintragsdatum');
  assert.strictEqual(D.suggestion(cls, s.id, m.st.settings), null);
  assert.strictEqual(cls.notes.length, 0, 'keine Beobachtung');
  throws(function () { D.removeLessonDate(cls, '2026-09-14'); }, /Einträge/);
});

// ---------------------------------------------------------------- Namen
test('Doppelte Vornamen: „Max N“ und „Max M“, gleiche Initialen ohne Nummer, Spitzname hat Vorrang', function () {
  var m = mkState(), cls = m.cls;
  var a = D.addStudent(cls, { lastName: 'Neumann', firstName: 'Max' });
  var b = D.addStudent(cls, { lastName: 'Müller', firstName: 'Max' });
  var c = D.addStudent(cls, { lastName: 'Meier', firstName: 'Max' });
  var e = D.addStudent(cls, { lastName: 'Schmidt', firstName: 'Anna' });
  var L = D.seatLabels(cls);
  assert.strictEqual(L[a.id], 'Max N');
  assert.strictEqual(L[b.id], 'Max M');
  assert.strictEqual(L[c.id], 'Max M');
  assert.strictEqual(L[e.id], 'Anna');
  D.setNickname(cls, c.id, 'Maxi');
  L = D.seatLabels(cls);
  assert.strictEqual(L[c.id], 'Maxi');
  D.setNickname(cls, c.id, '');
  assert.strictEqual(D.seatLabels(cls)[c.id], 'Max M');
  Object.keys(L).forEach(function (k) { assert.ok(!/Neumann|Müller|Meier|Schmidt/.test(L[k]), 'kein Nachname im Sitzplan'); });
  assert.strictEqual(D.fullName(a), 'Neumann, Max');
});
test('Pflichtfelder Vor- und Nachname bei Einzeleingabe', function () {
  var m = mkState();
  throws(function () { D.addStudent(m.cls, { lastName: '', firstName: 'X' }); }, /Nachname/);
  throws(function () { D.addStudent(m.cls, { lastName: 'X', firstName: ' ' }); }, /Vorname/);
});

// ---------------------------------------------------------------- CSV
test('CSV: Semikolon, BOM, Anführungszeichen, Umlaute, Spaltentausch', function () {
  var text = '﻿Vorname;Nachname;ID\r\n"Anna";"Mustermann";17\r\nJürgen;"Öz; Demir";18\r\n';
  var rows = D.parseCSV(text, D.detectDelimiter(text));
  var map = D.guessColumns(rows[0].cells);
  assert.deepStrictEqual([map.last, map.first, map.ext], [1, 0, 2]);
  var an = D.analyzeRows(rows.slice(1), map, null);
  assert.strictEqual(an.errors.length, 0);
  assert.strictEqual(an.entries[1].lastName, 'Öz; Demir');
  assert.strictEqual(an.entries[1].line, 3);
});
test('CSV: Komma-Trenner und mehrzeilige Felder', function () {
  var text = 'Nachname,Vorname\nMustermann,"Anna\nMaria"\nMeier,Bo\n';
  var rows = D.parseCSV(text, D.detectDelimiter(text));
  assert.strictEqual(rows.length, 3);
  assert.strictEqual(rows[2].line, 4);
});
test('CSV: einspaltige Namen, doppelte Zuordnung und unvollständige Zeilen werden ohne Teilimport abgewiesen', function () {
  var m = mkState(), cls = m.cls;
  var rows = D.parseCSV('Name\nAnna Mustermann\n', ';');
  var map = D.guessColumns(rows[0].cells);
  var an = D.analyzeRows(rows.slice(1), map, cls);
  assert.ok(an.errors.length && /gemeinsame Namensspalte/.test(an.errors[0].msg));
  an = D.analyzeRows(D.parseCSV('A;B\n', ';'), { last: 0, first: 0, nick: -1, ext: -1 }, cls);
  assert.ok(/verschiedenen Spalten/.test(an.errors[0].msg));
  rows = D.parseCSV('Nachname;Vorname\nA;B\nC;\nE;F\n', ';');
  an = D.analyzeRows(rows.slice(1), D.guessColumns(rows[0].cells), cls);
  assert.strictEqual(an.errors.length, 1);
  assert.strictEqual(an.errors[0].line, 3);
  throws(function () { D.applyImport(cls, an, {}); }, /nichts importiert/);
  assert.strictEqual(cls.students.length, 0, 'kein Teilimport');
});
test('Erneuter Import dupliziert nicht stillschweigend und entfernt keinen Spitznamen', function () {
  var m = mkState(), cls = m.cls;
  var s = D.addStudent(cls, { lastName: 'Mustermann', firstName: 'Anna', nickname: 'Anni' });
  D.addNote(cls, s.id, '+', '2026-09-07');
  var rows = D.parseCSV('Nachname;Vorname\nMustermann;Anna\nNeu;Nina\n', ';');
  var an = D.analyzeRows(rows.slice(1), D.guessColumns(rows[0].cells), cls);
  assert.deepStrictEqual(an.entries[0].matches, [s.id]);
  var res = D.applyImport(cls, an, { 0: s.id, 1: 'new' });
  assert.deepStrictEqual([res.created, res.linked], [1, 1]);
  assert.strictEqual(cls.students.length, 2);
  assert.strictEqual(D.byId(cls.students, s.id).nickname, 'Anni');
});
test('Mehrzeileneingabe: Semikolon, Komma, Tabulator; Standard Nachname vor Vorname', function () {
  var p = D.parseMultiline('Mustermann;Anna\nMeier, Bo\nSchulz\tCem\n', 'last-first', 'auto');
  var an = D.analyzeRows(p.rows, p.mapping, null);
  assert.strictEqual(an.errors.length, 0);
  assert.deepStrictEqual(an.entries.map(function (e) { return e.firstName; }), ['Anna', 'Bo', 'Cem']);
  p = D.parseMultiline('Anna Mustermann\n', 'last-first', 'auto');
  an = D.analyzeRows(p.rows, p.mapping, null);
  assert.strictEqual(an.errors.length, 1, 'einspaltige Zeile abgewiesen');
});

// ---------------------------------------------------------------- Sitzpläne
test('Standard: ein Platz je Schüler, Neuzuordnung versetzt/tauscht', function () {
  var m = mkState(), cls = m.cls, p = D.activePlan(cls);
  var s = addStudents(cls, 2);
  var a = D.addSeat(p, 0, 0), b = D.addSeat(p, 1, 0), c = D.addSeat(p, 2, 0);
  D.assignSeat(cls, p, a.id, s[0].id);
  D.assignSeat(cls, p, b.id, s[1].id);
  D.assignSeat(cls, p, b.id, s[0].id); // Tausch
  assert.strictEqual(a.studentId, s[1].id);
  assert.strictEqual(b.studentId, s[0].id);
  D.assignSeat(cls, p, c.id, s[0].id); // Versetzen auf freien Platz
  assert.strictEqual(b.studentId, null);
  assert.strictEqual(c.studentId, s[0].id);
  assert.strictEqual(D.seatsOfStudent(p, s[0].id).length, 1);
  throws(function () { D.addSeat(p, 0, 0); }, /bereits/);
  throws(function () { D.moveSeat(p, a.id, 2, 0); }, /überlappen/);
});
test('Computerraum: zwei Plätze, dritter gesperrt, erster unverändert, Ausschalten nur nach Freigabe', function () {
  var m = mkState(), cls = m.cls, p = D.activePlan(cls);
  var s = addStudents(cls, 1)[0];
  var a = D.addSeat(p, 0, 0), b = D.addSeat(p, 1, 0), c = D.addSeat(p, 2, 0);
  D.setComputerRoom(cls, p, true);
  D.assignSeat(cls, p, a.id, s.id);
  D.assignSeat(cls, p, b.id, s.id);
  assert.strictEqual(a.studentId, s.id);
  throws(function () { D.assignSeat(cls, p, c.id, s.id); }, /2\/2/);
  assert.strictEqual(c.studentId, null);
  throws(function () { D.setComputerRoom(cls, p, false); }, /zweiten Zuordnungen/);
  assert.ok(p.computerRoom);
  D.unassignSeat(p, b.id);
  D.assignSeat(cls, p, c.id, s.id);
  assert.strictEqual(D.seatsOfStudent(p, s.id).length, 2);
});
test('Automatische Computerraum-Verteilung: 30 Schüler → 60 Plätze, 10 belegte Reihen, 30 Datensätze; Bewertungen gemeinsam', function () {
  var m = mkState(), cls = m.cls;
  var s = addStudents(cls, 30);
  var p = D.addPlan(cls, 'Computerraum');
  var r = D.autoDistribute(cls, p, 6, true);
  assert.strictEqual(r.seats, 60);
  assert.strictEqual(r.usedRows, 11);
  var rowsUsed = {};
  p.seats.forEach(function (x) { rowsUsed[x.y] = true; });
  assert.strictEqual(Object.keys(rowsUsed).length, 10);
  assert.strictEqual(cls.students.length, 30);
  var ids = {};
  p.seats.forEach(function (x) { ids[x.id] = true; });
  assert.strictEqual(Object.keys(ids).length, 60);
  D.addNote(cls, s[0].id, '+', '2026-09-07');
  D.addNote(cls, s[0].id, '+', '2026-09-09');
  assert.strictEqual(D.currentNotes(cls, s[0].id).length, 2);
  assert.strictEqual(D.autoDistribute(cls, D.planById(cls, cls.plans[0].id), 6, false).usedRows, 5);
  assert.deepStrictEqual(D.validateState(m.st), []);
});
test('Mehrere Pläne: Kopie unabhängig, gemeinsame Bewertungen, Löschen erhält Bewertungen, Archivierung gibt Plätze in allen Plänen frei', function () {
  var m = mkState(), cls = m.cls;
  var s = addStudents(cls, 2);
  var p1 = D.activePlan(cls);
  var seat = D.addSeat(p1, 0, 0);
  D.assignSeat(cls, p1, seat.id, s[0].id);
  var p2 = D.copyPlan(cls, p1.id, 'Gruppenarbeit');
  assert.notStrictEqual(p2.seats[0].id, seat.id);
  D.moveSeat(p2, p2.seats[0].id, 3, 3);
  assert.deepStrictEqual([seat.x, seat.y], [0, 0]);
  D.addNote(cls, s[0].id, '+', '2026-09-07'); // Plan A
  cls.activePlanId = p2.id;
  D.addNote(cls, s[0].id, 'o', '2026-09-07'); // Plan B
  assert.strictEqual(D.currentNotes(cls, s[0].id).length, 2);
  assert.ok(D.isReady(cls, s[0].id));
  D.deletePlan(cls, p2.id);
  assert.strictEqual(cls.notes.length, 2);
  throws(function () { D.deletePlan(cls, p1.id); }, /Mindestens/);
  throws(function () { D.addPlan(cls, 'sitzplan 1'); }, /existiert/);
  var p3 = D.copyPlan(cls, p1.id, 'Kopie');
  D.archiveStudent(cls, s[0].id);
  assert.strictEqual(seat.studentId, null);
  assert.strictEqual(p3.seats[0].studentId, null);
  assert.strictEqual(cls.notes.length, 2);
});
test('Raumvorlage: leer, klassenübergreifend, mehrfach verwendbar, Validierung lehnt Schülerverweise ab', function () {
  var m = mkState(), st = m.st, cls = m.cls;
  var s = addStudents(cls, 2);
  var p = D.addPlan(cls, 'PC');
  D.autoDistribute(cls, p, 2, true);
  throws(function () { D.saveTemplate(st, D.planById(cls, cls.plans[0].id), 'Leer'); }, /mindestens einen/);
  var t = D.saveTemplate(st, p, 'Raum 104');
  assert.ok(t.seats.every(function (x) { return x.studentId === undefined; }));
  assert.ok(t.computerRoom);
  assert.ok(p.seats.every(function (x) { return x.studentId; }), 'Original unverändert');
  throws(function () { D.saveTemplate(st, p, 'raum 104'); }, /existiert/);
  var other = D.createClass(st, { name: '8b', subject: '', schoolYear: '2026/27', start: '2026-09-07', end: '2027-07-23', weekdays: [2] });
  var q1 = D.planFromTemplate(st, other, t.id, 'Raum 104');
  var q2 = D.planFromTemplate(st, other, t.id, 'Raum 104 b');
  assert.ok(q1.seats.every(function (x) { return x.studentId === null; }));
  assert.notStrictEqual(q1.seats[0].id, q2.seats[0].id);
  D.moveSeat(q1, q1.seats[0].id, 7, 5);
  assert.notDeepStrictEqual([t.seats[0].x, t.seats[0].y], [7, 5]);
  D.deleteTemplate(st, t.id);
  assert.strictEqual(other.plans.length, 3);
  assert.deepStrictEqual(D.validateState(st), []);
  var bad = D.clone(st);
  bad.templates.push({ id: 'v1', name: 'X', cols: 8, rows: 6, computerRoom: false, seats: [{ id: 's-x', x: 0, y: 0, studentId: s[0].id }] });
  assert.ok(D.validateState(bad).some(function (e) { return /Schülerverweise/.test(e); }));
});
test('Raster: Verkleinern nur wenn alle Plätze passen; Speichern erhält Positionen', function () {
  var m = mkState(), cls = m.cls, p = D.activePlan(cls);
  D.addSeat(p, 7, 5);
  throws(function () { D.savePlanSettings(cls, p, { cols: 6, rows: 6, computerRoom: false }); }, /außerhalb/);
  D.savePlanSettings(cls, p, { cols: 12, rows: 9, computerRoom: true });
  assert.deepStrictEqual([p.cols, p.rows, p.seats[0].x, p.seats[0].y, p.computerRoom], [12, 9, 7, 5, true]);
});

// ---------------------------------------------------------------- Stundenplan
test('Neuer Stundenplan ab heute: Vergangenheit unverändert, befüllte Zukunftstermine bleiben', function () {
  var m = mkState(), cls = m.cls; // Mo + Mi
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  D.addNote(cls, s.id, '+', '2026-09-07');
  D.addNote(cls, s.id, '+', '2026-09-23'); // Mittwoch in der Zukunft
  var r = D.applyNewSchedule(cls, [2, 4], '2026-09-21');
  assert.ok(D.lessonByDate(cls, '2026-09-09'), 'vergangene Termine bleiben');
  assert.ok(D.lessonByDate(cls, '2026-09-23'), 'befüllter Zukunftstermin bleibt');
  assert.ok(r.kept.indexOf('2026-09-23') >= 0);
  assert.ok(!D.lessonByDate(cls, '2026-09-28'), 'unbenutzter Montag entfällt');
  assert.ok(D.lessonByDate(cls, '2026-09-22') && D.lessonByDate(cls, '2026-09-24'));
  assert.strictEqual(cls.notes.length, 2);
  assert.deepStrictEqual(D.validateState(m.st), []);
});
test('Eingabefehler korrigieren: Termine wandern mit stabiler ID, Zusammenführen ohne Verlust, Krank nur einmal', function () {
  var m = mkState(), cls = m.cls; // Mo + Mi
  var s = D.addStudent(cls, { lastName: 'A', firstName: 'B' });
  var monId = D.lessonByDate(cls, '2026-09-07').id;
  D.addNote(cls, s.id, '+', '2026-09-07');
  D.addNote(cls, s.id, '-', '2026-09-09');
  D.markSick(cls, s.id, '2026-09-14');
  D.markSick(cls, s.id, '2026-09-16');
  var g = D.giveGrade(cls, s.id, 2, '2026-09-09').grade;
  D.setTold(cls, g.id, true);
  throws(function () { D.applyScheduleCorrection(cls, { 1: 2 }, [2]); }, /ausdrücklich/);
  var res = D.applyScheduleCorrection(cls, { 1: 2, 3: 2 }, [2]); // beide auf Dienstag → zusammenführen
  assert.strictEqual(D.lessonByDate(cls, '2026-09-08').id, monId, 'stabile ID');
  assert.ok(res.merges.length > 0);
  assert.strictEqual(cls.notes.length, 2);
  assert.deepStrictEqual(D.currentNotes(cls, s.id).length, 0);
  assert.strictEqual(D.lessonDate(cls, g.lessonId), '2026-09-08');
  assert.ok(D.gradeStatus(g).told, 'Status bleibt bei Datumskorrektur');
  assert.strictEqual(D.sickCount(cls, s.id), 1, 'pro Schüler/Datum nur einmal');
  assert.ok(!D.lessonByDate(cls, '2026-09-07') && !D.lessonByDate(cls, '2026-09-09'));
  assert.deepStrictEqual(D.validateState(m.st), []);
});

// ---------------------------------------------------------------- Abhaklisten
test('Abhakliste: nur aktive vollständige Namen, keine Bewertungen, unabhängig von späteren Änderungen', function () {
  var m = mkState(), st = m.st, cls = m.cls;
  var s = addStudents(cls, 3);
  D.giveGrade(cls, s[0].id, 1, '2026-09-07');
  D.markSick(cls, s[1].id, '2026-09-07');
  D.archiveStudent(cls, s[2].id);
  var l = D.checklistFromClass(st, cls, 'Rücklauf Elternbrief');
  assert.strictEqual(l.entries.length, 2);
  assert.ok(l.entries.every(function (e) { return !e.checked && e.text === '' && /, /.test(e.name); }));
  assert.ok(!('grade' in l.entries[0]));
  D.toggleCheck(st, l.id, l.entries[0].id);
  D.setCheckText(st, l.id, l.entries[1].id, 'kommt\nmorgen');
  D.updateStudent(cls, s[0].id, { lastName: 'Neu', firstName: 'Name' });
  assert.ok(!/Neu/.test(l.entries[0].name));
  var copy = D.checklistEmptyCopy(st, l.id, 'Kopie');
  assert.ok(copy.entries.every(function (e) { return !e.checked && !e.text; }));
  assert.notStrictEqual(copy.entries[0].id, l.entries[0].id);
  assert.strictEqual(D.checkProgress(l).checked, 1);
  D.deleteClass(st, cls.id);
  assert.strictEqual(D.listById(st, l.id).entries.length, 2, 'ohne Quelle verwendbar');
  D.deleteChecklist(st, l.id);
  assert.ok(D.listById(st, copy.id));
  assert.deepStrictEqual(D.validateState(st), []);
});

// ---------------------------------------------------------------- Einstellungen
test('Notenbuchstaben: sechs eindeutige, kein „o“, Groß/klein einheitlich', function () {
  assert.deepStrictEqual(D.checkLetters(['A', 'b', 'c', 'd', 'e', 'f']), ['a', 'b', 'c', 'd', 'e', 'f']);
  throws(function () { D.checkLetters(['a', 'A', 'c', 'd', 'e', 'f']); }, /doppelt/);
  throws(function () { D.checkLetters(['o', 'b', 'c', 'd', 'e', 'f']); }, /reserviert/);
  throws(function () { D.checkLetters(['ab', 'b', 'c', 'd', 'e', 'f']); }, /einen Buchstaben/);
});

// ---------------------------------------------------------------- Migration & Validierung
test('Migration: 9 → 10 ergänzt Leistungsnachweise; 8 → 9 ergänzt Notenherkunft; 7 → 9 ergänzt Abhaklisten; 6 → 9 ergänzt Krankliste; Zukunft abgewiesen', function () {
  var m = mkState();
  var s = D.addStudent(m.cls, { lastName: 'A', firstName: 'B' });
  D.addNote(m.cls, s.id, '+', '2026-09-07');
  var v7 = D.clone(m.st); v7.dataVersion = 7; delete v7.checklists;
  var r = D.migrate(v7);
  assert.deepStrictEqual(r.checklists, { lists: [], selectedId: null });
  assert.deepStrictEqual(D.validateState(r), []);
  var v6 = D.clone(m.st); v6.dataVersion = 6; delete v6.checklists; delete v6.classes[0].sick;
  assert.deepStrictEqual(D.migrate(v6).classes[0].sick, []);
  var v5 = D.clone(m.st); v5.dataVersion = 5; delete v5.checklists; delete v5.classes[0].sick; delete v5.classes[0].notes[0].text;
  assert.strictEqual(D.migrate(v5).classes[0].notes[0].text, '');
  D.giveGrade(m.cls, s.id, 2, '2026-09-09');
  var v8 = D.clone(m.st); v8.dataVersion = 8; delete v8.classes[0].grades[0].source;
  var r8 = D.migrate(v8);
  assert.strictEqual(r8.dataVersion, 10);
  assert.strictEqual(r8.classes[0].grades[0].source, '');
  assert.deepStrictEqual(D.validateState(r8), []);
  var v9 = D.clone(m.st); v9.dataVersion = 9; delete v9.classes[0].exams;
  assert.deepStrictEqual(D.migrate(v9).classes[0].exams, []);
  assert.deepStrictEqual(D.validateState(D.migrate(v9)), []);
  var v11 = D.clone(m.st); v11.dataVersion = 11;
  throws(function () { D.migrate(v11); }, /neueren/);
});
test('Validierung erkennt doppelte IDs und kaputte Verweise', function () {
  var m = mkState();
  var s = D.addStudent(m.cls, { lastName: 'A', firstName: 'B' });
  D.addNote(m.cls, s.id, '+', '2026-09-07');
  var bad = D.clone(m.st);
  bad.classes[0].notes[0].studentId = 'gibtsnicht';
  assert.ok(D.validateState(bad).length > 0);
  bad = D.clone(m.st);
  bad.classes[0].plans[0].id = bad.classes[0].id;
  assert.ok(D.validateState(bad).some(function (e) { return /nicht eindeutig/.test(e); }));
});
test('Datumseingabe TT.MM.JJJJ und Vorbelegung Schuljahresbeginn 15.09.', function () {
  assert.strictEqual(D.parseDE('15.09.2026'), '2026-09-15');
  assert.strictEqual(D.parseDE(' 1.9.2026 '), '2026-09-01');
  assert.strictEqual(D.parseDE('2026-09-15'), '2026-09-15');
  assert.strictEqual(D.parseDE('31.02.2027'), null);
  assert.strictEqual(D.parseDE('15.09.26'), null);
  assert.strictEqual(D.parseDE(''), null);
  assert.strictEqual(D.fmtLong('2026-09-15'), '15.09.2026');
  assert.strictEqual(D.defaultSchoolStart('2026-12-20'), '2026-09-15');
  assert.strictEqual(D.defaultSchoolStart('2027-07-31'), '2026-09-15');
  assert.strictEqual(D.defaultSchoolStart('2027-08-01'), '2027-09-15');
  var st = D.emptyState();
  throws(function () { D.createClass(st, { name: '7a', subject: '', schoolYear: '2026/27', start: '31.02.2027', end: '2027-07-31', weekdays: [1] }); }, /TT\.MM\.JJJJ/);
});
test('Noch nicht mitgeteilte Noten werden erkannt; Mitteilung in beide Richtungen umschaltbar', function () {
  var m = mkState();
  var s = D.addStudent(m.cls, { lastName: 'A', firstName: 'B' });
  var g1 = D.giveGrade(m.cls, s.id, 2, '2026-09-07').grade;
  var g2 = D.giveGrade(m.cls, s.id, 3, '2026-09-09', { told: true }).grade;
  assert.deepStrictEqual(D.untoldGrades(m.cls, s.id).map(function (g) { return g.id; }), [g1.id]);
  D.setTold(m.cls, g1.id, true);
  assert.strictEqual(D.untoldGrades(m.cls, s.id).length, 0);
  D.setTold(m.cls, g2.id, false);
  assert.deepStrictEqual(D.untoldGrades(m.cls, s.id).map(function (g) { return g.id; }), [g2.id]);
  assert.strictEqual(D.gradeStatus(D.byId(m.cls.grades, g2.id)).transferred, false);
});
test('Zoomstufe der Klassenliste wird begrenzt und ungültige Werte beim Laden verworfen', function () {
  var st = D.emptyState();
  assert.strictEqual(D.setListZoom(st, 1.234), 1.23);
  assert.strictEqual(D.setListZoom(st, 9), D.LIST_ZOOM_MAX);
  assert.strictEqual(D.setListZoom(st, 0.1), D.LIST_ZOOM_MIN);
  throws(function () { D.setListZoom(st, 'x'); }, /Zoom/);
  var bad = D.clone(st); bad.ui.listZoom = 'riesig';
  assert.strictEqual(D.migrate(bad).ui.listZoom, undefined);
  var ok = D.clone(st); ok.ui.listZoom = 1.3;
  assert.strictEqual(D.migrate(ok).ui.listZoom, 1.3);
});

// ---------------------------------------------------------------- Leistungsnachweise
function mkExam(tasks, n) {
  var m = mkState();
  m.s = addStudents(m.cls, n || 4);
  m.x = D.createExam(m.cls, { title: '1. Schulaufgabe', date: '2026-10-12', tasks: tasks || [{ label: '1a', max: 10 }, { label: '1.2', max: 9.5 }, { label: '3', max: 9.5 }] });
  m.fill = function (i, pts) { m.x.tasks.forEach(function (t, k) { if (pts[k] !== null && pts[k] !== undefined) { D.setExamPoint(m.cls, m.x.id, m.s[i].id, t.id, pts[k]); } }); };
  return m;
}
test('Notenschlüssel: Grenzen entsprechen den vorhandenen Punkteverteilungen mit 18, 29 und 38 BE', function () {
  assert.deepStrictEqual(D.autoBounds(29), [6, 12, 16, 20.5, 25]);
  assert.deepStrictEqual(D.autoBounds(18), [4, 7.5, 10, 13, 15.5]);
  assert.deepStrictEqual(D.autoBounds(38), [8, 15.5, 21, 27, 32.5]);
  assert.deepStrictEqual(D.autoBounds(20), [4, 8, 11, 14, 17]);
  assert.deepStrictEqual(D.gradeRanges(D.autoBounds(29), 29).map(D.rangeText), ['0 – 5,5', '6 – 11,5', '12 – 15,5', '16 – 20', '20,5 – 24,5', '25 – 29']);
});
test('Notenschlüssel: jede halbe BE bis 100 bekommt die Note nach Prozentwert, Bereiche sind lückenlos', function () {
  for (var h = 1; h <= 200; h++) {
    var b = D.autoBounds(h / 2);
    assert.strictEqual(D.boundsError(b, h / 2), null);
    for (var p = 0; p <= h; p++) {
      var g = 6; D.EXAM_PERCENTS.forEach(function (pc, i) { if (p * 100 >= pc * h) { g = 5 - i; } });
      assert.strictEqual(D.gradeForPoints(p / 2, b), g, p / 2 + ' von ' + h / 2);
    }
    var next = 0;
    D.gradeRanges(b, h / 2).forEach(function (r) { if (!r.empty) { assert.strictEqual(r.from, next); next = r.to + 0.5; } });
    assert.strictEqual(next, h / 2 + 0.5);
  }
});
test('Tendenz an den Rändern eines Notenbereichs', function () {
  var b = D.autoBounds(29);
  assert.deepStrictEqual([5.5, 6, 11.5, 13, 20, 20.5, 25, 29, 0].map(function (p) { return D.tendency(p, b, 29); }), ['+', '-', '+', '', '+', '-', '-', '', '']);
});
test('Punkteeingabe: Komma und Punkt, nur halbe Schritte, leer ist nicht 0', function () {
  assert.strictEqual(D.parsePoints('2,5'), 2.5); assert.strictEqual(D.parsePoints('2.5'), 2.5);
  assert.strictEqual(D.parsePoints(''), null); assert.strictEqual(D.parsePoints('0'), 0);
  ['2,3', '-1', 'x', '1e2', '1.5.', '12.03.'].forEach(function (s) { assert.ok(isNaN(D.parsePoints(s)), s); });
});
test('Leistungsnachweis: Schüler automatisch, Note erst bei vollständigen Punkten, Durchschnitt abgerundet', function () {
  var m = mkExam();
  assert.strictEqual(D.examStudents(m.cls, m.x, false).length, 4);
  m.fill(0, [10, 9.5, 9.5]); m.fill(1, [5, 5, null]); m.fill(2, [5, 5, 3]);
  assert.strictEqual(D.examRow(m.x, m.s[0].id).grade, 1);
  var r = D.examRow(m.x, m.s[1].id);
  assert.strictEqual(r.sum, 10); assert.strictEqual(r.grade, null); assert.strictEqual(r.missing, 1);
  D.fillExamZeros(m.cls, m.x.id, m.s[1].id);
  assert.strictEqual(D.examRow(m.x, m.s[1].id).grade, 5);
  var st = D.examStats(m.cls, m.x, false);
  assert.strictEqual(st.n, 3); assert.strictEqual(st.avgGrade, 3.33); assert.strictEqual(st.low, 33.3);   // 1, 5, 4
  D.addStudent(m.cls, { lastName: 'Neu', firstName: 'Nina' });
  assert.strictEqual(D.examStudents(m.cls, m.x, false).length, 5);
  throws(function () { D.setExamPoint(m.cls, m.x.id, m.s[0].id, m.x.tasks[0].id, 10.5); }, /höchstens 10 BE/);
  throws(function () { D.setExamPoint(m.cls, m.x.id, m.s[0].id, m.x.tasks[0].id, 1.25); }, /halben/);
  assert.strictEqual(m.cls.grades.length, 0, 'mündliche Noten bleiben unberührt');
  assert.deepStrictEqual(D.validateState(m.st), []);
});
test('Leistungsnachweis: krank → Nachschrift, eigene Aufgaben und zurück', function () {
  var m = mkExam();
  m.fill(0, [10, 9.5, 9.5]); m.fill(1, [2, 2, 2]);
  D.setExamSick(m.cls, m.x.id, m.s[1].id, true);
  assert.strictEqual(D.examStudents(m.cls, m.x, false).length, 3);
  assert.deepStrictEqual(D.examStudents(m.cls, m.x, true).map(function (s) { return s.id; }), [m.s[1].id]);
  assert.strictEqual(D.examStats(m.cls, m.x, false).avgGrade, 1);
  D.setMakeupOwn(m.cls, m.x.id, true);
  assert.strictEqual(D.examRow(m.x, m.s[1].id).sum, 6);
  D.setExamTasks(m.cls, m.x.id, true, [{ id: m.x.makeup.tasks[0].id, label: 'N1', max: 4 }]);
  assert.strictEqual(m.x.tasks.length, 3);
  assert.strictEqual(D.examRow(m.x, m.s[1].id).grade, 4);   // 2 von 4 = 50 %
  assert.deepStrictEqual(D.validateState(m.st), []);
  D.setMakeupOwn(m.cls, m.x.id, false);
  D.setExamSick(m.cls, m.x.id, m.s[1].id, false);
  assert.strictEqual(D.examStudents(m.cls, m.x, false).length, 4);
  assert.deepStrictEqual(D.validateState(m.st), []);
});
test('Leistungsnachweis: Aufgaben ändern schützt Punkte, manueller Schlüssel wird geprüft', function () {
  var m = mkExam(), t = m.x.tasks;
  m.fill(0, [10, 5, 5]);
  throws(function () { D.setExamTasks(m.cls, m.x.id, false, [{ id: t[0].id, label: '1a', max: 8 }, t[1], t[2]]); }, /bereits mehr als 8 BE/);
  D.setExamBounds(m.cls, m.x.id, false, [5, 11, 16, 20, 25]);
  assert.ok(D.examPart(m.x, false).manual);
  assert.strictEqual(D.examRow(m.x, m.s[0].id).grade, 2);
  throws(function () { D.setExamBounds(m.cls, m.x.id, false, [5, 4, 16, 20, 25]); }, /unter der Grenze/);
  throws(function () { D.setExamBounds(m.cls, m.x.id, false, [5, 11, 16, 20, 30]); }, /über dem Maximum/);
  D.setExamBounds(m.cls, m.x.id, false, D.autoBounds(29));
  assert.strictEqual(m.x.bounds, null, 'gleiche Werte gelten weiter als automatisch');
  D.setExamBounds(m.cls, m.x.id, false, [5, 11, 16, 20, 25]);
  assert.strictEqual(D.pointsOnTasks(m.x, [t[2].id]), 1);
  assert.strictEqual(D.setExamTasks(m.cls, m.x.id, false, [t[0], t[1]]), true, 'unpassender Schlüssel wird automatisch');
  assert.strictEqual(D.examRow(m.x, m.s[0].id).sum, 15);
  assert.deepStrictEqual(D.validateState(m.st), []);
  throws(function () { D.createExam(m.cls, { title: '', date: '2026-10-12', tasks: [{ label: '1', max: 1 }] }); }, /Bezeichnung/);
  throws(function () { D.createExam(m.cls, { title: 'x', date: '2026-10-12', tasks: [] }); }, /mindestens eine/);
});
test('Leistungsnachweis: Schüler mit Punkten wird archiviert statt gelöscht und bleibt in der Tabelle', function () {
  var m = mkExam();
  m.fill(0, [1, 1, 1]);
  throws(function () { D.deleteStudent(m.cls, m.s[0].id); }, /archiviert/);
  D.archiveStudent(m.cls, m.s[0].id); D.archiveStudent(m.cls, m.s[1].id);
  assert.strictEqual(D.examStudents(m.cls, m.x, false).length, 3);
  D.setExamPoint(m.cls, m.x.id, m.s[2].id, m.x.tasks[0].id, 1); D.setExamPoint(m.cls, m.x.id, m.s[2].id, m.x.tasks[0].id, null);
  D.deleteStudent(m.cls, m.s[2].id);
  assert.deepStrictEqual(D.validateState(m.st), []);
});
function results(x) {
  var o = {};
  x.results.forEach(function (r) {
    var p = (r.sick && x.makeup.own ? x.makeup : x).tasks.map(function (t) { return r.points[t.id] === undefined ? null : r.points[t.id]; });
    if (r.sick || p.some(function (v) { return v !== null; })) { o[r.studentId] = [r.sick, p]; }
  });
  return o;
}
test('CSV: Export und Import ergeben dieselbe Tabelle (auch nach Umweg über Excel)', function () {
  var m = mkExam();
  D.updateStudent(m.cls, m.s[3].id, { lastName: '=SUM(A1)', firstName: 'O;"x"' });
  m.fill(0, [10, 9.5, 9.5]); m.fill(1, [0, 2.5, null]); m.fill(3, [1, 1, 1]);
  D.setExamSick(m.cls, m.x.id, m.s[2].id, true);
  D.setMakeupOwn(m.cls, m.x.id, true);
  D.setExamPoint(m.cls, m.x.id, m.s[2].id, m.x.makeup.tasks[1].id, 4.5);
  D.setExamBounds(m.cls, m.x.id, false, [5, 11, 16, 20, 25]);
  var csv = D.examToCSV(m.cls, m.x);
  assert.ok(csv.indexOf('Aufg. 1.2') > 0 && csv.indexOf('9,5') > 0 && csv.indexOf("'=SUM(A1)") > 0);
  var excel = csv.split('\r\n').map(function (l) { return l === '' ? ';;;;;;;;;' : l + ';;'; }).join('\r\n');
  [csv, '\uFEFF' + csv, excel].forEach(function (text) {
    var p = D.parseExamCSV(text, m.cls);
    assert.deepStrictEqual(p.errors, []); assert.deepStrictEqual(p.warnings, []);
    var before = m.x.id, y = D.applyExamImport(m.cls, null, p);
    assert.notStrictEqual(y.id, before);
    assert.deepStrictEqual(results(y), results(m.x));
    assert.deepStrictEqual(y.bounds, m.x.bounds); assert.strictEqual(y.makeup.own, true); assert.strictEqual(y.date, m.x.date);
    assert.strictEqual(D.examToCSV(m.cls, y), csv);
  });
  assert.deepStrictEqual(D.validateState(m.st), []);
  var n = m.cls.exams.length;
  D.applyExamImport(m.cls, m.x.id, D.parseExamCSV(csv, m.cls));
  assert.strictEqual(m.cls.exams.length, n);
  assert.deepStrictEqual(D.validateState(m.st), []);
});
test('CSV: geänderte Punkte werden übernommen, Summe/Note neu berechnet, automatischer Schlüssel folgt dem Maximum', function () {
  var m = mkExam();
  m.fill(0, [10, 9.5, 9.5]);
  var csv = D.examToCSV(m.cls, m.x).replace('10;9,5;9,5;29;1;', '0;0;1;29;1;').replace('Maximum;;10;9,5;9,5;29', 'Maximum;;20;9,5;9,5;39');
  var p = D.parseExamCSV(csv, m.cls);
  assert.deepStrictEqual(p.errors, []);
  assert.ok(/neu berechnet/.test(p.warnings.join()));
  D.applyExamImport(m.cls, m.x.id, p);
  assert.strictEqual(m.x.bounds, null);
  assert.strictEqual(D.examRow(m.x, m.s[0].id).sum, 1); assert.strictEqual(D.examRow(m.x, m.s[0].id).grade, 6);
  var noId = D.examToCSV(m.cls, m.x).split(m.s[0].id).join('');
  assert.deepStrictEqual(D.parseExamCSV(noId, m.cls).errors, [], 'Zuordnung über den Namen');
});
test('CSV: fehlerhafte Dateien werden mit Zeilenangabe abgewiesen, ohne etwas zu ändern', function () {
  var m = mkExam();
  m.fill(0, [10, 9.5, 9.5]);
  var csv = D.examToCSV(m.cls, m.x), json = JSON.stringify(m.st);
  function errs(a, b) { assert.ok(csv.indexOf(a) >= 0, a); return D.parseExamCSV(csv.replace(a, b), m.cls).errors.join(' | '); }
  assert.ok(/keine Leistungsnachweis-Datei/.test(D.parseExamCSV('Nachname;Vorname\r\nA;B', m.cls).errors[0]));
  assert.ok(/keine Leistungsnachweis-Datei/.test(D.parseExamCSV('', m.cls).errors[0]));
  assert.ok(/nicht unterstützt/.test(errs('Format 1', 'Format 9')));
  assert.ok(/Zeile 11: .*mehr als das Maximum 10/.test(errs('10;9,5;9,5;29;1;', '11;9,5;9,5;29;1;')));
  assert.ok(/„2,3“ ist keine gültige/.test(errs('10;9,5;9,5;29;1;', '2,3;9,5;9,5;29;1;')));
  assert.ok(/„abc“ ist keine gültige/.test(errs('10;9,5;9,5;29;1;', 'abc;9,5;9,5;29;1;')));
  assert.ok(/nicht vorhanden/.test(errs('Nach1;Vor1;;;;;;;' + m.s[1].id, 'Fremd;Person;;;;;;;')));
  assert.ok(/doppelt/.test(errs('Nach1;Vor1;;;;;;;' + m.s[1].id, 'Nach0;Vor0;;;;;;;')));
  assert.ok(/verschiedenen Schülern/.test(errs('Nach1;Vor1', 'Nach2;Vor2')));
  assert.ok(/Datum/.test(errs('12.10.2026', '31.02.2026')));
  assert.ok(/kein gültiges Maximum/.test(errs('Maximum;;10;', 'Maximum;;zehn;')));
  assert.ok(/fehlt die Zeile „Maximum“/.test(errs('Maximum', 'Max')));
  assert.ok(/Notenschlüssel/.test(errs('5;6;11,5', '5;60;11,5')));
  assert.ok(/fehlt/.test(errs('Hauptliste', 'Liste')));
  var bad = D.parseExamCSV(csv.replace('Nach1;Vor1', 'Nach2;Vor2'), m.cls);
  throws(function () { D.applyExamImport(m.cls, null, bad); }, /Fehler/);
  assert.strictEqual(JSON.stringify(m.st), json);
});
test('Punkteverteilung als HTML: Bereiche und Durchschnitt, keine Schülernamen', function () {
  var m = mkExam();
  D.renameExam(m.cls, m.x.id, { title: 'Ex <1>', date: '2026-10-12' });
  m.fill(0, [10, 9.5, 9.5]); m.fill(1, [5, 5, 3]);
  var html = D.examKeyHTML(m.cls, m.x);
  assert.ok(html.indexOf('Maximal 29 Punkte') > 0 && html.indexOf('<td>20,5 – 24,5</td>') > 0 && html.indexOf('value="2,50"') > 0);
  assert.ok(html.indexOf('Ex &lt;1&gt;') > 0 && html.indexOf('Nach0') < 0 && html.indexOf('Vor1') < 0);
});

console.log('\n' + passed + ' bestanden, ' + failed + ' fehlgeschlagen');
process.exit(failed ? 1 : 0);
