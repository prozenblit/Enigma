/* Big-card hover variants (review tool). Variant lives in <html class="hv-N">, remembered in localStorage. */
(() => {
  const cards = [...document.querySelectorAll('.panel, .rfq-card')];
  if (!cards.length) return;
  const root = document.documentElement, KEY = 'enigma-hv2';
  const set = (n) => { root.className = root.className.replace(/\bhv-\d\b/g, '').trim(); if (n) root.classList.add('hv-' + n); try { localStorage.setItem(KEY, n || ''); } catch (e) {} sw.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.n || '') === String(n || '')))); };

  // 5 — pixel push canvas (2D): 10px pitch, 6px squares, pushed along the pointer's travel, springy return
  const PITCH = 10, SQ = 6, R = 150, PUSH = 9, DECAY = 0.94;
  const mk = (card, layer) => {
    const cv = document.createElement('canvas'); layer.appendChild(cv); const ctx = cv.getContext('2d');
    let w = 0, h = 0, cols = 0, rows = 0, ox, oy, raf = 0, px = -999, py = -999, active = false, dpr = 1;
    const size = () => { const r = card.getBoundingClientRect(); w = r.width; h = r.height; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; cols = Math.ceil(w / PITCH); rows = Math.ceil(h / PITCH); ox = new Float32Array(cols * rows); oy = new Float32Array(cols * rows); };
    const col = () => getComputedStyle(card).getPropertyValue('--ch').trim() || '#12e0e9';
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.fillStyle = col(); let moving = false;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i, x = i * PITCH + 2, y = j * PITCH + 2;
        ox[k] *= DECAY; oy[k] *= DECAY; if (Math.abs(ox[k]) > 0.05 || Math.abs(oy[k]) > 0.05) moving = true; else { ox[k] = 0; oy[k] = 0; }
        const d = Math.hypot(x + 3 - px, y + 3 - py), a = active ? Math.max(0, 1 - d / 240) * 0.3 : 0, mv = Math.min(1, Math.hypot(ox[k], oy[k]) / 4) * 0.35;
        const al = Math.max(a, mv); if (al < 0.02) continue;
        ctx.globalAlpha = al; ctx.fillRect(x + ox[k], y + oy[k], SQ, SQ);
      }
      raf = (active || moving) ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    card.addEventListener('pointerenter', () => { size(); active = true; kick(); });
    card.addEventListener('pointerleave', () => { active = false; kick(); });
    card.addEventListener('pointermove', (e) => {
      if (!root.classList.contains('hv-5')) return;
      const r = card.getBoundingClientRect(), nx = e.clientX - r.left, ny = e.clientY - r.top, vx = nx - px, vy = ny - py, sp = Math.hypot(vx, vy);
      if (px > -900 && sp > 1) {
        const ux = vx / sp, uy = vy / sp, amp = Math.min(1, sp / 12);
        for (let j = Math.max(0, ((ny - R) / PITCH) | 0); j < Math.min(rows, ((ny + R) / PITCH) + 1); j++) for (let i = Math.max(0, ((nx - R) / PITCH) | 0); i < Math.min(cols, ((nx + R) / PITCH) + 1); i++) {
          const dx = Math.abs(i * PITCH + 5 - nx), dy = Math.abs(j * PITCH + 5 - ny), f = Math.max(0, 1 - Math.max(dx, dy) / R);   // square falloff
          if (f > 0) { const k = j * cols + i, rnd = 0.6 + ((i * 7 + j * 13) % 10) / 12; ox[k] += ux * PUSH * f * amp * rnd; oy[k] += uy * PUSH * f * amp * rnd; }
        }
      }
      px = nx; py = ny; kick();
    });
    card.addEventListener('pointerleave', () => { px = -999; py = -999; });
  };

  cards.forEach((c) => {
    c.classList.add('hv-card'); const layer = document.createElement('i'); layer.className = 'hv-layer'; layer.setAttribute('aria-hidden', 'true'); c.prepend(layer);
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      c.style.setProperty('--dx', ((x / r.width) * 2 - 1).toFixed(3)); c.style.setProperty('--dy', ((y / r.height) * 2 - 1).toFixed(3));
    }, { passive: true });
    mk(c, layer);
  });

  const sw = document.createElement('div'); sw.className = 'hv-switch';
  sw.innerHTML = '<b>Card hover</b>' + [1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" aria-pressed="false" title="Variant ${n}">${n}</button>`).join('') + '<button data-n="" aria-pressed="false" title="Off">off</button>';
  document.body.appendChild(sw);
  sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b.dataset.n ? +b.dataset.n : 0); });
  let saved = 5; try { const v = localStorage.getItem(KEY); if (v !== null) saved = v === '' ? 0 : +v; } catch (e) {}
  set(saved);
})();
