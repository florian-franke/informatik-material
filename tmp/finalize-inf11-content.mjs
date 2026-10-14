import fs from 'node:fs/promises';
const p='presentations/modules/inf11-aufgabe-4-baumtiefe/presentation.json';
const d=JSON.parse(await fs.readFile(p,'utf8'));
for(const s of d.slides.filter(s=>s.kind==='test'))s.question=`Berechne anhand der Vorhersagen die Testgenauigkeit des Baums der Tiefe ${s.depth}.`;
await fs.writeFile(p,JSON.stringify(d,null,2)+'\n');
const b='presentations/scripts/build-inf11-baumtiefe.mjs';
let text=await fs.readFile(b,'utf8');
text=text.replace('<td><span ${step}>${esc(predict(f,s.depth))}</span></td>','<td>${esc(predict(f,s.depth))}</td>');
await fs.writeFile(b,text);
