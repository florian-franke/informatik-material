import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { parseDelimited } from '../../../unterricht/faecher/informatik/klasse-10/1-Datenbanken/sql-lab-core.mjs';

const manifest = JSON.parse(await fs.readFile('presentations/modules/inf9-aufgabe-4-where/presentation.json', 'utf8'));
const [headers, ...rows] = parseDelimited(await fs.readFile('../unterricht/faecher/informatik/klasse-10/1-Datenbanken/users.csv', 'utf8'));
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE users (${headers.map(h => `"${h}" ${['id', 'centimeters', 'is_active'].includes(h) ? 'INTEGER' : 'TEXT'}`).join(', ')})`);
const insert = db.prepare(`INSERT INTO users VALUES (${headers.map(() => '?').join(', ')})`);
const source = rows.filter(row => row.length === headers.length).map(row => {
  const record = Object.fromEntries(headers.map((h, i) => [h, row[i] === 'NULL' ? null : ['id', 'centimeters', 'is_active'].includes(h) ? Number(row[i]) : row[i]]));
  insert.run(...headers.map(h => record[h]));
  return record;
});
const queries = [manifest.slides[0].context.lines.join('\n'),
  ...manifest.slides.slice(1, 3).map(s => s.context.sentences.map(line => line.map(p => typeof p === 'string' ? p : p.answer).join('')).join('\n')),
  ...manifest.slides.slice(3).map(s => s.solution.lines.join('\n'))];
const filters = [r => r.city === 'München', r => r.gender === 'female', r => r.centimeters !== null && r.centimeters <= 180,
  r => r.birthday === '2007-09-17', r => r.city !== null && r.city !== 'Leipzig'];
const columns = [['username', 'city'], headers, headers, headers, ['name']];
queries.forEach((sql, i) => {
  const result = db.prepare(sql).all().map(r => ({ ...r }));
  const expected = source.filter(filters[i]).map(r => Object.fromEntries(columns[i].map(c => [c, r[c]])));
  assert.deepEqual(result, expected, `Abfrage ${i + 1}`);
});
assert.ok(source.some(r => r.centimeters === 180), 'Die inklusive Grenze wird mit echten Daten geprüft.');
assert.ok(source.some(r => r.city === null), 'NULL-Ausschluss wird mit echten Daten geprüft.');
db.close();
console.log(`Alle fünf SQL-Abfragen mit ${source.length} Originaldatensätzen geprüft, einschließlich 180-cm-Grenze und NULL-Wohnort.`);
