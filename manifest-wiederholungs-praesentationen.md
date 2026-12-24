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

- Fertige HTML-Wiederholungspräsentationen liegen je Themengebiet gemeinsam
  im Unterordner `Wiederholungspräsentationen/`, analog zu Informatik 10 und 11.
  Für Informatik 7 ist dies `inf7/Wiederholungspräsentationen/`. Natur und
  Technik 5 hat den Fachordner `nut5/`, zum Beispiel
  `nut5/1-Teilchenmodell/Wiederholungspräsentationen/`.
- Die Dateinamen folgen dem Muster
  `<Fach><Klasse>-Lernmodul-<Nummer>-<Thema>.html`, zum Beispiel
  `Inf10-Lernmodul-3-Beziehungen.html`,
  `Phy7-Lernmodul-1-Experiment-Magnetismus.html` oder
  `NuT5-Lernmodul-1-Aggregatzustaende.html` und
  `NuT5-Lernmodul-2-Tintenversuch.html`.
  Nummer und Thema entsprechen der jeweiligen Einheit. Teilnummern wie
  `3a` oder `5-1` bleiben erhalten; mehrere Präsentationen zur selben Nummer
  werden durch den Themennamen unterschieden.
- Jede Präsentation hat genau eine fertige HTML-Datei. Identische Kopien
  unter alten Pfaden werden nicht zusätzlich gepflegt.
- Generator, Moduldateien und gegebenenfalls Bilder liegen unter
  `presentations/`. Bei generierten Präsentationen trägt `outputHtml` in der
  `presentation.json` den endgültigen Pfad ein. Die HTML-Ausgabe und die
  Quelldaten müssen inhaltlich übereinstimmen.

## Quellen und Datenstand

- Vor der Erstellung werden das aktuelle Lernmodul und das zugehörige
  Sicherungsblatt samt Lösungen gelesen. Bei interaktiv erzeugten Tabellen
  gehören auch die eingebundenen JavaScript-Dateien zur fachlichen Quelle.
  Ältere Präsentationen dienen als Gestaltungsvorlage; ihre Daten und
  Themenüberschriften können inzwischen überholt sein.
- Die verwendeten Quelldateien werden im Modul dokumentiert, beispielsweise
  in `sourcePresentation` und einer kurzen `README.md`. Diese Herkunftsangaben
  ersetzen keinen inhaltlichen Abgleich.
- Ausgangszustand und spätere Ergänzungen werden getrennt übernommen. Eine
  neu einzutragende Tabellenzeile darf nicht bereits im Aufgabenkontext stehen.
  Zusätzliche Zuordnungen des aktuellen Lernmoduls dürfen gegenüber einer
  älteren Vorlage nicht verloren gehen.
- Tabellen- und Spaltennamen, IDs, Datentypen und Zuordnungen entsprechen den
  Quellen. Eine verkürzte Tabellenansicht darf Spalten weglassen, aber keine
  eigenen IDs oder weiteren Attribute erfinden. Jede Aufgabe bleibt mit den
  tatsächlich sichtbaren Daten eindeutig lösbar.

## Inhalt und Darstellung

- Eine Wiederholungspräsentation enthält höchstens sechs Fragen. Eine
  ausdrücklich gewünschte statische Merksatz- oder Abschlussfolie ohne Frage
  zählt nicht dazu. Bei mehr möglichen Aufgaben werden die wichtigsten Inhalte
  von Lernmodul und Sicherungsblatt ausgewählt.
- Eine Aufgabenansicht zeigt die Frage sofort beim Öffnen. Der Arbeitsauftrag
  ist kurz, beginnt mit einem gängigen Operator (`Beschreibe`, `Erkläre`,
  `Beurteile`, `Skizziere` usw.) und enthält
  alle Angaben, die für eine eindeutige Lösung nötig sind.
- Aufgaben werden immer als vollständige deutsche Sätze im Operatorenstil
  formuliert, zum Beispiel „Beurteile, ob ein Fremdschlüssel genügt.“ statt
  „Beurteile: Genügt ein Fremdschlüssel?“. Auch Anmerkungen und Einleitungstexte
  bestehen aus vollständigen deutschen Sätzen. Kurze Titel, Spaltennamen,
  Diagrammbeschriftungen und ausdrücklich gewünschte Merksätze bleiben möglich.
- `Deute` ist kein gängiger Operator für diese Wiederholungspräsentationen.
  Verwende passend zur Aufgabe beispielsweise `Beschreibe` oder `Erkläre`.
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
- Im fachlichen Klassendiagramm erscheint eine n:m-Beziehung direkt zwischen
  den beteiligten Klassen. Die Beziehungstabelle gehört zur Umsetzung in der
  Datenbank und wird in diesem Klassendiagramm nicht als weitere Klasse gezeigt.
- Eine rekursive Beziehung wird mit genau einer Klasse und einer Verbindung
  zurück zu dieser Klasse gezeigt. Die Multiplizitäten stehen an den beiden
  Verbindungsenden. Die Erläuterung unterscheidet die eine Klasse von den
  verschiedenen beteiligten Objekten.
- Tabellenausschnitte zeigen standardmäßig die ursprünglichen Spaltennamen
  ohne zusätzliche `PS`-/`FS`-Kennzeichnungen oder entsprechende Legenden.
  Solche Hinweise werden nur ergänzt, wenn der Arbeitsauftrag sie benötigt
  oder sie ausdrücklich gewünscht sind. Schlüssel dürfen weiterhin Inhalt
  einer Aufgabe oder Lösung sein.
- Bei einzeln dargestellten Tabellen richten sich die Spaltenbreiten nach
  Überschriften und Zellinhalten. Schmale Tabellen bleiben zentriert und
  werden nicht über die gesamte Folienbreite gestreckt. Dies gilt auch für
  Ergebnistabellen nach dem Lösungsklick. Zusammengehörige hervorgehobene
  Wortgruppen bleiben nach Möglichkeit in derselben Zeile.
- Bei Korrekturen werden Aufgabe, benötigter Kontext und Lösung gemeinsam
  angepasst. Entfällt ein Teilauftrag, entfallen auch die ausschließlich dazu
  gehörenden Lösungsteile. Einleitungstexte dürfen die gesuchte Antwort nicht
  unnötig vorwegnehmen.

## Klickfolge

1. Zuerst ist nur die Aufgabe sichtbar.
2. **Jeder Klick auf `Weiter` deckt genau einen weiteren Lösungsschritt auf.**
   Stichpunkte, SQL-Zeilen und Tabellenlücken erscheinen einzeln. Ergänzende
   Merksätze folgen als eigener Schritt. Die Frage und ihr Kontext bleiben sichtbar.
3. Erst nach der vollständigen Lösung öffnet der nächste Klick auf `Weiter`
   die nächste Aufgabe ohne Lösung.
4. `Zurück` durchläuft dieselben Zustände in umgekehrter Reihenfolge.

Die Pfeiltasten und vorhandene Präsentationstasten folgen derselben Klickfolge.
Es gibt keinen separaten Button `Lösung anzeigen`. Am Anfang beziehungsweise
Ende ist die nicht verfügbare Navigation deaktiviert. Eine vorhandene
Referentenansicht zeigt den aktuellen Zustand und den Zustand nach dem nächsten
Klick korrekt an. Die Aufgabenanzeige bleibt während Frage und Lösung bei
derselben Aufgabennummer.

Eine ausdrücklich gewünschte Erläuterungs- oder Abschlussfolie ohne Frage
zeigt ihren gesamten Inhalt sofort. Sie hat keinen Lösungsklick und erzeugt
keinen leeren Zwischenschritt. Nach einer vollständig gelösten Aufgabe führt
`Weiter` direkt auf diese Folie; `Zurück` führt zur vorherigen Lösung. Ist sie
die letzte Folie, ist `Weiter` bereits beim Öffnen deaktiviert.

## Umsetzung und Prüfung

- Für eine generierte Fragefolie enthält `slides[]` in der `presentation.json`
  `kind: "question"`, `question`, optional `lead` und `solution`. Der vorhandene
  Generator unterstützt `solution.kind: "bullets"` mit `items` sowie
  `solution.kind: "class-diagram"` mit `left`, `right`, `leftMultiplicity` und
  `rightMultiplicity`. Für Baumaufgaben gibt es `context.kind: "tree-paths"`
  sowie `solution.kind: "tree-diagram"`; Tabellenschemata können mit
  `solution.kind: "schema"` dargestellt werden. Tabellenaufgaben verwenden
  `context.kind: "fill-table"` und `solution.kind: "table-fill"`; fehlende
  Werte und Korrekturen erscheinen einzeln bei aufeinanderfolgenden Klicks. SQL-Abfragen
  verwenden `context.kind: "sql"` oder `solution.kind: "sql"` mit `lines`.
  Objekt- und Klassenkarten verwenden `context.kind: "cards"` (Lücken mit
  `solution.kind: "card-fill"`) oder `solution.kind: "cards"`; Objektkarten
  haben abgerundete, Klassenkarten eckige Ecken.
  Die Frage ist
  sofort sichtbar. Neue und überarbeitete Wiederholungen setzen auf Modulebene
  `solutionReveal: "step-by-step"` für Stichpunkte, SQL-Lösungen und Ausfülltabelle.
  Bei direkt
  geschriebenem HTML gilt dieselbe Klickfolge.
- Die Aufgaben und Lösungen werden mit dem zugrunde liegenden
  Unterrichtsmaterial abgeglichen. Fachliche Angaben wie Fremdschlüssel,
  Reihenfolgen und Multiplizitäten werden vor der Ausgabe geprüft.
- Im Browser jede Aufgabe vor und nach dem Lösungsklick prüfen: `Weiter`,
  `Zurück`, Tastatur, erste und letzte Aufgabe, lange Lösungen, Bild- und
  Diagrammdarstellung sowie gegebenenfalls Referentenansicht. Die Folien
  dürfen keinen abgeschnittenen Text enthalten.

## Automatisierte Erstellung und Überarbeitung

- Bei generierten Präsentationen werden zuerst die Modul-Quelldaten geändert
  und anschließend die HTML-Datei neu erzeugt. Dauerhafte Korrekturen nur an
  der erzeugten HTML-Datei sind zu vermeiden, da sie beim nächsten Erzeugen
  verloren gehen.
- Vorhandene Folientypen werden nach ihrer Funktion gewählt. Jede
  Wiederholungsaufgabe erhält `kind: "question"` und eine vollständige
  `solution`, damit die Frage sofort sichtbar ist. Eine statische Folie wird
  nicht als Frage ohne Lösung angelegt: Dieser Generatorfall blendet erst die
  Frage ein. Die unterstützten Typen und Felder stehen im
  [technischen Manifest](presentations/MANIFEST-PRAESENTATION.md).
- Für Beziehungsdiagramme steht `solution.kind: "relationships"` zur
  Verfügung. Die rekursive Abschlussdarstellung verwendet
  `kind: "relationship-summary"`. Natürliche Tabellenbreiten werden für den
  Aufgabenkontext mit `context.fitContent: true` und für die Ergebnistabelle
  mit `solution.fitContent: true` gesetzt. Ohne gewünschte Schlüsselhinweise
  entfällt `columnKeys`.
- Tabellenschemata zum Vergleichen stehen mit `context.kind: "schemas"`
  nebeneinander. `solution.kind: "schema-verdicts"` deckt je Schema eine
  Bewertung auf, `solution.kind: "schemas"` zeigt mehrere mögliche Schemata
  nacheinander. Eine statische Merksatzfolie zu einer einfachen Beziehung
  verwendet `kind: "relationship-summary"` mit `diagram.kind: "pair"`.
  Beispiel: `presentations/modules/inf10-aufgabe-10-1zu1-beziehungen/`.
- Java-Programme stehen mit `context.kind: "code"` (optional mit
  Zeilennummern) im Aufgabenkontext; `solution.kind: "code"` deckt eine
  Musterlösung Zeile für Zeile auf. Bei Fehlersuchen markiert ein Stichpunkt
  mit `highlightLine` die besprochene Zeile erst beim Aufdecken; die
  fehlerhaften Zeilen sind vorher nicht markiert. Schreibtischläufe verwenden
  eine Ausfülltabelle mit `codeColumns` und `revealByRow`. Mit `inlineCode`
  erscheinen Bezeichner und Anweisungen in Backticks auch im Fließtext als
  Code. Beispiel: `presentations/modules/inf10-prog-aufgabe-1-variablen/`.
  Lückencode verwendet `solution.kind: "code-fill"`; die Codezeilen enthalten
  dann Lücken `{ "answer": "…" }`, die einzeln in Leserichtung erscheinen.
  Beispiel: `presentations/modules/inf10-prog-aufgabe-1-spielstand/`.
- Arrays in Java-Aufgaben erscheinen mit `trains` als Zug wie in den
  Lernmodulen; der Endzustand kann mit `reveal: "last"` als letzter Klick
  folgen. Beispiel: `presentations/modules/inf10-prog-aufgabe-5-string-array/`.
- Struktogramme zu Java-Code stehen mit `context.struktogram` neben dem Code,
  mit `context.kind: "struktogram"` allein als Aufgabe oder mit
  `solution.kind: "struktogram"` und `notation: "java"` als schrittweise
  Lösung. Statische Begriffsfolien mit Struktogramm, Code und Merksatz verwenden
  `kind: "code-struktogram"`. Beispiel:
  `presentations/modules/inf10-prog-aufgabe-2-bedingte-anweisung/`.
  Die while-Schleife steht als `{ "while": …, "body": […] }` in der L-Form der
  Sicherungsblätter; Begriffsfolien färben Kopf und Rumpf (`branchLines` mit
  `loop` und `body`) und können eine Ergebniszeile `result` zeigen; mit
  `question` erscheinen Ergebniszeile und Merksatz erst nach Klicks. Werte
  verfolgen mit Code neben der Ausfülltabelle: `context.code`. Beispiel:
  `presentations/modules/inf10-prog-aufgabe-3-bedingte-wiederholung/`.
  Die for-Schleife wird wie im Sicherungsblatt 4 als Initialisierungsblock vor
  der Schleife und Veränderung `change` als letzter Rumpfblock gezeichnet; auf
  Begriffsfolien färben `branchLines` mit `forHead` und `change` die Teile des
  for-Kopfs. Beispiel: `presentations/modules/inf10-prog-aufgabe-4a-for-wiederholung/`.
- Bilder zur Beobachtung stehen mit `context.kind: "images"` über der Lösung.
  `solution.kind: "columns"` deckt zuerst Überschriften, dann Spalten mit Bild
  und Text einzeln auf (etwa drei Modellbilder). `leadMarks` hinterlegt Stellen
  einer Einleitung, etwa einen Fehler in einem Zitat, erst mit dem passenden
  Lösungsschritt. Beispiel: `presentations/modules/nut5-aggregatzustaende/`.
  Fotos aus dem Unterricht werden eng zugeschnitten (keine Personen
  erkennbar) und als JPEG eingebettet. Eine Teilchenanimation, etwa ein
  Versuch in kaltem und warmem Wasser, verwendet
  `context.kind: "particle-mixing"`: Schritt 1 startet sie, die Stichpunkte
  folgen. Mit `layoutClass` erhält eine einzelne Folie ein eigenes Modullayout.
  Beispiel: `presentations/modules/nut5-tintenversuch/`.
- Neue Darstellungen müssen vom Generator tatsächlich unterstützt und
  geprüft werden. Ein zusätzliches JSON-Feld allein erzeugt keine neue
  Darstellung. Änderungen am gemeinsamen Generator werden möglichst auf den
  neuen Folientyp oder das neue optionale Merkmal begrenzt.
- Bei Folienkorrekturen beziehen sich genannte Nummern zunächst auf die
  bisherige Fassung. Diese Zuordnung bleibt während der Überarbeitung
  nachvollziehbar, auch wenn zwischendurch Folien gelöscht werden. Erst danach
  werden Reihenfolge, Gesamtzahl, Navigation und Prüfungen an die fertige
  Fassung angepasst. Nicht betroffene Folien und vorhandene lokale Änderungen
  bleiben erhalten.
- Die Zustandszahl ergibt sich aus den tatsächlichen Einblendschritten jeder
  Folie. Bei sechs Aufgaben mit jeweils einem Lösungsklick und einer statischen
  Abschlussfolie sind es beispielsweise sieben Folien und 13 sichtbare Zustände.
  Tests dürfen nicht pauschal zwei Zustände für jede Folie voraussetzen.
- Automatische Prüfungen kontrollieren neben den Quelldaten auch Überläufe
  und Überlappungen von Frage, Tabellen, Diagrammen und Lösung, die fehlende
  vorzeitige Anzeige von Antworten sowie die gewünschte Tabellenbreite und
  Zentrierung. Zusätzlich zur Grundfläche 1280 × 720 wird die Skalierung bei
  mindestens einer kleineren und einer größeren Bildschirmgröße geprüft.
- Vorwärts- und Rückwärtsnavigation, Tastatur, gespeicherte Folienzustände
  sowie beide Vorschauen der Referentenansicht werden auch am Übergang zu
  statischen Folien geprüft. Die eigenständige HTML-Datei muss ohne
  Netzwerkzugriff funktionieren.
- Nach der letzten Inhalts- oder Layoutänderung wird die endgültige Ausgabe
  neu erzeugt und geprüft. Screenshots müssen zu dieser Ausgabe gehören;
  veraltete Bilder sind kein Prüfnachweis. Automatische Layoutprüfungen
  ersetzen nicht die Sichtprüfung jeder endgültigen Ansicht.
- Bei Änderungen am gemeinsamen Generator wird zusätzlich eine bestehende
  Präsentation frisch erzeugt und mit ihrer Vorlage verglichen. Kurzfristige
  Prüfdateien und Screenshots liegen unter `tmp/`; sie sind keine zusätzliche
  fertige Präsentation. Bau- und Prüfaufrufe werden im Modul dokumentiert.

Referenzdateien: `inf7/Wiederholungspräsentationen/Inf7-Lernmodul-2-Anweisungen-und-Sequenzen.html` für Algorithmik und
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-3-Beziehungen.html` mit den Quelldaten in
`presentations/modules/inf10-abfrage-aufgabe-3-beziehungen/presentation.json`.
Die Umsetzung von Tabellenvergleichen und einer statischen rekursiven
Abschlussfolie zeigt außerdem
`presentations/modules/inf10-aufgabe-8-nm-beziehungen/presentation.json` mit der
Prüfung `presentations/scripts/test-inf10-nm-beziehungen.mjs`.
