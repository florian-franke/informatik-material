# Prüfbericht – Sitzplan Claude

## Update 2.8.0-claude (versionCode 5, Datenversion 10, 22.12.2026)

**Neu:** Leistungsnachweise je Klasse mit Punktetabelle, Nachschrift, automatischem oder angepasstem Notenschlüssel, CSV-Export und -Import, Punkteverteilung als Anzeige und HTML-Datei.

**Geprüft:**

- 49 Fachlogik-Tests bestanden, 12 davon neu:
  - Grenzen gegen die vorhandenen Punkteverteilungen mit 18, 29 und 38 BE; für jedes Maximum bis 100 BE jede halbe BE gegen den Prozentwert
  - Tendenz, unvollständige Punkte, Durchschnitt, Nachschrift, Änderungen an Aufgaben und Schlüssel, Archivierung
  - CSV-Rundlauf, 14 fehlerhafte CSV-Varianten, Migration 9 → 10
- CSV mit Microsoft Excel 16 am Laptop geöffnet und als ANSI- und als UTF-8-CSV gespeichert: beide Dateien ergaben nach dem Import dieselbe Tabelle. Im ANSI-Format gehen Zeichen wie „ş“ verloren; die Zuordnung gelang dann über die Kennung. Deshalb wird UTF-8 empfohlen.
- Browser-Testmodus, 1280 × 800 und 800 × 1280, 24 Schüler und bis zu 11 Aufgaben: Eingabe mit Weiterspringen, krank und zurück, eigene Nachschrift, Dialoge, Import mit und ohne Fehler, Rückgängig, Punkteverteilung und exportierte HTML-Datei. Keine Konsolenfehler.

**Nicht geprüft:** Verhalten auf dem Tablet, insbesondere das Speichern von CSV und HTML über die Android-Dateiauswahl, sowie das Update über eine installierte 2.7.3.

## Update 2.7.3-claude (versionCode 4, Datenversion 9, 20.12.2026)

Geändert:

- **Neue Klasse:**
  - Beginn und Ende des Schuljahres stehen im Format TT.MM.JJJJ.
  - Der Beginn ist mit dem 15.09. des laufenden Schuljahres vorbelegt (ab 1. August das aktuelle Jahr, sonst das Vorjahr).
  - Neben jedem Datum gibt es **📅 Kalender**: Ein unsichtbares natives Datumsfeld liegt über der Schaltfläche, daher öffnet Antippen das Android-Datumsmenü wie bei der Noteneingabe.
  - Ungültige Daten wie 31.02.2027 werden mit Hinweis auf TT.MM.JJJJ abgewiesen.
- **Sitzplan, Mitteilung:**
  - Hat ein Schüler eine noch nicht mitgeteilte Note, ist sein Platz gelb statt grau: hellgelb bei einer Note, kräftig gelb ab zwei Noten.
  - Krank (blau) hat weiter Vorrang.
  - Die Notenbuchstaben auf dem Platz sind gelb mit „!“ (nicht mitgeteilt) oder grün.
  - Das Schülerfenster hat oben die Zeile **Mitgeteilt?** mit einem Feld je Note (bis zu vier). Ein Tipp schaltet den Status in beide Richtungen, insgesamt also zwei Berührungen. Rückgängig ist möglich.
  - Die Legende ist ergänzt.
- **Klassenliste zoombar:**
  - Zoomen geht mit zwei Fingern, mit **−** / **+**, per Tipp auf die Prozentzahl zurück auf 100 % und am PC mit Strg+Mausrad. Der Bereich reicht von 60 % bis 160 %.
  - Während der Geste skaliert nur die Ansicht. Beim Loslassen werden Spaltenbreiten, Zeilenhöhen und Schrift neu berechnet, und die Stelle unter den Fingern bleibt stehen.
  - Die Zoomstufe wird gespeichert (`ui.listZoom`). Das Datenformat bleibt Version 9; ungültige Werte werden beim Laden verworfen.
- **Fenster schließen nicht mehr sofort** (gemeldeter Fehler bei „Sitzplatz bearbeiten“):
  - Der abgedunkelte Hintergrund schließt ein Fenster nur noch, wenn die Berührung auf ihm begonnen hat.
  - Die Klicksperre nach dem Antippen gilt ab dem fertigen Aufbau des Fensters.

Geprüft:

- 37 Fachlogik-Tests bestanden. Neu:
  - TT.MM.JJJJ-Umwandlung und Vorbelegung 15.09. vor und nach dem 1. August;
  - Erkennen nicht mitgeteilter Noten in beide Richtungen;
  - Begrenzen und Bereinigen der Zoomstufe.
- Im Browser:
  - **Neue Klasse:** Der Dialog zeigt 15.09.2026 und 31.07.2027. Die Kalenderauswahl übernimmt 14.09.2026 ins Textfeld. 31.02.2027 wird abgewiesen. Die angelegte Klasse speichert 2026-09-15 bis 2027-07-31.
  - **Sitzplan-Färbung:** Die Plätze erscheinen hellgelb, hellgrau, kräftig gelb und dunkelgrau. Antippen von Cara und dann von „x“ schaltet auf mitgeteilt; ein weiterer Tipp schaltet zurück.
  - **Fenster:** Das Fenster bleibt offen, wenn ein Klick auf den Hintergrund ohne vorheriges Berühren dort ankommt. Eine echte Berührung des Hintergrunds schließt es.
  - **Klassenliste:** −/+ funktioniert. Eine simulierte Zwei-Finger-Geste ergab 60 %, Strg+Mausrad 66 %. Spaltenkopf, Namensspalte und Zeilen bleiben bündig. Ein Tipp auf eine leere Zelle bei 115 % öffnet den richtigen Termin. Nach einem Ansichtswechsel bleibt die Zoomstufe erhalten.
- Auf dem Tablet ist nichts geprüft. Offen sind vor allem das native Datumsmenü über „📅 Kalender“ und die Zwei-Finger-Geste in der Klassenliste.

## Update 2.7.2-claude (versionCode 3, Datenversion 9, 08.12.2026)

Geändert:

- **Direkte Noteneingabe:** Im Sitzplan („Note direkt eingeben“) und in der Klassenliste („Note direkt eintragen“) gibt es drei Häkchen:
  - Note aus einer Abfrage
  - dem Schüler bereits mitgeteilt
  - bereits ins Schulsystem übertragen
- **Kennzeichnung:**
  - Abfrage-Noten tragen im Notenfeld der Klassenliste ein „A“.
  - Im Zellendialog erscheint „aus Abfrage“, im Verlauf „· Abfrage“.
  - Im Korrekturdialog ist die Herkunft umschaltbar. Das Umschalten erzeugt keine neue Notenversion; Mitteilung und Übertragung bleiben unverändert.
- **Datenversion 9:**
  - Noten haben das Feld `source` (leer oder `abfrage`).
  - Daten und Sicherungen der Datenversion 8 werden beim Öffnen automatisch übernommen; vorhandene Noten erhalten eine leere Herkunft.
  - Die Validierung lehnt unbekannte Herkunftswerte ab.

Geprüft:

- 34 Fachlogik-Tests bestanden. Neu sind zwei Tests: Herkunft speichern, ändern und ablehnen sowie die Status beim Anlegen. Der Migrationstest umfasst jetzt 8 → 9.
- 12 Kryptografie-Tests bestanden, Lint ohne Fehler.
- Die APK ist mit demselben Zertifikat signiert und als Update installierbar.
- Im Browser:
  - Vorhandene Testdaten der Datenversion 8 wurden beim Laden auf 9 gehoben, ohne Validierungsfehler.
  - Im Sitzplan entstand eine direkte Note mit „Abfrage“ und „mitgeteilt“: Herkunft `abfrage`, grünes Notenfeld mit „A“, Rückgängig-Text „Note y für Hannah (Abfrage, mitgeteilt)“.
  - In der Klassenliste entstand eine direkte Note mit „übertragen“ am Termin der Zelle.
  - Der Korrekturdialog zeigt das Häkchen „Note aus einer Abfrage“.
- Auf dem Tablet ist weiterhin nichts geprüft.

## Update 2.7.1-claude (versionCode 2, 08.12.2026)

Geändert:

- **Zoomen und Schieben:**
  - Die Transformation wird einmal je Bildschirmbild geschrieben. Die Position des Sichtfensters wird nur zu Beginn der Geste gemessen.
  - Während der Geste liegt der Plan auf einer eigenen Grafikebene, danach wird er wieder scharf gezeichnet.
  - Ein Sitzplatz wird beim Ziehen per GPU-Transformation verschoben statt über eine neue Layout-Berechnung.
- **Geisterklick:** Beim Antippen eines Schülers öffnete sich auf dem Tablet sofort „Note direkt eingeben“. Ursache war der Klick, den Android nach dem Loslassen zusätzlich erzeugt: Er landete auf der Schaltfläche des neuen Dialogs. Solche Klicks werden jetzt 450 ms lang verworfen.
- **Sitzplan bearbeiten:**
  - Die obere App-Leiste ist ausgeblendet. Klasse, Rückgängig, Speicherstatus und „Fertig“ stehen in der Werkzeugleiste.
  - Die Namensliste ist im Querformat zweispaltig und im Hochformat dreispaltig auf halber Bildschirmhöhe.
- **Klassenliste:**
  - Ansichten, Klasse, Eintragsdatum, Rückgängig, Speicherstatus und Sperren stehen in einer schmalen Zeile.
  - Die Leisten über der Tabelle sind im Querformat 112 px statt etwa 240 px hoch.
  - „Sicherung“ ist dort über den Tab Einstellungen erreichbar.
- **Allgemein flüssiger:** Leere Zellen der Klassenliste sind kein eigenes Element mehr. Bei Änderungen werden nur die betroffenen Zeilen bzw. Sitzplatzkarten ersetzt.

Gemessen im Browser auf dem Entwicklungsrechner, 30 Schüler, 141 Termine:

| Vorgang | vorher | nachher |
|---|---|---|
| Klassenliste aufbauen | 237 ms | 29 ms |
| Klassenliste aktualisieren | 156 ms | 6 ms |
| Mitteilungsstatus umschalten (gesamt) | – | 9 ms |
| Sitzplan aktualisieren | 13 ms | 8 ms |

Auf dem Tablet dauert alles um ein Mehrfaches länger. Das Verhältnis zwischen vorher und nachher sollte ähnlich bleiben, gemessen ist das dort nicht.

Geprüft:

- 32 Fachlogik-Tests und 12 Kryptografie-Tests bestanden, Lint ohne Fehler.
- Die APK ist mit demselben Zertifikat wie 2.7.0 signiert (SHA-256 beginnt mit `c41e6dfa`). Sie lässt sich daher als Update ohne Deinstallation installieren.
- Im Browser bei 1371 × 857 und 857 × 1371:
  - Ein simulierter Geisterklick wird verworfen; ein echter Tipp danach öffnet den Dialog.
  - Eine leere Zelle antippen öffnet den richtigen Termin.
  - Das Notenfeld schaltet um.
  - Platz ziehen verschiebt korrekt.
  - Keine Konsolenfehler.
- Auf dem Tablet ist weiterhin nichts geprüft.

## Version 2.7.0-claude

Stand: 06.12.2026 · Prüfumgebung: Windows 11, JDK 17, Gradle 8.9 (offline), Node.js, eingebauter Browser des Claude-Desktop-Clients

**Wichtig:** Die App wurde **weder auf dem HUAWEI MediaPad M5 lite 10 installiert noch im Android-Emulator ausgeführt**. Geprüft sind der Build, automatisierte Tests sowie die Oberfläche im Browser-Testmodus. Der Geräteversuch steht vollständig aus (siehe Abschnitt 4).

## 1. Ausgeführte automatisierte Prüfungen

| Prüfung | Ergebnis |
|---|---|
| `node tests/domain.test.js` – Fachlogik | **32 von 32 bestanden** |
| `gradle testReleaseUnitTest` – `CryptoBoxTest` | **12 von 12 bestanden** |
| `gradle lintRelease` | keine Fehler, nur Warnungen (siehe unten) |
| `gradle assembleRelease`, `apksigner verify` | signiert mit APK-Signaturschema v2, Zertifikat `CN=Sitzplan Claude` |
| `aapt2 dump permissions` | **keine** Berechtigungen, insbesondere kein `INTERNET` |
| `aapt2 dump badging` | minSdk 26, targetSdk 34, versionCode 1, versionName 2.7.0-claude |
| Statische Suche nach Syntax, die alte WebViews nicht kennen | kein Fund: kein `?.`, `??`, Spread, `=>`, `let`/`const`, Template-Strings, `flat`, `replaceAll` |

Was die 32 Fachlogik-Tests abdecken:

- **Vorschlagsregeln:** alle 10 Kombinationen in allen Reihenfolgen; „+ + + −“ → kein Vorschlag; „− + o o“ → „y?“; die drei standardmäßig unbelegten Kombinationen und ergänzte Regeln.
- **Durchgänge und Noten:** direkte Note ohne erfundene Notizen; ein neuer Durchgang nutzt keine alten Notizen; Tageswechsel beendet keinen Durchgang.
- **Status je Note:** Mitteilungs- und Übertragungsstatus unabhängig je Note; Änderung der Notenzahl setzt beide zurück; reine Textänderung nicht.
- **Termine:** rückdatierte Reihenfolge; Eintragsdatum an unterrichtsfreien Tagen (letzter vergangener Termin, kein Zukunftstermin).
- **Krank:** Krank und „letzte Stunde krank“.
- **Namen:**
  - Anzeige „Max M“ / „Max N“ bei gleichen Vornamen.
  - CSV mit Anführungszeichen, BOM und Umlauten.
  - Zurückweisung einspaltiger Namen, doppelter Spaltenzuordnung und unvollständiger Zeilen ohne Teilimport.
  - Erneuter Import ohne Dubletten.
- **Sitzplätze:** Tausch; Computerraum mit zwei Plätzen und gesperrtem drittem; 30 Schüler → 60 Plätze, 30 Datensätze.
- **Pläne und Vorlagen:** Pläne anlegen, kopieren (unabhängige Geometrie), löschen ohne Verlust von Bewertungen; Vorlagen ohne Schülerreferenzen, mehrfach und klassenübergreifend verwendbar.
- **Stundenplan:** Stundenplanwechsel „ab heute“ und Korrektur mit zusammenfallenden Daten (keine Einträge gehen verloren).
- **Weiteres:** Abhaklisten, Notenbuchstaben, Migration 6/7 → 8, Ablehnung zukünftiger Versionen, Validierung doppelter IDs und kaputter Verweise.

Was die 12 Kryptografie-Tests abdecken:

- **App-Passwort:** ein Zeichen funktioniert, ein leeres Passwort wird abgewiesen, ein falsches Passwort erkannt.
- **Passwortwechsel:** der Schlüssel bleibt erhalten, das alte Passwort ist danach ungültig.
- **Klartext:** kein Klartextschlüssel im Tresor; Daten sind verschlüsselt (Name nicht im Klartext); Manipulation wird erkannt.
- **Sicherung:**
  - Zwei Exporte desselben Bestands unterscheiden sich (frisches Salt und IV).
  - Sicherungspasswort mit 7 Zeichen wird abgewiesen, mit 8 akzeptiert.
  - Falsches Sicherungspasswort und veränderter Kopf werden erkannt.
  - Fremde Datei (CSV) und neueres Format werden vor der Passwortabfrage abgewiesen.
- **Speicher:** atomares Ersetzen und Löschen beim Neubeginn.
- **Zeitmessung:** PBKDF2 mit 310 000 Iterationen dauert auf der JVM des Entwicklungsrechners etwa 0,45 s.

Lint-Warnungen, geprüft und akzeptiert:

- `SetJavaScriptEnabled`: nötig für die lokale Oberfläche; Navigation und Fremdanfragen sind blockiert.
- `ViewConstructor`: `PasswordField` wird nur im Code erzeugt.
- `ObsoleteSdkInt`: Ordner `mipmap-anydpi-v26`.
- `MonochromeLauncherIcon`: kein einfarbiges Symbol für Android 13+.

## 2. Praktische Prüfung der Oberfläche (Browser-Testmodus, 1280 × 800 und 800 × 1280)

Geprüft im eingebauten Browser mit dem unverschlüsselten, deutlich markierten Testmodus. Native Teile (Passwort, Verschlüsselung, Dateiauswahl) sind dort ersetzt.

- **Klasse:** angelegt; das Eintragsdatum am Samstag bzw. Sonntag ist korrekt der Freitag, die Kopfzeile zeigt beide Daten.
- **30 Schüler:** über mehrzeilige Eingabe mit Vorschau aufgenommen und automatisch verteilt. Der Plan erscheint vollständig, in beiden Ausrichtungen.
- **Namen auf den Plätzen:** „Max M“ / „Max N“, zweizeilige Namen mit Silbentrennung.
- **Notizen:** zwei Berührungen (Schüler → +), Rückmeldung und Rückgängig.
- **Vorschlag:** „z oder y?“ nach „+ + o“; die Symbole bleiben verfügbar. Nach der Note ist der Platz hellgrau mit Notenbuchstabe.
- **Farben:** dunkelgrau, blau „Krank“, hellblau „Letzte Stunde krank“, goldener Bereitschaftsrahmen, „2k“.
- **Klassenliste:**
  - Kopfzeilen bleiben stehen, die Eintragsspalte ist hervorgehoben.
  - Notenfelder gelb bzw. grün mit Beschriftung; ein Tipp schaltet nur den Mitteilungsstatus.
  - „alles übertragen ✓“ markiert genau die offenen Noten. Rückgängig und „✓ Gespeichert“ erscheinen.
- **Abhakliste:** aus der Klasse kopiert; ein Häkchen speichert sofort, und der Fortschritt wird angezeigt. Ein dabei gefundener Fehler wurde behoben: Der Zähler in der Listenauswahl aktualisierte sich nicht.

## 3. Nicht geprüft bzw. Einschränkungen

- **Android-Emulator:** konnte nicht gestartet werden. Auf diesem Rechner ist kein Hypervisor-Treiber bzw. die Windows-Hypervisor-Plattform nicht aktiv. Der Software-Modus (`-accel off`) blieb ohne Fortschritt hängen. Damit sind **ungeprüft**:
  - Sperrbildschirm und Passwortfeld auf dem Gerät, einschließlich der Maskierung ohne Zeichenvorschau
  - Entsperrzeit
  - FLAG_SECURE
  - Android-Dateiauswahl für CSV und Sicherungen, Export und Import auf dem Gerät
  - Zurück-Taste, Drehen
  - WebView-Kompatibilität von Android 8
  - Touch-Gesten mit echten Fingern (im Browser nur mit Maus bzw. Zeigerereignissen)
- **Huawei-Tablet:** keine Installation, keine Geräteprüfung.
- **Migration aus „Sitzplan Lokal“ 1–2.6.0** (Datenversionen 1–4 und deren Sicherungen) ist **nicht umgesetzt**. Diese Version sollte unabhängig von der bestehenden App entstehen und hat einen eigenen Paketnamen. Damit sind auch die Abnahmepunkte „Altdaten aus Version 1“, „Migration von Datenversion 4“ und „Update mit gleichem App-Paket und Signaturschlüssel erhält alle Daten“ für diese Version nicht anwendbar.
- **Speicherkonzept:** Statt Room/SQLCipher wird ein verschlüsseltes JSON-Dokument verwendet (Begründung in `TECHNIK.md`).
- **Iterationszahl:** 310 000 ist auf dem Tablet nicht gemessen; die App zeigt die Messung unter „Einstellungen → Info“.

## 4. Empfohlener erster Geräteversuch

1. Installieren Sie die APK auf dem MediaPad und notieren Sie die Android-Version.
2. Richten Sie ein Passwort mit einem Zeichen ein. Prüfen Sie: keine Zeichenvorschau, Augen-Schaltfläche, Entsperrzeit unter Einstellungen → Info.
3. Prüfen Sie, dass die App-Übersicht keine Inhalte zeigt und ein Bildschirmfoto blockiert wird.
4. Importieren Sie eine CSV über die Dateiauswahl (`vorlage-klassenliste.csv`), verteilen Sie die Schüler und tragen Sie Notizen, Noten und Krankmeldungen ein.
5. Prüfen Sie Bildschirm aus und wieder an (bleibt entsperrt), dann Sperren (Passwort nötig) und das Beenden der App über die App-Übersicht (Passwort nötig).
6. Exportieren Sie eine Sicherung. Löschen Sie dann die App-Daten, richten Sie neu ein und importieren Sie die Sicherung. Vergleichen Sie den Bestand.
7. Drehen Sie das Gerät während der Eingabe ins Hochformat und testen Sie Zoom und Verschieben mit zwei Fingern.
