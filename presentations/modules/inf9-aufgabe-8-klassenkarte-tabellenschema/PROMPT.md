# Prompt: Wiederholungspräsentation Inf9 – Klassenkarte und Tabellenschema

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt eine Wiederholungspräsentation zu Lernmodul 7, Reiter 4 („Relevante
Attribute wählen“) und Reiter 5 („Die Klassenkarte“), sowie zu Lernmodul 8
(„Vom Modell zum Tabellenschema“) des Informatik-9-Datenbankmoduls. Sie setzt
die Präsentation „Objektkarten wiederholen“ fort und übernimmt deren Aufbau.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
mit **genau sechs Fragen**: vier zur **Klassenkarte**, zwei zum
**Tabellenschema**. Keine Titelfolie, keine Merksatzfolie, keine Zusatzaufgaben.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - als Vorlage für Aufbau und Gestaltung
     `presentations/modules/inf9-aufgabe-8-objektkarte/` (`presentation.json`,
     `README.md`, `PROMPT.md`) und `presentations/scripts/build-inf9-objektkarte.mjs`
   - für eine modulbezogene `layout.css` samt Einbindung
     `presentations/modules/inf9-aufgabe-6-group-by/layout.css` und
     `presentations/scripts/build-inf9-group-by.mjs`
   - den Generator `presentations/scripts/build-html-presentation.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht`, Ordner
   `faecher/informatik/klasse-9/2-Datenbanken/`:
   - `modellierung.js` (gemeinsame Logik für Lernmodul 7 und 8):
     `KLAUS_ROWS`, `STEMS_STUDENT`, `MIA_VALUES`, `miaCardData`,
     `schuelerClassCard`, `COMPARE_ROWS`/`COMPARE_SOLUTION`, `schemaText`,
     `DATATYPE_INFO`, `GIFT_SAMPLE`, `MERKSAETZE`, `renderAuswahl` (7, Reiter 4),
     `renderKlassenkarte` (7, Reiter 5), `renderTabelle` (8, Reiter 1) und
     `renderGeschenke` (8, Reiter 2)
   - `sicherungsblatt-aufgabe-7-loesungen.tex`, Abschnitte 2 und 3
   - `sicherungsblatt-aufgabe-8-loesungen.tex`, Abschnitte 1, 2 und 4
   - In `modellierung.js` tragen die Aufgaben 8.1.1 bis 8.1.4 intern noch die
     Nummern 6.1 bis 6.4.
3. Ablage:
   - Moduldaten: `presentations/modules/inf9-aufgabe-8-klassenkarte-tabellenschema/`
     mit `presentation.json`, `README.md` (Inhalt, Quellen, Folienfolge, Bau- und
     Prüfaufruf) und `layout.css`
   - `id`: `inf9-aufgabe-8-klassenkarte-tabellenschema`
   - Ausgabe (`outputHtml`):
     `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-8-Klassenkarte-und-Tabellenschema.html`
   - `solutionReveal: "step-by-step"`
   - Bauskript: `presentations/scripts/build-inf9-klassenkarte-tabellenschema.mjs`
     analog zu `build-inf9-objektkarte.mjs`, zusätzlich mit Einbindung der
     `layout.css` (Titel: „Informatik 9 · Aufgabe 8 · Klassenkarte und
     Tabellenschema wiederholen“)
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Alle sechs Folien sind mit den Typen in `presentations/MANIFEST-PRAESENTATION.md`
   darstellbar (Angaben je Folie unten). Dazu gehören durchgestrichene
   Kartenteile (`strike`) und `solution.note` bei Stichpunkten neben einer Karte.
   Platzanpassungen stehen nur in der `layout.css` des Moduls. Die Vorschauen der
   Referentenansicht haben keine `id`; einzelne Folien werden deshalb über
   `aria-label` oder Klassen angesprochen.
6. Im Arbeitsverzeichnis können fremde, nicht eingecheckte Änderungen liegen,
   auch am Generator und an den Manifesten. Lass sie unverändert und setze
   nichts zurück.

## Klassenkarte mit zwei oder drei Bereichen

Die Präsentation enthält diese Information genau einmal, als letzten Schritt von
Aufgabe 2:

> Bei Datenbanken verwenden wir diese einfache Klassenkarte mit zwei Bereichen.
> Bei der Programmierung verwenden wir später eine Klassenkarte mit drei
> Bereichen.

Das ist ein Ausblick. Der dritte Bereich wird weder benannt noch gezeichnet noch
abgefragt; alle gezeigten Klassenkarten haben zwei Bereiche. Die Information
steht nicht in den Lernmodulen, sondern ist eine Vorgabe der Lehrkraft. Vermerke
das in der `README.md`.

## Daten aus den Lernmodulen (nicht verändern, nichts hinzuerfinden)

- Objektkarte von Klaus vor dem Streichen (`KLAUS_ROWS`), Kopf
  `schüler1 : SCHÜLER`:
  ```text
  name = "Klaus Petersen"
  geburtsdatum = 23.05.2011
  wohnort = "Sauerlach"
  klassenstufe = 9
  istBrillenträger = FALSCH
  notendurchschnitt = 2.33
  istGlücklich = WAHR
  haarfarbe = "rot"
  ```
  Gestrichen werden `istBrillenträger` und `haarfarbe` (nicht relevant) sowie
  `istGlücklich` (ändert sich ständig).
- Objektkarte von Mia (`miaCardData`), Kopf `schüler2 : SCHÜLER`:
  `name = "Mia Hofmann"`, `geburtsdatum = 14.02.2011`,
  `wohnort = "Holzkirchen"`, `klassenstufe = 9`, `notendurchschnitt = 1.8`
- Klassenkarte `SCHÜLER` mit Datentypen (`STEMS_STUDENT`): `name` Text,
  `geburtsdatum` Datum, `wohnort` Text, `klassenstufe` Ganzzahl,
  `notendurchschnitt` Fließkommazahl
- Geschenkidee (`GIFT_SAMPLE`), Kopf `idee1 : GESCHENKIDEE`:
  `bezeichnung = "Puzzle"`, `preis = 14.99`, `fürPerson = "Oma"`,
  `anlass = "Geburtstag"`, `bereitsGekauft = FALSCH`
- **Schreibweise des Tabellenschemas** (Stand 2. Dezember 2026): runde Klammern,
  jedes Attribut in einer eigenen Zeile, `attribut:Datentyp` ohne Leerzeichen,
  Strichpunkt zwischen zwei Attributen, kein Strichpunkt nach dem letzten. Ältere
  Fassungen mit anderer Schreibweise gelten nicht mehr.
- Schlüssel (`PS`, `FS`) kommen in diesen Lernmodulen nicht vor und werden nicht
  ergänzt.

## Folienfolge (6 Aufgaben)

1. **1 · Relevante Attribute auswählen** (Lernmodul 7.4.1)
   - Frage: „Nenne die drei Attribute, die für die Schülerverwaltung gestrichen
     werden, und begründe deine Auswahl.“
   - Kontext: `cards` mit `layout: "right"`, vollständige Objektkarte
     `schüler1 : SCHÜLER` mit allen acht Zeilen. Kein Lead, sonst reicht die
     Höhe nicht.
   - Lösung (`bullets`, je ein Klick):
     - „istBrillenträger ist für den Zweck nicht relevant.“
     - „haarfarbe ist für den Zweck nicht relevant.“
     - „istGlücklich ändert sich ständig.“
   - Mit jedem Stichpunkt wird das genannte Attribut gleichzeitig in der
     Objektkarte durchgestrichen (`strike` mit passendem `step`).

2. **2 · Aufbau einer einfachen Klassenkarte** (Lernmodul 7, Reiter 5; Gegenstück zu
   Aufgabe 2 der Objektkarten-Präsentation)
   - Frage: „Beschreibe den Aufbau einer einfachen Klassenkarte.“
   - Kontext: `cards` mit `layout: "right"`, leere Klassenkarte (eckig,
     blaugrau); die Pfeile „Bereich 1“ und „Bereich 2“ sind von Beginn an
     sichtbar (`labels` ohne `step`).
   - Lösung (`bullets`, je ein Klick; ab dem zweiten Stichpunkt erscheint
     gleichzeitig der passende Text in der Karte, über `step` und `blank: true`):
     - „Eine einfache Klassenkarte hat zwei Bereiche, die durch eine Linie getrennt
       sind.“
     - „Oben steht nur der KLASSENNAME.“ (Kopf: `KLASSENNAME`)
     - „Unten stehen nur die Attributnamen, ohne Werte.“ (Zeilen: `attribut1`,
       `attribut2`, `…`)
   - `note` als eigener letzter Schritt: die Information zu zwei und drei
     Bereichen, wörtlich wie oben, am unteren Folienrand.
   - Die Form (eckige Ecken) wird hier nicht abgefragt; sie folgt in Aufgabe 3.

3. **3 · Klassenkarte und Objektkarte vergleichen** (Lernmodul 7.5.3)
   - Lead: „Ein Haken (✓) bedeutet, dass die Angabe aufgeführt wird. Ein Kreuz (✗)
     bedeutet, dass sie nicht aufgeführt wird.“
   - Frage: „Vergleiche die Klassenkarte mit der Objektkarte, indem du die
     Tabelle ergänzt.“
   - Kontext: `fill-table`, Lösung: `table-fill`; die acht Lücken erscheinen
     einzeln, zeilenweise von links nach rechts:

     | | Klassenkarte | Objektkarte |
     |---|---|---|
     | Attribute | [✓] | [✓] |
     | Attributwerte | [✗] | [✓] |
     | Bezeichner | [KLASSENNAME] | [objektname : KLASSENNAME] |
     | Form | [eckige Ecken] | [abgerundete Ecken] |
   - Haken sind grün, das Kreuz ist rot (`layout.css`).
   - Layout: Die erste Spalte wird über `layout.css` schmaler, die beiden anderen
     werden gleich breit. `objektname : KLASSENNAME` steht in einer Zeile. Beim
     Probebau wurde dieser Eintrag mit den Standardbreiten umgebrochen;
     `firstColumnWidth: "22%"` allein half nicht.

4. **4 · Klassenkarte skizzieren** (Lernmodul 7.5.2)
   - Frage: „Skizziere anhand der Objektkarte die zugehörige Klassenkarte.“
   - Kontext: `cards` mit `layout: "right"`, Objektkarte `schüler2 : SCHÜLER` von
     Mia mit allen fünf Zeilen, von Beginn an sichtbar. Kein Lead.
   - Lösung links: `cards` mit einer Klassenkarte (`shape: "class"`), die
     schrittweise entsteht: erst die Karte mit Kopf `SCHÜLER`, dann die Zeilen
     `name`, `geburtsdatum`, `wohnort`, `klassenstufe` und `notendurchschnitt`
     einzeln. Beide Karten stehen auf gleicher Höhe (`layout.css`).

5. **5 · Datentypen wählen** (Lernmodul 8.1.1)
   - Lead: „Zur Auswahl stehen die Datentypen Text, Ganzzahl, Fließkommazahl,
     Datum und Wahrheitswert.“
   - Frage: „Gib für jedes Attribut der Klasse SCHÜLER den passenden Datentyp
     an.“
   - Kontext: `fill-table`, Lösung: `table-fill`; die fünf Datentypen erscheinen
     einzeln:

     | Attribut | Wert bei Klaus | Datentyp |
     |---|---|---|
     | name | "Klaus Petersen" | [Text] |
     | geburtsdatum | 23.05.2011 | [Datum] |
     | wohnort | "Sauerlach" | [Text] |
     | klassenstufe | 9 | [Ganzzahl] |
     | notendurchschnitt | 2.33 | [Fließkommazahl] |

6. **6 · Tabellenschema schreiben** (Lernmodul 8.1.2, übertragen auf die
   Musterlösung zu Reiter 2 „Geschenkideen“; dadurch kommt auch der
   Wahrheitswert vor)
   - Frage: „Schreibe anhand der Objektkarte das Tabellenschema für die Klasse
     GESCHENKIDEE.“
   - Kontext: `cards` mit `layout: "right"`, Objektkarte `idee1 : GESCHENKIDEE` mit
     allen fünf Zeilen, von Beginn an sichtbar. Kein Lead.
   - Lösung, Zeile für Zeile:
     ```text
     GESCHENKIDEE (
       bezeichnung:Text;
       preis:Fließkommazahl;
       fürPerson:Text;
       anlass:Text;
       bereitsGekauft:Wahrheitswert
     )
     ```
   - `note` als eigener letzter Schritt: „Jedes Attribut steht mit seinem
     Datentyp in einer eigenen Zeile. Zwischen zwei Attributen steht ein
     Strichpunkt.“
   - Verwende `solution.kind: "sql"` mit `lines` und `note`. Die Typen `schema`
     und `schemas` passen nicht: Sie schreiben `name: Typ` ohne Strichpunkte und
     decken das Schema nicht zeilenweise auf.
   - Layout: Schema und Hinweis stehen links untereinander, die Objektkarte rechts.
     Setze in `layout.css` Frage, Karte und Lösungskasten höher und verkleinere die
     Schrift, bis alle sieben Zeilen samt Hinweis sichtbar sind.

Alle Aufgaben sind vollständige deutsche Sätze mit Operator (Nenne … und
begründe, Beschreibe, Vergleiche, Skizziere, Gib an, Schreibe). Kein `Deute`.
Einleitungstexte verraten die Lösung nicht.

Nicht enthalten sind wegen der Höchstzahl von sechs Fragen die vier Schritte von
der Realität zum Modell (8.1.3) und die Zuordnung Klasse – Tabelle, Attribut –
Spalte, Objekt – Zeile (8.1.4).

## Abgleich vor der Ausgabe

- Werte, Attribut-, Objekt- und Klassennamen stimmen exakt mit `modellierung.js`
  und den beiden Sicherungsblättern überein, einschließlich Umlauten
  (`schüler1`, `SCHÜLER`, `istBrillenträger`, `istGlücklich`, `fürPerson`).
- Aufgabe 3 entspricht inhaltlich `COMPARE_SOLUTION`, Aufgabe 5 `STEMS_STUDENT`, Aufgabe 6
  `GIFT_SAMPLE.schema` zeichengenau.
- Hat sich eine Quelle seit diesem Prompt geändert, gilt die Quelle. Nenne die
  Abweichung in deiner Rückmeldung.
- Objektkarten sind abgerundet und orange, Klassenkarten eckig und blaugrau.

## Prüfung

- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf9-klassenkarte-tabellenschema.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten), erste und letzte
  Aufgabe, Referentenansicht; jede Lösung vor dem Klick verborgen; jeder Klick
  deckt genau einen Schritt auf. Erwartet werden 40 Zustände
  (4 + 5 + 9 + 7 + 6 + 9).
- Bei 1280 × 720 sowie einer kleineren und einer größeren Fenstergröße:
  keine abgeschnittenen Texte, keine Überlappung von Frage, Karte, Tabelle und
  Lösung. Besonders prüfen: die achtzeilige Karte in Aufgabe 1, die Zeile
  „Bezeichner“ in Aufgabe 3, die vollständige Lösung mit Hinweis in den
  Aufgaben 2 und 6.
- Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
- `git status` zeigt nur die neuen Moduldateien, das neue Bauskript, die neue
  HTML-Ausgabe und gegebenenfalls Prüfdateien unter `tmp/` als eigene Änderungen.
