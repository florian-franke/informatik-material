import base64
import json
import re
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
build = root / 'tmp' / 'class-presentations-check'
build.mkdir(exist_ok=True)

def load(name):
    folder = root / 'presentations' / 'modules' / name
    manifest = json.loads((folder / 'presentation.json').read_text(encoding='utf-8'))
    html = (root / manifest['outputHtml']).read_text(encoding='utf-8')
    shutil.copy2(root / manifest['outputHtml'], build / f'{name}-before.html')
    return folder, manifest, html

def extract_qr(folder, html, url, filename):
    for match in re.finditer(r'<a class="qr-link" href="([^"]+)"[^>]*>\s*<img src="data:image/svg\+xml;base64,([^"]+)"', html):
        if match[1] == url:
            target = folder / 'qr' / filename
            target.parent.mkdir(exist_ok=True)
            target.write_bytes(base64.b64decode(match[2]))
            return f'qr/{filename}'
    raise ValueError(f'QR-Code fehlt: {url}')

def save(folder, manifest):
    (folder / 'presentation.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

def slide(key, title, instruction):
    return {'kind': 'module', 'title': title, 'resources': [key], 'instruction': instruction}

folder, inf10, html = load('inf10-datenbanken')
entry = inf10['resources']['aufgabe1']
inf10['resources']['programmierung'] = {
    'url': entry['url'], 'displayUrl': entry['displayUrl'], 'qr': entry['qr'],
    'websitePath': 'faecher/informatik/klasse-10/index.html'
}
inf10['slides'].append(slide('programmierung', 'Thema Programmierung', 'Öffne Thema Programmierung.'))
topics = ['Wiederholung', 'Wiederholung Roboter', 'Wiederholung Roboter: Quader',
          'Vererbung und Polymorphie', 'Vererbung programmieren: Tiere', 'Erweiterte Klassenkarte']
for number, title in enumerate(topics, 1):
    key = f'programmierung-aufgabe{number}'
    resource = {**inf10['resources']['programmierung'], 'websitePath': f'faecher/informatik/klasse-10/2-Modellierung-und-Programmierung-Online-IDE/aufgabe{number}.html'}
    if number in (1, 2):
        resource.update(teacherCode={1: 'M4RV-XC2N', 2: 'M8KR-XQPT'}[number], codeLabel=f'Lehrercode für Sicherungsblatt Programmierung {number}')
    inf10['resources'][key] = resource
    inf10['slides'].append(slide(key, f'Aufgabe {number}: {title}', f'Klicke auf Aufgabe {number}.'))
save(folder, inf10)

folder, inf11, html = load('inf11-ki')
entry_qr = extract_qr(folder, html, 'https://bycs.link/Inf-11', 'Inf-11.svg')
for resource in inf11['resources'].values():
    if resource['url'] == 'https://bycs.link/Inf-11':
        resource['qr'] = entry_qr
quiz = inf11['resources']['aufgabe3a-quiz']
quiz['qr'] = extract_qr(folder, html, quiz['url'], 'aufgabe3a-quiz.svg')
classification = inf11['resources']['aufgabe3c']
classification['websitePath'] = 'faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe3b.html'
classification['codeLabel'] = 'Lehrercode für Sicherungsblatt KI 3b'
entropy = inf11['resources']['aufgabe3b']
inf11['resources']['aufgabe3b'] = classification
inf11['resources']['aufgabe3c'] = entropy
base = {'url': 'https://bycs.link/Inf-11', 'displayUrl': 'bycs.link/Inf-11', 'qr': entry_qr}
for key, filename, code, label in [
    ('aufgabe5-1', 'aufgabe5-1-grafisch.html', 'M5NP-DQX6', '5.1'),
    ('aufgabe5-2', 'aufgabe5-2.html', 'M7HR-DBX4', '5.2'),
    ('aufgabe6-0', 'aufgabe6-0.html', None, '6.0'),
]:
    inf11['resources'][key] = {**base, 'websitePath': f'faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/{filename}'}
    if code:
        inf11['resources'][key].update(teacherCode=code, codeLabel=f'Lehrercode für Sicherungsblatt KI {label}')
del inf11['resources']['aufgabe5']
inf11['resources']['aufgabe6']['codeLabel'] = 'Lehrercode für Sicherungsblatt KI 6.1'
quiz_url = 'https://www.florian-franke.org/faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe5-quiz.html'
inf11['resources']['aufgabe5-quiz'] = {
    'url': quiz_url, 'displayUrl': quiz_url.removeprefix('https://'),
    'websitePath': 'faecher/informatik/klasse-11/1-Kuenstliche-Intelligenz/aufgabe5-quiz.html',
    'qr': '../../../inf11/inf11-aufgabe5-quiz.svg'
}
updated = []
for item in inf11['slides']:
    key = item['resources'][0]
    if key == 'aufgabe3b':
        updated.append(slide('aufgabe3b', 'Aufgabe 3b: Klassifikation der Testdaten', 'Klicke auf Aufgabe 3b.'))
    elif key == 'aufgabe3c':
        updated.append(slide('aufgabe3c', 'Aufgabe 3c (optional): Entropie', 'Klicke auf Aufgabe 3c · optional.'))
    elif key == 'aufgabe5':
        updated.extend([
            slide('aufgabe5-1', 'Aufgabe 5.1: Das Perzeptron – grafisch', 'Klicke auf Aufgabe 5.1.'),
            slide('aufgabe5-2', 'Aufgabe 5.2: Das Perzeptron genauer betrachtet', 'Klicke auf Aufgabe 5.2.'),
            slide('aufgabe5-quiz', 'Quiz zum Perzeptron', 'Bearbeite das Quiz zum Perzeptron.'),
            slide('aufgabe6-0', 'Aufgabe 6.0: Programmierung wiederholen', 'Klicke auf Aufgabe 6.0.'),
        ])
    elif key == 'aufgabe6':
        updated.append(slide(key, 'Aufgabe 6.1: Perzeptron implementieren', 'Klicke auf Aufgabe 6.1.'))
    else:
        updated.append(item)
inf11['resources']['codierung'] = {**base, 'websitePath': 'faecher/informatik/klasse-11/index.html'}
inf11['resources']['codierung-aufgabe1'] = {**base, 'websitePath': 'faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/aufgabe1.html'}
updated.extend([
    slide('codierung', 'Thema Codierung und Verschlüsselung', 'Öffne Codierung und Verschlüsselung.'),
    slide('codierung-aufgabe1', 'Aufgabe 1: Binärzahlen und Zeichencodierung', 'Klicke auf Aufgabe 1.'),
])
inf11['slides'] = updated
save(folder, inf11)

folder, phy11, html = load('phy11-kreisbewegungen')
entry_qr = extract_qr(folder, html, 'https://bycs.link/Phy11', 'Phy11.svg')
for resource in phy11['resources'].values():
    resource['qr'] = entry_qr
# Preserve the three existing quiz slides that had only been added to the HTML.
quizzes = [
    ('aufgabe3-quiz', 'https://bycs.link/Phy11-Quiz3', 'aufgabe3-quiz.html', 'quiz3.svg', 'Quiz zu Aufgabe 3: Winkelgeschwindigkeit', 'Bearbeite das Quiz zu Aufgabe 3.'),
    ('aufgabe4-quiz', 'https://www.florian-franke.org/faecher/physik/klasse-11/1-Kreisbewegungen/aufgabe4-quiz.html', 'aufgabe4-quiz.html', 'quiz4.svg', 'Quiz zu Aufgabe 4: Zentripetalkraft', 'Bearbeite das Quiz zu Aufgabe 4.'),
    ('aufgabe4-experiment-quiz', 'https://www.florian-franke.org/faecher/physik/klasse-11/1-Kreisbewegungen/aufgabe4-und-experiment-quiz.html', 'aufgabe4-und-experiment-quiz.html', 'quiz4-experiment.svg', 'Quiz zu Aufgabe 4 und Experiment', 'Bearbeite das Quiz.'),
]
for key, url, website, qr_file, title, instruction in quizzes:
    phy11['resources'][key] = {
        'url': url, 'displayUrl': url.removeprefix('https://'),
        'websitePath': f'faecher/physik/klasse-11/1-Kreisbewegungen/{website}',
        'qr': extract_qr(folder, html, url, qr_file)
    }
shutil.copy2(Path('C:/Users/ffran/Downloads/Phy11-Wdh4.svg'), folder / 'qr' / 'Phy11-Wdh4.svg')
phy11['resources']['aufgabe4-wiederholung'] = {
    'url': 'https://bycs.link/Phy11-Wdh4', 'displayUrl': 'bycs.link/Phy11-Wdh4', 'qr': 'qr/Phy11-Wdh4.svg'
}
updated = []
for item in phy11['slides']:
    updated.append(item)
    key = item['resources'][0]
    if key == 'aufgabe3':
        updated.append(slide(quizzes[0][0], quizzes[0][4], quizzes[0][5]))
    if key == 'aufgabe4':
        updated.append(slide('aufgabe4-wiederholung', 'Wiederholung zu Aufgabe 4: Zentripetalkraft', 'Bearbeite die Wiederholung zu Aufgabe 4.'))
        updated.extend(slide(q[0], q[4], q[5]) for q in quizzes[1:])
phy11['slides'] = updated
save(folder, phy11)
print('Inf10:', len(inf10['slides']), 'Inf11:', len(inf11['slides']), 'Phy11:', len(phy11['slides']))
