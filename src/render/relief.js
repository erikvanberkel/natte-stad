// Seams, flaps, studs and creases, drawn as height maps and turned into textures:
// red and green hold the slope, blue the shade in the hollows, alpha where the second colour goes.
import * as THREE from 'three';
import { clamp, makeRng } from '../core/util.js';
import { smooth } from './bones.js';
import { spend } from './thrift.js';

const rng = makeRng(1123); const TABLE = Float32Array.from({ length: 4096 }, () => rng.next() * 2 - 1);
const mod = (a, n) => ((a % n) + n) % n;
// Smooth noise between -1 and 1 that repeats every `wrap` steps sideways.
export function noise(x, y, wrap = 512) {
  const i = Math.floor(x); const j = Math.floor(y); let f = x - i; let g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  const a = mod(i, wrap); const b = mod(i + 1, wrap); const h = (p, q) => TABLE[(p * 73 + q * 419 + 9999) & 4095];
  return (h(a, j) * (1 - f) + h(b, j) * f) * (1 - g) + (h(a, j + 1) * (1 - f) + h(b, j + 1) * f) * g;
}

// A crease from one end to the other, and from its middle outwards to three times its width: sharp as in rubber, or round as in soft cloth.
const ALONG = Float32Array.from({ length: 257 }, (_, i) => Math.sin((Math.PI * i) / 256) ** 0.8); const across = (fn) => Float32Array.from({ length: 256 }, (_, i) => fn(i / 85));
const SHARP = across((q) => Math.exp(-(q ** 1.4)) - 0.42 * Math.exp(-1.5 * (q - 1.6) ** 2)); const SOFT = across((q) => Math.exp(-0.9 * q * q) - 0.3 * Math.exp(-1.6 * (q - 1.8) ** 2));

// A piece of cloth on the map. Everything is drawn in metres, heights in millimetres; it runs round sideways.
class Part {
  constructor(map, x0, x1, wide, high) { Object.assign(this, { map, x0, w: x1 - x0, wide, high, sx: wide / (x1 - x0), sy: high / map.n }); this.thin = 0.62 * Math.max(this.sx, this.sy); } // thin: the finest line that this map can show
  each(x0, y0, x1, y1, fn) {
    const { n, h } = this.map; const j1 = Math.min(n - 1, Math.ceil(y1 / this.sy)); const i1 = Math.min(Math.ceil(x1 / this.sx), Math.floor(x0 / this.sx) + this.w - 1);
    for (let j = Math.max(0, Math.floor(y0 / this.sy)); j <= j1; j++) for (let i = Math.floor(x0 / this.sx); i <= i1; i++) { const k = j * n + this.x0 + mod(i, this.w); h[k] += fn((i + 0.5) * this.sx, (j + 0.5) * this.sy, k) ?? 0; }
    return this;
  }
  all(fn) { return this.each(0, 0, this.wide, this.high, fn); }
  // fn(distance to the line, distance along it)
  line(pts, reach, fn) {
    const { map: { n, h }, sx, sy } = this; let run = 0;
    for (let q = 1; q < pts.length; q++) {
      const [ax, ay] = pts[q - 1]; const [bx, by] = pts[q]; const dx = bx - ax; const dy = by - ay; const l = Math.hypot(dx, dy) || 1e-9; const from = run; run += l;
      const j1 = Math.min(n - 1, Math.ceil((Math.max(ay, by) + reach) / sy)); const x0 = Math.min(ax, bx) - reach; const x1 = Math.max(ax, bx) + reach; const band = Math.abs(dy) > 1e-6 ? (reach * l) / Math.abs(dy) : 1e9;
      for (let j = Math.max(0, Math.floor((Math.min(ay, by) - reach) / sy)); j <= j1; j++) {
        // Of a slanting line, only the strip close to it.
        const y = (j + 0.5) * sy; const mid = band < 1e8 ? ax + ((y - ay) * dx) / dy : 0; const i0 = Math.floor(Math.max(x0, mid - band) / sx); const i1 = Math.min(Math.ceil(Math.min(x1, mid + band) / sx), i0 + this.w - 1);
        for (let i = i0; i <= i1; i++) {
          const px = (i + 0.5) * sx - ax; const py = y - ay; const t = (px * dx + py * dy) / (l * l); if ((t < 0 && q > 1) || t > 1) continue; // each point belongs to one segment only, so joints are not drawn twice
          const c = t > 0 ? t : 0; const ex = px - dx * c; const ey = py - dy * c; const d = Math.sqrt(ex * ex + ey * ey); if (d < reach) h[j * n + this.x0 + mod(i, this.w)] += fn(d, from + c * l);
        }
      }
    }
    return this;
  }
  // Two edges sewn together, with a row of stitches on either side.
  seam(pts, { deep = 1.1, rows = [0.006], wide = 0.0016 } = {}) {
    const fine = Math.max(0.0011, this.thin); wide = Math.max(wide, fine);
    return this.line(pts, 0.014 + fine, (d, t) => {
      let h = -deep * Math.exp(-((d / wide) ** 2)) + deep * 0.35 * Math.exp(-(((d - 0.004) / 0.003) ** 2));
      for (const r of rows) h -= 0.4 * Math.exp(-(((d - r) / fine) ** 2)) * (0.65 + 0.35 * Math.cos((t / 0.0045) * 6.283));
      return h;
    });
  }
  stitches(pts, deep = 0.45) { const fine = Math.max(0.0011, this.thin); return this.line(pts, 0.005 + fine, (d, t) => -deep * Math.exp(-((d / fine) ** 2)) * (0.65 + 0.35 * Math.cos((t / 0.0045) * 6.283))); }
  // A piece of cloth on top, with round corners r and its edge stitched down.
  flap(x0, y0, x1, y1, { r = 0.012, lift = 2.2, soft = 0.0018, sewn = 0.005, ink = 0 } = {}) {
    const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; const hx = (x1 - x0) / 2 - r; const hy = (y1 - y0) / 2 - r;
    return this.each(x0 - 0.01, y0 - 0.01, x1 + 0.01, y1 + 0.01, (x, y, k) => {
      const qx = Math.abs(x - cx) - hx; const qy = Math.abs(y - cy) - hy; const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
      if (ink && d < 0) this.map.ink[k] = ink;
      return lift * smooth(soft, -soft, d) - (sewn ? 0.45 * Math.exp(-(((d + sewn) / 0.0012) ** 2)) : 0) + 0.5 * Math.exp(-(((d + 0.0025) / 0.002) ** 2));
    });
  }
  stud(x, y, r = 0.0062, lift = 1.8, ink = 0) {
    return this.each(x - r * 2, y - r * 2, x + r * 2, y + r * 2, (px, py, k) => {
      const d = Math.hypot(px - x, py - y) / r; if (d < 1 && ink) this.map.ink[k] = ink;
      return d < 1 ? lift * Math.sqrt(1 - d * d * 0.8) - 0.5 * Math.exp(-(((d - 0.6) / 0.12) ** 2)) : -0.7 * Math.exp(-(((d - 1.1) / 0.25) ** 2));
    });
  }
  // Printed words, `size` metres high, around (x, y).
  text(words, x, y, size) {
    const w = Math.ceil(this.wide / this.sx); const c = document.createElement('canvas'); const h = Math.ceil((size * 1.3) / this.sy); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.font = `900 ${Math.round(size / this.sy)}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.translate(w / 2, h / 2); g.scale(this.sy / this.sx, 1); g.fillText(words, 0, 0); const d = g.getImageData(0, 0, w, h).data; const i0 = Math.round(x / this.sx - w / 2); const j0 = Math.round(y / this.sy - h / 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = d[(j * w + i) * 4 + 3]; if (a) { const k = (j0 + j) * this.map.n + this.x0 + mod(i0 + i, this.w); this.map.ink[k] = Math.max(this.map.ink[k], a); } }
    return this;
  }
  // A crease: a ridge with a hollow on either side, running out at both ends. (x, y) is its middle, `long` half its length, `bend` how far the middle lies beside the straight line.
  crease(x, y, long, turn, bend, wide, high, shape = SHARP) {
    const { map: { n, h }, sx, sy } = this; const c = Math.cos(turn); const s = Math.sin(turn); const reach = wide * 3; const side = reach + Math.abs(bend); const tall = Math.abs(s) * long + side; const half = Math.abs(c) * long + side; const j1 = Math.min(n - 1, Math.ceil((y + tall) / sy));
    for (let j = Math.max(0, Math.floor((y - tall) / sy)); j <= j1; j++) {
      const py = (j + 0.5) * sy - y; const slant = Math.abs(s) > 0.05; const mid = slant ? (py * c) / s : 0; const band = slant ? side / Math.abs(s) : half; const i0 = Math.floor((x + Math.max(-half, mid - band)) / sx); const i1 = Math.min(Math.ceil((x + Math.min(half, mid + band)) / sx), i0 + this.w - 1);
      for (let i = i0; i <= i1; i++) { const px = (i + 0.5) * sx - x; const t = (px * c + py * s) / long; if (t <= -1 || t >= 1) continue; const d = Math.abs(py * c - px * s - bend * (1 - t * t)); if (d < reach) h[j * n + this.x0 + mod(i, this.w)] += high * ALONG[((t + 1) * 128) | 0] * shape[((d / wide) * 85) | 0]; }
    }
    return this;
  }
  // Many of them: n creases inside a field, about `turn` radians from level, give or take `play`.
  creases(n, x0, y0, x1, y1, { turn = 0, play = 0.5, long = [0.08, 0.2], wide = [0.005, 0.011], high = [1, 2.4], seed = 1, soft = false }) {
    const r = makeRng(seed);
    for (let k = 0; k < n; k++) {
      const x = r.range(x0, x1); const y = r.range(y0, y1); const a = turn + r.range(-play, play); const l = r.range(...long) / 2;
      this.crease(x, y, l, a, r.range(-0.2, 0.2) * l, r.range(...wide), r.range(...high), soft ? SOFT : SHARP);
    }
    return this;
  }
  // Soft irregular dents: `size` in metres, mostly along or across.
  crumple(high, sizeX, sizeY, seed = 0) {
    const { map: { n: N, h }, w, sx, sy } = this; const n = Math.max(1, Math.round(this.wide / sizeX)); const kx = n / this.wide; const ky = 1 / sizeY; const at = (x, y) => { const a = noise(x * kx, y * ky + seed * 17.3, n); const b = noise(x * kx * 2, y * ky * 2.1 + seed * 31.7, n * 2); return high * ((1 - Math.abs(a) * 1.6) * 0.7 + b * 0.35); };
    // Worked out at every few points, with a smooth line through them.
    const few = (size) => 2 ** Math.max(0, Math.min(4, Math.floor(Math.log2(size / 12)))); const p = few(sizeX / sx); const q = few(sizeY / sy); const rows = Math.ceil(N / q) + 3; const cols = w / p; const row = new Float32Array(cols); const fine = new Float32Array(rows * w);
    for (let j = 0; j < rows; j++) { for (let i = 0; i < cols; i++) row[i] = at((i * p + 0.5) * sx, ((j - 1) * q + 0.5) * sy); for (let i = 0; i < w; i++) { const c = Math.floor(i / p); fine[j * w + i] = smoothly(row[(c + cols - 1) % cols], row[c], row[(c + 1) % cols], row[(c + 2) % cols], i / p - c); } }
    for (let j = 0; j < N; j++) { const c = Math.floor(j / q); const t = j / q - c; const o = c * w; const k = j * N + this.x0; for (let i = 0; i < w; i++) h[k + i] += smoothly(fine[o + i], fine[o + w + i], fine[o + 2 * w + i], fine[o + 3 * w + i], t); }
    return this;
  }
}
const smoothly = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

export class Relief {
  constructor(n) { this.n = n; this.h = new Float32Array(n * n); this.ink = new Uint8Array(n * n); this.parts = []; }
  // The columns x0 to x1 (as shares of the width) are a piece of cloth of so many metres.
  part(x0, x1, wide, high) { const p = new Part(this, Math.round(x0 * this.n), Math.round(x1 * this.n), wide, high); this.parts.push(p); return p; }
  bake(out, at) {
    const { n, h, ink } = this;
    for (const { x0, w, sx, sy } of this.parts) {
      // Shade: how far a point lies below its surroundings, close by and in the big folds.
      const around = (r) => blur(h, n, x0, w, Math.max(1, Math.round(r / sx)), Math.max(1, Math.round(r / sy))); const low = around(0.008); const wide = around(0.022);
      for (let j = 0; j < n; j++) {
        const up = Math.max(0, j - 1) * n; const down = Math.min(n - 1, j + 1) * n;
        for (let i = 0; i < w; i++) {
          const k = j * n + x0 + i; const a = j * n + x0 + (i ? i - 1 : w - 1); const b = j * n + x0 + (i < w - 1 ? i + 1 : 0);
          const dx = (h[a] - h[b]) / (sx * 2000); const dy = (h[up + x0 + i] - h[down + x0 + i]) / (sy * 2000); const l = 127 / Math.sqrt(1 + dx * dx + dy * dy); const o = at + k * 4;
          out[o] = 128 + dx * l; out[o + 1] = 128 + dy * l; out[o + 2] = 255 * clamp(1 - (low[k] - h[k]) * 0.2 - Math.max(0, wide[k] - h[k]) * 0.16, 0.25, 1); out[o + 3] = ink[k];
        }
      }
    }
  }
}
// Twice a running average, first sideways and round, then along.
function blur(h, n, x0, w, rx, ry) {
  const a = new Float32Array(n * n); const b = new Float32Array(n * n); const sum = new Float32Array(w); const kx = 1 / (2 * rx + 1); const ky = 1 / (2 * ry + 1);
  for (let j = 0; j < n; j++) { const r = j * n + x0; let s = 0; for (let i = -rx; i <= rx; i++) s += h[r + mod(i, w)]; for (let i = 0; i < w; i++) { a[r + i] = s * kx; const on = i + rx + 1; const off = i - rx; s += h[r + (on < w ? on : on - w)] - h[r + (off < 0 ? off + w : off)]; } }
  const line = (j) => (j < 0 ? 0 : j > n - 1 ? n - 1 : j) * n + x0;
  for (let j = -ry; j <= ry; j++) { const r = line(j); for (let i = 0; i < w; i++) sum[i] += a[r + i]; }
  for (let j = 0; j < n; j++) { const r = j * n + x0; const on = line(j + ry + 1); const off = line(j - ry); for (let i = 0; i < w; i++) { b[r + i] = sum[i] * ky; sum[i] += a[on + i] - a[off + i]; } }
  return b;
}
export function reliefTexture(maps) {
  const n = maps[0].n; const data = new Uint8Array(n * n * 4 * maps.length); maps.forEach((m, i) => m.bake(data, i * n * n * 4));
  const t = spend(new THREE.DataArrayTexture(data, n, n, maps.length)); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
