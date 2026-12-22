# Notizen für das nächste Update

Gesammelte Wünsche, noch nicht umgesetzt. Beim Umsetzen `versionCode` erhöhen (aktuell 5, Version 2.8.0-claude).

## Leistungsnachweise: Notenschlüssel für die Oberstufe

- Die Punktetabellen (ab 2.8.0) rechnen bis Jahrgangsstufe 11 mit den Noten 1 bis 6.
- Einstellungen für die Oberstufe folgen über einen späteren Prompt. Das Feld `scale` je Leistungsnachweis ist dafür vorbereitet (bisher nur `1-6`).

## Hauptmenü mit Klassenübersicht

- Ein Hauptmenü mit einer Übersicht aller Klassen (statt nur der Klassen-Auswahlliste oben).
- Idee:
  - je Klasse eine Kachel mit Name, Fach, Schuljahr, Schülerzahl, nächstem Unterrichtstermin und offenen Übertragungen
  - Antippen öffnet die Klasse
  - „Neue Klasse anlegen“ direkt dort

## Neue Klasse anlegen

- **Erledigt in 2.7.3:** Im Dialog „Neue Klasse“ / „Klasse bearbeiten“ ist der Schuljahresstart mit dem 15.09. vorbelegt, beide Daten stehen im Format TT.MM.JJJJ, und es gibt ein Datumsmenü („📅 Kalender“).
- **Noch offen:** TT.MM.JJJJ mit Datumsmenü auch in den übrigen Datumsfeldern verwenden (z. B. Sondertermin, Datum ändern). Diese nutzen bisher das native Datumsfeld.
- **Schultage:** Montag bis Freitag fest. Dafür gibt es keine eigene Einstellung (Samstag und Sonntag werden nicht zur Auswahl angeboten).
- **Vorbelegung aller Datumsfelder:**
  - Jedes Datumsfeld ist immer mit einem Datum vorbelegt: mit dem heutigen Datum, oder wo sinnvoll mit dem letzten Unterrichtstag der Klasse (heute, falls heute Unterricht ist).
  - Das gilt z. B. für die Datumswahl im Schülerfenster, Note, Anmerkung, Krankmeldung, Sondertermin und Korrekturdialoge.
  - Ausnahme: der Schuljahresbeginn einer neuen Klasse (15.09.).
- **Unterrichtstage der Klasse:** bleiben wie bisher einstellbar und jederzeit änderbar (z. B. Mo + Mi), Auswahl nur aus Mo–Fr. (Bestätigt am 08.12.2026.)

## Bug: Dialog „Sitzplatz bearbeiten“ schließt sich sofort – behoben in 2.7.3 (auf dem Tablet noch zu bestätigen)

- **Gemeldet:** Im Bearbeitungsmodus soll ein vorhandener Sitzplatz gelöscht werden. Beim Antippen des Platzes geht der Dialog „Sitzplatz bearbeiten“ oft auf und verschwindet sofort wieder. Mehrfaches Antippen hilft.
- **Vermutete Ursache (noch nicht geprüft):**
  - Android schickt nach dem Loslassen einen nachgelagerten „click“ an dieselbe Stelle.
  - Der Dialog ist schmal, die Tippstelle liegt also meist auf dem abgedunkelten Hintergrund, und ein Klick dorthin schließt den Dialog (`ui-core.js`, `back.addEventListener('click', …)`).
  - `SP.swallowClicks()` verwirft solche Klicks nur 450 ms lang, gerechnet ab *vor* dem Aufbau des Dialogs. Ist das Tablet beschäftigt (Dialogaufbau, Neuzeichnen im Bearbeitungsmodus), kommt der Klick erst nach Ablauf der Sperre an.
- **Umgesetzte Lösung (2.7.3):**
  - Hintergrund schließt nur, wenn auch der `pointerdown` auf dem Hintergrund begann, nachdem der Dialog geöffnet war.
  - Zusätzlich gilt die Klicksperre ab dem fertigen Aufbau des Dialogs.
  - Gilt für alle Dialoge, die per Tippen im Sitzplan aufgehen.

## Mehrere Sitzpläne je Klasse

- Frage: Kann eine Klasse zwei verschiedene Sitzpläne haben? **Antwort: ja, geht bereits.**
  - Über die Schaltfläche „Pläne …“ (oben im Sitzplan, im Unterricht wie im Bearbeitungsmodus):
    - „Neuer leerer Plan“
    - einen bestehenden Plan kopieren
    - „Neuer Sitzplan aus Raumvorlage“
  - Umschalten über die Planauswahl links daneben.
  - Alle Pläne teilen Klassenliste, Notizen, Durchgänge und Noten; nur Plätze, Raster und Ausschnitt gehören zum Plan.
- Für das Update: Prüfen, ob die Funktion leicht genug zu finden ist (z. B. die Pläne einer Klasse auch im künftigen Hauptmenü zeigen).
