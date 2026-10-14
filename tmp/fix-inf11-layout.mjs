import fs from 'node:fs/promises';
const p='presentations/modules/inf11-aufgabe-4-baumtiefe/presentation.json';
const d=JSON.parse(await fs.readFile(p,'utf8'));
const answers=[
'F5 und F6: Label „feindselig“, Vorhersage „friedlich“. 2 Fehler.',
'F9: Label „friedlich“, Vorhersage „feindselig“. Insgesamt: 2 + 1 = 3 Fehler.',
'Nur F8 im Blatt B ist falsch klassifiziert. Insgesamt: 1 Trainingsfehler.',
'Alle Blätter sind rein. Insgesamt: 0 Trainingsfehler.'
];
for(let i=0;i<4;i++)d.slides[i].solution=[answers[i]];
await fs.writeFile(p,JSON.stringify(d,null,2)+'\n');
const b='presentations/scripts/build-inf11-baumtiefe.mjs';
let s=await fs.readFile(b,'utf8');
s=s.replace('<p class="data-note">Label = tatsächliche Klasse des Fisches</p>','');
s=s.replace('Trainingsfische in den Blättern','Trainingsfische mit tatsächlichem Label');
s=s.replace('</style></head><body>', '.results{line-height:1.12}.results th,.results td{padding:2px 12px}.results thead th{padding:4px 12px}.training-slide .tree{top:133px;height:375px}.training-slide .solution{top:510px}.test-slide .test-data{top:151px}.test-slide .test-table th,.test-slide .test-table td{height:42px;padding:6px 10px}.test-slide .solution{top:454px}\n</style></head><body>');
await fs.writeFile(b,s);
