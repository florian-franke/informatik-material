"""Two-page, unchanged excerpt: conditional repetition and Murmel ablegen."""
from pathlib import Path
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'inf7/Algorithmik-Arbeitsheft-V2.pdf'
OUTPUT = ROOT / 'output/pdf/inf7-arbeitsheft-bedingte-wiederholung.pdf'
source = PdfReader(SOURCE)
writer = PdfWriter()
for number in (17, 18):
    writer.add_page(source.pages[number])
writer.add_metadata({
    '/Title': 'Informatik 7 - Bedingte Wiederholung',
    '/Subject': 'Originalseiten 18 und 19: Einfuehrung und Arbeitsauftrag 5 a, Murmel ablegen',
})
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open('wb') as stream:
    writer.write(stream)
result = PdfReader(OUTPUT)
assert len(result.pages) == 2
for i, page in enumerate(result.pages):
    assert page.extract_text() == source.pages[i+17].extract_text()
assert 'Schatz' not in '\n'.join(page.extract_text() for page in result.pages)
first = PdfReader(ROOT / 'output/pdf/inf7-arbeitsheft-bedingte-anweisung-ab.pdf')
assert len(first.pages) == 3
first_text = '\n'.join(page.extract_text() for page in first.pages)
assert 'Bedingte Wiederholung' not in first_text
assert 'Wiederholung mit Bedingung' not in first_text
assert 'Fischen' not in first_text
print(OUTPUT)
