# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 4a und 4b – for-Wiederholung und Projekt Spielstand

Stand: 24.12.2026. Dieser Prompt kann unverändert an Claude oder Codex übergeben
werden (Arbeitsordner: Repository `informatik-material`).

---

Erstelle eine HTML-Wiederholungspräsentation zum Informatik-10-Thema
Programmierung (Java, Online-IDE), Aufgabe 4a „Die for-Wiederholung“ (Reiter 1 bis 4) und
Aufgabe 4b „Projekt Spielstand“ (Reiter 1 bis 4).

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
- Fachliche Quellen in `../unterricht` (nur lesen): `wissen/informatik/klasse-10/Die for-Wiederholung.md`,
  `wissen/informatik/klasse-10/Projekt Spielstand.md` und in
  `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
  `aufgabe4.html`, `aufgabe4-spielstand.html`, `spielstand-for.mjs`, `sicherungsblatt-aufgabe-4-loesungen.tex`

## Ablage

- Moduldaten: `presentations/modules/inf10-prog-aufgabe-4-for-und-spielstand/` mit `presentation.json`,
  `layout.css` und `README.md`; diese `PROMPT.md` bleibt im Ordner
- Ausgabe: `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-4-For-und-Spielstand.html`
- `solutionReveal: "step-by-step"` und `inlineCode: true`
- Gemeinsame Skripte für die Präsentationen zu Aufgabe 4 bis 7, Aufruf mit der Nummer:
  `node presentations/scripts/build-inf10-prog-a-und-b.mjs 4` und
  `node presentations/scripts/test-inf10-prog-a-und-b.mjs 4`
- Die HTML-Datei entsteht nur über den Generator. Fremde, nicht committete Änderungen
  bleiben erhalten: kein `git stash`, `git checkout --` oder `git restore`. Nichts committen.

## Festlegungen

- Teil a verwendet neue Programme, die im Lernmodul nicht wörtlich vorkommen. Teil b bleibt
  im Projekt Spielstand (Mia, Ben, Ali, Lea), aber mit anderen Zahlen.
- Code wie in der Online-IDE: ohne Klasse und `main`, 4 Leerzeichen Einrückung. Nur
  Sprachmittel, die bis Aufgabe 4b eingeführt sind; kein `+=`, kein `break`, kein `%`.
- Aufträge sind ganze Sätze mit Operator, ohne direkte oder indirekte W-Fragen.
- Lösungen und Hinweise sind knapp: je Klick eine Aussage.
- Die vorhandene Präsentation `Inf10-Lernmodul-4a-For-Wiederholung.html` bleibt unverändert. Sie gehört in die Stunde nach 4a; diese hier wiederholt nach 4b beide Teile mit neuen Programmen. Keine Aufgabe daraus wird übernommen.
- Bei Aufgabe 1 und 2 steht das passende Struktogramm sofort sichtbar neben dem Code (Entscheidung der Lehrkraft vom 17.12.2026 für Aufgabe 4). In Aufgabe 2 nennt es Bedingung und Veränderung in Worten, damit es die Lücken nicht vorwegnimmt.
- Keine Begriffsfolien und kein Darstellungswechsel; beides steht schon in der Präsentation zu 4a.

## Aufgaben

1. **1 · Programm beschreiben** (Code beschreiben, Teil 4a)
   - Auftrag: „Beschreibe den Ablauf des Programms. Gib auch die Zahl der Durchläufe und die Ausgabe an.“
   - Struktogramm daneben: Block `anzahl = 0`; Block `i = 3`; Schleife „wiederhole solange i <= 15“ mit Rumpf `anzahl = anzahl + 1` und Veränderung `i = i + 4`; Block `gib "Anzahl: " + anzahl aus`
   - Code mit Zeilennummern:

   ```java
   int anzahl = 0;
   for (int i = 3; i <= 15; i = i + 4) {
       anzahl++;
   }
   System.out.println("Anzahl: " + anzahl);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1: `anzahl` startet vor der Schleife bei 0. (1)
     - Zeile 2: `i` startet bei 3 und wird nach jedem Durchlauf um 4 größer. Die Schleife läuft, solange `i <= 15` ist. (2)
     - Zeile 3: Der Rumpf läuft für 3, 7, 11 und 15, also viermal. Jedes Mal wird `anzahl` um 1 größer. (3)
     - Zeile 5: Bei `i = 19` endet die Schleife. Ausgabe: `Anzahl: 4`. (5)
   - Ausgabe: `Anzahl: 4`

2. **2 · Lücken ergänzen** (Lücken füllen, Teil 4a)
   - Einleitung: „Ein Handyakku ist zu 100 % geladen und verliert jede Stunde 15 %.“
   - Auftrag: „Ergänze die Lücken so, dass der Code zum Struktogramm passt.“
   - Struktogramm daneben: Block `akku = 100`; Schleife „wiederhole solange akku größer als 20“ mit Rumpf `akku ausgeben` und Veränderung `akku um 15 verkleinern`; Block `gib "Bitte laden!" aus`
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   [for] (int akku = 100; akku [>] 20; [akku = akku - 15]) {
       System.out.println([akku]);
   }
   System.out.println("Bitte laden!");
   ```

   - Hinweis: „Ausgabe: `100`, `85`, `70`, `55`, `40`, `25`, danach `Bitte laden!`. Bei `akku = 10` ergibt `akku > 20` `false`.“
   - Ausgabe: `100`, `85`, `70`, `55`, `40`, `25`, `Bitte laden!`

3. **3 · Vielfache addieren** (Code selbst schreiben, Teil 4a)
   - Auftrag: „Schreibe ein Programm, das mit einer for-Schleife die Zahlen 5, 10, 15, …, 50 addiert und die Summe nach der Schleife ausgibt.“
   - Lösung, je Zeile ein Klick:

   ```java
   int summe = 0;
   for (int i = 5; i <= 50; i = i + 5) {
       summe = summe + i;
   }
   System.out.println("Summe: " + summe);
   ```

   - Hinweis: „Ausgabe: `Summe: 275`. Der Rumpf läuft zehnmal. Mit `i < 50` würde die 50 fehlen.“
   - Ausgabe: `Summe: 275`

4. **4 · Spielstand: Ablauf beschreiben** (Code beschreiben, Teil 4b)
   - Einleitung: „Mia spielt fünf Runden. In `p` stehen nacheinander 50, 80, 90, 80 und 50 Punkte.“
   - Auftrag: „Beschreibe den Ablauf des Programms und gib die Ausgabe an.“
   - Code mit Zeilennummern:

   ```java
   int bestePunkte = 0;
   int besteRunde = 0;
   for (int runde = 1; runde <= 5; runde++) {
       int p = 90 - 10 * (runde - 3) * (runde - 3);
       if (p > bestePunkte) {
           bestePunkte = p;
           besteRunde = runde;
       }
   }
   System.out.println("Beste Runde: " + besteRunde);
   ```

   - Lösung, je Stichpunkt ein Klick (in Klammern die markierte Zeile):
     - Zeile 1 und 2: Beide Merkvariablen starten vor der Schleife bei 0. (1)
     - Zeile 5: Jede Punktzahl wird mit der bisher besten verglichen. (5)
     - Zeile 6 und 7: Nur in den Runden 1, 2 und 3 ist `p` größer. Dann werden Punkte und Runde gemerkt. (6)
     - Zeile 10: Gemerkt sind 90 Punkte aus Runde 3. Ausgabe: `Beste Runde: 3`. (10)
   - Ausgabe: `Beste Runde: 3`

5. **5 · Spielstand: Lücken ergänzen** (Lücken füllen, Teil 4b)
   - Einleitung: „Ali spielt acht Runden. Seine Punkte in einer Runde stehen in `p`.“
   - Auftrag: „Ergänze die Lücken so, dass das Programm alle Punkte addiert und die Runden mit mehr als 100 Punkten zählt.“
   - Lückencode, Lücken in eckigen Klammern `[…]`, je Lücke ein Klick:

   ```text
   int summe = 0;
   int anzahl = [0];
   for (int runde = 1; runde [<=] 8; runde++) {
       int p = 80 + 5 * runde;
       summe = [summe + p];
       if ([p > 100]) { [anzahl++]; }
   }
   System.out.println("Punkte: " + summe + ", über 100: " + anzahl);
   ```

   - Hinweis: „Ausgabe: `Punkte: 820, über 100: 4`. Mit `summe = p;` bliebe nur die letzte Runde übrig: 120 Punkte.“
   - Ausgabe: `Punkte: 820, über 100: 4`

6. **6 · Spielstand: Höchste Punktzahl** (Code selbst schreiben, Teil 4b)
   - Einleitung: „Ben spielt acht Runden. Seine Punkte in Runde `runde` berechnet `int p = 25 * runde - 3 * runde * runde;`.“
   - Auftrag: „Schreibe ein Programm mit einer for-Schleife, das Bens höchste Punktzahl in `bestePunkte` speichert und danach ausgibt.“
   - Lösung, je Zeile ein Klick:

   ```java
   int bestePunkte = 0;
   for (int runde = 1; runde <= 8; runde++) {
       int p = 25 * runde - 3 * runde * runde;
       if (p > bestePunkte) { bestePunkte = p; }
   }
   System.out.println("Beste Punktzahl: " + bestePunkte);
   ```

   - Hinweis: „Ausgabe: `Beste Punktzahl: 52`. Verglichen wird immer mit dem bisher besten Wert. Der Start mit 0 passt, weil alle Punktzahlen positiv sind.“
   - Ausgabe: `Beste Punktzahl: 52`

Abgedeckte Fehlvorstellungen: Schrittweite und Zahl der Durchläufe (A1), Grenzwert bei `>` (A2) und bei `<=` (A3), Maximum mit dem bisher besten Wert vergleichen (A4, A6), `summe = p` überschreibt (A5), Zähler und Merkvariablen vor der Schleife (A3 bis A6).

## Generator

Alle Folientypen sind vorhanden (`context.kind: "code"` mit `struktogram`, `solution.kind` `"bullets"`, `"code-fill"`, `"code"`). Keine Änderung am Generator.

## Darstellung und Prüfung

- Beschreiben: Code links, Lösung rechts daneben. Lücken: Code über die ganze
  Breite, Hinweis darunter. Schreiben: Lösung unter dem Auftrag.
- Code mindestens 20 px, Lösungstext mindestens 22 px auf der Grundfläche 1280 × 720.
- Das Prüfskript führt jedes Programm mit den ergänzten Lücken aus und vergleicht die Ausgabe
  mit der Liste oben. Es prüft das Schema, die Zahl der Klickschritte und
  dass kein Programm aus Teil a wörtlich im Lernmodul steht.
- Im Browser: alle Zustände vorwärts und rückwärts, Tastatur, Referentenansicht, keine vorzeitig
  sichtbare Lösung, keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080, kein Netzwerkzugriff. Danach jede Folie anhand der Screenshots ansehen.

## Danach in `../unterricht` nachführen

- `wissen/informatik/klasse-10/Inf10 Programmierung.md` (Abschnitt Wiederholungspräsentationen),
  `Die for-Wiederholung.md` und `Projekt Spielstand.md` (Material), jeweils mit `stand`
- bis 06.01.2027: `uebersicht-materialstand.tex` und `.pdf`, Spalte Wdh.-Präsentation
