# Prompt: Übungsblatt zur Kurzarbeit – Bedingte Wiederholung und bedingte Anweisungen (Inf 7)

Erstelle ein Übungsblatt (2 Seiten DIN A4, PDF) plus eine separate Musterlösung (PDF) für die Vorbereitung auf eine Kurzarbeit in Informatik, Klasse 7 (Gymnasium Bayern, Algorithmik mit Roboterwelt/Struktogrammen).

## Orientierung an der Vorlage

Gestaltung und Sprache sollen sich eng an `inf7/Arbeitshefte-Kapitel/Inf7-Arbeitsheft-5a-Bedingte-Anweisungen-Arbeitsblatt.pdf` anlehnen (bitte vorher ansehen). Die Situationen müssen aber **neu** sein – keine der Aufgaben aus der Vorlage (markiertes Feld färben, ein Feld nach rechts falls frei, Hindernis rechts → nach oben, Murmel aufheben/ablegen auf dem aktuellen Feld, Murmel im Loch ablegen) wiederverwenden.

Layout-Vorgaben:
- Kopfzeile: links „INFORMATIK 7 | ALGORITHMIK“ (blau, fett), rechts „Übung zur Kurzarbeit“; dünne Linie darunter.
- Großer blauer Titel „Kontrollstrukturen kombinieren“, darunter Zeile „Name ____ Klasse ____ Datum ____“.
- Kurzer Kasten „Erinnerung“ (beiger/oranger Merksatz-Stil wie in der Vorlage) mit den drei Mustern nebeneinander oder untereinander: bedingte Wiederholung („wiederhole solange Bedingung“ mit eingerücktem Block „Sequenz“), einseitig bedingte Anweisung (FALSCH-Zweig durchgestrichen), zweiseitig bedingte Anweisung.
- Aufgabenüberschriften blau und nummeriert („1. Beschreibe das Struktogramm“ usw.).
- Situationen als hellblaue „Karten“ links/rechts neben dem Text mit kleinen Rasterfeldern und denselben Symbolen wie in der Vorlage: Roboter (blaues Gesicht), Hindernis (braune Mauer), Murmel (oranger Kreis), markiertes Feld (kleine Raute in der Ecke), Loch (schwarzer Kreis). Jede Karte mit kurzer Beschriftung („Fall 1“, „Fall 2“ …).
- Struktogramme sauber als Vektorgrafik (Nassi-Shneiderman): Bedingte Anweisung mit Dreieck, „WAHR“ links, „FALSCH“ rechts, leerer Zweig durchgekreuzt; bedingte Wiederholung als Kopfzeile „wiederhole solange …“ mit linkem Rand und eingerücktem Rumpf.
- Schreibflächen: Kästchenraster für Text, Punktraster für Struktogramme/Zeichnungen (wie in der Vorlage).
- Fußzeile: „Gestaltung nach dem Arbeitsheft von Dr. Wolfgang Pfeffer und Patrick Löffler“ und Seitenzahl „1 / 2“.

Erlaubte Bausteine (nur diese verwenden, auch in der Lösung):
- Anweisungen: „Gehe ein Feld nach rechts / links / oben / unten.“, „Färbe das aktuelle Feld.“, „Hebe die Murmel auf.“, „Lege eine Murmel ab.“
- Bedingungen: „Ist rechts / links / oben / unten ein Hindernis?“, „Ist das aktuelle Feld markiert?“, „Liegt auf dem aktuellen Feld eine Murmel?“, „Steht der Roboter auf einem Loch?“, jeweils auch mit „nicht“ / „kein“.
- Schleife: „wiederhole solange …“

Sprache: kurze, klare Sätze auf Niveau Klasse 7, Arbeitsaufträge mit Operatoren (beschreibe, finde, korrigiere, entwirf, zeichne).

## Seite 1

### 1. Beschreibe das Struktogramm
Auftrag: „Beschreibe in ganzen Sätzen, was der Roboter macht. Gehe dabei auf die Wiederholung und auf beide Bedingungen ein: Was passiert, wenn die Bedingung wahr ist, was, wenn sie falsch ist? Wann hört der Roboter auf?“

Struktogramm mit **einer bedingten Wiederholung (solange)** und **zwei bedingten Anweisungen** im Schleifenrumpf, z. B. Situation „Der Roboter kontrolliert einen Flur“ (Startfeld links, Mauer am rechten Ende, auf einigen Feldern Murmeln, einige Felder markiert):

```
wiederhole solange rechts kein Hindernis ist
│ ┌ Liegt auf dem aktuellen Feld eine Murmel? ┐
│ │ WAHR: Hebe die Murmel auf.  │ FALSCH: (leer) │
│ ┌ Ist das aktuelle Feld markiert? ┐
│ │ WAHR: Färbe das aktuelle Feld. │ FALSCH: Lege eine Murmel ab. │
│ Gehe ein Feld nach rechts.
```

(Ein einseitiger und ein zweiseitiger Fall. Die konkrete Situation darf abgewandelt werden, muss aber eindeutig und mit den Bausteinen umsetzbar sein.) Daneben eine Situationskarte mit einer Beispielreihe aus 5–6 Feldern. Darunter ca. 6 Zeilen Kästchenraster.

Optional als Teilaufgabe b) (klein, zum Nachverfolgen): „Der Roboter startet in der abgebildeten Situation. Kreuze bzw. färbe ein, wie die Reihe am Ende aussieht.“ – mit einem leeren Raster zum Eintragen. Achte darauf, dass das letzte Feld vor der Mauer nicht mehr bearbeitet wird (Schleife bricht vorher ab), und thematisiere das in der Lösung.

### 2. Finde und korrigiere die Fehler
Situation (neu, in Text + zwei Situationskarten „Fall 1“/„Fall 2“ mit unterschiedlichen Abständen): z. B. „Der Roboter soll nach unten gehen, bis er auf einem Loch steht. Unterwegs soll er jede Murmel aufheben. Auf dem Loch angekommen, legt er eine Murmel ab.“

Abgedrucktes Struktogramm mit **genau 3 Fehlern** (Anzahl im Auftrag nennen), z. B.:
- Schleifenbedingung verdreht („wiederhole solange der Roboter auf einem Loch steht“ statt „… nicht auf einem Loch steht“),
- „Gehe ein Feld nach unten.“ steht fälschlich im WAHR-Zweig der bedingten Anweisung statt danach im Schleifenrumpf (→ Roboter bleibt ohne Murmel stehen / Endlosschleife),
- „Lege eine Murmel ab.“ steht innerhalb statt nach der Schleife.

Auftrag: „a) Markiere die drei Fehler im Struktogramm und erkläre jeweils kurz, was der Roboter falsch machen würde. b) Zeichne das korrigierte Struktogramm.“ Platz: ca. 4 Zeilen Kästchenraster + Punktraster für das Struktogramm.

## Seite 2

### 3. Entwirf ein Struktogramm
Neue Situation mit zwei Testfällen unterschiedlicher Größe, z. B.: „Der Roboter steht unten in einer Spalte und soll nach oben gehen, bis über ihm eine Mauer ist. Unterwegs färbt er jedes markierte Feld. Oben angekommen legt er eine Murmel ab.“

Anforderungen an die Lösung (auch im Auftrag als Checkliste für die Schüler nennen):
- genau eine bedingte Wiederholung (solange),
- darin mindestens eine bedingte Anweisung,
- **außerhalb** der Wiederholung (davor oder danach) noch eine weitere Anweisung oder bedingte Anweisung.

Testfälle so gestalten, dass das oberste Feld direkt unter der Mauer nicht markiert ist (vermeidet das „letztes-Feld-Problem“) – oder in der Lösung zusätzlich die Variante mit bedingter Anweisung nach der Schleife zeigen. Großes Punktraster als Zeichenfläche.

### Bonusaufgabe für die Schnellen ★: Zeichne die passende Welt
Gegeben ist ein einfaches Struktogramm, z. B.:

```
wiederhole solange rechts kein Hindernis ist
│ Gehe ein Feld nach rechts.
┌ Liegt auf dem aktuellen Feld eine Murmel? ┐
│ WAHR: Hebe die Murmel auf. │ FALSCH: Lege eine Murmel ab. │
```

und eine kurze Beschreibung des Ergebnisses, z. B.: „Am Ende steht der Roboter direkt vor einer Mauer und hat eine Murmel aufgehoben. Er ist genau 4 Felder gegangen.“
Auftrag: „Zeichne in das Raster eine Startsituation (Roboter, Mauer, Murmel), die zu Struktogramm und Beschreibung passt.“ Bereitstellen: leeres Raster ca. 8 × 3 Felder plus kleine Legende der Symbole.

## Musterlösung (separate PDF, gleiches Layout, Kopfzeile rechts „Musterlösung“)
- Aufgabe 1: ausformulierte Beispielbeschreibung in ganzen Sätzen (inkl. Abbruchbedingung, beide Zweige, Hinweis auf das letzte Feld); ggf. Lösung zu 1b.
- Aufgabe 2: Fehler im Struktogramm rot markiert, jeweils ein Satz Begründung, korrigiertes Struktogramm.
- Aufgabe 3: vollständiges Struktogramm, kurz begründet; ggf. Alternativvariante.
- Bonus: eine mögliche Startsituation gezeichnet, Hinweis, dass mehrere Lösungen richtig sein können, solange Abstand und Murmelposition passen.

## Prüfe vor der Ausgabe
- Alle Struktogramme sind syntaktisch korrekt (Nassi-Shneiderman) und laufen in den abgebildeten Situationen fehlerfrei durch – jede Situation einmal gedanklich Schritt für Schritt nachspielen.
- Fehlerhaftes Struktogramm in Aufgabe 2 enthält genau 3 Fehler, nicht mehr.
- Keine Situation aus dem Vorlagenblatt wiederholt.
- Jede Seite passt auf genau eine DIN-A4-Seite, nichts abgeschnitten, Schreibflächen ausreichend groß.
- Speichere als `inf7/Arbeitshefte-Kapitel/Inf7-Kurzarbeit-Uebung-Kontrollstrukturen-Arbeitsblatt.pdf` und `…-Musterloesung.pdf`.
