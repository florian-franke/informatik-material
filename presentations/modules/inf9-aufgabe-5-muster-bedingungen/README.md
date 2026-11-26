# Informatik 9: Muster und Bedingungen

Fünf Wiederholungsaufgaben zu Aufgabe 5 des Datenbank-Lernmoduls: eine SQL-Anweisung beschreiben, zwei SQL-Anweisungen ergänzen und zwei SQL-Anweisungen selbst schreiben. Ohne Titelfolie oder Zusatzaufgaben.

Fachliche Quellen sind `aufgabe5.html`, `aufgabe5.js` und `sicherungsblatt-aufgabe-5-loesungen.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-9/2-Datenbanken/`. Tabellen- und Spaltennamen sowie LIKE, %, AND, OR und Klammern wurden damit abgeglichen. Die konkreten Suchtexte und Städte folgen dem vom Nutzer freigegebenen Prompt. Es werden keine konkreten Trefferzahlen behauptet.

Die eigenständige HTML-Datei liegt unter `inf9/2-Datenbanken/Wiederholungspräsentationen/Inf9-Lernmodul-5-Muster-und-Bedingungen.html`. Sie enthält alle Stile und Skripte und funktioniert offline. Der gemeinsame Generator liefert Navigation, Referentenansicht und die schrittweise Einblendung. `layout.css` passt ausschließlich dieses Modul an und hebt ergänzte SQL-Teile direkt in den Lücken hervor.

Erzeugen, vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf9-muster-bedingungen.mjs
```

Mit Weiter oder der rechten Pfeiltaste erscheint jeweils der nächste Stichpunkt, die nächste SQL-Zeile beziehungsweise die nächste Lücke. Die Erklärung folgt als eigener Schritt. Zurück durchläuft die Zustände rückwärts.
