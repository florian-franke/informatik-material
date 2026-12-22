// Optional (context.kind "particle-mixing"): zwei oder drei gleich große Kästen mit einer
// Flüssigkeit im Teilchenmodell. In der Mitte liegt eine kompakte Gruppe andersfarbiger
// Teilchen (z. B. ein Tintentropfen). Mit Schritt 1 starten alle Kästen gleichzeitig; sie
// unterscheiden sich nur in der Geschwindigkeit der Teilchen. Die Simulation ist
// deterministisch (fester Seed, fester Zeitschritt) und wird im Browser und in Prüfskripten
// mit demselben Quelltext ausgeführt.

// Reine Funktion ohne Abhängigkeiten: Sie wird mit toString() in die HTML-Datei übernommen.
export function createParticleMixing(config, speed) {
  const radius = 10;
  const spacing = 36;
  const pad = 6;
  const width = config.columns * spacing + 2 * pad;
  const height = config.rows * spacing + 2 * pad;
  let seed = config.seed >>> 0;
  const random = () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Ungeordnete, aber dichte Startanordnung: Raster mit kleiner, fester Verschiebung.
  const particles = [];
  for (let row = 0; row < config.rows; row++) {
    for (let column = 0; column < config.columns; column++) {
      particles.push({
        x: pad + spacing / 2 + column * spacing + (random() - 0.5) * 10,
        y: pad + spacing / 2 + row * spacing + (random() - 0.5) * 10,
        vx: 0, vy: 0, tracer: false,
      });
    }
  }
  // Die Tracer-Teilchen sind die der Kastenmitte nächsten Teilchen (der Tropfen).
  particles
    .map((particle, index) => ({ index, distance: Math.hypot(particle.x - width / 2, particle.y - height / 2) }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, config.tracer)
    .forEach(item => { particles[item.index].tracer = true; });
  const min = radius + 5;
  const maxX = width - radius - 5;
  const maxY = height - radius - 5;
  const closest = 2 * radius + 4;
  const comfortable = spacing - 2;
  const stepMs = 1000 / 60;
  let time = 0;
  function tick() {
    // Zufällige Stöße, gedämpft; die Temperatur wirkt nur über speed.
    for (const particle of particles) {
      particle.vx = particle.vx * 0.86 + (random() - 0.5) * 0.9;
      particle.vy = particle.vy * 0.86 + (random() - 0.5) * 0.9;
      particle.x += particle.vx * speed;
      particle.y += particle.vy * speed;
    }
    // Weiche Abstoßung hält die Abstände ähnlich groß: Die Flüssigkeit füllt den Kasten
    // gleichmäßig, ohne große Lücken.
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        if (Math.abs(dx) >= comfortable || Math.abs(dy) >= comfortable) continue;
        const distance = Math.hypot(dx, dy) || 0.01;
        if (distance >= comfortable) continue;
        const force = (comfortable - distance) * 0.03, ux = dx / distance, uy = dy / distance;
        a.vx -= ux * force; a.vy -= uy * force; b.vx += ux * force; b.vy += uy * force;
      }
    }
    // Teilchen durchdringen sich nicht; dazwischen bleibt leerer Raum.
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          if (Math.abs(dx) >= closest || Math.abs(dy) >= closest) continue;
          const distance = Math.hypot(dx, dy) || 0.01;
          if (distance >= closest) continue;
          const push = (closest - distance) / 2, ux = dx / distance, uy = dy / distance;
          a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
        }
      }
      for (const particle of particles) {
        if (particle.x < min) { particle.x = min; particle.vx = Math.abs(particle.vx); }
        if (particle.x > maxX) { particle.x = maxX; particle.vx = -Math.abs(particle.vx); }
        if (particle.y < min) { particle.y = min; particle.vy = Math.abs(particle.vy); }
        if (particle.y > maxY) { particle.y = maxY; particle.vy = -Math.abs(particle.vy); }
      }
    }
    time += stepMs;
  }
  return {
    width, height, radius, particles,
    get time() { return time; },
    // Fester Zeitschritt: gleiche Ergebnisse unabhängig von der Bildwiederholrate.
    advanceTo(ms) { while (time + stepMs / 2 < Math.min(ms, config.duration)) tick(); },
    spread() {
      const tracers = particles.filter(particle => particle.tracer);
      const cx = tracers.reduce((sum, p) => sum + p.x, 0) / tracers.length;
      const cy = tracers.reduce((sum, p) => sum + p.y, 0) / tracers.length;
      return tracers.reduce((sum, p) => sum + Math.hypot(p.x - cx, p.y - cy), 0) / tracers.length;
    },
  };
}

export function validateParticleMixing(context, slideNumber) {
  const integerIn = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
  const text = value => typeof value === 'string' && value.trim();
  if (!Array.isArray(context.boxes) || context.boxes.length < 2 || context.boxes.length > 3 ||
      !context.boxes.every(box => text(box?.label) && typeof box.speed === 'number' && box.speed > 0 && box.speed <= 5) ||
      !integerIn(context.columns, 4, 14) || !integerIn(context.rows, 4, 12) ||
      !integerIn(context.tracer, 1, Math.floor(context.columns * context.rows / 2)) ||
      !integerIn(context.seed, 0, 2 ** 31) || !integerIn(context.duration, 3000, 60000) ||
      (context.caption !== undefined && !text(context.caption)) ||
      (context.restartLabel !== undefined && !text(context.restartLabel))) {
    throw new Error(`Folie ${slideNumber}: Ungültige Teilchenanimation (boxes, columns, rows, tracer, seed, duration)`);
  }
}

export function renderParticleMixing(context, slideNumber, escapeHtml) {
  validateParticleMixing(context, slideNumber);
  const config = { columns: context.columns, rows: context.rows, tracer: context.tracer, seed: context.seed, duration: context.duration };
  const boxes = context.boxes.map(box => {
    const simulation = createParticleMixing(config, box.speed);
    const circles = simulation.particles.map(particle =>
      `<circle${particle.tracer ? ' class="tracer"' : ''} cx="${particle.x.toFixed(1)}" cy="${particle.y.toFixed(1)}" r="${simulation.radius}"/>`).join('');
    return `<figure class="particle-box"><figcaption>${escapeHtml(box.label)}</figcaption><svg viewBox="0 0 ${simulation.width} ${simulation.height}" role="img" aria-label="Modellbild ${escapeHtml(box.label)}: Teilchen einer Flüssigkeit, in der Mitte eine Gruppe andersfarbiger Teilchen"><rect class="particle-box-frame" x="2" y="2" width="${simulation.width - 4}" height="${simulation.height - 4}" rx="6"/><g class="particle-box-particles">${circles}</g></svg></figure>`;
  }).join('');
  const caption = context.caption === undefined ? '' : `<p class="particle-mixing-caption">${escapeHtml(context.caption)}</p>`;
  const data = escapeHtml(JSON.stringify({ ...config, speeds: context.boxes.map(box => box.speed) }));
  return `<div class="particle-mixing" data-config="${data}" style="--box-count: ${context.boxes.length}"><span class="particle-mixing-start reveal-step" data-step="1" aria-hidden="true"></span><div class="particle-boxes">${boxes}</div><div class="particle-mixing-bar">${caption}<span class="particle-mixing-time" aria-hidden="true"><span></span></span><button type="button" class="particle-mixing-restart">${escapeHtml(context.restartLabel ?? 'Nochmal')}</button></div></div>`;
}

// Verschiebt alle Schritte einer Lösung um einen Schritt nach hinten (Schritt 1 startet die Animation).
export const shiftSteps = (html, offset) => html.replace(/data-step="(\d+)"/g, (match, step) => `data-step="${Number(step) + offset}"`);

export const particleMixingStyles = `
    .with-particle-mixing .question-text { top: 78px; font-size: 32px; }
    .particle-mixing { position: absolute; left: 70px; right: 70px; top: 158px; }
    .particle-mixing-start { position: absolute; width: 0; height: 0; }
    .particle-boxes { display: grid; grid-template-columns: repeat(var(--box-count), auto); justify-content: center; gap: 56px; }
    .particle-box { margin: 0; text-align: center; }
    .particle-box figcaption { margin-bottom: 4px; color: #102f53; font: bold 24px/1.2 Arial, sans-serif; }
    .particle-box svg { display: block; height: 250px; }
    .particle-box-frame { fill: #fff; stroke: #8aa6c0; stroke-width: 3; }
    .particle-box-particles circle { fill: #df8b35; stroke: #8c4b14; stroke-width: 2; }
    .particle-box-particles circle.tracer { fill: #3550c8; stroke: #1f2f80; }
    .particle-mixing-bar { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 8px; }
    .particle-mixing-caption { margin: 0; color: #4a6178; font: 20px/1.2 Arial, sans-serif; }
    .particle-mixing-time { position: relative; width: 120px; height: 10px; border-radius: 5px; background: #dbe6f0; overflow: hidden; }
    .particle-mixing-time span { position: absolute; inset: 0 auto 0 0; width: 0; background: #3550c8; }
    .particle-mixing-restart { padding: 4px 14px; border: 1px solid #8aa6c0; border-radius: 6px; background: #fff; color: #102f53; font: 20px Arial, sans-serif; cursor: pointer; visibility: hidden; }
    .particle-mixing:has(.particle-mixing-start.revealed) .particle-mixing-restart { visibility: visible; }
    .with-particle-mixing .question-solution { top: 492px; bottom: 14px; min-height: 0; padding: 10px 28px; font-size: 24px; line-height: 1.25; }
    .with-particle-mixing .question-solution h2 { margin-bottom: 4px; font-size: 22px; }
    .with-particle-mixing .question-solution li + li { margin-top: 6px; }
    @media print { .particle-mixing-restart, .particle-mixing-time { display: none; } }
`;

// Laufzeit: steuert jede Animation über die Klassen der Folie (active) und des Startschritts
// (revealed). Keine IDs, weil die Referentenansicht die IDs der kopierten Folien entfernt.
export const particleMixingScript = `
  <script>
    (() => {
      const createParticleMixing = ${createParticleMixing.toString()};
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const configOf = element => JSON.parse(element.dataset.config);
      const endCache = new Map();
      function endPositions(config) {
        const key = JSON.stringify(config);
        if (!endCache.has(key)) endCache.set(key, config.speeds.map(speed => {
          const simulation = createParticleMixing(config, speed);
          simulation.advanceTo(config.duration);
          return simulation.particles.map(particle => [particle.x, particle.y]);
        }));
        return endCache.get(key);
      }
      function draw(element, positions, progress) {
        element.querySelectorAll('.particle-box-particles').forEach((group, box) => {
          [...group.children].forEach((circle, index) => {
            circle.setAttribute('cx', positions[box][index][0].toFixed(1));
            circle.setAttribute('cy', positions[box][index][1].toFixed(1));
          });
        });
        const bar = element.querySelector('.particle-mixing-time span');
        if (bar) bar.style.width = (progress * 100).toFixed(1) + '%';
      }
      const widgets = [...document.querySelectorAll('#deck .particle-mixing')].map(element => {
        const config = configOf(element);
        const widget = { element, config, slide: element.closest('.slide'), marker: element.querySelector('.particle-mixing-start'), raf: 0, phase: 'start', simulations: [] };
        widget.reset = () => {
          widget.simulations = config.speeds.map(speed => createParticleMixing(config, speed));
          widget.phase = 'start';
          draw(element, widget.simulations.map(simulation => simulation.particles.map(particle => [particle.x, particle.y])), 0);
        };
        widget.stop = () => { if (widget.raf) cancelAnimationFrame(widget.raf); widget.raf = 0; };
        widget.finish = () => { widget.stop(); widget.phase = 'done'; draw(element, endPositions(config), 1); };
        widget.start = () => {
          widget.stop();
          widget.reset();
          if (reduced) { widget.finish(); return; }
          widget.phase = 'running';
          let begin = 0;
          const frame = now => {
            begin ||= now;
            const elapsed = Math.min(config.duration, now - begin);
            widget.simulations.forEach(simulation => simulation.advanceTo(elapsed));
            draw(element, widget.simulations.map(simulation => simulation.particles.map(particle => [particle.x, particle.y])), elapsed / config.duration);
            if (elapsed >= config.duration) { widget.raf = 0; widget.phase = 'done'; return; }
            widget.raf = requestAnimationFrame(frame);
          };
          widget.raf = requestAnimationFrame(frame);
        };
        widget.sync = () => {
          const on = widget.slide.classList.contains('active') && widget.marker.classList.contains('revealed');
          if (on && widget.phase === 'start') widget.start();
          if (!on && widget.phase !== 'start') { widget.stop(); widget.reset(); }
        };
        const observer = new MutationObserver(widget.sync);
        observer.observe(widget.slide, { attributes: true, attributeFilter: ['class'] });
        observer.observe(widget.marker, { attributes: true, attributeFilter: ['class'] });
        element.querySelector('.particle-mixing-restart').addEventListener('click', event => {
          event.stopPropagation();
          event.currentTarget.blur();
          if (widget.slide.classList.contains('active') && widget.marker.classList.contains('revealed')) widget.start();
        });
        widget.sync();
        return widget;
      });
      // Referentenansicht: Kopien zeigen vor Schritt 1 den Anfangs-, danach den Endzustand.
      function syncCopies(root) {
        root.querySelectorAll('.particle-mixing').forEach(element => {
          const config = configOf(element);
          if (element.querySelector('.particle-mixing-start.revealed')) draw(element, endPositions(config), 1);
          else draw(element, config.speeds.map(speed => createParticleMixing(config, speed).particles.map(particle => [particle.x, particle.y])), 0);
        });
      }
      document.querySelectorAll('.presenter-stage').forEach(stage => {
        new MutationObserver(() => syncCopies(stage)).observe(stage, { childList: true });
      });
      // Druck und PDF: Endzustand ohne Animation.
      addEventListener('beforeprint', () => widgets.forEach(widget => widget.finish()));
      addEventListener('afterprint', () => widgets.forEach(widget => { widget.stop(); widget.reset(); widget.sync(); }));
      // Prüfzugang für automatische Tests.
      window.particleMixing = {
        count: widgets.length,
        state: index => {
          const widget = widgets[index];
          return {
            phase: widget.phase, running: widget.raf !== 0,
            time: widget.simulations[0]?.time ?? 0,
            boxes: [...widget.element.querySelectorAll('.particle-box-particles')].map(group => [...group.children].map(circle =>
              ({ x: Number(circle.getAttribute('cx')), y: Number(circle.getAttribute('cy')), r: Number(circle.getAttribute('r')), tracer: circle.classList.contains('tracer') }))),
          };
        },
      };
    })();
  </script>`;
