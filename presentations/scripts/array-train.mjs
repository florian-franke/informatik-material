// Zugbild für Arrays (Informatik 10, Aufgabe 5 bis 7): Lok mit Name und Typ, je Element ein Wagen
// mit Index und Ladung. Ein zweites Array steht darunter im selben Raster, damit gleiche Indizes
// genau übereinander liegen. Vorbild ist array-zug.mjs im Repository unterricht.
const LOK = 122, WAGON = 84, GAP = 8, BODY = 72, ROW = 94;

function validTrain(train) {
  return train && typeof train.name === 'string' && /^[A-Za-z]\w*$/.test(train.name) &&
    Array.isArray(train.cells) && train.cells.length > 0 && train.cells.length <= 6 &&
    (train.type === 'String[]' ? train.cells.every(cell => cell === null || (typeof cell === 'string' && cell.trim()))
      : train.type === 'int[]' && train.cells.every(Number.isInteger));
}

/** trains: { items: [{ name, type, cells }], reveal?: 'last' }; step ist der Klick bei reveal "last". */
export function renderTrains(trains, slideNumber, escapeHtml, step) {
  if (!trains || !Array.isArray(trains.items) || ![1, 2].includes(trains.items.length) || !trains.items.every(validTrain) ||
      (trains.reveal !== undefined && trains.reveal !== 'last')) {
    throw new Error(`Folie ${slideNumber}: Ungültiges Zugbild`);
  }
  const columns = Math.max(...trains.items.map(train => train.cells.length));
  const width = LOK + columns * (WAGON + GAP) + 4;
  const height = trains.items.length * ROW - 6;
  const label = trains.items.map(train =>
    `Array ${train.name}, ${train.type}: ${train.cells.map((cell, index) => `Wagen ${index} ${cell === null ? 'leer (null)' : cell}`).join(', ')}`).join('. ');
  const wheels = (x, w, y) => [x + w * .24, x + w * .76].map(cx => `<circle cx="${cx}" cy="${y + BODY + 6}" r="7" fill="#526575"/>`).join('');
  const rows = trains.items.map((train, row) => {
    const y = 2 + row * ROW;
    const wagons = train.cells.map((cell, index) => {
      const x = LOK + GAP + index * (WAGON + GAP);
      return `${wheels(x, WAGON, y)}<path d="M${x - GAP} ${y + BODY - 14}H${x}" stroke="#17324d" stroke-width="4"/>
        <rect x="${x}" y="${y}" width="${WAGON}" height="${BODY}" rx="6" fill="#eaf3fa" stroke="#17324d" stroke-width="2"/>
        <text class="train-index" x="${x + WAGON / 2}" y="${y + 23}">${index}</text>
        <rect x="${x + 6}" y="${y + 32}" width="${WAGON - 12}" height="33" rx="4" fill="#fff" stroke="#9db4c8"/>
        <text class="${cell === null ? 'train-null' : 'train-load'}" x="${x + WAGON / 2}" y="${y + 56}">${cell === null ? 'null' : escapeHtml(cell)}</text>`;
    }).join('');
    return `${wheels(2, LOK - 2, y)}<path d="M8 ${y}H${LOK - 20}Q${LOK} ${y} ${LOK} ${y + 20}V${y + BODY}H2V${y + 6}Q2 ${y} 8 ${y}Z" fill="#2f5d8c" stroke="#17324d" stroke-width="2"/>
      <text class="train-name" x="${LOK / 2}" y="${y + 29}">${escapeHtml(train.name)}</text>
      <rect x="${LOK / 2 - 50}" y="${y + 39}" width="100" height="26" rx="4" fill="#fff"/><text class="train-type" x="${LOK / 2}" y="${y + 58}">${escapeHtml(train.type)}</text>${wagons}`;
  }).join('');
  const late = trains.reveal === 'last';
  return `<figure class="train-figure${late ? ' train-late reveal-step' : ''}"${late ? ` data-step="${step}"` : ''}><svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(label)}">${rows}</svg></figure>`;
}

export const trainStyles = `
    .train-figure { position: absolute; left: 60px; margin: 0; }
    .train-figure svg { display: block; }
    .train-figure text { fill: #102f53; text-anchor: middle; font-family: Arial, sans-serif; }
    .train-figure .train-name { fill: #fff; font: bold 23px Consolas, 'Courier New', monospace; }
    .train-figure .train-type { font: bold 20px Consolas, 'Courier New', monospace; }
    .train-figure .train-index { font-size: 22px; font-weight: bold; }
    .train-figure .train-load { font-size: 24px; font-weight: bold; }
    .train-figure .train-null { fill: #526575; font-size: 21px; font-style: italic; }
`;
