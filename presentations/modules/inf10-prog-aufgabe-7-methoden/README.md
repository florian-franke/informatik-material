# Informatik 10: Programmierung Aufgabe 7a und 7b – Methoden und Projekt Spielstand

Sechs Wiederholungsaufgaben zu den Java-Lernmodulen 7a und 7b (Online-IDE): drei zu Teil a, danach drei zum Projekt Spielstand (Teil b). In beiden Teilen gilt dieselbe Reihenfolge: Code beschreiben, Lücken füllen, Code selbst schreiben. Das Schema hat die Lehrkraft vorgegeben; der vollständige Auftrag mit allen Texten, Programmen und Ausgaben steht in `PROMPT.md`.

Fachliche Quellen liegen in `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`; die Liste steht in `PROMPT.md`. Die Programme zu Teil a kommen im Lernmodul nicht wörtlich vor.

## Folienfolge

1. **Programm beschreiben** (Code beschreiben, 7a) – Beschreibe den Ablauf des Programms und gib alle Ausgaben an.
2. **Lücken ergänzen** (Lücken füllen, 7a) – Ergänze die Lücken in der Methode.
3. **Methode mit zwei Parametern** (Code selbst schreiben, 7a) – Schreibe eine Methode `wetter` mit den Parametern `ort` und `grad`, die zum Beispiel `In Hof sind es 5 Grad.` ausgibt. Rufe sie für Hof mit 5 Grad und für Ulm mit 8 Grad auf.
4. **Spielstand: Ablauf beschreiben** (Code beschreiben, 7b) – Beschreibe den Ablauf des Programms und gib die Ausgabe an.
5. **Spielstand: Lücken ergänzen** (Lücken füllen, 7b) – Ergänze die Lücken so, dass `maximum` die höchste Punktzahl einer beliebigen Runde zurückgibt.
6. **Spielstand: Ziel erreicht** (Code selbst schreiben, 7b) – Schreibe die Methode `gewonnen` mit den Parametern `punkte` und `ziel`, die `true` oder `false` zurückgibt. Gib mit ihrer Hilfe `Gewonnen!` aus, wenn 130 Punkte für das Ziel 130 reichen.

Insgesamt 42 Zustände (6 + 6 + 8 + 6 + 7 + 9).

Abgedeckte Fehlvorstellungen: Eine Methode läuft schon, wenn sie im Programm steht (A1), Parameter und Variable müssen gleich heißen (A1, A4), return und println sind dasselbe (A2), Datentyp beim Aufruf (A3), Methode ruft Methode auf (A4), Nach return läuft die Schleife weiter (A5), überflüssiges `if` bei `boolean` und Grenzwert bei `>=` (A6).

## Generator

Die Züge verwenden das optionale Feld `slides[].trains` (`presentations/scripts/array-train.mjs`), beschrieben in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` spricht die Folien über `data-folie` an, das das Bauskript ergänzt, damit das Layout auch in der Referentenansicht gilt.

## Bauen und prüfen

Vom Repository-Stamm aus (Bau- und Prüfskript gelten gemeinsam für Aufgabe 4 bis 7):

```powershell
node presentations/scripts/build-inf10-prog-a-und-b.mjs 7
```

```powershell
node presentations/scripts/test-inf10-prog-a-und-b.mjs 7
```

Das Prüfskript führt alle Programme mit den ergänzten Lücken aus und vergleicht die Ausgaben. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, Überläufe und Überlappungen.

Geprüft am 25. Dezember 2026 mit Edge und Playwright: alle 42 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, ohne Netzwerkzugriff; Endzustände der Folien als Screenshots angesehen (`tmp/inf10-wdh-4-bis-7/zustaende/7/`). Die Programme wurden nach JavaScript übersetzt und dort ausgeführt, nicht in der Online-IDE.
