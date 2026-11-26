# Wiederholung: Das Perzeptron – grafisch

Die sechs Aufgaben folgen Aufgabe 5.1 und den Abschnitten des zugehörigen
Sicherungsblatts. Gestaltung, Navigation und Referentenansicht entsprechen den
bisherigen Wiederholungspräsentationen. Jede Aufgabe erscheint sofort. Ein
Weiter-Klick zeigt die gesamte Lösung, der nächste die folgende Aufgabe.
Bei der Umformung zur Neuronform zeigt jeder Weiter-Klick auf ausdrücklichen
Nutzerwunsch einen einzelnen Rechenschritt. Alle Aufgaben stehen im Operatorenstil.

## Ablauf

1. Die Gerade durch (0|0,5) und (2|1,5) mit sichtbaren Trainingspunkten ablesen.
2. Gleichung und Ungleichung unterscheiden. Die Feuerseite erscheint beim Lösungsklick.
3. Die Gerade samt Feuerhalbebene im gemeinsamen Koordinatensystem korrigieren.
4. Die Ungleichung schrittweise zur Neuronform umformen und Gewichte sowie Schwelle bestimmen.
5. Die gewichteten Summen und Ausgaben berechnen.
6. Den Faktor 2 auf alle Gewichte und die Schwelle anwenden. Die Trenngerade bleibt gleich, beide Linien sind deckungsgleich.

Die ursprünglichen Fragen 1, 4, 5 und 7 entfallen. Die verbleibenden Aufgaben sind
fortlaufend neu nummeriert. Das Ablesen entspricht ursprünglich Frage 2,
die Korrektur Frage 6 und die schrittweise Umformung Frage 8.

Die Trainingspunkte sind U1 (0|4), U2 (2|2), G1 (4|1) und G2 (6|2).
Die Kodierung aus dem Material lautet ungefährlich = 1 und gefährlich = 0.
Der originale Startentwurf `y > x + 0,25` klassifiziert drei von vier Punkten
richtig. Die mögliche Verbesserung `y > 0,5x + 0,5` klassifiziert alle vier richtig.
Andere passende Trenngeraden sind ebenfalls zulässig.

Die Koordinatensysteme verwenden gleiche Einheiten auf beiden Achsen. Ein halbes
Raster, explizite Achsenmarkierungen bei 0,25 bzw. 0,5 und Steigungsdreiecke
erleichtern das Ablesen. Kreise und Rauten kennzeichnen die Sollklassen zusätzlich
zur Farbe. Die strenge Ungleichung markiert eine offene Halbebene, die gestrichelte
Grenzlinie gehört zur Ausgabe 0. Raster, Punkte, Linien und Flächen sind SVG-Elemente
und bleiben als Quelltext bearbeitbar. Alle Bestandteile sind in der HTML-Datei
eingebettet und funktionieren offline.

## Quellen und Erstellung

`presentation.json` enthält Aufgaben, Lösungen, Parameter und die Originalquellen
aus dem benachbarten Repository `../unterricht`. `navigation.html` ist eine eigene
Kopie der bestehenden Navigation mit Referentenansicht und den fachlichen Notizen.
Der spezialisierte Generator ergänzt die vorhandenen Generatoren.

```powershell
node presentations/scripts/build-inf11-perzeptron-grafisch.mjs --overwrite
```

Die Ausgabe liegt unter
`inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-5-1-Perzeptron-grafisch.html`.

Für die Browserprüfung die Laufzeitpfade setzen:

```powershell
$env:CODEX_PRESENTATION_NODE_MODULES = '<gebündelter Node-Paketordner>'
$env:CODEX_BROWSER_EXECUTABLE = '<Chrome- oder Chromium-Datei>'
node presentations/scripts/test-inf11-perzeptron-grafisch.mjs
```

Die Prüfung kontrolliert alle 15 Zustände, Vorwärts- und Rückwärtsnavigation,
Tastatur, Sprunglinks, Referentenvorschau, die gemeinsame Bewegung von Gerade und
Fläche, die vier einzelnen Rechenschritte, die mathematische Klassifikation,
die deckungsgleichen Geraden bei Faktor 2 und Textgrenzen. Bilder für die
Sichtprüfung liegen unter `tmp/inf11-perzeptron-grafisch-check/revision-3/`.
