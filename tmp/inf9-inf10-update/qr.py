from pathlib import Path
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
root = Path.cwd()
for n in [1, 2]:
    url = f'https://www.florian-franke.org/faecher/informatik/klasse-10/1-Datenbanken/aufgabe{n}-quiz.html'
    qr = QRCode(None, QRErrorCorrectLevel.M)
    qr.addData(url)
    qr.make()
    matrix = qr.modules
    size = len(matrix) + 8
    cells = ' '.join(f'M{x+4} {y+4}h1v1h-1z' for y, row in enumerate(matrix) for x, bit in enumerate(row) if bit)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="512" height="512"><rect width="{size}" height="{size}" fill="white"/><path d="{cells}" fill="black"/></svg>\n'
    (root / f'presentations/modules/inf10-datenbanken/qr/aufgabe{n}-quiz.svg').write_text(svg, encoding='utf-8')
    print(f'QR Aufgabe {n}: {len(matrix)} Module, {url}')
