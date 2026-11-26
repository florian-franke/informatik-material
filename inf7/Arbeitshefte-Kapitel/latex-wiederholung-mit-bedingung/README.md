# Wiederholung mit Bedingung: LaTeX

`main.tex`: Schülervorlage mit drei Lücken, großzügigem Zeilenabstand und allgemeinem Struktogramm neben dem Merksatz.

`loesung.tex`: ausgefüllte Lösung mit vollständigem Struktogramm.

Im Projektordner mit pdfLaTeX kompilieren: `pdflatex main.tex` bzw. `pdflatex loesung.tex`. Benötigt die üblichen Pakete babel (ngerman), helvet, geometry, xcolor, graphicx und TikZ. Die Bilder liegen in `images/`.

Die ausgelieferten PDFs erstellt der Repository-Build mit ReportLab: `python presentations/scripts/build-inf7-einseite-bedingte-wiederholung.py` (vom Repository-Wurzelordner). Die LaTeX-Fassung ist eine separat bearbeitbare Satzvorlage mit demselben Inhalt.

Vorlage: Dr. Wolfgang Pfeffer; Überarbeitung: Patrick Löffler. Lizenz laut Original: CC BY-SA; die dortigen Bildausnahmen bleiben bestehen. Bearbeitung: gekürzt, neuer Lückentext, großzügige Schreibabstände, Struktogramm und Lösung ergänzt.
