// Pixel Earth for the About page: an orthographic globe drawn as a 6px dot matrix on the same grid language as the home background.
// Land comes from a 180x90 bitmap (Natural Earth 110m, 2 degrees per cell). Enigma (cyan) and Makor Group (amber) locations are lit; the globe turns slowly.
const MASK_B64 = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AP+AAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAABgAAAAAAAAAAAABf8f///wAA8AAAAAB0AAAAAAAAAABgAD4f///wAAAAAAEAAOAAAAAAAAAAAMivwAf//wAAAAADAAP/wAGAAAAAAAD8m34AP//gAAAAAMBD///8DAAAADwAAfw3/gH//gAAA4AMDf//////gAf///////////////z4NgDf//////wcP///////////////gANAAgAAAAAAAAB///////////////9////////////+AP/////wg4B4AAAH9////////////+Af/////gHgA4AAAP5///////////PwAHgP///gH0AAAAAH4//////////CMAABQB///8D+AAAAGCx/////////8A8AAAAA////H/gAAAKCD/////////wA4AAAAAP///n/wAAAbP///////////AwAAAAAP/////wAAADf//////////9AAAAAAAH////4YAAAB///////////9AAAAAAAD////8AAAAB///////////5AAAAAAAD////+AAAAB/f4fP//////wAAAAAAAD////gAAAAPxvwPP//////DAAAAAAAD////AAAAAfgT//n/////+CAAAAAAAD///+AAAAAfADf/n////+MCAAAAAAAB///8AAAAAOWBP/3/////mMAAAAAAAA///8AAAAAH+AA///////E8AAAAAAAAf//wAAAAAP/gB///////hAAAAAAAAAP//gAAAAAf/7////////gAAAAAAAAAD/gwAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAD///+f0/////AAAAAAAAAAAeAQAAAAD////f/D///8AAAAAAAAAAAeEEAAAAD////v+B/z/AAAAAAAAAAAAPMBgAAAD////v+A/B+gAAAAAAAAAAAD8AAAAAD////34AeB/AgAAAAAAAAAAAPAAAAAH////3wAcAfggAAAAAAAAAAADAAAAAD////+AAcAfgAAAAAAAAAAAABBwAAAD////9wAMATAAAAAAAAAAAAAAz/AAAB/////gAKAQAIAAAAAAAAAAAAH/gAAA/////gACAIAIAAAAAAAAAAAAH/8AAAfH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+AAAAAAAAAAAAAP//gAAAD//4AAAAMeggAAAAAAAAAAAP//8AAAB//wAAAAGdg+AAAAAAAAAAAf///AAAA//wAAAACAAPgAAAAAAAAAAP///gAAA//wAAAABQAHwAAAAAAAAAAH///AAAA//wAAAAAAAAYAAAAAAAAAAH///AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgAAAAAAAAAAA//+AAAA//zgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4AAAAAAAAAAAf/4AAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAA//AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/4AAAAAAAAAAAAACAH4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB/AAAAAAAAAAAAAAAAAAAGAAAAAAAAB8AAAAAAAAAAAAAAAAAQAIAAAAAAAAB8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAeAA+/+//gAAAAAAAAAAAMAAAAAAABv/+H//////AAAAAAAAAAB+AAAABf////8////////gAAAAAAGGA/AAAD///////////////gAAAf/////8AAAH//////////////+AAAn/////+AAAH///////////////8AAE//////4ABw////////////////+AAAX//////hHg////////////////wAAAf//////////////////////////AACPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const W = 180, H = 90, bytes = Uint8Array.from(atob(MASK_B64), (c) => c.charCodeAt(0));
const land = (lonDeg, latDeg) => {
  let x = Math.floor(((((lonDeg + 180) % 360) + 360) % 360) / 360 * W), y = Math.min(H - 1, Math.max(0, Math.floor((90 - latDeg) / 180 * H)));
  const i = y * W + x; return (bytes[i >> 3] >> (7 - (i & 7))) & 1;
};
const rad = Math.PI / 180;
const STOPS = [[0, [226, 135, 250]], [0.3, [179, 122, 250]], [0.55, [109, 155, 255]], [0.78, [60, 206, 255]], [1, [18, 224, 233]]];
const ramp = (m) => { m = Math.min(1, Math.max(0, m)); for (let i = 1; i < STOPS.length; i++) if (m <= STOPS[i][0]) { const [m0, c0] = STOPS[i - 1], [m1, c1] = STOPS[i], u = (m - m0) / (m1 - m0); return c0.map((v, k) => v + (c1[k] - v) * u); } return STOPS[STOPS.length - 1][1]; };
// e = Enigma entity, m = Makor Group entity (a place can carry both)
const POINTS = {
  uk: { lat: 51.5, lon: -0.1, e: 1, m: 1 },     // London: Enigma Securities Ltd, Makor Securities London, Makor Holdings
  pa: { lat: 9.0, lon: -79.5, e: 1 },           // Panama: Enigma Overseas S.A.
  il: { lat: 32.1, lon: 34.8, e: 1, m: 1 },     // Israel: Enigma R&D, Makor Capital, Makor OG
  fr: { lat: 48.9, lon: 2.4, e: 1, m: 1 },      // France: Enigma Labs, Makor Securities Paris
  de: { lat: 39.7, lon: -75.5, e: 1 },          // Delaware: Enigma Markets Inc
  ny: { lat: 40.7, lon: -74.0, m: 1 },          // US: Oscar Gruss / Churchill Capital USA
  ae: { lat: 25.2, lon: 55.3, m: 1 },           // UAE (DIFC): Makor Securities (DIFC)
  mc: { lat: 43.7, lon: 7.4, m: 1 },            // Monaco: Churchill Capital SAM
  sg: { lat: 1.35, lon: 103.8, m: 1 },          // Singapore: Churchill Singapore
  au: { lat: -37.8, lon: 145.0, m: 1 },         // Melbourne: Churchill Capital Australia
};

export class PixelGlobe {
  constructor(canvas, opts = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.o = Object.assign({ step: 6, dot: 4, centreLon: -42, tilt: 22, sway: 16, spin: 7, push: 14, radius: 70 }, opts);
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.focus = null; this.lonAcc = 0; this.sf = 1; this.hold = false; this.emph = []; this.holdLon = -40; this.lastT = null; this.pos = {}; this.ptr = { x: -9999, y: -9999 }; this.t0 = performance.now(); this.off = new Map(); this.raf = 0; this.alive = false;
    this._move = (e) => { const r = this.cv.getBoundingClientRect(); this.ptr.x = e.clientX - r.left; this.ptr.y = e.clientY - r.top; };
    this._frame = (now) => { if (!this.alive || this._on === false) return; this.draw((now - this.t0) / 1000); this.raf = requestAnimationFrame(this._frame); };
  }
  resize() {
    const r = this.cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = Math.round(r.width); this.h = Math.round(r.height);
    this.cv.width = this.w * dpr; this.cv.height = this.h * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.o.cap) { this.R0 = this.w / 2 - 2; this.R = this.R0 * (this.k || 1); this.cx = this.w / 2; this.cy = this.R + 3; }   // cap: a wide horizon, only the top of the sphere is on the canvas
    else { this.R0 = Math.min(this.w, this.h) / 2 - 4; this.R = this.R0 * (this.k || 1); this.cx = this.w / 2; this.cy = this.h / 2; }
    if (this.o.autoStep) { const ph = matchMedia('(max-width: 700px)').matches; this.o.step = ph ? 3 : 4; this.o.dot = ph ? 2 : 3; }   // same pixel size as the page background
    if (!this.alive) this.draw((performance.now() - this.t0) / 1000);
  }
  /** setScale(k): shrink or grow the sphere itself (the canvas is not scaled), so every dot keeps the page's pixel size and gap. */
  setScale(k) { this.k = k; if (this.R0) { this.R = this.R0 * k; if (this.o.cap) this.cy = this.R + 3; } if (!this.alive && this.R0) this.draw((performance.now() - this.t0) / 1000); }
  start() {
    if (this.alive) return; this.alive = true; this.resize();
    addEventListener('pointermove', this._move, { passive: true }); this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(this.cv);
    if (this.reduced) { this.draw(0); this.alive = false; return; }
    // draw only while the globe is on screen (it sits in the About hero, so it was running all the way down the page)
    this._io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!this._on) { this._on = true; this.raf = requestAnimationFrame(this._frame); } }
      else { this._on = false; cancelAnimationFrame(this.raf); }
    }); this._io.observe(this.cv);
  }
  stop() { this.alive = false; this._io && this._io.disconnect(); cancelAnimationFrame(this.raf); removeEventListener('pointermove', this._move); this._ro && this._ro.disconnect(); }
  setFocus(k) { this.focus = k; }
  /** select(k): turn to one location and hold there with its marker emphasised (tap on touch); select(null) lets the spin run again. */
  select(k) { this.holdTarget = null; this.drv = null; this.sel = !!(k && POINTS[k]); if (k && POINTS[k]) { this.hold = true; this.emph = [k]; this.holdLon = POINTS[k].lon; this.focus = k; } else { this.hold = false; this.emph = []; this.focus = null; } }
  /** hold(true, lon): the spin eases to a stop with `lon` in the middle; hold(false) lets it run again. */
  /** drive(p, lon): scroll-driven turn. p 0..1 spins the globe the way the Earth turns until `lon` is in the middle; p<=0 hands it back to the free spin. */
  drive(p, lon) {
    const o = this.o;
    if (this.sel && p > 0.001) return;   // a tapped location wins over the scroll-driven turn
    if (!(p > 0.001)) { this.sel = false; if (this.drv) { this.drv = null; this.hold = false; this.emph = []; this.holdTarget = null; } return; }
    if (!this.drv) { const base = this.lonAcc; let d = ((o.centreLon - lon - base) % 360 + 360) % 360; if (d < 200) d += 360; this.drv = { base, target: base + d, p: 0 }; }
    this.drv.p = Math.min(1, p);
    const on = p >= 0.93; if (on !== this.hold) { this.hold = on; this.emph = on ? ['uk', 'pa'] : []; }
  }
  settle(on, lon) { this.holdTarget = null; this.hold = !!on; this.emph = on ? ['uk', 'pa'] : []; if (lon != null) this.holdLon = lon; }
  /** last drawn screen position (canvas px) of a location, or null while it faces away. */
  anchor(k) { const p = this.pos[k]; return p && p.z > 0.12 ? p : null; }
  /** lat/lon -> screen (orthographic) with the current view; returns {x, y, z} where z > 0 faces the viewer. */
  project(lat, lon, lift, lon0, lat0) {
    const la = lat * rad, lo = (lon - lon0) * rad, k = 1 + (lift || 0);
    const x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo);
    const y = y0 * Math.cos(lat0) - z0 * Math.sin(lat0), z = y0 * Math.sin(lat0) + z0 * Math.cos(lat0);
    return { x: this.cx + x * this.R * k, y: this.cy - y * this.R * k, z };
  }
  draw(t) {
    const { ctx, R, cx, cy } = this, o = this.o, S = o.step, lat0 = o.tilt * rad;
    const dt = this.lastT == null ? 0 : Math.min(0.1, Math.max(0, t - this.lastT)); this.lastT = t;
    this.sf += ((this.hold ? 0 : 1) - this.sf) * Math.min(1, dt * 2.4);
    if (this.drv) {
      const e = this.drv.p, k = e * e * (3 - 2 * e) * 0.35 + e * 0.65;   // mostly linear: one scroll step = one turn step
      this.lonAcc += (this.drv.base + (this.drv.target - this.drv.base) * k - this.lonAcc) * Math.min(1, dt * 10);
    } else if (this.hold) {
      // keep turning the way the Earth turns: aim for the next time `holdLon` faces the camera *ahead* of us (never back-track), at least ~70 degrees away so it glides to a stop
      if (this.holdTarget == null) { const want = o.centreLon - this.holdLon; let d = ((want - this.lonAcc) % 360 + 360) % 360; if (d < 40) d += 360; this.holdTarget = this.lonAcc + d; }
      this.lonAcc += o.spin * dt * this.sf + Math.min((this.holdTarget - this.lonAcc) * Math.min(1, dt * 1.6) * (1 - this.sf), 120 * dt);
    } else this.lonAcc += o.spin * dt * this.sf;
    const lon0 = o.centreLon - (this.reduced ? 0 : this.lonAcc);   // west -> east, like the real Earth: features travel left to right
    ctx.clearRect(0, 0, this.w, this.h);
    const sl = Math.sin(lat0), cl = Math.cos(lat0), g0 = Math.floor((cx - R) / S) * S, gy0 = Math.floor((cy - R) / S) * S;
    let lastCk = -1;
    for (let gy = gy0; gy <= Math.min(cy + R, this.h); gy += S) for (let gx = g0; gx <= cx + R; gx += S) {
      const px = gx + S / 2, py = gy + S / 2, nx = (px - cx) / R, ny = (cy - py) / R, rho = Math.hypot(nx, ny);
      if (rho > 0.985) continue;
      const c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
      const lat = rho === 0 ? lat0 : Math.asin(cc * sl + (ny * sc * cl) / rho);
      const lon = lon0 * rad + Math.atan2(nx * sc, rho * cl * cc - ny * sl * sc);
      const isLand = land(lon / rad, lat / rad), z = cc;
      // pointer push: dots are displaced away from the pointer and spring back
      const key = gx * 4096 + gy; let off = this.off.get(key);
      const dx = px - this.ptr.x, dy = py - this.ptr.y, d2 = dx * dx + dy * dy, rr = o.radius * o.radius;
      let tx = 0, ty = 0;
      if (d2 < rr * 4) { const d = Math.sqrt(d2) || 1, f = Math.exp(-d2 / rr) * o.push; tx = (dx / d) * f; ty = (dy / d) * f; }
      if (off || tx || ty) { off = off || { x: 0, y: 0 }; off.x += (tx - off.x) * 0.14; off.y += (ty - off.y) * 0.14; if (Math.abs(off.x) + Math.abs(off.y) < 0.02 && !tx && !ty) this.off.delete(key); else this.off.set(key, off); }
      const ox = off ? off.x : 0, oy = off ? off.y : 0, size = o.dot;   // every dot is exactly the page pixel size (depth only fades it)
      if (isLand) {
        const idx = Math.max(0, Math.min(127, Math.round((((nx * 0.85 - ny * 0.3) + 1) / 2) * 127))), al = Math.round((0.5 + 0.5 * z) * 63), ck = idx * 64 + al;   // 128 ramp steps across the globe: smooth, and the fill style is only parsed when it changes
        if (ck !== lastCk) {
          lastCk = ck; const lut = this._lut || (this._lut = new Array(128 * 64));
          let fs = lut[idx * 64 + al];
          if (!fs) { const [r0, g0c, b0] = ramp(idx / 127), DIM = 0.72; fs = lut[idx * 64 + al] = `rgba(${Math.round(r0 * DIM)},${Math.round(g0c * DIM)},${Math.round(b0 * DIM)},${al / 63})`; }   // dimmed to sit with the Home background's light
          ctx.fillStyle = fs;
        }
      } else continue;                                                    // oceans stay empty: land only
      ctx.fillRect(Math.round(px + ox - size / 2), Math.round(py + oy - size / 2), size, size);
    }
    if (o.grid) {            // meridians and parallels every 30 degrees, dashed, plus the polar axis
      ctx.save(); ctx.setLineDash([4, 6]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(190,196,206,0.22)';
      const line = (pts) => { let on = false; ctx.beginPath(); for (const p of pts) { if (p.z > 0.02) { on ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); on = true; } else on = false; } ctx.stroke(); };
      for (let la = -60; la <= 60; la += 30) { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push(this.project(la, lon0 + lo, 0, lon0, lat0)); line(pts); }
      for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 3) pts.push(this.project(la, lo, 0, lon0, lat0)); line(pts); }
      ctx.restore();
    }
    // Enigma (cyan) and Makor Group (amber) locations; shared places show both
    const COL = { e: '#12e0e9', m: '#ffb454' };
    for (const [k, P] of Object.entries(POINTS).sort((a, b) => this.emph.includes(a[0]) - this.emph.includes(b[0]))) {
      const p = this.project(P.lat, P.lon, 0, lon0, lat0);
      this.pos[k] = p;
      if (p.z < 0.05 || (o.markOnHold && !this.hold && this.focus !== k)) continue;
      const sc = Math.max(1, this.R / 220) * (this._ms || (this._ms = matchMedia('(max-width: 700px)').matches ? 0.55 : 1)), big = this.emph.includes(k), kinds = big ? ['e'] : ['e', 'm'].filter((c) => P[c]), on = big || this.focus === k, pulse = this.reduced ? 0 : (Math.sin(t * 2.4 + P.lat) + 1) / 2, ring = ((big ? 34 : on ? 22 : 14) + pulse * (big ? 12 : 6)) * sc, mk = (big ? 5 : 3) * sc, fade = Math.min(1, p.z * 3);
      ctx.globalAlpha = fade;
      kinds.forEach((c, n) => {
        const dx = kinds.length > 1 ? (n ? 4 : -4) * sc : 0;
        const pl = ring * (big ? 1.2 : 1.15);   // dark plate so the marker reads on the busy pixel field
        ctx.globalAlpha = fade * (big ? 0.92 : 0.8); ctx.fillStyle = '#050607'; ctx.fillRect(Math.round(p.x + dx - pl / 2), Math.round(p.y - pl / 2), pl, pl);
        ctx.strokeStyle = COL[c]; ctx.globalAlpha = fade * (on ? 0.9 : 0.4); ctx.lineWidth = big ? 2 : 1;
        if (big) { const r2 = ring * 1.7; ctx.globalAlpha = fade * 0.35; ctx.strokeRect(Math.round(p.x + dx - r2 / 2) + 0.5, Math.round(p.y - r2 / 2) + 0.5, r2, r2); ctx.globalAlpha = fade * 0.9; }
        ctx.strokeRect(Math.round(p.x + dx - ring / 2) + 0.5, Math.round(p.y - ring / 2) + 0.5, ring, ring);
        ctx.globalAlpha = fade; ctx.fillStyle = COL[c]; ctx.fillRect(Math.round(p.x + dx - mk), Math.round(p.y - mk), mk * 2, mk * 2);
      });
      ctx.globalAlpha = 1;
    }
  }
}
