# Wiederholung: Baumtiefe und Genauigkeit

Die 12 Folien erarbeiten die Tabelle aus Lernmodul Aufgabe 4.2. Die erste
Aufgabe ist sofort sichtbar. Ein Weiter-Klick zeigt jeweils die vollständige
Auflösung, der nächste öffnet die folgende Aufgabe. Zurück und die Pfeiltasten
durchlaufen dieselben Zustände. Die Referentenansicht zeigt den aktuellen Zustand,
den nächsten Klick und Gesprächsimpulse.

## Ablauf

1. Tiefe 1: blaue und orange Trainingsfische getrennt untersuchen.
2. Tiefe 2 und 3: alle Trainingsfische ihren Blättern zuordnen, Fehler zählen.
3. Testphase: für jede Tiefe die Genauigkeit berechnen und einblenden.
4. Die vier MC-Aussagen unter der Originaltabelle mit Operatoren erarbeiten.
5. Eine vorläufige Modellwahl begründen und die weitere Prüfung erläutern.

F1 bis F9 entsprechen der Reihenfolge in der Trainings-CSV, T1 bis T5 der
Test-CSV. Die Blattkennungen stimmen mit der jeweiligen Knotentabelle überein.
Die Baumdiagramme bilden die hochgeladenen Referenzen als SVG nach. Die
Originalbilder bleiben unter `assets/` erhalten. Die fehlerhafte Darstellung
von „Weiß“ in den Referenzen ist in der Präsentation korrigiert.

Die Prozentwerte der Blätter beziehen sich auf Trainingsdaten. Die Tabelle
enthält getrennt die Genauigkeit nach der Testphase. Die Ergebnisse sind
3, 1, 0 Trainingsfehler und jeweils 4 von 5 = 80 % Testgenauigkeit. Tiefe 1
verfehlt T3, Tiefe 2 und 3 verfehlen T4. Das Ergebnis belegt keinen Zugewinn
bei diesen Testfischen, aber auch keine Verschlechterung durch größere Tiefe.

## Quellen und Erstellung

Die Quelldaten stehen in `presentation.json`. Grundlage sind Aufgabe 4 und die
Trainings- und Test-CSV im benachbarten Repository `../unterricht`, ergänzt um
die sechs hochgeladenen Screenshots. Die vier MC-Aussagen wurden aus dem Block
direkt unter der Tabelle übernommen.

```powershell
node presentations/scripts/build-inf11-baumtiefe.mjs --overwrite
```

Der eigene Generator erzeugt die eigenständige HTML-Datei unter
`inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-4-Baumtiefe-Genauigkeit.html`.
Er ersetzt nicht den gemeinsamen Generator. `navigation.html` enthält die
Navigation und Referentenansicht aus der bisherigen Präsentation als Vorlage.
Die fertige Präsentation benötigt keine Netzwerkverbindung.
