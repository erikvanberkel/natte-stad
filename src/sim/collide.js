// Flat (x, z) collision: static boxes and posts in a spatial hash, oriented boxes for vehicles.
import { clamp } from '../core/util.js';

const CELL = 16;
const key = (i, j) => (i + 512) * 1024 + (j + 512);

export class StaticWorld {
  constructor(colliders) {
    this.cells = new Map();
    this.stamp = 0;
    for (const c of colliders) this.add(c);
  }
  add(c) {
    c.mark = 0;
    if (c.r === undefined) {
      c.sin = Math.sin(c.yaw ?? 0);
      c.cos = Math.cos(c.yaw ?? 0);
    }
    const ex = c.r ?? Math.abs(c.hx * c.cos) + Math.abs(c.hz * c.sin);
    const ez = c.r ?? Math.abs(c.hx * c.sin) + Math.abs(c.hz * c.cos);
    for (let i = Math.floor((c.x - ex) / CELL); i <= Math.floor((c.x + ex) / CELL); i++) {
      for (let j = Math.floor((c.z - ez) / CELL); j <= Math.floor((c.z + ez) / CELL); j++) {
        const k = key(i, j);
        if (!this.cells.has(k)) this.cells.set(k, []);
        this.cells.get(k).push(c);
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
        for (const c of cell) if (c.mark !== this.stamp) { c.mark = this.stamp; out.push(c); }
      }
    }
    return out;
  }
}

// Push a circle out of a box or post. Returns {nx, nz, depth} or null.
export function circleVs(x, z, r, c) {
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
