"""Create a one-page Inf7 handout with vector diagrams and matching robot boards."""
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / 'output/pdf/inf7-skript-struktogramme.pdf'
ROBOT = ImageReader(str(ROOT / 'inf7/06_JWInf-Arbeitsheft/06_JWInf-Arbeitsheft/contentn/jwinf11.PNG'))
pdfmetrics.registerFont(TTFont('Arial', 'C:/Windows/Fonts/arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialBold', 'C:/Windows/Fonts/arialbd.ttf'))

INK = colors.HexColor('#19334b')
BLUE = colors.HexColor('#2359a8')
PALE = colors.HexColor('#eaf1f8')
GREEN = colors.HexColor('#cde8cf')
GROUND = colors.HexColor('#c5e0dc')
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
c = canvas.Canvas(str(OUTPUT), pagesize=A4)
c.setTitle('Informatik 7 - Struktogramme')
c.setAuthor('Florian Franke')
c.setSubject('Vier Beispiele mit Struktogrammen, Szenarien und kurzen Merksätzen')


def text(x, y, value, size=11, bold=False, color=INK):
    c.setFillColor(color)
    c.setFont('ArialBold' if bold else 'Arial', size)
    c.drawString(x, y, value)


def paragraph(x, top, width, value, size=10.5, leading=14):
    style = ParagraphStyle('body', fontName='Arial', fontSize=size, leading=leading, textColor=INK)
    p = Paragraph(value, style)
    _, height = p.wrap(width, 100)
    p.drawOn(c, x, top-height)
    return height


def rectangle(x, top, width, height, fill=colors.white):
    c.setStrokeColor(INK)
    c.setLineWidth(.85)
    c.setFillColor(fill)
    c.rect(x, top-height, width, height, stroke=1, fill=1)


def command(x, top, width, label, height=29):
    rectangle(x, top, width, height)
    text(x+9, top-height/2-4, label, 11)
    return height


def condition(x, top, width):
    head, body, split = 49, 31, .66
    rectangle(x, top, width, head, PALE)
    c.setStrokeColor(INK)
    c.line(x, top, x+width*split, top-head)
    c.line(x+width, top, x+width*split, top-head)
    c.setFont('Arial', 10.7)
    c.setFillColor(INK)
    c.drawCentredString(x+width/2, top-16, 'auf markiertem Feld?')
    text(x+10, top-head+7, 'wahr', 10)
    c.setFont('Arial', 10)
    c.drawRightString(x+width-10, top-head+7, 'falsch')
    rectangle(x, top-head, width, body)
    c.line(x+width*split, top-head, x+width*split, top-head-body)
    text(x+9, top-head-body/2-4, 'färbe das Feld', 11)
    # No instruction: a continuous slash spanning the whole empty branch.
    c.line(x+width*split, top-head-body, x+width, top-head)
    return head+body


def loop(x, top, width, nested=False):
    indent, head = 14, 28
    body = 29 + (80 if nested else 0)
    # One continuous green frame; the white body supplies its own boundary.
    rectangle(x, top, width, head+body, GREEN)
    text(x+9, top-18, 'wiederhole 4 mal', 11)
    command(x+indent, top-head, width-indent, 'gehe nach rechts')
    if nested:
        condition(x+indent, top-head-29, width-indent)
    return head+body


def arrow(x1, y1, x2, y2, width=1.5):
    from math import atan2, cos, sin, pi
    c.setStrokeColor(INK)
    c.setFillColor(INK)
    c.setLineWidth(width)
    c.line(x1, y1, x2, y2)
    angle = atan2(y2-y1, x2-x1)
    p=c.beginPath()
    p.moveTo(x2,y2)
    for a in (angle+2.65, angle-2.65):
        p.lineTo(x2+7*cos(a), y2+7*sin(a))
    p.close()
    c.drawPath(p, fill=1, stroke=0)


def robot(cx, cy, diameter=24):
    # Clip the original image in the PDF; the bitmap itself is unchanged.
    scale=diameter/60
    c.saveState()
    clip=c.beginPath()
    clip.circle(cx,cy,diameter/2)
    c.clipPath(clip,stroke=0,fill=0)
    c.drawImage(ROBOT,cx-30*scale,cy-(139-67)*scale,width=691*scale,height=139*scale,mask='auto')
    c.restoreState()


def diamond(cx,cy,size=6):
    c.setFillColor(colors.HexColor('#051719'))
    p=c.beginPath()
    p.moveTo(cx,cy+size)
    p.lineTo(cx+size,cy)
    p.lineTo(cx,cy-size)
    p.lineTo(cx-size,cy)
    p.close()
    c.drawPath(p,fill=1,stroke=0)


def flag(cx,cy):
    c.setStrokeColor(INK)
    c.setLineWidth(1)
    c.line(cx-5,cy-12,cx-5,cy+12)
    c.setFillColor(colors.HexColor('#d94d43'))
    p=c.beginPath()
    p.moveTo(cx-4,cy+11)
    p.lineTo(cx+11,cy+8)
    p.lineTo(cx+10,cy-2)
    p.lineTo(cx-4,cy+1)
    p.close()
    c.drawPath(p,fill=1,stroke=0)


def board(x,top,count,cell=42,marked=(),destination=False):
    for i in range(count):
        rectangle(x+i*cell,top,cell,cell,GROUND)
        if i in marked:
            diamond(x+(i+.5)*cell,top-cell/2,5)
    robot(x+cell/2,top-cell/2,26)
    if destination:
        flag(x+(count-.5)*cell,top-cell/2)
    arrow(x+cell/2,top+12,x+(count-.5)*cell,top+12)


def section(number,title,top):
    text(36,top,f'{number}  {title}',13,True,BLUE)


def remember(top,value):
    paragraph(36,top,523,'<b>Merke:</b> '+escape(value))


text(36,815,'INFORMATIK 7',9,True,BLUE)
text(36,789,'Struktogramme',22,True)
text(36,762,'Struktogramm',9.5,True)
text(316,762,'Beispiel',9.5,True)

section(1,'Ein Feld weiter',737)
command(36,715,246,'gehe nach rechts',36)
board(365,712,2,46,destination=True)
remember(651,'Eine einzelne Aktion wird genau einmal ausgeführt.')

section(2,'Vier Felder weiter',610)
loop(36,587,246)
board(333,580,5,42,destination=True)
remember(514,'Steht die Anzahl vorher fest, wird dieselbe Aktion entsprechend oft ausgeführt.')

section(3,'Nur das aktuelle Feld prüfen',468)
condition(36,445,246)
text(316,440,'Nur markierte Felder färben.',10.5)
for cx, marked in [(366,True),(488,False)]:
    robot(cx,412,22)
    rectangle(cx-33,383,66,36,GROUND)
    c.setLineWidth(1.6)
    c.rect(cx-33,347,66,36,stroke=1,fill=0)
    arrow(cx,397,cx,377,1.3)
    if marked:
        diamond(cx,360,4)
    c.setFont('Arial',9)
    c.setFillColor(INK)
    c.drawCentredString(cx,333,'markiert' if marked else 'unmarkiert')
remember(312,'Eine Aktion wird nur ausgeführt, wenn die Bedingung wahr ist.')

section(4,'Mehrere Felder prüfen',266)
loop(36,242,246,nested=True)
text(316,234,'Nur markierte Felder färben.',10.5)
board(333,194,5,42,marked=(1,3,4))
text(333,135,'4 Schritte nach rechts',9.5)
remember(83,'Nach jedem Schritt wird neu geprüft, ob die Aktion ausgeführt werden soll.')

c.setStrokeColor(colors.HexColor('#b6c6d5'))
c.setLineWidth(.5)
c.line(36,46,559,46)
text(36,34,'Roboterabbildung: JwInf-Arbeitsheft (W. Pfeffer / P. Löffler), CC BY-SA. Beispiele vereinfacht.',7)
c.showPage()
c.save()
print(OUTPUT)
