# Wiederholung: Perzeptron implementieren, Inf11 Lernmodul 6.2

Fünf Fragen wiederholen die einfache Java-Variante aus Lernmodul 6.2.
Die eigenständige HTML-Präsentation übernimmt Farben, Schrift, 16:9-Format,
Navigation und Referentenansicht der bisherigen Inf11-Wiederholungen 5.2 und 6.0.
Sie benötigt keinen Netzwerkzugriff und enthält keine Titel- oder Abschlussfolie.

| Frage | Lösungsklicks |
| --- | --- |
| 1: Klassifizierungsmethode beschreiben | 4: Summe, Vergleich, Rückgabe, unveränderte Parameter |
| 2: Parameter und Punktnotation erklären | 4: Zahlenparameter, Objektreferenz, private Attribute und Getter, konkreter Aufruf |
| 3: Gewichtete Summe ergänzen | 2: je ein Getter |
| 4: Ausgabe ergänzen | 3: zwei Zuweisungen, Gleichheitsfall |
| 5: Parameteranpassung ergänzen | 7: sechs Ausdrücke, Begründung für delta == 0 |

Insgesamt entstehen 25 sichtbare Zustände. Jeder Lösungsklick ergänzt genau
eine Lücke oder einen Erklärungsschritt. Antworten ersetzen den Platzhalter
direkt im Code. Verborgene Antworten reservieren ihre endgültige Größe.
Zurück durchläuft dieselben Zustände rückwärts. Die Referentenansicht zeigt
den aktuellen Zustand sowie den Zustand nach dem nächsten Klick.

Die Klassenkarte von Datenpunkt ist auf den Fragen 2, 3 und 5 bereits vor dem
ersten Lösungsklick sichtbar. Sie enthält die drei privaten Attribute und
die öffentlichen Getter. Der Unterschied zwischen den beiden double-Parametern
von punktKlassifizieren und dem Objektparameter von trainieren ist eine eigene
Frage. Die Erläuterung bezieht sich auf diese konkreten Methodensignaturen.

## Fachliche Quellen

Abgleich am 08.11.2026 mit den in presentation.json aufgeführten Quellen aus
dem benachbarten Repository unter ../unterricht:

- aufgabe6.html: einfache Variante mit den Klassen Perzeptron und Datenpunkt.
- perzeptron/ui/task6.mjs: Aufgabenhinweise und Auswertung.
- sicherungsblatt-aufgabe-6-loesungen.tex: vollständige Lösung der einfachen Variante.

Die Klassifizierungsmethode entspricht der Vorlage. Die anderen Codeblöcke
sind als Ausschnitte aus trainieren gekennzeichnet. Bei Gleichheit mit theta
ist die Ausgabe 0. delta ist Label minus berechnete Ausgabe. Die Anpassungen
verwenden getrennte Zweige für delta == 1 und delta == -1. Bei delta == 0
bleiben alle Parameter unverändert. Ein additives Update erhöht ein Gewicht
bei negativen Eingabewerten nicht zwingend.

Quelldaten stehen in presentation.json, lokale Layoutregeln in styles.css.
Der modulspezifische Generator erzeugt die HTML-Datei. Gemeinsame Generatoren,
Vorlagen und andere Präsentationen werden nicht verändert.

## Erzeugen und prüfen

Vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-inf11-perzeptron-implementieren.mjs --overwrite
node presentations/scripts/test-inf11-perzeptron-implementieren.mjs
```

Vor dem Test CODEX_PRESENTATION_NODE_MODULES auf die verfügbare Node-Paketablage
mit Playwright setzen. CODEX_BROWSER_EXECUTABLE kann den Chromium-Browser angeben.
Die verfügbaren Laufzeitpfade liefert load_workspace_dependencies.

Die Prüfung gleicht Lösungscode und Klassenattribute mit den Quellen ab.
Sie kontrolliert alle 25 Zustände, einzeln aufgedeckte Lücken, stabile
Lückenpositionen, Klassenkarten, Vorwärts- und Rückwärtsnavigation, Tastatur,
Hash-Zustände, Offlinebetrieb und beide Vorschauen der Referentenansicht.
Layoutprüfungen laufen bei 960 × 540, 1280 × 720 und 1920 × 1080 Pixeln.
Screenshots und Prüfbericht liegen unter tmp/inf11-perzeptron-implementieren-check/.
