import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const {chromium} = await import(pathToFileURL(path.join(process.env.CODEX_PRESENTATION_NODE_MODULES, 'playwright/index.mjs')).href);
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
const page = await browser.newPage({viewport:{width:1280,height:720}});
const dir = 'inf11/1-Kuenstliche-Intelligenz/Wiederholungspräsentationen';
await fs.copyFile(`${dir}/Inf11-Lernmodul-6-2-Perzeptron.html`, 'tmp/inf11-perzeptron-implementieren-check/before-2026-11-08.html');
for (const [file,name] of [['Inf11-Lernmodul-6-0-Objektorientierung.html','reference-oop'],['Inf11-Lernmodul-6-2-Perzeptron.html','reference-perzeptron']]) {
  await page.goto(pathToFileURL(path.resolve(dir,file)).href);
  await page.screenshot({path:`tmp/inf11-perzeptron-implementieren-check/${name}.png`});
}
await browser.close();
