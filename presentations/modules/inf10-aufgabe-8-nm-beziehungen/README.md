# Wiederholung zu Aufgabe 8: n:m-Beziehungen

Neun Aufgaben zur aktuellen Aufgabe 8 und ihrem Sicherungsblatt sowie eine
Abschlussfolie ohne Frage: Song und Playlist, Schüler und AG,
Beziehungstabellen, Schlüsselverweise, Likes, Hochladen im Vergleich zum Liken
und gerichtete Follower-Zuordnungen. Die Abschlussfolie zeigt users als einzelne
Klasse mit einer rekursiven Beziehung. Die Klassendiagramme zum Vergleich von
Hochladen und Liken zeigen ausschließlich users und photos.

Die Quellen stehen im Nachbarrepository `unterricht`, im Ordner
`faecher/informatik/klasse-10/1-Datenbanken/`: `aufgabe8.html`,
`beziehungsarten-nm.js`, `beziehungsarten-daten.mjs`, `song-verbund-daten.mjs`
und `sicherungsblatt-aufgabe-8-loesungen.tex`. Die ältere Aufgabe 8 mit
1:1-Beziehungen wird nicht verwendet.

`Song_in_Playlist` enthält fünf Zuordnungen einschließlich `(1, 2)`.
`teilnahme` zeigt zunächst fünf Anmeldungen. Bens Chor-Anmeldung `(2, 3)`
erscheint bei Aufgabe 5 erst als neue Lösungszeile. Beziehungstabellen haben
hier keine zusätzliche ID-Spalte. Der follows-Auszug zeigt ausschließlich die
beiden Fremdschlüssel, nicht die ID des Originaldatensatzes.

Erzeugen, vom Repository-Wurzelordner aus:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf10-aufgabe-8-nm-beziehungen/presentation.json
```

Für eine erneute Ausgabe am Ende `--overwrite` anfügen. Die eigenständige,
offline nutzbare Datei entsteht unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-8-nm-Beziehungen.html`.

Prüfen mit gesetzten `CODEX_PRESENTATION_NODE_MODULES` und
`CODEX_BROWSER_EXECUTABLE` für Playwright und einen Chromium-Browser:

```powershell
node presentations/scripts/test-inf10-nm-beziehungen.mjs
```

Die Prüfung vergleicht die Daten mit dem Lernmodul und prüft alle 19 Zustände,
Überläufe, Vorwärts- und Rückwärtsnavigation, Tastatur, Hash-Sprünge,
Referentenansicht und Offline-Nutzung. Screenshots für die Sichtprüfung liegen
danach unter `tmp/inf10-nm-beziehungen/`.
