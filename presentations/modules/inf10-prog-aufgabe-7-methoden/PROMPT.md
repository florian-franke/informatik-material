# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 7a und 7b – Methoden und Projekt Spielstand

Stand: 24.12.2026. Dieser Prompt kann unverändert an Claude oder Codex übergeben
werden (Arbeitsordner: Repository `informatik-material`).

---

Erstelle eine HTML-Wiederholungspräsentation zum Informatik-10-Thema
Programmierung (Java, Online-IDE), Aufgabe 7a „Methoden“ (Reiter 1 bis 4) und
Aufgabe 7b „Projekt Spielstand“ (Reiter 1 bis 6).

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
- Fachliche Quellen in `../unterricht` (nur lesen): `wissen/informatik/klasse-10/Methoden.md`,
  `wissen/informatik/klasse-10/Projekt Spielstand.md` und in
  `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
  `aufgabe7.html`, `aufgabe7-spielstand.html`, `methoden-programme.mjs`, `spielstand-methoden.mjs`

## Ablage

- Moduldaten: `presentations/modules/inf10-prog-aufgabe-7-methoden/` mit `presentation.json`,
  `layout.css` und `README.md`; diese `PROMPT.md` bleibt im Ordner
- Ausgabe: `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-7-Methoden.html`
- `solutionReveal: "step-by-step"` und `inlineCode: true`
- Gemeinsame Skripte für die Präsentationen zu Aufgabe 4 bis 7, Aufruf mit der Nummer:
  `node presentations/scripts/build-inf10-prog-a-und-b.mjs 7` und
  `node presentations/scripts/test-inf10-prog-a-und-b.mjs 7`
- Die HTML-Datei entsteht nur über den Generator. Fremde, nicht committete Änderungen
  bleiben erhalten: kein `git stash`, `git checkout --` oder `git restore`. Nichts committen.

## Festlegungen

- Teil a verwendet neue Programme, die im Lernmodul nicht wörtlich vorkommen. Teil b bleibt
  im Projekt Spielstand (Mia, Ben, Ali, Lea), aber mit anderen Zahlen.
- Code wie in der Online-IDE: ohne Klasse und `main`, 4 Leerzeichen Einrückung. Nur
  Sprachmittel, die bis Aufgabe 7b eingeführt sind; kein `+=`, kein `break`, kein `%`.
- Aufträge sind ganze Sätze mit Operator, ohne direkte oder indirekte W-Fragen.
- Lösungen und Hinweise sind knapp: je Klick eine Aussage.
- Ein Sicherungsblatt 7 gibt es noch nicht. Merkkarten und Merksätze der beiden Lernmodule sind die Grundlage.
- Schreibweise wie im Lernmodul: Hauptprogramm oben, darunter der Kommentar `// Methoden` und die Methoden, keine Klasse, kein `static`.
- In den Aufgaben 4 und 5 ist der Zug `runde3` sofort sichtbar.
- Begriffe des Lernmoduls: Aufruf, Aufrufstelle, Methodenkopf, Rumpf, Parameter, Parameterwert, Rückgabetyp, Rückgabewert.
- Keine Struktogramme, keine Begriffsfolien.

## Aufgaben

1. **1 · Programm beschreiben** (Code beschreiben, Teil 7a)
   - Auftrag: „Beschreibe den Ablauf des Programms und gib alle Ausgaben an.“
   - Code mit Zeilennummern:

   ```java
   int laenge = 6;
   System.out.println(flaeche(laenge, 4));
   System.out.println("Fertig");
   // Methoden
   int flaeche(int a, int b) {
       return a * b;
   }
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 2: Der Aufruf startet die Methode `flaeche`. (2)
     - Zeile 5: `a` bekommt den Wert 6 aus `laenge`, `b` den Wert 4. (5)
     - Zeile 6: `return` gibt 6 · 4 = 24 an die Aufrufstelle zurück. (6)
     - Zurück in Zeile 2: Ausgabe `24`. (ohne Markierung)
     - Zeile 3: Ausgabe `Fertig`. Ohne weiteren Aufruf läuft die Methode nicht noch einmal. (3)
   - Ausgabe: `24`, `Fertig`

2. **2 · Lücken ergänzen** (Lücken füllen, Teil 7a)
   - Einleitung: „Die Methode `minimum` gibt die kleinere von zwei ganzen Zahlen zurück.“
   - Auftrag: „Ergänze die Lücken in der Methode.“
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   System.out.println(minimum(12, 9));
   // Methoden
   [int] minimum(int a, [int b]) {
       if (a < b) {
           [return] a;
       } else {
           return [b];
       }
   }
   ```

   - Hinweis: „Ausgabe: `9`. `return` gibt den Wert an die Aufrufstelle zurück. `println` in der Methode würde ihn nur anzeigen.“
   - Ausgabe: `9`

3. **3 · Methode mit zwei Parametern** (Code selbst schreiben, Teil 7a)
   - Auftrag: „Schreibe eine Methode `wetter` mit den Parametern `ort` und `grad`, die zum Beispiel `In Hof sind es 5 Grad.` ausgibt. Rufe sie für Hof mit 5 Grad und für Ulm mit 8 Grad auf.“
   - Lösung, je Zeile ein Klick:

   ```java
   wetter("Hof", 5);
   wetter("Ulm", 8);
   // Methoden
   void wetter(String ort, int grad) {
       System.out.println("In " + ort + " sind es " + grad + " Grad.");
   }
   ```

   - Hinweis: „Die Datentypen stehen nur im Methodenkopf, beim Aufruf stehen nur Werte. `void` bedeutet: kein Rückgabewert.“
   - Ausgabe: `In Hof sind es 5 Grad.`, `In Ulm sind es 8 Grad.`

4. **4 · Spielstand: Ablauf beschreiben** (Code beschreiben, Teil 7b)
   - Auftrag: „Beschreibe den Ablauf des Programms und gib die Ausgabe an.“
   - Zug: `runde3` (int[]): 100 | 60 | 90 | 140 – sofort sichtbar
   - Code mit Zeilennummern:

   ```java
   System.out.println(durchschnitt(runde3));
   // Methoden
   int summe(int[] feld) {
       int gesamt = 0;
       for (int i = 0; i < feld.length; i++) {
           gesamt = gesamt + feld[i];
       }
       return gesamt;
   }
   double durchschnitt(int[] feld) {
       return 1.0 * summe(feld) / feld.length;
   }
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1: `durchschnitt` wird mit `runde3` aufgerufen. (1)
     - Zeile 10: `feld` ist jetzt der Zug `runde3`. (10)
     - Zeile 11: Zuerst wird `summe` aufgerufen. `durchschnitt` wartet auf den Wert. (11)
     - Zeile 8: `summe` addiert alle Wagen und gibt 390 zurück. (8)
     - Zurück in Zeile 11: 1.0 · 390 / 4 ergibt 97.5. Ausgabe in Zeile 1: `97.5`. (ohne Markierung)
   - Ausgabe: `97.5`

5. **5 · Spielstand: Lücken ergänzen** (Lücken füllen, Teil 7b)
   - Auftrag: „Ergänze die Lücken so, dass `maximum` die höchste Punktzahl einer beliebigen Runde zurückgibt.“
   - Zug: `runde3` (int[]): 100 | 60 | 90 | 140 – sofort sichtbar
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   System.out.println(maximum(runde3));
   // Methoden
   int maximum([int[] feld]) {
       int max = [feld[0]];
       for (int i = 0; i < [feld.length]; i++) {
           if (feld[i] > [max]) { max = feld[i]; }
       }
       [return max];
   }
   ```

   - Hinweis: „Ausgabe: `140`. `return` steht hinter der Schleife, sonst endet die Methode schon im ersten Durchlauf.“
   - Ausgabe: `140`

6. **6 · Spielstand: Ziel erreicht** (Code selbst schreiben, Teil 7b)
   - Einleitung: „Ein Spieler gewinnt, wenn er mindestens so viele Punkte hat wie das Ziel.“
   - Auftrag: „Schreibe die Methode `gewonnen` mit den Parametern `punkte` und `ziel`, die `true` oder `false` zurückgibt. Gib mit ihrer Hilfe `Gewonnen!` aus, wenn 130 Punkte für das Ziel 130 reichen.“
   - Lösung, je Zeile ein Klick:

   ```java
   if (gewonnen(130, 130)) {
       System.out.println("Gewonnen!");
   }
   // Methoden
   boolean gewonnen(int punkte, int ziel) {
       return punkte >= ziel;
   }
   ```

   - Hinweis: „Ausgabe: `Gewonnen!`, denn `130 >= 130` ergibt `true`. Der Vergleich ist schon ein Wahrheitswert, ein `if` in der Methode ist nicht nötig.“
   - Ausgabe: `Gewonnen!`

Abgedeckte Fehlvorstellungen: Eine Methode läuft schon, wenn sie im Programm steht (A1), Parameter und Variable müssen gleich heißen (A1, A4), return und println sind dasselbe (A2), Datentyp beim Aufruf (A3), Methode ruft Methode auf (A4), Nach return läuft die Schleife weiter (A5), überflüssiges `if` bei `boolean` und Grenzwert bei `>=` (A6).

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
  `Methoden.md` und `Projekt Spielstand.md` (Material), jeweils mit `stand`
- bis 06.01.2027: `uebersicht-materialstand.tex` und `.pdf`, Spalte Wdh.-Präsentation
