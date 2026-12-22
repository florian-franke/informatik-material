# Prompt: Präsentation „Linien und Bilder mit dem Spiegel“

Erstelle eine **HTML-Präsentation für Physik, Klasse 8** (Optik) zu einem
Schülerversuch mit einem Spiegel auf einem Blatt Papier. Die Lehrkraft
projiziert die Präsentation und steuert sie. Die Schülerinnen und Schüler
arbeiten mit Spiegel, Papier und Stiften und schreiben danach ein
Versuchsprotokoll ins Heft. Zum Schluss bearbeiten sie eine digitale Aufgabe
auf dem iPad.

## Ablage

Die Präsentation gehört ins Repository `informatik-material`, nicht nach
`unterricht`. Pfade ohne Präfix sind relativ zu `informatik-material`, Pfade
mit `../unterricht/` liegen im benachbarten Repository `unterricht`.

- Ausgabe: `phy8/2-Optik/phy8-spiegel-linien-und-bilder.html`
- Dieser Prompt: `phy8/2-Optik/PROMPT-phy8-spiegel-linien-und-bilder.md`

Die Präsentation ist handgebaut wie
`phy11/3-Energie/phy11-einfuehrung-energieversorgung.html`. Der Generator in
`presentations/scripts/` kann keine frei gezeichneten Skizzen und wird nicht
verwendet. Es gibt keinen Modulordner unter `presentations/modules/`.

## Verbindliche Grundlagen und Vorlagen

Lies vor der Umsetzung:

1. `../unterricht/AGENTS.md`, `../unterricht/manifest-allgemein.txt` und
   `../unterricht/manifest-physikaufgaben.txt`, dazu
   `presentations/MANIFEST-PRAESENTATION.md` (Abschnitte „Ziel und Ausgabe“,
   „Grenzen und Vertraulichkeit“).
2. `../unterricht/wissen/physik/klasse-8/Phy8 Optik.md`,
   `../unterricht/wissen/physik/klasse-8/Spiegelbilder.md` und die
   Fehlvorstellungsnotiz `Der Spiegel vertauscht links und rechts`.
3. Technische Vorlage:
   `../unterricht/faecher/physik/klasse-8/1-El-Strom/praesentation-reihen-parallelschaltung.html`.
   Übernimm daraus unverändert das Grundgerüst: 16:9-Deck mit `cqw`-Maßen,
   Farbvariablen, Schrift, Steuerleiste (Zurück, Weiter, Folienauswahl,
   Vollbild), Tastatursteuerung, schrittweises Aufdecken über `steps`,
   Fortschrittsbalken, Druckansicht und die Folienliste als Datenarray
   (`title`, `chapter`, `steps`, `draw`, `caption`). Alle Grafiken als
   eigenes Inline-SVG mit `role="img"` und `<title>` wie dort. Die Links
   „Physik 8“ und „Startseite“ der Vorlage entfallen, weil die Datei nicht auf
   der Website liegt.
4. Zum Ton und zur Gestaltung der Skizzen:
   `../unterricht/faecher/physik/klasse-8/2-Optik/arbeitsblatt-1-spiegelbilder.tex`
   (Darstellung von Spiegel und Spiegelbild).

Keine neue Präsentationstechnik und keine externen Bibliotheken. Die Datei
ist eigenständig: CSS, JavaScript und QR-Code sind eingebettet, sie
funktioniert ohne Webserver und ohne Internet.

## Lernziele

Die Schülerinnen und Schüler

- erzeugen mit einem Spiegel auf dem Papier eine Linie, die im Spiegel gerade
  weiterläuft, und eine Linie, die an der Spiegelkante eine Ecke hat,
- malen ein Bild, das erst zusammen mit dem Spiegelbild vollständig ist,
- dokumentieren den Versuch in einem vollständigen Versuchsprotokoll,
- erklären ihre Beobachtung mit der Achsenspiegelung an der Spiegelkante.

## Fachliche Grenzen

- Der Spiegel steht senkrecht auf dem Papier. Seine Unterkante ist die
  **Spiegelkante** und wirkt wie die **Spiegelachse** aus dem
  Mathematikunterricht. Diese beiden Begriffe einheitlich verwenden.
- Nicht verwenden: Lichtstrahlen, Einfallswinkel, Reflexionswinkel,
  Reflexionsgesetz, Lot, „virtuelles Bild“.
- Dieser Versuch ist das Schülerexperiment der Einheit, in dem die
  Abstandsregel erarbeitet wird (Arbeitsblatt 1 hat sie bewusst ausgespart).
  Die Erklärung nutzt deshalb die Achsenspiegelung: Punkt und Spiegelbild
  liegen auf einer Senkrechten zur Spiegelkante und sind gleich weit von ihr
  entfernt. Das knüpft an die Erkenntnis aus Arbeitsblatt 1 an:
  Der Spiegel vertauscht vorne und hinten, nicht links und rechts.
- Keine Skizze und keine Formulierung darf die Fehlvorstellung „Der Spiegel
  vertauscht links und rechts“ stützen.
- Alle Skizzen sind geometrisch stimmig: Jede gezeichnete Linie und ihr
  Spiegelbild liegen achsensymmetrisch zur Spiegelkante.

## Aufbau der Präsentation

Jede Folie hat oben links den Titel, oben rechts das Kapitel (z. B.
„Teil 1 · Linien“). Arbeitsaufträge stehen kurz in der Bildunterschrift,
Operatoren fett. Höchstens zwei kurze Sätze oder drei Stichpunkte pro Folie.

### Folie 1 · Überblick

Titel: „Linien und Bilder mit dem Spiegel“. Vier gleich große, nummerierte
Karten in einer Reihe, jeweils mit kleinem selbst gezeichnetem Symbol:

1. Linien mit dem Spiegel
2. Bild mit dem Spiegel
3. Versuchsprotokoll
4. iPad-Aufgabe

Die Karten sind Schaltflächen und springen zur jeweiligen ersten Folie.

### Folie 2 · Der Aufbau

Skizze in Schrägansicht: Blatt Papier auf dem Tisch, darauf ein Spiegel, der
senkrecht auf dem Blatt steht und oben mit der Hand gehalten wird (keine
Knete, kein Abstützen). Beschriftungen: „Hand“, „Blatt Papier“, „Spiegel“,
„Spiegelkante“. Ein Auge bzw. ein Blickpfeil zeigt, dass wir von vorne schräg
von oben in den Spiegel schauen.

Bildunterschrift: „**Haltet** den Spiegel mit der Hand senkrecht auf das
Blatt. Malt immer bis genau an die Spiegelkante.“

Daneben klein die Materialliste: Spiegel, Blatt Papier, Bleistift und Lineal,
Buntstifte.

### Folie 3 · Teil 1a: Eine gerade Linie

Zwei Schritte.

**Schritt 1 (Auftrag):** Dieselbe Schrägansicht wie auf Folie 2. Auf dem
Papier eine Linie, die an der Spiegelkante endet, im Spiegel ein großes
Fragezeichen statt des Spiegelbilds.

> **Zeichne** eine gerade Linie bis zur Spiegelkante, die im Spiegel gerade
> weiterläuft. **Probiere** verschiedene Richtungen aus.

**Schritt 2 (Auflösung, erst nach der Arbeitsphase aufdecken):** Draufsicht
von oben. Die Spiegelkante als dicke Linie. Die gezeichnete Linie trifft
**senkrecht** auf die Spiegelkante, rechter-Winkel-Zeichen. Das Spiegelbild
gestrichelt in derselben Richtung jenseits der Spiegelkante, gleich lang.
Beschriftung der gestrichelten Linie: „so sieht es im Spiegel aus“.

Bildunterschrift: „Trifft die Linie **senkrecht** auf die Spiegelkante, läuft
sie im Spiegel gerade weiter.“

### Folie 4 · Teil 1b: Eine Linie mit Ecke

Zwei Schritte, Aufbau wie Folie 3.

**Schritt 1 (Auftrag):**

> **Zeichne** eine gerade Linie, die zusammen mit ihrem Spiegelbild an der
> Spiegelkante eine Ecke hat.

**Schritt 2 (Auflösung):** Draufsicht. Die Linie trifft **schräg** auf die
Spiegelkante, das gestrichelte Spiegelbild ist zur anderen Seite der
Senkrechten geneigt. Zusammen bilden sie ein „V“ mit der Spitze auf der
Spiegelkante. Symmetrieachse des „V“ ist die Spiegelkante selbst: An der
Spiegelkante zwei gleich große Winkelbögen. Eine dünn gepunktete Senkrechte
verbindet den Anfangspunkt der Linie mit seinem Bildpunkt; gleiche
Strichmarken und die Beschriftung „gleich weit“ zeigen, dass beide gleich weit
von der Spiegelkante entfernt sind. Beide Schenkel sind gleich lang.

Bildunterschrift: „Trifft die Linie **schräg** auf die Spiegelkante, entsteht
eine Ecke.“

**Für die Schnellen** (schmale Leiste unter den Skizzen, schon in Schritt 1
sichtbar, damit die Draufsicht in Schritt 2 genug Breite hat):
„Zeichne mit drei geraden Linien ein halbes Rechteck, sodass du im Spiegel
ein ganzes Rechteck siehst.“

### Folie 5 · Teil 2: Ein Bild mit dem Spiegel

Drei Schritte.

**Schritt 1 (Idee):** Nebeneinander zwei Skizzen desselben Motivs, z. B.
eines Schmetterlings:
links die Draufsicht auf das Blatt mit nur der **halben** Figur an der
Spiegelkante, rechts die Schrägansicht mit Spiegel, in dem die fehlende Hälfte
erscheint, sodass ein ganzer Schmetterling zu sehen ist.

> **Male** ein halbes Bild an die Spiegelkante. Erst mit dem Spiegel soll es
> vollständig sein.

**Schritt 2 (Ideen):** Sechs Motive in Draufsicht (je Hälfte auf dem Blatt,
gestrichelt die Hälfte im Spiegel): Schmetterling, Fisch, Flugzeug, Rakete,
Sonne, Herz. Die Spiegelkante liegt quer vor uns, deshalb nur Motive, deren
Symmetrieachse waagerecht liegen darf (kein Haus, kein Gesicht). Hinweis:
„Alles, was ganz werden soll, muss die Spiegelkante berühren.“

**Schritt 3 (Rätsel für den Partner):**

> **Tauscht** die Blätter. **Ratet** zuerst ohne Spiegel, was das Bild zeigt.
> **Prüft** dann mit dem Spiegel.

In allen Skizzen liegt die gespiegelte Hälfte achsensymmetrisch zur
Spiegelkante. Asymmetrische Details (z. B. ein Fleck auf einem Flügel)
weglassen, damit keine Links-rechts-Frage entsteht.

### Folie 6 · Teil 3: Versuchsprotokoll

Überschrift im Heft: „Versuch: Linien und Bilder mit dem Spiegel“.
Vier Schritte, die die Gliederung nacheinander aufbauen. Die Gliederung steht
links, rechts erscheinen die gestuften Hilfen.

**Schritt 1 (Gliederung):** Drei nummerierte Blöcke mit je einem kurzen Auftrag.

1. **Aufbau/Material** – „**Nenne** das Material. **Zeichne** eine
   beschriftete Skizze des Aufbaus.“
2. **Durchführung** – „**Beschreibe** in Schritten, was du gemacht hast.“
3. **Auswertung** – „**Beschreibe**, wann die Linie gerade weiterläuft und
   wann eine Ecke entsteht. **Erkläre** deine Beobachtung.“

**Schritt 2 (Hilfe 1, kleiner Hinweis):**
- Aufbau: „Beschrifte Spiegel, Spiegelkante und Blatt.“
- Durchführung: Satzanfänge „Zuerst … Dann … Danach … Zum Schluss …“
- Auswertung: „Wie trifft die Linie auf die Spiegelkante?“

**Schritt 3 (Hilfe 2, Denkansatz):**
- Auswertung: „Die Spiegelkante wirkt wie die Spiegelachse aus Mathe.
  Was weißt du über Punkt und Bildpunkt bei einer Achsenspiegelung?“

**Schritt 4 (Hilfe 3, starke Hilfe):**
- Auswertung: Lückensatz „Die Linie läuft im Spiegel gerade weiter, wenn sie
  ______ auf die Spiegelkante trifft. Trifft sie ______ auf, entsteht eine
  Ecke. Der Spiegel vertauscht nur ______ und ______.“

Die Präsentation zeigt **keine** Musterlösung des Protokolls.

**In allen vier Schritten sichtbar:** unten rechts ein kleiner, klar
abgesetzter Kasten mit der Überschrift „Für die Schnellen“, darin QR-Code,
Kurzlink `bycs.link/Phy8` und der Pfad aus Folie 7 in einer Zeile. Der Kasten
ist so groß, dass der QR-Code vom Beamer aus mit dem iPad lesbar ist
(Kantenlänge mindestens 9 % der Folienbreite), und verdeckt weder Gliederung
noch Hilfen.

Erwartungshorizont (nur für die Lehrkraft und zur Prüfung der Folien):

- Material: Spiegel, Blatt Papier, Bleistift, Lineal, Buntstifte.
  Skizze mit senkrecht stehendem Spiegel und beschrifteter Spiegelkante.
- Durchführung: Spiegel mit der Hand senkrecht auf das Blatt halten. Linien in
  verschiedenen Richtungen bis zur Spiegelkante zeichnen und jeweils in den
  Spiegel schauen. Danach ein halbes Bild an die Spiegelkante malen und mit
  dem Spiegel ergänzen.
- Beobachtung: Trifft die Linie senkrecht auf die Spiegelkante, läuft sie im
  Spiegel gerade weiter. Trifft sie schräg auf, entsteht an der Spiegelkante
  eine Ecke. Das halbe Bild wird mit dem Spiegelbild vollständig.
- Erklärung: Der Spiegel spiegelt das Blatt an der Spiegelkante wie bei einer
  Achsenspiegelung. Jeder Punkt und sein Spiegelbild liegen auf einer
  Senkrechten zur Spiegelkante und sind gleich weit von ihr entfernt. Der
  Spiegel vertauscht vorne und hinten, nicht links und rechts. Eine Linie,
  die senkrecht auf die Spiegelkante trifft, liegt mit ihrem Spiegelbild auf
  derselben Senkrechten: Sie läuft gerade weiter. Bei einer schrägen Linie
  bleibt links und rechts erhalten, nur vorne und hinten werden vertauscht.
  Das Spiegelbild ist deshalb zur anderen Seite geneigt, und an der
  Spiegelkante entsteht eine Ecke.

### Folie 7 · Teil 4: iPad-Aufgabe

Titel: „iPad-Aufgabe“. Großer Auftrag:

> **Öffne** die Aufgabe auf dem iPad und **bearbeite** sie allein.

Links groß der QR-Code, rechts daneben:

- Link als anklickbarer Link: <https://bycs.link/Phy8>, sichtbar als
  `bycs.link/Phy8`
- Weg zur Aufgabe als nummerierte Klickfolge:
  1. „Einheit 01“
  2. „#TesteDich Interaktive Aufgaben“
  3. „Achsenspiegelung“

QR-Code: Den vorhandenen, geprüften Klassen-QR-Code
`presentations/modules/phy8-el-strom/qr/Phy8.svg` verwenden (codiert genau
`https://bycs.link/Phy8`, mit Ruhebereich). Keinen eigenen QR-Code erzeugen.
Das SVG wird auf Folie 6 und 7 als Inline-SVG eingebettet, mit
`role="img"` und `aria-label="QR-Code zu bycs.link/Phy8"`, auf weißem Grund
und anklickbar wie der Link. Mit einer Handykamera vom Bildschirm prüfen,
dass er auf `https://bycs.link/Phy8` führt.

## Skizzen

- Alle Skizzen selbst als SVG zeichnen, mit wenigen wiederverwendeten
  Funktionen: `oblique` (Schrägansicht als Parallelprojektion, Spiegelbild
  über eine gespiegelte Transformation desselben Inhalts), `topView`
  (Draufsicht) und `tile` (Motivkachel). Linien und Motive werden einmal in
  Blattkoordinaten beschrieben und für das Spiegelbild nur gespiegelt.
- Linien auf dem Papier durchgezogen, Spiegelbilder in der Draufsicht
  gestrichelt und in derselben Farbe. In der Schrägansicht erscheint das
  Spiegelbild im Spiegel etwas blasser.
- Spiegel als hellblaue Fläche mit dunkler Kante, auch in Graustufen von
  Papier unterscheidbar.
- Rückmeldung und Unterscheidung nie nur über Farbe: zusätzlich Strichart
  und Beschriftung.

## Gestaltung und Bedienung

- Präsentation auf Beamer, Laptop und Tablet lesbar. Text nie kleiner als
  in der Vorlage.
- Auflösungsschritte sind nur über „Weiter“ erreichbar, damit die Lehrkraft
  sie erst nach der Arbeitsphase zeigt.
- Rücksprung zur Überblicksfolie mit der Taste Pos1, wie in der Vorlage.
- Druckansicht: jede Folie im letzten Schritt auf einer Querformatseite.

## Dateien

Im Repository `informatik-material`, Ordner `phy8/2-Optik/`:

- `phy8-spiegel-linien-und-bilder.html` (einzige neue Datei)

Kein Lehrercode, kein Sicherungsblatt, keine Änderung an
`presentations/modules/phy8-el-strom/` und an `Phy8.svg`.

Wissensnetz im Repository `unterricht` nach `../unterricht/AGENTS.md`
Abschnitt 14 pflegen:

- Themennotiz `Spiegel auf dem Papier` unter
  `../unterricht/wissen/physik/klasse-8/` nach dem Muster von
  `Spiegelbilder.md` anlegen und in `Phy8 Optik` im Ablauf hinter
  `[[Spiegelbilder]]` einordnen. Die Präsentation dort als Text nennen:
  `informatik-material/phy8/2-Optik/phy8-spiegel-linien-und-bilder.html`
  (kein relativer Link, weil sie nicht unter `faecher/` liegt).
- In `Spiegelbilder.md` unter „Weiter mit“ das bisher als „_noch nicht
  erfasst_“ markierte Schülerexperiment durch `[[Spiegel auf dem Papier]]`
  ersetzen. Dieser Versuch ist das Schülerexperiment, in dem die Abstandsregel
  erarbeitet wird.
- `Achsenspiegelung` erst dann als Begriffsnotiz anlegen, wenn der Begriff in
  einem zweiten Thema vorkommt.

## Abnahme

- [ ] Folie 1 zeigt genau die vier Teile, jede Karte springt zur richtigen
      Folie.
- [ ] Jeder Aufbau hat eine Skizze: Grundaufbau, Linie gerade, Linie mit
      Ecke, Bild mit dem Spiegel, Skizze im Versuchsprotokoll-Auftrag.
- [ ] In jeder Draufsicht liegen Linie und Spiegelbild achsensymmetrisch zur
      Spiegelkante (rechter Winkel bei der geraden Linie, gleiche Neigung beim
      „V“).
- [ ] Die Auflösungen in Teil 1 erscheinen erst im zweiten Schritt.
- [ ] Hilfen im Protokoll sind gestuft, keine Musterlösung auf den Folien.
- [ ] Keine Lichtstrahlen, kein Reflexionsgesetz, keine Links-rechts-Vertauschung.
- [ ] Im Browser geprüft: Tastatur, Vollbild, Folienauswahl, Druckansicht,
      Breiten 1280 px, 1024 px und 390 px, keine Überläufe, keine
      Konsolenfehler.
- [ ] QR-Code auf Folie 6 („Für die Schnellen“) und Folie 7 vorhanden, mit
      Handykamera geprüft, Klickfolge „Einheit 01 → #TesteDich Interaktive
      Aufgaben → Achsenspiegelung“ wörtlich übernommen.
- [ ] Neue Wiki-Links und Materiallinks führen zu vorhandenen Zielen.
- [ ] `git diff --check` meldet in beiden Repositories keine Fehler.
