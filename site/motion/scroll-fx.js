/* Scroll-effect prototype (temporary): pixel titles — section headings assemble from 4px squares, then turn into the real text.
   Behind the FX switch (bottom centre); the choice is kept in localStorage and the page reloads. Needs gsap + ScrollTrigger. */
(() => {
  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const KEY = 'enigma-fx', PITCH = 6, SQ = 4;
  let on = []; try { on = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  const has = (k) => on.includes(k);

  const bar = document.createElement('div'); bar.className = 'fx-switch'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Scroll effects (prototype)');
  bar.innerHTML = `<span class="fx-switch__label">Scroll FX</span><button type="button" data-k="titles" aria-pressed="${has('titles')}">Pixel titles</button>`;
  bar.addEventListener('click', (e) => {
    if (!e.target.closest('button')) return;
    localStorage.setItem(KEY, JSON.stringify(has('titles') ? [] : ['titles'])); location.reload();
  });
  document.body.append(bar);
  if (!has('titles')) return;

  const cyan = getComputedStyle(document.documentElement).getPropertyValue('--c-main').trim() || '#12e0e9';
  const SEL = '.section-head h2, .behind__title, .who h2, .contact__copy h2';

  function pixelise(el) {
    const cs = getComputedStyle(el), txt = el.textContent.trim(); if (!txt) return;
    const color = cs.color;
    // lay the words out where the browser put them, rasterise, and keep one 4px square per grid cell that the glyphs cover
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), words = [];
    for (let n; (n = walker.nextNode());) {
      const re = /\S+/g; let m;
      while ((m = re.exec(n.nodeValue))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); if (b.width) words.push([m[0], b]); }
    }
    const rect = el.getBoundingClientRect(), ox = Math.floor((rect.left + scrollX) / PITCH) * PITCH, oy = Math.floor((rect.top + scrollY - 8) / PITCH) * PITCH;
    const W = Math.ceil(rect.width + 24), H = Math.ceil(rect.height + 24);
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const g = off.getContext('2d', { willReadFrequently: true });
    g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; g.fillStyle = '#fff'; g.textBaseline = 'middle';
    const up = cs.textTransform === 'uppercase';
    words.forEach(([w, b]) => g.fillText(up ? w.toUpperCase() : w, b.left + scrollX - ox, b.top + scrollY - oy + b.height / 2 + 1));
    const d = g.getImageData(0, 0, W, H).data, cells = [];
    for (let cy = 0; cy < H / PITCH; cy++) for (let cx = 0; cx < W / PITCH; cx++) {
      let a = 0; for (let y = 1; y < 5; y++) for (let x = 1; x < 5; x++) a += d[(((cy * PITCH + y) * W) + cx * PITCH + x) * 4 + 3];
      if (a / 16 > 70) cells.push({ x: cx * PITCH + 1, y: cy * PITCH + 1, t: Math.random() * 0.75 + (cx / (W / PITCH)) * 0.25 });
    }
    const cv = document.createElement('canvas'), dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr; cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { position: 'absolute', left: ox - (rect.left + scrollX) + 'px', top: oy - (rect.top + scrollY) + 'px', width: W + 'px', height: H + 'px', pointerEvents: 'none' });
    if (cs.position === 'static') el.style.position = 'relative';
    el.append(cv); const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const st = { p: 0 };
    const draw = () => {
      c.clearRect(0, 0, W, H);
      for (const q of cells) {
        const k = (st.p - q.t * 0.7) / 0.3;                      // each square lights at its own moment, then settles to the text colour
        if (k <= 0) continue;
        c.fillStyle = k < 1 ? cyan : color; c.globalAlpha = Math.min(1, k); c.fillRect(q.x, q.y, SQ, SQ);
      }
      c.globalAlpha = 1;
    };
    const reset = () => { gsap.killTweensOf([st, el]); st.p = 0; el.style.color = 'transparent'; cv.style.opacity = 1; draw(); };
    reset();
    ScrollTrigger.create({ trigger: el, start: 'top 88%',
      onEnter: () => { reset(); gsap.to(st, { p: 1, duration: 1.1, ease: 'none', onUpdate: draw });
        gsap.to(el, { color, duration: 0.5, delay: 0.95, ease: 'power1.inOut', clearProps: 'color' }); gsap.to(cv, { opacity: 0, duration: 0.5, delay: 1.0 }); },
      onLeaveBack: reset });
  }
  const run = () => document.querySelectorAll(SEL).forEach(pixelise);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { run(); ScrollTrigger.refresh(); }, 300));
})();
