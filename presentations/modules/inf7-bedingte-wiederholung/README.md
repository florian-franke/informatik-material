# Einführung: Bedingte Wiederholung · Informatik 7

Auf die Ankündigung folgen sieben Folien mit wenig Text, Spielfeldern und
ständig sichtbaren Blockpaletten. Die Aufgabe erscheint sofort, Weiter zeigt die vollständige
Lösung, der nächste Klick die folgende Aufgabe. Zurück, Tastatur und
Referentenansicht durchlaufen dieselben Zustände.

1. Ankündigung des schriftlichen Leistungsnachweises am 11.12.2026.
2. Rückblick: markierte Felder mit einer festen Wiederholung und Bedingung färben.
3. "Murmel ablegen": zwei Originalfälle benötigen unterschiedliche Schrittzahlen.
4. Originalbaustein "wiederhole bis" und entsprechendes Struktogramm, mit Heftnotiz.
5. Prüfung vor dem ersten Durchlauf: Bereits auf dem Loch ergibt null Schritte.
6. Algorithmus für beide Originalfälle: ein Schritt nach rechts, Murmel aufheben,
   bis zum Loch gehen und ablegen.
7. Zusätzliche Aufgabe: In beiden Fällen startet der Roboter ganz links.
   Die bisherige Lösung mit zwei bedingten Wiederholungen sucht zuerst die Murmel.
8. Arbeitsauftrag "Murmel ablegen", anschließend 3- und 4-Sterne-Version,
   Hauptlink `bycs.link/Inf7`; Weiter ergänzt `bycs.link/Inf7-Wdh4`.

Die Schleifenrahmen sind durchgehend grün, ihre Anweisungen weiß. Der leere
Zweig beim Rückblick enthält eine durchgezogene Diagonale.
Eingeführt wird zunächst „bis“. „Solange“ und „nicht“ bleiben entsprechend
der vollständigen Originalpalette sichtbar, ohne ein zusätzliches neues
Thema aufzumachen.

## Material und fachliche Prüfung

Grundlage ist `algorithmik.tex`, Abschnitt 2.3, Arbeitsauftrag 5 a,
unter `inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/`.
Unverändert übernommen: `contentn/jwinf27.PNG`, `contentn/jwinf27a.PNG`
und `content/bedwdh.png`; beim Rückblick `contentn/jwinf11.PNG`.
Konzeption des Arbeitshefts: Dr. Wolfgang Pfeffer; Überarbeitung:
Patrick Löffler. Lizenz laut Arbeitsheft: CC BY-SA; Fremdbilder stehen
unter ihren jeweils angegebenen Lizenzen.

Die öffentliche Seite <https://jwinf.de/contest/public/491/arbeitsheft> war
am 16.10.2026 über das Web-Werkzeug nicht erreichbar. Aufgaben, Blöcke
und Testfälle wurden mit dem lokalen Arbeitsheft abgeglichen.

Spalten ab 0, Bewegung auf einer Zeile mit 13 Feldern:

- Fall A: Start 0, Murmel 1, Loch 9. Ab Murmel acht Schritte, insgesamt neun.
- Fall B: Start 2, Murmel 3, Loch 8. Ab Murmel fünf Schritte, insgesamt sechs.

Auf Folie 6 steht der Roboter in beiden Originalfällen direkt vor der Murmel.
Ein einzelner Schritt nach rechts genügt, anschließend hebt er die Murmel auf.
Auf Folie 7 steht er in beiden Fällen in Spalte 0. Murmel und Loch behalten
ihre Positionen. Fall A benötigt einen Schritt zur Murmel, Fall B drei.
Die Spielfelder sind hier als editierbare HTML-Diagramme mit den Originalsprites
dargestellt. Das gemeinsame Programm prüft zunächst „auf Murmel“, geht bis
dorthin, hebt die Murmel auf, geht bis zum Loch und legt sie ab.
Vor jedem Schleifendurchlauf wird
die Abbruchbedingung geprüft. Ist sie bereits wahr, erfolgen null Durchläufe.
Das einzelne Lochfeld auf Folie 5 ist eine didaktische Vereinfachung;
der Pfeil zeigt den aktuellen Standort des Roboters.

## Dateien

- Präsentation: `inf7/Wiederholungspräsentationen/Inf7-Lernmodul-5-Bedingte-Wiederholung.html`
- Zweiseitiges Arbeitsheft: `output/pdf/inf7-arbeitsheft-bedingte-wiederholung.pdf`
- Frühere Kurzfassung nur zu 4 a/b: `output/pdf/inf7-arbeitsheft-bedingte-anweisung-ab.pdf`

Das neue Arbeitsheft übernimmt unverändert die Originalseiten 18 und 19:
Einführung und Arbeitsauftrag 5 a „Murmel ablegen“, einschließlich der
Schreibflächen und Sternvarianten. Es endet vor 5 b „Solange / Bis: Schatz“.
Die frühere Kurzfassung enthält kein Kapitel zur bedingten Wiederholung.

Erzeugen:

```powershell
node presentations/scripts/build-inf7-bedingte-wiederholung.mjs
python presentations/scripts/build-inf7-arbeitsheft-bedingte-wiederholung.py
```

Die HTML-Datei ist offline nutzbar und enthält alle Bilder. Die Darstellung
verwendet die vorherige Inf7-Präsentation als Vorlage und deren Navigation
und Referentenansicht. Der gemeinsame Struktogrammrenderer unterstützt
nun zusätzlich `{ "until": "auf Loch", "body": ["gehe nach rechts"] }`.

Die letzte Folie enthält den bereitgestellten Screenshot
`assets/jwinf-bedingte-wiederholung-aufgaben.png` unverändert und eingebettet.
Zu „Murmel ablegen“ kommen „Viele Murmeln“, „Finde den Schatz“ und „Finde das Ziel“.
Zuerst bearbeiten alle die 2-Sterne-Versionen. Die 3- und 4-Sterne-Versionen
stehen unter „Für die Schnellen“. Der Zusatzlink `bycs.link/Inf7-Wdh4`
erscheint weiterhin beim nächsten Weiter-Klick.

Prüfen (Browserlaufzeit über die bekannten Umgebungsvariablen setzen):

```powershell
node presentations/scripts/test-inf7-bedingte-wiederholung.mjs
```
