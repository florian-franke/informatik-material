    // ---------- Cäsar-Scheibe ----------
    // Übernommen aus dem Modul (unterricht: faecher/informatik/klasse-11/2-Codierung-und-Verschluesselung/caesar/
    // caesar-scheibe.mjs und caesar-logik.mjs) und eingebettet: Position 0 oben, im Uhrzeigersinn, außen Klartext,
    // innen Geheimtext; innen steht Buchstabe j auf Position j - k. Der Zustand liegt in data-Attributen der
    // .disc-ui, damit die Referentenansicht ihn beim Klonen mitnimmt.
    const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
    const letterAt = p => ALPHABET[((p % 26) + 26) % 26];
    const shiftLetter = (c, k) => {
      const pos = ALPHABET.indexOf(c);
      return c.length !== 1 || pos < 0 ? c : String.fromCharCode((pos + k) % 26 + 97);
    };
    const encrypt = (text, k) => [...text.toLowerCase()].map(c => shiftLetter(c, k)).join('');
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const R = { c: 200, ro: 192, rm: 140, ri: 92, textOut: 166, textIn: 116, numbers: 216 };
    const FIELD = 360 / 26;
    const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mod26 = k => ((Math.round(k) % 26) + 26) % 26;

    function svgEl(tag, attrs, parent, text) {
      const element = document.createElementNS(SVG_NS, tag);
      for (const key in attrs) element.setAttribute(key, attrs[key]);
      if (text != null) element.textContent = text;
      if (parent) parent.appendChild(element);
      return element;
    }
    function polar(p, r) {
      const a = (p * FIELD - 90) * Math.PI / 180;
      return [R.c + r * Math.cos(a), R.c + r * Math.sin(a)];
    }
    function sectorPath(p, r1, r2) {
      const [ax, ay] = polar(p - .5, r2), [bx, by] = polar(p + .5, r2), [cx, cy] = polar(p + .5, r1), [dx, dy] = polar(p - .5, r1);
      const f = v => v.toFixed(2);
      return `M${f(ax)} ${f(ay)}A${r2} ${r2} 0 0 1 ${f(bx)} ${f(by)}L${f(cx)} ${f(cy)}A${r1} ${r1} 0 0 0 ${f(dx)} ${f(dy)}Z`;
    }

    function buildDisc(ui) {
      const svg = ui.querySelector('svg.disc');
      const inner = !ui.classList.contains('no-inner');
      const interactive = ui.classList.contains('interactive');
      svg.setAttribute('viewBox', '-34 -34 468 468');
      svgEl('circle', { cx: R.c, cy: R.c, r: R.ro, class: 'ring-out' }, svg);
      svgEl('circle', { cx: R.c, cy: R.c, r: R.rm, class: inner ? 'ring-mid' : 'ring-in' }, svg);
      if (inner) svgEl('circle', { cx: R.c, cy: R.c, r: R.ri, class: 'ring-in' }, svg);
      for (let i = 0; i < 26; i++) {
        const [x1, y1] = polar(i + .5, R.rm), [x2, y2] = polar(i + .5, R.ro);
        svgEl('line', { x1, y1, x2, y2, class: 'sep-out' }, svg);
      }
      const seps = svgEl('g', { class: 'inner-seps' }, svg);
      if (inner) for (let i = 0; i < 26; i++) {
        const [x1, y1] = polar(i + .5, R.ri), [x2, y2] = polar(i + .5, R.rm);
        svgEl('line', { x1, y1, x2, y2, class: 'sep-in' }, seps);
      }
      svgEl('g', { class: 'marks' }, svg);
      for (let i = 0; i < 26; i++) {
        const [x, y] = polar(i, R.numbers);
        svgEl('text', { x: x.toFixed(2), y: y.toFixed(2), class: 'num' }, svg, String(i));
      }
      if (inner) for (let j = 0; j < 26; j++) svgEl('text', { class: 'in', 'data-j': j }, svg, ALPHABET[j]);
      const letters = svgEl('g', { class: 'letters' }, svg);
      for (let i = 0; i < 26; i++) {
        const g = svgEl('g', { class: 'letter', 'data-p': i }, letters);
        if (interactive) {
          g.setAttribute('role', 'button');
          g.setAttribute('tabindex', i === 0 ? '0' : '-1');
          g.setAttribute('aria-label', `Klartextbuchstabe ${ALPHABET[i]}, Position ${i}`);
          svgEl('path', { d: sectorPath(i, R.rm, R.ro + 36), class: 'hit' }, g);
        }
        const [x, y] = polar(i, R.textOut);
        svgEl('text', { x: x.toFixed(2), y: y.toFixed(2), class: 'out' }, g, ALPHABET[i]);
      }
      if (inner) {
        svgEl('text', { x: R.c, y: 174, class: 'key-label' }, svg, 'Schlüssel');
        svgEl('text', { x: R.c, y: 222, class: 'key-num' }, svg, '0');
        if (interactive) {
          const d = `M${R.c - R.rm} ${R.c}A${R.rm} ${R.rm} 0 1 0 ${R.c + R.rm} ${R.c}A${R.rm} ${R.rm} 0 1 0 ${R.c - R.rm} ${R.c}Z`
            + `M${R.c - R.ri} ${R.c}A${R.ri} ${R.ri} 0 1 1 ${R.c + R.ri} ${R.c}A${R.ri} ${R.ri} 0 1 1 ${R.c - R.ri} ${R.c}Z`;
          svgEl('path', { d, class: 'inner-hit', 'fill-rule': 'evenodd', role: 'slider', tabindex: '0', 'aria-label': 'Innerer Ring (Geheimtext): Schlüssel einstellen', 'aria-valuemin': '0', 'aria-valuemax': '25', 'aria-valuenow': '0' }, svg);
        }
      }
    }

    function discKey(svg, k) {
      svg.querySelectorAll('text.in').forEach(t => {
        const [x, y] = polar(Number(t.dataset.j) - k, R.textIn);
        t.setAttribute('x', x.toFixed(2));
        t.setAttribute('y', y.toFixed(2));
      });
      svg.querySelector('.inner-seps').setAttribute('transform', `rotate(${(-k * FIELD).toFixed(3)} ${R.c} ${R.c})`);
      const num = svg.querySelector('.key-num');
      if (num) num.textContent = mod26(k);
    }
    // Markierungen: window = beide Ringe (grüner Rahmen), sonst nur der äußere Ring.
    function discMarks(svg, specs, inner) {
      const group = svg.querySelector('.marks');
      group.replaceChildren();
      specs.forEach(({ p, cls }) => {
        const bottom = cls === 'window' && inner ? R.ri + 3 : R.rm + 3;
        svgEl('path', { d: sectorPath(((p % 26) + 26) % 26, bottom, R.ro - 3), class: 'mark ' + cls }, group);
      });
    }

    function calcText(p, k) {
      const sum = p + k, q = sum % 26;
      return `<b>${letterAt(p)}</b>: Position ${p} + Schlüssel ${k} = ${sum}`
        + (sum > 25 ? ` → nach 25 weiter bei 0: Position ${q}` : '') + ` → <b class="cipher">${letterAt(q)}</b>`;
    }
    const HINT = 'Ziehe am inneren Ring oder nutze − und +. Klicke außen einen Buchstaben an.';

    // Zustand der Scheibe neu zeichnen; frac = gebrochener Schlüssel während einer Drehung.
    function uiRender(ui, frac) {
      const svg = ui.querySelector('svg.disc');
      const inner = !ui.classList.contains('no-inner');
      const key = Number(ui.dataset.key || 0);
      const k = frac ?? key;
      const sel = ui.dataset.sel === undefined || ui.dataset.sel === '' ? null : Number(ui.dataset.sel);
      const extra = JSON.parse(ui.dataset.extra || '[]');
      if (inner) discKey(svg, k);
      discMarks(svg, sel === null ? extra : [...extra, { p: sel, cls: ui.dataset.selCls || 'window' }], inner);
      svg.querySelectorAll('.sel').forEach(t => t.classList.remove('sel'));
      if (sel !== null) {
        svg.querySelector(`.letter[data-p="${sel}"]`)?.classList.add('sel');
        if (inner && (ui.dataset.selCls || 'window') === 'window') svg.querySelector(`text.in[data-j="${mod26(sel + k)}"]`)?.classList.add('sel');
      }
      const shown = mod26(k);
      if (inner) svg.setAttribute('aria-label', `Cäsar-Scheibe mit Schlüssel ${shown}: unter a steht ${letterAt(shown)}` + (sel !== null ? `, markiert ist ${letterAt(sel)} auf Position ${sel}` : ''));
      else svg.setAttribute('aria-label', 'Scheibe mit den Buchstaben a bis z auf den Positionen 0 bis 25' + (sel !== null ? `, markiert ist ${letterAt(sel)} auf Position ${sel}` : ''));
      const out = ui.querySelector('.key-out');
      if (out) out.textContent = 'Schlüssel: ' + shown;
      const slider = svg.querySelector('.inner-hit');
      if (slider) { slider.setAttribute('aria-valuenow', shown); slider.setAttribute('aria-valuetext', `Schlüssel ${shown}, unter a steht ${letterAt(shown)}`); }
      const calc = ui.querySelector('.calc');
      if (calc) calc.innerHTML = sel !== null && ui.dataset.calc === 'on' ? calcText(sel, shown) : HINT;
      const focusP = sel ?? Number(ui.dataset.focus || 0);
      svg.querySelectorAll('.letter[role="button"]').forEach(g => g.setAttribute('tabindex', Number(g.dataset.p) === focusP ? '0' : '-1'));
    }

    function stopAnim(ui) {
      if (ui._anim) cancelAnimationFrame(ui._anim);
      ui._anim = 0;
    }
    // Kurzer Übergang ohne Timer-Schleife; bei reduzierter Bewegung sofort der Endzustand.
    function animate(ui, ms, frame, end) {
      stopAnim(ui);
      if (reducedMotion() || ms <= 0) { end(); return; }
      const start = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - start) / ms);
        frame(t);
        if (t < 1) ui._anim = requestAnimationFrame(tick);
        else { ui._anim = 0; end(); }
      };
      ui._anim = requestAnimationFrame(tick);
    }
    const ease = t => t * t * (3 - 2 * t);

    // Zustand setzen (für die Foliensteuerung): key, sel, selCls, extra, calc ('on'/'off').
    function setDisc(ui, { key = 0, sel = null, selCls = 'window', extra = [], calc = 'off' } = {}) {
      stopAnim(ui);
      ui.dataset.key = mod26(key);
      ui.dataset.sel = sel === null ? '' : sel;
      ui.dataset.selCls = selCls;
      ui.dataset.extra = JSON.stringify(extra);
      ui.dataset.calc = calc;
      uiRender(ui);
    }
    function tweenKey(ui, from, to, ms) {
      ui.dataset.key = mod26(to);
      animate(ui, ms, t => uiRender(ui, from + (to - from) * ease(t)), () => uiRender(ui));
    }
    // Zeiger läuft Feld für Feld über seq; base bleibt stehen.
    function walk(ui, base, seq, cls, ms) {
      const set = n => {
        const marks = [...base, ...seq.slice(0, n).map(p => ({ p, cls }))];
        if (n) marks.push({ p: seq[n - 1], cls: 'pointer' });
        ui.dataset.extra = JSON.stringify(marks);
        uiRender(ui);
      };
      animate(ui, ms, t => set(Math.floor(t * seq.length)), () => set(seq.length));
    }
    const range = (from, count, dir = 1) => Array.from({ length: count }, (_, i) => ((from + dir * (i + 1)) % 26 + 26) % 26);

    function setupInteraction(ui) {
      const svg = ui.querySelector('svg.disc');
      const changeKey = delta => {
        const from = Number(ui.dataset.key);
        ui.dataset.calc = ui.dataset.sel === '' ? 'off' : 'on';
        tweenKey(ui, from, from + delta, 220);
      };
      ui.querySelector('[data-disc="minus"]').addEventListener('click', () => changeKey(-1));
      ui.querySelector('[data-disc="plus"]').addEventListener('click', () => changeKey(1));
      const select = p => {
        stopAnim(ui);
        const same = ui.dataset.sel === String(p) && ui.dataset.selCls === 'window';
        ui.dataset.sel = same ? '' : p;
        ui.dataset.selCls = 'window';
        ui.dataset.focus = p;
        ui.dataset.calc = same ? 'off' : 'on';
        uiRender(ui);
      };
      svg.addEventListener('click', event => {
        const letter = event.target.closest('.letter[role="button"]');
        if (letter) select(Number(letter.dataset.p));
      });
      svg.addEventListener('keydown', event => {
        const letter = event.target.closest('.letter[role="button"]');
        if (letter) {
          const p = Number(letter.dataset.p);
          if ([' ', 'Enter'].includes(event.key)) { event.preventDefault(); select(p); }
          const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          if (move) {
            event.preventDefault();
            const q = (p + move + 26) % 26;
            ui.dataset.focus = q;
            svg.querySelectorAll('.letter[role="button"]').forEach(g => g.setAttribute('tabindex', Number(g.dataset.p) === q ? '0' : '-1'));
            svg.querySelector(`.letter[data-p="${q}"]`).focus();
          }
        }
        if (event.target.classList.contains('inner-hit')) {
          const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
          if (delta) { event.preventDefault(); changeKey(delta); }
          if (event.key === 'Home') { event.preventDefault(); stopAnim(ui); ui.dataset.key = 0; uiRender(ui); }
        }
      });
      // Ziehen am inneren Ring (Maus, Stift, Touch); rastet beim Loslassen auf ganze Felder ein.
      const hit = svg.querySelector('.inner-hit');
      let drag = null;
      const angleOf = event => {
        const pt = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
        return Math.atan2(pt.y - R.c, pt.x - R.c) * 180 / Math.PI;
      };
      hit.addEventListener('pointerdown', event => {
        event.preventDefault();
        stopAnim(ui);
        try { hit.setPointerCapture(event.pointerId); } catch { /* Zeiger ohne Capture: Ziehen geht trotzdem */ }
        hit.focus({ preventScroll: true });
        drag = { last: angleOf(event), acc: 0, key: Number(ui.dataset.key), frac: Number(ui.dataset.key) };
        ui.classList.add('dragging');
      });
      hit.addEventListener('pointermove', event => {
        if (!drag) return;
        const a = angleOf(event);
        let d = a - drag.last;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        drag.last = a;
        drag.acc += d;
        drag.frac = drag.key - drag.acc / FIELD;
        ui.dataset.key = mod26(drag.frac);
        if (ui.dataset.sel !== '') ui.dataset.calc = 'on';
        uiRender(ui, drag.frac);
      });
      const end = () => {
        if (!drag) return;
        const from = drag.frac;
        drag = null;
        ui.classList.remove('dragging');
        tweenKey(ui, from, Math.round(from), 150);
      };
      hit.addEventListener('pointerup', end);
      hit.addEventListener('pointercancel', end);
    }

    document.querySelectorAll('.disc-ui').forEach(ui => {
      buildDisc(ui);
      if (ui.classList.contains('interactive')) setupInteraction(ui);
      setDisc(ui);
    });
