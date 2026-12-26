// The place where rooms and goods are modelled before they are photographed: simple shapes, furniture, plants and people. Metres; x to the right, y up, z into the room, away from
// the viewer.
import * as THREE from 'three';
import { TAU, makeRng } from '../core/util.js';

const linear = new Map();
export const rgb = (hex) => { let c = linear.get(hex); if (!c) linear.set(hex, c = new THREE.Color(hex).toArray()); return c; };
export const BOOKS = [0x7a2e24, 0x2f4a5c, 0xb0894a, 0x3f5a3c, 0xd8cdb4, 0x4a3350, 0x9a9a92, 0x1f2a36, 0xa8542e];
export const GOODS = [0xc23b2e, 0xe0a52e, 0x2f7a4a, 0x2f5f9a, 0xe8e2d2, 0xd86a2e, 0x7a3f7a, 0x2a2a2c, 0x4fa3b0];
export const LEAF = [0x2f5a2c, 0x3f6f34, 0x4a7f3a, 0x55803a];
export const shade = (hex, k) => [16, 8, 0].reduce((s, b) => s + (Math.min(255, Math.round(((hex >> b) & 255) * k)) << b), 0);

// The faces of a ball of one metre, n round and m high.
const globes = new Map();
function globe(n, m) {
  let all = globes.get(n); if (all) return all; globes.set(n, all = []); const D = (i, j) => { const a = (i / n) * TAU; const b = (j / m) * Math.PI - Math.PI / 2; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) all.push([D(i, j), D(i + 1, j), D(i + 1, j + 1), D(i, j + 1)]); return all;
}

export class Stage {
  constructor() { this.n = 0; this.v = new Float32Array(1.2e7); } // enough for all there is now
  // Room for four more corners.
  room() { if (this.n * 10 + 40 > this.v.length) { const old = this.v; this.v = new Float32Array(old.length * 2); this.v.set(old); } }
  corner(x, y, z, nx, ny, nz, c, g) {
    if (this.aside) x += this.aside;
    if (this.twist) { const [a, b, k, m] = this.twist; const p = x - a; const q = z - b; x = a + p * k + q * m; z = b + q * k - p * m; const n = nx; nx = n * k + nz * m; nz = nz * k - n * m; }
    if (this.turned) { const k = this.turned; const p = x; x = k * (z - this.d / 2); z = this.w / 2 - k * p; const n = nx; nx = k * nz; nz = -k * n; }
    const o = this.n++ * 10; const v = this.v; v[o] = x; v[o + 1] = y; v[o + 2] = z; v[o + 3] = nx; v[o + 4] = ny; v[o + 5] = nz; v[o + 6] = c[0]; v[o + 7] = c[1]; v[o + 8] = c[2]; v[o + 9] = g;
  }
  face(P, nx, ny, nz, c, g) { this.room(); for (const p of P) this.corner(p[0], p[1], p[2], nx, ny, nz, c, g); }
  start(w, h, d, seed) { this.w = w; this.h = h; this.d = d; this.r = makeRng(seed); this.ground = 0; this.feet = []; }
  pick(a) { return this.r.pick(a); }
  tone(hex) { return rgb(hex); }
  // What build makes is turned about an upright line through x, z. Boxes have no back, so not farther than a quarter for those.
  move(x, build) { this.aside = x; build(); this.aside = 0; }
  spin(x, z, turn, build) { this.twist = [x, z, Math.cos(turn), Math.sin(turn)]; build(); this.twist = null; }
  // Something stands on the floor here, a and b to either side: the floor gets darker around it.
  foot(x, z, a, b) { this.feet.push(...(this.turned ? [this.turned * (z - this.d / 2), this.w / 2 - this.turned * x, b, a] : [x, z, a, b])); }
  // Furniture along the left and the right wall, each placed as if that wall were the back of the room. at(z): the spot z metres from the window.
  sides(left, right = left) { const { w, d } = this; for (const [k, build] of [[-1, left], [1, right]]) { this.turned = k; this.w = d; this.d = w; build(this, (z) => k * (d / 2 - z)); this.turned = 0; this.w = w; this.d = d; } }
  // Middle of the foot, then the size. No face at the back: nobody ever looks from there.
  box(x, y, z, w, h, d, hex, g = 0) {
    if (y < 0.1 && h > 0.08 && w > 0.1 && d > 0.1) this.foot(x, z, w / 2, d / 2); const c = rgb(hex); const [x0, x1, y1, z0, z1] = [x - w / 2, x + w / 2, y + h, z - d / 2, z + d / 2];
    this.face([[x0, y, z0], [x1, y, z0], [x1, y1, z0], [x0, y1, z0]], 0, 0, -1, c, g); this.face([[x0, y, z1], [x0, y, z0], [x0, y1, z0], [x0, y1, z1]], -1, 0, 0, c, g); this.face([[x1, y, z0], [x1, y, z1], [x1, y1, z1], [x1, y1, z0]], 1, 0, 0, c, g);
    this.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], 0, 1, 0, c, g); this.face([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], 0, -1, 0, c, g);
  }
  // Round things have a smooth skin. sz: how deep they are compared with their width.
  soft(P, N, c, g) { this.room(); for (let i = 0; i < 4; i++) this.corner(P[i][0], P[i][1], P[i][2], N[i][0], N[i][1], N[i][2], c, g); }
  can(x, y, z, r0, r1, h, hex, g = 0, seg = 10, sz = 1) {
    if (y < 0.03) this.foot(x, z, r0 * 0.6, r0 * 0.6); const c = rgb(hex); const S = (i) => [Math.sin((i / seg) * TAU), Math.cos((i / seg) * TAU)]; const P = ([s, k], r, v) => [x + s * r, v, z + k * r * sz]; const N = ([s, k]) => [s, (r0 - r1) / h, k];
    for (let i = 0; i < seg; i++) { const a = S(i); const b = S(i + 1); this.soft([P(a, r0, y), P(b, r0, y), P(b, r1, y + h), P(a, r1, y + h)], [N(a), N(b), N(b), N(a)], c, g); this.face([P(a, r1, y + h), P(b, r1, y + h), [x, y + h, z], [x, y + h, z]], 0, 1, 0, c, g); }
  }
  ball(x, y, z, r, hex, g = 0, sy = 1, sz = 1) {
    const [n, m] = r < 0.022 ? [5, 3] : r < 0.065 ? [7, 4] : r < 0.13 ? [9, 5] : [11, 7]; const c = rgb(hex);
    for (const N of globe(n, m)) { this.room(); for (const d of N) this.corner(x + d[0] * r, y + d[1] * r * sy, z + d[2] * r * sz, d[0], d[1], d[2], c, g); }
  }
  // The same between any two points: branches, arms and legs.
  limb(a, b, r0, r1, hex, seg = 7) {
    const c = rgb(hex); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d) || 1; const [x, y, z] = d.map((v) => v / l); const f = Math.hypot(x, z); const [px, pz] = f > 0.02 ? [z / f, -x / f] : [1, 0]; const q = [y * pz, z * px - x * pz, -y * px];
    const N = (i) => { const t = (i / seg) * TAU; const [k, m] = [Math.cos(t), Math.sin(t)]; return [px * k + q[0] * m, q[1] * m, pz * k + q[2] * m]; }; const P = (o, n, r) => [o[0] + n[0] * r, o[1] + n[1] * r, o[2] + n[2] * r];
    for (let i = 0; i < seg; i++) { const m = N(i); const n = N(i + 1); this.soft([P(a, m, r0), P(a, n, r0), P(b, n, r1), P(b, m, r1)], [m, n, n, m], c, 0); }
  }
  // Something smooth, given as rings from bottom to top: their middle, half their width and half their depth.
  loft(rings, hex, g = 0, seg = 14) {
    const c = rgb(hex); const at = (i, a) => { const [x, y, z, p, q] = rings[i]; return [x + Math.sin(a) * p, y, z + Math.cos(a) * q]; };
    const out = (i, a) => { const [low, up, own] = [rings[Math.max(0, i - 1)], rings[Math.min(rings.length - 1, i + 1)], rings[i]]; const slope = (low[3] + low[4] - up[3] - up[4]) / 2 / Math.max(0.004, up[1] - low[1]); const [s, k] = [Math.sin(a) / Math.max(own[3], 0.002), Math.cos(a) / Math.max(own[4], 0.002)]; const l = Math.hypot(s, k); return [s / l, Math.max(-3, Math.min(3, slope)), k / l]; };
    const row = (f, i) => Array.from({ length: seg + 1 }, (_, j) => f(i, (j / seg) * TAU)); let [p, n] = [row(at, 0), row(out, 0)];
    for (let i = 1; i < rings.length; i++) { const [q, m] = [row(at, i), row(out, i)]; for (let j = 0; j < seg; j++) this.soft([p[j], p[j + 1], q[j + 1], q[j]], [n[j], n[j + 1], m[j + 1], m[j]], c, g); [p, n] = [q, m]; }
  }
  // A thin strip facing the viewer, and rings and spokes made of it.
  rod(x0, y0, x1, y1, z, t, hex, g = 0) { const dx = x1 - x0; const dy = y1 - y0; const l = Math.hypot(dx, dy) || 1; const a = (-dy / l) * t / 2; const b = (dx / l) * t / 2; this.face([[x0 - a, y0 - b, z], [x1 - a, y1 - b, z], [x1 + a, y1 + b, z], [x0 + a, y0 + b, z]], a * 6, 0.4, -0.9, rgb(hex), g); }
  ring(x, y, z, r, t, hex, g = 0) { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const b = ((i + 1) / 16) * TAU; this.rod(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r, z, t, hex, g); } }
  // A round plate facing the viewer.
  disc(x, y, z, r, hex, g = 0) { const c = rgb(hex); const P = (i) => [x + Math.cos((i / 14) * TAU) * r, y + Math.sin((i / 14) * TAU) * r, z]; for (let i = 1; i < 13; i += 2) this.face([P(0), P(i), P(i + 1), P(i + 2)], 0, 0, -1, c, g); }
  // A washing machine at work; z is its front.
  washer(x, y, z) {
    this.box(x, y, z + 0.35, 0.68, 0.98, 0.7, 0xf0f2f2); this.disc(x, y + 0.46, z - 0.01, 0.25, 0xb4bcc0); this.disc(x, y + 0.46, z - 0.02, 0.2, 0x1a262e); for (const [a, b] of [[-0.08, -0.08], [0.08, -0.09], [0.01, -0.02]]) this.ball(x + a, y + 0.46 + b, z - 0.025, 0.085, this.pick([0x3a5a7a, 0xc8d4dc, 0x9a4a58, 0x5a82a8, 0xd8b45a]), 0, 1, 0.12);
    this.box(x - 0.06, y + 0.83, z - 0.01, 0.38, 0.07, 0.01, 0x3a6a8a); this.box(x - 0.14, y + 0.85, z - 0.02, 0.12, 0.03, 0.005, 0x9ff0d8, 1); this.disc(x + 0.24, y + 0.865, z - 0.02, 0.035, 0x5a6468);
  }
  // ground: what the floor is made of. 0 is plain, 1 two colours of tiles, 2 tiles, 3 boards.
  shell(wall, floor, ceiling, side = wall, ground = 0) {
    this.ground = ground; const { w, h, d } = this; const x = w / 2;
    this.face([[-x, 0, d], [x, 0, d], [x, h, d], [-x, h, d]], 0, 0, -1, rgb(wall), 0); this.face([[-x, 0, 0], [-x, 0, d], [-x, h, d], [-x, h, 0]], 1, 0, 0, rgb(side), 0); this.face([[x, 0, d], [x, 0, 0], [x, h, 0], [x, h, d]], -1, 0, 0, rgb(side), 0);
    this.face([[-x, 0, 0], [x, 0, 0], [x, 0, d], [-x, 0, d]], 0, 1, 0, rgb(floor), 0); this.face([[-x, h, d], [x, h, d], [x, h, 0], [-x, h, 0]], 0, -1, 0, rgb(ceiling), 0);
    this.box(0, 0, d - 0.02, w, 0.14, 0.04, 0xd6cfc0); this.box(0, h - 0.09, d - 0.04, w, 0.09, 0.08, 0xe4dfd2);
  }
  row(x0, x1, step, f) { const n = Math.max(1, Math.round((x1 - x0) / step)); for (let i = 0; i < n; i++) f(x0 + ((i + 0.5) / n) * (x1 - x0), i); }
  planks(hex, n = 14) { const { w, d } = this; const [r, g, b] = [hex >> 16, (hex >> 8) & 255, hex & 255]; for (let i = 0; i < n; i++) { const k = this.r.range(0.82, 1.12); this.box(-w / 2 + ((i + 0.5) / n) * w, 0, d / 2, w / n - 0.012, 0.004, d, (Math.min(255, r * k) << 16) + (Math.min(255, g * k) << 8) + Math.min(255, b * k)); } }
  tiles(hex, z, y0, y1, s = 0.3) { for (let y = y0; y < y1 - 0.01; y += s) this.row(-this.w / 2, this.w / 2, s, (x) => { if (this.r.chance(0.8)) this.box(x, y + 0.01, z, s - 0.02, s - 0.02, 0.01, hex); }); }

  sofa(x, z, w, c, turn = 1) { this.foot(x, z, w / 2, 0.42); this.box(x, 0.1, z, w, 0.34, 0.85, c); this.box(x, 0.3, z + 0.36 * turn, w, 0.52, 0.2, c); for (const s of [-1, 1]) this.box(x + s * (w / 2 - 0.08), 0.12, z, 0.18, 0.5, 0.85, c); this.row(x - w / 2 + 0.2, x + w / 2 - 0.2, 0.75, (q) => this.box(q, 0.46, z + 0.2 * turn, 0.4, 0.32, 0.14, this.pick(GOODS))); }
  table(x, z, w, d, h, c) { this.foot(x, z, w * 0.4, d * 0.4); this.box(x, h - 0.05, z, w, 0.05, d, c); for (const a of [-1, 1]) for (const b of [-1, 1]) this.box(x + a * (w / 2 - 0.05), 0, z + b * (d / 2 - 0.05), 0.06, h - 0.05, 0.06, c); }
  chair(x, z, c, turn = 1) { this.foot(x, z, 0.15, 0.15); this.box(x, 0.43, z, 0.44, 0.05, 0.42, c); this.box(x, 0.48, z + 0.2 * turn, 0.44, 0.45, 0.04, c); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) this.box(x + a, 0, z + b, 0.04, 0.43, 0.04, c); }
  pendant(x, y, z, r, c, g = 0.35) { this.box(x, y + r * 0.8, z, 0.015, this.h - y - r * 0.8, 0.015, 0x1c1a18); this.can(x, y, z, r, r * 0.35, r * 0.85, c, g); this.ball(x, y + 0.02, z, r * 0.42, 0xffe9c4, 3); }
  lamp(x, z) { this.can(x, 0, z, 0.15, 0.15, 0.03, 0x24211e); this.box(x, 0, z, 0.03, 1.4, 0.03, 0x24211e); this.can(x, 1.35, z, 0.22, 0.14, 0.3, 0xf0dcb4, 1.1); }
  books(x0, x1, y, z, h = 0.24, d = 0.18) { let x = x0; while (x < x1) { const w = this.r.range(0.025, 0.06); if (this.r.chance(0.93)) this.box(x + w / 2, y, z, w - 0.004, h * this.r.range(0.72, 1), d, this.pick(BOOKS)); x += w; } }
  // Shelves with something on each: fill(x0, x1, height, z). Those along a side wall are open towards the window.
  shelves(x, y, z, w, h, n, d, c, fill) { this.box(x, y, z + d / 2, w, h, 0.02, c); for (const s of [-1, 1]) if (s !== this.turned) this.box(x + s * w / 2, y, z, 0.04, h, d, c); for (let i = 0; i <= n; i++) { const v = y + (h * i) / n; this.box(x, v, z, w, 0.03, d, c); if (i < n) fill(x - w / 2 + 0.05, x + w / 2 - 0.05, v + 0.03, z, h / n - 0.05); } }
  // A chest and a set of shelves with their backs to the wall, and a small lamp.
  chest(x, w, h, c, d = 0.44) { const z = this.d - d / 2 - 0.02; this.box(x, 0, z, w, h, d, c); this.box(x, h, z, w + 0.04, 0.03, d + 0.04, c); this.row(x - w / 2, x + w / 2, 0.55, (q, i) => { this.box(q, 0.1, z - d / 2, 0.48, h - 0.16, 0.02, c, 0.03); this.box(q + (i % 2 ? -0.18 : 0.18), h * 0.55, z - d / 2 - 0.02, 0.03, 0.09, 0.02, 0xb08a4a); }); }
  rack(x, w, h, n, d, c, fill) { this.shelves(x, 0, this.d - d / 2 - 0.03, w, h, n, d, c, (...p) => fill(this, ...p)); }
  glim(x, y, z = this.d - 0.24) { this.can(x, y, z, 0.05, 0.03, 0.2, 0x3a5a6a); this.can(x, y + 0.18, z, 0.15, 0.09, 0.2, 0xffe0b0, 1.3); }
  mirror(x, y, w, h) { this.box(x, y, this.d - 0.03, w, h, 0.05, 0xb08a4a); this.box(x, y + 0.05, this.d - 0.06, w - 0.1, h - 0.1, 0.01, 0x9ab0b4, 0.14); }
  picture(x, y, w, h, z = this.d - 0.03) { this.box(x, y, z, w, h, 0.04, this.pick([0x3a2a1c, 0x1c1a18, 0xb08a4a, 0xe8e2d2])); this.box(x, y + 0.05, z - 0.03, w - 0.1, h - 0.1, 0.01, this.pick([0xd8cdb4, 0x8fa3a8, 0x4a5a52, 0xb0694a])); for (let i = 0; i < 4; i++) this.box(x + this.r.range(-0.25, 0.25) * w, y + h * this.r.range(0.15, 0.5), z - 0.04, w * this.r.range(0.1, 0.4), h * this.r.range(0.1, 0.35), 0.01, this.pick(GOODS)); }
  // A fish, r from nose to middle.
  fish(x, y, z, r, hex) { this.ball(x, y, z, r, hex, 0, 0.4, 0.35); for (const k of [-1, 1]) this.rod(x + r * 0.8, y, x + r * 1.45, y + k * r * 0.32, z, r * 0.22, hex); this.rod(x - r * 0.15, y + r * 0.36, x + r * 0.35, y + r * 0.42, z, r * 0.16, hex); this.ball(x - r * 0.72, y + r * 0.08, z - r * 0.2, r * 0.09, 0x101418); }
  // A leaf from its stalk at a, bending over the point m to its tip b, w wide: two halves that catch the light differently.
  leaf(a, m, b, w, hex) {
    const c = rgb(hex); const dx = b[0] - a[0]; const dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; const px = (-dz / l) * w; const pz = (dx / l) * w;
    for (const k of [-1, 1]) this.face([a, [m[0] + px * k, m[1] - w * 0.35, m[2] + pz * k], b, m], (px * k) / w, 0.75, (pz * k) / w - 0.35, c, 0);
  }
  // Potted plants, s metres high. Big ones are a rubber plant with branches or a palm with hanging fronds, small ones a tuft of long leaves.
  plant(x, y, z, s, pot = this.pick([0xb0623a, 0xe8e2d2, 0x3a4a52, 0x2a2a2c])) {
    const { r } = this; const kind = s > 0.75 ? r.int(0, 1) : 2; const p = Math.min(0.26, s * 0.17); const top = y + Math.min(0.4, s * 0.28); this.can(x, y, z, p * 0.78, p, top - y, pot, 0, 12); this.can(x, top - 0.02, z, p * 0.9, p * 0.9, 0.01, 0x2a1f16, 0, 12);
    if (kind === 0) for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU + r.range(0, 1.5); const h = s * r.range(0.45, 0.72); const e = [x + Math.cos(a) * s * 0.17, top + h, z + Math.sin(a) * s * 0.17]; this.limb([x, top, z], e, 0.014, 0.008, 0x4a3a28, 5);
      for (let i = 0; i < 13; i++) { const t = r.range(0.3, 1); const b = r.range(0, TAU); const q = [x + (e[0] - x) * t, top + h * t, z + (e[2] - z) * t]; const w = s * r.range(0.13, 0.2); this.leaf(q, [q[0] + Math.cos(b) * w * 0.55, q[1] + w * 0.4, q[2] + Math.sin(b) * w * 0.55], [q[0] + Math.cos(b) * w * 1.15, q[1] + w * r.range(-0.1, 0.35), q[2] + Math.sin(b) * w * 1.15], w * 0.27, this.pick(LEAF)); }
    } else if (kind === 1) for (let k = 0; k < 11; k++) {
      const a = (k / 11) * TAU + r.range(0, 0.5); const h = s * r.range(0.35, 0.8); const out = s * r.range(0.25, 0.42); const at = (t) => [x + Math.cos(a) * out * t, top + h * Math.sin(t * 2.1) * 0.95, z + Math.sin(a) * out * t]; const c = this.pick(LEAF); this.limb(at(0), at(0.45), 0.007, 0.005, c, 4); this.limb(at(0.45), at(0.95), 0.005, 0.003, c, 4);
      for (let i = 0; i < 9; i++) { const t = 0.3 + i * 0.078; const q = at(t); const w = s * 0.15 * Math.sin((i + 1.5) * 0.3); for (const e of [-1, 1]) { const b = a + e * 1.05; this.leaf(q, [q[0] + Math.cos(b) * w * 0.5, q[1] - w * 0.1, q[2] + Math.sin(b) * w * 0.5], [q[0] + Math.cos(b) * w, q[1] - w * 0.42, q[2] + Math.sin(b) * w], w * 0.09, c); } }
    } else for (let i = 0; i < 22; i++) {
      const a = r.range(0, TAU); const u = r.range(0.15, 1); const h = (1.25 - u * 0.7) * s * r.range(0.4, 0.62); const out = u * s * 0.4; const q = (k, v) => [x + Math.cos(a) * out * k, top - 0.01 + v, z + Math.sin(a) * out * k]; this.leaf(q(0.08, 0), q(0.5, h), q(1.1, h * r.range(0.55, 1.05)), s * 0.035, this.pick(LEAF));
    }
  }
  screen(x, y, z, w, h, c = 0x9fc4e8, g = 1.2) { this.box(x, y, z, w, h, 0.05, 0x101214); this.box(x, y + 0.03, z - 0.03, w - 0.06, h - 0.06, 0.01, c, g); for (let i = 0; i < 5; i++) this.box(x + this.r.range(-0.3, 0.3) * w, y + h * this.r.range(0.15, 0.7), z - 0.04, w * this.r.range(0.08, 0.35), h * this.r.range(0.05, 0.2), 0.005, this.pick([0x2f5f9a, 0xe8f0ff, 0x3a6a8a, 0x1a2a3a]), g * 0.7); }
  door(x, c = 0xe0dacb) { const z = this.d; this.box(x, 0, z - 0.03, 1.02, 2.14, 0.06, 0xf0ebde); this.box(x, 0, z - 0.06, 0.86, 2.04, 0.05, c); this.box(x, 0.2, z - 0.09, 0.6, 0.7, 0.01, 0xcac3b2); this.box(x, 1.05, z - 0.09, 0.6, 0.8, 0.01, 0xcac3b2); this.ball(x + 0.34, 1, z - 0.1, 0.03, 0xc0a050); }
  // Where the front of a lofted body is at height y, u to the side of its middle.
  front(rings, y, u) { const i = Math.max(1, rings.findIndex((q) => q[1] >= y)); const [x, , z, w, d] = rings[i - 1].map((v, k) => v + ((rings[i][k] - v) * (y - rings[i - 1][1])) / (rings[i][1] - rings[i - 1][1])); return [x + u, y, z - d * Math.sqrt(Math.max(0, 1 - (u / w) ** 2)) - 0.005]; }
  // A coat that is open from top to low, what shows under it, its lapels, and the seam from there to hem.
  collar(rings, top, low, hem, wide, shirt, trim) {
    const at = (i, e, less = 0) => this.front(rings, top + ((low - top) * i) / 6, e * (wide - less - ((wide - 0.008) * i) / 6)); const seam = (i) => this.front(rings, low + ((hem - low) * i) / 5, 0);
    for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { this.face([at(i, 0), at(i, e, 0.004), at(i + 1, e, 0.004), at(i + 1, 0)], e * 0.1, 0.25, -1, rgb(shirt), 0); this.limb(at(i, e), at(i + 1, e), 0.014, 0.014, trim, 7); }
    for (let i = 0; i < 5; i++) this.limb(seam(i), seam(i + 1), 0.004, 0.004, trim, 4);
  }
  // Somebody who looks towards the window, unless turned. y below 0: sits down, and below -1 only the upper half is there. pose: 0 at ease, 1 hands on the hips, 2 arms folded,
  // 3 busy at a counter, 4 on the phone, 5 with a bag, 6 hands on a table. Who is turned has come in from outside and may wear a hat or a scarf, unless at home.
  person(x, z, c, y = 0, pose = this.r.int(0, 4), turn = 0, home = false) {
    const { r } = this; const she = r.chance(0.5); const k = she ? 0.9 : 1; const sit = y < 0; const hem = sit ? 0 : r.next(); const dark = shade(c, 0.55); this.foot(x, sit ? z - 0.42 : z, 0.14, 0.06);
    const flesh = this.pick([0xb88468, 0x7a4e34, 0xc89a7c, 0x9a6a4c]); const hair = this.pick([0x2a1c12, 0x5a3a22, 0x9a7440, 0x7a7a76, 0x3a2418]); const legs = this.pick([0x26282c, 0x2f3a4a, 0x4a3a2c, 0x3a3c40]); const shirt = this.pick([0xe8e6e0, 0xc8d4dc, 0x2a2c30, 0xd8c8a0]);
    if (turn) this.twist = [x, z, Math.cos(turn), Math.sin(turn)]; const at = (px, py, pz) => [x + px, y + py, z + pz]; const rings = (l) => l.map(([py, pz, a, b]) => [x, y + py, z + pz, a, b]);
    for (const e of [-1, 1]) {
      if (y > -1) {
        // The weight is on one leg; the other knee is a little bent.
        const free = !sit && e > 0 ? 0.05 : 0; const knee = sit ? at(e * 0.12, 0.91, -0.42) : at(e * 0.1, 0.5, -0.015 - free); const ankle = sit ? [x + e * 0.13, 0.08, z - 0.45] : at(e * (0.1 + free), 0.09, 0.02 + free);
        this.limb(at(e * 0.084, 0.9, 0), knee, 0.085, 0.062, legs, 10); this.ball(...knee, 0.062, legs); this.limb(knee, ankle, 0.063, 0.045, legs, 10); this.ball(ankle[0], ankle[1] - 0.045, ankle[2] - 0.05, 0.052, 0x1c1816, 0, 0.75, 2.1);
      }
      const arm = pose === 1 ? [[0.34, 1.17, 0.05], [0.165, 0.99, -0.1]] : pose === 2 ? [[0.25, 1.13, -0.05], [-0.07, 1.15 + e * 0.03, -0.17]] : pose === 3 ? [[0.25, 1.13, -0.04], [0.16, 1.03, -0.3]] : pose === 6 ? [[0.25, 1.15, -0.07], [0.14, 1.24, -0.31]] : pose === 4 && e > 0 ? [[0.29, 1.19, -0.05], [0.115, 1.56, -0.06]] : pose === 5 && e > 0 ? [[0.25, 1.14, -0.02], [0.17, 1.09, -0.26]] : [[0.235, 1.13, 0.03], [0.225, 0.88, -0.05]];
      const [s, el, w] = [[0.174, 1.376, 0.008], ...arm].map(([a, b, d]) => at(e * a * k, b, d)); const l = Math.hypot(w[0] - el[0], w[1] - el[1], w[2] - el[2]); const on = (q) => w.map((v, i) => v + ((v - el[i]) / l) * q);
      this.ball(...s, 0.0655 * k, c); this.limb(s, el, 0.063 * k, 0.047 * k, c, 12); this.ball(...el, 0.047 * k, c); this.limb(el, w, 0.047 * k, 0.036 * k, c, 10); this.limb(w, on(0.05), 0.031, 0.036, flesh, 8); this.ball(...on(0.07), 0.037, flesh);
      if (pose === 5 && e > 0) { const [bx, by, bz] = on(0.05); this.limb([bx, by - 0.02, bz - 0.05], [bx, by - 0.02, bz + 0.05], 0.008, 0.008, 0x1c1816); this.box(bx, by - 0.42, bz, 0.1, 0.32, 0.3, 0xc8a878); for (const q of [-0.05, 0.05]) this.limb([bx, by - 0.02, bz + q], [bx, by - 0.12, bz + q * 1.4], 0.006, 0.006, 0x3a2a1c, 5); }
    }
    // Trunk, and a skirt or the tails of a coat.
    if (she && hem > 0.6) this.loft(rings([[0.48, 0, 0.212, 0.172], [0.7, 0, 0.196, 0.152], [0.82, 0, 0.18, 0.13], [0.94, 0, 0.14, 0.1]]), this.pick([0x2a2c34, 0x5a2f38, 0x3a4a44, 0x6a5a48])); else if (hem > 0.35) this.loft(rings([[0.62, 0, 0.206, 0.158], [0.79, 0, 0.192, 0.142], [0.9, 0, 0.178, 0.128], [1, 0, 0.15, 0.1]]), c);
    const trunk = rings(she ? [[0.79, 0, 0.187, 0.137], [0.94, 0, 0.17, 0.122], [1.06, 0, 0.134, 0.1], [1.17, -0.005, 0.148, 0.112], [1.27, -0.012, 0.163, 0.13], [1.36, 0, 0.172, 0.104], [1.415, 0.008, 0.156, 0.086], [1.45, 0.01, 0.098, 0.066], [1.475, 0.008, 0.052, 0.05]] : [[0.79, 0, 0.187, 0.137], [0.94, 0, 0.174, 0.124], [1.06, 0, 0.158, 0.112], [1.18, -0.004, 0.172, 0.12], [1.29, -0.004, 0.188, 0.122], [1.375, 0.003, 0.196, 0.108], [1.43, 0.008, 0.172, 0.09], [1.465, 0.01, 0.112, 0.072], [1.49, 0.008, 0.06, 0.056]]);
    this.loft(trunk, c, 0, 20); this.collar(trunk, y + 1.47, y + 1.265, y + 0.86, 0.054, shirt, dark);
    // Head: the hair is a slightly larger shape, set back so that it leaves the face free.
    const head = (l, hex) => this.loft(rings(l), hex, 0, 18); this.limb(at(0, 1.45, 0.012), at(0, 1.575, 0.004), 0.05 * k, 0.045 * k, flesh, 10); head([[1.527, -0.036, 0.02, 0.02], [1.545, -0.03, 0.043, 0.048], [1.575, -0.02, 0.058, 0.07], [1.62, -0.008, 0.068, 0.087], [1.665, -0.002, 0.073, 0.094], [1.71, 0.002, 0.071, 0.092], [1.745, 0.006, 0.057, 0.075], [1.768, 0.008, 0.03, 0.04], [1.775, 0.008, 0.004, 0.004]], flesh);
    if (she && r.chance(0.7)) head([[1.4, 0.058, 0.07, 0.024], [1.47, 0.056, 0.086, 0.036], [1.56, 0.046, 0.09, 0.058], [1.65, 0.028, 0.088, 0.082], [1.72, 0.014, 0.084, 0.09], [1.765, 0.012, 0.062, 0.07], [1.785, 0.012, 0.03, 0.036], [1.79, 0.012, 0.004, 0.004]], hair); else { head([[1.6, 0.045, 0.062, 0.05], [1.645, 0.03, 0.08, 0.072], [1.7, 0.014, 0.083, 0.093], [1.745, 0.01, 0.07, 0.086], [1.775, 0.01, 0.045, 0.055], [1.79, 0.01, 0.006, 0.006]], hair); if (she) this.ball(...at(0, 1.74, 0.11), 0.045, hair); }
    for (const e of [-1, 1]) { this.ball(...at(e * 0.074, 1.648, 0.004), 0.018, flesh, 0, 1.4, 0.7); this.ball(...at(e * 0.03, 1.662, -0.079), 0.014, 0xe8e4dc, 0, 0.62, 0.8); this.ball(...at(e * 0.029, 1.662, -0.087), 0.0085, 0x1c1410, 0, 0.9, 0.6); this.limb(at(e * 0.014, 1.685, -0.094), at(e * 0.047, 1.684, -0.08), 0.004, 0.003, hair, 5); }
    this.limb(at(0, 1.672, -0.09), at(0, 1.633, -0.106), 0.006, 0.012, shade(flesh, 0.92), 6); this.limb(at(-0.02, 1.594, -0.088), at(0.02, 1.594, -0.088), 0.005, 0.005, shade(flesh, 0.55), 5);
    const out = turn && !home; if (out && r.chance(0.35)) head([[1.69, 0.012, 0.09, 0.1], [1.72, 0.012, 0.092, 0.101], [1.76, 0.014, 0.08, 0.088], [1.8, 0.018, 0.05, 0.056], [1.815, 0.02, 0.006, 0.006]], this.pick(GOODS)); if (out && r.chance(0.4)) head([[1.45, 0.01, 0.088, 0.078], [1.48, 0.004, 0.096, 0.088], [1.52, 0.004, 0.082, 0.078], [1.53, 0.004, 0.05, 0.05]], this.pick(GOODS)); this.twist = null;
  }
  desk(x, z, c = 0xd8d2c4) { this.table(x, z, 1.5, 0.75, 0.74, c); this.screen(x - 0.1, 0.86, z + 0.1, 0.58, 0.36, 0xa8c8e4, 0.8); this.box(x - 0.1, 0.74, z + 0.12, 0.2, 0.14, 0.12, 0x1c1e20); this.box(x + 0.45, 0.74, z - 0.1, 0.24, 0.06, 0.3, 0xf0eee6); this.box(x, 0.45, z + 0.62, 0.48, 0.6, 0.1, 0x22262a); this.box(x, 0.4, z + 0.5, 0.46, 0.08, 0.42, 0x22262a); }
  panels(nx, nz, g = 2.2) { const { w, h, d } = this; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) this.box(-w / 2 + ((i + 0.5) / nx) * w, h - 0.03, ((j + 0.5) / nz) * d, (w / nx) * 0.55, 0.03, 0.35, 0xf4f8ff, g); }
  // Ceiling rail with spotlights.
  spots(z, n, c = 0xffe2b0) { const { w, h } = this; this.box(0, h - 0.1, z, w * 0.9, 0.04, 0.04, 0x1a1a1a); this.row(-w * 0.44, w * 0.44, (w * 0.88) / n, (x) => { this.can(x, h - 0.3, z, 0.07, 0.05, 0.18, 0x222222); this.ball(x, h - 0.3, z, 0.06, c, 3.4); }); }
  bike(x, y, z, c, s = 1) { const X = (v) => x + v * s; const Y = (v) => y + v * s; for (const k of [-0.52, 0.52]) { this.ring(X(k), Y(0.34), z, 0.33 * s, 0.035, 0x141414); this.ring(X(k), Y(0.34), z - 0.005, 0.3 * s, 0.012, 0xb8bcc0); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; this.rod(X(k), Y(0.34), X(k) + Math.cos(a) * 0.3 * s, Y(0.34) + Math.sin(a) * 0.3 * s, z, 0.006, 0xb8bcc0); } }
    for (const [a, b, e, f] of [[-0.52, 0.34, -0.18, 0.82], [-0.52, 0.34, -0.05, 0.3], [-0.05, 0.3, -0.18, 0.86], [-0.05, 0.3, 0.36, 0.74], [-0.18, 0.78, 0.34, 0.84], [0.52, 0.34, 0.34, 0.95]]) this.rod(X(a), Y(b), X(e), Y(f), z - 0.02, 0.035 * s, c); this.box(X(-0.2), Y(0.88), z, 0.26 * s, 0.06 * s, 0.14, 0x2a1c14); this.rod(X(0.34), Y(0.95), X(0.22), Y(1.05), z - 0.03, 0.03 * s, 0x1c1c1c); this.box(X(0.24), Y(1.03), z, 0.06, 0.03, 0.5, 0x1c1c1c); this.can(X(-0.05), Y(0.24), z - 0.04, 0.08 * s, 0.08 * s, 0.02, 0x888c90); }
  counter(x, z, w, c, top = 0xd8d2c4) { this.box(x, 0, z, w, 0.9, 0.7, c); this.box(x, 0.9, z, w + 0.06, 0.05, 0.78, top); this.row(x - w / 2, x + w / 2, 0.8, (q) => this.box(q, 0.12, z - 0.36, 0.66, 0.66, 0.02, c)); this.box(x + w * 0.36, 0.95, z, 0.36, 0.26, 0.3, 0x26282c); }
}
