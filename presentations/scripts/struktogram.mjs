const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function renderStruktogram(nodes, slideNumber) {
  function render(sequence, depth = 0) {
    if (!Array.isArray(sequence) || !sequence.length || depth > 5) {
      throw new Error(`Folie ${slideNumber}: Ungültige Struktogramm-Sequenz`);
    }
    return sequence.map(node => {
      if (typeof node === 'string' && node.trim()) {
        return `<div class="ns-node ns-command">${escapeHtml(node)}</div>`;
      }
      if (node && typeof node.condition === 'string' && node.condition.trim()) {
        const trueBranch = render(node.then, depth + 1);
        const falseBranch = node.else === undefined
          ? '<div class="ns-command ns-empty" aria-label="Keine Anweisung">∅</div>'
          : render(node.else, depth + 1);
        return `<div class="ns-node ns-if"><div class="ns-if-head"><svg viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 L500 160 L1000 0"/></svg><span class="ns-condition">${escapeHtml(node.condition)}</span><span class="ns-true">wahr</span><span class="ns-false">falsch</span></div><div class="ns-branches"><div>${trueBranch}</div><div>${falseBranch}</div></div></div>`;
      }
      if (node && typeof node.until === 'string' && node.until.trim()) {
        return `<div class="ns-node ns-loop ns-until"><div class="ns-loop-head">wiederhole bis <strong>${escapeHtml(node.until)}</strong></div><div class="ns-loop-body">${render(node.body, depth + 1)}</div></div>`;
      }
      if (!node || !Number.isInteger(node.repeat) || node.repeat < 1 || node.repeat > 100) {
        throw new Error(`Folie ${slideNumber}: Ungültige feste Wiederholung`);
      }
      return `<div class="ns-node ns-loop"><div class="ns-loop-head">wiederhole <strong>${node.repeat}</strong> mal</div><div class="ns-loop-body">${render(node.body, depth + 1)}</div></div>`;
    }).join('');
  }
  return `<div class="struktogram" role="group" aria-label="Lösung als Struktogramm">${render(nodes)}</div>`;
}

// Struktogramm zu Java-Code in der Schreibweise der Sicherungsblätter Informatik 10:
// true/false, „–“ für den leeren Zweig, gleich hohe Spalten. Knoten sind Zeichenketten
// oder { condition, then, else?, split? }; split ist der Anteil der true-Spalte (0.25–0.75).
// branchColors färbt die Anweisungen nach dem innersten Zweig, firstStep deckt Köpfe und
// Anweisungen einzeln in Zeichenreihenfolge auf. Liefert { html, lastStep }.
export function renderCodeStruktogram(nodes, slideNumber, { label = 'Struktogramm', branchColors = false, firstStep } = {}) {
  let step = firstStep === undefined ? undefined : firstStep - 1;
  const reveal = () => step === undefined ? ['', ''] : [' reveal-step', ` data-step="${++step}"`];
  // Texte in Anführungszeichen werden nicht umgebrochen.
  const text = value => value.split(/("[^"]*")/).map(part =>
    part.startsWith('"') ? `<span class="cs-literal">${escapeHtml(part)}</span>` : escapeHtml(part)).join('');
  function render(sequence, branch, depth) {
    if (!Array.isArray(sequence) || !sequence.length || depth > 3) {
      throw new Error(`Folie ${slideNumber}: Ungültige Struktogramm-Sequenz`);
    }
    const color = branchColors && branch ? ` cs-${branch}-branch` : '';
    return sequence.map(node => {
      if (typeof node === 'string' && node.trim()) {
        const [revealClass, data] = reveal();
        return `<div class="cs-cell cs-command${color}${revealClass}"${data}><span>${text(node)}</span></div>`;
      }
      // Kopfgesteuerte Schleife { while, body } wie in Informatik 7 und \sgWhile im Sicherungsblatt:
      // Kopf und linker Streifen bilden eine Fläche (ohne Linie dazwischen), rechts unten die
      // Rumpfblöcke, deren Linien die Innenkante zeichnen. Kopf und Streifen erscheinen in einem
      // Schritt. Nur auf oberster Ebene und nur mit einfachen Anweisungen im Rumpf.
      // Optional change: Veränderung der for-Schleife wie \sgFor im Sicherungsblatt 4 als letzter
      // Rumpfblock, eigener Aufdeckschritt, mit branchColors in der Veränderungsfarbe.
      if (node && node.while !== undefined) {
        if (typeof node.while !== 'string' || !node.while.trim() || branch !== null ||
            !Array.isArray(node.body) || !node.body.every(item => typeof item === 'string') ||
            (node.change !== undefined && (typeof node.change !== 'string' || !node.change.trim()))) {
          throw new Error(`Folie ${slideNumber}: Ungültige Schleife im Struktogramm`);
        }
        const [revealClass, data] = reveal();
        const loopColor = branchColors ? ' cs-loop-branch' : '';
        const head = `<div class="cs-while-head"><span class="cs-while-label">wiederhole solange</span> <span class="cs-while-condition">${text(node.while)}</span></div>`;
        const change = node.change === undefined ? '' : render([node.change], 'change', depth + 1);
        return `<div class="cs-cell cs-while${loopColor}${revealClass}"${data}>${head}<div class="cs-while-body">${render(node.body, 'body', depth + 1)}${change}</div></div>`;
      }
      const split = node?.split ?? 0.5;
      if (!node || typeof node.condition !== 'string' || !node.condition.trim() || !(split >= 0.25 && split <= 0.75) ||
          branch === 'body') {
        throw new Error(`Folie ${slideNumber}: Ungültige bedingte Anweisung im Struktogramm`);
      }
      const [revealClass, data] = reveal();
      const head = `<div class="cs-cell cs-head${revealClass}"${data}><svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 L${split * 1000} 100 L1000 0"/></svg><span class="cs-condition" style="left:${Math.round((0.35 + 0.3 * split) * 1000) / 10}%">${text(node.condition)}</span><span class="cs-true">true</span><span class="cs-false">false</span></div>`;
      const thenBranch = render(node.then, 'if', depth + 1);
      let elseBranch;
      if (node.else === undefined) {
        const [emptyClass, emptyData] = reveal();
        elseBranch = `<div class="cs-cell cs-command cs-empty${branchColors ? ' cs-else-branch' : ''}${emptyClass}"${emptyData} aria-label="Keine Anweisung"><span>–</span></div>`;
      } else elseBranch = render(node.else, 'else', depth + 1);
      return `<div class="cs-if">${head}<div class="cs-branches" style="grid-template-columns:${split}fr ${Math.round((1 - split) * 1000) / 1000}fr"><div class="cs-branch">${thenBranch}</div><div class="cs-branch">${elseBranch}</div></div></div>`;
    }).join('');
  }
  const html = `<div class="code-struktogram" role="group" aria-label="${escapeHtml(label)}">${render(nodes, null, 0)}</div>`;
  return { html, lastStep: step };
}

// Schleife im Struktogramm und Farbkopplung im Code (Farben WhileCondBg und WhileBodyBg der
// Sicherungsblätter). Nur eingebunden, wenn eine Folie eine Schleife zeigt.
export const codeStruktogramLoopStyles = `
    .cs-while { display: flex; flex-direction: column; flex: 0 0 auto; }
    .cs-while-head { display: flex; flex: 0 0 auto; align-items: center; gap: .45em; min-height: 54px; padding: 8px 16px; }
    .cs-while-label { font-family: Arial, sans-serif; white-space: nowrap; }
    .cs-while-condition { white-space: nowrap; }
    .cs-while-body { display: flex; flex-direction: column; flex: 1 0 auto; margin-left: var(--cs-while-bar, 32px); }
    .cs-loop-branch { background: #eaf3fa; }
    .cs-body-branch { background: #e8f5ef; }
    .struktogram-code .cs-loop-branch, .struktogram-code .cs-body-branch { margin: 0 -12px; padding: 0 12px; }
    .code-struktogram-slide:has(.cs-while) .cs-command { min-height: 56px; }
    .struktogram-code-column { min-width: 0; }
    .code-struktogram-result { margin: 14px 0 0; color: #102f53; font: bold 24px/1.3 Arial, sans-serif; }
    .with-code-struktogram-question .question-text { left: 50px; right: 50px; top: 84px; font-size: 32px; }
    .with-code-struktogram-question .code-struktogram-row { top: 150px; }
    .with-code-struktogram-question .code-struktogram-rule { top: 500px; }
`;

// for-Schleife (Farbe ForChangeBg des Sicherungsblatts 4): Veränderungsblock im Struktogramm,
// Zeile i++; der while-Fassung und Teile des for-Kopfs im Code. Nur eingebunden, wenn genutzt.
export const codeStruktogramForStyles = `
    .cs-change-branch { background: #fff3d6; }
    .struktogram-code .cs-change-branch { margin: 0 -12px; padding: 0 12px; }
    .cs-for-cond, .cs-for-change { padding: 2px 3px; border-radius: 3px; }
    .cs-for-cond { background: #eaf3fa; }
    .cs-for-change { background: #fff3d6; }
`;

// Zellen zeichnen ihre Linien selbst (Outline), damit verborgene Teile keine Linien zeigen.
export const codeStruktogramStyles = `
    .code-struktogram { display: flex; flex-direction: column; color: #19334b; font: 22px/1.2 Consolas, 'Courier New', monospace; }
    .cs-cell { outline: 2px solid #19334b; outline-offset: -1px; background: #fff; }
    .cs-command { display: grid; place-items: center; flex: 1 0 auto; min-height: 50px; padding: 8px 10px; text-align: center; text-wrap: balance; }
    .code-struktogram > .cs-command { flex: 0 0 auto; }
    .cs-literal { white-space: nowrap; }
    .cs-if, .cs-branch { display: flex; flex-direction: column; flex: 1 0 auto; min-width: 0; }
    .cs-branches { display: grid; flex: 1 0 auto; }
    .cs-head { position: relative; flex: 0 0 auto; height: 88px; }
    .cs-head svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .cs-head path { fill: none; stroke: #19334b; stroke-width: 2; vector-effect: non-scaling-stroke; }
    .cs-condition { position: absolute; top: 6px; transform: translateX(-50%); white-space: nowrap; }
    .cs-true, .cs-false { position: absolute; bottom: 6px; color: #17324d; font-size: 20px; }
    .cs-true { left: 10px; }
    .cs-false { right: 10px; }
    .cs-if-branch { background: #e8f5ef; }
    .cs-else-branch { background: #fff3d6; }
    .code-struktogram-row { display: grid; grid-template-columns: var(--code-width, 540px) minmax(0, 1fr); gap: 34px; }
    .code-struktogram-row:has(.with-line-numbers) { --code-width: 595px; gap: 28px; }
    .code-struktogram-row .code-context, .code-struktogram-row .struktogram-code { position: static; width: auto; margin: 0; padding: 14px 24px; font: 22px/1.5 Consolas, 'Courier New', monospace; }
    .with-code-context > .code-struktogram-row { position: absolute; left: 60px; right: 60px; top: 170px; }
    .with-code-context:has(.question-lead) > .code-struktogram-row { top: 215px; }
    .with-code-context:has(> .code-struktogram-row) .question-solution { left: 60px; right: 60px; top: auto; bottom: 24px; padding: 12px 26px 14px; }
    .with-code-context:has(> .code-struktogram-row) .question-solution li + li { margin-top: 5px; }
    .with-code-fill .code-fill-context:has(.code-struktogram-row) { top: 215px; }
    .with-code-context.with-code-struktogram-solution .code-context { width: 530px; font-size: 22px; }
    .with-code-struktogram-solution .question-solution { left: 625px; right: 50px; }
    .struktogram-note { margin: 16px 0 0; font: 25px/1.3 Arial, sans-serif; }
    .struktogram-context { position: absolute; left: 60px; width: 530px; top: 255px; }
    .with-struktogram-context .question-text { left: 60px; right: 60px; top: 100px; font-size: 34px; }
    .with-struktogram-context .question-lead { margin-bottom: 12px; font-size: 27px; }
    .with-struktogram-context .question-solution { left: 625px; right: 50px; top: 255px; min-height: 0; padding: 14px 24px 16px; }
    .with-struktogram-context .code-solution { font-size: 24px; line-height: 1.45; }
    .with-struktogram-context .code-note { font-size: 25px; }
    .code-struktogram-slide { color: #102f53; font-family: Arial, sans-serif; }
    .code-struktogram-slide .code-struktogram-row { position: absolute; left: 50px; right: 50px; top: 135px; grid-template-columns: minmax(0, 1fr) 540px; gap: 34px; align-items: start; }
    .code-struktogram-slide .struktogram-code { background: #fff; box-shadow: 0 6px 18px #0b4a7540; color: #102f53; white-space: pre; }
    .code-struktogram-slide .cs-head { height: 104px; }
    .code-struktogram-slide .cs-command { min-height: 76px; }
    .struktogram-code .cs-if-branch, .struktogram-code .cs-else-branch { margin: 0 -12px; padding: 0 12px; }
    .code-struktogram-rule { position: absolute; left: 50px; right: 50px; top: 480px; margin: 0; padding: 18px 28px; border-left: 8px solid #2e62ed; background: #fff; box-shadow: 0 6px 18px #0b4a7540; font: bold 30px/1.35 Arial, sans-serif; }
`;
