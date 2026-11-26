"""Build the one-page student and solution sheets for chapter 4.

The separate LaTeX project has the same content and can be edited independently.
The repository PDF build uses ReportLab, as do the other chapter workbooks.
"""
from pathlib import Path
import json
import shutil

from PIL import Image
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[2]
CHAPTERS = ROOT / 'inf7/Arbeitshefte-Kapitel'
OUT = ROOT / 'output/pdf'
TEX = CHAPTERS / 'latex-wiederholung-mit-bedingung'
SOURCE = ROOT / 'inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft'
SLIDES = ROOT / 'presentations/modules/inf7-bedingte-wiederholung/presentation.json'
STEM = 'Inf7-Arbeitsheft-4-Wiederholung-mit-Bedingung'
BLUE = colors.HexColor('#005999')
INK = colors.HexColor('#182C3D')
GREY = colors.HexColor('#556575')


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    CHAPTERS.mkdir(parents=True, exist_ok=True)
    (TEX / 'images').mkdir(parents=True, exist_ok=True)
    for name in ('jwinf27.png', 'jwinf27a.png'):
        shutil.copy2(SOURCE / 'contentn' / name, TEX / 'images' / name)
    (TEX / 'loesung.tex').write_text(
        '% Compile this file for the completed solution.\n'
        '\\def\\mitloesung{1}\n\\input{main.tex}\n', encoding='utf-8')
    (TEX / 'README.md').write_text(
        '# Wiederholung mit Bedingung: LaTeX\n\n'
        '`main.tex`: Schülervorlage mit drei Lücken, großzügigem Zeilenabstand '
        'und allgemeinem Struktogramm neben dem Merksatz.\n\n'
        '`loesung.tex`: ausgefüllte Lösung mit vollständigem Struktogramm.\n\n'
        'Im Projektordner mit pdfLaTeX kompilieren: `pdflatex main.tex` bzw. '
        '`pdflatex loesung.tex`. Benötigt die üblichen Pakete babel (ngerman), '
        'helvet, geometry, xcolor, graphicx und TikZ. Die Bilder liegen in `images/`.\n\n'
        'Die ausgelieferten PDFs erstellt der Repository-Build mit ReportLab: '
        '`python presentations/scripts/build-inf7-einseite-bedingte-wiederholung.py` '
        '(vom Repository-Wurzelordner). Die LaTeX-Fassung ist eine separat '
        'bearbeitbare Satzvorlage mit demselben Inhalt.\n\n'
        'Vorlage: Dr. Wolfgang Pfeffer; Überarbeitung: Patrick Löffler. '
        'Lizenz laut Original: CC BY-SA; die dortigen Bildausnahmen bleiben bestehen. '
        'Bearbeitung: gekürzt, neuer Lückentext, großzügige Schreibabstände, '
        'Struktogramm und Lösung ergänzt.\n', encoding='utf-8')
    for name, file in [('Sheet', 'arial.ttf'), ('Sheet-Bold', 'arialbd.ttf')]:
        pdfmetrics.registerFont(TTFont(name, str(Path('C:/Windows/Fonts') / file)))

    slide_data = json.loads(SLIDES.read_text(encoding='utf-8'))
    solution = next(s for s in slide_data['slides'] if s['kind'] == 'practice')['solution']
    assert solution == [
        {'until': 'auf Murmel', 'body': ['gehe nach rechts']},
        'hebe Murmel auf',
        {'until': 'auf Loch', 'body': ['gehe nach rechts']},
        'lege Murmel ab',
    ], 'The presentation changed; review the worksheet solution.'

    def make_pdf(completed):
        suffix = '-Loesung' if completed else '-Schueler'
        target = OUT / f'{STEM}{suffix}.pdf'
        c = canvas.Canvas(str(target), pagesize=A4)
        c.setTitle('Wiederholung mit Bedingung - ' + ('Lösung' if completed else 'Schülervorlage'))
        c.setAuthor('Nach Dr. Wolfgang Pfeffer / Patrick Löffler')
        c.setSubject('Einseitiges Arbeitsblatt: bedingte Wiederholung; Murmel ablegen')

        def text(x, y, label, size=10.5, bold=False, color=INK, align='left'):
            c.setFillColor(color)
            c.setFont('Sheet-Bold' if bold else 'Sheet', size)
            method = {'left': c.drawString, 'right': c.drawRightString,
                      'center': c.drawCentredString}[align]
            method(x * mm, A4[1] - y * mm, label)

        def line(x1, y1, x2, y2, color=INK, width=.65):
            c.setStrokeColor(color)
            c.setLineWidth(width)
            c.line(x1 * mm, A4[1] - y1 * mm, x2 * mm, A4[1] - y2 * mm)

        def rect(x, y, w, h, fill=None, stroke=INK, width=.65):
            c.setLineWidth(width)
            c.setStrokeColor(stroke)
            if fill:
                c.setFillColor(fill)
            c.rect(x * mm, A4[1] - (y + h) * mm, w * mm, h * mm,
                   fill=int(fill is not None), stroke=1)

        def gap_line(y, before, width, answer, after=''):
            text(20, y, before)
            x = 20 + pdfmetrics.stringWidth(before, 'Sheet', 10.5) / mm
            if completed:
                text(x, y, answer, bold=True, color=BLUE)
                x += pdfmetrics.stringWidth(answer, 'Sheet-Bold', 10.5) / mm
            else:
                line(x, y + .6, x + width, y + .6, GREY, .45)
                x += width
            if after:
                text(x, y, after)

        text(15, 12, 'INFORMATIK 7 | ALGORITHMIK', 8.5, True, BLUE)
        text(195, 12, 'Kapitel 4 | ' + ('Lösung' if completed else 'Schülervorlage'),
             8.5, color=GREY, align='right')
        line(15, 15, 195, 15, colors.HexColor('#CCD6DE'))
        text(15, 25, 'Wiederholung mit Bedingung', 21, True, BLUE)
        text(15, 34, 'Name: ____________________________    Klasse: ______    Datum: __________',
             9, color=GREY)
        text(15, 43, 'Eine Bedingung entscheidet, wie oft eine Sequenz wiederholt wird.')
        text(15, 48.5, 'Die Schrittzahl kann sich von Testfall zu Testfall unterscheiden.')

        rect(15, 54, 180, 64, colors.HexColor('#F3F7FA'), colors.HexColor('#9CBBD0'))
        text(20, 61, 'Merksatz: Bedingte Wiederholung', 11, True, BLUE)
        # Eleven millimetres before each blank line leave ample handwriting room.
        gap_line(71, 'Die Kontrollstruktur ', 76, 'bedingte Wiederholung')
        gap_line(82, 'wird verwendet, um eine Sequenz ', 52, 'mehrfach')
        text(20, 89, 'auszuführen. Die Anzahl der Wiederholungen muss vorher nicht')
        text(20, 95, 'bekannt sein. Die Anweisungen werden dann solange ausgeführt,')
        gap_line(106, 'bis eine ', 61, 'Abbruchbedingung', ' eintritt (z.B. bis')
        text(20, 113, 'der Roboter auf einer Murmel steht).')

        # General loop structure beside the text; retain the handwriting spacing.
        text(164, 76, 'Allgemeine Struktur', 8.5, True, BLUE, align='center')
        rect(138, 81, 52, 28, colors.white)
        line(144, 92, 190, 92)
        line(144, 92, 144, 109)
        text(164, 87.8, 'wiederhole bis Bedingung', 9, bold=True, align='center')
        text(167, 102.5, 'Sequenz', 10, align='center')

        text(15, 127, 'Beispiel aus der Präsentation: Murmel ablegen', 12, True, BLUE)
        text(15, 135, 'Der Roboter soll die Murmel im Loch ablegen. Entwickle ein Programm,')
        text(15, 140.5, 'das für beide Fälle und für unterschiedliche Abstände funktioniert.')
        for index, name in enumerate(('jwinf27.png', 'jwinf27a.png')):
            y = 145 + 20 * index
            text(15, y + 9, f'Fall {index + 1}', 8.5, color=GREY)
            image_path = TEX / 'images' / name
            with Image.open(image_path) as im:
                width, height = im.size
            scale = min(156 / width, 17 / height)
            c.drawImage(str(image_path), 37 * mm,
                        A4[1] - (y + height * scale) * mm,
                        width=width * scale * mm, height=height * scale * mm,
                        mask='auto')
        text(15, 189, 'Bausteine: gehe nach rechts; hebe Murmel auf; lege Murmel ab; auf Loch; auf Murmel;',
             8.5, color=GREY)
        text(15, 194, 'wiederhole bis …; wiederhole solange …; nicht …', 8.5, color=GREY)
        text(15, 204, 'Struktogramm: Lösung für beide Fälle' if completed
             else 'Zeichne hier dein Struktogramm.', bold=True)

        if completed:
            rect(43, 209, 124, 17, colors.HexColor('#EBF2F7'))
            rect(43, 236, 124, 17, colors.HexColor('#EBF2F7'))
            rect(43, 209, 124, 54)
            for y in (226, 236, 253):
                line(43, y, 167, y)
            for top in (209, 236):
                line(50, top + 7, 167, top + 7)
                line(50, top + 7, 50, top + 17)
            text(105, 214.2, 'wiederhole bis auf Murmel', bold=True, align='center')
            text(108.5, 222.5, 'gehe nach rechts', align='center')
            text(105, 232.5, 'hebe Murmel auf', align='center')
            text(105, 241.2, 'wiederhole bis auf Loch', bold=True, align='center')
            text(108.5, 249.5, 'gehe nach rechts', align='center')
            text(105, 259.5, 'lege Murmel ab', align='center')
        else:
            rect(15, 209, 180, 63, stroke=colors.HexColor('#CDD6DE'), width=.45)
            c.setFillColor(colors.HexColor('#B1BEC8'))
            for xi in range(36):
                for yi in range(12):
                    c.circle((17.5 + 5 * xi) * mm,
                             A4[1] - (211.5 + 5 * yi) * mm, .13 * mm,
                             fill=1, stroke=0)
        text(15, 280, 'Vor jedem Durchlauf wird geprüft: Ist die Abbruchbedingung bereits erfüllt,',
             8.5, color=GREY)
        text(15, 285, 'wird der Schleifenrumpf nicht ausgeführt.', 8.5, color=GREY)
        line(15, 289, 195, 289, colors.HexColor('#CCD6DE'))
        text(15, 293.5, 'Nach Dr. Wolfgang Pfeffer / Patrick Löffler | bearbeitete Einseitenfassung | CC BY-SA',
             7, color=GREY)
        text(195, 293.5, '1 / 1', 7, color=GREY, align='right')
        c.showPage()
        c.save()
        reader = PdfReader(target)
        assert len(reader.pages) == 1
        content = reader.pages[0].extract_text()
        for term in ['Die Anzahl der Wiederholungen muss vorher nicht',
                     'Murmel ablegen', 'der Roboter auf einer Murmel steht).',
                     'Allgemeine Struktur', 'wiederhole bis Bedingung', 'Sequenz']:
            assert term in content, (target, term)
        if completed:
            for term in ['bedingte Wiederholung', 'mehrfach', 'Abbruchbedingung',
                         'wiederhole bis auf Murmel', 'wiederhole bis auf Loch',
                         'hebe Murmel auf', 'lege Murmel ab']:
                assert term in content, (target, term)
        chapter_name = f'{STEM}-Loesung.pdf' if completed else f'{STEM}.pdf'
        shutil.copy2(target, CHAPTERS / chapter_name)
        print(target.relative_to(ROOT), '- 1 Seite')
        return target

    return [make_pdf(False), make_pdf(True)]


if __name__ == '__main__':
    build()
