# Prompt: Präsentation „Reflexion an einem Spiegel – Aufbau und Begriffe“

Erstelle eine **HTML-Präsentation für Physik, Klasse 8** (Optik) mit genau
**zwei Folien**:

1. Kurzanleitung zum Aufbau des Schülerexperiments zum Reflexionsgesetz, mit
   drei Fotos auf einer Folie
2. Erarbeitung und Sicherung der Fachbegriffe für das Reflexionsgesetz

Keine Titelfolie, keine Überblicksfolie, keine weiteren Folien. Die Lehrkraft
projiziert und steuert die Präsentation. Folie 1 bleibt während des Aufbaus
stehen, bei Folie 2 übertragen die Schülerinnen und Schüler die Begriffe auf
ihr Arbeitsblatt.

## Ablage

Pfade ohne Präfix sind relativ zum Repository `informatik-material`, Pfade mit
`../unterricht/` liegen im benachbarten Repository `unterricht`.

- Ausgabe: `phy8/2-Optik/phy8-reflexionsgesetz-aufbau.html`
- Fotos (Originale, je 2000 × 1500 px, nicht verändern):
  `phy8/2-Optik/bilder-reflexionsgesetz/`
- Dieser Prompt: `phy8/2-Optik/PROMPT-phy8-reflexionsgesetz-aufbau.md`

Im Arbeitsordner liegen fremde, nicht committete Änderungen. Nichts davon
verändern oder zurücksetzen, nichts committen.

## Grundlagen und Vorlagen

1. `../unterricht/AGENTS.md` und `../unterricht/manifest-physikaufgaben.txt`.
2. Technische Vorlage: `phy8/2-Optik/phy8-spiegel-linien-und-bilder.html`.
   Übernimm das Grundgerüst: 16:9-Deck mit `cqw`-Maßen, Farbvariablen, Schrift,
   Steuerleiste, Tastatursteuerung, schrittweises Aufdecken über `steps`,
   Druckansicht und die Folienliste als Datenarray (`title`, `chapter`,
   `steps`, `draw`, `caption`). Nicht benötigtes CSS und JavaScript der Vorlage
   (Karten, Motive, Protokoll, QR-Code) weglassen.
3. Inhaltliches Vorbild für Folie 2 ist der obere Teil des Arbeitsblatts AB 2
   „Reflexion an einem Spiegel – Versuchsprotokoll“ (erste Folie der
   `Materialien.pptx`). Alles Nötige daraus steht in diesem Prompt. Name,
   Kürzel und Datum aus der PowerPoint nicht übernehmen.

Der Generator in `presentations/scripts/` wird nicht verwendet. Die Datei ist
eigenständig: CSS, JavaScript und Fotos sind eingebettet, sie funktioniert ohne
Webserver und ohne Internet. Keine externen Bibliotheken.

## Folie 1 · Aufbau des Experiments

- Titel: „So baut ihr das Experiment auf“
- Kapitel: „Reflexion · Aufbau“
- Ein Schritt (`steps: 1`): Alle drei Fotos und Texte sind sofort sichtbar.

Drei gleich große, quadratische Fotos nebeneinander, von links nach rechts mit
1, 2 und 3 nummeriert. Unter jedem Foto steht genau ein Satz, das Schlüsselwort
fett:

| Nr. | Foto | Text unter dem Foto |
| --- | --- | --- |
| 1 | `foto-1-lichtstrahl-winkellinie.jpg` | Der Lichtstrahl folgt **genau der Winkellinie**. |
| 2 | `foto-2-lichtstrahl-mitte.jpg` | Der Lichtstrahl geht **genau durch die Mitte**. |
| 3 | `foto-3-spiegel-auf-linie.jpg` | Der Spiegel steht **genau auf der Linie**. |

Die Fotos nutzen die Folienbreite aus (Kantenlänge etwa 29 `cqw`), die Texte
sind mindestens 2 `cqw` groß. Keine weiteren Texte auf der Folie, auch keine
Materialliste. Das Feld `caption` bleibt leer und belegt keinen Platz.

### Was die Fotos zeigen

1. Die Leuchte steht am Rand der Winkelscheibe. Der Lichtstrahl verläuft über
   einen dicken blauen Markierungsstrich der Winkelskala.
2. Der Lichtstrahl kommt von rechts und läuft genau durch den Punkt, in dem
   sich die beiden langen blauen Linien kreuzen. Der Spiegel steht noch nicht.
3. Eine Hand hält den Spiegel. Seine untere Kante steht genau auf der langen
   blauen Linie, die andere Linie trifft senkrecht auf den Spiegel. Auf diesem
   Foto ist kein Lichtstrahl auf der Winkelscheibe zu sehen, also keinen
   beschreiben oder einzeichnen.

### Ausschnitte und Markierungen

Alle Angaben in Pixeln des Originals (2000 × 1500). Ausschnitt jeweils über die
volle Höhe (1500 × 1500). Die Markierung liegt als SVG über dem Foto, nicht im
Foto selbst, in einem kräftigen Orangerot mit dünnem weißen Rand.

| Nr. | Ausschnitt x | Markierung |
| --- | --- | --- |
| 1 | 140 bis 1640 | Kreis um (888 \| 890), Radius 120: Lichtstrahl auf dem Markierungsstrich |
| 2 | 500 bis 2000 | Kreis um (897 \| 877), Radius 90: Mitte der Winkelscheibe |
| 3 | 350 bis 1850 | Linie von (1070 \| 640) bis (1330 \| 1240): Unterkante des Spiegels |

Nach dem Einbau am Bild prüfen, dass jede Markierung genau sitzt, und sonst
nachjustieren. Fotos nicht drehen, nicht verzerren, nicht retuschieren. Zum
Einbetten auf 1000 × 1000 px verkleinern (JPEG, Qualität etwa 80), zusammen
unter 600 KB.

`alt`-Texte beschreiben das Sichtbare, zum Beispiel: „Winkelscheibe von oben:
Der Lichtstrahl läuft genau durch den Kreuzungspunkt der beiden Linien.“

## Folie 2 · Begriffe

- Titel: „Reflexion an einem Spiegel: Begriffe“
- Kapitel: „Reflexion · Begriffe“
- Auftrag, immer sichtbar: „**Benennt** die Teile A bis E.“

Aufbau wie auf dem Arbeitsblatt: links fünf Zeilen mit den Buchstaben A bis E
(weißer Buchstabe im dunkelblauen Kreis) und einer leeren Schreiblinie, rechts
zwei **getrennte** Skizzen nebeneinander mit denselben Buchstaben.

### Skizzen (eigenes Inline-SVG)

**Linke Skizze (einfallendes Licht):**

- waagerechter Spiegel als dicke schwarze Linie, Beschriftung „Spiegel“
- **B**: Lot als senkrechte Strichpunktlinie, die auf dem Spiegel endet
- **A**: Lichtstrahl von links oben zum Fußpunkt des Lots, Pfeilspitze etwa in
  der Mitte des Strahls, Pfeilrichtung zum Spiegel
- **C**: Winkelbogen zwischen Lichtstrahl A und Lot B

**Rechte Skizze (reflektiertes Licht):**

- gleicher Spiegel, gleiches Lot mit dem Buchstaben **B**
- **D**: Lichtstrahl vom Fußpunkt des Lots nach rechts oben, Pfeilspitze am
  Ende, Pfeilrichtung vom Spiegel weg
- **E**: Winkelbogen zwischen Lot B und Lichtstrahl D

Die Buchstaben A, B und D zeigen mit einem kleinen blauen Pfeil auf ihre Linie,
C und E stehen im Winkel. Kein Buchstabe verdeckt eine Linie.

**Wichtig:** Die beiden Winkel sind deutlich verschieden groß (links etwa 42°,
rechts etwa 55° zum Lot), und die Skizzen werden nie zu einer gemeinsamen
Skizze zusammengefügt. Sonst wäre das Ergebnis des Experiments vorweggenommen.
Die Gradzahlen stehen nicht auf der Folie.

### Schrittweises Aufdecken (7 Schritte)

1. Auftrag, Skizzen mit Buchstaben, fünf leere Zeilen
2. A: einfallender Lichtstrahl
3. B: Einfallslot (kurz: Lot)
4. C: Einfallswinkel α
5. D: reflektierter Lichtstrahl
6. E: Reflexionswinkel β
7. Hinweiskasten: „Einfallswinkel und Reflexionswinkel werden **immer zum Lot**
   gemessen, nicht zum Spiegel.“

Beim Aufdecken wird der gerade benannte Teil in der Skizze farbig und kräftiger
hervorgehoben (B in beiden Skizzen). In Schritt 7 sind beide Winkelbögen und
beide Lote hervorgehoben. Bereits aufgedeckte Begriffe bleiben stehen.
Schreiblinien, Skizzen und Hinweiskasten haben von Anfang an ihren festen
Platz, nichts verschiebt sich. Vor Schritt 7 ist der Platz des Hinweiskastens
leer.

In Schritt 7 stehen alle Begriffe und der Hinweis vollständig auf der Folie.
Das ist die Sicherung zum Abschreiben.

## Fachliche Grenzen

- Das Reflexionsgesetz wird **nicht** genannt, angedeutet oder als Formel
  gezeigt. Der Zusammenhang der beiden Winkel ist das Ergebnis des Experiments.
  Auch kein Satz wie „gleich groß“ und keine Messwerte.
- Begriffe genau so verwenden wie oben: einfallender Lichtstrahl, Einfallslot
  (Lot), Einfallswinkel α, reflektierter Lichtstrahl, Reflexionswinkel β.
  Nicht: Ausfallswinkel, Einfallsstrahl, Normale.
- Nicht auf der Folie, nur für das Unterrichtsgespräch: Der Lichtstrahl ist ein
  Modell. Im Versuch sehen wir ein schmales Lichtbündel und richten uns nach
  seiner Mitte.

## Gestaltung

- Auf Beamer, Laptop und Tablet lesbar, Text nie kleiner als in der Vorlage.
- Hervorhebung nie nur über Farbe, sondern auch über Strichstärke.
- Grafiken mit `role="img"` und `<title>`. Der Titel verrät die Begriffe nicht,
  solange sie noch nicht aufgedeckt sind.
- Druckansicht: jede Folie im letzten Schritt auf einer Querformatseite.

## Second-Brain nachführen

Nach `../unterricht/AGENTS.md` (Pflege des Wissensnetzes):

- Themennotiz `Reflexionsgesetz` unter `../unterricht/wissen/physik/klasse-8/`
  nach dem Muster von `Spiegel auf dem Papier.md` anlegen (`reihenfolge: 3`).
  Präsentation und Prompt dort als Text nennen, kein relativer Link.
  Didaktische Entscheidung festhalten: zwei getrennte Skizzen mit verschiedenen
  Winkeln, damit das Gesetz nicht vorweggenommen wird.
- In `Phy8 Optik.md` im Ablauf hinter `[[Spiegel auf dem Papier]]` einordnen und
  in `Spiegel auf dem Papier.md` unter „Weiter mit“ verlinken.

## Abnahme

- [ ] Genau zwei Folien. Folie 1 hat einen Schritt, Folie 2 hat sieben.
- [ ] Folie 1 zeigt alle drei Fotos gleichzeitig, gleich groß, in der
      Reihenfolge Winkellinie, Mitte, Spiegel.
- [ ] Die Markierungen sitzen genau auf Markierungsstrich, Kreuzungspunkt und
      Spiegelkante.
- [ ] Die Buchstaben in den Skizzen passen zu den Begriffen in der Liste.
- [ ] Beide Winkelbögen liegen zwischen Lichtstrahl und Lot, nicht zwischen
      Lichtstrahl und Spiegel. Die Winkel sind sichtbar verschieden groß.
- [ ] Kein Begriff ist vor seinem Schritt sichtbar oder im sichtbaren
      Vorlesetext enthalten.
- [ ] „Reflexionsgesetz“ und „gleich groß“ kommen auf keiner Folie vor.
- [ ] Im Browser geprüft: Klick, Pfeiltasten vorwärts und rückwärts, Vollbild,
      Folienauswahl, Druckansicht, Fenstergrößen 1280 × 720, 1920 × 1080 und
      1024 × 768. Keine Überläufe, keine Konsolenfehler, kein Netzwerkzugriff.
- [ ] `git diff --check` meldet in beiden Repositories keine Fehler.
