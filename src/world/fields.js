// Streets as smooth curves, and distances to them on a grid of one metre. Everything on the ground follows from those:
// where the kerb runs, where the fronts of the houses stand and what is water.
import { clamp } from '../core/util.js';

// Points every `step` metres along a smooth curve through pts (centripetal Catmull-Rom, no loops or overshoot).
// marks[i] is the index in the result of the i-th given point.
export function curve(pts, step = 3, closed = false) {
  const n = pts.length; const out = []; const marks = [];
  const P = (i) => { if (closed) return pts[(i + n) % n]; if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]; if (i >= n) return [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]; return pts[i]; };
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; const k = (p, q) => Math.max(1e-4, Math.hypot(q[0] - p[0], q[1] - p[1]) ** 0.5);
    const t1 = k(a, b); const t2 = t1 + k(b, c); const t3 = t2 + k(c, d); const m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    marks.push(out.length);
    for (let j = 0; j < m; j++) {
      const t = t1 + ((t2 - t1) * j) / m; const mix = (p, q, s0, s1) => { const u = (t - s0) / (s1 - s0); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
      const A1 = mix(a, b, 0, t1); const A2 = mix(b, c, t1, t2); const A3 = mix(c, d, t2, t3); out.push(mix(mix(A1, A2, 0, t2), mix(A2, A3, t1, t3), t1, t2));
    }
  }
  marks.push(out.length); out.push([...(closed ? pts[0] : pts[n - 1])]);
  return { pts: out, marks };
}

// A line with lengths along it, to look up points and directions by distance.
export class Path {
  constructor(pts) {
    this.pts = pts; this.s = [0];
    for (let i = 1; i < pts.length; i++) this.s.push(this.s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.len = this.s[pts.length - 1];
  }
  seg(s) { let lo = 0; let hi = this.s.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (this.s[m] <= s) lo = m; else hi = m - 1; } return lo; }
  // Position at s metres, `off` metres to the right of it, and the direction there.
  at(s, off = 0) {
    const i = this.seg(clamp(s, 0, this.len)); const a = this.pts[i]; const b = this.pts[i + 1]; const l = this.s[i + 1] - this.s[i] || 1e-9; const u = (s - this.s[i]) / l;
    // Directions blend from bend to bend, so that a line beside the curve is as smooth as the curve.
    const d = (k) => { const p = this.pts[Math.max(0, k - 1)]; const q = this.pts[Math.min(this.pts.length - 1, k + 1)]; const m = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9; return [(q[0] - p[0]) / m, (q[1] - p[1]) / m]; };
    const p = d(i); const q = d(i + 1); const v = clamp(u, 0, 1); let dx = p[0] + (q[0] - p[0]) * v; let dz = p[1] + (q[1] - p[1]) * v; const m = Math.hypot(dx, dz) || 1e-9; dx /= m; dz /= m;
    return { x: a[0] + (b[0] - a[0]) * u - dz * off, z: a[1] + (b[1] - a[1]) * u + dx * off, dx, dz };
  }
  // Nearest point on the line, or on the part from s0 to s1: how far along, how far away, and how far to the right.
  near(x, z, s0 = 0, s1 = this.len) {
    let best = { d: Infinity, s: 0, side: 0, x: 0, z: 0 };
    for (let i = s0 > 0 ? this.seg(s0) : 0; i < this.pts.length - 1 && this.s[i] <= s1; i++) {
      const [ax, az] = this.pts[i]; const [bx, bz] = this.pts[i + 1]; const ux = bx - ax; const uz = bz - az; const l = this.s[i + 1] - this.s[i] || 1e-9;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / (l * l), 0, 1); const px = ax + ux * t; const pz = az + uz * t; const d = Math.hypot(x - px, z - pz);
      if (d < best.d) best = { d, s: this.s[i] + l * t, side: ((z - az) * ux - (x - ax) * uz) / l, x: px, z: pz };
    }
    return best;
  }
}

// Numbers on the corners of a grid of one metre, read smoothly in between.
export class Grid {
  constructor(world, fill = 0) { this.x0 = world.minX; this.z0 = world.minZ; this.w = world.maxX - world.minX + 1; this.h = world.maxZ - world.minZ + 1; this.v = new Float32Array(this.w * this.h).fill(fill); }
  at(x, z) {
    const u = clamp(x - this.x0, 0, this.w - 1.001); const v = clamp(z - this.z0, 0, this.h - 1.001); const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; const k = j * this.w + i; const g = this.v;
    return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + this.w] * (1 - a) + g[k + this.w + 1] * a) * b;
  }
}
// Two distances into one, with the corner between them rounded off with radius r.
export const round = (a, b, r) => (a >= r && b >= r ? Math.min(a, b) : Math.max(r, Math.min(a, b)) - Math.hypot(Math.max(r - a, 0), Math.max(r - b, 0)));

const FAR = 34;
// Distance to the kerb (negative on the road) and to the line where the fronts stand, for streets with { path, half, walk, closed }.
export function streetFields(world, streets) {
  const kerb = new Grid(world, FAR); const front = new Grid(world, FAR); const { w, h, x0, z0 } = kerb; const n = w * h;
  const k2 = new Float32Array(n).fill(FAR); const f2 = new Float32Array(n).fill(FAR); const own = new Uint8Array(n);
  const best = new Float32Array(n); const stamp = new Uint16Array(n); const seen = new Int32Array(n);
  streets.forEach((s, id) => {
    const P = s.path.pts; let count = 0; const R = s.half + FAR;
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, az] = P[i]; const [bx, bz] = P[i + 1]; const l = Math.hypot(bx - ax, bz - az) || 1e-9; const ux = (bx - ax) / l; const uz = (bz - az) / l;
      const first = i === 0 && !s.closed; const last = i === P.length - 2 && !s.closed; const m = 5;
      // The strip beside this piece, a little longer than the piece so that bends leave no gaps.
      const cx = [ax - ux * m, bx + ux * m]; const cz = [az - uz * m, bz + uz * m]; const ex = Math.abs(uz) * R; const ez = Math.abs(ux) * R;
      const i0 = Math.max(0, Math.ceil(Math.min(...cx) - ex - x0)); const i1 = Math.min(w - 1, Math.floor(Math.max(...cx) + ex - x0)); const j0 = Math.max(0, Math.ceil(Math.min(...cz) - ez - z0)); const j1 = Math.min(h - 1, Math.floor(Math.max(...cz) + ez - z0));
      for (let j = j0; j <= j1; j++) for (let q = i0; q <= i1; q++) {
        const px = q + x0 - ax; const pz = j + z0 - az; const t = px * ux + pz * uz; if (t < -m || t > l + m) continue;
        const side = Math.abs(px * uz - pz * ux); if (side > R) continue;
        const over = t < 0 ? -t : t > l ? t - l : 0;
        // A street ends square at the junction where it stops, so that it does not bulge out on the far side.
        const d = over && ((t < 0 && first) || (t > l && last)) ? side + 3 * over : Math.hypot(side, over);
        const k = j * w + q; if (stamp[k] !== id + 1) { stamp[k] = id + 1; best[k] = d; seen[count++] = k; } else if (d < best[k]) best[k] = d;
      }
    }
    for (let c = 0; c < count; c++) {
      const k = seen[c]; const d = best[k] - s.half; const f = d - s.walk;
      if (d < kerb.v[k]) { k2[k] = kerb.v[k]; kerb.v[k] = d; own[k] = id + 1; } else if (d < k2[k]) k2[k] = d;
      if (f < front.v[k]) { f2[k] = front.v[k]; front.v[k] = f; } else if (f < f2[k]) f2[k] = f;
    }
  });
  for (let k = 0; k < n; k++) { if (k2[k] < 5) kerb.v[k] = round(kerb.v[k], k2[k], 5); if (f2[k] < 1.2) front.v[k] = round(front.v[k], f2[k], 1.2); }
  return { kerb, front, own };
}

// Height of a line [[x, z], ...] at x, for lines that run from west to east.
export function heightAt(line) {
  const c = curve(line, 4).pts; const lo = Math.ceil(c[0][0]); const out = new Float32Array(Math.floor(c[c.length - 1][0]) - lo + 1); let i = 0;
  for (let k = 0; k < out.length; k++) { const x = lo + k; while (i < c.length - 2 && c[i + 1][0] < x) i++; out[k] = c[i][1] + ((c[i + 1][1] - c[i][1]) * (x - c[i][0])) / (c[i + 1][0] - c[i][0] || 1e-9); }
  return (x) => { const u = clamp(x - lo, 0, out.length - 1.001); const k = Math.floor(u); return out[k] + (out[k + 1] - out[k]) * (u - k); };
}

// Outlines of where a grid is above `level`, as { pts, closed }. That area lies to the right of the line, so an outline round it runs clockwise on a map.
export function contours(grid, level = 0) {
  const { v, w, h, x0, z0 } = grid; const next = new Map(); const to = new Set(); const mix = (a, b) => (level - a) / (b - a || 1e-9);
  // Grid lines get a number: 2k for the one going east from corner k, 2k + 1 for the one going south.
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const k = j * w + i; const a = v[k] > level; const b = v[k + 1] > level; const c = v[k + w + 1] > level; const d = v[k + w] > level;
    if (a === b && b === c && c === d) continue;
    const top = 2 * k; const left = top + 1; const right = left + 2; const bottom = 2 * (k + w); const link = (p, q) => { next.set(p, q); to.add(q); };
    const out = []; const into = [];
    if (a !== b) (a ? out : into).push(top); if (b !== c) (b ? out : into).push(right); if (c !== d) (c ? out : into).push(bottom); if (d !== a) (d ? out : into).push(left);
    if (out.length === 1) link(out[0], into[0]);
    else { const joined = (v[k] + v[k + 1] + v[k + w] + v[k + w + 1]) / 4 > level; if (a) { link(top, joined ? right : left); link(bottom, joined ? left : right); } else { link(right, joined ? bottom : top); link(left, joined ? top : bottom); } }
  }
  const point = (e) => { const k = e >> 1; const i = k % w; const j = (k - i) / w; return e & 1 ? [x0 + i, z0 + j + mix(v[k], v[k + w])] : [x0 + i + mix(v[k], v[k + 1]), z0 + j]; };
  const lines = []; const starts = [...next.keys()].filter((e) => !to.has(e));
  const follow = (e, closed) => { const pts = []; while (e !== undefined) { pts.push(point(e)); const n = next.get(e); next.delete(e); e = n; } if (closed) pts.pop(); if (pts.length > 2) lines.push({ pts, closed }); };
  for (const e of starts) follow(e, false);
  while (next.size) follow(next.keys().next().value, true);
  return lines;
}
// The same line with a point every `step` metres or so, and the first point repeated at the end when it is closed.
export function even(pts, step = 1, closed = true) {
  const p = new Path(closed ? [...pts, pts[0]] : pts); const n = Math.max(3, Math.round(p.len / step)); const out = [];
  let i = 0; for (let k = 0; k <= n; k++) { const s = (p.len * k) / n; while (i < p.pts.length - 2 && p.s[i + 1] < s) i++; const u = (s - p.s[i]) / (p.s[i + 1] - p.s[i] || 1e-9); out.push([p.pts[i][0] + (p.pts[i + 1][0] - p.pts[i][0]) * u, p.pts[i][1] + (p.pts[i + 1][1] - p.pts[i][1]) * u]); }
  return out;
}
