# Informatik 9: Aufgabe 2 – SELECT und ORDER BY

Vier Wiederholungsfragen zu SELECT, FROM, mehreren Ausgabespalten und der
Sortierung mit ORDER BY (ASC/DESC). Jede Frage ist sofort sichtbar. Ein Klick
auf „Weiter“ zeigt die vollständige Lösung, der nächste öffnet die nächste Frage.

Die eigenständige HTML-Datei liegt unter
`inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-2-Erste-SQL-Abfragen.html`.
Sie funktioniert offline und enthält die Referentenansicht des gemeinsamen
Generators.

## Quellen

Abgeglichen mit den aktuellen Dateien im benachbarten Repository `../unterricht`:

- `faecher/informatik/klasse-9/2-Datenbanken/aufgabe2.html`
- `faecher/informatik/klasse-9/2-Datenbanken/aufgabe2.js`: Einführung,
  Spaltenauswahl und Sortieraufgaben mit den Originalspalten von `users`.
- `faecher/informatik/klasse-9/2-Datenbanken/sicherungsblatt-aufgabe-2-loesungen.tex`:
  Abschnitte 1 bis 3 zu SELECT, FROM, SELECT * und ORDER BY.

Im aktuellen Lernmodul ist die Einführung ein eigener erster Reiter.
„Spalten auswählen“ und „Sortieren mit ORDER BY“ sind deshalb als Reiter 2 und 3
aufgeführt. Die Präsentation folgt der gewünschten Themenauswahl SELECT und
ORDER BY. DISTINCT und LIMIT gehören nicht zu dieser Wiederholung.

## Erstellen und prüfen

Vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf9-aufgabe-2-select-order-by/presentation.json --overwrite
node tmp/inf9-select-order-by-check/check.mjs
```

Die vorbereitete Browserprüfung verwendet `CODEX_PRESENTATION_NODE_MODULES`
für Playwright und `CODEX_BROWSER_EXECUTABLE` für den Browser. Sie prüft alle acht Zustände,
Vorwärts- und Rückwärtsnavigation, Tastatursteuerung, gespeicherte Zustände,
Referentenansicht und das Layout bei 1280 × 720, 960 × 540 und 1920 × 1080.
Prüfbilder und Prüfskript liegen ausschließlich unter `tmp/`.

Bei der Erstellung war keine Browserprüfung möglich: Der lokale WebView-Browser
ließ sich nicht für den Test starten, und die integrierte Browser-Vorschau
blockierte lokale Datei-URLs. Die HTML-Struktur und die SQL-Abfragen werden mit
`tmp/inf9-select-order-by-check/check-static.py` ohne Browser geprüft.
