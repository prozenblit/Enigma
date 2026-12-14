// Silhouettes for the scroll-morph prototype. Same 640×620 box as the cube so the mask grid stays aligned.
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;

// Three pillars (OTC · EXTP · API) — coloured in three bands by the shader
export const COLUMNS = { x: 0, y: 0, w: 640, h: 620, d: box(40, 60, 160, 560) + box(240, 180, 160, 440) + box(440, 300, 160, 320) };

// Candles: [x, wick top, wick bottom, body top] — wick 12px, body 36px
const CANDLE_DATA = [[60, 150, 400, 300], [120, 120, 480, 400], [180, 90, 330, 250], [240, 270, 540, 450], [300, 140, 400, 220], [360, 190, 430, 320], [420, 60, 300, 170], [480, 130, 360, 270], [540, 30, 230, 110]];
export const CANDLES = { x: 0, y: 0, w: 640, h: 620, d: CANDLE_DATA.map(([cx, top, bot, bt]) => box(cx + 12, top, 12, bot - top) + box(cx, bt, 36, Math.max(60, ((bot - bt) * 0.7) | 0))).join('') };

// Shield with a keyhole cut out (counter-wound so the nonzero fill leaves a hole)
export const SHIELD = { x: 0, y: 0, w: 640, h: 620, d: 'M320 20L580 120L580 340L460 500L320 600L180 500L60 340L60 120Z' +
  'M320 210L270 230L250 280L270 330L300 350L300 440L340 440L340 350L370 330L390 280L370 230Z' };

// 4 × 3 grid of blocks
export const GRID = { x: 0, y: 0, w: 640, h: 620, d: [0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => box(30 + c * 150, 60 + r * 180, 130, 150))).join('') };
