import fs from 'node:fs/promises';
import { SONG_VERBUND_TABLES, SONG_VERBUND_SQL } from '../../unterricht/faecher/informatik/klasse-10/1-Datenbanken/song-verbund-daten.mjs';

const columns = { Song: ['id', 'titel'], Song_in_Playlist: ['song_id', 'playlist_id'], Playlist: ['id', 'titel'] };
const tables = {
  kind: 'tables',
  tables: Object.entries(columns).map(([name, headers]) => ({
    name, headers,
    rows: SONG_VERBUND_TABLES[name].map(row => headers.map(column => String(row[column]))),
  })),
};
const sourceLead = 'Tabellenausschnitt: Song zeigt hier nur id und titel.';
const firstSql = SONG_VERBUND_SQL.firstConnection.split('\n');
const fullSql = SONG_VERBUND_SQL.fullConnection.split('\n');
const pairs = SONG_VERBUND_TABLES.Song_in_Playlist.map(mapping => [
  SONG_VERBUND_TABLES.Song.find(song => song.id === mapping.song_id).titel,
  SONG_VERBUND_TABLES.Playlist.find(playlist => playlist.id === mapping.playlist_id).titel,
]);
const manifest = {
  id: 'inf10-aufgabe-7-verbund',
  outputHtml: 'inf10/1-Datenbanken/7-Verbund/wiederholungs-praesentation.html',
  sourcePresentation: '../unterricht/faecher/informatik/klasse-10/1-Datenbanken/aufgabe7.html, song-verbund-daten.mjs, sql-lab.js und sicherungsblatt-aufgabe-7-loesungen.tex',
  slides: [
    {
      kind: 'question', title: 'Die Zuordnungstabelle', lead: sourceLead,
      question: 'Beschreibe die Aufgabe der Tabelle Song_in_Playlist.',
      context: tables,
      solution: { kind: 'bullets', items: [
        'Jede Zeile ordnet einen Song einer Playlist zu.',
        'song_id verweist auf Song.id, playlist_id auf Playlist.id.',
      ] },
    },
    {
      kind: 'question', title: 'Kreuzprodukt als Ausgangspunkt', lead: sourceLead,
      question: 'Berechne die Anzahl der Datensätze im Kreuzprodukt dieser drei Tabellen.',
      context: tables,
      solution: { kind: 'bullets', items: [
        '4 × 4 × 2 = 32 Datensätze.',
        'Das Kreuzprodukt enthält auch unpassende Song-Playlist-Kombinationen.',
      ] },
    },
    {
      kind: 'question', title: 'Zusammengehörige Schlüssel', lead: sourceLead,
      question: 'Ordne jedem Fremdschlüssel den passenden Primärschlüssel zu.',
      context: tables,
      solution: { kind: 'bullets', items: [
        'Song_in_Playlist.song_id gehört zu Song.id.',
        'Song_in_Playlist.playlist_id gehört zu Playlist.id.',
      ] },
    },
    {
      kind: 'question', title: 'SQL-Lücken zum Verbund',
      lead: 'Die Abfrage soll genau die passenden Song-Playlist-Zuordnungen ausgeben.',
      question: 'Ergänze die drei Lücken.',
      context: { kind: 'sql', lines: [
        'SELECT *',
        'FROM Song, Song_in_Playlist, Playlist',
        'WHERE Song.id = Song_in_Playlist._______',
        '  ___ Playlist.id = Song_in_Playlist.___________;',
      ] },
      solution: { kind: 'sql', lines: fullSql },
    },
    {
      kind: 'question', title: 'Die erste Verbindung',
      lead: 'Song_in_Playlist enthält vier Zuordnungen, Playlist zwei Datensätze.',
      question: 'Begründe, warum diese Abfrage noch acht Datensätze liefert.',
      context: { kind: 'sql', lines: firstSql },
      solution: { kind: 'bullets', items: [
        'Vier Song-Zuordnungen erfüllen die Bedingung.',
        'Die Playlist-Bedingung fehlt. Jede Zuordnung erscheint mit beiden Playlists: 4 × 2 = 8.',
      ] },
    },
    {
      kind: 'question', title: 'AND oder OR?',
      question: 'Beurteile: Liefert OR ebenfalls nur passende Zuordnungen? Begründe.',
      context: { kind: 'sql', lines: fullSql.map(line => line.replace('  AND ', '  OR ')) },
      solution: { kind: 'bullets', items: [
        'Nein. Bei OR genügt eine passende Verbindung. Bei AND müssen beide stimmen.',
        'Mit OR bleibt z. B. Gaslighter mit Fussballhits erhalten, wenn nur die Song-ID passt.',
      ] },
    },
    {
      kind: 'question', title: 'Ergebnis des Verbunds', lead: sourceLead,
      question: 'Bestimme die vier passenden Song-Playlist-Paare.',
      context: tables,
      solution: { kind: 'table', name: 'Vier passende Zuordnungen', headers: ['Song.titel', 'Playlist.titel'], rows: pairs },
    },
    {
      kind: 'question', title: 'SQL selbst formulieren',
      lead: 'Nutze Song, Song_in_Playlist und Playlist.',
      question: 'Formuliere eine SQL-Abfrage, die nur Song- und Playlist-Titel für Good Oldies ausgibt.',
      solution: { kind: 'sql', lines: [
        'SELECT Song.titel, Playlist.titel',
        'FROM Song, Song_in_Playlist, Playlist',
        'WHERE Song.id = Song_in_Playlist.song_id',
        '  AND Playlist.id = Song_in_Playlist.playlist_id',
        "  AND Playlist.titel = 'Good Oldies';",
      ], note: 'Ergebnis: Gaslighter und Try, jeweils in Good Oldies.' },
    },
  ],
};
const dir = 'presentations/modules/inf10-aufgabe-7-verbund';
await fs.mkdir(dir, { recursive: true });
await fs.writeFile(`${dir}/presentation.json`, `${JSON.stringify(manifest, null, 2)}\n`, { flag: 'wx' });
