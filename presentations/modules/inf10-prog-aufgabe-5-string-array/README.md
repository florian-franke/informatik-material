# Informatik 10: Programmierung Aufgabe 5a und 5b – Das String-Array und Projekt Spielstand

Sechs Wiederholungsaufgaben zu den Java-Lernmodulen 5a und 5b (Online-IDE): drei zu Teil a, danach drei zum Projekt Spielstand (Teil b). In beiden Teilen gilt dieselbe Reihenfolge: Code beschreiben, Lücken füllen, Code selbst schreiben. Das Schema hat die Lehrkraft vorgegeben; der vollständige Auftrag mit allen Texten, Programmen und Ausgaben steht in `PROMPT.md`.

Fachliche Quellen liegen in `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`; die Liste steht in `PROMPT.md`. Die Programme zu Teil a kommen im Lernmodul nicht wörtlich vor.

## Folienfolge

1. **Programm beschreiben** (Code beschreiben, 5a) – Beschreibe das Programm Zeile für Zeile. Gib auch die beiden Ausgaben an.
2. **Lücken ergänzen** (Lücken füllen, 5a) – Ergänze die Lücken so, dass das Programm alle Städte der Reihe nach und danach noch einmal die letzte Stadt ausgibt.
3. **Wagen zählen** (Code selbst schreiben, 5a) – Schreibe Code, der im vorhandenen Array `farben` die Wagen mit der Ladung `"rot"` zählt und die Anzahl nach der Schleife ausgibt.
4. **Spielstand: Suche beschreiben** (Code beschreiben, 5b) – Beschreibe den Ablauf der Suche und gib die Ausgabe an.
5. **Spielstand: Lücken ergänzen** (Lücken füllen, 5b) – Ergänze die Lücken so, dass das Programm das Ergebnis der Suche für beide Fälle richtig ausgibt.
6. **Spielstand: Rangliste ausgeben** (Code selbst schreiben, 5b) – Schreibe eine for-Schleife, die alle Spieler mit ihrem Platz ausgibt. Die erste Zeile lautet `Platz 1: Ali`.

Insgesamt 40 Zustände (8 + 7 + 7 + 6 + 6 + 6).

Abgedeckte Fehlvorstellungen: Der erste Index ist 1 (A1, A2), Der letzte Index ist die Länge (A2), leerer Wagen und Länge (A1), Zähler vor der Schleife (A3), Merkvariable -1 (A4), Index 0 heißt nicht gefunden (A5), Nummer und Index verwechseln (A6).

## Generator

Die Züge verwenden das optionale Feld `slides[].trains` (`presentations/scripts/array-train.mjs`), beschrieben in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` spricht die Folien über `data-folie` an, das das Bauskript ergänzt, damit das Layout auch in der Referentenansicht gilt.

## Bauen und prüfen

Vom Repository-Stamm aus (Bau- und Prüfskript gelten gemeinsam für Aufgabe 4 bis 7):

```powershell
node presentations/scripts/build-inf10-prog-a-und-b.mjs 5
```

```powershell
node presentations/scripts/test-inf10-prog-a-und-b.mjs 5
```

Das Prüfskript führt alle Programme mit den ergänzten Lücken aus und vergleicht die Ausgaben. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, Überläufe und Überlappungen.

Geprüft am 25. Dezember 2026 mit Edge und Playwright: alle 40 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, ohne Netzwerkzugriff; Endzustände der Folien als Screenshots angesehen (`tmp/inf10-wdh-4-bis-7/zustaende/5/`). Die Programme wurden nach JavaScript übersetzt und dort ausgeführt, nicht in der Online-IDE.
