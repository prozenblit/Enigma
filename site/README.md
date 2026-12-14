# Enigma site — design library

Extracted from Figma (`Enigma`, Home extended `115:1067` + components `121:2268`).

- `styles/tokens.css` — colours (Dark Pixels), type scale, spacing, radii, layout, motion timings. Single source of truth.
- `styles/base.css` — reset, type utilities, layout primitives.
- `styles/components.css` — buttons, CTA, nav/tabs, trade tile, cards, stats, ticker, chat/ticket/code/RFQ mocks, table, footer.
- `styleguide.html` — live preview of everything (open in a browser).
- `assets/` — logo and arrow SVGs.

Notes
- Page frames use **IBM Plex Sans/Mono**; the component sheet still shows Manrope. Library follows the page frames — confirm which is final.
- Not published as Figma variables (inferred from frames): `#a2a9b7`, `#717989`, `#16191b`, `#1e2224`.
- Not yet extracted: hero cube (Spline, see `design/cube-proto`), dotted bg pattern exact spec, section backgrounds, coin logos, sparklines, prototype interactions.
- Stack-agnostic on purpose (plain CSS). Portable to Astro/Tailwind per `PLAN.md` once design/animation is settled.
