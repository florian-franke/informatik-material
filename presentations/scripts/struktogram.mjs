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
