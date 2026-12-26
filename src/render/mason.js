// Builds compact meshes for buildings: patches of wall (their windows are drawn by the shader), solid parts and ironwork.
import * as THREE from 'three';
import { slab as bulky } from './bulk.js';
import { side } from '../world/shape.js';
import { TAU } from '../core/util.js';

const FLOAT = [Float32Array, false]; const BYTE = [Uint8Array, false]; const UNIT = [Uint8Array, true]; const NORMAL = [Int8Array, true];
const LAYOUT = {
  wall: { position: [3, ...FLOAT], normal: [4, ...NORMAL], cell: [2, ...FLOAT], size: [4, ...FLOAT], form: [4, ...BYTE], bars: [4, ...BYTE], kind: [4, ...BYTE], wall: [4, ...UNIT], frame: [4, ...UNIT], trim: [4, ...UNIT] },
  solid: { position: [3, ...FLOAT], normal: [4, ...NORMAL], tint: [4, ...UNIT], skin: [4, ...BYTE] },
  iron: { position: [3, ...FLOAT], normal: [4, ...NORMAL], run: [2, ...FLOAT], tint: [4, ...UNIT], skin: [4, ...BYTE] },
};

// The ball around the first n numbers of P. Three.js finds the same one, but reads every corner through a function.
function around(P, n) {
  const lo = [Infinity, Infinity, Infinity]; const hi = [-Infinity, -Infinity, -Infinity]; for (let k = 0; k < 3; k++) for (let i = k; i < n; i += 3) { if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; }
  const [x, y, z] = lo.map((v, k) => (v + hi[k]) * 0.5); let far = 0; for (let i = 0; i < n; i += 3) { const a = P[i] - x; const b = P[i + 1] - y; const c = P[i + 2] - z; far = Math.max(far, a * a + b * b + c * c); }
  return new THREE.Sphere(new THREE.Vector3(x, y, z), Math.sqrt(far));
}
// Corners and triangles in typed arrays that grow.
class Pile {
  constructor(kind) {
    this.layout = LAYOUT[kind]; this.n = 0; this.m = 0; this.cap = 512; this.index = new Uint32Array(1024);
    for (const k in this.layout) this[k] = new this.layout[k][1](this.cap * this.layout[k][0]);
  }
  room(n, m) {
    if (this.n + n > this.cap) { this.cap = Math.max(this.cap * 2, this.n + n); for (const k in this.layout) { const old = this[k]; this[k] = new this.layout[k][1](this.cap * this.layout[k][0]); this[k].set(old); } }
    if (this.m + m > this.index.length) { const old = this.index; this.index = new Uint32Array(Math.max(old.length * 2, this.m + m)); this.index.set(old); }
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    for (const k in this.layout) { const [size, , unit] = this.layout[k]; g.setAttribute(k, new THREE.BufferAttribute(this[k].slice(0, this.n * size), size, unit)); }
    const I = this.n < 65536 ? Uint16Array : Uint32Array; g.setIndex(new THREE.BufferAttribute(new I(this.index.subarray(0, this.m)), 1)); g.boundingSphere = around(this.position, this.n * 3);
    return new THREE.Mesh(g, material);
  }
  corner(x, y, z, nx, ny, nz) {
    const i = this.n++; const p = i * 3; const q = i * 4;
    this.position[p] = x; this.position[p + 1] = y; this.position[p + 2] = z;
    this.normal[q] = nx * 127; this.normal[q + 1] = ny * 127; this.normal[q + 2] = nz * 127;
    return q;
  }
  // Two triangles over the last four corners, or a fan over the last n.
  close(n) { const a = this.n - n; for (let k = 2; k < n; k++) { this.index[this.m++] = a; this.index[this.m++] = a + k - 1; this.index[this.m++] = a + k; } }
}

// What a solid part is made of: colour, cloth, roughness, metalness and glow (negative: only after dark).
const skins = new Map();
export function skin(color, cloth = 0, rough = 0.8, metal = 0, glow = 0) {
  let list = skins.get(color); if (!list) skins.set(color, list = []); for (const [s, a, b, c, d] of list) if (a === cloth && b === rough && c === metal && d === glow) return s;
  const s = { color, r: color >> 16, g: (color >> 8) & 255, b: color & 255, cloth, rough: Math.round(rough * 255), metal: Math.round(metal * 255), glow: glow === 0 ? 0 : glow > 0 ? Math.min(127, glow * 32) : 128 + Math.min(127, -glow * 32) };
  list.push([s, cloth, rough, metal, glow]); return s;
}
export const FRONT = 1; const RIGHT = 2; export const LEFT = 4; export const TOP = 8; export const BOTTOM = 16; export const BACK = 32;
const HEAPED = [[-0.35, 0.45], [0.55, 0.85]];

export class Solid extends Pile {
  constructor() { super('solid'); }
  put(x, y, z, nx, ny, nz, s, shade) {
    const q = this.corner(x, y, z, nx, ny, nz); const t = this.tint; const k = this.skin;
    t[q] = s.r; t[q + 1] = s.g; t[q + 2] = s.b; t[q + 3] = shade * 255; k[q] = s.cloth; k[q + 1] = s.rough; k[q + 2] = s.metal; k[q + 3] = s.glow;
  }
  // Corners in order as seen from outside, anticlockwise. low and high: how much daylight reaches the first and the last two.
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, nx, ny, nz, s, low = 1, high = low) {
    this.room(4, 6); this.put(ax, ay, az, nx, ny, nz, s, low); this.put(bx, by, bz, nx, ny, nz, s, low); this.put(cx, cy, cz, nx, ny, nz, s, high); this.put(dx, dy, dz, nx, ny, nz, s, high); this.close(4);
  }
  // A flat convex shape given as points [x, y, z].
  poly(pts, s, shade = 1) {
    const a = pts[0]; let nx = 0; let ny = 0; let nz = 0;
    for (let k = 2; k < pts.length; k++) { const c = pts[k]; const e = pts[k - 1]; const ux = e[0] - a[0]; const uy = e[1] - a[1]; const uz = e[2] - a[2]; const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2]; nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx; }
    const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    this.room(pts.length, pts.length * 3); for (const p of pts) this.put(p[0], p[1], p[2], nx / l, ny / l, nz / l, s, shade); this.close(pts.length);
  }
  // Round post or pipe between two heights, standing at x, z.
  post(x, y, z, r0, r1, h, seg, s, cap = true, shade = 1) {
    this.room(seg * 6, seg * 9); const slope = (r0 - r1) / h; const k = 1 / Math.hypot(1, slope);
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2; const b = ((i + 1) / seg) * Math.PI * 2; const sa = Math.sin(a); const ca = Math.cos(a); const sb = Math.sin(b); const cb = Math.cos(b);
      this.put(x + sa * r0, y, z + ca * r0, sa * k, slope * k, ca * k, s, shade); this.put(x + sb * r0, y, z + cb * r0, sb * k, slope * k, cb * k, s, shade); this.put(x + sb * r1, y + h, z + cb * r1, sb * k, slope * k, cb * k, s, shade); this.put(x + sa * r1, y + h, z + ca * r1, sa * k, slope * k, ca * k, s, shade); this.close(4);
    }
    if (cap && r1 > 0.004) { this.room(seg, seg * 3); for (let i = 0; i < seg; i++) { const a = (i / seg) * Math.PI * 2; this.put(x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1, 0, 1, 0, s, shade); } this.close(seg); }
  }
  // The part of something round that shows when it lies among others. turn: a random number, or they would all lie the same way. rings: its rows of corners, how high and how light.
  dome(x, y, z, r, s, turn = 0, seg = 6, rings = HEAPED) {
    const top = seg * rings.length; this.room(top + 1, seg * (rings.length * 6 - 3)); const a = this.n;
    for (const [v, shade] of rings) { const c = Math.sqrt(1 - v * v); for (let i = 0; i < seg; i++) { const t = ((i + turn) / seg) * TAU; const nx = Math.sin(t) * c; const nz = Math.cos(t) * c; this.put(x + nx * r, y + v * r, z + nz * r, nx, v, nz, s, shade); } }
    this.put(x, y + r, z, 0, 1, 0, s, 1); for (let i = 0; i < top; i++) { const j = (i + 1) % seg ? i + 1 : i + 1 - seg; for (const k of i < top - seg ? [i, j, j + seg, i, j + seg, i + seg] : [i, j, top]) this.index[this.m++] = a + k; }
  }
  // Bar with a square section between two points.
  bar(a, b, t, s, t2 = t) {
    let dx = b[0] - a[0]; let dy = b[1] - a[1]; let dz = b[2] - a[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    let sx = -dz; let sz = dx; const m = Math.hypot(sx, sz); if (m < 0.05) { sx = 1; sz = 0; } else { sx /= m; sz /= m; }
    const ux = -sz * dy; const uy = sz * dx - sx * dz; const uz = sx * dy; const S = t / 2; const V = t2 / 2; const P = (p, i, j) => [p[0] + sx * S * i + ux * V * j, p[1] + uy * V * j, p[2] + sz * S * i + uz * V * j];
    for (const [i, j, k, q] of [[1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [-1, -1, 1, -1]]) this.poly([P(b, i, j), P(b, k, q), P(a, k, q), P(a, i, j)], s);
    this.poly([P(a, 1, -1), P(a, 1, 1), P(a, -1, 1), P(a, -1, -1)], s); this.poly([P(b, -1, -1), P(b, -1, 1), P(b, 1, 1), P(b, 1, -1)], s);
  }
}

export class Iron extends Pile {
  constructor() { super('iron'); }
  // An upright sheet of ironwork from a to b, h high. pattern: see the iron material.
  sheet(ax, ay, az, bx, by, bz, h, s, pattern, u0 = 0) {
    this.room(4, 6); const L = Math.hypot(bx - ax, bz - az); const nx = -(bz - az) / L; const nz = (bx - ax) / L; const P = [[ax, ay, az, u0, 0], [bx, by, bz, u0 + L, 0], [bx, by + h, bz, u0 + L, h], [ax, ay + h, az, u0, h]];
    const nth = this.n >> 2; for (const p of P) { const q = this.corner(p[0], p[1], p[2], nx, 0, nz); this.run[q / 2] = p[3]; this.run[q / 2 + 1] = p[4]; this.tint[q] = s.r; this.tint[q + 1] = s.g; this.tint[q + 2] = s.b; this.tint[q + 3] = L * 20; this.skin[q] = pattern; this.skin[q + 1] = s.rough; this.skin[q + 2] = pattern > 5 ? nth : s.metal; this.skin[q + 3] = h * (pattern > 5 ? 20 : 60); }
    this.close(4);
  }
}

const byte = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
export class Walls extends Pile {
  constructor() { super('wall'); this.salt = 0; }
  // w: what the wall looks like, see patch() below. u, v: place on the grid of windows, v counted downwards from the top.
  put(x, y, z, nx, nz, u, v, w, ny = 0) {
    const q = this.corner(x, y, z, nx, ny, nz); const { form, bars, kind, wall, frame, trim, size } = this;
    this.cell[q / 2] = u; this.cell[q / 2 + 1] = v + (this.salt & 31) * 40; size[q] = w.cw; size[q + 1] = w.ch; size[q + 2] = w.w / 2; size[q + 3] = w.h / 2;
    form[q] = byte((w.lift / 4 + 0.5) * 255); form[q + 1] = byte(w.deep * 255); form[q + 2] = byte(w.rise * 127); form[q + 3] = w.lintel + (w.bands ? 16 : 0) + (w.sill ? 32 : 0) + (w.joints ? 64 : 0) + (w.single ? 128 : 0);
    bars[q] = w.across + w.up * 16; bars[q + 1] = byte(w.transom * 255); bars[q + 2] = byte(w.wood * 1000); bars[q + 3] = w.above + w.apron * 16;
    kind[q] = w.cloth; kind[q + 1] = w.room; kind[q + 2] = w.seed & 255; kind[q + 3] = w.shop ? byte(w.shop * 10) : w.share + w.drape * 16;
    wall[q] = w.color >> 16; wall[q + 1] = (w.color >> 8) & 255; wall[q + 2] = w.color & 255; wall[q + 3] = byte(w.eaves * 255);
    frame[q] = w.frame >> 16; frame[q + 1] = (w.frame >> 8) & 255; frame[q + 2] = w.frame & 255; frame[q + 3] = byte(w.bar * 2000);
    trim[q] = w.trim >> 16; trim[q + 1] = (w.trim >> 8) & 255; trim[q + 2] = w.trim & 255; trim[q + 3] = byte(w.shelter * 255);
  }
}
// A look for a patch of wall. w and h: size of the windows, 0 for a blank wall; lift: middle of the window above the middle of its bay;
// deep: how far back the frame sits; rise: height of the arch; lintel: 0 none, 1 stone, 2 brick, 3 moulding all round; across and up: panes;
// transom: where the fixed light starts, above: panes over it; apron: what is below the transom, 0 glass, 1 a painted panel, 2 coloured glass;
// room: what is behind the glass, share: windows per room, drape: 0 none, 1 curtains, 2 blinds; eaves: shade along the top, shelter: shade at the top of every bay.
export const LOOK = { cw: 1, ch: 1, w: 0, h: 0, lift: 0, deep: 0.12, rise: 0, lintel: 0, sill: true, bands: false, across: 1, up: 1, transom: 0, wood: 0.07, above: 1, apron: 0, bar: 0.02, cloth: 1, room: 0, share: 1, drape: 1, seed: 1, color: 0x8a5a44, frame: 0xece8dc, trim: 0xb9b2a2, eaves: 0, shelter: 0 };

// One wall as you see it standing in front of it: u runs to the right, v up from the foot, w towards you. What stands out from it so far that somebody bumps into it goes to
// c.solid, if there is one.
const REACH = 0.3;
export class Face {
  // a to b: a side of an outline in the order of shape.js, so b is the left-hand end.
  constructor(chunk, a, b, y, h) {
    const s = side(a, b); this.c = chunk; this.ox = b[0]; this.oz = b[1]; this.y = y; this.h = h; this.len = s.len; this.tx = -s.ux; this.tz = -s.uz; this.nx = s.nx; this.nz = s.nz;
  }
  at(u, v, w = 0) { return [this.ox + this.tx * u + this.nx * w, this.y + v, this.oz + this.tz * u + this.nz * w]; }
  // The same wall, shifted: a bay window front, the back of a porch.
  shift(u, v, w, len = this.len - u, h = this.h - v) { const f = Object.create(Face.prototype); Object.assign(f, this); [f.ox, f.y, f.oz] = this.at(u, v, w); f.len = len; f.h = h; return f; }
  // Something that stands free, such as a chimney: u and w are counted from its middle, u along ux, uz.
  static stand(chunk, x, z, y, ux, uz) { const f = Object.create(Face.prototype); return Object.assign(f, { c: chunk, ox: x, oz: z, y, h: 0, len: 0, tx: ux, tz: uz, nx: -uz, nz: ux }); }
  // A wall at a right angle to this one, from (u, w0) to (u, w1) going towards you, seen from the right (dir 1) or the left (-1).
  turn(u, w0, w1, dir) { const p = this.at(u, 0, dir > 0 ? w0 : w1); const q = this.at(u, 0, dir > 0 ? w1 : w0); return new Face(this.c, [p[0], p[2]], [q[0], q[2]], this.y, this.h); }
  patch(u0, v0, u1, v1, look, nx = 1, ny = 1, w = 0) {
    const o = this.c.walls; const l = { ...look, cw: (u1 - u0) / nx, ch: (v1 - v0) / ny }; const { nx: a, nz: b } = this; const [x0, y0, z0] = this.at(u0, v0, w); const [x1, y1, z1] = this.at(u1, v1, w);
    o.room(4, 6); o.put(x0, y0, z0, a, b, 0, ny, l); o.put(x1, y0, z1, a, b, nx, ny, l); o.put(x1, y1, z1, a, b, nx, 0, l); o.put(x0, y1, z0, a, b, 0, 0, l); o.close(4); o.salt++;
  }
  // Any convex or star-shaped outline, points [u, v]; the bay with the window is u0 to u1, v0 to v1.
  shape(pts, look, u0, v0, u1, v1, w = 0) {
    const o = this.c.walls; const l = { ...look, cw: u1 - u0, ch: v1 - v0 }; o.room(pts.length, pts.length * 3);
    for (const [u, v] of pts) { const [x, y, z] = this.at(u, v, w); o.put(x, y, z, this.nx, this.nz, (u - u0) / l.cw, (v1 - v) / l.ch, l); } o.close(pts.length); o.salt++;
  }
  // A window that lies in a slope: w0 and w1 are how far out its lower and its upper edge are.
  pane(u0, v0, w0, u1, v1, w1, look) {
    const o = this.c.walls; const h = Math.hypot(v1 - v0, w1 - w0); const l = { ...look, cw: u1 - u0, ch: h }; const [out, up] = [(v1 - v0) / h, (w0 - w1) / h]; o.room(4, 6);
    for (const [u, v, w, i, j] of [[u0, v0, w0, 0, 1], [u1, v0, w0, 1, 1], [u1, v1, w1, 1, 0], [u0, v1, w1, 0, 0]]) { const [x, y, z] = this.at(u, v, w); o.put(x, y, z, this.nx * out, this.nz * out, i, j, l, up); } o.close(4); o.salt++;
  }
  block(u0, v0, w0, u1, v1, w1) { if (!this.c.solid || w1 < REACH) return; const w = (w0 + w1) / 2; const [ax, , az] = this.at(u0, 0, w); const [bx, , bz] = this.at(u1, 0, w); const b = bulky([ax, az], [bx, bz], w1 - w0, this.y + v0, this.y + v1); if (b) this.c.solid.push(b); }
  box(o, u0, v0, w0, u1, v1, w1, s, skip = BACK, low = 1, high = 1) {
    this.block(u0, v0, w0, u1, v1, w1);
    const { tx, tz, nx, nz } = this; const y0 = this.y + v0; const y1 = this.y + v1; const ax = this.ox + tx * u0; const az = this.oz + tz * u0; const bx = this.ox + tx * u1; const bz = this.oz + tz * u1;
    const fx = nx * w1; const fz = nz * w1; const gx = nx * w0; const gz = nz * w0;
    if (!(skip & FRONT)) o.quad(ax + fx, y0, az + fz, bx + fx, y0, bz + fz, bx + fx, y1, bz + fz, ax + fx, y1, az + fz, nx, 0, nz, s, low, high);
    if (!(skip & RIGHT)) o.quad(bx + fx, y0, bz + fz, bx + gx, y0, bz + gz, bx + gx, y1, bz + gz, bx + fx, y1, bz + fz, tx, 0, tz, s, low, high);
    if (!(skip & LEFT)) o.quad(ax + gx, y0, az + gz, ax + fx, y0, az + fz, ax + fx, y1, az + fz, ax + gx, y1, az + gz, -tx, 0, -tz, s, low, high);
    if (!(skip & TOP)) o.quad(ax + fx, y1, az + fz, bx + fx, y1, bz + fz, bx + gx, y1, bz + gz, ax + gx, y1, az + gz, 0, 1, 0, s, high);
    if (!(skip & BOTTOM)) o.quad(ax + gx, y0, az + gz, bx + gx, y0, bz + gz, bx + fx, y0, bz + fz, ax + fx, y0, az + fz, 0, -1, 0, s, low * 0.7);
    if (!(skip & BACK)) o.quad(bx + gx, y0, bz + gz, ax + gx, y0, az + gz, ax + gx, y1, az + gz, bx + gx, y1, bz + gz, -nx, 0, -nz, s, low, high);
  }
  // A block on a footprint of points [u, w], from right to left as seen from the street. Open at the back unless it goes all the way round.
  prism(o, pts, v0, v1, s, round = false, low = 1) {
    if (this.c.solid) { const [U, W] = [0, 1].map((k) => pts.map((p) => p[k])); this.block(Math.min(...U), v0, Math.min(...W), Math.max(...U), v1, Math.max(...W)); }
    const n = pts.length; for (let i = 0; i < (round ? n : n - 1); i++) { const [a, c] = pts[i]; const [b, d] = pts[(i + 1) % n]; this.poly(o, [[b, v0, d], [a, v0, c], [a, v1, c], [b, v1, d]], s, low); }
    this.poly(o, [...pts].reverse().map(([u, w]) => [u, v1, w]), s); this.poly(o, pts.map(([u, w]) => [u, v0, w]), s, low * 0.6);
  }
  // Flat convex shape, points [u, v, w].
  poly(o, pts, s, shade = 1) { o.poly(pts.map((p) => this.at(p[0], p[1], p[2])), s, shade); }
  bar(o, a, b, t, s, t2) { o.bar(this.at(...a), this.at(...b), t, s, t2); }
  post(o, u, v, w, r0, r1, h, seg, s, cap) { const r = Math.max(r0, r1) * 0.9; if (r > 0.1) this.block(u - r, v, w - r, u + r, v + h, w + r); const p = this.at(u, v, w); o.post(p[0], p[1], p[2], r0, r1, h, seg, s, cap); }
  rail(a, b, h, s, pattern) { const p = this.at(...a); const q = this.at(...b); if (this.c.solid && pattern !== 6 && pattern !== 7 && Math.max(a[2], b[2]) > REACH) { const g = bulky([p[0], p[2]], [q[0], q[2]], 0.05, Math.min(p[1], q[1]), Math.max(p[1], q[1]) + h); if (g) this.c.solid.push(g); } this.c.iron.sheet(p[0], p[1], p[2], q[0], q[1], q[2], h, s, pattern); }
}
