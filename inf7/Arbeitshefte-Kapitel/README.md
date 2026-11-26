# Arbeitshefte: einzelne Kapitel

Jede PDF enthält genau ein Themenkapitel. Kapitel 4 umfasst eine DIN-A4-Seite, die übrigen Kapitel jeweils zwei.
In den zweiseitigen Kapiteln enthält Seite 1 die Einführung und Merksätze mit Struktogramm, Seite 2 die ersten Grundaufgaben mit Platz für eigene Programme.
Kapitel 4 enthält den überarbeiteten Merksatz als Lückentext mit großzügigen Schreibabständen und die Aufgabe „Murmel ablegen“ mit Zeichenfläche. Eine separate Lösungs-PDF ergänzt die Lückenwörter und das vollständige Struktogramm aus der Präsentation.
Die separat bearbeitbare LaTeX-Fassung von Kapitel 4 liegt in `latex-wiederholung-mit-bedingung/` (`main.tex`: Schülervorlage; `loesung.tex`: Lösung).
Zusätzliche Sterne-Varianten und spätere Aufgaben wurden weggelassen.

| Kapitel | Enthaltene Aufgaben |
| --- | --- |
| Erste Schritte: Anweisung, Sequenz und Programm | Bausteine zusammensetzen; Befehlsfolgen -- Objekte im Weltraum |
| Wiederholung mit fester Anzahl | Wiederholungen; Muster malen |
| Bedingte Anweisung | Bedingte Anweisung; Labyrinth |
| Wiederholung mit Bedingung | Murmel ablegen |
| Zweiseitig bedingte Anweisung | Finde das Ziel |
| Vermischte und schwere Aufgaben | Zünde alle Kerzen an; Finde den Weg zum See |

## Quelle und Bearbeitung

Vorlage: Dr. Wolfgang Pfeffer; Überarbeitung: Patrick Löffler, „Algorithmik mit blockorientierter Programmierung“.
Quelle: `../06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/algorithmik.tex` mit den dort enthaltenen Originalgrafiken.
Lizenz laut Vorlage: Creative Commons CC BY-SA (Namensnennung - Weitergabe unter gleichen Bedingungen).
Die Lizenzausnahme der Vorlage für Bilder, die keine JwInf-Screenshots sind, bleibt bestehen.
Änderungen: Kapitelauswahl, Entfall weiterer Aufgaben und Sterne-Varianten, neuer Satz, neu gezeichnete Struktogramme und angepasste Schreibflächen.
Die Einführungen und Merksätze stammen aus der Originalquelle; Kapitel 4 wurde zur Einseitenfassung mit neuem Lückentext und Lösung überarbeitet. In Kapitel 1 bleiben auch die Begriffe Algorithmus, Anweisung, Sequenz, Programm und Struktogramm sowie die Anmeldung erhalten.
In Kapitel 6 gibt es keinen neuen Merksatz; die ursprüngliche Einführung bleibt enthalten.
Originaldateien wurden nicht verändert.

SHA-256 der verwendeten `algorithmik.tex`: `033a369ba31346a5aba17ca9fe75b64b3e49e548d278245dcf74832ecc8d9f77`

Erneut erstellen: `python presentations/scripts/build-inf7-kapitel-arbeitshefte.py` (vom Repository-Wurzelordner; benötigt ReportLab, Pillow und pypdf).
