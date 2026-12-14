/* Scroll-effect prototypes (temporary): 1 background morph · 2 pinned "three ways" scene · 4 trade checks.
   Each is switched on from the FX bar (bottom centre); the choice is kept in localStorage and the page reloads, so
   an effect is either fully built or not there at all. Needs gsap + ScrollTrigger (loaded before this file). */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const KEY = 'enigma-fx', $ = (s, r = document) => r.querySelector(s);
  let on = []; try { on = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const has = (k) => on.includes(k), wide = matchMedia('(min-width: 1025px)').matches;
  const hh = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;

  /* switch ---------------------------------------------------------------- */
  const OPTS = [['morph', '1 · Background morph'], ['steps', '2 · Pinned steps'], ['checks', '4 · Trade checks']];
  const bar = document.createElement('div'); bar.className = 'fx-switch'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Scroll effects (prototype)');
  bar.innerHTML = '<span class="fx-switch__label">Scroll FX</span>' + OPTS.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${has(k)}">${t}</button>`).join('') + '<button type="button" data-k="none">Off</button>';
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, next = k === 'none' ? [] : has(k) ? on.filter((x) => x !== k) : [...on, k];
    localStorage.setItem(KEY, JSON.stringify(next)); location.reload();
  });
  document.body.append(bar);
  on.forEach((k) => document.body.classList.add('fxon-' + k));

  /* 1 — background silhouette morphs per section ------------------------------ */
  function morph() {
    Promise.all([import('../bg/shapes.js'), import('../bg/cube-path.js')]).then(([S, C]) => {
      const bg = window.bg, base = C.CUBE; if (!bg || !bg.cubeOrigin) return;
      const trade = $('#trade'); let cur = 'cube';
      const SHAPES = { cube: [base, 0], columns: [S.COLUMNS, 1], candles: [S.CANDLES, 0], shield: [S.SHIELD, 0], grid: [S.GRID, 0] };
      const go = (name) => {
        if (cur === name) return; cur = name;
        gsap.killTweensOf(bg);
        gsap.to(bg, { morph: 0, duration: 0.35, ease: 'power2.in', onUpdate: () => bg.reduced && bg.render(), onComplete: () => {
          bg.setShape(...SHAPES[name]);
          gsap.to(bg, { morph: 1, duration: 0.8, ease: 'power2.out', onUpdate: () => bg.reduced && bg.render() });
        } });
      };
      // position: the silhouette glides from the hero to a fixed spot on the right, and dims
      const place = () => {
        const o = bg.cubeOrigin, sh = bg.o.shape || base, k = 1 - bg.o.parallax, yt = Math.max(hh() + 30, (innerHeight - sh.h * o.scale) / 2 + 40);
        const s0 = Math.max(240, trade.offsetTop - innerHeight * 0.5), sc = scrollY, e = Math.min(1, Math.max(0, sc / s0)), ease = e * e * (3 - 2 * e);
        const hold = yt - o.y + k * Math.max(sc, s0);
        bg.setShapeOffset(0, sc < s0 ? (yt - o.y + k * s0) * ease : hold - 0);
        bg.level = 1 - 0.5 * ease;
      };
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: place, onRefresh: place });
      const zone = (sel, name, back = 'cube') => { const el = $(sel); if (el) ScrollTrigger.create({ trigger: el, start: 'top 60%', end: 'bottom 60%', onEnter: () => go(name), onEnterBack: () => go(name) }); };
      zone('#trade', 'columns'); zone('#markets', 'candles'); zone('#security', 'shield'); zone('#team', 'grid');
      ScrollTrigger.create({ trigger: trade, start: 'top 60%', onLeaveBack: () => go('cube') });
      addEventListener('load', place);
    });
  }

  /* 2 — "Three ways to trade" as one pinned scene ----------------------------- */
  function steps() {
    const otc = $('#otc'), extp = $('#extp'), api = $('#api'); if (!otc || !extp || !api) return;
    const panels = [otc, extp, api], names = ['OTC desk', 'EXTP', 'API'], cols = ['var(--c-purple)', 'var(--c-blue-2)', 'var(--c-blue-1)'];
    ScrollTrigger.getAll().filter((t) => panels.includes(t.trigger)).forEach((t) => t.kill());       // drop their one-off reveals
    gsap.set(panels, { clearProps: 'all' });
    const stage = document.createElement('div'); stage.className = 'fx-stage';
    const row = extp.parentElement; const holder = document.createElement('div'); otc.before(holder); holder.append(stage); stage.append(otc, extp, api);   // plain block parent so the pin spacer can add its scroll distance if (row.classList.contains('row2')) row.remove();
    const ind = document.createElement('div'); ind.className = 'fx-steps';
    ind.innerHTML = names.map((n, i) => `<button type="button" style="--ch:${cols[i]}"><b>0${i + 1}</b> ${n}</button>`).join('');
    stage.prepend(ind); const btns = [...ind.children];
    gsap.set([extp, api], { autoAlpha: 0, y: 24 });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: () => `top ${hh() + 16}`, end: '+=1500', pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.to({}, { duration: 0.6 })
      .to(otc, { autoAlpha: 0, y: -24, duration: 0.4 }, '>').to(extp, { autoAlpha: 1, y: 0, duration: 0.4 }, '<+0.15')
      .to({}, { duration: 0.6 })
      .to(extp, { autoAlpha: 0, y: -24, duration: 0.4 }, '>').to(api, { autoAlpha: 1, y: 0, duration: 0.4 }, '<+0.15')
      .to({}, { duration: 0.6 });
    const T = tl.duration(), mark = [0, 1.55 / T, 2.75 / T];
    const st = tl.scrollTrigger, setOn = (i) => btns.forEach((b, k) => b.classList.toggle('on', k === i));
    tl.eventCallback('onUpdate', () => { const p = tl.progress(); setOn(p < 0.4 ? 0 : p < 0.72 ? 1 : 2); }); setOn(0);
    btns.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: st.start + (st.end - st.start) * ([0.1, 0.55, 0.95][i]), behavior: 'smooth' })));
  }

  /* 4 — trade checks tick through as you scroll -------------------------------- */
  function checks() {
    const sec = $('#security'), first = sec && sec.firstElementChild; if (!first) return;
    const rows = [['Counterparty verified', 'KYC'], ['Sanctions and AML screening', 'CLEAR'], ['Limits and credit checked', 'OK'], ['Best price routed', 'FILLED'], ['Settlement instructed', 'SENT'], ['Trade settled', 'DONE']];
    const wrap = document.createElement('div'); wrap.className = 'container';
    wrap.innerHTML = `<div class="fx-checks"><div class="fx-checks__copy"><h2 class="t-h2 trim">Every trade is checked before it settles</h2><p class="t-lead">Identity, screening, limits, price and settlement. In that order, every time.</p><div class="fx-checks__count"><b>0</b> / ${rows.length} checks passed</div></div><ol>${rows.map(([t, s], i) => `<li class="${i === rows.length - 1 ? 'final' : ''}"><i></i><span>${t}</span><em>${s}</em></li>`).join('')}</ol></div>`;
    first.before(wrap);
    const lis = [...wrap.querySelectorAll('li')], cnt = wrap.querySelector('.fx-checks__count b'), card = wrap.firstElementChild;
    ScrollTrigger.create({ trigger: card, start: () => `top ${hh() + 40}`, end: '+=900', pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { const n = Math.min(rows.length, Math.floor(s.progress * (rows.length + 0.6))); lis.forEach((li, i) => li.classList.toggle('done', i < n)); cnt.textContent = n; } });
  }

  if (has('morph') && wide) morph();
  if (has('steps') && wide) steps();
  if (has('checks') && wide) checks();
  addEventListener('load', () => ScrollTrigger.refresh());
})();
