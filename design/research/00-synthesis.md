# Deep research: synthesis

Detail lives in `01`–`04`. Findings are code-level and doc-level; **nothing was visually verified in a browser**, so the next step is a visual pass.

## The big finding
Every peer looks the same: **dark navy + one bright accent, abstract headline, 3D/Spline/WebGL hero, logo-badge trust, research as a news-card row.** Talos and Copper already own mint-on-dark, and Enigma's globe sits in the same cliché family. Nobody verified shows live depth, latency or desk state, and Enigma's biggest asset (about 300 research notes) is buried.

## Recommended direction: "Instrument" with an editorial research layer
- **Idea:** *depth of liquidity, made visible*. Replace the globe with a live-feeling desk instrument (depth chart + order-book rows + stats).
- **Colour:** keep navy `#080C16`. Mint becomes a *signal* colour (price/status), plus a warm second accent to escape the Talos/Copper look. Teal ramp for light surfaces (mint fails contrast on white at 1.67:1).
- **Type:** Aeonik (or Switzer/General Sans) for display and text + a mono face (JetBrains/Geist/Plex Mono) for all numbers. Optional serif for research headlines.
- **Motion ("instrument precision"):** depth chart + ticking rows, a scroll-pinned OTC → GUI → API story, number tickers, view transitions. No globe or particle fields. A CSS-first budget of ≤ 40 KB JS, with a reduced-motion tier.
- **IA:** described mega-menu; Research top-level; separate "Log in" / "Contact desk"; onboarding timeline; trust shown as a regulatory ledger.
- **Research archive:** Paradigm-style index, series pages, rich article template, flat chart style.

## Open questions
1. Is a second accent colour acceptable alongside mint?
2. Is the globe sacred to the brand, or can it become a small secondary element?
3. Do you have live or indicative data you may show, or must the instrument be clearly illustrative?
4. Fonts: is Aeonik's licence secure for the web?

## Next
Moodboard and 3 style tiles in Figma → visual check of the top 5 peers in a browser → first motion prototype (depth chart) in `design/prototypes/`.
