// Brand artwork built from the approved Digital Archive modules:
// the corner fragment and the three-cell step (SAI_Phase_1/04_Pattern).
// Proportions follow the kit tile: bar = 20% of the tile, step cell = 1/3.

const P = '#F2EEE3';
const F = '#242D25';
const O = '#606C38';
const S = '#B7B3A6';
const A = '#D9A441';

const corner = (x, y, s, fill) => {
  const t = s * 0.2;
  return `<rect x="${x}" y="${y}" width="${s}" height="${t}" fill="${fill}"/><rect x="${x}" y="${y + t}" width="${t}" height="${s - t}" fill="${fill}"/>`;
};
const step = (x, y, s, fill) => {
  const c = s / 3;
  return `<rect x="${x}" y="${y + 2 * c}" width="${c}" height="${c}" fill="${fill}"/><rect x="${x + c}" y="${y + c}" width="${c}" height="${c}" fill="${fill}"/><rect x="${x + 2 * c}" y="${y}" width="${c}" height="${c}" fill="${fill}"/>`;
};

// Small inline glyph used in lists, rules and actions. Colour follows currentColor.
export const glyph = (kind = 'step', amber = false) => {
  const body = kind === 'corner'
    ? '<rect x="0" y="0" width="30" height="6"/><rect x="0" y="6" width="6" height="24"/>'
    : `<rect x="0" y="20" width="10" height="10"/><rect x="10" y="10" width="10" height="10"/><rect x="20" y="0" width="10" height="10"${amber ? ' class="is-amber"' : ''}/>`;
  return `<svg class="module" viewBox="0 0 30 30" aria-hidden="true" focusable="false">${body}</svg>`;
};

export const actionSteps = '<svg class="steps" viewBox="0 0 18 18" aria-hidden="true" focusable="false"><rect x="0" y="12" width="6" height="6" fill="currentColor"/><rect x="6" y="6" width="6" height="6" fill="currentColor"/><rect x="12" y="0" width="6" height="6" fill="currentColor"/></svg>';
export const arrow = '<svg viewBox="0 0 28 16" aria-hidden="true" focusable="false"><path d="M0 7h24.2l-5.6-5.6L20 0l8 8-8 8-1.4-1.4 5.6-5.6H0z" fill="currentColor"/></svg>';
export const arrowUp = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4h14v14h-2V7.4L5.4 20 4 18.6 16.6 6H6z" fill="currentColor"/></svg>';

// Kit pattern: alternating corner / step, one amber step marks the space "in between".
export function pattern(cols, rows, { tile = 30, pitch = 54, fill = P, amberAt = null, bg = null } = {}) {
  const w = cols * pitch - (pitch - tile);
  const h = rows * pitch - (pitch - tile);
  let out = bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isStep = (r + c) % 2 === 1;
      const amber = amberAt && amberAt[0] === c && amberAt[1] === r;
      out += isStep ? step(c * pitch, r * pitch, tile, amber ? A : fill) : corner(c * pitch, r * pitch, tile, fill);
    }
  }
  return { svg: out, w, h };
}

const frame = (inner, w, h, label) =>
  `<svg class="art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

// Campaign illustrations (authored, abstract; captioned on the page as concepts)
const campaignArt = {
  'beyond-borders'() {
    // Two pattern territories divided by a border line; a stepped route crosses it.
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    const p1 = pattern(7, 9, { tile: 30, pitch: 64, fill: 'rgba(242,238,227,.16)' });
    g += `<g transform="translate(40 18)">${p1.svg}</g>`;
    const p2 = pattern(7, 9, { tile: 30, pitch: 64, fill: 'rgba(183,179,166,.22)' });
    g += `<g transform="translate(520 18)">${p2.svg}</g>`;
    g += `<rect x="478" y="0" width="4" height="${H}" fill="${S}" opacity=".55"/>`;
    // the route: large steps rising across the border
    const cell = 52;
    const route = [[250, 430], [302, 378], [354, 326], [406, 274], [458, 274], [510, 222], [562, 170], [614, 118]];
    route.forEach(([x, y], i) => { g += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${i === 4 ? A : P}"/>`; });
    return frame(g, W, H, 'Abstract illustration: a stepped route crossing a border between two pattern territories');
  },
  'the-invisible-border'() {
    // A wall with an open passage; both faces carry the archive pattern.
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    g += `<rect x="0" y="470" width="${W}" height="130" fill="#1c241d"/>`;
    g += `<rect x="96" y="86" width="330" height="384" fill="${O}"/><rect x="534" y="86" width="330" height="384" fill="${O}"/>`;
    const face = pattern(5, 6, { tile: 34, pitch: 62, fill: P });
    g += `<g transform="translate(124 106)">${face.svg}</g><g transform="translate(562 106)">${face.svg}</g>`;
    // passage
    g += `<rect x="426" y="86" width="108" height="384" fill="#1c241d"/>`;
    g += `<rect x="462" y="402" width="36" height="36" fill="${A}"/>`;
    g += `<rect x="426" y="470" width="108" height="4" fill="${A}" opacity=".7"/>`;
    return frame(g, W, H, 'Abstract illustration: two patterned wall faces framing an open passage');
  },
  'story-map'() {
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    for (let x = 60; x < W; x += 120) g += `<rect x="${x}" y="0" width="1" height="${H}" fill="${S}" opacity=".18"/>`;
    for (let y = 60; y < H; y += 120) g += `<rect x="0" y="${y}" width="${W}" height="1" fill="${S}" opacity=".18"/>`;
    const places = [[150, 420], [330, 250], [560, 380], [760, 170]];
    places.forEach(([x, y], i) => { g += corner(x, y, 54, i === places.length - 1 ? A : P); });
    g += step(220, 330, 84, O) + step(440, 300, 84, O) + step(650, 260, 84, O);
    return frame(g, W, H, 'Abstract illustration: corner markers on a grid joined by stepped routes');
  },
  'behind-the-screen'() {
    // A message thread drawn as type bars; one line is struck through and rewritten.
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    g += `<rect x="150" y="70" width="660" height="460" fill="#1c241d"/>`;
    const lines = [[200, 130, 420], [200, 190, 300], [200, 250, 460], [200, 370, 390], [200, 430, 250]];
    lines.forEach(([x, y, w]) => { g += `<rect x="${x}" y="${y}" width="${w}" height="22" fill="${P}" opacity=".85"/>`; });
    g += `<rect x="200" y="310" width="440" height="22" fill="${S}" opacity=".35"/><rect x="190" y="319" width="470" height="4" fill="${P}"/>`;
    g += `<rect x="676" y="306" width="30" height="30" fill="${A}"/>`;
    g += corner(150, 70, 70, O);
    return frame(g, W, H, 'Abstract illustration: a message thread with one line struck through and marked for rewriting');
  },
  'rewrite-it'() {
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    g += `<rect x="150" y="150" width="520" height="26" fill="${S}" opacity=".35"/><rect x="140" y="161" width="540" height="4" fill="${P}"/>`;
    g += step(150, 230, 90, O);
    g += `<rect x="280" y="290" width="470" height="26" fill="${P}"/><rect x="280" y="350" width="330" height="26" fill="${P}" opacity=".8"/><rect x="630" y="346" width="34" height="34" fill="${A}"/>`;
    return frame(g, W, H, 'Abstract illustration: a struck-through line stepping down into a rewritten one');
  },
  'screen-allies'() {
    const W = 960, H = 600;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    const y = 250, s = 92;
    g += `<g transform="translate(160 ${y})">${corner(0, 0, s, P)}</g>`;
    g += `<g transform="translate(${160 + s + 70} ${y}) scale(-1 1) translate(${-s} 0)">${corner(0, 0, s, P)}</g>`;
    g += `<rect x="${160 + s + 18}" y="${y + s - 34}" width="34" height="34" fill="${A}"/>`;
    g += `<g transform="translate(520 ${y})">${corner(0, 0, s, O)}</g>`;
    g += `<g transform="translate(${520 + s + 70} ${y}) scale(-1 1) translate(${-s} 0)">${corner(0, 0, s, O)}</g>`;
    return frame(g, W, H, 'Abstract illustration: pairs of corner modules turned toward each other');
  }
};

export function artFor(id) {
  const make = campaignArt[id];
  if (make) return make();
  const p = pattern(8, 5, { tile: 30, pitch: 64, fill: P, amberAt: [5, 2], bg: F });
  return frame(p.svg, p.w, p.h, 'SAI archive pattern');
}

// Weekly cover concept, after SAI_Phase_3/09_SAI_Weekly/01_Front_Cover
export function weeklyCover() {
  const W = 600, H = 820;
  const p = pattern(8, 5, { tile: 34, pitch: 62, fill: P, amberAt: [5, 2] });
  return `<svg class="art" viewBox="0 0 ${W} ${H}" role="img" aria-label="SAI Weekly unpublished cover concept">
    <rect width="${W}" height="${H}" fill="${F}"/>
    <text x="48" y="150" fill="${P}" font-family="Fraunces, Georgia, serif" font-weight="650" font-size="92" letter-spacing="-3">SAI Weekly</text>
    <text x="50" y="200" fill="${S}" font-family="IBM Plex Sans, Arial, sans-serif" font-weight="600" font-size="15" letter-spacing="3">COVER CONCEPT</text>
    <g transform="translate(52 280)">${p.svg}</g>
    <text x="48" y="700" fill="${P}" font-family="Fraunces, Georgia, serif" font-weight="640" font-size="50" letter-spacing="-1.5">The spaces between</text>
    <text x="48" y="756" fill="${P}" font-family="Fraunces, Georgia, serif" font-weight="640" font-size="50" letter-spacing="-1.5">the stories.</text>
  </svg>`;
}
