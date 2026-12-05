# Prüfbericht – Sitzplan Claude 2.7.0-claude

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
