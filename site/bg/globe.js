// Pixel Earth for the About page: an orthographic globe drawn as a 6px dot matrix on the same grid language as the home background.
// Land comes from a 180x90 bitmap (Natural Earth 110m, 2 degrees per cell). London and Panama are lit and joined by a travelling arc.
const MASK_B64 = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AP+AAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAABgAAAAAAAAAAAABf8f///wAA8AAAAAB0AAAAAAAAAABgAD4f///wAAAAAAEAAOAAAAAAAAAAAMivwAf//wAAAAADAAP/wAGAAAAAAAD8m34AP//gAAAAAMBD///8DAAAADwAAfw3/gH//gAAA4AMDf//////gAf///////////////z4NgDf//////wcP///////////////gANAAgAAAAAAAAB///////////////9////////////+AP/////wg4B4AAAH9////////////+Af/////gHgA4AAAP5///////////PwAHgP///gH0AAAAAH4//////////CMAABQB///8D+AAAAGCx/////////8A8AAAAA////H/gAAAKCD/////////wA4AAAAAP///n/wAAAbP///////////AwAAAAAP/////wAAADf//////////9AAAAAAAH////4YAAAB///////////9AAAAAAAD////8AAAAB///////////5AAAAAAAD////+AAAAB/f4fP//////wAAAAAAAD////gAAAAPxvwPP//////DAAAAAAAD////AAAAAfgT//n/////+CAAAAAAAD///+AAAAAfADf/n////+MCAAAAAAAB///8AAAAAOWBP/3/////mMAAAAAAAA///8AAAAAH+AA///////E8AAAAAAAAf//wAAAAAP/gB///////hAAAAAAAAAP//gAAAAAf/7////////gAAAAAAAAAD/gwAAAAAf////f/////gAAAAAAAAAF+AQAAAAB///+/n/////AAAAAAAAAAC+AAAAAAD///+f0/////AAAAAAAAAAAeAQAAAAD////f/D///8AAAAAAAAAAAeEEAAAAD////v+B/z/AAAAAAAAAAAAPMBgAAAD////v+A/B+gAAAAAAAAAAAD8AAAAAD////34AeB/AgAAAAAAAAAAAPAAAAAH////3wAcAfggAAAAAAAAAAADAAAAAD////+AAcAfgAAAAAAAAAAAABBwAAAD////9wAMATAAAAAAAAAAAAAAz/AAAB/////gAKAQAIAAAAAAAAAAAAH/gAAA/////gACAIAIAAAAAAAAAAAAH/8AAAfH///AAAAsGAAAAAAAAAAAAAH/+AAAAB//+AAAAUOAAAAAAAAAAAAAP/+AAAAB//8AAAAc+AAAAAAAAAAAAAP//gAAAD//4AAAAMeggAAAAAAAAAAAP//8AAAB//wAAAAGdg+AAAAAAAAAAAf///AAAA//wAAAACAAPgAAAAAAAAAAP///gAAA//wAAAABQAHwAAAAAAAAAAH///AAAA//wAAAAAAAAYAAAAAAAAAAH///AAAAf/wAAAAAAAAAAAAAAAAAAAD//+AAAA//wgAAAAABxAAAAAAAAAAAD//+AAAA//xgAAAAAPxgAAAAAAAAAAA//+AAAA//zgAAAAAf/gAAAAAAAAAAAf/8AAAA//DgAAAAAf/gAAAAAAAAAAAf/8AAAAf/DAAAAAD//4AAAAAAAAAAAf/4AAAAf/DAAAAAH//4AAAAAAAAAAAf/AAAAAf+CAAAAAH//8AAAAAAAAAAA//AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAP8AAAAAAH//+AAAAAAAAAAA/+AAAAAH4AAAAAAD//+AAAAAAAAAAA/8AAAAAHwAAAAAADwf8AAAAAAAAAAA/4AAAAAAAAAAAAACAH4AAAAAAAAAAB/wAAAAAAAAAAAAAAAD4AEAAAAAAAAB/AAAAAAAAAAAAAAAAAAAGAAAAAAAAB8AAAAAAAAAAAAAAAAAQAIAAAAAAAAB8AAAAAAAAAAAAAAAAAQAYAAAAAAAAB4AAAAAAAAAAAAAAAAAAAwAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAeAA+/+//gAAAAAAAAAAAMAAAAAAABv/+H//////AAAAAAAAAAB+AAAABf////8////////gAAAAAAGGA/AAAD///////////////gAAAf/////8AAAH//////////////+AAAn/////+AAAH///////////////8AAE//////4ABw////////////////+AAAX//////hHg////////////////wAAAf//////////////////////////AACPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const W = 180, H = 90, bytes = Uint8Array.from(atob(MASK_B64), (c) => c.charCodeAt(0));
const land = (lonDeg, latDeg) => {
  let x = Math.floor(((((lonDeg + 180) % 360) + 360) % 360) / 360 * W), y = Math.min(H - 1, Math.max(0, Math.floor((90 - latDeg) / 180 * H)));
  const i = y * W + x; return (bytes[i >> 3] >> (7 - (i & 7))) & 1;
};
const rad = Math.PI / 180;
const POINTS = { uk: { lat: 51.5, lon: -0.1 }, pa: { lat: 9.0, lon: -79.5 } };

export class PixelGlobe {
  constructor(canvas, opts = {}) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.o = Object.assign({ step: 6, dot: 4, centreLon: -42, tilt: 22, sway: 16, push: 14, radius: 70 }, opts);
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.focus = null; this.ptr = { x: -9999, y: -9999 }; this.t0 = performance.now(); this.off = new Map(); this.raf = 0; this.alive = false;
    this._move = (e) => { const r = this.cv.getBoundingClientRect(); this.ptr.x = e.clientX - r.left; this.ptr.y = e.clientY - r.top; };
    this._frame = (now) => { if (!this.alive) return; this.draw((now - this.t0) / 1000); this.raf = requestAnimationFrame(this._frame); };
  }
  resize() {
    const r = this.cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    this.w = Math.round(r.width); this.h = Math.round(r.height);
    this.cv.width = this.w * dpr; this.cv.height = this.h * dpr; this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.o.cap) { this.R = this.w / 2 - 2; this.cx = this.w / 2; this.cy = this.R + 3; }   // cap: a wide horizon, only the top of the sphere is on the canvas
    else { this.R = Math.min(this.w, this.h) / 2 - 4; this.cx = this.w / 2; this.cy = this.h / 2; }
    if (!this.alive) this.draw((performance.now() - this.t0) / 1000);
  }
  start() {
    if (this.alive) return; this.alive = true; this.resize();
    addEventListener('pointermove', this._move, { passive: true }); this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(this.cv);
    if (this.reduced) { this.draw(0); this.alive = false; } else this.raf = requestAnimationFrame(this._frame);
  }
  stop() { this.alive = false; cancelAnimationFrame(this.raf); removeEventListener('pointermove', this._move); this._ro && this._ro.disconnect(); }
  setFocus(k) { this.focus = k; }
  /** lat/lon -> screen (orthographic) with the current view; returns {x, y, z} where z > 0 faces the viewer. */
  project(lat, lon, lift, lon0, lat0) {
    const la = lat * rad, lo = (lon - lon0) * rad, k = 1 + (lift || 0);
    const x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo);
    const y = y0 * Math.cos(lat0) - z0 * Math.sin(lat0), z = y0 * Math.sin(lat0) + z0 * Math.cos(lat0);
    return { x: this.cx + x * this.R * k, y: this.cy - y * this.R * k, z };
  }
  draw(t) {
    const { ctx, R, cx, cy } = this, o = this.o, S = o.step, lon0 = o.centreLon + (this.reduced ? 0 : Math.sin(t * 0.18) * o.sway), lat0 = o.tilt * rad;
    ctx.clearRect(0, 0, this.w, this.h);
    const sl = Math.sin(lat0), cl = Math.cos(lat0), g0 = Math.floor((cx - R) / S) * S, gy0 = Math.floor((cy - R) / S) * S;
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
      const ox = off ? off.x : 0, oy = off ? off.y : 0, size = o.dot * (0.55 + 0.45 * Math.sqrt(z));
      if (isLand) {
        const m = (nx + 1) / 2, r = 18 + 152 * m, g = 224 - 104 * m, b = 233 + 22 * m;           // cyan -> violet across the globe
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${0.42 + 0.5 * z})`;
      } else ctx.fillStyle = `rgba(218,224,234,${0.07 + 0.08 * z})`;
      ctx.fillRect(Math.round(px + ox - size / 2), Math.round(py + oy - size / 2), size, size);
    }
    // London, Panama and the arc between them
    const pts = Object.entries(POINTS).map(([k, p]) => [k, this.project(p.lat, p.lon, 0, lon0, lat0)]);
    const a = POINTS.uk, b = POINTS.pa, A = [Math.cos(a.lat * rad) * Math.cos(a.lon * rad), Math.cos(a.lat * rad) * Math.sin(a.lon * rad), Math.sin(a.lat * rad)], B = [Math.cos(b.lat * rad) * Math.cos(b.lon * rad), Math.cos(b.lat * rad) * Math.sin(b.lon * rad), Math.sin(b.lat * rad)];
    const om = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]), N = 46, head = this.reduced ? 1 : (t * 0.22) % 1.25;
    for (let i = 0; i <= N; i++) {
      const u = i / N, s1 = Math.sin((1 - u) * om) / Math.sin(om), s2 = Math.sin(u * om) / Math.sin(om);
      const X = s1 * A[0] + s2 * B[0], Y = s1 * A[1] + s2 * B[1], Z = s1 * A[2] + s2 * B[2];
      const lat = Math.asin(Z) / rad, lon = Math.atan2(Y, X) / rad, p = this.project(lat, lon, 0.16 * Math.sin(Math.PI * u), lon0, lat0), base = this.project(lat, lon, 0, lon0, lat0);
      if (base.z < 0.02) continue;
      const glow = Math.max(0, 1 - Math.abs(u - head) * 7);
      ctx.fillStyle = `rgba(18,224,233,${0.35 + 0.65 * glow})`; const sz = 3 + glow * 2;
      ctx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
    }
    for (const [k, p] of pts) {
      if (p.z < 0.02) continue;
      const on = this.focus === k, pulse = this.reduced ? 0 : (Math.sin(t * 2.4 + (k === 'pa' ? 1.6 : 0)) + 1) / 2, ring = (on ? 20 : 12) + pulse * 6;
      ctx.strokeStyle = `rgba(18,224,233,${on ? 0.9 : 0.4})`; ctx.lineWidth = 1; ctx.strokeRect(Math.round(p.x - ring / 2) + 0.5, Math.round(p.y - ring / 2) + 0.5, ring, ring);
      ctx.fillStyle = '#12e0e9'; ctx.fillRect(Math.round(p.x - 4), Math.round(p.y - 4), 8, 8);
    }
  }
}
