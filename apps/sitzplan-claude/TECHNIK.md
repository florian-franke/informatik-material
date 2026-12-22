# Sitzplan Claude – Technik und Build

Version 2.8.0-claude · versionCode 5 · Paket `de.unterricht.sitzplanclaude` · Datenversion 10 · Kryptografieformat 1

Diese App ist eine eigenständige, unabhängig entwickelte zweite Umsetzung des Implementierungsprompts `konzepte/sitzplan-app-implementierungsprompt.txt`. Sie nutzt weder Code noch Daten der vorhandenen App `apps/sitzplan`. Gemeinsam ist nur die lokal installierte Build-Werkzeugkette (JDK, Android-SDK, Gradle-Cache), die mitbenutzt wird.

## Architektur

| Schicht | Dateien | Aufgabe |
|---|---|---|
| Fachlogik | `app/src/main/assets/www/domain.js` | Reine Funktionen ohne Oberfläche: Datenmodell, Durchgänge, Vorschlagsregeln, Graufärbung, Krank, Termine, Stundenplanwechsel, Pläne, Vorlagen, Import, Migration, Validierung |
| Oberfläche | `ui-core.js`, `ui-plan.js`, `ui-list.js`, `ui-more.js`, `ui-exam.js`, `app.css`, `index.html` | Touch-Oberfläche im WebView: Sitzplan mit Zoom und Gesten, Klassenliste mit fixierten Kopfzeilen, Leistungsnachweise, Abhaklisten, Einstellungen, Dialoge |
| Brücke | `bridge.js` ↔ `MainActivity.NativeBridge` | Asynchrone Aufrufe mit Rückmeldung (`SPBridge._done(id, status, text)`) |
| Native Hülle | `MainActivity.kt`, `PasswordField.kt`, `Session.kt` | Sperrbildschirm, Passwortdialoge, WebView-Absicherung, Android-Dateiauswahl, Zurück-Taste |
| Kryptografie / Speicher | `CryptoBox.kt`, `VaultStore.kt` | Schlüsselableitung, Schlüssel-Einpacken, Datenverschlüsselung, Sicherungsformat, atomares Schreiben |

**Abweichung von der empfohlenen Umsetzung (Room + SQLCipher, Android Views/XML):** Die Oberfläche läuft als lokale HTML/JS-Seite aus den App-Assets in einem WebView. Gespeichert wird ein JSON-Dokument, das mit AES-256-GCM verschlüsselt ist. Begründung:

- **Keine Fremdbibliotheken:** Es gibt keine nativen SQLCipher-Bibliotheken und keine Versionskombination, die gepflegt werden muss. Die APK ist rund 0,7 MB groß.
- **Testbarkeit:** Die gesamte Fachlogik ist mit Node.js testbar, und die Oberfläche lässt sich im Browser prüfen.
- **Konsistenz:** Jede Änderung ersetzt den Gesamtbestand atomar. Halbe Schreibvorgänge kann es nicht geben.

Die Anforderungen an Gerät, Offline-Betrieb, Bedienung und Sicherheit gelten unverändert (siehe unten). Bei sehr großen Beständen, also vielen Schuljahren mit Tausenden Einträgen, wird jedes Speichern langsamer. Für eine Lehrkraft mit einigen Klassen je Schuljahr liegt der Bestand im Bereich weniger hundert Kilobyte.

## Sicherheit

- **Passwort:**
  - Es gibt genau ein Eingabefeld, ohne Wiederholungsfeld. Das App-Passwort braucht mindestens 1 Zeichen, das Sicherungspasswort mindestens 8.
  - Die Maskierung ist eine eigene `TransformationMethod`. Jedes Zeichen erscheint sofort als „•“, ohne die kurze Android-Zeichenvorschau.
  - Die Augen-Schaltfläche hat eine Touchfläche von 56 dp. Bei Fokusverlust des Fensters wird das Feld wieder verdeckt.
  - Kein Autofill, kein personalisiertes Tastaturlernen, kein Speichern des Feldinhalts.
- **Schlüssel:**
  - Ein zufälliger 256-Bit-Datenschlüssel (DEK) verschlüsselt `data.bin` mit AES-256-GCM. Jede Speicherung erhält einen neuen 96-Bit-IV, die AAD ist `sitzplan-claude-data-v1`.
  - Der DEK wird mit einem Schlüssel aus **PBKDF2-HMAC-SHA256** eingepackt: 16-Byte-Zufallssalt, **310 000 Iterationen** (Iterationszahl im Tresor gespeichert), AES-256-GCM. Gespeichert wird das in `key.properties`.
  - Ein Passwortwechsel packt denselben DEK mit neuem Salt neu ein. Die Daten bleiben unverändert.
- **Sitzung:**
  - Der DEK liegt nur im Arbeitsspeicher (`Session`). Bildschirm aus, Ruhemodus und Hintergrund sperren nicht.
  - „Sperren“ löscht den Schlüssel, aber erst nachdem alle ausstehenden Speichervorgänge geschrieben sind (ein einziger Arbeitsthread). Ein Prozessneustart verlangt das Passwort erneut.
- **Android-Schutz:**
  - `FLAG_SECURE` gilt für die Aktivität und alle Dialoge: Es sind keine Bildschirmfotos möglich, und die Vorschau in der App-Übersicht bleibt leer.
  - `allowBackup=false`, außerdem `fullBackupContent`- und `dataExtractionRules`-Ausschlüsse für Cloud-Backup und Geräteübertragung.
  - **Keine Berechtigungen** im Manifest, also auch kein `INTERNET`.
- **WebView:**
  - Kein DOM-Storage, kein Datei- oder Content-Zugriff, keine Navigation.
  - Alle Anfragen außerhalb von `file:///android_asset/www/` werden blockiert.
  - Die CSP erlaubt nur lokale Skripte (`connect-src 'none'`). Konsolenausgaben werden nicht ins Systemprotokoll geschrieben.
- **Sicherungsdatei `.sitzplan`:**
  - Textformat mit Kopf `SITZPLAN-CLAUDE-BACKUP`, `cryptoFormat=1`, `kdf`, `iterations`, `salt`, `iv` und der Base64-Nutzlast `data`.
  - Der Kopf ist als AAD authentifiziert.
  - Jeder Export erhält frisches Salt und einen frischen IV.
  - Beim Import werden zuerst Kopf und Formatversion geprüft, dann das Passwort und die GCM-Integrität. Danach prüft die Fachlogik Datenversion und Beziehungen (`validateState`). Erst nach Anzeige des Umfangs und dem Angebot, den bisherigen Bestand zu sichern, wird ersetzt.
- **Fehlertoleranz:**
  - Schreiben erfolgt über eine temporäre Datei mit `fsync` und atomarem `Files.move`.
  - Ist der gespeicherte Bestand nicht lesbar, überschreibt die Oberfläche ihn nicht.

### Iterationszahl

Auf dem Entwicklungsrechner (JVM) dauern 310 000 Iterationen etwa 0,45 s. Auf dem MediaPad M5 lite (Kirin 659) sind etwa 1–3 s zu erwarten. Gemessen ist das nicht: Die tatsächliche Zeit zeigt die App nach dem Entsperren unter **Einstellungen → Info** („Schlüsselberechnung beim letzten Entsperren“). Ist sie deutlich länger als 3 s, kann `CryptoBox.DEFAULT_ITERATIONS` gesenkt werden. Bestehende Tresore behalten ihre gespeicherte Zahl, bis das Passwort gewechselt wird.

## Datenmodell (Datenversion 10)

Klassen (Name, Fach, Schuljahr, Zeitraum, Stundenplanregeln, ausgeschlossene und zusätzliche Termine) enthalten:

- Schüler (getrennter Nach- und Vorname, Spitzname, Archivstatus)
- Durchgänge
- Notizen (+/o/−, optionale Anmerkung bis 2000 Zeichen, Termin)
- Noten (Version, Herkunft `source` – leer oder `abfrage` –, Übertragungs- und Mitteilungsstatus mit Zeitstempeln, Verlauf)
- Krankmeldungen
- Sitzpläne (Raster, Plätze, Computerraum-Option, Ausschnitt, aktiver Plan)

Leistungsnachweise stehen je Klasse unter `exams`:

- `tasks` (Bezeichnung, Maximum), `bounds` (`null` = automatischer Schlüssel, sonst fünf Untergrenzen für die Noten 5 bis 1), `results` je Schüler (`sick`, `points` je Aufgabe) und `makeup` (optional eigene Aufgaben und eigener Schlüssel der Nachschrift).
- Summe, Note, Tendenz und Durchschnitt werden nie gespeichert, sondern immer berechnet.
- Automatische Grenze: Maximum × 20/40/55/70/85 %, aufgerundet auf die nächste halbe BE. Das entspricht den vorhandenen `Punkteverteilung-*.html`.
- Diese Noten sind unabhängig von den mündlichen Noten (`grades`).

CSV-Format „Sitzplan Claude Leistungsnachweis; Format 1“: UTF-8 mit BOM, Semikolon, Dezimalkomma; Kopfangaben, Hauptliste, Nachschrift und Notenschlüssel als Abschnitte. `parseExamCSV` prüft die ganze Datei und meldet Fehler mit Zeilennummer; übernommen wird nur eine fehlerfreie Datei. CSV und HTML schreibt die native Methode `saveTextFile` unverschlüsselt an den gewählten Ort.

Klassenübergreifend gibt es leere Raumvorlagen, Abhaklisten und Einstellungen (Notenbuchstaben z–u, Vorschlagsregeln für die 10 Kombinationen der letzten drei Notizen). Unter `ui` stehen die zuletzt geöffnete Klasse und ab 2.7.3 optional die Zoomstufe der Klassenliste (`listZoom`, 0,6–1,6). Ein ungültiger Wert wird beim Laden verworfen; dafür ist keine neue Datenversion nötig.

Datumseingaben der Klassenverwaltung erfolgen als TT.MM.JJJJ (`parseDE`, auch T.M.JJJJ). Gespeichert wird intern weiter JJJJ-MM-TT.

`migrate()` hebt Daten der Versionen 5–9 auf 10 (Version 10 ergänzt je Klasse eine leere Liste `exams`; Version 9 ergänzt die Notenherkunft; vorhandene Noten erhalten eine leere Herkunft). **Migration aus der bisherigen App** („Sitzplan Lokal“ 1–2.6.0, Datenversionen 1–4 und deren Sicherungen) ist **nicht umgesetzt**, weil diese Version ausdrücklich unabhängig von der bestehenden App entstehen sollte.

## Build

Voraussetzungen, alle lokal in `apps/sitzplan/.toolchain` vorhanden:

- JDK 17
- Android SDK Platform 35 und Build-Tools 34/35
- Gradle 8.9 mit befülltem Abhängigkeits-Cache
- Plugins: AGP 8.7.3, Kotlin 2.0.21
- einzige Testabhängigkeit: JUnit 4.13.2

```powershell
powershell -ExecutionPolicy Bypass -File apps\sitzplan-claude\build.ps1
```

Das Skript führt der Reihe nach aus:

1. `node tests/domain.test.js`
2. Beim ersten Lauf erzeugt `tools/create-release-key.ps1` einen Release-Schlüssel in `.signing/`. Der Ordner ist in `.gitignore` eingetragen und **nicht eingecheckt**. Er muss für spätere Updates sicher aufbewahrt werden.
3. `gradle --offline testReleaseUnitTest lintRelease assembleRelease`
4. Kopie nach `dist/Sitzplan-Claude-2.8.0.apk` und Ablage der SHA-256-Prüfsumme

Weitere Optionen:

- `-SkipTests` überspringt die Prüfungen.
- `-Online` erlaubt Gradle Downloads.
- Mit `SP_TOOLCHAIN` lässt sich eine andere Werkzeugkette angeben.

Oberfläche im Browser testen (unverschlüsselter, deutlich markierter Testmodus):

```powershell
node apps\sitzplan-claude\tools\dev-server.js 8765
```

Danach `http://localhost:8765/` öffnen.

## Kompatibilität

- minSdk 26 (Android 8.0), targetSdk 34, compileSdk 35
- Der JavaScript-Code verzichtet bewusst auf neuere Sprachmittel (`?.`, `??`, Objekt-Spread, `flat`, `replaceAll` und andere), damit auch die ältere System-WebView von Android 8 ihn ausführt.
- Hoch- und Querformat folgen der Systemeinstellung. Drehungen erhalten den Zustand (`configChanges`), und der Sperrbildschirm ordnet sich neu an.
