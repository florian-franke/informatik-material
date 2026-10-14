// DFD notation and port order follow Informatik 9, Aufgabe 5b.
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

export function renderDataFlow(diagram, slideNumber, suffix) {
  const required = ['input', 'threshold', 'comparison', 'output'];
  const withWenn = diagram.yes !== undefined || diagram.no !== undefined;
  if (withWenn) required.push('yes', 'no');
  if (!required.every(key => typeof diagram[key] === 'string' && diagram[key].trim()) ||
      (diagram.numberedInputs !== undefined && typeof diagram.numberedInputs !== 'boolean')) {
    throw new Error(`Folie ${slideNumber}: Ungültiges Datenflussdiagramm`);
  }
  const marker = `dfd-arrow-${slideNumber}-${suffix}`;
  const edge = points => `<path class="dfd-edge" d="${points}" marker-end="url(#${marker})"/>`;
  const text = (x, y, label, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${escapeHtml(label)}</text>`;
  const node = (x, y, rx, label) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="32"/>${text(x, y + 9, label)}`;
  let content;
  let description;
  if (withWenn) {
    content = edge('M80 42 V72') + edge('M200 42 V72') +
      edge('M140 130 V200 H270 V264') + edge('M330 154 V258') +
      edge('M490 154 V216 H390 V264') + edge('M330 322 V356') +
      text(80, 28, diagram.input) + text(200, 28, diagram.threshold) +
      node(140, 98, 104, diagram.comparison) + text(330, 143, diagram.yes) +
      text(490, 143, diagram.no) + node(330, 290, 110, 'WENN') +
      text(330, 389, diagram.output);
    if (diagram.numberedInputs) content += text(115, 186, '1', 'class="dfd-number"') +
      text(330, 109, '2', 'class="dfd-number"') + text(490, 109, '3', 'class="dfd-number"');
    description = `${diagram.input} und ${diagram.threshold} fließen in ${diagram.comparison}. ` +
      `Dessen Wahrheitswert fließt in den ersten Eingang von WENN. ${diagram.yes} fließt in den zweiten ` +
      `und ${diagram.no} in den dritten Eingang. Ausgabe: ${diagram.output}.`;
  } else {
    content = edge('M160 60 V120') + edge('M400 60 V120') + edge('M280 182 V270') +
      text(160, 44, diagram.input) + text(400, 44, diagram.threshold) +
      node(280, 150, 156, diagram.comparison) + text(280, 308, diagram.output);
    description = `${diagram.input} und ${diagram.threshold} fließen in ${diagram.comparison}. Ausgabe: ${diagram.output}.`;
  }
  return `<svg class="dfd-svg" viewBox="0 0 600 410" role="img" aria-label="${escapeHtml(description)}">
    <defs><marker id="${marker}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L0,8 L8,4 z" fill="#193653"/></marker></defs>
    ${content}
  </svg>`;
}
