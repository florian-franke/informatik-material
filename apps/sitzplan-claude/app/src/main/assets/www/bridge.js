/*
 * Verbindung zwischen Oberfläche und nativer Android-Hülle (SitzplanNative).
 * Die native Seite übernimmt Passwortabfragen, Verschlüsselung, Speichern und die Android-Dateiauswahl.
 * Ohne native Hülle (Browser-Test) gibt es einen klar gekennzeichneten, unverschlüsselten Testmodus.
 */
(function () {
  'use strict';
  var N = window.SitzplanNative || null;
  var cbs = {}, nextId = 1;
  function reg(cb, payload) { var id = nextId++; cbs[id] = { cb: cb, payload: !!payload }; return id; }

  var Bridge = {
    native: !!N,
    /** Wird von der nativen Seite aufgerufen: status = 'ok' | 'error' | 'cancel'. */
    _done: function (id, status, message) {
      var e = cbs[id];
      delete cbs[id];
      if (!e) { return; }
      if (status === 'ok') {
        var data = e.payload ? N.takePayload(id) : message;
        e.cb(null, data);
      } else {
        e.cb(status === 'cancel' ? 'cancel' : (message || 'Unbekannter Fehler'), null);
      }
    },
    load: function () {
      var r = N.loadData();
      if (typeof r === 'string' && r.indexOf('!ERR!') === 0) { throw new Error(r.slice(5)); }
      return r;
    },
    save: function (json, cb) { N.saveData(json, reg(cb)); },
    changePassword: function (cb) { N.changePassword(reg(cb)); },
    exportBackup: function (json, fileName, cb) { N.exportBackup(json, fileName, reg(cb)); },
    importBackup: function (cb) { N.importBackup(reg(cb, true)); },
    pickCsv: function (cb) { N.pickCsv(reg(cb, true)); },
    saveText: function (text, fileName, mime, cb) { N.saveTextFile(text, fileName, mime, reg(cb)); },
    lock: function () { N.lock(); },
    info: function () { try { return JSON.parse(N.appInfo()); } catch (e) { return {}; } }
  };

  if (!N) {
    // ---------------- Browser-Testmodus (nur Entwicklung, keine Verschlüsselung) ----------------
    var KEY = 'sitzplan-claude-dev-data', BK = 'sitzplan-claude-dev-backup';
    var mem = {};
    var store = {
      get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] || null; } },
      set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; } }
    };
    Bridge.dev = true;
    Bridge.load = function () { return store.get(KEY) || ''; };
    Bridge.save = function (json, cb) { setTimeout(function () { store.set(KEY, json); cb(null, 'ok'); }, 30); };
    Bridge.changePassword = function (cb) { setTimeout(function () { cb(null, 'ok'); }, 10); };
    Bridge.exportBackup = function (json, name, cb) { setTimeout(function () { store.set(BK, json); cb(null, name); }, 10); };
    Bridge.importBackup = function (cb) { setTimeout(function () { var d = store.get(BK); if (d) { cb(null, d); } else { cb('Keine Test-Sicherung vorhanden.', null); } }, 10); };
    Bridge.pickCsv = function (cb) {
      var inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.csv,.txt,text/*';
      inp.onchange = function () {
        var f = inp.files[0];
        if (!f) { cb('cancel'); return; }
        var r = new FileReader();
        r.onload = function () {
          var bytes = new Uint8Array(r.result), bin = '';
          for (var i = 0; i < bytes.length; i++) { bin += String.fromCharCode(bytes[i]); }
          cb(null, JSON.stringify({ name: f.name, base64: btoa(bin) }));
        };
        r.readAsArrayBuffer(f);
      };
      inp.click();
    };
    Bridge.saveText = function (text, fileName, mime, cb) {
      Bridge.lastText = { text: text, fileName: fileName, mime: mime };
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: mime }));
      a.download = fileName;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); cb(null, fileName); }, 50);
    };
    Bridge.lock = function () { document.body.innerHTML = '<p style="padding:40px;font:20px sans-serif">Gesperrt (Browser-Testmodus). Seite neu laden.</p>'; };
    Bridge.info = function () { return { version: 'Browser-Test', iterations: 0, crypto: 'keine (Testmodus)' }; };
  }
  window.SPBridge = Bridge;
})();
