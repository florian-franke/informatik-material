import fs from 'node:fs/promises';
import path from 'node:path';
for(const [id,short,html] of [
  ['inf10-datenbanken','Inf-10','inf10/1-Datenbanken/inf10-datenbanken.html'],
  ['inf9-tabellenkalkulation','Inf9','inf9/1-Tabellenkalkulation/inf9-tabellenkalkulation.html']
]){
  const dir=`presentations/modules/${id}`;
  const file=`${dir}/presentation.json`;
  const deck=JSON.parse(await fs.readFile(file,'utf8'));
  const old=await fs.readFile(html,'utf8');
  await fs.mkdir(`${dir}/qr`,{recursive:true});
  // Preserve the actual embedded class QR without restoring deleted source files.
  const embedded=[...old.matchAll(/<a class="qr-link" href="([^"]+)"[^>]*>\s*<img src="data:image\/svg\+xml;base64,([^"]+)"/g)];
  const common=embedded.find(m=>m[1]===`https://bycs.link/${short}`);
  if(!common)throw new Error(`Klassen-QR fehlt: ${id}`);
  await fs.writeFile(`${dir}/qr/${short}.svg`,Buffer.from(common[2],'base64'));
  for(const r of Object.values(deck.resources))if(r.url===`https://bycs.link/${short}`)r.qr=`qr/${short}.svg`;
  const resource=(websitePath,extra={})=>({url:`https://bycs.link/${short}`,displayUrl:`bycs.link/${short}`,qr:`qr/${short}.svg`,websitePath,...extra});
  const slide=(key,title,instruction)=>({kind:'module',title,resources:[key],instruction});
  if(id==='inf10-datenbanken'){
    deck.teacherCodeSource='../../../../unterricht/lehrercodes-dekodierung.pdf';
    const quiz3=embedded.find(m=>m[1]===deck.resources['aufgabe3-quiz'].url);
    await fs.writeFile(`${dir}/qr/aufgabe3-quiz.svg`,Buffer.from(quiz3[2],'base64'));
    deck.resources['aufgabe3-quiz'].qr='qr/aufgabe3-quiz.svg';
    for(const n of [1,2]){
      const websitePath=`faecher/informatik/klasse-10/1-Datenbanken/aufgabe${n}-quiz.html`;
      const url=`https://www.florian-franke.org/${websitePath}`;
      deck.resources[`aufgabe${n}-quiz`]={url,displayUrl:url.replace('https://',''),websitePath,qr:`qr/aufgabe${n}-quiz.svg`};
      const pos=deck.slides.findIndex(s=>s.resources[0]===`aufgabe${n}`)+1;
      deck.slides.splice(pos,0,slide(`aufgabe${n}-quiz`,`Quiz zu Aufgabe ${n}: ${n===1?'Grundlagen Datenbanken':'Redundanzen'}`,`Bearbeite das Quiz zu Aufgabe ${n}.`));
    }
    deck.slides.find(s=>s.resources[0]==='aufgabe3').title='Aufgabe 3: 1:n-Beziehung und Fremdschlüssel';
    deck.slides.find(s=>s.resources[0]==='aufgabe8').title='Aufgabe 8: n:m-Beziehungen und Beziehungstabellen';
    deck.slides.find(s=>s.resources[0]==='aufgabe9').title='Aufgabe 9: Den Verbund üben';
    delete deck.resources.aufgabe9.teacherCode;delete deck.resources.aufgabe9.codeLabel;
    for(const [n,title,code] of [[10,'1:1-Beziehungen','M5RN-X4K8'],[11,'Transaktionen und Integrität','M7QV-X3L5']]){
      deck.resources[`aufgabe${n}`]=resource(`faecher/informatik/klasse-10/1-Datenbanken/aufgabe${n}.html`,{teacherCode:code,codeLabel:`Lehrercode für Sicherungsblatt ${n}`});
      deck.slides.splice(deck.slides.findIndex(s=>s.resources[0]==='programmierung'),0,slide(`aufgabe${n}`,`Aufgabe ${n}: ${title}`,`Klicke auf Aufgabe ${n}.`));
    }
  }else{
    for(const [topic,folder,tasks] of [
      ['datenbanken','2-Datenbanken',[[1,'Warum Datenbanken?'],[3,'Erste SQL-Abfragen']]],
      ['programmierung','3-Modellierung-und-Programmierung-Online-IDE',[[1,'Programmtext analysieren','M7QK-4P2X'],[2,'Klassen analysieren und verändern','MXDT-4QPR']]]
    ]){
      deck.resources[topic]=resource('faecher/informatik/klasse-9/index.html');
      const label=topic==='datenbanken'?'Datenbanken':'Programmierung';
      deck.slides.push(slide(topic,`Thema ${label}`,`Öffne das Thema ${label}.`));
      for(const [n,title,code] of tasks){
        const key=`${topic}-aufgabe${n}`;
        deck.resources[key]=resource(`faecher/informatik/klasse-9/${folder}/aufgabe${n}.html`,code?{teacherCode:code,codeLabel:`Lehrercode für Sicherungsblatt ${label} ${n}`} : {});
        deck.slides.push(slide(key,`Aufgabe ${n}: ${title}`,`Klicke auf Aufgabe ${n}.`));
      }
    }
  }
  await fs.writeFile(file,JSON.stringify(deck,null,2)+'\n');
  console.log(`${id}: ${deck.slides.length} Folien, ${Object.values(deck.resources).filter(r=>r.teacherCode).length} Codes`);
}
