# Prompt: Wiederholungspräsentation NuT 5 – Tintenversuch und Protokoll

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die zweite Wiederholungspräsentation für Natur und Technik 5,
Einheit 1 „Teilchenmodell“. Sie wiederholt die Stunde mit dem Tintenversuch
(ein Tintentropfen in kaltes und in warmes Wasser) und den Aufbau eines
Versuchsprotokolls.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zur Natur-und-Technik-5-Stunde **Tintenversuch und Protokoll**. Sie besteht aus
genau sieben Folien. Keine Titelfolie, keine Merksatzfolie, keine
Zusatzaufgaben.

Wie in `nut5-aggregatzustaende` erscheint die Frage sofort; die Lösung wird mit
**Weiter** Schritt für Schritt sichtbar (`solutionReveal: "step-by-step"`).
Sind alle Schritte sichtbar, öffnet der nächste Klick die nächste Folie.

Schwerpunkt: Versuchsdurchführung und Beobachtung (Folien 1–3), eine Frage zur
Erklärung mit dem Teilchenmodell (Folie 4), danach eine Animation des Versuchs
auf Teilchenebene (Folie 5), zuletzt das Protokoll (Folien 6–7).

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - das Vorgängermodul `presentations/modules/nut5-aggregatzustaende/`
     (`PROMPT.md`, `presentation.json`, `README.md`, `layout.css`, SVG-Dateien)
     mit `presentations/scripts/build-nut5-aggregatzustaende.mjs` und
     `presentations/scripts/test-nut5-aggregatzustaende.mjs`. Bau, Prüfung,
     Bildkontext (`context.kind: "images"`), Schriftgrößen und Farben werden
     von dort übernommen.
   - als Vorlage für eine Zuordnungstabelle mit Lücken
     `presentations/modules/inf10-aufgabe-11-transaktionen-integritaet/`
     (`context.kind: "fill-table"`)
2. Fachliche Quellen im Nachbarrepository `../unterricht`:
   - Second-Brain-Notiz
     `wissen/natur-und-technik/klasse-5/Teilchenmodell und Aggregatzustände.md`
     (Lernziele, Darstellungsentscheidungen, Referenzkomponenten)
   - Fehlvorstellungen `wissen/fehlvorstellungen/Zwischen Teilchen ist Luft.md`
     und `wissen/fehlvorstellungen/Teilchen verändern sich beim Zustandswechsel.md`
   - `faecher/natur-und-technik/klasse-5/1-Teilchenmodell/praesentation-erste-stunde-teilchenmodell.html`:
     Folie 6 „Derselbe Stoff in drei Zuständen“ (Teilchenanimation: `seeded`,
     `separate`, `moveLiquid`, `prefers-reduced-motion`, Animation läuft nur auf
     der aktiven Folie) und Folie 8 „Wärmer – schneller?“ (`moveTemperature`,
     Merksatz „Bei höherer Temperatur bewegen sich die Teilchen im Mittel
     schneller.“). Diese beiden Animationen sind das Vorbild für Folie 5.

   Für die Stunde mit dem Tintenversuch gibt es in `../unterricht` kein
   eigenes Material. Die fachlichen Inhalte stehen vollständig in diesem Prompt.
   Nicht verwenden: `material/Unterrichtsplan-Nickl.pdf` und Dateien unter
   `../unterricht/tmp/`.
3. Ablage:
   - Moduldaten: `presentations/modules/nut5-tintenversuch/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Bau- und Prüfaufruf) und den
     Bildern im Modulordner; diese `PROMPT.md` und
     `foto-tintenversuch-original.jpg` bleiben im Ordner
   - Ausgabe (`outputHtml`):
     `nut5/1-Teilchenmodell/Wiederholungspräsentationen/NuT5-Lernmodul-2-Tintenversuch.html`
   - `solutionReveal: "step-by-step"`
   - Bauskript `presentations/scripts/build-nut5-tintenversuch.mjs`
     (Titel: „Natur und Technik 5 · Teilchenmodell · Tintenversuch“)
   - Prüfskript `presentations/scripts/test-nut5-tintenversuch.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen, auch am
   gemeinsamen Generator. Baue darauf auf. Kein `git stash`, kein
   `git checkout --` und kein `git restore`. Nichts committen.

## Foto als Beobachtungsgrundlage

`foto-tintenversuch-original.jpg` (2000 × 1080) ist ein Foto aus der Stunde:
zwei Bechergläser auf dem Tisch, im Hintergrund Schüler (Kleidung, eine Hand,
keine Gesichter) und die Steckdosenleiste.

- **Links (Glas A): warmes Wasser.** Kleineres Becherglas, nur wenig Wasser
  (etwa ein Viertel gefüllt). Die Tinte hat sich im Wasser schon verteilt; das
  Wasser ist hellblau mit blauen Wirbeln. Oben an der Glaswand hängen
  Wassertröpfchen (das Glas ist innen beschlagen).
- **Rechts (Glas B): kaltes Wasser.** Größeres Becherglas, fast voll
  (Skala bis 800). Die Tinte sinkt in dunkelblauen Fäden und Schlieren nach
  unten und sammelt sich in Wolken am Boden. Das meiste Wasser ist noch klar;
  an der Oberfläche ist ein blauer Rest des Tropfens.

Bildbearbeitung (Skript im Bauskript oder einmalig, Ergebnis im Modulordner):

- Zwei Ausschnitte, je ein Glas: `foto-glas-a.jpg` und `foto-glas-b.jpg`. So
  eng wie möglich um Glas und Tischfläche zuschneiden; die Hand in der Mitte,
  die Steckdosen und möglichst viel Kleidung fallen weg. Beide Ausschnitte
  gleich hoch, längere Seite höchstens 900 px, JPEG-Qualität etwa 80,
  zusammen unter 300 KB. Keine weiteren Veränderungen (keine Farbkorrektur, die
  die Tintenverteilung verändert).
- Prüfe, ob `context.kind: "images"` JPEG einbettet (MIME-Typ nach Endung);
  falls nur SVG unterstützt wird, gezielt und optional erweitern.
- Bildunterschriften nur „Glas A“ und „Glas B“, **nicht** „warm“ oder „kalt“:
  Das ist die Frage auf Folie 2. Die `alt`-Texte beschreiben das Sichtbare
  ebenfalls ohne Temperatur (z. B. „Glas A: kleines Becherglas mit wenig
  Wasser, das Wasser ist hellblau gefärbt, oben Tröpfchen an der Glaswand“).

## Fachliche Festlegungen (nicht verändern)

- **Zwei Ebenen trennen:** Beobachtung (Stoffebene: Tinte, Wasser, Farbe,
  Schlieren) und Erklärung (Teilchenebene). In Beobachtungsantworten kommen
  keine Teilchen vor; Teilchen kann man nicht sehen.
- **Merksätze zeichengleich** mit der ersten Stunde:
  - „Die Teilchen bleiben nahe beieinander und wechseln ihre Nachbarn.“
    (flüssig, Folie 7)
  - „Bei höherer Temperatur bewegen sich die Teilchen im Mittel schneller.“
    (Folie 8)
- **Die Tinte verschwindet nicht und löst sich nicht in nichts auf:** Die
  Tintenteilchen verteilen sich zwischen den Wasserteilchen. Teilchen werden im
  warmen Wasser nicht größer und nicht selbst warm oder blau; die Farben im
  Modellbild dienen nur zur Unterscheidung.
- **Zwischen den Teilchen ist leerer Raum, keine Luft.** Teilchenabstände nie
  farbig füllen.
- Das Absinken der Tinte im kalten Wasser (Tinte ist etwas schwerer als
  Wasser) und Strömungen im Glas werden **nicht** mit Teilchen erklärt und nicht
  animiert. Nur in der Sprechernotiz erwähnen.
- Fachwort „Diffusion“ nicht verwenden (stand nicht im Material der Stunde).
- „Teilchen“, nicht Atome oder Moleküle. Keine Temperaturwerte, keine Kelvin.
- Sprache für Klasse 5: kurze Hauptsätze, Operatoren fett wie in der ersten
  Stunde nur, wenn der Generator das bereits kann.

## Folien (7)

1. **1 · Wie haben wir den Versuch durchgeführt?**
   - Frage: „Beschreibe, wie wir den Tintenversuch durchgeführt haben.“
   - Lösung (`bullets`, je ein Klick):
     - „Wir haben zwei Bechergläser mit Wasser gefüllt: eins mit kaltem, eins
       mit warmem Wasser.“
     - „In jedes Glas haben wir vorsichtig einen Tropfen Tinte gegeben.“
     - „Wir haben nicht umgerührt und die Gläser nicht bewegt.“
     - „Wir haben beobachtet, wie sich die Tinte in beiden Gläsern verteilt,
       und die Gläser verglichen.“

2. **2 · Was beobachtest du?**
   - Kontext: Foto Glas A und Glas B nebeneinander, gleich groß, sofort
     sichtbar, bleiben während der Lösung sichtbar.
   - Frage (zwei Sätze, beide sofort sichtbar): „Beschreibe, was du in Glas A
     und in Glas B siehst. Entscheide, in welchem Glas warmes Wasser ist, und
     begründe.“
   - Lösung (`bullets`, je ein Klick):
     - „Glas A: Die Tinte hat sich schon im ganzen Wasser verteilt. Das Wasser
       ist hellblau.“
     - „Glas B: Die Tinte sinkt in dunklen Fäden nach unten. Das meiste Wasser
       ist noch klar.“
     - „In Glas A ist warmes Wasser. Dort verteilt sich die Tinte schneller.“
       (fett)
     - „Hinweis: Auch die Tröpfchen oben an der Glaswand von Glas A zeigen
       warmes Wasser.“

3. **3 · War der Vergleich fair?**
   - Kontext: dieselben zwei Fotos (kleiner als auf Folie 2 genügt).
   - Frage: „Nenne, was in beiden Gläsern gleich sein muss, damit wir sie
     vergleichen können. Beurteile, ob das auf dem Foto eingehalten wurde.“
   - Lösung (`bullets`, je ein Klick):
     - „Gleich sein müssen: gleiche Gläser, gleich viel Wasser, gleich große
       Tintentropfen, gleichzeitig eintropfen, nicht umrühren.“
     - „Verschieden ist nur die Temperatur des Wassers.“ (fett)
     - „Auf dem Foto sind die Gläser verschieden groß, und in Glas B ist viel
       mehr Wasser. Das ist nicht fair.“
     - „Besser: zwei gleiche Gläser mit gleich viel Wasser.“

4. **4 · Warum verteilt sich die Tinte im warmen Wasser schneller?**
   - Frage: „Erkläre die Beobachtung mit dem Teilchenmodell.“
   - Lösung (`bullets`, je ein Klick):
     - „Wasser und Tinte bestehen aus winzigen Teilchen.“
     - „In Flüssigkeiten bewegen sich die Teilchen ständig. Die Teilchen
       bleiben nahe beieinander und wechseln ihre Nachbarn.“
     - „Bei höherer Temperatur bewegen sich die Teilchen im Mittel schneller.“
     - „Deshalb gelangen die Tintenteilchen im warmen Wasser schneller
       zwischen die Wasserteilchen. Die Tinte verteilt sich schneller.“
     - „Die Tintenteilchen verschwinden nicht. Sie verteilen sich nur.“

5. **5 · Der Tintenversuch im Teilchenmodell** (Animation, siehe unten)
   - Frage: „Beobachte die Tintenteilchen im kalten und im warmen Wasser.
     Beschreibe den Unterschied.“
   - Sofort sichtbar: beide Kästen im Anfangszustand (Tintenteilchen als
     Gruppe).
   - Klick 1: Die Animation startet in beiden Kästen gleichzeitig.
   - Klick 2 und 3 (`bullets`):
     - „Im warmen Wasser bewegen sich die Teilchen schneller. Die
       Tintenteilchen verteilen sich schneller zwischen den Wasserteilchen.“
     - „In beiden Kästen sind es dieselben Teilchen. Es kommen keine dazu, und
       keine verschwinden.“

6. **6 · Wie ist ein Protokoll aufgebaut?**
   - Frage: „Nenne die fünf Teile eines Protokolls in der richtigen
     Reihenfolge. Gib jeweils an, was hineingehört.“
   - Lösung (`bullets`, je ein Klick, Begriff fett):
     - „Titel: Name des Versuchs, zum Beispiel ‚Tinte in kaltem und warmem
       Wasser‘.“
     - „Aufbau: Material und eine beschriftete Skizze.“
     - „Durchführung: Was wir nacheinander tun.“
     - „Beobachtung: Was wir sehen. Ohne Erklärung.“
     - „Auswertung: Wir erklären die Beobachtung, zum Beispiel mit dem
       Teilchenmodell.“

7. **7 · In welchen Teil gehört der Satz?**
   - Lead: „Laura hat Sätze für ihr Protokoll aufgeschrieben.“
   - Frage: „Ordne jeden Satz dem richtigen Teil des Protokolls zu.“
   - Kontext `fill-table`, Spalten „Satz“ und „Teil des Protokolls“, zweite
     Spalte als Lücke, Zeilen in dieser (gemischten) Reihenfolge:
     1. „Im warmen Wasser verteilt sich die Tinte schneller als im kalten.“ →
        Beobachtung
     2. „Tinte in kaltem und warmem Wasser“ → Titel
     3. „Im warmen Wasser bewegen sich die Teilchen im Mittel schneller.“ →
        Auswertung
     4. „Wir geben in jedes Glas vorsichtig einen Tropfen Tinte.“ →
        Durchführung
     5. „Zwei gleiche Bechergläser, kaltes und warmes Wasser, Tinte“ → Aufbau
   - Lücken einzeln in Leserichtung, danach `note`: „Teilchen kann man nicht
     sehen. Sätze mit Teilchen gehören deshalb in die Auswertung, nicht in die
     Beobachtung.“

Alle Arbeitsaufträge sind vollständige deutsche Sätze mit Operator (Beschreibe,
Entscheide, Begründe, Nenne, Beurteile, Erkläre, Beobachte, Ordne zu). Die
Aufgabentitel zählen von 1 bis 7. Zähle die Zustände selbst und nenne die Summe
im README (Richtwert: 5 + 5 + 5 + 6 + 4 + 6 + 7).

Sprechernotizen (Referentenansicht), knapp:

- Folie 2: Das Foto ist eine Momentaufnahme. Glas A ist am beschlagenen Glas
  als warm zu erkennen. Das Absinken der Tinte im kalten Wasser kommt daher,
  dass Tinte etwas schwerer als Wasser ist; das erklärt das einfache
  Teilchenmodell hier nicht.
- Folie 3: Variable, die verändert wird (Temperatur), alles andere gleich
  halten. Das Foto zeigt bewusst einen ungeplanten Unterschied.
- Folie 5: Modell – nicht maßstabsgetreu. Farben nur zur Unterscheidung.
  Absinken und Strömungen sind nicht dargestellt.
- Folie 7: Häufigster Fehler: Teilchen in der Beobachtung.

## Animation (Folie 5)

Zwei gleich große Kästen nebeneinander, Überschriften „kaltes Wasser“ und
„warmes Wasser“, darunter klein „Vergrößerter Ausschnitt · Modellbild – nicht
maßstabsgetreu · Farben nur zur Unterscheidung“. Stil wie die Teilchenkästen
in `nut5-aggregatzustaende` (weißer Kasten, Rand `#8aa6c0`) und die Animation
von Folie 6/8 der ersten Stunde.

- **Teilchen:** Wasserteilchen `#DF8B35` mit Rand `#8C4B14` wie bisher,
  Tintenteilchen blau (`#3550C8`, Rand `#1F2F80`). Alle Teilchen gleich groß
  (Radius wie in den Kästen des Vorgängermoduls). In beiden Kästen dieselbe
  Anzahl (Richtwert 50–70 Wasserteilchen und 8–10 Tintenteilchen) und dieselbe
  Startanordnung.
- **Flüssig:** Der Kasten ist mit Teilchen gefüllt wie eine Flüssigkeit: nahe
  beieinander, ungeordnet, mit leerem Raum dazwischen; die Teilchen zittern und
  wechseln ihre Nachbarn. Keine gasförmigen Lücken, kein Wasserspiegel.
- **Start:** Die Tintenteilchen bilden eine kompakte Gruppe in der Mitte des
  Kastens (der Tropfen). Kein Absinken, keine Strömung, keine Schwerkraft.
- **Kalt / warm:** Einziger Unterschied ist die mittlere Geschwindigkeit
  (warm etwa 2,5-mal so schnell). Nach Ablauf (Richtwert 15 s) sind die
  Tintenteilchen im warmen Kasten deutlich über den Kasten verteilt, im kalten
  noch überwiegend beisammen. Danach bleibt das Bild stehen (oder läuft ruhig
  weiter, ohne sich weiter zu verändern, falls stehenbleiben unnatürlich
  wirkt).
- **Bedienung:** Start mit dem Weiter-Klick (Schritt 1). Eine kleine
  Schaltfläche „Nochmal“ setzt beide Kästen zurück und startet neu; ihr Klick
  löst kein Weiter aus. Die Animation läuft nur, solange Folie 5 aktiv ist,
  und stoppt beim Verlassen (`cancelAnimationFrame`). Rückwärts vor Schritt 1
  zeigt wieder den Anfangszustand.
- **Deterministisch:** Zufall nur über einen festen Seed (wie `seeded` in der
  ersten Stunde), damit jeder Lauf und jeder Test gleich aussieht. Ein kleiner
  Prüfzugang (z. B. `window.__nut5Tinte.step(ms)` und `.state()`) erlaubt dem
  Prüfskript, die Simulation ohne Echtzeit vorzuspulen.
- **Bewegung reduzieren:** Bei `prefers-reduced-motion: reduce`, im Druck und
  in der PDF zeigt Schritt 1 sofort den Endzustand ohne Animation.
- **Referentenansicht:** Die Referentenansicht entfernt die IDs der kopierten
  Folien. Die Animation darf deshalb nicht über IDs gefunden werden (Klassen
  oder `data-`Attribute), und sie muss in Haupt- und Referentenansicht
  synchron laufen oder in der Referentenansicht den Endzustand zeigen.

Generator: Es gibt noch keine Animationsfolie. Erweitere
`build-html-presentation.mjs` gezielt und nur optional, z. B.
`context.kind: "particle-mixing"` mit `boxes` (`label`, `speed`), Anzahl,
Seed und Dauer. Das zugehörige Skript und CSS werden nur eingebunden, wenn eine
Folie das Merkmal nutzt. Ohne das Merkmal bleibt jede Ausgabe byteweise gleich:
Erzeuge alle vorhandenen Präsentationen, die `build-html-presentation.mjs`
nutzen, vor und nach der Änderung in einen Prüfordner unter `tmp/` und
vergleiche sie. Ergänze das neue Feld (und gegebenenfalls JPEG im
Bildkontext) in `presentations/MANIFEST-PRAESENTATION.md` und kurz in
`manifest-wiederholungs-praesentationen.md`.

## Darstellung

- Folien 2 und 3: Fotos oben nebeneinander, gleich groß; die Lösung darunter
  über die ganze Breite, sie verdeckt die Fotos nicht. Die Fotos sind auf
  Folie 2 so groß, dass Fäden, Wolken und Tröpfchen erkennbar sind.
- Folie 5: Frage oben, Kästen in der Mitte, Lösung darunter; die Kästen
  springen beim Aufdecken der Lösung nicht.
- Folie 7: Tabelle über die ganze Breite, erste Spalte breiter
  (`firstColumnWidth`), Hinweis am unteren Rand.
- Schrift mindestens 20 px (Grundfläche 1280 × 720). Reicht der Platz nicht,
  zuerst Abstände und Bildgrößen anpassen, nicht den Text kürzen.

## Abgleich und Prüfung

- Die beiden Merksätze stimmen zeichengleich mit der ersten Stunde
  (`praesentation-erste-stunde-teilchenmodell.html`, Folien 7 und 8) überein;
  das Prüfskript vergleicht sie.
- Das Prüfskript stellt sicher:
  - höchstens 8 Folien (genau 7);
  - „Atom“, „Molekül“, „Dampf“, „Diffusion“ und „Luft zwischen“ kommen nicht
    vor;
  - die Lösungen von Folie 2 enthalten das Wort „Teilchen“ nicht;
  - Bildunterschriften und `alt`-Texte der Fotos enthalten weder „warm“ noch
    „kalt“;
  - Animation: in beiden Kästen gleiche Teilchenzahl, gleicher Radius, gleiche
    Startpositionen; Zahl der Teilchen bleibt während der Simulation gleich;
    nach der Laufzeit ist die mittlere Entfernung der Tintenteilchen von ihrem
    Schwerpunkt im warmen Kasten deutlich größer als im kalten; kein Teilchen
    verlässt seinen Kasten; vor Schritt 1 läuft keine Animation, nach dem
    Verlassen der Folie kein `requestAnimationFrame` mehr.
- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-nut5-tintenversuch.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), erste und
  letzte Folie sowie die Referentenansicht. Keine Lösung ist vor ihrem Klick
  sichtbar.
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser, bei Folie 5 zusätzlich
  Anfangs- und Endzustand; Screenshots unter `tmp/`. Ohne Playwright das
  Prüfskript trotzdem ablegen und im Bericht nennen, was nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in
`../unterricht/wissen/natur-und-technik/klasse-5/Teilchenmodell und Aggregatzustände.md`
im Abschnitt Material die Wiederholungspräsentation zum Tintenversuch als
vorhanden ein (Pfad in `informatik-material`, wie beim ersten Eintrag) und
aktualisiere `stand`. Weitere Dateien in `../unterricht` bleiben unverändert.
