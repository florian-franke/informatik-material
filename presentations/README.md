# Modulpräsentationen

Die gemeinsamen Anforderungen an Daten, Folienaufbau, Navigation und
Referentenansicht stehen in [MANIFEST-PRAESENTATION.md](MANIFEST-PRAESENTATION.md).
Für Wiederholungspräsentationen gilt außerdem das
[Manifest im Wurzelordner](../manifest-wiederholungs-praesentationen.md).

Die Präsentation `inf10-datenbanken` enthält je eine Folie für die sieben
Datenbank-Aufgaben der Klasse 10. Jede Folie zeigt `bycs.link/Inf-10`, den
QR-Code aus `inf10/1-Datenbanken/Inf-10.svg` und die Anweisung, die
betreffende Aufgabe zu öffnen. Ihre Daten stehen in
`modules/inf10-datenbanken/presentation.json`. Die Folien 12 bis 14 aus
`inf10/1-Datenbanken/Inf10-Instahub-mit-Website.pptx` sind die gestalterische
Vorlage.

Die `inf10-abfrage-aufgabe-3-beziehungen` zeigt die Fragen 2 bis 6 der Abfrage
zu Aufgabe 3. Jede Frage ist sofort sichtbar; der nächste Klick zeigt die Lösung.
Die Daten stehen in
`modules/inf10-abfrage-aufgabe-3-beziehungen/presentation.json`, die Ausgabe
liegt unter `inf10/1-Datenbanken/wiederholungs-praesentation.html`.
Wiederholungspräsentationen heißen in ihrem jeweiligen Fachordner stets
`wiederholungs-praesentation.html`.

Weitere Aufgabenpräsentationen folgen demselben Aufbau:

| Modul | Umfang | Kurzlink und QR-Datei |
| --- | --- | --- |
| `inf9-tabellenkalkulation` | 12 Aufgaben, darunter 6 mit Sicherungsblatt | `bycs.link/Inf9`, `inf9/Inf9.svg` |
| `inf11-ki` | KI-Aufgaben 1 bis 3c mit Quiz zu 3a, darunter 4 mit Sicherungsblatt | `bycs.link/Inf-11`, `inf11/Inf-11.svg` |
| `phy11-kreisbewegungen` | 7 Aufgaben, darunter 6 mit Sicherungsblatt | `bycs.link/Phy11`, `phy11/Phy11.svg` |

Die Lehrercodes stammen aus `../unterricht/lehrercodes-dekodierung.pdf`.
Für Aufgaben ohne Sicherungsblatt gibt es keinen Code-Einblendschritt.

`phy11-zentripetalkraft-experiment` ist eine acht Folien umfassende
Versuchspräsentation zur Abhängigkeit der Zentripetalkraft von der
Winkelgeschwindigkeit. Sie verwendet das phyphox-Video und die zugehörige
Versuchsanleitung. Die Daten liegen unter
`modules/phy11-zentripetalkraft-experiment/presentation.json`; der eigene
Generator `scripts/build-zentripetalkraft-experiment.mjs` erstellt die
eigenständige HTML-Datei unter `phy11/1-Kreisbewegungen/`.

`inf7-jwinf-sequenz` enthält sechs bildgestützte Anleitungsfolien, zwei
Einführungsfolien zu Wiederholungen und vier Aufgabenfolien.
Der QR-Code und die geprüften JwInf-Screenshots liegen im Modulordner; die
erzeugte HTML-Datei ist ohne diese Dateien offline nutzbar. Die Aufgabeninhalte
sind hinter einer Anmeldung und werden nicht gezeigt oder gelöst.

## Weiteres Lernmodul hinzufügen

1. Unter `modules/` einen Ordner für das Modul anlegen.
2. Dort `presentation.json` nach einem passenden Beispiel anlegen. Unter
   `resources` Kurzlink (oder volle HTTPS-Adresse), QR-Datei und gegebenenfalls
   Lehrercode eintragen. Unter `slides` die gewünschten Ressourcen auswählen.
3. QR-Dateien in `qr/`, verwendete Screenshots in `assets/` ablegen. Der
   QR-Code muss genau die Adresse enthalten, die in `url` steht. Kurzlinks
   und Screenshots vor dem Einsatz prüfen.
4. Die Präsentation mit Codex bauen lassen: „Erzeuge die HTML-Präsentation aus
   `presentations/modules/<modul>/presentation.json` mit
   `presentations/scripts/build-html-presentation.mjs`, drucke sie mit
   `presentations/scripts/print-html-pdf.mjs` als PDF und prüfe alle Folien.“

Eine Ressourcenfolie enthält ein oder zwei Links. Bei zwei Links folgt die
Anordnung der Referenzfolie: oben und unten ein Link mit QR-Code rechts. Bildfolien
können einen Screenshot, einen Einblendtext und eine dreiteilige Aufgabenfolge
zeigen. Die Lehrercodes der Datenbank-Präsentation gehören zu den
Sicherungsblättern der Aufgaben 1 bis 6. Für Aufgabe 7 steht in der
Lehrercode-PDF kein Code.

**Empfohlene Ausgabe:** Den fachlich passenden HTML-Pfad in `outputHtml` der
`presentation.json` eintragen, zum Beispiel `inf7/inf7-jwinf-sequenz.html`.
Ohne Angabe schreibt der Generator weiterhin nach
`presentations/output/<modul-id>.html`. Die erzeugte HTML-Datei
enthält alle Folien und QR-Grafiken, funktioniert ohne zusätzliche Dateien
offline im Browser und lässt sich mit `scripts/print-html-pdf.mjs` als PDF
ausgeben. Die PDF enthält auswählbaren Text. In der HTML-Präsentation sind die
Lehrercodes zunächst ausgeblendet. Jeder Klick auf „Weiter“ (oder Pfeil rechts,
Bild ab, Leertaste) zeigt den nächsten Lehrercode der aktuellen Folie; erst
danach folgt die nächste Folie. „Zurück“ nimmt diese Schritte in umgekehrter
Reihenfolge zurück. Über „Referentenansicht“ öffnet sich ein zweites Fenster
mit der aktuellen Ansicht und einer Vorschau auf den nächsten Klick. Blendet
dieser einen Lehrercode ein, zeigt die Vorschau dieselbe Folie mit diesem Code;
sonst zeigt sie die nächste Folie. Beide Fenster bleiben synchron; auch in der
Referentenansicht kann man weiter- und zurückschalten. Die PDF ist
eine statische Druckfassung und zeigt alle Lehrercodes direkt. Die sichtbaren
Links sind anklickbar. Ein Gruppencode in einer HTML-Ausgabe ist trotz
anfänglicher Ausblendung im Quelltext enthalten: solche Dateien nicht
öffentlich veröffentlichen. Für die PDF-Ausgabe braucht das Skript eine lokale
Chrome-/Chromium-Installation und die von Codex bereitgestellte Playwright-Laufzeit.

Der vorhandene PPTX-Generator bleibt optional. Er nutzt die von Codex bereitgestellte Präsentationslaufzeit.
Codex setzt dafür `CODEX_PRESENTATION_NODE_MODULES`, `CODEX_PRESENTATION_SKILL_DIR`
und `CODEX_PRESENTATION_PYTHON` auf die Pfade der gebündelten Abhängigkeiten.
Bei Bedarf einen eigenen Ausgabedateinamen wie `<modul-id>-powerpoint.pptx`
angeben; er erzeugt zusätzlich eine gleichnamige bildbasierte PDF. Vorhandene
Ausgaben werden von keinem Generator überschrieben.

