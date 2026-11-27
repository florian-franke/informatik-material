# Kontrollstrukturen kombinieren (Übung zur Kurzarbeit): LaTeX

- `arbeitsblatt.tex`: Arbeitsblatt (3 Seiten)
- `musterloesung.tex`: Musterlösung (2 Seiten)
- `inhalt.tex`: gemeinsame Struktogramme und Roboterwelten beider Dokumente

Gestaltung, Kopf, Struktogramm- und Weltbefehle kommen aus der gemeinsamen Vorlage
`vorlagen/latex/ab-vorlage.tex` (Regeln: `MANIFEST-ARBEITSBLAETTER.md` im Wurzelordner).

## Erzeugen

In diesem Ordner jeweils zweimal kompilieren (wegen der Seitenzahl „x / n“), dann die PDFs nach
`inf7/Arbeitshefte-Kapitel/` kopieren:

```powershell
pdflatex arbeitsblatt.tex; pdflatex arbeitsblatt.tex
pdflatex musterloesung.tex; pdflatex musterloesung.tex
Copy-Item arbeitsblatt.pdf ..\Inf7-Kurzarbeit-Uebung-Kontrollstrukturen-Arbeitsblatt.pdf
Copy-Item musterloesung.pdf ..\Inf7-Kurzarbeit-Uebung-Kontrollstrukturen-Musterloesung.pdf
```

## Geprüfte Abläufe

Die Situationen wurden Schritt für Schritt nachgespielt (Stand 2026-11-27):

- Aufgabe 1: Flur `R, M, K, MK, –, Mauer` → `M, –, M+K gefärbt, K gefärbt, R` (letztes Feld vor der Mauer bleibt unverändert).
- Aufgabe 2: Die korrigierte Fassung führt in beiden Fällen aufs Loch, sammelt alle Murmeln ein und legt dort eine ab; die fehlerhafte Fassung erreicht das Loch in keinem Fall.
- Aufgabe 3: Beide Fälle enden mit gefärbten markierten Feldern und einer Murmel unter der Mauer; das oberste Feld ist in beiden Fällen nicht markiert.
- Bonus: Start 4 Felder vor der Mauer, Murmel direkt vor der Mauer → 4 Schritte, Murmel aufgehoben.

Bei Änderungen an Situationen oder Struktogrammen diese Abläufe erneut prüfen.
