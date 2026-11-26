# Tabellenkalkulation Informatik 9

- Quelle: `presentations/modules/inf9-tabellenkalkulation/presentation.json`
- Ausgabe: `inf9/1-Tabellenkalkulation/inf9-tabellenkalkulation.html`
- Umfang: 12 Folien (Tabellenkalkulation)
- Prüfstand: Generator ausgeführt; Test- und Browserprüfung im Arbeitslauf.
- Bestehende Ressource/QR: `qr/Inf9.svg` (unverändert); alle bisherigen Tabellenkalkulations-Codes bleiben in ihrer bisherigen Reihenfolge und Zuordnung.

Erzeugen und prüfen (im Repository-Wurzelordner):

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf9-tabellenkalkulation/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf9/1-Tabellenkalkulation/inf9-tabellenkalkulation.html presentations/modules/inf9-tabellenkalkulation/presentation.json
```
