import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const modules='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1111-570-0_26.1111.570.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const {chromium}=await import(pathToFileURL(path.join(modules,'playwright/index.mjs')));
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const out=path.resolve('tmp/inf9-db6-update');
const manifest=JSON.parse(await fs.readFile('presentations/modules/inf9-datenbanken/presentation.json','utf8'));
const url=pathToFileURL(path.resolve(manifest.outputHtml)).href;
const before=process.argv.includes('--before');
try {
  const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const state=()=>page.evaluate(()=>({index:[...document.querySelectorAll('#deck>.slide')].findIndex(e=>e.classList.contains('active')),step:document.querySelectorAll('#deck>.slide.active .reveal-step.revealed').length}));
  if(before){
    await page.goto(url+'#folie-6-schritt-1');
    await page.screenshot({path:path.join(out,'before.png')});
  }else{
    const states=manifest.slides.flatMap((s,index)=>Array.from({length:manifest.resources[s.resources[0]].teacherCode?2:1},(_,step)=>({index,step})));
    for(const [width,height] of [[1280,720],[960,540],[1920,1080]]){
      await page.setViewportSize({width,height});await page.goto(url);
      for(let n=0;n<states.length;n++){
        assert.deepEqual(await state(),states[n]);
        const slide=page.locator('#deck>.slide.active');
        const resource=manifest.resources[manifest.slides[states[n].index].resources[0]];
        assert.equal(await slide.locator('header').textContent(),manifest.slides[states[n].index].title);
        assert.equal(await slide.locator('.resource-link').getAttribute('href'),resource.url);
        assert.equal(await slide.locator('.qr-link').getAttribute('href'),resource.url);
        assert.ok(await slide.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0));
        if(resource.teacherCode)assert.equal(await slide.locator('.code').evaluate(e=>getComputedStyle(e).visibility),states[n].step?'visible':'hidden');
        const issues=await slide.evaluate(s=>{
          const b=s.getBoundingClientRect(),issues=[];
          const els=[...s.querySelectorAll('header,.resource-link,.module-instruction,.code,.qr-link')].filter(e=>getComputedStyle(e).visibility!=='hidden');
          for(const e of els){const r=e.getBoundingClientRect();if(r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1||e.scrollWidth>e.clientWidth+2)issues.push('overflow '+e.className);}
          for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i].getBoundingClientRect(),c=els[j].getBoundingClientRect();if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>2&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>2)issues.push('overlap '+els[i].className+'/'+els[j].className);}
          return issues;
        });assert.deepEqual(issues,[],`${width} ${JSON.stringify(states[n])}`);
        if(width===1280)await page.screenshot({path:path.join(out,`after-${states[n].index+1}-${states[n].step}.png`)});
        if(n<states.length-1)await page.click('#next');
      }
      assert.ok(await page.locator('#next').isDisabled());
      for(let n=states.length-2;n>=0;n--){await page.click('#previous');assert.deepEqual(await state(),states[n]);}
      assert.ok(await page.locator('#previous').isDisabled());
    }
    await page.setViewportSize({width:1280,height:720});
    await page.goto(url+'#folie-7');await page.reload();assert.deepEqual(await state(),{index:6,step:0});
    const popup=context.waitForEvent('page');await page.click('#open-presenter');const presenter=await popup;
    await presenter.waitForFunction(()=>document.querySelector('#presenter-current-stage header')?.textContent.includes('Aufgabe 6'));
    const hasCode=Boolean(manifest.resources['datenbanken-aufgabe6'].teacherCode);
    if(hasCode){
      assert.equal(await presenter.locator('#presenter-current-stage .code.revealed').count(),0);
      assert.equal(await presenter.locator('#presenter-next-stage .code.revealed').count(),1);
      await presenter.click('#presenter-next');await page.waitForFunction(()=>location.hash==='#folie-7-schritt-1');
      await page.keyboard.press('ArrowLeft');assert.deepEqual(await state(),{index:6,step:0});
      await page.keyboard.press('ArrowRight');assert.deepEqual(await state(),{index:6,step:1});
    }
    await presenter.close();assert.deepEqual(errors,[]);
    const report={slides:manifest.slides.length,states:states.length,codeAdded:hasCode,viewports:3,offline:true,errors};
    await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(report);
  }
}finally{await browser.close();}
