# Wiederholung: Objektorientierung, Inf11 Lernmodul 6.0

Fünf Aufgaben nach der ausdrücklich gewünschten Ergänzung einer Umkehraufgabe:

1. Die Wirkung von `petersHund.setzeAlter(6);` auf zwei Hunde-Objekte beschreiben.
2. Bestandteile eines Methodenkopfs und Methodenaufrufs fachlich zuordnen.
3. Fachbegriffen die Codebestandteile von `gibAlter()` zuordnen (neu).
4. Die Rückgabe eines Getters von einer Konsolenausgabe unterscheiden (bisher 3).
5. Einen Methodenaufruf mit zwei Argumenten und einen ohne Argumente ergänzen (bisher 4).

Jede Aufgabe ist sofort sichtbar. Die Objektkarten haben abgerundete Ecken.
Die Lösungen erscheinen auf ausdrücklichen Nutzerwunsch schrittweise:

- Folie 1: ein Lösungsklick für Objektkarten und Stichpunkte.
- Folie 2: sechs Lösungsklicks, jeweils eine Tabellenzeile.
- Folie 3: fünf Lösungsklicks, jeweils eine Tabellenzeile in umgekehrter Zuordnung.
- Folie 4: drei Lösungsklicks für Getter-Erklärung, Ausgabe-Erklärung und Ausgabebeispiel.
- Folie 5: zwei Lösungsklicks, jeweils eine Codezeile mit passender Erläuterung.

Der nächste Klick öffnet jeweils die folgende Aufgabe. Insgesamt sind es 22
Zustände. Zurück, Tastatur, gespeicherte Hash-Zustände und Referentenansicht
verwenden die vorhandene Navigation. Die fertige HTML-Datei funktioniert
offline und enthält alle benötigten Styles und Skripte.

## Fachliche Quellen

Abgleich am 26.10.2026 mit dem benachbarten Repository `../unterricht`:

- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe6-0.html`
- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/perzeptron/ui/task6-0.mjs`
- `faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/sicherungsblatt-aufgabe-6-0-loesungen.tex`

Die Hunde-Namen, Objektvariablen, Anfangswerte und Methodendeklarationen
entsprechen dem Original. Auf Folie 1 ändert sich nur Wufftis Alter von 5
auf 6. Die beiden Methodenrümpfe auf Folie 4 stammen aus `Hund.java`; nur
der Zeilenumbruch im Ausgabeausdruck wurde angepasst. Folie 5 ist unabhängig
von vorherigen Zuständen: `setzeDaten` setzt Alter und Name neu.

`gibAlter()` gibt einen Wert zurück und druckt ihn nicht selbst.
`zeigeDaten()` enthält `println(...)`, obwohl sein Rückgabetyp `void` ist.
Die Präsentation verwendet die `println`-Schreibweise der Online-IDE.
Sie unterstellt den Settern keine zusätzliche Prüfung von Attributwerten.

## Wiederverwendung und Erstellen

`presentation.json` enthält die bearbeitbaren Inhalte. Der lokale Builder
rendert die Darstellungen und liest `reference.css` und `navigation.html`
direkt aus `presentations/modules/inf11-aufgabe-5-2-perzeptron-genauer/`.
Diese Dateien übernehmen Gestaltung und Navigation aus Inf11 5.1/5.2.
Gemeinsame Generatoren und bestehende Präsentationen werden nicht verändert.

Vom Repository-Wurzelordner:

```powershell
node presentations/scripts/build-inf11-objektorientierung.mjs --overwrite
```

Ausgabe:
`inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen/Inf11-Lernmodul-6-0-Objektorientierung.html`

## Prüfen

Die Laufzeitpfade aus der verfügbaren Umgebung einsetzen:

```powershell
$env:CODEX_PRESENTATION_NODE_MODULES = '<Paketordner mit Playwright>'
$env:CODEX_BROWSER_EXECUTABLE = '<Chromium- oder Edge-Datei>'
node presentations/scripts/test-inf11-objektorientierung.mjs
```

Der Test gleicht Methodenrümpfe, Deklarationen und Aufrufe mit den Quellen ab.
Er prüft die fünf Fragen und 22 Zustände, verborgene Lösungen, schrittweises
Aufdecken einzelner Tabellen- und Codezeilen, abgerundete Karten, vollständige
Vorwärts- und Rückwärtsnavigation, deaktivierte Randnavigation, Tastatur,
Hash-Wiederherstellung, beide Referentenvorschauen und die Steuerung aus der
Referentenansicht. Alle Zustände werden bei 1280 × 720, 1024 × 768 und
1920 × 1080 auf Überläufe und Überlappungen geprüft. Die Browsertests laufen
offline und kontrollieren, dass keine HTTP-Anfragen entstehen.

Screenshots aller 22 Ansichten, Referenzbilder und der Prüfbericht liegen
ausschließlich unter `tmp/inf11-objektorientierung-check/`. Die endgültigen
Ansichten wurden zusätzlich visuell auf Lesbarkeit und Vorlagentreue geprüft.
