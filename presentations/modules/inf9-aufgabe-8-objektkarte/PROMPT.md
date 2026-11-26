# Prompt: Wiederholungspräsentation Inf9 Aufgabe 8 – Objektkarten wiederholen

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt eine kurze Wiederholungspräsentation zum Einstieg in Aufgabe 8
(„Vom Modell zum Tabellenschema“) des Informatik-9-Datenbankmoduls. Sie
wiederholt die Objektkarte aus Aufgabe 7, an die Aufgabe 8 in Reiter 1
(„Aus Aufgabe 7“) direkt anknüpft.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
mit **genau vier Fragen** zur **Objektkarte**. Keine Titelfolie, keine
Merksatzfolie, keine Zusatzaufgaben.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - als Gestaltungs- und Bauvorlage
     `presentations/modules/inf9-aufgabe-6-group-by/` (`presentation.json`,
     `README.md`, `layout.css`) und `presentations/scripts/build-inf9-group-by.mjs`
   - den Generator `presentations/scripts/build-html-presentation.mjs`
2. Fachliche Quellen im Nachbarrepository `../unterricht`, Ordner
   `faecher/informatik/klasse-9/2-Datenbanken/`:
   - `modellierung.js` (gemeinsame Logik für Aufgabe 7 und 8), insbesondere
     `SNOW`, `BAUCH_LINES`, `BAUCH_SOLUTION`, `KLAUS_ROWS`, `STEMS_STUDENT`,
     `MIA_VALUES`, `miaCardData`, `COMPARE_ROWS`/`COMPARE_SOLUTION`,
     `renderObjektkarte` (Aufgabe 7, Reiter 3), `renderAuswahl`
     (Aufgabe 7, Reiter 4) und `renderTabelle` (Aufgabe 8, Reiter 1)
   - `aufgabe7.html`, `aufgabe8.html`, `aufgabe7-spezifikation.md`
   - `sicherungsblatt-aufgabe-7-loesungen.tex`, Abschnitt 2 „Objektkarte und
     Klassenkarte“ (Merkebox: „Eine Objektkarte beschreibt ein einzelnes
     Objekt: abgerundete Ecken, oben `objektname : KLASSENNAME`, darunter je
     Zeile `attribut = attributwert`.“)
   - Kartenstil aus den Sicherungsblättern: Objektkarten **abgerundet und
     orange**, Klassenkarten **eckig und blaugrau**; Kopf und Attributbereich
     durch eine waagrechte Linie getrennt.
3. Ablage:
   - Moduldaten: `presentations/modules/inf9-aufgabe-8-objektkarte/presentation.json`
     mit `README.md` (Inhalt, Quellen, Folienfolge, Bau- und Prüfaufruf) und,
     falls nötig, `layout.css`
   - Ausgabe (`outputHtml`):
     `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-8-Objektkarten-wiederholen.html`
   - `solutionReveal: "step-by-step"`
   - Bauskript: `presentations/scripts/build-inf9-objektkarte.mjs` analog zu
     `build-inf9-group-by.mjs` (Titel:
     „Informatik 9 · Aufgabe 8 · Objektkarten wiederholen“)
4. Erzeuge die HTML-Datei ausschließlich über den Generator. Korrigiere nie nur
   die erzeugte HTML-Datei.
5. Der Generator hat noch keinen Folientyp für Objekt- und Klassenkarten.
   Prüfe zuerst, ob vorhandene Typen (z. B. `type: "objects"` aus
   `inf11-aufgabe-6-0-objektorientierung`) passen. Andernfalls ergänze
   **minimal und wiederverwendbar** einen Kartentyp, z. B.
   `context.kind: "cards"` und `solution.kind: "card-fill"`, mit:
   - `cards[]` je mit `shape: "object" | "class"` (abgerundet/orange bzw.
     eckig/blaugrau), `head` (Text oder leer) und `lines[]` (Text oder leer)
   - optionalen Lücken `[...]` in `head` und `lines`, die wie bei
     `cloze-fill` einzeln farbig erscheinen
   - optionalen Bereichsbeschriftungen (`labels`) mit Hinweislinie auf Kopf-
     bzw. Attributbereich, die als Lösungsschritte einzeln erscheinen
   - optionaler Kartenkennung (`tag`, z. B. „A“, „B“) über der Karte
   - Ausgabe in Monospace, Kopf zentriert, Attributzeilen linksbündig
   Dokumentiere den neuen Typ in `presentations/MANIFEST-PRAESENTATION.md` und
   im Abschnitt „Umsetzung und Prüfung“ von
   `manifest-wiederholungs-praesentationen.md`. Bestehende Präsentationen
   müssen unverändert gebaut werden können.

## Daten aus den Lernmodulen (nicht verändern, nichts hinzuerfinden)

- Objekt `bauchUnten : KREIS` (unterer, gestrichelter Kreis des Schneemanns):
  ```text
  mitteX = 30
  mitteY = 0
  radius = 15
  randfarbe = "schwarz"
  randart = "gestrichelt"
  randstärke = 2
  füllfarbe = "weiß"
  füllart = "ausgefüllt"
  ```
- Klasse `SCHÜLER` für die Schülerverwaltung mit den Attributen `name`,
  `geburtsdatum`, `wohnort`, `klassenstufe`, `notendurchschnitt`.
- Steckbrief Mia (wörtlich aus Aufgabe 7.4.2): „Mia Hofmann · geboren am
  14.02.2011 · wohnt in Holzkirchen · Klassenstufe 9 · Notendurchschnitt 1,8 ·
  trägt keine Brille · braune Haare · ist heute gut gelaunt“
- Objektkarte `schüler2 : SCHÜLER` (aus `miaCardData`):
  ```text
  name = "Mia Hofmann"
  geburtsdatum = 14.02.2011
  wohnort = "Holzkirchen"
  klassenstufe = 9
  notendurchschnitt = 1.8
  ```
- Schreibweisen: Text in doppelten Anführungszeichen, Zahlen und Datum ohne,
  Dezimalpunkt statt Komma, Leerzeichen um `:` im Kopf und um `=`.

## Folienfolge (4 Aufgaben)

1. **1 · Objektkarte ergänzen**
   - Lead: „Der untere Kreis des Schneemanns hat den Mittelpunkt (30 | 0), den
     Radius 15 und einen schwarzen, gestrichelten Rand der Stärke 2. Er ist
     weiß ausgefüllt.“
   - Frage: „Ergänze die Lücken in der Objektkarte des unteren Kreises.“
   - Kontext (Objektkarte `bauchUnten : KREIS`, abgerundet), Lücken nach
     `BAUCH_LINES`/`BAUCH_SOLUTION`:
     `mitteX = [30]` / `mitteY = 0` / `radius = 15` /
     `randfarbe = ["schwarz"]` / `randart = "gestrichelt"` /
     `[randstärke] = 2` / `[füllfarbe] = "weiß"` / `füllart = "ausgefüllt"`
     (höchstens eine Lücke pro Zeile)
   - Lösung: die vier Lücken erscheinen einzeln, danach als eigener Schritt
     die Note: „Links vom Gleichheitszeichen steht das Attribut, rechts der
     Attributwert. Text steht in Anführungszeichen, Zahlen nicht.“
   - Optional statt des Leads: Schneemann bzw. unterer Kreis als SVG auf dem
     Koordinatengitter aus den `SNOW`-Geometriedaten; dann muss mitteX am
     Gitter eindeutig ablesbar sein.

2. **2 · Bestandteile einer Objektkarte**
   - Frage: „Beschreibe den Aufbau einer Objektkarte.“
   - Kontext: **rechts** eine leere Objektkarte (abgerundet, orange, Kopf und
     Attributbereich durch eine Linie getrennt, ohne Text); die Pfeile
     „Bereich 1“ und „Bereich 2“ zeigen von Beginn an auf Kopf und
     Attributbereich; links daneben ist Platz für die Lösung.
   - Lösung (`bullets`, je ein Klick; ab dem zweiten Stichpunkt erscheint
     parallel der passende Text in der leeren Karte):
     - „Eine Objektkarte hat zwei Bereiche, die durch eine Linie getrennt sind.“
     - „Oben steht `objektname : KLASSENNAME`.“ (Kopf der leeren Karte zeigt
       nun `objektname : KLASSENNAME`)
     - „Unten steht in jeder Zeile `attribut = attributwert`.“ (Attributbereich
       zeigt nun zwei bis drei Zeilen `attribut = attributwert`)
   - Die Form (abgerundete Ecken) wird hier **nicht** abgefragt; sie folgt in
     Aufgabe 3.

3. **3 · Objektkarte an der Form erkennen**
   - Frage: „Gib an, welche der beiden leeren Karten eine Objektkarte ist, und
     begründe deine Entscheidung.“
   - Kontext: zwei leere Karten nebeneinander, beide mit Trennlinie, **gleiche
     Farbe** (neutral), damit nur die Form entscheidet: **A** abgerundete Ecken
     (links), **B** eckige Ecken (rechts). Die Objektkarte steht bewusst links,
     anders als in Aufgabe 2.
   - Lösung (`bullets`, je ein Klick):
     - „Karte A ist die Objektkarte.“
     - „Objektkarten haben abgerundete Ecken.“
     - „Karte B hat eckige Ecken; so sieht eine Klassenkarte aus.“

4. **4 · Objektkarte zeichnen**
   - Lead: Steckbrief Mia wörtlich (siehe oben).
   - Frage: „Zeichne für Mia die Objektkarte `schüler2` der Klasse `SCHÜLER`
     mit den Attributen `name`, `geburtsdatum`, `wohnort`, `klassenstufe` und
     `notendurchschnitt`.“
   - Lösung: abgerundete Objektkarte, die schrittweise entsteht: erst die Karte
     mit Kopf `schüler2 : SCHÜLER`, dann jede der fünf Attributzeilen einzeln.
   - Note als eigener Schritt: „Text steht in Anführungszeichen, Zahlen nicht.
     Die Kommazahl wird mit Punkt geschrieben.“ Datum und weggelassene
     Steckbriefangaben werden wegen des Übergangs zur Programmierung nicht
     eigens erwähnt.

Alle Aufgaben sind vollständige deutsche Sätze mit Operator (Ergänze,
Beschreibe, Gib an … und begründe, Zeichne). Kein `Deute`. Einleitungstexte
verraten die Lösung nicht.

## Abgleich vor der Ausgabe

- Werte, Attributnamen, Objekt- und Klassennamen in Aufgabe 1 und 4 stimmen
  exakt mit `modellierung.js` und `sicherungsblatt-aufgabe-7-loesungen.tex`
  überein (`bauchUnten : KREIS`, `schüler2 : SCHÜLER`, Umlaute in
  `randstärke`, `füllfarbe`, `füllart`, `schüler2`, `SCHÜLER`).
- Die Bestandteile in Aufgabe 2 und die Form in Aufgabe 3 entsprechen der
  Merkebox und der Vergleichstabelle (Zeilen „Bezeichner“ und „Form“) des
  Sicherungsblatts 7.
- Die `README.md` nennt Quellen, Folienfolge, Bauaufruf und Prüfung, analog
  zu Aufgabe 6.

## Prüfung

- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf9-objektkarte.mjs`
- Nach einer Generatorerweiterung alle vorhandenen Bauskripte bzw.
  `presentations/scripts/test-html-presentation.mjs` erneut ausführen und
  bestätigen, dass bestehende Ausgaben unverändert bleiben.
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten), erste und letzte
  Aufgabe, Referentenansicht; jede Lösung vor dem Klick verborgen; jeder Klick
  deckt genau einen Schritt auf.
- Abgerundete und eckige Ecken sind aus Präsentationsabstand klar
  unterscheidbar (ausreichender Eckradius, deutliche Randlinie).
- Die vollständige Lösung von Aufgabe 4 inklusive Note passt bei 1280 × 720
  sowie einer kleineren und einer größeren Fenstergröße vollständig auf die
  Folie; keine abgeschnittenen Texte, keine Überlappung von Frage und Lösung.
- Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.
