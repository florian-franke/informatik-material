# Einführung: Der Verbund (Informatik 10)

Die 14 Folien führen die Join-Bedingungen mit den Originaldaten aus Lernmodul
Aufgabe 7 ein. Die Begriffe Primärschlüssel und Fremdschlüssel werden erklärt.
Die Zeile `(3, 1)` wird zunächst von Hand als „Try gehört zu Good Oldies“
gelesen. Erst danach folgen die beiden Schlüsselvergleiche, die Auswahl aus
dem Kreuzprodukt mit 32, 8 und 4 Zeilen sowie die vollständige SQL-Anfrage.
Ein falsches Beispiel macht den Unterschied zwischen AND und OR sichtbar.

Die markierten Schlüsselspalten tragen vollständige Rollenbeschriftungen.
Blau kennzeichnet Song-Nummern, Gelb Playlist-Nummern. Die Spaltenverbinder
und hervorgehobenen Werte erscheinen schrittweise. In den Ergebnistabellen
stehen bewusst Ausschnitte, deren Umfang angegeben ist. Song zeigt in den
Ausgangstabellen nur `id` und `titel`; `SELECT *` zeigt im Lernmodul auch
`genre` und `interpret`.

## Nutzung

Die eigenständige HTML-Datei liegt unter
`inf10/1-Datenbanken/7-Verbund/einfuehrungs-praesentation.html` und funktioniert
offline. Der Schlusslink führt zur vorhandenen Kursübersicht und Aufgabe 7.

- Weiter: Pfeil rechts, Bild ab oder Leertaste.
- Zurück: Pfeil links oder Bild auf. Auch Einblendungen werden zurückgenommen.
- Pos1 / Ende: Anfang beziehungsweise letzter vollständiger Folienstand.
- Referentenansicht: Aktuelle Folie, Vorschau auf den nächsten Klick und
  Gesprächsimpulse mit erwarteten Antworten. Beide Fenster sind synchron.

Die Präsentation enthält 44 Folienzustände und keine Lehrercodes. Die
Druckansicht zeigt den vollständigen Stand jeder Folie.

## Bearbeiten und bauen

Texte, Tabellen, Markierungen und Klickschritte stehen in `presentation.json`.
Die Quellen sind dort unter `sources` aufgeführt. Der eigene Generator lässt
die gemeinsame Wiederholungspräsentation unverändert.

```powershell
node presentations/scripts/build-verbund-einfuehrung.mjs
# Nach Änderungen die vorhandene Einführung gezielt neu erzeugen:
node presentations/scripts/build-verbund-einfuehrung.mjs --overwrite
```

Der Browser- und SQL-Test verwendet die gebündelte Node-Laufzeit mit
Playwright und eine Chrome-/Chromium-Installation. Die beiden Pfade werden
über `CODEX_PRESENTATION_NODE_MODULES` und `CODEX_BROWSER_EXECUTABLE` gesetzt:

```powershell
node presentations/scripts/test-verbund-einfuehrung.mjs
```

Er prüft die Originaldaten, die SQL-Ergebnisse, alle Einblendschritte,
Textüberläufe, Überschneidungen, die Rückwärtsnavigation, direkte Folienlinks
und die Synchronisation einschließlich Markierungen in der Referentenansicht.
