"""Erzeugt den QR-Code der JwInf-Arbeitsheft-URL als lokale SVG-Datei."""

from pathlib import Path

from reportlab.graphics import renderSVG
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing, Rect
from reportlab.lib.colors import white


URL = "https://jwinf.de/contest/public/491/arbeitsheft"
OUTPUT = Path(__file__).resolve().parent / "qr" / "arbeitsheft.svg"

if OUTPUT.exists():
    raise SystemExit(f"QR-Datei existiert bereits: {OUTPUT}")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
drawing = Drawing(512, 512)
drawing.add(Rect(0, 0, 512, 512, fillColor=white, strokeColor=None))
drawing.add(QrCodeWidget(URL, x=36, y=36, barWidth=440, barHeight=440))
renderSVG.drawToFile(drawing, str(OUTPUT))
print(OUTPUT)
