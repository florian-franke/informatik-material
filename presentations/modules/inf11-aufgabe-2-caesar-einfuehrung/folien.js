    // ---------- Folienzustände ----------
    // SYNC[id](root, step, fresh) zeichnet den Zustand einer Folie für Schritt step. root ist die Folie oder ihr Klon
    // in der Referentenansicht (dort fresh = false: statisch, ohne Übergang). fresh = true nur, wenn der Schritt gerade
    // per Weiter aufgedeckt wurde; dann läuft ein kurzer Übergang (höchstens 0,7 s, kein Timer, keine Schleife).
    const SYNC = {};

    // Folie 1: hallo mit Schlüssel 3.
    SYNC['folie-1'] = (root, step, fresh) => {
      const ui = root.querySelector('.disc-ui');
      const states = [{}, { key: 3 }, { key: 3, sel: 7, calc: 'on' }, { key: 3, sel: 7, calc: 'on' }];
      setDisc(ui, states[step]);
      if (fresh && step === 1) tweenKey(ui, 0, 3, 600);
    };

    // Folie 2: w mit Schlüssel 6. Erst auf dem äußeren Ring zählen, dann mit der Scheibe bestätigen.
    SYNC['folie-2'] = (root, step, fresh) => {
      const ui = root.querySelector('.disc-ui');
      const w = { sel: 22, selCls: 'sel-out' };
      const up = range(22, 3), over = range(25, 3);
      const path = seq => seq.map(p => ({ p, cls: 'path' }));
      const states = [
        {},
        w,
        { ...w, extra: [...path(up), { p: 25, cls: 'pointer' }] },
        { ...w, extra: [...path([...up, ...over]), { p: 2, cls: 'pointer' }] },
        { key: 6, sel: 22, calc: 'on', extra: [...path([...up, ...over]), { p: 2, cls: 'pointer' }] }
      ];
      setDisc(ui, states[step]);
      root.querySelector('.strip').dataset.state = step;
      if (fresh && step === 2) walk(ui, [], up, 'path', 450);
      if (fresh && step === 3) walk(ui, path(up), over, 'path', 450);
      if (fresh && step === 4) tweenKey(ui, 0, 6, 600);
    };

    // Folie 3: kdoor mit Schlüssel 3 entschlüsseln; 3 zurück = 23 vorwärts.
    SYNC['folie-3'] = (root, step, fresh) => {
      const ui = root.querySelector('.disc-ui');
      const start = { p: 10, cls: 'start' };
      const back = range(10, 3, -1), fwd = range(10, 23);
      const marks = (seq, cls) => seq.map(p => ({ p, cls }));
      const states = [
        { key: 3 },
        { key: 3, sel: 7 },
        { key: 3, sel: 7 },
        { key: 3, sel: 7, extra: [start, ...marks(back, 'back'), { p: 7, cls: 'pointer' }] },
        { key: 3, sel: 7, extra: [start, ...marks(back, 'back'), ...marks(fwd, 'path'), { p: 7, cls: 'pointer' }] }
      ];
      setDisc(ui, states[step]);
      if (fresh && step === 3) walk(ui, [start], back, 'back', 350);
      if (fresh && step === 4) walk(ui, [start, ...marks(back, 'back')], fwd, 'path', 700);
    };

    // Folie 6: y + 3 an der Mini-Scheibe (nur Buchstaben und Positionen).
    SYNC['folie-6'] = (root, step, fresh) => {
      const ui = root.querySelector('.disc-ui');
      const run = range(24, 3);
      const trail = [{ p: 24, cls: 'start' }, ...run.map(p => ({ p, cls: 'path' })), { p: 1, cls: 'pointer' }];
      const states = [{}, { sel: 24 }, { sel: 24, extra: trail }, { sel: 1, extra: trail }, { sel: 1, extra: trail }];
      setDisc(ui, states[step]);
      if (fresh && step === 2) walk(ui, [{ p: 24, cls: 'start' }], run, 'path', 450);
    };

    // Folie 7: "guten tag!" Zeichen für Zeichen. Jeder Klick ist ein Zustand.
    const KLAR = 'guten tag!', KEY = 3, GEHEIM = encrypt(KLAR, KEY);
    const ANIM = [
      { done: 0 }, { done: 0 },
      { done: 1, from: 0, cur: 0 }, { done: 2, from: 1, cur: 1 }, { done: 3, from: 2, cur: 2 },
      { done: 5, from: 3, cur: 4 }, { done: 6, from: 5, cur: 5 }, { done: 10, from: 6, cur: 9 }, { done: 10, from: 6, cur: 9 }
    ];
    const quote = s => '<code class="mono">"' + s + '"</code>';
    const glyph = c => c === ' ' ? '␣' : c;
    function animStatus(step) {
      const { done, from, cur } = ANIM[step];
      if (step === 0) return '';
      if (from === undefined) return 'Jedes Zeichen hat einen Index von 0 bis 9. geheimtext startet leer: <code class="mono">""</code>.';
      const before = quote(GEHEIM.slice(0, from)), after = quote(GEHEIM.slice(0, done));
      const pairs = [];
      for (let i = from; i <= cur; i++) pairs.push(KLAR[i] === GEHEIM[i] ? (KLAR[i] === ' ' ? 'das Leerzeichen bleibt ein Leerzeichen' : KLAR[i] + ' bleibt ' + KLAR[i]) : KLAR[i] + ' → ' + GEHEIM[i]);
      const idx = from === cur ? 'i = ' + cur : cur - from === 1 ? 'i = ' + from + ' und ' + cur : 'i = ' + from + ' bis ' + cur;
      return `<b>${idx}:</b> ${pairs.join(', ')}. geheimtext: ${before} → ${after}`;
    }
    SYNC['folie-7'] = (root, step, fresh) => {
      const { done, from, cur } = ANIM[step];
      const prev = step > 0 ? ANIM[step - 1].done : 0;
      root.querySelectorAll('.klar .cell').forEach((cell, i) => cell.classList.toggle('now', from !== undefined && i >= from && i <= cur));
      const added = [];
      root.querySelectorAll('.geheim .cell').forEach((cell, i) => {
        cell.textContent = i < done ? glyph(GEHEIM[i]) : '';
        cell.classList.toggle('filled', i < done);
        cell.classList.toggle('now', from !== undefined && i >= from && i <= cur);
        cell.classList.toggle('space', GEHEIM[i] === ' ');
        if (i >= prev && i < done) added.push(cell);
      });
      const tag = root.querySelector('.now-tag');
      tag.hidden = from === undefined;
      if (from !== undefined) {
        tag.style.setProperty('--i', (from + cur) / 2);
        tag.textContent = from === cur ? 'i = ' + cur : 'i = ' + from + (cur - from === 1 ? ', ' : ' … ') + cur;
      }
      const machine = root.querySelector('.machine');
      machine.classList.toggle('idle', from === undefined);
      machine.querySelector('.m-in').textContent = from === undefined ? '' : glyph(KLAR[cur]);
      machine.querySelector('.m-out').textContent = from === undefined ? '' : glyph(GEHEIM[cur]);
      root.querySelector('.anim-status').innerHTML = animStatus(step);
      if (fresh && !reducedMotion()) {
        added.forEach((cell, n) => cell.animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 450, delay: Math.min(n * 50, 200), easing: 'ease-out', fill: 'backwards' }));
        if (from !== undefined) machine.querySelector('.m-out').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
      }
    };
