# Informatik 9: Datensätze filtern mit WHERE

Fünf Wiederholungsaufgaben zu Aufgabe 4: eine SQL-Anweisung beschreiben, zweimal SQL-Lücken ergänzen und zweimal eine SQL-Anweisung schreiben. Die erste Aufgabe erscheint sofort, ohne Titelfolie. Lösungen erscheinen schrittweise, auch die Lücken einzeln.

Fachliche Quellen: `aufgabe4.html`, `aufgabe4.js` und `sicherungsblatt-aufgabe-4-loesungen.tex` unter `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`. Abgeglichen wurden die Tabelle users, ihre Spalten, Textvergleiche, Größen in Zentimetern, einschließlich der Grenze bei <=, Datumsformat und Ungleichheit einschließlich NULL. Zusätzlich wurden alle fünf Abfragen mit den 317 Originaldatensätzen aus `../unterricht/faecher/informatik/klasse-10/1-Datenbanken/users.csv` ausgeführt und mit unabhängig gefilterten Ergebnissen verglichen. Die Aufgaben verwenden keine Muster oder verknüpften Bedingungen aus Aufgabe 5. Konkrete Trefferzahlen werden nicht vorausgesetzt.

Die Gestaltung entspricht der Wiederholung zu Aufgabe 5. `layout.css` gilt nur für dieses Modul. Der gemeinsame HTML-Generator bleibt unverändert und liefert Navigation, Tastatursteuerung, gespeicherte Zustände und Referentenansicht. Die erzeugte HTML-Datei funktioniert eigenständig und offline.

Erzeugen vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-where.mjs
```

Browserprüfung mit der verfügbaren Playwright-Laufzeit:

```powershell
node tmp/inf9-where-check/check.mjs
node tmp/inf9-where-check/sql.mjs
```

Die Prüfpfade werden über `CODEX_PRESENTATION_NODE_MODULES` und optional `CODEX_BROWSER_EXECUTABLE` aus der verfügbaren Laufzeit gesetzt. Geprüft werden alle Aufgaben und Lösungsschritte, Navigation vorwärts und rückwärts, Offlinebetrieb, Skalierung, gespeicherte Zustände und Referentenvorschauen. Die endgültigen Frage- und Lösungsansichten werden zusätzlich anhand der Screenshots gesichtet.
