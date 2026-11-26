# Informatik 9: GROUP BY und HAVING

Drei Wiederholungsaufgaben zu Aufgabe 6 des Datenbank-Lernmoduls mit HAVING: HAVING in einer SQL-Anweisung ohne WHERE ergänzen, den Zweck der markierten WHERE-Klausel `WHERE city IS NOT NULL` beschreiben und eine SQL-Anweisung mit WHERE und HAVING schreiben. Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Die Aufgaben nur mit GROUP BY stehen in `presentations/modules/inf9-aufgabe-6-group-by/`; dort liegt auch `PROMPT.md` mit dem Auftrag und der Aufteilung.

Fachliche Quellen sind `aufgabe6.html`, `aufgabe6.js`, `aufgabe6-spezifikation.md` und `sicherungsblatt-aufgabe-6-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`. Aufgabe 1 entspricht dem zweiten Quellenbeispiel der Spezifikation, Aufgabe 2 Abschnitt 3 des Sicherungsblatts, Aufgabe 3 Abschnitt 5. Die Erklärung zur `NULL`-Gruppe folgt der Spezifikation: Fehlende Werte einer Gruppenspalte bilden zusammen eine `NULL`-Gruppe.

Die eigenständige HTML-Datei liegt unter `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-6-GROUP-BY-und-HAVING.html`. Sie funktioniert offline. Die Markierung der WHERE-Zeile verwendet das optionale Generatorfeld `context.highlightLines`; ihr Aussehen legt `layout.css` fest.

Erzeugen, vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-group-by-having.mjs
```

Insgesamt gibt es 16 Zustände (3 + 4 + 8). Geprüft im Browser bei 1280 × 720 und in der Fenstergröße des Vorschaubereichs: alle Zustände vorwärts und rückwärts per Tastatur, keine Überläufe oder Überlappungen, Lösungen vor dem Klick verborgen. Nach der Generatoränderung wurden die Präsentationen zu Aufgabe 4 und 5 neu erzeugt; sie sind byte-identisch mit der Fassung davor.
