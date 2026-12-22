# Natur und Technik 5: Teilchenmodell und Aggregatzustände

Drei Wiederholungsaufgaben zur ersten Stunde der Einheit Teilchenmodell: Beobachtungen erklären, die drei Aggregatzustände nennen und im Teilchenmodell beschreiben, eine Schüleraussage beurteilen. Der Auftrag steht in `PROMPT.md`.

Fachliche Quellen liegen im benachbarten Repository `../unterricht`: `faecher/natur-und-technik/klasse-5/1-Teilchenmodell/praesentation-erste-stunde-teilchenmodell.html` (Folien 4, 5, 7, 9 und 10), `arbeitsblatt-1-teilchenmodell-loesungen.tex` (A1, A3, A5), die Second-Brain-Notiz `wissen/natur-und-technik/klasse-5/Teilchenmodell und Aggregatzustände.md` und die Fehlvorstellungen „Zwischen Teilchen ist Luft“ und „Teilchen verändern sich beim Zustandswechsel“. Die Merksätze sind zeichengleich mit Präsentation und Arbeitsblatt.

## Folienfolge

1. **1 · Was passiert hier?** – Bild 1 (Eiswürfel vorher/später) und Bild 2 (Pfütze vorher/später) oben, fünf Stichpunkte darunter: erst die Beobachtung, dann die Erklärung mit Teilchen. Bilder und Alternativtexte nennen den Vorgang nicht.
2. **2 · Drei Aggregatzustände** – zuerst die drei Begriffe, dann je Spalte Teilchenkasten und Merksatz, zuletzt der Satz zu Kräften und leerem Raum.
3. **3 · Hat Tom recht?** – Toms Aussage als Zitat; Entscheidung, was stimmt, was falsch ist (mit Markierung von „Luft“ im Zitat) und eine richtige Formulierung.

Insgesamt 17 Zustände (6 + 6 + 5). Sprechernotizen in der Referentenansicht nennen Modellgrenzen und die Fehlvorstellung.

## Bilder

Eigene SVG-Zeichnungen im Modulordner, Farben wie Präsentation und Arbeitsblatt: `bild-eiswuerfel.svg`, `bild-pfuetze.svg` und die drei Teilchenkästen `teilchen-fest.svg`, `teilchen-fluessig.svg`, `teilchen-gasfoermig.svg`. In allen drei Kästen sind es dieselben 15 Teilchen (Radius 10, gleiche Farbe); der mittlere Nachbarabstand wächst von 30 (fest) über 34,5 (flüssig) auf 58 (gasförmig). Zwischen den Teilchen ist nichts gefüllt.

## Generator

Neu und optional in `build-html-presentation.mjs`: `context.kind: "images"`, `solution.kind: "columns"` und `slides[].leadMarks` (Beschreibung in `presentations/MANIFEST-PRAESENTATION.md`). Die zugehörigen Stile werden nur eingebunden, wenn eine Folie das Merkmal nutzt. Die 35 übrigen Präsentationen, die sich direkt mit dem Generator erzeugen lassen, sind vor und nach der Änderung byteweise identisch (Vergleich unter `tmp/nut5-generator-vergleich/`). `layout.css` gestaltet Toms Aussage als Zitatkasten; die Selektoren verwenden keine Folien-ID, weil die Referentenansicht die IDs der kopierten Folien entfernt.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-nut5-aggregatzustaende.mjs
```

```powershell
node presentations/scripts/test-nut5-aggregatzustaende.mjs
```

Das Prüfskript gleicht Merksätze mit Präsentation und Arbeitsblatt ab, prüft verbotene Begriffe (Atom, Molekül, Dampf, „Luft zwischen“ außerhalb des Zitats), die Bildtexte und die Teilchenkästen (Anzahl, Radius, Farbe, Abstände). Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände vorwärts und rückwärts, Tastatur, Hash, Referentenansicht, Überläufe, Überlappungen, Schriftgröße ab 20 px und die Skalierung.

Geprüft am 4. Dezember 2026 mit Edge und Playwright: alle 17 Zustände bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, Referentenansicht, ohne Netzwerkzugriff. Sichtprüfung der Endzustände anhand der Screenshots unter `tmp/nut5-aggregatzustaende/zustaende/`; das Prüfskript legt sie bei jedem Lauf neu an, danach können sie gelöscht werden.
