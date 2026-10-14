import fs from 'node:fs/promises';
import { MENU_TABLES } from '../../unterricht/faecher/informatik/klasse-10/1-Datenbanken/menue-kreuzprodukt-daten.mjs';

const tables = {
  kind: 'tables',
  tables: Object.entries(MENU_TABLES).map(([name, rows]) => ({
    name,
    headers: ['name', 'preis (€)'],
    rows: rows.map(row => [row.name, row.preis.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })]),
  })),
};
const manifest = {
  id: 'inf10-aufgabe-6-kreuzprodukt',
  outputHtml: 'inf10/1-Datenbanken/4-Kreuzprodukt/wiederholungs-praesentation.html',
  sourcePresentation: '../unterricht/faecher/informatik/klasse-10/1-Datenbanken/aufgabe6.html, menue-kreuzprodukt-daten.mjs, sql-lab.js und sicherungsblatt-aufgabe-6-loesungen.tex',
  slides: [
    {
      kind: 'question', title: 'Das Kreuzprodukt',
      question: 'Beschreibe, wie das Kreuzprodukt dieser drei Tabellen die Menüs bildet.',
      context: tables,
      solution: { kind: 'bullets', items: [
        'Jede Vorspeise wird mit jeder Hauptspeise und jeder Nachspeise kombiniert.',
        'Jeder Ergebnisdatensatz enthält die Daten eines solchen Menüs.',
      ] },
    },
    {
      kind: 'question', title: 'Anzahl der Datensätze',
      question: 'Wie viele Datensätze enthält das Kreuzprodukt? Gib den Rechenweg an.',
      context: tables,
      solution: { kind: 'bullets', items: [
        '4 × 3 × 1 = 12 Datensätze.',
        'Die Anzahlen der Datensätze der Ausgangstabellen werden multipliziert.',
      ] },
    },
    {
      kind: 'question', title: 'Kreuzprodukt mit SQL',
      lead: 'Die Abfrage soll alle Spalten aller möglichen Menükombinationen ausgeben.',
      question: 'Ergänze die beiden Lücken.',
      context: { kind: 'sql', lines: [
        'SELECT *',
        '_____ Vorspeise, ___________, Nachspeise;',
      ] },
      solution: { kind: 'sql', lines: [
        'SELECT *',
        'FROM Vorspeise, Hauptspeise, Nachspeise;',
      ], note: 'Mehrere Tabellen in FROM bilden hier das Kreuzprodukt.' },
    },
    {
      kind: 'question', title: 'WHERE beim Kreuzprodukt',
      question: 'Beschreibe die Wirkung der WHERE-Bedingung. Warum steht dort Vorspeise.name?',
      context: { kind: 'sql', lines: [
        'SELECT *',
        'FROM Vorspeise, Hauptspeise, Nachspeise',
        "WHERE Vorspeise.name = 'Salat';",
      ] },
      solution: { kind: 'bullets', items: [
        'WHERE wählt aus dem Kreuzprodukt nur die Menüs mit Salat aus.',
        'Alle Hauptspeisen bleiben möglich: 1 × 3 × 1 = 3 Ergebniszeilen.',
        'Vorspeise.name ist eindeutig, weil alle drei Tabellen name enthalten.',
      ] },
    },
    {
      kind: 'question', title: 'SQL für Menüs mit Pizza',
      lead: 'Die Abfrage soll nur Menüs mit Pizza als Hauptspeise ausgeben.',
      question: 'Ergänze die beiden Lücken.',
      context: { kind: 'sql', lines: [
        'SELECT *',
        'FROM Vorspeise, Hauptspeise, Nachspeise',
        "_____ ___________.name = 'Pizza';",
      ] },
      solution: { kind: 'sql', lines: [
        'SELECT *',
        'FROM Vorspeise, Hauptspeise, Nachspeise',
        "WHERE Hauptspeise.name = 'Pizza';",
      ] },
    },
    {
      kind: 'question', title: 'Anzahl nach dem Filtern',
      lead: "Die Abfrage filtert mit WHERE Hauptspeise.name = 'Pizza'.",
      question: 'Wie viele Datensätze bleiben übrig? Begründe.',
      context: tables,
      solution: { kind: 'bullets', items: [
        '4 × 1 × 1 = 4 Datensätze.',
        'Alle vier Vorspeisen bleiben möglich. Dazu kommen Pizza und Gemischtes Eis.',
      ] },
    },
  ],
};
const dir = 'presentations/modules/inf10-aufgabe-6-kreuzprodukt';
await fs.mkdir(dir, { recursive: true });
await fs.writeFile(`${dir}/presentation.json`, `${JSON.stringify(manifest, null, 2)}\n`, { flag: 'wx' });
