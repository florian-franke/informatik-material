# Sitzplan Claude – Kurzanleitung

Version 2.8.0-claude · Android 8.0 oder neuer · für Tablets wie das HUAWEI MediaPad M5 lite 10

Sitzplan Claude ist eine eigenständige Version der Sitzplan-App. Sie arbeitet vollständig offline und hat keine Internetberechtigung. Alle Daten bleiben verschlüsselt auf dem Tablet.

> Sitzplan Claude hat einen eigenen Paketnamen (`de.unterricht.sitzplanclaude`). Sie wird neben einer vorhandenen „Sitzplan Lokal“ installiert und übernimmt deren Daten nicht.

## 1. Installation

1. Kopieren Sie `dist/Sitzplan-Claude-2.8.0.apk` auf das Tablet, zum Beispiel per USB-Kabel in den Ordner „Download“.
2. Öffnen Sie die Datei auf dem Tablet über „Dateien“. Android fragt einmalig, ob die Dateien-App Apps installieren darf. Erlauben Sie das für diese Installation.
3. Tippen Sie auf „Installieren“. Die App heißt danach „Sitzplan Claude“.

Prüfsumme (SHA-256) zum Vergleichen: `dist/Sitzplan-Claude-2.8.0.apk.sha256`.

## 2. Einrichtung

- **Erster Start:** Legen Sie ein App-Passwort fest. Ein Zeichen genügt, eine Wiederholung ist nicht nötig. Mit dem Auge rechts im Feld können Sie das Passwort sichtbar machen. Sonst bleibt jedes Zeichen sofort verdeckt.
- **Entsperren:** Nach dem Entsperren bleibt die App offen, auch bei Bildschirm aus, im Ruhemodus oder im Hintergrund. Erst die Schaltfläche **Sperren** oder ein Neustart der App verlangt das Passwort wieder.
- **Klasse anlegen:** Tippen Sie oben auf die Klassen-Schaltfläche und dann auf **Neue Klasse anlegen**. Tragen Sie Name, Fach, Schuljahr und Zeitraum ein und wählen Sie die Unterrichtstage. Daten schreiben Sie als TT.MM.JJJJ; der Beginn ist mit dem 15.09. vorbelegt. Über **📅 Kalender** neben dem Feld wählen Sie ein Datum im Kalender. Daraus entstehen die Datumsspalten der Klassenliste.
- **Schüler aufnehmen:** Öffnen Sie **Klassenliste → Schüler hinzufügen**. Drei Wege stehen zur Wahl:
  - einzeln eingeben;
  - mehrere Zeilen einfügen, je Zeile „Nachname, Vorname“;
  - eine CSV-Datei laden, Vorlage: `vorlage-klassenliste.csv`. Vor der Übernahme sehen Sie eine Vorschau mit Spaltenzuordnung, Zeichensatz und Trennzeichen. Bei Dubletten entscheiden Sie selbst.
- **Sitzplan:** Wechseln Sie im Tab **Sitzplan** zu **Sitzplan bearbeiten**.
  - Ein leeres Feld antippen legt einen Platz an. Plätze lassen sich verschieben.
  - Namen ziehen Sie aus der Namensleiste auf einen Platz.
  - **Raster / Verteilung** verteilt alle Schüler automatisch.
  - Unter **Pläne …** legen Sie weitere Pläne an, kopieren, benennen sie um oder löschen sie. Dort speichern Sie auch eine Raumanordnung als leere Vorlage für andere Klassen.
  - **Computerraum** erlaubt bis zu zwei Plätze je Schüler im jeweiligen Plan.

## 3. Im Unterricht

- **Oben steht immer:** die aktive Klasse und das Eintragsdatum. Weicht das Eintragsdatum von heute ab, sehen Sie beide Daten, zum Beispiel „Heute: 06.12. – Eintrag für: Fr 04.12.“. Ein Tipp darauf wechselt den Termin oder legt einen Sondertermin an.
- **Beobachtung eintragen:** Tippen Sie den Schüler an und dann **+**, **o** oder **−**. Das sind zwei Berührungen. Über **Notiz mit Anmerkung** fügen Sie Text hinzu, bis 2000 Zeichen.
- **Notenvorschlag:** Er erscheint nach passenden letzten drei Notizen, zum Beispiel „z oder y?“. Tippen Sie einen Buchstaben, wählen Sie **Andere Note** oder schließen Sie den Vorschlag. Weitere Notizen sind trotzdem jederzeit möglich.
- **Direkte Note:** Sie geht ohne vorherige Notizen über **Note direkt eingeben** (in der Klassenliste: Zelle antippen → **Note direkt eintragen**). Dort können Sie vor dem Antippen der Note ankreuzen:
  - **Note aus einer Abfrage:** Die Note erhält im Notenfeld der Klassenliste ein „A“; im Korrekturdialog lässt sich das später ändern.
  - **dem Schüler bereits mitgeteilt:** Das Notenfeld ist sofort grün.
  - **bereits ins Schulsystem übertragen:** Die Note zählt nicht mehr als offen.
- **Krank:** **Für diesen Termin krank markieren** färbt den Platz blau. In der nächsten Stunde ist er hellblau („Letzte Stunde krank“). „2k“ zeigt die Zahl der Krankmeldungen.
- **Graufärbung:** Hellgrau bedeutet eine Note, dunkelgrau zwei oder mehr. Ab der dritten Note steht die Anzahl zusätzlich auf dem Platz. Ein goldener Rahmen zeigt: Ein Vorschlag liegt bereit.
- **Noch nicht mitgeteilt:** Solange eine Note dem Schüler noch nicht mitgeteilt ist, ist der Platz gelb statt grau: hellgelb bei einer Note, kräftig gelb ab zwei Noten. Der Notenbuchstabe steht dann gelb mit „!“ auf dem Platz, mitgeteilte Noten grün.
- **Mitteilung umschalten:** Schüler antippen und unter **Mitgeteilt?** den Notenbuchstaben antippen. Das sind zwei Berührungen, in beide Richtungen. Danach wird der Platz wieder grau.
- **Zoomen:** Mit zwei Fingern zoomen und verschieben. **Gesamter Sitzplan** zeigt alles auf einmal.
- **Rückgängig:** Die Schaltfläche **↶** oben macht die letzten Änderungen rückgängig. Jede Speicherung wird mit „✓ Gespeichert“ bestätigt.

## 4. Klassenliste, Mitteilung und Übertragung

- Jede mündliche Note steht als farbiges Feld in ihrer Datumsspalte: **gelb** = noch nicht mitgeteilt, **grün** = mitgeteilt. Ein kurzer Tipp schaltet um, langes Drücken öffnet die Note zum Korrigieren.
- Der Mitteilungsstatus ist unabhängig vom Status **ins Schulsystem übertragen**. Die Schaltfläche in der Spalte „Schulsystem“ markiert offene Noten eines Schülers als übertragen. Wurde eine Note danach geändert, erscheint „Ü?“ als Hinweis zum erneuten Prüfen.
- Die Datumsüberschriften bleiben beim Scrollen stehen, ebenso die Namensspalte.
- **Zoomen:** Mit zwei Fingern auf der Tabelle vergrößern oder verkleinern, oder mit **−** und **+** in der Werkzeugleiste. Ein Tipp auf die Prozentzahl stellt 100 % wieder her. Die Zoomstufe bleibt gespeichert.

## 5. Korrigieren

- **Falscher Eintrag:** Tippen Sie das Feld in der Klassenliste an. Dort ändern oder löschen Sie Notizen, Noten und Krankmeldungen, auch nachträglich für frühere Termine.
- **Falsches Datum einer Spalte:** Tippen Sie die Spaltenüberschrift an und wählen Sie **Datum ändern …**. Die Einträge ziehen mit um.
- **Stundenplan geändert:** Unter **Termine & Stundenplan** gibt es zwei Wege:
  - **Neuer Stundenplan – ab heute:** künftige Termine nach den neuen Wochentagen;
  - **Eingabefehler – bisherige Datumszuordnung korrigieren:** vorhandene Termine einem richtigen Tag zuordnen, mit Vorschau.
- **Schüler verlässt die Klasse:** Wählen Sie im Namen **Archivieren …**, dann bleiben die Noten erhalten. Löschen ist nur für Fehleingaben gedacht.

## 6. Sicherung und Wiederherstellung

- **Interner Speicher:** Alles wird automatisch und verschlüsselt im privaten Speicher der App abgelegt. Eine **Deinstallation** oder „**App-Daten löschen**“ entfernt diesen Bestand vollständig.
- **Sicherung exportieren:** Gehen Sie zu **Sicherung → Sicherung exportieren …**.
  - Vergeben Sie ein Sicherungspasswort mit mindestens 8 Zeichen, einmalige Eingabe. Es darf dasselbe wie das App-Passwort sein, wenn es lang genug ist.
  - Wählen Sie dann einen Speicherort, zum Beispiel „Download“ oder eine SD-Karte.
  - Es entsteht eine Datei `Sitzplan-Sicherung-JJJJ-MM-TT.sitzplan`. Sie enthält alle Klassen, Pläne, Vorlagen, Abhaklisten, Leistungsnachweise, Notizen, Noten, Status und Einstellungen.
  - Bewahren Sie die Datei zusätzlich außerhalb des Tablets auf. Das Sicherungspasswort gilt für diese Datei dauerhaft, auch wenn Sie das App-Passwort später ändern.
- **Wiederherstellen:** Gehen Sie zu **Sicherung → Sicherung importieren …**, wählen Sie die Datei und geben Sie deren Passwort ein.
  - Die App zeigt den Umfang an und bietet an, den bisherigen Stand vorher zu sichern. Erst danach wird ersetzt.
  - Ein falsches Passwort oder eine beschädigte Datei ändert nichts am vorhandenen Bestand.
- **CSV-Dateien:** Eine eingelesene CSV-Datei bleibt außerhalb der App unverschlüsselt liegen. Löschen Sie sie bei Bedarf selbst.

## 7. Passwort vergessen

Ohne das App-Passwort lassen sich die Daten **nicht** entschlüsseln. Das gilt auch für den Entwickler. Unter **Passwort vergessen?** auf dem Sperrbildschirm ist nur ein Neubeginn mit leerem Datenbestand möglich, nach zweifacher Bestätigung. Anschließend können Sie eine exportierte `.sitzplan`-Sicherung mit deren Sicherungspasswort wiederherstellen. Exportieren Sie deshalb regelmäßig Sicherungen.

## 8. Abhaklisten

Im Tab **Abhaklisten** kopieren Sie die Namen der aktiven Klasse in eine eigene Liste. Das eignet sich für Rückläufer, Unterschriften oder Anwesenheit. Die Liste enthält keine Noten, Notizen, Krankdaten oder Sitzplätze. Häkchen werden sofort gespeichert, Notizen sind je Zeile möglich.

## 9. Leistungsnachweise

Im Tab **Leistungsnachweise** (in der schmalen Kopfzeile „LNW“) gibt es je Klasse beliebige Punktetabellen, bis zu 60 Stück.

- **Anlegen:** **Neu …** antippen, Bezeichnung und Datum prüfen, Aufgaben mit maximalen BE eintragen. Die Schüler der Klasse stehen automatisch in der Tabelle.
- **Punkte eintragen:** Feld antippen und unten die Punktzahl wählen. Danach springt die Auswahl weiter, entweder zur nächsten Aufgabe oder zum nächsten Schüler (Schaltfläche **Weiter: …**). **Rest = 0** füllt leere Felder eines Schülers mit 0. Bei Aufgaben mit mehr als 15 BE zuerst **+ ½** antippen, wenn es eine halbe BE mehr sein soll.
- **Note:** Sie erscheint, sobald alle Aufgaben eines Schülers eingetragen sind. „+“ und „−“ zeigen wie in der Excel-Vorlage, dass die Punktzahl am Rand eines Notenbereichs liegt.
- **Krank:** **krank** verschiebt den Schüler in die Tabelle **Nachschrift** darunter, **zur Hauptliste** holt ihn zurück. Die Nachschrift nutzt dieselben Aufgaben oder über **Aufgaben der Nachschrift** eigene. Sie hat einen eigenen Durchschnitt.
- **Notenschlüssel:** Automatisch 5 ab 20 %, 4 ab 40 %, 3 ab 55 %, 2 ab 70 %, 1 ab 85 %, jeweils auf die nächste halbe BE aufgerundet. Die Grenzen lassen sich ändern und mit **Automatisch berechnen** zurücksetzen. Die Oberstufe folgt später.
- **Punkteverteilung:** Große Anzeige mit Notenbereichen und Durchschnitt, ohne Namen. Weil die App Bildschirmaufnahmen sperrt, kann ein Beamer über Bildschirmübertragung schwarz bleiben. Dafür gibt es **Als HTML-Datei speichern**; die Datei öffnen Sie am Laptop im Browser.
- **CSV-Export:** Die Datei enthält Namen und Punkte **unverschlüsselt**. Am Laptop mit Excel öffnen, bearbeiten und als „CSV UTF-8 (durch Trennzeichen getrennt)“ speichern. Die Spalte „Kennung“ bitte nicht ändern.
- **CSV-Import:** Die App prüft Format, Namen und Punktwerte und nennt Fehler mit Zeilennummer. Erst danach ersetzen Sie den geöffneten Leistungsnachweis oder legen einen neuen an. Summen und Noten berechnet die App neu.
