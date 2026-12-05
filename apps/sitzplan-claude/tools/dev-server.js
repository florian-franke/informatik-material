/* Kleiner statischer Entwicklungsserver für die Oberfläche im Browser-Testmodus (ohne Verschlüsselung).
 * Start: node tools/dev-server.js [port]  →  http://localhost:8765/ */
'use strict';
var http = require('http'), fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..', 'app', 'src', 'main', 'assets', 'www');
var port = parseInt(process.argv[2] || process.env.PORT || '8765', 10);
var types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.csv': 'text/csv; charset=utf-8' };
http.createServer(function (req, res) {
  var p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') { p = '/index.html'; }
  var f = path.normalize(path.join(root, p));
  if (f.indexOf(root) !== 0) { res.writeHead(403); res.end(); return; }
  fs.readFile(f, function (err, data) {
    if (err) { res.writeHead(404); res.end('nicht gefunden'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', function () { console.log('Sitzplan Claude (Browser-Test): http://localhost:' + port + '/'); });
