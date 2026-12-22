# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 4a – Die for-Wiederholung

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu Aufgabe 4a „Die
for-Wiederholung“ des Informatik-10-Themas Programmierung (Java, Online-IDE).

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zum Informatik-10-Lernmodul **Programmierung, Aufgabe 4a – Die for-Wiederholung**
(Reiter 1 bis 4; die freiwillige Vertiefung in Reiter 5 und das Projekt
Spielstand aus Aufgabe 4b gehören nicht dazu). Grundlage ist das gemeinsame
Sicherungsblatt zu Aufgabe 4a und 4b, davon die Abschnitte 1 „Drei Teile, ein
Ablauf“ und 2 „Durchläufe richtig zählen“ sowie aus Abschnitt 4 der typische
Fehler `summe = p` als Fehler beim Summieren.

Aufbau wie bei den Wiederholungspräsentationen zur bedingten Anweisung und zur
bedingten Wiederholung: zuerst drei statische Folien mit Struktogramm, Java-Code
und Merksatz zu den Begriffen **for-Wiederholung**, **for und while** und
**Summieren**, danach **sechs** Aufgaben in der üblichen Reihenfolge der
Code-Wiederholung:

1. Code beschreiben (auch Durchläufe bestimmen)
2. Lücken ergänzen
3. Code selbst schreiben
4. Darstellungswechsel: erst zum Struktogramm den Code schreiben, dann zum Code
   das Struktogramm zeichnen

Bei der **ersten** Beschreibe-Aufgabe und bei der **ersten** Lücken-Aufgabe ist
das passende Struktogramm zusammen mit der Aufgabe sichtbar. Keine Titelfolie,
keine Zusatzaufgaben. Die Struktogramm-Ergänzung des Schemas gilt auch für Aufgabe 4 (Entscheidung
der Lehrkraft 2026-12-17); das Sicherungsblatt 4 zeigt die for-Schleife als
Struktogramm.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - **Hauptvorlage:** `presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/`
     (`PROMPT.md`, `presentation.json`, `README.md`, `layout.css`) mit
     `presentations/scripts/build-inf10-prog-bedingte-wiederholung.mjs` und
     `presentations/scripts/test-inf10-prog-bedingte-wiederholung.mjs`.
     Folientyp `code-struktogram` mit `branchLines` und `result`, der
     Schleifenknoten `{ "while", "body" }`, `context.struktogram`,
     `context.kind: "struktogram"`, `solution.kind: "struktogram"` mit
     `notation: "java"` und das schrittweise Aufdecken werden von dort
     übernommen und für die for-Schleife erweitert.
   - `presentations/scripts/struktogram.mjs` (`renderCodeStruktogram`,
     `codeStruktogramStyles`, `codeStruktogramLoopStyles`)
   - für die Ausfülltabelle mit Code-Spalte `codeColumns` in
     `presentations/scripts/build-html-presentation.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht` (nur lesen):
   - Second-Brain-Notizen in `wissen/informatik/klasse-10/`:
     `Inf10 Programmierung.md` (Schema der Code-Wiederholung) und
     `Die for-Wiederholung.md` (Lernziele, typische Fehlvorstellungen)
   - im Ordner
     `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
     - `sicherungsblatt-aufgabe-4-loesungen.tex` (Abschnitte 1, 2 und 4; Form,
       Farben und Beschriftung der for-Schleife im Struktogramm, Makro `\sgFor`,
       Farbmarkierung der drei Kopfteile im Code)
     - `aufgabe4.html` (Reiter 1 bis 4 mit der Merkkarte „Die for-Wiederholung“,
       dem Merksatz zu `i < n`, dem Merksatz zu den zwei Strichpunkten, der
       Merkkarte „Summieren und Zählen“ und dem Abschlussquiz)

   Nicht verwenden: `altstand-aufgabe4.html`, die Prompt- und
   Spezifikationsdateien zu Aufgabe 4, `aufgabe4-spielstand.html` und den
   Python-Ordner `2-1-Programmierung-mit-Python`.
3. Ablage:
   - Moduldaten:
     `presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Zustandszahl, Bau- und
     Prüfaufruf) und bei Bedarf `layout.css`; diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-4a-For-Wiederholung.html`
   - `solutionReveal: "step-by-step"` und `inlineCode: true`
   - Bauskript `presentations/scripts/build-inf10-prog-for-wiederholung.mjs`
     nach dem Vorbild von `build-inf10-prog-bedingte-wiederholung.mjs` (mit
     `data-folie` für die Referentenansicht; Titel:
     „Informatik 10 · Programmierung · Aufgabe 4a · Die for-Wiederholung“)
   - Prüfskript `presentations/scripts/test-inf10-prog-for-wiederholung.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen, auch am
   gemeinsamen Generator. Baue darauf auf. Kein `git stash`, kein
   `git checkout --` und kein `git restore`. Nichts committen.

## Fachliche Festlegungen (nicht verändern)

- **Begriffe der Lernmodule und des Sicherungsblatts:** for-Wiederholung,
  Schleifenkopf mit Initialisierung, Bedingung und Veränderung, Zählvariable,
  Rumpf, Durchlauf, Gültigkeit der Zählvariable, Summieren, bedingtes Zählen.
  Merksätze werden aus den Merkkarten und Merksätzen von `aufgabe4.html`
  übernommen, nicht neu erfunden.
- **Code** wie in der Online-IDE: Anweisungen ohne Klasse und ohne
  `main`-Methode, Blöcke mit geschweiften Klammern, 4 Leerzeichen Einrückung,
  `for (…) {` in einer Zeile, Ausgaben nur mit `System.out.println`. Erlaubt
  sind `i++`, `i--`, `i = i + 2` und wie im Lernmodul die einzeilige
  bedingte Anweisung `if (i < 12) { anzahl++; }`. Nicht vorkommen:
  verschachtelte Schleifen, `do … while`, `break`, `&&`, `||`, `+=`, `-=`, `%`,
  Arrays, `Math`.
- **Keine Programme aus dem Lernmodul:** `k` von 0 bis 9, der Countdown 10 bis 1,
  die geraden Zahlen 2 bis 20, Summe 1 bis 5 und 1 bis 100 mit „größer als 37“
  sowie die Köpfe der Durchlauf-Tabelle aus Reiter 2 kommen nicht wörtlich vor.
- **Struktogramme genau wie in den Präsentationen zu Aufgabe 2 und 3**
  (Schrift, Linien, Größen, Anordnung neben dem Code, schrittweises Aufdecken)
  und in derselben Schreibweise: Zuweisungen ohne Datentyp und ohne Strichpunkt
  (`i = 1`), Ausgaben als `gib … aus`, Veränderung ausgeschrieben
  (`i = i + 1`, nicht `i++`).
- **for-Schleife im Struktogramm** wie `\sgFor` im Sicherungsblatt: Die
  Initialisierung steht als eigener Block über die ganze Breite **vor** der
  Schleife; die Schleife ist die kopfgesteuerte L-Form aus der Präsentation zu
  Aufgabe 3 („wiederhole solange“ mit der Bedingung); die Veränderung ist der
  **letzte** Block im Rumpf. Es gibt kein eigenes for-Symbol und keinen Fuß.
- **Farben** wie im Sicherungsblatt: Initialisierung weiß, Kopf und Streifen
  `#EAF3FA` (ForCondBg), Rumpfblöcke `#E8F5EF` (ForBodyBg), Veränderung
  `#FFF3D6` (ForChangeBg). Im Code der statischen Folien tragen im for-Kopf die
  Bedingung und die Veränderung je ihre Farbe (die Initialisierung bleibt weiß),
  die Rumpfzeilen die Rumpffarbe; in der while-Fassung ist die Zeile
  `while (…) {` wie der Kopf gefärbt und die Zeile `i++;` wie die Veränderung.
  Farben nur auf den statischen Folien; in den Aufgaben bleiben die
  Struktogramme ungefärbt.

## Einführungsfolien (3, statisch, ohne Nummer)

Struktogramm links, Java-Code rechts, darunter Ergebniszeile und Merksatz,
alles sofort sichtbar, kein Klickschritt (Folientyp `code-struktogram`).

1. **Die for-Wiederholung**
   ```java
   for (int i = 1; i <= 4; i++) {
       System.out.println(i);
   }
   ```
   - Struktogramm: Block `i = 1`; Schleife „wiederhole solange `i <= 4`“ mit
     Rumpf `gib i aus` und Veränderung `i = i + 1`
   - Ergebniszeile: „4 Durchläufe · Ausgabe 1, 2, 3, 4“
   - Merksatz (Merkkarte Reiter 1): „Im Kopf stehen Initialisierung, Bedingung
     und Veränderung, getrennt durch genau zwei Strichpunkte. Die
     Initialisierung läuft einmal. Dann wird die Bedingung geprüft, der Rumpf
     ausgeführt, die Zählvariable verändert und die Bedingung erneut geprüft.“
2. **for und while**
   - Code: dieselbe for-Schleife, eine Leerzeile, dann die while-Fassung
     ```java
     for (int i = 1; i <= 4; i++) {
         System.out.println(i);
     }

     int i = 1;
     while (i <= 4) {
         System.out.println(i);
         i++;
     }
     ```
   - Struktogramm: dasselbe wie auf Folie 1
   - Ergebniszeile: „Beide geben 1, 2, 3, 4 aus · gleiches Struktogramm“
   - Merksatz (Merkkarte Reiter 1 und Reiter 1c): „Jede for-Schleife lässt sich
     als while-Schleife schreiben. for passt, wenn die Anzahl der Durchläufe
     vorher feststeht. Eine im for-Kopf mit `int` angelegte Zählvariable gilt
     nur in der Schleife.“
3. **Summieren**
   ```java
   int summe = 0;
   for (int i = 1; i <= 4; i++) {
       summe = summe + i;
   }
   System.out.println("Summe: " + summe);
   ```
   - Struktogramm: Blöcke `summe = 0` und `i = 1`; Schleife „wiederhole solange
     `i <= 4`“ mit Rumpf `summe = summe + i` und Veränderung `i = i + 1`; danach
     Block `gib "Summe: " + summe aus`
   - Ergebniszeile: „Ausgabe Summe: 10“
   - Merksatz (Merkkarte Reiter 4): „Zum Summieren steht `summe = 0` vor der
     Schleife; im Rumpf entsteht der neue Wert mit `summe = summe + …`. Das
     Ergebnis wird nach der Schleife ausgegeben.“

## Aufgaben (6)

1. **1 · Programm beschreiben** (Reiter 1, mit Struktogramm)
   - Frage: „Beschreibe, wie das Programm abläuft, was es ausgibt und wie oft
     der Rumpf läuft.“
   - Kontext: Java-Code mit Zeilennummern, daneben sofort sichtbar das
     Struktogramm (Block `i = 10`; Schleife „wiederhole solange `i > 0`“ mit
     Rumpf `gib i aus` und `i = i - 3`; danach Block `gib "Los!" aus`)
     ```java
     for (int i = 10; i > 0; i = i - 3) {
         System.out.println(i);
     }
     System.out.println("Los!");
     ```
   - Lösung (`bullets`, je ein Klick; je Zeile höchstens ein Stichpunkt mit
     Markierung):
     - „Zeile 1: `int i = 10` läuft einmal. Vor jedem Durchlauf wird `i > 0`
       geprüft, nach dem Rumpf wird `i` um 3 kleiner.“ (Zeile 1)
     - „Zeile 2: Der Rumpf gibt `i` aus.“ (Zeile 2)
     - „Ausgabe: `10`, `7`, `4`, `1`, danach `Los!`.“ (ohne Markierung)
     - „Zeile 4: Bei `i = -2` ergibt `-2 > 0` `false`, es geht hinter der
       Schleife weiter. Der Rumpf läuft viermal, nicht zehnmal.“ (Zeile 4)

2. **2 · Durchläufe bestimmen** (Reiter 2, Sicherungsblatt Abschnitt 2)
   - Frage: „Bestimme zu jedem for-Kopf, wie oft der Rumpf läuft.“
   - Kontext: Ausfülltabelle mit den Spalten „for-Kopf“ (als Code) und
     „Durchläufe“; die Durchläufe sind Lücken, je Zeile ein Klick
     | for-Kopf | Durchläufe |
     |---|---|
     | `for (int i = 0; i < 8; i++)` | [8] |
     | `for (int i = 1; i <= 8; i++)` | [8] |
     | `for (int i = 0; i <= 8; i++)` | [9] |
     | `for (int i = 8; i > 0; i--)` | [8] |
     | `for (int i = 0; i < 8; i = i + 2)` | [4] |
     | `for (int i = 8; i < 8; i++)` | [0] |
     | `for (int i = 1; i < 50; i = i * 2)` | [6] |
   - Note (Merksatz Reiter 2): „`for (int i = 0; i < n; i++)` läuft genau
     n-mal. Bei `<=` zählt der Endwert mit. Ist die Bedingung schon am Anfang
     `false`, läuft der Rumpf keinmal.“

3. **3 · Lücken ergänzen** (Reiter 4, mit Struktogramm)
   - Lead: „Ein Schwimmer schwimmt 8 Bahnen zu je 25 m.“
   - Frage: „Ergänze die Lücken so, dass der Code zum Struktogramm passt.“
   - Kontext: Lückencode, daneben sofort sichtbar das vollständige Struktogramm
     (Lücken als `[…]`, fünf Stück)
     ```text
     int meter = 0;
     [for] (int bahn = 1; bahn [<=] 8; [bahn++]) {
         meter = [meter + 25];
     }
     System.out.println([meter] + " m");
     ```
   - Im Struktogramm stehen Bedingung und Veränderungen **in Worten**, damit es
     die Lücken nicht vorwegnimmt: Blöcke `meter = 0` und `bahn = 1`; Schleife
     „wiederhole solange bahn höchstens 8“ mit Rumpf „meter um 25 erhöhen“ und
     „bahn um 1 erhöhen“; danach Block `gib meter + " m" aus`.
   - Lösung (`code-fill`): fünf Lücken einzeln in Leserichtung, danach Note:
     „Ausgabe: `200 m`. Mit `meter = 25;` würde der Wert in jedem Durchlauf
     überschrieben: Ausgabe `25 m`. Gleichwertig: `bahn < 9`,
     `bahn = bahn + 1`.“

4. **4 · Summieren und Zählen** (Reiter 4, Code selbst schreiben)
   - Frage: „Schreibe ein Programm, das mit einer for-Schleife die Zahlen von
     1 bis 30 aufsummiert und zählt, wie viele davon kleiner als 12 sind. Gib
     danach beide Ergebnisse aus.“
   - Lösung (Java-Code, jede Zeile ein Klick):
     ```java
     int summe = 0;
     int anzahl = 0;
     for (int i = 1; i <= 30; i++) {
         summe = summe + i;
         if (i < 12) { anzahl++; }
     }
     System.out.println("Summe: " + summe);
     System.out.println("Kleiner als 12: " + anzahl);
     ```
   - Note (Merkkarte Reiter 4): „Ausgabe: `Summe: 465` und
     `Kleiner als 12: 11`. `summe` und `anzahl` starten vor der Schleife bei 0;
     die Ergebnisse werden nach der Schleife ausgegeben.“

5. **5 · Vom Struktogramm zum Code**
   - Frage: „Schreibe zum Struktogramm den Java-Code mit einer for-Schleife.“
   - Kontext: nur das Struktogramm, sofort sichtbar: Block `n = 20`; Schleife
     „wiederhole solange `n >= 0`“ mit Rumpf `gib n aus` und `n = n - 5`; danach
     Block `gib "Ende" aus`
   - Lösung (Java-Code neben dem Struktogramm, jede Zeile ein Klick):
     ```java
     for (int n = 20; n >= 0; n = n - 5) {
         System.out.println(n);
     }
     System.out.println("Ende");
     ```
   - Note: „Ausgabe: `20`, `15`, `10`, `5`, `0`, `Ende`. Der Block vor der
     Schleife und der letzte Block im Rumpf wandern in den for-Kopf.“

6. **6 · Vom Code zum Struktogramm**
   - Lead: „In einem Kino hat jede der 12 Reihen 20 Plätze.“
   - Frage: „Zeichne das Struktogramm zum Java-Code.“
   - Kontext (Java-Code, bleibt während der Lösung sichtbar):
     ```java
     int plaetze = 0;
     for (int reihe = 1; reihe <= 12; reihe++) {
         plaetze = plaetze + 20;
     }
     System.out.println(plaetze + " Plätze");
     ```
   - Lösung: Struktogramm in sechs Klicks in der Reihenfolge des Zeichnens:
     (1) `plaetze = 0`, (2) `reihe = 1`, (3) Schleifenkopf
     „wiederhole solange `reihe <= 12`“ **zusammen mit dem Streifen**,
     (4) `plaetze = plaetze + 20`, (5) `reihe = reihe + 1`,
     (6) `gib plaetze + " Plätze" aus`. Noch nicht aufgedeckte Teile halten
     ihren Platz frei; auch ihre Linien sind vorher unsichtbar.
   - Note: „Ausgabe: `240 Plätze`. Die Initialisierung steht als Block vor der
     Schleife, die Veränderung als letzter Block im Rumpf.“

Insgesamt 9 Folien: 3 Begriffsfolien, danach die sechs Aufgaben. Ermittle die
Zustandszahl aus den tatsächlichen Einblendschritten, nenne sie im README und
lass das Prüfskript sie genau prüfen. Die Aufgabentitel zählen von 1 bis 6, die
Einführungsfolien tragen keine Nummer. Alle Arbeitsaufträge sind vollständige
deutsche Sätze mit Operator.

## Generator

Vorhanden und wiederzuverwenden: Folientyp `code-struktogram` mit
`code.branchLines` (`if`, `else`, `loop`, `body`) und `result`,
`context.kind: "code"` mit `lineNumbers`, `highlightLine` und
`context.struktogram`, `context.kind: "struktogram"`, `context.kind:
"fill-table"` mit `codeColumns` und `revealByRow`, `solution.kind: "bullets"`,
`"code"`, `"code-fill"`, `"table-fill"` und `"struktogram"` mit
`notation: "java"`, der Schleifenknoten `{ "while", "body" }`. Erweitere gezielt
und nur optional:

- **Schleifenknoten:** optionales Feld `change` (Zeichenkette) am Knoten
  `{ "while", "body" }`. Es wird als letzter Rumpfblock gezeichnet, beim
  schrittweisen Aufdecken als eigener Schritt nach den übrigen Rumpfblöcken und
  mit `branchColors` in der Veränderungsfarbe `#FFF3D6`. Ohne `change` bleibt
  die Ausgabe unverändert.
- **Farbkopplung im Code:** `code.branchLines` um `change` (ganze Zeile in der
  Veränderungsfarbe, für `i++;` der while-Fassung) und `forHead` (Zeilen
  `for (A; B; C) {`, in denen B in der Kopffarbe und C in der
  Veränderungsfarbe hinterlegt werden; A bleibt weiß) erweitern. Die Zeilen
  bleiben ohne Färbung der ganzen Zeile.
- **Java-Hervorhebung:** `for` als Schlüsselwort.
- Leerzeile im Code einer `code-struktogram`-Folie, falls noch nicht erlaubt.

Ohne die neuen Merkmale bleibt die Ausgabe unverändert: Erzeuge alle
vorhandenen Präsentationen, die `build-html-presentation.mjs` oder
`struktogram.mjs` nutzen (auch Informatik 7 und die Präsentationen zu Aufgabe 2
und 3), vor und nach der Änderung in einen Prüfordner unter `tmp/` und
vergleiche sie byteweise. Einzige erwartete Abweichung: `for` wird in
vorhandenem Java-Code jetzt als Schlüsselwort hervorgehoben; prüfe, ob das
irgendwo vorkommt, und nenne es. Ergänze die neuen Felder in
`presentations/MANIFEST-PRAESENTATION.md` und kurz in
`manifest-wiederholungs-praesentationen.md` (Absatz zu Struktogrammen).

## Darstellung

- Aufgaben 1 und 3: Code links, Struktogramm rechts auf gleicher Höhe, Lösung
  beziehungsweise Note darunter über die ganze Breite, wie Aufgaben 1 und 4 der
  bedingten Wiederholung. Nichts davon verdeckt Code oder Struktogramm.
- Aufgabe 2: Tabelle zentriert mit natürlicher Breite, Note darunter.
- Aufgaben 5 und 6: Ausgangsdarstellung links, Lösung rechts.
- Der Text in Struktogrammen und Code ist mindestens 20 px groß (Grundfläche
  1280 × 720). Reicht der Platz nicht, zuerst Abstände und Spaltenbreiten
  anpassen, nicht den Text kürzen. Einrückungen bleiben erhalten.

## Abgleich und Prüfung

- Merksätze, Begriffe und Ergebnisse stimmen mit den Merkkarten und Merksätzen
  von `aufgabe4.html` und mit dem Sicherungsblatt überein. Abgedeckte
  Fehlvorstellungen (im README nennen): Eine Schleife bis n läuft n-mal (A1,
  A2), dritter Strichpunkt im Kopf und Zählvariable hinter der Schleife
  (Folien 1 und 2), `summe = p` überschreibt statt zu addieren (A3), Zähler
  und Ausgabe gehören in die Schleife (A4), Initialisierung und Veränderung im
  Struktogramm (A5, A6).
- Das Prüfskript rechnet alle Programme nach: Folien 1 und 2 `1`, `2`, `3`,
  `4`; Folie 3 `Summe: 10`; Aufgabe 1 `10`, `7`, `4`, `1`, `Los!` (4
  Durchläufe); Aufgabe 2 alle sieben Durchlaufzahlen; Aufgabe 3 `200 m`, mit
  `meter = 25` `25 m`; Aufgabe 4 `Summe: 465`, `Kleiner als 12: 11`;
  Aufgabe 5 `20`, `15`, `10`, `5`, `0`, `Ende`; Aufgabe 6 `240 Plätze`.
- Das Prüfskript vergleicht zu jedem Paar aus Struktogramm und Code
  Initialisierung, Bedingung, Rumpf, Veränderung und die Anweisungen vor und
  nach der Schleife. In Aufgabe 3 ordnet es „höchstens 8“, „um 25 erhöhen“ und
  „um 1 erhöhen“ den Lücken `<=`, `meter + 25` und `bahn++` zu.
- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf10-prog-for-wiederholung.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), die
  Übergänge zwischen statischen Folien und Aufgaben, erste und letzte Folie
  sowie die Referentenansicht. Keine Lösung ist vor ihrem Klick sichtbar, in
  Aufgabe 6 auch keine Linie des noch verborgenen Struktogramms.
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
  Ohne Playwright das Prüfskript trotzdem ablegen und im Bericht nennen, was
  nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in `../unterricht/wissen/informatik/klasse-10/`
die Präsentation als vorhanden ein und aktualisiere jeweils `stand`:

- `Die for-Wiederholung.md` (Abschnitt Material)
- `Inf10 Programmierung.md`: Abschnitt Wiederholungspräsentationen ergänzen
  und im Abschnitt Code-Wiederholung festhalten, dass die Struktogramm-Ergänzung
  auch für Aufgabe 4 gilt (Entscheidung der Lehrkraft 2026-12-17).

Weitere Dateien in `../unterricht` bleiben unverändert.
