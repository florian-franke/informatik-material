# Aufgabenübersicht Informatik 10

Die Ausgabe `inf10/1-Datenbanken/inf10-datenbanken.html` enthält 21 Folien.
Auf elf Datenbankaufgaben mit einem Quiz zu Aufgabe 3 folgen die Themenfolie
Programmierung, Aufgabe 1 zu Variablen und Datentypen, das Projekt Spielstand
(Aufgabe 1+, ohne eigenen Lehrercode, es nutzt das Sicherungsblatt von
Aufgabe 1) und drei Aufgaben zur bedingten Anweisung sowie zur while- und
for-Wiederholung. Den Abschluss bilden die
Themenfolie zur Python-Vertiefung und zwei Python-Zusatzaufgaben. Die
Aufgaben folgen der Reihenfolge in `../unterricht/faecher/informatik/klasse-10/index.html`.

Aufgabe 8 behandelt n:m-Beziehungen und Beziehungstabellen, Aufgabe 9 übt den
Verbund und zeigt den Lehrercode für Sicherungsblatt 9 beim ersten Weiter-Klick.
Die Aufgaben 10 und 11 behandeln
1:1-Beziehungen sowie Transaktionen und Integrität. Insgesamt gibt es fünfzehn
Lehrercode-Einblendungen. Die Codes stammen aus den Freischaltungen der
aktuellen Lernmodule. Bei den Python-Zusatzaufgaben sind keine Lehrercodes
vorgesehen. Die früheren Programmieraufgaben 1 bis 6 sind auf der
Website nur noch als `altstand-aufgabeN.html` hinterlegt und daher nicht mehr
in der Präsentation. Die Schlüsselkarte liegt unter
`../unterricht/lehrercodes-dekodierung.tex` beziehungsweise `.pdf`.

## Erzeugen und prüfen

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-datenbanken/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf10/1-Datenbanken/inf10-datenbanken.html presentations/modules/inf10-datenbanken/presentation.json
```

Die Aufrufe erfolgen im Repository-Wurzelordner. Für die Browserprüfung
werden `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE`
auf die verfügbare Playwright-Laufzeit und den Chromium-Browser gesetzt.

Die QR-Dateien liegen im Modulordner. Der Klassen-QR verwendet `bycs.link/Inf-10`.
Der QR zum Test 3 führt direkt zum Quiz auf `franke-schule.de`. Die Folien zu den
Tests 1 und 2 sind entfernt; ihre QR-Dateien bleiben im Ordner `qr/`. Die HTML-Datei
enthält alle Grafiken und funktioniert offline. Jeder Lehrercode erscheint
beim ersten Weiter-Klick.
