# Research 04: Type, colour, trust & conversion

Evidence note: web evidence was thin. Items marked [U] are from memory and unverified. Contrast ratios were computed with the WCAG luminance formula.

## Typography
Fontshare licence (ITF FFL) [U]: free commercial and web use, no redistribution. **Have legal confirm.** Check Aeonik's web licence page-view limits.

| Option | Display | Text | Numerals | Tone |
|---|---|---|---|---|
| A | Clash Display (Fontshare) | Satoshi (Fontshare) | JetBrains Mono | Distinctive, a bit playful for a regulated firm |
| B | Switzer / General Sans (Fontshare) | same family | IBM Plex Mono | Sober, closest to Aeonik |
| C | Instrument Serif | Inter / Geist | Geist Mono | Heritage and trust, editorial |
| D | Keep Aeonik | Inter / Satoshi for dense text | JetBrains / Plex Mono | Lowest-risk evolution |

Use `tabular-nums` or mono for prices (proportional figures make columns jitter).
Fluid scale (rem, so zoom works): body `clamp(1rem,.96rem+.2vw,1.125rem)`; h3 `clamp(1.25rem,1.1rem+.7vw,1.625rem)`; h2 `clamp(1.75rem,1.4rem+1.6vw,2.75rem)`; h1 `clamp(2.25rem,1.6rem+3.2vw,4.25rem)`.

## Colour (computed contrast)
**Dark** (base `#080C16`): surfaces `#080C16 / #0F1626 / #172036`, border `#26314A`.
- Text `#E8EDF5` 16.62:1 · secondary `#A9B4C8` 9.35:1 · muted `#7C8AA5` 5.62:1 (AA body only; not on `#172036`).
- Mint `#98FFEF` 16.65:1 · `#32E0C5` 11.73:1 · dark text on `#32E0C5` button 11.73:1.
- Error `#FFB4A8` 11.49:1 · warning `#F5A524` 9.58:1.

**Light:** mint `#32E0C5` on white is only **1.67:1**, so it fails even for UI components. Use deep teal for text and links, and mint for fills behind dark text.
- Mint ramp: 50 `#E6FBF7`, 200 `#98FFEF`, 400 `#32E0C5`, 500 `#00B8A0` (fill only), 700 `#0B6B5E`, 800 `#0A5C51`.
- Teal `#0B6B5E` on white 6.40:1 · `#0A5C51` on `#F6F8FB` 7.41:1.
- Ink `#0B1220` on white 18.72:1 · `#4A5670` 7.35:1 · `#5B6780` on `#F6F8FB` 5.34:1.
- Neutrals: 50 `#F6F8FB`, 100 `#E8EDF5`, 300 `#A9B4C8`, 500 `#7C8AA5`, 600 `#5B6780`, 700 `#4A5670`, 800 `#26314A`, 900 `#0F1626`, 950 `#080C16`.

**Data-viz:** mint cannot be the only series colour. Define 6 categorical hues with ≥3:1 against the chart background, add a second encoding (labels, dashes, markers), and avoid red/green for gains and losses.

## Trust & compliance patterns [U, audit live examples]
- Short regulatory line near the hero and CTA, persistent legal footer, full text on its own page; no 10px grey.
- Show legal entity, regulator, registration number and a link to the regulator's register (FINRA BrokerCheck, FCA Register).
- Security signals only if verifiable (SOC 2 / ISO 27001 with a trust page).
- Jurisdiction: a first-visit notice or country selector routing to the right entity; avoid focus-trapping modals unless legally required.
- Cookie banner with equal-weight Accept and Reject.
- Benchmarks to inspect: Coinbase Institutional, Fireblocks, Anchorage, Kraken Institutional, Stripe.

## B2B conversion (vendor data, treat with caution)
- Demo form: vendors cluster at 3–6 fields ([Factors.ai](https://www.factors.ai/labs/whats-the-right-number-of-demo-form-fields), [ZoomInfo](https://pipeline.zoominfo.com/marketing/web-form-optimization), [Clearbit](https://clearbit.com/blog/lead-forms)). Regulated firms need more, so enrich after submission.
- One primary CTA per view; specific verbs; separate sales (demo) from onboarding.
- Multi-step form: contact first, then qualifying questions; progress indicator.
- No NN/g or Baymard evidence found; check nngroup.com directly.

## Accessibility gotchas
- Dark UI: use an off-white (`#E8EDF5`), not pure `#FFF`; visible focus rings on both themes (mint on dark, teal on light); offer a light theme.
- Motion: honour `prefers-reduced-motion`; pause control for autoplay over 5 s (WCAG 2.2.2); under 3 flashes per second.
- Charts: not colour-only (1.4.1), 3:1 non-text contrast (1.4.11), data-table alternative, keyboard/touch tooltips, polite live regions for prices.
- Cookie and gating modals must be keyboard-operable.
- Spec: https://www.w3.org/TR/WCAG22/
