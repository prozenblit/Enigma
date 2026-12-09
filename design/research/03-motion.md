# Research 03: Motion & interaction

Caveat: Details / Design Spells / UNCUT are JS-heavy galleries, so techniques are synthesis, not extracted entries. Browser support was verified from official docs (Dec 2026).

## Verified
- CSS scroll-driven animations: Chrome/Edge 115, Safari 26, Firefox 159. Guard with `@supports (animation-timeline: scroll())`.
- View Transitions: same-doc Chrome 111 / Safari 18 / Firefox 144; cross-doc Chrome 126 / Safari 18.2 / Firefox 162 (keep a plain-nav fallback).
- OGL: about 8 KB core, 29 KB total min+gzip, no deps (vs three.js, which is much larger, unverified).
- GSAP incl. ScrollTrigger and SplitText is now free for commercial use.
- Lenis: a few KB, honours reduced motion by default. React Bits is copy-in source (check its licence in the repo).

## Techniques (wow / restraint, 1–5)
1. **Live depth-chart / order-book motif** (4/4): signature element. SVG/canvas, static snapshot under reduced motion.
2. **Ticking order-book rows** (3/5): 150 ms flash, seeded simulation (not a live feed), `tabular-nums`.
3. **Number tickers** (2/5): CSS `@property` + `animation-range`; show final value under reduced motion.
4. **Scroll-pinned product story** (5/3): the depth chart morphs through aggregation → routing → settlement. GSAP ScrollTrigger or CSS `animation-timeline`.
5. **CSS scroll-driven reveals / progress rail** (2/5): 0 JS, compositor only.
6. **View Transitions** for tab and page changes (3/4).
7. **Masked line text reveals** (3/3): keep `aria-label`.
8. **Shader gradient background** (4/3): OGL at half resolution, paused off-screen.
9. **Glass panels** (3/3): at most 2–3 surfaces.
10. **Chart crosshair readout** (3/5): an instrument, keyboard accessible, off on touch.
11. **Nav morph** (2/5).
12. **Lenis** (3/2): optional, only if pinned scenes need it.
13–15. Magnetic/spotlight cards, Lottie, three.js globe/Spline: **skip**.

## Recommended signature: "instrument precision"
Lead with 1 and 2 (depth is the hero, not a globe), add 4 built on 5, proof points via 3, continuity via 6 and 11, and optionally one quiet layer from 8. Every motion encodes data; ease-out 150–400 ms.
**Avoid:** globe, particle fields, tilt/magnetic effects, heavy parallax, scroll-jacking, stacked glass.

## Budget and fallbacks
- Motion JS ≤ 40 KB gz (about 10–15 KB CSS-first; about 25–30 KB with ScrollTrigger + SplitText).
- One WebGL canvas, 0.5–0.75 DPR, paused off-screen, lazy-loaded after first paint. Animate only `transform` and `opacity`.
- LCP < 2.0 s, INP < 200 ms, CLS 0.
- Tiers: **Full** (WebGL + scroll-driven + VT) → **Default** (CSS/SVG, low-end or save-data devices) → **Reduced motion** (static poster and snapshot, all content visible without JS). A visible pause control for any looping motion (WCAG 2.2.2).
