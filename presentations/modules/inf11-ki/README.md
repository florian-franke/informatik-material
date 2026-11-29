# Aufgabenübersicht Informatik 11

Die eigenständige HTML-Präsentation liegt unter `inf11/inf11-ki.html`.
Sie enthält die 16 aktuellen Kacheln aus
`../unterricht/faecher/informatik/klasse-11/index.html` in ihrer Reihenfolge,
zusätzlich das Quiz zu Aufgabe 3a und die Themenfolie Codierung und
Verschlüsselung. Die Kachel „Sicherungsblätter für die Cryptocastle“ erhält
je Skriptteil eine eigene Folie. Insgesamt sind es 20 Folien mit 14
Lehrercode-Einblendungen.

Stand 29. November 2026: Jeder Teil des Cryptocastle-Skripts hat einen eigenen
Lehrercode und eine eigene Folie: Teil 1 **M4KW-DTC2**, Teil 2 **M7RZ-DWCP**,
Teil 3 **M5HQ-DNCM** (Häufigkeitsanalyse und Kasiski-Test). Alle drei Folien
verweisen auf die Sammelseite. Der frühere Sammelcode
**M9VT-DRCK** gilt nicht mehr. Die Folie zu Codierung, Aufgabe 1 zeigt
weiterhin den Code **M6LN-DH2T** des Sicherungsblatts CuV 1.

Stand 27. Oktober 2026: Aufgabe 6.1 wiederholt Kontrollstrukturen und hat kein
Sicherungsblatt. Die Perzeptron-Implementierung folgt als Aufgabe 6.2; ihr
bisheriger Lehrercode bleibt erhalten und ist entsprechend beschriftet.

Die Lehrercodes sind mit `../unterricht/lehrercodes-dekodierung.tex` und
den Freischaltungen der jeweiligen Lernmodule abgeglichen. Aufgabe 6.0
enthält den Code für das neue Sicherungsblatt. Das ehemalige Perzeptron-Quiz
ist im Unterrichtsrepository seit Commit `5caa59b` entfernt und wird daher
nicht mehr verlinkt.

## Erzeugen und prüfen

Aufrufe vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/inf11-ki/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs inf11/inf11-ki.html presentations/modules/inf11-ki/presentation.json
```

Für die Browserprüfung werden `CODEX_PRESENTATION_NODE_MODULES` und
`CODEX_BROWSER_EXECUTABLE` auf die verfügbare Playwright-Laufzeit und den
Chromium-Browser gesetzt. Der Generator prüft alle `websitePath`-Dateien im
benachbarten Repository. Die Prüfung kontrolliert Folien, Linkziele,
eingebettete QR-Bilder, Lehrercodes und Einblendschritte.

Die Aufgabenfolien verwenden den bestehenden QR-Code für
`https://bycs.link/Inf-11`. Das Quiz zu 3a besitzt einen eigenen QR-Code.
Die Lehrercodes erscheinen jeweils beim ersten Weiter-Klick. Die Präsentation
funktioniert offline; zum Öffnen der verlinkten Lernmodule ist Internet nötig.
