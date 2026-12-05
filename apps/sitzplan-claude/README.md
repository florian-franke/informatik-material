# Sitzplan Claude (Version 2.7.0-claude)

Eigenständige zweite Umsetzung des Implementierungsprompts `konzepte/sitzplan-app-implementierungsprompt.txt`: offline arbeitende, verschlüsselte Sitzplan- und Noten-App für Android-Tablets (ab Android 8.0).

- **APK:** `dist/Sitzplan-Claude-2.7.0.apk` (signiert, Prüfsumme in `.sha256`)
- **Bedienung:** [ANLEITUNG.md](ANLEITUNG.md)
- **Architektur, Sicherheit, Build:** [TECHNIK.md](TECHNIK.md)
- **Prüfungen und offene Punkte:** [PRUEFBERICHT.md](PRUEFBERICHT.md)
- **CSV-Vorlage:** [vorlage-klassenliste.csv](vorlage-klassenliste.csv)

Build: `powershell -ExecutionPolicy Bypass -File build.ps1` · Oberfläche im Browser testen: `node tools/dev-server.js`
