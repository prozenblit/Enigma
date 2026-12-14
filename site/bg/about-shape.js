// Silhouette for the About page: five ascending columns, one per milestone (2011 → today). 10px-grid aligned, design px (1920 frame).
const W = 110, GAP = 20, H = [120, 200, 290, 380, 480], T = 480;
const d = H.map((h, i) => { const x = i * (W + GAP); return `M ${x} ${T} L ${x} ${T - h} L ${x + W} ${T - h} L ${x + W} ${T} Z`; }).join(' ');
export const STEPS = { x: 1020, y: 160, w: 5 * W + 4 * GAP, h: T, d };
