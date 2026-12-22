# Prompt: Wiederholungspräsentation Inf10 Aufgabe 4a – Einführungsfolie „Drei Bereiche im for-Kopf“

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
überarbeitet die vorhandene Wiederholungspräsentation zu Aufgabe 4a „Die
for-Wiederholung“ des Informatik-10-Themas Programmierung (Java, Online-IDE).
Der ursprüngliche Bauauftrag steht in `PROMPT.md` im selben Ordner und gilt
weiter, soweit hier nichts anderes steht.

---

Überarbeite im Repository `informatik-material` die Wiederholungspräsentation
`inf10/2-Programmierung/Wiederholungspräsentationen/Inf10-Lernmodul-4a-For-Wiederholung.html`
(Moduldaten `presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/`).

Ziel: Die Präsentation beginnt mit einer neuen, statischen
**Einführungsfolie**. Sie zeigt die drei Bereiche in den runden Klammern der
for-Schleife (Initialisierung, Bedingung, Veränderung), jeweils in eigener
Farbe markiert, und den Ablauf der Schleife. Die Folie soll visuell
ansprechend sein und ohne Erklärung der Lehrkraft verständlich bleiben. Danach
folgen unverändert die bisherigen drei Begriffsfolien und die sechs Aufgaben.
Die drei Farben werden auf den Begriffsfolien einheitlich übernommen.

Anlass: Das Lernmodul `aufgabe4.html` hat am 19.12.2026 oben in Reiter 1 eine
Einführungskarte „Einführung: Die for-Schleife“ erhalten. Dort sind die drei
Bereiche farbig markiert, auch in der Merkkarte „Die for-Wiederholung“.
Präsentation und Lernmodul sollen dieselben Farben und Begriffe verwenden.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - in diesem Ordner `PROMPT.md`, `README.md`, `presentation.json`, `layout.css`
   - `presentations/scripts/build-inf10-prog-for-wiederholung.mjs`,
     `presentations/scripts/test-inf10-prog-for-wiederholung.mjs`,
     `presentations/scripts/struktogram.mjs` und die Folientypen in
     `presentations/scripts/build-html-presentation.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht` (nur lesen):
   - `faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/aufgabe4.html`,
     Reiter 1: Einführungskarte (`.for-intro`, Klassen `for-init`,
     `for-cond`, `for-change`) und Merkkarte „Die for-Wiederholung“
   - `sicherungsblatt-aufgabe-4-loesungen.tex` im selben Ordner (Abschnitt 1,
     Makros `\initmark`, `\condmark`, `\changeMark`, `\sgFor`)
   - `wissen/informatik/klasse-10/Die for-Wiederholung.md`
3. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
4. Im Arbeitsordner liegen fremde, nicht committete Änderungen. Baue darauf
   auf. Kein `git stash`, kein `git checkout --`, kein `git restore`. Nichts
   committen.

## Farben (verbindlich, wie im Lernmodul)

| Bereich | Hintergrund | Rahmen/Linie | Nummer |
|---|---|---|---|
| Initialisierung | `#EDF7EE` | `#7AAE80` | 1 |
| Bedingung | `#EAF3FA` | `#3B6EA5` | 2 |
| Veränderung | `#FFF3D6` | `#D99A3A` | 3 |

- Bedingung und Veränderung behalten damit die bisherigen Flächenfarben der
  Präsentation. Neu ist das Grün für die Initialisierung.
- Damit sich Grün nicht doppelt, wird der **Rumpf auf allen Begriffsfolien
  nicht mehr gefärbt**: Im Struktogramm sind die Rumpfblöcke weiß, im Code
  bleiben die Rumpfzeilen ohne Hintergrund. Bisher war der Rumpf `#E8F5EF`.
- Im Struktogramm der Begriffsfolien ist der **Initialisierungsblock vor der
  Schleife grün** (`#EDF7EE`), Kopf und Streifen bleiben `#EAF3FA`, die
  Veränderung bleibt `#FFF3D6`. Andere Blöcke vor oder nach der Schleife
  (etwa `summe = 0`) bleiben weiß.
- Im Code der Begriffsfolien sind im for-Kopf **alle drei Bereiche**
  hinterlegt, also auch die Initialisierung. In der while-Fassung auf der
  Folie „for und while“ wird die Zeile `int i = 1;` grün, die Zeile
  `while (i <= 4) {` blau und die Zeile `i++;` gelb hinterlegt.
- Farbe ist nie der einzige Träger der Information. Auf der Einführungsfolie
  tragen die Bereiche zusätzlich Nummer und Namen.
- In den sechs Aufgaben bleiben Struktogramme und Code ungefärbt (wie bisher).
- Das Sicherungsblatt 4 verwendet seit dem 19.12.2026 dieselben Farben
  (`\colorlet{ForInitBg}{InitBg}`, Rumpf weiß, Felder mit Rahmen im Code).
  Es dient als Kontrolle für Struktogramm und Code der Begriffsfolien und
  wird nicht geändert.

## Neue Einführungsfolie (statisch, vor „Die for-Wiederholung“)

Titel: **Die for-Schleife: drei Bereiche**

Programm (dasselbe wie auf den folgenden Begriffsfolien, nicht das Programm
`k` von 0 bis 9 aus dem Lernmodul):

```java
for (int i = 1; i <= 4; i++) {
    System.out.println(i);
}
```

Aufbau, alles sofort sichtbar, kein Klickschritt:

1. **Code groß und mittig** (mindestens 32 px auf der Grundfläche 1280 × 720).
   Im for-Kopf sind `int i = 1`, `i <= 4` und `i++` als farbige Felder mit
   Rahmen hinterlegt (Farben aus der Tabelle). Die beiden Strichpunkte
   zwischen den Feldern stehen sichtbar fett in Navy (`#17324D`). Die Zeilen
   für Rumpf und schließende Klammer bleiben ungefärbt.
2. **Drei Karten** nebeneinander unter dem Code, gleich breit, in der
   Reihenfolge des Kopfs. Jede Karte hat einen Rahmen in ihrer Farbe, oben
   eine runde Nummernmarke (1, 2, 3) in der Rahmenfarbe mit weißer Ziffer und
   den Namen des Bereichs, darunter einen Satz:
   - **1 Initialisierung:** „Sie legt die Zählvariable an und gibt ihr den
     Startwert. Sie läuft nur einmal, ganz am Anfang.“
   - **2 Bedingung:** „Sie wird vor jedem Durchlauf geprüft. Ist sie `true`,
     läuft der Rumpf; bei `false` geht es hinter der Schleife weiter.“
   - **3 Veränderung:** „Sie läuft nach jedem Durchlauf und verändert die
     Zählvariable.“

   Die Sätze stammen aus der Einführungskarte des Lernmoduls. Dort steht der
   Name als Satzanfang („Initialisierung legt …“), hier „Sie“. Sonst nicht
   umformulieren.
3. **Verbindungslinien** in der jeweiligen Rahmenfarbe führen von jedem
   farbigen Feld im Code zu seiner Karte. Die Linien berühren Feld und Karte
   tatsächlich, kreuzen sich nicht und laufen nicht durch Text.
4. **Ablaufleiste** über die ganze Breite unter den Karten: kleine farbige
   Marken mit Nummer, verbunden durch Pfeile:
   `1 → 2 → Rumpf → 3 → 2 → Rumpf → 3 → … → 2 ergibt false → Ende`.
   „Rumpf“ und „Ende“ sind neutrale graue Marken (`#F5F7F9`, Rahmen
   `#D8E1E8`). Die Leiste bricht nicht um.
5. **Merksatz** unten (Merkkarte Reiter 1): „Zwischen den drei Teilen stehen
   genau zwei Strichpunkte, vor `)` keiner.“

Keine Ergebniszeile und keine Ausgabe auf dieser Folie: Die Ausgabe 1, 2, 3, 4
zeigt die folgende Folie „Die for-Wiederholung“. Die Folie trägt keine
Aufgabennummer.

Gestaltung: ruhig und klar, viel Weißraum, gleiche Schrift und Titelzeile wie
die übrigen Folien. Karten mit leicht abgerundeten Ecken (wie die
Merksatzkästen der Präsentation), keine Schatten- oder Verlaufseffekte, keine
Symbole oder Bilder außer Nummernmarken, Linien und Pfeilen. Text auf den
Karten mindestens 20 px.

## Änderungen an den bisherigen Begriffsfolien

Inhalt, Code, Struktogramme, Ergebniszeilen und Merksätze bleiben unverändert.
Nur die Farben ändern sich wie im Abschnitt „Farben“ beschrieben:

- **Die for-Wiederholung:** Block `i = 1` grün, Kopf und Streifen blau,
  `gib i aus` weiß, `i = i + 1` gelb; im Code alle drei Kopfbereiche farbig,
  Rumpfzeile ungefärbt.
- **for und while:** wie oben; while-Fassung wie im Abschnitt „Farben“.
- **Summieren:** `summe = 0` weiß, `i = 1` grün, Kopf und Streifen blau,
  `summe = summe + i` weiß, `i = i + 1` gelb, Ausgabeblock weiß; im Code alle
  drei Kopfbereiche farbig, übrige Zeilen ungefärbt.

## Generator

Wiederverwenden: Folientyp `code-struktogram`, `branchLines` mit `forHead`,
`loop`, `change`, `body`, Schleifenknoten mit `change`, Java-Hervorhebung,
`data-folie`. Erweitere gezielt und nur optional, damit alle übrigen
Präsentationen unverändert bleiben:

- **Neuer Folientyp** für die Einführungsfolie, zum Beispiel
  `kind: "for-head-intro"` mit `title`, `code` (`language`, `lines`, Angabe
  der drei Kopfbereiche), `parts` (Nummer, Name, Satz je Bereich), `flow`
  (Marken der Ablaufleiste) und `rule`. Statische Folie: ganzer Inhalt sofort
  sichtbar, kein leerer Zwischenschritt, kein Lösungsklick (Klickfolge laut
  `manifest-wiederholungs-praesentationen.md`). Linien als SVG über
  gemessenen Positionen oder mit festem Raster; sie müssen bei allen geprüften
  Bildschirmgrößen Feld und Karte berühren.
- **Initialisierung färben:** optionale Erweiterung, mit der `forHead` auch
  den Bereich A in `for (A; B; C) {` hinterlegt. Dazu ein neuer Eintrag
  `init` in `branchLines` (ganze Zeile grün, für `int i = 1;` der
  while-Fassung) und eine Kennzeichnung des Initialisierungsblocks im
  Struktogramm, etwa ein optionales Feld `init` am Schleifenknoten oder eine
  Rollenangabe am Block. Ohne diese Angaben bleibt alles wie bisher.
- **Rumpf ungefärbt:** optionale Angabe auf Folienebene (zum Beispiel eine
  Farbtabelle oder ein Schalter), mit der Rumpfblöcke und `body`-Zeilen weiß
  bleiben. Vorhandene Präsentationen zu Aufgabe 2 und 3 behalten ihre Farben.

Byteweiser Vergleich: Erzeuge alle vorhandenen Präsentationen, die
`build-html-presentation.mjs` oder `struktogram.mjs` nutzen, vor und nach der
Änderung in einen Prüfordner unter `tmp/` und vergleiche sie. Außer der
Präsentation zu Aufgabe 4a darf sich nichts ändern. Ergänze die neuen Felder
in `presentations/MANIFEST-PRAESENTATION.md` und kurz im Struktogramm-Absatz
von `manifest-wiederholungs-praesentationen.md`.

## Abgleich und Prüfung

- Insgesamt 10 Folien: Einführung, drei Begriffsfolien, sechs Aufgaben. Die
  Zustandszahl steigt von 48 auf 49; im README und im Prüfskript anpassen.
  Alle Folienverweise im Prüfskript (`#folie-1` usw.) um eins verschieben.
- Das Prüfskript prüft zusätzlich:
  - Die Kartensätze ohne das Subjekt „Sie“ stehen wörtlich in der
    Einführungskarte von `aufgabe4.html` (etwa „legt die Zählvariable an und
    gibt ihr den Startwert“); der Merksatz zu den zwei Strichpunkten steht in der
    Merkkarte.
  - Die drei Felder im Code enthalten genau `int i = 1`, `i <= 4`, `i++` und
    tragen die Farben aus der Tabelle; jede Karte trägt Nummer, Namen und
    Rahmenfarbe ihres Bereichs.
  - Jede Verbindungslinie berührt ihr Feld und ihre Karte (Toleranz 2 px),
    Linien schneiden sich nicht.
  - Die neuen Farben auf den Begriffsfolien (Initialisierung grün, Rumpf
    weiß); die Aufgaben bleiben ungefärbt. Die bisherige Farbprüfung
    „Initialisierung weiß, Rumpf `#E8F5EF`“ wird entsprechend ersetzt.
  - Bei Grün, Blau und Gelb hat der Text mindestens ein Kontrastverhältnis
    von 4,5 : 1.
- Klickfolge vorwärts und rückwärts (Klick, Pfeiltasten, Hash): Die
  Einführungsfolie ist die erste Folie, `Zurück` ist dort deaktiviert, `Weiter`
  führt direkt zur Folie „Die for-Wiederholung“. Referentenansicht prüfen.
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands der vier Begriffsfolien im Browser;
  Screenshots unter `tmp/`. Ohne Playwright das Prüfskript trotzdem anpassen
  und im Bericht nennen, was nicht geprüft wurde.
- Bau- und Prüfaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf10-prog-for-wiederholung.mjs` und
  `node presentations/scripts/test-inf10-prog-for-wiederholung.mjs`

## README und Second-Brain

- `README.md` im Modulordner: Folienfolge um die Einführungsfolie ergänzen,
  Farben und Zustandszahl aktualisieren, diesen Prompt als
  Überarbeitungsauftrag nennen.
- In `../unterricht/wissen/informatik/klasse-10/Inf10 Programmierung.md` den
  Eintrag zur Präsentation 4a ergänzen („Einführungsfolie mit den drei
  farbigen Kopfbereichen, vier Begriffsfolien“) und `stand` aktualisieren.
  Weitere Dateien in `../unterricht` bleiben unverändert.
