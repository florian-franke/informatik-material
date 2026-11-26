# Bedingte Anweisung · Informatik 7

Die Präsentation enthält fünf Wiederholungsaufgaben und eine Abschlussfolie.
Die Aufgabenbilder und die jeweils vollständige Blockpalette bleiben bei der
Lösungseinblendung sichtbar. Ein Weiter-Klick zeigt das gesamte Struktogramm,
der nächste öffnet die folgende Aufgabe. Zurück, Tastatur und Referentenansicht
verwenden dieselben Zustände. Die Abschlussfolie zeigt sofort den Hauptlink
`bycs.link/Inf7` und **Aufgaben zu bedingter Anweisung**. Weiter ergänzt
`Für die Schnellen: bycs.link/Inf7-Wdh3`. Die Nummer 3 ist ausdrücklich vorgegeben;
die fortlaufende Nummer im Inf7-Manifest wurde daher nicht erhöht.

## Quellen und Anpassungen

Grundlage: lokales `algorithmik.tex`, Abschnitt 2.2 / Arbeitsauftrag 4,
und Originalbilder `contentn/jwinf11.PNG`, `jwinf14.PNG`, `jwinf23.PNG` aus
`inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/`.
Das Arbeitsheft nennt Dr. Wolfgang Pfeffer für die Konzeption,
Patrick Löffler für die Überarbeitung und CC BY-SA als Lizenz.
Die Bilder sind unverändert übernommen. Die ersten zwei Szenarien sind
didaktische Vereinfachungen mit nur einem betrachteten Feld. Die Symbole
werden durch CSS-Ausschnitte der Originalbilder dargestellt; sie sind keine
Screenshots zusätzlicher Originalaufgaben. Die jeweils reduzierte Blockpalette
gehört zu diesen Vereinfachungen. Aufgabe 3 enthält einen absichtlichen Fehler:
eine innere Wiederholung statt einer Bedingung.

In den beiden vereinfachten Szenarien zeigt ein Pfeil vom Roboter auf das
deutlich rechteckig eingegrenzte aktuelle Feld. Leere Zweige enthalten eine
durchgezogene Diagonale. Bei der Fehlersuche bleibt der Vorschlag an seiner
Position: Weiter streicht die fehlerhaften Blöcke durch und zeigt rechts
daneben die grün umrandete Korrektur.

Die öffentliche Quellseite
<https://jwinf.de/contest/public/491/arbeitsheft> war beim Erstellen am
16.10.2026 über das Web-Werkzeug nicht erreichbar. Konkrete Aufgaben und
Blöcke wurden deshalb mit dem lokalen Arbeitsheft abgeglichen.

Koordinaten ab 0, jeweils (Spalte, Zeile):

- Färben: Start (0,1), 16 Spalten, Zielmarkierungen 3,6,7,8,11,12,14.
  15-mal rechts gehen, danach jeweils die Markierung prüfen.
- Labyrinth: 19 × 9 Felder, Start (1,7), Fahne (17,1). 16 Durchläufe:
  Bei Hindernis rechts nach oben gehen, anschließend nach rechts gehen.
  Das führt zu sechs Schritten nach oben und 16 Schritten nach rechts.
- Fischen: 18 × 3 Felder, Start (0,1). Fische in Spalten 1,4,9,13,15;
  Inseln in 3,7,10,14,16. In 17 Durchläufen zuerst rechts gehen, danach
  auf Fisch und auf Insel prüfen. Jeder Fisch wird vor dem nächsten Fang
  abgeliefert; die Tragfähigkeit beträgt höchstens eins.

## Ausgabe und Erzeugen

- HTML: `inf7/Wiederholungspräsentationen/Inf7-Lernmodul-4-Bedingte-Anweisung.html`
- Arbeitsheft (nur 4 a/b): `output/pdf/inf7-arbeitsheft-bedingte-anweisung-ab.pdf`

```powershell
node presentations/scripts/build-inf7-bedingte-anweisung.mjs
```

Der Build übernimmt die vorhandene Inf7-HTML-Vorlage und deren Navigation
und Referentenansicht. Struktogramme verwenden den bestehenden gemeinsamen
Renderer. Inhalte, Lösungen und Paletten stehen in `presentation.json`,
das Layout in `styles.css`. Bilder sind in die HTML-Datei eingebettet.

Das dreiseitige Arbeitsheft enthält die Einführung und Arbeitsauftrag 4 a und b
mit Sternvarianten und Schreibflächen aus den Originalseiten 13–15 von
`inf7/Algorithmik-Arbeitsheft-V2.pdf`. Auf der letzten Seite ist Aufgabe c
einschließlich Bild und Schreibfläche entfernt; der Inhalt endet nach b.
Die Originalseitenzahlen bleiben erhalten. Die ersten beiden Seiten sind
unverändert übernommen. Erzeugen:

```powershell
python presentations/scripts/build-inf7-arbeitsheft-bedingte-anweisung.py
```
