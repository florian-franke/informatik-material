# Datenbanken Informatik 9

- Quelle: `presentations/modules/inf9-datenbanken/presentation.json`
- Ausgabe: `inf9/2-Datenbanken/inf9-datenbanken.html`
- Umfang: 11 Folien (Thema Datenbanken, Aufgaben 1 bis 9 und Exkurs Datenschutz)
- Lehrercodes Aufgaben 2–8: `M6QW-4TP9`, `M8KR-4TM7`, `M3VG-4K7L`, `M5HN-4QX8`, `M9WD-4TBR`, `M6TZ-4HGW`, `M3KF-4RHT` (erscheinen beim ersten Weiter-Klick).
- QR-Ziele Aufgaben 2–5: je direkter Modul-Link; Assets `qr/datenbanken-aufgabe2.svg` bis `qr/datenbanken-aufgabe5.svg`.
- Aufgabe 6: „Gruppierungen mit GROUP BY“, zeigt seit 19. November 2026 `bycs.link/Inf9` mit `qr/Inf9.svg` (wie Thema und Aufgabe 1). `qr/datenbanken-aufgabe6.svg` wird nicht mehr verwendet.
- Aufgaben 7 „Objektkarten und Klassenkarten“ und 8 „Vom Modell zum Tabellenschema“ (seit 26. November 2026): ebenfalls `bycs.link/Inf9` mit `qr/Inf9.svg`. Folie 9 mit Edge headless (1280 × 720) angesehen; `test-module-deck.mjs` lief nicht (Playwright fehlt).
- Aufgabe 9 „Von der Klassenkarte zur eigenen Datenbank“ verwendet ebenfalls `bycs.link/Inf9` mit `qr/Inf9.svg`. Die Aufgabe hat keinen Lehrercode.
- Exkurs Datenschutz (seit 17. Dezember 2026, Folie 11): Modul `2-Datenbanken/datenschutz.html` ohne Aufgabennummer, `bycs.link/Inf9` mit `qr/Inf9.svg`, kein Sicherungsblatt und kein Lehrercode.
- Prüfung der Ergänzung: 7 Folien und 11 Zustände offline bei 960 × 540, 1280 × 720 und 1920 × 1080 geprüft, einschließlich Vorwärts-/Rückwärtsnavigation und Referentenansicht. Prüfskript und Screenshots: `tmp/inf9-db6-update/`.
- Prüfstand: Generator ausgeführt; Test-, QR-Dekodier- und Browserprüfung im Arbeitslauf.

Erzeugen und prüfen (im Repository-Wurzelordner):

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf9-datenbanken/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf9/2-Datenbanken/inf9-datenbanken.html presentations/modules/inf9-datenbanken/presentation.json
```
