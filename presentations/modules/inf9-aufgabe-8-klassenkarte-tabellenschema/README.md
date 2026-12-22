# Informatik 9: Klassenkarte und Tabellenschema wiederholen

Sechs Wiederholungsaufgaben zu Lernmodul 7, Reiter 4 („Relevante Attribute wählen“) und Reiter 5 („Die Klassenkarte“), sowie zu Lernmodul 8 („Vom Modell zum Tabellenschema“). Die Präsentation setzt `inf9-aufgabe-8-objektkarte` fort und übernimmt deren Aufbau. Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Der Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `modellierung.js`, `sicherungsblatt-aufgabe-7-loesungen.tex` und `sicherungsblatt-aufgabe-8-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`:

1. Relevante Attribute auswählen: Objektkarte `schüler1 : SCHÜLER` aus Aufgabe 7.4.1 (`KLAUS_ROWS`). Mit jedem Stichpunkt wird das genannte Attribut auch in der Karte durchgestrichen.
2. Aufbau einer einfachen Klassenkarte: Merkebox des Sicherungsblatts 7. Die Pfeile „Bereich 1“ und „Bereich 2“ sind von Beginn an sichtbar.
3. Klassenkarte und Objektkarte vergleichen: Tabelle aus Aufgabe 7.5.3 (`COMPARE_SOLUTION`). In den Zeilen „Attribute“ und „Attributwerte“ stehen Haken und Kreuz statt „werden aufgeführt“ und „werden nicht aufgeführt“; der Einleitungstext erklärt die Zeichen.
4. Klassenkarte skizzieren: Klassenkarte `SCHÜLER` aus Aufgabe 7.5.2. Mias Objektkarte (`miaCardData`) steht von Beginn an rechts.
5. Datentypen wählen: Aufgabe 8.1.1 (`STEMS_STUDENT`) mit den Werten von Klaus.
6. Tabellenschema schreiben: Schreibweise aus Aufgabe 8.1.2, angewendet auf die Musterlösung `GESCHENKIDEE` (`GIFT_SAMPLE`). Die Objektkarte `idee1` steht von Beginn an rechts.

Der letzte Schritt von Aufgabe 2 nennt die einfache Klassenkarte mit zwei Bereichen bei Datenbanken und kündigt die Klassenkarte mit drei Bereichen für die Programmierung an. Diese Information steht nicht in den Lernmodulen, sondern ist eine Vorgabe der Lehrkraft. Der dritte Bereich wird bewusst weder benannt noch gezeichnet.

Das Tabellenschema steht in der Schreibweise vom 2. Dezember 2026: runde Klammern, jedes Attribut in einer eigenen Zeile, `attribut:Datentyp`, Strichpunkte dazwischen. Dafür wird `solution.kind: "sql"` verwendet, weil `schema` und `schemas` eine andere Schreibweise erzeugen.

Die eigenständige HTML-Datei liegt unter `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-8-Klassenkarte-und-Tabellenschema.html` und funktioniert offline. Der gemeinsame Generator wurde um durchgestrichene Kartenteile (`strike`) und einen Hinweis nach Stichpunkten neben einer Karte (`solution.note`) erweitert; die Stile dafür werden nur bei Verwendung eingebunden. Die 33 übrigen mit diesem Generator direkt erzeugbaren Module ergeben byte-identische Ausgaben. `layout.css` legt nur für diese Präsentation Spaltenbreiten, Farben der Haken und Kreuze und die Anordnung in den Aufgaben 2, 4 und 6 fest.

Erzeugen, vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-klassenkarte-tabellenschema.mjs
```

Insgesamt gibt es 40 Zustände (4 + 5 + 9 + 7 + 6 + 9). Geprüft mit Playwright und Edge bei 1280 × 720, 960 × 540 und 1920 × 1080 ohne Netzwerk: alle Zustände vorwärts und rückwärts mit Schaltflächen und Pfeiltasten, Lösungen vor dem Klick verborgen, keine Überläufe oder Überlappungen. Bei 1280 × 720 wurden zusätzlich beide Vorschauen der Referentenansicht in allen Zuständen geprüft sowie Anfangs- und Endzustand jeder Aufgabe angesehen.
