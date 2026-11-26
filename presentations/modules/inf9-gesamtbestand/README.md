# inf9-gesamtbestand

- Quelle: `presentations/modules/inf9-gesamtbestand/presentation.json`
- Ausgabe: `inf9/inf9.html`
- Umfang: 24 Folien – Tabellenkalkulation Aufgaben 1–5b (12 Folien), Thema Datenbanken mit Aufgaben 1–8 (9 Folien), Thema Programmierung mit Aufgaben 1–2 (3 Folien).
- Lehrercodes (15, je beim ersten Weiter-Klick):
  - Tabellenkalkulation 1, 2a, 3, 4a, 5a, 5b: `M7QK-4P2X`, `MXDT-4QPR`, `M5HZ-4RM6`, `M9CV-4L7Q`, `M2NP-4JXW`, `M8TF-4RXH`
  - Datenbanken 2–8: `M6QW-4TP9`, `M8KR-4TM7`, `M3VG-4K7L`, `M5HN-4QX8`, `M9WD-4TBR`, `M6TZ-4HGW`, `M3KF-4RHT`
  - Programmierung 1–2: `M7QK-4P2X`, `MXDT-4QPR`. Diese Codes stehen so in `../unterricht/.../3-Modellierung-und-Programmierung-Online-IDE/aufgabe1.html` und `aufgabe2.html` und sind identisch mit Tabellenkalkulation 1 und 2a.
- Datenbanken 1 hat kein Sicherungsblatt und damit keinen Code-Schritt.
- Tabellenkalkulation, Themen- und Programmierungsfolien verlinken auf `bycs.link/Inf9` (`qr/Inf9.svg`); Datenbanken 6 ebenfalls (seit 19. November 2026), Datenbanken 7 und 8 ebenfalls (seit 26. November 2026). Datenbanken 2–5 verlinken direkt auf das Lernmodul (`qr/datenbanken-aufgabe2.svg` bis `qr/datenbanken-aufgabe5.svg`, kopiert aus `inf9-datenbanken`).
- Ressourcen und Folien der Tabellenkalkulation und der Datenbanken entsprechen `inf9-tabellenkalkulation` und `inf9-datenbanken`. Ändert sich eines dieser Module, muss es hier nachgezogen werden.
- Ergänzung am 26. November 2026: Datenbanken 7 „Objektkarten und Klassenkarten“ und 8 „Vom Modell zum Tabellenschema“ (Codes gegen `aufgabe7.html`, `aufgabe8.html` und `lehrercodes-dekodierung.tex` geprüft); Folien 20 und 21 mit Edge headless (1280 × 720) angesehen, `test-module-deck.mjs` lief wieder nicht (Playwright fehlt).
- Prüfung am 12. November 2026: Folientitel und Codes statisch gegen die Quelle geprüft; Folien 1, 15, 19 und 22 mit Edge headless (1280 × 720) angesehen. `test-module-deck.mjs` lief nicht, weil Playwright nicht installiert war.

## Bauen und prüfen

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf9-gesamtbestand/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf9/inf9.html presentations/modules/inf9-gesamtbestand/presentation.json
```
