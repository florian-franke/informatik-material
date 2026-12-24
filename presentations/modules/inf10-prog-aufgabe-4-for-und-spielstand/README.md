# Informatik 10: Programmierung Aufgabe 4a und 4b – for-Wiederholung und Projekt Spielstand

Sechs Wiederholungsaufgaben zu den Java-Lernmodulen 4a und 4b (Online-IDE): drei zu Teil a, danach drei zum Projekt Spielstand (Teil b). In beiden Teilen gilt dieselbe Reihenfolge: Code beschreiben, Lücken füllen, Code selbst schreiben. Das Schema hat die Lehrkraft vorgegeben; der vollständige Auftrag mit allen Texten, Programmen und Ausgaben steht in `PROMPT.md`.

Fachliche Quellen liegen in `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`; die Liste steht in `PROMPT.md`. Die Programme zu Teil a kommen im Lernmodul nicht wörtlich vor.

## Folienfolge

1. **Programm beschreiben** (Code beschreiben, 4a) – Beschreibe den Ablauf des Programms. Gib auch die Zahl der Durchläufe und die Ausgabe an.
2. **Lücken ergänzen** (Lücken füllen, 4a) – Ergänze die Lücken so, dass der Code zum Struktogramm passt.
3. **Vielfache addieren** (Code selbst schreiben, 4a) – Schreibe ein Programm, das mit einer for-Schleife die Zahlen 5, 10, 15, …, 50 addiert und die Summe nach der Schleife ausgibt.
4. **Spielstand: Ablauf beschreiben** (Code beschreiben, 4b) – Beschreibe den Ablauf des Programms und gib die Ausgabe an.
5. **Spielstand: Lücken ergänzen** (Lücken füllen, 4b) – Ergänze die Lücken so, dass das Programm alle Punkte addiert und die Runden mit mehr als 100 Punkten zählt.
6. **Spielstand: Höchste Punktzahl** (Code selbst schreiben, 4b) – Schreibe ein Programm mit einer for-Schleife, das Bens höchste Punktzahl in `bestePunkte` speichert und danach ausgibt.

Insgesamt 38 Zustände (5 + 6 + 7 + 5 + 7 + 8).

Abgedeckte Fehlvorstellungen: Schrittweite und Zahl der Durchläufe (A1), Grenzwert bei `>` (A2) und bei `<=` (A3), Maximum mit dem bisher besten Wert vergleichen (A4, A6), `summe = p` überschreibt (A5), Zähler und Merkvariablen vor der Schleife (A3 bis A6).

## Generator

Die Züge verwenden das optionale Feld `slides[].trains` (`presentations/scripts/array-train.mjs`), beschrieben in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` spricht die Folien über `data-folie` an, das das Bauskript ergänzt, damit das Layout auch in der Referentenansicht gilt.

## Bauen und prüfen

Vom Repository-Stamm aus (Bau- und Prüfskript gelten gemeinsam für Aufgabe 4 bis 7):

```powershell
node presentations/scripts/build-inf10-prog-a-und-b.mjs 4
```

```powershell
node presentations/scripts/test-inf10-prog-a-und-b.mjs 4
```

Das Prüfskript führt alle Programme mit den ergänzten Lücken aus und vergleicht die Ausgaben. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, Überläufe und Überlappungen.

Geprüft am 25. Dezember 2026 mit Edge und Playwright: alle 38 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, ohne Netzwerkzugriff; Endzustände der Folien als Screenshots angesehen (`tmp/inf10-wdh-4-bis-7/zustaende/4/`). Die Programme wurden nach JavaScript übersetzt und dort ausgeführt, nicht in der Online-IDE.
