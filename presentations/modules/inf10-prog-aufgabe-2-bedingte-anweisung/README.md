# Informatik 10: Programmierung Aufgabe 2 – Bedingte Anweisung (Reiter 1 bis 3)

Drei statische Begriffsfolien und sieben Wiederholungsaufgaben zu den Reitern 1 bis 3 des Java-Lernmoduls (Online-IDE). Die Aufgaben folgen der üblichen Code-Wiederholung: beschreiben, Lücken ergänzen, selbst schreiben, danach zwischen Struktogramm und Code übersetzen. Der ursprüngliche Auftrag steht in `PROMPT.md`.

Fachliche Quellen sind `aufgabe2.html` (Reiter 1 bis 3, Randnotiz zu `else if` aus Reiter 4) und `sicherungsblatt-aufgabe-2-loesungen.tex` (Abschnitte 1 bis 4) im benachbarten Repository `../unterricht/faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/`, dazu die Second-Brain-Notizen `Inf10 Programmierung` und `Bedingte Anweisung`. Die drei Begriffe der Einführungsfolien stehen nicht im Lernmodul und werden hier eingeführt. Alle Programme verwenden neue Bezeichner und Situationen.

## Folienfolge

1. **Einseitig bedingte Anweisung (if)** – statisch, Struktogramm, Code und Merksatz (Eintritt im Schwimmbad).
2. **Zweiseitig bedingte Anweisung (if, else)** – dasselbe Beispiel mit else-Teil.
3. **Weitere Bedingungen (if, else if, else)** – dasselbe Beispiel mit drei Preisen; `else if` steht im Struktogramm im `false`-Zweig.
4. **Aufgabe 1 · Programm beschreiben** – Struktogramm sofort neben dem Code; vier Stichpunkte, die besprochene Zeile wird markiert.
5. **Aufgabe 2 · Ausgabe beschreiben** – Strichpunkt-Falle ohne Struktogramm; vier Stichpunkte.
6. **Aufgabe 3 · Lücken ergänzen** – vier Lücken (`>`, `else if`, `==`, `else`) und Hinweis. Das Struktogramm nennt die Bedingungen in Worten, damit es die Operatoren nicht verrät.
7. **Aufgabe 4 · Größeren Wert ausgeben** – Code nach Beschreibung schreiben, fünf Zeilen und Hinweis.
8. **Aufgabe 5 · Vom Struktogramm zum Code** – einseitig bedingte Anweisung, fünf Zeilen und Hinweis.
9. **Aufgabe 6 · Vom Code zum Struktogramm** – fünf Teile in Zeichenreihenfolge und Hinweis.
10. **Aufgabe 7 · Vom Struktogramm zum Code** – Struktogramm aus Folie 9, sieben Codezeilen und Hinweis zu den Grenzwerten.

Insgesamt 49 Zustände (1 + 1 + 1 + 5 + 5 + 6 + 7 + 7 + 7 + 9).

## Generator

Neu und optional: Folientyp `code-struktogram`, `context.struktogram` beim Code-Kontext, `context.kind: "struktogram"` und `solution.kind: "struktogram"` mit `notation: "java"`. Die Darstellung kommt aus `renderCodeStruktogram` in `presentations/scripts/struktogram.mjs`; `renderStruktogram` (Informatik 7) bleibt unverändert. Java-Code hebt jetzt auch `if` und `else` hervor. Die Beschreibung der Felder steht in `presentations/MANIFEST-PRAESENTATION.md`. `layout.css` schafft Platz für die lange Codezeile in Aufgabe 2 und den dreizeiligen Auftrag in Aufgabe 4 und rückt die Aufgaben 5 und 6 höher. Die Regeln sprechen die Folien über `data-folie` an, das das Bauskript jeder Folie mitgibt, nicht über `#folie-N`: Die Referentenansicht kopiert die Folien ohne `id`, so wirkt das Layout auch dort (umgestellt am 4. Dezember 2026; Hauptansicht unverändert, alle Elemente an derselben Stelle).

Die 34 übrigen Präsentationen, die sich direkt mit `build-html-presentation.mjs` erzeugen lassen, sind vor und nach der Änderung byteweise identisch; ebenso die 47 verglichenen Struktogramm-Ausgaben aus drei Informatik-7-Modulen.

## Bauen und prüfen

Vom Repository-Stamm aus:

```powershell
node presentations/scripts/build-inf10-prog-bedingte-anweisung.mjs
```

```powershell
node presentations/scripts/test-inf10-prog-bedingte-anweisung.mjs
```

Das Prüfskript rechnet alle Programme nach, leitet zu jedem Paar das Struktogramm aus dem Code ab und vergleicht es mit den Moduldaten. Mit `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` prüft es mit Playwright zusätzlich alle Zustände, Tastatur, Hash, Referentenansicht, Überläufe, Abstände zu den Diagonalen und die Skalierung.

Geprüft am 3. Dezember 2026 mit Edge und Playwright: alle 40 Zustände vorwärts und rückwärts bei 1280 × 720, Endzustände bei 1024 × 768 und 1920 × 1080, Referentenansicht, ohne Netzwerkzugriff. Sichtprüfung aller Zustände anhand von Screenshots; das Prüfskript legt sie bei jedem Lauf neu unter `tmp/inf10-prog-bedingte-anweisung/zustaende/` ab, danach können sie gelöscht werden. Die Programme wurden in JavaScript nachgerechnet, nicht in der Online-IDE ausgeführt.
