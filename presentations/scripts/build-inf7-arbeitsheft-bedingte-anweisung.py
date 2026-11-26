"""Keep assignment 4 a/b, including their variants, and remove 4 c onwards."""
from io import BytesIO
from pathlib import Path

import pypdfium2 as pdfium
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'inf7/Algorithmik-Arbeitsheft-V2.pdf'
OUTPUT = ROOT / 'output/pdf/inf7-arbeitsheft-bedingte-anweisung-ab.pdf'
CUTOFF = 440

original = PdfReader(SOURCE)
source_doc = pdfium.PdfDocument(str(SOURCE))
excerpt = pdfium.PdfDocument.new()
excerpt.import_pages(source_doc, [14])
last = excerpt[0]
removed = 0
for obj in list(last.get_objects(max_depth=1)):
    left, bottom, right, top = obj.get_bounds()
    # Preserve the page number. Delete, rather than hide, all of assignment c.
    if 45 < top < CUTOFF:
        last.remove_obj(obj)
        obj.close()
        removed += 1
assert removed > 20
last.gen_content()
buffer = BytesIO()
excerpt.save(buffer)
last.close()
excerpt.close()
source_doc.close()
trimmed = PdfReader(buffer).pages[0]

# The original blue frame spans the complete page. Stop its lower part at b.
# All task text and pictures below the boundary have already been deleted.
mask = BytesIO()
c = canvas.Canvas(mask, pagesize=(595.276, 841.89))
c.setFillColorRGB(1, 1, 1)
c.rect(0, 45, 595.276, CUTOFF-45, stroke=0, fill=1)
c.save()
trimmed.merge_page(PdfReader(mask).pages[0])

writer = PdfWriter()
writer.add_page(original.pages[12])
writer.add_page(original.pages[13])
writer.add_page(trimmed)
writer.add_metadata({
    '/Title': 'Informatik 7 - Bedingte Anweisung: Arbeitsauftrag 4 a und b',
    '/Subject': 'Originalseiten 13-15; endet nach den Sternvarianten zu Labyrinth',
})
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open('wb') as stream:
    writer.write(stream)

result = PdfReader(OUTPUT)
assert len(result.pages) == 3
assert result.pages[0].extract_text() == original.pages[12].extract_text()
assert result.pages[1].extract_text() == original.pages[13].extract_text()
text = '\n'.join(page.extract_text() for page in result.pages)
assert '(a) Bedingte Anweisung' in text and '(b) Labyrinth' in text
assert 'Fischen' not in text and '(c)' not in text and 'Haus malen' not in text
print(OUTPUT)
