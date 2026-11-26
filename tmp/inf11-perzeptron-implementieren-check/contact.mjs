import sharp from 'file:///C:/Users/Franke/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp/lib/index.js';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url));
for (const [slide, steps] of [[1,3],[2,2],[3,3],[4,4],[5,3]]) {
  const tiles=[];
  for(let step=0;step<=steps;step++) tiles.push({input:await sharp(path.join(dir,`${slide}-${step}.png`)).resize(768,432).toBuffer(),left:(step%2)*768,top:Math.floor(step/2)*432});
  await sharp({create:{width:1536,height:Math.ceil((steps+1)/2)*432,channels:3,background:'#142235'}}).composite(tiles).png().toFile(path.join(dir,`contact-${slide}.png`));
}
