# Aufgabenübersicht Informatik 11

Die eigenständige HTML-Präsentation liegt unter `inf11/inf11.html`.
Sie enthält die 17 aktuellen Kacheln aus
`../unterricht/faecher/informatik/klasse-11/index.html` in ihrer Reihenfolge,
zusätzlich das Quiz zu Aufgabe 3a und die Themenfolie Codierung und
Verschlüsselung. Die Kachel „Sicherungsblätter für die Cryptocastle“ erhält
je Skriptteil eine eigene Folie. Insgesamt sind es 22 Folien mit 16
Lehrercode-Einblendungen.

Jeder Teil des Cryptocastle-Skripts hat einen eigenen
Lehrercode und eine eigene Folie: Teil 1 **M4KW-DTC2**, Teil 2 **M7RZ-DWCP**,
Teil 3 **M5HQ-DNCM** (Häufigkeitsanalyse) und Teil 4 **M8VF-DLC7**
(Zahlensysteme im Burgturm). Die Cryptocastle-Kachel führt zur Sammelseite.
Der frühere Sammelcode **M9VT-DRCK** gilt nicht mehr. Unter Codierung zeigt
Aufgabe 1 den Code **M6LN-DH2T** für CuV 1 und Aufgabe 2 „Cäsar-Verschlüsselung
programmieren“ den Code **M3KT-D8PH** für CuV 2.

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
node presentations/scripts/test-module-deck.mjs inf11/inf11.html presentations/modules/inf11-ki/presentation.json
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
