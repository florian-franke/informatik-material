# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 5a und 5b – Das String-Array und Projekt Spielstand

Stand: 24.12.2026. Dieser Prompt kann unverändert an Claude oder Codex übergeben
werden (Arbeitsordner: Repository `informatik-material`).

---

Erstelle eine HTML-Wiederholungspräsentation zum Informatik-10-Thema
Programmierung (Java, Online-IDE), Aufgabe 5a „Das String-Array“ (Reiter 1 bis 5) und
Aufgabe 5b „Projekt Spielstand“ (Reiter 1 bis 4).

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
- Fachliche Quellen in `../unterricht` (nur lesen): `wissen/informatik/klasse-10/Das String-Array.md`,
  `wissen/informatik/klasse-10/Projekt Spielstand.md` und in
  `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
  `aufgabe5.html`, `aufgabe5-spielstand.html`, `array-zug.mjs`, `spielstand-array.mjs`, `sicherungsblatt-aufgabe-5-loesungen.tex`

## Ablage

- Moduldaten: `presentations/modules/inf10-prog-aufgabe-5-string-array/` mit `presentation.json`,
  `layout.css` und `README.md`; diese `PROMPT.md` bleibt im Ordner
- Ausgabe: `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-5-String-Array.html`
- `solutionReveal: "step-by-step"` und `inlineCode: true`
- Gemeinsame Skripte für die Präsentationen zu Aufgabe 4 bis 7, Aufruf mit der Nummer:
  `node presentations/scripts/build-inf10-prog-a-und-b.mjs 5` und
  `node presentations/scripts/test-inf10-prog-a-und-b.mjs 5`
- Die HTML-Datei entsteht nur über den Generator. Fremde, nicht committete Änderungen
  bleiben erhalten: kein `git stash`, `git checkout --` oder `git restore`. Nichts committen.

## Festlegungen

- Teil a verwendet neue Programme, die im Lernmodul nicht wörtlich vorkommen. Teil b bleibt
  im Projekt Spielstand (Mia, Ben, Ali, Lea), aber mit anderen Zahlen.
- Code wie in der Online-IDE: ohne Klasse und `main`, 4 Leerzeichen Einrückung. Nur
  Sprachmittel, die bis Aufgabe 5b eingeführt sind; kein `+=`, kein `break`, kein `%`.
- Aufträge sind ganze Sätze mit Operator, ohne direkte oder indirekte W-Fragen.
- Lösungen und Hinweise sind knapp: je Klick eine Aussage.
- Bild ist der Zug mit Wagen aus dem Lernmodul (Vorgabe der Lehrkraft: Der Zug bleibt bei Arrays neben dem Code sichtbar). Lok mit Name und `String[]`, Wagen mit Index und Ladung.
- In Aufgabe 1 erscheint der fertige Zug erst nach dem letzten Stichpunkt, weil er die Lösung zeigt. In den übrigen Aufgaben ist er Ausgangslage und sofort sichtbar.
- Textvergleich wie im Lernmodul mit `==` (Online-IDE), kein `equals`. Die freiwillige Suche mit `while` kommt nicht vor.
- Keine Struktogramme, keine Begriffsfolien.

## Aufgaben

1. **1 · Programm beschreiben** (Code beschreiben, Teil 5a)
   - Auftrag: „Beschreibe das Programm Zeile für Zeile. Gib auch die beiden Ausgaben an.“
   - Zug: `tiere` (String[]): Katze | null | null | Igel – erscheint erst als letzter Lösungsklick
   - Code mit Zeilennummern:

   ```java
   String[] tiere = new String[4];
   tiere[0] = "Hund";
   tiere[3] = "Igel";
   tiere[0] = "Katze";
   System.out.println(tiere[0]);
   System.out.println(tiere.length);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1: Ein Zug mit vier leeren Wagen entsteht. In jedem steht `null`. (1)
     - Zeile 2: `"Hund"` kommt in Wagen 0. (2)
     - Zeile 3: `"Igel"` kommt in Wagen 3, den letzten. (3)
     - Zeile 4: `"Katze"` ersetzt `"Hund"`. (4)
     - Zeile 5: Ausgabe `Katze`. (5)
     - Zeile 6: Ausgabe `4`. Leere Wagen zählen mit. (6)
   - Ausgabe: `Katze`, `4`

2. **2 · Lücken ergänzen** (Lücken füllen, Teil 5a)
   - Auftrag: „Ergänze die Lücken so, dass das Programm alle Städte der Reihe nach und danach noch einmal die letzte Stadt ausgibt.“
   - Zug: `halte` (String[]): Ulm | Hof | Bonn | Kiel – sofort sichtbar
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   for (int i = [0]; i < [halte.length]; [i++]) {
       System.out.println("Halt: " + [halte[i]]);
   }
   System.out.println("Ziel: " + halte[[halte.length - 1]]);
   ```

   - Hinweis: „Letzte Ausgabe: `Ziel: Kiel`. Der letzte Index ist 3, die Länge ist 4. Mit `i <= halte.length` bricht das Programm bei `halte[4]` mit einer Fehlermeldung ab.“
   - Ausgabe: `Halt: Ulm`, `Halt: Hof`, `Halt: Bonn`, `Halt: Kiel`, `Ziel: Kiel`

3. **3 · Wagen zählen** (Code selbst schreiben, Teil 5a)
   - Auftrag: „Schreibe Code, der im vorhandenen Array `farben` die Wagen mit der Ladung `"rot"` zählt und die Anzahl nach der Schleife ausgibt.“
   - Zug: `farben` (String[]): rot | blau | rot | grün | rot – sofort sichtbar
   - Lösung, je Zeile ein Klick:

   ```java
   int anzahl = 0;
   for (int i = 0; i < farben.length; i++) {
       if (farben[i] == "rot") { anzahl++; }
   }
   System.out.println("Anzahl: " + anzahl);
   ```

   - Hinweis: „Ausgabe: `Anzahl: 3`. `anzahl` startet vor der Schleife bei 0 und wächst nur bei einem Treffer.“
   - Ausgabe: `Anzahl: 3`

4. **4 · Spielstand: Suche beschreiben** (Code beschreiben, Teil 5b)
   - Auftrag: „Beschreibe den Ablauf der Suche und gib die Ausgabe an.“
   - Zug: `namen` (String[]): Mia | Ali | Ben | Lea – sofort sichtbar
   - Code mit Zeilennummern:

   ```java
   String gesucht = "Ben";
   int position = -1;
   for (int i = 0; i < namen.length; i++) {
       if (namen[i] == gesucht) {
           position = i;
       }
   }
   System.out.println("Position: " + position);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 2: -1 heißt „noch nicht gefunden“. (2)
     - Zeile 3: `i` läuft von 0 bis 3 durch alle Wagen. (3)
     - Zeile 4: Jeder Name wird mit `"Ben"` verglichen. (4)
     - Zeile 5: Nur bei `i = 2` ist der Vergleich `true`. `position` merkt sich die 2. (5)
     - Zeile 8: Ausgabe `Position: 2`. Ohne Treffer bliebe es bei -1. (8)
   - Ausgabe: `Position: 2`

5. **5 · Spielstand: Lücken ergänzen** (Lücken füllen, Teil 5b)
   - Einleitung: „Gesucht wurde Mia. In `position` steht der gefundene Index oder -1.“
   - Auftrag: „Ergänze die Lücken so, dass das Programm das Ergebnis der Suche für beide Fälle richtig ausgibt.“
   - Zug: `namen` (String[]): Mia | Ali | Ben | Lea – sofort sichtbar
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   if ([position >= 0]) {
       System.out.println(gesucht + " fährt in Wagen " + [position] + ".");
   } [else] {
       System.out.println([gesucht] + " fährt nicht mit.");
   }
   ```

   - Hinweis: „Ausgabe: `Mia fährt in Wagen 0.` Mit `position > 0` würde Mia als nicht gefunden gelten, denn 0 ist ein gültiger Index. Gleichwertig: `position != -1`.“
   - Ausgabe: `Mia fährt in Wagen 0.`

6. **6 · Spielstand: Rangliste ausgeben** (Code selbst schreiben, Teil 5b)
   - Einleitung: „Im Array `namen` stehen die Spieler schon in der Reihenfolge der Rangliste.“
   - Auftrag: „Schreibe eine for-Schleife, die alle Spieler mit ihrem Platz ausgibt. Die erste Zeile lautet `Platz 1: Ali`.“
   - Zug: `namen` (String[]): Ali | Mia | Ben – sofort sichtbar
   - Lösung, je Zeile ein Klick:

   ```java
   for (int i = 0; i < namen.length; i++) {
       int platz = i + 1;
       System.out.println("Platz " + platz + ": " + namen[i]);
   }
   ```

   - Hinweis: „Der Index beginnt bei 0, der Platz bei 1. Auf den Wagen greift deshalb `namen[i]` zu, nicht `namen[platz]`.“
   - Ausgabe: `Platz 1: Ali`, `Platz 2: Mia`, `Platz 3: Ben`

Abgedeckte Fehlvorstellungen: Der erste Index ist 1 (A1, A2), Der letzte Index ist die Länge (A2), leerer Wagen und Länge (A1), Zähler vor der Schleife (A3), Merkvariable -1 (A4), Index 0 heißt nicht gefunden (A5), Nummer und Index verwechseln (A6).

## Generator

Neu und nur optional:

- `slides[].trains` mit `items` (ein oder zwei Züge aus `name`, `type` `"String[]"` oder `"int[]"`, `cells`; `null` nur bei `String[]`) und optional `reveal: "last"` (Zug als eigener Klick nach der übrigen Lösung). Gezeichnet als eingebettetes SVG in `presentations/scripts/array-train.mjs`: Lok mit Name und Typ, Wagen mit Index und Ladung, zweiter Zug darunter mit gleichem Raster. Farbe ist nie der einzige Träger einer Information; das SVG hat eine Beschreibung für Vorleseprogramme.
- `new`, `void` und `return` als Java-Schlüsselwörter.

Erzeuge alle vorhandenen Präsentationen vor und nach der Änderung in `tmp/` und vergleiche sie byteweise. Einzige erlaubte Abweichung ist die Hervorhebung dieser drei Wörter; nenne betroffene Präsentationen. Ergänze die Felder in `presentations/MANIFEST-PRAESENTATION.md` und kurz in `manifest-wiederholungs-praesentationen.md`.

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
  `Das String-Array.md` und `Projekt Spielstand.md` (Material), jeweils mit `stand`
- bis 06.01.2027: `uebersicht-materialstand.tex` und `.pdf`, Spalte Wdh.-Präsentation
