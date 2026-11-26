import csv
import json
import sqlite3
from html.parser import HTMLParser
from pathlib import Path

root = Path.cwd()
manifest = json.loads((root / 'presentations/modules/inf9-aufgabe-2-select-order-by/presentation.json').read_text(encoding='utf-8'))
html = (root / manifest['outputHtml']).read_text(encoding='utf-8')

class DeckParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.slides = []
        self.reveals = 0
        self.external = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get('class', '').split()
        if tag == 'section' and 'slide' in classes:
            self.slides.append(attrs)
        if 'question-solution' in classes:
            assert 'reveal-step' in classes and attrs['data-step'] == '1'
            self.reveals += 1
        if tag in ('script', 'img', 'link') and ('src' in attrs or 'href' in attrs):
            self.external.append(attrs)

parser = DeckParser()
parser.feed(html)
assert len(parser.slides) == len(manifest['slides']) == parser.reveals == 4
assert parser.external == []
for i, slide in enumerate(manifest['slides']):
    assert slide['question'] in html
    assert slide['title'] in html
    assert slide['solution']
    assert parser.slides[i]['id'] == f'folie-{i+1}'
    assert ('active' in parser.slides[i]['class'].split()) == (i == 0)
assert 'visibility: hidden' in html and '.revealed' in html
assert 'Lösung anzeigen' not in html

csv_path = root.parent / 'unterricht/faecher/informatik/klasse-10/1-Datenbanken/users.csv'
with csv_path.open(encoding='utf-8-sig', newline='') as stream:
    reader = csv.DictReader(stream, delimiter=';')
    headers = reader.fieldnames
    rows = [[None if value == 'NULL' else value for value in row.values()] for row in reader]
db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE users (' + ', '.join(f'"{name}" ' + ('INTEGER' if name in ('id','centimeters','is_active') else 'TEXT') for name in headers) + ')')
db.executemany('INSERT INTO users VALUES (' + ','.join('?' for _ in headers) + ')', rows)

def query(lines):
    cur = db.execute('\n'.join(lines))
    result = cur.fetchall()
    assert len(result) == len(rows) == 317
    return [column[0] for column in cur.description], result

cols, result = query(manifest['slides'][0]['context']['lines'])
assert cols == ['username', 'birthday']
assert result[0] == ('zornigerfotograf', '2007-10-02')
cols, result = query(manifest['slides'][1]['solution']['lines'])
assert cols == ['name', 'country']
cols, result = query(manifest['slides'][2]['solution']['lines'])
assert len(cols) == 18
assert result == db.execute('SELECT * FROM users ORDER BY username').fetchall()
assert result[0][cols.index('username')] == 'admin'
cols, result = query(manifest['slides'][3]['solution']['lines'])
assert cols == ['username', 'centimeters']
heights = [r[1] for r in result if r[1] is not None]
assert heights == sorted(heights, reverse=True)
assert heights[0] == 195
print(json.dumps({'questions': 4, 'states': 8, 'standalone_html': True, 'sql_queries': 4, 'original_records': len(rows), 'sql_results': 'passed', 'browser_visual_check': 'unavailable'}, indent=2))
