import { chromium } from 'file:///C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1110-973-0_26.1110.973.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir='C:/Users/Franke/Documents/git/informatik-material/tmp/cyberangriffe-check';
const url='file:///C:/Users/Franke/Documents/git/informatik-material/Cyberangriffe-November-2026.html';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
try{
const context=await browser.newContext({viewport:{width:1600,height:900}});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(url);
const checks=[];
for(let i=0;i<7;i++){
 await page.evaluate(i=>{location.hash='folie-'+(i+1)},i);
 await page.waitForFunction(i=>document.querySelector('.slide.active').id==='folie-'+(i+1),i);
 const check=await page.locator('.slide.active').evaluate(s=>({title:s.querySelector('h1').textContent,foot:s.querySelector('.foot').getBoundingClientRect().top,bottom:Math.max(...[...s.children].filter(e=>!e.classList.contains('foot')).map(e=>e.getBoundingClientRect().bottom))}));checks.push(check);
 assert.ok(check.bottom<check.foot,JSON.stringify(check));
 await page.screenshot({path:dir+'/slide-'+(i+1)+'.png'});
}
await page.keyboard.press('Home');assert.equal(await page.locator('#counter').textContent(),'1 / 7');
await page.keyboard.press('Space');assert.equal(await page.locator('#counter').textContent(),'2 / 7');
await page.keyboard.press('ArrowLeft');assert.equal(await page.locator('#counter').textContent(),'1 / 7');
await page.click('#contents-button');await page.click('[data-jump="4"]');assert.equal(await page.locator('#counter').textContent(),'5 / 7');
await page.click('#sources-button');assert.equal(await page.locator('#sources li').count(),10);await page.keyboard.press('Escape');
await page.click('#notes-button');assert.ok((await page.locator('#notes-text').textContent()).includes('Bibliothek'));await page.keyboard.press('Escape');
const popup=context.waitForEvent('page');await page.click('#presenter-button');const presenter=await popup;await presenter.waitForLoadState();await presenter.click('#presenter-next');await page.waitForFunction(()=>document.querySelector('#counter').textContent==='6 / 7');
await page.click('#previous');await presenter.waitForFunction(()=>document.querySelector('#presenter-count').textContent==='5 / 7');await presenter.close();
await page.setViewportSize({width:1280,height:720});await page.keyboard.press('Home');await page.screenshot({path:dir+'/projector-1280.png'});
await page.setViewportSize({width:390,height:844});const mobile=await page.locator('#deck').boundingBox();assert.ok(mobile.width<=391);await page.setViewportSize({width:1600,height:900});
await page.emulateMedia({media:'print'});assert.equal(await page.locator('.slide:visible').count(),7);
assert.deepEqual(errors,[]);await fs.writeFile(dir+'/results.json',JSON.stringify({checks,errors,navigation:true,presenterSync:true,sources:10,printSlides:7},null,2));
await fs.writeFile(dir+'/contact.html',`<!doctype html><html><body style="margin:0;background:#777;display:grid;grid-template-columns:1fr 1fr;gap:12px">${checks.map((_,i)=>`<img src="slide-${i+1}.png" style="width:100%">`).join('')}</body></html>`);
await page.emulateMedia({media:'screen'});await page.setViewportSize({width:1600,height:1900});await page.goto('file:///'+dir+'/contact.html');await page.screenshot({path:dir+'/contact.png',fullPage:true});console.log(JSON.stringify({checks,errors,passed:true},null,2));
}finally{await browser.close();}
