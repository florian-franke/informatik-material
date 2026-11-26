from pathlib import Path
import base64

root = Path(__file__).resolve().parent
html = (root / 'template.html').read_text(encoding='utf-8')
for marker, name in [('__HEADPHONES__', 'kopfhoerer-verbot.png'), ('__PEN__', 'stift-verbot.png')]:
    data = base64.b64encode((root / name).read_bytes()).decode('ascii')
    html = html.replace(marker, 'data:image/png;base64,' + data)
target = root.parents[1] / 'Rucksaecke-nach-vorne.html'
target.write_text(html, encoding='utf-8')
print(target)
