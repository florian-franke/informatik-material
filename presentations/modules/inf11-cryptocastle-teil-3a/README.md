# Cryptocastle Teil 3a

Wiederholung zum Sicherungsblatt „Häufigkeitsanalyse“ (Cryptocastle-Skript
Teil 3); jede Folie entspricht einem der vier Skriptabschnitte. Der
Kasiski-Test kommt im Escape-Room nicht vor und entfällt. Vier Aufgaben,
Klickzahlen 3 / 4 / 4 / 5, insgesamt 20 Navigationszustände. Fertige, offline
nutzbare Datei:
`inf11/2-Codierung/Wiederholungspräsentationen/Inf11-Cryptocastle-Skript-3a-Haeufigkeitsanalyse.html`.

## Quellen und Aufbau

- Auftrag: `PROMPT-wdh-teil-3a-haeufigkeitsanalyse.md`, ausgeführt und nur noch in
  der Git-Historie von `unterricht` (Commit 95d8668f).
- Fachlich: `skript-teil-3-haeufigkeitsanalyse.tex` und das
  Second-Brain-Destillat der Aufgaben-PowerPoint (Folie 8).
- Grundlayout, Navigation und Referentenansicht übernimmt der Builder aus der
  fertigen Wiederholung Teil 1, genau wie bei Teil 2.
- Folie 1: Prinzip mit Balkendiagramm der zehn häufigsten deutschen Buchstaben.
- Folie 2: Cäsar-Geheimtext (Verschiebung 10) mit Zählanimation.
- Folie 3: 26!, `EEEE → TTTT` (beliebige Zuordnung) und `EEEE → FYVK` (Vigenère).
- Folie 4: nach PPTX-Folie 8 mit Häufigkeitstabelle und beiden QR-Codes
  (`material-CuV/qr-info-bw-haeufigkeitsanalyse.png`,
  `material-CuV/qr-geheimtext-haeufigkeitsanalyse.png`). Nach dem Knobeln
  animieren fünf Klicks das Vorgehen: Zählen, Häufigste zuordnen,
  Wortmuster, Probieren und Korrigieren (O ↦ s verworfen), Ergänzen.

## Bauen und prüfen

```powershell
node presentations/modules/inf11-cryptocastle-teil-3a/build.mjs
```

`build.mjs`, `style.css` und `animation.js` sind die Quellen der HTML-Datei.
Die Prüfung erfolgte im Browser per Skript über die Seitenfunktionen
`show`, `stepCount` und `showPresenterSlide`: alle 20 Zustände ohne
Überlauf, Überlappung oder vorzeitige Lösung bei 1280 × 720; Weiter und
Zurück während laufender Animation; Endzustände in der Referentenvorschau;
vollständiger Klartext am Ende von Folie 4; keine Konsolenfehler.
Ein Playwright-`check.mjs` wie bei Teil 2 gibt es nicht, weil auf diesem
Rechner keine Playwright-Laufzeit eingerichtet ist.
