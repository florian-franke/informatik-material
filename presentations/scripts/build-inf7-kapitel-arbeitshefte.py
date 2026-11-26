"""Create six short chapter workbooks from the unabridged local LaTeX source."""
from pathlib import Path
import hashlib
import html
import json
import re
import runpy

from PIL import Image as PILImage
from pypdf import PdfReader
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, Table, TableStyle,
    Flowable, KeepTogether,
)

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft'
OUT = ROOT / 'inf7/Arbeitshefte-Kapitel'
QA = ROOT / 'tmp/pdfs/inf7-kapitel'
TEXT = (SOURCE / 'algorithmik.tex').read_text(encoding='utf-8-sig')
PARTS = re.split(r'\\subsection\{[^}]+\}', TEXT)
BLUE = colors.HexColor('#005999')
INK = colors.HexColor('#182c3d')
MUTED = colors.HexColor('#556575')
WIDTH = A4[0] - 88

for font, filename in [('Arial', 'arial.ttf'), ('Arial-Bold', 'arialbd.ttf'),
                       ('Arial-Italic', 'ariali.ttf'), ('Arial-BoldItalic', 'arialbi.ttf')]:
    pdfmetrics.registerFont(TTFont(font, str(Path('C:/Windows/Fonts') / filename)))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='Arial-Bold',
                             italic='Arial-Italic', boldItalic='Arial-BoldItalic')
STYLES = {
    'body': ParagraphStyle('body', fontName='Arial', fontSize=10, leading=13.8,
                           textColor=INK, spaceAfter=7),
    'small': ParagraphStyle('small', fontName='Arial', fontSize=8.5, leading=11.5,
                            textColor=MUTED, spaceAfter=6),
    'heading': ParagraphStyle('heading', fontName='Arial-Bold', fontSize=12,
                              leading=15, textColor=BLUE, spaceBefore=10, spaceAfter=7),
    'title': ParagraphStyle('title', fontName='Arial-Bold', fontSize=20,
                            leading=24, textColor=BLUE, spaceAfter=13),
    'box': ParagraphStyle('box', fontName='Arial', fontSize=10, leading=13.8,
                          textColor=INK, spaceAfter=0),
}


def plain_tex(value):
    """Convert only the simple prose macros used in the selected original text."""
    value = re.sub(r'(?m)%.*$', '', value)
    value = re.sub(r'\\begin\{center\}.*?\\end\{center\}', '', value, flags=re.S)
    value = re.sub(r'\\begin\{(?:itemize|enumerate)\}|\\end\{(?:itemize|enumerate)\}', '', value)
    value = value.replace(r'\item', '• ')
    value = re.sub(r'\\baustein\{[^{}]*\}\{([^{}]*)\}', r'\1', value)
    for _ in range(6):
        value = re.sub(r'\\(?:bfblau|ttblau|textbf|texttt|textit|url)\{([^{}]*)\}', r'\1', value)
    value = value.replace(r'\glqq', '„').replace(r'\grqq', '“')
    value = re.sub(r'\\\\(?:\[[^]]*\])?', '\n', value)
    value = value.replace(r'\,', ' ').replace(r'\/', '').replace(r'\ ', ' ')
    value = value.replace('$', '').replace('~', ' ').replace('--', '-')
    value = value.replace('{', '').replace('}', '')
    value = re.sub(r'\s+', ' ', value).strip()
    if '\\' in value:
        raise ValueError('Unconverted source macro: ' + value)
    return value


def p(value, style='body', tex=False):
    return Paragraph(html.escape(plain_tex(value) if tex else value), STYLES[style])


def box(title, text):
    content = [p(title, 'heading'), p(text, 'box', tex=True)]
    table = Table([[content]], colWidths=[WIDTH])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#fff8e6')),
        ('BOX', (0, 0), (-1, -1), 0.9, colors.HexColor('#e4b94f')),
        ('LEFTPADDING', (0, 0), (-1, -1), 11),
        ('RIGHTPADDING', (0, 0), (-1, -1), 11),
        ('TOPPADDING', (0, 0), (-1, -1), 2),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
    ]))
    return table


def image(relative, max_width, max_height):
    target = SOURCE / relative
    if not target.exists():
        target = next(x for x in target.parent.iterdir() if x.name.lower() == target.name.lower())
    with PILImage.open(target) as im:
        w, h = im.size
    scale = min(max_width / w, max_height / h)
    return Image(str(target), width=w * scale, height=h * scale)


class Grid(Flowable):
    def __init__(self, height, label='Dein Programm / Struktogramm:'):
        super().__init__()
        self.width, self.height, self.label = WIDTH, height, label

    def draw(self):
        c = self.canv
        c.setFillColor(MUTED)
        c.setFont('Arial', 8.5)
        c.drawString(0, self.height - 10, self.label)
        c.setFillColor(colors.HexColor('#c5ccd2'))
        for x in range(0, int(self.width), 14):
            for y in range(2, max(3, int(self.height - 22)), 14):
                c.circle(x + 2, y, .45, fill=1, stroke=0)


class Diagram(Flowable):
    def __init__(self, kind):
        super().__init__()
        self.kind, self.width, self.height = kind, 245, 105

    def draw(self):
        c = self.canv
        c.setLineWidth(.8)
        c.setStrokeColor(INK)
        c.setFillColor(INK)
        c.setFont('Arial-Bold', 9)
        c.drawCentredString(122.5, 95, 'Struktogramm')
        c.setFont('Arial', 9)
        x, y, w, h = 4, 3, 237, 80
        c.rect(x, y, w, h)
        if self.kind == 1:
            for index, label in enumerate(['Anweisung 1', 'Anweisung 2', 'Anweisung 3', '...']):
                if index:
                    c.line(x, y + h - index * 20, x + w, y + h - index * 20)
                c.drawCentredString(x + w / 2, y + h - 14 - index * 20, label)
        elif self.kind in (2, 4):
            label = 'wiederhole x-mal' if self.kind == 2 else 'wiederhole bis Bedingung'
            c.drawCentredString(x + w / 2, y + h - 17, label)
            c.line(x + 16, y + h - 27, x + w, y + h - 27)
            c.line(x + 16, y, x + 16, y + h - 27)
            c.drawCentredString(x + w / 2, y + 23, 'Sequenz')
        else:
            cy = y + 30
            c.line(x, cy, x + w, cy)
            c.line(x, y + h, x + w / 2, cy)
            c.line(x + w, y + h, x + w / 2, cy)
            c.line(x + w / 2, y, x + w / 2, cy)
            c.drawCentredString(x + w / 2, y + h - 14, 'Bedingung erfüllt?')
            c.drawString(x + 8, cy + 5, 'WAHR')
            c.drawRightString(x + w - 8, cy + 5, 'FALSCH')
            c.drawCentredString(x + w / 4, y + 12, 'Sequenz' if self.kind == 3 else 'Sequenz 1')
            c.drawCentredString(x + 3 * w / 4, y + 12, 'keine Anweisung' if self.kind == 3 else 'Sequenz 2')


def first_minipage(part):
    return re.search(r'\\begin\{minipage\}\{\.7\\textwidth\}(.*?)\\end\{minipage\}', part, re.S)[1]


def merke(part, name):
    return re.search(r'\\begin\{merke\}\[' + re.escape(name) + r'\](.*?)\\end\{merke\}', part, re.S)[1]


def first_items(part, count):
    part = part[part.index(r'\begin{arbeitsauftrag}'):]
    items = re.split(r'\\item\s+', part)[1:count + 1]
    result = []
    for item in items:
        base = item.split('Zu dieser Aufgabe')[0]
        title = re.search(r'\\texttt\{([^}]+)\}', base)
        # Conditional repetition starts its item with the login instruction.
        titles = re.findall(r'\\texttt\{([^}]+)\}', base)
        if 'Logge dich' in base[:60]:
            title_value = titles[-1]
            base = base[base.index(r'\texttt{' + title_value + '}'):]
        else:
            title_value = title[1]
        description = base.split(r'\begin{center}')[0]
        description = description.split(r'\\[0.15cm]', 1)[1]
        blocks = re.search(r'Dir stehen hierfür die Bausteine (.*?) zur Verfügung', base, re.S)
        images = [ref for ref in re.findall(r'\\includegraphics\[[^]]*\]\{([^}]+)\}', base)
                  if ref.startswith('contentn/')]
        result.append(dict(title=title_value.strip(), description=plain_tex(description),
                           blocks=plain_tex(blocks[1]), images=images))
    return result


def mixed_tasks(part):
    result = []
    for title, body in re.findall(r'\\begin\{arbeitsauftrag\}\[([^]]+)\](.*?)\\end\{arbeitsauftrag\}', part, re.S)[:2]:
        base = body.split('Zu dieser Aufgabe')[0]
        description = base.split(r'\\[0.25cm]', 1)[1].split(r'\begin{center}')[0]
        result.append(dict(title=title, description=plain_tex(description),
                           blocks=plain_tex(re.search(r'Dir stehen hierfür die Bausteine (.*?) zur Verfügung', base, re.S)[1]),
                           images=re.findall(r'\\includegraphics\[[^]]*\]\{([^}]+)\}', base)))
    return result


CHAPTERS = [
    ('Erste Schritte: Anweisung, Sequenz und Programm', '1-Anweisung-Sequenz-Programm', first_items(PARTS[0], 2)),
    ('Wiederholung mit fester Anzahl', '2-Wiederholung-mit-fester-Anzahl', first_items(PARTS[1], 2)),
    ('Bedingte Anweisung', '3-Bedingte-Anweisung', first_items(PARTS[2], 2)),
    ('Wiederholung mit Bedingung', '4-Wiederholung-mit-Bedingung', first_items(PARTS[3], 1)),
    ('Zweiseitig bedingte Anweisung', '5-Zweiseitig-bedingte-Anweisung', first_items(PARTS[4], 1)),
    ('Vermischte und schwere Aufgaben', '6-Vermischte-und-schwere-Aufgaben', mixed_tasks(PARTS[5])),
]


def header_footer(c, doc):
    c.saveState()
    c.setFont('Arial-Bold', 8.5)
    c.setFillColor(BLUE)
    c.drawString(44, A4[1] - 29, 'INFORMATIK 7  |  ALGORITHMIK')
    c.setFont('Arial', 8)
    c.drawRightString(A4[0] - 44, A4[1] - 29, f'Kapitel {doc.chapter}')
    c.setStrokeColor(colors.HexColor('#d6e0e7'))
    c.line(44, A4[1] - 36, A4[0] - 44, A4[1] - 36)
    c.setFillColor(MUTED)
    c.setFont('Arial', 7)
    c.drawString(44, 28, 'Nach Dr. Wolfgang Pfeffer / Patrick Löffler | gekürzte Kapitelfassung | CC BY-SA')
    c.drawRightString(A4[0] - 44, 28, f'{doc.page} / 2')
    c.restoreState()


def intro(number):
    part = PARTS[number - 1]
    result = []
    if number == 1:
        passages = re.findall(r'\\begin\{minipage\}\{\.7\\textwidth\}(.*?)\\end\{minipage\}', part, re.S)
        result += [p(passages[1], tex=True), box('Algorithmus', merke(part, 'Algorithmus')),
                   Spacer(1, 8), p(passages[2], tex=True)]
        info = re.search(r'\\begin\{info\}\[[^]]+\](.*?)\\end\{info\}', part, re.S)[1]
        result += [box('Anmeldung auf www.jwinf.de', info), p('Dein Login-Code: __________________________________', 'small'),
                   box('Anweisung, Sequenz und Programm', merke(part, 'Anweisung, Sequenz und Programm'))]
        structure = merke(part, 'Struktogramme').split(r'\begin{center}')[0]
        result += [p('Struktogramme', 'heading'), p(structure, tex=True), Diagram(1)]
    elif number == 6:
        result += [p(first_minipage(part), tex=True), p('Kontrollstrukturen anwenden', 'heading'),
                   p('Dokumentiere deine Programme zu den beiden ersten Aufgaben auf der nächsten Seite. Nutze die bereits gelernten Kontrollstrukturen.')]
    else:
        title = {2: 'Wiederholung mit fester Anzahl', 3: 'Bedingte Anweisung',
                 4: 'Bedingte Wiederholung', 5: 'Zweiseitig bedingte Anweisung'}[number]
        note = merke(part, title)
        result += [p(first_minipage(part), tex=True), box(title, note.split(r'\zweispaltig')[0]), Spacer(1, 16)]
        block_image = re.search(r'\\includegraphics\[[^]]*\]\{([^}]+)\}', note)[1]
        table = Table([[image(block_image, 210, 130), Diagram(number)]], colWidths=[WIDTH / 2] * 2)
        table.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                                   ('ALIGN', (0, 0), (-1, -1), 'CENTER')]))
        result += [table]
    return result


def task_content(task, index, count, chapter):
    elements = [p(f'{index}. {task["title"]}', 'heading'), p(task['description'])]
    if len(task['images']) == 2 and chapter == 5:
        pics = Table([[image(ref, WIDTH / 2 - 14, 135) for ref in task['images']]],
                     colWidths=[WIDTH / 2] * 2)
        pics.setStyle(TableStyle([('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                                  ('ALIGN', (0, 0), (-1, -1), 'CENTER')]))
        elements += [pics]
    else:
        for ref in task['images']:
            height = 105 if count == 2 else 140
            elements += [image(ref, WIDTH - 30 if chapter == 4 else 330, height), Spacer(1, 4)]
    elements += [p('Verfügbare Bausteine: ' + task['blocks'] + '.', 'small')]
    grid_height = {1: 125, 2: 145, 3: 135, 4: 350, 5: 335, 6: 130}[chapter]
    elements += [Grid(grid_height), Spacer(1, 6)]
    return elements


def build():
    OUT.mkdir(parents=True, exist_ok=True)
    QA.mkdir(parents=True, exist_ok=True)
    summary = []
    for number, (title, slug, tasks) in enumerate(CHAPTERS, 1):
        if number == 4:
            # Preserve the one-page student sheet and its separate solution.
            builder = runpy.run_path(str(Path(__file__).with_name(
                'build-inf7-einseite-bedingte-wiederholung.py')))
            builder['build']()
            summary.append({'file': f'Inf7-Arbeitsheft-{slug}.pdf', 'pages': 1,
                            'tasks': [t['title'] for t in tasks],
                            'solution': f'Inf7-Arbeitsheft-{slug}-Loesung.pdf'})
            continue
        output = OUT / f'Inf7-Arbeitsheft-{slug}.pdf'
        doc = SimpleDocTemplate(str(output), pagesize=A4, leftMargin=44, rightMargin=44,
                                topMargin=55, bottomMargin=47, title=title,
                                author='Dr. Wolfgang Pfeffer; Patrick Löffler (Vorlage)',
                                subject='Gekürzte Kapitelfassung: Einführung und erste Grundaufgaben')
        doc.chapter = number
        story = [p(title, 'title'), p('Name: ____________________________    Klasse: ______    Datum: __________', 'small')]
        story += intro(number)
        if number > 1:
            story += [Spacer(1, 20), Grid(190 if number != 6 else 360, 'Notizen zum Thema:')]
        story += [PageBreak(), p('Erste Aufgaben', 'title')]
        location = 'Bedingte Anweisungen - Übungen' if number >= 5 else ('Wiederholungen - Übung' if number == 4 else 'Grundbausteine - Einführung')
        story += [p(f'Melde dich auf www.jwinf.de mit deiner Kennung an und öffne „{location}“.', 'small')]
        for index, task in enumerate(tasks, 1):
            story += task_content(task, index, len(tasks), number)
        doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
        pdf = PdfReader(output)
        assert len(pdf.pages) == 2, (output.name, len(pdf.pages))
        for page in pdf.pages:
            assert abs(float(page.mediabox.width) - A4[0]) < 1
            assert abs(float(page.mediabox.height) - A4[1]) < 1
        extracted = '\n'.join(page.extract_text() for page in pdf.pages)
        for task in tasks:
            assert task['title'] in extracted, (output.name, task['title'])
        summary.append({'file': output.name, 'pages': len(pdf.pages), 'tasks': [t['title'] for t in tasks]})
        print(output.relative_to(ROOT), '- 2 Seiten')
    (QA / 'verification.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
    source_hash = hashlib.sha256((SOURCE / 'algorithmik.tex').read_bytes()).hexdigest()
    lines = ['# Arbeitshefte: einzelne Kapitel', '',
             'Jede PDF enthält genau ein Themenkapitel. Kapitel 4 umfasst eine DIN-A4-Seite, die übrigen Kapitel jeweils zwei.',
             'In den zweiseitigen Kapiteln enthält Seite 1 die Einführung und Merksätze mit Struktogramm, Seite 2 die ersten Grundaufgaben mit Platz für eigene Programme.',
             'Kapitel 4 enthält den überarbeiteten Merksatz als Lückentext mit großzügigen Schreibabständen und die Aufgabe „Murmel ablegen“ mit Zeichenfläche. Eine separate Lösungs-PDF ergänzt die Lückenwörter und das vollständige Struktogramm aus der Präsentation.',
             'Die separat bearbeitbare LaTeX-Fassung von Kapitel 4 liegt in `latex-wiederholung-mit-bedingung/` (`main.tex`: Schülervorlage; `loesung.tex`: Lösung).',
             'Zusätzliche Sterne-Varianten und spätere Aufgaben wurden weggelassen.', '',
             '| Kapitel | Enthaltene Aufgaben |', '| --- | --- |']
    for title, _, tasks in CHAPTERS:
        lines.append(f'| {title} | ' + '; '.join(t['title'] for t in tasks) + ' |')
    lines += ['', '## Quelle und Bearbeitung', '',
              'Vorlage: Dr. Wolfgang Pfeffer; Überarbeitung: Patrick Löffler, „Algorithmik mit blockorientierter Programmierung“.',
              'Quelle: `../06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/algorithmik.tex` mit den dort enthaltenen Originalgrafiken.',
              'Lizenz laut Vorlage: Creative Commons CC BY-SA (Namensnennung - Weitergabe unter gleichen Bedingungen).',
              'Die Lizenzausnahme der Vorlage für Bilder, die keine JwInf-Screenshots sind, bleibt bestehen.',
              'Änderungen: Kapitelauswahl, Entfall weiterer Aufgaben und Sterne-Varianten, neuer Satz, neu gezeichnete Struktogramme und angepasste Schreibflächen.',
              'Die Einführungen und Merksätze stammen aus der Originalquelle; Kapitel 4 wurde zur Einseitenfassung mit neuem Lückentext und Lösung überarbeitet. In Kapitel 1 bleiben auch die Begriffe Algorithmus, Anweisung, Sequenz, Programm und Struktogramm sowie die Anmeldung erhalten.',
              'In Kapitel 6 gibt es keinen neuen Merksatz; die ursprüngliche Einführung bleibt enthalten.',
              'Originaldateien wurden nicht verändert.', '',
              f'SHA-256 der verwendeten `algorithmik.tex`: `{source_hash}`', '',
              'Erneut erstellen: `python presentations/scripts/build-inf7-kapitel-arbeitshefte.py` (vom Repository-Wurzelordner; benötigt ReportLab, Pillow und pypdf).', '']
    (OUT / 'README.md').write_text('\n'.join(lines), encoding='utf-8')


if __name__ == '__main__':
    build()
