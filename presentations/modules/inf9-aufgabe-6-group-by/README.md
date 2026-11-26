# Informatik 9: Gruppierungen mit GROUP BY

Sechs Wiederholungsaufgaben zu Aufgabe 6 des Datenbank-Lernmoduls, nur GROUP BY ohne HAVING: eine SQL-Anweisung beschreiben, eine SQL-Anweisung ergänzen, eine fehlerhafte SQL-Anweisung korrigieren (`GROUP BY COUNT(*)` statt `GROUP BY city`), eine SQL-Anweisung schreiben und zwei SQL-Anweisungen nach einer Beschreibung entwerfen. Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Die Aufgaben mit HAVING stehen in der zweiten Präsentation `presentations/modules/inf9-aufgabe-6-group-by-having/`. Der ursprüngliche Auftrag und die spätere Aufteilung stehen in `PROMPT.md`.

Fachliche Quellen sind `aufgabe6.html`, `aufgabe6.js`, `aufgabe6-spezifikation.md` und `sicherungsblatt-aufgabe-6-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`. Die SQL-Anweisungen entsprechen den Referenzabfragen des Sicherungsblatts: AVG je Geschlecht (Abschnitt 2), Mitglieder je Stadt (Abschnitt 1, für die Korrekturaufgabe), Fotos je User-ID und die drei User-IDs mit den meisten Fotos (Abschnitt 4), durchschnittliche Körpergröße je Stadt (Abschnitt 3 ohne HAVING) und Zugriffe je Gerät in `analytics` (Abschnitt 5). Für `analytics` erklärt ein Einleitungstext die Spalte `device` mit den Werten desktop, mobile und tablet aus der Spezifikation. Es werden keine konkreten Trefferzahlen behauptet.

Die eigenständige HTML-Datei liegt unter `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-6-Gruppierungen-mit-GROUP-BY.html`. Sie enthält alle Stile und Skripte und funktioniert offline. Der gemeinsame Generator liefert Navigation, Referentenansicht und die schrittweise Einblendung. `layout.css` basiert auf Aufgabe 5, hebt ergänzte SQL-Teile in den Lücken hervor, rückt SQL-Kontext und Lösungen höher und setzt Lösungen auf Folien mit Einleitungstext tiefer.

Erzeugen, vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-group-by.mjs
```

Mit Weiter oder der rechten Pfeiltaste erscheint jeweils der nächste Stichpunkt, die nächste SQL-Zeile beziehungsweise die nächste Lücke. Die Erklärung folgt als eigener Schritt. Zurück durchläuft die Zustände rückwärts. Insgesamt gibt es 29 Zustände (4 + 5 + 3 + 7 + 5 + 5).

Geprüft im Browser bei 1280 × 720 und in der Fenstergröße des Vorschaubereichs: alle Zustände vorwärts und rückwärts per Tastatur, keine Überläufe oder Überlappungen, Unterkante der längsten Lösung bei 689 px (Aufgabe 1), Lösungen vor dem Klick verborgen.
