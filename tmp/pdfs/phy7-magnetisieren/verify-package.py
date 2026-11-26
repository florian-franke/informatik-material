from pathlib import Path
import re
import shutil
import zipfile
import pdfplumber

ROOT = Path(r'C:\Users\Franke\Documents\git\informatik-material')
OUT = ROOT / 'output/pdf/phy7-magnetisieren'
BUILD = ROOT / 'tmp/pdfs/phy7-magnetisieren'
STEM = 'test-magnetisieren-elementarmagnetmodell'
student = (OUT / (STEM + '.tex')).read_text(encoding='utf-8')
solution = (OUT / (STEM + '-loesungen.tex')).read_text(encoding='utf-8')
assert solution == student.replace('\n\\solutionfalse\n', '\n\\solutiontrue\n')
assert re.findall(r'\\frage\{(\d)\}', student) == list('1234567')
assert student.count(r'\textbf{Beschreibe kurz}') == 4
assert student.count(r'\schreibkaro{60}') == 2
questions = re.split(r'\\frage\{[4-7]\}', student)[1:]
assert len(questions) == 4
assert all(re.findall(r'\\wahl\{([01])\}', item).count('1') == 2 for item in questions)
titles = ['Zustände im Elementarmagnetmodell', 'Einen Nagel magnetisieren', 'Einen Nagel entmagnetisieren', 'Die Bedeutung eines Modells', 'Magnetisiertes Material im Elementarmagnetmodell', 'Nicht magnetisiertes Material im Elementarmagnetmodell', 'Einen Magneten teilen']
positions = []
for suffix in ['', '-loesungen']:
    name = STEM + suffix
    log = (BUILD / (name + '.log')).read_text(encoding='utf-8', errors='replace')
    assert 'Overfull' not in log and '! ' not in log
    with pdfplumber.open(BUILD / (name + '.pdf')) as pdf:
        assert len(pdf.pages) == 2
        assert len(pdf.pages[0].images) == 2 and not pdf.pages[1].images
        current_positions = []
        for page_index, page in enumerate(pdf.pages):
            assert abs(page.width - 595.276) < .1 and abs(page.height - 841.89) < .1
            current_titles = titles[:3] if page_index == 0 else titles[3:]
            found = [page.search(title, regex=False) for title in current_titles]
            assert all(len(matches) == 1 for matches in found)
            current_positions.extend((m[0]['x0'], m[0]['top']) for m in found)
            assert not any(page.search(title, regex=False) for title in (titles[3:] if page_index == 0 else titles[:3]))
            text = page.extract_text()
            assert 'KLASSE 7' in text and f'Seite {page_index + 1} von 2' in text
            assert all(0 <= c['x0'] <= c['x1'] <= page.width and 0 <= c['top'] <= c['bottom'] <= page.height for c in page.chars)
            if page_index == 0:
                assert ('Ich bringe den Eisennagel' in text) == bool(suffix)
                assert ('Nicht magnetisierter Zustand' in text) == bool(suffix)
                grids = [rect for rect in page.rects if abs(rect['height'] - 60 * 72 / 25.4) < .1 and rect['width'] > 500]
                assert len(grids) == 2
                matches = page.search(r'Beschreibe\s+kurz')
                assert len(matches) == 4
                for match in matches:
                    assert all('bold' in char['fontname'].lower() for char in match['chars'] if char['text'].strip())
        positions.append(current_positions)
    shutil.copyfile(BUILD / (name + '.pdf'), OUT / (name + '.pdf'))
assert all(abs(a - b) < 1e-6 for first, second in zip(positions[0], positions[1]) for a, b in zip(first, second)), 'Task positions differ between student and solution'

archive_path = OUT / (STEM + '-latex.zip')
with zipfile.ZipFile(archive_path, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for name in [STEM + '.tex', STEM + '-loesungen.tex', 'elementarmagnete-magnetisiert.png', 'elementarmagnete-nicht-magnetisiert.png']:
        archive.write(OUT / name, arcname=name)
    archive.writestr('README.txt', 'LaTeX-Quellen und Originalabbildungen\n\nAlle Dateien gemeinsam entpacken und im selben Ordner ausfuehren:\npdflatex test-magnetisieren-elementarmagnetmodell.tex\npdflatex test-magnetisieren-elementarmagnetmodell-loesungen.tex\n\nDie beiden Quellen unterscheiden sich nur im Loesungsschalter.\nDie PDFs haben je zwei Seiten. Fuer Vorder- und Rueckseite beidseitig drucken und an der langen Kante wenden.\n')
print('Geprüft: je 2 A4-Seiten, A1 bis A3 vorne, MC hinten, 2 Karofelder mit je 60 mm Höhe, 4 vollständig fette Beschreibe-kurz-Aufträge, gleiche Aufgabenpositionen und nur ein geänderter Lösungsschalter.')
for file in [OUT / (STEM + '.pdf'), OUT / (STEM + '-loesungen.pdf'), archive_path]:
    print(f'{file.name}: {file.stat().st_size} Bytes')
