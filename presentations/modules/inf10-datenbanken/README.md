# Aufgabenübersicht Informatik 10

Die Ausgabe `inf10/inf10.html` enthält 29 Folien. Auf elf Datenbankaufgaben
mit einem Quiz zu Aufgabe 3 folgen die Themenfolie Programmierung und die
Aufgaben 1a bis 5b. Die Aufgaben 1b, 2b, 3b, 4b und 5b führen das Projekt Spielstand
fort. Aufgabe 4c führt zum Escape Room Wichtelwerkstatt. Den Abschluss bilden
die Themenfolie zur Python-Vertiefung und vier Python-Zusatzaufgaben. Die Aufgaben
folgen der Reihenfolge in `../unterricht/faecher/informatik/klasse-10/index.html`.

Aufgabe 8 behandelt n:m-Beziehungen und Beziehungstabellen, Aufgabe 9 übt den
Verbund und zeigt den Lehrercode für Sicherungsblatt 9 beim ersten Weiter-Klick.
Die Aufgaben 10 und 11 behandeln
1:1-Beziehungen sowie Transaktionen und Integrität. Auf 21 Aufgabenfolien lässt
sich ein Lehrercode einblenden. Die a- und b-Aufgaben der Programmierung zeigen
jeweils den Code für ihr gemeinsames Sicherungsblatt. Die Codes stammen aus den
Freischaltungen der aktuellen Lernmodule. Die Schlüsselkarte liegt unter
`../unterricht/lehrercodes-dekodierung.tex` beziehungsweise `.pdf`.

## Erzeugen und prüfen

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-datenbanken/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf10/inf10.html presentations/modules/inf10-datenbanken/presentation.json
```

Die Aufrufe erfolgen im Repository-Wurzelordner. Für die Browserprüfung
werden `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE`
auf die verfügbare Playwright-Laufzeit und den Chromium-Browser gesetzt.

Die QR-Dateien liegen im Modulordner. Der Klassen-QR verwendet `bycs.link/Inf-10`.
Der QR zum Test 3 führt direkt zum Quiz auf `franke-schule.de`. Die Folien zu den
Tests 1 und 2 sind entfernt; ihre QR-Dateien bleiben im Ordner `qr/`. Die HTML-Datei
enthält alle Grafiken und funktioniert offline. Jeder Lehrercode erscheint
beim ersten Weiter-Klick.

Für Aufgabe 4c öffnen QR-Code und Schaltfläche direkt den Escape Room auf
`franke-schule.de`. Die Weihnachtsfolie verwendet `feature.label` für die
Aufgabenkennzeichnung und `feature.background` für das eingebettete Hintergrundbild.

Das [Hintergrundbild](assets/wichtelwerkstatt.webp) wurde mit ImageGen erstellt.
Verwendeter Prompt

> Widescreen 16:9 Christmas presentation background, elegant painterly winter storybook illustration. Deep evergreen night, snowy fir forest, subtle drifting snow, natural fir branches with small golden Christmas lights at the top corners, and a single beautiful illuminated Christmas fir at the far lower left, confined to the leftmost 20 percent. Low snow bank at the bottom. Keep the central and right region softly shaded dark green with ample open space for slide content. Deep evergreen, antique gold, cream and frost. No text, no characters, no logos or QR codes. Full bleed.
