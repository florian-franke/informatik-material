# Cryptocastle Teil 4

Wiederholung zum Sicherungsblatt „Zahlensysteme im Burgturm“ (Cryptocastle-Skript
Teil 4, erster Abschnitt von Level 2: Arbeitsheft S. 16–20, AA6–AA9). Sechs
Aufgaben, Klickzahlen 4 / 27 / 4 / 3 / 3 / 4, insgesamt 51 Navigationszustände.
Fertige, offline nutzbare Datei:
`inf11/2-Codierung/Wiederholungspräsentationen/Inf11-Cryptocastle-Skript-4-Zahlensysteme.html`.

## Quellen und Aufbau

- Auftrag: `PROMPT-wdh-teil-4-zahlensysteme.md` im Repository `unterricht`
  (`faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/skript-cryptocastle/`).
- Fachlich: `skript-teil-4-zahlensysteme.tex` (Teilen durch absteigende
  Stellenwerte, Quotient = Ziffer) und die Second-Brain-Destillate der
  PPTX-Folien 9–11.
- Grundlayout, Navigation und Referentenansicht übernimmt der Builder aus der
  fertigen Wiederholung Teil 1, genau wie bei Teil 2 und 3a.
- Folie 1: vier Umrechnungen 45₁₀ → 101101₂, 1011010₂ → 90₁₀, 174₁₀ → AE₁₆,
  1F4₁₆ → 500₁₀.
- Folie 2: Rechenwege als **Klick-Animation** (a 13, b 4, c 7, d 3 Klicks).
  Ausdrücklich ohne Timer, Start/Pause oder Schleife: Jeder Weiter-Klick
  zeichnet den Zustand neu und spielt nur einen kurzen Übergang (≤ 0,7 s,
  Web Animations API). Weiter während des Übergangs zeigt sofort den nächsten
  Zustand, Zurück springt ohne Rückwärtsanimation. Bei a und c gilt das
  Balken-Schema: Zahl als Balken → zu großer Stellenwert (64 bzw. 256) passt
  nicht → je Stellenwert Bündel-Balken im Vergleich zum Rest (Treffer markiert,
  bei c nummeriert) → bei Treffer eigener Klick für den Rest (Bündel wird
  abgetrennt) → Ergebnis. Maßstab a 8 px, c 2 px je Einheit.
- Folie 3: Stellenwerte der Stellen 0–3, Begründung der Ziffernanzahl.
- Folie 4: Fehler finden, Hex → Dezimal (23₁₆, Exponenten verschoben).
- Folie 5: Fehler finden, Dezimal → Hex (58₁₀, Rest als Ziffer), jeweils
  als Aufgabe mit fehlerhafter Lösung.
- Folie 6: Viererblöcke 1101110₂ = 6E₁₆, 2D₁₆ = 101101₂.

## Bauen und prüfen

```powershell
node presentations/modules/inf11-cryptocastle-teil-4/build.mjs
```

`build.mjs`, `style.css` und `animation.js` sind die Quellen der HTML-Datei.
Geprüft im Browser per Skript über `show`, `stepCount` und
`showPresenterSlide`: alle 51 Zustände bei 1280 × 720 ohne Überlauf; Weiter
während eines Übergangs, Zurück an den Teilgrenzen, Zurück von Folie 3
auf den Endzustand von Folie 2; nach Ende eines Übergangs keine laufenden
Animationen und kein Timer; Referentenvorschau statisch; keine
Konsolenfehler. Alle Zahlen mit `parseInt`/`toString` gegengerechnet.
