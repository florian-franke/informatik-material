# Informatik 10: Programmierung Aufgabe 4a – Die for-Wiederholung

Drei Begriffsfolien und sechs Wiederholungsaufgaben zu Aufgabe 4a (Reiter 1 bis 4) des Java-Lernmoduls (Online-IDE). Die Aufgaben folgen der üblichen Code-Wiederholung: beschreiben (auch Durchläufe bestimmen), Lücken ergänzen, selbst schreiben, danach zwischen Struktogramm und Code übersetzen. Struktogramme sind wie bei der bedingten Anweisung und der bedingten Wiederholung eingebunden: auf den Begriffsfolien, bei der ersten Beschreibe- und der ersten Lückenaufgabe sowie in beiden Richtungen des Darstellungswechsels. Dass dieses Schema auch für Aufgabe 4 gilt, hat die Lehrkraft am 17. Dezember 2026 entschieden. Der ursprüngliche Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `aufgabe4.html` (Merkkarten „Die for-Wiederholung“ und „Summieren und Zählen“, Merksätze zu `i < n` und zu den zwei Strichpunkten) und `sicherungsblatt-aufgabe-4-loesungen.tex` (Abschnitte 1, 2 und 4) im benachbarten Repository `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`, dazu die Second-Brain-Notizen `Inf10 Programmierung` und `Die for-Wiederholung`. Die for-Schleife ist im Struktogramm wie `\sgFor` im Sicherungsblatt gezeichnet: Initialisierung als Block vor der Schleife, kopfgesteuerte Schleife in L-Form wie bei Aufgabe 3, Veränderung als letzter Rumpfblock. Farben auf den Begriffsfolien: Kopf und Streifen `#EAF3FA`, Rumpf `#E8F5EF`, Veränderung `#FFF3D6`; im Code tragen Bedingung und Veränderung im for-Kopf dieselben Farben. Die Blöcke sind wie in den Präsentationen zu Aufgabe 2 und 3 beschriftet (`i = 1`, `gib i aus`, `i = i + 1`). Die Programme und for-Köpfe des Lernmoduls kommen nicht wörtlich vor.

## Folienfolge

1. **Die for-Wiederholung** – statisch, Struktogramm, Code mit farbigen Kopfteilen, Ergebniszeile und Merksatz (Ablauf, zwei Strichpunkte).
2. **for und while** – dieselbe Schleife als for- und als while-Fassung mit demselben Struktogramm; Merksatz auch zur Gültigkeit der Zählvariable.
3. **Summieren** – Summe 1 bis 4; Merksatz aus der Merkkarte „Summieren und Zählen“.
4. **Aufgabe 1 · Programm beschreiben** – Struktogramm neben dem Code (Schrittweite −3); vier Stichpunkte, die besprochene Zeile wird markiert.
5. **Aufgabe 2 · Durchläufe bestimmen** – sieben for-Köpfe, je Zeile ein Klick, danach Merksatz zu `i < n`.
6. **Aufgabe 3 · Lücken ergänzen** – Summieren (Schwimmer), fünf Lücken (`for`, `<=`, `bahn++`, `meter + 25`, `meter`) und Hinweis auf `meter = 25`. Das Struktogramm nennt Bedingung und Veränderungen in Worten.
7. **Aufgabe 4 · Summieren und Zählen** – Code nach Beschreibung schreiben (1 bis 30, Anzahl kleiner als 12), acht Zeilen und Hinweis.
8. **Aufgabe 5 · Vom Struktogramm zum Code** – Countdown in 5er-Schritten als for-Schleife, vier Zeilen und Hinweis.
9. **Aufgabe 6 · Vom Code zum Struktogramm** – Kinoplätze, sechs Schritte in Zeichenreihenfolge (Kopf und Streifen gemeinsam) und Hinweis.

Insgesamt 48 Zustände (1 + 1 + 1 + 5 + 9 + 7 + 10 + 6 + 8).

Abgedeckte Fehlvorstellungen: Eine Schleife bis n läuft n-mal (Aufgaben 1 und 2), dritter Strichpunkt im Kopf (Folie 1) und Zählvariable hinter der Schleife (Folie 2), `summe = p` überschreibt statt zu addieren (Aufgabe 3), Zähler und Ausgaben gehören in die Schleife (Aufgabe 4), Initialisierung und Veränderung im Struktogramm (Aufgaben 5 und 6).

## Generator

Neu und optional: Feld `change` am Schleifenknoten in `renderCodeStruktogram` (`presentations/scripts/struktogram.mjs`, letzter Rumpfblock, eigener Aufdeckschritt, Stile `codeStruktogramForStyles`), `branchLines` mit `change` und `forHead` sowie Leerzeilen beim Folientyp `code-struktogram` und `for` als Java-Schlüsselwort. Die Beschreibung der Felder steht in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` gibt Aufgabe 1 Platz für den zweizeiligen Auftrag, setzt die Tabelle in Aufgabe 2 mit natürlicher Breite zentriert, verbreitert in Aufgabe 3 die Code-Spalte für die drei Lücken der for-Zeile und rückt die Aufgaben 4 bis 6 an den Auftrag. Die Regeln sprechen die Folien über `data-folie` an, das das Bauskript jeder Folie mitgibt.

Alle 38 übrigen Präsentationen, die sich direkt mit `build-html-presentation.mjs` erzeugen lassen, sowie 28 Struktogramm-Ausgaben aller Module sind vor und nach der Änderung byteweise identisch (`tmp/inf10-for-vergleich/`). Kein vorhandener Java-Code enthält `for`.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf10-prog-for-wiederholung.mjs
```

```powershell
node presentations/scripts/test-inf10-prog-for-wiederholung.mjs
```

Das Prüfskript rechnet alle Programme nach, bestimmt die Durchläufe aller Köpfe, leitet zu jedem Paar das Struktogramm aus dem Code ab (die while-Fassung ergibt dasselbe) und vergleicht es mit den Moduldaten und gleicht Merksätze mit dem Lernmodul und dem Sicherungsblatt ab. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Hash, Referentenansicht, Farben, Überläufe, Überlappungen und die Skalierung.

Geprüft am 17. Dezember 2026 mit Edge und Playwright: alle 48 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, Referentenansicht, ohne Netzwerkzugriff. Sichtprüfung anhand der Screenshots, die das Prüfskript bei jedem Lauf unter `tmp/inf10-prog-for-wiederholung/zustaende/` ablegt. Die Programme wurden in JavaScript nachgerechnet, nicht in der Online-IDE ausgeführt.
