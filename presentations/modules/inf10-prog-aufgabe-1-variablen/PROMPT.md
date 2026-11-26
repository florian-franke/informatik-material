# Prompt: Wiederholungspräsentation Inf10 Programmierung Aufgabe 1 – Variablen und Datentypen

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu Aufgabe 1 des
Informatik-10-Themas Programmierung (Java, Online-IDE) und ihrem
Sicherungsblatt.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zum Informatik-10-Lernmodul **Programmierung, Aufgabe 1 – Variablen und
Datentypen** und dem zugehörigen Sicherungsblatt. Die Präsentation wiederholt
die Fachbegriffe Deklaration, Initialisierung und Wertzuweisung, das Verfolgen
von Werten (Schreibtischlauf), typische Fehler, das Zusammensetzen von Texten
mit `+` und das Schreiben eigener Anweisungen. Fünf Fragen, ohne Titelfolie,
Merksatzfolie oder Zusatzaufgaben.

Alle Aufgaben verwenden **neue Bezeichner und neue Situationen**, damit die
Klasse das Gelernte überträgt und nicht die Lösungen aus dem Lernmodul
wiedererkennt. Die Bezeichner `a`, `b`, `sum`, `summe`, `name`, `text`,
`punkte`, `spieler1` … und `r`, `t`, `m1` aus dem Lernmodul kommen nicht vor.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - die Vorlagen `presentations/modules/inf9-aufgabe-6-group-by/`
     (`presentation.json`, `README.md`, `PROMPT.md`, gegebenenfalls `layout.css`)
     mit dem Bauskript `presentations/scripts/build-inf9-group-by.mjs` und
     `presentations/modules/inf10-aufgabe-10-1zu1-beziehungen/` mit dem
     Prüfskript `presentations/scripts/test-inf10-1zu1-beziehungen.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht`, Ordner
   `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
   - `aufgabe1.html` und `aufgabe1-spezifikation.md` (Merkkarte Reiter 1,
     Fehlerursachen Reiter 2, Merksatz Reiter 4, Abschlussquiz)
   - `sicherungsblatt-aufgabe-1-loesungen.tex` (Becher-Bild, Tabelle der
     drei Formen, Merksätze)
   - `musterloesung-aufgabe-1-und-2.tex`
   Nicht verwenden: `altstand-aufgabe1.html`, `aufgabe1-spezifikation-becher.md`
   und den Python-Ordner `2-1-Programmierung-mit-Python`.
3. Ablage:
   - Moduldaten: `presentations/modules/inf10-prog-aufgabe-1-variablen/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Bau- und Prüfaufruf);
     diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-1-Variablen-und-Datentypen.html`
     (Ordner bei Bedarf anlegen)
   - `solutionReveal: "step-by-step"`
   - Bauskript: `presentations/scripts/build-inf10-prog-variablen.mjs` analog zu
     `build-inf9-group-by.mjs` (Titel:
     „Informatik 10 · Programmierung · Aufgabe 1 · Variablen und Datentypen“)
   - Prüfskript: `presentations/scripts/test-inf10-prog-variablen.mjs` analog zu
     `test-inf10-1zu1-beziehungen.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator
   (`build-html-presentation.mjs`, aufgerufen vom Bauskript). Korrigiere nie
   nur die erzeugte HTML-Datei.

## Fachliche Festlegungen (aus Lernmodul und Sicherungsblatt, nicht verändern)

- Begriffe wie im Sicherungsblatt: **Deklaration** (Datentyp und Bezeichner
  festlegen, ein leerer Becher wird aufgestellt), **Initialisierung** (die
  erste Wertzuweisung, der Becher bekommt seinen ersten Wert),
  **Wertzuweisung** (ein neuer Wert überschreibt den alten). Deklaration und
  Initialisierung können in einer Zeile stehen: `int a = 12;`.
- Datentypen nur `int`, `double` (Kommazahl mit Punkt), `String` (Text in
  Anführungszeichen) und `boolean` (`true`/`false`).
- Die drei Fehlerursachen heißen wie im Lernmodul: „Der Wert passt nicht zum
  Datentyp der Variablen.“, „Die Variable wurde nicht deklariert.“, „Die
  Variable hat beim Lesen noch keinen Wert.“
- Merksatz Reiter 4: Das `=` ist keine Gleichung, sondern ein Befehl: Berechne
  rechts mit dem alten Wert und speichere links. `x++;` ist die Kurzform von
  `x = x + 1;`. Steht bei `+` ein Text, hängt Java die Werte aneinander.
- Code wie in der Online-IDE: Anweisungen direkt untereinander, ohne Klasse und
  ohne `main`-Methode, ohne Einrückung. Kein `if`, keine Schleifen, kein `--`,
  keine Casts, kein `char`. Die Ganzzahldivision ist nicht Teil dieser
  Wiederholung.

## Folienfolge (5 Aufgaben)

1. **1 · Fachbegriffe zuordnen**
   - Lead: „Die Codeblöcke stehen in dieser Reihenfolge in einem Programm.“
   - Frage: „Ordne jedem Codeblock den passenden Fachbegriff zu: Deklaration,
     Initialisierung, Wertzuweisung oder Deklaration und Initialisierung in
     einer Zeile.“
   - Kontext (Ausfülltabelle, Spalten „Codeblock“ und „Fachbegriff“; Code in
     Monospace, die Fachbegriffe sind zunächst leer):

     | Codeblock | Fachbegriff |
     |---|---|
     | `int leben;` | Deklaration |
     | `leben = 3;` | Initialisierung |
     | `String level = "Wald";` | Deklaration und Initialisierung |
     | `leben = leben - 1;` | Wertzuweisung |
     | `level = "Höhle";` | Wertzuweisung |

   - Lösung: die Fachbegriffe einzeln von oben nach unten, danach als Note:
     „`leben = 3;` ist die Initialisierung, weil `leben` vorher noch keinen
     Wert hatte. Die späteren Zuweisungen überschreiben den alten Wert.“

2. **2 · Schreibtischlauf**
   - Frage: „Ergänze die Tabelle mit den Werten von `muenzen` und `bonus`
     nach jeder Zeile.“
   - Kontext (Ausfülltabelle; „–“ bedeutet: Die Variable gibt es noch nicht.
     Zeile 1 ist vorgegeben, alle übrigen Werte sind Lücken):

     | Zeile | Anweisung | `muenzen` | `bonus` |
     |---|---|---|---|
     | 1 | `int muenzen = 5;` | 5 | – |
     | 2 | `int bonus = 3;` | 5 | 3 |
     | 3 | `muenzen = muenzen + bonus;` | 8 | 3 |
     | 4 | `bonus = muenzen * 2;` | 8 | 16 |
     | 5 | `muenzen++;` | 9 | 16 |

   - Lösung: Werte zeilenweise einzeln (eine Zeile pro Klick), danach Note:
     „In Zeile 4 wird mit dem neuen Wert 8 gerechnet, nicht mit dem Startwert
     5. Rechts vom `=` steht immer der aktuelle Wert.“

3. **3 · Fehler finden**
   - Lead: „Das Programm soll die Teilnehmerzahl einer Klassenfahrt
     berechnen.“
   - Frage: „Gib für jeden der drei Fehler die Zeile und die Ursache an und
     korrigiere ihn.“
   - Kontext (Java-Code mit Zeilennummern; die fehlerhaften Zeilen werden
     **nicht** markiert):
     ```java
     String ziel;
     int schueler = 28;
     int lehrkraefte = 2;
     double preis = "12,50";
     boolean busGebucht = true;
     personen = schueler + lehrkraefte;
     System.out.println("Fahrt nach " + ziel);
     ```
   - Lösung (`bullets`, je ein Klick; betroffene Zeile wird beim jeweiligen
     Schritt markiert, falls der Generator das unterstützt):
     - „Zeile 4: Der Wert passt nicht zum Datentyp. `"12,50"` ist ein Text;
       Kommazahlen stehen ohne Anführungszeichen und mit Punkt:
       `double preis = 12.5;`“
     - „Zeile 6: `personen` wurde nicht deklariert:
       `int personen = schueler + lehrkraefte;`“
     - „Zeile 7: `ziel` hat beim Lesen noch keinen Wert. Korrektur zum
       Beispiel in Zeile 1: `String ziel = "Berlin";`“

4. **4 · Texte zusammensetzen**
   - Frage: „Beschreibe, welche Ausgabe das Programm erzeugt und wie der Text
     in `meldung` entsteht.“
   - Kontext (Java-Code mit Zeilennummern):
     ```java
     String held = "Kira";
     int level = 3;
     String meldung = held + " erreicht Level " + level;
     meldung = meldung + "!";
     System.out.println(meldung);
     ```
   - Lösung (`bullets`, je ein Klick):
     - „Ausgabe: `Kira erreicht Level 3!`“
     - „Steht bei `+` ein Text, hängt Java die Werte aneinander. Die Zahl
       `level` wird dabei als Text angehängt.“
     - „Die Leerzeichen stehen innerhalb der Anführungszeichen, sonst kleben
       die Wörter aneinander.“
     - „Zeile 4 bildet einen neuen Wert aus dem alten: An den bisherigen Text
       wird `!` angehängt.“

5. **5 · Anweisungen selbst schreiben**
   - Frage: „Schreibe Anweisungen, die den Namen `Bello` und das Alter 4 eines
     Hundes in passenden Variablen speichern, das Alter um 1 erhöhen und den
     Satz `Bello ist jetzt 5 Jahre alt.` ausgeben.“
   - Lösung (Java-Code, jede Zeile ein Klick):
     ```java
     String hund = "Bello";
     int alter = 4;
     alter++;
     String satz = hund + " ist jetzt " + alter + " Jahre alt.";
     System.out.println(satz);
     ```
   - Note: „Andere Bezeichner sind möglich. Statt `alter++;` ist auch
     `alter = alter + 1;` richtig, und der Satz darf direkt in
     `System.out.println(…)` zusammengesetzt werden.“

Alle Aufgaben sind vollständige deutsche Sätze mit Operator (Ordne zu,
Ergänze, Gib an, Beschreibe, Schreibe). Kein `Deute`. Einleitungstexte
verraten die Lösung nicht. Kurztitel ohne Nummernpräfix, falls die Vorlage
die Nummer bereits anzeigt.

## Generator

Prüfe zuerst, welche Darstellungen der Generator schon hat
(`context.kind: "fill-table"` mit `solution.kind: "table-fill"`,
`context.kind: "sql"`, `solution.kind: "sql"`, `solution.kind: "bullets"`).
Fehlt eine Java-Darstellung, erweitere den Generator gezielt und nur optional:

- `context.kind: "code"` und `solution.kind: "code"` mit `language: "java"`,
  `lines`, optional `lineNumbers: true` und `highlightLines` (wie bei `sql`).
  Hervorhebung nur für die vorkommenden Elemente: Datentypen `int`, `double`,
  `String`, `boolean`, die Werte `true`/`false`, Texte in Anführungszeichen,
  Zahlen und `System.out.println`. Bei `solution.kind: "code"` erscheint jede
  Zeile in einem eigenen Klick, danach optional `note`.
- Für Ausfülltabellen mit Code (Aufgaben 1 und 2) ein optionales Merkmal, das
  einzelne Spalten in Monospace setzt, zum Beispiel `codeColumns: [0]`, falls
  dies noch nicht möglich ist. `firstColumnWidth` regelt die Breite wie bei SQL.
- Optional: Bei `solution.kind: "bullets"` mit Code-Kontext darf jeder
  Stichpunkt eine Zeile markieren (`highlightLine` je Stichpunkt), damit in
  Aufgabe 3 die besprochene Fehlerzeile sichtbar wird.

Ergänze neue Felder in `presentations/MANIFEST-PRAESENTATION.md` und im
Manifest für Wiederholungspräsentationen. Erzeuge mindestens eine bestehende
SQL-Präsentation (zum Beispiel `build-inf9-group-by.mjs`) vor und nach der
Änderung und belege, dass ihre Ausgabe unverändert bleibt.

## Abgleich vor der Ausgabe

- Alle Begriffe, Fehlerursachen und Merksätze stimmen wörtlich mit Lernmodul
  und Sicherungsblatt überein.
- Jedes Programm ist gültiger Code für die Online-IDE; die beabsichtigten
  Fehler in Aufgabe 3 sind genau die drei genannten, alle übrigen Zeilen sind
  fehlerfrei. Werte im Schreibtischlauf und die Ausgaben in Aufgabe 4 und 5
  sind nachgerechnet (am besten im Einzelschrittmodus der Online-IDE).
- Kein Bezeichner aus dem Lernmodul wird wiederverwendet.
- Die `README.md` nennt Quellen, Folienfolge, Bauaufruf und Prüfung.

## Prüfung

- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf10-prog-variablen.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), erste und
  letzte Aufgabe, Referentenansicht; jede Lösung vor dem Klick verborgen.
- Die Ausfülltabelle in Aufgabe 2 und die längste Lösung (Aufgabe 3 bzw. 5
  inklusive Note) passen bei 1280 × 720 sowie einer kleineren und einer
  größeren Fenstergröße vollständig auf die Folie; keine abgeschnittenen
  Texte, keine Überlappung von Frage, Code und Lösung.
- Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
  Ohne Playwright das Prüfskript trotzdem ablegen.
