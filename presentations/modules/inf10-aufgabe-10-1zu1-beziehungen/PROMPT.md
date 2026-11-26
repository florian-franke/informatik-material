# Prompt: Wiederholungspräsentation Inf10 Lernmodul 10 – 1:1-Beziehungen

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu Aufgabe 10 und
ihrem Sicherungsblatt.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zum Informatik-10-Lernmodul **Aufgabe 10 – 1:1-Beziehungen** und dem zugehörigen
Sicherungsblatt.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - die Referenz `presentations/modules/inf10-aufgabe-8-nm-beziehungen/`
     (`presentation.json`, `README.md`) und die Ausgabe
     `inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-8-nm-Beziehungen.html`
2. Fachliche Quellen im Nachbarrepository `../unterricht`, Ordner
   `faecher/informatik/klasse-10/1-Datenbanken/`:
   - `aufgabe10.html` (Aufgabentexte, Hilfen, Merke-Kästen)
   - `beziehungsarten-eins-zu-eins.js` (Schema A, B und C, Rückmeldetexte)
   - `beziehungsarten-daten.mjs` (`KLASSE`, `KLASSENLEITER`,
     `SCHLUESSEL_SCHLOSS_TABLES`, `SCHLUESSEL_SCHLOSS_FOREIGN_KEYS`,
     `BEZIEHUNGSARTEN_QUIZ_10`)
   - `sicherungsblatt-aufgabe-10-loesungen.tex`
   Die Archivfassung `aufgabe8-alt.html` wird nicht verwendet.
3. Ablage:
   - Moduldaten: `presentations/modules/inf10-aufgabe-10-1zu1-beziehungen/presentation.json`
     mit `README.md` (Inhalt, Quellen, Bau- und Prüfaufruf)
   - Ausgabe (`outputHtml`):
     `inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-10-1zu1-Beziehungen.html`
   - `solutionReveal: "step-by-step"`
   - Prüfskript: `presentations/scripts/test-inf10-1zu1-beziehungen.mjs`
     analog zu `test-inf10-nm-beziehungen.mjs`
4. Erzeuge die HTML-Datei ausschließlich über
   `presentations/scripts/build-html-presentation.mjs`. Korrigiere nie nur die
   erzeugte HTML-Datei.

## Daten aus dem Lernmodul (nicht verändern, nichts hinzuerfinden)

- `klasse`: (1, 10a), (2, 10b), (3, 10c) mit Spalten `id`, `name`
- `klassenleiter`: (1, SEI, 2), (2, BRA, 3), (3, KOH, 1) mit Spalten `id`,
  `kuerzel`, `klasse_id`
- Zuordnung: 10a – KOH, 10b – SEI, 10c – BRA. Typischer Fehler: die `id` des
  Klassenleiters statt `klasse_id` vergleichen.
- Schema A: `klasse(id: int, name: varchar(255))`,
  `klassenleiter(id: int, kuerzel: varchar(255), klasse_id[klasse]: int)`
- Schema B: `klasse(id: int, name: varchar(255), klassenleiter_id[klassenleiter]: int)`,
  `klassenleiter(id: int, kuerzel: varchar(255))`
- Schema C: beide Fremdschlüssel gleichzeitig (falsch, Verbindung doppelt
  gespeichert). Beispiel aus dem Lernmodul: klasse 1 verweist auf
  Klassenleiter 3, Klassenleiter 3 aber auf klasse 2.
- Schlüssel 1 ──── 1 Schloss (öffnet): `schluessel(id: int, nummer: int,
  besitzer: varchar(255))`, `schloss(id: int, ort: varchar(255))`.
  Möglichkeit A: `schloss_id[schloss]: int` in `schluessel`.
  Möglichkeit B: `schluessel_id[schluessel]: int` in `schloss`.
- Eindeutigkeit: Ein Fremdschlüssel allein erzwingt keine 1:1-Beziehung;
  mehrere Zeilen könnten denselben Wert enthalten. Die eindeutige Zuordnung
  gilt in den Beispielen als Annahme.
- Merksatz (Sicherungsblatt): Bei einer 1:1-Beziehung gehört zu jedem
  Datensatz der einen Tabelle genau ein Datensatz der anderen Tabelle – und
  umgekehrt. Der Fremdschlüssel kann in einer der beiden Tabellen stehen, aber
  nicht in beiden gleichzeitig.

## Folienfolge (5 Aufgaben + 1 statische Merksatzfolie)

Eine Wiederholungspräsentation enthält höchstens sechs Fragen; die statische
Merksatzfolie zählt nicht dazu.

1. **Kardinalitäten** – Lead mit der Annahme des Schulbeispiels. Klassendiagramm
   Klasse 1 ──── 1 Klassenleiter mit Beschriftung „◁ leitet“ skizzieren.
2. **Wohin mit dem Fremdschlüssel?** – Erklären, warum bei 1:1 die Regel
   „Fremdschlüssel auf die n-Seite“ nicht greift.
3. **Schema A, B und C** – die drei Schemata nebeneinander. Beurteilen, welche
   die 1:1-Beziehung richtig umsetzen. Die Bewertung erscheint je Schema in
   einem eigenen Klick.
4. **Doppelt gespeichert** – Auszug in Schema C (klasse 1 → Klassenleiter 3,
   Klassenleiter 3 → klasse 2). Erklären, welches Problem entsteht
   (Widerspruch, Redundanz wie in Aufgabe 2).
5. **Schlüssel und Schloss** – die Tabellenschemata ohne Fremdschlüssel sind
   gegeben. Frage: „Entwerfe ein mögliches Tabellenschema für diese
   1:1-Beziehung.“ Als Lösung erscheinen Möglichkeit A und B nacheinander,
   danach der Hinweis, dass beide richtig sind.
6. **Merksatz (statisch)** – Diagramm Klasse 1 ──── 1 Klassenleiter mit dem
   Merksatz aus dem Sicherungsblatt; kein Lösungsklick.

Alle Aufgaben sind vollständige deutsche Sätze mit Operator (Skizziere,
Erkläre, Beurteile, Entwerfe). Kein `Deute`. Keine PS/FS-Kennzeichnungen.

## Generator

Falls Tabellenschemata nebeneinander noch nicht darstellbar sind, erweitere den
Generator gezielt und nur optional:

- `context.kind: "schemas"` mit `schemas[]` (`title`, `tables[]` mit `name` und
  `columns[]` aus `name`/`type`, optional `verdict`). Mit
  `solution.kind: "schema-verdicts"` erscheinen die `verdict`-Texte einzeln,
  danach optional `note`.
- `solution.kind: "schemas"` mit `schemas[]` und optional `note`; jede
  Möglichkeit ist ein eigener Klick. Die Lösung ersetzt einen
  Schema-Kontext beim Aufdecken (wie `solution.kind: "table"`).
- `kind: "relationship-summary"` zusätzlich mit `diagram.kind: "pair"`
  (`nodes`, `relation`) für eine einfache Beziehung zwischen zwei Klassen.

Ergänze die neuen Felder in `presentations/MANIFEST-PRAESENTATION.md` und im
Manifest für Wiederholungspräsentationen. Erzeuge mindestens eine bestehende
Präsentation vor und nach der Änderung und belege, dass sie unverändert bleibt.

## Prüfung

- Alle Zustände vorwärts und rückwärts (Klick, Tastatur, Hash), erste und
  letzte Folie, Referentenansicht, keine abgeschnittenen Texte bei 1280 × 720
  sowie einer kleineren und einer größeren Fenstergröße.
- Jede Lösung vor dem Klick verborgen; Daten stimmen mit den Quellen überein.
- Ohne Playwright: Sichtprüfung jedes Zustands im Browser; das Prüfskript
  trotzdem ablegen.
