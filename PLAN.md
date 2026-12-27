# Enigma Securities: Redesign, Build & Support Plan

> **Design-first update:** the designer leads. Phases 3 (visual design) and 2 (IA) now come first, with discovery running in parallel. Development starts only after design sign-off (week 4). See `design/DESIGN-BRIEF.md` for the design process, directions and animation system.

Owner: you, solo, from design through ongoing support. The process is built around that: few moving parts, everything documented, nothing that only lives in your head.

## 0. What exists today (from the uploaded `index.html`)

- WordPress (custom theme `pegasus`), a saved static snapshot of the home page. Tailwind-style utility classes, Alpine.js, jQuery, Contact Form 7, Yoast SEO.
- Heavy extras: three.js + three-globe (3D globe), Lottie player (`@latest`, unpinned), intl-tel-input, Calendly demo link, Aeonik font.
- Home sections: Hero → Liquidity Solutions → OTC / GUI / API product tabs → Trade with Enigma (demo CTA) → Research & Insights → About / Careers / Press → Onboarding CTA → footer.
- Site map: `liquidity-solutions-enigma-x`, `otc-crypto-liquidity-pools-trading-platform`, `gui`, `api`, `research-insights` (Weekly Spotlight, Special Reports), `resources/weekly-spotlight/*`, `about-us`, `careers`, `press`, `onboarding`.
- Content: about 300 research posts (2019 to 2024), 4 press releases, regulated-firm footer and disclaimers.
- Notes: the 610 KB home page is mostly the embedded research archive. The latest research is from early 2024, so content freshness is a problem on its own.

## 1. Decisions to lock first (Week 0)

| # | Decision | Recommendation |
|---|----------|----------------|
| 1 | Stack | **Astro (static) + Markdown/MDX content collections + Tailwind**, hosted on Cloudflare Pages/Netlify. Cheapest and safest for one person to support (no PHP, plugin or WP security patching). Choose **headless WP or keep WP** only if non-developers must publish research without you. |
| 2 | Who publishes content, and how often? | Determines the CMS question. If rarely, use Markdown in git. If weekly, add Decap/Sanity on top. |
| 3 | Scope | Marketing site + research archive + press/careers. Onboarding and demo stay on external tools (Calendly, form backend). |
| 4 | Compliance owner | Who signs off on disclaimers, regulatory wording, and the FINRA/FCA language? Get a named person. |
| 5 | Brand | Keep or evolve logo, teal `#32E0C5` on dark navy `#080C16`, Aeonik (check the font licence). |
| 6 | Success metrics | For example demo bookings, onboarding starts, Lighthouse ≥ 90, research organic traffic. |

## 2. Phases

### Phase 1: Discovery & audit (≈1 week)
- Inventory every URL, form, redirect, tracking script and integration (crawl the live site; this file covers only the home page).
- Get analytics: which pages actually get traffic and conversions.
- Content audit: keep / rewrite / archive for the ~300 research posts.
- Baseline: Lighthouse, Core Web Vitals, a11y (axe), SEO (rankings, backlinks you must not break).
- **Output:** `docs/audit.md`, URL map (old → new), risk list.
- Skills: `design:design-critique`, `design:accessibility-review`, `marketing:seo-audit`, `product-management:competitive-brief` (benchmark other institutional crypto/OTC desks).

### Phase 2: Strategy & information architecture (≈1 week)
- Audience: institutional traders, funds, ETP issuers, compliance officers. Write the one-sentence value prop and the primary CTA (Book a demo vs Onboarding).
- New sitemap and page templates; navigation; trust and regulatory signals (licences, partners, security).
- Content model: Page, Product, Research post (category, date, author, PDF), Press, Job.
- **Output:** `docs/ia.md`, content model, copy deck.
- Skills: `product-management:write-spec`, `design:ux-copy`, `ux-inspiration-library`.

### Phase 3: Visual design (≈2 weeks)
- Direction: moodboard, type scale, colour, motion principles (`design-superpowers:creative`, `map-design` to extract the current tokens first).
- Design tokens → Figma variables → Tailwind config (single source of truth; `icons8:design-tokens`, `design:design-system`).
- Key screens in Figma: home, product page, research index, article, about, mobile versions. Review each with `design-superpowers:design-review` and `design:accessibility-review`.
- Decide what to do with the 3D globe and Lottie (performance cost vs brand value). Replace with a lighter SVG or CSS version if it doesn't earn its weight.
- **Gate:** stakeholder sign-off on home + one inner page before any production code.

### Phase 4: Build (≈3 weeks)
Order: tokens + layout shell → components → home → product pages → research (index, filters, article) → about/careers/press → forms & integrations → redirects.
- Component library with a small in-repo style guide page; each component has states (`icons8:ux-check`).
- Accessibility floor: semantic HTML, keyboard, contrast, `prefers-reduced-motion`.
- SEO parity: titles, meta, canonical URLs, structured data, sitemap, robots, 301 map.
- Forms: spam protection, email routing, confirmation states; keep the intl-tel-input only if the field is needed.
- Pin every dependency (no `@latest`).
- Skills: `figma:figma-design-to-code`, `anthropic-skills:frontend-design`, `icons8:ui-polish`, `icons8:motion`, `icons8:asset-check`.

### Phase 5: QA & compliance (≈1 week)
- Cross-browser/device matrix, visual-regression screenshots (Playwright), Lighthouse CI, axe CI.
- Redirect test (every old URL → 200/301 correctly), analytics events fire, forms deliver.
- Compliance read-through of all copy and disclaimers.
- `code-review`, `security-review`, `design:design-handoff` (self-check against the Figma spec).

### Phase 6: Launch (≈2–3 days)
- Staging → stakeholder UAT → freeze → DNS/cutover in a low-traffic window → smoke test → Search Console submit.
- Rollback plan written in advance (keep the old WP site reachable for 2 weeks).

### Phase 7: Support & evolution (ongoing)
See section 4.

## 3. Day-to-day work process (build phase onward)

1. **Backlog:** one board (GitHub Projects is enough). Every item has: goal, acceptance criteria, design link.
2. **Cadence:** weekly 1-week cycles. Monday plan (`product-management:sprint-planning`), Friday demo/stakeholder update (`product-management:stakeholder-update`).
3. **Git:** `main` is always deployable. Short-lived branch per ticket → PR (even solo, for the checks and the history) → squash merge. Conventional commit messages.
4. **CI on every PR:** lint, type-check, build, Lighthouse CI, axe, link check, Playwright visual snapshots. Preview URL per PR.
5. **Definition of done:** matches Figma, responsive, keyboard-accessible, no console errors, Lighthouse budget met, copy approved, docs updated.
6. **Design ↔ code:** tokens are defined once and exported; drift is checked with `design-drift:check` each release.
7. **Decisions log:** `docs/decisions/NNN-title.md` for every non-obvious choice. Future you will need it.

## 4. Support & maintenance model

| Area | Practice |
|------|----------|
| Environments | local → preview (per PR) → staging → production, all from git; infra is deploy-from-repo only |
| Monitoring | uptime check, form-delivery test, Search Console, analytics alerts on conversion drops |
| Dependencies | Renovate/Dependabot weekly; monthly update window; lockfile committed |
| Security | HTTP security headers + CSP, minimal third-party scripts, secrets only in host env vars, quarterly `security-review` |
| Content | A documented "how to add a research post / press release" runbook (10 min or less); content templates |
| Requests | One intake form/issue template, triaged weekly; severity levels: P0 down (same day), P1 broken feature (2 days), P2 change (next cycle) |
| Performance | Budgets enforced in CI; review the metrics monthly (`product-management:metrics-review`) |
| Bus factor | `README`, `docs/runbook.md`, `docs/architecture.md`, access list (domains, DNS, hosting, analytics, Calendly) held by the company, not only by you |
| Quarterly | Content freshness review, accessibility re-audit, dependency/major-version review, roadmap update (`product-management:roadmap-update`) |

## 5. Timeline (indicative, ~9–10 weeks to launch)

| Wk | 1 | 2 | 3–4 | 5–7 | 8 | 9 |
|----|---|---|-----|-----|---|---|
| | Audit + decisions | IA + content model | Visual design | Build | QA + compliance | Launch |

## 6. Risks

- **SEO loss** from URL changes → full 301 map, pre/post rankings comparison.
- **~300 legacy research posts** → decide archive vs migrate early; migrate via script, not by hand.
- **Compliance sign-off delays** → involve the compliance owner in Phase 2, not Phase 5.
- **Scope creep (3D globe, animations)** → performance budget decides.
- **Solo ownership** → documentation and automation are part of "done".

## 7. Immediate next steps

1. Confirm the 6 decisions in section 1 (especially stack and who publishes content).
2. Get the full site export or WP admin access, plus analytics access, for Phase 1.
3. Create the repo skeleton: `docs/`, `src/`, CI, Astro + Tailwind, tokens extracted from the current design.

## 8. Open questions (parked)

- **EXTP / API "Explore More" buttons** (home `#trade`): hidden for now because there is no destination. Decide: link to a section on Home, build short EXTP and API pages, or keep hidden. Restore from the commented-out markup in `site/index.html`.
- **X (Twitter) icon** in the footer of every page: hidden until the account URL exists. Restore from the commented-out markup in all pages.
- Remaining placeholder links: none on the live pages once the two items above are resolved (LinkedIn is wired to the company page).
- **"Talk to the desk" scroll still laggy on the user's laptop** (long jump from the hero to `#contact`). Pixel background is already frozen during the trip; next idea: check pinned/scrubbed sections being scrubbed through on the way, and test on real hardware.
- **Next phase:** turn the local static site into the real website (hosting, build/port per section 2, domain, forms, analytics).
- **Before launch: remove preview-only resume script.** `site/motion/preview-resume.js` and its `<script>` tags (marked "PREVIEW ONLY") in index, about, privacy and both terms pages. It reopens the last viewed page in the review viewer; on the real site it would wrongly send returning visitors away from the home page.
- **Placeholder to fill:** "[Platform name]" in the note under the Markets table (`.mnote` in `site/index.html`); wording of the "indicative prices" sentence needs compliance sign-off.

## Motion direction (decided after manager review)
- Demos on Home (OTC chat, EXTP/API, RFQ receipt, Markets rows) play **by time** when the section scrolls into view; nothing is pinned or scrubbed by scroll position.
- "What sits behind every trade" tiles animate **on hover** (also focus/tap). The About milestones show all five at once; a light sweeps 2011 to Today on entering view, hover/focus brings one forward.
- About hero globe stays scroll-driven.
- The original scroll-driven version is kept for the designer's portfolio on branch `portfolio/scroll-version`.
- [ ] Remove the `?bg=cube` preview switch in `index.html` (and the cube-mode code in `bg/pixel-bg.js`) once the new Home background is approved.

## To do (Polina)
- [ ] **API code samples on the site (illustrative only).** Polina's task: get an example WebSocket subscription message, a REST call and a FIX message for the API card / code box. They don't have to be exact. A colleague pointed to the API docs wiki (`https://wiki.enigma-securities.io/enigma-api-docs`, guest login: ask Polina, deliberately not written here) and to the public samples repo `https://github.com/enigma-labs-paris/extp-examples`. Once she has the samples, replace the placeholder code in the API card's FIX / REST / WebSocket tabs (`index.html`, `.code` box).
- [ ] **Favicon** (none yet). Make one from the Enigma cube mark: `favicon.ico`, `icon.svg`, 180px apple-touch-icon, and the `<link>` tags on every page.
- [ ] **SEO audit** before launch: titles and meta descriptions per page, one h1 per page, canonical URLs, Open Graph / Twitter cards, `sitemap.xml`, `robots.txt`, structured data (Organization), alt text, link text, page speed, indexing rules for the legal pages. Not yet done.
- [ ] **Header (manager feedback):** keep the original Enigma font/wordmark in the logo; show the menu items in capitals (they look odd in mixed case). Wording to confirm with Polina.

## Design rule: size scale (applies to every size, spacing, radius and icon box)
Allowed values (px): 1, 2, 4, 6, 8, 12, 14 (font sizes only), 16, 18, 20, 24, then +8 each step: 32, 40, 48, 56, 64, 72, 80, 88 … No odd numbers (no 19, 27, 44 …). Pixel-grid arrows sit on a 4px pitch, so their icon box is 20 (5 cells), 24 (6 cells) or 32 (8 cells).

Font sizes follow the same scale (no 11, 13, 15, 17, 22 …). Fluid sizes are wrapped in `round(nearest, clamp(...), 4px|8px)` so they land on the scale. Audit script idea: collect computed `font-size` of every text element at 390/1280/1440/1920 and flag values off the scale.

Pixel arrows: squares are 2px on a 4px pitch (was 3px), so they read lighter. Applies to every pixel arrow (`arrow-*.svg`, including the CTA, Explore More, Terms and the large down arrow).
