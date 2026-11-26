# Cyberangriffe im Alltag · November 2026

Sieben kurze Nachrichtenfolien zu Kühlanlagen in Frankreich und Deutschland,
zur Stadt Eichstätt und zu den Universitäten Leipzig und Tübingen. Der
Nachrichtenzeitraum ist 4.–10. November 2026, der Recherchestand 11. November.
Angriffsdatum und Meldedatum werden getrennt ausgewiesen.

Ausgabe: [Cyberangriffe-November-2026.html](../../../Cyberangriffe-November-2026.html).
Die Datei enthält alle Grafiken, Formatierungen und Steuerungsfunktionen und
funktioniert offline. Die verlinkten Nachrichtenartikel benötigen Internet.

Neu erzeugen, vom Repository-Wurzelordner:

```powershell
node presentations/modules/cyberangriffe-2026-11/build.mjs
```

Der Generator überschreibt ausschließlich seine eigene HTML-Ausgabe.
Quellen, Folientexte, schematische SVG-Grafiken und Moderationsnotizen stehen
im Generator. Nachrichtenüberschriften sind kurze verlinkte Zitate, keine
nachgebauten Zeitungsscreenshots. Die Quellenübersicht ist über „Quellen“ erreichbar.

Bedienung: Pfeile, Leertaste, Bild auf/ab, Pos1/Ende oder die Schaltflächen.
F aktiviert Vollbild, N öffnet Notizen, P die synchronisierte Referentenansicht
mit aktueller und nächster Folie. Über die Browser-Druckfunktion lassen sich alle
sieben Folien statisch drucken.

Geprüft mit Edge/Playwright: alle Folien auf Überschneidungen, Vorwärts- und
Rückwärtsnavigation, Folienauswahl, Quellen- und Notizdialog, Synchronisierung
der Referentenansicht, Skalierung und Druckansicht. Sichtprüfung sämtlicher
Folien anhand einer Kontaktübersicht. Prüfartefakte liegen lokal unter
`tmp/cyberangriffe-check/`.
