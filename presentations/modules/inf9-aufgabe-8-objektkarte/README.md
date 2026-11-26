# Informatik 9: Objektkarten wiederholen

Vier Wiederholungsaufgaben zum Einstieg in Aufgabe 8 („Vom Modell zum Tabellenschema“) des Datenbank-Lernmoduls. Sie wiederholen die Objektkarte aus Aufgabe 7, an die Aufgabe 8 in Reiter 1 („Aus Aufgabe 7“) anknüpft: eine bestehende Objektkarte ergänzen, den Aufbau einer leeren Objektkarte beschreiben, eine Objektkarte an den abgerundeten Ecken erkennen und eine Objektkarte nach einem Steckbrief zeichnen. Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Der Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `modellierung.js` (Aufgabe 7, Reiter 3–5, und Aufgabe 8, Reiter 1), `aufgabe7.html`, `aufgabe8.html` und `sicherungsblatt-aufgabe-7-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`:

- Aufgabe 1 übernimmt die Objektkarte `bauchUnten : KREIS` mit den Lücken aus Aufgabe 7.3.2 (`BAUCH_LINES`, `BAUCH_SOLUTION`), aber höchstens einer Lücke pro Zeile: In der Zeile `füllfarbe = "weiß"` ist nur das Attribut gesucht. Der Einleitungstext nennt die Eigenschaften des unteren Kreises, weil das Koordinatengitter des Lernmoduls fehlt.
- In Aufgabe 2 sind die Pfeile „Bereich 1“ und „Bereich 2“ von Beginn an sichtbar.
- Aufgabe 2 und 3 entsprechen der Merkebox und den Zeilen „Bezeichner“ und „Form“ der Vergleichstabelle im Sicherungsblatt 7 (Abschnitt 2). In Aufgabe 3 haben beide Karten dieselbe neutrale Farbe, damit nur die Ecken entscheiden.
- Aufgabe 4 übernimmt den Steckbrief von Mia und die Objektkarte `schüler2 : SCHÜLER` aus Aufgabe 7.4.2 (`miaCardData`). Der Hinweis nennt nur Anführungszeichen und Dezimalpunkt; Datum und die weggelassenen Steckbriefangaben werden wegen des folgenden Übergangs zur Programmierung nicht eigens erwähnt.

Die eigenständige HTML-Datei liegt unter `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-8-Objektkarten-wiederholen.html`. Sie enthält alle Stile und Skripte und funktioniert offline. Die Karten erzeugt der gemeinsame Generator über `context.kind: "cards"`, `solution.kind: "card-fill"` und `solution.kind: "cards"` (siehe `presentations/MANIFEST-PRAESENTATION.md`); Farben wie in den Sicherungsblättern.

Erzeugen, vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-objektkarte.mjs
```

Mit Weiter oder der rechten Pfeiltaste erscheint jeweils die nächste Lücke, der nächste Stichpunkt (in Aufgabe 2 ab dem zweiten Stichpunkt zusammen mit dem passenden Text in der leeren Karte) beziehungsweise die nächste Attributzeile. Die Erklärung folgt als eigener Schritt. Zurück durchläuft die Zustände rückwärts. Insgesamt gibt es 22 Zustände (6 + 4 + 4 + 8).

Geprüft im Browser bei 1280 × 720 und 960 × 540: alle Zustände vorwärts und rückwärts, keine Überläufe oder Überlappungen von Frage, Karte und Lösung, Lösungen vor dem Klick verborgen. Nach der Generatorerweiterung wurden alle 31 übrigen Module dieses Generators neu erzeugt; ihre Ausgaben sind byte-identisch zum Stand davor.
