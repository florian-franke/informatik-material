# Wiederholung: Das Perzeptron genauer betrachtet

Elf Aufgaben zu Inf11 KI, Aufgabe 5.2. Jede Frage erscheint sofort. Auf
ausdrücklichen Nutzerwunsch erscheinen einzelne Tabellenzeilen und
Rechenschritte auf mehreren Weiter-Klicks. Sonst zeigt der erste Weiter-Klick
die vollständige Lösung, der nächste die folgende Aufgabe. Zurück,
Pfeiltasten, Bildtasten, Leertaste, Pos1 und Ende sowie die Referentenansicht
verwenden die vorhandene Navigation aus Aufgabe 5.1. Die eigenständige
HTML-Datei funktioniert offline.

## Aufgabenfolge und Zuordnung zur bisherigen Fassung

| Neue Folie | Bisherige Folie | Inhalt und Einblendschritte |
| --- | --- | --- |
| 1 | 1 | Hase und Hai berechnen; vollständige Lösung. |
| 2 | 2 | Fehlendes Feuer; Soll und Ist nebeneinander. |
| 3 | 3, Teil 1 | Nulleingaben erklären; Perzeptrongrafik beim Lösungsklick. |
| 4 | 3, Teil 2 | Eine Gesamteinstellung für geänderte Ausgangswerte angeben. |
| 5 | 4 | Die vier Ausgaben zeilenweise aufdecken. |
| 6 | 5, Teil 1 | Die drei Grenzproben zeilenweise aufdecken. |
| 7 | 5, Teil 2 | Aus der erneut sichtbaren Ergebnistabelle x₂ > 1 ableiten. |
| 8 | 6 | Die Umformung in vier einzelnen Schritten aufdecken. |
| 9 | 7 | Einen Schritt der Delta-Lernregel berechnen. |
| 10 | 9 | Das gespeicherte Wissen erklären. |
| 11 | 8 | Die erste Trainingsepoche vollständig berechnen. |

Auf Folie 2 ist eine reine Schwellenänderung unmöglich: (0|0) mit Soll 0
verlangt s ≥ 0, (1|1) mit Summe −1 und Soll 1 verlangt s < −1. Nur s auf 1
zu senken liefert deshalb 0, 0, 1, 0. Die Lösung erklärt diesen Einwand.

Folie 4 verwendet auf ausdrücklichen Nutzerwunsch die Variante w₁ = 3,
w₂ = 3,5, s = 2. Nur w₂ auf 2 zu senken behebt alle Fehler. Eine reine
Schwellenänderung genügt hier nicht, weil (0|1) s ≥ 3,5 und (1|0) s < 3
verlangt. Diese Variante unterscheidet sich bewusst vom Modulstart.
Gewichte und Schwelle liegen innerhalb der dortigen Einstellbereiche.

Alle übrigen Zahlen, die Trainingsreihenfolge und die Grenzproben folgen dem
aktuellen Lernmodul. Es gilt immer Ausgabe 1 bei a > s beziehungsweise a > θ,
sonst 0. Gleichheit führt zur Ausgabe 0. Die Wissensfrage vor der Epoche
verrät deren noch zu berechnende Endparameter nicht. In der Delta-Lernregel
sind Index und „neu“/„alt“ gemeinsam tiefgestellt; auch θ trägt diese Zusätze
als Index. Die Formeln in Aufgabe 5.2, Reiter 6, wurden gleich angepasst.

## Quellen und Wiederverwendung

Fachliche Quellen im benachbarten Repository `../unterricht`:

- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe5-2.html`
- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/perzeptron/ui/task5-2.mjs`
- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/perzeptron/logic/perceptron.mjs`
- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/sicherungsblatt-aufgabe-5-2-loesungen.tex`

Gestaltungsvorlage:
`inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-5-1-Perzeptron-grafisch.html`.
`reference.css` übernimmt deren Gestaltung. `navigation.html` ist eine
unveränderte Kopie aus dem zugehörigen Modulordner unter `presentations/modules/`.
Der gemeinsame Generator und bestehende Präsentationen bleiben unverändert.

`neuron-zero.svg` ist eine Variante derselben Grafik mit zwei Nulleingaben,
beliebigen Gewichten, Summe 0 und Schwelle −0,5.

`neuron.svg` übernimmt das Diagramm für den Hai aus Aufgabe 5.2. Die konkreten
Eingabewerte werden durch x₁ und x₂ ersetzt, damit es für beide Tiere gilt.
Titel und Beschreibung sind entsprechend angepasst. Der Modul-Quellenhinweis
nennt Michael Krauß und Heiko Jochum (inf-schule.de), CC BY-SA 4.0, als Urheber
der zugrunde liegenden Neuronenmaterialien. Die Bearbeitung für die Präsentation
folgt derselben Lizenz.

## Erstellen

Vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-inf11-perzeptron-genauer.mjs --overwrite
```

Der Generator liest `presentation.json`, `reference.css`, `neuron.svg`, `neuron-zero.svg` und
`navigation.html`. Er erzeugt zwei identische, eigenständig nutzbare Dateien:

- `inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-5-2-Perzeptron-genauer.html`
- `inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-5-2-Perzeptron-genauer.html`

## Prüfen

Die Laufzeitpfade aus der verfügbaren Umgebung einsetzen:

```powershell
$env:CODEX_PRESENTATION_NODE_MODULES = '<Node-Paketordner mit Playwright>'
$env:CODEX_BROWSER_EXECUTABLE = '<Chromium- oder Edge-Datei>'
node presentations/scripts/test-inf11-perzeptron-genauer.mjs
```

Der Test gleicht die Trainingsrechnung mit `perceptron.mjs` ab und prüft alle
30 Zustände, verborgene Antworten, Vorwärts- und Rückwärtsnavigation,
zeilenweise und schrittweise Einblendungen,
Tastatur, Hash-Wiederherstellung nach Neuladen, beide Referentenvorschauen,
Steuerung aus der Referentenansicht und Skalierung auf 1024 × 768,
1280 × 720 sowie 1920 × 1080. Er arbeitet ohne Netzwerkzugriff.
Screenshots und Prüfbericht liegen ausschließlich unter
`tmp/inf11-perzeptron-genauer-check/`. Zusätzlich alle 30 Ansichten visuell
prüfen und die Gestaltung mit der Referenz vergleichen.
