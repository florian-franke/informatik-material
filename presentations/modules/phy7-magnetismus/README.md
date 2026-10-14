# Wiederholung: Experimentierzirkel Magnetismus (Physik 7)

Fünf Operatorenfragen zu den vier Pflichtstationen und der Zusatzstation des
Experimentierzirkels. Die fünfte Frage ist als Zusatzfrage gekennzeichnet.
Die Aufgaben wiederholen Stärke an den Polen, Wirkung auf Abstand,
Anziehung und Abstoßung, magnetisch anziehbare Materialien sowie das
Zusammenfügen zweier Stabmagnete. Jede Lösung erscheint vollständig beim
ersten Weiter-Klick; der nächste Klick öffnet die nächste Aufgabe.

Quellen sind die beiden in `sourceMaterials` aufgeführten DOCX-Dateien.
Es werden keine konkreten Messwerte oder individuellen Schülerergebnisse
vorgegeben. Bei Station 4 dienen Kupfer und Aluminium als Gegenbeispiele
zur Verallgemeinerung „Alle Metalle“. Bei Schlüsseln und Wäscheklammern
hängt die Beobachtung vom tatsächlichen Material bzw. Bauteil ab.

Die Gestaltung und Navigation folgen den vorhandenen Wiederholungen und
den Manifesten im Wurzelordner und unter `presentations/`.
Die eigenständige HTML-Datei liegt direkt beim Experimentiermaterial.
Sie benötigt keine Netzwerkverbindung und enthält eine Referentenansicht.

Erzeugen aus dem Repository-Wurzelordner:

```powershell
node presentations/scripts/build-html-presentation.mjs presentations/modules/phy7-magnetismus/presentation.json
```

Der Generator überschreibt bestehende Dateien nicht. Für eine überarbeitete
Ausgabe zunächst einen separaten Ausgabepfad als drittes Argument angeben.
