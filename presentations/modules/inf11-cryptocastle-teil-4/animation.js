    // ---------- Folie 2: Rechenwege als Klick-Animation (kein Timer, keine Schleife) ----------
    const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶'];
    const HEX = '0123456789ABCDEF';
    const z = (value, base) => `${value}<sub>${base}</sub>`;
    const PARTS = [
      { key: 'a', label: `${z(45, 10)} → Binär` },
      { key: 'b', label: `${z(1011010, 2)} → Dezimal` },
      { key: 'c', label: `${z(174, 10)} → Hex` },
      { key: 'd', label: `${z('1F4', 16)} → Dezimal` }
    ];

    function divRows(number, places) {
      let rest = number;
      return places.map(pv => {
        const q = Math.floor(rest / pv);
        const row = { pv, r: rest, q, ra: rest - q * pv };
        rest = row.ra;
        return row;
      });
    }

    // Ablauf beim Teilen durch absteigende Stellenwerte:
    // Zahl als Balken → zu großer Stellenwert → je Stellenwert Vergleich (und bei Treffer Rest) → Ergebnis.
    function divEvents(rows) {
      const events = [{ t: 'number' }, { t: 'big' }];
      rows.forEach((row, i) => {
        if (row.q) events.push({ t: 'cmp', i }, { t: 'rest', i });
        else events.push({ t: 'miss', i });
      });
      events.push({ t: 'result' });
      return events;
    }

    const A_CFG = { n: 45, base: 2, places: [32, 16, 8, 4, 2, 1], powers: [5, 4, 3, 2, 1, 0], big: 64, bigPow: 6, scale: 8, tick: 1, cw: 78, hex: false,
      result: `<span class="src-chip">${z(45, 10)}</span> = <span class="res-chip">${z(101101, 2)}</span>`, probe: '32 + 8 + 4 + 1 = 45', resultText: `${z(45, 10)} = ${z(101101, 2)}` };
    const C_CFG = { n: 174, base: 16, places: [16, 1], powers: [1, 0], big: 256, bigPow: 2, scale: 2, tick: 0, cw: 120, hex: true,
      result: `<span class="src-chip">${z(174, 10)}</span> = <span class="res-chip">${z('AE', 16)}</span>`, probe: '10 · 16 + 14 = 174', resultText: `${z(174, 10)} = ${z('AE', 16)}` };
    [A_CFG, C_CFG].forEach(cfg => { cfg.rows = divRows(cfg.n, cfg.places); cfg.events = divEvents(cfg.rows); });

    const CONV_STEPS = [A_CFG.events.length, 4, C_CFG.events.length, 3];
    const CONV_TOTAL = CONV_STEPS.reduce((a, b) => a + b, 0);

    function convLocate(step) {
      let s = step;
      for (let p = 0; p < CONV_STEPS.length; p++) {
        if (s <= CONV_STEPS[p]) return { part: p, local: s };
        s -= CONV_STEPS[p];
      }
      return { part: 3, local: CONV_STEPS[3] };
    }

    function divState(cfg, local) {
      const past = cfg.events.slice(0, local);
      const ev = past[local - 1] ?? { t: 'none' };
      const cmpDone = i => past.some(e => (e.t === 'cmp' || e.t === 'miss') && e.i === i);
      const restDone = i => past.some(e => (e.t === 'rest' || e.t === 'miss') && e.i === i);
      let rest = cfg.n, anyRest = false;
      cfg.rows.forEach((row, i) => { if (restDone(i)) { rest = row.ra; if (row.q) anyRest = true; } });
      return { past, ev, cmpDone, restDone, rest, anyRest, cur: 'i' in ev ? ev.i : -1, bigDone: local >= 2 };
    }

    const digitOf = (cfg, q) => cfg.hex && q > 9 ? `${HEX[q]} <small>(${q})</small>` : HEX[q];
    const place = pv => pv === 1 ? 'Einerstelle' : `${pv}er-Stelle`;
    const bundleName = pv => pv === 1 ? 'der Einer' : `das ${pv}er-Bündel`;
    const times = q => q === 1 ? 'einmal' : q === 10 ? 'zehnmal' : `${q}-mal`;
    const minus = row => row.q > 1 ? `${row.r} − ${row.q} · ${row.pv} = ${row.ra}` : `${row.r} − ${row.pv} = ${row.ra}`;

    function divStatus(cfg, key, local) {
      const { ev } = divState(cfg, local);
      const sys = cfg.hex ? 'Hexadezimalsystem' : 'Binärsystem';
      if (ev.t === 'none') return `Rechenweg ${key}: ${z(cfg.n, 10)} in das ${sys} umwandeln.`;
      if (ev.t === 'number') return `Die Zahl ${cfg.n} als Balken aus ${cfg.n} Einheiten.`;
      if (ev.t === 'big') return `${cfg.big} ist länger als ${cfg.n} und passt nicht – Start beim nächstkleineren Stellenwert ${cfg.places[0]}.`;
      if (ev.t === 'result') return cfg.hex ? `${cfg.resultText}. Probe: ${cfg.probe}.` : `Ziffern von oben nach unten lesen: ${cfg.resultText}. Probe: ${cfg.probe}.`;
      const row = cfg.rows[ev.i];
      if (ev.t === 'miss') return `${row.r} : ${row.pv} = 0 – ${row.pv} ist länger als ${row.r}, passt keinmal: 0 an der ${place(row.pv)}. Rest bleibt ${row.r}.`;
      if (ev.t === 'cmp') return `${row.r} : ${row.pv} = ${row.q} – ${bundleName(row.pv)} passt ${times(row.q)} in ${row.r}. ` + (cfg.hex && row.q > 9 ? `Der Quotient ${row.q} ist die Ziffer ${HEX[row.q]}.` : `Die ${row.q} kommt an die ${place(row.pv)}.`);
      return `Rest: ${minus(row)}.` + (row.ra === 0 ? ' Rest 0: fertig.' : ` Mit ${row.ra} geht es beim nächsten Stellenwert weiter.`);
    }

    // Rechentabelle wie im Sicherungsblatt: Stellenwert | Division | Rest | Ziffer
    function divTable(cfg, st, anim) {
      const { ev, cmpDone, restDone } = st;
      const body = cfg.rows.map((row, i) => {
        if (!cmpDone(i)) return '<tr class="empty"><td></td><td></td><td></td><td class="digit"></td></tr>';
        const rowNew = anim && (ev.t === 'cmp' || ev.t === 'miss') && ev.i === i;
        const restNew = anim && ev.t === 'rest' && ev.i === i;
        return `<tr class="${i === st.cur ? 'cur' : ''}"${rowNew ? ' data-anim="fade"' : ''}><td>${cfg.base}${SUP[cfg.powers[i]]} = ${row.pv}</td><td>${row.r} : ${row.pv} = <b>${row.q}</b></td><td${restNew ? ' data-anim="fade"' : ''}>${restDone(i) ? row.ra : ''}</td><td class="digit">${digitOf(cfg, row.q)}</td></tr>`;
      }).join('');
      return `<table class="div-table"><thead><tr><th>Stellenwert</th><th>Division</th><th>Rest</th><th>Ziffer</th></tr></thead><tbody>${body}</tbody></table>`;
    }

    // Balken: Breite = Einheiten · Maßstab; bei tick > 0 Striche je tick Einheiten.
    function bar(cfg, x, y, units, h, cls, tick = cfg.tick) {
      const w = units * cfg.scale;
      let out = `<rect class="${cls}" x="${x}" y="${y}" width="${Math.max(w, 1)}" height="${h}"/>`;
      if (tick && units > tick) {
        let d = '';
        for (let k = tick; k < units; k += tick) d += `M${x + k * cfg.scale} ${y}v${h}`;
        out += `<path class="ticks" d="${d}"/>`;
      }
      return out;
    }
    const grow = (anim, x) => anim ? ` data-anim="grow" style="transform-origin:${x}px 0px"` : '';

    function partDiv(cfg, local, anim) {
      const st = divState(cfg, local);
      const { ev, cmpDone, restDone, rest } = st;
      const S = cfg.scale, X0 = 96, RY = 8, RH = 30, CY = 56, CH = 24, BY = 124, BH = 30;
      let svg = '';
      // Zahl bzw. Rest
      if (local >= 1) {
        svg += `<text class="sv-label" x="0" y="${RY + 22}">${st.anyRest ? 'Rest' : 'Zahl'}</text>`;
        const cut = ev.t === 'rest' ? cfg.rows[ev.i].q * cfg.rows[ev.i].pv * S : 0;
        const restAttr = ev.t === 'number' ? grow(anim, X0) : anim && cut ? ` data-anim="move" data-dx="${cut}" data-dy="0"` : '';
        svg += `<g${restAttr}>${rest ? bar(cfg, X0, RY, rest, RH, 'u-rest') : ''}<text class="sv-count" x="${X0 + rest * S + 8}" y="${RY + 22}">${rest}</text></g>`;
      }
      // Vergleich
      svg += `<text class="sv-label" x="0" y="${CY + 19}">${ev.t === 'rest' ? '' : 'Vergleich'}</text>`;
      if (ev.t === 'big') {
        svg += `<g>${'<rect class="test-miss"' + grow(anim, X0) + ` x="${X0}" y="${CY}" width="${cfg.big * S}" height="${CH}" rx="3"/>`}<text class="sv-test no"${anim ? ' data-anim="fade" data-delay="350"' : ''} x="${X0}" y="${CY + CH + 24}">${cfg.big} &gt; ${cfg.n}: passt nicht → Start bei ${cfg.places[0]}</text></g>`;
      } else if (ev.t === 'cmp' || ev.t === 'miss') {
        const row = cfg.rows[ev.i];
        const fit = ev.t === 'cmp';
        svg += `<rect class="${fit ? 'test-fit' : 'test-miss'}"${grow(anim, X0)} x="${X0}" y="${CY}" width="${Math.max(row.pv * S - 1, 3)}" height="${CH}" rx="2"/>`;
        svg += `<text class="sv-test ${fit ? 'ok' : 'no'}"${anim ? ' data-anim="fade" data-delay="300"' : ''} x="${X0}" y="${CY + CH + 24}">${fit ? `${row.pv} passt ${row.q}-mal in ${row.r} ✓` : `${row.pv} &gt; ${row.r}: passt 0-mal ✗`}</text>`;
        if (fit) {
          // Treffer im Rest-Balken markieren, bei großen Bündeln einzeln nummeriert
          const seg = row.pv * S;
          if (row.q > 1 && seg >= 24) {
            for (let k = 0; k < row.q; k++) svg += `<g${anim ? ` data-anim="fade" data-delay="${300 + k * 50}"` : ''}><rect class="hit" x="${X0 + k * seg}" y="${RY}" width="${seg}" height="${RH}"/><text class="hit-num" x="${X0 + k * seg + seg / 2}" y="${RY + 22}" text-anchor="middle">${k + 1}</text></g>`;
          } else {
            svg += `<rect class="hit"${anim ? ' data-anim="fade" data-delay="300"' : ''} x="${X0}" y="${RY}" width="${Math.max(row.q * seg, 3)}" height="${RH}"/>`;
          }
        }
      } else if (ev.t === 'rest') {
        svg += `<text class="sv-test ok"${anim ? ' data-anim="fade" data-delay="300"' : ''} x="${X0}" y="${CY + 19}">Rest: ${minus(cfg.rows[ev.i])}</text>`;
      }
      // Abgetrennte Bündel
      svg += `<text class="sv-label" x="0" y="${BY + 21}">Bündel</text>`;
      let bx = X0;
      cfg.rows.forEach((row, i) => {
        if (!row.q || !restDone(i)) return;
        const units = row.q * row.pv;
        const isNew = anim && ev.t === 'rest' && ev.i === i;
        const label = row.q > 1 ? `${row.q} · ${row.pv} = ${units}` : `${row.pv}`;
        svg += `<g${isNew ? ` data-anim="move" data-dx="${X0 - bx}" data-dy="${RY - BY}"` : ''}>${bar(cfg, bx, BY, units, BH, 'u-bundle', cfg.tick || (row.q > 1 ? row.pv : 0))}<text class="sv-bundle" x="${bx + units * S / 2}" y="${BY + 52}" text-anchor="middle">${label}</text></g>`;
        bx += units * S;
      });
      // Stellenwerttafel
      const TX = X0 - 10, CW = cfg.cw, TY = 214;
      svg += `<text class="sv-label" x="0" y="${TY + 46}">Wert</text><text class="sv-label" x="0" y="${TY + 104}">Ziffer</text>`;
      [cfg.big, ...cfg.places].forEach((pv, j) => {
        const x = TX + j * CW, cx = x + CW / 2;
        const struck = j === 0 && st.bigDone;
        const active = (ev.t === 'big' && j === 1) || (st.cur >= 0 && j === st.cur + 1);
        if (active) svg += `<rect class="col-active"${anim ? ' data-anim="fade"' : ''} x="${x + 3}" y="${TY}" width="${CW - 6}" height="140" rx="6"/>`;
        svg += `<text class="sv-pow${struck ? ' struck' : ''}" x="${cx}" y="${TY + 22}" text-anchor="middle">${cfg.base}${SUP[j === 0 ? cfg.bigPow : cfg.powers[j - 1]]}</text><text class="sv-val${struck ? ' struck' : ''}" x="${cx}" y="${TY + 48}" text-anchor="middle">${pv}</text>`;
        if (struck) {
          svg += `<g${anim && ev.t === 'big' ? ' data-anim="fade" data-delay="350"' : ''}><path class="strike" d="M${x + 12} ${TY + 4} L${x + CW - 12} ${TY + 54}"/><text class="sv-too" x="${cx}" y="${TY + 96}" text-anchor="middle">zu groß</text></g>`;
          return;
        }
        const i = j - 1;
        svg += `<rect class="digit-box${ev.t === 'result' ? ' final' : ''}" x="${cx - 30}" y="${TY + 62}" width="60" height="64" rx="6"/>`;
        if (i >= 0 && cmpDone(i)) svg += `<text class="sv-digit"${anim && st.cur === i && ev.t !== 'rest' ? ' data-anim="drop" data-delay="300"' : ''} x="${cx}" y="${TY + 108}" text-anchor="middle">${HEX[cfg.rows[i].q]}</text>`;
      });
      let left = divTable(cfg, st, anim);
      if (cfg.hex) {
        left += `<div class="hex-map"><span class="map-title">Ziffernwerte ab 10</span><div class="map-grid">${[10, 11, 12, 13, 14, 15].map(v => {
          const i = cfg.rows.findIndex(row => row.q === v);
          const on = i >= 0 && cmpDone(i);
          const isNew = anim && on && ev.t === 'cmp' && ev.i === i;
          return `<span class="map-cell${on ? ' on' : ''}"${isNew ? ' data-anim="pulse" data-delay="300"' : ''}><span>${v}</span><b>${HEX[v]}</b></span>`;
        }).join('')}</div></div>`;
      }
      if (ev.t === 'result') left += `<div class="conv-result${cfg.hex ? ' c-result' : ''}"${anim ? ' data-anim="fade"' : ''}>${cfg.hex ? '' : 'Ziffern von oben nach unten lesen:<br>'}${cfg.result}<small>Probe: ${cfg.probe}</small></div>`;
      return left + `<svg class="conv-svg" viewBox="0 0 640 400" width="640" height="400" aria-label="Balkengrafik zum Teilen durch Stellenwerte">${svg}</svg>`;
    }

    // ---- b) und d): Stellenwerte zuordnen, multiplizieren, addieren ----
    const B_CFG = { digits: [...'1011010'], values: [1, 0, 1, 1, 0, 1, 0], base: 2, powers: [6, 5, 4, 3, 2, 1, 0], x: 300, pitch: 104, w: 80, digitLabel: 'Bit', sumStep: 3, resultStep: 4, source: z(1011010, 2), result: z(90, 10), showValues: false };
    const D_CFG = { digits: [...'1F4'], values: [1, 15, 4], base: 16, powers: [2, 1, 0], x: 420, pitch: 190, w: 110, digitLabel: 'Ziffer', sumStep: 3, resultStep: 3, source: z('1F4', 16), result: z(500, 10), showValues: true };
    function partPlace(cfg, local, anim) {
      const n = cfg.digits.length;
      const products = cfg.values.map((v, i) => v * cfg.base ** cfg.powers[i]);
      const col = (i, content, cls, delay, isNew) => `<div class="pl-cell ${cls}" style="left:${cfg.x + i * cfg.pitch}px;width:${cfg.w}px"${isNew ? ` data-anim="drop" data-delay="${delay}"` : ''}>${content}</div>`;
      let html = `<div class="pl-labels"><span style="top:0">Stelle</span><span style="top:30px">Stellenwert</span><span style="top:86px">${cfg.digitLabel}</span>${cfg.showValues ? '<span style="top:162px">Ziffernwert</span>' : ''}<span style="top:200px">Beitrag</span></div>`;
      cfg.digits.forEach((d, i) => {
        const rtl = (n - 1 - i) * 90;
        if (local >= 1) {
          html += col(i, `Stelle ${cfg.powers[i]}`, 'pl-pos', rtl, anim && local === 1);
          html += col(i, `${cfg.base}${SUP[cfg.powers[i]]} = ${cfg.base ** cfg.powers[i]}`, 'pl-val', rtl, anim && local === 1);
        }
        html += col(i, d, 'pl-digit', 0, false);
        if (cfg.showValues && local >= 1) html += col(i, cfg.values[i] > 9 ? `${d} = ${cfg.values[i]}` : String(cfg.values[i]), 'pl-dval' + (cfg.values[i] > 9 ? ' letter' : ''), rtl, anim && local === 1);
        if (local >= 2) {
          const zero = local >= cfg.sumStep && products[i] === 0;
          html += col(i, `<small>${cfg.values[i]} · ${cfg.base ** cfg.powers[i]}</small><b>${products[i]}</b>`, 'pl-prod' + (zero ? ' zero' : ''), i * 70, anim && local === 2);
        }
      });
      if (local >= cfg.sumStep) {
        const terms = products.filter(p => p).join(' + ');
        const showResult = local >= cfg.resultStep;
        html += `<div class="pl-sum"${anim && local === cfg.sumStep ? ' data-anim="fade"' : ''}>${terms}${showResult ? ` = <span class="res-chip"${anim && local === cfg.resultStep && cfg.resultStep !== cfg.sumStep ? ' data-anim="drop"' : ''}>${cfg.result}</span>` : ''}</div>`;
      }
      return `<div class="pl-stage">${html}</div>`;
    }
    const partBStatus = local => [
      `Rechenweg b: ${z(1011010, 2)} in das Dezimalsystem umwandeln.`,
      'Stellenwerte von rechts zuordnen: Die rechte Stelle hat die Nummer 0 und den Wert 2⁰ = 1.',
      'Jedes Bit mal seinen Stellenwert.',
      'Nullbeiträge fallen weg. Die übrigen Beiträge werden addiert.',
      `${z(1011010, 2)} = ${z(90, 10)}`
    ][local];
    const partDStatus = local => [
      `Rechenweg d: ${z('1F4', 16)} in das Dezimalsystem umwandeln.`,
      'Stellenwerte 16², 16¹, 16⁰ zuordnen. Die Ziffer F hat den Ziffernwert 15.',
      'Ziffernwert mal Stellenwert.',
      `Beiträge addieren: ${z('1F4', 16)} = ${z(500, 10)}.`
    ][local];

    function renderConv(slideEl, step, animate) {
      const stage = slideEl.querySelector('.conv-stage');
      if (!stage) return;
      const { part, local } = convLocate(Math.max(0, Math.min(CONV_TOTAL, step)));
      const anim = animate && !REDUCED && local > 0;
      const tabs = PARTS.map((p, i) => `<div class="conv-tab ${i < part ? 'done' : i === part ? 'active' : ''}"><span class="tab-key">${p.key}</span><span>${p.label}</span></div>`).join('');
      const status = part === 0 ? divStatus(A_CFG, 'a', local) : part === 1 ? partBStatus(local) : part === 2 ? divStatus(C_CFG, 'c', local) : partDStatus(local);
      const body = part === 0 ? partDiv(A_CFG, local, anim) : part === 1 ? partPlace(B_CFG, local, anim) : part === 2 ? partDiv(C_CFG, local, anim) : partPlace(D_CFG, local, anim);
      stage.innerHTML = `<div class="conv-tabs">${tabs}</div><p class="conv-status"><span class="step-tag">${PARTS[part].key} · Schritt ${local}/${CONV_STEPS[part]}</span> ${status}</p><div class="conv-part part-${PARTS[part].key}">${body}</div>`;
      if (!anim) return;
      stage.querySelectorAll('[data-anim]').forEach(el => {
        const delay = Number(el.dataset.delay ?? 0);
        const type = el.dataset.anim;
        const options = { duration: type === 'move' ? 700 : 450, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' };
        if (type === 'grow') el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { ...options, duration: 600 });
        else if (type === 'move') el.animate([{ transform: `translate(${el.dataset.dx}px, ${el.dataset.dy}px)` }, { transform: 'translate(0, 0)' }], options);
        else if (type === 'drop') el.animate([{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'translateY(0)' }], options);
        else if (type === 'pulse') el.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { ...options, duration: 600 });
        else el.animate([{ opacity: 0 }, { opacity: 1 }], options);
      });
    }
