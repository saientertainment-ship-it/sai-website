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

/* ---------- Section and page illustrations (authored, no photography) ----------
   Every shape is a corner fragment, a step cell or a hairline. Elements with class "m"
   are the modules motion.js assembles when a frame opens. */

const svgFrame = (W, H, inner, label, cls = '') =>
  `<svg class="art ${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
const cell = (x, y, s, fill, extra = '') => `<rect class="m" x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}"${extra}/>`;
// deterministic wave so every render is identical
const wave = (i, a, b, c) => Math.sin(i * a + c) * 0.6 + Math.sin(i * b + c * 2) * 0.4;

const sectionArt = {
  // WORLDS — Deep Forest: stepped ridges at three depths, a corner gate, an amber light.
  worlds() {
    const W = 1200, H = 800;
    let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
    const ridge = (base, amp, s, fill, phase, op) => {
      let out = '';
      for (let i = 0; i * s < W; i++) {
        const h = Math.round((wave(i, 0.35, 0.9, phase) * 0.5 + 0.5) * amp / s) + 1;
        for (let k = 0; k < h; k++) out += `<rect class="m" x="${i * s}" y="${base - (k + 1) * s}" width="${s - 2}" height="${s - 2}" fill="${fill}" opacity="${op}"/>`;
        out += `<rect x="${i * s}" y="${base}" width="${s}" height="${H - base}" fill="${fill}" opacity="${op}"/>`;
      }
      return out;
    };
    g += ridge(500, 180, 60, S, 0.4, 0.28);
    g += ridge(610, 150, 60, O, 1.7, 1);
    g += ridge(720, 90, 60, '#1c241d', 2.9, 1);
    g += `<g class="m">${corner(780, 250, 130, P)}</g>`;
    g += cell(990, 170, 46, A);
    return svgFrame(W, H, g, 'Illustration for Worlds: stepped ridges at three depths under an amber light');
  },
  // CRAFT — Parchment blueprint: grid, dimension lines and a corner being assembled cell by cell.
  craft() {
    const W = 1200, H = 800, s = 60;
    let g = `<rect width="${W}" height="${H}" fill="${P}"/>`;
    for (let x = 0; x <= W; x += s) g += `<rect x="${x}" y="0" width="1" height="${H}" fill="${S}" opacity=".7"/>`;
    for (let y = 0; y <= H; y += s) g += `<rect x="0" y="${y}" width="${W}" height="1" fill="${S}" opacity=".7"/>`;
    // the corner, outlined in olive, partly filled by forest cells
    const ox = 300, oy = 180, n = 8, t = 2;
    g += `<rect x="${ox}" y="${oy}" width="${n * s}" height="${t * s}" fill="none" stroke="${O}" stroke-width="3"/>`;
    g += `<rect x="${ox}" y="${oy + t * s}" width="${t * s}" height="${(n - t) * s}" fill="none" stroke="${O}" stroke-width="3"/>`;
    const filled = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [0, 3], [1, 3], [0, 4]];
    filled.forEach(([c, r]) => { g += cell(ox + c * s + 4, oy + r * s + 4, s - 8, F); });
    g += cell(ox + 4 * s + 4, oy + 4, s - 8, A);
    // dimension lines
    g += `<rect x="${ox}" y="${oy - 50}" width="${n * s}" height="2" fill="${F}"/><rect x="${ox}" y="${oy - 62}" width="2" height="26" fill="${F}"/><rect x="${ox + n * s - 2}" y="${oy - 62}" width="2" height="26" fill="${F}"/>`;
    g += `<rect x="${ox - 50}" y="${oy}" width="2" height="${n * s}" fill="${F}"/><rect x="${ox - 62}" y="${oy}" width="26" height="2" fill="${F}"/><rect x="${ox - 62}" y="${oy + n * s - 2}" width="26" height="2" fill="${F}"/>`;
    g += `<g class="m">${step(900, 540, 150, O)}</g>`;
    return svgFrame(W, H, g, 'Illustration for Craft: a corner module assembled cell by cell on a blueprint grid');
  },
  // PLAY — Archive Olive: a level of stepped platforms climbing to an amber goal.
  play() {
    const W = 1200, H = 800, s = 50;
    let g = `<rect width="${W}" height="${H}" fill="${O}"/>`;
    const platforms = [[60, 640, 4], [300, 560, 3], [470, 470, 4], [700, 380, 3], [860, 290, 4], [1050, 200, 2]];
    platforms.forEach(([x, y, len]) => { for (let i = 0; i < len; i++) g += cell(x + i * s, y, s - 4, P); g += `<rect x="${x}" y="${y + s}" width="${len * s - 4}" height="${H - y - s}" fill="#556131"/>`; });
    // the jumps between platforms, drawn as small step cells
    [[260, 600], [430, 515], [660, 425], [820, 335], [1010, 245]].forEach(([x, y]) => { g += cell(x, y, 16, F); });
    g += cell(1100, 150, 54, A);
    g += `<g class="m">${corner(90, 130, 110, P)}</g>`;
    return svgFrame(W, H, g, 'Illustration for Play: stepped platforms climbing to an amber goal');
  },
  // INDUSTRY — Warm Stone: stacks of cells rising and falling across a baseline.
  industry() {
    const W = 1200, H = 800, s = 44;
    let g = `<rect width="${W}" height="${H}" fill="${S}"/>`;
    const base = 650;
    g += `<rect x="60" y="${base + 6}" width="${W - 120}" height="3" fill="${O}"/>`;
    for (let i = 0; i < 20; i++) {
      const x = 80 + i * 54;
      const h = Math.min(9, Math.max(1, Math.round((wave(i, 0.42, 1.3, 0.8) * 0.5 + 0.5) * 7) + Math.floor(i / 6)));
      for (let k = 0; k < h; k++) g += cell(x, base - (k + 1) * (s + 4), s, k === h - 1 && i === 15 ? A : F);
    }
    return svgFrame(W, H, g, 'Illustration for Industry: stacks of cells rising and falling along a baseline');
  },
  // CULTURE — Parchment: corner modules gathered in a ring, facing a shared amber centre.
  culture() {
    const W = 1200, H = 800, cx = 600, cy = 400;
    let g = `<rect width="${W}" height="${H}" fill="${P}"/>`;
    [300, 190].forEach((r, ring) => {
      const count = ring ? 8 : 14;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.2;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const deg = (a * 180 / Math.PI) + 135;
        const size = ring ? 58 : 70;
        g += `<g class="m" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})">${corner(-size / 2, -size / 2, size, i % 2 ? O : F)}</g>`;
      }
    });
    g += cell(cx - 30, cy - 30, 60, A);
    return svgFrame(W, H, g, 'Illustration for Culture: corner modules gathered in two rings around a shared amber centre');
  }
};

export const categoryArtwork = cat => (sectionArt[cat] || sectionArt.culture)();

// Hero window: the archive pattern at monumental scale, split by the gap it opens into.
export function heroArt() {
  const W = 1800, H = 700;
  let g = `<rect width="${W}" height="${H}" fill="${O}"/>`;
  const pitch = 150, tile = 84;
  for (let r = 0; r * pitch < H + pitch; r++) {
    for (let c = 0; c * pitch < W + pitch; c++) {
      const x = c * pitch - 40, y = r * pitch - 50;
      const isStep = (r + c) % 2 === 1;
      const amber = r === 2 && c === 7;
      g += `<g class="m">${isStep ? step(x, y, tile, amber ? A : P) : corner(x, y, tile, 'rgba(242,238,227,.42)')}</g>`;
    }
  }
  g += `<rect x="0" y="${H / 2 - 1}" width="${W}" height="2" fill="${F}" opacity=".35"/>`;
  return svgFrame(W, H, g, 'The SAI archive pattern at large scale on Archive Olive, with a single amber step', 'art--hero');
}

// About: a long strip where the pattern resolves from scattered cells into ordered modules.
export function aboutArt() {
  const W = 1800, H = 600;
  let g = `<rect width="${W}" height="${H}" fill="${F}"/>`;
  for (let c = 0; c < 22; c++) {
    for (let r = 0; r < 7; r++) {
      const x = 40 + c * 80, y = 40 + r * 80;
      const order = c / 21; // left: scattered cells, right: complete modules
      if (order < 0.45) {
        if ((c * 7 + r * 3) % 5 < 2) g += cell(x + 18, y + 18, 18, 'rgba(242,238,227,.35)');
      } else {
        const isStep = (r + c) % 2 === 1;
        g += `<g class="m">${isStep ? step(x, y, 44, c === 16 && r === 3 ? A : P) : corner(x, y, 44, order > 0.7 ? P : 'rgba(242,238,227,.55)')}</g>`;
      }
    }
  }
  return svgFrame(W, H, g, 'The SAI pattern resolving from scattered cells on the left into ordered modules on the right', 'art--wide');
}

// Gaming Through Time: twelve authored line icons on Deep Forest tiles (replacing sticker artwork).
const eraPaths = [
  'M38 16h44l6 32-10 14 10 42H32l10-42-10-14z M47 26h26v20H47z', // arcade cabinet
  'M30 24h48l12 12v58H30z M40 34h38v24H40z M40 80v14 M52 80v14 M64 80v14 M76 80v14', // cartridge
  'M28 28h64v64H28z M28 49h64 M28 71h64 M49 28v64 M71 28v64 M53 53l14 14 M67 53L53 67', // 8-bit grid
  'M20 92l26-36 14 16 18-28 24 48z M20 100h82 M36 30v20 M26 40h20', // 16-bit worlds
  'M36 14h48v92H36z M44 24h32v28H44z M52 66v18 M43 75h18 M74 75h.1', // handheld
  'M60 20a40 40 0 1 0 .1 0z M60 50a10 10 0 1 0 .1 0z M84 30l-8 8 M36 90l8-8', // optical disc
  'M60 18l36 20v44L60 102 24 82V38z M60 18v84 M24 38l72 44 M96 38L24 82', // early 3D
  'M20 24h80v52H20z M30 34h60v32H30z M50 76v12 M38 94h44', // PC
  'M24 50c22-22 50-22 72 0 M36 64c14-14 34-14 48 0 M48 78c7-7 17-7 24 0 M60 92h.1', // online
  'M36 30h16v-8h16v8h16v20h-8v16h8v24H68v-8H52v8H36V66h8V50h-8z', // indie (puzzle piece)
  'M22 46c24-10 52-10 76 0l-4 30-22 6-12-12-12 12-22-6z M44 56h10 M66 56h10', // VR
  'M28 20h64 M24 30h72 M28 44h64v56H28z M40 60h40 M40 74h28' // digital library
];
export function eraIcon(i) {
  return `<svg class="era-icon" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect width="120" height="120" fill="${F}"/><path d="${eraPaths[i]}" fill="none" stroke="${P}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="98" y="10" width="10" height="10" fill="${A}"/></svg>`;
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
