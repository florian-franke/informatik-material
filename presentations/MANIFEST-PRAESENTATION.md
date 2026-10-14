# Manifest für Modulpräsentationen

Dieses Manifest beschreibt die gemeinsamen Bestandteile und das Verhalten der
Präsentationen. Es gilt für neue Lernmodule, die mit den Skripten in
`presentations/scripts/` erstellt werden. Die konkreten Inhalte eines Moduls
stehen jeweils in `presentations/modules/<modul-id>/presentation.json`.
Für Wiederholungspräsentationen gilt zusätzlich
[`manifest-wiederholungs-praesentationen.md`](../manifest-wiederholungs-praesentationen.md).
Für Informatik 7 gilt außerdem das
[Manifest für Stundenpräsentationen](../inf7/MANIFEST-PRAESENTATIONEN.md).

## Ziel und Ausgabe

- Grundlage sind vorhandene Unterrichtsmaterialien und Lernmodule von
  `florian-franke.org`, deren Dateien im benachbarten Repository `../unterricht`
  liegen. Quellen und Lehrercodes müssen vor der Übernahme inhaltlich geprüft
  werden.
- Die bevorzugte Ausgabe ist eine eigenständige HTML-Datei im fachlich
  passenden Ordner, festgelegt durch `outputHtml`. Ohne diese Angabe bleibt
  `presentations/output/<modul-id>.html` der Standard. CSS, JavaScript,
  QR-Grafiken und verwendete Bilder sind eingebettet. Zum Öffnen der
  Präsentation ist keine Netzwerkverbindung nötig; die verlinkten Lernmodule
  benötigen sie gegebenenfalls weiterhin.
- Eine PDF kann als statische Druckfassung erzeugt werden. Die optionale PPTX
  ist ebenfalls statisch. Klickschritte und Referentenansicht gelten nur für
  die HTML-Ausgabe.
- Die erste Umsetzung `inf10-datenbanken` orientiert sich an den Folien 12 bis
  14 von `inf10/1-Datenbanken/Inf10-Instahub-mit-Website.pptx`.

## Daten eines Moduls

Pro Modul gibt es einen Ordner `presentations/modules/<modul-id>/` mit der
Datei `presentation.json`. QR-Dateien liegen meist in `qr/`, bei Bedarf Bilder
in `assets/`. `inf10-datenbanken` zeigt Modulfolien mit einem gemeinsamen
Einstiegslink; `inf7-jwinf-sequenz` zeigt bildgestützte Anleitungsfolien.

| Feld | Bedeutung und Regel |
| --- | --- |
| `id` | Eindeutige Modul-ID aus Kleinbuchstaben, Ziffern und Bindestrichen; bestimmt den Standardnamen der Ausgabe. |
| `outputHtml` | Optionaler Ausgabepfad relativ zum Repository, zum Beispiel `inf7/inf7-jwinf-sequenz.html`. Er muss innerhalb des Arbeitsbereichs liegen. Ein explizites Ausgabeargument beim Generator hat Vorrang. |
| `resources` | Sammlung benannter Ressourcen. Die Schlüssel werden von den Folien referenziert. |
| `resources.<name>.url` | HTTPS-Adresse, bevorzugt ein geprüfter Kurzlink. Sichtbarer Link und QR-Code müssen zum selben Ziel führen. |
| `resources.<name>.displayUrl` | Optionale kürzere Linkbeschriftung; das Linkziel bleibt unverändert `url`. |
| `resources.<name>.qr` | Pfad zur QR-Datei relativ zum Modulordner, zum Beispiel `qr/aufgabe1.svg`. Die Datei muss innerhalb des Arbeitsbereichs liegen. |
| `resources.<name>.websitePath` | Optionaler Pfad relativ zu `../unterricht`. Wenn angegeben, prüft der HTML-Generator, ob die Datei existiert. |
| `resources.<name>.teacherCode` | Optionaler Lehrercode. Fehlt er, gibt es für diese Ressource keinen Einblendschritt. |
| `resources.<name>.codeLabel` | Optionale Beschriftung vor dem Code; ohne Angabe lautet sie `Lehrercode`. |
| `slides` | Mindestens eine Folie mit `title`. Ohne `kind` ist sie eine Ressourcenfolie mit `resources` aus genau einem oder zwei Ressourcennamen in Anzeigereihenfolge. |
| `slides[].kind: "module"` | Aufgabenfolie mit genau einer Ressource und `instruction`. Zeigt den Link, QR-Code, die Klickanweisung und gegebenenfalls den einblendbaren Lehrercode. |
| `slides[].kind: "question"` | Fragefolie mit `question`, optionalem `lead` und optionaler `solution`; eine Ressource ist nicht nötig. Mit `solution` ist die Frage sofort sichtbar und die Lösung erscheint beim ersten Weiter-Klick. Ohne `solution` erscheint der Fragetext erst beim ersten Klick. |
| `slides[].solution` | Für Fragefolien: `kind: "bullets"` mit `items`, `kind: "class-diagram"` mit Klassen und Multiplizitäten, `kind: "tree-diagram"` mit `nodes` und `edges`, `kind: "schema"` mit Tabellenname und Spalten, `kind: "sql"` mit `lines` oder `kind: "table-fill"` zur Auflösung einer Ausfülltabelle. |
| `slides[].context` | Optional `kind: "tree-paths"` mit zwei Entscheidungswegen, `kind: "fill-table"` mit `headers` und `rows` oder `kind: "sql"` mit `lines`. Tabellenzellen mit `answer` sind zunächst leer; Zellen mit `wrong` und `answer` zeigen eine zu korrigierende Angabe. |
| `slides[].context.kind: "tables"` | Eine bis drei Ausgangstabellen nebeneinander. `tables` enthält je Tabelle `name`, `headers` und `rows` aus Zeichenketten. Alle Datensätze sind sofort sichtbar; die Lösung erscheint beim Weiter-Klick. |
| `slides[].solution.kind: "table"` | Ergebnistabelle mit `name`, `headers` und `rows` aus Zeichenketten. Beim Lösungsklick ersetzt sie die Ausgangstabellen; die Frage bleibt sichtbar. |
| `slides[].context.kind: "robot-board"` | Aufgabenbild mit `image` (relativ zum Modulordner) und `alt`; Lösung als Struktogramm oder Stichpunkte. Das Bild bleibt beim Lösungsklick sichtbar. |
| `slides[].context.kind: "conditional-rule"` | Falls-Baustein mit `image`, `alt` und kurzen Erläuterungen in `items`; Lösung als Struktogramm. |
| `slides[].solution.kind: "struktogram"` | `nodes` enthält Befehle als Zeichenketten, Wiederholungen als `{ "repeat": 3, "body": [...] }` und Bedingungen als `{ "condition": "Bedingung?", "then": [...] }`. Ohne optionales `else` ist der Falsch-Zweig leer (∅). Die Elemente dürfen verschachtelt sein. Das vollständige Struktogramm erscheint bei einem Weiter-Klick. |
| `slides[].kind: "link-summary"` | Schlussfolie mit `link` und `additionalLink` (je `url`, `text`; zusätzlich `additionalLink.label`). Optional stehen `instruction` und eine geordnete Liste `tasks` unter dem Hauptlink. Hauptlink und Arbeitsauftrag sind sofort sichtbar, der Zusatzlink erscheint bei Weiter. |
| `slides[].kind: "visual"` | Bildgestützte Anleitungsfolie. Benötigt `image` (relativer Bildpfad im Modulordner) und `visualStyle` (`login-button`, `login-form` oder `task`). Das Bild wird in die HTML-Datei eingebettet. |
| `slides[].kind: "repeat-example"` / `"repeat-rule"` | Einführungsfolien: vier gleiche Bewegungsbefehle und der entsprechende Wiederholungsblock. |
| `repeatTasks`, `slides[].kind: "repeat-task"`, `repeatTaskStep` | Vier Aufgaben zur Wiederholung mit fester Anzahl in fester Reihenfolge; `repeatTaskStep` (1–4) hebt die aktuelle Aufgabe hervor. |
| `slides[].reveal` | Optionaler Einblendschritt mit `label` und `text`, beispielsweise für einen Gruppencode. Der Text ist zunächst verborgen. |
| `sequence`, `slides[].sequenceStep` | Optionale Folge aus genau drei Aufgaben; `sequenceStep` (1–3) blendet die Reihenfolge ein und hebt den aktuellen Schritt hervor. |
| `sourcePresentation`, `teacherCodeSource` | Optionale Herkunftsangaben. Der HTML-Generator wertet diese Quellen nicht inhaltlich aus. |

Die QR-Grafik muss die unter `url` eingetragene Adresse tatsächlich codieren.
Das prüft der Generator nicht automatisch. Lehrercodes sind ihrer Aufgabe oder
ihrem Sicherungsblatt zuzuordnen. Für ein Quiz ohne eigenen Code darf der
zugehörige AB-Code verwendet werden, wenn die Beschriftung das klarstellt.

## Folienaufbau

Für DFD-Aufgaben unterstützt `slides[].context` zusätzlich `kind: "data-flow"`
mit den Textfeldern `input`, `threshold`, `comparison` und `output`. Die optionalen
Felder `yes` und `no` ergänzen eine WENN-Funktion mit den Eingängen Wahrheitswert,
Ja-Fall und Nein-Fall in dieser Reihenfolge. `numberedInputs: true` nummeriert
diese Eingänge. Als `solution.kind: "data-flow"` verwendet die Darstellung dieselben
Felder und zusätzlich `term` für den WENN-Term. Diagramm und Term erscheinen
gemeinsam beim ersten Weiter-Klick. Die Darstellung nutzt die DFD-Notation des
Lernmoduls Informatik 9, Aufgabe 5b.

- Format: 16:9 mit einer Grundfläche von 1280 × 720 Pixeln. Die HTML-Ansicht
  skaliert auf die verfügbare Bildschirmfläche.
- Ressourcenfolien zeigen ihren Titel sowie pro Ressource einen anklickbaren
  Link und einen anklickbaren QR-Code. Der Lehrercode steht unter dem
  zugehörigen Link: die Beschriftung in normaler Schrift, darunter der Code
  selbst groß, fett und in Festbreitenschrift auf weißem Kasten, damit er auch
  aus den hinteren Reihen lesbar ist.
- Bei einer Ressource steht der Link links und ein großer QR-Code rechts. Bei
  zwei Ressourcen erscheinen sie oben und unten, jeweils mit QR-Code rechts.
- Die Reihenfolge in `slides[].resources` bestimmt die Position und die
  Reihenfolge, in der vorhandene Lehrercodes eingeblendet werden.
- Bildfolien zeigen einen zugeschnittenen Screenshot. Falls `sequenceStep`
  gesetzt ist, steht darunter die feste Aufgabenfolge mit hervorgehobenem
  aktuellem Schritt. Screenshots müssen aus einer geprüften Oberfläche stammen;
  nicht erreichbare Ansichten dürfen nicht als echte Screenshots rekonstruiert
  werden.
- Die Gestaltung der bestehenden Referenzfolien bleibt bei Erweiterungen
  erhalten, sofern für ein neues Modul kein anderes Layout vereinbart wird.

## Klickschritte in der HTML-Präsentation

Der Zustand besteht aus der aktuellen Folie und der Anzahl bereits sichtbarer
Einblendungen auf dieser Folie (Lehrercodes oder `reveal`). Beim Öffnen ist
Folie 1 aktiv und keine Einblendung sichtbar.

| Aktion | Ergebnis |
| --- | --- |
| `Weiter`, Pfeil rechts, Bild ab oder Leertaste | Die nächste noch verborgene Einblendung erscheint. Sind alle sichtbar, folgt die nächste Folie. |
| `Zurück`, Pfeil links oder Bild auf | Die letzte Einblendung verschwindet. Am Folienanfang geht es zur vorherigen Folie mit allen dortigen Einblendungen sichtbar. |
| `Pos1` / `Ende` | Sprung zum Anfang ohne sichtbare Einblendungen beziehungsweise zum Ende mit allen Einblendungen der letzten Folie sichtbar. |

Auf einer Fragefolie mit `solution` ist die Frage sofort sichtbar; der erste
Klick zeigt die Lösung, der zweite führt zur folgenden Folie. Ohne `solution`
erscheint der Fragetext erst beim ersten Klick. Nicht vorhandene
Einblendungen erzeugen keinen Klickschritt. Vor dem ersten und
nach dem letzten Zustand ist die jeweilige Navigation deaktiviert. Die
Adresszeile speichert Folie und Einblendstand als Hash, zum Beispiel
`#folie-2-schritt-1`; ein solcher Link stellt den Zustand beim Öffnen wieder her.

## Referentenansicht

Die Schaltfläche `Referentenansicht` öffnet dieselbe HTML-Datei in einem
zweiten Fenster. Die Hauptansicht bleibt die Ansicht für das Publikum. Die
Referentenansicht zeigt:

1. **Aktuelle Folie:** genau den Stand der Hauptansicht.
2. **Nächste Folie:** genau den Stand nach einem weiteren Klick auf `Weiter`.
   Wenn dann ein Text erscheint, ist dies dieselbe Folie mit einer zusätzlichen
   Einblendung. Erst wenn keine Einblendung mehr aussteht, wird die folgende Folie
   gezeigt. Am Ende erscheint `Keine weitere Folie`.

Beide Fenster bleiben synchron. Die Schaltflächen `Weiter` und `Zurück` sowie
die Navigationstasten in der Referentenansicht steuern die Hauptansicht. Die
Hauptansicht hält den maßgeblichen Zustand und übermittelt ihn an das zweite
Fenster.

## Erstellung und Prüfung

1. Material, Zielseiten, Links, QR-Dateien und Lehrercodes für das Modul
   zusammentragen. QR-Inhalt, Kurzlink-Ziel und Code-Zuordnung manuell prüfen.
2. `presentation.json`, QR-Dateien und bei Bedarf Screenshots im Modulordner
   ablegen. Ressourcenfolien müssen auf vorhandene Ressourcennamen verweisen.
3. Mit `scripts/build-html-presentation.mjs` die HTML-Datei erzeugen. Der
   Generator prüft unter anderem HTTPS-Adressen, QR-Dateitypen, Pfadgrenzen
   und vorhandene `websitePath`-Dateien. Bildpfade müssen ebenfalls im
   Modulordner liegen. Der Generator überschreibt keine Ausgabe.
4. Im Browser jede Folie und jeden Einblendschritt prüfen: Lesbarkeit,
   Linkziel, QR-Code, Code-Zuordnung, Rückwärtsnavigation und Vorschau in der
   Referentenansicht. Für `inf10-datenbanken` gibt es zusätzlich
   `scripts/test-html-presentation.mjs` als Funktionstest.
5. Nur bei Bedarf mit `scripts/print-html-pdf.mjs` eine PDF erzeugen. Darin
   sind alle Einblendungen sofort sichtbar; die PDF bildet keine Klickschritte ab.

## Grenzen und Vertraulichkeit

Die HTML-Datei enthält alle Einblendtexte, auch Lehrercodes und Gruppencodes,
im Quelltext. Das Ausblenden ist eine Präsentationsfunktion, kein
Zugriffsschutz. Eine Datei mit solchen Codes sollte daher nicht öffentlich
veröffentlicht oder als Schülermaterial verteilt werden.

Der aktuelle Generator liest Lernmodule nicht selbstständig aus `../unterricht`
aus. Er erstellt Folien aus vorbereiteten Modul-Daten und unterstützt derzeit
ein oder zwei Ressourcen pro Ressourcenfolie sowie drei feste Bildstile.
Automatische Modulerkennung, Erzeugung von Kurzlinks oder QR-Codes und weitere
Folienlayouts sind noch nicht umgesetzt.
