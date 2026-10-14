import fs from 'node:fs/promises';
let source = await fs.readFile('tmp/check-inf10-kreuzprodukt.mjs', 'utf8');
source = source.replace("import { MENU_TABLES } from '../../unterricht/faecher/informatik/klasse-10/1-Datenbanken/menue-kreuzprodukt-daten.mjs';", "import { SONG_VERBUND_TABLES, SONG_VERBUND_SQL } from '../../unterricht/faecher/informatik/klasse-10/1-Datenbanken/song-verbund-daten.mjs';");
source = source.replaceAll('inf10-aufgabe-6-kreuzprodukt', 'inf10-aufgabe-7-verbund');
source = source.replaceAll('inf10-kreuzprodukt-check', 'inf10-verbund-check');
const start = source.indexOf('assert.equal(count, 6);');
const end = source.indexOf('const url =');
source = source.slice(0, start) + `assert.equal(count, 8);
assert.equal(manifest.slides.filter(s => s.context?.kind === 'sql' && s.context.lines.some(line => line.includes('___'))).length, 1);
const db = new DatabaseSync(':memory:');
for (const [name, rows] of Object.entries(SONG_VERBUND_TABLES)) {
  const columns = Object.keys(rows[0]);
  db.exec('CREATE TABLE ' + name + ' (' + columns.map(column => column + ' ' + (typeof rows[0][column] === 'number' ? 'INTEGER' : 'TEXT')).join(', ') + ');');
  for (const row of rows) db.prepare('INSERT INTO ' + name + ' VALUES (' + columns.map(() => '?').join(', ') + ')').run(...columns.map(column => row[column]));
}
assert.equal(db.prepare(SONG_VERBUND_SQL.crossProduct).all().length, 32);
assert.equal(db.prepare(manifest.slides[3].solution.lines.join('\\n')).all().length, 4);
assert.equal(db.prepare(manifest.slides[4].context.lines.join('\\n')).all().length, 8);
assert.equal(db.prepare(manifest.slides[5].context.lines.join('\\n')).all().length, 20);
const pairs = db.prepare('SELECT Song.titel AS song, Playlist.titel AS playlist FROM Song, Song_in_Playlist, Playlist WHERE Song.id = Song_in_Playlist.song_id AND Playlist.id = Song_in_Playlist.playlist_id ORDER BY Song.id').all();
assert.deepEqual(manifest.slides[6].solution.rows, pairs.map(row => [row.song, row.playlist]));
const goodOldies = db.prepare(manifest.slides[7].solution.lines.join('\\n').replace('SELECT Song.titel, Playlist.titel', 'SELECT Song.titel AS song, Playlist.titel AS playlist')).all();
assert.deepEqual(goodOldies.map(row => [row.song, row.playlist]).sort(), [['Gaslighter', 'Good Oldies'], ['Try', 'Good Oldies']].sort());
db.close();
const projected = { Song: ['id', 'titel'], Song_in_Playlist: ['song_id', 'playlist_id'], Playlist: ['id', 'titel'] };
const expectedTables = Object.entries(projected).map(([name, headers]) => ({ name, headers, rows: SONG_VERBUND_TABLES[name].map(row => headers.map(column => String(row[column]))) }));
for (const slide of manifest.slides.filter(s => s.context?.kind === 'tables')) assert.deepEqual(slide.context.tables, expectedTables);

` + source.slice(end);
source = source.replace('manifest.slides[index].context.kind', 'manifest.slides[index].context?.kind');
source = source.replaceAll(".slide.active .source-table", ".slide.active > .source-tables .source-table");
source = source.replace("tbody tr').count(), 8)", "tbody tr').count(), 10)");
source = source.replace("Folie 1 / 6", "Folie 1 / 8");
source = source.replace("Anzahl der Datensätze", "Kreuzprodukt als Ausgangspunkt");
source = source.replace("sqlRowCounts: [12, 3, 4]", "sqlRowCounts: [32, 8, 4, 20]");
await fs.writeFile('tmp/check-inf10-verbund.mjs', source, { flag: 'wx' });
