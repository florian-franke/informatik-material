# Wiederholung mit fester Anzahl – Informatik 7

Zu Beginn führt die Aufgabe „Fahne erreichen“ (`contentn/jwinf1.PNG`)
ein Struktogramm mit einer reinen Sequenz ein: rechts, oben, rechts.
Danach folgen vier Grundaufgaben aus dem lokalen Algorithmik-Arbeitsheft:
Muster malen, Murmeln, Mehr Wiederholungen (Fische) und Zick-Zack. Grundlage sind
`algorithmik.tex` und die Bilder `contentn/jwinf5.PNG`, `jwinf8.PNG`,
`jwinf17.PNG` und `jwinf20.PNG` unter
`inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/`.
Anschließend führen drei Folien anhand der Aufgabe „Bedingte Anweisung“
(`contentn/jwinf11.PNG`) und des Falls-Bausteins
(`content/bedingteAnweisung.png`) in die einseitige bedingte Anweisung ein.
Das Struktogramm zeigt die Bedingung im geteilten Kopf sowie die Zweige
„wahr“ und „falsch“. Der leere Zweig ist mit ∅ gekennzeichnet.
Die neunte und letzte Folie enthält `bycs.link/Inf7` und darunter den
Arbeitsauftrag, „Bedingte Anweisung“, „Labyrinth“, „Fischen“ und „Haus malen“
nacheinander zu bearbeiten. Weiter blendet
„Für die Schnellen: bycs.link/Inf7-Wdh3.“ ein. Beide Links sind anklickbar.
Die öffentlich verlinkte JwInf-Seite war beim Erstellen über das Web-Werkzeug
nicht abrufbar; die konkreten Aufgaben wurden anhand des lokalen Arbeitshefts
ausgewählt und gelöst.

Die selbstständige HTML-Datei liegt unter
`inf7/Wiederholungspräsentationen/Inf7-Lernmodul-3-Wiederholung-mit-fester-Anzahl.html`.
Sie enthält eingebettete Aufgabenbilder und editierbare HTML-Struktogramme.
Ein Weiter-Klick zeigt die vollständige Lösung; der nächste öffnet die nächste
Aufgabe. Zurück und Referentenansicht verwenden dieselbe Klickfolge.

## Fachliche Prüfung

Koordinaten werden ab 0 gezählt (Spalte, Zeile).

- Murmeln: Start (1,1), Murmel (2,1), Loch (12,1). Nach dem Aufheben
  sind zehn Bewegungen nach rechts nötig.
- Muster: Start (0,1), Zielfelder (1,1) bis (9,1). Je Durchlauf erst bewegen,
  dann färben.
- Fische: Start (0,1), Fische in Spalten 1,4,7,10; Inseln in 2,5,8,11.
  Jeder Durchlauf bewegt drei Felder nach rechts. Der letzte Schritt endet auf
  dem freien Feld (12,1), nachdem der letzte Fisch abgeliefert wurde.
- Zick-Zack: Start (1,2), Fahne (13,2). Drei Durchläufe bewegen je vier
  Spalten weiter. Die zwei mittleren Schritte erfolgen auf der oberen Spur.
  Die innere Wiederholung ist eine mögliche Verkürzung dieser beiden Schritte.
- Bedingte Anweisung: Start (0,1), 16 Spalten. Markierungen in den Spalten
  3,6,7,8,11,12,14. In 15 Durchläufen erst nach rechts gehen, dann das Feld
  prüfen. Die Bedingung ist siebenmal wahr und achtmal falsch; ausschließlich
  die sieben Zielfelder werden gefärbt.

Erzeugen:

`node presentations/scripts/build-html-presentation.mjs presentations/modules/inf7-wiederholung-feste-anzahl/presentation.json`
