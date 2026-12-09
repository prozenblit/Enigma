# Enigma: Design-First Brief

You are the designer first. Design leads, and engineering follows the design. Code is used for **motion prototypes** only until a direction is signed off.

## 1. Current design language (extracted from the snapshot)

| Layer | Today |
|---|---|
| Colour | Mint `#98FFEF` (heavy use) and `#32E0C5` (brand/theme) · navy `#080C16` · charcoal `#1D2023`, `#121315` · pale `#DBE6E5` |
| Type | Aeonik (regular / italic / bold). Only 3 weights, so the hierarchy is flat. |
| Mode | Dark hero, light content sections (`has-bg-page-light`, `text-content-dark/light`) |
| Layout | Full-width stacked sections, tabs (OTC / GUI / API), accordion-with-media, post slider, parallax image CTA |
| Motion | 3D globe (three-globe), Lottie, video player, Alpine fades (200ms ease-out), staggered delays 0–600ms |
| Gaps | Generic stock-fintech feel, no distinctive motif, research (the real differentiator) is buried, nothing communicates "liquidity" visually beyond the globe |

## 2. Core idea to design around

**Enigma = depth of liquidity, made visible.** Institutional buyers want certainty, speed and trust. The visual language should *show* that: depth, flow and precision, in a calm, regulated, serious tone.

## 3. Three directions to explore (pick one, or hybridise)

### A. Signal (evolution)
- Dark-first navy, mint as the single signal colour, hairline grids, monospace numerals for data.
- Motif: faint order-book / depth-chart lines running behind sections.
- Type: Aeonik display, tight tracking, big numerals. Feels like a terminal made elegant.
- Risk: closest to the current site, so less of a "wow".

### B. Editorial (research as the hero)
- Light paper and ink, large serif display (e.g. Tiempos / GT Super style) paired with Aeonik UI text. Mint used sparingly as a highlight.
- Research and Insights becomes the front door: big featured piece, charts as first-class visuals.
- Feels like the FT meets a trading desk. Strongest trust signal for compliance-minded buyers.
- Risk: less "tech product" energy, so the API/GUI pages need extra care.

### C. Liquidity Field (generative)
- Full-bleed generative flow/particle field that reacts to scroll and cursor, standing in for liquidity pools. Replaces the globe.
- Navy → teal gradients, glass panels, product UI shown as large cropped screenshots.
- Most memorable. Risk: performance and accessibility cost, so it needs a static fallback and reduced-motion mode.

## 4. Styling system to define (Figma variables → CSS tokens)

- **Colour:** brand ramp (mint 50–900), neutral ramp (navy → paper), semantic (success/warn/danger for data), light and dark surfaces. Check contrast AA on every pair.
- **Type:** display / heading / body / label / numeric (tabular figures); fluid scale (clamp); max 2 families.
- **Space and grid:** 12-col, 8pt base, container widths, section rhythm.
- **Shape:** radius scale, hairline vs shadow rules, glass/blur spec (if C).
- **Iconography and imagery:** one icon set, product screenshot treatment, chart style (see `dataviz` skill).
- **Components:** nav + mega-menu, hero, product tabs, feature accordion, stat strip, logo wall, research card, article, form, footer, CTA band.

## 5. Animation system

**Principles:** purposeful (explains liquidity or guides attention), fast (150–300 ms UI; ≤ 800 ms for scenes), one easing family, always `prefers-reduced-motion` safe.

| Layer | Ideas |
|---|---|
| Signature | Hero depth-field or order-book that "fills" on load, then idles slowly |
| Scroll | Section reveals with a 60 ms stagger; sticky product panel that swaps OTC → GUI → API as you scroll; counters (volume, pairs, uptime) that tick up |
| Micro | Magnetic CTA, underline-draw links, card tilt/lift, tab indicator that glides, nav mega-menu with a morphing background |
| Data | Chart lines that draw in; live-looking price ticker (clearly marked as illustrative) |
| Page | View transitions between pages (cross-fade + shared element for research cards) |
| Loading | Skeletons, no spinners |

**Tooling:** CSS scroll-driven animations + View Transitions where possible; GSAP/Motion for sequencing; Lottie (pinned version) only for icon-scale pieces; WebGL (OGL, lighter than three.js) for the field in direction C. Performance budget: 60 fps on a mid laptop, ≤ 150 KB JS for motion.

## 6. Design-first workflow

1. **Moodboard and references** (`ux-inspiration-library`, `design-superpowers:creative`): 15–20 references, 3 words per direction.
2. **Extract the current tokens** into a base file (`design-superpowers:map-design`). This is the "before".
3. **Style tiles**, one per direction (palette, type, a button, a card, a motion sketch). Pick a direction **within 3 days**.
4. **Key frames in Figma**, desktop and mobile: Home, Product (API), Research index, Article. Use Figma variables from step 2.
5. **Motion prototypes** as small HTML files in `design/prototypes/`, one per signature animation (hero, scroll scene, nav). Judge them on a real screen, since Figma can't show scroll feel.
6. **Review:** `design:design-critique`, `design-superpowers:design-review`, `design:accessibility-review`.
7. **Sign-off gate:** home + one inner page + motion spec. Then the design system is documented (`design:design-system`) and development starts from the tokens.

## 7. Deliverables by week

| Week | Output |
|---|---|
| 1 | Moodboard, current-language audit, 3 style tiles, direction chosen |
| 2 | Tokens in Figma, home desktop + mobile, first motion prototypes |
| 3 | Product, Research, Article, About pages; full motion spec |
| 4 | Component library in Figma, handoff spec, sign-off. **Development begins here.** |

## 8. Open questions for you

1. Which direction pulls you most (A, B, C), or do you have your own idea?
2. Is the brand (logo, mint on navy, Aeonik) fixed or open to change?
3. Do you have Figma access to the existing brand files, or do I extract everything from the site?
