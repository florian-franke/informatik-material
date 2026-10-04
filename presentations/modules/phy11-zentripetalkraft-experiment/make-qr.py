"""Erzeugt die beiden QR-Codes aus den URLs der Präsentationsdaten."""

import json
from pathlib import Path

from reportlab.graphics import renderSVG
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing, Rect
from reportlab.lib.colors import white


root = Path(__file__).resolve().parent
manifest = json.loads((root / "presentation.json").read_text(encoding="utf-8"))
for source in manifest["sources"].values():
    output = root / source["qr"]
    if output.exists():
        raise SystemExit(f"QR-Datei existiert bereits: {output}")
    output.parent.mkdir(parents=True, exist_ok=True)
    drawing = Drawing(512, 512)
    drawing.add(Rect(0, 0, 512, 512, fillColor=white, strokeColor=None))
    drawing.add(QrCodeWidget(source["url"], x=36, y=36, barWidth=440, barHeight=440))
    renderSVG.drawToFile(drawing, str(output))
    print(output)
