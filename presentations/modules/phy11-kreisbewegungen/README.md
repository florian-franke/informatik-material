# Aufgabenpräsentation Physik 11

18 Folien: acht Aufgaben zu Kreisbewegungen, der Test zu Wiederholung 2,
vier Quiz- bzw. Wiederholungsfolien zu den Aufgaben 3 bis 5,
die Photovoltaik-Aufgaben 1 „Solarzellen untersuchen“, 2 „Virtuelles
Experiment: Maximum Power Point“ und 3 „Wie funktioniert eine Solarzelle?“ (Codes beim ersten Weiter-Klick: Aufgabe 2 **R4HC-DLPW**, Aufgabe 3 **R2WB-DTM8**)
sowie aus Energieversorgung die EVA-Phase mit Escape Room und Aufgabe 1
„Energie wird entwertet“ (beide ohne Lehrercode). Die einzelne
Einführungsfolie zum Thema liegt getrennt unter
`phy11/3-Energie/phy11-einfuehrung-energieversorgung.html`.

Die sieben bereits aktiven Sicherungsblatt-Codes wurden mit den `unlockSolution`-Aufrufen der
jeweiligen Aufgaben im benachbarten Repository `../unterricht` und dessen
`lehrercodes-dekodierung.tex` abgeglichen. Jeder Code erscheint beim ersten
Weiter-Klick auf der Aufgabenfolie. Tests, Quizfolien und die
Photovoltaik-Aufgaben besitzen keinen eigenen Sicherungsblatt-Code.

Für Aufgabe 8 „Das Gravitationsgesetz“ ist **R6QW-D8H3** für das noch nicht
vorhandene Sicherungsblatt vorgemerkt. Der Code folgt dem bestehenden Schema
(R = Physik, D = Klasse 11, H = Aufgabe 8) und ist in der zentralen
`../unterricht/lehrercodes-dekodierung.tex` beziehungsweise `.pdf` eingetragen.
Beim Anlegen des Sicherungsblatts muss dessen `unlockSolution`-Aufruf diesen
Code erhalten. Die Einblendung ist bis dahin als „vorgemerkt“ gekennzeichnet.
Das vorhandene Lösungsblatt zu den Rechenaufgaben in Reiter 5 und 6 verwendet weiterhin
**R4VP-DNH6**; dieser Code ist zusätzlich in den Quelldaten (`notes`) der neuen
Aufgabenfolie dokumentiert. Der allgemeine HTML-Generator zeigt diese Notizen
nicht in der Referentenansicht an.

Die Aufgabenübersicht unter `../unterricht/faecher/physik/klasse-11/index.html`
bestimmt die Aufgabenreihenfolge. Die bereits vorhandene Quizfolie zu Aufgabe 5
und ihr QR-Code sind auch in den Quelldaten erfasst. Der QR-Code zum Test zu
Wiederholung 2 codiert dessen vollständige HTTPS-Adresse. Alle anderen
QR-Dateien werden aus der bisherigen Präsentation weiterverwendet.
Beide Photovoltaik-Folien verwenden den gemeinsamen Klassenlink
`bycs.link/Phy11` mit `qr/Phy11.svg` und nennen die zu öffnende Aufgabe.
Die zweite Folie wurde mit `../unterricht/faecher/physik/klasse-11/index.html`
und `../unterricht/faecher/physik/klasse-11/2-Photovoltaik/aufgabe2.html`
abgeglichen.

Ausgabe: `phy11/1-Kreisbewegungen/phy11-kreisbewegungen.html`.
Die Präsentation enthält 28 Zustände einschließlich der zehn Code-Einblendungen
und funktioniert offline. Verlinkte Lernmodule benötigen Internetzugriff.

Erzeugen und prüfen, vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/phy11-kreisbewegungen/presentation.json --overwrite
node presentations/scripts/test-module-deck.mjs phy11/1-Kreisbewegungen/phy11-kreisbewegungen.html presentations/modules/phy11-kreisbewegungen/presentation.json
```

Für die Browserprüfung müssen `CODEX_PRESENTATION_NODE_MODULES` und
`CODEX_BROWSER_EXECUTABLE` auf die verfügbare Playwright-Laufzeit und den
Browser zeigen. Die HTML-Ausgabe ist die aktuelle interaktive Fassung;
vorhandene statische PPTX-/PDF-Exporte werden nicht automatisch aktualisiert.
