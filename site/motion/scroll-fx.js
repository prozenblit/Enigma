/* Scroll-effect prototypes (temporary), each behind its own toggle in the FX bar (bottom centre):
   1 Cube assembles · 2 Hero scroll-out · 3 Scroll-driven quote widget.
   The choice is kept in localStorage and the page reloads, so an effect is either fully built or not there. Needs gsap + ScrollTrigger. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const KEY = 'enigma-fx', $ = (s, r = document) => r.querySelector(s);
  let on = []; try { on = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const has = (k) => on.includes(k), wide = matchMedia('(min-width: 1025px)').matches;
  const hh = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;

  const OPTS = [['assemble', '1 · Cube assembles'], ['scrollout', '2 · Hero scroll-out'], ['quote', '3 · Quote widget']];
  const bar = document.createElement('div'); bar.className = 'fx-switch'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Scroll effects (prototype)');
  bar.innerHTML = '<span class="fx-switch__label">Scroll FX</span>' + OPTS.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${has(k)}">${t}</button>`).join('') + '<button type="button" data-k="none">Off</button>';
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, next = k === 'none' ? [] : has(k) ? on.filter((x) => x !== k) : [...on, k];
    localStorage.setItem(KEY, JSON.stringify(next)); location.reload();
  });
  document.body.append(bar);
  on.forEach((k) => document.body.classList.add('fxon-' + k));
  const onBg = (fn) => { const t = () => { if (window.bg && window.bg.cubeOrigin) fn(window.bg); else setTimeout(t, 100); }; t(); };

  /* 1 — the cube breaks into its squares and re-forms as a new shape beside each section heading (bright, in clear space) */
  function assemble() {
    onBg((bg) => Promise.all([import('../bg/shapes.js'), import('../bg/cube-path.js')]).then(([S, C]) => {
      const SC = 0.3;
      const Z = [   // [trigger, shape, tint, anchor element, side, dx]
        ['#trade', S.COLUMNS, 1, '#trade .section-head', 'right', 0],
        ['#markets', S.CANDLES, 0, '#markets .markets__head', 'right', 380],
        ['#security', S.SHIELD, 0, '.behind__title', 'left', 0],
        ['#team', S.GRID, 0, '#team .section-head', 'right', 0]];
      let cur = null, anchor = null;
      const apply = () => {
        if (!cur) { bg.setShapeOffset(0, 0); return; }
        const r = anchor.el.getBoundingClientRect(), docY = r.top + scrollY + r.height / 2 - (cur.shape.h * SC) / 2;
        bg.setShapeOffset(0, docY - bg.o.parallax * scrollY);
      };
      const build = (z) => {
        const el = $(z[3]); if (!el) return; const r = el.getBoundingClientRect(), W = cur.shape.w * SC, cr = $('.container').getBoundingClientRect();
        const x = z[4] === 'left' ? r.left + scrollX - W - 24 : cr.right + scrollX - W - z[5];
        anchor = { el }; bg.setShape(cur.shape, cur.tint, { x, scale: SC }); apply();
      };
      const to = (z) => {
        const key = z ? z[0] : 'hero'; if (cur && cur.key === key) return; if (!cur && !z) return;
        gsap.killTweensOf(bg, 'morph');
        gsap.to(bg, { morph: 0, duration: 0.4, ease: 'power2.in', onComplete: () => {
          if (z) { cur = { key, shape: z[1], tint: z[2] }; build(z); } else { cur = null; anchor = null; bg.setShape(C.CUBE, 0); bg.setShapeOffset(0, 0); }
          gsap.to(bg, { morph: 1, duration: 0.9, ease: 'power2.out' }); } });
      };
      Z.forEach((z) => { const el = $(z[0]); if (el) ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onEnter: () => to(z), onEnterBack: () => to(z) }); });
      ScrollTrigger.create({ trigger: '#trade', start: 'top 55%', onLeaveBack: () => to(null) });
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: apply });
      let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (cur) { const z = Z.find((q) => q[0] === cur.key); z && build(z); } }, 300); });
    }));
  }

  /* 2 — leaving the hero, the cube dissolves into its pixels and drifts away, scrubbed by scroll */
  function scrollout() {
    onBg((bg) => {
      const hold = has('assemble');
      gsap.to(bg, { fade: 0, ease: 'none', scrollTrigger: { start: 0, end: () => innerHeight * 0.75, scrub: 0.4 } });
      if (!hold) ScrollTrigger.create({ start: 0, end: () => innerHeight * 0.75, scrub: true, onUpdate: (s) => bg.setShapeOffset(60 * s.progress, 50 * s.progress) });
    });
  }

  /* 3 — the "Request for quote" card plays itself as you scroll: prices appear, timer runs down, Buy lights, Done */
  function quote() {
    const card = $('.rfq'); if (!card) return;
    const ex = $('.expires', card), nums = [...card.querySelectorAll('.quote__price b')], buy = $('.btn--buy', card), sell = $('.btn--sell', card);
    const clone = ex.cloneNode(true); ex.replaceWith(clone);                                   // the page's own countdown keeps writing to the detached copy
    const done = document.createElement('p'); done.className = 'rfq__done'; done.textContent = 'Done. Confirmation sent.'; card.append(done);
    const dots = nums.map((n) => n.textContent), val = ['71,236.20', '71,244.00'], o = { p: 0 };
    const render = () => {
      const p = o.p;
      nums.forEach((n, i) => { const t = (p - 0.08 - i * 0.08) / 0.2, L = val[i].length, k = Math.floor(Math.min(1, t) * L); n.textContent = t <= 0 ? dots[i] : t >= 1 ? val[i] : val[i].slice(0, k) + '•'.repeat(L - k); });
      const s = Math.max(0, Math.round(10 - Math.max(0, p - 0.3) / 0.45 * 10)); clone.textContent = `Expires in 0:${String(s).padStart(2, '0')}`;
      buy.classList.toggle('is-hot', p > 0.78 && p < 0.9); sell.style.opacity = p > 0.78 ? 0.5 : '';
      const d = Math.min(1, Math.max(0, (p - 0.88) / 0.1)); done.style.opacity = d;
    };
    render();
    gsap.to(o, { p: 1, ease: 'none', onUpdate: render, scrollTrigger: { trigger: '.rfq-card', start: () => `top ${Math.max(hh() + 60, innerHeight * 0.7)}`, end: () => `top ${hh() + 20}`, scrub: 0.5, invalidateOnRefresh: true } });
  }

  if (wide) { if (has('assemble')) assemble(); if (has('scrollout')) scrollout(); }
  if (has('quote')) quote();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
