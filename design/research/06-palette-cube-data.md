# Research 06: Palette, the maze cube, real market data

## 1. Colour
- **Pantone Color of the Year 2027: Aqua Splash (PANTONE 14-4812)**, announced 2026-12-01. A pale blue-green "inspired by open water"; Pantone suggests using it as a focal point **against dark backgrounds**. No official hex is published in the sources I found, so the board uses an approximation. Check it in Pantone Connect. Sources: [Dezeen](https://www.dezeen.com/?p=2390397), [Creative Boom](https://www.creativeboom.com/news/pantones-colour-of-the-year-for-2027/), [Pantone](https://www.pantone.com/na/en-us/color-of-the-year).
- Current practice (vendor blogs, no 2027 forecast found): navy and dark teal signal trust; dark themes desaturate the accent and keep the brightest tone for small elements; gain/loss green, red and amber stay a **separate semantic layer** and are never the only cue; accent colour is where fintech brands differentiate; gold and violet appear as premium accents.
- Board: `design/palettes.html` / `palettes.png`. Five palettes with computed WCAG contrast: Aqua Signal, Mint Evolved, Deep Sea & Gold, Graphite Violet (the only one clear of the teal/mint peer cluster), Paper & Teal (light, research-first).
- Peer collision check: Talos `#22caad` and Copper `#7df1d9` already own mint. Aqua (1, 3) is close to mint; the violet palette (4) is the most distinct.

## 2. The 3D maze cube
- I wrongly assumed a globe. The globe code (`earthGlobe`, three-globe) is in the page, but the hero asset is a **maze-cube video** (`Maze-animation2-render-2.mp4`). Treat the cube as the brand mark and signature visual.
- Your Spline scene: https://my.spline.design/3dmazecubelogo-Y4h0y3VGNn3zBCq1xOyirxhC/ (the scene file is binary; I could not render it here).
- Ways to use it, lightest first: (a) poster image + short looped WebM/MP4 (cheapest); (b) Spline export through `@splinetool/viewer` (runtime is heavy, lazy-load after first paint); (c) rebuild the cube in OGL/three as a lightweight maze shader that **reacts to the market data**.
- Idea: the maze cube is the *logo of the instrument*. Its path lights up with trade or quote activity (the maze is the route, the cube the liquidity pool). One WebGL canvas total, with a static poster for reduced motion.

## 3. Real market data
Decision: show real data. Constraints found:
- Exchange WebSocket feeds (Coinbase, Kraken, Binance) are free and keyless for public data, but cover **one venue only** and carry **no commercial redistribution licence** (secondary sources; **read each exchange's current terms**). Coinbase sells licensed market-data redistribution separately.
- Aggregators: CoinMarketCap's free tier is reported to allow commercial use; others restrict real-time streaming to enterprise tiers (single-vendor claims, verify).
- **Best source: Enigma's own quotes/pricing.** A real indicative-quote feed from the desk avoids third-party licensing and is the genuinely differentiating story. Ask engineering whether a public, rate-limited, delayed endpoint is possible.
- Compliance (regulated firm): label every figure with **source, timestamp, "indicative, not executable"**, add a short disclaimer near the widget, and have the compliance owner approve the wording before launch (FINRA/FCA "fair, clear and not misleading").
- Build pattern: a small server-side proxy/edge function that caches and rate-limits one upstream feed and fans out to browsers (never hit exchanges from every visitor), a delayed or snapshot fallback when the feed drops, and a static state under reduced motion. Use a mono face with tabular figures for prices.
- Sources: [CoinMarketCap WebSocket comparison](https://coinmarketcap.com/api/resources/crypto-websocket-apis-compared-latency-limits-and-reconnects), [Coinbase market data](https://www.coinbase.com/institutional/market-data).

## Open questions
1. Which palette(s) to take into style tiles? (I suggest 1, 3 and 4.)
2. Can the desk expose its own indicative quotes? If not, which exchange or vendor licence should we pursue?
3. Is the cube the logo, or only a hero visual?
