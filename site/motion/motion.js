/* Enigma — page motion. Calm, institutional: ease-out, no bounce, nothing a reader is mid-sentence on moves for style.
   Needs: vendor/gsap, vendor/ScrollTrigger, vendor/lenis (globals). Safe no-op if any is missing. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  // while any section is pinned, streaks of light run up the background grid so the page doesn't feel stuck
  const flowFx = { onToggle: (st) => { const bg = window.bg; if (bg) { const t = st.trigger, id = t && t.id; bg.hue = id === 'otc' ? [0.70, 0.48, 0.98] : (t && t.classList && t.classList.contains('row2')) ? [0.43, 0.61, 1.0] : [0.07, 0.88, 0.91]; } if (bg) gsap.to(bg, { tex: st.isActive ? 1 : 0, duration: 0.8, overwrite: true }); }, onUpdate: (st) => { if (window.bg) window.bg.flow = scrollY - st.start; } };

  /* 1 — Smooth scroll (Lenis) ------------------------------------------------ */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // In-page anchors never touch the URL hash (so a reload can't land on a section): scroll in script instead.
  $('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'), el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.3, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 96, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* 1b — Load-in: header settles, headline rises word by word, then sub, CTA and facts (facts via reveals below) */
  const root = document.documentElement;
  const hdItems = $('.site-header .container > *'), h1 = $('.hero__copy h1')[0];
  const heroBits = $('.hero__copy p, .hero .cta__label, .hero .cta__arrow, .hero__actions .btn');
  if (!reduce && h1) {
    h1.innerHTML = [...h1.childNodes].map((n) => (n.nodeType === 3 ? n.textContent.trim().split(/\s+/).filter(Boolean).map((w) => `<span class="iw" style="display:inline-block">${w}</span>`).join(' ') : n.outerHTML)).join(' ');   // keeps the laptop line-break span
    const words = $('.iw', h1);
    gsap.set([...hdItems, ...words, ...heroBits], { autoAlpha: 0 });
    root.classList.add('is-ready');                                      // CSS pre-hide hands over to GSAP
    const tl = gsap.timeline({ delay: 0.15, defaults: { ease: 'power3.out' } });
    tl.fromTo(hdItems, { y: -14 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08 }, 0)
      .fromTo(words, { y: 40 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 }, 0.15)
      .fromTo(heroBits, { y: 18 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08 }, 0.75);
  } else root.classList.add('is-ready');
  setTimeout(() => root.classList.add('is-ready'), 2500);                // failsafe

  /* 2 — Hero parallax: cube lags the page (in pixel-bg), copy lifts faster -------- */
  if (!reduce) {
    const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero__copy', { y: -170, opacity: 0.2, ease: 'none', scrollTrigger: st });
    gsap.to('.hero .cta', { y: -100, opacity: 0.2, ease: 'none', scrollTrigger: st });
    if ($('.facts')[0]) gsap.to('.facts', { y: -70, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  }


  /* 2b — Depth layers: headings, leads and panel contents travel at different speeds (scrubbed, reversible) */
  if (!reduce) {
    $('.section-head').forEach((h) => {
      const tr = { trigger: h, start: 'top bottom', end: 'bottom top', scrub: 0.7 };
      const t = h.querySelector('h2'), l = h.querySelector('.t-lead');
      if (t) gsap.fromTo(t, { y: 0 }, { y: -60, ease: 'none', scrollTrigger: tr });
      if (l) gsap.fromTo(l, { y: 0 }, { y: -30, ease: 'none', scrollTrigger: tr });
    });
  }

  /* 3 — Section reveals: rise 24px + fade, staggered, once ---------------------- */
  const y0 = reduce ? 0 : 20, dur = reduce ? 0.4 : 0.6;
  const reveal = (sel, opts = {}) => {
    const els = $(sel); if (!els.length) return;
    gsap.set(els, { autoAlpha: 0, y: opts.fade ? 0 : y0 });
    ScrollTrigger.batch(els, {
      start: 'top 96%',                                           // enters from below → plays; scrolled back above → reverses
      onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: dur, stagger: reduce ? 0 : 0.05, overwrite: 'auto' }),
      onLeaveBack: (b) => gsap.to(b, { autoAlpha: 0, y: opts.fade ? 0 : y0, duration: 0.45, stagger: reduce ? 0 : 0.03, overwrite: 'auto' }),
    });
  };
  reveal('.section-head, .behind__title, .contact__copy, .markets__head .tabs');
  reveal('.facts__stats .stat, .facts .trade');
  reveal('.panel, .rfq-card');
  reveal('.card-tile, .contact-card, .timeline__item, .leader, .entity');
  reveal('.mgroup[data-group="crypto"] .mrow');
  /* "Who we work with": scrubbed, nothing moves — the heading lights up, then the six blocks switch on from the middle out, each with a pixel bar filling along its top edge */
  (() => {
    const who = $('.who')[0]; if (!who) return;
    const items = ['l2', 'r2', 'l1', 'r1', 'l3', 'r3'].map((k) => $('.who__item--' + k)[0]), h2 = $('h2', who)[0];
    if (reduce || innerWidth < 700) { gsap.set([h2, ...items], { autoAlpha: 1 }); return; }
    gsap.set(items, { opacity: 0.18 }); gsap.set(h2, { opacity: 0.25 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: who, start: 'top 80%', end: 'center 40%', scrub: 0.6 } });
    tl.to(h2, { opacity: 1, duration: 1 }, 0);
    items.forEach((el, i) => { tl.to(el, { opacity: 1, duration: 1 }, 0.6 + i * 0.5).to(el, { '--p': 1, duration: 1 }, 0.6 + i * 0.5); });
  })();

  /* About — pinned year-reel: scroll advances 2011 → Today (year rolls, text swaps, rail fills, a pixel column grows per milestone) */
  const story = $('.story.band')[0];
  if (story && !reduce && innerWidth >= 1100) {
    story.classList.add('is-reel');
    const items = $('.reel__item', story), dots = $('.reel__dot', story), fill = $('.reel__fill', story)[0], yearEl = $('.reel__year', story)[0];
    const years = [2011, 2017, 2020, 2021, 2026], yv = { v: 2011 };
    const render = () => { yearEl.textContent = yv.v >= 2025.5 ? 'Today' : Math.round(yv.v); };
    gsap.set(items, { autoAlpha: 0, y: 28 }); gsap.set(items[0], { autoAlpha: 1, y: 0 });
    dots[0].classList.add('on');
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: story, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3), pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true , ...flowFx } });
    for (let i = 1; i < 5; i++) {
      const s = i - 0.7;
      tl.to(items[i - 1], { autoAlpha: 0, y: -24, duration: 0.25 }, s)
        .to(items[i], { autoAlpha: 1, y: 0, duration: 0.3 }, s + 0.2)
        .to(yv, { v: years[i], duration: 0.5, ease: 'power1.inOut', onUpdate: render }, s)
        .to(fill, { scaleY: i / 4, duration: 0.5 }, s);
    }
    // the one pixel chart (page background) slides down into the right of the reel, holds there while it is pinned, then leaves with the section
    const st = tl.scrollTrigger;
    // hero: the cube (as on the home page). It dissolves while scrolling, then the milestone chart fades in beside the reel and holds there while it is pinned
    let mode = 'cube';
    const place = () => {
      const bg = window.bg, steps = window.bgSteps; if (!bg || !bg.cubeOrigin || !steps) return;
      const sc = scrollY, s0 = st.start, s1 = st.end, swap = Math.max(160, s0 * 0.45), want = sc < swap ? 'cube' : 'chart';
      if (want !== mode) {
        mode = want;
        if (mode === 'chart') { const k = bg.cubeOrigin.scale, gp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 96; bg.setShape(steps, 0, { x: innerWidth - gp - steps.w * k - 40, scale: k }); }
        else { bg.setShape(null, 0); bg.setShapeOffset(0, 0); }
      }
      if (mode === 'cube') bg.fade = Math.max(0, 1 - sc / swap);
      else {
        const k = bg.cubeOrigin.scale, yt = Math.max(110, (innerHeight - steps.h * k) / 2 + 40);
        bg.setShapeOffset(0, yt + bg._sy() - Math.max(0, sc - s1));
        bg.fade = Math.min(1, Math.max(0, (sc - swap) / Math.max(1, s0 - swap)));
      }
      if (bg.reduced) bg.render();
    };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: place, onRefresh: place });
    addEventListener('load', place);
    tl.to({}, { duration: 0.3 });                                   // hold on "Today" before the page continues
    tl.eventCallback('onUpdate', () => { const t = tl.time(); dots.forEach((el, k) => el.classList.toggle('on', k === 0 || t >= k - 0.4)); });   // derived from time → correct in both scroll directions
  }

  /* 4 — Counters (once, on entering view) --------------------------------------- */
  $('.facts__stats .stat__value, .bignum__value').forEach((el) => {
    const txt = el.textContent, nums = txt.match(/\d[\d,.]*/g);
    if (!nums || reduce || el.hasAttribute('data-static')) return;   // data-static: years / registration numbers must not be formatted
    el.style.minWidth = el.getBoundingClientRect().width + 'px';          // no layout shift while counting
    const parts = txt.split(/\d[\d,.]*/), vals = nums.map((n) => parseFloat(n.replace(/,/g, '')));
    const render = (p) => { el.textContent = parts.map((s, i) => s + (i < vals.length ? Math.round(vals[i] * p).toLocaleString('en-GB') : '')).join(''); };
    render(0);
    const o = { p: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 98%',
      onEnter: () => gsap.to(o, { p: 1, duration: 1.1, ease: 'power2.out', overwrite: true, onUpdate: () => render(o.p) }),
      onLeaveBack: () => gsap.to(o, { p: 0, duration: 0.5, ease: 'power2.in', overwrite: true, onUpdate: () => render(o.p) }) });
  });

  /* 5 — Three ways: the sections stay put while the demo plays (scrubbed, so scrolling back rewinds it) */
  const PIN = !reduce && innerWidth >= 1100;
  const clamp01 = (x) => Math.min(1, Math.max(0, x)), seg = (t, a, b) => clamp01((t - a) / (b - a));
  const hold = (el) => { const h = document.createElement('div'); el.before(h); h.append(el); return h; };   // plain block parent so the pin spacer can add its distance
  const typed = (el, full, p) => { const n = Math.round(full.length * p); el.innerHTML = '';
    el.append(document.createTextNode(full.slice(0, n))); const r = document.createElement('span'); r.style.opacity = 0; r.textContent = full.slice(n); el.append(r); };   // untyped rest keeps its space
  const reveal3 = (sel) => ScrollTrigger.getAll().filter((t) => t.trigger && t.trigger.matches && t.trigger.matches(sel)).forEach((t) => t.kill());

  // 5a — OTC: a real chat, message by message
  const chatEl = $('.chat')[0], otcPanel = $('#otc')[0];
  if (PIN && chatEl && otcPanel) {
    reveal3('#otc'); gsap.set(otcPanel, { clearProps: 'all' });
    const [b1, b2, qt, b3, b4] = [...chatEl.children], fullT = [b1, b2, b3, b4].map((b) => b.textContent);
    const nums = $('.quote__price b', chatEl), dots = nums.map((n) => n.textContent), val = ['71,236.20', '71,244.00'];
    const TY = '\u2022 \u2022 \u2022';
    const render = (t) => {
      const show = (el, on) => { el.style.opacity = on ? 1 : 0; };
      show(b1, t > 0); typed(b1, fullT[0], seg(t, 0.1, 2.0));
      show(b2, t > 2.5); if (t < 3.6) b2.textContent = TY; else typed(b2, fullT[1], seg(t, 3.6, 4.7));
      show(qt, t > 5.2); qt.style.opacity = seg(t, 5.2, 5.7);
      nums.forEach((n, i) => { const p = seg(t, 6.0 + i * 0.4, 7.0 + i * 0.4), k = Math.round(p * val[i].length); n.textContent = p <= 0 ? dots[i] : p >= 1 ? val[i] : val[i].slice(0, k) + '\u2022'.repeat(val[i].length - k); });
      show(b3, t > 7.9); typed(b3, fullT[2], seg(t, 7.9, 9.2));
      show(b4, t > 9.7); if (t < 10.6) b4.textContent = TY; else typed(b4, fullT[3], seg(t, 10.6, 12.2));
    };
    render(0);
    const o = { t: 0 }, hp = hold(otcPanel);
    gsap.to(o, { t: 13.4, ease: 'none', onUpdate: () => render(o.t), scrollTrigger: { trigger: otcPanel, start: () => `center ${Math.round(innerHeight / 2 + 36)}`, end: () => '+=3700', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, ...flowFx } });
  }

  // 5b — EXTP + API side by side: the order ticket fills in while the request types out
  const row2 = $('#trade .row2')[0];
  if (PIN && row2) {
    reveal3('#extp'); reveal3('#api'); gsap.set($('.panel', row2), { clearProps: 'all' });
    const rows = $('.ticket__row', row2), big = $('.ticket .big', row2)[0], bar2 = $('.ticket .progress > i', row2)[0], pre = $('.code pre', row2)[0];
    const lines = pre ? pre.innerHTML.split('\n') : []; if (pre) pre.innerHTML = lines.map((l) => `<span class="cl" style="display:block">${l || ' '}</span>`).join('');
    const cl = pre ? $('.cl', pre) : [];
    if (bar2) gsap.set(bar2, { transformOrigin: 'left center' });
    const render = (t) => {
      rows.forEach((r, i) => { r.style.opacity = seg(t, 0.3 + i * 1.1, 0.9 + i * 1.1); });
      if (big) big.textContent = Math.round(6 * seg(t, 3.4, 5)); if (bar2) bar2.style.transform = `scaleX(${seg(t, 4.2, 7)})`;
      cl.forEach((l, i) => { const p = seg(t, 0.6 + i * 1.05, 1.5 + i * 1.05); l.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`; });
    };
    render(0);
    const o = { t: 0 }, hr = hold(row2);
    gsap.to(o, { t: 8.6, ease: 'none', onUpdate: () => render(o.t), scrollTrigger: { trigger: row2, start: () => `center ${Math.round(innerHeight / 2 + 36)}`, end: () => '+=2400', pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, ...flowFx } });
  }

  const chat = $('.chat')[0];
  if (chat && !PIN) {
    const items = $('.bubble, .quote', chat);
    gsap.set(items, { autoAlpha: 0, y: reduce ? 0 : 10 });
    ScrollTrigger.create({ trigger: chat, start: 'top 98%',
      onEnter: () => gsap.to(items, { autoAlpha: 1, y: 0, duration: 0.4, stagger: reduce ? 0.05 : 0.22, delay: 0.05, overwrite: 'auto' }),
      onLeaveBack: () => gsap.to(items, { autoAlpha: 0, y: reduce ? 0 : 10, duration: 0.3, stagger: -0.05, overwrite: 'auto' }) });
  }
  const bar = $('.ticket .progress > i')[0];
  if (bar && !reduce && !PIN) {
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
    ScrollTrigger.create({ trigger: bar, start: 'top 98%', onEnter: () => gsap.to(bar, { scaleX: 1, duration: 0.9, ease: 'power2.out', delay: 0.1, overwrite: true }), onLeaveBack: () => gsap.to(bar, { scaleX: 0, duration: 0.5, overwrite: true }) });
  }
  const code = $('.code pre')[0];
  if (code && !reduce && !PIN) {                                         // lines appear one by one, like a console
    const lines = code.innerHTML.split('\n'); code.innerHTML = lines.map((l) => `<span class="cl">${l || ' '}</span>`).join('\n');
    const cl = $('.cl', code); gsap.set(cl, { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: code, start: 'top 98%', onEnter: () => gsap.to(cl, { autoAlpha: 1, duration: 0.25, stagger: 0.07, ease: 'none', overwrite: 'auto' }), onLeaveBack: () => gsap.to(cl, { autoAlpha: 0, duration: 0.25, stagger: -0.04, ease: 'none', overwrite: 'auto' }) });
  }

  /* 6 — Markets: sparklines draw left → right; prices tick ----------------------- */
  $('.mgroup[data-group="crypto"] .spark').forEach((img) => {
    if (reduce) return;
    gsap.set(img, { clipPath: 'inset(0 100% 0 0)' });
    ScrollTrigger.create({ trigger: img, start: 'top 98%',
      onEnter: () => gsap.to(img, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.inOut', delay: 0.2 + [...img.closest('.mgroup').children].indexOf(img.closest('.mrow')) * 0.09, overwrite: true }),
      onLeaveBack: () => gsap.to(img, { clipPath: 'inset(0 100% 0 0)', duration: 0.5, ease: 'power2.in', overwrite: true }) });
  });
  // Markets "waking up": each row's price and 24h change roll in from a slightly-off value to the real one, with a green/red flash (row by row)
  if (!reduce) $('.mgroup[data-group="crypto"] .mrow').forEach((row, i, all) => {
    const px = row.querySelector('.px'), chg = row.querySelector('.chg'); if (!px || !chg) return;
    const pxTxt = px.textContent, cTxt = chg.textContent, v = parseFloat(pxTxt.replace(/[$,]/g, '')), dec = (pxTxt.split('.')[1] || '').length;
    const cv = parseFloat(cTxt.replace('−', '-').replace(/[+%]/g, '')), up = cv >= 0, v0 = v * (up ? 0.965 : 1.035), o = { k: 0 };
    const paint = () => { px.textContent = '$' + (v0 + (v - v0) * o.k).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); const c = cv * o.k; chg.textContent = (c < 0 ? '−' : '+') + Math.abs(c).toFixed(2) + '%'; };
    const done = () => { px.textContent = pxTxt; chg.textContent = cTxt; };
    ScrollTrigger.create({ trigger: row, start: 'top 94%',
      onEnter: () => { gsap.killTweensOf([o, px, chg]); o.k = 0; paint();
        gsap.to(o, { k: 1, duration: 1.3, delay: 0.12 + (i % all.length) * 0.09, ease: 'power3.out', onUpdate: paint, onComplete: done });
        gsap.fromTo([px, chg], { color: up ? '#3ddc97' : '#ff6b6b' }, { color: (el) => (el === px ? '#dae0ea' : up ? '#3ddc97' : '#ff6b6b'), duration: 1.6, delay: 0.12 + i * 0.09, ease: 'power1.out', clearProps: 'color' }); },
      onLeaveBack: () => { gsap.killTweensOf([o, px, chg]); done(); } });
  });
  // Markets tabs: Digital assets / Stablecoins
  const mtabs = $('.markets__head .tab');
  if (mtabs.length) mtabs.forEach((tb) => tb.addEventListener('click', () => {
    const mt = $('.mtable')[0]; if (mt && !mt.style.minHeight) mt.style.minHeight = mt.offsetHeight + 'px';   // keep the section height steady between tabs
    mtabs.forEach((x) => x.setAttribute('aria-selected', String(x === tb)));
    $('.mgroup').forEach((g) => { g.hidden = g.dataset.group !== tb.dataset.tab; });
    const rowsIn = $('.mgroup:not([hidden]) .mrow'), sparks = $('.mgroup:not([hidden]) .spark');
    gsap.killTweensOf(rowsIn); gsap.killTweensOf(sparks);
    gsap.set(rowsIn, { autoAlpha: 1, y: 0 });
    if (!reduce) { gsap.from(rowsIn, { autoAlpha: 0, y: 12, duration: 0.4, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }); gsap.fromTo(sparks, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.8, ease: 'power2.inOut', delay: 0.15, clearProps: 'clipPath' }); }
  }));
  if (!reduce) {
    const rows = $('.mrow:not(.mrow--head) .px');
    const base = rows.map((el) => parseFloat(el.textContent.replace(/[$,]/g, '')));
    const dec = rows.map((el) => (el.textContent.split('.')[1] || '').length);
    setInterval(() => {
      if (document.hidden) return;
      if (!rows.length) return;
      const i = Math.floor(Math.random() * rows.length), el = rows[i];
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const v = base[i] * (1 + (Math.random() - 0.5) * 0.0008);             // ±0.04 %, never drifts from base
      const up = v >= (parseFloat(el.textContent.replace(/[$,]/g, '')) || v);
      el.textContent = '$' + v.toLocaleString('en-US', { minimumFractionDigits: dec[i], maximumFractionDigits: dec[i] });
      gsap.fromTo(el, { color: up ? '#3ddc97' : '#ff6b6b' }, { color: '#dae0ea', duration: 1.1, ease: 'power1.out', clearProps: 'color' });
    }, 1400);
    // RFQ countdown: 0:08 → 0:00, then a fresh 0:10 window
    const ex = $('.rfq .expires')[0];
    if (ex) { let s = 8; setInterval(() => { if (document.hidden) return; s = s <= 0 ? 10 : s - 1; ex.textContent = `Expires in 0:${String(s).padStart(2, '0')}`; }, 1000); }
  }

  /* 7b — Tile grids come alive: the tiles take turns being "on" — icon and copy at full strength, a pixel bar fills along the top edge, the rest rest back.
     Colour and light only: nothing moves. Runs while the grid is on screen. */
  // "What sits behind every trade": stays on screen while the six tiles switch on one by one (scrubbed), with a step counter beside the heading
  const behind = $('.behind')[0];
  if (PIN && behind) {
    const grid = $('.behind__grid', behind), tiles = $('.card-tile', grid[0]), chips = ['AGGREGATED', 'ROUTED', 'EXECUTING', 'HANDLED', 'CONNECTED', 'LIVE'];
    tiles.forEach((t, i) => { const c = document.createElement('span'); c.className = 'tile__chip'; c.textContent = chips[i] || ''; t.append(c); });
    const side = document.createElement('div'); side.className = 'behind__count'; side.setAttribute('aria-hidden', 'true');
    side.innerHTML = '<b>01</b><span> / 0' + tiles.length + '</span><div class="behind__pips">' + tiles.map(() => '<i></i>').join('') + '</div>'; behind.append(side);
    const num = $('b', side)[0], pips = $('.behind__pips i', side), hb = hold(behind); let cur = -1;
    gsap.set($('.card-tile', behind), { clearProps: 'opacity,visibility,transform' });
    ScrollTrigger.create({ trigger: behind, start: () => `center ${Math.round(innerHeight / 2 + 36)}`, end: () => '+=2100', pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true, onToggle: flowFx.onToggle,
      onUpdate: (self) => { flowFx.onUpdate(self);
        const x = Math.min(0.999, self.progress) * tiles.length, i = Math.floor(x);
        grid[0].classList.add('is-live');
        tiles.forEach((t, k) => { t.classList.toggle('is-on', k === i); t.classList.toggle('is-done', k < i); t.style.setProperty('--p', k < i ? 1 : k === i ? Math.min(1, (x - i) * 1.15) : 0); });
        if (i !== cur) { cur = i; num.textContent = '0' + (i + 1); pips.forEach((q, k) => q.classList.toggle('on', k <= i)); }
      } });
  }
  if (!reduce) $(PIN && behind ? '.values, .trust, .contact__cards' : '.behind__grid, .values, .trust, .contact__cards').forEach((grid) => {
    const tiles = $('.card-tile, .contact-card', grid); if (tiles.length < 2) return;
    let i = -1, tw = null, live = false;
    const next = () => {
      if (!live) return;
      tiles.forEach((t) => t.classList.remove('is-on')); i = (i + 1) % tiles.length;
      const t = tiles[i]; t.classList.add('is-on'); t.style.setProperty('--p', 0);
      tw = gsap.to(t, { '--p': 1, duration: 2.4, ease: 'none', onComplete: next });
    };
    ScrollTrigger.create({ trigger: grid, start: 'top 75%', end: 'bottom 25%',
      onToggle: (self) => { live = self.isActive; grid.classList.toggle('is-live', live); if (live) { if (!tw || !tw.isActive()) next(); } else { tw && tw.kill(); tiles.forEach((t) => t.classList.remove('is-on')); i = -1; } } });
  });

  /* "Talk to the team": the heading types out once with a pixel cursor, the copy fades up behind it */
  (() => {
    const h = $('.contact__copy h2')[0], p = $('.contact__copy p')[0]; if (!h || reduce) return;
    const full = h.textContent, o = { p: 0 }; h.setAttribute('aria-label', full); gsap.set(p, { opacity: 0 }); typed(h, full, 0); h.classList.add('is-typing');
    ScrollTrigger.create({ trigger: '.contact', start: 'top 70%', once: true, onEnter: () => {
      gsap.to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate: () => typed(h, full, o.p), onComplete: () => { h.classList.add('is-typed'); } });
      gsap.to(p, { opacity: 1, duration: 0.8, delay: 1.0 }); } });
  })();

  /* 8 — Background: parallax + scroll-driven field drift live in PixelBackground (opts.parallax / scrollDrift) */

  /* Sticky header ------------------------------------------------------------- */
  const hd = $('.site-header')[0];
  if (hd) {
    const onScroll = () => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      if (y > 90) hd.classList.add('is-condensed'); else if (y < 30) hd.classList.remove('is-condensed');   // hysteresis: no flicker
      hd.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    // active section → nav
    const links = $('.nav a');
    links.forEach((a) => {
      const h = a.getAttribute('href'); if (h[0] !== '#') return; const t = document.querySelector(h); if (!t) return;
      ScrollTrigger.create({ trigger: t, start: 'top 55%', end: 'bottom 55%',
        onToggle: (self) => { if (self.isActive) links.forEach((l) => l === a ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')); else a.removeAttribute('aria-current'); } });
    });
    $('.logo')[0].addEventListener('click', (e) => { if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;   // other pages: plain link to the home page
      e.preventDefault(); if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();

/* Background-on-scroll prototype switch (temporary): ?bgfx=1..6 or the bar at the bottom */
(() => {
  const OPTS = [['1', '1 · Graph paper', [1, 0, 0, 0]], ['2', '2 · Price line', [0, 1, 0, 0]], ['3', '3 · Light band', [0, 0, 1, 0]], ['4', '4 · Section tint', [0, 0, 0, 1]], ['5', '5 · Parallax only', [0, 0, 0, 0]], ['6', '1 + 3', [1, 0, 1, 0]]];
  const cur = () => (localStorage.getItem('bgfx') || '6');
  const apply = () => { const o = OPTS.find((x) => x[0] === cur()) || OPTS[5]; window.bgFx = o[2]; document.querySelectorAll('.bgfx button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === o[0])); };
  const bar = document.createElement('div'); bar.className = 'bgfx'; bar.innerHTML = '<span>Background</span>' + OPTS.map((o) => `<button type="button" data-k="${o[0]}">${o[1]}</button>`).join('');
  bar.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { localStorage.setItem('bgfx', b.dataset.k); apply(); } });
  document.body.append(bar); apply();
})();
