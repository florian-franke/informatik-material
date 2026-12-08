# Informatik 10: Programmierung Aufgabe 2 – Maximum von drei Zahlen

Erklärpräsentation zu Reiter 4a des Java-Lernmoduls „Bedingte Anweisung“
(Online-IDE). Sie baut den Code zur größten von drei Zahlen Schritt für Schritt
auf. Schwerpunkt sind die geschweiften Klammern und die Lösung mit VerUNDung (`&&`); die Verschachtelung folgt als längere Alternative. Sie
zeigt die vollständige Lösung von 4a. Der Auftrag steht in [PROMPT.md](PROMPT.md).

Fachliche Quellen im benachbarten Repository `../unterricht`:
`faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/aufgabe2.html`
(Reiter 4, Musterlösung 4a) und `sicherungsblatt-aufgabe-2-loesungen.tex`
(Abschnitt 5).

## Folienfolge

1. **Die drei Bedingungen** – `a > b`, `a > c`, `b > c` als Entscheidungsweg,
   jeweils erst in Worten (7 Klicks).
2. **Das Gerüst mit if, else if und else** – Klammerpaare 1 bis 3, beide Klammern
   eines Paars erscheinen gemeinsam (10 Klicks).
3. **Beide Bedingungen mit VerUNDung (&&)** – das Gerüst aus Folie 2 wird zu
   `if (a > b && a > c)` ergänzt, danach `System.out.println(a);`, die
   Begründung für `b > c` und die Klammerkontrolle (4 Klicks).
4. **Alternative: Verschachtelung** – zuerst `if (a > b)` und `if (a > c)`, dann
   `System.out.println(a);`, danach der innere else-Teil und der Rest; am Ende
   der Vergleich mit der Kurzform mit `&&` (10 Klicks).

Insgesamt 35 Zustände (8 + 11 + 5 + 11).

Auf Folie 3 bleibt die zweite Bedingung `b > c`. Die Fassung `b > a && b > c` gibt
bei `a = 47`, `b = 47`, `c = 18` fälschlich 18 aus.

## Nutzung

Die eigenständige HTML-Datei liegt unter
`inf10/2-Programmierung/2-Bedingte-Anweisung/Inf10-Lernmodul-2-Maximum-von-drei-Zahlen.html`
und funktioniert offline. Weiter: Pfeil rechts, Bild ab oder Leertaste. Zurück:
Pfeil links oder Bild auf. `Pos1` und `Ende` springen zum Anfang und zum letzten
Zustand. Die Referentenansicht enthält Gesprächsimpulse mit erwarteten Antworten.
Die Druckansicht zeigt den Endstand jeder Folie.

## Bearbeiten und bauen

Texte, Codezeilen und Klickschritte stehen in `presentation.json`. `from` nennt
den Schritt, ab dem ein Element sichtbar ist, `until` den Schritt, ab dem es
verschwindet. Codezeilen bestehen aus `parts`; eine Klammer ist
`{ "brace": "{", "pair": 1 }`. Zeilenpositionen und Klammerlinien berechnet die
Seite je Schritt selbst. Der eigene Generator lässt die gemeinsamen Skripte
unverändert.

```powershell
node presentations/scripts/build-inf10-prog-maximum-drei-zahlen.mjs --overwrite
```

Das Prüfskript benötigt Playwright und einen Chromium-Browser über
`CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE`:

```powershell
node presentations/scripts/test-inf10-prog-maximum-drei-zahlen.mjs
```

Es liest den Code aus den sichtbaren Zuständen und prüft Klammerpaare,
Einrückung und Verbindungslinien, alle 27 Kombinationen aus 12, 18 und 47 für die
drei Codefassungen, den Abgleich mit der Musterlösung 4a, Navigation, Hash,
Animation, reduzierte Bewegung, kopierten Code, Referentenansicht und Layout bei
1280 × 720, 1024 × 768 und 1920 × 1080. Screenshots und Druck-PDF liegen unter
`tmp/inf10-prog-maximum-drei-zahlen/`.

Geprüft am 3. Dezember 2026 mit Edge: Prüfskript ohne Fehler, Sichtprüfung der
Zustände, der Animationsphasen, der Referentenansicht und der Druck-PDF.
