"""Write a presentation PDF from the verified slide previews."""

import sys
from pathlib import Path

from PIL import Image
from pypdf import PdfReader
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


def main() -> None:
    output = Path(sys.argv[1])
    images = [Path(value) for value in sys.argv[2:]]
    if not images:
        raise ValueError("Keine Folienbilder angegeben")
    if output.exists():
        raise FileExistsError(output)

    with Image.open(images[0]) as first:
        ratio = first.width / first.height
    page_width = 960
    page_height = page_width / ratio
    pdf = canvas.Canvas(str(output), pagesize=(page_width, page_height))
    for image_path in images:
        with Image.open(image_path) as image:
            if abs(image.width / image.height - ratio) > 0.001:
                raise ValueError(f"Abweichendes Seitenverhältnis: {image_path}")
        pdf.drawImage(ImageReader(str(image_path)), 0, 0, width=page_width, height=page_height)
        pdf.showPage()
    pdf.save()

    reader = PdfReader(str(output))
    if len(reader.pages) != len(images):
        raise ValueError("PDF-Seitenzahl stimmt nicht mit der Folienzahl überein")


if __name__ == "__main__":
    main()
