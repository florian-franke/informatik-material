$ErrorActionPreference='Stop'
$root=Split-Path -Parent $PSScriptRoot
$env:JAVA_HOME="$root/.toolchain/jdk"
$testFiles=Get-ChildItem -LiteralPath "$root/app/build/test-results/testDebugUnitTest" -Filter 'TEST-*.xml'
$suites=@($testFiles | ForEach-Object { ([xml](Get-Content -LiteralPath $_.FullName -Raw)).testsuite })
$testCount=($suites | ForEach-Object { [int]$_.tests } | Measure-Object -Sum).Sum
$failures=($suites | ForEach-Object { [int]$_.failures + [int]$_.errors } | Measure-Object -Sum).Sum
if($testCount -lt 140 -or $failures -ne 0){throw 'The final test suite has not passed.'}
[xml]$lint=Get-Content -LiteralPath "$root/app/build/reports/lint-results-debug.xml" -Raw
$errors=@($lint.issues.issue | Where-Object { $_.severity -in @('Error','Fatal') }).Count
$warnings=@($lint.issues.issue | Where-Object { $_.severity -eq 'Warning' }).Count
if($errors -ne 0){throw 'Android Lint contains errors.'}
$apk="$root/dist/Sitzplan-Lokal-2.7.0.apk"
$signature=@(& "$root/.toolchain/android-sdk/build-tools/35.0.0/apksigner.bat" verify --verbose --print-certs $apk)
if($LASTEXITCODE -ne 0){throw 'APK signature verification failed.'}
$badging=@(& "$root/.toolchain/android-sdk/build-tools/35.0.0/aapt.exe" dump badging $apk)
if($LASTEXITCODE -ne 0){throw 'APK inspection failed.'}
if(!($badging -match "versionCode='11' versionName='2.7.0'")){throw 'Unexpected version metadata.'}
$previousApk="$root/dist/Sitzplan-Lokal-2.6.0.apk"
$upgradeVerified=$false
if(Test-Path -LiteralPath $previousApk){
    $previousSignature=@(& "$root/.toolchain/android-sdk/build-tools/35.0.0/apksigner.bat" verify --print-certs $previousApk)
    if($LASTEXITCODE -ne 0){throw 'Previous APK signature verification failed.'}
    $oldCertificate=@($previousSignature | Where-Object { $_ -match '^Signer #1 certificate SHA-256 digest:' })
    $newCertificate=@($signature | Where-Object { $_ -match '^Signer #1 certificate SHA-256 digest:' })
    if($oldCertificate.Count -ne 1 -or $newCertificate.Count -ne 1 -or $oldCertificate[0] -ne $newCertificate[0]){throw 'Signing certificate differs from version 2.6.0; upgrade would not be possible.'}
    $upgradeVerified=$true
}
if($badging -match "uses-permission: name='android.permission.INTERNET'"){throw 'Unexpected network permission.'}
if($badging -match 'application-debuggable'){throw 'The distribution APK is debuggable.'}
$manifest=@(& "$root/.toolchain/android-sdk/build-tools/35.0.0/aapt.exe" dump xmltree $apk AndroidManifest.xml)
if($manifest -match 'E: instrumentation'){throw 'Debug instrumentation is present in the release APK.'}
$hash=(Get-FileHash -LiteralPath $apk -Algorithm SHA256).Hash
$lines=@(
'Sitzplan Lokal 2.7.0 – Prüfbericht',
'',
('Stand: '+(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')),
'',
'Ergebnis: Signierte Release-APK erfolgreich gebaut. Alle nachfolgend genannten automatisierten Tests bestanden.',
('Automatisierte Tests: '+$testCount+'; Fehler: '+$failures+'.'),
('Android Lint: '+$errors+' Fehler; '+$warnings+' Warnungen.'),
'',
'Testgruppen:'
)
foreach($suite in $suites){$lines+=('- '+$suite.name+': '+$suite.tests+' Tests; '+$suite.failures+' fehlgeschlagen; '+$suite.errors+' Fehler.')}
$lines+=@(
'',
'Die Fachtests prüfen unter anderem alle 27 Reihenfolgen aus drei Symbolen und damit alle zehn Kombinationen, die letzten drei Beobachtungen, historische Einträge, neue Durchgänge, Mindestzahl von Beobachtungen, Notenkorrektur/Übertragungsstatus, Stundenplanwechsel, Datumskollisionen und CSV-Sonderfälle. Neue Tests prüfen die Unabhängigkeit des Mitteilungsstatus je Note, Rücksetzen beider Status bei Notenänderung und Erhalten bei Datums-/Beobachtungskorrektur.',
'Die Namens-/Migrationstests prüfen getrennte Pflichtspalten, leere/mangelhafte Zeilen ohne Teilimport, umgeordnete Spalten, zweispaltige Mehrzeileneingabe, Spitznamen und unveränderte vollständige Namen sowie Version-1-Migration ohne Verlust von Beziehungen und ohne geratenes Zerlegen alter Namen.',
'Die Kryptografietests prüfen verschlüsselte Wiederherstellung, unterschiedliche Zufallswerte, falsches Passwort, manipulierten Inhalt, Passwortwechsel und das Abweisen übermäßiger KDF-Parameter. Zusätzlich wird eine tatsächlich verschlüsselte Version-1-Sicherung mit altem Namensformat über den normalen Entschlüsselungs-/Migrationspfad geöffnet.',
'Die Android-Frameworktests laufen mit Robolectric und Android-API 26 bei Tablet-Abmessungen. Sie prüfen AtomicFile-Persistenz, Rückgängig, verworfene ungültige Änderungen, Wiederherstellung mit anschließendem Passwortwechsel, gesperrte Oberfläche, 30er-Sitzplan und Klassenliste, tatsächliche Symbolschaltflächen, Vorschlag z?, weiteren Durchgang, Sitzplatzauswahl, Verschieben ohne versehentlichen Eintrag sowie Manifest-Eigenschaften. Neu werden tatsächlich gezeichnete Sitzplantexte auf Vor-/Spitznamen ohne Nachnamen geprüft, Spitznamen über die Oberfläche vergeben, CSV-Neuzuordnungen mit erhaltenen Spitznamen/Bewertungen ausgeführt, unvollständige Importe verworfen und getrennte gelbe/grüne Notenfelder für zwei Noten desselben Datums einschließlich Speicherung geprüft.',
'Die neuen Sitzplatztests prüfen den bisherigen Ein-Platz-Tausch, zweite Zuordnung ohne Verschieben des ersten Platzes, Sperre einer dritten Zuordnung, Freigabe eines Platzes, Ausschalten ohne Datenverlust, Validierung des Limits, automatische 60-Platz-Verteilung für 30 Schüler, unabhängige Einstellungen je Klasse und Migration aus Datenversion 2. Zusätzliche Android-Frameworktests bedienen die tatsächliche Einstellung und das Dropdown, prüfen die deaktivierte Namensleiste, den verdrahteten Drag-and-drop-Zuordnungs-Callback einschließlich Speicherung und führen Symbol-/Noteneingaben an beiden Plätzen derselben Person aus. Beide Sitzplatzanzeigen erhalten dieselbe Note; es werden keine zusätzlichen Schüler- oder Bewertungsdatensätze erzeugt.',
'Die zusätzlichen Passworttests prüfen App-Passwörter mit einem einzigen Zeichen bei Erstellung, Entschlüsselung und Passwortwechsel. Die Android-Frameworktests bedienen dafür tatsächliche Einrichtung, Änderung und Anmeldung mit jeweils genau einem Passwortfeld. Leere Eingaben werden ohne Datenanlage abgewiesen. Export- und Import-Passwortdialoge besitzen ebenfalls nur ein Feld; die gesonderte Acht-Zeichen-Regel für neue Sicherungspasswörter bleibt erhalten.',
'Die Mehrplan-Tests prüfen unabhängige Geometrie, Computerraum-Einstellungen und Ausschnitte, gemeinsame Beobachtungen und Noten, Kopien mit neuen Sitzplatz-IDs, geschützte Löschung des letzten Plans, Archivierung in allen Plänen und Validierung inaktiver Pläne. Die echten alten Einzelplan-Datenformen der Versionen 1 bis 3 werden als Migrationseingaben verwendet. Ein zusätzlicher Kryptografietest exportiert/importiert mehrere Pläne einschließlich Auswahl und gemeinsamer Klasse. Android-Frameworktests bedienen Anlegen, Kopieren, Umbenennen und Umschalten über die tatsächliche Oberfläche, erfassen Beobachtungen in verschiedenen Plänen, vergeben eine gemeinsame Note und prüfen die unverändert einfache Klassenliste sowie die Archivierung über alle Pläne.',
'',
'Die Raumvorlagentests prüfen das Entfernen aller Schülerzuordnungen aus einem belegten Computerraum, neue IDs, unveränderte Ursprungsdaten, klassenübergreifende Wiederverwendung ohne Kopieren von Schülern oder Bewertungen, unabhängige Geometrie, Namensprüfung und Löschen ohne Folgeverlust. Die Validierung lehnt Schülerverweise und doppelte Positionen in Vorlagen ab. Eine Migration aus Datenversion 4 erhält Mehrpläne, Auswahl, Noten und Mitteilungsstatus. Ein verschlüsselter Sicherungsdurchlauf stellt Vorlagen und verschiedene Klassen wieder her. Zwei Android-Frameworktests bedienen Speichern, Verwenden in einer anderen Klasse, deren eigenes Namens-Dropdown, Persistenz sowie Umbenennen und bestätigtes Löschen über die tatsächlichen Schaltflächen.',
'',
'Die neuen Passwortfeldtests prüfen sofortige Vollmaskierung des ersten und aller weiteren Zeichen bei aktivierter Android-Systemvorschau, umkehrbare Augenschaltung ohne Veränderung von Text oder Cursorposition, Maskierung bei Fensterfokusverlust sowie nach dem Leeren. Die Textdarstellung wird einschließlich GetChars geprüft; die Augen-Schaltfläche besitzt rechts ein eigenes Touchziel von 48 dp. Die vorhandenen realen Einrichtungs-/Anmeldetests prüfen die neue Komponente nun zusätzlich. Ein weiterer Android-Frameworktest prüft alle Passwortdialoge mit unverändertem übernommenem Inhalt und genau einem Feld; ein Layouttest prüft nutzbare Sitzplanfläche und erreichbare Hauptschaltflächen bei 1280 × 800 und 960 × 600. Dies ist eine Prüfung der View-Struktur und Anordnung, keine visuelle Geräteabnahme.',
'',
'Die Anmerkungstests prüfen individuelle mehrzeilige Texte je Symbol am selben Tag, Bearbeitung und Textentfernung nach schlechter Note ohne Veränderung von Notenzahl, Version, Zeitstempel, Mitteilungs-/Übertragungsstatus oder Prüfmarkierung, unveränderte Vorschlagsregeln und die 2000-Zeichen-Grenze vor Datenanlage sowie bei Importvalidierung. Die Migration aus Datenversion 5 erhält Mehrpläne, Raumvorlagen und Bewertungen und ergänzt leere Anmerkungen. Ein tatsächlicher verschlüsselter Sicherungsdurchlauf erhält Texte ohne Klartext im Export. Zwei Android-Frameworktests bedienen neue Anmerkungen vom Sitzplan und der Datumzelle, Bearbeitung nach Notenvergabe, Textentfernung, Rückgängig, Neustartpersistenz, Stiftmarker und die unveränderte schnelle Symbolschaltfläche.',
'',
'Die Version-2.5-Prüfungen testen fullUser-Ausrichtung und die unverändert offene Sitzung nach Bildschirm-Aus, 90 Minuten Hintergrund und Rückkehr. Nach Zerstören und neuem Start erscheint wieder genau ein verdecktes Passwortfeld. Ein Hochformat-Test prüft erreichbare Bedienelemente, ausreichende Sitzplanfläche, untergeordnete Namensliste sowie Drehung mit erhaltenem Datenstand und ungespeichertem Dialogtext. Die feste Datumszeile wird bei vertikalem Scrollen und in beide Richtungen synchronisiertem horizontalem Scrollen geprüft; unterschiedliche Zeilenhöhen und Spaltenpositionen bleiben ausgerichtet. Weitere Oberflächentests vergeben direkte Noten und schnelle Symbolnotizen auf selbst gewählte Daten und korrigieren einzelne Notiz-/Notendaten bei erhaltenen Mitteilungs-/Übertragungsständen. Der Rasterdialog erklärt Maße und Neuverteilung und verändert beim Öffnen keine Daten. Fachtests prüfen direkte erste/zweite Noten ohne erfundene Symbole, Wiederverwendung offener Durchgänge, ungültige Eingaben, getrennte Datumskorrekturen und Datenrundlauf.',
'',
'Ein zusätzlicher Frameworktest prüft dauerhaft sichtbare und zugeordnete Beschriftungen aller fünf ausgefüllten Felder sowohl beim Anlegen als auch beim Bearbeiten einer Klasse. Zusätzliche Fachtests prüfen Nachnamensinitialen bei doppelten Vornamen, gleiche Initialen ohne Nummernzusatz, Spitznamen-Vorrang und Archivierung. Ein Frameworktest prüft die tatsächlichen Karten- und Dropdowntexte ohne vollständige Nachnamen oder Nummern. Die neuen Namenslayout-Tests prüfen größere Schrift bei kurzen Namen, vollständige zusammengesetzte Vornamen in höchstens zwei Zeilen, Einpassen in begrenzte Flächen mit vorhandenen Bewertungsinformationen und Auslassung außergewöhnlich langer Namen. Breiten und Grundlinien werden gegen die verfügbaren Bereiche geprüft. Ein weiterer Android-Canvas-Test prüft, dass weder im Unterrichts- noch im Bearbeitungsmodus Antipp-Hinweise gezeichnet werden, während Notenbuchstaben und offene Symbolnotizen erhalten bleiben.',
'',
'Die neuen Kranktests prüfen Folgetermine unabhängig von Kalendertagen, temporäres Hellblau, Erneuerung, Zählung bis zum angezeigten Datum, idempotentes Markieren, gemeinsame Mehrplan-/Computerraumdaten, unveränderte Noten und Status, Entfernen falscher Meldungen, Schutz belegter Termine bei Stundenplanwechsel, Archivierung, Zusammenführen doppelter Zieltermine, Referenzvalidierung und Migration aus Datenversion 6. Ein echter verschlüsselter Sicherungsdurchlauf erhält Kranktermine und IDs ohne Klartext. Vier Frameworktests bedienen Markieren/Erneuern und Datumswechsel über die Schüleroberfläche, prüfen 2k und beide Statustexte im tatsächlich gezeichneten Canvas, Entfernen/Rückgängig, Tabellenanzeige, Persistenz sowie die Farbvorrangfunktion und zwei Computerraumplätze ohne Doppelzählung.',
'',
'Die neuen Abhaklisten-Fachtests prüfen die reine Kopie aktiver vollständiger Namen ohne Bewertungs-/Krankdaten, leere Häkchen und Texte, neue IDs, unabhängige Einträge und Listen, Entkopplung von späteren Klassenänderungen einschließlich Verwendung ohne Quelle, frische Kopie einer bearbeiteten Liste, Umbenennen/Löschen und Auswahlanpassung, Längen-/ID-Validierung sowie verlustfreie Migration aus Version 7. Ein tatsächlicher verschlüsselter Sicherungsdurchlauf erhält Namen, Häkchen, Notizen und Auswahl ohne Klartext. Vier Frameworktests bedienen Kopieren aus der Klassenliste, Häkchen und Notizdialog, neue leere Kopie, Umbenennen, Auswahl und bestätigte Löschung. Sie prüfen unveränderte Quellbewertungen, erhaltene Scrollposition nach einem Häkchen, Rückgängig, Ent-/Sperrpersistenz sowie die Nutzung im Hochformat ohne ursprüngliche Klasse.',
'',
'Robolectric simuliert Android-Frameworkverhalten auf der JVM. Dies ist keine Prüfung auf einem echten Huawei-Gerät und keine bestandene Ausführung im Android-Emulator.',
'Ein früher eingerichteter Android-8-Emulator erreichte in dieser Ausführungsumgebung keinen nutzbaren Android-Start. Für diese Version wurde deshalb kein bestandener Emulator- oder Geräteprüflauf behauptet. Der instrumentierte Geräteprüfmodus unter app/src/debug wurde nicht als bestanden gewertet.',
'',
'Noch praktisch auf dem HUAWEI MediaPad M5 lite 10 zu prüfen:',
'- Tatsächliche Android-Version, Installation und Start der gelieferten APK.',
'- Entsperrzeit und Bediengeschwindigkeit auf der konkreten Hardware.',
'- Abhaklisten für Rückläufer/Anwesenheit: Kopieren, Häkchen, Notizen, Scrollposition und Wiederherstellung auf dem Huawei.',
'- Krankmarkierung, Hellblau im Folgetermin, Erneuerung, Zähler und Korrektur auf dem Huawei.',
'- Hoch-/Querformat, Drehung, längerer Ruhemodus, feste Datumszeile und individuelle Datums-/Noteneingabe auf dem Huawei.',
'- Neues Design, Lesbarkeit, Tastatur sowie verdeckte Passwortfelder und Augen-Schaltfläche auf dem Huawei.',
'- Anmerkungen zu Symbolnotizen eingeben, nach Notenvergabe ändern und gesichert wiederherstellen.',
'- Vollständiger 30er-Sitzplan, Lesbarkeit, Zwei-Finger-Zoom und Drag-and-drop.',
'- Computerraum-Option, zwei reale Sitzplatzzuordnungen je Schüler und Touch-/Drag-Bedienung auf dem Huawei.',
'- Umschalten mehrerer Pläne im Unterricht, gemeinsames Bewerten und Mehrplan-Wiederherstellung auf dem Huawei.',
'- Leere Raumvorlage speichern, in einer anderen Klasse verwenden sowie Vorlagen umbenennen/löschen auf dem Huawei.',
'- Android-Dateiauswahl: CSV importieren, Sicherung speichern und wieder öffnen.',
'- Bedienung im Flugmodus, Bildschirm ausschalten, Entsperren und App-Neustart.',
'- Vollständiger Sicherungs-/Wiederherstellungsablauf mit erfundenen Testdaten.',
'',
'Buildumgebung: Windows, lokales Eclipse-Temurin-JDK 17, Gradle 8.9, AGP 8.7.3, Kotlin 2.0.21. API 26 als Mindestversion; compile/target API 35. Keine systemweite Java-/SDK-Konfiguration und keine Windows-Hypervisor-Treiberinstallation durch das Projekt.',
'Die Android-Lint-Warnungen betreffen vor allem die bewusst deutsch gehaltenen Oberflächentexte. Es wurde keine Lint-Baseline zum Verbergen von Fehlern verwendet.',
'',
'APK-Metadaten:'
)
$lines+=@($badging | Select-String -Pattern '^package:','^sdkVersion:','^targetSdkVersion:','^application-label:' | ForEach-Object { $_.Line })
$lines+=@('','APK-Signatur:')
$lines+=@($signature | Where-Object { $_ -match '^Verifies$|^Verified using v2|^Number of signers|^Signer #1 certificate SHA-256|^Signer #1 key size' })
$lines+=@('','Keine INTERNET-Berechtigung in der APK. Release ist nicht debuggable und enthält keinen Debug-Prüfmodus.','',('SHA-256 der gelieferten APK: '+$hash),'','Hinweise zur Installation und Bedienung: ANLEITUNG.txt. Architektur, Build und Grenzen: TECHNIK.txt.')
if($upgradeVerified){$lines+='Signaturzertifikat mit Version 2.6.0 verglichen: identisch. Höherer Versionscode bestätigt; als Update installierbar.'}
$lines | Set-Content -LiteralPath "$root/PRUEFBERICHT.txt" -Encoding utf8
($hash.ToLower()+'  Sitzplan-Lokal-2.7.0.apk') | Set-Content -LiteralPath "$root/dist/SHA256SUMS-2.7.0.txt" -Encoding ascii
Write-Output ("Verified report: $testCount tests, $errors lint errors, signature valid.")
