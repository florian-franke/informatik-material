# Aufgabenübersicht Informatik 10

Die Ausgabe `inf10/1-Datenbanken/inf10-datenbanken.html` enthält 15 Folien:
elf Datenbankaufgaben, den Test zu Aufgabe 3, die Themenfolie
Programmierung und zwei Programmieraufgaben (Variablen und Datentypen,
Bedingte Anweisung). Die 13 Aufgaben entsprechen
der Reihenfolge in `../unterricht/faecher/informatik/klasse-10/index.html`.

Aufgabe 8 behandelt n:m-Beziehungen und Beziehungstabellen, Aufgabe 9 übt den
Verbund und zeigt den Lehrercode für Sicherungsblatt 9 beim ersten Weiter-Klick.
Die Aufgaben 10 und 11 behandeln
1:1-Beziehungen sowie Transaktionen und Integrität. Insgesamt gibt es zwölf
Lehrercode-Einblendungen. Die Codes stammen aus den Freischaltungen der
aktuellen Lernmodule. Die früheren Programmieraufgaben 1 bis 6 sind auf der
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

Die QR-Dateien liegen im Modulordner. Der Klassen-QR und der QR zum Test 3
stammen unverändert aus der bisherigen HTML-Präsentation. Die Folien zu den
Tests 1 und 2 sind entfernt; ihre QR-Dateien bleiben im Ordner `qr/`. Die HTML-Datei
enthält alle Grafiken und funktioniert offline. Jeder Lehrercode erscheint
beim ersten Weiter-Klick.
