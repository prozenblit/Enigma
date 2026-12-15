// Silhouette for the About page: five ascending columns, one per milestone (2011 → today). 10px-grid aligned, design px (1920 frame).
const W = 110, GAP = 20, H = [120, 200, 290, 380, 480], T = 480;
const d = H.map((h, i) => { const x = i * (W + GAP); return `M ${x} ${T} L ${x} ${T - h} L ${x + W} ${T - h} L ${x + W} ${T} Z`; }).join(' ');
export const STEPS = { x: 1020, y: 160, w: 5 * W + 4 * GAP, h: T, d };

// Hero silhouette: a classical institution (pediment, entablature, six columns, steps). Design px, 1920 frame.
const R = (x, y, w, h) => `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
const cols = Array.from({ length: 6 }, (_, i) => R(50 + i * 86, 200, 50, 210)).join(' ');
export const TEMPLE = { x: 1040, y: 170, w: 600, h: 500,
  d: `M 0 120 L 300 0 L 600 120 Z ${R(20, 140, 560, 40)} ${cols} ${R(20, 430, 560, 24)} ${R(0, 470, 600, 30)}` };

// Same building, scaled down for the centred hero (stage under the headline).
const K = 0.78, sc = (d) => d.replace(/-?\d+(\.\d+)?/g, (n) => +(n * K).toFixed(1));
export const TEMPLE_C = { x: 0, y: 0, w: TEMPLE.w * K, h: TEMPLE.h * K, d: sc(TEMPLE.d.replace(/([MLZ])/g, ' $1 ')) };
