/*
 * Sitzplan Claude – Fachlogik ohne Oberfläche.
 * Läuft unverändert im Android-WebView (window.Domain) und in Node (Tests).
 * Syntax bewusst kompatibel zu älteren WebView-Versionen (kein ?., kein ??, kein Objekt-Spread).
 */
(function (root, factory) {
  var D = factory();
  if (typeof module === 'object' && module.exports) { module.exports = D; } else { root.Domain = D; }
})(this, function () {
  'use strict';

  var DATA_VERSION = 10;
  /** Herkunft einer Note: '' = Unterrichtsbeobachtung/direkt, 'abfrage' = aus einer Abfrage */
  var GRADE_SOURCES = ['', 'abfrage'];
  var CRYPTO_FORMAT = 1;
  var APP_VERSION = '2.8.0-claude';
  var NOTE_TEXT_MAX = 2000;
  var NAME_MAX = 100;
  var PLAN_NAME_MAX = 80;
  var TEMPLATE_NAME_MAX = 80;
  var TEMPLATE_MAX = 100;
  var LIST_MAX = 200;
  var LIST_ENTRIES_MAX = 1000;
  var LIST_NAME_MAX = 100;
  var GRID_MIN = 1;
  var GRID_MAX = 60;
  var AUTO_MIN_COLS = 8;
  var AUTO_MIN_ROWS = 6;
  var SYMBOLS = ['+', 'o', '-'];
  var DEFAULT_LETTERS = ['z', 'y', 'x', 'w', 'v', 'u'];
  var COMBOS = ['3,0,0', '2,1,0', '2,0,1', '1,2,0', '1,1,1', '1,0,2', '0,3,0', '0,2,1', '0,1,2', '0,0,3'];
  var DEFAULT_RULES = {
    '3,0,0': [1], '2,1,0': [1, 2], '2,0,1': [], '1,2,0': [2], '1,1,1': [],
    '1,0,2': [], '0,3,0': [2, 3], '0,2,1': [3], '0,1,2': [4], '0,0,3': [5, 6]
  };
  var WD_NAMES = ['', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  var WD_LONG = ['', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

  // ------------------------------------------------------------------ Fehler
  function DomainError(msg) {
    var e = new Error(msg);
    e.domain = true;
    return e;
  }
  function fail(msg) { throw DomainError(msg); }

  // ------------------------------------------------------------------ IDs
  var nodeCrypto = null;
  try { if (typeof require === 'function') { nodeCrypto = require('crypto'); } } catch (e) { nodeCrypto = null; }
  function randHex(n) {
    var bytes;
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      bytes = new Uint8Array(n);
      window.crypto.getRandomValues(bytes);
    } else if (nodeCrypto) {
      bytes = nodeCrypto.randomBytes(n);
    } else {
      bytes = [];
      for (var i = 0; i < n; i++) { bytes.push(Math.floor(Math.random() * 256)); }
    }
    var s = '';
    for (var j = 0; j < n; j++) { s += (bytes[j] < 16 ? '0' : '') + bytes[j].toString(16); }
    return s;
  }
  function uid(prefix) { return (prefix || 'x') + Date.now().toString(36) + randHex(6); }

  // ------------------------------------------------------------------ Datum
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function isoFromLocal(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayISO() { return isoFromLocal(new Date()); }
  function nowISO() { return new Date().toISOString(); }
  function parseISO(s) {
    if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) { return null; }
    var p = s.split('-').map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    if (d.getUTCFullYear() !== p[0] || d.getUTCMonth() !== p[1] - 1 || d.getUTCDate() !== p[2]) { return null; }
    return d;
  }
  function isISO(s) { return parseISO(s) !== null; }
  /** Deutsche Datumseingabe TT.MM.JJJJ (auch T.M.JJJJ) in einen internen Datumswert; ISO wird ebenfalls angenommen. Ungültig: null. */
  function parseDE(s) {
    var t = trim(s);
    if (isISO(t)) { return t; }
    var m = /^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/.exec(t);
    if (!m) { return null; }
    var iso = m[3] + '-' + pad(parseInt(m[2], 10)) + '-' + pad(parseInt(m[1], 10));
    return isISO(iso) ? iso : null;
  }
  /** Vorbelegung Schuljahresbeginn: 15.09. des laufenden Schuljahres (ab 1. August das aktuelle Jahr, sonst das Vorjahr). */
  function defaultSchoolStart(todayIso) {
    var p = (todayIso || todayISO()).split('-').map(Number);
    return (p[1] >= 8 ? p[0] : p[0] - 1) + '-09-15';
  }
  function addDays(s, n) {
    var d = parseISO(s);
    d.setUTCDate(d.getUTCDate() + n);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  function weekday(s) { var w = parseISO(s).getUTCDay(); return w === 0 ? 7 : w; }
  function fmtShort(s) { if (!s) { return '–'; } var p = s.split('-'); return p[2] + '.' + p[1] + '.'; }
  function fmtLong(s) { if (!s) { return '–'; } var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function fmtWdShort(s) { return WD_NAMES[weekday(s)] + ' ' + fmtShort(s); }
  function fmtStamp(iso) {
    if (!iso) { return '–'; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return iso; }
    return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // ------------------------------------------------------------------ Hilfen
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function trim(s) { return (s == null ? '' : String(s)).replace(/^\s+|\s+$/g, ''); }
  function lc(s) { return trim(s).toLocaleLowerCase('de-DE'); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
  function removeWhere(list, pred) {
    var removed = [];
    for (var i = list.length - 1; i >= 0; i--) { if (pred(list[i])) { removed.push(list.splice(i, 1)[0]); } }
    return removed;
  }
  function cmpStr(a, b) { return String(a).localeCompare(String(b), 'de-DE', { sensitivity: 'base' }); }
  function isInt(v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; }

  // ------------------------------------------------------------------ Zustand
  function defaultSettings() {
    return {
      gradeLetters: DEFAULT_LETTERS.slice(),
      rules: clone(DEFAULT_RULES),
      suggestEnabled: true,
      suggestAfterNote: true,
      suggestOnRetap: true,
      restoreLastZoom: false
    };
  }
  function emptyState() {
    return {
      dataVersion: DATA_VERSION,
      settings: defaultSettings(),
      classes: [],
      templates: [],
      checklists: { lists: [], selectedId: null },
      ui: { lastClassId: null }
    };
  }
  function classById(state, id) { return byId(state.classes, id); }

  // ------------------------------------------------------------------ Klassen & Termine
  function checkWeekdays(wds) {
    if (!Array.isArray(wds) || wds.length === 0) { fail('Bitte mindestens einen Unterrichtswochentag wählen.'); }
    var out = [];
    wds.forEach(function (w) {
      if (!isInt(w) || w < 1 || w > 7) { fail('Ungültiger Wochentag.'); }
      if (out.indexOf(w) < 0) { out.push(w); }
    });
    return out.sort();
  }
  function checkClassFields(f) {
    var name = trim(f.name), subject = trim(f.subject), year = trim(f.schoolYear);
    if (!name) { fail('Bitte eine Klassenbezeichnung eingeben.'); }
    if (name.length > NAME_MAX || subject.length > NAME_MAX || year.length > NAME_MAX) { fail('Eingaben sind zu lang (höchstens 100 Zeichen).'); }
    if (!year) { fail('Bitte das Schuljahr eingeben, z. B. 2026/27.'); }
    if (!isISO(f.start)) { fail('Beginn des Schuljahres bitte als gültiges Datum im Format TT.MM.JJJJ eingeben, z. B. 15.09.2026.'); }
    if (!isISO(f.end)) { fail('Ende des Schuljahres bitte als gültiges Datum im Format TT.MM.JJJJ eingeben, z. B. 31.07.2027.'); }
    if (f.end < f.start) { fail('Das Ende des Schuljahres liegt vor dem Beginn.'); }
    if (parseISO(f.end) - parseISO(f.start) > 1000 * 86400000) { fail('Der Zeitraum ist zu lang (höchstens 1000 Tage).'); }
    return { name: name, subject: subject, schoolYear: year, start: f.start, end: f.end };
  }
  function sortLessons(cls) { cls.lessons.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }); }
  function ruleCovers(rule, date) {
    return date >= rule.from && (!rule.to || date <= rule.to) && rule.weekdays.indexOf(weekday(date)) >= 0;
  }
  function isRegularDate(cls, date) {
    if (date < cls.start || date > cls.end) { return false; }
    if (cls.excluded.indexOf(date) >= 0) { return false; }
    for (var i = 0; i < cls.rules.length; i++) { if (ruleCovers(cls.rules[i], date)) { return true; } }
    return false;
  }
  function lessonByDate(cls, date) {
    for (var i = 0; i < cls.lessons.length; i++) { if (cls.lessons[i].date === date) { return cls.lessons[i]; } }
    return null;
  }
  function ensureRegularLessons(cls, fromDate, toDate) {
    var d = fromDate && fromDate > cls.start ? fromDate : cls.start;
    var end = toDate && toDate < cls.end ? toDate : cls.end;
    var added = [];
    while (d <= end) {
      if (isRegularDate(cls, d) && !lessonByDate(cls, d)) {
        var L = { id: uid('t'), date: d, extra: false };
        cls.lessons.push(L);
        added.push(L);
      }
      d = addDays(d, 1);
    }
    sortLessons(cls);
    return added;
  }
  function ensureLesson(cls, date) {
    if (!isISO(date)) { fail('Bitte ein gültiges Datum wählen.'); }
    var L = lessonByDate(cls, date);
    if (L) { return { lesson: L, created: false }; }
    L = { id: uid('t'), date: date, extra: !isRegularDate(cls, date) };
    cls.lessons.push(L);
    sortLessons(cls);
    return { lesson: L, created: true };
  }
  function lessonUsed(cls, lessonId) {
    var i;
    for (i = 0; i < cls.notes.length; i++) { if (cls.notes[i].lessonId === lessonId) { return true; } }
    for (i = 0; i < cls.grades.length; i++) { if (cls.grades[i].lessonId === lessonId) { return true; } }
    for (i = 0; i < cls.sick.length; i++) { if (cls.sick[i].lessonId === lessonId) { return true; } }
    return false;
  }
  function lessonDate(cls, lessonId) { var L = byId(cls.lessons, lessonId); return L ? L.date : null; }

  function newPlanObj(name) {
    return { id: uid('p'), name: name, cols: AUTO_MIN_COLS, rows: AUTO_MIN_ROWS, computerRoom: false, seats: [], view: null };
  }

  function createClass(state, f) {
    var c = checkClassFields(f);
    var wds = checkWeekdays(f.weekdays);
    var cls = {
      id: uid('k'), name: c.name, subject: c.subject, schoolYear: c.schoolYear, start: c.start, end: c.end,
      seq: 0, createdAt: nowISO(),
      rules: [{ id: uid('r'), weekdays: wds, from: c.start, to: null }],
      excluded: [], lessons: [], students: [], rounds: [], notes: [], grades: [], sick: [], exams: [],
      plans: [], activePlanId: null, sort: 'last'
    };
    var p = newPlanObj('Sitzplan 1');
    cls.plans.push(p);
    cls.activePlanId = p.id;
    ensureRegularLessons(cls);
    state.classes.push(cls);
    state.ui.lastClassId = cls.id;
    return cls;
  }
  function updateClass(cls, f) {
    var c = checkClassFields(f);
    var oldStart = cls.start, oldEnd = cls.end;
    cls.name = c.name; cls.subject = c.subject; cls.schoolYear = c.schoolYear;
    cls.start = c.start; cls.end = c.end;
    if (oldStart !== c.start || oldEnd !== c.end) {
      if (cls.rules.length) { if (cls.rules[0].from > c.start || cls.rules[0].from === oldStart) { cls.rules[0].from = c.start; } }
      removeWhere(cls.lessons, function (L) {
        return (L.date < c.start || L.date > c.end) && !L.extra && !lessonUsed(cls, L.id);
      });
      cls.lessons.forEach(function (L) { if (L.date < c.start || L.date > c.end) { L.extra = true; } });
      ensureRegularLessons(cls);
    }
    return cls;
  }
  function deleteClass(state, classId) {
    removeWhere(state.classes, function (k) { return k.id === classId; });
    if (state.ui.lastClassId === classId) { state.ui.lastClassId = state.classes.length ? state.classes[0].id : null; }
  }

  /** Standard-Eintragsdatum: heute, falls Termin; sonst letzter Termin vor heute; nie ein zukünftiger. */
  function defaultEntryDate(cls, today) {
    var best = null;
    for (var i = 0; i < cls.lessons.length; i++) {
      var d = cls.lessons[i].date;
      if (d === today) { return today; }
      if (d < today && (!best || d > best)) { best = d; }
    }
    return best;
  }

  function addExtraLesson(cls, date) {
    var r = ensureLesson(cls, date);
    if (!r.created) { fail('Für den ' + fmtLong(date) + ' gibt es bereits einen Termin.'); }
    var i = cls.excluded.indexOf(date);
    if (i >= 0) { cls.excluded.splice(i, 1); }
    r.lesson.extra = !isRegularDate(cls, date);
    return r.lesson;
  }
  /** Freien Tag ausschließen bzw. leeren Termin löschen. Benutzte Termine sind geschützt. */
  function removeLessonDate(cls, date) {
    var L = lessonByDate(cls, date);
    if (L && lessonUsed(cls, L.id)) { fail('Der Termin ' + fmtLong(date) + ' enthält bereits Einträge (Notizen, Noten oder Krankmeldungen) und kann nicht gelöscht werden.'); }
    if (L) { removeWhere(cls.lessons, function (x) { return x.id === L.id; }); }
    var regularWithout = date >= cls.start && date <= cls.end && cls.rules.some(function (r) { return ruleCovers(r, date); });
    if (regularWithout && cls.excluded.indexOf(date) < 0) { cls.excluded.push(date); cls.excluded.sort(); }
    if (!L && !regularWithout) { fail('Am ' + fmtLong(date) + ' gibt es keinen Termin.'); }
  }

  function mergeLessonInto(cls, keepId, dropId) {
    if (keepId === dropId) { return; }
    cls.notes.forEach(function (n) { if (n.lessonId === dropId) { n.lessonId = keepId; } });
    cls.grades.forEach(function (g) { if (g.lessonId === dropId) { g.lessonId = keepId; } });
    var sickKeep = {};
    cls.sick.forEach(function (s) { if (s.lessonId === keepId) { sickKeep[s.studentId] = true; } });
    removeWhere(cls.sick, function (s) { return s.lessonId === dropId && sickKeep[s.studentId]; });
    cls.sick.forEach(function (s) { if (s.lessonId === dropId) { s.lessonId = keepId; sickKeep[s.studentId] = true; } });
    removeWhere(cls.lessons, function (L) { return L.id === dropId; });
  }

  /** Ganze Datumsspalte ändern (stabile Termin-ID bleibt; trifft sie auf ein belegtes Datum, wird zusammengeführt). */
  function changeLessonDate(cls, lessonId, newDate) {
    if (!isISO(newDate)) { fail('Bitte ein gültiges Datum wählen.'); }
    var L = byId(cls.lessons, lessonId);
    if (!L) { fail('Termin nicht gefunden.'); }
    if (L.date === newDate) { return { merged: false, lessonId: L.id }; }
    var oldDate = L.date;
    var target = lessonByDate(cls, newDate);
    var wasRegular = isRegularDate(cls, oldDate);
    if (target) {
      mergeLessonInto(cls, target.id, L.id);
      if (wasRegular && cls.excluded.indexOf(oldDate) < 0) { cls.excluded.push(oldDate); cls.excluded.sort(); }
      return { merged: true, lessonId: target.id };
    }
    L.date = newDate;
    if (wasRegular && cls.excluded.indexOf(oldDate) < 0) { cls.excluded.push(oldDate); cls.excluded.sort(); }
    var ex = cls.excluded.indexOf(newDate);
    if (ex >= 0) { cls.excluded.splice(ex, 1); }
    L.extra = !isRegularDate(cls, newDate);
    sortLessons(cls);
    return { merged: false, lessonId: L.id };
  }

  function currentRule(cls) { return cls.rules[cls.rules.length - 1]; }
  function currentWeekdays(cls) { var r = currentRule(cls); return r ? r.weekdays.slice() : []; }

  /** „Neuer Stundenplan – ab heute“ */
  function applyNewSchedule(cls, weekdays, today) {
    var wds = checkWeekdays(weekdays);
    if (!isISO(today)) { fail('Ungültiges Datum.'); }
    var yesterday = addDays(today, -1);
    var kept = [], removed = [];
    cls.rules = cls.rules.filter(function (r) { return r.from <= yesterday; });
    cls.rules.forEach(function (r) { if (!r.to || r.to > yesterday) { r.to = yesterday; } });
    cls.rules.push({ id: uid('r'), weekdays: wds, from: today < cls.start ? cls.start : today, to: null });
    cls.lessons = cls.lessons.filter(function (L) {
      if (L.date < today) { return true; }
      if (isRegularDate(cls, L.date)) { L.extra = false; return true; }
      if (L.extra) { return true; }
      if (lessonUsed(cls, L.id)) { L.extra = true; kept.push(L.date); return true; }
      removed.push(L.date);
      return false;
    });
    var added = ensureRegularLessons(cls, today).map(function (L) { return L.date; });
    return { removed: removed, kept: kept, added: added };
  }

  /**
   * „Eingabefehler – bisherige Datumszuordnung korrigieren“.
   * mapping: { alterWochentag: neuerWochentag | 0 (entfällt) } – muss für jeden alten Wochentag ausdrücklich gesetzt sein.
   */
  function applyScheduleCorrection(cls, mapping, newWeekdays) {
    var wds = checkWeekdays(newWeekdays);
    var rule = currentRule(cls);
    if (!rule) { fail('Kein Stundenplan vorhanden.'); }
    var oldWds = rule.weekdays.slice();
    oldWds.forEach(function (w) {
      var m = mapping[w];
      if (m === undefined || m === null || m === '') { fail('Bitte für ' + WD_LONG[w] + ' ausdrücklich einen neuen Wochentag zuordnen.'); }
      m = Number(m);
      if (m !== 0 && wds.indexOf(m) < 0) { fail('Die Zuordnung für ' + WD_LONG[w] + ' muss einer der neuen Unterrichtstage sein.'); }
    });
    var inRule = function (d) { return d >= rule.from && (!rule.to || d <= rule.to); };
    var changes = [], removed = [], keptExtra = [], merges = [];
    var affected = cls.lessons.filter(function (L) { return !L.extra && inRule(L.date) && oldWds.indexOf(weekday(L.date)) >= 0; });
    affected.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var affectedIds = {};
    affected.forEach(function (L) { affectedIds[L.id] = true; });
    // Zielbelegung: Datum -> Termin-ID, zunächst alle nicht betroffenen Termine
    var occupied = {};
    cls.lessons.forEach(function (L) { if (!affectedIds[L.id]) { occupied[L.date] = L.id; } });
    var plan = [];
    affected.forEach(function (L) {
      var w = weekday(L.date), m = Number(mapping[w]);
      if (m === 0) {
        if (lessonUsed(cls, L.id)) { keptExtra.push(L.date); plan.push({ L: L, to: L.date, extra: true }); occupied[L.date] = occupied[L.date] || L.id; }
        else { removed.push(L.date); plan.push({ L: L, remove: true }); }
        return;
      }
      plan.push({ L: L, to: addDays(L.date, m - w) });
    });
    // Zuerst Ziele ohne Kollision festlegen, dann zusammenführen
    plan.forEach(function (p) {
      if (p.remove || p.extra) { return; }
      changes.push({ lessonId: p.L.id, from: p.L.date, to: p.to });
    });
    // Ausführen
    plan.forEach(function (p) {
      if (p.remove) { removeWhere(cls.lessons, function (x) { return x.id === p.L.id; }); }
      else if (p.extra) { p.L.extra = true; }
    });
    var targetOf = {};
    Object.keys(occupied).forEach(function (d) { targetOf[d] = occupied[d]; });
    plan.forEach(function (p) {
      if (p.remove || p.extra) { return; }
      var existing = targetOf[p.to];
      if (existing && existing !== p.L.id && byId(cls.lessons, existing)) {
        merges.push({ from: p.L.date, to: p.to });
        mergeLessonInto(cls, existing, p.L.id);
      } else {
        p.L.date = p.to;
        targetOf[p.to] = p.L.id;
      }
    });
    // Ausgeschlossene Tage mitverschieben
    cls.excluded = cls.excluded.map(function (d) {
      if (!inRule(d) || oldWds.indexOf(weekday(d)) < 0) { return d; }
      var m = Number(mapping[weekday(d)]);
      return m === 0 ? null : addDays(d, m - weekday(d));
    }).filter(function (d, i, arr) { return d && arr.indexOf(d) === i; }).sort();
    rule.weekdays = wds;
    cls.lessons.forEach(function (L) { if (L.extra && isRegularDate(cls, L.date)) { L.extra = false; } });
    var added = ensureRegularLessons(cls, rule.from, rule.to || cls.end).map(function (L) { return L.date; });
    sortLessons(cls);
    return { changes: changes, removed: removed, keptExtra: keptExtra, merges: merges, added: added };
  }

  // ------------------------------------------------------------------ Schüler
  function checkName(v, label, required) {
    var t = trim(v);
    if (required && !t) { fail(label + ' ist ein Pflichtfeld.'); }
    if (t.length > NAME_MAX) { fail(label + ' ist zu lang (höchstens 100 Zeichen).'); }
    return t;
  }
  function addStudent(cls, f) {
    var s = {
      id: uid('s'),
      lastName: checkName(f.lastName, 'Nachname', true),
      firstName: checkName(f.firstName, 'Vorname', true),
      nickname: checkName(f.nickname, 'Spitzname', false),
      extId: checkName(f.extId, 'Externe Schüler-ID', false),
      legacyName: '',
      archived: false,
      createdAt: nowISO()
    };
    cls.students.push(s);
    return s;
  }
  function updateStudent(cls, sid, f) {
    var s = byId(cls.students, sid);
    if (!s) { fail('Schüler nicht gefunden.'); }
    var ln = checkName(f.lastName, 'Nachname', true);
    var fn = checkName(f.firstName, 'Vorname', true);
    var nn = checkName(f.nickname, 'Spitzname', false);
    var ex = checkName(f.extId, 'Externe Schüler-ID', false);
    s.lastName = ln; s.firstName = fn; s.nickname = nn; s.extId = ex;
    if (ln && fn) { s.legacyName = s.legacyName || ''; }
    return s;
  }
  function setNickname(cls, sid, nick) {
    var s = byId(cls.students, sid);
    if (!s) { fail('Schüler nicht gefunden.'); }
    s.nickname = checkName(nick, 'Spitzname', false);
    return s;
  }
  function studentHasEntries(cls, sid) {
    function has(list) { for (var i = 0; i < list.length; i++) { if (list[i].studentId === sid) { return true; } } return false; }
    return has(cls.notes) || has(cls.grades) || has(cls.sick) || has(cls.rounds) ||
      cls.exams.some(function (x) { return x.results.some(function (r) { return r.studentId === sid && (r.sick || Object.keys(r.points).length); }); });
  }
  function freeSeatsOfStudent(cls, sid) {
    cls.plans.forEach(function (p) { p.seats.forEach(function (st) { if (st.studentId === sid) { st.studentId = null; } }); });
  }
  function archiveStudent(cls, sid) {
    var s = byId(cls.students, sid);
    if (!s) { fail('Schüler nicht gefunden.'); }
    s.archived = true;
    freeSeatsOfStudent(cls, sid);
  }
  function restoreStudent(cls, sid) {
    var s = byId(cls.students, sid);
    if (!s) { fail('Schüler nicht gefunden.'); }
    s.archived = false;
  }
  function deleteStudent(cls, sid) {
    if (studentHasEntries(cls, sid)) { fail('Der Schüler hat bereits Einträge und wird deshalb nur archiviert.'); }
    freeSeatsOfStudent(cls, sid);
    cls.exams.forEach(function (x) { removeWhere(x.results, function (r) { return r.studentId === sid; }); });
    removeWhere(cls.students, function (s) { return s.id === sid; });
  }
  function activeStudents(cls) { return cls.students.filter(function (s) { return !s.archived; }); }
  function sortStudents(list, mode) {
    return list.slice().sort(function (a, b) {
      var r = mode === 'first'
        ? (cmpStr(a.firstName, b.firstName) || cmpStr(a.lastName, b.lastName))
        : (cmpStr(a.lastName || a.legacyName, b.lastName || b.legacyName) || cmpStr(a.firstName, b.firstName));
      return r || (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : (a.id < b.id ? -1 : 1));
    });
  }
  function fullName(s) {
    if (!s.lastName && !s.firstName && s.legacyName) { return s.legacyName + ' (Vor-/Nachname ergänzen)'; }
    return (s.lastName || '?') + ', ' + (s.firstName || '?');
  }
  /** Beschriftungen im Sitzplanbereich: Spitzname > Vorname (+ Nachnamensinitiale bei doppelten Vornamen). Nie der volle Nachname. */
  function seatLabels(cls) {
    var counts = {};
    cls.students.forEach(function (s) {
      if (s.archived || trim(s.nickname) || !trim(s.firstName)) { return; }
      var k = lc(s.firstName);
      counts[k] = (counts[k] || 0) + 1;
    });
    var map = {};
    cls.students.forEach(function (s) {
      var nick = trim(s.nickname), first = trim(s.firstName), last = trim(s.lastName);
      if (nick) { map[s.id] = nick; return; }
      if (!first) { map[s.id] = 'Vorname ergänzen'; return; }
      if (!s.archived && counts[lc(first)] > 1 && last) { map[s.id] = first + ' ' + last.charAt(0).toLocaleUpperCase('de-DE'); return; }
      map[s.id] = first;
    });
    return map;
  }

  // ------------------------------------------------------------------ Durchgänge, Notizen, Noten
  function openRound(cls, sid) {
    for (var i = 0; i < cls.rounds.length; i++) { var r = cls.rounds[i]; if (r.studentId === sid && !r.closedAt) { return r; } }
    return null;
  }
  function roundsOf(cls, sid) {
    return cls.rounds.filter(function (r) { return r.studentId === sid; }).sort(function (a, b) { return a.seq - b.seq; });
  }
  function roundNumber(cls, round) { return roundsOf(cls, round.studentId).indexOf(round) + 1; }
  function startRound(cls, sid) {
    if (openRound(cls, sid)) { fail('Es gibt bereits einen offenen Durchgang.'); }
    var r = { id: uid('d'), studentId: sid, seq: ++cls.seq, openedAt: nowISO(), closedAt: null, gradeId: null, needsReview: false };
    cls.rounds.push(r);
    return r;
  }
  function noteSortFn(cls) {
    var dates = {};
    cls.lessons.forEach(function (L) { dates[L.id] = L.date; });
    return function (a, b) {
      var da = dates[a.lessonId] || '', db = dates[b.lessonId] || '';
      if (da !== db) { return da < db ? -1 : 1; }
      return a.order - b.order;
    };
  }
  function sortedNotes(cls, notes) { return notes.slice().sort(noteSortFn(cls)); }
  function notesOfRound(cls, roundId) { return sortedNotes(cls, cls.notes.filter(function (n) { return n.roundId === roundId; })); }
  function currentNotes(cls, sid) { var r = openRound(cls, sid); return r ? notesOfRound(cls, r.id) : []; }
  function validGrades(cls, sid) {
    return sortedNotes(cls, cls.grades.filter(function (g) { return g.studentId === sid && !g.deleted; }));
  }
  function gradeCount(cls, sid) { return validGrades(cls, sid).length; }
  function isReady(cls, sid) { return currentNotes(cls, sid).length >= 2; }
  function checkSymbol(sym) { if (SYMBOLS.indexOf(sym) < 0) { fail('Ungültiges Symbol.'); } }
  function checkText(text) {
    var t = text == null ? '' : String(text);
    if (t.length > NOTE_TEXT_MAX) { fail('Die Anmerkung ist zu lang (höchstens ' + NOTE_TEXT_MAX + ' Zeichen).'); }
    return t;
  }
  function activeStudent(cls, sid) {
    var s = byId(cls.students, sid);
    if (!s) { fail('Schüler nicht gefunden.'); }
    if (s.archived) { fail('Der Schüler ist archiviert.'); }
    return s;
  }

  /** Neue Symbolnotiz. roundId optional (Klassenliste: ausdrücklich gewählter Durchgang). */
  function addNote(cls, sid, symbol, date, text, roundId) {
    checkSymbol(symbol);
    var t = checkText(text);
    activeStudent(cls, sid);
    var round;
    if (roundId && roundId !== 'open') {
      round = byId(cls.rounds, roundId);
      if (!round || round.studentId !== sid) { fail('Durchgang nicht gefunden.'); }
    }
    var L = ensureLesson(cls, date);
    if (!round) { round = openRound(cls, sid) || startRound(cls, sid); }
    if (round.closedAt) { round.needsReview = true; }
    var n = { id: uid('n'), studentId: sid, roundId: round.id, lessonId: L.lesson.id, symbol: symbol, text: t, order: ++cls.seq, createdAt: nowISO() };
    cls.notes.push(n);
    return { note: n, lessonCreated: L.created };
  }
  function editNote(cls, noteId, f) {
    var n = byId(cls.notes, noteId);
    if (!n) { fail('Notiz nicht gefunden.'); }
    var round = byId(cls.rounds, n.roundId);
    var result = { lessonCreated: false };
    if (f.text !== undefined) { n.text = checkText(f.text); }
    if (f.symbol !== undefined && f.symbol !== n.symbol) {
      checkSymbol(f.symbol);
      n.symbol = f.symbol;
      if (round && round.closedAt) { round.needsReview = true; }
    }
    if (f.date !== undefined && f.date !== lessonDate(cls, n.lessonId)) {
      var L = ensureLesson(cls, f.date);
      n.lessonId = L.lesson.id;
      result.lessonCreated = L.created;
    }
    return result;
  }
  function deleteNote(cls, noteId) {
    var n = byId(cls.notes, noteId);
    if (!n) { fail('Notiz nicht gefunden.'); }
    var round = byId(cls.rounds, n.roundId);
    if (round && round.closedAt) { round.needsReview = true; }
    removeWhere(cls.notes, function (x) { return x.id === noteId; });
  }
  function lastNote(cls, sid) {
    var all = cls.notes.filter(function (n) { return n.studentId === sid; });
    if (!all.length) { return null; }
    all.sort(function (a, b) { return b.order - a.order; });
    return all[0];
  }

  function comboKey(notes) {
    var p = 0, o = 0, m = 0;
    notes.forEach(function (n) { if (n.symbol === '+') { p++; } else if (n.symbol === 'o') { o++; } else { m++; } });
    return p + ',' + o + ',' + m;
  }
  /** Vorschlag aus den letzten drei Notizen des offenen Durchgangs (Reihenfolge egal). */
  function suggestion(cls, sid, settings) {
    if (!settings.suggestEnabled) { return null; }
    var notes = currentNotes(cls, sid);
    if (notes.length < 3) { return null; }
    var last3 = notes.slice(-3);
    var key = comboKey(last3);
    var grades = (settings.rules[key] || []).slice();
    if (!grades.length) { return null; }
    return { key: key, grades: grades, symbols: last3.map(function (n) { return n.symbol; }) };
  }
  function suggestionForSymbols(symbols, rules) {
    var key = comboKey(symbols.slice(-3).map(function (s) { return { symbol: s }; }));
    return symbols.length < 3 ? [] : (rules[key] || []).slice();
  }

  function checkGradeValue(v) { if (!isInt(v) || v < 1 || v > 6) { fail('Ungültige Note (1 bis 6).'); } }
  /** Note vergeben: offener Durchgang wird abgeschlossen; ohne offenen Durchgang wird erst beim Speichern einer angelegt. */
  function giveGrade(cls, sid, value, date, opts) {
    checkGradeValue(value);
    activeStudent(cls, sid);
    opts = opts || {};
    var r = openRound(cls, sid);
    if (opts.requireReady && (!r || notesOfRound(cls, r.id).length < 2)) { fail('Für eine reguläre Note werden mindestens zwei Notizen im offenen Durchgang benötigt. „Note direkt eintragen“ ist ohne Notizen möglich.'); }
    var L = ensureLesson(cls, date);
    if (!r) { r = startRound(cls, sid); }
    var source = opts.source || '';
    if (GRADE_SOURCES.indexOf(source) < 0) { fail('Unbekannte Herkunft der Note.'); }
    var now = nowISO();
    var g = {
      id: uid('g'), studentId: sid, roundId: r.id, lessonId: L.lesson.id, value: value, version: 1, source: source,
      order: ++cls.seq, createdAt: now,
      // Status lassen sich direkt beim Anlegen setzen (z. B. Note bereits mitgeteilt / bereits übertragen)
      transferredVersion: opts.transferred ? 1 : 0, transferredAt: opts.transferred ? now : null,
      toldVersion: opts.told ? 1 : 0, toldAt: opts.told ? now : null,
      deleted: false, deletedAt: null, history: [{ version: 1, value: value, at: now }]
    };
    cls.grades.push(g);
    r.closedAt = now;
    r.gradeId = g.id;
    return { grade: g, lessonCreated: L.created };
  }
  /** Gültige Noten eines Schülers, die in ihrer aktuellen Version noch nicht mitgeteilt sind. */
  function untoldGrades(cls, sid) { return validGrades(cls, sid).filter(function (g) { return g.toldVersion !== g.version; }); }
  /** Zoomstufe der Klassenliste (gerätebezogene Ansichtseinstellung, kein fachlicher Inhalt). */
  var LIST_ZOOM_MIN = 0.6, LIST_ZOOM_MAX = 1.6;
  function setListZoom(state, z) {
    if (typeof z !== 'number' || isNaN(z)) { fail('Ungültige Zoomstufe.'); }
    state.ui.listZoom = Math.round(Math.min(LIST_ZOOM_MAX, Math.max(LIST_ZOOM_MIN, z)) * 100) / 100;
    return state.ui.listZoom;
  }
  function gradeStatus(g) {
    return {
      told: g.toldVersion === g.version,
      transferred: g.transferredVersion === g.version,
      transferReview: g.transferredVersion > 0 && g.transferredVersion !== g.version
    };
  }
  function editGrade(cls, gradeId, f) {
    var g = byId(cls.grades, gradeId);
    if (!g || g.deleted) { fail('Note nicht gefunden.'); }
    var res = { lessonCreated: false, valueChanged: false };
    if (f.value !== undefined && f.value !== g.value) {
      checkGradeValue(f.value);
      g.value = f.value;
      g.version += 1;
      g.history.push({ version: g.version, value: f.value, at: nowISO() });
      res.valueChanged = true; // neue Version: Mitteilung und Übertragung gelten erneut als offen
    }
    if (f.source !== undefined && f.source !== (g.source || '')) {
      if (GRADE_SOURCES.indexOf(f.source) < 0) { fail('Unbekannte Herkunft der Note.'); }
      g.source = f.source; // reine Kennzeichnung: keine neue Version, Status bleiben
    }
    if (f.date !== undefined && f.date !== lessonDate(cls, g.lessonId)) {
      var L = ensureLesson(cls, f.date);
      g.lessonId = L.lesson.id;
      res.lessonCreated = L.created;
    }
    return res;
  }
  function invalidateGrade(cls, gradeId) {
    var g = byId(cls.grades, gradeId);
    if (!g || g.deleted) { fail('Note nicht gefunden.'); }
    g.deleted = true;
    g.deletedAt = nowISO();
    var r = byId(cls.rounds, g.roundId);
    if (r && r.gradeId === g.id) {
      if (!openRound(cls, g.studentId)) { r.closedAt = null; r.gradeId = null; r.needsReview = false; }
      else { r.needsReview = true; }
    }
  }
  function setTold(cls, gradeId, on) {
    var g = byId(cls.grades, gradeId);
    if (!g || g.deleted) { fail('Note nicht gefunden.'); }
    if (on) { g.toldVersion = g.version; g.toldAt = nowISO(); } else { g.toldVersion = 0; g.toldAt = null; }
  }
  function toggleTold(cls, gradeId) {
    var g = byId(cls.grades, gradeId);
    if (!g) { fail('Note nicht gefunden.'); }
    setTold(cls, gradeId, g.toldVersion !== g.version);
    return g.toldVersion === g.version;
  }
  function setTransferred(cls, gradeId, on) {
    var g = byId(cls.grades, gradeId);
    if (!g || g.deleted) { fail('Note nicht gefunden.'); }
    if (on) { g.transferredVersion = g.version; g.transferredAt = nowISO(); } else { g.transferredVersion = 0; g.transferredAt = null; }
  }
  function openTransfers(cls, sid) {
    return cls.grades.filter(function (g) { return g.studentId === sid && !g.deleted && g.transferredVersion !== g.version; });
  }
  function markAllTransferred(cls, sid) {
    var list = openTransfers(cls, sid), now = nowISO();
    list.forEach(function (g) { g.transferredVersion = g.version; g.transferredAt = now; });
    return list.length;
  }
  function clearReview(cls, roundId) { var r = byId(cls.rounds, roundId); if (r) { r.needsReview = false; } }

  // ------------------------------------------------------------------ Krank
  function sickRecord(cls, sid, lessonId) {
    for (var i = 0; i < cls.sick.length; i++) { var s = cls.sick[i]; if (s.studentId === sid && s.lessonId === lessonId) { return s; } }
    return null;
  }
  function markSick(cls, sid, date) {
    activeStudent(cls, sid);
    var L = ensureLesson(cls, date);
    if (sickRecord(cls, sid, L.lesson.id)) { return { added: false, lessonCreated: L.created }; }
    cls.sick.push({ id: uid('k'), studentId: sid, lessonId: L.lesson.id, createdAt: nowISO() });
    return { added: true, lessonCreated: L.created };
  }
  function unmarkSick(cls, sid, date) {
    var L = lessonByDate(cls, date);
    if (!L) { return false; }
    return removeWhere(cls.sick, function (s) { return s.studentId === sid && s.lessonId === L.id; }).length > 0;
  }
  /** 'sick' (blau), 'lastSick' (hellblau, unmittelbar folgender Termin) oder null. */
  function sickState(cls, sid, date) {
    if (!date) { return null; }
    var cur = null, prev = null;
    for (var i = 0; i < cls.lessons.length; i++) {
      var L = cls.lessons[i];
      if (L.date < date) { prev = L; }
      else if (L.date === date) { cur = L; }
    }
    if (cur && sickRecord(cls, sid, cur.id)) { return 'sick'; }
    if (prev && sickRecord(cls, sid, prev.id)) { return 'lastSick'; }
    return null;
  }
  function sickCount(cls, sid, uptoDate) {
    var dates = {};
    cls.lessons.forEach(function (L) { dates[L.id] = L.date; });
    return cls.sick.filter(function (s) { return s.studentId === sid && (!uptoDate || (dates[s.lessonId] && dates[s.lessonId] <= uptoDate)); }).length;
  }
  function sickDates(cls, sid) {
    var dates = {};
    cls.lessons.forEach(function (L) { dates[L.id] = L.date; });
    return cls.sick.filter(function (s) { return s.studentId === sid; }).map(function (s) { return dates[s.lessonId]; }).filter(Boolean).sort();
  }

  // ------------------------------------------------------------------ Sitzpläne
  function planById(cls, id) { return byId(cls.plans, id); }
  function activePlan(cls) { return planById(cls, cls.activePlanId) || cls.plans[0]; }
  function checkPlanName(cls, name, exceptId) {
    var t = trim(name);
    if (!t) { fail('Bitte einen Plannamen eingeben.'); }
    if (t.length > PLAN_NAME_MAX) { fail('Der Planname ist zu lang (höchstens 80 Zeichen).'); }
    cls.plans.forEach(function (p) { if (p.id !== exceptId && lc(p.name) === lc(t)) { fail('Ein Plan mit dem Namen „' + t + '“ existiert bereits.'); } });
    return t;
  }
  function suggestPlanName(cls, base) {
    var b = base || 'Sitzplan', i = 1, name;
    do { name = b + ' ' + i; i++; } while (cls.plans.some(function (p) { return lc(p.name) === lc(name); }));
    return name;
  }
  function addPlan(cls, name) {
    var p = newPlanObj(checkPlanName(cls, name));
    cls.plans.push(p);
    cls.activePlanId = p.id;
    return p;
  }
  function copyPlan(cls, planId, name) {
    var src = planById(cls, planId);
    if (!src) { fail('Plan nicht gefunden.'); }
    var p = newPlanObj(checkPlanName(cls, name));
    p.cols = src.cols; p.rows = src.rows; p.computerRoom = src.computerRoom;
    p.seats = src.seats.map(function (s) { return { id: uid('s'), x: s.x, y: s.y, studentId: s.studentId }; });
    cls.plans.push(p);
    cls.activePlanId = p.id;
    return p;
  }
  function renamePlan(cls, planId, name) {
    var p = planById(cls, planId);
    if (!p) { fail('Plan nicht gefunden.'); }
    p.name = checkPlanName(cls, name, planId);
  }
  function deletePlan(cls, planId) {
    if (cls.plans.length <= 1) { fail('Mindestens ein Sitzplan muss erhalten bleiben.'); }
    removeWhere(cls.plans, function (p) { return p.id === planId; });
    if (cls.activePlanId === planId) { cls.activePlanId = cls.plans[0].id; }
  }
  function seatAt(plan, x, y) {
    for (var i = 0; i < plan.seats.length; i++) { if (plan.seats[i].x === x && plan.seats[i].y === y) { return plan.seats[i]; } }
    return null;
  }
  function inGrid(plan, x, y) { return isInt(x) && isInt(y) && x >= 0 && y >= 0 && x < plan.cols && y < plan.rows; }
  function addSeat(plan, x, y) {
    if (!inGrid(plan, x, y)) { fail('Der Platz liegt außerhalb des Rasters.'); }
    if (seatAt(plan, x, y)) { fail('Dort ist bereits ein Sitzplatz.'); }
    var s = { id: uid('s'), x: x, y: y, studentId: null };
    plan.seats.push(s);
    return s;
  }
  function moveSeat(plan, seatId, x, y) {
    var s = byId(plan.seats, seatId);
    if (!s) { fail('Sitzplatz nicht gefunden.'); }
    if (!inGrid(plan, x, y)) { fail('Der Platz liegt außerhalb des Rasters.'); }
    var other = seatAt(plan, x, y);
    if (other && other.id !== seatId) { fail('Sitzplätze dürfen sich nicht überlappen.'); }
    s.x = x; s.y = y;
  }
  function removeSeat(plan, seatId) {
    if (!removeWhere(plan.seats, function (s) { return s.id === seatId; }).length) { fail('Sitzplatz nicht gefunden.'); }
  }
  function maxSeats(plan) { return plan.computerRoom ? 2 : 1; }
  function seatsOfStudent(plan, sid) { return plan.seats.filter(function (s) { return s.studentId === sid; }); }
  /** Zuordnung mit Grenze je Plan. Standard: Tausch/Versetzen. Computerraum: bis zu zwei Plätze, erster bleibt unverändert. */
  function assignSeat(cls, plan, seatId, sid) {
    activeStudent(cls, sid);
    var seat = byId(plan.seats, seatId);
    if (!seat) { fail('Sitzplatz nicht gefunden.'); }
    if (seat.studentId === sid) { return { changed: false }; }
    var others = seatsOfStudent(plan, sid);
    if (!plan.computerRoom) {
      if (others.length > 1) { fail('Ungültiger Zustand: mehrere Plätze ohne Computerraum-Option.'); }
      var displaced = seat.studentId;
      if (others.length === 1) { others[0].studentId = displaced; }
      seat.studentId = sid;
      return { changed: true, swappedWith: others.length === 1 ? displaced : null, displaced: others.length === 1 ? null : displaced };
    }
    if (others.length >= 2) { fail('Dieser Schüler ist bereits zwei Plätzen zugeordnet (2/2 Plätze). Zuerst einen Platz freigeben.'); }
    var disp = seat.studentId;
    seat.studentId = sid;
    return { changed: true, displaced: disp, count: others.length + 1 };
  }
  function unassignSeat(plan, seatId) {
    var s = byId(plan.seats, seatId);
    if (!s) { fail('Sitzplatz nicht gefunden.'); }
    s.studentId = null;
  }
  function swapSeats(plan, seatA, seatB) {
    var a = byId(plan.seats, seatA), b = byId(plan.seats, seatB);
    if (!a || !b) { fail('Sitzplatz nicht gefunden.'); }
    var t = a.studentId; a.studentId = b.studentId; b.studentId = t;
  }
  function doubleAssigned(plan) {
    var c = {}, out = [];
    plan.seats.forEach(function (s) { if (s.studentId) { c[s.studentId] = (c[s.studentId] || 0) + 1; } });
    Object.keys(c).forEach(function (k) { if (c[k] > 1) { out.push(k); } });
    return out;
  }
  function setComputerRoom(cls, plan, on) {
    if (!on && plan.computerRoom) {
      var d = doubleAssigned(plan);
      if (d.length) {
        var labels = seatLabels(cls);
        fail('Die Computerraum-Option kann erst ausgeschaltet werden, wenn alle zweiten Zuordnungen freigegeben sind. Betroffen: ' + d.map(function (id) { return labels[id] || '?'; }).join(', ') + '.');
      }
    }
    plan.computerRoom = !!on;
  }
  function resizeGrid(plan, cols, rows) {
    if (!isInt(cols) || !isInt(rows) || cols < GRID_MIN || rows < GRID_MIN || cols > GRID_MAX || rows > GRID_MAX) { fail('Rasterspalten und Rasterzeilen müssen zwischen ' + GRID_MIN + ' und ' + GRID_MAX + ' liegen.'); }
    var outside = plan.seats.filter(function (s) { return s.x >= cols || s.y >= rows; });
    if (outside.length) { fail('Beim Verkleinern lägen ' + outside.length + ' Sitzplätze außerhalb des Rasters. Bitte diese Plätze zuerst verschieben oder entfernen.'); }
    plan.cols = cols; plan.rows = rows;
  }
  function savePlanSettings(cls, plan, f) {
    var p2 = clone(plan);
    resizeGrid(p2, f.cols, f.rows);
    setComputerRoom(cls, p2, f.computerRoom);
    plan.cols = p2.cols; plan.rows = p2.rows; plan.computerRoom = p2.computerRoom;
  }
  /** Bestätigte automatische Neuverteilung: ersetzt Plätze und Zuordnungen des Plans, Bewertungen bleiben. */
  function autoDistribute(cls, plan, perRow, twoSeats, sortMode) {
    if (!isInt(perRow) || perRow < 1 || perRow > GRID_MAX) { fail('„Sitze pro Reihe“ muss zwischen 1 und ' + GRID_MAX + ' liegen.'); }
    var students = sortStudents(activeStudents(cls), sortMode || 'last');
    if (!students.length) { fail('Die Klasse hat noch keine aktiven Schüler.'); }
    var n = students.length, groupRows = Math.ceil(n / perRow), groups = twoSeats ? 2 : 1;
    var usedRows = groups * groupRows + (twoSeats ? 1 : 0);
    var cols = Math.max(AUTO_MIN_COLS, perRow), rows = Math.max(AUTO_MIN_ROWS, usedRows);
    if (rows > GRID_MAX) { fail('Zu viele Reihen für das Raster (höchstens ' + GRID_MAX + ').'); }
    var offX = Math.floor((cols - perRow) / 2);
    var seats = [];
    for (var g = 0; g < groups; g++) {
      var baseY = g * (groupRows + 1);
      students.forEach(function (s, i) {
        seats.push({ id: uid('s'), x: offX + (i % perRow), y: baseY + Math.floor(i / perRow), studentId: s.id });
      });
    }
    plan.cols = cols; plan.rows = rows; plan.seats = seats; plan.view = null;
    if (twoSeats) { plan.computerRoom = true; }
    return { seats: seats.length, usedRows: usedRows, cols: cols, rows: rows };
  }

  // ------------------------------------------------------------------ Raumvorlagen
  function checkTemplateName(state, name, exceptId) {
    var t = trim(name);
    if (!t) { fail('Bitte einen Vorlagennamen eingeben.'); }
    if (t.length > TEMPLATE_NAME_MAX) { fail('Der Vorlagenname ist zu lang (höchstens 80 Zeichen).'); }
    state.templates.forEach(function (x) { if (x.id !== exceptId && lc(x.name) === lc(t)) { fail('Eine Raumvorlage mit dem Namen „' + t + '“ existiert bereits.'); } });
    return t;
  }
  function saveTemplate(state, plan, name) {
    var t = checkTemplateName(state, name);
    if (state.templates.length >= TEMPLATE_MAX) { fail('Es sind höchstens ' + TEMPLATE_MAX + ' Raumvorlagen möglich.'); }
    if (!plan.seats.length) { fail('Eine Raumvorlage braucht mindestens einen Sitzplatz.'); }
    var tpl = {
      id: uid('v'), name: t, cols: plan.cols, rows: plan.rows, computerRoom: !!plan.computerRoom, createdAt: nowISO(),
      seats: plan.seats.map(function (s) { return { id: uid('s'), x: s.x, y: s.y }; })
    };
    state.templates.push(tpl);
    return tpl;
  }
  function planFromTemplate(state, cls, templateId, name) {
    var tpl = byId(state.templates, templateId);
    if (!tpl) { fail('Raumvorlage nicht gefunden.'); }
    var p = newPlanObj(checkPlanName(cls, name));
    p.cols = tpl.cols; p.rows = tpl.rows; p.computerRoom = !!tpl.computerRoom;
    p.seats = tpl.seats.map(function (s) { return { id: uid('s'), x: s.x, y: s.y, studentId: null }; });
    cls.plans.push(p);
    cls.activePlanId = p.id;
    return p;
  }
  function renameTemplate(state, id, name) {
    var tpl = byId(state.templates, id);
    if (!tpl) { fail('Raumvorlage nicht gefunden.'); }
    tpl.name = checkTemplateName(state, name, id);
  }
  function deleteTemplate(state, id) { removeWhere(state.templates, function (t) { return t.id === id; }); }

  // ------------------------------------------------------------------ Abhaklisten
  function checkListName(name) {
    var t = trim(name);
    if (!t) { fail('Bitte eine Bezeichnung eingeben.'); }
    if (t.length > LIST_NAME_MAX) { fail('Die Bezeichnung ist zu lang (höchstens 100 Zeichen).'); }
    return t;
  }
  function classSourceLabel(cls) { return [cls.name, cls.subject, cls.schoolYear].filter(function (x) { return trim(x); }).join(' · '); }
  function makeList(state, name, source, names) {
    if (state.checklists.lists.length >= LIST_MAX) { fail('Es sind höchstens ' + LIST_MAX + ' Abhaklisten möglich.'); }
    if (!names.length) { fail('Die Liste braucht mindestens eine Person.'); }
    if (names.length > LIST_ENTRIES_MAX) { fail('Eine Liste darf höchstens ' + LIST_ENTRIES_MAX + ' Personen enthalten.'); }
    var list = {
      id: uid('l'), name: checkListName(name), source: source, createdAt: nowISO(),
      entries: names.map(function (n, i) { return { id: uid('e'), no: i + 1, name: n, checked: false, text: '' }; })
    };
    state.checklists.lists.push(list);
    state.checklists.selectedId = list.id;
    return list;
  }
  function checklistFromClass(state, cls, name) {
    var names = sortStudents(activeStudents(cls), cls.sort || 'last').map(function (s) { return (s.lastName ? s.lastName + ', ' : '') + (s.firstName || s.legacyName || ''); });
    return makeList(state, name, classSourceLabel(cls), names);
  }
  function listById(state, id) { return byId(state.checklists.lists, id); }
  function checklistEmptyCopy(state, listId, name) {
    var src = listById(state, listId);
    if (!src) { fail('Liste nicht gefunden.'); }
    return makeList(state, name, src.source, src.entries.map(function (e) { return e.name; }));
  }
  function renameChecklist(state, id, name) {
    var l = listById(state, id);
    if (!l) { fail('Liste nicht gefunden.'); }
    l.name = checkListName(name);
  }
  function deleteChecklist(state, id) {
    removeWhere(state.checklists.lists, function (l) { return l.id === id; });
    if (state.checklists.selectedId === id) {
      var ls = state.checklists.lists;
      state.checklists.selectedId = ls.length ? ls[ls.length - 1].id : null;
    }
  }
  function toggleCheck(state, listId, entryId) {
    var l = listById(state, listId);
    var e = l ? byId(l.entries, entryId) : null;
    if (!e) { fail('Eintrag nicht gefunden.'); }
    e.checked = !e.checked;
    return e.checked;
  }
  function setCheckText(state, listId, entryId, text) {
    var l = listById(state, listId);
    var e = l ? byId(l.entries, entryId) : null;
    if (!e) { fail('Eintrag nicht gefunden.'); }
    e.text = checkText(text);
  }
  function checkProgress(list) {
    var c = 0;
    list.entries.forEach(function (e) { if (e.checked) { c++; } });
    return { checked: c, total: list.entries.length };
  }

  // ------------------------------------------------------------------ Einstellungen
  function checkLetters(letters) {
    if (!Array.isArray(letters) || letters.length !== 6) { fail('Es werden genau sechs Notenbuchstaben benötigt.'); }
    var out = letters.map(function (l) { return lc(l); });
    out.forEach(function (l, i) {
      if (!/^[a-zäöüß]$/.test(l)) { fail('Note ' + (i + 1) + ': Bitte genau einen Buchstaben eingeben.'); }
      if (l === 'o') { fail('Note ' + (i + 1) + ': „o“ ist für das neutrale Symbol reserviert.'); }
    });
    out.forEach(function (l, i) {
      var j = out.indexOf(l);
      if (j !== i) { fail('Der Buchstabe „' + l + '“ ist doppelt vergeben (Note ' + (j + 1) + ' und Note ' + (i + 1) + ').'); }
    });
    return out;
  }
  function checkRules(rules) {
    var out = {};
    COMBOS.forEach(function (k) {
      var v = rules[k];
      if (!Array.isArray(v)) { fail('Regel ' + k + ' fehlt.'); }
      if (v.length > 2) { fail('Höchstens zwei Noten je Kombination.'); }
      v.forEach(function (g) { checkGradeValue(g); });
      if (v.length === 2 && v[0] === v[1]) { fail('Zwei vorgeschlagene Noten müssen unterschiedlich sein.'); }
      out[k] = v.slice();
    });
    return out;
  }
  function letterOf(settings, value) { return settings.gradeLetters[value - 1] || '?'; }

  // ------------------------------------------------------------------ CSV & Mehrzeileneingabe
  function stripBOM(s) { return s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s; }
  function detectDelimiter(text) {
    var line = text.split(/\r?\n/).filter(function (l) { return trim(l); })[0] || '';
    var inQ = false, semi = 0, comma = 0, tab = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') { inQ = !inQ; } else if (!inQ) { if (ch === ';') { semi++; } else if (ch === ',') { comma++; } else if (ch === '\t') { tab++; } }
    }
    if (tab > semi && tab > comma) { return '\t'; }
    return semi >= comma && semi > 0 ? ';' : comma > 0 ? ',' : ';';
  }
  /** RFC-4180-nahes Parsen mit Zeilennummern (1-basiert, Startzeile des Datensatzes). */
  function parseCSV(text, delim) {
    text = stripBOM(text);
    var rows = [], row = [], field = '', inQ = false, line = 1, rowLine = 1, i = 0, wasQuoted = false;
    function endField() { row.push(wasQuoted ? field : field); field = ''; wasQuoted = false; }
    function endRow() { endField(); rows.push({ line: rowLine, cells: row }); row = []; }
    while (i < text.length) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          inQ = false; i++; continue;
        }
        if (ch === '\n') { line++; }
        field += ch; i++; continue;
      }
      if (ch === '"' && field === '') { inQ = true; wasQuoted = true; i++; continue; }
      if (ch === delim) { endField(); i++; continue; }
      if (ch === '\r') { i++; continue; }
      if (ch === '\n') { endRow(); line++; rowLine = line; i++; continue; }
      field += ch; i++;
    }
    if (inQ) { fail('Die Datei endet innerhalb eines Anführungszeichens (ab Zeile ' + rowLine + ').'); }
    if (field !== '' || row.length) { endRow(); }
    return rows.filter(function (r) { return r.cells.some(function (c) { return trim(c) !== ''; }); });
  }
  function guessColumns(header) {
    var m = { last: -1, first: -1, nick: -1, ext: -1 };
    header.forEach(function (h, i) {
      var t = lc(h).replace(/[\s_\-.]/g, '');
      if (m.last < 0 && /^(nachname|familienname|name1|lastname|surname|zuname)$/.test(t)) { m.last = i; }
      else if (m.first < 0 && /^(vorname|vornamen|firstname|givenname|rufname)$/.test(t)) { m.first = i; }
      else if (m.nick < 0 && /^(spitzname|nickname|anzeigename)$/.test(t)) { m.nick = i; }
      else if (m.ext < 0 && /^(id|schülerid|schuelerid|externeid|nummer|schülernummer|schuelernummer|nr)$/.test(t)) { m.ext = i; }
    });
    return m;
  }
  function nameKey(last, first) { return lc(last) + '\u0001' + lc(first); }
  /**
   * Analysiert Zeilen für den Import. mapping: {last, first, nick, ext} (Spaltenindex oder -1).
   * Liefert Einträge, Fehler (mit Zeilennummern) und Dubletten-Hinweise – ohne den Bestand zu ändern.
   */
  function analyzeRows(rows, mapping, cls) {
    var errors = [], entries = [];
    if (!(mapping.last >= 0) || !(mapping.first >= 0)) {
      errors.push({ line: 0, msg: 'Es werden zwingend eine eigene Spalte für Nachnamen und eine eigene Spalte für Vornamen benötigt. Eine gemeinsame Namensspalte wird nicht akzeptiert.' });
      return { entries: entries, errors: errors };
    }
    if (mapping.last === mapping.first) {
      errors.push({ line: 0, msg: 'Nachname und Vorname müssen aus verschiedenen Spalten stammen.' });
      return { entries: entries, errors: errors };
    }
    var used = [mapping.last, mapping.first, mapping.nick, mapping.ext].filter(function (x) { return x >= 0; });
    if (used.some(function (x, i) { return used.indexOf(x) !== i; })) {
      errors.push({ line: 0, msg: 'Jede Spalte darf nur einmal zugeordnet werden.' });
      return { entries: entries, errors: errors };
    }
    var seen = {};
    var existing = {};
    var existingExt = {};
    if (cls) {
      cls.students.forEach(function (s) {
        var k = nameKey(s.lastName, s.firstName);
        (existing[k] = existing[k] || []).push(s.id);
        if (trim(s.extId)) { existingExt[lc(s.extId)] = s.id; }
      });
    }
    rows.forEach(function (r) {
      var cell = function (i) { return i >= 0 ? trim(r.cells[i]) : ''; };
      var e = { line: r.line, lastName: cell(mapping.last), firstName: cell(mapping.first), nickname: cell(mapping.nick), extId: cell(mapping.ext), problems: [], dupInFile: false, matches: [] };
      if (!e.lastName) { e.problems.push('Nachname fehlt'); }
      if (!e.firstName) { e.problems.push('Vorname fehlt'); }
      [['Nachname', e.lastName], ['Vorname', e.firstName], ['Spitzname', e.nickname], ['ID', e.extId]].forEach(function (p) {
        if (p[1].length > NAME_MAX) { e.problems.push(p[0] + ' zu lang'); }
      });
      if (e.problems.length) { errors.push({ line: r.line, msg: e.problems.join(', ') }); }
      var k = nameKey(e.lastName, e.firstName);
      if (seen[k]) { e.dupInFile = true; seen[k].dupInFile = true; } else { seen[k] = e; }
      var m = [];
      if (e.extId && existingExt[lc(e.extId)]) { m.push(existingExt[lc(e.extId)]); }
      (existing[k] || []).forEach(function (id) { if (m.indexOf(id) < 0) { m.push(id); } });
      e.matches = m;
      entries.push(e);
    });
    if (!entries.length) { errors.push({ line: 0, msg: 'Die Datei enthält keine Schülerzeilen.' }); }
    return { entries: entries, errors: errors };
  }
  function parseMultiline(text, order, sep) {
    var rows = [];
    String(text || '').split(/\r?\n/).forEach(function (line, i) {
      if (!trim(line)) { return; }
      var d = sep && sep !== 'auto' ? sep : (line.indexOf('\t') >= 0 ? '\t' : line.indexOf(';') >= 0 ? ';' : ',');
      var parts = line.split(d);
      rows.push({ line: i + 1, cells: parts });
    });
    var mapping = order === 'first-last' ? { last: 1, first: 0, nick: -1, ext: -1 } : { last: 0, first: 1, nick: -1, ext: -1 };
    return { rows: rows, mapping: mapping };
  }
  /**
   * Übernimmt analysierte Einträge vollständig oder gar nicht.
   * decisions[index] = 'new' | 'skip' | <vorhandene Schüler-ID> (zuordnen; Spitzname wird nie stillschweigend entfernt).
   */
  function applyImport(cls, analysis, decisions) {
    if (analysis.errors.length) { fail('Die Datei enthält Fehler (Zeilen ' + analysis.errors.map(function (e) { return e.line || '–'; }).join(', ') + '). Es wurde nichts importiert.'); }
    var created = 0, linked = 0, skipped = 0;
    var work = clone(cls);
    analysis.entries.forEach(function (e, i) {
      var d = decisions && decisions[i] !== undefined ? decisions[i] : (e.matches.length ? 'skip' : 'new');
      if (d === 'skip') { skipped++; return; }
      if (d === 'new') {
        addStudent(work, { lastName: e.lastName, firstName: e.firstName, nickname: e.nickname, extId: e.extId });
        created++;
        return;
      }
      var s = byId(work.students, d);
      if (!s) { fail('Zuordnung in Zeile ' + e.line + ' ist ungültig.'); }
      if (e.extId && !trim(s.extId)) { s.extId = e.extId; }
      if (e.nickname && !trim(s.nickname)) { s.nickname = e.nickname; }
      if (!trim(s.firstName) && e.firstName) { s.firstName = e.firstName; }
      if (!trim(s.lastName) && e.lastName) { s.lastName = e.lastName; }
      linked++;
    });
    cls.students = work.students;
    cls.seq = work.seq;
    return { created: created, linked: linked, skipped: skipped };
  }

  // ------------------------------------------------------------------ Leistungsnachweise (Punktetabellen)
  /** Untergrenzen in Prozent für die Noten 5, 4, 3, 2, 1 (bis Jahrgangsstufe 11). */
  var EXAM_PERCENTS = [20, 40, 55, 70, 85];
  var EXAM_MAX = 60, EXAM_TASK_MAX = 40, EXAM_LABEL_MAX = 20, EXAM_TITLE_MAX = 80, EXAM_POINTS_MAX = 100;

  function isHalf(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n * 2) === n * 2; }
  function fmtPoints(n) { return n === null || n === undefined ? '' : String(n).replace('.', ','); }
  /** Punkteeingabe „2,5“ oder „2.5“: leer = null, keine gültige Zahl in halben Schritten = NaN. */
  function parsePoints(s) {
    var t = trim(s);
    if (!t) { return null; }
    if (!/^\d{1,4}([.,]\d{1,3})?$/.test(t)) { return NaN; }
    var n = parseFloat(t.replace(',', '.'));
    return isHalf(n) ? n : NaN;
  }
  function examById(cls, id) { return byId(cls.exams, id); }
  function needExam(cls, id) { var x = examById(cls, id); if (!x) { fail('Leistungsnachweis nicht gefunden.'); } return x; }
  function tasksTotal(tasks) { var t = 0; tasks.forEach(function (a) { t += a.max; }); return t; }
  /** Automatische Untergrenzen [5, 4, 3, 2, 1], jeweils auf die nächste halbe BE aufgerundet („ab x %“). */
  function autoBounds(total) {
    var halves = Math.round(total * 2);
    return EXAM_PERCENTS.map(function (p) { return Math.ceil(halves * p / 100 - 1e-9) / 2; });
  }
  function sameBounds(a, b) { return a.every(function (x, i) { return x === b[i]; }); }
  function boundsError(b, total) {
    if (!Array.isArray(b) || b.length !== 5) { return 'Es werden fünf Punktegrenzen benötigt.'; }
    for (var i = 0; i < 5; i++) {
      var g = 5 - i;
      if (!isHalf(b[i])) { return 'Note ' + g + ': Bitte eine Punktzahl in halben Schritten angeben.'; }
      if (b[i] < 0.5) { return 'Note ' + g + ': Die Grenze muss mindestens 0,5 BE sein.'; }
      if (b[i] > total) { return 'Note ' + g + ': Die Grenze liegt über dem Maximum von ' + fmtPoints(total) + ' BE.'; }
      if (i && b[i] < b[i - 1]) { return 'Note ' + g + ': Die Grenze liegt unter der Grenze für Note ' + (g + 1) + '.'; }
    }
    return null;
  }
  function gradeForPoints(sum, bounds) {
    for (var i = 4; i >= 0; i--) { if (sum >= bounds[i]) { return 5 - i; } }
    return 6;
  }
  /** Punktebereiche von Note 6 bis 1; empty = bei sehr kleinem Maximum nicht erreichbar. */
  function gradeRanges(bounds, total) {
    var out = [];
    for (var g = 6; g >= 1; g--) {
      var from = g === 6 ? 0 : bounds[5 - g], to = g === 1 ? total : bounds[6 - g] - 0.5;
      out.push({ grade: g, from: from, to: to, empty: to < from });
    }
    return out;
  }
  function rangeText(r) { return r.empty ? '–' : r.from === r.to ? fmtPoints(r.from) : fmtPoints(r.from) + ' – ' + fmtPoints(r.to); }
  /** Tendenz wie in der Excel-Vorlage: „+“ an der oberen, „-“ an der unteren Grenze eines Notenbereichs. */
  function tendency(sum, bounds, total) {
    var g = gradeForPoints(sum, bounds), r = gradeRanges(bounds, total)[6 - g];
    var up = g > 1 && sum === r.to, down = g < 6 && sum === r.from;
    return up === down ? '' : up ? '+' : '-';
  }

  /** Aufgaben und Schlüssel der Hauptliste (sick = false) bzw. der Nachschrift (sick = true). */
  function examPart(exam, sick) {
    var own = !!sick && exam.makeup.own, src = own ? exam.makeup : exam, total = tasksTotal(src.tasks);
    return { own: own, tasks: src.tasks, total: total, manual: !!src.bounds, bounds: src.bounds || autoBounds(total) };
  }
  function examResult(exam, sid) {
    for (var i = 0; i < exam.results.length; i++) { if (exam.results[i].studentId === sid) { return exam.results[i]; } }
    return null;
  }
  function needResult(cls, exam, sid) {
    var r = examResult(exam, sid);
    if (r) { return r; }
    if (!byId(cls.students, sid)) { fail('Schüler nicht gefunden.'); }
    r = { studentId: sid, sick: false, points: {} };
    exam.results.push(r);
    return r;
  }
  /** Zeile einer Tabelle. Eine Note gibt es erst, wenn alle Aufgaben eingetragen sind. */
  function examRow(exam, sid) {
    var r = examResult(exam, sid), sick = !!r && r.sick, part = examPart(exam, sick), sum = 0, filled = 0;
    var pts = part.tasks.map(function (t) {
      var v = r && r.points[t.id] !== undefined ? r.points[t.id] : null;
      if (v !== null) { sum += v; filled++; }
      return v;
    });
    var done = filled === part.tasks.length;
    return {
      sick: sick, points: pts, filled: filled, missing: part.tasks.length - filled, sum: filled ? sum : null,
      grade: done ? gradeForPoints(sum, part.bounds) : null, tend: done ? tendency(sum, part.bounds, part.total) : ''
    };
  }
  /** Alle aktiven Schüler der Klasse; archivierte nur, wenn sie hier bereits Punkte haben. */
  function examStudents(cls, exam, sick) {
    return sortStudents(cls.students.filter(function (s) {
      var r = examResult(exam, s.id);
      if (s.archived && !(r && Object.keys(r.points).length)) { return false; }
      return (!!r && r.sick) === !!sick;
    }), cls.sort || 'last');
  }
  function floor2(sum, n) { return n ? Math.floor(sum * 100 / n + 1e-9) / 100 : null; }
  /** Anzahl je Note, Durchschnitte (Notendurchschnitt wie in der Vorlage auf zwei Stellen abgerundet). */
  function examStats(cls, exam, sick) {
    var part = examPart(exam, sick), counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, n = 0, gs = 0, ps = 0, open = 0;
    var ts = part.tasks.map(function () { return { s: 0, n: 0 }; });
    examStudents(cls, exam, sick).forEach(function (s) {
      var r = examRow(exam, s.id);
      r.points.forEach(function (v, i) { if (v !== null) { ts[i].s += v; ts[i].n++; } });
      if (r.grade) { counts[r.grade]++; n++; gs += r.grade; ps += r.sum; } else if (r.filled) { open++; }
    });
    return {
      n: n, open: open, counts: counts, avgGrade: floor2(gs, n), avgSum: n ? Math.round(ps * 100 / n) / 100 : null,
      taskAvg: ts.map(function (t) { return t.n ? Math.round(t.s * 100 / t.n) / 100 : null; }),
      low: n ? Math.round((counts[5] + counts[6]) * 1000 / n) / 10 : null
    };
  }

  function checkExamHead(f) {
    var title = trim(f.title);
    if (!title) { fail('Bitte eine Bezeichnung eingeben, z. B. „1. Schulaufgabe“.'); }
    if (title.length > EXAM_TITLE_MAX) { fail('Die Bezeichnung ist zu lang (höchstens ' + EXAM_TITLE_MAX + ' Zeichen).'); }
    if (!isISO(f.date)) { fail('Bitte ein gültiges Datum im Format TT.MM.JJJJ eingeben.'); }
    return { title: title, date: f.date };
  }
  /** list: [{id?, label, max}]; Kennungen vorhandener Aufgaben bleiben erhalten. */
  function checkTasks(list) {
    if (!Array.isArray(list) || !list.length) { fail('Bitte mindestens eine Aufgabe anlegen.'); }
    if (list.length > EXAM_TASK_MAX) { fail('Höchstens ' + EXAM_TASK_MAX + ' Aufgaben sind möglich.'); }
    return list.map(function (t, i) {
      var label = trim(t.label);
      if (!label) { fail('Aufgabe ' + (i + 1) + ': Bitte eine Bezeichnung eingeben, z. B. „1a“.'); }
      if (label.length > EXAM_LABEL_MAX) { fail('Aufgabe „' + label + '“: Die Bezeichnung ist zu lang (höchstens ' + EXAM_LABEL_MAX + ' Zeichen).'); }
      if (!isHalf(t.max) || t.max <= 0 || t.max > EXAM_POINTS_MAX) { fail('Aufgabe „' + label + '“: Bitte die maximale Punktzahl in halben Schritten angeben (0,5 bis ' + EXAM_POINTS_MAX + ').'); }
      return { id: t.id || uid('a'), label: label, max: t.max };
    });
  }
  function createExam(cls, f) {
    if (cls.exams.length >= EXAM_MAX) { fail('Höchstens ' + EXAM_MAX + ' Leistungsnachweise je Klasse sind möglich.'); }
    var hd = checkExamHead(f);
    var x = {
      id: uid('l'), title: hd.title, date: hd.date, scale: '1-6', createdAt: nowISO(),
      tasks: checkTasks(f.tasks.map(function (t) { return { label: t.label, max: t.max }; })), bounds: null,
      makeup: { own: false, tasks: [], bounds: null }, results: []
    };
    cls.exams.push(x);
    return x;
  }
  function renameExam(cls, id, f) { var x = needExam(cls, id), hd = checkExamHead(f); x.title = hd.title; x.date = hd.date; }
  function deleteExam(cls, id) { needExam(cls, id); removeWhere(cls.exams, function (x) { return x.id === id; }); }
  /** Punkte, die beim Entfernen von Aufgaben verloren gingen (für die Rückfrage). */
  function pointsOnTasks(exam, taskIds) {
    var n = 0;
    exam.results.forEach(function (r) { taskIds.forEach(function (id) { if (r.points[id] !== undefined) { n++; } }); });
    return n;
  }
  /** Rückgabe true: Ein manueller Schlüssel passte nicht mehr zum neuen Maximum und wurde auf automatisch gesetzt. */
  function setExamTasks(cls, id, sick, list) {
    var x = needExam(cls, id), own = !!sick && x.makeup.own, tgt = own ? x.makeup : x, next = checkTasks(list);
    next.forEach(function (t) {
      var over = x.results.filter(function (r) { return r.points[t.id] > t.max; }).length;
      if (over) { fail('Aufgabe „' + t.label + '“: ' + over + ' Schüler haben bereits mehr als ' + fmtPoints(t.max) + ' BE. Bitte zuerst deren Punkte ändern.'); }
    });
    tgt.tasks.forEach(function (o) { if (!byId(next, o.id)) { x.results.forEach(function (r) { delete r.points[o.id]; }); } });
    tgt.tasks = next;
    if (tgt.bounds && boundsError(tgt.bounds, tasksTotal(next))) { tgt.bounds = null; return true; }
    return false;
  }
  /** bounds = null: automatisch; sonst manuelle Untergrenzen [5, 4, 3, 2, 1]. */
  function setExamBounds(cls, id, sick, bounds) {
    var x = needExam(cls, id), tgt = sick && x.makeup.own ? x.makeup : x, total = tasksTotal(tgt.tasks);
    if (bounds) { var e = boundsError(bounds, total); if (e) { fail(e); } }
    tgt.bounds = bounds && !sameBounds(bounds, autoBounds(total)) ? bounds.slice() : null;
  }
  /** Eigene Aufgaben für die Nachschrift: Start als Kopie der Hauptaufgaben samt bereits eingetragener Punkte. */
  function setMakeupOwn(cls, id, on) {
    var x = needExam(cls, id);
    if (x.makeup.own === !!on) { return; }
    if (on) {
      var tasks = x.tasks.map(function (t) { return { id: uid('a'), label: t.label, max: t.max }; });
      x.results.forEach(function (r) {
        if (!r.sick) { return; }
        x.tasks.forEach(function (t, i) { if (r.points[t.id] !== undefined) { r.points[tasks[i].id] = r.points[t.id]; delete r.points[t.id]; } });
      });
      x.makeup = { own: true, tasks: tasks, bounds: x.bounds ? x.bounds.slice() : null };
    } else {
      x.makeup.tasks.forEach(function (t) { x.results.forEach(function (r) { delete r.points[t.id]; }); });
      x.makeup = { own: false, tasks: [], bounds: null };
    }
  }
  function setExamPoint(cls, id, sid, taskId, value) {
    var x = needExam(cls, id), r = needResult(cls, x, sid), t = byId(examPart(x, r.sick).tasks, taskId);
    if (!t) { fail('Aufgabe nicht gefunden.'); }
    if (value === null) { delete r.points[taskId]; return; }
    if (!isHalf(value) || value < 0) { fail('Punkte bitte in halben Schritten eingeben.'); }
    if (value > t.max) { fail('Aufgabe „' + t.label + '“ hat höchstens ' + fmtPoints(t.max) + ' BE.'); }
    r.points[taskId] = value;
  }
  /** Fehlende Aufgaben eines Schülers mit 0 BE auffüllen. */
  function fillExamZeros(cls, id, sid) {
    var x = needExam(cls, id), r = needResult(cls, x, sid);
    examPart(x, r.sick).tasks.forEach(function (t) { if (r.points[t.id] === undefined) { r.points[t.id] = 0; } });
  }
  function setExamSick(cls, id, sid, on) { needResult(cls, needExam(cls, id), sid).sick = !!on; }

  // CSV: Aufbau wie die Excel-Vorlage, Semikolon und Dezimalkomma. „Aufg.“ vor der Bezeichnung verhindert,
  // dass Excel Angaben wie „1.2“ beim Öffnen in ein Datum umwandelt.
  var EXAM_CSV_HEAD = 'Sitzplan Claude Leistungsnachweis';
  function csvCell(v) {
    var s = v === null || v === undefined ? '' : typeof v === 'number' ? fmtPoints(v) : String(v);
    if (typeof v === 'string' && /^[=+\-@']/.test(s) && s.length > 1) { s = "'" + s; }   // nie als Formel auswerten
    return /[";\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csvText(s) { return trim(s).replace(/^'(?=[=+\-@'])/, ''); }
  function examToCSV(cls, exam) {
    var rows = [[EXAM_CSV_HEAD, 'Format 1'], ['Titel', exam.title], ['Klasse', cls.name], ['Fach', cls.subject], ['Schuljahr', cls.schoolYear], ['Datum', fmtLong(exam.date)]];
    [false, true].forEach(function (sick) {
      var part = examPart(exam, sick), st = examStats(cls, exam, sick);
      rows.push([], [sick ? 'Nachschrift' : 'Hauptliste']);
      rows.push(['Nr.', 'Nachname', 'Vorname'].concat(part.tasks.map(function (t) { return 'Aufg. ' + t.label; }), ['Summe', 'Note', 'Tendenz', 'Kennung']));
      rows.push(['', 'Maximum', ''].concat(part.tasks.map(function (t) { return t.max; }), [part.total, '', '', '']));
      examStudents(cls, exam, sick).forEach(function (s, i) {
        var r = examRow(exam, s.id);
        rows.push([i + 1, s.lastName || s.legacyName || '', s.firstName].concat(r.points, [r.sum, r.grade, r.tend, s.id]));
      });
      rows.push(['', 'Durchschnitt', ''].concat(st.taskAvg, [st.avgSum, st.avgGrade, '', '']));
    });
    [false, true].forEach(function (sick) {
      var part = examPart(exam, sick), st = examStats(cls, exam, sick);
      if (sick && !part.own) { return; }
      rows.push([], ['Notenschlüssel', sick ? 'Nachschrift' : 'Hauptliste', part.manual ? 'manuell' : 'automatisch'], ['Note', 'von', 'bis', 'Anzahl']);
      gradeRanges(part.bounds, part.total).forEach(function (r) { rows.push([r.grade, r.from, r.to, st.counts[r.grade]]); });
    });
    return rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n') + '\r\n';
  }

  /**
   * Prüft eine CSV-Datei vollständig, ohne etwas zu verändern. errors: verhindern den Import (mit Zeilennummern),
   * warnings: Hinweise. Summen, Noten und Durchschnitte der Datei werden nie übernommen, sondern neu berechnet.
   */
  function parseExamCSV(text, cls) {
    var res = { errors: [], warnings: [], title: '', date: '', main: null, makeup: null };
    function err(line, m) { if (res.errors.length < 100) { res.errors.push((line ? 'Zeile ' + line + ': ' : '') + m); } }
    var rows;
    try { rows = parseCSV(text, detectDelimiter(stripBOM(text))); } catch (e) { err(0, e.message); return res; }
    if (!rows.length || lc(rows[0].cells[0]).indexOf('sitzplan claude') !== 0 || lc(rows[0].cells[0]).indexOf('leistungsnachweis') < 0) {
      err(0, 'Das ist keine Leistungsnachweis-Datei dieser App. Bitte eine zuvor exportierte CSV-Datei verwenden (erste Zeile: „' + EXAM_CSV_HEAD + '“).');
      return res;
    }
    if (trim(rows[0].cells[1]) !== 'Format 1') { err(rows[0].line, 'Das Dateiformat „' + trim(rows[0].cells[1]) + '“ wird nicht unterstützt (erwartet: „Format 1“).'); return res; }
    // Abschnitte bilden
    var head = {}, sec = { main: null, makeup: null, keyMain: null, keyMakeup: null }, cur = null;
    rows.slice(1).forEach(function (r) {
      var a = lc(r.cells[0]), name = null;
      if (a === 'hauptliste') { name = 'main'; } else if (a === 'nachschrift') { name = 'makeup'; }
      else if (a === 'notenschlüssel') { name = lc(r.cells[1]) === 'nachschrift' ? 'keyMakeup' : 'keyMain'; }
      if (name) {
        if (sec[name]) { err(r.line, 'Der Abschnitt „' + trim(r.cells[0]) + '“ kommt doppelt vor.'); }
        cur = sec[name] = { line: r.line, rows: [] };
      } else if (cur) { cur.rows.push(r); }
      else { head[a] = { v: csvText(r.cells[1]), line: r.line }; }
    });
    res.title = head.titel ? head.titel.v : '';
    if (!res.title) { err(0, 'Die Angabe „Titel“ fehlt.'); }
    else if (res.title.length > EXAM_TITLE_MAX) { err(head.titel.line, 'Der Titel ist zu lang (höchstens ' + EXAM_TITLE_MAX + ' Zeichen).'); }
    res.date = head.datum ? parseDE(head.datum.v) : null;
    if (!res.date) { err(head.datum ? head.datum.line : 0, 'Das Datum fehlt oder ist ungültig (erwartet: TT.MM.JJJJ).'); }
    if (head.klasse && lc(head.klasse.v) !== lc(cls.name)) { res.warnings.push('Die Datei gehört laut Angabe zur Klasse „' + head.klasse.v + '“, geöffnet ist „' + cls.name + '“.'); }

    var seen = {}, stale = 0;
    function cell(r, i) { return i < 0 || r.cells[i] === undefined ? '' : r.cells[i]; }
    function findStudent(r, ci) {
      var last = csvText(cell(r, ci.last)), first = csvText(cell(r, ci.first)), id = trim(cell(r, ci.id)), label = last + ', ' + first;
      var same = cls.students.filter(function (s) { return nameKey(s.lastName || s.legacyName, s.firstName) === nameKey(last, first); }), s = id ? byId(cls.students, id) : null;
      if (s) {
        if (same.indexOf(s) < 0) {
          if (same.length) { err(r.line, 'Name „' + label + '“ und Kennung gehören zu verschiedenen Schülern.'); return null; }
          res.warnings.push('Zeile ' + r.line + ': „' + label + '“ wird über die Kennung ' + fullName(s) + ' zugeordnet. Der Name in der App bleibt unverändert.');
        }
        return s;
      }
      if (same.length > 1) { same = same.filter(function (x) { return !x.archived; }); }
      if (same.length === 1) { return same[0]; }
      err(r.line, same.length ? 'Der Name „' + label + '“ kommt in der Klasse mehrfach vor; ohne gültige Kennung ist er nicht eindeutig.' : '„' + label + '“ ist in der Klasse ' + cls.name + ' nicht vorhanden.');
      return null;
    }
    function readList(s, title) {
      if (!s) { err(0, 'Der Abschnitt „' + title + '“ fehlt.'); return null; }
      var hr = s.rows[0];
      if (!hr) { err(s.line, 'Im Abschnitt „' + title + '“ fehlt die Kopfzeile.'); return null; }
      var names = hr.cells.map(lc), ci = { last: names.indexOf('nachname'), first: names.indexOf('vorname'), sum: names.indexOf('summe'), grade: names.indexOf('note'), id: names.indexOf('kennung') };
      if (ci.last < 0 || ci.first !== ci.last + 1 || ci.sum <= ci.first + 1) { err(hr.line, 'Die Spalten „Nachname; Vorname; Aufgaben …; Summe“ wurden nicht in dieser Reihenfolge gefunden.'); return null; }
      var tasks = [], c0 = ci.first + 1, i, n0 = res.errors.length;
      for (i = c0; i < ci.sum; i++) {
        var lab = csvText(cell(hr, i)).replace(/^Aufg(abe|\.)?\s*/i, '');
        if (!lab) { err(hr.line, 'Spalte ' + (i + 1) + ': Die Aufgabenbezeichnung fehlt.'); }
        else if (lab.length > EXAM_LABEL_MAX) { err(hr.line, 'Aufgabe „' + lab + '“: Die Bezeichnung ist zu lang (höchstens ' + EXAM_LABEL_MAX + ' Zeichen).'); }
        tasks.push({ label: lab, max: null });
      }
      if (tasks.length > EXAM_TASK_MAX) { err(hr.line, 'Höchstens ' + EXAM_TASK_MAX + ' Aufgaben sind möglich.'); return null; }
      var mr = s.rows[1];
      if (!mr || lc(cell(mr, ci.last)) !== 'maximum') { err(hr.line, 'Unter der Kopfzeile von „' + title + '“ fehlt die Zeile „Maximum“.'); return null; }
      tasks.forEach(function (t, k) {
        var raw = trim(cell(mr, c0 + k)), v = parsePoints(raw);
        if (v === null || isNaN(v) || v <= 0 || v > EXAM_POINTS_MAX) { err(mr.line, 'Aufgabe „' + t.label + '“: „' + raw + '“ ist kein gültiges Maximum (0,5 bis ' + EXAM_POINTS_MAX + ' in halben Schritten).'); } else { t.max = v; }
      });
      if (res.errors.length > n0) { return null; }
      var out = [];
      s.rows.slice(2).forEach(function (r) {
        var last = lc(cell(r, ci.last));
        if (last === 'durchschnitt' && !trim(cell(r, ci.first))) { return; }
        var pts = tasks.map(function (t, k) {
          var raw = trim(cell(r, c0 + k)), v = parsePoints(raw), col = 'Aufgabe „' + t.label + '“: ';
          if (v !== null && isNaN(v)) { err(r.line, col + '„' + raw + '“ ist keine gültige Punktzahl (nur 0, 0,5, 1, …).'); return null; }
          if (v !== null && v > t.max) { err(r.line, col + fmtPoints(v) + ' BE sind mehr als das Maximum ' + fmtPoints(t.max) + '.'); return null; }
          return v;
        });
        if (!last && !trim(cell(r, ci.first)) && !trim(cell(r, ci.id))) { err(r.line, 'Die Zeile enthält Werte, aber keinen Namen.'); return; }
        var st = findStudent(r, ci);
        if (!st) { return; }
        if (seen[st.id]) { err(r.line, fullName(st) + ' kommt in der Datei doppelt vor (auch in Zeile ' + seen[st.id] + ').'); return; }
        seen[st.id] = r.line;
        var any = pts.some(function (v) { return v !== null; }), sum = 0;
        pts.forEach(function (v) { sum += v || 0; });
        if (trim(cell(r, ci.sum)).replace('.', ',') !== (any ? fmtPoints(sum) : '')) { stale++; }
        out.push({ studentId: st.id, points: pts });
      });
      return { tasks: tasks, total: tasksTotal(tasks), rows: out, bounds: null };
    }
    function readKey(s, part, title) {
      if (!part) { return; }
      if (!s) { res.warnings.push('Kein Notenschlüssel für „' + title + '“ in der Datei – er wird automatisch berechnet.'); return; }
      var from = {}, top = null, bad = false;
      s.rows.forEach(function (r) {
        var g = parseInt(trim(cell(r, 0)), 10);
        if (!(g >= 1 && g <= 6)) { return; }
        var v = parsePoints(cell(r, 1));
        if (v === null || isNaN(v)) { err(r.line, 'Notenschlüssel, Note ' + g + ': „' + trim(cell(r, 1)) + '“ ist keine gültige Punktgrenze.'); bad = true; return; }
        from[g] = v;
        if (g === 1) { top = parsePoints(cell(r, 2)); }
      });
      if (bad) { return; }
      var b = [5, 4, 3, 2, 1].map(function (g) { return from[g]; });
      if (b.some(function (v) { return v === undefined; })) { err(s.line, 'Der Notenschlüssel für „' + title + '“ ist unvollständig (Noten 5 bis 1 mit Spalte „von“).'); return; }
      // Unveränderter automatischer Schlüssel: bei geändertem Maximum neu berechnen
      if (sameBounds(b, autoBounds(part.total)) || (top && sameBounds(b, autoBounds(top)))) { return; }
      var e = boundsError(b, part.total);
      if (e) { err(s.line, 'Notenschlüssel „' + title + '“ – ' + e); return; }
      part.bounds = b;
    }
    res.main = readList(sec.main, 'Hauptliste');
    res.makeup = sec.makeup ? readList(sec.makeup, 'Nachschrift') : { tasks: [], rows: [], bounds: null, total: 0 };
    if (res.main && res.makeup) {
      res.own = sec.makeup !== null && (JSON.stringify(res.makeup.tasks) !== JSON.stringify(res.main.tasks) || !!sec.keyMakeup);
      readKey(sec.keyMain, res.main, 'Hauptliste');
      if (res.own) { readKey(sec.keyMakeup, res.makeup, 'Nachschrift'); }
    }
    if (!res.errors.length) {
      var miss = activeStudents(cls).filter(function (s) { return !seen[s.id]; });
      if (miss.length) { res.warnings.push('Nicht in der Datei: ' + miss.map(fullName).join('; ') + '. Für diese Schüler bleiben die Punkte leer.'); }
      if (stale) { res.warnings.push(stale + ' Summe(n) in der Datei passen nicht zu den Punkten. Summen und Noten werden neu berechnet.'); }
    }
    return res;
  }
  /** Übernimmt eine fehlerfrei geprüfte Datei: examId = ersetzen, null = neu anlegen. */
  function applyExamImport(cls, examId, p) {
    if (p.errors.length || !p.main) { fail('Die Datei enthält Fehler und kann nicht übernommen werden.'); }
    var x = examId ? needExam(cls, examId) : createExam(cls, { title: p.title, date: p.date, tasks: p.main.tasks });
    var hd = checkExamHead(p);
    function withIds(list, old) { return checkTasks(list.map(function (t, i) { return { id: old[i] && old[i].id, label: t.label, max: t.max }; })); }
    x.title = hd.title; x.date = hd.date;
    x.tasks = withIds(p.main.tasks, x.tasks);
    x.bounds = p.main.bounds;
    x.makeup = p.own ? { own: true, tasks: withIds(p.makeup.tasks, x.makeup.tasks), bounds: p.makeup.bounds } : { own: false, tasks: [], bounds: null };
    x.results = [];
    [p.main, p.makeup].forEach(function (part, k) {
      var tasks = examPart(x, k === 1).tasks;
      part.rows.forEach(function (r) {
        var o = { studentId: r.studentId, sick: k === 1, points: {} };
        r.points.forEach(function (v, i) { if (v !== null) { o.points[tasks[i].id] = v; } });
        if (o.sick || Object.keys(o.points).length) { x.results.push(o); }
      });
    });
    return x;
  }

  /** Eigenständige Anzeige-Datei im Aufbau der vorhandenen Punkteverteilung-*.html (ohne Schülernamen). */
  function examKeyHTML(cls, exam) {
    var part = examPart(exam, false), avg = examStats(cls, exam, false).avgGrade, max = fmtPoints(part.total);
    function e(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    return ['<!doctype html>', '<html lang="de">', '<head>', '  <meta charset="utf-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1">', '  <meta name="color-scheme" content="light">',
      '  <title>Punkteverteilung · ' + e(exam.title) + ' · ' + max + ' Punkte</title>', '  <style>',
      '    * { box-sizing: border-box; }',
      '    body { margin: 0; background: #fff; color: #172b46; font-family: Arial, Helvetica, sans-serif; font-variant-numeric: tabular-nums; }',
      '    main { width: min(1100px, 92vw); min-height: 100vh; min-height: 100svh; margin: auto; padding: clamp(18px, 3vh, 40px) 0 14px; display: grid; grid-template-rows: auto 1fr auto auto; gap: clamp(12px, 2vh, 24px); }',
      '    header { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }',
      '    h1 { margin: 0; font-size: clamp(30px, 5.4vh, 64px); letter-spacing: -.035em; }',
      '    header p { margin: 0; color: #526174; font-size: clamp(18px, 2.7vh, 30px); white-space: nowrap; }',
      '    table { width: 100%; border-collapse: collapse; table-layout: fixed; }',
      '    col:first-child { width: 28%; }',
      '    thead th { padding: 0 24px 12px; text-align: center; color: #526174; font-size: clamp(20px, 3vh, 34px); font-weight: 600; border-bottom: 3px solid #172b46; }',
      '    tbody tr:nth-child(odd) { background: #eef2f6; }',
      '    tbody th, tbody td { padding: clamp(7px, 1.2vh, 16px) 24px; text-align: center; font-size: clamp(36px, 7.4vh, 88px); line-height: 1.08; border-bottom: 1px solid #d0d8e2; }',
      '    tbody th { font-weight: 800; border-right: 2px solid #d0d8e2; }',
      '    tbody td { font-weight: 600; white-space: nowrap; }',
      '    .average { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px 20px; font-size: clamp(24px, 4vh, 46px); font-weight: 600; }',
      '    .average input { width: 5ch; min-width: 0; padding: 6px 10px; border: 2px solid #aebbc9; border-radius: 5px; background: #fff; color: inherit; font: inherit; text-align: center; }',
      '    footer { display: flex; justify-content: flex-end; }',
      '    button { padding: 7px 14px; border: 1px solid #aebbc9; border-radius: 5px; background: #fff; color: #172b46; font: 16px Arial, Helvetica, sans-serif; cursor: pointer; }',
      '    button:hover { background: #eef2f6; }',
      '    input:focus-visible, button:focus-visible { outline: 3px solid #1968b3; outline-offset: 3px; }',
      '    @media (max-width: 600px) { header { flex-wrap: wrap; gap: 6px; } h1 { font-size: clamp(28px, 7.5vw, 44px); } header p { font-size: 20px; } thead th { padding: 0 6px 10px; } tbody th, tbody td { padding: 14px 6px; font-size: clamp(30px, 8vw, 48px); } }',
      '    @media print { @page { size: A4 portrait; margin: 15mm; } main { width: 100%; min-height: 260mm; padding: 0; } footer { display: none; } body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }',
      '  </style>', '</head>', '<body>', '  <main aria-labelledby="title">',
      '    <header><h1 id="title">Punkteverteilung</h1><p>Maximal ' + max + ' Punkte</p></header>',
      '    <table aria-label="Zuordnung der Punktebereiche zu den Noten">', '      <colgroup><col><col></colgroup>',
      '      <thead><tr><th scope="col">Note</th><th scope="col">Punkte</th></tr></thead>', '      <tbody>'
    ].concat(gradeRanges(part.bounds, part.total).map(function (r) { return '        <tr><th scope="row">' + r.grade + '</th><td>' + rangeText(r) + '</td></tr>'; }), [
      '      </tbody>', '    </table>',
      '    <div class="average"><label for="average-grade">Notendurchschnitt:</label><input id="average-grade" type="text" inputmode="decimal" autocomplete="off" placeholder="–" spellcheck="false" value="' + fmtAvg(avg) + '"></div>',
      '    <footer><button id="fullscreen" type="button" title="Vollbild ein- oder ausschalten (F)">Vollbild (F)</button></footer>', '  </main>', '  <script>',
      "    var b = document.getElementById('fullscreen');",
      '    function toggle() {',
      '      if (document.fullscreenElement) { document.exitFullscreen(); return; }',
      "      var p = document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : null;",
      "      if (p && p.catch) { p.catch(function () { b.textContent = 'Browser-Vollbild: F11'; }); } else if (!p) { b.textContent = 'Browser-Vollbild: F11'; }",
      '    }',
      "    b.addEventListener('click', toggle);",
      "    document.addEventListener('keydown', function (e) { if (e.target.closest('input') || e.ctrlKey || e.altKey || e.metaKey || e.repeat) { return; } if (e.key.toLowerCase() === 'f') { e.preventDefault(); toggle(); } });",
      "    document.addEventListener('fullscreenchange', function () { b.textContent = document.fullscreenElement ? 'Vollbild beenden (F)' : 'Vollbild (F)'; });",
      '  </script>', '</body>', '</html>', '']).join('\n');
  }
  function fmtAvg(n) { return n === null ? '' : n.toFixed(2).replace('.', ','); }

  function validateExams(c, w, sIds, gid, err) {
    if (c.exams.length > EXAM_MAX) { err(w + ': zu viele Leistungsnachweise.'); }
    c.exams.forEach(function (x) {
      var wx = w + ' / Leistungsnachweis ' + (x && x.title ? '„' + x.title + '“' : '');
      gid(x.id, wx);
      try { checkExamHead({ title: x.title, date: x.date }); } catch (e) { err(wx + ': ' + e.message); }
      if (x.scale !== '1-6') { err(wx + ': unbekannte Notenskala.'); }
      if (!x.makeup || typeof x.makeup.own !== 'boolean' || !Array.isArray(x.tasks) || !Array.isArray(x.makeup.tasks) || !Array.isArray(x.results)) { err(wx + ': Tabelle unvollständig.'); return; }
      var max = {};
      [x, x.makeup].forEach(function (p, i) {
        if (i === 1 && !p.own) { if (p.tasks.length || p.bounds) { err(wx + ': Nachschrift widersprüchlich.'); } return; }
        try { checkTasks(p.tasks); } catch (e) { err(wx + ': ' + e.message); return; }
        p.tasks.forEach(function (t) { gid(t.id, wx + ' Aufgabe'); max[t.id] = t.max; });
        if (p.bounds) { var be = boundsError(p.bounds, tasksTotal(p.tasks)); if (be) { err(wx + ': ' + be); } }
      });
      var seen = {};
      x.results.forEach(function (r) {
        if (!sIds[r.studentId]) { err(wx + ': Ergebnis verweist auf unbekannten Schüler.'); }
        if (seen[r.studentId]) { err(wx + ': doppeltes Ergebnis für einen Schüler.'); }
        seen[r.studentId] = true;
        if (typeof r.sick !== 'boolean' || !r.points || typeof r.points !== 'object') { err(wx + ': Ergebnis unvollständig.'); return; }
        Object.keys(r.points).forEach(function (id) { var v = r.points[id]; if (max[id] === undefined || !isHalf(v) || v < 0 || v > max[id]) { err(wx + ': ungültige Punkte.'); } });
      });
    });
  }

  // ------------------------------------------------------------------ Migration & Validierung
  function migrate(data) {
    if (!data || typeof data !== 'object') { fail('Keine gültigen Daten.'); }
    var v = data.dataVersion;
    if (!isInt(v) || v < 1) { fail('Unbekannte Datenversion.'); }
    if (v > DATA_VERSION) { fail('Die Daten stammen aus einer neueren Version (Datenversion ' + v + ') und können nicht gelesen werden.'); }
    if (v < 5) { fail('Datenversion ' + v + ' gehört nicht zu Sitzplan Claude. Sicherungen der bisherigen Sitzplan-App haben ein anderes Format.'); }
    var d = clone(data);
    if (v < 6) { (d.classes || []).forEach(function (c) { (c.notes || []).forEach(function (n) { if (typeof n.text !== 'string') { n.text = ''; } }); }); }
    if (v < 7) { (d.classes || []).forEach(function (c) { if (!Array.isArray(c.sick)) { c.sick = []; } }); }
    if (v < 8) { if (!d.checklists) { d.checklists = { lists: [], selectedId: null }; } }
    if (v < 9) { (d.classes || []).forEach(function (c) { (c.grades || []).forEach(function (g) { if (typeof g.source !== 'string') { g.source = ''; } }); }); }
    if (v < 10) { (d.classes || []).forEach(function (c) { if (!Array.isArray(c.exams)) { c.exams = []; } }); }
    if (!Array.isArray(d.templates)) { d.templates = []; }
    if (!d.ui) { d.ui = { lastClassId: null }; }
    if (d.ui.listZoom !== undefined && !(typeof d.ui.listZoom === 'number' && d.ui.listZoom >= LIST_ZOOM_MIN && d.ui.listZoom <= LIST_ZOOM_MAX)) { delete d.ui.listZoom; }
    d.dataVersion = DATA_VERSION;
    return d;
  }

  function validateState(d) {
    var errs = [];
    var ids = {};
    function err(m) { if (errs.length < 50) { errs.push(m); } }
    function gid(id, where) {
      if (typeof id !== 'string' || !id) { err(where + ': ID fehlt.'); return; }
      if (ids[id]) { err(where + ': ID ' + id + ' ist nicht eindeutig.'); }
      ids[id] = true;
    }
    function str(v, max, where, required) {
      if (typeof v !== 'string') { err(where + ': Text erwartet.'); return; }
      if (required && !trim(v)) { err(where + ': darf nicht leer sein.'); }
      if (v.length > max) { err(where + ': zu lang.'); }
    }
    if (!d || typeof d !== 'object') { fail('Keine gültigen Daten.'); }
    if (d.dataVersion !== DATA_VERSION) { err('Falsche Datenversion.'); }
    var st = d.settings;
    if (!st) { err('Einstellungen fehlen.'); }
    else {
      try { checkLetters(st.gradeLetters); } catch (e) { err('Notenbuchstaben: ' + e.message); }
      try { checkRules(st.rules || {}); } catch (e2) { err('Vorschlagsregeln: ' + e2.message); }
      ['suggestEnabled', 'suggestAfterNote', 'suggestOnRetap', 'restoreLastZoom'].forEach(function (k) { if (typeof st[k] !== 'boolean') { err('Einstellung ' + k + ' fehlt.'); } });
    }
    if (!Array.isArray(d.classes)) { err('Klassenliste fehlt.'); d.classes = []; }
    d.classes.forEach(function (c, ci) {
      var w = 'Klasse ' + (c && c.name ? c.name : ci + 1);
      gid(c.id, w);
      str(c.name, NAME_MAX, w + ' Bezeichnung', true);
      if (!isISO(c.start) || !isISO(c.end) || c.end < c.start) { err(w + ': Schuljahreszeitraum ungültig.'); }
      ['rules', 'excluded', 'lessons', 'students', 'rounds', 'notes', 'grades', 'sick', 'exams', 'plans'].forEach(function (k) { if (!Array.isArray(c[k])) { err(w + ': ' + k + ' fehlt.'); c[k] = []; } });
      if (!isInt(c.seq)) { err(w + ': Zähler fehlt.'); }
      c.rules.forEach(function (r) { gid(r.id, w + ' Regel'); if (!Array.isArray(r.weekdays) || !r.weekdays.length) { err(w + ': Regel ohne Wochentage.'); } if (!isISO(r.from) || (r.to && !isISO(r.to))) { err(w + ': Regelzeitraum ungültig.'); } });
      var lessonIds = {}, lessonDates = {};
      c.lessons.forEach(function (L) {
        gid(L.id, w + ' Termin');
        if (!isISO(L.date)) { err(w + ': Termin mit ungültigem Datum.'); }
        if (lessonDates[L.date]) { err(w + ': Datum ' + L.date + ' doppelt.'); }
        lessonDates[L.date] = true; lessonIds[L.id] = true;
      });
      var sIds = {};
      c.students.forEach(function (s) {
        gid(s.id, w + ' Schüler');
        sIds[s.id] = s;
        str(s.lastName, NAME_MAX, w + ' Nachname', false);
        str(s.firstName, NAME_MAX, w + ' Vorname', false);
        str(s.nickname, NAME_MAX, w + ' Spitzname', false);
        str(s.extId, NAME_MAX, w + ' externe ID', false);
        if (!trim(s.lastName) && !trim(s.firstName) && !trim(s.legacyName || '')) { err(w + ': Schüler ohne Namen.'); }
      });
      var rIds = {}, openPer = {};
      c.rounds.forEach(function (r) {
        gid(r.id, w + ' Durchgang');
        rIds[r.id] = r;
        if (!sIds[r.studentId]) { err(w + ': Durchgang verweist auf unbekannten Schüler.'); }
        if (!r.closedAt) { if (openPer[r.studentId]) { err(w + ': mehrere offene Durchgänge für einen Schüler.'); } openPer[r.studentId] = true; }
      });
      c.notes.forEach(function (n) {
        gid(n.id, w + ' Notiz');
        if (SYMBOLS.indexOf(n.symbol) < 0) { err(w + ': Notiz mit ungültigem Symbol.'); }
        if (!sIds[n.studentId] || !rIds[n.roundId] || !lessonIds[n.lessonId]) { err(w + ': Notiz mit ungültigem Verweis.'); }
        else if (rIds[n.roundId].studentId !== n.studentId) { err(w + ': Notiz gehört zu fremdem Durchgang.'); }
        if (typeof n.text !== 'string' || n.text.length > NOTE_TEXT_MAX) { err(w + ': Anmerkung fehlt oder ist zu lang.'); }
        if (!isInt(n.order)) { err(w + ': Notiz ohne Reihenfolge.'); }
      });
      c.grades.forEach(function (g) {
        gid(g.id, w + ' Note');
        if (!isInt(g.value) || g.value < 1 || g.value > 6) { err(w + ': ungültige Note.'); }
        if (!isInt(g.version) || g.version < 1) { err(w + ': ungültige Notenversion.'); }
        if (!sIds[g.studentId] || !rIds[g.roundId] || !lessonIds[g.lessonId]) { err(w + ': Note mit ungültigem Verweis.'); }
        if (!isInt(g.toldVersion) || !isInt(g.transferredVersion)) { err(w + ': Notenstatus fehlt.'); }
        if (GRADE_SOURCES.indexOf(g.source) < 0) { err(w + ': unbekannte Herkunft einer Note.'); }
      });
      var sickPairs = {};
      c.sick.forEach(function (s) {
        gid(s.id, w + ' Krankmeldung');
        if (!sIds[s.studentId] || !lessonIds[s.lessonId]) { err(w + ': Krankmeldung mit ungültigem Verweis.'); }
        var k = s.studentId + '|' + s.lessonId;
        if (sickPairs[k]) { err(w + ': doppelte Krankmeldung für denselben Termin.'); }
        sickPairs[k] = true;
      });
      validateExams(c, w, sIds, gid, err);
      if (!c.plans.length) { err(w + ': kein Sitzplan.'); }
      var pNames = {};
      c.plans.forEach(function (p) {
        gid(p.id, w + ' Sitzplan');
        str(p.name, PLAN_NAME_MAX, w + ' Planname', true);
        if (pNames[lc(p.name)]) { err(w + ': Planname doppelt.'); }
        pNames[lc(p.name)] = true;
        if (!isInt(p.cols) || !isInt(p.rows) || p.cols < GRID_MIN || p.rows < GRID_MIN || p.cols > GRID_MAX || p.rows > GRID_MAX) { err(w + ': Raster ungültig.'); }
        if (!Array.isArray(p.seats)) { err(w + ': Sitzplatzliste fehlt.'); p.seats = []; }
        var pos = {}, cnt = {};
        p.seats.forEach(function (s) {
          gid(s.id, w + ' Sitzplatz');
          if (!inGrid(p, s.x, s.y)) { err(w + ' / ' + p.name + ': Sitzplatz außerhalb des Rasters.'); }
          var k = s.x + ',' + s.y;
          if (pos[k]) { err(w + ' / ' + p.name + ': überlappende Sitzplätze.'); }
          pos[k] = true;
          if (s.studentId) {
            if (!sIds[s.studentId]) { err(w + ' / ' + p.name + ': Platz verweist auf unbekannten Schüler.'); }
            else if (sIds[s.studentId].archived) { err(w + ' / ' + p.name + ': archivierter Schüler hat einen Platz.'); }
            cnt[s.studentId] = (cnt[s.studentId] || 0) + 1;
          }
        });
        Object.keys(cnt).forEach(function (k) { if (cnt[k] > maxSeats(p)) { err(w + ' / ' + p.name + ': zu viele Plätze für einen Schüler.'); } });
      });
      if (!byId(c.plans, c.activePlanId)) { err(w + ': aktiver Plan fehlt.'); }
    });
    if (!Array.isArray(d.templates)) { err('Raumvorlagen fehlen.'); d.templates = []; }
    if (d.templates.length > TEMPLATE_MAX) { err('Zu viele Raumvorlagen.'); }
    var tNames = {};
    d.templates.forEach(function (t) {
      gid(t.id, 'Raumvorlage');
      str(t.name, TEMPLATE_NAME_MAX, 'Raumvorlagenname', true);
      if (tNames[lc(t.name)]) { err('Raumvorlagenname doppelt: ' + t.name); }
      tNames[lc(t.name)] = true;
      if (!Array.isArray(t.seats) || !t.seats.length) { err('Raumvorlage ohne Sitzplätze.'); t.seats = []; }
      var pos = {};
      t.seats.forEach(function (s) {
        gid(s.id, 'Vorlagenplatz');
        if (s.studentId !== undefined) { err('Raumvorlage „' + t.name + '“ enthält Schülerverweise.'); }
        if (!inGrid(t, s.x, s.y)) { err('Vorlagenplatz außerhalb des Rasters.'); }
        if (pos[s.x + ',' + s.y]) { err('Überlappende Vorlagenplätze.'); }
        pos[s.x + ',' + s.y] = true;
      });
    });
    var cl = d.checklists;
    if (!cl || !Array.isArray(cl.lists)) { err('Abhaklisten fehlen.'); }
    else {
      if (cl.lists.length > LIST_MAX) { err('Zu viele Abhaklisten.'); }
      cl.lists.forEach(function (l) {
        gid(l.id, 'Abhakliste');
        str(l.name, LIST_NAME_MAX, 'Listenname', true);
        if (!Array.isArray(l.entries) || !l.entries.length || l.entries.length > LIST_ENTRIES_MAX) { err('Abhakliste „' + l.name + '“: Anzahl der Personen ungültig.'); l.entries = l.entries || []; }
        l.entries.forEach(function (e) {
          gid(e.id, 'Listeneintrag');
          str(e.name, 300, 'Listeneintrag Name', true);
          if (typeof e.checked !== 'boolean') { err('Listeneintrag ohne Häkchenstatus.'); }
          if (typeof e.text !== 'string' || e.text.length > NOTE_TEXT_MAX) { err('Listennotiz fehlt oder ist zu lang.'); }
        });
      });
      if (cl.selectedId !== null && !byId(cl.lists, cl.selectedId)) { err('Ausgewählte Abhakliste existiert nicht.'); }
    }
    return errs;
  }

  function summarize(d) {
    var s = { classes: d.classes.length, students: 0, plans: 0, notes: 0, grades: 0, sick: 0, exams: 0, templates: d.templates.length, lists: d.checklists.lists.length };
    d.classes.forEach(function (c) {
      s.students += c.students.length; s.plans += c.plans.length; s.notes += c.notes.length;
      s.grades += c.grades.filter(function (g) { return !g.deleted; }).length; s.sick += c.sick.length; s.exams += c.exams.length;
    });
    return s;
  }

  return {
    DATA_VERSION: DATA_VERSION, GRADE_SOURCES: GRADE_SOURCES, CRYPTO_FORMAT: CRYPTO_FORMAT, APP_VERSION: APP_VERSION, NOTE_TEXT_MAX: NOTE_TEXT_MAX,
    COMBOS: COMBOS, DEFAULT_RULES: DEFAULT_RULES, DEFAULT_LETTERS: DEFAULT_LETTERS, WD_NAMES: WD_NAMES, WD_LONG: WD_LONG,
    GRID_MIN: GRID_MIN, GRID_MAX: GRID_MAX, TEMPLATE_NAME_MAX: TEMPLATE_NAME_MAX, LIST_NAME_MAX: LIST_NAME_MAX,
    uid: uid, clone: clone, trim: trim, byId: byId,
    todayISO: todayISO, nowISO: nowISO, isISO: isISO, parseISO: parseISO, parseDE: parseDE, defaultSchoolStart: defaultSchoolStart, addDays: addDays, weekday: weekday,
    fmtShort: fmtShort, fmtLong: fmtLong, fmtWdShort: fmtWdShort, fmtStamp: fmtStamp,
    defaultSettings: defaultSettings, emptyState: emptyState, classById: classById,
    createClass: createClass, updateClass: updateClass, deleteClass: deleteClass,
    defaultEntryDate: defaultEntryDate, lessonByDate: lessonByDate, ensureLesson: ensureLesson, lessonUsed: lessonUsed,
    lessonDate: lessonDate, addExtraLesson: addExtraLesson, removeLessonDate: removeLessonDate, changeLessonDate: changeLessonDate,
    isRegularDate: isRegularDate, currentWeekdays: currentWeekdays, applyNewSchedule: applyNewSchedule,
    applyScheduleCorrection: applyScheduleCorrection,
    addStudent: addStudent, updateStudent: updateStudent, setNickname: setNickname, studentHasEntries: studentHasEntries,
    archiveStudent: archiveStudent, restoreStudent: restoreStudent, deleteStudent: deleteStudent,
    activeStudents: activeStudents, sortStudents: sortStudents, fullName: fullName, seatLabels: seatLabels,
    openRound: openRound, roundsOf: roundsOf, roundNumber: roundNumber, startRound: startRound,
    sortedNotes: sortedNotes, notesOfRound: notesOfRound, currentNotes: currentNotes, validGrades: validGrades,
    gradeCount: gradeCount, isReady: isReady, addNote: addNote, editNote: editNote, deleteNote: deleteNote, lastNote: lastNote,
    comboKey: comboKey, suggestion: suggestion, suggestionForSymbols: suggestionForSymbols,
    giveGrade: giveGrade, gradeStatus: gradeStatus, untoldGrades: untoldGrades, LIST_ZOOM_MIN: LIST_ZOOM_MIN, LIST_ZOOM_MAX: LIST_ZOOM_MAX, setListZoom: setListZoom, editGrade: editGrade, invalidateGrade: invalidateGrade,
    setTold: setTold, toggleTold: toggleTold, setTransferred: setTransferred, openTransfers: openTransfers,
    markAllTransferred: markAllTransferred, clearReview: clearReview,
    markSick: markSick, unmarkSick: unmarkSick, sickState: sickState, sickCount: sickCount, sickDates: sickDates, sickRecord: sickRecord,
    planById: planById, activePlan: activePlan, suggestPlanName: suggestPlanName, addPlan: addPlan, copyPlan: copyPlan,
    renamePlan: renamePlan, deletePlan: deletePlan, seatAt: seatAt, inGrid: inGrid, addSeat: addSeat, moveSeat: moveSeat,
    removeSeat: removeSeat, maxSeats: maxSeats, seatsOfStudent: seatsOfStudent, assignSeat: assignSeat,
    unassignSeat: unassignSeat, swapSeats: swapSeats, doubleAssigned: doubleAssigned, setComputerRoom: setComputerRoom,
    resizeGrid: resizeGrid, savePlanSettings: savePlanSettings, autoDistribute: autoDistribute,
    saveTemplate: saveTemplate, planFromTemplate: planFromTemplate, renameTemplate: renameTemplate, deleteTemplate: deleteTemplate,
    classSourceLabel: classSourceLabel, checklistFromClass: checklistFromClass, checklistEmptyCopy: checklistEmptyCopy,
    listById: listById, renameChecklist: renameChecklist, deleteChecklist: deleteChecklist, toggleCheck: toggleCheck,
    setCheckText: setCheckText, checkProgress: checkProgress,
    checkLetters: checkLetters, checkRules: checkRules, letterOf: letterOf,
    stripBOM: stripBOM, detectDelimiter: detectDelimiter, parseCSV: parseCSV, guessColumns: guessColumns,
    analyzeRows: analyzeRows, parseMultiline: parseMultiline, applyImport: applyImport,
    EXAM_PERCENTS: EXAM_PERCENTS, EXAM_TITLE_MAX: EXAM_TITLE_MAX, EXAM_LABEL_MAX: EXAM_LABEL_MAX,
    fmtPoints: fmtPoints, fmtAvg: fmtAvg, parsePoints: parsePoints, autoBounds: autoBounds, boundsError: boundsError, gradeForPoints: gradeForPoints,
    gradeRanges: gradeRanges, rangeText: rangeText, tendency: tendency, examById: examById, examPart: examPart, examRow: examRow, examResult: examResult,
    examStudents: examStudents, examStats: examStats, createExam: createExam, renameExam: renameExam, deleteExam: deleteExam,
    pointsOnTasks: pointsOnTasks, setExamTasks: setExamTasks, setExamBounds: setExamBounds, setMakeupOwn: setMakeupOwn,
    setExamPoint: setExamPoint, fillExamZeros: fillExamZeros, setExamSick: setExamSick, examToCSV: examToCSV,
    parseExamCSV: parseExamCSV, applyExamImport: applyExamImport, examKeyHTML: examKeyHTML,
    migrate: migrate, validateState: validateState, summarize: summarize
  };
});
