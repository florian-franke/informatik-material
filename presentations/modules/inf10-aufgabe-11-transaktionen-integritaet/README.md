# Wiederholung zu Aufgabe 11: Transaktionen und Integrität

Sechs Aufgaben zur aktuellen Aufgabe 11 und ihrem Sicherungsblatt:

1. Datenpflege: vier InstaHub-Situationen den Befehlen INSERT, SELECT, UPDATE
   und DELETE zuordnen; Hinweis, dass nur SELECT den Datenbestand nicht ändert.
2. UPDATE-Anomalie: `SET name = 'Nele Schweizer' WHERE description LIKE '%Park%'`
   ändert nur eine von drei Zeilen.
3. DELETE-Anomalie: `DELETE … WHERE name LIKE 'Jannik%'` löscht mit den Fotos
   auch Name und Benutzername. Darunter steht ein Ausschnitt aus
   `users_photos` (Neles Foto 1002 und Janniks Fotos 652 und 653; Spalten
   `name`, `username`, `url`).
4. INSERT-Anomalie: Die Anweisung nennt alle vier Spalten und setzt `name` und
   `username` ausdrücklich auf NULL; Ursache Redundanz, Abhilfe getrennte
   Tabellen mit `user_id[users]`. Das Lernmodul lässt die beiden Spalten in der
   INSERT-Anweisung weg, was zum selben Ergebnis führt.
5. Anweisungen A, B und C: Entitäts-, Wertebereichs- und referentielle
   Integrität, danach der Merksatz zur Ablehnung.
6. AG-Anmeldungen (Anweisungen 1 bis 4 aus Lernschritt 6).

Die Quellen stehen im Nachbarrepository `unterricht`, im Ordner
`faecher/informatik/klasse-10/1-Datenbanken/`: `aufgabe11.html`,
`transaktionen.js` (Situationen aus Schritt 1, Anweisungen A–C und 1–4),
`transaktionen-daten.mjs` (`USERS_PHOTOS_START`, `INSTAHUB_USERS_SPLIT`,
`INSTAHUB_PHOTOS_SPLIT`, `R5_STATEMENTS`, `R6_STATEMENTS`),
`beziehungsarten-daten.mjs` (`SCHUELER`, `AG`) und
`sicherungsblatt-aufgabe-11-loesungen.tex`.

Verkürzungen gegenüber dem Lernmodul: In Folie 4 steht der Bildpfad als
`'…/1480.webp'`, in Folie 5 sind `description` und `url` der INSERT-Anweisungen
durch `…` ersetzt. Die für die Lösung nötigen Werte (`id`, `user_id`,
`birthday`, `plaetze`) bleiben unverändert. Die Leitsätze von Folie 5 und 6
nennen die vorhandenen ids, damit die Aufgaben ohne Tabellenansicht eindeutig
lösbar sind.

Folie 1, 5 und 6 nutzen `context.firstColumnWidth: "62%"`, damit Situationen
und SQL-Anweisungen höchstens zwei Zeilen brauchen. Folie 3 nutzt
`context.kind: "sql"` mit zusätzlichen `tables` für den Tabellenausschnitt
unter der Anweisung; die Lösung steht dann am unteren Folienrand. Beide
optionalen Merkmale wurden dafür im Generator ergänzt. Ohne Angabe bleiben die
Ausgaben der übrigen Module byte-gleich (geprüft mit Aufgabe 4, 5, 6, 7 und 10
aus Informatik 10, 3c aus Informatik 11 sowie 2 und 5b aus Informatik 9).

Erzeugen, vom Repository-Wurzelordner aus:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-aufgabe-11-transaktionen-integritaet/presentation.json --overwrite
```

Die eigenständige, offline nutzbare Datei entsteht unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-11-Transaktionen-und-Integritaet.html`.

Stand 19.11.2026: Im eingebauten Browser bei 1280 × 720 geprüft: alle
28 Zustände (6 + 4 + 4 + 4 + 5 + 5) vorwärts und rückwärts, keine vorzeitig
sichtbaren Lösungen, keine Überläufe oder Überlappungen von Frage, Kontext und
Lösung, Antworten innerhalb ihrer Tabellenzellen. Referentenansicht und weitere
Fenstergrößen wurden nicht gesondert geprüft.
