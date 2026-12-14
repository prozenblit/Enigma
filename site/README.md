# Enigma site — design library

Extracted from Figma (`Enigma`, Home extended `115:1067` + components `121:2268`).

- `styles/tokens.css` — colours (Dark Pixels), type scale, spacing, radii, layout, motion timings. Single source of truth.
- `styles/base.css` — reset, type utilities, layout primitives.
- `styles/components.css` — buttons, CTA, nav/tabs, trade tile, cards, stats, ticker, chat/ticket/code/RFQ mocks, table, footer.
- `styleguide.html` — live preview of everything (open in a browser).
- `assets/` — logo and arrow SVGs.

Notes
- Font: **IBM Plex Sans** (+ Mono for prices) — confirmed final.
- Only published Dark Pixels colours are tokens. Muted text = White @ 70% / 50%; nested surfaces and dividers = Grey (the 4 extra greys were removed in Figma).
- Not yet extracted: hero cube (Spline, see `design/cube-proto`), dotted bg pattern exact spec, section backgrounds, sparklines, prototype interactions.
- Stack-agnostic on purpose (plain CSS). Portable to Astro/Tailwind per `PLAN.md` once design/animation is settled.
