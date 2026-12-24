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
  `franke-schule.de`, deren Dateien im benachbarten Repository `../unterricht`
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
| `outputHtml` | Optionaler Ausgabepfad relativ zum Repository, zum Beispiel `inf7/Wiederholungspräsentationen/Inf7-Lernmodul-1-JwInf-Sequenz.html`. Er muss innerhalb des Arbeitsbereichs liegen. Ein explizites Ausgabeargument beim Generator hat Vorrang. |
| `solutionReveal` | Für neue und überarbeitete Wiederholungen `"step-by-step"`: je ein Klick pro Stichpunkt, SQL-Zeile oder Tabellenlücke, gefolgt von einem eigenen Schritt für einen ergänzenden Hinweis. Ohne Angabe oder mit `"all-at-once"` bleibt bei bestehenden Modulen die bisherige gemeinsame Einblendung erhalten. Andere Lösungsarten behalten ihre fachlich zusammengehörige Darstellung. |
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
| `slides[].context` | Optional `kind: "tree-paths"` mit zwei Entscheidungswegen, `kind: "fill-table"` mit `headers` und `rows` oder `kind: "sql"` mit `lines` (optional `highlightLines` mit nullbasierten Zeilennummern, die sofort markiert erscheinen, und optional `tables` mit einem Tabellenausschnitt im Format von `context.kind: "tables"`, der zentriert unter der Anweisung steht; die Lösung erscheint dann am unteren Folienrand). Tabellenzellen mit `answer` sind zunächst leer; Zellen mit `wrong` und `answer` zeigen eine zu korrigierende Angabe. Optional setzt `firstColumnWidth` (zum Beispiel `"62%"`) die Breite der ersten Spalte, etwa für SQL-Anweisungen; ohne Angabe ist sie 38 % breit. |
| `slides[].context.kind: "cloze"` | Lückentext mit `sentences`: jede Satzzeile enthält Textteile und `{ "answer": "Wort" }` für eine Lücke. `solution.kind: "cloze-fill"` ergänzt optional `note`. Die Antwort erscheint direkt in der Lücke. Mit `solutionReveal: "step-by-step"` folgen die Lücken einzeln in Leserichtung, dann der Hinweis. |
| `slides[].context.kind: "tables"` | Eine bis drei Ausgangstabellen nebeneinander. `tables` enthält je Tabelle `name`, `headers` und `rows` aus Zeichenketten. Alle Datensätze sind sofort sichtbar; die Lösung erscheint beim Weiter-Klick. |
| `slides[].solution.kind: "table"` | Ergebnistabelle mit `name`, `headers` und `rows` aus Zeichenketten. Beim Lösungsklick ersetzt sie die Ausgangstabellen; die Frage bleibt sichtbar. |
| `slides[].solution.kind: "relationships"` | Ein oder zwei Beziehungsdiagramme in `diagrams`. Jedes Diagramm enthält zwei oder drei Klassennamen in `nodes` und je Verbindung einen Eintrag in `relations` mit `leftMultiplicity`, `rightMultiplicity` und optional `label`. Optional sind `title`, `note` je Diagramm sowie gemeinsame Stichpunkte in `items`. Damit lassen sich n:m-Beziehungen, Tabellenketten und Vergleiche darstellen. |
| `slides[].kind: "relationship-summary"` | Statische Abschlussfolie ohne Frage und ohne Einblendschritt. `diagram` enthält `kind: "recursive"`, `name`, `label`, `startMultiplicity` und `endMultiplicity`. Eine einzelne Klasse mit einer Schleife zeigt die rekursive Beziehung. `emphasis` erscheint fett, `explanation` und `strongExplanation` bilden die kleinere Erläuterung mit hervorgehobenem Schluss. |
| `relationship-summary` mit `diagram.kind: "pair"` | Statische Abschlussfolie mit einer einfachen Beziehung zwischen zwei Klassen: `diagram.nodes` (zwei Klassennamen) und `diagram.relation` mit `leftMultiplicity`, `rightMultiplicity` und optional `label`. `emphasis`, `explanation` und `strongExplanation` bilden den Merksatz. |
| `slides[].context.kind: "schemas"` | Ein bis drei Tabellenschemata nebeneinander in `schemas`. Jedes Schema hat optional `title` und in `tables` je Tabelle `name` und `columns` aus `name` und `type`. Die Karten sind gleich breit; bei drei Schemata ist die Schrift kleiner. |
| `slides[].solution.kind: "schema-verdicts"` | Nur zusammen mit einem Schema-Kontext. Jedes Schema benötigt dann `verdict` und `correct` (`true`/`false`). Die Bewertungen erscheinen in den Karten einzeln in Leserichtung, danach optional `note`. |
| `slides[].solution.kind: "schemas"` | Lösung aus ein bis drei Schemata (gleicher Aufbau wie der Kontext), zum Beispiel zwei Möglichkeiten eines Fremdschlüssels. Jede Möglichkeit ist ein eigener Klick, danach optional `note`. Ein vorhandener Schema-Kontext wird beim Aufdecken ausgeblendet. |
| `inlineCode` | Optional auf Modulebene (`true`): Text in Backticks (`` `x = 1;` ``) erscheint in Frage, Einleitung, Stichpunkten und Hinweisen als Code. Ohne das Merkmal bleiben Backticks unverändert. |
| `slides[].context.kind: "code"` | Java-Programm mit `language: "java"` und `lines`; optional `lineNumbers: true`, `highlightLines` (nullbasiert, sofort markiert) und `layout: "stacked"` (Code über der Lösung statt links daneben, für lange Zeilen). Hervorgehoben werden `int`, `double`, `String`, `boolean`, `true`, `false`, `if`, `else`, Texte, Zahlen, Kommentare und `System.out.println`. Stichpunkte einer `bullets`-Lösung dürfen hier `{ "text": "…", "highlightLine": 3 }` sein: Die genannte Zeile wird im selben Schritt wie der Stichpunkt markiert und bleibt markiert. |
| `slides[].solution.kind: "code"` | Java-Lösung mit `language: "java"` und `lines`; jede Zeile ist ein eigener Klick, danach optional `note`. |
| `slides[].solution.kind: "code-fill"` | Lückencode im `context.kind: "code"`: Eine Zeile darf dann eine Teileliste aus Java-Text und `{ "answer": "…" }` sein, zum Beispiel `[{ "answer": "int" }, " punkte4 = 110;"]`. Alle Lücken sind gleich breit (10 Zeichen) und erscheinen in Leserichtung einzeln, danach optional `note` unter dem Code. Beispiel: `presentations/modules/inf10-prog-aufgabe-1-spielstand/`. |
| `context.codeColumns`, `context.revealByRow` | Optional bei `context.kind: "fill-table"`: `codeColumns` (Spaltenindizes) setzt vorgegebene Zellen als Java-Code; `revealByRow: true` deckt alle Lücken einer Tabellenzeile gemeinsam auf, etwa für einen Schreibtischlauf. Beispiel: `presentations/modules/inf10-prog-aufgabe-1-variablen/`. Optional zeigt `context.code` (`lines`, optional `lineNumbers`) das Java-Programm links neben der Tabelle; der Hinweis steht dann über die ganze Breite darunter. Beispiel: `presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/` (Werte verfolgen). |
| `slides[].context.kind: "cards"` | Ein bis drei Objekt- oder Klassenkarten in `cards`. Jede Karte hat `shape: "object"` (abgerundet, orange) oder `"class"` (eckig, blaugrau), `head` und `lines`; optional `neutral: true` (gleiche neutrale Farbe für beide Formen, damit nur die Ecken unterscheiden), `tag` (Kennung über der Karte, z. B. „A“) und `labels` (`[{ "target": "head" \| "body", "text", "step"? }]`, Beschriftung mit Pfeil links neben Kopf- bzw. Attributbereich; ohne `step` sofort sichtbar). `head` und jede Zeile sind Text, `""` (leer) oder eine Teileliste wie im Lückentext mit `{ "answer", "step"?, "blank"? }`. Lücken ohne `step` erscheinen fortlaufend; `blank: true` zeigt vorher weder Platzhalter noch Unterstrich (leere Karte). Mit `solution.kind: "card-fill"` (optional `note`) erscheinen die Lücken direkt in der Karte. Bei einer `bullets`-Lösung neben der Karte setzt `layout: "right"` die Karte rechts und die Lösung links; `step` verbindet Kartenteile mit den Stichpunkten. Ein Teil `{ "strike": "…", "step": 1 }` steht sofort da und wird beim genannten Schritt rot durchgestrichen. Mit `layout: "right"` und `bullets` erscheint ein optionales `solution.note` nach dem letzten Stichpunkt als Hinweis am unteren Folienrand. Beispiele: `presentations/modules/inf9-aufgabe-8-objektkarte/`, `presentations/modules/inf9-aufgabe-8-klassenkarte-tabellenschema/`. |
| `slides[].solution.kind: "cards"` | Karten als Lösung (gleicher Aufbau wie der Kontext). Die Karte erscheint mit Kopf beim ersten Klick, danach jede Textzeile einzeln, dann optional `note` rechts daneben. |
| `slides[].context.kind: "robot-board"` | Aufgabenbild mit `image` (relativ zum Modulordner) und `alt`; Lösung als Struktogramm oder Stichpunkte. Das Bild bleibt beim Lösungsklick sichtbar. |
| `slides[].context.kind: "images"` | Ein oder zwei Bilder nebeneinander in `images`, je `image` (relativ zum Modulordner, eingebettet), `alt` und optional `caption`. Die Bilder stehen sofort sichtbar unter der Frage und bleiben während der Lösung sichtbar; die Lösung steht darunter über die ganze Breite. Beispiel: `presentations/modules/nut5-aggregatzustaende/`. |
| `slides[].solution.kind: "columns"` | Zwei bis vier Spalten in `columns`, je `label`, `image`, `alt` und `text`. Bei `step-by-step` erscheinen zuerst alle Überschriften gemeinsam, danach jede Spalte mit Bild und Text einzeln; noch verborgene Spalten halten ihren Platz frei. Optional `caption` (kleiner Hinweis unter den Spalten, erscheint mit der ersten Spalte) und `note` (letzter Schritt). |
| `slides[].trains` | Optional bei Fragefolien: ein oder zwei Arrays als Zug in `items` (je `name`, `type` `"String[]"` oder `"int[]"` und `cells` mit höchstens sechs Werten; `null` nur bei `String[]`). Lok mit Name und Typ, je Element ein Wagen mit Index und Ladung; ein zweiter Zug steht darunter im selben Raster. Der Zug ist sofort sichtbar, mit `reveal: "last"` erscheint er als eigener Klick nach der übrigen Lösung. Position über `layout.css` (`.train-figure`). Zeichnung in `scripts/array-train.mjs`. Beispiel: `presentations/modules/inf10-prog-aufgabe-5-string-array/`. |
| `slides[].context.kind: "particle-mixing"` | Teilchenanimation für eine Frage mit `solution.kind: "bullets"`: zwei oder drei gleich große Kästen in `boxes` (je `label` und `speed`, größer als 0 bis 5) mit einer Flüssigkeit aus `columns` × `rows` gleich großen Teilchen; die `tracer` Teilchen in der Kastenmitte sind andersfarbig (etwa ein Tintentropfen). `seed` und `duration` (Millisekunden, 3000–60000) machen den Ablauf wiederholbar; optional `caption` und `restartLabel` (Standard „Nochmal“). Die Kästen sind sofort im Anfangszustand sichtbar; Schritt 1 startet alle Kästen gleichzeitig, sie unterscheiden sich nur in der Geschwindigkeit. Die Stichpunkte folgen ab Schritt 2. Die Animation läuft nur auf der aktiven Folie; rückwärts vor Schritt 1 erscheint wieder der Anfangszustand. Bei reduzierter Bewegung, im Druck und in der Referentenansicht zeigt Schritt 1 sofort den Endzustand. Simulation und Laufzeit stehen in `scripts/particle-mixing.mjs`. Beispiel: `presentations/modules/nut5-tintenversuch/`. |
| `slides[].layoutClass` | Optionale zusätzliche CSS-Klasse der Folie (Kleinbuchstaben, Ziffern, Bindestriche) für das Modullayout, etwa größere Bilder auf einer einzelnen Folie. Die Referentenansicht entfernt die IDs kopierter Folien; Modullayouts verwenden deshalb diese Klasse statt `#folie-…`. |
| `slides[].leadMarks` | Optional bei einer Fragefolie mit `lead`: `[{ "text": "…", "step": 3 }]`. Alle Vorkommen von `text` in der Einleitung werden beim genannten Lösungsschritt farbig hinterlegt, zum Beispiel ein Fehler in einem Zitat. |
| `slides[].context.kind: "conditional-rule"` | Falls-Baustein mit `image`, `alt` und kurzen Erläuterungen in `items`; Lösung als Struktogramm. |
| `slides[].solution.kind: "struktogram"` | `nodes` enthält Befehle als Zeichenketten, feste Wiederholungen als `{ "repeat": 3, "body": [...] }`, bedingte Wiederholungen als `{ "until": "auf Loch", "body": [...] }` und Bedingungen als `{ "condition": "Bedingung?", "then": [...] }`. Ohne optionales `else` ist der Falsch-Zweig leer (∅ oder durchgezogene Diagonale). Bei `until` wird die Bedingung vor jedem Durchlauf geprüft; bei wahr wird die Schleife beendet. Die Elemente dürfen verschachtelt sein. Das vollständige Struktogramm erscheint bei einem Weiter-Klick. |
| `slides[].solution.notation: "java"` | Optional bei `solution.kind: "struktogram"`: Struktogramm zu Java-Code in der Schreibweise der Sicherungsblätter Informatik 10 (`true`/`false`, „–“ für den leeren Zweig, gleich hohe Spalten). `nodes` enthält Anweisungen als Zeichenketten und `{ "condition", "then", "else"?, "split"? }`; `split` (0.25 bis 0.75, sonst 0.5) ist der Anteil der `true`-Spalte. `else if` steht als weitere Bedingung in `else`. Bei `step-by-step` erscheinen Köpfe und Anweisungen einzeln in Zeichenreihenfolge, danach optional `note`. Kopfgesteuerte Schleifen stehen als `{ "while": "Bedingung", "body": [...] }` wie in Informatik 7: Kopf „wiederhole solange …“ (Text links) und linker Streifen bilden eine Fläche ohne waagrechten Strich, rechts unten stehen die Rumpfblöcke; Kopf und Streifen erscheinen im selben Schritt. Eine Schleife steht nur auf oberster Ebene und enthält nur Anweisungen als Zeichenketten; Schachtelung mit Bedingungen wird abgewiesen. Für die for-Schleife wie `\sgFor` im Sicherungsblatt 4 steht die Initialisierung als Anweisung vor der Schleife, die Veränderung im optionalen Feld `change`: Sie erscheint als letzter Rumpfblock und beim schrittweisen Aufdecken als eigener Schritt nach den übrigen Rumpfblöcken. |
| `context.struktogram` | Optional bei `context.kind: "code"`: `nodes`-Liste wie bei `notation: "java"`. Das Struktogramm steht sofort sichtbar rechts neben dem Code, auch bei `code-fill`; die Lösung erscheint darunter. |
| `slides[].context.kind: "struktogram"` | Nur ein Struktogramm (`nodes` wie oben) als Aufgabe, die Lösung ist `solution.kind: "code"` rechts daneben. |
| `slides[].kind: "code-struktogram"` | Statische Begriffsfolie ohne Frage und Einblendschritt: `nodes` (Struktogramm links), `code` mit `language: "java"`, `lines` und optional `branchLines` (`{ "if": [1], "else": [3] }`, nullbasiert, färbt die Codezeilen wie die Zweige) sowie `rule` (Merksatz). Für Schleifen färben `loop` (Kopfzeile) und `body` (Rumpfzeilen) wie Kopf und Balken (`#EAF3FA`) beziehungsweise Rumpf (`#E8F5EF`) im Struktogramm. Für die for-Schleife färbt `change` ganze Zeilen in der Veränderungsfarbe `#FFF3D6` (etwa `i++;` einer while-Fassung), `forHead` hinterlegt in Zeilen `for (A; B; C) {` nur die Bedingung B (`#EAF3FA`) und die Veränderung C (`#FFF3D6`); der Block `change` im Struktogramm erhält dieselbe Farbe. Leerzeilen in `lines` trennen etwa zwei Fassungen desselben Programms. Optional steht `result` als kurze Ergebniszeile unter dem Code. Mit optionalem `question` steht ein Auftrag über der Darstellung; `result` und `rule` erscheinen dann erst mit je einem Weiter-Klick. Beispiel für alle vier Einträge: `presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/`, für Schleifen `presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/`, für die for-Schleife `presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/`. |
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

Bei Ausgangs- und Ergebnistabellen kann `columnKeys` je Spalte `"PS"`, `"FS"`
oder `null` enthalten. Die Schlüsselkennzeichnung steht unter dem Spaltennamen.
Für Wiederholungspräsentationen bleibt `columnKeys` standardmäßig weg;
Kennzeichnungen werden nur bei fachlichem Bedarf oder auf ausdrücklichen
Wunsch ergänzt.
`context.kind: "tables"` unterstützt zusätzlich `compact: true` für Tabellen mit
bis zu fünf Datenzeilen und Schlüsselkennzeichnungen. Die kompakte Darstellung
hält Frage, Tabellen und Lösung auf derselben Folie lesbar.
`context.fitContent: true` beziehungsweise `solution.fitContent: true` bei
`solution.kind: "table"` zentriert die Tabellen mit ihrer natürlichen, aus den
Spalteninhalten bestimmten Breite. Die Diagramme für fachliche Klassenmodelle
zeigen die n:m-Beziehung direkt. Eine Tabellenkette mit Beziehungstabelle stellt
stattdessen die Datenbankumsetzung dar.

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

`kind: "relationship-summary"` hat keinen Einblendschritt. Der vollständige
Inhalt ist sofort sichtbar. Für eine Wiederholungsaufgabe ist dagegen immer
eine `solution` anzugeben; eine Frage ohne Lösung ist keine statische Folie.
Prüfungen bestimmen die Zustandszahl je Folie aus ihren tatsächlichen Schritten.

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
   Modulordner liegen. Ohne `--overwrite` überschreibt der Generator keine
   vorhandene Ausgabe. Für eine gezielte Aktualisierung der eigenen Ausgabe
   wird das Flag ausdrücklich angegeben. Modul-Quelldaten und HTML-Ausgabe
   werden gemeinsam aktualisiert.
4. Im Browser jede Folie und jeden Einblendschritt prüfen: Lesbarkeit,
   Linkziel, QR-Code, Code-Zuordnung, Rückwärtsnavigation und Vorschau in der
   Referentenansicht. Für `inf10-datenbanken` gibt es zusätzlich
   `scripts/test-html-presentation.mjs` als Funktionstest.
5. Nur bei Bedarf mit `scripts/print-html-pdf.mjs` eine PDF erzeugen. Darin
   sind alle Einblendungen sofort sichtbar; die PDF bildet keine Klickschritte ab.

Aufrufe vom Repository-Wurzelordner, zum Beispiel für Aufgabe 8:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-aufgabe-8-nm-beziehungen/presentation.json --overwrite
node presentations/scripts/test-inf10-nm-beziehungen.mjs
```

Für die Browserprüfung enthält `CODEX_PRESENTATION_NODE_MODULES` den Pfad zum
Node-Paketordner mit Playwright und `CODEX_BROWSER_EXECUTABLE` den Pfad zum
verwendeten Chromium-Browser. Die Pfade stammen aus der verfügbaren Laufzeit
und werden nicht als persönliche Rechnerpfade in den Prüfskripten festgelegt.
Das Beispiel testet zusätzlich Daten aus dem benachbarten Repository
`../unterricht`; diese Quellen müssen für den Datenabgleich vorhanden sein.
Die allgemeinen Anforderungen an Überarbeitung und Abnahme stehen im Abschnitt
[Automatisierte Erstellung und Überarbeitung](../manifest-wiederholungs-praesentationen.md#automatisierte-erstellung-und-überarbeitung).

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
