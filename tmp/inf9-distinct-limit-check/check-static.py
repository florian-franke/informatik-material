import csv,json,sqlite3
from html.parser import HTMLParser
from pathlib import Path
root=Path.cwd()
m=json.loads((root/'presentations/modules/inf9-aufgabe-2-distinct-limit/presentation.json').read_text(encoding='utf-8'))
s=m['slides']
html=(root/m['outputHtml']).read_text(encoding='utf-8')
class Parser(HTMLParser):
 def __init__(self):
  super().__init__();self.slides=[];self.steps=[];self.external=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs);c=a.get('class','').split()
  if tag=='section' and 'slide' in c:self.slides.append(a);self.steps.append([])
  if 'reveal-step' in c:self.steps[-1].append(a['data-step'])
  if tag in ('script','img','link') and ('src' in a or 'href' in a):self.external.append(a)
p=Parser();p.feed(html)
assert len(p.slides)==len(s)==6
assert [max(map(int,steps)) for steps in p.steps]==[4,3,2,3,4,3]
assert sum('Formuliere' in slide['question'] for slide in s)==1
assert sum(slide['solution']['kind']=='sql' for slide in s)==1
assert sum(slide.get('context',{}).get('kind') in ('fill-table','cloze') for slide in s)==2
assert not p.external
for i,slide in enumerate(s):
 assert slide['question'] in html and slide['title'] in html and slide['solution']
 assert p.slides[i]['id']==f'folie-{i+1}'
 assert ('active' in p.slides[i]['class'].split())==(i==0)
assert 'visibility: hidden' in html and 'Lösung anzeigen' not in html
with (root.parent/'unterricht/faecher/informatik/klasse-10/1-Datenbanken/users.csv').open(encoding='utf-8-sig',newline='') as stream:
 reader=csv.DictReader(stream,delimiter=';');headers=reader.fieldnames
 rows=[[None if v=='NULL' else v for v in row.values()] for row in reader]
db=sqlite3.connect(':memory:')
db.execute('CREATE TABLE users ('+', '.join(f'"{n}" '+('INTEGER' if n in ('id','centimeters','is_active') else 'TEXT') for n in headers)+')')
db.executemany('INSERT INTO users VALUES ('+','.join('?' for _ in headers)+')',rows)
def query(lines):
 cur=db.execute('\n'.join(lines));return [col[0] for col in cur.description],cur.fetchall()
cols,genders=query(s[1]['context']['lines'])
assert cols==['gender'] and set(genders)=={('male',),('female',),('diverse',),(None,)}
cols,cities=query(s[2]['solution']['lines'])
assert cols==['city'] and len(cities)==len(set(cities))==47
cols,faulty=query(s[3]['context']['lines'])
assert cols==['username','country'] and len(faulty)>len(set(row[1] for row in faulty))
cols,youngest=query(s[5]['context']['lines'])
assert cols==['username','birthday']
assert [r[0] for r in youngest]==['gartenlesemaus','gartencoderin','codekickemmi','modereiselio']
assert [r[1] for r in youngest]==sorted([r[1] for r in youngest],reverse=True)
assert db.execute('SELECT count(*) FROM users').fetchone()==(317,)
report={'questions':6,'states':25,'complete_sql_formulation_tasks':1,'cloze_tasks':2,'standalone_html':True,'original_records':len(rows),'sql_results':'passed'}
(root/'tmp/inf9-distinct-limit-check/static-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
