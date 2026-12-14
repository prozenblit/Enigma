/* Line sidebar: cursor-proximity effect (after React Bits "Line Sidebar") + current-section tracking. Links scroll via motion.js. */
(() => {
  const sb = document.querySelector('.sidebar'); if (!sb) return;
  const lis = [...sb.querySelectorAll('li')], tgt = lis.map(() => 0), cur = lis.map(() => 0);
  let raf = 0, last = 0, active = 0;
  const frame = (now) => {
    const k = 1 - Math.exp(-Math.min((now - last) / 1000, 0.05) / 0.1); last = now; let moving = false;
    lis.forEach((li, i) => { const t = Math.max(tgt[i], 0), n = cur[i] + (t - cur[i]) * k, done = Math.abs(t - n) < 0.0015; cur[i] = done ? t : n; li.style.setProperty('--effect', cur[i].toFixed(4)); if (!done) moving = true; });
    raf = moving ? requestAnimationFrame(frame) : 0;
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  sb.addEventListener('pointermove', (e) => { lis.forEach((li, i) => { const r = li.getBoundingClientRect(), p = Math.max(0, 1 - Math.abs(e.clientY - (r.top + r.height / 2)) / 110); tgt[i] = p * p * (3 - 2 * p); }); kick(); });
  sb.addEventListener('pointerleave', () => { tgt.fill(0); kick(); });
  const ids = lis.map((li) => li.dataset.id), els = ids.map((id) => (id === 'top' ? null : document.getElementById(id)));
  const upd = () => { let c = 0; const y = innerHeight * 0.4; els.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= y) c = i; }); if (c !== active || !raf) { active = c; lis.forEach((li, i) => li.classList.toggle('on', i === c)); } };
  addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd();
})();
