# Informatik 10: Programmierung Aufgabe 6a und 6b – Das int-Array und Projekt Spielstand

Sechs Wiederholungsaufgaben zu den Java-Lernmodulen 6a und 6b (Online-IDE): drei zu Teil a, danach drei zum Projekt Spielstand (Teil b). In beiden Teilen gilt dieselbe Reihenfolge: Code beschreiben, Lücken füllen, Code selbst schreiben. Das Schema hat die Lehrkraft vorgegeben; der vollständige Auftrag mit allen Texten, Programmen und Ausgaben steht in `PROMPT.md`.

Fachliche Quellen liegen in `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`; die Liste steht in `PROMPT.md`. Die Programme zu Teil a kommen im Lernmodul nicht wörtlich vor.

## Folienfolge

1. **Programm beschreiben** (Code beschreiben, 6a) – Beschreibe das Programm Zeile für Zeile. Gib auch die beiden Ausgaben an.
2. **Lücken ergänzen** (Lücken füllen, 6a) – Ergänze die Lücken so, dass das Programm den Durchschnitt als Kommazahl ausgibt.
3. **Bestzeit finden** (Code selbst schreiben, 6a) – Schreibe Code, der die kürzeste Zeit bestimmt und nach der Schleife ausgibt.
4. **Spielstand: Ablauf beschreiben** (Code beschreiben, 6b) – Beschreibe den Ablauf des Programms und gib die Ausgabe an.
5. **Spielstand: Lücken ergänzen** (Lücken füllen, 6b) – Ergänze die Lücken so, dass das Programm alle Spieler ausgibt, die mehr Punkte als der Highscore haben.
6. **Spielstand: Zwei Arrays** (Code selbst schreiben, 6b) – Schreibe ein Programm, das beide Züge als Arrays anlegt und mit einer Schleife alle Spieler ausgibt. Die erste Zeile lautet `Mia: 80 Punkte`.

Insgesamt 40 Zustände (8 + 7 + 7 + 5 + 6 + 7).

Abgedeckte Fehlvorstellungen: Neue Wagen enthalten 0, nicht `null` (A1), Die Division ganzer Zahlen ergibt eine Kommazahl (A2), Das Maximum startet immer bei 0, hier beim Minimum (A3), Index und Punktzahl verwechseln (A4), `>=` statt `>` (A5), Java hält Namen und Punkte zusammen (A6).

## Generator

Die Züge verwenden das optionale Feld `slides[].trains` (`presentations/scripts/array-train.mjs`), beschrieben in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` spricht die Folien über `data-folie` an, das das Bauskript ergänzt, damit das Layout auch in der Referentenansicht gilt.

## Bauen und prüfen

Vom Repository-Stamm aus (Bau- und Prüfskript gelten gemeinsam für Aufgabe 4 bis 7):

```powershell
node presentations/scripts/build-inf10-prog-a-und-b.mjs 6
```

```powershell
node presentations/scripts/test-inf10-prog-a-und-b.mjs 6
```

Das Prüfskript führt alle Programme mit den ergänzten Lücken aus und vergleicht die Ausgaben. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, Überläufe und Überlappungen.

Geprüft am 25. Dezember 2026 mit Edge und Playwright: alle 40 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, ohne Netzwerkzugriff; Endzustände der Folien als Screenshots angesehen (`tmp/inf10-wdh-4-bis-7/zustaende/6/`). Die Programme wurden nach JavaScript übersetzt und dort ausgeführt, nicht in der Online-IDE.
