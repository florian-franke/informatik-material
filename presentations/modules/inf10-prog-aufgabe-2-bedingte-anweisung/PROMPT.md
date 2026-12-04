# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 2 – Bedingte Anweisung (Reiter 1 bis 3)

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu den Reitern 1 bis 3
von Aufgabe 2 des Informatik-10-Themas Programmierung (Java, Online-IDE).

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zum Informatik-10-Lernmodul **Programmierung, Aufgabe 2 – Bedingte Anweisung**,
und zwar nur zu den Reitern 1 „Welcher Zweig läuft?“, 2 „Bedingungen auswerten“
und 3 „Maximum von zwei Zahlen“.

Aufbau: zuerst drei statische Folien mit Struktogramm und Code-Beispiel zu den
Begriffen **einseitig bedingte Anweisung (if)**, **zweiseitig bedingte
Anweisung (if, else)** und **weitere Bedingungen (if, else if, else)**, danach
sechs Aufgaben in der üblichen Reihenfolge der Code-Wiederholung:

1. Code beschreiben
2. Lücken ergänzen
3. Code selbst schreiben, zuletzt anhand eines Struktogramms
4. umgekehrt: aus Code ein Struktogramm zeichnen

Bei der **ersten** Beschreibe-Aufgabe und bei der Lücken-Aufgabe ist das
passende Struktogramm zusammen mit der Aufgabe sichtbar. Keine Titelfolie,
keine Zusatzaufgaben.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - die Vorlagen `presentations/modules/inf10-prog-aufgabe-1-spielstand/`
     (`presentation.json`, `README.md`, `layout.css`) mit
     `presentations/scripts/build-inf10-prog-spielstand.mjs` und
     `presentations/scripts/test-inf10-prog-spielstand.mjs`
   - `presentations/scripts/struktogram.mjs` und als Beispiel für bedingte
     Anweisungen im Struktogramm `presentations/modules/inf7-bedingte-anweisung/`
2. Fachliche Quellen im Nachbarrepository `../unterricht`:
   - Second-Brain-Notizen `wissen/informatik/klasse-10/Inf10 Programmierung.md`
     (Schema der Code-Wiederholung) und
     `wissen/informatik/klasse-10/Bedingte Anweisung.md`
   - im Ordner
     `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
     `aufgabe2.html` (Reiter 1 bis 3 mit Merkkarten 1 und 2 und dem Merksatz zur
     Strichpunkt-Falle; aus Reiter 4 nur die Randnotiz zu `else if`) und
     `sicherungsblatt-aufgabe-2-loesungen.tex` (Abschnitte 1 bis 4, Schreibweise
     und Farben der Struktogramme)

   Nicht verwenden: `altstand-aufgabe2.html`, `aufgabe2-objekte-prompt.md` und
   den Python-Ordner `2-1-Programmierung-mit-Python`.
3. Ablage:
   - Moduldaten:
     `presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Bau- und Prüfaufruf) und bei
     Bedarf `layout.css`; diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-2-Bedingte-Anweisung.html`
   - `solutionReveal: "step-by-step"` und `inlineCode: true`
   - Bauskript `presentations/scripts/build-inf10-prog-bedingte-anweisung.mjs`
     (Titel: „Informatik 10 · Programmierung · Aufgabe 2 · Bedingte Anweisung“)
   - Prüfskript `presentations/scripts/test-inf10-prog-bedingte-anweisung.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen, auch am
   gemeinsamen Generator. Baue darauf auf. Kein `git stash`, kein
   `git checkout --` und kein `git restore`. Nichts committen.

## Fachliche Festlegungen (nicht verändern)

- **Begriffe des Lernmoduls:** Bedingung (Datentyp `boolean`, ergibt `true` oder
  `false`), if-Teil, else-Teil, Zweig. Die drei Begriffe der Einführungsfolien
  stehen so nicht im Lernmodul und werden hier eingeführt. Verwende genau die
  Schreibweisen „einseitig bedingte Anweisung (if)“, „zweiseitig bedingte
  Anweisung (if, else)“ und „weitere Bedingungen (if, else if, else)“.
- **Code** wie in der Online-IDE: Anweisungen ohne Klasse und ohne
  `main`-Methode, Blöcke immer mit geschweiften Klammern, 4 Leerzeichen
  Einrückung, Ausgaben nur mit `System.out.println`. Kein `&&`, `||`, `!`,
  `switch`, `equals`, `Math.max`, `?:`, keine Schleifen, keine
  Merkvariable `max` und keine Maximumsuche mit drei Zahlen (Reiter 4).
- **Struktogramme** wie im Sicherungsblatt: Bedingung im Kopf mit Diagonalen,
  links `true`, rechts `false` (nicht „wahr“/„falsch“), Ausgaben als
  `gib "…" aus`, leerer Zweig mit „–“.
- **`else if` im Struktogramm:** eine weitere bedingte Anweisung im
  `false`-Zweig der ersten. Keine Mehrfachauswahl mit drei Spalten unter einem
  gemeinsamen Kopf.
- **Neue Bezeichner und Situationen:** Die Programme aus dem Lernmodul (`a`,
  `b`, `c`, `max`, Spielstand mit Mia, Ben und Ali) kommen nicht vor.

## Einführungsfolien (3, statisch, ohne Nummer)

Alle drei Folien verwenden dasselbe Beispiel (Eintritt im Schwimmbad), das von
Folie zu Folie wächst. Links steht das Struktogramm, rechts der Java-Code,
darunter ein Merksatz. Alles ist sofort sichtbar, es gibt keinen Klickschritt.
if-Teil und else-Teil haben im Struktogramm und in den zugehörigen Codezeilen
dieselbe Hintergrundfarbe wie im Sicherungsblatt (if-Teil `#E8F5EF`, else-Teil
`#FFF3D6`; beim `else if` zählt der innerste Zweig).

1. **Einseitig bedingte Anweisung (if)**
   ```java
   if (alter < 6) {
       System.out.println("Eintritt frei");
   }
   ```
   - Struktogramm: Kopf `alter < 6`; `true`: `gib "Eintritt frei" aus`;
     `false`: „–“
   - Merksatz: „Ist die Bedingung `false`, wird der if-Teil übersprungen.“
2. **Zweiseitig bedingte Anweisung (if, else)**
   ```java
   if (alter < 6) {
       System.out.println("Eintritt frei");
   } else {
       System.out.println("5 Euro");
   }
   ```
   - Struktogramm: Kopf `alter < 6`; `true`: `gib "Eintritt frei" aus`;
     `false`: `gib "5 Euro" aus`
   - Merksatz: „Ist die Bedingung `true`, läuft der if-Teil, sonst der
     else-Teil. Es läuft immer genau ein Zweig.“
3. **Weitere Bedingungen (if, else if, else)**
   ```java
   if (alter < 6) {
       System.out.println("Eintritt frei");
   } else if (alter < 18) {
       System.out.println("3 Euro");
   } else {
       System.out.println("5 Euro");
   }
   ```
   - Struktogramm: Kopf `alter < 6`; `true`: `gib "Eintritt frei" aus`;
     `false`: zweiter Kopf `alter < 18` mit `true`: `gib "3 Euro" aus` und
     `false`: `gib "5 Euro" aus`
   - Merksatz: „Die Bedingungen werden von oben nach unten geprüft. Es läuft nur
     der erste Zweig, dessen Bedingung `true` ist, sonst der else-Teil.“

## Aufgaben (6)

1. **1 · Programm beschreiben** (Reiter 1, mit Struktogramm)
   - Frage: „Beschreibe, wie das Programm abläuft und was es ausgibt.“
   - Kontext: Java-Code mit Zeilennummern, daneben sofort sichtbar das
     Struktogramm (Block `akku = 15`, Kopf `akku > 20`, `true`:
     `gib "Akku reicht." aus`, `false`: `gib "Bitte laden." aus`)
     ```java
     int akku = 15;
     if (akku > 20) {
         System.out.println("Akku reicht.");
     } else {
         System.out.println("Bitte laden.");
     }
     ```
   - Lösung (`bullets`, je ein Klick, besprochene Zeile wird markiert):
     - „Zeile 1: `akku` wird deklariert und mit 15 initialisiert.“
     - „Zeile 2: Die Bedingung `akku > 20` bedeutet 15 > 20 und ergibt `false`.“
     - „Zeile 5: Der else-Teil läuft. Die Ausgabe ist `Bitte laden.`“
     - „Das Programm enthält eine zweiseitig bedingte Anweisung.“ (ohne
       Markierung)

2. **2 · Ausgabe beschreiben** (Reiter 3b, ohne Struktogramm)
   - Frage: „Beschreibe, was das Programm ausgibt, und begründe die Ausgabe.“
   - Kontext (Java-Code mit Zeilennummern, der Strichpunkt ist nicht markiert):
     ```java
     int sterne = 2;
     if (sterne >= 3); {
         System.out.println("Level geschafft!");
     }
     System.out.println("Spielende");
     ```
   - Lösung (`bullets`, je ein Klick):
     - „Die Ausgabe ist `Level geschafft!` und danach `Spielende`.“
     - „Zeile 2: 2 >= 3 ergibt `false`. Der Strichpunkt beendet die bedingte
       Anweisung aber sofort; sie tut nichts.“ (Zeile 2 markieren)
     - „Zeile 3: Der Block gehört nicht mehr zur bedingten Anweisung und läuft
       immer.“ (Zeile 3 markieren)
     - „Richtig ist `if (sterne >= 3) {`. Dann erscheint nur `Spielende`.“
   - Titel und Frage verraten die Strichpunkt-Falle nicht.

3. **3 · Lücken ergänzen** (Reiter 2 und weitere Bedingungen, mit Struktogramm)
   - Lead: „In `heim` und `gast` stehen die Tore der beiden Mannschaften. Beide
     haben 2 Tore.“
   - Frage: „Ergänze die Lücken so, dass der Code zum Struktogramm passt.“
   - Kontext: Lückencode, daneben sofort sichtbar das vollständige Struktogramm
     (Lücken als `[…]`, vier Stück)
     ```text
     if (heim [>] gast) {
         System.out.println("Heimsieg");
     } [else if] (heim [==] gast) {
         System.out.println("Unentschieden");
     } [else] {
         System.out.println("Gastsieg");
     }
     ```
   - Im Struktogramm stehen die Bedingungen **hier in Worten**, damit es die
     Operatoren nicht vorwegnimmt: erster Kopf „heim größer als gast“, `true`:
     `gib "Heimsieg" aus`, `false`: zweiter Kopf „heim gleich gast“ mit
     `gib "Unentschieden" aus` und `gib "Gastsieg" aus`.
   - Lösung (`code-fill`): vier Lücken einzeln in Leserichtung, danach Note:
     „Ausgabe: `Unentschieden`. `==` vergleicht, ein einzelnes `=` ist eine
     Wertzuweisung und im `if` ein Fehler.“

4. **4 · Größeren Wert ausgeben** (Reiter 3a, Code selbst schreiben)
   - Lead: „In `wurf1` und `wurf2` stehen zwei Wurfweiten in Metern als ganze
     Zahlen.“
   - Frage: „Schreibe eine zweiseitig bedingte Anweisung, die die größere der
     beiden Wurfweiten ausgibt. Sind beide gleich, soll die Weite genau einmal
     erscheinen.“
   - Lösung (Java-Code, jede Zeile ein Klick):
     ```java
     if (wurf1 > wurf2) {
         System.out.println(wurf1);
     } else {
         System.out.println(wurf2);
     }
     ```
   - Note: „Bei gleichen Weiten läuft der else-Teil. Auch `wurf1 >= wurf2` ist
     richtig, ebenso `wurf1 < wurf2` mit vertauschten Ausgaben.“

5. **5 · Vom Struktogramm zum Code** (Code selbst schreiben)
   - Lead: „`preis` ist eine ganze Zahl.“
   - Frage: „Schreibe den Java-Code zum Struktogramm.“
   - Kontext: nur das Struktogramm, sofort sichtbar: Block `preis = 40`; Kopf
     `preis >= 30` mit `true`: `preis = preis - 5` und `false`: „–“; danach
     über die ganze Breite der Block `gib "Preis: " + preis aus`
   - Lösung (Java-Code neben dem Struktogramm, jede Zeile ein Klick):
     ```java
     int preis = 40;
     if (preis >= 30) {
         preis = preis - 5;
     }
     System.out.println("Preis: " + preis);
     ```
   - Note: „Ausgabe: `Preis: 35`. Der `false`-Zweig ist leer, deshalb genügt
     eine einseitig bedingte Anweisung ohne else-Teil.“

6. **6 · Vom Code zum Struktogramm**
   - Lead: „In `grad` steht die Temperatur von Wasser in °C.“
   - Frage: „Zeichne das Struktogramm zum Java-Code.“
   - Kontext (Java-Code, bleibt während der Lösung sichtbar):
     ```java
     if (grad < 0) {
         System.out.println("fest");
     } else if (grad < 100) {
         System.out.println("flüssig");
     } else {
         System.out.println("gasförmig");
     }
     ```
   - Lösung: Struktogramm in fünf Klicks in der Reihenfolge des Zeichnens:
     (1) erster Kopf `grad < 0` mit `true` und `false`, (2) `gib "fest" aus`,
     (3) zweiter Kopf `grad < 100` im `false`-Zweig, (4) `gib "flüssig" aus`,
     (5) `gib "gasförmig" aus`. Noch nicht aufgedeckte Teile halten ihren Platz
     frei, nichts verschiebt sich; auch ihre Linien sind vorher unsichtbar.
   - Note: „`else if` wird im Struktogramm zu einer weiteren bedingten Anweisung
     im `false`-Zweig.“

Insgesamt 9 Folien und 40 Zustände: 3 statische Folien mit je einem Zustand,
danach 5 + 5 + 6 + 7 + 7 + 7. Die Aufgabentitel zählen von 1 bis 6, die
Einführungsfolien tragen keine Nummer. Alle Arbeitsaufträge sind vollständige
deutsche Sätze mit Operator.

## Generator

Vorhanden und wiederzuverwenden: `context.kind: "code"` mit `lineNumbers` und
`highlightLine` je Stichpunkt, `solution.kind: "bullets"`, `"code"`,
`"code-fill"` und `"struktogram"`. Je Zeile ist nur **ein** Stichpunkt mit
`highlightLine` möglich; die Angabe ist nullbasiert. Erweitere gezielt und nur
optional:

- **Java-Hervorhebung:** `if` und `else` als Schlüsselwörter.
- **Statische Folie:** neuer Folientyp mit Struktogramm, Java-Code und Merksatz
  ohne Frage und ohne Klickschritt. Lege ihn nicht als `kind: "question"` ohne
  Lösung an.
- **Struktogramm im Kontext:** beim Code-Kontext optional daneben (Aufgaben 1
  und 3) und als alleiniger Kontext neben einer Code-Lösung (Aufgabe 5).
- **`struktogram.mjs`:** optionale Beschriftung `true`/`false` statt
  `wahr`/`falsch`, „–“ für den leeren Zweig, Zweigfarben, ungleiche
  Spaltenbreite (beim `else if` etwa ein Drittel zu zwei Drittel, damit der
  innere Kopf lesbar bleibt; die Diagonalen treffen die Spaltengrenze) und
  schrittweises Aufdecken. Beide Spalten sind immer gleich hoch. Das bisherige
  `aria-label` „Lösung als Struktogramm“ passt nur zu Lösungen.

Ohne die neuen Merkmale bleibt die Ausgabe unverändert: Erzeuge alle
vorhandenen Präsentationen, die `build-html-presentation.mjs` oder
`struktogram.mjs` nutzen (auch Informatik 7), vor und nach der Änderung in einen
Prüfordner unter `tmp/` und vergleiche sie byteweise. Ergänze neue Felder in
`presentations/MANIFEST-PRAESENTATION.md` und kurz in
`manifest-wiederholungs-praesentationen.md`.

## Darstellung

- Aufgaben 1 und 3: Code links, Struktogramm rechts auf gleicher Höhe, Lösung
  beziehungsweise Note darunter über die ganze Breite. Nichts davon verdeckt
  Code oder Struktogramm.
- Aufgaben 5 und 6: Ausgangsdarstellung links, Lösung rechts.
- Der Text in Struktogrammen und Code ist mindestens 20 px groß (Grundfläche
  1280 × 720). Bedingungen berühren die Diagonalen nicht, Ausgabetexte werden
  nicht mitten im Wort umgebrochen. Reicht der Platz nicht, zuerst Abstände und
  Spaltenbreiten anpassen, nicht den Text kürzen.
- Einrückungen im Code bleiben in Kontext, Lückencode und Lösung erhalten.

## Abgleich und Prüfung

- Merksätze, Begriffe und Vergleichsoperatoren stimmen mit den Merkkarten 1 und
  2, dem Merksatz aus Reiter 3b und dem Sicherungsblatt überein.
- Das Prüfskript rechnet alle Programme nach: Aufgabe 1 `Bitte laden.`;
  Aufgabe 2 `Level geschafft!` und `Spielende`, korrigiert nur `Spielende`;
  Aufgabe 3 `Unentschieden`, außerdem 3 : 1 `Heimsieg` und 1 : 3 `Gastsieg`;
  Aufgabe 4 mit 31/28, 28/31 und 30/30 genau eine Ausgabe; Aufgabe 5
  `Preis: 35`; Aufgabe 6 mit -5, 20 und 120; Einführungsfolie 3 mit 4, 12 und 30.
- Das Prüfskript vergleicht zu jedem Paar aus Struktogramm und Code Bedingungen,
  Zweige und Reihenfolge. In Aufgabe 3 ordnet es die Bedingungen in Worten den
  Operatoren `>` und `==` zu.
- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf10-prog-bedingte-anweisung.mjs`
- Alle 40 Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), die
  Übergänge zwischen statischen Folien und Aufgaben, erste und letzte Folie
  sowie die Referentenansicht. Keine Lösung ist vor ihrem Klick sichtbar, in
  Aufgabe 6 auch keine Linie des noch verborgenen Struktogramms.
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
  Ohne Playwright das Prüfskript trotzdem ablegen und im Bericht nennen, was
  nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in `../unterricht/wissen/informatik/klasse-10/` die
Präsentation als vorhanden ein: in `Bedingte Anweisung.md` (Abschnitt Material)
und in `Inf10 Programmierung.md` (Abschnitt Wiederholungspräsentationen);
aktualisiere jeweils `stand`. Weitere Dateien in `../unterricht` bleiben
unverändert.
