import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const manifest = JSON.parse(await fs.readFile('presentations/modules/inf9-aufgabe-2-select-order-by/presentation.json', 'utf8'));
const { chromium } = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'playwright/index.mjs')).href);
const browser = await chromium.launch({ headless: true, executablePath: process.env.CODEX_BROWSER_EXECUTABLE });
const out = path.resolve('tmp/inf9-select-order-by-check');
const url = pathToFileURL(path.resolve(manifest.outputHtml)).href;
const errors = [], issues = [];
try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  const state = () => page.evaluate(() => ({
    index: [...document.querySelectorAll('#deck > .slide')].indexOf(document.querySelector('#deck > .slide.active')),
    step: document.querySelectorAll('#deck > .slide.active .revealed').length,
    counter: document.querySelector('#counter').value
  }));
  for (const [width, height] of [[1280,720], [960,540], [1920,1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    assert.equal(await page.locator('#deck > .slide').count(), 4);
    assert.ok(await page.locator('#previous').isDisabled());
    for (let i=0; i<4; i++) {
      for (let step=0; step<2; step++) {
        assert.deepEqual(await state(), {index:i,step,counter:`${i+1} / 4`});
        const slide = page.locator('#deck > .slide.active');
        assert.equal(await slide.locator('.question-prompt').textContent(), manifest.slides[i].question);
        assert.equal(await slide.locator('.question-solution').evaluate(e => getComputedStyle(e).visibility), step ? 'visible' : 'hidden');
        const problems = await slide.evaluate(slide => {
          const canvas = slide.getBoundingClientRect(), problems = [];
          const visible = e => getComputedStyle(e).visibility === 'visible' && e.getClientRects().length;
          for (const e of slide.querySelectorAll('*')) {
            if (!visible(e)) continue;
            const r = e.getBoundingClientRect();
            if (r.left < canvas.left-1 || r.right > canvas.right+1 || r.top < canvas.top-1 || r.bottom > canvas.bottom+1) problems.push(`overflow: ${e.className || e.tagName}`);
            if (e.clientWidth && !e.children.length && e.scrollWidth > e.clientWidth+2) problems.push(`text overflow: ${e.textContent}`);
          }
          const groups = [...slide.children].filter(e => visible(e) && e.matches('header,.question-text,.sql-context,.question-solution'));
          for (let a=0;a<groups.length;a++) for(let b=a+1;b<groups.length;b++) {
            const x=groups[a].getBoundingClientRect(), y=groups[b].getBoundingClientRect();
            if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2 && Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2) problems.push(`overlap: ${groups[a].className} / ${groups[b].className}`);
          }
          return problems;
        });
        if(problems.length) issues.push({width,i,step,problems});
        if(width===1280) await page.screenshot({path:path.join(out,`${i+1}-${step?'solution':'question'}.png`)});
        if(i!==3 || step!==1) await page.click('#next');
      }
    }
    assert.ok(await page.locator('#next').isDisabled());
    for(let n=6;n>=0;n--) {
      await page.click('#previous');
      assert.deepEqual(await state(),{index:Math.floor(n/2),step:n%2,counter:`${Math.floor(n/2)+1} / 4`});
    }
  }
  await page.setViewportSize({width:1280,height:720});
  for (const key of ['ArrowRight','PageDown','Space']) await page.keyboard.press(key);
  assert.deepEqual(await state(),{index:1,step:1,counter:'2 / 4'});
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('PageUp');
  assert.deepEqual(await state(),{index:0,step:1,counter:'1 / 4'});
  await page.keyboard.press('Home');
  const popup = context.waitForEvent('page');
  await page.click('#open-presenter');
  const presenter = await popup;
  await presenter.waitForFunction(() => document.querySelector('#presenter-status').value.includes('Folie 1 / 4'));
  for(let n=0;n<8;n++) {
    const current = presenter.locator('#presenter-current-stage');
    const next = presenter.locator('#presenter-next-stage');
    assert.equal(await current.locator('header').textContent(),manifest.slides[Math.floor(n/2)].title);
    assert.equal(await current.locator('.revealed').count(),n%2);
    if(n===7) {
      assert.equal(await next.locator('.presenter-empty').count(),1);
      assert.ok(await presenter.locator('#presenter-next').isDisabled());
    } else {
      assert.equal(await next.locator('header').textContent(),manifest.slides[Math.floor((n+1)/2)].title);
      assert.equal(await next.locator('.revealed').count(),(n+1)%2);
      await presenter.click('#presenter-next');
      await page.waitForFunction(expected => location.hash===expected,`#folie-${Math.floor((n+1)/2)+1}-schritt-${(n+1)%2}`);
      await presenter.waitForFunction(expected => document.querySelector('#presenter-status').value===expected,`Folie ${Math.floor((n+1)/2)+1} / 4 · Frage ${(n+1)%2} / 1`);
    }
  }
  await presenter.click('#presenter-previous');
  await page.waitForFunction(() => !document.querySelector('#deck > .slide.active .revealed'));
  await presenter.close();
  await page.keyboard.press('End');
  assert.deepEqual(await state(),{index:3,step:1,counter:'4 / 4'});
  await page.goto(url+'#folie-3-schritt-1');
  assert.deepEqual(await state(),{index:2,step:1,counter:'3 / 4'});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({slides:4,states:8,viewports:3,offline:true,navigation:'passed',presenter:'passed',hash:'passed',errors,issues},null,2));
  assert.deepEqual(issues,[]);
} finally { await browser.close(); }
