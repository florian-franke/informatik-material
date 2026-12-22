import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const deps=process.env.CODEX_PRESENTATION_NODE_MODULES;
assert.ok(deps,'Set CODEX_PRESENTATION_NODE_MODULES');
const {chromium}=await import(pathToFileURL(path.join(deps,'playwright/index.mjs')).href);
const browser=await chromium.launch({headless:true,executablePath:process.env.CODEX_BROWSER_EXECUTABLE});
const output=path.join(root,'tmp/cryptocastle-teil-2-check');
await fs.mkdir(output,{recursive:true});
const file=path.join(root,'inf11/2-Codierung/Wiederholungspräsentationen/Inf11-Cryptocastle-Skript-2-Freimaurer-Vigenere.html');
const url=pathToFileURL(file).href;
const errors=[], failures=[];
const context=await browser.newContext({viewport:{width:1280,height:720},offline:true});
const page=await context.newPage();
page.on('pageerror',e=>errors.push(e.message));
const hashes=[];
const maxSteps=[4,0,10,8,5,3];
async function go(slide,step=0){
  await page.goto(url+`#folie-${slide}${step ? '-schritt-'+step : ''}`);
  await page.waitForFunction(()=>document.querySelector('.slide.active'));
}
async function bounds(){
 return page.locator('.slide.active').evaluate(slide=>{
   const outer=slide.getBoundingClientRect();
   const visible=e=>{const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&e.getBoundingClientRect().width>0;};
   const overflow=[];
   for(const e of slide.querySelectorAll('header,.prompt,table,.letter-block,.side-note,.key-source,.decode-phases,.encode-phases,.full-square-label,.full-key-label,.full-square-note,.animation-status,.animation-controls,.full-result,.symmetry,.identity-note,.security-factor,.security-limit,.poly-explanation')){
     if(!visible(e))continue;
     const r=e.getBoundingClientRect();
     if(r.left<outer.left-1||r.right>outer.right+1||r.top<outer.top-1||r.bottom>outer.bottom+1)overflow.push({tag:e.className||e.tagName,rect:[r.x,r.y,r.width,r.height]});
   }
   const p=slide.querySelector('.prompt')?.getBoundingClientRect();
   for(const e of slide.querySelectorAll('.letter-block,.comparison,.key-counts')){
     const r=e.getBoundingClientRect();if(p&&visible(e)&&r.top<p.bottom+10)overflow.push({overlap:'prompt',className:e.className});
   }
   for(const [a,b] of [['.comparison','.symmetry'],['.key-counts','.identity-note'],['.identity-note','.security-factor'],['.security-factor','.security-limit']]){
     const ea=slide.querySelector(a),eb=slide.querySelector(b);
     if(ea&&eb&&visible(ea)&&visible(eb)&&ea.getBoundingClientRect().bottom>eb.getBoundingClientRect().top-6)overflow.push({overlap:[a,b]});
   }
   const phases=slide.querySelector('.encode-phases,.decode-phases');
   const grid=slide.querySelector('.square-wrap');
   if(phases&&grid&&visible(phases)&&phases.getBoundingClientRect().bottom>grid.getBoundingClientRect().top-8)overflow.push({overlap:'phases and square'});
   return overflow;
 });
}
try{
 await go(1);
 assert.equal(await page.locator('.slide').count(),6);
 // Template comparison and every stable navigation state, with real offline loading.
 for(let s=1;s<=6;s++){
   for(let step=0;step<=maxSteps[s-1];step++){
     await go(s,step);
     const hash=await page.evaluate(()=>location.hash);hashes.push(hash);
     assert.equal(await page.locator('.slide.active').getAttribute('id'),`folie-${s}`);
     assert.equal(await page.locator('.slide.active').getAttribute('data-revealed'),String(step));
     const hidden=await page.locator('.slide.active .reveal-step').evaluateAll(elements=>elements.filter(e=>Number(e.dataset.step)>Number(e.closest('.slide').dataset.revealed)).every(e=>getComputedStyle(e).visibility==='hidden'));
     assert.ok(hidden,`premature answer ${hash}`);
     const issues=await bounds();if(issues.length)failures.push({hash,issues});
     if(s===3&&step>=2){
       const i=Math.min(7,step-2);
       assert.equal(await page.locator('.encode-slide .square .hit').textContent(),'XUTNUOIS'[i]);
       assert.equal(await page.locator('.encode-slide .square .plain-hit').textContent(),'WACHTURM'[i]);
       assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'XUTNUOIS'.slice(0,i+1));
     }
     if(s===4&&step>=2){
       const i=Math.min(5,step-2);
       assert.equal(await page.locator('.decode-slide .square .hit').textContent(),'GUTQFF'[i]);
       assert.equal(await page.locator('.decode-slide .square .plain-hit').textContent(),'FACKEL'[i]);
       assert.equal((await page.locator('.decode-slide .plain .cell-text').allTextContents()).join(''),'FACKEL'.slice(0,i+1));
     }
     await page.screenshot({path:path.join(output,`slide-${s}-step-${step}.png`)});
   }
 }
 assert.equal(hashes.length,36);
 await go(3,10);
 assert.equal((await page.locator('.encode-slide .key .cell-text').allTextContents()).join(''),'BURGBURG');
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'XUTNUOIS');
 await go(4,8);
 assert.equal((await page.locator('.decode-slide .plain .cell-text').allTextContents()).join(''),'FACKEL');
 await go(6,3);
 assert.equal((await page.locator('.poly-slide .cipher .cell-text').allTextContents()).join(''),'UNKZUNKZ');
 // All 676 entries are independently checked; the static overview has no extra reveal state.
 await go(2);
 assert.equal(await page.locator('.full-square tr').count(),27);
 assert.equal(await page.locator('.full-square td').count(),676);
 assert.equal(await page.locator('.full-square-slide .reveal-step').count(),0);
 const squareCorrect=await page.locator('.full-square tbody tr').evaluateAll(rows=>rows.every((row,r)=>[...row.querySelectorAll('td')].every((cell,c)=>cell.textContent===String.fromCharCode(65+(r+c)%26))));
 assert.ok(squareCorrect);
 await page.locator('#next').click();assert.equal(await page.evaluate(()=>location.hash),'#folie-3');
 await page.locator('#previous').click();assert.equal(await page.evaluate(()=>location.hash),'#folie-2');
 // Forward/back navigation traverses the same 36 states; reduced motion settles immediately.
 await page.emulateMedia({reducedMotion:'reduce'});
 await go(1);
 for(let i=0;i<hashes.length-1;i++){
   await page.locator('#next').click();
   const expected=hashes[i+1];assert.equal(await page.evaluate(()=>location.hash),expected);
 }
 assert.equal(await page.locator('#next').isDisabled(),true);
 for(let i=hashes.length-2;i>=0;i--){
   await page.locator('#previous').click();assert.equal(await page.evaluate(()=>location.hash),hashes[i]);
 }
 assert.equal(await page.locator('#previous').isDisabled(),true);
 await page.keyboard.press('ArrowRight');assert.match(await page.evaluate(()=>location.hash),/folie-1-schritt-1/);
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>location.hash),'#folie-1');
 await page.keyboard.press('End');assert.equal(await page.evaluate(()=>location.hash),'#folie-6-schritt-3');
 await page.keyboard.press('Home');assert.equal(await page.evaluate(()=>location.hash),'#folie-1');
 // Encryption animation uses the same key laying and four independent lookup phases.
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go(3);await page.locator('#next').click();
 await page.locator('.encode-slide [data-animation="play"]').click();
 assert.equal(await page.locator('.encode-slide').getAttribute('data-animation-playing'),'false');
 await page.screenshot({path:path.join(output,'encode-key-flight.png')});
 for(let i=0;i<8;i++)await page.locator('.encode-slide [data-animation="step"]').click();
 assert.equal((await page.locator('.encode-slide .key .cell-text').allTextContents()).join(''),'BURGBURG');
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'');
 await page.locator('#next').click();
 await page.locator('.encode-slide [data-animation="play"]').click();
 assert.equal(await page.locator('.encode-slide').getAttribute('data-lookup-phase'),'row');
 await page.locator('.encode-slide [data-animation="step"]').click();
 assert.equal(await page.locator('.encode-slide').getAttribute('data-lookup-phase'),'column');
 assert.equal(await page.locator('.encode-slide .square .plain-hit').textContent(),'W');
 assert.equal(await page.locator('.encode-slide .square .hit').count(),0);
 await page.screenshot({path:path.join(output,'encode-column-W.png')});
 await page.locator('.encode-slide [data-animation="step"]').click();
 assert.equal(await page.locator('.encode-slide .square .hit').textContent(),'X');
 assert.match(await page.locator('.encode-slide .arrow-line').getAttribute('d'),/ H /);
 await page.screenshot({path:path.join(output,'encode-cross-X.png')});
 await page.locator('.encode-slide [data-animation="step"]').click();
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'X');
 await page.locator('.encode-slide [data-animation="restart"]').click();await page.locator('#next').click();
 await page.waitForFunction(()=>document.querySelector('.encode-slide').dataset.animationPlaying==='false');
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'XU');
 await page.locator('#previous').click();
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'X');
 await page.emulateMedia({reducedMotion:'reduce'});await go(3,1);await page.locator('#next').click();
 assert.equal((await page.locator('.encode-slide .cipher .cell-text').allTextContents()).join(''),'X');
 assert.equal(await page.locator('.encode-slide').getAttribute('data-animation-playing'),'false');
 // Decode animation: repeated key layout, manual semantic phases, and actual timed completion.
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go(4);
 await page.locator('#next').click();
 await page.locator('.decode-slide [data-animation="play"]').click(); // pause on first flying character
 assert.equal(await page.locator('.decode-slide').getAttribute('data-animation-playing'),'false');
 await page.screenshot({path:path.join(output,'decode-key-flight.png')});
 for(let i=0;i<6;i++)await page.locator('.decode-slide [data-animation="step"]').click();
 assert.equal((await page.locator('.decode-slide .key .cell-text').allTextContents()).join(''),'BURGBU');
 assert.match(await page.locator('.decode-status').textContent(),/wiederholt/);
 await page.locator('#next').click();
 await page.locator('.decode-slide [data-animation="play"]').click();
 assert.equal(await page.locator('.decode-slide').getAttribute('data-lookup-phase'),'row');
 await page.locator('.decode-slide [data-animation="step"]').click();
 assert.equal(await page.locator('.decode-slide').getAttribute('data-lookup-phase'),'found');
 assert.equal(await page.locator('.decode-slide .square .hit').textContent(),'G');
 await page.screenshot({path:path.join(output,'decode-found-G.png')});
 await page.locator('.decode-slide [data-animation="step"]').click();
 assert.equal(await page.locator('.decode-slide .square .plain-hit').textContent(),'F');
 assert.ok((await page.locator('.decode-slide .arrow-line').getAttribute('d')).length>0);
 await page.screenshot({path:path.join(output,'decode-up-to-F.png')});
 await page.locator('.decode-slide [data-animation="step"]').click();
 assert.equal(await page.locator('.decode-slide .plain .cell-text').first().textContent(),'F');
 // Restart then move on during an active lookup: old timer must never overwrite the next letter.
 await page.locator('.decode-slide [data-animation="restart"]').click();
 await page.locator('#next').click();
 await page.waitForFunction(()=>document.querySelector('.decode-slide').dataset.animationPlaying==='false');
 assert.equal(await page.locator('.decode-slide').getAttribute('data-lookup-index'),'1');
 assert.equal((await page.locator('.decode-slide .plain .cell-text').allTextContents()).join(''),'FA');
 await page.locator('#previous').click();
 assert.equal((await page.locator('.decode-slide .plain .cell-text').allTextContents()).join(''),'F');
 // Last-letter wraparound, reduced motion and complete polyalphabetic replay.
 await page.emulateMedia({reducedMotion:'reduce'});
 await go(4,6);await page.locator('#next').click();
 assert.equal(await page.locator('.decode-slide .square .hit').textContent(),'F');
 assert.equal(await page.locator('.decode-slide .square .plain-hit').textContent(),'L');
 assert.equal((await page.locator('.decode-slide .plain .cell-text').allTextContents()).join(''),'FACKEL');
 await page.locator('.decode-slide [data-animation="restart"]').click();
 assert.equal(await page.locator('.decode-slide').getAttribute('data-animation-playing'),'false');
 await page.emulateMedia({reducedMotion:'no-preference'});
 await go(6);await page.locator('#next').click();
 await page.waitForFunction(()=>document.querySelector('.poly-slide').dataset.animationPlaying==='false');
 assert.equal((await page.locator('.poly-slide .cipher .cell-text').allTextContents()).join(''),'UNKZUNKZ');
 // Presenter previews are static, correspond to the next outer click, and accept remote commands.
 await go(4,1);
 const popupPromise=page.waitForEvent('popup');await page.locator('#open-presenter').click();
 const presenter=await popupPromise;presenter.on('pageerror',e=>errors.push(e.message));
 await presenter.waitForSelector('#presenter-current-stage .slide');
 assert.equal((await presenter.locator('#presenter-current-stage .key .cell-text').allTextContents()).join(''),'BURGBU');
 assert.equal((await presenter.locator('#presenter-next-stage .plain .cell-text').allTextContents()).join(''),'F');
 await presenter.screenshot({path:path.join(output,'presenter-decode.png')});
 await page.emulateMedia({reducedMotion:'reduce'});
 await presenter.locator('#presenter-next').click();
 await page.waitForFunction(()=>location.hash==='#folie-4-schritt-2');
 assert.equal((await presenter.locator('#presenter-next-stage .plain .cell-text').allTextContents()).join(''),'FA');
 await presenter.close();
 // Presenter crosses the new overview directly and previews animated encryption statically.
 await go(1,4);
 const overviewPopupPromise=page.waitForEvent('popup');await page.locator('#open-presenter').click();
 const overviewPresenter=await overviewPopupPromise;
 await overviewPresenter.waitForSelector('#presenter-next-stage .full-square');
 assert.equal(await overviewPresenter.locator('#presenter-next-stage .full-square td').count(),676);
 await overviewPresenter.locator('#presenter-next').click();
 await page.waitForFunction(()=>location.hash==='#folie-2');
 assert.equal(await overviewPresenter.locator('#presenter-current-stage .full-square td').count(),676);
 await overviewPresenter.locator('#presenter-next').click();
 await page.waitForFunction(()=>location.hash==='#folie-3');
 assert.equal((await overviewPresenter.locator('#presenter-next-stage .key .cell-text').allTextContents()).join(''),'BURGBURG');
 await overviewPresenter.screenshot({path:path.join(output,'presenter-encode.png')});
 await overviewPresenter.close();
 // Screen scaling retains the same geometry and readable complete content.
 for(const [width,height] of [[960,540],[1600,900]]){
   await page.setViewportSize({width,height});
   for(let s=1;s<=6;s++){
     await go(s,maxSteps[s-1]);const issues=await bounds();if(issues.length)failures.push({size:[width,height],slide:s,issues});
   }
 }
 await page.setViewportSize({width:1280,height:720});
 const first=await context.newPage();
 await first.goto(pathToFileURL(path.join(root,'inf11/2-Codierung/Wiederholungspräsentationen/Inf11-Cryptocastle-Skript-1-Winkeralphabet-Caesar.html')).href);
 await first.screenshot({path:path.join(output,'reference-teil-1.png')});await first.close();
 assert.deepEqual(errors,[],'Browser errors');
 await fs.writeFile(path.join(output,'report.json'),JSON.stringify({states:hashes.length,errors,failures},null,2));
 assert.deepEqual(failures,[],'Layout errors (see report.json)');
 console.log('PASS: 36 states, forward/back, keyboard, timed/manual/reduced-motion animations, presenter, offline, scaling.');
}finally{await browser.close();}
