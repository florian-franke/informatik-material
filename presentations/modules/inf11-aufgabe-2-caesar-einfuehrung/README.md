# Inf11 Aufgabe 2 – Einführung „Cäsar-Verschlüsselung programmieren“

Einführungspräsentation für den Start in Aufgabe 2 (Java, Online-IDE). Die Lehrkraft
zeigt sie, bevor die Klasse `aufgabe2.html` öffnet. Neun Folien, Klickzahlen
3 / 4 / 4 / 4 / 5 / 4 / 8 / 3 / 3, insgesamt 47 Navigationszustände. Fertige,
offline nutzbare Datei:
`inf11/2-Codierung/Cäsar-Programmierung/einfuehrungs-praesentation.html`.

## Quellen und Aufbau

- Auftrag: `aufgabe2-einfuehrungspraesentation-prompt.md` im Repository `unterricht`
  (`faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/`).
- Grundlayout, Navigation, Referentenansicht und Foliensteuerung übernimmt
  `build.mjs` aus der Wiederholung Teil 1 (wie Teil 2, 3a und 4). Ersetzt werden die
  Brute-Force-Synchronisation (allgemeines `SYNC[folien-id]`), die Vorschau in der
  Referentenansicht und der Tastatur-Handler: Liegt der Fokus in der Scheibe
  (`.disc-ui`), blättern Leertaste, Enter und Pfeiltasten nicht weiter; Bild ab/auf
  und die Navigationsknöpfe funktionieren weiter.
- `scheibe.js`: Cäsar-Scheibe nach `caesar/caesar-scheibe.mjs` und `caesar-logik.mjs`
  des Moduls, eingebettet statt importiert. Position 0 oben, im Uhrzeigersinn, außen
  Klartext, innen Geheimtext, Positionszahlen außen. Bedienung: − und +, Ziehen am
  inneren Ring (Pointer-Events, rastet ein), Pfeiltasten auf dem Ring (`role="slider"`),
  Außenbuchstaben als Knöpfe (Klick/Enter/Leertaste, Pfeiltasten wechseln den Fokus);
  darunter die Rechnung Position + Schlüssel. Zustand in `data-`Attributen, damit die
  Referentenansicht ihn beim Klonen statisch zeigt.
- `folien.js`: Zustände der Folien 1–3, 6 und 7. Jeder Weiter-Klick ist ein Zustand;
  frisch aufgedeckte Schritte spielen einen kurzen Übergang (höchstens 0,7 s, kein
  Timer, keine Schleife); bei `prefers-reduced-motion` sofort der Endzustand.
- `qr.mjs`: kleiner QR-Encoder (Byte-Modus, Level M), weil im Repository kein
  QR-Werkzeug liegt. Der QR-Code steht als SVG-`data:`-URI in der Datei.

| Folie | Titel | Klicks | Inhalt |
|---|---|---|---|
| 1 | Wiederholung: Cäsar-Scheibe | 3 | hallo mit Schlüssel 3 → kdoor (interaktive Scheibe) |
| 2 | Wiederholung: Über z hinaus | 4 | w + 6: 22 + 6 = 28 → nach 25 weiter bei 0 → c |
| 3 | Wiederholung: Entschlüsseln | 4 | kdoor → hallo; 3 zurück = 23 vorwärts |
| 4 | Projekt: Die Klasse Caesar | 4 | Code-Landkarte, bekommt/gibt zurück, ✎ Lücke 1–3 |
| 5 | Projekt: Der Startcode | 5 | Caesar.java zeichengleich aus Reiter 7, Markierungen ①–④ und ✎ |
| 6 | Lücke 1: shift | 4 | y → 24 → 1 → b an der Mini-Scheibe; Werkzeuge |
| 7 | Lücke 2: verschluesseln | 8 | "guten tag!" → "jxwhq wdj!" Zeichen für Zeichen; Werkzeuge |
| 8 | Lücke 3: entschluesseln | 3 | gleicher Aufbau, 26 − Schlüssel vorwärts |
| 9 | Los geht's | 3 | Fahrplan Reiter 1–8, drei Stolpersteine, Link und QR-Code |

Grün mit ✎ bedeutet „hier ergänzt du“ wie auf dem Sicherungsblatt (`green!18` ≈
`#dee7e3` mit grünem Balken). Die Präsentation zeigt keine der zu ergänzenden
Java-Zeilen; `build.mjs` bricht ab, falls eine davon im Text auftaucht, und rechnet
alle Beispiele nach.

## Bauen und prüfen

```powershell
node presentations/modules/inf11-aufgabe-2-caesar-einfuehrung/build.mjs
```

Geprüft (13.12.2026): alle 47 Zustände bei 1280 × 720 ohne Überlauf, vor und zurück
über alle Foliengrenzen, Hash-Adressen, Referentenvorschau für alle Zustände,
Scheibe per Maus, Touch-Pointer und Tastatur, Fokus in der Scheibe blättert nicht
weiter, reduzierte Bewegung ohne Übergänge, keine Konsolenfehler. Startcode
zeichengleich mit `aufgabe2.html`; Beispiele mit `caesar-logik.mjs` gegengerechnet.
QR-Code mit einem eigenen Prüf-Decoder gelesen (Formatinfo gegen die Normtabelle,
Reed-Solomon-Syndrome null, Byte-Modus): codiert genau die verlinkte Adresse. Ein
Test mit einer Handy-Kamera steht noch aus.
