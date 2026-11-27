# Manifest: Arbeitsblätter für Informatik 7, Physik 7 und Physik 8

Dieses Manifest legt fest, wie neue Arbeitsblätter (ABs) gestaltet und erzeugt
werden. Das Verzeichnis aller ABs mit Kopfangaben (Fach, Thema, Kürzel,
AB-Nummer) steht in [arbeitsblaetter.json](arbeitsblaetter.json). Jede tex-Datei
setzt dieselben Angaben am Dateianfang (`\abFach`, `\abThema`, `\abNummer`); bei
Änderungen beides gleich halten.

## Kopfzeile

- **Links:** Fach | Themengebiet, z. B. `Informatik 7 | Algorithmik`
  (im Satz in Großbuchstaben, blau, fett).
- **Rechts:** Lehrerkürzel `fra`. Auf Lösungsblättern davor `Musterlösung`,
  also `Musterlösung | fra`.
- **Keine** Zeile für Name, Klasse und Datum.
- Keine Zusätze wie „Übung zur Kurzarbeit“ im Kopf; so etwas gehört, falls nötig,
  in den Titel oder den Einleitungstext.

## Nummerierung (geplant, vorerst ausgesetzt)

- Arbeitsblätter in **Informatik 7, Physik 7 und Physik 8** werden künftig
  durchgezählt – je Fach eine eigene Zählung (AB 1, AB 2, … in Inf 7; eigene
  Zählung in Phy 7 und in Phy 8).
- Mit Nummer lautet der linke Kopf: `AB X | Informatik 7 | Algorithmik`.
- **Vorerst ohne AB-Nummer.** In `arbeitsblaetter.json` steht dafür
  `"nummerierung": false` und bei jedem Blatt `"ab": null`. Sobald die Zählung
  startet, `nummerierung` auf `true` setzen, die Nummern in der Liste eintragen
  und in der jeweiligen tex-Datei `\def\abNummer{X}` setzen; die Vorlage baut
  den Kopf dann automatisch mit „AB X | …“.

## Gestaltung

Vorbild ist `inf7/Arbeitshefte-Kapitel/Inf7-Arbeitsheft-5a-Bedingte-Anweisungen-Arbeitsblatt.pdf`:

- DIN A4, blaue Überschriften, nummerierte Aufgaben („1. Beschreibe …“).
- Merksätze/Erinnerungen in beigem Kasten mit orangem Rand.
- Situationen als hellblaue Karten mit Roboterwelt (Roboter, Mauer, Murmel,
  markiertes Feld, Loch).
- Struktogramme als Vektorgrafik nach Nassi-Shneiderman; leerer Zweig wird
  durchgekreuzt; Wiederholung als `wiederhole solange …`.
- Schreibflächen: Kästchenraster für Text, Punktraster für Struktogramme.
- Wenn Schüler selbst eine Welt zeichnen sollen, eine Legende mit
  **zeichenbaren Symbolen** angeben: Roboter = Quadrat mit Smiley,
  Mauer = Feld mit Kreuz, Murmel = Kreis, markiert = kleines Kreuz in der Ecke,
  gefärbt = Schraffur, Loch = ausgemalter Kreis.
- Fußzeile: „Gestaltung nach dem Arbeitsheft von Dr. Wolfgang Pfeffer und
  Patrick Löffler“ und Seitenzahl „x / n“.
- Zu jedem AB eine separate Musterlösung im selben Layout.

## Erzeugen: LaTeX

Arbeitsblätter werden als **LaTeX** gesetzt (pdfLaTeX, MiKTeX), damit sie direkt
bearbeitbar sind.

- Gemeinsame Vorlage: [vorlagen/latex/ab-vorlage.tex](vorlagen/latex/ab-vorlage.tex)
  mit Kopf/Fuß, Merkkasten, Situationskarten, Bonus-Kasten, Kästchen- und
  Punktraster, Struktogrammen (`struktogramm`, `\nsCmd`, `\nsIf`, `\nsLoop`) und
  Roboterwelt (`\welt` farbig bzw. `\welt[skizze]` mit zeichenbaren Symbolen,
  `\symbollegende`).
- Je AB ein Ordner mit `arbeitsblatt.tex`, `musterloesung.tex` und
  gemeinsamem `inhalt.tex`. Beispiel:
  [inf7/Arbeitshefte-Kapitel/latex-kurzarbeit-kontrollstrukturen/](inf7/Arbeitshefte-Kapitel/latex-kurzarbeit-kontrollstrukturen/README.md).
- Dokumentanfang:
  ```latex
  \def\abFach{Informatik 7}
  \def\abThema{Algorithmik}
  \def\abNummer{}          % leer = ohne AB-Nummer
  % \def\abLoesung{}       % nur in der Musterlösung
  \input{<relativer Pfad>/vorlagen/latex/ab-vorlage.tex}
  ```
- Zweimal kompilieren (Seitenzahl „x / n“), fertige PDFs neben den Ordner
  kopieren, Hilfsdateien (`.aux`, `.log`, `.out`) nicht einchecken.
- Struktogramme in den abgebildeten Situationen Schritt für Schritt
  nachspielen und das Ergebnis im README des AB-Ordners festhalten.
- Neue ABs in `arbeitsblaetter.json` eintragen.
