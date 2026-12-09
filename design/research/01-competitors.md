# Research 01: Competitor teardown (12 peers)

Method: raw HTML fetched 2026-12-09 and read from code only (no rendering or screenshots). "(string)" = string match only, may be a false positive. Coinbase Prime (JS shell) and Hidden Road (403) are unverified. The current Enigma site was unreachable from this environment.

| Site | Stack / look | Hero line | Notes |
|---|---|---|---|
| B2C2 | Webflow, purple/magenta | "More than a liquidity provider…" | SOC 2 Type 2 shown, Insights section; generic template |
| Cumberland (DRW) | Next.js, blue `#285fed` + navy `#182742` | "Providing deep, dependable liquidity…" | **Research is top-level nav**, Policy section; text-led |
| FalconX | Webflow, Inter, blue on near-white | "The institutional gateway…" | Product-led nav, Get started + log in; generic SaaS |
| Wintermute | Next.js + WP, rive/three (string) | "Harnessing chaos…" | Deep OTC product ladder, live social feed; about 5 MB HTML |
| Galaxy | custom, **JetBrains Mono for data**, orange/green/blue | "galaxy" | Broad nav, research depth, diffuse story |
| Talos | Webflow, Urbanist, **mint-teal `#22caad`** | "We empower institutions…" | Lifecycle storytelling, demo CTA. **Palette collision** |
| Copper | Next.js, regola + Geist Mono, mint `#7df1d9` + charcoal in the code; **a screenshot shows a light peach hero with a line-drawn sphere** (code-only read was incomplete) | "Collateral Mobility for Markets That Never Close" | Spline, Mux. Mint remains in its UI accents (e.g. CTA) |
| Anchorage | Webflow, GSAP + ScrollTrigger (verified), Lottie, Spline | "Digital assets with confidence." | **Described mega-menu**, bank-trust framing; heavy |
| BitGo | Astro, blue | "Secure Your Digital Asset Strategy." | Self-serve vs sales split |
| Flowdesk | Webflow, GSAP + ScrollSmoother (verified), Spline | "Advancing the next era of global finance." | Cinematic scroll, abstract copy, no research |
| Coinbase Prime, Hidden Road | not verified | | |

## Category clichés
- Dark/navy + one bright accent (Talos teal and Copper mint sit right next to Enigma's mint).
- Abstract-confidence headlines with no concrete claim.
- Scroll-driven WebGL / Spline hero with abstract 3D shapes (Enigma's globe is in this family).
- Trust as a row of logo badges.
- Research as a "latest news" card row with "View all".
- **Nobody verified shows live pricing, depth or latency on the homepage.**

## Whitespace for Enigma
1. A live "desk state" element instead of a decorative globe (indicative spreads, venues, uptime, last RFQ).
2. OTC → GUI → API shown as one workflow, with a real FIX/REST/WebSocket snippet.
3. Research as a data product (charts, dated notes, mono data style).
4. Onboarding timeline with realistic timings (KYC → credit line → first trade).
5. Specific numeric copy instead of abstract hero lines.

## Recommendations
1. Desk-instrument hero; the globe, if kept, becomes a small secondary layer.
2. Keep navy, use mint sparingly (price and status), and add a warm second accent so Enigma isn't the third teal-on-dark site.
3. Described mega-menu (Anchorage model) with separate "Log in" and "Contact desk".
4. Research in top-level nav with data-first cards.
5. Trust as a regulatory ledger (entity, regulator, licence, attestation date) instead of logo badges.

Raw HTML (scratch, may be cleared): `/tmp/claude-0/s/637269719474/scratchpad/h/`
