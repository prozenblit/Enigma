// Pixel background — one canvas, one shader.
//
// Model (same as the Figma file): a single pixel grid (6px pitch, 4px squares inset 1px) covers the page.
//   • every square is "dim" (#101214), except
//   • squares whose cell is inside the cube silhouette, which show the gradient mesh instead.
// The cube is therefore a mask over the SAME grid: pixel size and position match by construction.
// Mesh = 20 blurred ellipses (Figma blur ≈ 2σ), drifting slowly. Hover/click effects work per cell.

import { CUBE } from './cube-path.js';
import { MESH } from './mesh.js';

const NTR = 28;
const hashJS = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };                                            // trail samples kept
const PHONE = matchMedia('(max-width: 700px)').matches;                 // phones: a finer grid (2px squares on a 3px pitch)
const PITCH = PHONE ? 3 : 4, SQ = PHONE ? 2 : 3, INSET = 0;                        // 3×3 squares with 1px gaps. Same on every page (the About globe uses it too)
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define N ${MESH.blobs.length}
uniform vec2  uRes;        // canvas px
uniform float uDpr;
uniform float uScroll;     // css px
uniform float uTime;
#ifdef BLOBS
uniform vec4  uBlob[N];    // cx, cy, rx, ry  (page css px)
uniform vec4  uCol[N];     // rgb, sigma
uniform vec3  uBase;
#else
uniform vec3  uRamp[5];    // colour ramp: Main → Blue 1 → Blue 2 → purple → pink
uniform vec3  uFieldC;     // field centre (page px) and unit length (px)
uniform vec4  uF;          // noise scale, warp amount, contrast, direction angle (rad)
uniform float uMeshT;      // mesh clock (already speed-scaled, 0 when reduced motion)
#endif
uniform sampler2D uCube;   // 1 = lit cell
uniform vec4  uCubeBox;    // first cell x, first cell y, cells w, cells h
uniform vec3  uDim;        // dim square colour
uniform vec3  uDimHi;      // dim square colour when hovered
uniform vec3  uAccent;
uniform sampler2D uField;   // baked push field (RG = displacement, 128 = 0)
uniform vec4  uFieldBox;    // origin x, origin y (css px), cells wide, cells high
uniform float uRange;       // displacement encoded as ±uRange px
uniform vec4  uTrBox;       // bounds of live samples (+margin)
uniform float uLinger;      // seconds the pixels take to come back
uniform vec3  uPointer;    // x, y (page css px), strength 0..1
uniform float uRadius;
uniform vec4  uPulse[4];   // x, y, startTime, strength
uniform float uReveal;     // 0..1 intro
uniform float uTwinkle;
uniform float uTex;        // 0..1: streaks of light run up the grid (shown while a section is pinned, so the page doesn't feel stuck)
uniform vec4  uFx;          // tick, line, band, hue amounts (background-on-scroll prototype)
uniform vec3  uHue;
uniform float uFlow;       // css px scrolled inside the pin
uniform float uLevel;      // silhouette brightness (1 = full)
uniform float uTint;       // 1 = colour the silhouette in three bands (purple / blue / cyan)
uniform vec2  uVel;        // pointer velocity, px/frame (smoothed)
uniform float uPush;       // max push distance, px
uniform float uTrail;      // drag along the pointer's motion
uniform float uPulseOn;    // 1 while any click wave is alive
uniform float uDrift;      // 1 = the grey base slowly drifts (subtle)
uniform sampler2D uGrad;   // FIELD: colour of every pixel, one texel per grid cell

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

#ifdef BLOBS
vec3 mesh(vec2 p){
  vec3 c = uBase;
  for (int i = 0; i < N; i++){
    vec4 b = uBlob[i];
    vec2 q = (p - b.xy) / b.zw;
    float d = (length(q) - 1.0) * min(b.z, b.w);          // ≈ signed distance to the ellipse edge, px
    float a = 1.0 / (1.0 + exp(1.702 * d / uCol[i].w));    // gaussian-blurred edge (logistic ≈ normal CDF)
    c = mix(c, uCol[i].rgb, a);
  }
  return c;
}
#else
// Unified field: one scalar g(p) = diagonal gradient + slowly drifting, domain-warped noise, run through the colour ramp.
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.03 + 7.1) + 0.15 * vnoise(p * 4.1 + 3.7); }

vec3 mesh(vec2 p, vec2 push){
  vec2 q = (p + push - uFieldC.xy) / uFieldC.z;                         // cube-relative units, ≈ -1..1 across the cube
  float t = uMeshT;
  vec2 w = vec2(fbm(q * uF.x + vec2(t * 0.050, 1.7)), fbm(q * uF.x + vec2(8.3, 2.9 - t * 0.043)));
  q += (w - 0.5) * uF.y;                                                // domain warp
  vec2 dir = vec2(cos(uF.w), sin(uF.w));
  float g = 0.5 + dot(q, dir) * 0.5 + (fbm(q * 0.8 + vec2(-t * 0.031, t * 0.024)) - 0.5) * 0.55;
  g = clamp((g - 0.5) * uF.z + 0.5, 0.0, 1.0);
  vec3 c = uRamp[0];
  for (int i = 0; i < 4; i++) c = mix(c, uRamp[i + 1], smoothstep(float(i) * 0.25, float(i + 1) * 0.25, g));
  return c;
}
#endif

// PUSH FIELD — every pixel is displaced as a rigid 6×6 square (it never squeezes), from its own source centre c:
//   pointer: pushed radially away by push·amp·e^(−(r/R)²) — the gaps open up around the pointer
//   spring:  amp overshoots then settles (and dips negative = a brief pull-in) when the pointer arrives / leaves
//   drag:    fast pointer motion drags nearby pixels along (uVel); they spring back as it slows
//   click:   each pulse is a ring that shoves pixels outward as it travels
vec2 disp(vec2 c){
  vec2 d = c - uPointer.xy;
  vec2 ad = abs(d);
  float r = max(ad.x, ad.y);                                                    // square (Chebyshev) distance
  float q = r / uRadius;
  float f = exp(-q * q * q * q);                                                // flat-ish top, squarer falloff
  vec2 cell = floor(c / ${PITCH}.0);
  float h1 = hash(cell), h2 = hash(cell + 17.3);
  // pixels sit where the pointer's trail pushed them: the field is baked on the CPU, one texel per grid cell
  vec2 D = vec2(0.0);
  vec2 fc = floor((c - uFieldBox.xy) / ${PITCH}.0);
  if (fc.x >= 0.0 && fc.y >= 0.0 && fc.x < uFieldBox.z && fc.y < uFieldBox.w)
    D = (texture2D(uField, (fc + 0.5) / uFieldBox.zw).rg - 0.5) * 2.0 * uRange;
  vec2 dp = c - uPointer.xy; vec2 adp = abs(dp);
  float qp = max(adp.x, adp.y) / uRadius;
  D -= uVel * uTrail * exp(-qp * qp * qp * qp) * (0.5 + h2);                    // live drag while the pointer moves
  if (uPulseOn > 0.5) for (int i = 0; i < 4; i++){
    vec4 u = uPulse[i];
    float age = uTime - u.z;
    if (u.w > 0.0 && age > 0.0 && age < 2.2){
      vec2 dv = c - u.xy; float dist = length(dv);
      float x = (dist - age * 520.0) / 38.0;
      D += dv / max(dist, 0.001) * exp(-x * x) * u.w * (1.0 - age / 2.2) * 14.0;
    }
  }
  return D;
}
bool nearPush(vec2 p){            // cheap reject so only the affected area pays for the displacement search
  if (distance(p, uPointer.xy) < uRadius * 2.4 + uPush) return true;
  if (p.x > uTrBox.x && p.y > uTrBox.y && p.x < uTrBox.z && p.y < uTrBox.w) return true;
  if (uPulseOn > 0.5) for (int i = 0; i < 4; i++){
    vec4 u = uPulse[i];
    float age = uTime - u.z;
    if (u.w > 0.0 && age > 0.0 && age < 2.2 && abs(distance(p, u.xy) - age * 520.0) < 150.0) return true;
  }
  return false;
}

void main(){
  vec2 p0 = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr + vec2(0.0, uScroll);  // where this fragment is (page css px)
  float px = 1.0 / uDpr;
  vec2 cell, l, centre, D = vec2(0.0);
  float cov = 0.0;
#ifdef FIELD
  bool np = false;
#else
  bool np = nearPush(p0);
#endif
  if (!np) {
    cell = floor(p0 / ${PITCH}.0); l = p0 - cell * ${PITCH}.0; centre = (cell + 0.5) * ${PITCH}.0;
    vec2 e = min(l - ${INSET}.0, ${INSET + SQ}.0 - l) / px + 0.5;               // square coverage with a 1-device-px soft edge
    cov = clamp(e.x, 0.0, 1.0) * clamp(e.y, 0.0, 1.0);
  } else {
    // which pixel is drawn here? estimate the source point, then test the 3×3 cells around it against their displaced squares
    vec2 c0 = floor((p0 - disp(p0)) / ${PITCH}.0);
    cell = c0; l = vec2(${PITCH / 2 + (Number.isInteger(PITCH / 2) ? '.0' : '')}); centre = (c0 + 0.5) * ${PITCH}.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
      vec2 cc = c0 + vec2(float(i), float(j));
      vec2 ce = (cc + 0.5) * ${PITCH}.0;
      vec2 Dc = disp(ce);
      vec2 lq = p0 - (ce + Dc) + ${PITCH / 2 + (Number.isInteger(PITCH / 2) ? '.0' : '')};                                          // local coords in this pixel's own 10×10 frame
      vec2 e = min(lq - ${INSET}.0, ${INSET + SQ}.0 - lq) / px + 0.5;
      float c = clamp(e.x, 0.0, 1.0) * clamp(e.y, 0.0, 1.0);
      if (c > cov) { cov = c; cell = cc; l = lq; centre = ce; D = Dc; }
    }
  }
  if (cov <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 p = centre + (l - 5.0);                                                 // source-space position: the cube clip travels with its pixel
  float moved = clamp(length(D) / max(uPush, 1.0), 0.0, 1.0);                  // how far this pixel was pushed (drives its glow)
  float h = hash(cell);

  // pointer + click pulses, evaluated at the cell centre so a whole pixel lights at once
  float dp = distance(centre, uPointer.xy);
  float hover = exp(-(dp * dp) / (uRadius * uRadius)) * clamp(uPointer.z, 0.0, 1.0);
  float pulse = 0.0;
  if (uPulseOn > 0.5) for (int i = 0; i < 4; i++){
    vec4 u = uPulse[i];
    float age = uTime - u.z;
    if (u.w > 0.0 && age > 0.0 && age < 2.2){
      float r = age * 520.0;
      float w = 38.0;
      float x = (distance(centre, u.xy) - r) / w;
      pulse += exp(-x * x) * u.w * (1.0 - age / 2.2);
    }
  }
  float lift = 0.0; // hover is motion only: no extra light or colour

  // is this cell part of the cube?
  vec2 cc = cell - uCubeBox.xy;
  float lit = 0.0;                                           // silhouette coverage at this fragment (antialiased, hard-clips the square like Figma)
  if (cc.x >= 0.0 && cc.y >= 0.0 && cc.x < uCubeBox.z && cc.y < uCubeBox.w)
    lit = texture2D(uCube, (p - uCubeBox.xy * ${PITCH}.0) / (uCubeBox.zw * ${PITCH}.0)).r;

  // intro: cube pixels switch on in a scattered diagonal sweep
  float thr = h * 0.55 + clamp((cc.x + cc.y) / (uCubeBox.z + uCubeBox.w), 0.0, 1.0) * 0.45;
  lit *= clamp((uReveal * 1.25 - thr) * 8.0, 0.0, 1.0) * uLevel;

  vec3 dim = mix(uDim, uDimHi, lift);
#ifndef BLOBS
  if (uDrift > 0.0){                                         // abstract black / grey: big soft patches that drift very slowly + a tiny per-pixel shimmer
    float n = fbm(centre * 0.0065 + vec2(uTime * 0.03, -uTime * 0.022));
    float f = hash(cell + floor(uTime * 0.35 + h * 7.0));
    vec3 g = mix(uDim * 0.8, uDimHi * 1.55, smoothstep(0.28, 0.82, n)) * (0.95 + 0.1 * f);
    dim = mix(dim, g, uDrift);
  }
#endif
  if (uTex > 0.0){                                           // calm scroll texture while a section is pinned: graph-paper ticks (every 8th line a little brighter, trailing the scroll) + one slow soft light band
    float fy = cell.y - floor(uScroll / ${PITCH}.0) + floor(uFlow / ${PITCH}.0 * 0.35);
    float tick = max(step(mod(cell.x, 8.0), 0.5), step(mod(fy, 8.0), 0.5));
    float sy = (uRes.y - gl_FragCoord.y) / uDpr, H = uRes.y / uDpr;
    float c = H * (1.15 - fract(uFlow / 2600.0) * 1.3);
    float band = exp(-pow((sy - c) / (H * 0.22), 2.0));
    float ly = floor(H * fract(uFlow / 3200.0) / ${PITCH}.0);                       // one sparse row sliding down with the scroll
    float line = step(abs(floor(sy / ${PITCH}.0) - ly), 0.5) * step(0.5, hash(vec2(cell.x, 3.0)));
    float k = clamp(tick * uFx.x * 0.16 + band * uFx.z * 0.5 + line * uFx.y * 0.9, 0.0, 1.0);
    dim = mix(dim, mix(uDimHi, uAccent * 0.8, line * uFx.y), k * uTex);
    dim = mix(dim, uHue * 0.7, uFx.w * 0.8 * uTex);                                   // section tint
  }
#ifdef FIELD
  {
    vec2 fq = floor((centre - uFieldBox.xy) / ${PITCH}.0);
    vec3 col0 = dim;
    if (fq.x >= 0.0 && fq.y >= 0.0 && fq.x < uFieldBox.z && fq.y < uFieldBox.w) col0 = texture2D(uGrad, (fq + 0.5) / uFieldBox.zw).rgb;
    gl_FragColor = vec4(col0 * cov, cov);
    return;
  }
#endif
  // tiny accent core on dim pixels near the pointer (the 4×4 "source3" dot)
  vec2 core = abs(l - 5.0);
  float inCore = step(core.x, 1.0) * step(core.y, 1.0);
  dim = mix(dim, uAccent, inCore * pow(lift, 2.0) * (1.0 - lit));

  vec3 col = dim;
  if (lit > 0.0){
    // mesh sampled at the pixel centre, nudged by the pointer so hover "pushes" the colour
    vec2 push = normalize(centre - uPointer.xy + 0.001) * hover * 14.0;
#ifdef BLOBS
    vec3 m = mesh(centre + push);
#else
    vec3 m = mesh(centre, push);
#endif
    float tw = 1.0 + uTwinkle * (hash(cell + floor(uTime * 0.6 + h * 6.0)) - 0.5);
    m = m * tw + lift * 0.18;
    if (uTint > 0.0){
      float f = cc.x / uCubeBox.z;
      vec3 tc = f < 0.333 ? vec3(0.702, 0.478, 0.980) : (f < 0.667 ? vec3(0.427, 0.608, 1.0) : vec3(0.235, 0.808, 1.0));
      m = mix(m, tc * (0.7 + 0.5 * dot(m, vec3(0.3, 0.6, 0.1))), uTint);
    }
    col = mix(dim, m, lit);
  }
  gl_FragColor = vec4(col * cov, cov);   // premultiplied
}`;

// FIELD mode, pass 1: flowing light. One texel per grid cell holds the colour of that pixel; the main pass only reads it.
const FRAG_FIELD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2  uOrigin;     // page px of the first cell
uniform float uTime;
uniform float uMeshT;
uniform vec3  uRamp[5];
uniform vec3  uFieldC;
uniform vec4  uF;
uniform vec3  uFloor;
uniform vec4  uPtr;        // pointer on screen (px) and its slowly-fading velocity: the colours flow around it like a liquid
uniform float uSet;        // 0 = light pooled along the bottom (hero), 1 = settled: still, along the two sides
uniform float uAbout;      // 1 = About page shape: light also climbs the left edge and glows in the top-right corner
uniform float uDim;        // 0..1, follows the scroll: the settled light slides out to the sides and dims, then flows back
uniform float uBot;        // 1 = light pools along the bottom of the screen (screen-locked, big soft mesh shapes)
uniform vec2  uHue;        // colour range along the ramp (0 = cyan … 1 = pink)
uniform vec4  uGlow;       // y0, y1 (in screens) and strength before / after: how bright the light is down the page
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.03 + 7.1) + 0.15 * vnoise(p * 4.1 + 3.7); }
vec3 ramp(float g){
  vec3 c = uRamp[0];
  for (int i = 0; i < 4; i++) c = mix(c, uRamp[i + 1], smoothstep(float(i) * 0.25, float(i + 1) * 0.25, g));
  return c;
}
void main(){
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 p = uOrigin + (cell + 0.5) * ${PITCH}.0;
  vec2 q = (p - uFieldC.xy) / uFieldC.z;
  float tt = uTime * (uBot > 0.5 ? (uAbout > 1.5 ? 0.15 : 0.066) : 0.03);
  // domain-warped, stretched noise = long soft streaks of light that slowly fold into each other
  vec2 w = vec2(fbm(q * 0.8 + vec2(tt, 1.7)), fbm(q * 0.8 + vec2(8.3, 2.9 - tt * 0.86)));
  vec2 r = q + (w - 0.5) * 1.8;
  float ang = -0.62; vec2 dir = vec2(cos(ang), sin(ang)), nrm = vec2(-dir.y, dir.x);
  float u = dot(r, nrm), v = dot(r, dir), I = 0.0;
  for (int k = 0; k < 3; k++){                                      // three broad swathes of light, each drifting and breathing on its own
    float fk = float(k);
    float c = (fk - 1.0) * 1.05 + 0.18 * sin(tt * (5.0 + fk * 2.3) + fk * 2.1);
    float wd = 0.13 + 0.07 * fk + 0.04 * sin(tt * 4.0 + fk);
    float along = smoothstep(0.2, 0.7, fbm(vec2(v * 0.55 + fk * 3.7, fk * 1.9 + tt * 1.2)));   // soft, uneven ends along the streak
    float d = (u - c) / wd;
    I += exp(-d * d) * along;
  }
  if (uBot > 0.5) {                                                 // big meshy light along the bottom of the screen, always the same place on screen
    vec2 s = vec2(p.x, p.y - uOrigin.y) / (uFieldC.xy * 2.0);
    vec2 dq = (vec2(p.x, p.y - uOrigin.y) - uPtr.xy) / (uFieldC.y * 0.9);
    float gq = exp(-dot(dq, dq));
    vec2 liq = (uPtr.zw * 3.6 + vec2(-uPtr.w, uPtr.z) * 1.8) * gq / (uFieldC.xy * 2.0);   // px the colours are carried by the pointer, in screen units
    vec2 sw = s - liq + (w - 0.5) * (uAbout > 1.5 ? 0.85 : 0.42);   // About: bigger folds, more like a liquid
    I = 0.0;
    for (int k = 0; k < 5; k++){
      float fk = float(k);
      vec2 c = vec2(0.06 + 0.22 * fk + 0.08 * sin(tt * (3.0 + fk * 1.3) + fk * 1.7), 0.97 + 0.07 * sin(tt * (2.4 + fk) + fk * 2.3) - 0.05 * mod(fk, 2.0));
      vec2 d = (sw - c) / vec2(0.30 + 0.05 * sin(tt * 3.0 + fk), 0.34 + 0.06 * cos(tt * 2.6 + fk * 1.9));
      I += exp(-dot(d, d) * 1.5);
    }
    I = clamp(I, 0.0, 1.0);
    I *= smoothstep(0.2, 0.7, s.y) * 0.5;
    if (uAbout > 0.5) {                                              // About: light also climbs the left edge, and one soft shape sits in the top-right corner
      float Ia = 0.0;
      for (int k = 0; k < 3; k++){
        float fk = float(k);
        vec2 c = vec2(0.02 + 0.03 * sin(tt * (2.2 + fk) + fk * 2.0), 0.42 + 0.22 * fk + 0.05 * sin(tt * (2.9 + fk * 0.7) + fk));
        vec2 d = (sw - c) / vec2(0.15, 0.24 + 0.03 * sin(tt * 2.5 + fk * 1.3));
        Ia += exp(-dot(d, d) * 1.5);
      }
      vec2 ct = vec2(1.0 + 0.03 * sin(tt * 2.7), 0.03 + 0.05 * sin(tt * 2.1 + 1.0));
      vec2 dt = (sw - ct) / vec2(0.2, 0.3);
      Ia += exp(-dot(dt, dt) * 1.5) * 1.2;
      I = clamp(I + min(Ia, 1.0) * 0.4, 0.0, 1.0);
    }
    float Is = 0.0;                                                  // settled: soft shapes hugging the left and right edges
    for (int k = 0; k < 6; k++){
      float fk = float(k), side = mod(fk, 2.0);
      vec2 c = vec2(mix(0.0, 1.0, side) + (side > 0.5 ? -0.01 : 0.01), 0.12 + 0.3 * floor(fk * 0.5) + 0.05 * sin(fk * 2.1));
      vec2 d = (sw - c) / vec2(0.12 + 0.02 * sin(fk * 1.7), 0.22);
      Is += exp(-dot(d, d) * 1.5);
    }
    float Im = 0.0;                                                  // settled: a few big soft shapes also drift through the middle, so the whole page has light behind it
    for (int k = 0; k < 4; k++){
      float fk = float(k);
      vec2 c = vec2(0.16 + 0.23 * fk + 0.08 * sin(tt * (2.1 + fk) + fk * 1.9), 0.28 + 0.44 * fract(fk * 0.37 + 0.2) + 0.12 * sin(tt * (1.7 + 0.6 * fk) + fk));
      c.x = mix(c.x, c.x < 0.5 ? -0.18 : 1.18, uDim);                 // when the light steps aside, the middle shapes slide off to the left and right edges
      vec2 d = (sw - c) / vec2(0.34, 0.30);
      Im += exp(-dot(d, d) * 1.3);
    }
    Is = clamp(Is, 0.0, 1.0) * 0.16 + clamp(Im, 0.0, 1.0) * 0.10;   // calmer overall, so a lot of light on screen is never glaring
    Is *= 1.0 - 0.55 * uDim;                                         // and darker still at the points where the light steps aside
    I = mix(I, Is, uSet);
    I = min(1.0, I + gq * min(1.0, length(uPtr.zw) * 0.03) * 0.2);   // a moving pointer lifts a little colour, even up in the dark
    if (uAbout > 1.5) {                                              // About: the light is kept to the left / bottom-left and the top-right corner; the plain grid stays everywhere
      float m1 = 1.0 - smoothstep(0.34, 1.0, length(vec2(s.x / 0.52, (1.0 - s.y) / 0.8)));
      float m2 = 1.0 - smoothstep(0.30, 1.0, length(vec2((1.0 - s.x) / 0.30, s.y / 0.40)));
      I *= mix(max(m1, m2), 1.0, uSet);                              // at the top only; once the page is scrolled the light spreads across the whole page
    }
  } else {
  I = clamp(I, 0.0, 1.0);
  I *= mix(0.4, 1.0, smoothstep(-0.9, 0.5, q.x));
  I *= mix(uGlow.z, uGlow.w, smoothstep(uGlow.x * uFieldC.y * 2.0, uGlow.y * uFieldC.y * 2.0, p.y));                 // keep the headline side calmer
  }
  // colour: the published ramp (cyan → blue → purple → pink) laid across the screen, with the same slow warp
  float g = clamp(0.5 + dot(q + (w - 0.5) * 0.9, vec2(cos(uF.w), sin(uF.w))) * 0.62 + (fbm(q * 0.7 + vec2(-tt, tt * 0.8)) - 0.5) * 0.5, 0.0, 1.0);
  if (uBot > 0.5) { vec2 s2 = vec2(p.x, p.y - uOrigin.y) / (uFieldC.xy * 2.0); g = clamp(s2.x * 1.05 + (w.x - 0.5) * 0.7 - (s2.y - 0.8) * 0.4 + dot(uPtr.zw, vec2(1.0, -0.6)) * 0.004 * exp(-dot((vec2(p.x, p.y - uOrigin.y) - uPtr.xy) / (uFieldC.y * 0.9), (vec2(p.x, p.y - uOrigin.y) - uPtr.xy) / (uFieldC.y * 0.9))), 0.0, 1.0); }
  if (uAbout > 1.5) g = g < 0.45 ? g / 0.45 * 0.7 : 0.7 + (g - 0.45) / 0.55 * 0.1;   // About: the whole cyan → blue → purple run fits on the left; the right stays purple (no pink)
  g = mix(uHue.x, uHue.y, g);
  vec3 c = ramp(g);
  c = mix(c, vec3(1.0), smoothstep(0.8, 1.0, I) * 0.3);        // a hot core, like light catching an edge
  gl_FragColor = vec4(min(uFloor + c * I * 0.8, vec3(1.0)), 1.0);
}`;

export class PixelBackground {
  _sy() { const y = this.reduced ? scrollY : scrollY * (1 - this.o.parallax); return Math.round(y * (this.dpr || 1)) / (this.dpr || 1); }   // effective (parallaxed) scroll

  constructor(canvas, opts = {}) {
    this.cv = canvas;
    this.o = Object.assign({
      speed: 1,           // mesh drift speed multiplier
      drift: 1,           // mesh drift amplitude multiplier
      about: 0,           // extra mesh shape with bottom: true: 1 = light also climbs the left edge and glows in the top-right corner; 2 = the same plus About's colour run (no pink on the right)
      linger: 1.8,        // seconds for pushed pixels to return home
      radius: 72,         // hover radius, css px
      zone: null,         // (event) => bool: limit pointer effects to part of the page
      push: 11,           // max distance pixels are pushed from the pointer, css px
      trail: 1.6,         // how much fast pointer motion drags pixels along
      springK: 170,       // spring stiffness (higher = snappier)
      springC: 11,        // spring damping (lower = bouncier)
      twinkle: 0.0,       // per-pixel shimmer (0 = off)
      mesh: 'field',      // 'field' = unified procedural mesh (default) | 'blobs' = the 20 Figma ellipses
      scale: 1.0,         // field: noise scale (higher = smaller colour pockets)
      warp: 0.45,         // field: domain-warp amount (organic-ness)
      contrast: 1.5,     // field: ramp contrast (higher = harder colour transitions)
      angle: -0.3,        // field: gradient direction in radians (−0.3 ≈ left → right, tilted up)
      shape: null,        // custom silhouette {x,y,w,h,d} in design px (default: the Enigma cube)
      parallax: 0.35,     // scroll parallax: the cube/field lags the page by this fraction (0 = locked to page)
      scrollDrift: 0.0006, // colour field drifts with scroll (mesh-time per css px)
      fps: 60,
      maxDpr: 2,
      intro: true,
      introSeconds: 2.4,
      hue: [0, 1],        // FIELD: which part of the colour ramp to use (0 = cyan … 1 = pink)
      glow: [1.3, 2.8, 1, 0.3],   // FIELD: light strength down the page: [from screen, to screen, strength before, strength after]
      bottom: false,      // FIELD: pool the light along the bottom of the screen (screen-locked)
      hover: false,       // FIELD: the colour splash under the pointer (off while the background is being designed)
      mode: 'cube',       // 'cube' = the cube silhouette + push | 'field' = whole page grey, colour splash under the pointer, no push
      cubeCentre: 'auto', // 'auto' = design position relative to page centre, or {x, y} page px of the cube's top-left
    }, opts);
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = (this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }));
    if (!gl) { this.ok = false; document.documentElement.classList.add('no-webgl'); return; }
    this.ok = true;
    this._build();
    this._cubeTex = gl.createTexture();
    this.pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, s: 0, ts: 0, a: 0, av: 0, vx: 0, vy: 0 };
    this._t = performance.now();
    this.pulses = [0, 0, 0, 0].map(() => [0, 0, -99, 0]); this._pi = 0; this.tr = new Float32Array(NTR * 4); this._ti = 0; this.trv = new Float32Array(NTR * 2); this._fieldTex = gl.createTexture(); this._fieldDirty = false;
    this.t0 = performance.now(); this.reveal = this.o.intro && !this.reduced ? 0 : 1; this.morph = 1; this.fade = 1; this.level = 1; this.tint = 0;
    this.visible = true; this._last = 0;
    this._phone = matchMedia('(pointer: coarse)').matches || innerWidth <= 700; this._scrollAt = 0;
    if (this._phone) addEventListener('scroll', () => { this._scrollAt = performance.now(); }, { passive: true });
    this._onResize = () => this.resize();
    addEventListener('resize', this._onResize);
    this.resize();
    if (!this.reduced) this._bind();
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this._loop(); }).observe(canvas);
    this._loop();
  }

  _build() {
    const gl = this.gl;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = (this.pr = gl.createProgram());
    this.blobs = this.o.mesh === 'blobs';
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, (this.blobs ? '#define BLOBS\n' : '') + (this.o.mode === 'field' ? '#define FIELD\n' : '') + FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // one oversized triangle
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['uRes', 'uDpr', 'uScroll', 'uTime', 'uBlob', 'uCol', 'uBase', 'uCube', 'uCubeBox', 'uDim', 'uDimHi', 'uAccent', 'uPointer', 'uRadius', 'uPulse', 'uReveal', 'uTex', 'uFlow', 'uFx', 'uHue', 'uLevel', 'uTint', 'uTwinkle', 'uRamp', 'uFieldC', 'uF', 'uMeshT', 'uVel', 'uPush', 'uTrail', 'uPulseOn', 'uDrift', 'uGrad', 'uField', 'uFieldBox', 'uRange', 'uTrBox']) this.u[n] = gl.getUniformLocation(pr, n);
    if (this.blobs) {
      const cols = new Float32Array(MESH.blobs.length * 4);
      MESH.blobs.forEach((b, i) => { cols.set([...hex(b.c), b.blur / 2], i * 4); });
      gl.uniform4fv(this.u.uCol, cols);
      gl.uniform3fv(this.u.uBase, hex(MESH.base));
    } else {
      // ramp = published Dark Pixels colours: Main → Blue 1 → Blue 2 → purple → pink
      gl.uniform3fv(this.u.uRamp, new Float32Array(['#12e0e9', '#3cceff', '#6d9bff', '#b37afa', '#fc8efa'].flatMap(hex)));
    }
    gl.uniform3fv(this.u.uDim, hex('#101214'));       // Dark Pixels/Grey
    gl.uniform3fv(this.u.uDimHi, hex('#1e2224'));     // tile "source2"
    gl.uniform3fv(this.u.uAccent, hex('#12e0e9'));    // Dark Pixels/Main  (tile "source3")
    gl.uniform1i(this.u.uCube, 0); gl.uniform1f(this.u.uDrift, 0);
    // deterministic drift parameters per blob (bigger blobs move less)
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    this.drift = MESH.blobs.map((b) => { const k = 1 / (1 + Math.max(b.w, b.h) / 900); return { ax: (50 + rnd() * 90) * k + 20, ay: (50 + rnd() * 90) * k + 20, wx: 0.16 + rnd() * 0.22, wy: 0.14 + rnd() * 0.2, px: rnd() * 6.283, py: rnd() * 6.283 }; });
    this.blobBuf = new Float32Array(MESH.blobs.length * 4);
    if (this.o.mode === 'field' && !this.blobs) {
      const pf = (this.pf = gl.createProgram());
      gl.attachShader(pf, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pf, sh(gl.FRAGMENT_SHADER, FRAG_FIELD)); gl.linkProgram(pf);
      if (!gl.getProgramParameter(pf, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pf));
      this.uf = {}; for (const n of ['uOrigin', 'uTime', 'uMeshT', 'uRamp', 'uFieldC', 'uF', 'uFloor', 'uGlow', 'uHue', 'uBot', 'uAbout', 'uPtr', 'uSet', 'uDim']) this.uf[n] = gl.getUniformLocation(pf, n);
      gl.useProgram(pf);
      gl.uniform3fv(this.uf.uRamp, new Float32Array(['#12e0e9', '#3cceff', '#6d9bff', '#b37afa', '#fc8efa'].flatMap(hex)));
      gl.uniform3fv(this.uf.uFloor, hex('#101214'));
      gl.useProgram(pr);
      this._gradTex = gl.createTexture(); this._fbo = gl.createFramebuffer();
      gl.uniform1i(this.u.uGrad, 2);
    }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** Rasterise the cube silhouette at 1 css px per texel, aligned to the grid. The shader clips each 6×6 square with it,
   *  so edge pixels are cut exactly like Figma's mask (not rounded to whole cells). */
  _buildCubeMask(ox, oy, scale) {
    const gl = this.gl, cx0 = Math.floor(ox / PITCH), cy0 = Math.floor(oy / PITCH);
    const S = this.o.shape || CUBE, cw = Math.ceil((ox + S.w * scale) / PITCH) - cx0 + 1, ch = Math.ceil((oy + S.h * scale) / PITCH) - cy0 + 1;
    const cv = document.createElement('canvas'); cv.width = cw * PITCH; cv.height = ch * PITCH;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(scale, 0, 0, scale, ox - cx0 * PITCH, oy - cy0 * PITCH);
    ctx.fillStyle = '#fff'; ctx.fill(new Path2D(S.d), 'nonzero');
    const rgba = ctx.getImageData(0, 0, cv.width, cv.height).data, data = new Uint8Array(cv.width * cv.height);
    for (let i = 0; i < data.length; i++) data[i] = rgba[i * 4 + 3];            // alpha = coverage
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this._cubeTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, cv.width, cv.height, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    this._box = [cx0, cy0, cw, ch]; this._off = this._off || { x: 0, y: 0 };
    gl.uniform4f(this.u.uCubeBox, cx0 + this._off.x / PITCH, cy0 + this._off.y / PITCH, cw, ch);
    // cells touched by the cube (stat only)
    let n = 0;
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { let hit = 0; for (let y = INSET; y < INSET + SQ && !hit; y++) for (let x = INSET; x < INSET + SQ; x++) if (data[(j * PITCH + y) * cv.width + i * PITCH + x] > 8) { hit = 1; break; } n += hit; }
    this.litCells = n;
  }

  /** Swap the silhouette ({x,y,w,h,d}, same 640×620 box as the cube) keeping position; tint = colour it in three bands. */
  setShape(shape, tint = 0, at = null) {
    this.o.shape = shape; this.tint = tint;
    const c = at ? { x: at.x, y: 0, scale: at.scale } : this.cubeOrigin;
    this._buildCubeMask(c.x, c.y, c.scale);
    if (this.reduced) this.render();
  }

  /** Slide the silhouette by (x, y) css px, in page space (cheap: only the mask box moves). */
  setShapeOffset(x, y) {
    this._off = { x, y };
    if (this._box) this.gl.uniform4f(this.u.uCubeBox, this._box[0] + x / PITCH, this._box[1] + y / PITCH, this._box[2], this._box[3]);
    if (this.reduced) this.render();
  }

  /** Bake the lingering push into a small texture (one texel per grid cell) so the shader does a single lookup per pixel. */
  _bakeField(t, sy) {
    const gl = this.gl, o = this.o, F = this._F, tr = this.tr, R = o.radius, range = o.push * 1.6 + 2;
    const oy = Math.floor(sy / PITCH) * PITCH;
    let live = false, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    F.dx.fill(0); F.dy.fill(0); F.best.fill(0); F.heat.fill(0);
    const field = o.mode === 'field';
    for (let j = 0; j < NTR; j++) {
      const q = j * 4, w = tr[q + 3], age = t - tr[q + 2];
      if (!(w > 0) || age >= o.linger * 1.45) continue;
      live = true; x0 = Math.min(x0, tr[q]); x1 = Math.max(x1, tr[q]); y0 = Math.min(y0, tr[q + 1]); y1 = Math.max(y1, tr[q + 1]);
      const cx0 = Math.max(0, Math.floor((tr[q] - R * 1.6) / PITCH)), cx1 = Math.min(F.nx - 1, Math.floor((tr[q] + R * 1.6) / PITCH));
      const cy0 = Math.max(0, Math.floor((tr[q + 1] - oy - R * 1.6) / PITCH)), cy1 = Math.min(F.ny - 1, Math.floor((tr[q + 1] - oy + R * 1.6) / PITCH));
      for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
        const px = (cx + 0.5) * PITCH, py = oy + (cy + 0.5) * PITCH, dx = px - tr[q], dy = py - tr[q + 1];
        const qd = Math.max(Math.abs(dx), Math.abs(dy)) / R; if (qd >= 1.6) continue;
        const h1 = hashJS(cx, cy + oy / PITCH), h2 = hashJS(cx + 17.3, cy + oy / PITCH + 17.3);
        const life = o.linger * (0.55 + 0.9 * h2); if (age >= life) continue;
        let k = 1 - age / life; k *= k;
        const i = cy * F.nx + cx;
        if (field) { const e = Math.hypot(dx, dy) / R; const hv = w * Math.exp(-e * e * 1.7) * k * (0.75 + 0.25 * h1); if (hv > F.heat[i]) F.heat[i] = hv; continue; }
        const m = o.push * w * Math.exp(-(qd ** 4)) * k * (0.5 + h1);
        if (m > F.best[i]) {
          F.best[i] = m;
          const vx = this.trv[j * 2] + (h1 - 0.5) * 0.5, vy = this.trv[j * 2 + 1] + (h2 - 0.5) * 0.5, vl = Math.hypot(vx, vy) || 1;   // travel direction + a little mess
          F.dx[i] = vx / vl * m; F.dy[i] = vy / vl * m;
        }
      }
    }
    if (live || this._fieldDirty) {
      for (let i = 0; i < F.nx * F.ny; i++) { F.px[i * 4] = Math.max(0, Math.min(255, Math.round((F.dx[i] / range * 0.5 + 0.5) * 255))); F.px[i * 4 + 1] = Math.max(0, Math.min(255, Math.round((F.dy[i] / range * 0.5 + 0.5) * 255))); F.px[i * 4 + 2] = Math.min(255, Math.round(F.heat[i] * 255)); }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this._fieldTex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, F.nx, F.ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, F.px);
      gl.activeTexture(gl.TEXTURE0);
      this._fieldDirty = live;
    }
    gl.uniform4f(this.u.uFieldBox, 0, oy, F.nx, F.ny); gl.uniform1f(this.u.uRange, range);
    const m = R * 1.6 + o.push; gl.uniform4f(this.u.uTrBox, x0 - m, y0 - m, x1 + m, y1 + m);
  }

  resize() {
    const gl = this.gl, dpr = Math.min(devicePixelRatio || 1, this.o.maxDpr), w = innerWidth, h = innerHeight;
    const nx = Math.ceil(w / PITCH) + 1, ny = Math.ceil(h / PITCH) + 2;
    this._F = { nx, ny, dx: new Float32Array(nx * ny), dy: new Float32Array(nx * ny), best: new Float32Array(nx * ny), heat: new Float32Array(nx * ny), px: new Uint8Array(nx * ny * 4).fill(128) };
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this._fieldTex);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0); gl.uniform1i(this.u.uField, 1); this._fieldDirty = true;
    if (this._gradTex) {
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this._gradTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
      for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this._fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this._gradTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0);
    }
    this.dpr = dpr; this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(this.u.uRes, this.cv.width, this.cv.height); gl.uniform1f(this.u.uDpr, dpr);
    // design is 1920 wide: keep it centred, and snap the shift to the grid so the cube stays in phase
    this.shift = Math.round((w - 1920) / 2 / PITCH) * PITCH;
    const scale = w >= 1700 ? 1 : w >= 1400 ? (innerHeight >= 960 ? 0.9 : 0.67) : w >= 1200 ? 0.58 : w >= 820 ? 0.78 : 0.5;     // fewer, same-size pixels on small screens
    const c = this.o.cubeCentre;
    // exact design position (1022, 169): the grid is global, so the cube needs no snapping, and the shift above is a multiple of the pitch
    const S = this.o.shape || CUBE;
    let ox = c === 'auto' ? S.x + this.shift + (S.w * (1 - scale)) / 2 : c.x;
    if (c === 'auto' && w < 1800) {                       // below the 1920 design: right edge of the shape on the page's right margin
      const g = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 96;
      const gp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) ? g : 96;
      ox = w - gp - S.w * scale - (innerHeight < 960 ? (w >= 1400 ? 100 : 64) : (w >= 1400 ? 64 : 10));
    }
    const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 128;
    const oy = c === 'auto' ? (w >= 1400 && w < 1800 && innerHeight < 960 ? hh + 68 : S.y - (scale < 1 && w < 1400 ? 16 : 0) + (w >= 1200 && w < 1400 ? 28 : 0)) : c.y;   // smaller screens: anchor the top so the shape stays inside the (shorter) hero
    this.cubeOrigin = { x: ox, y: oy, scale };
    this._buildCubeMask(ox, oy, scale);
    this.render();
  }

  _bind() {
    addEventListener('pointermove', (e) => { const p = this.pointer; if (this.o.zone && !this.o.zone(e)) { p.ts = 0; return; } p.tx = e.clientX; p.ty = e.clientY + this._sy(); p.ts = 1; if (p.x < -999) { p.x = p.tx; p.y = p.ty; } }, { passive: true });
    document.addEventListener('pointerleave', () => { this.pointer.ts = 0; });
    addEventListener('pointerdown', (e) => this.o.mode === 'field' || (this.o.zone && !this.o.zone(e)) ? 0 : this.pulse(e.clientX, e.clientY + this._sy()), { passive: true });
  }

  /** Ring wave from a page-space point (also used by the demo for click). */
  pulse(x, y, strength = 0.9) { this.pulses[this._pi] = [x, y, (performance.now() - this.t0) / 1000, strength]; this._pi = (this._pi + 1) % 4; }

  _loop = () => {
    if (!this.visible) return;
    this._raf = requestAnimationFrame(() => {
      const now = performance.now();
      // phones: full rate only while the page is scrolling (the background lags the scroll, so it must stay smooth); idle drift runs at 30 fps to save battery
      const fps = this._phone && now - (this._scrollAt || 0) > 400 ? Math.min(30, this.o.fps) : this.o.fps;
      if (!this.reduced && !this.driven && now - this._last >= 1000 / fps - 1) { this._last = now; this.render(); }
      if (!this.reduced) this._loop();
    });
  };

  /** Phones: true when this frame can be skipped (idle drift runs at 30 fps; scrolling keeps the full rate). Used by the scroll ticker in motion.js. */
  idleSkip() {
    if (!this._phone) return false;
    const now = performance.now();
    if (now - (this._scrollAt || 0) <= 400) return false;
    if (now - (this._idleAt || 0) < 1000 / 30 - 1) return true;
    this._idleAt = now; return false;
  }

  render() {
    const gl = this.gl, t = (performance.now() - this.t0) / 1000, o = this.o, p = this.pointer;
    const nowMs = performance.now(), dt = Math.min(0.05, (nowMs - this._t) / 1000); this._t = nowMs;
    const px0 = p.x, py0 = p.y;
    if (o.bottom) { const sy0 = scrollY, vs = this._lastSy == null ? 0 : sy0 - this._lastSy; this._lastSy = sy0; this._sv = vs; if (!this.reduced) { this._phT = (this._phT || 0) + Math.max(-60, Math.min(60, vs)) * 0.012; this._ph = (this._ph || 0) + (this._phT - (this._ph || 0)) * Math.min(1, dt * 5); } }   // scrolling moves the mesh: its clock follows the scroll position (reversible)
    if (o.bottom) { const tgt = this.reduced ? 0 : scrollY > innerHeight * 0.45 ? 1 : scrollY < innerHeight * 0.25 ? 0 : (this._tgt || 0); this._tgt = tgt; this.settle = (this.settle || 0) + (tgt - (this.settle || 0)) * Math.min(1, dt * 2.5); if (Math.abs(tgt - this.settle) < 0.002) this.settle = tgt; this._clk = (this._clk || 0) + dt * (1 - this.settle); }
    p.x += (p.tx - p.x) * 0.22; p.y += (p.ty - p.y) * 0.22;
    if (px0 > -999) { p.vx += ((p.x - px0) - p.vx) * 0.25; p.vy += ((p.y - py0) - p.vy) * 0.25; }
    const sp = Math.hypot(p.vx, p.vy), cap = sp > 22 ? 22 / sp : 1;                 // clamp drag so a flick can't fling pixels away
    p.av += (-o.springK * (p.a - p.ts) - o.springC * p.av) * dt; p.a += p.av * dt;   // damped spring: overshoot, then settle
    if (this.reveal < 1) this.reveal = Math.min(1, t / this.o.introSeconds);
    const T = this.reduced ? 0 : t * o.speed + this._sy() * o.scrollDrift, bl = this.blobBuf;
    if (!this.blobs) {
      const c = this.cubeOrigin, S = this.o.shape || CUBE, half = (S.w * c.scale) / 2;
      const fo = this._off || { x: 0, y: 0 };
      if (o.mode === 'field') gl.uniform3f(this.u.uFieldC, innerWidth / 2, this._sy() + innerHeight / 2, innerWidth * 0.36);
      else gl.uniform3f(this.u.uFieldC, c.x + half + fo.x, c.y + (S.h * c.scale) / 2 + fo.y, half);
      gl.uniform4f(this.u.uF, o.scale, o.warp, o.contrast, o.angle); gl.uniform1f(this.u.uMeshT, T);
    } else MESH.blobs.forEach((b, i) => {
      const d = this.drift[i];
      bl[i * 4] = MESH.origin[0] + b.x + b.w / 2 + this.shift + Math.sin(T * d.wx + d.px) * d.ax * o.drift;
      bl[i * 4 + 1] = MESH.origin[1] + b.y + b.h / 2 + Math.cos(T * d.wy + d.py) * d.ay * o.drift;
      bl[i * 4 + 2] = b.w / 2; bl[i * 4 + 3] = b.h / 2;
    });
    const idle = o.bottom && this.settle === 1 && this._p1done && Math.abs(this._sv || 0) < 0.3 && Math.abs((this._phT || 0) - (this._ph || 0)) < 0.01 && Math.hypot((this._lv || [0, 0])[0], (this._lv || [0, 0])[1]) < 0.4 && !(p.ts > 0 && Math.hypot(p.vx, p.vy) > 0.2);
    if (this.pf && !idle) {                                                  // pass 1: the colour of every pixel, one texel per grid cell
      const F = this._F, oy = Math.floor(this._sy() / PITCH) * PITCH;
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, this._fbo); gl.viewport(0, 0, F.nx, F.ny); gl.useProgram(this.pf);
      gl.uniform2f(this.uf.uOrigin, 0, oy); const tf = o.bottom ? (this._clk || 0) + (this._ph || 0) : t; gl.uniform1f(this.uf.uTime, tf); gl.uniform1f(this.uf.uMeshT, T); gl.uniform1f(this.uf.uSet, this.settle || 0); { const ph = (this._ph || 0) * 0.3, d = Math.min(1, Math.max(0, (0.5 + 0.5 * Math.sin(ph) - 0.4) / 0.45)); this._dim = (this._dim || 0) + (d * d * (3 - 2 * d) - (this._dim || 0)) * 0.12; gl.uniform1f(this.uf.uDim, this._dim); } this._p1done = this.settle === 1;
      gl.uniform3f(this.uf.uFieldC, innerWidth / 2, innerHeight / 2, innerWidth * 0.5); gl.uniform4fv(this.uf.uGlow, o.glow); gl.uniform2f(this.uf.uHue, o.hue[0], o.hue[1]); gl.uniform1f(this.uf.uBot, o.bottom ? 1 : 0); gl.uniform1f(this.uf.uAbout, +o.about || 0);
      { const lv = this._lv || (this._lv = [0, 0]), on = p.ts > 0 && p.x > -999;
        lv[0] = Math.max(-110, Math.min(110, lv[0] * 0.972 + (on ? p.vx : 0) * 0.16)); lv[1] = Math.max(-110, Math.min(110, lv[1] * 0.972 + (on ? p.vy : 0) * 0.16));
        gl.uniform4f(this.uf.uPtr, p.x, p.y - this._sy(), lv[0], lv[1]); } gl.uniform4f(this.uf.uF, o.scale, o.warp, o.contrast, o.angle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.useProgram(this.pr); gl.enable(gl.BLEND);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.blobs) gl.uniform4fv(this.u.uBlob, bl);
    gl.uniform1f(this.u.uScroll, this._sy()); gl.uniform1f(this.u.uTime, t);
    gl.uniform3f(this.u.uPointer, p.x, p.y, p.a); gl.uniform1f(this.u.uRadius, o.radius);
    gl.uniform2f(this.u.uVel, p.vx * cap, p.vy * cap); gl.uniform1f(this.u.uPush, o.push); gl.uniform1f(this.u.uTrail, o.trail);
    gl.uniform4fv(this.u.uPulse, new Float32Array(this.pulses.flat()));
    gl.uniform1f(this.u.uPulseOn, this.pulses.some((u) => u[3] > 0 && t - u[2] < 2.2) ? 1 : 0);
    // record pointer trail samples (spaced by distance so a long slow return is still covered)
    if (p.ts > 0 && p.x > -999 && (o.mode !== 'field' || o.hover)) {
      const last = (this._ti + NTR - 1) % NTR, tr = this.tr, i = last * 4, sp0 = Math.hypot(p.vx, p.vy);
      const a = Math.min(1, Math.max(0, p.a)) * Math.min(1, sp0 / 3);          // movement effect: only a moving pointer pushes
      if (a > 0.02) {
        const near = tr[i + 3] > 0 && Math.hypot(tr[i] - p.x, tr[i + 1] - p.y) < o.radius * 0.4 && t - tr[i + 2] < o.linger;
        if (near) { if (a >= tr[i + 3]) { tr[i + 2] = t; tr[i + 3] = a; this.trv[last * 2] = p.vx / sp0; this.trv[last * 2 + 1] = p.vy / sp0; } }
        else { const k = this._ti * 4; tr[k] = p.x; tr[k + 1] = p.y; tr[k + 2] = t; tr[k + 3] = a; this.trv[this._ti * 2] = p.vx / sp0; this.trv[this._ti * 2 + 1] = p.vy / sp0; this._ti = (this._ti + 1) % NTR; }
      }
    }
    this._bakeField(t, this._sy());
    gl.uniform1f(this.u.uReveal, Math.min(this.reveal, this.morph, this.fade)); gl.uniform1f(this.u.uTex, this.tex || 0); { const f = [1, 0, 0, 0], h = this.hue || [0.07, 0.88, 0.91]; gl.uniform4f(this.u.uFx, f[0], f[1], f[2], f[3]); gl.uniform3f(this.u.uHue, h[0], h[1], h[2]); } gl.uniform1f(this.u.uFlow, this.flow || 0); gl.uniform1f(this.u.uLevel, this.level); gl.uniform1f(this.u.uTint, this.tint); gl.uniform1f(this.u.uTwinkle, o.twinkle);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() { cancelAnimationFrame(this._raf); removeEventListener('resize', this._onResize); }
}
