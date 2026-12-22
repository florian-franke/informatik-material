# Prompt: Wiederholungspräsentation NuT 5 – Teilchenmodell und Aggregatzustände

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der ersten Wiederholungspräsentation für Natur und
Technik 5 (Naturwissenschaftliches Arbeiten), Einheit 1 „Teilchenmodell“.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zur Natur-und-Technik-5-Einheit **Teilchenmodell und Aggregatzustände**. Sie
wiederholt die erste Stunde (Präsentation und Arbeitsblatt 1) und besteht aus
genau drei Aufgaben. Keine Titelfolie, keine Merksatzfolie, keine
Zusatzaufgaben.

Wie bei Informatik 10 und 11 erscheint die Frage sofort; die Lösung wird mit
**Weiter** Schritt für Schritt sichtbar (`solutionReveal: "step-by-step"`).
Sind alle Schritte sichtbar, öffnet der nächste Klick die nächste Aufgabe.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - als Vorlage für eine naturwissenschaftliche Präsentation mit
     Stichpunktlösungen `presentations/modules/phy7-magnetismus/`
     (`presentation.json`, `README.md`)
   - als Vorlage für Modulordner mit eigenem Bau- und Prüfskript und eigenen
     SVG-Bildern `presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/`
     mit `presentations/scripts/build-inf10-prog-bedingte-anweisung.mjs` und
     `presentations/scripts/test-inf10-prog-bedingte-anweisung.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht`:
   - Second-Brain-Notiz
     `wissen/natur-und-technik/klasse-5/Teilchenmodell und Aggregatzustände.md`
     (Lernziele, fachlicher Kern, Darstellungsentscheidungen)
   - Fehlvorstellungen `wissen/fehlvorstellungen/Zwischen Teilchen ist Luft.md`
     und `wissen/fehlvorstellungen/Teilchen verändern sich beim Zustandswechsel.md`
   - im Ordner `faecher/natur-und-technik/klasse-5/1-Teilchenmodell/`:
     `praesentation-erste-stunde-teilchenmodell.html` (Folien 4, 5, 7, 9 und 10
     mit Lehrerhinweisen, Farben der Teilchen und der Alltagsbilder) und
     `arbeitsblatt-1-teilchenmodell-loesungen.tex` (A1 Bildkarten, A3
     Teilchenkästen und Lückentext, A5 Pfütze)

   Nicht verwenden: `PROMPT-arbeitsblatt-1-teilchenmodell.md`,
   `material/Unterrichtsplan-Nickl.pdf` und die Dateien unter `../unterricht/tmp/`.
3. Ablage (neuer Fachordner, gleiche Struktur wie `inf10/` und `inf11/`):
   - Moduldaten: `presentations/modules/nut5-aggregatzustaende/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Bau- und Prüfaufruf) und den
     Bildern als SVG-Dateien im Modulordner; diese `PROMPT.md` bleibt im Ordner
   - Ausgabe (`outputHtml`):
     `nut5/1-Teilchenmodell/Wiederholungspräsentationen/NuT5-Lernmodul-1-Aggregatzustaende.html`
   - `solutionReveal: "step-by-step"`
   - Bauskript `presentations/scripts/build-nut5-aggregatzustaende.mjs`
     (Titel: „Natur und Technik 5 · Teilchenmodell · Aggregatzustände“)
   - Prüfskript `presentations/scripts/test-nut5-aggregatzustaende.mjs`
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Im Arbeitsordner liegen fremde, nicht committete Änderungen, auch am
   gemeinsamen Generator. Baue darauf auf. Kein `git stash`, kein
   `git checkout --` und kein `git restore`. Nichts committen.

## Fachliche Festlegungen (nicht verändern)

- **Zwei Ebenen trennen:** Alltag/Beobachtung (Stoffebene: Eis wird flüssig,
  Pfütze wird kleiner) und Modell/Vorstellung (Teilchenebene). In den Lösungen
  zuerst die Beobachtung, dann die Erklärung mit Teilchen.
- **Begriffe und Merksätze** genau wie in Präsentation Folie 7 und Arbeitsblatt A3:
  - Fest: „Die Teilchen schwingen um feste Plätze.“
  - Flüssig: „Die Teilchen bleiben nahe beieinander und wechseln ihre Nachbarn.“
  - Gasförmig: „Die Teilchen sind weit voneinander entfernt und bewegen sich
    frei durch den verfügbaren Raum.“
  - „Kräfte zwischen den Teilchen sorgen in festen und flüssigen Stoffen für
    Zusammenhalt.“
  - „Fest, flüssig und gasförmig sind Aggregatzustände eines Stoffes.“
- **Zwischen den Teilchen ist leerer Raum, keine Luft.** Teilchenabstände nie
  farbig füllen.
- **Die Teilchen bleiben beim Zustandswechsel dieselben:** gleiche Anzahl,
  Größe und Farbe; es ändern sich nur Anordnung, Abstände und Bewegung. Teilchen
  werden nicht flüssig, nicht größer und verschwinden nicht.
- Teilchen werden „Teilchen“ genannt, nicht Atome oder Moleküle. Keine
  Kelvin-Skala, keine Messwerte, kein Sonderfall Wasser (Eis weniger dicht als
  flüssiges Wasser); das Modell zeigt einen allgemeinen Modellstoff.
- Beim Trocknen keinen sichtbaren „Dampf“ zeichnen.
- Sprache für Klasse 5: kurze Hauptsätze, keine Fremdwörter außer
  „Aggregatzustand“ und „Teilchenmodell“.

## Bilder

Eigene SVG-Zeichnungen, keine Fotos und keine Bilder aus dem Netz. Stil und
Farben wie die Alltagsbilder der Präsentation (Folie 10) und die Bildkarten aus
Arbeitsblatt A1: Wasser `#88C8E9` mit Rand `#3F82B1`, Eiswürfel hellblau mit
Rand `#3979A5`, Boden `#8CA5B7`; Teilchen `#DF8B35` mit Rand `#8C4B14`.

- **Eiswürfel, der schmilzt:** Eiswürfel auf einer Unterlage, daneben eine
  kleine Schmelzwasserlache und ein bis zwei Tropfen. Am besten zwei Momente
  nebeneinander („vorher“: großer Eiswürfel ohne Lache; „später“: kleinerer,
  abgerundeter Eiswürfel in einer Lache).
- **Pfütze, die trocknet:** große Pfütze, Pfeil (Zeit vergeht), deutlich
  kleinere Pfütze am selben Ort; optional eine Sonne.
- Bildunterschriften verraten den Vorgang nicht: nur „Bild 1“ und „Bild 2“
  sowie „vorher“ / „später“, nicht „schmilzt“ oder „trocknet“.
- Teilchenkästen (Aufgabe 2): drei gleich große Kästen „fest“, „flüssig“,
  „gasförmig“ wie Arbeitsblatt A3 und Präsentation Folie 6: fest regelmäßiges
  Raster mit kleinsten Abständen, flüssig ungeordnet als zusammenhängende Gruppe
  am Boden mit etwas größeren Abständen, gasförmig wenige Teilchen mit großen
  Abständen im ganzen Kasten. In allen drei Kästen gleiche Teilchengröße und
  -farbe. Ohne Bewegungspfeile. Klein der Hinweis „Modellbild – nicht
  maßstabsgetreu“.

## Aufgaben (3)

1. **1 · Was passiert hier?**
   - Kontext: Bild 1 (Eiswürfel) und Bild 2 (Pfütze) nebeneinander, sofort
     sichtbar, bleiben während der Lösung sichtbar.
   - Frage: „Erkläre den Vorgang, den du auf den beiden Bildern beobachten
     kannst.“
   - Lösung (`bullets`, je ein Klick):
     - „Bild 1: Der Eiswürfel schmilzt. Das feste Eis wird flüssig.“
     - „Die Teilchen verlassen ihre festen Plätze. Sie bleiben nahe beieinander
       und wechseln ihre Nachbarn.“
     - „Bild 2: Die Pfütze trocknet. Sie wird kleiner.“
     - „Einige Teilchen verlassen die flüssige Pfütze und verteilen sich
       gasförmig in der Umgebung.“
     - „In beiden Fällen bleiben die Teilchen dieselben. Sie verschwinden nicht.
       Es ändern sich nur Anordnung, Abstände und Bewegung.“

2. **2 · Drei Aggregatzustände**
   - Frage (zwei Sätze, beide sofort sichtbar): „Nenne die drei
     Aggregatzustände. Beschreibe sie mit Hilfe des Teilchenmodells.“
   - Lösung in vier Klicks:
     1. „fest · flüssig · gasförmig“ (als drei Etiketten über den drei noch
        leeren, aber schon platzhaltenden Spalten)
     2. Spalte „fest“: Teilchenkasten und Merksatz „Die Teilchen schwingen um
        feste Plätze.“
     3. Spalte „flüssig“: Teilchenkasten und Merksatz „Die Teilchen bleiben nahe
        beieinander und wechseln ihre Nachbarn.“
     4. Spalte „gasförmig“: Teilchenkasten und Merksatz „Die Teilchen sind weit
        voneinander entfernt und bewegen sich frei durch den verfügbaren Raum.“
   - Note (fünfter Klick, über die ganze Breite): „Kräfte zwischen den Teilchen
     sorgen in festen und flüssigen Stoffen für Zusammenhalt. Zwischen den
     Teilchen ist leerer Raum.“
   - Noch nicht aufgedeckte Spalten halten ihren Platz frei; nichts verschiebt
     sich beim Aufdecken.

3. **3 · Hat Tom recht?**
   - Lead (Sprechblase oder Zitatkasten, sofort sichtbar): Tom sagt: „Die
     Teilchen bewegen sich mal mehr, mal weniger. Im festen Zustand ist wenig
     bis keine Luft zwischen den Teilchen. Im gasförmigen Zustand ist viel Luft
     zwischen den Teilchen.“
   - Frage: „Beurteile Toms Aussage. Entscheide, ob sie stimmt, und begründe
     deine Entscheidung.“
   - Lösung (`bullets`, je ein Klick):
     - „Die Aussage stimmt nicht.“ (fett)
     - „Richtig ist: Die Teilchen bewegen sich unterschiedlich stark. Im festen
       Zustand schwingen sie um feste Plätze, im gasförmigen bewegen sie sich
       frei. Im festen Zustand sind die Abstände klein, im gasförmigen groß.“
     - „Falsch ist: Zwischen den Teilchen ist keine Luft, sondern leerer Raum.
       Luft besteht selbst aus Teilchen.“ Mit diesem Klick wird im Zitat das
       Wort „Luft“ (beide Stellen) markiert; kann der Generator das nicht,
       bleibt das Zitat unmarkiert.
     - „So wäre es richtig: Im festen Zustand sind die Teilchen nahe
       beieinander, im gasförmigen weit voneinander entfernt. Dazwischen ist
       leerer Raum.“

Insgesamt 3 Folien und 17 Zustände: 6 + 6 + 5. Die Aufgabentitel zählen von 1
bis 3. Alle Arbeitsaufträge sind vollständige deutsche Sätze mit Operator
(Erkläre, Nenne, Beschreibe, Beurteile, Entscheide, Begründe).

## Generator

Wiederzuverwenden: `kind: "question"` mit `lead`, `solution.kind: "bullets"`
und `solutionReveal: "step-by-step"`. Prüfe, ob es bereits einen Kontext mit
eingebetteten Bildern gibt (`robot-board`, `visual`, eigene SVGs wie im
Inf10-Modul). Erweitere sonst gezielt und nur optional:

- **Bildkontext:** ein oder zwei Bilder mit `image`, `alt` und Unterschrift
  nebeneinander, sofort sichtbar, eingebettet in die HTML-Datei.
- **Spaltenlösung:** mehrere Spalten mit Bild und Text, die einzeln aufgedeckt
  werden und vorher ihren Platz freihalten (Aufgabe 2).
- **Markierung im Lead:** optional Textstellen, die mit einem bestimmten
  Lösungsschritt hervorgehoben werden (Aufgabe 3).

Ohne die neuen Merkmale bleibt die Ausgabe unverändert: Erzeuge alle
vorhandenen Präsentationen, die `build-html-presentation.mjs` nutzen, vor und
nach der Änderung in einen Prüfordner unter `tmp/` und vergleiche sie byteweise.
Ergänze neue Felder in `presentations/MANIFEST-PRAESENTATION.md` und kurz in
`manifest-wiederholungs-praesentationen.md`; dort zusätzlich `nut5/` als
Fachordner und das Namensbeispiel `NuT5-Lernmodul-1-Aggregatzustaende.html`.

## Darstellung

- Aufgabe 1: beide Bilder oben nebeneinander, gleich groß; die Lösung darunter
  über die ganze Breite und verdeckt die Bilder nicht.
- Aufgabe 2: drei gleich breite Spalten, Merksatz jeweils unter dem Kasten.
- Aufgabe 3: Zitat oben, Lösung darunter.
- Schrift mindestens 20 px (Grundfläche 1280 × 720); große, gut lesbare Schrift,
  da Klasse 5. Reicht der Platz nicht, zuerst Abstände und Bildgrößen anpassen,
  nicht den Text kürzen.
- Alle Bilder haben einen sinnvollen `alt`-Text, der den Vorgang ebenfalls nicht
  vorwegnimmt.

## Abgleich und Prüfung

- Merksätze stimmen zeichengleich mit Präsentation Folie 7 und Arbeitsblatt A3
  überein. Das Prüfskript vergleicht sie.
- Das Prüfskript stellt sicher: In keinem Lösungstext steht „Luft zwischen“
  außer in Toms Zitat; die Wörter „Atom“, „Molekül“ und „Dampf“ kommen nicht
  vor; in den drei Teilchenkästen haben alle Teilchen denselben Radius und
  dieselbe Farbe, die mittleren Nachbarabstände wachsen von fest über flüssig
  zu gasförmig.
- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-nut5-aggregatzustaende.mjs`
- Alle 17 Zustände vorwärts und rückwärts (Klick, Pfeiltasten, Hash), erste und
  letzte Folie sowie die Referentenansicht. Keine Lösung ist vor ihrem Klick
  sichtbar, in Aufgabe 2 auch kein Teilchenkasten.
- Keine Überläufe oder Überlappungen bei 1280 × 720, 1024 × 768 und
  1920 × 1080. Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
  Ohne Playwright das Prüfskript trotzdem ablegen und im Bericht nennen, was
  nicht geprüft wurde.

## Second-Brain nachführen

Trage nach der Fertigstellung in
`../unterricht/wissen/natur-und-technik/klasse-5/Teilchenmodell und Aggregatzustände.md`
im Abschnitt Material die Wiederholungspräsentation als vorhanden ein (Pfad in
`informatik-material`) und aktualisiere `stand`. Weitere Dateien in
`../unterricht` bleiben unverändert.
