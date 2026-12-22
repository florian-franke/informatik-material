# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 3a und 3b – Bedingte Wiederholung (while) mit Projekt Spielstand

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu Aufgabe 3a
„Bedingte Wiederholung“ und Aufgabe 3b „Projekt Spielstand: Wiederholung mit
while“ des Informatik-10-Themas Programmierung (Java, Online-IDE).

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zu den Informatik-10-Lernmodulen **Programmierung, Aufgabe 3a – Bedingte
Wiederholung** (Reiter 1 bis 4) und **Aufgabe 3b – Projekt Spielstand:
Wiederholung mit while** (Reiter 1, 2 und 4). Grundlage ist das gemeinsame
Sicherungsblatt zu Aufgabe 3a und 3b.

Aufbau wie bei der Wiederholungspräsentation zur bedingten Anweisung: zuerst
drei statische Folien mit Struktogramm, Java-Code und Merksatz zu den Begriffen
**bedingte Wiederholung (while)**, **Endlosschleife** und **Zählvariable**,
danach neun Aufgaben in der üblichen Reihenfolge der Code-Wiederholung, erst
zu 3a, dann zu 3b:

1. Code beschreiben (auch Werte verfolgen)
2. Lücken ergänzen
3. Code selbst schreiben
4. Darstellungswechsel: erst zum Struktogramm den Code schreiben, dann zum Code
   das Struktogramm zeichnen

Bei der **ersten** Beschreibe-Aufgabe und bei der **ersten** Lücken-Aufgabe ist
das passende Struktogramm zusammen mit der Aufgabe sichtbar, genau wie in der
Präsentation zur bedingten Anweisung. Keine Titelfolie, keine Zusatzaufgaben.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - **Hauptvorlage:** `presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/`
     (`PROMPT.md`, `presentation.json`, `README.md`, `layout.css`) mit
     `presentations/scripts/build-inf10-prog-bedingte-anweisung.mjs` und
     `presentations/scripts/test-inf10-prog-bedingte-anweisung.mjs`. Folientyp
     `code-struktogram`, `context.struktogram`, `context.kind: "struktogram"`,
     `solution.kind: "struktogram"` mit `notation: "java"`, Farbkopplung über
     `code.branchLines` und das schrittweise Aufdecken werden von dort
     übernommen und für die Schleife erweitert.
   - `presentations/scripts/struktogram.mjs` (vor allem
     `renderCodeStruktogram` und `codeStruktogramStyles`)
   - für die Ausfülltabelle (Werte verfolgen)
     `presentations/modules/inf10-prog-aufgabe-1-variablen/` und für die
     Spielstand-Aufgaben `presentations/modules/inf10-prog-aufgabe-1-spielstand/`
2. Fachliche Quellen im Nachbarrepository `../unterricht` (nur lesen):
   - Second-Brain-Notizen in `wissen/informatik/klasse-10/`:
     `Inf10 Programmierung.md` (Schema der Code-Wiederholung),
     `Bedingte Wiederholung (while).md` und `Projekt Spielstand.md`
     (Abschnitte zu 3b, typische Fehlvorstellungen)
   - im Ordner
     `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
     - `sicherungsblatt-aufgabe-3-loesungen.tex` (alle fünf Abschnitte; Form,
       Farben und Beschriftung der Schleife im Struktogramm, Makro `\sgWhile`)
     - `aufgabe3.html` (Reiter 1 bis 4 mit Merkkarte „Die bedingte
       Wiederholung“ und den Merksätzen „Endlosschleife“ und „Wie oft läuft eine
       while-Schleife?“)
     - `aufgabe3-spielstand.html` (Reiter 1, 2 und 4 mit den Merksätzen
       „Wiederholen, bis ein Ziel erreicht ist“, „Ausgabe nach der Schleife“ und
       „Vergleichen mit < oder > statt mit !=“)

   Nicht verwenden: `altstand-aufgabe3.html`, die Prompt- und
   Spezifikationsdateien zu Aufgabe 3 und den Python-Ordner
   `2-1-Programmierung-mit-Python` samt `python-aufgabe3-while-prompt.md`.
3. Ablage:
   - Moduldaten:
     `presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Zustandszahl, Bau- und
     Prüfaufruf) und bei Bedarf `layout.css`; diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-3-Bedingte-Wiederholung.html`
   - `solutionReveal: "step-by-step"` und `inlineCode: true`
   - Bauskript `presentations/scripts/build-inf10-prog-bedingte-wiederholung.mjs`
     nach dem Vorbild von `build-inf10-prog-bedingte-anweisung.mjs` (ohne
     Skizzen, aber mit `data-folie` für die Referentenansicht; Titel:
     „Informatik 10 · Programmierung · Aufgabe 3 · Bedingte Wiederholung“)
   - Prüfskript `presentations/scripts/test-inf10-prog-bedingte-wiederholung.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen, auch am
   gemeinsamen Generator. Baue darauf auf. Kein `git stash`, kein
   `git checkout --` und kein `git restore`. Nichts committen.

## Fachliche Festlegungen (nicht verändern)

- **Begriffe der Lernmodule und des Sicherungsblatts:** bedingte Wiederholung,
  while-Schleife, Schleifenbedingung (Datentyp `boolean`, wird **vor** jedem
  Durchlauf geprüft), Schleifenrumpf, Durchlauf, Startwert, Veränderung,
  Endlosschleife, Zählvariable. Merksätze und Formulierungen werden aus den
  Merkkarten und Merksätzen der beiden Lernmodule übernommen, nicht neu
  erfunden.
- **Code** wie in der Online-IDE: Anweisungen ohne Klasse und ohne
  `main`-Methode, Blöcke immer mit geschweiften Klammern, 4 Leerzeichen
  Einrückung, `while (…) {` in einer Zeile, Ausgaben nur mit
  `System.out.println`. Erlaubt sind `x = x + 1;` und `x++;`.
  Nicht vorkommen: `for`, `do … while`, `break`, `while (true)`, `if`, `&&`,
  `||`, `!` (außer `!=` in Aufgabe 6), `+=`, Arrays, `Math`.
- **Neue Bezeichner und Situationen in 3a:** Die Programme aus Aufgabe 3a
  (`i` bis 10, Quadratzahlen mit `zahl`, Halbieren mit `zahl` und `schritte`,
  Countdown, Zweierpotenzen, Quizprogramme) kommen nicht vor.
- **Projekt Spielstand in 3b:** Die Aufgaben 6 bis 8 bleiben im Projekt
  (`spieler1`/`punkte1` = Mia mit 120, `spieler2`/`punkte2` = Ben mit 95,
  `punkte3` = Ali mit 140, Zählvariable `runden`), verwenden aber andere
  Punkte pro Runde und andere Ziele als das Lernmodul (nicht 50 Punkte bis
  1000), wie die Spielstand-Wiederholung zu Aufgabe 1.
- **Struktogramme genau wie in der Präsentation zur bedingten Anweisung**
  (Schrift, Linien, Größen, Anordnung neben dem Code, schrittweises Aufdecken)
  und in derselben Schreibweise: Deklarationen ohne Datentyp und ohne
  Strichpunkt (`geld = 20`), Ausgaben als `gib … aus`
  (`gib "Ziel erreicht" aus`, `gib geld aus`), Zählen als
  `wochen = wochen + 1` (nicht `++`). Das Sicherungsblatt 3 schreibt in die
  Blöcke Java-Anweisungen; diese Schreibweise wird **nicht** übernommen.
- **Schleife im Struktogramm** wie die bedingte Wiederholung in Informatik 7
  (kopfgesteuert, L-Form ohne Fuß): Kopf über die ganze Breite mit
  „wiederhole solange“ (Grotesk) und der Bedingung (Monospace), Text links;
  darunter links ein schmaler Streifen über die ganze Rumpfhöhe, rechts davon
  die Rumpfblöcke untereinander. Kopf und Streifen bilden **eine** Fläche:
  Im Streifen liegt kein waagrechter Strich. Anweisungen vor und nach der Schleife stehen als
  Blöcke über die ganze Breite darüber und darunter. Kein Ablaufdiagramm,
  keine „wiederhole bis“-Form, kein Fuß.
- **Farben** wie im Sicherungsblatt: Kopf und Streifen `#EAF3FA`
  (WhileCondBg), Rumpfblöcke `#E8F5EF` (WhileBodyBg). Im Code tragen die Zeile
  `while (…) {` dieselbe Farbe wie der Kopf und die Rumpfzeilen dieselbe Farbe
  wie die Rumpfblöcke. Farben nur auf den statischen Folien, wie bei der
  bedingten Anweisung; in den Aufgaben bleiben die Struktogramme ungefärbt.

## Einführungsfolien (3, statisch, ohne Nummer)

Alle drei Folien verwenden dasselbe Beispiel (Sparschwein), das sich von Folie
zu Folie verändert. Links steht das Struktogramm, rechts der Java-Code,
darunter ein Merksatz, alles sofort sichtbar, kein Klickschritt (Folientyp
`code-struktogram` wie bei der bedingten Anweisung).

1. **Bedingte Wiederholung (while)**
   ```java
   int geld = 20;              // Startwert
   while (geld < 50) {         // Bedingung
       System.out.println(geld);
       geld = geld + 10;       // verändern
   }
   System.out.println("Ziel erreicht");
   ```
   - Struktogramm: Block `geld = 20`; Schleife „wiederhole solange
     `geld < 50`“ mit Rumpf `gib geld aus` und `geld = geld + 10`; danach Block
     `gib "Ziel erreicht" aus`
   - Unter dem Code eine kurze Ergebniszeile wie im Sicherungsblatt:
     „Ausgabe 20, 30, 40, Ziel erreicht · danach `geld` = 50“
   - Merksatz: „Die Bedingung wird vor jedem Durchlauf geprüft. Ist sie
     `true`, läuft der Schleifenrumpf einmal, danach wird sie erneut geprüft.
     Ist sie `false`, geht es hinter der schließenden Klammer weiter.“
   - Die Kommentare `// Startwert`, `// Bedingung`, `// verändern` stehen wie im
     Sicherungsblatt hinter den Zeilen. Passen sie nicht neben das
     Struktogramm, zuerst Spaltenbreiten anpassen; nur wenn das nicht reicht,
     die Kommentare weglassen und die drei Begriffe in den Merksatz aufnehmen.
2. **Endlosschleife** (mit Auftrag „Begründe, warum es sich hierbei um eine
   Endlosschleife handelt.“; Ergebniszeile und Merksatz erscheinen erst mit je
   einem Weiter-Klick, Struktogramm und Code sind sofort sichtbar)
   ```java
   int geld = 20;
   while (geld < 50) {
       System.out.println(geld);
   }
   System.out.println("Ziel erreicht");
   ```
   - Struktogramm: wie Folie 1, aber der Rumpf enthält nur `gib geld aus`
   - Ergebniszeile (Begründung): „Im Rumpf ändert sich `geld` nie.
     `geld < 50` bleibt `20 < 50`, also `true`: Der Rumpf läuft immer wieder,
     Ausgabe 20, 20, 20, …“
   - Merksatz (aus Reiter 2): „Im Schleifenrumpf muss sich eine Variable der
     Bedingung so ändern, dass die Bedingung irgendwann `false` wird. Sonst
     entsteht eine Endlosschleife.“
3. **Zählvariable**
   ```java
   int geld = 20;
   int wochen = 0;
   while (geld < 50) {
       geld = geld + 10;
       wochen++;
   }
   System.out.println(wochen + " Wochen");
   ```
   - Struktogramm: Blöcke `geld = 20` und `wochen = 0`; Schleife „wiederhole
     solange `geld < 50`“ mit Rumpf `geld = geld + 10` und
     `wochen = wochen + 1`; danach Block `gib wochen + " Wochen" aus`
   - Ergebniszeile: „Ausgabe 3 Wochen“
   - Merksatz: „Eine Zählvariable startet bei 0 und wird in jedem Durchlauf um
     1 erhöht. Nach der Schleife steht in ihr die Anzahl der Durchläufe. Ist die
     Bedingung schon am Anfang `false`, läuft der Rumpf kein einziges Mal.“

## Aufgaben (9)

### Teil 3a

1. **1 · Programm beschreiben** (Reiter 1, mit Struktogramm)
   - Frage: „Beschreibe, wie das Programm abläuft, was es ausgibt und welchen
     Wert `stufe` nach der Schleife hat.“
   - Kontext: Java-Code mit Zeilennummern, daneben sofort sichtbar das
     Struktogramm (Block `stufe = 2`; Schleife „wiederhole solange
     `stufe <= 8`“ mit Rumpf `gib stufe aus` und `stufe = stufe + 2`; danach
     Block `gib "Oben!" aus`)
     ```java
     int stufe = 2;
     while (stufe <= 8) {
         System.out.println(stufe);
         stufe = stufe + 2;
     }
     System.out.println("Oben!");
     ```
   - Lösung (`bullets`, je ein Klick, besprochene Zeile wird markiert):
     - „Zeile 1: `stufe` startet mit dem Wert 2.“ (Zeile 1)
     - „Zeile 2: Vor jedem Durchlauf wird `stufe <= 8` geprüft.“ (Zeile 2)
     - „Zeile 4: Der Rumpf gibt `stufe` aus und erhöht sie danach um 2.“
       (Zeile 4)
     - „Ausgabe: `2`, `4`, `6`, `8`, danach `Oben!`.“ (ohne Markierung)
     - „Zeile 6: Bei `stufe = 10` ergibt `10 <= 8` `false`, es geht hinter der
       Schleife weiter. Nach der Schleife ist `stufe` 10, nicht 8.“ (Zeile 6)

2. **2 · Ausgabe beschreiben** (Merksatz Reiter 2, ohne Struktogramm)
   - Frage: „Beschreibe, was beim Start des Programms passiert, und begründe
     es.“
   - Kontext (Java-Code mit Zeilennummern, der Strichpunkt ist **nicht**
     markiert; Titel und Frage verraten die Falle nicht):
     ```java
     int karten = 0;
     while (karten < 5); {
         karten = karten + 1;
     }
     System.out.println(karten);
     ```
   - Lösung (`bullets`, je ein Klick):
     - „Das Programm gibt nichts aus und hört nicht von selbst auf.“
     - „Zeile 2: Der Strichpunkt ist ein leerer Rumpf. Wiederholt wird nur
       diese leere Anweisung.“ (Zeile 2)
     - „Zeile 3: Der Block gehört nicht mehr zur Schleife. `karten` bleibt 0,
       `0 < 5` bleibt `true`: Endlosschleife.“ (Zeile 3)
     - „Richtig ist `while (karten < 5) {`. Dann erscheint `5`.“

3. **3 · Werte verfolgen** (Reiter 3a bis 3c, Ausfülltabelle)
   - Lead: „In jeder Runde eines Turniers kommt nur ein Drittel der Teams
     weiter.“
   - Frage: „Ergänze die Tabelle mit den Werten in dem Moment, in dem die
     Bedingung geprüft wird.“
   - Kontext: Java-Code mit Zeilennummern links, rechts die Tabelle mit den
     Spalten „Prüfung“, `teams`, `spieltage`, `teams > 5`; die erste Zeile ist
     vorgegeben
     ```java
     int teams = 80;
     int spieltage = 0;
     while (teams > 5) {
         teams = teams / 3;
         spieltage++;
     }
     System.out.println(spieltage + " Spieltage");
     ```
     | Prüfung | `teams` | `spieltage` | `teams > 5` |
     |---|---|---|---|
     | 1 | 80 | 0 | `true` |
     | 2 | [26] | [1] | [`true`] |
     | 3 | [8] | [2] | [`true`] |
     | 4 | [2] | [3] | [`false`] |
   - Lösung (`table-fill` mit `revealByRow`, je Zeile ein Klick), danach Note:
     „Ausgabe: `3 Spieltage`. `80 / 3` ergibt 26, weil bei ganzen Zahlen die
     Nachkommastellen wegfallen. Mit `teams = 4` ist `4 > 5` sofort `false`:
     Der Rumpf läuft keinmal, Ausgabe `0 Spieltage`.“

4. **4 · Lücken ergänzen** (mit Struktogramm)
   - Lead: „In einer Flasche sind 1000 ml Wasser. Ein Glas fasst 200 ml.“
   - Frage: „Ergänze die Lücken so, dass der Code zum Struktogramm passt.“
   - Kontext: Lückencode, daneben sofort sichtbar das vollständige Struktogramm
     (Lücken als `[…]`, vier Stück)
     ```text
     [int] wasser = 1000;
     [while] (wasser [>=] 200) {
         System.out.println("Glas füllen");
         wasser = [wasser - 200];
     }
     System.out.println("Rest: " + wasser);
     ```
   - Im Struktogramm stehen Bedingung und Veränderung **hier in Worten**, damit
     es die Lücken nicht vorwegnimmt: Block `wasser = 1000`; Schleife
     „wiederhole solange wasser mindestens 200“ mit Rumpf
     `gib "Glas füllen" aus` und „wasser um 200 verringern“; danach Block
     `gib "Rest: " + wasser aus`.
   - Lösung (`code-fill`): vier Lücken einzeln in Leserichtung, danach Note:
     „Ausgabe: fünfmal `Glas füllen`, danach `Rest: 0`. Mit `>` statt `>=`
     bliebe das letzte Glas leer: viermal `Glas füllen`, `Rest: 200`.“

5. **5 · Zahl halbieren** (Reiter 4, Code selbst schreiben; Zahlen für
   Kopfrechnen)
   - Frage: „Schreibe ein Programm, das mit einer while-Schleife die Zahl 64
     immer wieder halbiert und dabei 64, 32, 16, 8, 4, 2 ausgibt, je eine Zahl
     pro Zeile.“
   - Lösung (Java-Code, jede Zeile ein Klick):
     ```java
     int zahl = 64;
     while (zahl >= 2) {
         System.out.println(zahl);
         zahl = zahl / 2;
     }
     ```
   - Note: „Gleichwertig: `zahl > 1`. Die Bedingung prüft die Zahl selbst.
     Steht die Halbierung vor der Ausgabe, beginnt die Ausgabe bei 32 und endet
     bei 1.“

### Teil 3b: Projekt Spielstand

6. **6 · Spielstand: Ablauf beschreiben** (Reiter 4, Abbruch mit `!=`)
   - Lead: „Ali startet mit 140 Punkten und bekommt pro Runde 30 Punkte.“
   - Frage: „Beschreibe, was das Programm bei Ausführung macht.“
   - Kontext (Java-Code mit Zeilennummern, nichts markiert):
     ```java
     int punkte3 = 140;
     int runden = 0;
     while (punkte3 != 600) {
         punkte3 = punkte3 + 30;
         runden++;
     }
     System.out.println(runden + " Runden");
     ```
   - Lösung (`bullets`, je ein Klick):
     - „Das Programm gibt nichts aus und hört nicht von selbst auf.“
     - „Zeile 4: `punkte3` wächst in 30er-Schritten: 140, 170, …, 590, 620.
       Genau 600 kommt nie vor.“ (Zeile 4)
     - „Zeile 3: `punkte3 != 600` bleibt deshalb bei jeder Prüfung `true`:
       Endlosschleife.“ (Zeile 3)
     - „Richtig ist `while (punkte3 < 600) {`. Dann erscheint `16 Runden`.
       Vergleiche lieber mit `<` oder `>` als mit `!=`.“

7. **7 · Spielstand: Lücken ergänzen** (Reiter 1 und 2, ohne Struktogramm)
   - Lead: „Ben startet mit 95 Punkten und bekommt pro Runde 40 Punkte. Die
     Schleife soll laufen, bis er mindestens 500 Punkte hat, und dabei die
     Runden zählen.“
   - Frage: „Ergänze die Lücken so, dass das Programm die Runden zählt und
     danach das Ergebnis mit den Variablen ausgibt.“
   - Kontext (Lückencode, fünf Lücken):
     ```text
     String spieler2 = "Ben";
     int punkte2 = 95;
     int runden = 0;
     [while] (punkte2 [<] 500) {
         punkte2 = [punkte2 + 40];
         [runden++];
     }
     System.out.println(spieler2 + " braucht " + [runden] + " Runden und hat " + punkte2 + " Punkte.");
     ```
   - Lösung (`code-fill`): Lücken einzeln in Leserichtung, danach Note:
     „Ausgabe: `Ben braucht 11 Runden und hat 535 Punkte.` Der Auftrag sagt,
     wann Schluss ist (mindestens 500), die Bedingung, wann es weitergeht
     (weniger als 500). Gleichwertig: `runden = runden + 1;`, die beiden
     Rumpfzeilen in umgekehrter Reihenfolge.“
   - Die lange Ausgabezeile muss ohne Umbruch lesbar bleiben (Schriftgröße
     oder Folienbreite per `layout.css` anpassen, wie bei der langen Zeile in
     Aufgabe 2 der bedingten Anweisung).

### Darstellungswechsel

8. **8 · Vom Struktogramm zum Code** (Spielstand, Ausgabe im Rumpf)
   - Lead: „Mia hat schon 1020 Punkte. Im Bonuslevel bekommt sie 100 Punkte
     pro Runde, bis sie mindestens 1300 Punkte hat.“
   - Frage: „Schreibe den Java-Code zum Struktogramm.“
   - Kontext: nur das Struktogramm, sofort sichtbar: Block `punkte1 = 1020`;
     Schleife „wiederhole solange `punkte1 < 1300`“ mit Rumpf
     `punkte1 = punkte1 + 100` und `gib punkte1 aus`; danach Block
     `gib "Ziel erreicht" aus`
   - Lösung (Java-Code neben dem Struktogramm, jede Zeile ein Klick):
     ```java
     int punkte1 = 1020;
     while (punkte1 < 1300) {
         punkte1 = punkte1 + 100;
         System.out.println(punkte1);
     }
     System.out.println("Ziel erreicht");
     ```
   - Note: „Ausgabe: `1120`, `1220`, `1320`, `Ziel erreicht`. Was im Rumpf steht,
     läuft in jedem Durchlauf; was nach der Schleife steht, genau einmal.“

9. **9 · Vom Code zum Struktogramm**
   - Lead: „Die Zahl der Bakterien in einer Probe verdoppelt sich alle 20
     Minuten.“
   - Frage: „Zeichne das Struktogramm zum Java-Code.“
   - Kontext (Java-Code, bleibt während der Lösung sichtbar):
     ```java
     int bakterien = 10;
     int minuten = 0;
     while (bakterien < 300) {
         bakterien = bakterien * 2;
         minuten = minuten + 20;
     }
     System.out.println(minuten + " Minuten");
     ```
   - Lösung: Struktogramm in sechs Klicks in der Reihenfolge des Zeichnens:
     (1) `bakterien = 10`, (2) `minuten = 0`, (3) Schleifenkopf
     „wiederhole solange `bakterien < 300`“ **zusammen mit dem Streifen**,
     (4) `bakterien = bakterien * 2`, (5) `minuten = minuten + 20`,
     (6) `gib minuten + " Minuten" aus`. Noch nicht aufgedeckte Teile halten
     ihren Platz frei, nichts verschiebt sich; auch ihre Linien sind vorher
     unsichtbar.
   - Note: „Ausgabe: `100 Minuten`. Die Ausgabe steht unter der Schleife, nicht
     im Rumpf.“

Insgesamt 12 Folien: 3 Begriffsfolien (Folie 2 mit zwei Klicks), danach die
neun Aufgaben. Ermittle die Zustandszahl aus den tatsächlichen Einblendschritten,
nenne sie im README und lass das Prüfskript sie genau prüfen. Die Aufgabentitel
zählen von 1 bis 9, die Einführungsfolien tragen keine Nummer. Alle
Arbeitsaufträge sind vollständige deutsche Sätze mit Operator.

## Generator

Vorhanden und wiederzuverwenden (aus der Präsentation zur bedingten
Anweisung): Folientyp `code-struktogram` mit `code.branchLines`,
`context.kind: "code"` mit `lineNumbers`, `highlightLine` und
`context.struktogram`, `context.kind: "struktogram"`, `solution.kind:
"bullets"`, `"code"`, `"code-fill"`, `"table-fill"` (mit `codeColumns`,
`revealByRow`) und `"struktogram"` mit `notation: "java"`. Je Zeile ist nur
**ein** Stichpunkt mit `highlightLine` möglich; die Angabe ist nullbasiert.
Erweitere gezielt und nur optional:

- **`renderCodeStruktogram` in `struktogram.mjs`:** neuer Knoten für die
  kopfgesteuerte Schleife, etwa `{ "while": "geld < 50", "body": [ … ] }`, in
  der oben festgelegten L-Form. Er darf überall stehen, wo heute eine
  Anweisung stehen kann (vor und nach anderen Blöcken; Schachtelung mit
  bedingten Anweisungen muss nicht unterstützt werden, darf aber nicht
  stillschweigend falsch zeichnen: sonst Fehler werfen). Beim schrittweisen
  Aufdecken (`firstStep`) erscheinen Kopf und Streifen in **einem** Schritt,
  danach jeder Rumpfblock einzeln. Mit `branchColors` erhalten Kopf und Streifen
  die Kopffarbe, Rumpfblöcke die Rumpffarbe. Die bisherigen Knoten und ihre
  Ausgabe bleiben unverändert.
- **Farbkopplung im Code der statischen Folien:** `code.branchLines` um zwei
  optionale Schlüssel für die Kopfzeile und die Rumpfzeilen der Schleife
  erweitern (Namen frei wählen, im Manifest beschreiben).
- **Java-Hervorhebung:** `while` als Schlüsselwort; Kommentare `// …` gedämpft,
  falls noch nicht vorhanden.
- **Ergebniszeile** auf `code-struktogram`-Folien (optional, etwa `result`),
  falls der Folientyp sie noch nicht kennt.
- **Ausfülltabelle mit Code daneben** (Aufgabe 3), falls `table-fill` noch
  keinen Code-Kontext neben der Tabelle zeigen kann: optional, etwa
  `context.code` mit `lineNumbers`.

Ohne die neuen Merkmale bleibt die Ausgabe unverändert: Erzeuge alle
vorhandenen Präsentationen, die `build-html-presentation.mjs` oder
`struktogram.mjs` nutzen (auch Informatik 7 und die Präsentation zur bedingten
Anweisung), vor und nach der Änderung in einen Prüfordner unter `tmp/` und
vergleiche sie byteweise. Ergänze neue Felder in
`presentations/MANIFEST-PRAESENTATION.md` und kurz in
`manifest-wiederholungs-praesentationen.md` (Absatz zu Struktogrammen).

## Darstellung

- Aufgaben 1 und 4: Code links, Struktogramm rechts auf gleicher Höhe, Lösung
  beziehungsweise Note darunter über die ganze Breite, wie Aufgaben 1 und 3 der
  bedingten Anweisung. Nichts davon verdeckt Code oder Struktogramm.
- Aufgabe 3: Code links, Tabelle rechts, Note darunter.
- Aufgaben 8 und 9: Ausgangsdarstellung links, Lösung rechts.
- Der Streifen der Schleife ist schmal (wie in Informatik 7, deutlich schmaler als im
  Sicherungsblatt), die Rumpfblöcke sind gleich hoch, der Kopf ist so hoch,
  dass „wiederhole solange“ und die Bedingung in einer Zeile stehen.
- Der Text in Struktogrammen und Code ist mindestens 20 px groß (Grundfläche
  1280 × 720). Ausgabetexte werden nicht mitten im Wort umgebrochen. Reicht der
  Platz nicht, zuerst Abstände und Spaltenbreiten anpassen, nicht den Text
  kürzen.
- Einrückungen im Code bleiben in Kontext, Lückencode und Lösung erhalten.

## Abgleich und Prüfung

- Merksätze, Begriffe und Ergebnisse stimmen mit der Merkkarte und den
  Merksätzen der Lernmodule 3a und 3b und mit dem Sicherungsblatt überein.
  Abgedeckte Fehlvorstellungen (im README nennen): Zählvariable hat nach der
  Schleife den letzten ausgegebenen Wert (A1), Strichpunkt nach `while (…)`
  (A2), Rumpf läuft mindestens einmal (A3), Ganzzahldivision (A3), `>` statt
  `>=` am Grenzwert (A4), Veränderung vor der Ausgabe (A5), mit `!=` endet die
  Schleife sicher (A6), „bis 500“ heißt `<= 500` (A7), Ausgabe im Rumpf statt
  nach der Schleife (A8, A9), Endlosschleife ohne Veränderung (Folie 2).
- Das Prüfskript rechnet alle Programme nach (Schleifen mit Abbruch nach
  höchstens 1000 Durchläufen als „endlos“ werten): Folie 1 `20`, `30`, `40`,
  `Ziel erreicht`; Folie 2 endlos; Folie 3 `3 Wochen`; Aufgabe 1 `2`, `4`,
  `6`, `8`, `Oben!` und `stufe` = 10; Aufgabe 2 endlos, korrigiert `5`;
  Aufgabe 3 alle Tabellenzeilen und `3 Spieltage`, mit `teams = 4`
  `0 Spieltage`; Aufgabe 4 fünfmal `Glas füllen` und `Rest: 0`, mit `>`
  `Rest: 200`; Aufgabe 5 genau 64, 32, 16, 8, 4, 2; Aufgabe 6
  endlos, korrigiert `16 Runden`; Aufgabe 7 `Ben braucht 11 Runden und hat
  535 Punkte.`; Aufgabe 8 `1120`, `1220`, `1320`, `Ziel erreicht`; Aufgabe 9
  `100 Minuten`.
- Das Prüfskript vergleicht zu jedem Paar aus Struktogramm und Code
  Startwerte, Schleifenbedingung, Rumpf, Reihenfolge und die Anweisungen nach
  der Schleife. In Aufgabe 4 ordnet es die Wörter „mindestens 200“ und „um 200
  verringern“ den Lücken `>=` und `wasser - 200` zu.
- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf10-prog-bedingte-wiederholung.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), die
  Übergänge zwischen statischen Folien und Aufgaben, erste und letzte Folie
  sowie die Referentenansicht. Keine Lösung ist vor ihrem Klick sichtbar, in
  Aufgabe 9 auch keine Linie des noch verborgenen Struktogramms (auch nicht
  der Streifen vor Schritt 3).
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
  Ohne Playwright das Prüfskript trotzdem ablegen und im Bericht nennen, was
  nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in `../unterricht/wissen/informatik/klasse-10/`
die Präsentation als vorhanden ein und aktualisiere jeweils `stand`:

- `Bedingte Wiederholung (while).md` (Abschnitt Material)
- `Projekt Spielstand.md` (Abschnitt Material, Hinweis auf die Aufgaben 6 bis 8)
- `Inf10 Programmierung.md`: Abschnitt Wiederholungspräsentationen ergänzen
  und im Abschnitt Code-Wiederholung den Satz „Ob die Struktogramm-Ergänzung
  auch für Aufgabe 3 und 4 gilt: _noch nicht entschieden_“ ersetzen durch:
  Für Aufgabe 3 gilt sie (Entscheidung der Lehrkraft 2026-12-15); für
  Aufgabe 4 noch nicht entschieden.

Weitere Dateien in `../unterricht` bleiben unverändert.
