// The decryption animation is a sequence of semantic frames. Navigation,
// presenter previews and reduced motion render the same final frame.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DECODE = { cipher: 'GUTQFF', key: 'BURGBU', plain: 'FACKEL' };
const ENCODE = { plain: 'WACHTURM', key: 'BURGBURG', cipher: 'XUTNUOIS' };
const POLY = { plain: 'TTTTTTTT', key: 'BURGBURG', cipher: 'UNKZUNKZ' };
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const cellAt = (root, kind, i) => root.querySelector(`.letter-cell[data-kind="${kind}"][data-index="${i}"]`);
function fillRow(root, kind, text, count) {
  root.querySelectorAll(`.letter-cell[data-kind="${kind}"]`).forEach((cell,i) => {
    cell.classList.remove('current');
    const target = cell.querySelector('.cell-text');
    if (target) target.textContent = i < count ? text[i] : '';
    cell.setAttribute('aria-label', kind === 'key' ? `Schlüsselstelle ${i+1}${i<count ? ': '+text[i] : ': leer'}` : `Ergebnisstelle ${i+1}${i<count ? ': '+text[i] : ': leer'}`);
  });
}
function markSquare(root, key, plain, phase, scanCol) {
  root.querySelectorAll('.square .row-active').forEach(e => e.classList.remove('row-active'));
  root.querySelectorAll('.square .hit,.square .scan,.square .trace,.square .plain-hit').forEach(e => e.classList.remove('hit','scan','trace','plain-hit'));
  root.querySelectorAll('.arrow-line,.arrow-head').forEach(e => e.setAttribute('d',''));
  if (!key) return;
  const row = root.querySelector(`.square tr[data-key="${key}"]`);
  row.classList.add('row-active');
  const col = ALPHABET.indexOf(plain);
  if (phase.startsWith('enc-')) {
    if (phase === 'enc-row') return;
    root.querySelectorAll(`.square [data-col="${col}"]`).forEach(e => e.classList.add('trace'));
    root.querySelector(`.square thead [data-col="${col}"]`).classList.add('plain-hit');
    const r = [...'BURG'].indexOf(key), x = (col+1)*44+22, y = (r+1)*40+20;
    root.querySelector('.arrow-line').setAttribute('d',`M ${x} 33 V ${y-14}`);
    root.querySelector('.arrow-head').setAttribute('d',`M ${x-7} ${y-22} L ${x} ${y-12} L ${x+7} ${y-22}`);
    if (phase === 'enc-cross' || phase === 'enc-result') {
      row.querySelector(`td[data-col="${col}"]`).classList.add('hit');
      root.querySelector('.arrow-line').setAttribute('d',`M ${x} 33 V ${y-14} M 36 ${y+14} H ${x-14}`);
      root.querySelector('.arrow-head').setAttribute('d',`M ${x-7} ${y-22} L ${x} ${y-12} L ${x+7} ${y-22} M ${x-22} ${y+7} L ${x-12} ${y+14} L ${x-22} ${y+21}`);
    }
    return;
  }
  if (phase === 'search') row.querySelector(`td[data-col="${scanCol}"]`).classList.add('scan');
  if (['found','up','result','encrypt'].includes(phase)) row.querySelector(`td[data-col="${col}"]`).classList.add('hit');
  if (['up','result','encrypt'].includes(phase)) {
    root.querySelectorAll(`.square [data-col="${col}"]`).forEach(e => e.classList.add('trace'));
    root.querySelector(`.square thead [data-col="${col}"]`).classList.add('plain-hit');
    const r = [...'BURG'].indexOf(key), x = (col+1)*44+22, y = (r+1)*40+20;
    if (phase !== 'encrypt') {
      root.querySelector('.arrow-line').setAttribute('d',`M ${x} ${y-13} V 29`);
      root.querySelector('.arrow-head').setAttribute('d',`M ${x-7} 37 L ${x} 27 L ${x+7} 37`);
    }
  }
}
function encodeFrames(step) {
  if (step === 0) return [];
  if (step === 1) return [...Array.from({length:8},(_,i)=>({phase:'key',i,ms:500})),{phase:'key-done',ms:500}];
  const i=Math.min(7,step-2);
  return [{phase:'row',i,ms:700},{phase:'column',i,ms:850},{phase:'cross',i,ms:850},{phase:'result',i,ms:700}];
}
const lastEncodeFrame = step => encodeFrames(step).length-1;
function renderEncode(root,step,frameIndex) {
  const frame=encodeFrames(step)[Math.max(0,frameIndex)];
  const flight=root.querySelector('.key-flight');
  flight.classList.remove('flying');flight.textContent='';
  root.querySelectorAll('.letter-cell.current').forEach(e=>e.classList.remove('current'));
  root.querySelectorAll('.encode-phases li').forEach(e=>e.classList.remove('phase-active'));
  markSquare(root);
  let keyCount=0, cipherCount=0, message='';
  if(step===1&&frame){
    keyCount=frame.phase==='key-done' ? 8 : frame.i;
    if(frame.phase==='key'){
      const i=frame.i,left=166+i*60+(i>3 ? 10 : 0);
      if(root.dataset.animationManual==='true')keyCount=i+1;
      else{
        flight.style.left=`${left}px`;
        flight.style.setProperty('--flight-x',`${780-left}px`);
        flight.textContent=ENCODE.key[i];
        void flight.offsetWidth;flight.classList.add('flying');
      }
      message=i<4 ? `Schlüsselwort legen: ${ENCODE.key[i]} steht über ${ENCODE.plain[i]}.` : `BURG wird wiederholt: ${ENCODE.key[i]} steht über ${ENCODE.plain[i]}.`;
      cellAt(root,'plain',i).classList.add('current');
    }else message='BURG wird wiederholt: BURGBURG steht über WACHTURM.';
  }else if(step>=2&&frame){
    keyCount=8;
    const i=frame.i,key=ENCODE.key[i],plain=ENCODE.plain[i],cipher=ENCODE.cipher[i];
    const phase=step>=10 ? 'result' : frame.phase;
    cipherCount=i+(phase==='result' ? 1 : 0);
    root.querySelectorAll('.encode-phases li')[{row:0,column:1,cross:2,result:3}[phase]].classList.add('phase-active');
    markSquare(root,key,plain,{row:'enc-row',column:'enc-column',cross:'enc-cross',result:'enc-result'}[phase]);
    message={row:`Schlüssel ${key}: Zeile ${key} wählen.`,column:`Klartext ${plain}: Spalte ${plain} wählen und nach unten gehen.`,cross:`Zeile ${key} und Spalte ${plain} treffen sich bei ${cipher}.`,result:`${plain} mit Schlüssel ${key} ergibt Geheimtext ${cipher}.`}[phase];
    if(i===5&&phase==='result')message='U mit U ergibt O: 20 + 20 − 26 = 14.';
    fillRow(root,'key',ENCODE.key,keyCount);
    fillRow(root,'cipher',ENCODE.cipher,cipherCount);
    ['key','plain'].forEach(kind=>cellAt(root,kind,i).classList.add('current'));
    if(phase==='result')cellAt(root,'cipher',i).classList.add('current');
    root.dataset.lookupPhase=phase;root.dataset.lookupIndex=String(i);
    root.dataset.encodedCount=String(cipherCount);
    root.querySelector('.encode-status').textContent=message;
    return;
  }
  fillRow(root,'key',ENCODE.key,keyCount);
  fillRow(root,'cipher',ENCODE.cipher,cipherCount);
  root.dataset.lookupPhase=step ? frame?.phase ?? 'idle' : 'idle';
  root.dataset.lookupIndex='-1';root.dataset.encodedCount=String(cipherCount);
  root.querySelector('.encode-status').textContent=message;
}
function decodeFrames(step) {
  if (step === 0) return [];
  if (step === 1) return [...Array.from({length:6},(_,i)=>({phase:'key',i,ms:500})),{phase:'key-done',ms:500}];
  const i = Math.min(5, step-2), col = ALPHABET.indexOf(DECODE.plain[i]);
  return [{phase:'row',i,ms:650}, ...Array.from({length:col+1},(_,scanCol)=>({phase:'search',i,scanCol,ms:55})), {phase:'found',i,ms:700},{phase:'up',i,ms:850},{phase:'result',i,ms:650}];
}
const lastDecodeFrame = step => decodeFrames(step).length-1;
function renderDecode(root, step, frameIndex) {
  const frames = decodeFrames(step), frame = frames[Math.max(0,frameIndex)];
  const flight = root.querySelector('.key-flight');
  flight.classList.remove('flying');
  flight.textContent = '';
  root.querySelectorAll('.letter-cell.current').forEach(e=>e.classList.remove('current'));
  root.querySelectorAll('.decode-phases li').forEach(e=>e.classList.remove('phase-active'));
  markSquare(root);
  let keyCount = 0, plainCount = 0, message = '';
  if (step === 1 && frame) {
    keyCount = frame.phase === 'key-done' ? 6 : frame.i;
    if (frame.phase === 'key') {
      const i=frame.i, left=166+i*60+(i>3 ? 10 : 0);
      if(root.dataset.animationManual==='true'){
        keyCount=i+1;
      }else{
        flight.style.left = `${left}px`;
        flight.style.setProperty('--flight-x',`${780-left}px`);
        flight.textContent = DECODE.key[i];
        // A new DOM animation begins even when two consecutive frames use the same class.
        void flight.offsetWidth;
        flight.classList.add('flying');
      }
      message = i < 4 ? `Schlüsselwort legen: ${DECODE.key[i]} steht über ${DECODE.cipher[i]}.` : `BURG beginnt erneut: ${DECODE.key[i]} steht über ${DECODE.cipher[i]}.`;
      cellAt(root,'cipher',i).classList.add('current');
    } else message = 'BURG wird wiederholt: BURGBU steht über GUTQFF.';
  } else if (step >= 2 && frame) {
    keyCount=6;
    const i=frame.i, key=DECODE.key[i], cipher=DECODE.cipher[i], plain=DECODE.plain[i];
    const phase = step>=8 ? 'result' : frame.phase;
    plainCount=i+(phase==='result' ? 1 : 0);
    const label = {row:0,search:1,found:1,up:2,result:3}[phase];
    root.querySelectorAll('.decode-phases li')[label].classList.add('phase-active');
    markSquare(root,key,plain,phase,frame.scanCol);
    message = {row:`Schlüssel ${key}: Zeile ${key} wählen.`,search:`Geheimtext ${cipher} in Zeile ${key} suchen.`,found:`${cipher} gefunden: In dieser Spalte steht oben der Klartext.`,up:`Von ${cipher} senkrecht nach oben: Klartext ${plain}.`,result:`${cipher} mit Schlüssel ${key} ergibt Klartext ${plain}.`}[phase];
    if (i===5 && phase==='result') message = 'F mit U ergibt L: 5 − 20 + 26 = 11.';
    root.dataset.lookupPhase=phase;
    root.dataset.lookupIndex=String(i);
    fillRow(root,'key',DECODE.key,keyCount);
    fillRow(root,'plain',DECODE.plain,plainCount);
    ['key','cipher'].forEach(kind=>cellAt(root,kind,i).classList.add('current'));
    if (phase==='result') cellAt(root,'plain',i).classList.add('current');
    root.querySelector('.decode-status').textContent=message;
    root.dataset.decodedCount=String(plainCount);
    return;
  }
  root.dataset.lookupPhase=step ? frame?.phase ?? 'idle' : 'idle';
  root.dataset.lookupIndex='-1';
  fillRow(root,'key',DECODE.key,keyCount);
  fillRow(root,'plain',DECODE.plain,plainCount);
  root.querySelector('.decode-status').textContent=message;
  root.dataset.decodedCount=String(plainCount);
}
function renderPoly(root, step, frameIndex) {
  const count = step ? Math.max(0,Math.min(8,frameIndex)) : 0;
  fillRow(root,'key',POLY.key,count);
  fillRow(root,'cipher',POLY.cipher,count);
  root.querySelectorAll('.letter-cell.current').forEach(e=>e.classList.remove('current'));
  if (count) {
    const i=count-1;
    ['key','plain','cipher'].forEach(kind=>cellAt(root,kind,i).classList.add('current'));
    markSquare(root,POLY.key[i],'T','encrypt');
    const shift=ALPHABET.indexOf(POLY.key[i]);
    root.querySelector('.poly-status').textContent=`T mit ${POLY.key[i]}: um ${shift} Stellen verschieben ergibt ${POLY.cipher[i]}.${i===4 ? ' BURG beginnt wieder bei B.' : ''}`;
  } else { markSquare(root); root.querySelector('.poly-status').textContent=''; }
  root.dataset.encodedCount=String(count);
}
function makeController(root, render, getFrames, finalIndex) {
  let outer=0, frame=-1, playing=false, timer=0;
  const playButton=root.querySelector('[data-animation="play"]');
  const stepButton=root.querySelector('[data-animation="step"]');
  const final=()=>finalIndex(outer);
  const update=()=>{
    playButton.textContent=playing ? 'Pause' : frame>=final() ? 'Nochmal' : 'Start';
    stepButton.disabled=frame>=final();
    root.dataset.animationPlaying=String(playing);
    root.dataset.animationFrame=String(frame);
    root.classList.toggle('animation-paused',!playing);
  };
  function pause(){ playing=false; clearTimeout(timer); update(); }
  function draw(){ render(root,outer,frame); update(); }
  function finish(){ pause();frame=final();draw(); }
  function tick(){
    if(!playing)return;
    if(frame>=final()){pause();return;}
    frame++; draw();
    if(frame>=final()){pause();return;}
    timer=setTimeout(tick,getFrames(outer)[frame]?.ms ?? 700);
  }
  function play(){
    if(reducedMotion()){finish();return;}
    root.dataset.animationManual='false';
    if(frame>=final())frame=-1;
    playing=true;tick();
  }
  root.querySelector('.animation-controls').addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    const action=button.dataset.animation;
    if(action==='play')playing ? pause() : play();
    if(action==='step'){
      pause();
      root.dataset.animationManual='true';
      if(frame<final()){
        frame++;
        const frames=getFrames(outer);
        // The moving search is one semantic phase when demonstrated manually.
        if(frames[frame]?.phase==='search'){
          while(frame<final()&&frames[frame]?.phase==='search')frame++;
        }
        draw();
      }
    }
    if(action==='restart'){pause();frame=-1;play();}
  });
  return {
    sync(step,fresh){
      if(step===outer&&!fresh)return;
      pause();outer=step;
      root.dataset.animationManual='false';
      const canPlay=step>0 && (root.classList.contains('decode-slide') ? step<8 : root.classList.contains('encode-slide') ? step<10 : step===1);
      if(fresh&&canPlay&&!reducedMotion()){frame=-1;play();}
      else {frame=final();draw();}
    },finish,pause
  };
}
const encodeController=makeController(document.querySelector('.encode-slide'),renderEncode,encodeFrames,lastEncodeFrame);
const decodeController=makeController(document.querySelector('.decode-slide'),renderDecode,decodeFrames,lastDecodeFrame);
const polyFrames=()=>Array.from({length:9},()=>({ms:700}));
const polyController=makeController(document.querySelector('.poly-slide'),renderPoly,polyFrames,step=>step ? 8 : -1);
// Initial dynamic rows must also be blank in the presenter's source deck.
renderEncode(document.querySelector('.encode-slide'),0,-1);
renderDecode(document.querySelector('.decode-slide'),0,-1);
renderPoly(document.querySelector('.poly-slide'),0,-1);
