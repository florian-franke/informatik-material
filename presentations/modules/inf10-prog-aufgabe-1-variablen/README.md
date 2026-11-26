# Informatik 10: Programmierung Aufgabe 1 – Variablen und Datentypen

Fünf Wiederholungsaufgaben zu Aufgabe 1 des Java-Lernmoduls (Online-IDE) und dem Sicherungsblatt: Fachbegriffe Codeblöcken zuordnen, ein kurzer Schreibtischlauf, drei Fehler finden, das Zusammensetzen von Texten beschreiben und Anweisungen selbst schreiben. Ohne Titelfolie, Merksatzfolie oder Zusatzaufgaben. Der Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `aufgabe1.html`, `aufgabe1-spezifikation.md`, `sicherungsblatt-aufgabe-1-loesungen.tex` und `musterloesung-aufgabe-1-und-2.tex` im benachbarten Repository `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`. Übernommen sind die Begriffe Deklaration, Initialisierung und Wertzuweisung aus dem Sicherungsblatt, die drei Fehlerursachen aus Reiter 2 und der Merksatz „Berechne rechts mit dem alten Wert und speichere links“ samt `+` bei Texten aus Reiter 4. Alle Aufgaben verwenden neue Bezeichner und Situationen (Spiel mit `leben`/`level`, `muenzen`/`bonus`, Klassenfahrt, `held`/`meldung`, Hund); kein Bezeichner aus dem Lernmodul kommt vor. Die Ganzzahldivision ist bewusst nicht Teil dieser Wiederholung.

## Folienfolge

1. **Fachbegriffe zuordnen** – Ausfülltabelle mit fünf Codeblöcken in Programmreihenfolge; die Begriffe erscheinen einzeln, danach der Hinweis zur Initialisierung.
2. **Schreibtischlauf** – Werte von `muenzen` und `bonus` nach jeder Zeile; je Klick eine Tabellenzeile (`revealByRow`), danach der Hinweis zu Zeile 4.
3. **Fehler finden** – Programm zur Klassenfahrt ohne markierte Fehlerzeilen. Je Klick ein Fehler (Zeile 4: Datentyp, Zeile 6: nicht deklariert, Zeile 7: noch kein Wert) mit Korrektur; die besprochene Zeile wird dabei im Code markiert.
4. **Texte zusammensetzen** – Ausgabe `Kira erreicht Level 3!` und ihre Entstehung in vier Stichpunkten; Code über der Lösung (`layout: "stacked"`).
5. **Anweisungen selbst schreiben** – Musterlösung Zeile für Zeile, danach der Hinweis auf andere richtige Lösungen.

Insgesamt 29 Zustände (7 + 6 + 4 + 5 + 7).

## Generator

Die Präsentation nutzt die optionalen Generatormerkmale für Java-Code: `inlineCode` auf Modulebene, `context.kind: "code"` (mit `lineNumbers` und `layout: "stacked"`), Stichpunkte mit `highlightLine`, `solution.kind: "code"` sowie `codeColumns` und `revealByRow` in Ausfülltabellen. Die Beschreibung steht in `presentations/MANIFEST-PRAESENTATION.md`. Alle übrigen Präsentationen werden mit dem erweiterten Generator byteweise identisch erzeugt. `layout.css` rückt die beiden Ausfülltabellen höher, zentriert die Zeilennummern in Aufgabe 2 und setzt dort die Variablennamen in der Kopfzeile als Code.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf10-prog-variablen.mjs
```

```powershell
node presentations/scripts/test-inf10-prog-variablen.mjs
```

Das Prüfskript gleicht Begriffe und Fehlerursachen mit Sicherungsblatt und Spezifikation ab, rechnet Schreibtischlauf und Ausgaben nach und prüft, dass in Aufgabe 3 nach der Korrektur genau `Fahrt nach Berlin` ausgegeben wird. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es zusätzlich alle Zustände, Tastatur, Hash, Referentenansicht, Überläufe und die Skalierung mit Playwright.

Geprüft im Browser bei 1280 × 720: alle 29 Zustände vorwärts und rückwärts mit Weiter/Zurück, Pfeil-, Bild- und Leertaste, Pos1/Ende; keine vorzeitig sichtbare Lösung, keine Überläufe oder Überlappungen. Unterkante der längsten Lösung bei 696 px (Aufgabe 4). Skalierung bei 1024 × 768 und 1920 × 1080 geprüft. Die Referentenansicht wurde noch nicht im Browser geprüft; sie wird vom unveränderten gemeinsamen Generator erzeugt.
