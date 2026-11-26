from pathlib import Path
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel

url = 'https://www.florian-franke.org/faecher/informatik/klasse-9/2-Datenbanken/aufgabe6.html'
qr = QRCode(None, QRErrorCorrectLevel.M)
qr.addData(url)
qr.make()
size = len(qr.modules) + 8
cells = ' '.join(f'M{x+4} {y+4}h1v1h-1z' for y, row in enumerate(qr.modules) for x, bit in enumerate(row) if bit)
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="512" height="512"><rect width="{size}" height="{size}" fill="white"/><path d="{cells}" fill="black"/></svg>\n'
Path('presentations/modules/inf9-datenbanken/qr/datenbanken-aufgabe6.svg').write_text(svg, encoding='utf-8')
print(f'QR generated: {url}')
