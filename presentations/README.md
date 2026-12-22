# Modulpräsentationen

Die gemeinsamen Anforderungen an Daten, Folienaufbau, Navigation und
Referentenansicht stehen in [MANIFEST-PRAESENTATION.md](MANIFEST-PRAESENTATION.md).
Für Wiederholungspräsentationen gilt außerdem das
[Manifest im Wurzelordner](../manifest-wiederholungs-praesentationen.md).

Die Präsentation `inf10/inf10.html` enthält je eine Folie für die elf
Datenbank-Aufgaben der Klasse 10 und eine Quizfolie zu Aufgabe 3.
Jede Aufgabenfolie zeigt `bycs.link/Inf-10`, den QR-Code aus
`modules/inf10-datenbanken/qr/Inf-10.svg` und die Anweisung, die betreffende Aufgabe zu
öffnen. Die Quizfolie hat einen eigenen Link mit QR-Code. Die Foliendaten stehen in
`modules/inf10-datenbanken/presentation.json`. Die Folien 12 bis 14 aus
`inf10/1-Datenbanken/Inf10-Instahub-mit-Website.pptx` sind die gestalterische
Vorlage.

Anschließend folgen „Thema Programmierung“ und zehn Aufgabenfolien mit
einblendbaren Lehrercodes. Die Aufgaben 1b, 2b, 3b, 4b und 5b führen das Projekt
Spielstand fort und nutzen jeweils das Sicherungsblatt der zugehörigen
a-Aufgabe. Die Programmierfolien und die zwei Python-Zusatzaufgaben verwenden
den Kurzlink zur Klassenübersicht `bycs.link/Inf-10`.

Die `inf10-abfrage-aufgabe-3-beziehungen` zeigt die Fragen 2 bis 6 der Abfrage
zu Aufgabe 3. Jede Frage ist sofort sichtbar; der nächste Klick zeigt die Lösung.
Die Daten stehen in
`modules/inf10-abfrage-aufgabe-3-beziehungen/presentation.json`, die Ausgabe
liegt unter `inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-3-Beziehungen.html`.
Wiederholungspräsentationen liegen je Themengebiet im Unterordner
`Wiederholungspräsentationen/` und heißen
`<Fach><Klasse>-Lernmodul-<Nummer>-<Thema>.html`, analog zu Informatik 10 und 11.

Weitere Aufgabenpräsentationen folgen demselben Aufbau:

Die Einführung `inf10-verbund-einfuehrung` entwickelt die Join-Bedingung in
14 Folien gemeinsam mit der Klasse. Sie zeigt die Originaltabellen aus Aufgabe 7
mit markierten Primär- und Fremdschlüsselspalten, grafischen Verbindungen und
schrittweisen Einblendungen. Gesprächsimpulse stehen in der Referentenansicht.
Die Ausgabe liegt unter `inf10/1-Datenbanken/7-Verbund/einfuehrungs-praesentation.html`.
Quelldaten, Bauanleitung und Prüfhinweise stehen im
[Modulordner](modules/inf10-verbund-einfuehrung/README.md).

Die Erklärpräsentation `inf10-prog-maximum-drei-zahlen` baut den Java-Code zur
größten von drei Zahlen (Programmierung, Aufgabe 2, Reiter 4a) in vier Folien
live auf. Geschweifte Klammern erscheinen paarweise mit Farbe, Nummer und
Verbindungslinie. Die Ausgabe liegt unter
`inf10/2-Programmierung/2-Bedingte-Anweisung/Inf10-Lernmodul-2-Maximum-von-drei-Zahlen.html`.
Einzelheiten stehen im [Modulordner](modules/inf10-prog-maximum-drei-zahlen/README.md).

Die Wiederholung `inf10-aufgabe-7-verbund` umfasst acht Aufgaben zu Lernmodul
Aufgabe 7 und dem Sicherungsblatt. Sie nutzt die Song-Playlist-Daten für
Schlüsselzuordnungen, die Schritte mit 32, 8 und 4 Ergebniszeilen, SQL-Lücken,
die Beurteilung von OR sowie eine eigene SQL-Abfrage für Good Oldies.
Die Quelldaten liegen unter `modules/inf10-aufgabe-7-verbund/presentation.json`,
die eigenständige HTML-Datei unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-7-Verbund.html`.
Ein Weiter-Klick zeigt jeweils die vollständige Lösung, bei der Paarzuordnung
als Ergebnistabelle.

Die Wiederholung `inf10-aufgabe-6-kreuzprodukt` umfasst sechs Aufgaben mit den
Mensa-Daten aus Lernmodul Aufgabe 6. Sie zeigt die drei Ausgangstabellen samt
Datensätzen, zwei SQL-Lückenaufgaben sowie WHERE-Filter für Salat und Pizza.
Die Quelldaten liegen unter `modules/inf10-aufgabe-6-kreuzprodukt/presentation.json`,
die eigenständige HTML-Datei unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-6-Kreuzprodukt.html`.
Ein Weiter-Klick zeigt jeweils die vollständige Lösung.

Die Wiederholung `inf10-aufgabe-8-nm-beziehungen` umfasst neun Aufgaben und eine
Abschlussfolie zur aktuellen Aufgabe 8 und zum Sicherungsblatt. Sie nutzt Songs
und Playlists, AG-Anmeldungen sowie Likes und Follower, vergleicht die
Klassendiagramme zu Hochladen und Liken und zeigt abschließend die rekursive
Beziehung bei users. Quelldaten, Bauanleitung
und Prüfung stehen im [Modulordner](modules/inf10-aufgabe-8-nm-beziehungen/README.md).
Die eigenständige HTML-Datei liegt unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-8-nm-Beziehungen.html`.

Die Wiederholung `inf10-aufgabe-10-1zu1-beziehungen` umfasst fünf Aufgaben und
eine Merksatzfolie zu Aufgabe 10 und zum Sicherungsblatt: Kardinalitäten von
Klasse und Klassenleiter, den Speicherort des Fremdschlüssels, Schema A, B und C
mit einzeln aufgedeckten Bewertungen, einen widersprüchlichen Schema-C-Auszug
und den Entwurf eines Schemas für Schlüssel und Schloss. Quelldaten, Prompt, Bauanleitung und Prüfung stehen im
[Modulordner](modules/inf10-aufgabe-10-1zu1-beziehungen/README.md). Die
eigenständige HTML-Datei liegt unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-10-1zu1-Beziehungen.html`.

Die Wiederholung `inf10-aufgabe-11-transaktionen-integritaet` umfasst sechs
Aufgaben zu Aufgabe 11 und zum Sicherungsblatt: Zuordnung von INSERT, SELECT,
UPDATE und DELETE, die UPDATE-, DELETE- und INSERT-Anomalie in `users_photos`
sowie die drei Integritätsbedingungen an den Anweisungen A bis C und an den
AG-Anmeldungen. Quelldaten und Bauanleitung stehen im
[Modulordner](modules/inf10-aufgabe-11-transaktionen-integritaet/README.md). Die
eigenständige HTML-Datei liegt unter
`inf10/1-Datenbanken/Wiederholungspräsentationen/Inf10-Lernmodul-11-Transaktionen-und-Integritaet.html`.

Die Wiederholung `inf9-aufgabe-5b-dfd-wenn` umfasst sieben Fragen zu
Aussagefunktionen, den drei Eingängen von WENN, Notengeld und dem Fehler
„größer gleich“ statt „größer“ im Gewinnspiel. Die Quelldaten liegen unter
`modules/inf9-aufgabe-5b-dfd-wenn/presentation.json`, die eigenständige HTML-Datei
unter `inf9/1-Tabellenkalkulation/Wiederholungspräsentationen/Inf9-Lernmodul-5b-DFD-mit-WENN.html`.
Ein Weiter-Klick zeigt die gesamte Lösung, einschließlich DFD und Term.

| Modul | Umfang | Kurzlink und QR-Datei |
| --- | --- | --- |
| `inf9-gesamtbestand` | Ausgabe `inf9/inf9.html`: 23 Aufgaben (Tabellenkalkulation 1–5b, Datenbanken 1–9, Programmierung 1–2), Exkurs Datenschutz, 2 Themenfolien und 15 einblendbare Lehrercodes | `bycs.link/Inf9` und direkte Links zu Datenbanken 2–5, `modules/inf9-gesamtbestand/qr/`; [Bauanleitung](modules/inf9-gesamtbestand/README.md) |
| `inf9-tabellenkalkulation` | 12 Aufgaben zur Tabellenkalkulation mit 6 einblendbaren Lehrercodes (Teilquelle für `inf9-gesamtbestand`) | `bycs.link/Inf9`, `modules/inf9-tabellenkalkulation/qr/Inf9.svg`; [Bauanleitung](modules/inf9-tabellenkalkulation/README.md) |
| `inf11-ki` | Ausgabe `inf11/inf11.html` mit 22 Folien zu KI sowie Codierung und Verschlüsselung, darunter CuV-Aufgaben 1 und 2, Cryptocastle-Sicherungsblätter 1–4 und 16 einblendbare Lehrercodes | `bycs.link/Inf-11`, `modules/inf11-ki/qr/Inf-11.svg`; [Bauanleitung](modules/inf11-ki/README.md) |
| `phy11-kreisbewegungen` | 18 Folien: 8 Kreisbewegungsaufgaben mit Lehrercodes (Aufgabe 8 vorgemerkt), Test zu Wiederholung 2, 4 Quiz-/Wiederholungsfolien, Photovoltaik-Aufgaben 1 bis 3 (Aufgaben 2 und 3 mit Lehrercode) sowie Energieversorgung: EVA-Phase und Aufgabe 1 | `bycs.link/Phy11`, `modules/phy11-kreisbewegungen/qr/Phy11.svg`; weitere Links und Bauanleitung im [Modulordner](modules/phy11-kreisbewegungen/README.md) |

`Phy11-Wdh4` führt zum Quiz zu Aufgabe 4 und Experiment. Der beigefügte
QR-Code ist unverändert im Modulordner gespeichert und in die HTML-Ausgabe
eingebettet. Die bestehenden Quizfolien stehen ebenfalls in den JSON-Daten,
damit sie beim erneuten Erzeugen der Präsentationen erhalten bleiben.

Die Lehrercodes stammen aus `../unterricht/lehrercodes-dekodierung.pdf`.
Für Aufgaben ohne Sicherungsblatt gibt es grundsätzlich keinen Code-Einblendschritt.
Auf ausdrücklichen Wunsch ist der Code für das künftige Phy11-Sicherungsblatt
zu Aufgabe 8 bereits vorgemerkt und entsprechend gekennzeichnet.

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

Die Wiederholung `inf11-aufgabe-5-1-perzeptron-grafisch` umfasst sechs Aufgaben zu
Aufgabe 5.1 und dem Sicherungsblatt: Geradengleichung, offene Feuerhalbebene,
Geradenkorrektur und Neuronparameter. Die Korrektur
bewegt Gerade und Fläche im selben Koordinatensystem. Die Umformung zur Neuronform
zeigt jeden Rechenschritt einzeln. Die Ausgabe liegt
unter `inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-5-1-Perzeptron-grafisch.html`.
Der eigene Generator `scripts/build-inf11-perzeptron-grafisch.mjs` erstellt die
Koordinatensysteme als eingebettete SVG-Grafiken. Quelldaten und Bauanleitung stehen
in `modules/inf11-aufgabe-5-1-perzeptron-grafisch/`.

Die Wiederholungspräsentation für Informatik 7 zur festen Anzahl liegt unter
`inf7/Wiederholungspräsentationen/Inf7-Lernmodul-3-Wiederholung-mit-fester-Anzahl.html`.
Ihre Daten und eingebetteten Aufgabenbilder stehen in
`modules/inf7-wiederholung-feste-anzahl/`. Zu jeder der vier Aufgaben erscheint
beim ersten Weiter-Klick ein vollständiges Struktogramm. Drei weitere Folien
führen die bedingte Anweisung am Beispiel markierter Felder ein. Die letzte
Folie zeigt den JwInf-Kurzlink und einen einblendbaren Zusatzlink.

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
Sicherungsblättern der Aufgaben 1 bis 11. Auch die Aufgaben 7 und 9 zeigen ihren Lehrercode
beim ersten Weiter-Klick.

**Empfohlene Ausgabe:** Den fachlich passenden HTML-Pfad in `outputHtml` der
`presentation.json` eintragen, zum Beispiel `inf7/Wiederholungspräsentationen/Inf7-Lernmodul-1-JwInf-Sequenz.html`.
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

