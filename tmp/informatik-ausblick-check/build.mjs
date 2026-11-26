import fs from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const out = path.join(root, 'inf12/informatik-ausblick.html');
const C={ink:'#172d3a',muted:'#526976',blue:'#1465bd',pale:'#e6f0fc',teal:'#087d71',mint:'#def3ed',orange:'#ae4c0e',sand:'#fff0d9',line:'#becdd7',white:'#ffffff',red:'#b53342'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const t=(x,y,s,size=34,fill=C.ink,anchor='start',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;
const line=(x1,y1,x2,y2,color=C.ink,w=5,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const arrow=(x1,y1,x2,y2,color=C.ink,w=5)=>line(x1,y1,x2,y2,color,w,`marker-end="url(#arrow-${color.slice(1)})"`);
const curve=(d,color=C.ink,w=5,end=false,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${end?`marker-end="url(#arrow-${color.slice(1)})"`:''} ${extra}/>`;
const rect=(x,y,w,h,fill=C.white,stroke=C.line,r=18)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3"/>`;
const circle=(x,y,r,fill=C.white,stroke=C.ink,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const g=(n,s,hide)=>`<g data-show="${n}"${hide!==undefined?` data-hide="${hide}"`:''}>${s}</g>`;
const label=(x,y,s,color=C.blue)=>t(x,y,s,32,color,'middle');
const node=(x,y,s,color=C.blue,r=43)=>circle(x,y,r,C.white,color,5)+t(x,y+13,s,38,color,'middle','font-weight="650"');
const music=(x,y,k=1,color=C.blue)=>`<g transform="translate(${x} ${y}) scale(${k})">${curve('M -36 20 V -55 L 40 -72 V 4',color,8)}${line(-36,-37,40,-54,color,7)}<ellipse cx="-53" cy="21" rx="23" ry="16" fill="${color}"/><ellipse cx="23" cy="6" rx="23" ry="16" fill="${color}"/></g>`;
const chip=(x,y,k=1,color=C.blue)=>`<g transform="translate(${x} ${y}) scale(${k})">${rect(-54,-54,108,108,C.white,color,10)}${rect(-29,-29,58,58,C.pale,color,3)}${[-30,0,30].map(a=>line(a,-75,a,-54,color)+line(a,54,a,75,color)+line(-75,a,-54,a,color)+line(54,a,75,a,color)).join('')}</g>`;
const shield=(x,y,k=1,color=C.blue)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -77 L64 -49 V8 Q60 58 0 88 Q-60 58 -64 8 V-49 Z" fill="${C.white}" stroke="${color}" stroke-width="6"/>${curve('M-30 0 L-7 24 L34 -26',color,7)}</g>`;
const smallTree=(x,y,k=1,color=C.blue)=>`<g transform="translate(${x} ${y}) scale(${k})">${line(0,-55,-58,15,color)}${line(0,-55,58,15,color)}${line(-58,15,-90,70,color)}${line(-58,15,-25,70,color)}${[[0,-55],[-58,15],[58,15],[-90,70],[-25,70]].map(([a,b])=>circle(a,b,14,C.white,color)).join('')}</g>`;
const network=(x,y,k=1,color=C.teal)=>`<g transform="translate(${x} ${y}) scale(${k})">${[-60,0,60].flatMap(a=>[-42,42].map(b=>line(-80,b,0,a,C.line,3)+line(0,a,80,b,C.line,3))).join('')}${[-42,42].map(a=>circle(-80,a,16,C.white,color)+circle(80,a,16,C.white,color)).join('')}${[-60,0,60].map(a=>circle(0,a,16,C.white,color)).join('')}</g>`;
const phone=(x,y,k=1,color=C.blue)=>`<g transform="translate(${x} ${y}) scale(${k})">${rect(-65,-110,130,220,C.white,color,20)}${line(-18,-85,18,-85,color,5)}${circle(0,86,6,color,color)}${rect(-40,-56,80,94,C.pale,'none',7)}${line(-24,-29,25,-29,color,5)}${line(-24,-8,25,-8,color,5)}${line(-24,13,9,13,color,5)}</g>`;
const defs=`<defs>${Object.values(C).filter(v=>/^#/.test(v)).map(v=>`<marker id="arrow-${v.slice(1)}" markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0 L10 5 L0 10 Z" fill="${v}"/></marker>`).join('')}</defs>`;
let svgCount=0;
const svg=(s,alt)=>{const prefix=`s${++svgCount}-`;const body=(defs+s).replaceAll('id="arrow-',`id="${prefix}arrow-`).replaceAll('url(#arrow-',`url(#${prefix}arrow-`);return `<svg viewBox="0 0 1728 660" role="img" aria-label="${esc(alt)}">${body}</svg>`;};
const urls={g12:'https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/informatik/grundlegend',e12:'https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/12/informatik/erhoeht',g13:'https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/informatik/grundlegend',e13:'https://www.lehrplanplus.bayern.de/fachlehrplan/gymnasium/13/informatik/erhoeht'};
const slides=[];
function add({title,chapter='P12',hours='',steps=3,art,caption='',note='',source='g12',kind=''}){
 slides.push({title,chapter,hours,steps,art,caption,note,source,kind});
}

// 01: connected everyday systems.
add({title:'Was steckt hinter deiner digitalen Welt?',chapter:'AUSBLICK',steps:2,source:'g12',
 art:svg(g(0,music(290,250,1.8)+phone(680,240,1.35)+chip(1090,250,1.45,C.teal)+network(1490,250,1.45))+
 g(0,label(290,440,'Playlist')+label(680,440,'App')+label(1090,440,'Computer',C.teal)+label(1490,440,'KI',C.teal))+
 g(1,arrow(410,240,555,240,C.line)+arrow(800,240,960,240,C.line)+arrow(1210,240,1340,240,C.line))+
 g(2,t(864,610,'Informatik P12 · P13',64,C.ink,'middle','font-weight="700"')),
 'Playlist, App, Computer und neuronales Netz werden zu einer digitalen Welt verbunden.'),
 caption:'Dein Ausblick auf die Qualifikationsphase',note:'Einstieg: Welche dieser Anwendungen nutzt ihr täglich? Hinter jeder Anwendung stehen Datenstrukturen, Algorithmen und technische Systeme. Schwerpunkt dieser Präsentation ist das grundlegende Anforderungsniveau der regulären Informatik.'});

function overview(items,chapter){
 const color=chapter==='P12'?C.blue:C.teal, total=items.reduce((a,x)=>a+x[1],0);
 const icons=[(x,y)=>curve(`M${x-46} ${y-24} h92 v65 h-65 v-39 h39`,color,6), (x,y)=>circle(x-48,y,17,C.white,color)+arrow(x-25,y,x+23,y,color)+circle(x+48,y,17,C.white,color), (x,y)=>smallTree(x,y,.72,color), (x,y)=>line(x-70,y-22,x+65,y-22,color,6)+line(x-70,y+22,x+65,y+22,color,6), (x,y)=>shield(x,y,.56,color), (x,y)=>phone(x,y,.5,color)];
 let a='';
 items.forEach(([name,h],i)=>{
  const cols=items.length===6?3:4, row=Math.floor(i/cols),col=i%cols;
  const x=items.length===6?285+col*570:215+col*430,y=items.length===6?102+row*245:235;
  let icon=icons[i](x,y);
  if(chapter==='P13') icon=[smallTree(x,y,.75,color),chip(x,y,.85,color),curve(`M${x-65} ${y+45} L${x-65} ${y-50} M${x-65} ${y+45} L${x+70} ${y+45} M${x-55} ${y+35} Q${x+25} ${y+25} ${x+55} ${y-65}`,color,6),network(x,y,.85,color)][i];
  const names=name.split('|');
  a+=g(items.length===6?Math.min(2,Math.floor(i/2)):i,icon+names.map((n,j)=>t(x,y+106+j*39,n,34,color,'middle','font-weight="600"')).join('')+t(x,y+106+names.length*39,`ca. ${h} Std.`,32,C.muted,'middle'));
 });
 let x=36;const palette=chapter==='P12'?['#1465bd','#367dcd','#5b96da','#86b1e3','#abc8eb','#cbdff3']:['#087d71','#33958b','#64b1a8','#9dd4cd'];
 items.forEach((it,i)=>{const w=1656*it[1]/total;a+=g(items.length===6?3:4,`<rect x="${x}" y="566" width="${w}" height="30" fill="${palette[i]}"/>`+t(x+w/2,640,`${i+1} · ${it[1]} Std.`,28,C.ink,'middle'));x+=w;});
 return svg(a,'Themenlandkarte mit Stundenrichtwerten. Die nummerierten Balkensegmente entsprechen den Themen in Leserichtung.');
}
add({title:'P12: Daten organisieren, Software entwickeln',chapter:'P12 · ÜBERBLICK',hours:'Summe der Richtwerte: 84 Std.',steps:3,
 art:overview([['1 Rekursion',8],['2 Listen',21],['3 Binärbäume',14],['4 Nebenläufige|Prozesse',9],['5 Informations-|sicherheit',6],['6 Softwareprojekt',26]],'P12'),
 caption:'Unterrichtsstunden pro Lernbereich · ca.-Richtwerte',note:'Die sechs Lernbereiche des grundlegenden Anforderungsniveaus bilden die Themenlandkarte. Die Balkenlängen entsprechen den Stundenanteilen. Praktische Softwareentwicklung und Projekt umfassen zusammen 26 Stunden. Die Reihenfolge der Themen in der konkreten Unterrichtsplanung kann variieren.'});

// 03: recursion with an explicit decreasing problem and base case.
const tri=(x,y,size,color)=>`<path d="M${x} ${y} L${x+size} ${y} L${x+size/2} ${y-size*.866} Z" fill="none" stroke="${color}" stroke-width="6"/>`;
function sier(x,y,s,depth){return depth===0?tri(x,y,s,C.blue):sier(x,y,s/2,depth-1)+sier(x+s/2,y,s/2,depth-1)+sier(x+s/4,y-s*.433,s/2,depth-1);}
add({title:'Rekursion: Ein Problem wird kleiner',hours:'ca. 8 Std.',steps:3,
 art:svg(g(0,sier(40,400,360,0)+label(220,480,'Ausgangsfigur'))+g(1,arrow(430,260,560,260,C.line)+sier(590,400,360,1)+label(770,480,'Gleiche Regel'))+
 g(2,arrow(980,260,1110,260,C.line)+sier(1140,400,360,2)+label(1320,480,'Kleinere Teilfiguren'))+
 g(3,rect(1120,530,420,85,C.sand,C.orange)+t(1330,584,'Stopp: klein genug',34,C.orange,'middle')+t(50,605,'Auch bei der Tiefensuche: Schritt für Schritt in die Tiefe.',32,C.muted)),
 'Dreieck, drei kleinere Dreiecke, neun noch kleinere Dreiecke. Eine Abbruchbedingung beendet die Wiederholung.'),
 caption:'Die gleiche Idee – auf einem kleineren Problem.',note:'Beispiel Sierpinski-Dreieck: Zeichne bei ausreichender Größe drei halb so große Teilfiguren, sonst zeichne das kleinste Dreieck. Die Abbruchbedingung verhindert endlose Aufrufe. Im Lernbereich wird auch Tiefensuche in Graphen behandelt.'});

// 04: composite-list objects, separated song contents, explicit references.
function listObject(x,y,name,kind='Knoten',fill=C.white){return rect(x,y,240,100,fill,C.blue,9)+t(x+120,y+46,`${name}:${kind}`,31,C.blue,'middle','text-decoration="underline"')+line(x,y+61,x+240,y+61,C.line,2);}
function songObject(x,y,name,title){return rect(x,y,240,98,C.pale,C.blue,9)+t(x+120,y+37,`${name}:Song`,28,C.blue,'middle','text-decoration="underline"')+t(x+120,y+76,title,30,C.ink,'middle');}
add({title:'Listen: Wie organisiert sich eine Playlist?',hours:'ca. 21 Std.',steps:3,
 art:svg(g(0,listObject(60,80,'k1')+songObject(60,350,'s1','„First Light“')+arrow(180,180,180,345,C.blue)+label(260,278,'inhalt'))+
 g(1,listObject(630,80,'k2')+listObject(1050,80,'k3')+listObject(1450,80,'ende','Abschluss')+
 arrow(870,130,1040,130,C.blue)+arrow(1290,130,1440,130,C.blue)+label(950,105,'nachfolger')+label(1365,105,'nachfolger')+
 songObject(630,350,'s2','„On Repeat“')+songObject(1050,350,'s3','„Night Bus“')+
 arrow(750,180,750,345,C.blue)+arrow(1170,180,1170,345,C.blue))+
 g(1,arrow(300,130,620,130,C.blue)+label(460,105,'nachfolger'),3)+
 g(2,listObject(345,210,'neu','Knoten',C.sand)+songObject(345,450,'s4','„Encore“')+arrow(465,310,465,445,C.blue)+label(515,390,'inhalt'))+
 g(3,curve('M300 130 H330 V260 H335',C.orange,6,true)+curve('M585 260 H605 V130 H620',C.orange,6,true)+t(865,580,'Einfügen: zwei Nachfolgerreferenzen ändern',36,C.orange,'middle')),
 'Objektdiagramm einer einfach verketteten Liste mit drei Knoten und Abschlussobjekt. Jeder Knoten referenziert ein eigenes Songobjekt. Ein neuer Knoten wird zwischen k1 und k2 eingefügt.'),
 caption:'Jeder Knoten kennt seinen Nachfolger.',note:'Einfach verkettete Liste mit Abschlussobjekt im Sinn des Kompositums. Knoten und Songdaten sind getrennte Objekte. Zunächst zeigt k1 auf k2. Der neue Knoten wird vorbereitet, dann werden neu.nachfolger = k2 und k1.nachfolger = neu gesetzt. k2 und k3 bleiben unverändert. Listen ermöglichen auch Stapel (LIFO) und Warteschlange (FIFO).'});

// 05: valid BST and search path for 35.
const treeNodes=[[864,85,40],[510,280,20],[1218,280,60],[330,495,10],[690,495,30],[1040,495,50],[1398,495,70],[800,620,35]];
let bst='';[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[4,7]].forEach(([a,b])=>{const p=treeNodes[a],q=treeNodes[b];bst+=line(p[0],p[1],q[0],q[1],C.line,5);});
bst+=treeNodes.map(([x,y,n])=>node(x,y,n)).join('');
const searchPath=[[0,1],[1,4],[4,7]].map(([a,b])=>{const p=treeNodes[a],q=treeNodes[b];return line(p[0],p[1],q[0],q[1],C.orange,9);}).join('')+ [0,1,4,7].map(i=>{const [x,y,n]=treeNodes[i];return node(x,y,n,C.orange);}).join('');
add({title:'Binärbäume: Schneller zum gesuchten Eintrag',hours:'ca. 14 Std.',steps:2,
 art:svg(g(0,bst)+g(1,rect(40,85,275,90,C.sand,C.orange)+t(177,143,'Gesucht: 35',38,C.orange,'middle'))+g(2,searchPath),
 'Geordneter binärer Suchbaum mit Wurzel 40. Die Suche nach 35 folgt dem Pfad 40, 20, 30, 35.'),caption:'Vergleichen. Links oder rechts. Gefunden.',note:'Im geordneten Suchbaum stehen links kleinere und rechts größere Schlüssel. Suche 35: 35 < 40, 35 > 20, 35 > 30. Dadurch können ganze Teilbäume übersprungen werden. Die Effizienz hängt von der Baumform ab, ein entarteter Baum kann sich wie eine Liste verhalten.'});

// 06: mutually exclusive resource access.
const printer=rect(1330,185,290,190,C.white,C.blue)+rect(1370,105,210,140,C.white,C.blue,7)+rect(1380,280,190,145,C.pale,C.blue,5)+line(1410,325,1540,325,C.blue)+line(1410,355,1510,355,C.blue);
add({title:'Nebenläufigkeit: Zwei Programme, ein Drucker',hours:'ca. 9 Std.',steps:3,
 art:svg(g(0,t(70,120,'Prozess A',42,C.blue)+t(70,440,'Prozess B',42,C.teal)+line(70,175,1150,175,C.line,5)+line(70,495,1150,495,C.line,5)+printer+label(1475,510,'Gemeinsame Ressource'))+
 g(1,arrow(300,175,1315,260,C.blue)+arrow(300,495,1315,310,C.teal)+circle(1060,320,69,C.sand,C.orange)+t(1060,339,'!',62,C.orange,'middle'),3)+
 g(2,t(80,600,'Gleichzeitiger Zugriff: Wer darf zuerst?',38,C.orange),3)+
 g(3,rect(330,128,350,94,C.pale,C.blue)+t(505,188,'A druckt',38,C.blue,'middle')+rect(330,448,350,94,C.mint,C.teal)+t(505,508,'B wartet',38,C.teal,'middle')+arrow(700,175,1315,260,C.blue)+t(80,600,'Synchronisation regelt den Zugriff.',38,C.blue)),
 'Zwei Prozesse fordern denselben Drucker an. Nach einem Konflikt regelt Synchronisation den Zugriff: A druckt, B wartet.'),caption:'Gemeinsame Ressourcen brauchen Abstimmung.',note:'Nebenläufigkeit bedeutet überlappende Ausführungszeiträume. Am Drucker wird der kritische Zugriff durch wechselseitigen Ausschluss geschützt. Nach Freigabe darf B drucken. Im Unterricht folgen Threads, Monitore, Deadlocks und deren Vermeidung.'});

// 07: four security goals around the app.
add({title:'Informationssicherheit: Wie sicher ist deine App?',hours:'ca. 6 Std.',steps:3,
 art:svg(g(0,phone(864,300,1.65)+label(864,545,'Deine App'))+
 g(1,curve('M95 70 L350 70 L350 135',C.orange,6,true)+t(70,40,'Fremder Zugriff?',36,C.orange),2)+
 g(2,line(640,250,735,300,C.line)+shield(150,130,.65)+t(280,150,'Vertraulichkeit',39,C.blue)+t(280,200,'Nur Berechtigte lesen mit.',30,C.muted)+
 line(1140,250,995,300,C.line)+shield(1580,130,.65)+t(1440,150,'Integrität',39,C.blue,'end')+t(1440,200,'Daten bleiben unverfälscht.',30,C.muted,'end'))+
 g(3,line(640,450,735,350,C.line)+shield(150,465,.65,C.teal)+t(280,455,'Verfügbarkeit',39,C.teal)+t(280,505,'Der Dienst bleibt erreichbar.',30,C.muted)+
 line(1140,450,995,350,C.line)+shield(1580,465,.65,C.teal)+t(1440,455,'Authentizität',39,C.teal,'end')+t(1440,505,'Die Identität ist echt.',30,C.muted,'end')+t(864,635,'Zugriffsrechte · Backups · Identitätsprüfung',34,C.ink,'middle')),
 'Eine App mit vier Schutzzielen und ihren Bedeutungen. Zugriffsrechte, Backups und Identitätsprüfung sind Beispiele für Schutzmaßnahmen.'),caption:'Schutzziele helfen, Risiken zu beurteilen.',note:'Die vier Schutzziele sind Vertraulichkeit, Integrität, Verfügbarkeit und Authentizität. Maßnahmen müssen zum Risiko passen: Rechte und Verschlüsselung schützen Vertraulichkeit, Integritätskontrollen Daten, Backups unterstützen Wiederherstellung, Authentifizierung prüft Identitäten. Diskutieren: Welche Folgen hätte ein Ausfall eurer Schulplattform?'});

// 08: software iteration, app output and team.
let project='';const phases=[['Idee',150,215],['Modell',500,215],['Programm',850,215],['Test',1200,215]];
phases.forEach(([s,x,y],i)=>{let icon=i===0?circle(x,y,65,C.sand,C.orange)+t(x,y+22,'?',72,C.orange,'middle'):i===1?smallTree(x,y,.9):i===2?t(x,y+16,'{ }',90,C.blue,'middle'):shield(x,y,.8,C.teal);project+=g(i===0?0:i===3?2:1,icon+label(x,y+150,s)+ (i>0?arrow(x-240,y,x-115,y,C.line):''));});
add({title:'Softwareprojekt: Aus eurer Idee wird eine App',hours:'ca. 26 Std.',steps:3,
 art:svg(project+g(2,phone(1560,215,1.25)+arrow(1300,215,1460,215,C.line))+
 g(3,curve('M1200 405 V505 H500 V405',C.teal,6,true)+t(850,555,'Verbessern und erneut testen',36,C.teal,'middle')+
 circle(100,540,23,C.pale,C.blue)+curve('M60 615 Q100 555 140 615',C.blue,5)+circle(190,540,23,C.mint,C.teal)+curve('M150 615 Q190 555 230 615',C.teal,5)+t(300,600,'Im Team',36,C.ink)),
 'Entwicklungsprozess von der Idee über Modell und Programm zum Test und zur fertigen App. Eine Rückkopplung führt zur Verbesserung des Modells und Programms.'),caption:'Gemeinsam planen, programmieren und verbessern.',note:'Der Lernbereich verbindet grafische Oberflächen, Bibliotheken, MVC, Tests und Refaktorierung mit eigenverantwortlicher Teamarbeit. Ein Versionsverwaltungssystem unterstützt die Zusammenarbeit. Die Grafik zeigt exemplarisch iteratives Vorgehen, die Lernenden vergleichen außerdem Wasserfall und agile Modelle.'});

// 09: all seven eA fields with comparable gA reference values.
const rows12=[['Rekursion','8','8',0],['Listen','21','21',0],['Binärbäume / Bäume','14','16',1],['Funktionsweise eines Rechners','P13: 16','26',1],['Betriebssysteme, Prozesse|und Nebenläufigkeit','9¹','23',1],['Informationssicherheit','6','6',0],['Softwareentwicklung, Projekt','26','40',1]];
let comp12=t(25,35,'Lernbereich',31,C.muted)+t(800,35,'gA',31,C.blue,'middle')+t(980,35,'eA',31,C.orange,'middle');
rows12.forEach(([s,a,b,n],i)=>{const y=93+i*64;comp12+=g(n,line(25,y+25,1050,y+25,C.line,2)+s.split('|').map((v,j)=>t(25,y+(s.includes('|')?-13:0)+j*30,v,30)).join('')+t(800,y,`${a}`,32,C.blue,'middle')+t(980,y,`${b}`,34,n?C.orange:C.ink,'middle','font-weight="650"'));});
comp12+=g(1,smallTree(1170,110,.63,C.orange)+t(1280,115,'Weitere Bäume',31,C.orange)+chip(1170,245,.57,C.orange)+t(1280,235,'Logikgatter',31,C.orange)+t(1280,275,'Zweierkomplement',31,C.orange))+
g(2,line(1115,380,1230,380,C.orange,7)+line(1115,405,1230,405,C.orange,7)+t(1280,390,'Scheduling',31,C.orange)+t(1280,430,'Semaphore',31,C.orange)+shield(1170,535,.5,C.orange)+t(1280,530,'Softwarequalität',31,C.orange)+t(1280,570,'Größeres Projekt',31,C.orange))+
g(3,t(25,600,'¹ gA: Nebenläufige Prozesse',29,C.muted)+t(25,644,'Summe der Richtwerte: gA 84 Std. · eA 140 Std.',36,C.ink));
add({title:'P12: Was kommt im Leistungsfach dazu?',chapter:'P12 · VERGLEICH',hours:'ca. Std. je Lernbereich',steps:3,source:'e12',kind:'comparison',art:svg(comp12,'Vergleich aller sieben Lernbereiche in P12: gemeinsame Inhalte, zusätzliche Rechnerarchitektur sowie vertiefte Bäume, Betriebssysteme und Softwareentwicklung.'),caption:'Rechneraufbau: im eA bereits in P12, im gA erst in P13.',note:'Alle Zahlen sind ca.-Stundenrichtwerte. Unverändert bleiben Rekursion (8), Listen (21) und Informationssicherheit (6). Bäume wachsen auf 16, Betriebssysteme/Prozesse/Nebenläufigkeit auf 23 und das Projekt auf 40 Stunden. Rechnerarchitektur mit Logikgattern und Zweierkomplement erhält in P12 eA 26 Stunden. Der gA-Rechnerlernbereich liegt in P13 mit 16 Stunden, die hier gezeigten P12-Summen enthalten ihn im gA nicht. Bäume zusätzlich z. B. Huffman; Betriebssysteme zusätzlich Scheduling und Semaphore. Projekt zusätzlich Softwareergonomie, Qualitätsmanagement und Observer-Pattern.'});

add({title:'P13: Systeme verstehen, Grenzen erkennen',chapter:'P13 · ÜBERBLICK',hours:'Summe der Richtwerte: 63 Std.',steps:4,source:'g13',art:overview([['1 Sprachen und|Automaten',16],['2 Funktionsweise|eines Rechners',16],['3 Grenzen der|Berechenbarkeit',13],['4 Künstliche|Intelligenz',18]],'P13'),caption:'Unterrichtsstunden pro Lernbereich · ca.-Richtwerte',note:'Die vier Lernbereiche heißen vollständig Formale Sprachen und Automaten, Funktionsweise eines Rechners, Grenzen der Berechenbarkeit und Künstliche Intelligenz. Die Richtwerte ergeben zusammen 63 Unterrichtsstunden.'});

// 11: minimal complete DFA recognizing words ending in 01.
let dfa=arrow(190,320,380,320,C.teal)+node(450,320,'q0',C.teal,65)+node(850,320,'q1',C.teal,65)+node(1250,320,'q2',C.teal,65)+circle(1250,320,54,'none',C.teal,3)+
arrow(520,320,775,320,C.teal)+label(650,295,'0',C.teal)+arrow(920,320,1175,320,C.teal)+label(1050,295,'1',C.teal)+
curve('M410 270 C310 90 600 90 490 270',C.teal,5,true)+label(450,150,'1',C.teal)+
curve('M810 270 C710 90 1000 90 890 270',C.teal,5,true)+label(850,150,'0',C.teal)+
curve('M1210 375 Q1050 520 890 375',C.teal,5,true)+label(1050,470,'0',C.teal)+
curve('M1210 378 Q840 685 490 378',C.teal,5,true)+label(805,595,'1',C.teal);
add({title:'Automaten: Welche Eingaben sind erlaubt?',chapter:'P13',hours:'ca. 16 Std.',steps:3,source:'g13',
 art:svg(g(0,t(864,52,'Binärwörter mit Endung 01',42,C.teal,'middle'))+g(1,dfa)+
 g(2,t(150,620,'Eingabe: 101',40,C.ink)+t(1500,240,'1',45,C.muted,'middle')+t(1500,315,'0',45,C.orange,'middle')+t(1500,390,'1',45,C.orange,'middle'))+
 g(3,circle(1250,320,81,'none',C.orange,7)+t(1450,540,'Akzeptiert',39,C.teal,'middle')+t(1450,590,'q0 → q0 → q1 → q2',29,C.muted,'middle')),
 'Deterministischer endlicher Automat für Binärwörter, die auf 01 enden. Jeder Zustand besitzt je einen Übergang für 0 und 1. Das Wort 101 endet in q2 und wird akzeptiert.'),caption:'Klare Regeln entscheiden, was dazugehört.',note:'Der Automat akzeptiert genau die Binärwörter mit Endung 01. q0: kein passendes Suffix; q1: letztes Zeichen 0; q2: Endung 01. Übergänge: q0 mit 0 nach q1, mit 1 nach q0; q1 mit 0 nach q1, mit 1 nach q2; q2 mit 0 nach q1, mit 1 nach q0. Das Wort 101 durchläuft q0, q0, q1, q2. Der Lernbereich umfasst außerdem Grammatiken, EBNF und Syntaxdiagramme.'});

// 12: architecture and instruction cycle.
add({title:'Rechneraufbau: Was passiert beim Programmstart?',chapter:'P13',hours:'ca. 16 Std.',steps:3,source:'g13',
 art:svg(g(0,rect(600,75,590,250,C.white,C.teal)+t(895,125,'Prozessor',42,C.teal,'middle','font-weight="600"')+rect(635,165,240,115,C.mint,C.teal)+t(755,235,'Steuerwerk',33,C.teal,'middle')+rect(915,165,240,115,C.mint,C.teal)+t(1035,235,'Rechenwerk',33,C.teal,'middle')+
 rect(600,465,590,135,C.white,C.teal)+t(895,515,'Speicher',40,C.teal,'middle')+t(895,565,'Programme und Daten',32,C.muted,'middle')+
 rect(35,205,310,140,C.white,C.teal)+t(190,287,'Eingabe',42,C.teal,'middle')+rect(1390,205,310,140,C.white,C.teal)+t(1545,287,'Ausgabe',42,C.teal,'middle'))+
 g(1,line(190,400,1545,400,C.teal,8)+line(190,345,190,400,C.teal)+line(1545,345,1545,400,C.teal)+line(895,325,895,400,C.teal)+line(895,400,895,465,C.teal)+t(1220,451,'Bussystem',32,C.teal))+
 g(2,arrow(1080,455,1080,340,C.orange,9)+t(1280,560,'Befehl holen',36,C.orange))+
 g(3,rect(35,485,450,110,C.sand,C.orange)+t(260,532,'Verstehen',36,C.orange,'middle')+t(260,576,'und ausführen',36,C.orange,'middle')),
 'Vereinfachtes Von-Neumann-Modell mit Prozessor, Steuerwerk, Rechenwerk, gemeinsamem Programm- und Datenspeicher sowie Ein- und Ausgabe. Das Bussystem verbindet die Komponenten.'),caption:'Befehl holen, verstehen und ausführen.',note:'Von-Neumann-Architektur: Programme und Daten liegen im Speicher. Steuerwerk und Rechenwerk sind Teile des Prozessors, die Komponenten kommunizieren über das Bussystem. Hervorgehoben ist das Holen eines Befehls. Im Unterricht werden Registermaschine, Register und Assemblersprache mithilfe einer Simulation behandelt.'});

// 13: data-derived plot and separate undecidability example.
const plot={x:100,y:530,w:750,h:390};
function points(fn){return Array.from({length:161},(_,i)=>{const n=i/20;return `${plot.x+n/8*plot.w},${plot.y-fn(n)/256*plot.h}`;}).join(' ');}
let axes=arrow(plot.x,plot.y,plot.x+plot.w+28,plot.y,C.ink,4)+arrow(plot.x,plot.y,plot.x,plot.y-plot.h-30,C.ink,4)+t(100,75,'Schritte',32)+t(895,575,'n',32);
for(const v of [0,64,128,192,256]){let y=plot.y-v/256*plot.h;axes+=line(plot.x-10,y,plot.x+plot.w,y,v===0?C.ink:C.line,1)+t(78,y+10,v,28,C.muted,'end');}
for(const n of [0,2,4,6,8]) axes+=t(plot.x+n/8*plot.w,575,n,28,C.muted,'middle');
add({title:'Berechenbarkeit: Kann ein Computer alles lösen?',chapter:'P13',hours:'ca. 13 Std.',steps:3,source:'g13',
 art:svg(g(0,axes+`<polyline points="${points(n=>n)}" fill="none" stroke="${C.teal}" stroke-width="6"/>`+t(190,630,'n',34,C.teal)+t(400,630,'n²',34,C.blue)+t(610,630,'2ⁿ',34,C.orange))+
 g(1,`<polyline points="${points(n=>n*n)}" fill="none" stroke="${C.blue}" stroke-width="6"/><polyline points="${points(n=>2**n)}" fill="none" stroke="${C.orange}" stroke-width="6"/>`)+
 g(2,line(975,70,975,625,C.line,3)+t(1335,110,'Praktische Grenze',42,C.orange,'middle')+t(1335,165,'Zu aufwendig',36,C.muted,'middle'))+
 g(3,t(1335,300,'Prinzipielle Grenze',42,C.teal,'middle')+rect(1060,350,550,130,C.mint,C.teal)+t(1335,405,'Hält jedes beliebige',36,C.teal,'middle')+t(1335,450,'Programm an?',36,C.teal,'middle')+t(1335,555,'Nicht allgemein algorithmisch',30,C.ink,'middle')+t(1335,600,'entscheidbar',36,C.teal,'middle')),
 'Vergleich von n, n Quadrat und 2 hoch n für n von 0 bis 8 auf einer linearen Achse bis 256 Schritte. Davon getrennt das prinzipiell unentscheidbare allgemeine Halteproblem.'),caption:'Zu aufwendig und unentscheidbar sind verschiedene Grenzen.',note:'Links sind Beispiel-Aufwandsfunktionen auf identischen linearen Achsen dargestellt. Exponentielles Wachstum kann Aufgaben praktisch unlösbar machen, obwohl sie algorithmisch lösbar sind. Rechts: Das allgemeine Halteproblem ist unentscheidbar, es gibt keinen Algorithmus, der für jedes beliebige Programm mit beliebiger Eingabe korrekt entscheidet, ob es anhält. Über einzelne Programme kann man sehr wohl entscheiden. Sicherheitsbezug: hoher Aufwand bei Brute-Force-Angriffen.'});

// 14: two distinct ML methods and ethical reflection.
const pts=[[70,70],[100,100],[150,65],[115,140],[180,125],[60,155],[390,240],[420,200],[470,250],[460,300],[380,290],[510,210],[265,50],[310,80],[300,135],[255,115],[350,45],[345,130]];
const clouds=(grouped=false)=>pts.map(([x,y],i)=>circle(1080+x,140+y,13,grouped?[C.blue,C.orange,C.teal][Math.floor(i/6)]:C.muted,'none',0)).join('');
add({title:'Künstliche Intelligenz: Lernen aus Daten',chapter:'P13',hours:'ca. 18 Std.',steps:3,source:'g13',
 art:svg(g(0,t(420,55,'Neuronales Netz',42,C.teal,'middle')+t(1350,55,'Clustering',42,C.teal,'middle')+t(420,565,'Aus Beispielen lernen',34,C.muted,'middle')+t(1350,565,'Ähnliche Daten gruppieren',34,C.muted,'middle'))+
 g(0,clouds(false),2)+g(1,network(420,300,2.25,C.teal)+t(160,505,'Eingabe',30,C.teal,'middle')+t(680,505,'Ausgabe',30,C.teal,'middle')+arrow(70,300,180,300,C.teal)+arrow(660,300,790,300,C.teal))+
 g(2,clouds(true)+circle(1200,250,104,'none',C.blue,3)+circle(1530,390,105,'none',C.orange,3)+circle(1380,230,102,'none',C.teal,3))+
 g(3,t(864,650,'Fair und zuverlässig?',44,C.orange,'middle','font-weight="600"')),
 'Links ein neuronales Netz mit Ein- und Ausgabeschicht sowie verdeckter Schicht. Rechts dieselbe Punktwolke zunächst ohne Gruppen und anschließend mit drei Clustern. Es sind unterschiedliche Verfahren.'),caption:'Daten prägen Ergebnisse – wir prüfen die Folgen.',note:'Neuronale Netze und k-Means sind bereits Inhalte des grundlegenden Niveaus. Links ein schematisches neuronales Netz, rechts beispielhafte Cluster einer zweidimensionalen Punktwolke. Das Netz erzeugt nicht die rechts gezeigten Cluster, beide Grafiken stehen für getrennte Verfahren. Weitere Inhalte sind überwachtes, unüberwachtes und bestärkendes Lernen sowie die ethische Bewertung von KI-Anwendungen.'});

// 15: four compact visual comparisons.
const comp13=[
 {x:35,y:50,title:'Internet der Dinge',a:'gA: kein eigener Lernbereich',b:'eA: ca. 15 Std.',desc:'Sensoren und Aktoren',icon:(x,y)=>chip(x,y,.7,C.orange),s:1},
 {x:900,y:50,title:'Künstliche Intelligenz',a:'gA ca. 18 Std.',b:'eA ca. 34 Std.',desc:'Zusätzlich: Fakten und Regeln',icon:(x,y)=>network(x,y,.8,C.orange),s:1},
 {x:35,y:330,title:'Sprachen und Automaten',a:'gA ca. 16 Std.',b:'eA ca. 24 Std.',desc:'Zusätzlich: Turingmaschinen',icon:(x,y)=>rect(x-75,y-27,150,54,C.white,C.orange,0)+[-50,0,50].map(z=>line(x+z,y-27,x+z,y+27,C.orange,2)).join('')+arrow(x,y-85,x,y-35,C.orange),s:2},
 {x:900,y:330,title:'Algorithmen und Berechenbarkeit',a:'gA ca. 13 Std.',b:'eA ca. 32 Std.',desc:'Strategien · O-Notation · P/NP',icon:(x,y)=>t(x,y+20,'O(n)',49,C.orange,'middle'),s:2}
];
add({title:'P13: Was kommt im Leistungsfach dazu?',chapter:'P13 · VERGLEICH',hours:'ca. Std. je Lernbereich',steps:3,source:'e13',kind:'comparison',
 art:svg(comp13.map(o=>g(o.s,o.icon(o.x+100,o.y+115)+t(o.x+220,o.y+30,o.title,34,C.ink)+t(o.x+220,o.y+92,o.a,30,C.teal)+t(o.x+220,o.y+142,o.b,36,C.orange)+t(o.x+220,o.y+202,o.desc,29,C.muted))).join('')+
 g(0,line(865,20,865,550,C.line,2))+
 g(3,t(864,630,'Summe der Richtwerte: gA 63 Std. · eA 105 Std.',38,C.ink,'middle')),
 'Vier Erweiterungen im Leistungsfach P13: Internet der Dinge, wissensbasierte KI, Turingmaschinen und zusätzliche Algorithmen und Komplexitätstheorie mit den Stundenrichtwerten beider Niveaus.'),caption:'Rechneraufbau im eA bereits in P12.',note:'Vollständige eA-Lernbereiche: Internet der Dinge (15), Künstliche Intelligenz (34), Formale Sprachen und Automaten (24), Algorithmen, Komplexität und Berechenbarkeit (32). Wissensbasierte Systeme kommen in KI hinzu, außerdem umfangreichere praktische Anwendung maschinellen Lernens. Algorithmen umfassen u. a. Lösungsstrategien und Komplexität P/NP. Die Frage P = NP ist offen. Neuronale Netze und k-Means gehören bereits zum gA. Rechneraufbau ist im eA nach P12 verlagert. Quellen für gA-Vergleich: '+urls.g13});

// 16: illustrative possible projects.
add({title:'Was möchtest du selbst entwickeln?',chapter:'DEINE IDEEN',steps:3,source:'g12',
 art:svg(g(0,music(290,230,1.9)+t(290,420,'Playlist-App',44,C.blue,'middle'))+
 g(1,rect(680,125,360,230,C.white,C.blue)+circle(770,240,28,C.pale,C.blue)+rect(910,195,65,65,C.mint,C.teal,5)+arrow(810,240,900,240,C.blue)+t(864,420,'Kleines Spiel',44,C.blue,'middle'))+
 g(2,network(1450,230,1.8,C.teal)+t(1450,420,'Intelligente Anwendung',44,C.teal,'middle'))+
 g(3,line(290,470,864,565,C.line,4)+line(864,470,864,565,C.line,4)+line(1450,470,864,565,C.line,4)+t(864,625,'Welche Idee würdest du ausprobieren?',42,C.ink,'middle')),
 'Drei illustrative Projektideen: Playlist-App, kleines Spiel und intelligente Anwendung. Die Ideen verbinden mehrere Themen der Oberstufe.'),caption:'Illustrative Ideen · die konkrete Projektaufgabe wird im Unterricht festgelegt.',note:'Die Ideen sind unverbindliche Beispiele und keine vorgeschriebenen Lehrplanprojekte. Playlist-App verbindet Listen, GUI und Teamprojekt. Ein Spiel kann Nebenläufigkeit nutzen. Eine intelligente Anwendung zeigt spätere Möglichkeiten aus P13. Zum Abschluss Interessen und Fragen sammeln.'});

add({title:'Quellen und Stundenangaben',chapter:'LEHRPLANPLUS BAYERN',steps:0,source:'g12',art:`<div class="sources">${[['g12','P12 · grundlegendes Anforderungsniveau'],['e12','P12 · erhöhtes Anforderungsniveau'],['g13','P13 · grundlegendes Anforderungsniveau'],['e13','P13 · erhöhtes Anforderungsniveau']].map(([k,s],i)=>`<a href="${urls[k]}" target="_blank" rel="noopener"><span class="source-number">0${i+1}</span><span>${s}<small>Offizieller Fachlehrplan Informatik · Gymnasium</small></span><span aria-hidden="true">↗</span></a>`).join('')}<p>Quellenstand: 8. November 2026</p><p>Stundenangaben: ca.-Richtwerte aus LehrplanPLUS.</p><p class="source-foot">Schwerpunkt: reguläre Informatik · grundlegendes Anforderungsniveau</p></div>`,caption:'Alle Grafiken sind eigens erstellte, vereinfachte Darstellungen.',note:'Offizielle Quellen des Staatsinstituts für Schulqualität und Bildungsforschung (ISB), LehrplanPLUS Bayern. Die Angaben sind Richtwerte je Lernbereich in Unterrichtsstunden und keine Wochenstundenzahlen. Die vier Fachlehrpläne wurden für Inhalte, Umfang und Niveauvergleich herangezogen.'});

const css=`
:root{--ink:${C.ink};--muted:${C.muted};--blue:${C.blue};--teal:${C.teal};--orange:${C.orange};--paper:#fbfcfe}
*{box-sizing:border-box}body{margin:0;background:#e6ecf2;color:var(--ink);font-family:'Segoe UI',Arial,sans-serif;overflow:hidden}button,a{-webkit-tap-highlight-color:transparent}button{font:inherit;cursor:pointer}button:focus-visible,a:focus-visible{outline:5px solid #ae4c0e;outline-offset:5px}
#viewport{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}#stage{position:relative;width:1920px;height:1080px;flex:none;transform:scale(var(--scale,1));background:var(--paper);box-shadow:0 15px 80px #172d3a20;overflow:hidden;transform-origin:center}
.slide{position:absolute;inset:0;display:none;padding:70px 96px 0;--accent:var(--blue)}.slide.active{display:block}.slide.p13{--accent:var(--teal)}.slide.compare{--accent:var(--orange)}.slide:before{content:'';position:absolute;left:0;top:0;width:16px;height:1080px;background:var(--accent)}
.chapter{font-size:28px;font-weight:700;letter-spacing:4px;color:var(--accent);margin:0 0 24px}h1{font-size:60px;letter-spacing:-1.8px;line-height:1.12;font-weight:680;margin:0;max-width:1728px}.hours{position:absolute;top:67px;right:96px;padding:10px 22px;background:#edf3f9;border-radius:7px;color:var(--accent);font-size:29px;font-weight:600}.compare .hours{background:#fff0d9}.art{position:absolute;left:96px;top:234px;width:1728px;height:660px}.art>svg{display:block;width:100%;height:100%;overflow:visible}svg text{font-family:'Segoe UI',Arial,sans-serif}svg *{vector-effect:non-scaling-stroke}.caption{position:absolute;left:96px;right:96px;top:925px;font-size:34px;line-height:1.25;margin:0;color:var(--muted)}
[data-show]{transition:opacity .25s ease;opacity:0;visibility:hidden}[data-show].shown{opacity:1;visibility:visible}aside.notes{display:none}
nav{position:absolute;left:96px;right:96px;top:1008px;height:48px;display:flex;align-items:center;gap:16px;border-top:1px solid #dbe4ec;padding-top:15px;font-size:24px;color:var(--muted)}nav button{border:0;background:none;color:var(--ink);padding:5px 12px;border-radius:5px;font-size:24px}nav button:hover{background:#e6f0fc}nav button:disabled{opacity:.3;cursor:default}nav .spacer{flex:1}#counter{font-variant-numeric:tabular-nums;min-width:255px;text-align:center}#next{background:var(--ink);color:white;padding:7px 20px}#next:disabled{background:#bdc9d0}#progress{position:absolute;left:0;bottom:0;height:5px;background:var(--blue);transition:width .2s}.hint{font-size:22px;color:#617783}
.sources{padding:5px 30px}.sources a{display:flex;align-items:center;gap:32px;color:var(--ink);text-decoration:none;padding:12px 0;border-bottom:2px solid #d9e3ec;font-size:38px}.sources a:hover{color:var(--blue)}.sources small{display:block;color:var(--muted);font-size:28px;margin-top:8px}.source-number{color:var(--blue);font-size:34px;font-weight:650}.sources a>span:last-child{margin-left:auto}.sources p{font-size:31px;margin:14px 0 0}.sources .source-foot{font-size:28px;color:var(--muted)}
dialog{border:0;border-radius:12px;padding:35px;max-width:780px;width:90vw;max-height:85vh;box-shadow:0 15px 100px #172d3a50;color:var(--ink)}dialog::backdrop{background:#172d3a77}dialog h2{font-size:28px;margin:0 0 20px}dialog p{font-size:20px;line-height:1.5}dialog button{padding:10px 20px;border:1px solid #becdd7;border-radius:6px;background:#f3f7fb;font-size:18px}#contents ol{padding-left:35px}#contents li{padding:6px 0}#contents a{color:var(--blue);font-size:18px}#notetext{white-space:pre-line}#notesource{overflow-wrap:anywhere;font-size:16px;color:var(--blue)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
@page{size:1920px 1080px;margin:0}
@media print{body{background:white;overflow:visible}#viewport{position:static;display:block}#stage{width:1920px;height:auto;transform:none!important;box-shadow:none;overflow:visible}.slide,.slide.active{position:relative;display:block!important;width:1920px;height:1080px;break-after:page;page-break-after:always;overflow:hidden;print-color-adjust:exact;-webkit-print-color-adjust:exact}.slide:last-of-type{break-after:auto;page-break-after:auto}.slide:before{height:1080px}[data-show]{opacity:1!important;visibility:visible!important;transition:none!important}[data-hide]{display:none!important}nav,#progress,dialog{display:none!important}.caption{top:950px}}
`;

const html=`<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Informatik P12 und P13 – Ausblick</title><style>${css}</style></head>
<body><main id="viewport"><div id="stage" aria-label="Präsentation Informatik P12 und P13">
${slides.map((s,i)=>`<section class="slide${s.chapter.startsWith('P13')?' p13':''}${s.kind==='comparison'?' compare':''}" id="folie-${i+1}" data-steps="${s.steps}" data-index="${i}" data-kind="${s.kind}" aria-labelledby="title-${i+1}" aria-hidden="true"><header><p class="chapter">${esc(s.chapter)}</p>${s.hours?`<div class="hours">${esc(s.hours)}</div>`:''}<h1 id="title-${i+1}">${esc(s.title)}</h1></header><div class="art">${s.art}</div><p class="caption">${esc(s.caption)}</p><aside class="notes" data-source="${urls[s.source]}">${esc(s.note)}</aside></section>`).join('\n')}
<nav aria-label="Präsentationssteuerung"><button id="previous" aria-label="Einen Schritt zurück">← Zurück</button><span id="counter" aria-live="polite"></span><button id="next" aria-label="Einen Schritt weiter">Weiter →</button><span class="spacer"></span><span class="hint">Klick / Leertaste / Pfeile</span><button id="contentsButton">Folien</button><button id="notesButton" title="Moderationsnotizen (N)">Notizen</button><button id="printButton">Drucken</button><button id="fullscreen" aria-label="Vollbild umschalten">⛶ Vollbild</button></nav><div id="progress"></div>
</div></main><dialog id="contents"><h2>Folienübersicht</h2><ol>${slides.map((s,i)=>`<li><a href="#folie-${i+1}" data-jump="${i}">${esc(s.title)}</a></li>`).join('')}</ol><button data-close>Schließen</button></dialog><dialog id="notes"><h2 id="notetitle"></h2><p id="notetext"></p><a id="notesource" target="_blank" rel="noopener"></a><p><button data-close>Schließen</button></p></dialog><dialog id="notice"><h2>Vollbild</h2><p>Der Browser konnte Vollbild nicht aktivieren. Die Präsentation lässt sich auch im Browserfenster bedienen.</p><button data-close>Schließen</button></dialog>
<script>
(()=>{'use strict';
const slides=[...document.querySelectorAll('.slide')],prev=document.querySelector('#previous'),next=document.querySelector('#next'),counter=document.querySelector('#counter');
let index=0,step=0;
const max=i=>Number(slides[i].dataset.steps);
function readHash(){const m=location.hash.match(/^#folie-(\\d+)(?:-schritt-(\\d+))?$/);if(m){index=Math.max(0,Math.min(slides.length-1,Number(m[1])-1));step=Math.max(0,Math.min(max(index),Number(m[2]||0)));}}
function draw(hash=true){slides.forEach((s,i)=>{s.classList.toggle('active',i===index);s.setAttribute('aria-hidden',String(i!==index));if(i===index){s.dataset.step=step;s.querySelectorAll('[data-show]').forEach(e=>{const visible=Number(e.dataset.show)<=step&&(!e.hasAttribute('data-hide')||step<Number(e.dataset.hide));e.classList.toggle('shown',visible);});}});prev.disabled=index===0&&step===0;next.disabled=index===slides.length-1&&step===max(index);counter.textContent=(index+1)+' / '+slides.length+' · Schritt '+step+'/'+max(index);document.querySelector('#progress').style.width=((index+step/(max(index)+1))/slides.length*100)+'%';if(next.disabled)document.querySelector('#progress').style.width='100%';if(hash)history.replaceState(null,'','#folie-'+(index+1)+(step?'-schritt-'+step:''));document.title='Informatik · '+(index+1)+'/'+slides.length+' · '+slides[index].querySelector('h1').textContent;}
function forward(){if(step<max(index))step++;else if(index<slides.length-1){index++;step=0;}draw();}
function backward(){if(step>0)step--;else if(index>0){index--;step=max(index);}draw();}
function scale(){document.documentElement.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080));}
next.addEventListener('click',forward);prev.addEventListener('click',backward);
document.querySelector('#stage').addEventListener('click',e=>{if(!e.target.closest('button,a,nav,dialog')&&!window.getSelection().toString())forward();});
document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||e.target.closest('input,textarea,select')||e.altKey||e.ctrlKey||e.metaKey)return;if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();forward();}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();backward();}else if(e.key==='Home'){e.preventDefault();index=0;step=0;draw();}else if(e.key==='End'){e.preventDefault();index=slides.length-1;step=max(index);draw();}else if(e.key.toLowerCase()==='n')showNotes();else if(e.key.toLowerCase()==='f')full();});
document.querySelector('#contentsButton').onclick=()=>document.querySelector('#contents').showModal();
document.querySelectorAll('[data-jump]').forEach(a=>a.onclick=e=>{e.preventDefault();index=Number(a.dataset.jump);step=0;draw();document.querySelector('#contents').close();a.blur();});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function showNotes(){const slide=slides[index],note=slide.querySelector('aside.notes');document.querySelector('#notetitle').textContent=slide.querySelector('h1').textContent;document.querySelector('#notetext').textContent=note.textContent;const a=document.querySelector('#notesource');a.href=note.dataset.source;a.textContent='Quelle: '+note.dataset.source;document.querySelector('#notes').showModal();}
document.querySelector('#notesButton').onclick=showNotes;
document.querySelector('#printButton').onclick=()=>window.print();
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{document.querySelector('#notice').showModal();}}
document.querySelector('#fullscreen').onclick=full;document.addEventListener('fullscreenchange',()=>{document.querySelector('#fullscreen').textContent=document.fullscreenElement?'⛶ Fenster':'⛶ Vollbild';scale();});
addEventListener('resize',scale);addEventListener('hashchange',()=>{readHash();draw(false);});
readHash();scale();draw();
})();
</script></body></html>`;
await fs.writeFile(out,html,'utf8');
await fs.writeFile(path.join(root,'tmp/informatik-ausblick-check/slides.json'),JSON.stringify(slides.map(({title,chapter,hours,steps,note})=>({title,chapter,hours,steps,note})),null,2));
console.log(`Created ${out}: ${slides.length} slides, ${slides.reduce((a,s)=>a+s.steps+1,0)} states, ${Buffer.byteLength(html)} bytes.`);
