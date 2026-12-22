# Cryptocastle Teil 2

Wiederholung zum Sicherungsblatt „Freimaurer-Alphabet und Vigenère“ mit
fünf Aufgaben, einer zusätzlichen Übersicht und 36 Navigationszuständen. Die fertige, offline nutzbare
Datei liegt unter
`inf11/2-Codierung/Wiederholungspräsentationen/Inf11-Cryptocastle-Skript-2-Freimaurer-Vigenere.html`.

## Quellen und Aufbau

- Auftrag und ergänzte Animationsvorgaben:
  `../unterricht/faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/skript-cryptocastle/PROMPT-wdh-teil-2-freimaurer-vigenere.md`
  vom Material-Repository aus.
- Fachlicher Abgleich mit dem aktuellen `skript-teil-2-freimaurer-vigenere.tex`.
  Aufgaben-PowerPoint über das bereits vorhandene Second-Brain-Destillat
  `../unterricht/wissen/informatik/klasse-11/Inf11 Cryptocastle.md` ausgewertet.
- Unmittelbare Vorlage: fertige Wiederholung Teil 1 im selben Ausgabeordner.
  Der Builder übernimmt Grundlayout, Navigation und Referentenansicht aus
  dieser Datei; die Vorlage bleibt unverändert.
- Die fünf Aufgaben vergleichen Verfahren, verschlüsseln WACHTURM,
  entschlüsseln GUTQFF, bestimmen den Schlüsselraum und erklären das
  polyalphabetische Prinzip am wiederholten T.
- Folie 2 zeigt das vollständige Vigenère-Quadrat mit allen 26 × 26 Zuordnungen
  sofort und ohne Lösungsklick. Die bisherige Verschlüsselungsfolie folgt als Folie 3.
- Folie 3 legt BURG wiederholt über den Klartext. Jeder Buchstabenschritt
  zeigt Schlüsselzeile, Klartextspalte, ihren Schnittpunkt und Übernahme des
  Geheimtexts. Folie 4 legt BURG wiederholt über den Geheimtext. Jeder weitere
  Buchstabenschritt zeigt Schlüsselzeile, Suche nach dem Geheimtext,
  senkrechten Weg zur Kopfzeile und Übernahme des Klartexts. Die vier
  fachlichen Phasen lassen sich manuell vorführen. Folie 6 animiert die
  wechselnden Verschiebungen.
- Folie 7 der ursprünglichen PowerPoint zählt falsch mit 25 pro Stelle.
  Hier gelten 26, 676 und 17 576 Schlüsselwörter aus A–Z mit Wiederholungen.

## Bauen und prüfen

Vom Repository-Wurzelordner mit Node.js:

```powershell
node presentations/modules/inf11-cryptocastle-teil-2/build.mjs
node presentations/modules/inf11-cryptocastle-teil-2/check.mjs
```

Für die Browserprüfung müssen `CODEX_PRESENTATION_NODE_MODULES` auf die
verfügbare Playwright-Laufzeit und `CODEX_BROWSER_EXECUTABLE` auf Chromium
oder Edge gesetzt sein. `build.mjs`, `style.css` und `animation.js` sind
die Quellen der fertigen HTML-Datei. Nach Änderungen neu bauen.

Die Prüfung kontrolliert alle 36 Zustände, alle 676 Einträge des vollständigen
Quadrats, verborgene Lösungen, korrekte Ablesestellen aller acht Geheimtext-
und sechs Klartextbuchstaben, Vorwärts-/Rückwärtsnavigation,
Tastatur, animiertes und manuelles Vorführen, Neustart, Wechsel während
laufender Animation, reduzierte Bewegung, Referentenvorschau und Steuerung,
Offline-Nutzung sowie Layout bei 960 × 540, 1280 × 720 und 1600 × 900.
Screenshots und Prüfbericht stehen ausschließlich unter
`tmp/cryptocastle-teil-2-check/`.
