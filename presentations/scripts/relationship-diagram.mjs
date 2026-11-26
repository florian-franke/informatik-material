const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const text = value => typeof value === 'string' && value.trim();

export function renderRecursiveRelationship(diagram, slideNumber) {
  if (diagram?.kind !== 'recursive' || !['name', 'label', 'startMultiplicity', 'endMultiplicity'].every(key => text(diagram[key]))) {
    throw new Error(`Folie ${slideNumber}: Ungültige rekursive Beziehung`);
  }
  return `<svg class="recursive-relationship" viewBox="0 0 1080 340" role="img" aria-label="${escapeHtml(diagram.name)} hat eine rekursive ${escapeHtml(diagram.startMultiplicity)} zu ${escapeHtml(diagram.endMultiplicity)} Beziehung: ${escapeHtml(diagram.label)}">
    <path d="M 625 100 H 870 V 280 H 485 V 165" fill="none" stroke="#193653" stroke-width="3"/>
    <rect x="345" y="45" width="280" height="120" fill="#f5faff" stroke="#193653" stroke-width="3"/>
    <path d="M 345 105 H 625" fill="none" stroke="#193653" stroke-width="3"/>
    <text x="485" y="86" class="recursive-class-name">${escapeHtml(diagram.name)}</text>
    <text x="650" y="87">${escapeHtml(diagram.startMultiplicity)}</text>
    <text x="505" y="205">${escapeHtml(diagram.endMultiplicity)}</text>
    <text x="685" y="235" class="recursive-label">${escapeHtml(diagram.label)}</text>
  </svg>`;
}

export function renderRelationships(solution, slideNumber) {
  if (!Array.isArray(solution.diagrams) || ![1, 2].includes(solution.diagrams.length) ||
      !solution.diagrams.every(diagram =>
        Array.isArray(diagram.nodes) && [2, 3].includes(diagram.nodes.length) && diagram.nodes.every(text) &&
        Array.isArray(diagram.relations) && diagram.relations.length === diagram.nodes.length - 1 &&
        diagram.relations.every(relation => text(relation.leftMultiplicity) && text(relation.rightMultiplicity) &&
          (relation.label === undefined || text(relation.label))) &&
        (diagram.title === undefined || text(diagram.title)) &&
        (diagram.note === undefined || text(diagram.note))) ||
      (solution.items !== undefined && (!Array.isArray(solution.items) || !solution.items.every(text)))) {
    throw new Error(`Folie ${slideNumber}: Ungültige Beziehungsdiagramme`);
  }
  return `<div class="relationship-diagrams">${solution.diagrams.map(diagram => {
    const label = diagram.nodes.map((node, index) => {
      const relation = diagram.relations[index];
      return node + (relation ? ` ${relation.leftMultiplicity} zu ${relation.rightMultiplicity} ` : '');
    }).join('');
    return `<div class="relationship-example">${diagram.title ? `<h3>${escapeHtml(diagram.title)}</h3>` : ''}
      <div class="relationship-chain" role="img" aria-label="${escapeHtml(label)}">${diagram.nodes.map((node, index) => {
        const relation = diagram.relations[index];
        return `<div class="relationship-node">${escapeHtml(node)}</div>${relation ?
          `<div class="relationship-edge"><span>${escapeHtml(relation.leftMultiplicity)}</span><span>${escapeHtml(relation.rightMultiplicity)}</span>${relation.label ? `<small>${escapeHtml(relation.label)}</small>` : ''}</div>` : ''}`;
      }).join('')}</div>${diagram.note ? `<p class="relationship-note">${escapeHtml(diagram.note)}</p>` : ''}</div>`;
  }).join('')}${solution.items?.length ? `<ul class="relationship-items">${solution.items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : ''}</div>`;
}

export const relationshipStyles = `
    .relationship-summary-slide { color: #102f53; font-family: Arial, sans-serif; }
    .recursive-relationship { position: absolute; left: 100px; top: 115px; width: 1080px; height: 340px; font: 34px Arial, sans-serif; fill: #102f53; }
    .recursive-class-name { text-anchor: middle; font-weight: bold; }
    .recursive-label { text-anchor: middle; font-size: 31px; }
    .recursive-emphasis { position: absolute; top: 460px; left: 88px; right: 88px; margin: 0; text-align: center; font-size: 44px; }
    .recursive-explanation { position: absolute; top: 540px; left: 110px; right: 110px; margin: 0; text-align: center; font-size: 30px; line-height: 1.4; }
    .recursive-explanation strong { white-space: nowrap; }
    .with-relationships .question-text { top: 110px; font-size: 36px; }
    .with-relationships .question-lead { margin-bottom: 14px; font-size: 28px; }
    .with-relationships .question-solution { top: 295px; min-height: 0; padding: 18px 28px; }
    .relationship-example + .relationship-example { margin-top: 30px; }
    .relationship-example h3 { margin: 0 0 15px; font-size: 28px; color: #2e62ed; }
    .relationship-chain { display: flex; align-items: center; justify-content: center; padding: 22px 0 15px; }
    .relationship-node { display: grid; place-items: center; flex: 0 1 220px; min-width: 175px; height: 88px; border: 3px solid #193653; background: #f5faff; font-size: 30px; font-weight: bold; }
    .relationship-edge { position: relative; display: flex; justify-content: space-between; flex: 1 1 165px; max-width: 250px; height: 3px; background: #193653; }
    .relationship-edge > span { position: relative; top: -35px; padding: 0 9px; font-size: 29px; }
    .relationship-edge small { position: absolute; top: 13px; left: -15px; right: -15px; text-align: center; font-size: 23px; white-space: nowrap; }
    .relationship-note { margin: 15px 0 0; font-size: 25px; line-height: 1.25; }
    .relationship-items { margin-top: 18px !important; font-size: 28px; }
    .with-relationship-comparison .question-solution { top: 265px; padding-top: 14px; padding-bottom: 14px; }
    .with-relationship-comparison .question-solution h2 { margin-bottom: 8px; }
    .with-relationship-comparison .relationship-example + .relationship-example { margin-top: 18px; }
    .with-relationship-comparison .relationship-example h3 { margin-bottom: 8px; font-size: 27px; }
    .with-relationship-comparison .relationship-chain { padding: 12px 0; }
    .with-relationship-comparison .relationship-node { height: 66px; font-size: 28px; }
    .with-relationship-comparison .relationship-note { margin-top: 8px; font-size: 24px; line-height: 1.2; }
`;
