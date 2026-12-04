# Prompt: Erklärpräsentation Inf10 Programmierung Aufgabe 2 – Maximum von drei Zahlen (Reiter 4)

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt eine Erklärpräsentation zu Reiter 4a von Aufgabe 2 des
Informatik-10-Themas Programmierung (Java, Online-IDE).

---

Erstelle im Repository `informatik-material` eine HTML-Präsentation, die den
Code zur Ermittlung der **größten von drei Zahlen** Schritt für Schritt erklärt
und **live zusammenbaut**. Anlass: Den Schülerinnen und Schülern fällt Reiter 4a
„Die größte von drei Zahlen“ schwer, vor allem das Setzen der geschweiften
Klammern und die Verschachtelung.

Vier Folien in dieser Reihenfolge, ohne Titelfolie und ohne Zusatzaufgaben:

1. die drei Bedingungen formulieren
2. das Gerüst aus `if`, `else if` und `else` bauen, jedes Klammerpaar eindeutig
   markiert
3. die Verschachtelung korrekt eingerückt einbauen
4. die Alternative mit VerUNDung (`&&`) zeigen

## Verbindliche Vorgaben

1. Lies vor der Arbeit:
   - `presentations/MANIFEST-PRAESENTATION.md` vollständig
   - aus `manifest-wiederholungs-praesentationen.md` die Abschnitte „Klickfolge“
     und „Umsetzung und Prüfung“. Dies ist eine Erklärpräsentation; das
     Frage-Lösung-Schema gilt hier nicht.
   - als technische Vorlage `presentations/modules/inf10-verbund-einfuehrung/`
     mit `presentations/scripts/build-verbund-einfuehrung.mjs` und
     `presentations/scripts/test-verbund-einfuehrung.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht` (nur lesen):
   - `wissen/informatik/klasse-10/Bedingte Anweisung.md`
   - im Ordner
     `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`:
     `aufgabe2.html` (Reiter 4 mit den Hilfen 1 bis 3 zu 4a, Merksatz
     „Verschachtelung“, Musterlösung 4a) und
     `sicherungsblatt-aufgabe-2-loesungen.tex` (Abschnitt 5)
3. Ablage:
   - `presentations/modules/inf10-prog-maximum-drei-zahlen/` mit
     `presentation.json` und `README.md` (Inhalt, Quellen, Folienfolge, Bau- und
     Prüfaufruf); diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `inf10/2-Programmierung/2-Bedingte-Anweisung/Inf10-Lernmodul-2-Maximum-von-drei-Zahlen.html`
   - Bauskript `presentations/scripts/build-inf10-prog-maximum-drei-zahlen.mjs`
   - Prüfskript `presentations/scripts/test-inf10-prog-maximum-drei-zahlen.mjs`
   - kurzer Eintrag in `presentations/README.md`
4. Schreibe einen **eigenen Generator** nach dem Vorbild der
   Verbund-Einführung. `build-html-presentation.mjs`, `struktogram.mjs` und die
   Verbund-Skripte bleiben unverändert. Korrigiere nie nur die erzeugte
   HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen. Kein
   `git stash`, kein `git checkout --`, kein `git restore`. Nichts committen.

## Fachliche Festlegungen (nicht verändern)

- **Werte wie in der Online-IDE:** `a = 12`, `b = 47`, `c = 18`. Sie stehen auf
  jeder Folie als schmale Zeile über dem Inhalt. Deklarationen und die Zeile
  `System.out.print("Die größte Zahl ist: ");` werden nicht mitgebaut.
- **Genau drei Bedingungen:** `a > b`, `a > c`, `b > c`.
- **Code** wie in der Online-IDE: ohne Klasse und `main`-Methode, jeder Zweig
  mit geschweiften Klammern, 4 Leerzeichen je Stufe, `} else if (…) {` und
  `} else {` jeweils in einer Zeile.
- **Begriffe des Lernmoduls:** Bedingung, `true`/`false`, if-Teil, else-Teil,
  Zweig, Verschachtelung. Neu ist nur „VerUNDung (`&&`)“ auf Folie 4.
- Keine Merkvariable `max` (Reiter 4b), kein `||`, `!`, `Math.max`, `switch`.
- Auf Folie 4 bleibt die zweite Bedingung `b > c`. Die naheliegende Fassung
  `b > a && b > c` ist falsch: Bei `a = 47`, `b = 47`, `c = 18` gibt sie 18 aus.

## Darstellung der Klammern (Kern der Präsentation)

- **Klammerpaare erscheinen immer gemeinsam:** Öffnende und schließende Klammer
  kommen im selben Klick, erst danach der Inhalt. Es gibt keinen Zustand mit
  einer einzelnen Klammer.
- **Jedes Paar hat eine Farbe und eine Nummer.** Beide Klammern sind fett in der
  Paarfarbe gesetzt und tragen dieselbe kleine runde Nummernmarke. Nie nur
  Farbe: Die Nummer muss auch im Graustufendruck reichen.

  | Paar | gehört zu | Farbe |
  | --- | --- | --- |
  | 1 | `if (a > b)`, auf Folie 4 `if (a > b && a > c)` | `#0B5CAD` |
  | 2 | `else if (b > c)` | `#B45309` |
  | 3 | zugehöriges `else` | `#047857` |
  | 4 | inneres `if (a > c)` | `#A21CAF` |
  | 5 | inneres `else` | `#B91C1C` |
  | 6 | nur Langform: `else` um `if (b > c)` | `#475569` |

- **Verbindungslinie:** Eine senkrechte Linie in der Paarfarbe führt vom Anfang
  der Zeile mit der öffnenden Klammer hinunter zur schließenden Klammer. Beide
  stehen auf derselben Einrückung. Die Linie wächst mit, wenn Zeilen eingefügt
  werden, und läuft durch keinen Text.
- **Das neueste Paar ist betont** (hinterlegte Klammern, kräftigere Linie), die
  übrigen Paare bleiben farbig, aber ruhiger.
- **Nur die geschweiften Klammern sind farbig.** Der restliche Code ist dunkel
  (`#1E2935` auf `#F5F7F9`), Schlüsselwörter sind fett. Runde Klammern bleiben
  dunkel. Die sonst übliche Java-Hervorhebung entfällt.
- Die Nummernmarken ändern weder Zeichenabstand noch Einrückung und sind nicht
  Teil des markierbaren Codetexts. Kopierter Code ist gültiges Java.

## Animation

- Jeder Klick löst genau einen Schritt aus. Neue Teile erscheinen in höchstens
  0,6 Sekunden; vorhandene Zeilen rutschen dabei sichtbar nach unten und machen
  Platz. Nichts springt, die Schriftgröße bleibt innerhalb einer Folie gleich.
- Jeder Zustand ist vollständig durch Folie und Schritt bestimmt: Zeilen mit
  fester Kennung, Position und Einrückung je Schritt. Hash, `Zurück` und
  Referentenansicht zeigen den Endzustand des Schritts ohne Animation.
- Schnelles Weiterklicken bricht die laufende Animation ab und zeigt sofort den
  richtigen Zustand. Bei `prefers-reduced-motion` entfällt die Bewegung.

## Folien

### 1 · Die drei Bedingungen

Sofort sichtbar: „Gesucht ist die größte der drei Zahlen. Ein Vergleich prüft
immer nur zwei Zahlen.“ und der leere Aufbau als kleiner Entscheidungsweg: oben
die erste Frage, darunter links (`true`) die zweite, rechts (`false`) die dritte.

Sieben Klicks, jeweils erst die Frage in Worten, dann die Bedingung in Java:

1. „Ist a größer als b?“
2. `a > b`
3. links, bei `true`: „Ist a auch größer als c?“
4. `a > c`
5. rechts, bei `false`: „Ist b größer als c?“
6. `b > c`
7. „Nach zwei Vergleichen steht die größte Zahl fest.“

### 2 · Das Gerüst mit if, else if und else

Beginnt mit leerem Codefeld. Rechts daneben steht je Schritt höchstens ein
kurzer Satz. Zehn Klicks:

1. `if (a > b)`
2. Klammerpaar 1: `{` am Zeilenende, `}` in der nächsten Zeile unter dem `i` von
   `if`. Satz: „Erst beide Klammern, dann der Inhalt.“
3. Zwischen die Klammern: `    // a ist größer als b, c fehlt noch`
4. ` else if (b > c)` hinter die schließende Klammer von Paar 1
5. Klammerpaar 2. Satz: „In dieser Zeile endet Paar 1 und beginnt Paar 2.“
6. `    System.out.println(b);`
7. ` else` hinter die schließende Klammer von Paar 2
8. Klammerpaar 3. Satz: „Nach `else` steht keine Bedingung.“
9. `    System.out.println(c);`
10. Merksatz: „Jede Klammer, die aufgeht, muss auch wieder zugehen. `}` steht
    genau unter dem Anfang der Zeile mit `{`.“

Stand nach Klick 9:

```java
if (a > b) {
    // a ist größer als b, c fehlt noch
} else if (b > c) {
    System.out.println(b);
} else {
    System.out.println(c);
}
```

### 3 · Verschachteln und einrücken

Beginnt genau mit dem Endstand von Folie 2, an derselben Stelle und in derselben
Schriftgröße. Neun Klicks:

1. Der Kommentar verschwindet, an seiner Stelle erscheint `    if (a > c)`. Vier
   blasse Punkte zeigen die vier Leerzeichen.
   Satz: „Der if-Teil enthält selbst ein if/else. Das heißt Verschachtelung.“
2. Klammerpaar 4, beide Klammern um 4 Leerzeichen eingerückt
3. `        System.out.println(a);` mit acht blassen Punkten
4. ` else` hinter die schließende Klammer von Paar 4
5. Klammerpaar 5
6. `        System.out.println(c);`
7. Einrückstufen 0, 1 und 2 als blasse senkrechte Streifen mit Nummer am oberen
   Rand. Satz: „Jedes offene Klammerpaar rückt den Inhalt um 4 Leerzeichen ein.“
8. Klammerkontrolle: Alle Paare leuchten nacheinander kurz auf.
   Satz: „5 Klammern auf, 5 Klammern zu.“
9. Rechts daneben der Vergleich mit der Langform aus Hilfe 3 und dem
   Sicherungsblatt. Die Sätze der vorigen Schritte weichen dafür.

Fertiger Code:

```java
if (a > b) {
    if (a > c) {
        System.out.println(a);
    } else {
        System.out.println(c);
    }
} else if (b > c) {
    System.out.println(b);
} else {
    System.out.println(c);
}
```

Klick 9 zeigt rechts nur den geänderten Teil. Die Klammern tragen dieselben
Nummern; die erste `}` gehört zu Paar 1, das zusätzliche Paar ist Paar 6:

```java
} else {
    if (b > c) {
        System.out.println(b);
    } else {
        System.out.println(c);
    }
}
```

Überschrift: „Langform auf dem Sicherungsblatt“. Satz: „`else if` ist die
Kurzform. Klammerpaar 6 entfällt.“

### 4 · Alternative mit VerUNDung (&&)

Links steht von Anfang an der fertige Code von Folie 3 mit seinen markierten
Klammern, rechts ein leeres Codefeld. Sechs Klicks:

1. „`a > b && a > c` ist nur dann `true`, wenn **beide** Bedingungen `true`
   sind.“
2. Erster Zweig (drei Zeilen, Paar 1)
3. `else if`-Zweig (Paar 2)
4. `else`-Zweig (Paar 3)
5. „Ist die erste Bedingung `false`, ist b oder c die größte Zahl. Deshalb
   genügt danach `b > c`.“
6. „3 statt 5 Klammerpaare, keine Verschachtelung.“

```java
if (a > b && a > c) {
    System.out.println(a);
} else if (b > c) {
    System.out.println(b);
} else {
    System.out.println(c);
}
```

Beim Aufdecken des ersten Zweigs sind links `a > b` und `a > c` sowie rechts die
verbundene Bedingung gleich unterstrichen, damit die Herkunft erkennbar ist.

Insgesamt **4 Folien und 36 Zustände** (8 + 11 + 10 + 7).

## Layout und Bedienung

- Grundfläche 1280 × 720. Code auf den Folien 2 und 3 mindestens 26 px, auf
  Folie 4 und in der Langform mindestens 20 px, Sätze mindestens 24 px. Kein
  Zeilenumbruch im Code.
- Sichtbarer Text bleibt auf die genannten Sätze beschränkt. Keine Bedienhinweise
  auf den Folien.
- Navigation, Tasten, Hash und Referentenansicht wie in der Verbund-Einführung,
  aber mit eigenem Nachrichtenkanal. Die Referentenansicht enthält je Folie zwei
  bis drei kurze Gesprächsimpulse mit erwarteter Antwort, zum Beispiel „Zu
  welcher Klammer gehört diese?“.
- Druckansicht: Endzustand jeder Folie. Die Datei funktioniert ohne
  Netzwerkzugriff.

## Prüfung

Das Prüfskript kontrolliert:

- Den Code aus den tatsächlich erzeugten Zuständen, nicht aus einer Kopie. Der
  fertige Code von Folie 3, seine Langform (der zusammengesetzte Gesamtcode) und
  der Code von Folie 4 geben für alle 27 Kombinationen aus 12, 18 und 47,
  einschließlich gleicher Zahlen, genau eine Zahl aus, und zwar die größte.
- Die Langform stimmt mit der Musterlösung 4a in `aufgabe2.html` überein.
- In **jedem** Zustand gibt es gleich viele `{` und `}`, jede Paarnummer kommt
  je Codefeld genau einmal öffnend und einmal schließend vor und die Paare sind
  richtig verschachtelt. Ausnahme ist nur der Langform-Ausschnitt, der mit der
  schließenden Klammer von Paar 1 beginnt.
- Die Einrückung jeder Zeile ist 4 × Anzahl der offenen Klammerpaare; eine mit
  `}` beginnende Zeile zählt das dort geschlossene Paar nicht mehr mit.
- Der Anfang von Folie 3 ist gleich dem Endstand von Folie 2.

Im Browser (Playwright, Pfade über `CODEX_PRESENTATION_NODE_MODULES` und
`CODEX_BROWSER_EXECUTABLE`):

- alle 36 Zustände vorwärts und rückwärts, Tastatur, direkter Hash, schnelles
  Weiterklicken während der Animation, Referentenansicht, reduzierte Bewegung
- keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und 1920 × 1080
- kein Teil ist vor seinem Klick sichtbar, auch keine Linie und keine Marke
- Verbindungslinien beginnen und enden auf Höhe ihrer beiden Klammern

Bauaufruf vom Repository-Stamm:

```powershell
node presentations/scripts/build-inf10-prog-maximum-drei-zahlen.mjs --overwrite
```

Danach Sichtprüfung jedes Zustands; Screenshots unter `tmp/`. Ohne Playwright das
Prüfskript trotzdem ablegen und im Bericht nennen, was nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in
`../unterricht/wissen/informatik/klasse-10/Bedingte Anweisung.md` ein und
aktualisiere `stand`:

- Abschnitt Material: die Präsentation mit Pfad
- Abschnitt Didaktische Entscheidungen: `&&` bleibt im Lernmodul außen vor, wird
  aber in dieser Präsentation zu Reiter 4a als Alternative gezeigt (Vorgabe der
  Lehrkraft, 2026-12-02)

Weitere Dateien in `../unterricht` bleiben unverändert.
