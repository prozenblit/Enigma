# Research 05: FastXE (https://fastxn.com)

Method: raw HTML read from code (no render). Visual and motion claims are unverified.

**What it is:** a *consumer / SMB* money app ("Accounts, cards, cash, and crypto in one app"), not an institutional desk. It is useful as a contrast to the peer set, not as a direct competitor.

## Verified from code
- Title and hero: **"Money, in full flow."** Scroll sections: "Many currencies. One clear view." · "Your crypto. Already connected." · "Spend anywhere. Freeze in a tap." · "Across borders. Closer together." · "Built on trust." · FAQ accordion.
- Nav is minimal: About Us · Features · FAQs · Contact Us, plus **Log in** and **Get started**. Footer: Company, Resources (Changelog, Help Center), Legal (Terms, Privacy, Cookie, SMS, Security).
- Stack: React-Router/Next-style app shell, `canvas` + a `Particles` stylesheet, and a CSS variable `--fx-stage-progress` (an inline scroll-progress variable that drives a staged scroll story). `theme-color #050505` (near-black).
- Type from Google Fonts: **Inter Tight** (display/text), **Inter**, **Geist Mono** (data), Montserrat 600.
- Page is light, about 108 KB of HTML.

## Takeaways for Enigma
- **Borrow:** a scroll-progress CSS variable driving a staged story (the same pattern as our pinned OTC → GUI → API idea); two-line headlines with a rhythmic break ("Money, / in full flow."); Inter Tight + Geist Mono is an easy, licence-free fallback to Aeonik; a changelog link in the footer as a signal of a live product; a short FAQ accordion.
- **Avoid:** consumer tone and card/account language. Enigma is institutional, so the copy should be precise and numeric.
- **Note:** a canvas particle layer appears here too. This is a recurring cliché, so keep any particle or field effect optional (see `03-motion.md`).
