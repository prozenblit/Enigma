/* Enigma — page motion. Calm, institutional: ease-out, no bounce, nothing a reader is mid-sentence on moves for style.
   Needs: vendor/gsap, vendor/ScrollTrigger, vendor/lenis (globals). Safe no-op if any is missing. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  try {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  // while any section is pinned, streaks of light run up the background grid so the page doesn't feel stuck
  const flowFx = { onToggle: (st) => { const bg = window.bg; if (bg) { const t = st.trigger, id = t && t.id; bg.hue = id === 'otc' ? [0.70, 0.48, 0.98] : (t && t.classList && t.classList.contains('row2')) ? [0.43, 0.61, 1.0] : [0.07, 0.88, 0.91]; } if (bg) gsap.to(bg, { tex: st.isActive ? 1 : 0, duration: 0.8, overwrite: true }); }, onUpdate: (st) => { if (window.bg) window.bg.flow = scrollY - st.start; } };

  /* 1 — Smooth scroll (Lenis) ------------------------------------------------ */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.8, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // In-page anchors never touch the URL hash (so a reload can't land on a section): scroll in script instead.
  $('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'), el = id.length > 1 && document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    // A menu click is a jump, not a scroll: land with the section's heading just under the header. Its animation then plays by itself as it comes into view.
    const dest = id === '#otc' ? (document.querySelector('#trade .section-head') || el) : (id === '#extp' || id === '#api') ? (document.querySelector('#trade .row2') || el) : el;
    const off = (document.querySelector('.site-header') || { getBoundingClientRect: () => ({ height: 72 }) }).getBoundingClientRect().height + 24;
    if (lenis) {
      lenis.scrollTo(dest, { offset: -off, immediate: true, force: true });
      ScrollTrigger.update();
      const bg = window.bg; if (bg && bg.render) { try { bg.render(); } catch (err) {} }   // draw the background once at the new position, so the hero cube is gone at once
    }
    else window.scrollTo({ top: dest.getBoundingClientRect().top + scrollY - off, behavior: reduce ? 'auto' : 'smooth' });
  }));
  // Menu: close the dropdown as soon as a link is chosen (re-opens after the pointer leaves the group)
  $('.menu__grp').forEach((g) => {
    g.querySelectorAll('.menu__dd a').forEach((a) => a.addEventListener('click', () => { g.classList.add('is-shut'); if (document.activeElement && g.contains(document.activeElement)) document.activeElement.blur(); }));
    g.addEventListener('mouseleave', () => g.classList.remove('is-shut'));
  });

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
  if (!reduce && !document.querySelector('.about-hero')) {   // the About hero has its own pinned sequence
    const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 };
    gsap.to('.hero__copy', { y: -170, opacity: 0.2, ease: 'none', scrollTrigger: st });
    gsap.to('.hero .cta', { y: -100, opacity: 0.2, ease: 'none', scrollTrigger: st });
    if ($('.facts')[0]) gsap.to('.facts', { y: -70, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.4 } });
  }


  /* 2b — Depth layers: headings, leads and panel contents travel at different speeds (scrubbed, reversible) */
  if (!reduce) {
    $('.section-head').forEach((h) => {
      if (h.closest('#markets') || h.closest('#trade')) return;                                // pinned section: its heading stays put
      const tr = { trigger: h, start: 'top bottom', end: 'bottom top', scrub: 1.4 };
      const t = h.querySelector('h2'), l = h.querySelector('.t-lead');
      if (t) gsap.fromTo(t, { y: 0 }, { y: -22, ease: 'none', scrollTrigger: tr });
      if (l) gsap.fromTo(l, { y: 0 }, { y: -11, ease: 'none', scrollTrigger: tr });
    });
  }

  /* 2c — Quiet depth for sections without a feature animation: the head and the content travel a few px apart (scrubbed, reversible) */
  if (!reduce && innerWidth >= 900) {
    const drift = (sel, from, to, host) => $(sel).forEach((el) => gsap.fromTo(el, { y: from }, { y: to, ease: 'none', scrollTrigger: { trigger: host ? $(host)[0] || el : el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } }));
    drift('.mtable', 10, -10);
    drift('.trust', 34, -34);
    drift('.contact__copy', 26, -26, '.contact');   drift('.contact__cards', -14, 14, '.contact');
  }

  /* 3 — Section reveals: rise 24px + fade, staggered, once ---------------------- */
  const y0 = reduce ? 0 : 20, dur = reduce ? 0.4 : 0.6;
  const reveal = (sel, opts = {}) => {
    const els = $(sel); if (!els.length) return;
    const A = document.querySelector('.about-hero'), a0 = A ? {} : { autoAlpha: 0 }, a1 = A ? {} : { autoAlpha: 1 }, Y = A ? 48 : y0;   // About: things move in, they never go see-through
    gsap.set(els, { ...a0, y: opts.fade ? 0 : Y });
    ScrollTrigger.batch(els, {
      start: 'top 96%',                                           // enters from below → plays; scrolled back above → reverses
      onEnter: (b) => gsap.to(b, { ...a1, y: 0, duration: dur, stagger: reduce ? 0 : 0.05, overwrite: 'auto' }),
      onLeaveBack: (b) => gsap.to(b, { ...a0, y: opts.fade ? 0 : Y, duration: 0.45, stagger: reduce ? 0 : 0.03, overwrite: 'auto' }),
    });
  };
  reveal('.section-head, .behind__title, .contact__copy, .markets__head .tabs');
  reveal('.facts__stats .stat, .facts .trade');
  reveal('.panel, .rfq-card');
  reveal('.card-tile, .contact-card, .timeline__item, .leader');
  reveal('.mgroup[data-group="crypto"] .mrow');
  /* About — milestones. Three versions to choose from (open about.html?timeline=1, 2 or 3; default 3). Preview switch: remove once one is chosen.
     1 = rail with all five milestones visible + a light travelling along it   2 = big-year reel, quick, starts as the section appears
     3 = big-year reel on top + the rail underneath always listing all five (year + title)  — hover / focus / click any stop to jump to it */
  const story = $('.story.band')[0];
  if (story && !reduce && innerWidth >= 1100) {
    const variant = new URLSearchParams(location.search).get('timeline') || '3';
    const items = $('.reel__item', story), dots = $('.reel__dot', story), fill = $('.reel__fill', story)[0], yearEl = $('.reel__year', story)[0], rail = $('.reel__rail', story)[0];
    const years = [2011, 2017, 2020, 2021, 2026];
    story.dataset.timeline = variant;
    dots.forEach((d, i) => { d.style.setProperty('--k', i); d.style.pointerEvents = 'auto'; d.style.cursor = 'pointer'; d.setAttribute('tabindex', '0'); d.setAttribute('role', 'button'); });
    if (variant === '1') {
      story.classList.add('is-rail', 'is-sweep');
      const head = document.createElement('i'); head.className = 'reel__head'; rail.append(head);
      gsap.set(fill, { scaleX: 0 }); gsap.set(head, { left: 0 });
      const tl = gsap.timeline({ paused: true });
      tl.to(fill, { scaleX: 1, duration: 2.4, ease: 'power1.inOut' }, 0).to(head, { left: '100%', duration: 2.4, ease: 'power1.inOut' }, 0);
      dots.forEach((d, i) => tl.call(() => { d.classList.add('on'); items[i].classList.add('is-lit'); }, null, 2.4 * (i / 4) * 0.92));
      ScrollTrigger.create({ trigger: story, start: 'top 75%', onEnter: () => tl.play(0),
        onLeaveBack: () => { tl.pause(0); dots.forEach((d) => d.classList.remove('on')); items.forEach((it) => it.classList.remove('is-lit')); } });
      const on = (i) => { story.classList.add('has-focus'); items[i].classList.add('is-focus'); }, off = (i) => { story.classList.remove('has-focus'); items[i].classList.remove('is-focus'); };
      items.forEach((it, i) => { it.setAttribute('tabindex', '0'); it.addEventListener('pointerenter', () => on(i)); it.addEventListener('pointerleave', () => off(i)); it.addEventListener('focus', () => on(i)); it.addEventListener('blur', () => off(i)); });
      dots.forEach((d, i) => { d.addEventListener('pointerenter', () => on(i)); d.addEventListener('pointerleave', () => off(i)); d.addEventListener('focus', () => on(i)); d.addEventListener('blur', () => off(i)); });
    } else {
      story.classList.add('is-reel'); if (variant === '3') story.classList.add('is-titles');
      const yv = { v: 2011 };
      const render = () => { yearEl.textContent = yv.v >= 2025.5 ? 'Today' : Math.round(yv.v); };
      if (variant === '3') dots.forEach((d, i) => { const t = document.createElement('small'); t.textContent = $('h3', items[i])[0].textContent; d.append(t); });
      gsap.set(items, { xPercent: 100, autoAlpha: 0 }); gsap.set(items[0], { xPercent: 0, autoAlpha: 1 }); gsap.set(fill, { scaleX: 0 });
      dots[0].classList.add('on');
      let cur = 0;
      const dur = variant === '2' ? 0.45 : 0.6;
      const go = (i) => {
        if (i === cur) return;
        const dir = i > cur ? 1 : -1, out = items[cur], inn = items[i];
        gsap.killTweensOf(items); gsap.killTweensOf(yv); gsap.killTweensOf(fill);
        items.forEach((it) => { if (it !== out && it !== inn) gsap.set(it, { xPercent: 100, autoAlpha: 0 }); });
        gsap.to(out, { xPercent: -100 * dir, autoAlpha: 0, duration: dur, ease: 'power2.inOut' });
        gsap.fromTo(inn, { xPercent: 100 * dir, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: dur + 0.1, delay: 0.08, ease: 'power2.out' });
        gsap.to(yv, { v: years[i], duration: dur + 0.2, ease: 'power2.inOut', onUpdate: render });
        gsap.to(fill, { scaleX: i / 4, duration: dur + 0.2, ease: 'power2.inOut' });
        dots.forEach((d, k) => d.classList.toggle('on', k <= i));
        cur = i;
      };
      // plays by itself when the section comes into view (2011 → Today), then rests on Today; hover / focus / click takes over
      const step = variant === '2' ? 0.7 : 0.95;
      let auto = null; const stopAuto = () => { if (auto) { auto.kill(); auto = null; } };
      const playAuto = () => { stopAuto(); let k = cur; auto = gsap.timeline(); for (let n = 1; n <= 4 - cur; n++) auto.call(() => go(++k), null, 0.5 + (n - 1) * step); };
      ScrollTrigger.create({ trigger: story, start: 'top 78%', onEnter: playAuto, onLeaveBack: () => { stopAuto(); go(0); } });
      dots.forEach((d, i) => { d.addEventListener('pointerenter', () => { stopAuto(); go(i); }); d.addEventListener('focus', () => { stopAuto(); go(i); }); d.addEventListener('click', () => { stopAuto(); go(i); }); });
    }
  } else if (story && !reduce) {
    story.classList.add('is-sweep');
    const items = $('.reel__item', story), tl = gsap.timeline({ paused: true });
    items.forEach((it, i) => tl.call(() => it.classList.add('is-lit'), null, i * 0.4));
    ScrollTrigger.create({ trigger: story, start: 'top 80%', onEnter: () => tl.play(0), onLeaveBack: () => { tl.pause(0); items.forEach((it) => it.classList.remove('is-lit')); } });
  }


  /* #trade: keep the title fixed while the section scrolls; panels are clipped just below it so they never overlap it */
  (function () {
    const sec = document.querySelector('#trade'); if (true || !sec || reduce || innerWidth < 900) return;   // retired: it belonged to the pinned demos
    const head = sec.querySelector('.section-head'), panels = [...sec.querySelectorAll('.panel')]; if (!head || !panels.length) return;
    const root = document.documentElement, row2 = sec.querySelector('.row2');
    let fits = true, natTop = 0, sr = Infinity, stuck = 0;
    const cssNum = (v, d) => parseFloat(getComputedStyle(root).getPropertyValue(v)) || d;
    const measure = () => {
      head.style.transform = ''; const y = scrollY;
      stuck = cssNum('--header-h', 72) + 48; natTop = head.getBoundingClientRect().top + y;
      fits = innerHeight >= stuck + head.offsetHeight + 24 + panels[0].offsetHeight + 24;   // the title is held only while the OTC desk (the shorter part) fits under it
      sr = Infinity;
      const st = row2 && ScrollTrigger.getAll().find((s) => s.pin && s.trigger === row2);
      if (st) { const L = stuck + head.offsetHeight + 24, rowTop = innerHeight / 2 + 36 - row2.offsetHeight / 2; sr = st.start - (L - rowTop); }   // when EXTP / API are about to reach the title, it moves on
      if (!fits) panels.forEach((p) => { p.style.clipPath = ''; });
    };
    ScrollTrigger.addEventListener('refresh', measure); addEventListener('load', measure); measure();
    let leave = 0, from = 0, to = 0, t0 = 0;   // 0 = held under the header, 1 = gone; a timed glide (not tied to scroll speed), eased at both ends
    const ease = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    gsap.ticker.add(() => {
      if (!fits) return;
      const now = performance.now(), y = scrollY, nat = natTop - y, hold = Math.max(nat, stuck), want = y >= sr ? 1 : 0;
      if (want !== to) { from = leave; to = want; t0 = now; }
      leave = from + (to - from) * ease(Math.min(1, (now - t0) / 1500));
      const e = leave, shown = hold - e * (hold + head.offsetHeight + 24), dy = shown - nat;
      head.style.transform = dy > 0.5 ? `translate3d(0,${dy}px,0)` : '';
      const hb = head.getBoundingClientRect().bottom + 24;
      panels.forEach((p) => { const r = p.getBoundingClientRect(), cut = Math.min(r.height, Math.max(0, hb - r.top)); const v = cut > 0.5 ? `inset(${cut}px 0 0 0)` : ''; if (p.style.clipPath !== v) p.style.clipPath = v; });
    });
  })();

  /* About hero fact cards: the year runs 2011 → 2017 as the cards settle */
  const aboutCards = $('.facts--about .stat');
  if (aboutCards.length && !reduce) {
    const yr = $('.facts--about .stat__value[data-static]')[0], yv = { y: 2011 };
    if (yr) { yr.style.minWidth = yr.getBoundingClientRect().width + 'px'; yr.textContent = '2011'; }
    if (yr) gsap.to(yv, { y: 2017, duration: 1.4, delay: 1.1, ease: 'power2.out', onUpdate: () => { yr.textContent = Math.round(yv.y); } });
  }

  /* About hero: opens on the Figma composition (Earth rising from the fold). Scroll holds the hero: the copy lifts away, the Earth rises to sit whole,
     then shrinks to the right while "Backed by Makor Group" arrives on the left. Desktop with motion only; elsewhere it is a stacked layout. */
  (function () {
    const hero = document.querySelector('.about-hero'), g = hero && hero.querySelector('.ah__globe'); if (!g || reduce || innerWidth < 1100) return;
    const text = hero.querySelector('.ah__text'), grp = hero.querySelector('.ah__group');
    document.documentElement.classList.add('ah-pre', 'ah-live');
    const hh = () => Math.round(document.querySelector('.site-header').getBoundingClientRect().height);
    const gut = () => parseFloat(getComputedStyle(text).paddingLeft) || 96;
    const h1 = text.querySelector('h1'), geo = () => { const H = hero.offsetHeight, cs = getComputedStyle(h1), top0 = Math.max(H*0.2, Math.max(40, innerHeight*0.265 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72)) + h1.offsetHeight + ((text.querySelector('.ah__sub') || {}).offsetHeight || 0) + 32 + 28), D = g.offsetWidth, s1 = Math.min(1, H*0.74/D), vw = innerWidth, g0 = gut(), BIG = vw >= 1700, D0 = Math.min(vw*0.5, H*0.98, D*1.05);   // big screens keep the laptop size; they only sit lower (top at ~19% of the hero, below)   // big screens: the laptop proportions (diameter ~ half the width / 0.9 of the height, top at ~35%)
    const rel = (el) => { let t = 0, e = el; while (e && e !== hero) { t += e.offsetTop; e = e.offsetParent; } return t; };
    const r0 = D0/2, cx0 = vw*0.69, hs = hero.querySelector('.ah__sub') || text.querySelector('.ah__copy p'), sub = text.querySelector('.ah__sub');
    const rects = [[g0 + h1.scrollWidth + 44, rel(h1) + h1.offsetHeight + 44], [g0 + (sub ? sub.scrollWidth : 0) + 44, rel(sub || h1) + (sub ? sub.offsetHeight : 0) + 44]];
    const cyFree = Math.max(...rects.map(([Rr, Bb]) => { const d = cx0 - Rr; return d >= r0 ? 0 : Bb + Math.sqrt(r0*r0 - Math.max(0, d)*Math.max(0, d)); }));
    const topFree = Math.max(H*0.08, cyFree - r0);
    return { s1, gx:(vw-D*s1)/2, gy:H*0.19, yF:H*0.19 + D*s1/2 - H/2, gd:D*s1, s0: D0/D, x0: vw*0.69 - vw/2, y0: ((BIG ? Math.max(H*0.19, topFree) : Math.min(top0, topFree + H*0.06)) + D0/2) - H/2 }; };
  const setVars = () => { const q = geo(); grp.style.setProperty('--gx', q.gx+'px'); grp.style.setProperty('--gy', q.gy+'px'); grp.style.setProperty('--gd', q.gd+'px'); };
  setVars(); ScrollTrigger.addEventListener('refresh', setVars);
  const cards = {}; grp.querySelectorAll('.entity[data-pt]').forEach((el) => { cards[el.dataset.pt] = el; });
  let held = false;
  const head = [...grp.querySelectorAll(':scope > h2, :scope > .t-lead, :scope > .glegend')], cardEls = Object.values(cards);
  gsap.set(head, { y: () => innerHeight * 1.2 }); gsap.set(cardEls, { y: () => innerHeight * 1.4 });
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.to(text,{y:()=>-hero.offsetHeight,duration:1},0)
    .fromTo(g,{x:()=>geo().x0,y:()=>geo().y0,scale:()=>geo().s0,transformOrigin:'50% 50%'},{x:0,y:()=>geo().yF,scale:()=>geo().s1,ease:'power1.inOut',duration:1},0)
    .to(head,{y:0,ease:'power2.out',duration:0.8,stagger:0.05},1.0)
    .to(cardEls,{y:0,ease:'power2.out',duration:0.9,stagger:0.12},1.05)
    .to({},{duration:1.4},2.1);   // dwell: the stopped globe with both locations stays put for a good stretch of scroll
  ScrollTrigger.create({ animation: tl, onUpdate: (self) => { if (window.aboutGlobe) window.aboutGlobe.drive(Math.min(1, self.progress / 0.55), -40); }, trigger: hero, start: () => 'top ' + hh(), end: () => '+=' + Math.round(innerHeight * 3.4), pin: true, refreshPriority: 100, scrub: 1.4, anticipatePin: 1, invalidateOnRefresh: true });
  })();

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
  // play once when a section comes into view (timed, not tied to the scroll position); scrolling back above it resets it so it can play again
  const onView = (trigger, play, reset, start, done) => ScrollTrigger.create({ trigger, start: start || 'top 92%', onEnter: (self) => { if (done && Math.abs(self.getVelocity()) > 1800) done(); else play(); }, onLeaveBack: reset });   // scrolled in fast: show the finished state instead of a half-played one
  const reveal3 = (sel) => ScrollTrigger.getAll().filter((t) => t.trigger && t.trigger.matches && t.trigger.matches(sel)).forEach((t) => t.kill());

  // 5a — OTC: a real chat, message by message
  const chatEl = $('.chat')[0], otcPanel = $('#otc')[0];
  if (PIN && chatEl && otcPanel) {
    reveal3('#otc'); gsap.set(otcPanel, { clearProps: 'all' });
    const [b1, b2, qt, b3, b4] = [...chatEl.children], fullT = [b1, b2, b3, b4].map((b) => b.textContent);
    const nums = $('.quote__price b', chatEl), dots = nums.map((n) => n.textContent), val = ['71,236.20', '71,244.00'];
    const TY = '\u2022 \u2022 \u2022';
    const render = (t) => {
      const pop = (el, p) => { el.style.opacity = p; el.style.transform = `translateY(${(1 - p) * 8}px)`; };      // a bubble arrives whole: it eases up and in
      const txt = (el, full) => { if (el.textContent !== full) { el.textContent = full; } };
      pop(b1, seg(t, 0.2, 0.7)); txt(b1, fullT[0]);
      pop(b2, seg(t, 0.9, 1.3)); if (t < 1.9) b2.textContent = TY; else txt(b2, fullT[1]);
      qt.style.opacity = seg(t, 2.5, 2.9);
      nums.forEach((n, i) => { const p = seg(t, 3.0 + i * 0.3, 3.9 + i * 0.3), k = Math.round(p * val[i].length); n.textContent = p <= 0 ? dots[i] : p >= 1 ? val[i] : val[i].slice(0, k) + '\u2022'.repeat(val[i].length - k); });
      pop(b3, seg(t, 4.8, 5.2)); txt(b3, fullT[2]);
      pop(b4, seg(t, 5.6, 6.0)); if (t < 6.6) b4.textContent = TY; else txt(b4, fullT[3]);
    };
    render(0);
    const o = { t: 0 };
    const twO = gsap.to(o, { t: 7.6, duration: 2.4, ease: 'none', paused: true, onUpdate: () => render(o.t) });
    onView(otcPanel, () => twO.play(0), () => { twO.pause(0); o.t = 0; render(0); }, null, () => twO.progress(1));
  }

  // 5b — EXTP + API side by side: the order ticket fills in while the request types out
  const row2 = $('#trade .row2')[0];
  if (PIN && row2) {
    reveal3('#extp'); reveal3('#api'); gsap.set($('.panel', row2), { clearProps: 'all' });
    const rows = $('.ticket__row', row2), big = $('.ticket .big', row2)[0], bar2 = $('.ticket .progress > i', row2)[0], pre = $('.code pre', row2)[0];
    const lines = pre ? pre.innerHTML.split('\n') : []; if (pre) pre.innerHTML = lines.map((l) => `<span class="cl" style="display:block">${l || ' '}</span>`).join('');
    const cl = pre ? $('.cl', pre) : [];
    if (bar2) gsap.set(bar2, { transformOrigin: 'left center' });
    const f = window.row2Focus;
    const renderE = (t) => { rows.forEach((r, i) => { r.style.opacity = seg(t, 0.3 + i * 1.1, 0.9 + i * 1.1); }); if (big) big.textContent = Math.round(6 * seg(t, 3.4, 5)); if (bar2) bar2.style.transform = `scaleX(${seg(t, 4.2, 7)})`; };
    const renderA = (t) => { cl.forEach((l, i) => { const p = seg(t, 0.6 + i * 1.05, 1.5 + i * 1.05); l.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`; }); };
    renderE(0); renderA(0);
    // each card plays on its own, when it reaches the middle of the screen
    const card = (el, render, end, dur) => {
      if (!el) return;
      const o = { t: 0 }, tw = gsap.to(o, { t: end, duration: dur, ease: 'none', paused: true, onUpdate: () => render(o.t) });
      onView(el, () => tw.play(0), () => { tw.pause(0); o.t = 0; render(0); }, 'center 62%', () => tw.progress(1));
    };
    card(document.querySelector('#extp'), renderE, 8.6, 2.6);
    card(document.querySelector('#api'), renderA, 8.6, 2.6);
    if (f === 'api') renderE(99); if (f === 'extp') renderA(99);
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
    if (reduce || PIN) return;
    gsap.set(img, { clipPath: 'inset(0 100% 0 0)' });
    ScrollTrigger.create({ trigger: img, start: 'top 98%',
      onEnter: () => gsap.to(img, { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power2.inOut', delay: 0.2 + [...img.closest('.mgroup').children].indexOf(img.closest('.mrow')) * 0.09, overwrite: true }),
      onLeaveBack: () => gsap.to(img, { clipPath: 'inset(0 100% 0 0)', duration: 0.5, ease: 'power2.in', overwrite: true }) });
  });
  // Markets "waking up": each row's price and 24h change roll in from a slightly-off value to the real one, with a green/red flash (row by row)
  if (!reduce && !PIN) $('.mgroup[data-group="crypto"] .mrow').forEach((row, i, all) => {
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
  // Markets (laptop/desktop): the section stays on screen while the rows wake up one after another — prices roll in, 24h flashes green/red, each sparkline draws (scrubbed)
  const mk = $('#markets')[0];
  if (PIN && mk) {
    reveal3('.mgroup[data-group="crypto"] .mrow');
    const rows = $('.mgroup[data-group="crypto"] .mrow'), tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true, timeScale: 2.2 });
    rows.forEach((row, i) => {
      const px = row.querySelector('.px'), chg = row.querySelector('.chg'), sp = row.querySelector('.spark'), chans = row.querySelector('.chans');
      const pxTxt = px.textContent, cTxt = chg.textContent, v = parseFloat(pxTxt.replace(/[$,]/g, '')), dec = (pxTxt.split('.')[1] || '').length;
      const cv = parseFloat(cTxt.replace('−', '-').replace(/[+%]/g, '')), up = cv >= 0, v0 = v * (up ? 0.965 : 1.035), o = { k: 0 };
      const paint = () => { px.textContent = '$' + (v0 + (v - v0) * o.k).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); const c = cv * o.k; chg.textContent = (c < 0 ? '−' : '+') + Math.abs(c).toFixed(2) + '%'; };
      px.dataset.v = v; gsap.set(row, { autoAlpha: 0.25, y: 0 }); gsap.set(sp, { clipPath: 'inset(0 100% 0 0)' }); gsap.set(chans, { opacity: 0 }); paint();
      const t0 = i * 0.55;
      tl.to(row, { autoAlpha: 1, duration: 0.5 }, t0).to(o, { k: 1, duration: 1.4, onUpdate: paint, ease: 'power2.out' }, t0)
        .to(chans, { opacity: 1, duration: 0.6 }, t0 + 0.4).to(sp, { clipPath: 'inset(0 0% 0 0)', duration: 1.3 }, t0 + 0.2);
    });
    tl.to({}, { duration: tl.duration() * 0.5 });                                   // beat: everything stays on screen, settled, before the page scrolls on
    tl.eventCallback('onUpdate', () => { window.__mkAnim = tl.progress() < 1; }); window.__mkAnim = true;
    onView(mk, () => tl.play(0), () => { tl.pause(0); }, null, () => tl.progress(1));
  }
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
    const base = rows.map((el) => parseFloat(el.dataset.v || el.textContent.replace(/[$,]/g, '')));
    const dec = rows.map((el) => (el.textContent.split('.')[1] || '').length);
    setInterval(() => {
      if (document.hidden) return;
      if (!rows.length || window.__mkAnim) return;
      const i = Math.floor(Math.random() * rows.length), el = rows[i];
      const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const v = base[i] * (1 + (Math.random() - 0.5) * 0.0008);             // ±0.04 %, never drifts from base
      const up = v >= (parseFloat(el.textContent.replace(/[$,]/g, '')) || v);
      el.textContent = '$' + v.toLocaleString('en-US', { minimumFractionDigits: dec[i], maximumFractionDigits: dec[i] });
      gsap.fromTo(el, { color: up ? '#3ddc97' : '#ff6b6b' }, { color: '#dae0ea', duration: 1.1, ease: 'power1.out', clearProps: 'color' });
    }, 1400);
    // RFQ countdown: 0:08 → 0:00, then a fresh 0:10 window
    const ex = $('.rfq .expires')[0];
    if (ex) { let s = 8; setInterval(() => { if (document.hidden || window.__rfqHold) return; s = s <= 0 ? 10 : s - 1; ex.textContent = `Expires in 0:${String(s).padStart(2, '0')}`; }, 1000); }
  }

  /* OTC quote widget: as the card passes through, the two prices resolve out of the dots one digit at a time (scrubbed, so it reverses). Values are illustrative placeholders, like the chat's. */
  (() => {
    const bs = $('.rfq__sides .quote__price b'); if (!bs.length || reduce) return;
    const fin = ['71,236.20', '71,244.00'], o = { p: 0 };
    const draw = () => bs.forEach((b, i) => { const t = fin[i] || fin[0], q = Math.max(0, Math.min(1, o.p * 1.25 - i * 0.25)), n = Math.round(t.length * q); b.textContent = t.slice(0, n) + '•'.repeat(Math.max(0, 7 - n)); });
    if (PIN) { window.__rfqPrice = { o, draw }; return; }          // with the pinned demo, the prices resolve inside that timeline
    gsap.to(o, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: '.rfq-card', start: 'top 70%', end: 'center 45%', scrub: 1.4 } });
  })();

  /* OTC quote widget — one receipt animation, two ways to run it: (1) scrubbed by scroll while the section is pinned (a Buy goes through and the widget stays on the settled receipt),
     (2) on click: Buy / Sell sends the order, it fills in three clips and settles T+0. Illustrative numbers only; no real trade. */
  (() => {
    const w = $('.rfq')[0]; if (!w) return;
    const sell = $('.btn--sell', w)[0], buy = $('.btn--buy', w)[0], ex = $('.expires', w)[0]; if (!sell || !buy) return;
    const fmt = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    const rc = document.createElement('div'); rc.className = 'rfq__receipt'; rc.setAttribute('aria-live', 'polite'); rc.hidden = true; w.append(rc);
    // builds the receipt for one side and returns a paused timeline (about 5.3 s long) that fades it in, fills three clips, settles, and leaves "New quote" showing
    const receipt = (side) => {
      const isBuy = side === 'Buy', px = isBuy ? 71244.00 : 71236.20, sign = isBuy ? 1 : -1;
      const fills = [[20, px - 0.5 * sign], [18, px], [12, px + 0.5 * sign]];
      const avg = fills.reduce((a, f) => a + f[0] * f[1], 0) / 50;
      rc.innerHTML = `<div class="rc__top"><span class="rc__state">Sending to the desk…</span></div>
        <div class="rc__title">${isBuy ? 'Buy' : 'Sell'} 50 BTC <i>/ USD</i></div>
        <div class="rc__bar"><i></i></div>
        <div class="rc__big"><small>Average price</small><b class="mono rc__avg">—</b></div>
        <div class="rc__line"><span>Filled <b class="mono rc__qty">0.0</b> / 50.0 BTC</span><span class="mono rc__tot">$0.00</span></div>
        <div class="rc__settle"><span class="rc__dot"></span><span class="rc__stxt">Settlement T+0 · pending</span><button type="button" class="btn btn--secondary rc__again">New quote</button></div>`;
      const q = (x) => rc.querySelector(x), st = q('.rc__state'), bar = q('.rc__bar i'), again = q('.rc__again'), dot = q('.rc__dot'), stx = q('.rc__stxt'), done = { k: 0 };
      rc.hidden = false; gsap.set(rc, { autoAlpha: 0 }); gsap.set(again, { autoAlpha: 0 });
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } }); tl.timeScale(1 / 1.15);
      // three beats: it goes out, it fills, it settles
      tl.to(rc, { autoAlpha: 1, duration: 0.4 }).to(bar, { scaleX: 0.25, duration: 0.6, ease: 'power1.out', transformOrigin: 'left' }, 0.2)
        .add(() => { st.textContent = 'Executing'; st.classList.remove('is-ok'); }, 1.0)
        .to(done, { k: 1, duration: 2.0, onUpdate: () => {
          const n = done.k * 3, c = Math.floor(n), part = n - c; let qty = 0, val = 0;
          fills.forEach((f, i) => { const m = i < c ? 1 : i === c ? part : 0; qty += f[0] * m; val += f[0] * f[1] * m; });
          q('.rc__qty').textContent = fmt(done.k >= 1 ? 50 : qty, 1); q('.rc__avg').textContent = qty ? fmt(done.k >= 1 ? avg : val / qty) : '—'; q('.rc__tot').textContent = '$' + fmt(done.k >= 1 ? avg * 50 : val);
          bar.style.transform = `scaleX(${0.25 + 0.75 * done.k})`; } }, 1.1)
        .add(() => { st.textContent = 'Filled'; st.classList.add('is-ok'); }, 3.1)
        .add(() => { stx.textContent = 'Settlement T+0 · settling'; dot.classList.remove('is-ok'); }, 3.4)
        .add(() => { stx.textContent = 'Settlement T+0 · settled'; dot.classList.add('is-ok'); }, 4.4)
        .to(again, { autoAlpha: 1, duration: 0.4 }, 4.6);
      return { tl, again };
    };

    // click: the visitor's own trade
    let busy = false, auto = null;
    const run = (side) => {
      if (busy) return; busy = true; window.__rfqHold = true; w.classList.add('is-busy');
      if (auto) { auto.kill(); auto = null; }                           // once they play, the scripted demo steps aside
      const r = receipt(side); sell.disabled = buy.disabled = true; ex.textContent = 'Executing'; r.tl.play();
      r.tl.add(() => { ex.textContent = 'Filled'; }, 3.1);
      r.again.addEventListener('click', () => { r.tl.kill(); gsap.to(rc, { autoAlpha: 0, duration: 0.3, onComplete: () => { rc.hidden = true; sell.disabled = buy.disabled = false; w.classList.remove('is-busy'); window.__rfqHold = false; busy = false; } }); });
    };
    sell.addEventListener('click', () => run('Sell')); buy.addEventListener('click', () => run('Buy'));

    // scroll: the section stays put while the widget plays one Buy by itself, in place, and stays on the settled receipt (New quote resets it)
    const card = $('.rfq-card')[0];
    if (PIN && card) {
      reveal3('.rfq-card'); gsap.set(card, { autoAlpha: 1, y: 0 });
      const r = receipt('Buy'); auto = r.tl; r.tl.paused(false);          // a child timeline must be un-paused to follow its parent's scrubbed playhead
      const main = gsap.timeline({ defaults: { ease: 'sine.inOut' }, paused: true, timeScale: 2.3 });
      if (window.__rfqPrice) main.to(window.__rfqPrice.o, { p: 1, duration: 0.9, ease: 'none', onUpdate: window.__rfqPrice.draw }, 0.1);
      main.to(buy, { scale: 0.96, filter: 'brightness(.85)', duration: 0.25, ease: 'power1.out' }, 1.2).to(buy, { scale: 1, filter: 'none', duration: 0.25 }, 1.45)
        .add(r.tl, 1.5)
        ;                                                                // ends on the settled receipt
      r.again.addEventListener('click', () => { if (busy) return; r.tl.kill(); auto = null; gsap.to(rc, { autoAlpha: 0, duration: 0.3, onComplete: () => { rc.hidden = true; } }); });
      onView(card, () => main.play(0), () => { main.pause(0); }, null, () => main.progress(1));
    }
  })();

  /* 7b — Tile grids come alive: the tiles take turns being "on" — icon and copy at full strength, a pixel bar fills along the top edge, the rest rest back.
     Colour and light only: nothing moves. Runs while the grid is on screen. */
  // "What sits behind every trade": each tile wakes up on hover (or keyboard focus / tap) — the pixel bar fills along its top edge and its status chip appears; it settles back when the pointer leaves
  const behind = $('.behind')[0];
  if (behind && !reduce) {
    const grid = $('.behind__grid', behind)[0], tiles = $('.card-tile', grid), chips = ['AGGREGATED', 'ROUTED', 'EXECUTING', 'HANDLED', 'CONNECTED', 'LIVE'];
    tiles.forEach((t, i) => {
      const c = document.createElement('span'); c.className = 'tile__chip'; c.textContent = chips[i] || ''; c.style.setProperty('--chip', ['#32E0C5', 'var(--c-blue-1)', 'var(--c-purple)', 'var(--c-blue-1)', 'var(--c-purple)', '#32E0C5'][i] || 'var(--c-main)'); t.append(c);
      if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '0');
      let tw = null;
      const on = () => { t.classList.add('is-on'); if (tw) tw.kill(); tw = gsap.to(t, { '--p': 1, duration: 1.1, ease: 'power1.inOut', overwrite: true }); };
      const off = () => { t.classList.remove('is-on'); if (tw) tw.kill(); tw = gsap.to(t, { '--p': 0, duration: 0.45, ease: 'power1.out', overwrite: true }); };
      t.addEventListener('pointerenter', on); t.addEventListener('pointerleave', off); t.addEventListener('focus', on); t.addEventListener('blur', off);
    });
  }
  if (!reduce) $('.values').forEach((grid) => {
    const tiles = $('.card-tile', grid); if (tiles.length < 2) return;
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

  /* Calm, scroll-linked reveals (no loops, no bars): things settle into place slowly as you scroll, and settle back if you scroll up */
  const calm = (trigger, groups, o = {}) => {
    const host = $(trigger)[0]; if (!host) return;
    const els = groups.flatMap((g) => $(g)); if (!els.length) return;
    if (reduce) { gsap.set(els, { autoAlpha: 1, y: 0, scale: 1 }); return; }
    groups.forEach((g) => reveal3(g));
    gsap.set(els, { autoAlpha: 0, y: o.y ?? 18, scale: o.scale ?? 1 });
    const tl = gsap.timeline({ defaults: { ease: 'sine.out' }, paused: true, timeScale: 1.9 });
    onView(host, () => tl.play(0), () => tl.pause(0), o.start || 'top 85%');
    els.forEach((e, i) => tl.to(e, { autoAlpha: 1, y: 0, scale: 1, duration: 1 }, i * (o.gap ?? 0.25)));
  };
  calm('.who', ['.who h2', '.who__item--l2', '.who__item--r2', '.who__item--l1', '.who__item--r1', '.who__item--l3', '.who__item--r3'], { y: 0, scale: 0.97, start: 'top 90%', end: 'center 55%', gap: 0.35 });
  // the two columns drift past each other in opposite directions as the section goes by (whole columns, so the blocks never collide)
  if (!reduce && innerWidth >= 900) [['.who__col--l', 22, -22], ['.who__col--r', -22, 22]].forEach(([c, a, b]) => gsap.fromTo(c, { y: a }, { y: b, ease: 'none', scrollTrigger: { trigger: '.who', start: 'top bottom', end: 'bottom top', scrub: 1.4 } }));
  calm('.trust', ['.trust .card-tile'], { y: 14, start: 'top 92%', end: 'top 55%', gap: 0.3 });
  calm('.contact', ['.contact__copy h2', '.contact__copy p', '.contact-card'], { y: 14, start: 'top 90%', end: 'top 45%', gap: 0.3 });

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

  /* Back to top: appears after about a screen and a half of scrolling, hides again near the top. */
  (function () {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'totop'; b.setAttribute('aria-label', 'Back to top');
    b.innerHTML = '<svg width="24" height="24" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>';
    document.body.appendChild(b);
    const upd = () => b.classList.toggle('is-on', scrollY > innerHeight * 1.5);
    addEventListener('scroll', upd, { passive: true }); upd();
    b.addEventListener('click', () => { if (lenis) { const bg = window.bg; if (bg) bg.visible = false; const wake = () => { if (bg && bg._loop && !bg.visible) { bg.visible = true; bg._loop(); } }; const dur = Math.min(1.0, Math.max(0.6, 0.4 + scrollY / 14000)); lenis.scrollTo(0, { duration: dur, onComplete: wake, easing: (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }); setTimeout(wake, dur * 1000 + 400); } else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); b.blur(); });
  })();

  addEventListener('load', () => ScrollTrigger.refresh());
  } catch (err) {
    /* Safety net: if anything above throws on someone's machine, drop every animation and pin so the page stays a plain, readable layout (no half-built pins, nothing hidden). */
    try { console.error('[enigma] motion failed, showing the static page', err); } catch (e) { /* ignore */ }
    try { ScrollTrigger.getAll().forEach((t) => t.kill(true)); } catch (e) { /* ignore */ }
    try { gsap.killTweensOf('*'); document.querySelectorAll('*').forEach((el) => { if (el._gsap) gsap.set(el, { clearProps: 'all' }); }); } catch (e) { /* ignore */ }
    try { document.querySelectorAll('[style]').forEach((el) => { ['opacity', 'visibility', 'transform', 'clip-path', 'filter', 'translate', 'scale'].forEach((k) => el.style.removeProperty(k)); }); } catch (e) { /* ignore */ }
    try { if (window.__lenis) window.__lenis.destroy(); } catch (e) { /* ignore */ }
    document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling');
    document.documentElement.classList.add('no-motion');
    try { if (window.bg) window.bg.visible = true; } catch (e) { /* ignore */ }
  }
})();
