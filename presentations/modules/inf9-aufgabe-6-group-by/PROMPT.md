# Prompt: Wiederholungspräsentation Inf9 Lernmodul 6 – Gruppierungen mit GROUP BY

Dieser Prompt kann unverändert an Codex oder Claude übergeben werden. Er
beschreibt die Erstellung der Wiederholungspräsentation zu Aufgabe 6 des
Informatik-9-Datenbankmoduls und ihrem Sicherungsblatt.

---

Erstelle im Repository `informatik-material` eine HTML-Wiederholungspräsentation
zum Informatik-9-Lernmodul **Aufgabe 6 – Gruppierungen mit GROUP BY** und dem
zugehörigen Sicherungsblatt. Aufbau und Gestaltung folgen der
Wiederholungspräsentation zu Aufgabe 5 (Muster und Bedingungen): eine
SQL-Anweisung beschreiben, SQL-Anweisungen mit Lücken ergänzen, vollständige
SQL-Anweisungen selbst schreiben. Höchstens fünf Fragen, ohne Titelfolie,
Merksatzfolie oder Zusatzaufgaben.

## Verbindliche Vorgaben

1. Lies vor der Arbeit vollständig:
   - `manifest-wiederholungs-praesentationen.md`
   - `presentations/MANIFEST-PRAESENTATION.md`
   - die Vorlage `presentations/modules/inf9-aufgabe-5-muster-bedingungen/`
     (`presentation.json`, `README.md`, `layout.css`), das Bauskript
     `presentations/scripts/build-inf9-muster-bedingungen.mjs` und die Ausgabe
     `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-5-Muster-und-Bedingungen.html`
2. Fachliche Quellen im Nachbarrepository `../unterricht`, Ordner
   `faecher/informatik/klasse-9/2-Datenbanken/`:
   - `aufgabe6.html` und `aufgabe6.js` (Aufträge, Hilfen, Merke-Texte, Quiz)
   - `aufgabe6-spezifikation.md` (verbindliche Referenz-SQL und Begriffe)
   - `sicherungsblatt-aufgabe-6-loesungen.tex`
   Die Bezeichnungen „Topf“ bzw. „Gruppe“ sowie die Unterscheidung
   „`WHERE` filtert Zeilen vor der Gruppierung, `HAVING` filtert Gruppen
   danach“ werden aus diesen Quellen übernommen.
3. Ablage:
   - Moduldaten: `presentations/modules/inf9-aufgabe-6-group-by/presentation.json`
     mit `README.md` (Inhalt, Quellen, Bau- und Prüfaufruf) und, falls nötig,
     `layout.css` analog zu Aufgabe 5
   - Ausgabe (`outputHtml`):
     `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-6-Gruppierungen-mit-GROUP-BY.html`
   - `solutionReveal: "step-by-step"`
   - Bauskript: `presentations/scripts/build-inf9-group-by.mjs` analog zu
     `build-inf9-muster-bedingungen.mjs` (Titel:
     „Informatik 9 · Aufgabe 6 · Gruppierungen mit GROUP BY“)
4. Erzeuge die HTML-Datei ausschließlich über den Generator
   (`build-html-presentation.mjs`, aufgerufen vom Bauskript). Korrigiere nie
   nur die erzeugte HTML-Datei. Verwende die vorhandenen Folientypen
   `context.kind: "sql"`, `context.kind: "cloze"` mit `solution.kind: "cloze-fill"`,
   `solution.kind: "bullets"` und `solution.kind: "sql"`; der Generator muss
   dafür nicht erweitert werden.

## Daten aus dem Lernmodul (nicht verändern, nichts hinzuerfinden)

- `users` mit den benötigten Spalten `id`, `username`, `gender`, `birthday`,
  `city`, `centimeters`. Werte in `gender`: `'male'`, `'female'`, `'diverse'`.
  Fehlende Städte sind `NULL`.
- `photos` mit `id`, `user_id`, `description`, `url`, `created_at`, `updated_at`.
- Es werden **keine konkreten Trefferzahlen oder Ergebniszeilen** behauptet;
  die Übungsdaten können vom eigenen InstaHub abweichen.
- Ein Alias wie `AS Anzahl` ist erlaubt, aber nicht verpflichtend, außer wenn
  nach ihm sortiert wird.

## Folienfolge (5 Aufgaben)

1. **1 · SQL-Anweisung beschreiben**
   - Lead: „In users stehen gender für das Geschlecht und centimeters für die
     Körpergröße in Zentimetern.“
   - Frage: „Beschreibe in eigenen Worten, welche Informationen diese
     SQL-Anweisung ausgibt.“
   - Kontext (`sql`):
     ```sql
     SELECT gender, AVG(centimeters)
     FROM users
     WHERE gender = 'male'
       OR gender = 'female'
     GROUP BY gender;
     ```
   - Lösung (`bullets`, je ein Klick):
     - „Ausgabe: je eine Zeile für männliche und weibliche Mitglieder mit
       Geschlecht und durchschnittlicher Körpergröße.“
     - „WHERE wählt vor dem Gruppieren nur Zeilen mit male oder female aus.“
     - „GROUP BY gender bildet je Geschlecht einen Topf; AVG berechnet den
       Durchschnitt für jeden Topf.“

2. **2 · Gruppieren ergänzen**
   - Frage: „Ergänze die Lücken so, dass für jede User-ID die Anzahl ihrer
     Fotos ausgegeben wird.“
   - Kontext (`cloze`):
     `SELECT user_id, [COUNT(*)]` / `FROM photos` / `[GROUP BY] [user_id];`
   - Note: „GROUP BY user_id legt für jede User-ID einen Topf an. COUNT(*)
     zählt die Fotos in jedem Topf.“

3. **3 · WHERE und HAVING ergänzen**
   - Frage: „Ergänze die Lücken so, dass alle eingetragenen Städte mit mehr
     als zwei Mitgliedern und ihre Anzahl ausgegeben werden.“
   - Kontext (`cloze`):
     `SELECT city, COUNT(*)` / `FROM users` / `[WHERE] city [IS NOT NULL]` /
     `GROUP BY city` / `[HAVING] COUNT(*) [> 2];`
   - Note: „WHERE filtert einzelne Zeilen, bevor sie in Töpfe kommen. HAVING
     filtert ganze Töpfe nach der Gruppierung.“

4. **4 · SQL-Anweisung selbst schreiben**
   - Frage: „Schreibe eine SQL-Anweisung, die die drei User-IDs mit den meisten
     Fotos und die jeweilige Anzahl ausgibt.“
   - Lösung (`sql`, jede Zeile ein Klick):
     ```sql
     SELECT user_id, COUNT(*) AS Anzahl
     FROM photos
     GROUP BY user_id
     ORDER BY Anzahl DESC, user_id ASC
     LIMIT 3;
     ```
   - Note: „ORDER BY sortiert die fertigen Töpfe nach ihrer Anzahl. Bei
     gleicher Anzahl entscheidet die kleinere User-ID. LIMIT 3 behält die
     ersten drei Zeilen.“

5. **5 · WHERE und HAVING kombinieren**
   - Frage: „Schreibe eine SQL-Anweisung, die alle eingetragenen Städte mit
     mehr als zwei weiblichen Mitgliedern und ihre Anzahl ausgibt.“
   - Lösung (`sql`, jede Zeile ein Klick):
     ```sql
     SELECT city, COUNT(*) AS Anzahl
     FROM users
     WHERE gender = 'female'
       AND city IS NOT NULL
     GROUP BY city
     HAVING COUNT(*) > 2;
     ```
   - Note: „WHERE wählt zuerst weibliche Mitglieder mit eingetragener Stadt.
     Danach werden Städte gruppiert und HAVING prüft die Anzahl je Stadt.“

Alle Aufgaben sind vollständige deutsche Sätze mit Operator (Beschreibe,
Ergänze, Schreibe). Kein `Deute`. Einleitungstexte verraten die Lösung nicht.
Die Lücken in 2 und 3 werden wie in Aufgabe 5 direkt im SQL-Text farbig
hervorgehoben und erscheinen einzeln; die Note folgt als eigener Schritt.

## Abgleich vor der Ausgabe

- Jede Referenz-SQL stimmt mit `sicherungsblatt-aufgabe-6-loesungen.tex`
  bzw. `aufgabe6-spezifikation.md` überein (Aufgaben 1, 4, 5 entsprechen
  Abschnitt 2, 4 und 5 des Sicherungsblatts; Aufgaben 2 und 3 entsprechen
  Abschnitt 4 und 3).
- Spaltennamen, Tabellennamen und `gender`-Werte stimmen mit den Quellen.
- Die `README.md` nennt Quellen, Folienfolge, Bauaufruf und Prüfung, analog
  zu Aufgabe 5.

## Prüfung

- Bauaufruf vom Repository-Stamm:
  `node presentations/scripts/build-inf9-group-by.mjs`
- Alle Zustände vorwärts und rückwärts (Klick, Pfeiltasten), erste und letzte
  Aufgabe, Referentenansicht; jede Lösung vor dem Klick verborgen.
- Die längste SQL-Lösung (Aufgabe 5) inklusive Note passt bei 1280 × 720
  sowie einer kleineren und einer größeren Fenstergröße vollständig auf die
  Folie; keine abgeschnittenen Texte, keine Überlappung von Frage und Lösung.
- Die HTML-Datei funktioniert ohne Netzwerkzugriff.
- Sichtprüfung jedes endgültigen Zustands im Browser; Screenshots unter `tmp/`.

---

## Überarbeitung: Aufteilung in zwei Präsentationen

Die Wiederholung wird in zwei Präsentationen aufgeteilt.

**A · Gruppierungen mit GROUP BY** (dieses Modul, ohne HAVING, 6 Aufgaben):
1. SQL-Anweisung beschreiben (AVG je Geschlecht, unverändert)
2. Gruppieren ergänzen (Fotos je User-ID, unverändert)
3. Fehler korrigieren: `SELECT city, COUNT(*) FROM users GROUP BY COUNT(*);`
   soll die Anzahl der Mitglieder je Stadt ausgeben. Die fehlerhafte Zeile
   wird nicht markiert. Lösung: `GROUP BY city;` mit Erklärung.
4. SQL-Anweisung selbst schreiben (drei User-IDs mit den meisten Fotos, unverändert)
5. SQL-Anweisung entwerfen: durchschnittliche Körpergröße je Stadt
   (`SELECT city, AVG(centimeters) FROM users GROUP BY city;`)
6. SQL-Anweisung entwerfen: Zugriffe je Gerät in `analytics`
   (`SELECT device, COUNT(*) FROM analytics GROUP BY device;`), mit
   Einleitungstext zur Spalte `device`

**B · GROUP BY und HAVING** (`presentations/modules/inf9-aufgabe-6-group-by-having/`,
Ausgabe `Inf9-Lernmodul-6-GROUP-BY-und-HAVING.html`, 3 Aufgaben):
1. HAVING ergänzen in der Anweisung ohne WHERE-Klausel:
   `SELECT city, COUNT(*)` / `FROM users` / `GROUP BY city` / `[HAVING] COUNT(*) [> 2];`
2. Dieselbe Anweisung mit markierter Zeile `WHERE city IS NOT NULL`;
   Frage „Beschreibe den Zweck der WHERE-Klausel.“ Die Markierung nutzt das
   optionale Generatorfeld `context.highlightLines`.
3. WHERE und HAVING kombinieren (weibliche Mitglieder, bisher Aufgabe 5)
