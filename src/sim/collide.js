// Flat (x, z) collision: static boxes, posts and convex outlines in a spatial hash, oriented boxes for vehicles.
import { clamp } from '../core/util.js';
import { side } from '../world/shape.js';

const CELL = 16;
const key = (i, j) => (i + 512) * 1024 + (j + 512);

// The straight sides of a { poly } collider; a building keeps its shape, so they are worked out once.
const sides = (c) => (c.sides ??= c.poly.map((p, i) => side(p, c.poly[(i + 1) % c.poly.length])));

export class StaticWorld {
  constructor(colliders) {
    this.cells = new Map();
    this.list = []; this.mark = []; // the marks are kept here, because several games can share one city
    this.stamp = 0;
    for (const c of colliders) this.add(c);
  }
  add(c) {
    const n = this.list.push(c) - 1; this.mark.push(0);
    let x0; let x1; let z0; let z1;
    if (c.poly) { x0 = z0 = Infinity; x1 = z1 = -Infinity; for (const [x, z] of c.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } } else {
      if (c.r === undefined) { c.sin = Math.sin(c.yaw ?? 0); c.cos = Math.cos(c.yaw ?? 0); }
      const ex = c.r ?? Math.abs(c.hx * c.cos) + Math.abs(c.hz * c.sin); const ez = c.r ?? Math.abs(c.hx * c.sin) + Math.abs(c.hz * c.cos);
      x0 = c.x - ex; x1 = c.x + ex; z0 = c.z - ez; z1 = c.z + ez;
    }
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) {
      for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) {
        const k = key(i, j);
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(n);
      }
    }
  }
  query(x, z, r, out) {
    out.length = 0;
    this.stamp++;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) {
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const cell = this.cells.get(key(i, j));
        if (!cell) continue;
        for (const n of cell) if (this.mark[n] !== this.stamp) { this.mark[n] = this.stamp; out.push(this.list[n]); }
      }
    }
    return out;
  }
}

// Push a circle out of a box, a post or a convex outline. Returns {nx, nz, depth} or null.
export function circleVs(x, z, r, c) {
  if (c.poly) {
    const S = sides(c); let best = -Infinity; let k = 0;
    for (let i = 0; i < S.length; i++) { const d = (x - c.poly[i][0]) * S[i].nx + (z - c.poly[i][1]) * S[i].nz; if (d >= r) return null; if (d > best) { best = d; k = i; } }
    const s = S[k]; const [ax, az] = c.poly[k]; const t = (x - ax) * s.ux + (z - az) * s.uz;
    if (best <= 0 || (t >= 0 && t <= s.len)) return { nx: s.nx, nz: s.nz, depth: r - best };
    const [px, pz] = t < 0 ? c.poly[k] : c.poly[(k + 1) % S.length]; const d = Math.hypot(x - px, z - pz); // beside a corner
    return d >= r ? null : { nx: (x - px) / d, nz: (z - pz) / d, depth: r - d };
  }
  if (c.r !== undefined) {
    const dx = x - c.x;
    const dz = z - c.z;
    const d = Math.hypot(dx, dz);
    if (d >= r + c.r) return null;
    return d > 1e-5 ? { nx: dx / d, nz: dz / d, depth: r + c.r - d } : { nx: 1, nz: 0, depth: r + c.r };
  }
  const dx = x - c.x;
  const dz = z - c.z;
  const lx = dx * c.cos - dz * c.sin;
  const lz = dx * c.sin + dz * c.cos;
  const px = clamp(lx, -c.hx, c.hx);
  const pz = clamp(lz, -c.hz, c.hz);
  let ox = lx - px;
  let oz = lz - pz;
  let depth;
  const d = Math.hypot(ox, oz);
  if (d > 1e-5) {
    if (d >= r) return null;
    ox /= d; oz /= d; depth = r - d;
  } else {
    const qx = c.hx - Math.abs(lx);
    const qz = c.hz - Math.abs(lz);
    if (qx < qz) { ox = Math.sign(lx) || 1; oz = 0; depth = qx + r; } else { ox = 0; oz = Math.sign(lz) || 1; depth = qz + r; }
  }
  return { nx: ox * c.cos + oz * c.sin, nz: -ox * c.sin + oz * c.cos, depth };
}

// Separating axis test for two oriented boxes {x,z,hx,hz,sin,cos}.
// The normal points from b to a; (px, pz) is a contact point.
export function boxVsBox(a, b) {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  let best = Infinity;
  let nx = 0;
  let nz = 0;
  const axes = [[a.cos, -a.sin], [a.sin, a.cos], [b.cos, -b.sin], [b.sin, b.cos]];
  for (const [ux, uz] of axes) {
    const ra = a.hx * Math.abs(a.cos * ux - a.sin * uz) + a.hz * Math.abs(a.sin * ux + a.cos * uz);
    const rb = b.hx * Math.abs(b.cos * ux - b.sin * uz) + b.hz * Math.abs(b.sin * ux + b.cos * uz);
    const d = dx * ux + dz * uz;
    const o = ra + rb - Math.abs(d);
    if (o <= 0) return null;
    if (o < best) { best = o; const s = d < 0 ? -1 : 1; nx = ux * s; nz = uz * s; }
  }
  let px = 0;
  let pz = 0;
  let n = 0;
  const corners = (p, q) => {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const wx = p.x + sx * p.hx * p.cos + sz * p.hz * p.sin;
      const wz = p.z - sx * p.hx * p.sin + sz * p.hz * p.cos;
      const ex = wx - q.x;
      const ez = wz - q.z;
      if (Math.abs(ex * q.cos - ez * q.sin) <= q.hx + 0.02 && Math.abs(ex * q.sin + ez * q.cos) <= q.hz + 0.02) { px += wx; pz += wz; n++; }
    }
  };
  corners(a, b);
  corners(b, a);
  if (n) { px /= n; pz /= n; } else { px = (a.x + b.x) / 2; pz = (a.z + b.z) / 2; }
  return { nx, nz, depth: best, px, pz };
}

export function boxVsPost(a, c) {
  const h = circleVs(c.x, c.z, c.r, { ...a, r: undefined });
  if (!h) return null;
  return { nx: -h.nx, nz: -h.nz, depth: h.depth, px: c.x - h.nx * c.r, pz: c.z - h.nz * c.r };
}

// The same for an oriented box and a convex outline.
export function boxVsPoly(a, c) {
  let best = Infinity; let nx = 0; let nz = 0; const S = sides(c); const P = c.poly;
  const apart = (ux, uz) => {
    const m = a.x * ux + a.z * uz; const r = a.hx * Math.abs(a.cos * ux - a.sin * uz) + a.hz * Math.abs(a.sin * ux + a.cos * uz);
    let lo = Infinity; let hi = -Infinity; for (const [x, z] of P) { const d = x * ux + z * uz; if (d < lo) lo = d; if (d > hi) hi = d; }
    const f = hi - m + r; const b = m + r - lo; if (f <= 0 || b <= 0) return true;
    if (f < best) { best = f; nx = ux; nz = uz; } if (b < best) { best = b; nx = -ux; nz = -uz; }
    return false;
  };
  if (apart(a.cos, -a.sin) || apart(a.sin, a.cos)) return null;
  for (const s of S) if (apart(s.nx, s.nz)) return null;
  let px = 0; let pz = 0; let n = 0; let deep = Infinity; let qx = 0; let qz = 0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = a.x + sx * a.hx * a.cos + sz * a.hz * a.sin; const z = a.z - sx * a.hx * a.sin + sz * a.hz * a.cos;
    const d = x * nx + z * nz; if (d < deep) { deep = d; qx = x; qz = z; }
    if (S.every((s, i) => (x - P[i][0]) * s.nx + (z - P[i][1]) * s.nz <= 0.02)) { px += x; pz += z; n++; }
  }
  for (const [x, z] of P) { const ex = x - a.x; const ez = z - a.z; if (Math.abs(ex * a.cos - ez * a.sin) <= a.hx + 0.02 && Math.abs(ex * a.sin + ez * a.cos) <= a.hz + 0.02) { px += x; pz += z; n++; } }
  return { nx, nz, depth: best, px: n ? px / n : qx, pz: n ? pz / n : qz };
}
