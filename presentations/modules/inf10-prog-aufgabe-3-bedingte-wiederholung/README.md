# Informatik 10: Programmierung Aufgabe 3a und 3b – Bedingte Wiederholung (while) mit Projekt Spielstand

Drei Begriffsfolien und neun Wiederholungsaufgaben zu Aufgabe 3a (Reiter 1 bis 4) und Aufgabe 3b (Projekt Spielstand, Reiter 1, 2 und 4) des Java-Lernmoduls (Online-IDE). Die Aufgaben folgen der üblichen Code-Wiederholung: beschreiben (auch Werte verfolgen), Lücken ergänzen, selbst schreiben, danach zwischen Struktogramm und Code übersetzen. Struktogramme sind wie bei der bedingten Anweisung eingebunden: auf den Begriffsfolien, bei der ersten Beschreibe- und der ersten Lückenaufgabe sowie in beiden Richtungen des Darstellungswechsels. Der ursprüngliche Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `aufgabe3.html`, `aufgabe3-spielstand.html` und `sicherungsblatt-aufgabe-3-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`, dazu die Second-Brain-Notizen `Inf10 Programmierung`, `Bedingte Wiederholung (while)` und `Projekt Spielstand`. Die Schleife im Struktogramm ist wie in Informatik 7 gezeichnet: Kopf und linker Streifen bilden eine Fläche ohne waagrechten Strich, der Kopftext steht links; die Farben stammen von `\sgWhile` aus dem Sicherungsblatt; die Blöcke sind wie in der Präsentation zur bedingten Anweisung beschriftet (`geld = 20`, `gib geld aus`), nicht mit Java-Anweisungen wie im Sicherungsblatt 3. Die 3a-Aufgaben verwenden neue Programme; die 3b-Aufgaben bleiben im Projekt Spielstand (Mia, Ben, Ali), aber mit anderen Punkten pro Runde und anderen Zielen als im Lernmodul.

## Folienfolge

1. **Bedingte Wiederholung (while)** – statisch, Struktogramm, Code mit Kommentaren (Startwert, Bedingung, verändern), Ergebniszeile und Merksatz (Sparschwein).
2. **Endlosschleife** – dasselbe Beispiel ohne Veränderung im Rumpf; Auftrag „Begründe, warum es sich hierbei um eine Endlosschleife handelt.“ Begründung und Merksatz erscheinen erst mit je einem Klick.
3. **Zählvariable** – dasselbe Beispiel mit `wochen`; Merksatz auch zu null Durchläufen.
4. **Aufgabe 1 · Programm beschreiben** – Struktogramm neben dem Code; fünf Stichpunkte, die besprochene Zeile wird markiert (Wert nach der Schleife).
5. **Aufgabe 2 · Ausgabe beschreiben** – Strichpunkt nach `while (…)`, ohne Struktogramm; vier Stichpunkte.
6. **Aufgabe 3 · Werte verfolgen** – Code neben der Ausfülltabelle, drei Zeilen einzeln und Hinweis (Ganzzahldivision, null Durchläufe).
7. **Aufgabe 4 · Lücken ergänzen** – vier Lücken (`int`, `while`, `>=`, `wasser - 200`) und Hinweis. Das Struktogramm nennt Bedingung und Veränderung in Worten.
8. **Aufgabe 5 · Zahl halbieren** – Code nach Beschreibung schreiben (64, 32, …, 2; Kopfrechnen genügt), fünf Zeilen und Hinweis.
9. **Aufgabe 6 · Spielstand: Ablauf beschreiben** – „Beschreibe, was das Programm bei Ausführung macht.“ Abbruch mit `!=` (Ali), vier Stichpunkte.
10. **Aufgabe 7 · Spielstand: Lücken ergänzen** – Runden zählen und Ergebnis ausgeben (Ben), fünf Lücken und Hinweis.
11. **Aufgabe 8 · Vom Struktogramm zum Code** – Bonuslevel (Mia), Ausgabe im Rumpf; sechs Zeilen und Hinweis.
12. **Aufgabe 9 · Vom Code zum Struktogramm** – sechs Schritte in Zeichenreihenfolge (Kopf und Streifen gemeinsam) und Hinweis.

Insgesamt 62 Zustände (1 + 3 + 1 + 6 + 5 + 5 + 6 + 7 + 5 + 7 + 8 + 8).

Abgedeckte Fehlvorstellungen: Zählvariable hat nach der Schleife den letzten ausgegebenen Wert (Aufgabe 1), Strichpunkt nach `while (…)` (2), Rumpf läuft mindestens einmal und Ganzzahldivision (3), `>` statt `>=` am Grenzwert (4), Veränderung vor der Ausgabe (5), mit `!=` endet die Schleife sicher (6), „bis 500“ heißt `<= 500` (7), Ausgabe im Rumpf statt nach der Schleife (8, 9), Endlosschleife ohne Veränderung (Folie 2).

## Generator

Neu und optional: Schleifenknoten `{ "while", "body" }` in `renderCodeStruktogram` (`presentations/scripts/struktogram.mjs`) mit eigenen Stilen `codeStruktogramLoopStyles`, `branchLines` mit `loop` und `body`, `result` sowie `question` (Auftrag, danach Ergebniszeile und Merksatz je mit einem Klick) beim Folientyp `code-struktogram`, `context.code` neben einer Ausfülltabelle und `while` als Java-Schlüsselwort. Die Beschreibung der Felder steht in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` gibt Aufgabe 1 Platz für fünf Stichpunkte, Aufgabe 7 Platz für die lange Ausgabezeile (Code 20 px) und rückt die Aufgaben 2, 8 und 9 an den Auftrag. Die Regeln sprechen die Folien über `data-folie` an, das das Bauskript jeder Folie mitgibt.

Alle 37 übrigen Präsentationen, die sich direkt mit `build-html-presentation.mjs` erzeugen lassen (auch die zur bedingten Anweisung), sind vor und nach der Änderung byteweise identisch; ebenso die 17 Struktogramm-Ausgaben aus den Informatik-7-Modulen.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf10-prog-bedingte-wiederholung.mjs
```

```powershell
node presentations/scripts/test-inf10-prog-bedingte-wiederholung.mjs
```

Das Prüfskript rechnet alle Programme nach (Schleifen nach 1000 Prüfungen gelten als endlos), prüft die Tabelle, leitet zu jedem Paar das Struktogramm aus dem Code ab und vergleicht es mit den Moduldaten und gleicht Merksätze mit den Lernmodulen und dem Sicherungsblatt ab. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Hash, Referentenansicht, Farben, Überläufe, Überlappungen und die Skalierung.

Geprüft am 15. Dezember 2026 mit Edge und Playwright: alle 62 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, Referentenansicht, ohne Netzwerkzugriff. Sichtprüfung anhand der Screenshots, die das Prüfskript bei jedem Lauf unter `tmp/inf10-prog-bedingte-wiederholung/zustaende/` ablegt. Die Programme wurden in JavaScript nachgerechnet, nicht in der Online-IDE ausgeführt.
