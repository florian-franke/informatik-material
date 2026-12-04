# Informatik 10: Programmierung Aufgabe 1 – Spielstand

Fünf Wiederholungsaufgaben zu dem Projekt Spielstand (Aufgabe 1+, `aufgabe1-spielstand.html`) des Java-Lernmoduls (Online-IDE), in der Reihenfolge Code beschreiben (1), Lückencode ergänzen (2) und Codezeilen selbst schreiben (2). Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Auftrag: „Erstelle eine Wiederholungspräsentation (html) für Inf10 Prog Aufgabe 1 Reiter Spielstand. Reihenfolge: Code beschreiben, Lückencode ergänzen, Codezeile selbst schreiben. Orientiere dich an der vorherigen Wiederholungspräsentation in Inf10 zur Programmierung.“ Gestaltungsvorlage ist `presentations/modules/inf10-prog-aufgabe-1-variablen/`.

Fachliche Quellen sind `aufgabe1-spielstand.html` (Musterlösung 6a Gesamtcode) und `aufgabe1.html` (Merksatz „Neuer Wert aus altem Wert“ in Reiter 5) und `musterloesung-aufgabe-1-und-2.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`. Anders als die Variablen-Wiederholung arbeitet diese Präsentation bewusst mit den Bezeichnern und Werten des Spielstands (Mia 120, Ben 95, Ali 140, Highscore 130), weil sie genau diesen Reiter wiederholt. Aufgabe 1 zeigt nur die drei Berechnungen der Musterlösung (`gesamt`, `durchschnitt`, `highscoreGeknackt`); die Punktestände stehen in der Einleitung. Die Aufgaben 2 bis 5 variieren das Programm: eine vierte Spielerin Lea mit 110 Punkten, ein Vergleich für Ben, eine neue Variable `punkte` mit Bonuspunkten und ein Ausgabesatz für Ali.

## Folienfolge

1. **Spielstand beschreiben** – drei Berechnungen mit Zeilennummern; drei Stichpunkte, die besprochene Zeile wird jeweils beim Aufdecken markiert.
2. **Vierte Spielerin ergänzen** – Lückencode mit fünf Lücken (`"Lea"`, `int`, `punkte4`, `double`, `4.0`), danach Ausgabe `116.25` als Hinweis. `gesamt` bleibt `int`, weil die Summe ganzer Zahlen ganzzahlig ist.
3. **Highscore prüfen** – Lückencode mit vier Lücken (`int`, `highscore`, `boolean`, `>`); die Ausgabezeile ist vorgegeben. Danach Hinweis auf die Ausgabe `Ben: false`.
4. **Punkte vergeben** – Musterlösung `int punkte = 0;` und `punkte = punkte + 15;` mit Hinweis auf alten Wert und fehlenden Datentyp.
5. **Satz ausgeben** – Musterlösung `System.out.println(spieler3 + " hat " + punkte3 + " Punkte.");` mit Hinweis auf `+` bei Texten.

Insgesamt 24 Zustände (4 + 7 + 6 + 4 + 3).

## Generator

Für den Lückencode ist der gemeinsame Generator um `solution.kind: "code-fill"` erweitert: Zeilen im Code-Kontext dürfen dann Teilelisten aus Java-Text und `{ "answer": "…" }` sein. Die Lücken haben eine einheitliche Breite von 10 Zeichen, damit die Länge die Antwort nicht verrät, und werden in Leserichtung einzeln aufgedeckt; danach folgt der optionale Hinweis. Die zugehörigen Stile werden nur bei Verwendung eingebunden. Alle 32 übrigen Präsentationen, die `build-html-presentation.mjs` direkt nutzen, werden vor und nach der Änderung byteweise identisch erzeugt. `layout.css` verbreitert in Aufgabe 1 den Codekasten für die Zeile `boolean highscoreGeknackt = punkte3 > 130;`.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf10-prog-spielstand.mjs
```

```powershell
node presentations/scripts/test-inf10-prog-spielstand.mjs
```

Das Prüfskript gleicht Aufgabe 1 mit der Musterlösung 6a in `aufgabe1-spielstand.html` ab, rechnet alle Programme einschließlich Ganzzahldivision nach (`355`, ungefähr `118.33`, `true`, `116.25`, `Ben: false`, `15`, `Ali hat 140 Punkte.`) und prüft die Aufgabenreihenfolge. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es zusätzlich alle Zustände, Tastatur, Hash, Referentenansicht, Überläufe und die Skalierung mit Playwright.

Geprüft am 1. Dezember 2026 im Browser bei 1280 × 720: alle 24 Zustände vorwärts und rückwärts; keine vorzeitig sichtbare Lösung, keine Überläufe oder Überlappungen. Tastatur und Skalierung bei 1024 × 768 und 1920 × 1080 wurden in der ersten Fassung geprüft. Sichtprüfung der Zustände mit Screenshots aus Edge headless unter `tmp/inf10-prog-spielstand/`. Die Referentenansicht wurde nicht im Browser geprüft; sie wird vom unveränderten Teil des gemeinsamen Generators erzeugt.
