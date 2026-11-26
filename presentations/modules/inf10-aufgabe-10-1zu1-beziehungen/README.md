# Wiederholung zu Aufgabe 10: 1:1-Beziehungen

Fünf Aufgaben zur aktuellen Aufgabe 10 und ihrem Sicherungsblatt sowie eine
statische Merksatzfolie: Kardinalitäten Klasse 1 ─── 1 Klassenleiter,
Speicherort des Fremdschlüssels, Beurteilung von Schema A, B und C, ein
widersprüchlicher Auszug aus Schema C und der Entwurf eines Tabellenschemas für
Schlüssel und Schloss (Lösung: Möglichkeit A und B). Die Merksatzfolie zeigt
Klasse 1 ─── 1 Klassenleiter mit dem Merksatz des Sicherungsblatts. Nach dem
Manifest sind höchstens sechs Fragen erlaubt; die Zuordnungsaufgabe über
`klasse_id` und die Eindeutigkeitsfrage wurden deshalb entfernt.

Die Quellen stehen im Nachbarrepository `unterricht`, im Ordner
`faecher/informatik/klasse-10/1-Datenbanken/`: `aufgabe10.html`,
`beziehungsarten-eins-zu-eins.js` (Schema A, B und C, Rückmeldung zu Schema C),
`beziehungsarten-daten.mjs` (`KLASSE`, `KLASSENLEITER`,
`SCHLUESSEL_SCHLOSS_TABLES`, `SCHLUESSEL_SCHLOSS_FOREIGN_KEYS`) und
`sicherungsblatt-aufgabe-10-loesungen.tex`. Die Archivfassung
`aufgabe8-alt.html` wird nicht verwendet.

Der Schema-C-Auszug auf Folie 4 übernimmt das Beispiel aus der Rückmeldung des
Lernmoduls: klasse 1 verweist auf Klassenleiter 3, Klassenleiter 3 aber auf
klasse 2. In den Fragen verhindert ein Wortverbinder (`⁠`) den
Zeilenumbruch in „1:1-Beziehung“.

Die Schemafolien nutzen die Generator-Erweiterung `context.kind: "schemas"`
mit `solution.kind: "schema-verdicts"` (Folie 3) und `solution.kind: "schemas"`
(Folie 5). Die Merksatzfolie verwendet `relationship-summary` mit
`diagram.kind: "pair"`. Der Prompt für die Erstellung steht in
[PROMPT.md](PROMPT.md).

Erzeugen, vom Repository-Wurzelordner aus:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-aufgabe-10-1zu1-beziehungen/presentation.json --overwrite
```

Die eigenständige, offline nutzbare Datei entsteht unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-10-1zu1-Beziehungen.html`.

Prüfen:

```powershell
node presentations/scripts/test-inf10-1zu1-beziehungen.mjs
```

Ohne Browser-Laufzeit prüft das Skript nur die Quelldaten gegen das Lernmodul
und bricht danach mit einem Hinweis ab. Mit gesetzten
`CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es
zusätzlich alle 20 Zustände (6 Folien), vorzeitig sichtbare Lösungen, Überläufe,
Vorwärts- und Rückwärtsnavigation, Tastatur, Hash-Sprünge, Referentenansicht,
weitere Fenstergrößen und die Offline-Nutzung. Screenshots liegen danach unter
`tmp/inf10-1zu1-beziehungen/`.

Stand 12.11.2026: Die Browserprüfung erfolgte manuell im eingebauten Browser
(alle 20 Zustände vorwärts und rückwärts, Tastatur, Pos1/Ende, 800 × 450,
1280 × 720 und 1920 × 1080, keine Überläufe). Die Referentenansicht wurde nicht
in einem zweiten Fenster geprüft. Die Generator-Erweiterung lässt die Ausgaben
von Aufgabe 4, 7 und 8 byte-gleich.
