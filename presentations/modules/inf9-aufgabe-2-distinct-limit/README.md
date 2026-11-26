# Informatik 9: Aufgabe 2 – DISTINCT und LIMIT

Sechs Wiederholungsfragen zum Lernmodul DB, Aufgabe 2. Die Präsentation
wiederholt SELECT, FROM und ORDER BY und erklärt DISTINCT sowie LIMIT.
Eine Ausfülltabelle und ein Lückentext, zwei Beschreibungen und eine Fehlersuche ergänzen genau
eine Aufgabe zur Formulierung einer vollständigen SQL-Abfrage mit DISTINCT.
Die Fehlersuche verlangt nur eine Erklärung und die überflüssige Spalte.
Die letzte Aufgabe lässt eine vollständige SQL-Abfrage mit LIMIT beschreiben.

Die eigenständige HTML-Datei liegt unter
`inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-2-DISTINCT-und-LIMIT.html`.
Sie funktioniert offline und enthält die Referentenansicht des gemeinsamen
Generators. Jede Frage erscheint sofort. Jeder Weiter-Klick zeigt genau einen
weiteren Stichpunkt, eine SQL-Zeile oder eine ausgefüllte Lücke.
Auf Folie 5 stehen die Lösungen unmittelbar in den Lücken der Sätze.
Ergänzende Merksätze erscheinen jeweils im letzten Schritt. Erst nach der
vollständigen Lösung folgt die nächste Frage. `solutionReveal: "step-by-step"`
legt dieses Verhalten in den Quelldaten fest. Es gibt sechs Folien mit
25 sichtbaren Zuständen (4, 3, 2, 3, 4 und 3 Lösungsschritte).
Die vorhandene Wiederholung zu SELECT und ORDER BY
bleibt als eigene Einheit erhalten.

## Quellen

Inhaltlich abgeglichen mit den aktuellen Dateien aus `../unterricht`:

- `faecher/informatik/klasse-9/2-Datenbanken/aufgabe2.html`
- `faecher/informatik/klasse-9/2-Datenbanken/aufgabe2.js`, insbesondere
  Spaltenschema, Reiter DISTINCT und LIMIT sowie Aufgaben t7 bis t10.
- `faecher/informatik/klasse-9/2-Datenbanken/sicherungsblatt-aufgabe-2-loesungen.tex`,
  Abschnitte 1 bis 5.
- `faecher/informatik/klasse-10/1-Datenbanken/users.csv`, die tatsächlich
  eingebundenen Daten für die Kontrolle der Abfragen.

## Erstellen und prüfen

Vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf9-aufgabe-2-distinct-limit/presentation.json --overwrite
python tmp/inf9-distinct-limit-check/check-static.py
node tmp/inf9-distinct-limit-check/check.mjs
```

Für die Browserprüfung zeigen `CODEX_PRESENTATION_NODE_MODULES` auf den
Paketordner mit Playwright und `CODEX_BROWSER_EXECUTABLE` auf den Browser.
Prüfskripte, Berichte und Bilder liegen unter `tmp/inf9-distinct-limit-check/`.
