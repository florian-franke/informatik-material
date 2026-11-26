# Manifest: Stundenpräsentationen für Informatik 7

Dieses Manifest gilt für weitere HTML-Präsentationen in Informatik 7. Jede
Stundenpräsentation verbindet die Wiederholung des vorherigen Themengebiets
mit der Einführung in das neue Themengebiet und einem anschließenden
Arbeitsauftrag im Jugendwettbewerb Informatik.

Ergänzend gelten das
[Manifest für Wiederholungspräsentationen](../manifest-wiederholungs-praesentationen.md)
und die technischen Angaben im
[Manifest für Modulpräsentationen](../presentations/MANIFEST-PRAESENTATION.md).

## Verbindlicher Stundenaufbau

### 1. Vorheriges Themengebiet wiederholen

Ausgewählte Aufgaben aus dem zuvor behandelten Themengebiet zeigen. Grundlage
sind das lokale JwInf-Arbeitsheft und die entsprechenden Aufgaben auf
[JwInf](https://jwinf.de/contest/public/491/arbeitsheft). Die Auswahl soll die
wesentlichen Befehle und Kontrollstrukturen des vorherigen Themengebiets
aufgreifen.

Die Aufgabe mit allen nötigen Angaben und gegebenenfalls einem Aufgabenbild
ist sofort sichtbar. Ein Klick auf **Weiter** zeigt die vollständige Lösung.
Bei Algorithmik-Aufgaben erscheint die Lösung als Struktogramm. Der nächste
Weiter-Klick öffnet die nächste Aufgabe ohne Lösung. **Zurück** durchläuft
dieselben Zustände in umgekehrter Reihenfolge.

### 2. Neues Themengebiet einführen

Eine passende Beispielaufgabe aus dem Arbeitsheft verwenden, an der die
Notwendigkeit des neuen Befehls oder der neuen Kontrollstruktur sichtbar wird.
Zuerst die Aufgabe oder das Problem zeigen, anschließend das neue Prinzip
erklären und auf das Beispiel anwenden.

Die Darstellung des neuen Prinzips als **Struktogramm** ausdrücklich einführen.
Neue Bestandteile, etwa eine Bedingung und ihre Zweige, verständlich benennen.
Danach den vollständigen Beispielalgorithmus zeigen. Erläuterungen und
Lösungen können mit Weiter eingeblendet werden; die Beispielaufgabe bleibt
dabei sichtbar, wenn sie zum Verständnis gebraucht wird.

### 3. Arbeitsauftrag auf der letzten Folie

Die letzte Folie zeigt sofort:

- den Titel **Jugendwettbewerb Informatik**,
- den allgemeinen, anklickbaren Kurzlink **bycs.link/Inf7** mit dem Linkziel
  `https://bycs.link/Inf7`,
- eine konkrete Anweisung, **welche Aufgaben zum neuen Themengebiet in
  welcher Reihenfolge bearbeitet werden sollen**.

Die Aufgaben mit ihren tatsächlichen Namen angeben. Bei einer zusammenhängenden
Aufgabenfolge die erste und letzte Aufgabe nennen; bei einer Auswahl die
einzelnen Aufgaben aufführen. Gewünschte Sterne-Versionen nennen, wenn der
Arbeitsauftrag darauf beschränkt ist.

Ein weiterer Klick auf **Weiter** ergänzt auf derselben Folie:

> Für die Schnellen: bycs.link/Inf7-WdhX.

Der Zusatzlink ist anklickbar und führt zu `https://bycs.link/Inf7-WdhX`, wobei
`X` durch die aktuelle fortlaufende Nummer des Zusatzlinks ersetzt wird. Hauptlink
und Arbeitsauftrag bleiben sichtbar. Zurück blendet den Zusatzhinweis wieder
aus. Es gibt keinen gesonderten Button zum Anzeigen dieses Hinweises.

## Fortlaufende Nummer der Zusatzlinks

Die Zahl in `bycs.link/Inf7-WdhX` wird **für jede neue Unterrichtsstunde um 1
erhöht**. Nach `Inf7-Wdh3` folgt `Inf7-Wdh4`, anschließend `Inf7-Wdh5` usw.
Eine Überarbeitung oder erneute Erzeugung der Präsentation derselben Stunde
behält deren Nummer.

**Aktueller Stand:**

| Angabe | Nummer |
| --- | --- |
| Zuletzt verwendeter Zusatzlink | `bycs.link/Inf7-Wdh4` |
| Zusatzlink für die nächste neue Stunde | `bycs.link/Inf7-Wdh5` |

Der bisherige Stand gehört zur
[Präsentation „Einführung bedingte Wiederholung“](Wiederholungspräsentationen/Inf7-Lernmodul-5-Bedingte-Wiederholung.html).

Beim Erstellen einer Präsentation für eine neue Stunde:

1. Den aktuellen Stand in diesem Manifest lesen und die nächste Nummer verwenden.
2. Diese Nummer in den sichtbaren Zusatzlink und dessen Linkziel eintragen.
3. Nach Fertigstellung die Tabelle auf die verwendete Nummer und deren Nachfolger
   aktualisieren und die zugehörige Präsentation oben verlinken.

## Muster für die letzte Folie

Sofort sichtbar:

> **Jugendwettbewerb Informatik**  
> **bycs.link/Inf7**  
> Bearbeitet die Aufgaben zu [neues Themengebiet] von „[erste Aufgabe]“ bis
> „[letzte Aufgabe]“ nacheinander.

Nach einem Weiter-Klick zusätzlich sichtbar:

> Für die Schnellen: bycs.link/Inf7-WdhX.

Die Platzhalter vor der Ausgabe durch das konkrete Themengebiet, die
Aufgabennamen und die aktuelle Nummer ersetzen.

## Ablage und Prüfung

Die fertigen HTML-Dateien liegen gemeinsam unter
`inf7/Wiederholungspräsentationen/`. Sie heißen nach dem Vorbild von Informatik 10
`Inf7-Lernmodul-<Nummer>-<Thema>.html`, zum Beispiel
`Inf7-Lernmodul-5-Bedingte-Wiederholung.html`. Neue Präsentationen erhalten die
nächste freie Lernmodulnummer; Überarbeitungen behalten ihren Dateinamen.
Die Lernmodulnummer ist unabhängig von der Nummer des Zusatzlinks.
Quelldaten und Bilder für den Generator liegen unter `presentations/`.
Bilder und Struktogramme werden in
die HTML-Datei eingebettet, sodass die Folien offline funktionieren.

Aufgaben, Schrittzahlen und Struktogramme mit dem Arbeitsheft abgleichen. Im
Browser jede neue Folie und jeden Einblendschritt auf Lesbarkeit und
vollständige Darstellung prüfen. Weiter, Zurück, Tastatur und eine vorhandene
Referentenansicht müssen dieselbe Klickfolge verwenden. Auf der letzten Folie
insbesondere den sofort sichtbaren Arbeitsauftrag, den zunächst verborgenen
Zusatzhinweis und die übereinstimmenden Linkbeschriftungen und Linkziele prüfen.
