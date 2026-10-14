# Manifest: Wiederholungspräsentationen

Dieses Manifest gilt für neue und überarbeitete Wiederholungspräsentationen in
`informatik-material`, unabhängig davon, ob ihre HTML-Datei direkt bearbeitet
oder aus einer `presentation.json` erzeugt wird. Für den Generator gelten
zusätzlich die technischen Angaben in
[`presentations/MANIFEST-PRAESENTATION.md`](presentations/MANIFEST-PRAESENTATION.md).
Für Informatik 7 legt zusätzlich
[`inf7/MANIFEST-PRAESENTATIONEN.md`](inf7/MANIFEST-PRAESENTATIONEN.md)
den Stundenaufbau aus Wiederholung, Einführung und abschließendem Arbeitsauftrag
sowie die fortlaufende Nummer der Zusatzlinks fest.

## Ablage und Name

- Die fertige Datei liegt im passenden Fach- oder Themenordner und heißt immer
  `wiederholungs-praesentation.html`, zum Beispiel
  `inf7/wiederholungs-praesentation.html` oder
  `inf10/1-Datenbanken/wiederholungs-praesentation.html`.
- Wenn ein Ordner mehrere Wiederholungspräsentationen benötigt, erhält jede
  Einheit einen eigenen Unterordner. So bleibt der Dateiname eindeutig.
- Generator, Moduldateien und gegebenenfalls Bilder liegen unter
  `presentations/`. Bei generierten Präsentationen trägt `outputHtml` in der
  `presentation.json` den endgültigen Pfad ein. Die HTML-Ausgabe und die
  Quelldaten müssen inhaltlich übereinstimmen.

## Inhalt und Darstellung

- Eine Aufgabenansicht zeigt die Frage sofort beim Öffnen. Der Arbeitsauftrag
  ist kurz, enthält bei Bedarf den Operator (`Beschreibe`, `Skizziere` usw.) und
  alle Angaben, die für eine eindeutige Lösung nötig sind.
- Einleitungstext erscheint nur, wenn er für die Aufgabe gebraucht wird. Er
  darf kleiner gesetzt werden als die Frage; ebenso darf die Frage in
  Operatorenschreibweise bei Platzbedarf kleiner sein. Beides muss aus
  Präsentationsabstand lesbar bleiben.
- Sichtbarer Text bleibt auf das Nötige beschränkt. Kurzer Titel, Frage,
  erforderliche Daten oder Bausteine und Lösung genügen. Doppelte Aussagen,
  ausführliche Arbeitsanweisungen, Bildunterschriften und Bedienhinweise
  entfallen, sofern sie keine notwendige Information liefern.
- Bilder, Bausteine und Diagramme tragen die Aufgabe, wenn sie den Sachverhalt
  klarer zeigen als Fließtext. Die Schrift bleibt aus Präsentationsabstand
  lesbar und auch die längste Lösung passt vollständig auf die Folie.
- Lösungen zu `Beschreibe`-Aufgaben erscheinen als knappe Stichpunkte. Bei
  `Skizziere ein Klassendiagramm` erscheint eine tatsächliche Skizze mit
  Klassen, Beziehung und passenden Multiplizitäten. Bei Algorithmik-Aufgaben
  kann die Lösung als geordnete Bausteinfolge oder Struktogramm erscheinen.
  Die Lösung enthält die fachlich nötigen Schritte und keine langen
  Erläuterungen neben der Darstellung.

## Klickfolge

1. Zuerst ist nur die Aufgabe sichtbar.
2. **Ein Klick auf `Weiter` zeigt die vollständige Lösung zur aktuellen
   Aufgabe.** Die Frage und ihr Kontext dürfen dabei sichtbar bleiben.
3. Der nächste Klick auf `Weiter` öffnet die nächste Aufgabe ohne Lösung.
4. `Zurück` durchläuft dieselben Zustände in umgekehrter Reihenfolge.

Die Pfeiltasten und vorhandene Präsentationstasten folgen derselben Klickfolge.
Es gibt keinen separaten Button `Lösung anzeigen`. Am Anfang beziehungsweise
Ende ist die nicht verfügbare Navigation deaktiviert. Eine vorhandene
Referentenansicht zeigt den aktuellen Zustand und den Zustand nach dem nächsten
Klick korrekt an. Die Aufgabenanzeige bleibt während Frage und Lösung bei
derselben Aufgabennummer.

## Umsetzung und Prüfung

- Für eine generierte Fragefolie enthält `slides[]` in der `presentation.json`
  `kind: "question"`, `question`, optional `lead` und `solution`. Der vorhandene
  Generator unterstützt `solution.kind: "bullets"` mit `items` sowie
  `solution.kind: "class-diagram"` mit `left`, `right`, `leftMultiplicity` und
  `rightMultiplicity`. Für Baumaufgaben gibt es `context.kind: "tree-paths"`
  sowie `solution.kind: "tree-diagram"`; Tabellenschemata können mit
  `solution.kind: "schema"` dargestellt werden. Tabellenaufgaben verwenden
  `context.kind: "fill-table"` und `solution.kind: "table-fill"`; fehlende
  Werte und Korrekturen erscheinen gemeinsam beim Lösungsklick. SQL-Abfragen
  verwenden `context.kind: "sql"` oder `solution.kind: "sql"` mit `lines`.
  Die Frage ist
  sofort sichtbar; `solution` ist der erste Weiter-Schritt. Bei direkt
  geschriebenem HTML gilt dieselbe Klickfolge.
- Die Aufgaben und Lösungen werden mit dem zugrunde liegenden
  Unterrichtsmaterial abgeglichen. Fachliche Angaben wie Fremdschlüssel,
  Reihenfolgen und Multiplizitäten werden vor der Ausgabe geprüft.
- Im Browser jede Aufgabe vor und nach dem Lösungsklick prüfen: `Weiter`,
  `Zurück`, Tastatur, erste und letzte Aufgabe, lange Lösungen, Bild- und
  Diagrammdarstellung sowie gegebenenfalls Referentenansicht. Die Folien
  dürfen keinen abgeschnittenen Text enthalten.

Referenzdateien: `inf7/wiederholungs-praesentation.html` für Algorithmik und
`inf10/1-Datenbanken/wiederholungs-praesentation.html` mit den Quelldaten in
`presentations/modules/inf10-abfrage-aufgabe-3-beziehungen/presentation.json`.
