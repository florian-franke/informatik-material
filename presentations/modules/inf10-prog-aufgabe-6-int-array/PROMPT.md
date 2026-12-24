# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 6a und 6b – Das int-Array und Projekt Spielstand

Stand: 24.12.2026. Dieser Prompt kann unverändert an Claude oder Codex übergeben
werden (Arbeitsordner: Repository `informatik-material`).

---

Erstelle eine HTML-Wiederholungspräsentation zum Informatik-10-Thema
Programmierung (Java, Online-IDE), Aufgabe 6a „Das int-Array“ (Reiter 1 bis 4) und
Aufgabe 6b „Projekt Spielstand“ (Reiter 1 bis 4).

## Schema (Vorgabe der Lehrkraft)

Sechs Aufgaben, erst drei zu Teil a, dann drei zu Teil b. In jedem Teil gilt
dieselbe Reihenfolge vom Lesen zum Schreiben:

1. Code beschreiben
2. Lücken füllen
3. Code selbst schreiben

Keine Titelfolie, keine Zusatzaufgaben. Die Aufgaben sind von 1 bis 6
durchnummeriert; die Titel des b-Teils beginnen mit „Spielstand:“.

## Vorher lesen

- `manifest-wiederholungs-praesentationen.md` und `presentations/MANIFEST-PRAESENTATION.md`
- Vorlagen: `presentations/modules/inf10-prog-aufgabe-1-spielstand/` (Schema) und
  `presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/` (Code, Layout, Prüfung)
- Fachliche Quellen in `../unterricht` (nur lesen): `wissen/informatik/klasse-10/Das int-Array.md`,
  `wissen/informatik/klasse-10/Projekt Spielstand.md` und in
  `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
  `aufgabe6.html`, `aufgabe6-spielstand.html`, `int-array-programme.mjs`, `spielstand-int-array.mjs`, `sicherungsblatt-aufgabe-6-loesungen.tex`

## Ablage

- Moduldaten: `presentations/modules/inf10-prog-aufgabe-6-int-array/` mit `presentation.json`,
  `layout.css` und `README.md`; diese `PROMPT.md` bleibt im Ordner
- Ausgabe: `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-6-Int-Array.html`
- `solutionReveal: "step-by-step"` und `inlineCode: true`
- Gemeinsame Skripte für die Präsentationen zu Aufgabe 4 bis 7, Aufruf mit der Nummer:
  `node presentations/scripts/build-inf10-prog-a-und-b.mjs 6` und
  `node presentations/scripts/test-inf10-prog-a-und-b.mjs 6`
- Die HTML-Datei entsteht nur über den Generator. Fremde, nicht committete Änderungen
  bleiben erhalten: kein `git stash`, `git checkout --` oder `git restore`. Nichts committen.

## Festlegungen

- Teil a verwendet neue Programme, die im Lernmodul nicht wörtlich vorkommen. Teil b bleibt
  im Projekt Spielstand (Mia, Ben, Ali, Lea), aber mit anderen Zahlen.
- Code wie in der Online-IDE: ohne Klasse und `main`, 4 Leerzeichen Einrückung. Nur
  Sprachmittel, die bis Aufgabe 6b eingeführt sind; kein `+=`, kein `break`, kein `%`.
- Aufträge sind ganze Sätze mit Operator, ohne direkte oder indirekte W-Fragen.
- Lösungen und Hinweise sind knapp: je Klick eine Aussage.
- Bild ist wieder der Zug, im b-Teil zwei Züge untereinander (`namen` und `punkte`), Wagen mit gleichem Index genau übereinander.
- In Aufgabe 1 erscheint der fertige Zug erst nach dem letzten Stichpunkt. In den übrigen Aufgaben sind die Züge sofort sichtbar.
- Der Durchschnitt wird mit `1.0 *` berechnet, der Startwert beim Suchen ist das erste Element.
- Keine Struktogramme, keine Begriffsfolien.

## Aufgaben

1. **1 · Programm beschreiben** (Code beschreiben, Teil 6a)
   - Auftrag: „Beschreibe das Programm Zeile für Zeile. Gib auch die beiden Ausgaben an.“
   - Zug: `tore` (int[]): 2 | 0 | 7 | 0 – erscheint erst als letzter Lösungsklick
   - Code mit Zeilennummern:

   ```java
   int[] tore = new int[4];
   tore[0] = 2;
   tore[2] = 5;
   tore[2] = tore[2] + tore[0];
   System.out.println(tore[1]);
   System.out.println(tore[2]);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1: Ein Zug mit vier Wagen entsteht. In jedem steht 0. (1)
     - Zeile 2: 2 kommt in Wagen 0. (2)
     - Zeile 3: 5 kommt in Wagen 2. (3)
     - Zeile 4: Zuerst wird 5 + 2 = 7 gerechnet. 7 ersetzt die 5. (4)
     - Zeile 5: Ausgabe `0`. Wagen 1 ist noch unverändert. (5)
     - Zeile 6: Ausgabe `7`. (6)
   - Ausgabe: `0`, `7`

2. **2 · Lücken ergänzen** (Lücken füllen, Teil 6a)
   - Einleitung: „Im Array `regen` steht die Regenmenge von vier Tagen in mm.“
   - Auftrag: „Ergänze die Lücken so, dass das Programm den Durchschnitt als Kommazahl ausgibt.“
   - Zug: `regen` (int[]): 3 | 0 | 8 | 2 – sofort sichtbar
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   int summe = 0;
   for (int i = 0; i < [regen.length]; i++) {
       summe = summe + [regen[i]];
   }
   [double] durchschnitt = [1.0] * summe / [regen.length];
   System.out.println(durchschnitt);
   ```

   - Hinweis: „Ausgabe: `3.25`. Ohne `1.0 *` teilt Java ganzzahlig: 13 / 4 ergibt dann 3.“
   - Ausgabe: `3.25`

3. **3 · Bestzeit finden** (Code selbst schreiben, Teil 6a)
   - Einleitung: „Im Array `zeiten` stehen Laufzeiten in Sekunden.“
   - Auftrag: „Schreibe Code, der die kürzeste Zeit bestimmt und nach der Schleife ausgibt.“
   - Zug: `zeiten` (int[]): 14 | 12 | 17 | 11 | 15 – sofort sichtbar
   - Lösung, je Zeile ein Klick:

   ```java
   int min = zeiten[0];
   for (int i = 0; i < zeiten.length; i++) {
       if (zeiten[i] < min) { min = zeiten[i]; }
   }
   System.out.println("Bestzeit: " + min + " s");
   ```

   - Hinweis: „Ausgabe: `Bestzeit: 11 s`. Der Startwert kommt aus Wagen 0. Mit `int min = 0;` bliebe es bei 0, weil keine Zeit kleiner ist.“
   - Ausgabe: `Bestzeit: 11 s`

4. **4 · Spielstand: Ablauf beschreiben** (Code beschreiben, Teil 6b)
   - Auftrag: „Beschreibe den Ablauf des Programms und gib die Ausgabe an.“
   - Zug: `namen` (String[]): Mia | Ben | Ali | Lea; `punkte` (int[]): 130 | 150 | 110 | 135 – sofort sichtbar
   - Code mit Zeilennummern:

   ```java
   int bestePunkte = punkte[0];
   int besterIndex = 0;
   for (int i = 0; i < punkte.length; i++) {
       if (punkte[i] > bestePunkte) {
           bestePunkte = punkte[i];
           besterIndex = i;
       }
   }
   System.out.println("Sieger: " + namen[besterIndex]);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1 und 2: Start mit Wagen 0, also 130 Punkte und Index 0. (1)
     - Zeile 4: Jede Punktzahl wird mit der bisher besten verglichen. (4)
     - Zeile 5 und 6: Nur 150 ist größer. Gemerkt werden 150 und Index 1. (5)
     - Zeile 9: `namen[1]` ist Ben. Ausgabe: `Sieger: Ben`. (9)
   - Ausgabe: `Sieger: Ben`

5. **5 · Spielstand: Lücken ergänzen** (Lücken füllen, Teil 6b)
   - Auftrag: „Ergänze die Lücken so, dass das Programm alle Spieler ausgibt, die mehr Punkte als der Highscore haben.“
   - Zug: `namen` (String[]): Mia | Ben | Ali | Lea; `punkte` (int[]): 130 | 150 | 110 | 135 – sofort sichtbar
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   [int] highscore = 130;
   for (int i = 0; i < namen.length; i++) {
       if ([punkte[i]] [>] highscore) {
           System.out.println([namen[i]] + ": " + punkte[i]);
       }
   }
   ```

   - Hinweis: „Ausgabe: `Ben: 150` und `Lea: 135`. Mit `>=` käme auch Mia mit genau 130 Punkten dazu. Gleicher Index heißt gleicher Spieler.“
   - Ausgabe: `Ben: 150`, `Lea: 135`

6. **6 · Spielstand: Zwei Arrays** (Code selbst schreiben, Teil 6b)
   - Auftrag: „Schreibe ein Programm, das beide Züge als Arrays anlegt und mit einer Schleife alle Spieler ausgibt. Die erste Zeile lautet `Mia: 80 Punkte`.“
   - Zug: `namen` (String[]): Mia | Ben | Ali; `punkte` (int[]): 80 | 125 | 95 – sofort sichtbar
   - Lösung, je Zeile ein Klick:

   ```java
   String[] namen = {"Mia", "Ben", "Ali"};
   int[] punkte = {80, 125, 95};
   for (int i = 0; i < namen.length; i++) {
       System.out.println(namen[i] + ": " + punkte[i] + " Punkte");
   }
   ```

   - Hinweis: „Eine Schleife mit einem `i` reicht für beide Arrays. Stehen die Punkte in falscher Reihenfolge, meldet Java keinen Fehler.“
   - Ausgabe: `Mia: 80 Punkte`, `Ben: 125 Punkte`, `Ali: 95 Punkte`

Abgedeckte Fehlvorstellungen: Neue Wagen enthalten 0, nicht `null` (A1), Die Division ganzer Zahlen ergibt eine Kommazahl (A2), Das Maximum startet immer bei 0, hier beim Minimum (A3), Index und Punktzahl verwechseln (A4), `>=` statt `>` (A5), Java hält Namen und Punkte zusammen (A6).

## Generator

Zuerst muss der Prompt zu Aufgabe 5 ausgeführt sein: Von dort stammen `slides[].trains` (Zugbild) und die Hervorhebung von `new`, `void` und `return`. Keine weitere Änderung am Generator.

## Darstellung und Prüfung

- Beschreiben: Code links, Zug und Lösung rechts daneben. Lücken: Code über die ganze
  Breite, Hinweis darunter. Schreiben: Lösung unter dem Auftrag und dem Zug.
- Code mindestens 20 px, Lösungstext mindestens 22 px auf der Grundfläche 1280 × 720.
- Das Prüfskript führt jedes Programm mit den ergänzten Lücken aus und vergleicht die Ausgabe
  mit der Liste oben. Es prüft das Schema, die Zahl der Klickschritte, die Züge gegen den Code und
  dass kein Programm aus Teil a wörtlich im Lernmodul steht.
- Im Browser: alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, keine vorzeitig
  sichtbare Lösung, keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080, kein Netzwerkzugriff. Danach jede Folie anhand der Screenshots ansehen.

## Danach in `../unterricht` nachführen

- `wissen/informatik/klasse-10/Inf10 Programmierung.md` (Abschnitt Wiederholungspräsentationen),
  `Das int-Array.md` und `Projekt Spielstand.md` (Material), jeweils mit `stand`
- bis 06.01.2027: `uebersicht-materialstand.tex` und `.pdf`, Spalte Wdh.-Präsentation
