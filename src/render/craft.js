// A modelling kit for the landmarks: flat, turned, swept and curved shapes that end up in compact piles of triangles. Every corner knows
// its place, its normal, where it lies on the surface in metres (for the relief), its colour with ambient shade, and what it is made of.
import * as THREE from 'three';

const { PI, hypot, cos, sin, max, min, abs, round, sqrt } = Math; const TAU = PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); // much faster than Math.hypot
const unit = (a) => { const l = norm(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const mix = (a, b, t) => a + (b - a) * t; export const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Corners and triangles in typed arrays that grow. speck: for a heap that is only seen from afar, the size in metres that nobody notices from there;
// what is smaller is left out, and round shapes get half as many sides.
export class Heap {
  constructor(speck = 0) { this.n = 0; this.m = 0; this.cap = 0; this.speck = speck; this.least = max(1e-9, speck * speck); this.index = new Uint32Array(3072); this.grow(1024); }
  grow(cap) {
    const old = this.cap ? this : null; this.cap = cap;
    for (const [k, size, Type] of [['position', 3, Float32Array], ['normal', 4, Int8Array], ['uv', 2, Float32Array], ['tint', 4, Uint8Array], ['skin', 4, Uint8Array]]) {
      const a = new Type(cap * size); if (old) a.set(this[k]); this[k] = a;
    }
  }
  room(n, m) {
    if (this.n + n > this.cap) this.grow(max(this.cap * 2, this.n + n));
    if (this.m + m > this.index.length) { const old = this.index; this.index = new Uint32Array(max(old.length * 2, this.m + m)); this.index.set(old); }
  }
  // The finished shape. The heap is empty afterwards, because functions that live on, like the one that turns a radar, may still hold on to it.
  geometry() {
    const g = new THREE.BufferGeometry(); const { n } = this; const set = (k, size, whole) => g.setAttribute(k, new THREE.BufferAttribute(this[k].slice(0, n * size), size, whole));
    set('position', 3, false); set('normal', 4, true); set('uv', 2, false); set('tint', 4, true); set('skin', 4, true);
    g.setIndex(new THREE.BufferAttribute(new (n < 65536 ? Uint16Array : Uint32Array)(this.index.subarray(0, this.m)), 1)); this.n = this.m = this.cap = 0; this.index = new Uint32Array(0); this.grow(0); return g;
  }
}

// Outlines in a plane, anticlockwise.
export const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// The same for a plan of points [x, z] with the south side first, anticlockwise as seen from above.
export const plot = (x0, z0, x1, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
export const circle = (x, y, r, n = 24, a0 = 0) => Array.from({ length: n }, (_, i) => [x + cos(a0 + (i / n) * TAU) * r, y + sin(a0 + (i / n) * TAU) * r]);
// Points on an arc, both ends included.
export const arc = (x, y, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + cos(a) * r, y + sin(a) * r]; });
// An opening w wide from y0 up to springing height y1 with a pointed (sharp: how far the arcs' centres lie beyond the middle, in half widths) or round arch.
export function arched(x, w, y0, y1, sharp = 0, n = 6) {
  const h = w / 2; const R = h * (1 + sharp); const top = Math.acos((h * sharp) / R); const P = [[x - h, y0], [x + h, y0]];
  for (let i = 0; i <= n; i++) P.push([x - h * sharp + cos((top * i) / n) * R, y1 + sin((top * i) / n) * R]);
  for (let i = n - 1; i >= 0; i--) P.push([x + h * sharp - cos((top * i) / n) * R, y1 + sin((top * i) / n) * R]);
  return P;
}
// A line in space whose corners are rounded off, starting r before and ending r after each.
export const softened = (P, r, n = 6) => P.flatMap((p, i) => {
  if (!i || i === P.length - 1) return [p]; const [a, b] = [sub(P[i - 1], p), sub(P[i + 1], p)]; const [u, v] = [a, b].map((q) => unit(q).map((k) => k * min(r, norm(q) * 0.48)));
  return Array.from({ length: n + 1 }, (_, j) => { const t = j / n; return p.map((c, k) => c + u[k] * (1 - t) * (1 - t) + v[k] * t * t); });
});
export const grown = (P, d) => P.map((p, i) => { // every side moved outwards by d
  const a = P[(i + P.length - 1) % P.length]; const b = P[(i + 1) % P.length]; const n1 = [p[1] - a[1], a[0] - p[0]]; const n2 = [b[1] - p[1], p[0] - b[0]]; const l1 = hypot(...n1) || 1; const l2 = hypot(...n2) || 1;
  const nx = n1[0] / l1 + n2[0] / l2; const ny = n1[1] / l1 + n2[1] / l2; const k = (d * 2) / max(0.6, nx * nx + ny * ny); return [p[0] + nx * k, p[1] + ny * k];
});

const HOME = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
// Shapes are described in their own frame; at() gives a frame inside this one. wash: how strongly floodlight falls on it after dark, 0 to 1, or a function that tells it by the height in the city.
export class Craft {
  constructor(heap = new Heap(), m = HOME) {
    this.heap = heap; this.m = m; this.wash = 0; const X = [m[0], m[1], m[2]]; const Y = [m[3], m[4], m[5]]; const Z = [m[6], m[7], m[8]]; const a = cross(Y, Z);
    this.flip = dot(X, a) < 0; const f = this.flip ? -1 : 1; this.k = [...a, ...cross(Z, X), ...cross(X, Y)].map((v) => v * f);
  }
  frame(o, X, Y, Z) {
    const m = this.m; const D = (v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; const p = D(o);
    const c = new Craft(this.heap, [...D(X), ...D(Y), ...D(Z), p[0] + m[9], p[1] + m[10], p[2] + m[11]]); c.wash = this.wash; return c;
  }
  // Turned round the upright axis first, then tipped round its x and its z axis.
  at(x, y, z, yaw = 0, pitch = 0, roll = 0, size = 1) {
    const [a, b, c, d, e, f] = [cos(yaw), sin(yaw), cos(pitch), sin(pitch), cos(roll), sin(roll)]; const Y = ([p, q, r]) => [(p * a + r * b) * size, q * size, (-p * b + r * a) * size];
    return this.frame([x, y, z], Y([e, f * c, f * d]), Y([-f, e * c, e * d]), Y([0, -d, c]));
  }
  scaled(x, y, z) { return this.frame([0, 0, 0], [x, 0, 0], [0, y, 0], [0, 0, z]); }
  lit(wash) { const c = Object.create(this); c.wash = wash; return c; }
  world(x, y, z) { const m = this.m; return [m[0] * x + m[3] * y + m[6] * z + m[9], m[1] * x + m[4] * y + m[7] * z + m[10], m[2] * x + m[5] * y + m[8] * z + m[11]]; }

  put(x, y, z, nx, ny, nz, u, v, s, shade = 1) {
    const h = this.heap; const { m, k } = this; const i = h.n++; const p = i * 3; const q = i * 4; const { position: P, normal: N, tint: t, skin: e } = h;
    P[p] = m[0] * x + m[3] * y + m[6] * z + m[9]; P[p + 1] = m[1] * x + m[4] * y + m[7] * z + m[10]; P[p + 2] = m[2] * x + m[5] * y + m[8] * z + m[11];
    const a = k[0] * nx + k[3] * ny + k[6] * nz; const b = k[1] * nx + k[4] * ny + k[7] * nz; const c = k[2] * nx + k[5] * ny + k[8] * nz; const l = 127 / (sqrt(a * a + b * b + c * c) || 1); const w = this.wash;
    N[q] = a * l; N[q + 1] = b * l; N[q + 2] = c * l; h.uv[i * 2] = u; h.uv[i * 2 + 1] = v; const d = shade * 255;
    t[q] = s.r; t[q + 1] = s.g; t[q + 2] = s.b; t[q + 3] = d < 0 ? 0 : d > 255 ? 255 : d; e[q] = s.cloth + 32 * round(7 * (typeof w === 'function' ? w(P[p + 1]) : w)); e[q + 1] = s.rough;
    e[q + 2] = s.metal; e[q + 3] = s.glow; return i;
  }
  tri(a, b, c) { const h = this.heap; h.index[h.m++] = a; h.index[h.m++] = this.flip ? c : b; h.index[h.m++] = this.flip ? b : c; }
  sides(n, least) { return this.heap.speck ? max(least, round(n / 2)) : n; }
  // A fan over the last n corners.
  close(n) { const a = this.heap.n - n; for (let k = 2; k < n; k++) this.tri(a, a + k - 1, a + k); }

  // A flat convex shape, corners anticlockwise as seen from outside. shade: ambient light, one number or one per corner; uv: place on the surface, else metres along and up.
  flat(pts, s, shade = 1, uv = null) {
    let nx = 0; let ny = 0; let nz = 0; const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i]; const q = pts[(i + 1) % n]; nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]); }
    const l = sqrt(nx * nx + ny * ny + nz * nz); if (l < this.heap.least) return; nx /= l; ny /= l; nz /= l; const e = sqrt(nx * nx + nz * nz); const ax = e < 0.01 ? 1 : nz / e;
    const az = e < 0.01 ? 0 : -nx / e; const ux = ny * az;
    const uy = nz * ax - nx * az; const uz = -ny * ax;
    this.heap.room(n, n * 3);
    for (let i = 0; i < n; i++) {
      const p = pts[i]; this.put(p[0], p[1], p[2], nx, ny, nz, uv ? uv[i][0] : p[0] * ax + p[2] * az, uv ? uv[i][1] : p[0] * ux + p[1] * uy + p[2] * uz, s, shade.length ? shade[i] : shade);
    }
    this.close(n);
  }
  // From corner to corner. skip: letters of the sides that are left out (x X y Y z Z, capitals for the far side). low: ambient light at the foot.
  box(x0, y0, z0, x1, y1, z1, s, skip = '', low = 1, top = s) {
    const A = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]; const S = [low, low, 1, 1];
    const f = (a, b, c, d, t, h) => this.flat([A[a], A[b], A[c], A[d]], t, h);
    if (!skip.includes('Z')) f(0, 1, 2, 3, s, S); if (!skip.includes('z')) f(4, 5, 6, 7, s, S); if (!skip.includes('X')) f(1, 4, 7, 2, s, S); if (!skip.includes('x')) f(5, 0, 3, 6, s, S);
    if (!skip.includes('Y')) f(3, 2, 7, 6, top, 1); if (!skip.includes('y')) f(5, 4, 1, 0, s, low * 0.7);
  }
  // Standing on y with its middle at x, z.
  block(x, y, z, w, h, d, s, skip = 'y', low = 1, top = s) { this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, s, skip, low, top); }
  // A block whose edges are taken off, for stone and cast parts seen from nearby.
  dressed(x, y, z, w, h, d, s, e = 0.03, low = 1) {
    const X = w / 2; const Z = d / 2; const R = (i, y1) => [[-X + i, Z - i], [X - i, Z - i], [X - i, -Z + i], [-X + i, -Z + i]].map((p) => [x + p[0], y1, z + p[1]]);
    const corner = (y0, y1, e0, e1) => {
      const P = (q) => [[-X + q, Z], [X - q, Z], [X, Z - q], [X, -Z + q], [X - q, -Z], [-X + q, -Z], [-X, -Z + q], [-X, Z - q]]; const a = P(e0); const b = P(e1);
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8; this.flat([[x + a[i][0], y0, z + a[i][1]], [x + a[j][0], y0, z + a[j][1]], [x + b[j][0], y1, z + b[j][1]], [x + b[i][0], y1, z + b[i][1]]], s, [low, low, 1, 1]);
      }
      return b;
    };
    const b = corner(y, y + h - e, e, e); const t = R(e, y + h); this.flat(t, s);
    for (let i = 0; i < 4; i++) {
      const p = b[(i * 2) % 8]; const q = b[(i * 2 + 1) % 8]; const r = b[(i * 2 + 2) % 8]; const V = (g) => [x + g[0], y + h - e, z + g[1]]; const n = t[(i + 1) % 4];
      this.flat([V(p), V(q), n, t[i]], s); this.flat([V(q), V(r), n], s);
    }
  }
  // Bar with a square section from a to b, w wide and h high. grain: planks run along it; rivets: a row of them runs along the middle of every side.
  beam(a, b, w, h, s, { cap = true, up = [0, 1, 0], grain = false, rivets = false, shade = 1, w1 = w, h1 = h } = {}) {
    const d = unit(sub(b, a)); let S = cross(d, up); if (norm(S) < 0.05) S = cross(d, [1, 0, 0]); S = unit(S); const V = cross(S, d); const L = norm(sub(b, a));
    const P = (p, i, j, x, y) => [p[0] + (S[0] * i * x + V[0] * j * y) / 2, p[1] + (S[1] * i * x + V[1] * j * y) / 2, p[2] + (S[2] * i * x + V[2] * j * y) / 2];
    const ring = [[1, -1], [1, 1], [-1, 1], [-1, -1]]; let e = 0;
    for (let k = 0; k < 4; k++) {
      const [i, j] = ring[k]; const [m, n] = ring[(k + 1) % 4]; const wide = k % 2 ? w : h;
      this.flat([P(a, i, j, w, h), P(b, i, j, w1, h1), P(b, m, n, w1, h1), P(a, m, n, w, h)], s, shade, grain ? [[e, 0], [e, L], [e + wide, L], [e + wide, 0]] : rivets ? [[0, -wide / 2], [L, -wide / 2], [L, wide / 2], [0, wide / 2]] : null);
      e += wide;
    }
    if (cap) { this.flat(ring.map(([i, j]) => P(a, i, j, w, h)), s, shade); this.flat(ring.map(([i, j]) => P(b, -i, j, w1, h1)), s, shade); }
  }
  // A box section with its corners taken off along a line of points; size(t) gives width, height and chamfer for t from 0 to 1. Plates run along it.
  loft(pts, size, s, { up = [0, 0, 1], shade = 1, cap = true } = {}) {
    const n = pts.length; const run = [0]; for (let i = 1; i < n; i++) run.push(run[i - 1] + norm(sub(pts[i], pts[i - 1])));
    const ring = pts.map((p, i) => {
      const d = unit(sub(pts[min(n - 1, i + 1)], pts[max(0, i - 1)])); const S = unit(cross(d, up)); const V = cross(S, d); const [w, h, c] = size(run[i] / run[n - 1]);
      return [[-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c], [-w / 2, -h / 2 + c]].map(([x, y]) => [0, 1, 2].map((k) => p[k] + S[k] * x + V[k] * y));
    });
    for (let k = 0; k < 8; k++) {
      let e = 0; for (let j = 0; j < k; j++) e += norm(sub(ring[0][j + 1], ring[0][j])); const wide = norm(sub(ring[0][(k + 1) % 8], ring[0][k]));
      for (let i = 0; i < n - 1; i++) {
        const m = (k + 1) % 8; this.flat([ring[i][k], ring[i + 1][k], ring[i + 1][m], ring[i][m]], s, shade, [[run[i], e], [run[i + 1], e], [run[i + 1], e + wide], [run[i], e + wide]]);
      }
    }
    if (cap) { this.flat(ring[0], s, shade); this.flat([...ring[n - 1]].reverse(), s, shade); }
  }
  // Steel girder: two flanges and a web.
  girder(a, b, w, h, t, s, up = [0, 1, 0], shade = 1) {
    const d = unit(sub(b, a)); let S = cross(d, up); if (norm(S) < 0.05) S = cross(d, [1, 0, 0]); S = unit(S); const V = cross(S, d); const M = (p, k) => [p[0] + V[0] * k, p[1] + V[1] * k, p[2] + V[2] * k];
    for (const k of [-1, 1]) this.beam(M(a, (k * (h - t)) / 2), M(b, (k * (h - t)) / 2), w, t, s, { up, shade }); this.beam(a, b, t, h - t * 2, s, { up, cap: false, shade: shade * 0.8 });
  }
  // Round bar from a to b.
  pipe(a, b, r, s, seg = 8, r1 = r, cap = false) {
    if (norm(sub(b, a)) * max(r, r1) * 4 < this.heap.least) return; seg = this.sides(seg, 4); const d = unit(sub(b, a)); let X = cross(d, [0, 1, 0]); if (norm(X) < 0.05) X = [1, 0, 0]; X = unit(X);
    const Z = cross(X, d); const L = norm(sub(b, a)); const q = (r - r1) / L;
    this.heap.room((seg + 1) * 4, seg * 12); const o = this.heap.n;
    for (let i = 0; i <= seg; i++) {
      const t = (i / seg) * TAU; const [x, y, z] = [0, 1, 2].map((j) => X[j] * cos(t) - Z[j] * sin(t)); const u = t * max(r, r1);
      this.put(a[0] + x * r, a[1] + y * r, a[2] + z * r, x + d[0] * q, y + d[1] * q, z + d[2] * q, u, 0, s);
      this.put(b[0] + x * r1, b[1] + y * r1, b[2] + z * r1, x + d[0] * q, y + d[1] * q, z + d[2] * q, u, L, s);
    }
    for (let i = 0; i < seg; i++) { const k = o + i * 2; this.tri(k, k + 2, k + 3); this.tri(k, k + 3, k + 1); }
    if (cap) for (const [p, e, g] of [[a, -1, r], [b, 1, r1]]) {
      for (let i = 0; i < seg; i++) {
        const t = ((e > 0 ? i : -i) / seg) * TAU;
        this.put(p[0] + (X[0] * cos(t) - Z[0] * sin(t)) * g, p[1] + (X[1] * cos(t) - Z[1] * sin(t)) * g, p[2] + (X[2] * cos(t) - Z[2] * sin(t)) * g, d[0] * e, d[1] * e, d[2] * e, cos(t) * g, sin(t) * g, s);
      }
      this.close(seg);
    }
  }
  // A round bar along any line. r may be a function of 0 to 1.
  tube(pts, r, s, seg = 6, closed = false) {
    if (this.heap.speck && pts.length > 6) pts = pts.filter((_, i) => i % 2 === 0 || (!closed && i === pts.length - 1)); seg = this.sides(seg, 3); const n = pts.length;
    const R = typeof r === 'function' ? r : () => r; const rows = closed ? n + 1 : n; let N = null; let len = 0; this.heap.room(rows * (seg + 1), rows * seg * 6); const o = this.heap.n;
    for (let i = 0; i < rows; i++) {
      const p = pts[i % n]; const d = unit(sub(closed || i < n - 1 ? pts[(i + 1) % n] : p, closed ? pts[(i + n - 1) % n] : i ? pts[i - 1] : p));
      if (!N) { N = cross(d, [0, 1, 0]); if (norm(N) < 0.05) N = cross(d, [1, 0, 0]); } const k = dot(N, d); N = unit([N[0] - d[0] * k, N[1] - d[1] * k, N[2] - d[2] * k]); const B = cross(d, N);
      if (i) len += norm(sub(p, pts[(i - 1) % n])); const q = R(rows > 1 ? i / (rows - 1) : 0);
      for (let j = 0; j <= seg; j++) {
        const t = (j / seg) * TAU; const x = N[0] * cos(t) + B[0] * sin(t); const y = N[1] * cos(t) + B[1] * sin(t); const z = N[2] * cos(t) + B[2] * sin(t);
        this.put(p[0] + x * q, p[1] + y * q, p[2] + z * q, x, y, z, t * q, len, s);
      }
    }
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < seg; j++) { const a = o + i * (seg + 1) + j; const b = a + seg + 1; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
  }
  // Turned on a lathe round the upright axis: outline [radius, height] from the foot up. Corners sharper than about 35 degrees stay sharp.
  lathe(P, seg, s, { a0 = 0, a1 = TAU, flat = false, shade = null } = {}) {
    if (!flat) seg = this.sides(seg, 6); let v = 0;
    const S = P.slice(1).map((p, i) => { const l = hypot(p[0] - P[i][0], p[1] - P[i][1]) || 1; return [(p[1] - P[i][1]) / l, (P[i][0] - p[0]) / l, l]; });
    const big = P.reduce((m, p) => max(m, p[0]), 0);
    for (let i = 0; i < S.length; i++) {
      const c = S[i]; const join = (o) => (o && o[0] * c[0] + o[1] * c[1] > 0.82 ? unit([o[0] + c[0], o[1] + c[1], 0]) : c); const n0 = join(S[i - 1]); const n1 = join(S[i + 1]);
      const [p, q] = [P[i], P[i + 1]]; this.heap.room(seg * 4 + 4, seg * 6); const o = this.heap.n; const d0 = shade ? shade[i] : 1; const d1 = shade ? shade[i + 1] : 1;
      for (let j = 0; j <= seg; j++) {
        const put = (a, b) => {
          const x = sin(a); const z = cos(a); const nx = sin(b); const nz = cos(b); this.put(x * p[0], p[1], z * p[0], nx * n0[0], n0[1], nz * n0[0], a * big, v, s, d0);
          this.put(x * q[0], q[1], z * q[0], nx * n1[0], n1[1], nz * n1[0], a * big, v + c[2], s, d1);
        };
        const a = a0 + ((a1 - a0) * j) / seg; const h = (a1 - a0) / seg / 2; if (flat) { if (j < seg) { put(a, a + h); put(a + h * 2, a + h); } } else put(a, a);
      }
      for (let j = 0; j < seg; j++) { const k = o + j * (flat ? 4 : 2); if (p[0] > 1e-5) this.tri(k, k + 2, k + 3); if (q[0] > 1e-5) this.tri(k, k + 3, k + 1); if (p[0] <= 1e-5 && q[0] <= 1e-5) break; }
      v += c[2];
    }
  }
  // Curved surface: f(u, v) gives a point for u and v from 0 to 1, u to the right and v up as seen from outside. s, and shade, may depend on u and v; uv: place on the surface, else metres.
  sheet(nu, nv, f, s, { uv = null, shade = 1, ringU = false, inside = false } = {}) {
    nu = this.sides(nu, ringU ? 6 : 1); nv = this.sides(nv, 1); const G = []; for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) row.push(f(i / nu, j / nv)); G.push(row); }
    const far = (i, j) => G[min(nv, max(0, j))][ringU ? (i + nu) % nu : min(nu, max(0, i))]; const U = []; const V = Array(nu + 1).fill(0); this.heap.room((nu + 1) * (nv + 1), nu * nv * 6); const o = this.heap.n;
    for (let j = 0; j <= nv; j++) {
      let a = 0; U.length = 0; for (let i = 0; i <= nu; i++) { if (i) a += norm(sub(G[j][i], G[j][i - 1])); U.push(a); if (j) V[i] += norm(sub(G[j][i], G[j - 1][i])); } const half = a / 2;
      for (let i = 0; i <= nu; i++) {
        const du = sub(far(i + 1, j), far(i - 1, j)); const dv = sub(far(i, j + 1), far(i, j - 1)); let n = cross(du, dv);
        if (norm(n) < 1e-9) n = cross(sub(far(i + 1, j ? j - 1 : 1), far(i - 1, j ? j - 1 : 1)), dv); n = unit(n); const p = G[j][i]; const k = inside ? -1 : 1;
        const [a1, b1] = uv ? uv(i / nu, j / nv) : [U[i] - half, V[i]];
        this.put(p[0], p[1], p[2], n[0] * k, n[1] * k, n[2] * k, a1, b1, typeof s === 'function' ? s(i / nu, j / nv) : s, typeof shade === 'function' ? shade(i / nu, j / nv) : shade);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = o + j * (nu + 1) + i; const b = a + nu + 1; if (inside) { this.tri(a, b + 1, a + 1); this.tri(a, b, b + 1); } else { this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    }
  }
  // A plate in the plane of x and y between z0 and z1, seen from +z. holes: outlines cut out of it. soft: the sides of the outline are curved.
  plate(P, z0, z1, s, { holes = [], back = false, front = true, sides = true, edge = s, shade = 1, inner = 0.8, soft = false } = {}) {
    const all = [P, ...holes].flat(); const V2 = (p) => new THREE.Vector2(p[0], p[1]); let F = null;
    const tris = () => (F ??= P.length < 5 && !holes.length ? (P.length === 3 ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]]) : THREE.ShapeUtils.triangulateShape(P.map(V2), holes.map((h) => h.map(V2))));
    const face = (z, k) => {
      this.heap.room(all.length, tris().length * 3); const o = this.heap.n; for (const p of all) this.put(p[0], p[1], z, 0, 0, k, p[0] * k, p[1], s, shade);
      for (const [a, b, c] of tris()) {
        const w = (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) - (all[b][1] - all[a][1]) * (all[c][0] - all[a][0]); if (w * k > 0) this.tri(o + a, o + b, o + c);
        else this.tri(o + a, o + c, o + b);
      }
    };
    if (front) face(z1, 1); if (back) face(z0, -1); if (!sides || abs(z1 - z0) < this.heap.speck) return;
    const wall = (Q, k, dark) => { // k: 1 outside, -1 the sides of a hole
      let u = 0; const n = Q.length;
      const N = Q.map((p, i) => { const q = Q[(i + 1) % n]; const l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[1] - p[1]) / l) * k, ((p[0] - q[0]) / l) * k, l]; });
      const near = (a, b) => (soft && a[0] * b[0] + a[1] * b[1] > 0.8 ? unit([a[0] + b[0], a[1] + b[1], 0]) : a);
      this.heap.room(n * 4, n * 6);
      for (let i = 0; i < n; i++) {
        const p = Q[i]; const q = Q[(i + 1) % n]; const a = near(N[i], N[(i + n - 1) % n]); const b = near(N[i], N[(i + 1) % n]); const l = N[i][2]; const o = this.heap.n;
        const up = abs(N[i][0]) > 0.7; const T = (e, z, g) => (up ? [z * g, e[1]] : [u + (e === q ? l : 0), z]);
        for (const [e, z, m, d] of [[p, z1, a, 1], [q, z1, b, 1], [q, z0, b, dark], [p, z0, a, dark]]) { const [x1, y1] = T(e, z, N[i][0] > 0 ? -1 : 1); this.put(e[0], e[1], z, m[0], m[1], 0, x1, y1, edge, shade * d); }
        if (k > 0) { this.tri(o, o + 2, o + 1); this.tri(o, o + 3, o + 2); } else { this.tri(o, o + 1, o + 2); this.tri(o, o + 2, o + 3); } u += l; }
    };
    wall(P, 1, 1); for (const h of holes) wall(h, -1, inner);
  }
  // A flat strip w wide along a line in the plane of x and y, from z0 (back) to z1 (front): frames, tracery, mouldings round an arch.
  strip(P, w, z0, z1, s, { closed = false, shade = 1, bevel = 0 } = {}) {
    const n = P.length;
    const side = P.map((p, i) => {
      const a = closed ? P[(i + n - 1) % n] : P[max(0, i - 1)]; const b = closed ? P[(i + 1) % n] : P[min(n - 1, i + 1)]; const e = [p[0] - a[0], p[1] - a[1]]; const f = [b[0] - p[0], b[1] - p[1]];
      const le = hypot(...e); const lf = hypot(...f); const u = le ? [e[1] / le, -e[0] / le] : [f[1] / lf, -f[0] / lf]; const v = lf ? [f[1] / lf, -f[0] / lf] : u;
      const m = [u[0] + v[0], u[1] + v[1]]; const k = 2 / max(0.5, m[0] * m[0] + m[1] * m[1]); return [m[0] * k, m[1] * k];
    });
    const q = (i, k, z) => { const p = P[i % n]; const d = side[i % n]; return [p[0] + d[0] * k, p[1] + d[1] * k, z]; }; const h = w / 2; let u = 0;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = i + 1; const l = hypot(P[j % n][0] - P[i][0], P[j % n][1] - P[i][1]); const T = [[u, 0], [u + l, 0], [u + l, w], [u, w]]; const g = h - bevel;
      this.flat([q(i, g, z1), q(j, g, z1), q(j, -g, z1), q(i, -g, z1)], s, shade, T);
      if (bevel) {
        this.flat([q(i, h, z1 - bevel), q(j, h, z1 - bevel), q(j, g, z1), q(i, g, z1)], s, shade, T); this.flat([q(i, -g, z1), q(j, -g, z1), q(j, -h, z1 - bevel), q(i, -h, z1 - bevel)], s, shade, T);
      }
      this.flat([q(i, h, z0), q(j, h, z0), q(j, h, z1 - bevel), q(i, h, z1 - bevel)], s, shade * 0.85, T); this.flat([q(i, -h, z1 - bevel), q(j, -h, z1 - bevel), q(j, -h, z0), q(i, -h, z0)], s, shade * 0.85, T); u += l;
    }
  }
  // A moulding round a plan of points [x, z] (anticlockwise as seen from above, so the outside is on the right-hand side of a walk along it). shape: points [out, up] from the bottom up.
  course(plan, y, shape, s, { closed = true, shade = 1, flip = false } = {}) {
    const P = flip ? [...plan].reverse() : plan; const n = P.length;
    const N = P.map((p, i) => { const q = P[(i + 1) % n]; const l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
    const out = P.map((p, i) => {
      const a = !closed && i === n - 1 ? N[i - 1] : N[i]; const b = !closed && i === 0 ? N[0] : N[(i + n - 1) % n]; const m = [a[0] + b[0], a[1] + b[1]];
      const k = 2 / max(0.4, m[0] * m[0] + m[1] * m[1]); return [m[0] * k, m[1] * k];
    });
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n;
      for (let k = 0; k < shape.length - 1; k++) {
        const [a, b] = [shape[k], shape[k + 1]]; const Q = (t, e) => [P[t][0] + out[t][0] * e[0], y + e[1], P[t][1] + out[t][1] * e[0]]; this.flat([Q(i, a), Q(j, a), Q(j, b), Q(i, b)], s, shade);
      }
    }
    if (!closed && shape.length > 2) for (const [p, m, e] of [[P[0], N[0], 1], [P[n - 1], N[n - 2], -1]]) this.frame([p[0], y, p[1]], [m[0], 0, m[1]], [0, 1, 0], [-m[1] * e, 0, m[0] * e]).plate(shape, 0, 0, s, { sides: false, shade });
  }
  // Upright walls round a plan of points [x, z], in the same order.
  walls(plan, y0, y1, s, { closed = true, low = 1, flip = false, high = 1 } = {}) {
    const P = flip ? [...plan].reverse() : plan; const n = P.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = P[i]; const b = P[(i + 1) % n]; this.flat([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], s, [low, low, high, high]);
    }
  }
  // A flat lid over a plan, seen from above.
  lid(plan, y, s, shade = 1) { this.flat(plan.map((p) => [p[0], y, p[1]]), s, shade); }
  ball(x, y, z, r, s, seg = 12, sy = 1) {
    this.sheet(seg, max(4, round(seg * 0.6)), (u, v) => {
      const a = u * TAU; const b = (v - 0.5) * PI; return [x + sin(a) * cos(b) * r, y + sin(b) * r * sy, z + cos(a) * cos(b) * r];
    }, s, { ringU: true });
  }
  // Ladder from a to b, rungs along the direction side.
  ladder(a, b, side, s, { w = 0.42, step = 0.3, t = 0.045, hoops = 0, out = null } = {}) {
    const S = unit(side); const d = sub(b, a); const L = norm(d); const n = round(L / step); const P = (k, e, o = 0) => [0, 1, 2].map((i) => a[i] + d[i] * k + S[i] * e + (out ? out[i] * o : 0));
    for (const e of [-w / 2, w / 2]) this.beam(P(0, e), P(1, e), t, t, s, { cap: false });
    for (let i = 1; i < n; i++) this.beam(P(i / n, -w / 2), P(i / n, w / 2), 0.025, 0.025, s, { cap: false });
    // The cage round a tall ladder.
    if (hoops) {
      const m = Math.floor((L - 2.4) / hoops); const R = (k, t1) => P(k, cos(t1) * 0.36, 0.05 + sin(t1) * 0.62);
      for (let i = 0; i <= m; i++) {
        const k = (2.4 + i * hoops) / L; const ring = Array.from({ length: 7 }, (_, q) => R(k, (q / 6) * PI));
        for (let q = 0; q < 6; q++) this.beam(ring[q], ring[q + 1], 0.05, 0.012, s, { cap: false, up: d });
      }
      for (const q of [1, 2, 3, 4, 5]) this.beam(R(2.4 / L, (q / 6) * PI), R((2.4 + m * hoops) / L, (q / 6) * PI), 0.04, 0.012, s, { cap: false, up: out });
    }
  }
  // Handrail on posts along points [x, y, z]; rails: heights of the bars.
  railing(pts, h, s, { every = 1.8, rails = [0.5, 1], t = 0.045, seg = 5 } = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]]; const L = norm(sub(b, a)); if (L < 0.05) continue; const n = max(1, round(L / every));
      const P = (k, e) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + e, a[2] + (b[2] - a[2]) * k];
      for (let k = i ? 1 : 0; k <= n; k++) this.pipe(P(k / n, 0), P(k / n, h), t / 2, s, 5); for (const r of rails) this.pipe(P(0, h * r), P(1, h * r), (r === 1 ? t : t * 0.7) / 2, s, seg);
    }
  }
  // Four corner posts tied by diagonals, between a and b. w0, w1: width at either end; d0, d1: depth.
  lattice(a, b, w0, w1, n, s, { t = 0.12, thin = t * 0.6, d0 = w0, d1 = w1, up = [0, 1, 0], round = false, faces = 'abcd' } = {}) {
    const d = unit(sub(b, a)); let S = cross(d, up); if (norm(S) < 0.05) S = cross(d, [1, 0, 0]); S = unit(S); const V = cross(S, d);
    const P = (k, i, j) => { const w = mix(w0, w1, k) / 2; const e = mix(d0, d1, k) / 2; return [0, 1, 2].map((q) => mix(a[q], b[q], k) + S[q] * i * w + V[q] * j * e); };
    const bar = (p, q, r) => (round ? this.pipe(p, q, r / 2, s, 6) : this.beam(p, q, r, r, s, { cap: false })); const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const c of C) bar(P(0, ...c), P(1, ...c), t);
    C.forEach((c, k) => {
      if (!faces.includes('abcd'[k])) return; const e = C[(k + 1) % 4];
      for (let i = 0; i < n; i++) { bar(P(i / n, ...(i % 2 ? c : e)), P((i + 1) / n, ...(i % 2 ? e : c)), thin); if (i) bar(P(i / n, ...c), P(i / n, ...e), thin); }
    });
  }
  // A flight of open steps from a to b with stringers, w wide; where it hardly climbs, a gangway with treads.
  steps(a, b, w, s, { tread = 0.26, rail = 0, plate = s } = {}) {
    const d = sub(b, a); const n = max(1, round(abs(d[1]) / 0.19), round(hypot(d[0], d[2]) / 0.3)); const h = unit([d[0], 0, d[2]]); const S = [-h[2], 0, h[0]];
    const P = (k, e, y = 0) => [a[0] + d[0] * k + S[0] * e, a[1] + d[1] * k + y, a[2] + d[2] * k + S[2] * e];
    for (const e of [-w / 2, w / 2]) this.beam(P(0, e), P(1, e), 0.04, 0.24, s, { cap: false });
    for (let i = 1; i <= n; i++) {
      const k = (i - 0.5) / n; const p = P(k, 0);
      this.beam([p[0] - h[0] * tread * 0.5, p[1] + d[1] / n / 2, p[2] - h[2] * tread * 0.5], [p[0] + h[0] * tread * 0.5, p[1] + d[1] / n / 2, p[2] + h[2] * tread * 0.5], w, 0.035, plate);
    }
    if (rail) for (const e of [-w / 2, w / 2]) this.railing([P(0, e), P(1, e)], rail, s);
  }
}

// Makes the same shapes in two frames at once: one to look at from nearby and one from afar.
export class Twin {
  constructor(near, far) { this.near = near; this.far = far; }
  world(...p) { return this.near.world(...p); }
}
for (const k of ['frame', 'at', 'scaled', 'lit']) Twin.prototype[k] = function (...p) { return new Twin(this.near[k](...p), this.far[k](...p)); };
for (const k of ['flat', 'box', 'block', 'dressed', 'beam', 'loft', 'girder', 'pipe', 'tube', 'lathe', 'sheet', 'plate', 'strip', 'course', 'walls', 'lid', 'ball', 'ladder', 'railing', 'lattice', 'steps']) {
  Twin.prototype[k] = function (...p) { this.near[k](...p); this.far[k](...p); };
}
