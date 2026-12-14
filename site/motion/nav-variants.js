/* Navigation prototypes — a switcher (bottom-centre) to compare header ideas on the live page. Temporary: delete once one is chosen. */
(() => {
  const SECTIONS = [['top', 'Overview'], ['trade', 'Trade'], ['rfq', 'Request a quote'], ['markets', 'Markets'], ['security', 'Infrastructure'], ['clients', 'Clients'], ['team', 'Team'], ['contact', 'Contact']];
  const hdr = document.querySelector('.site-header'), row = hdr.querySelector('.container');
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  const go = (id) => { if (id === 'top') return scrollTo({ top: 0, behavior: 'smooth' }); const t = document.getElementById(id); if (t) scrollTo({ top: t.getBoundingClientRect().top + scrollY - 72, behavior: 'smooth' }); };

  // 1 — grouped nav with a Trade dropdown
  const dd = (id, label, items) => `<div class="nv1__grp"><button type="button" class="nv1__btn" aria-haspopup="true">${label} <i class="nv-caret"></i></button><div class="nv1__dd" role="menu">${items.map(([h, b, d]) => `<a href="#${h}" data-go="${h}"><b>${b}</b><span>${d}</span></a>`).join('')}</div></div>`;
  const n1 = el(`<nav class="nv nv1" aria-label="Main">
    ${dd('trade', 'Trade', [['otc', 'OTC desk', 'Block trades, quoted for full size'], ['extp', 'EXTP', 'Enigma X Trading Pro'], ['api', 'API', 'Programmatic access to liquidity'], ['rfq', 'Request a quote', 'See how a quote works']])}
    <a href="#markets" data-go="markets">Markets</a>
    ${dd('why', 'Why Enigma', [['security', 'Infrastructure', 'What sits behind every trade'], ['clients', 'Clients', 'Who we work with'], ['team', 'Team', 'Run by a team from traditional markets']])}
    <a href="about.html">About us</a></nav>`);
  // 2 — rail
  const rail = el(`<nav class="nv-rail" aria-label="Sections">${SECTIONS.map(([id, l]) => `<a href="#${id}" data-go="${id}" data-id="${id}"><i></i><span>${l}</span></a>`).join('')}</nav>`);
  const n2 = el(`<nav class="nv nv2" aria-label="Main"><a href="about.html">About us</a></nav>`);
  // 7 — "Line Sidebar" (React Bits idea): vanilla port, cursor-proximity shift + highlight
  const LS_ITEMS = SECTIONS.map(([id, l]) => [id, l]);
  const ls = el(`<nav class="nv-ls" aria-label="Sections"><ul>${LS_ITEMS.map(([id, l], i) => `<li data-id="${id}"><a href="#${id}" data-go="${id}"><i class="nv-ls__m"></i><span class="nv-ls__l"><em>0${i + 1}</em>${l}</span></a></li>`).join('')}<li class="nv-ls__about"><a href="about.html"><i class="nv-ls__m"></i><span class="nv-ls__l"><em>→</em>About us</span></a></li></ul></nav>`);
  // 3 — section name pill + index
  const n3 = el(`<div class="nv nv3"><button type="button" class="nv3__pill"><b class="nv3__no">01</b><span class="nv3__name">Overview</span><i class="nv-caret"></i></button>
    <div class="nv3__idx">${SECTIONS.map(([id, l], i) => `<a href="#${id}" data-go="${id}" data-id="${id}"><b>0${i + 1}</b>${l}</a>`).join('')}<a href="about.html"><b>→</b>About us</a></div></div>`);
  // 4 — menu button + overlay
  const n4 = el(`<button type="button" class="nv nv4 btn btn--secondary">Menu</button>`);
  const ov = el(`<div class="nv-ov" aria-hidden="true"><button type="button" class="nv-ov__x">Close ✕</button><nav>${SECTIONS.map(([id, l], i) => `<a href="#${id}" data-go="${id}"><b>0${i + 1}</b>${l}</a>`).join('')}<a href="about.html"><b>07</b>About us</a></nav></div>`);
  // 5 — two-level
  const n5 = el(`<nav class="nv nv5" aria-label="Main"><a href="#top" data-go="top">Home</a><a href="about.html">About us</a></nav>`);
  const sub = el(`<nav class="nv-sub" aria-label="Sections">${SECTIONS.slice(1).map(([id, l]) => `<a href="#${id}" data-go="${id}" data-id="${id}">${l}</a>`).join('')}</nav>`);

  const btn = row.querySelector('.btn');
  [n1, n2, n3, n4, n5].forEach((n) => row.insertBefore(n, btn));
  document.body.append(rail, ov, sub, ls);

  // switcher
  const OPTS = [['0', 'Current'], ['1', '1 · Group'], ['2', '2 · Rail'], ['3', '3 · Section name'], ['4', '4 · Menu'], ['5', '5 · Two levels'], ['6', '1 + 2 (my pick)'], ['7', '7 · Line sidebar'], ['8', 'A · Pixel progress']];
  const sw = el(`<div class="nv-sw" role="group" aria-label="Navigation prototypes"><span>Nav</span>${OPTS.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div>`);
  document.body.append(sw);
  const set = (v) => { document.body.dataset.nav = v; sw.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === v)); ov.classList.remove('open'); n3.classList.remove('open'); };
  sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b.dataset.v); });
  set('0');

  // behaviour
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-go]');
    if (a) { e.preventDefault(); go(a.dataset.go); ov.classList.remove('open'); n3.classList.remove('open'); document.querySelector('.nv1__grp')?.classList.remove('open'); return; }
    if (e.target.closest('.nv4')) ov.classList.add('open');
    if (e.target.closest('.nv-ov__x')) ov.classList.remove('open');
    if (e.target.closest('.nv3__pill')) n3.classList.toggle('open'); else if (!e.target.closest('.nv3')) n3.classList.remove('open');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ov.classList.remove('open'); n3.classList.remove('open'); } });

  // line-sidebar proximity loop (falloff 'smooth', radius 110px, ease ~100ms)
  const lis = [...ls.querySelectorAll('li')], tgt = lis.map(() => 0), cur = lis.map(() => 0); let raf = 0, last = 0, activeI = 0;
  const frame = (now) => {
    const k = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) / 0.1); last = now; let moving = false;
    lis.forEach((li, i) => { const t = Math.max(tgt[i], activeI === i ? 1 : 0), n = cur[i] + (t - cur[i]) * k, done = Math.abs(t - n) < 0.0015; cur[i] = done ? t : n; li.style.setProperty('--effect', cur[i].toFixed(4)); if (!done) moving = true; });
    raf = moving ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  ls.addEventListener('pointermove', (e) => { lis.forEach((li, i) => { const r = li.getBoundingClientRect(), d = Math.abs(e.clientY - (r.top + r.height / 2)), p = Math.max(0, 1 - d / 110); tgt[i] = p * p * (3 - 2 * p); }); kick(); });
  ls.addEventListener('pointerleave', () => { tgt.fill(0); kick(); });

  // current section
  const els = SECTIONS.map(([id]) => id === 'top' ? null : document.getElementById(id));
  const upd = () => {
    let cur = 0; const y = innerHeight * 0.4;
    els.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= y) cur = i; });
    const id = SECTIONS[cur][0];
    activeI = cur; kick();
    document.querySelectorAll('.nv-rail a, .nv-sub a, .nv3__idx a').forEach((a) => a.classList.toggle('on', a.dataset.id === id));
    n3.querySelector('.nv3__no').textContent = '0' + (cur + 1); n3.querySelector('.nv3__name').textContent = SECTIONS[cur][1];
    sub.style.top = Math.max(0, hdr.getBoundingClientRect().bottom) + 'px';
    document.body.classList.toggle('nv-past-hero', scrollY > innerHeight * 0.6);
  };
  addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); addEventListener('resize', upd); upd();
})();
