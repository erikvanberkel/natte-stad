// Sprays of leaves, painted once by the graphics card: every leaf with its own shape, veins, tilt and stage of autumn.
// In every picture: red is brightness, green how far the leaf has turned (half is average), blue tells twigs (none), leaves (half) and flowers (full) apart,
// so that what is blended in between looks like a leaf; alpha is the outline.
// A second, smaller stack holds the slope of every leaf.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';

// Outline of a leaf: width at v along it is v^p (1 - v)^q; teeth: depth and number; lobes: depth and number; veins: number and strength.
const SHAPES = {
  ovate: { p: 0.62, q: 0.86, teeth: [0.07, 15], veins: [10, 0.8] }, heart: { p: 0.34, q: 0.92, teeth: [0.05, 13], veins: [7, 0.7] }, lance: { p: 0.8, q: 1, veins: [4, 0.2] }, rhomb: { p: 0.42, q: 1.15, teeth: [0.12, 9], veins: [7, 0.7] },
  finger: { p: 1.35, q: 0.62, teeth: [0.05, 16], veins: [14, 0.8] }, oak: { p: 0.95, q: 0.62, lobes: [0.42, 4.2], veins: [4.2, 0.6] }, point: { p: 0.75, q: 1.05, teeth: [0.16, 3.4], veins: [5, 0.5] }, delta: { p: 0.27, q: 1.02, teeth: [0.05, 12], veins: [6, 0.6] },
  small: { p: 0.62, q: 0.66, veins: [5, 0.3] }, blade: { p: 0.12, q: 0.7, veins: [1, 0] }, petal: { p: 0.8, q: 0.34, veins: [3, 0.2] }, broad: { p: 0.5, q: 0.8, veins: [8, 1] }, plume: { p: 0.35, q: 0.9, teeth: [0.45, 9], veins: [9, 0.6] },
};
const SHAPE = Object.fromEntries(Object.keys(SHAPES).map((k, i) => [k, i]));

const lerp = (a, b, t) => a + (b - a) * t;
// Collects leaves and twigs on a card that runs from -1 to 1 both ways and hangs on the middle of its lower edge.
class Spray {
  constructor(rng) { this.rng = rng; this.items = []; }
  // From (x, y) in the direction a (0 is up, positive to the right). turn: how far it is turned away sideways and lengthwise, which makes it narrower or shorter.
  leaf(x, y, a, len, ratio, shape, o = {}) {
    const { rng } = this; const roll = o.roll ?? rng.range(-0.9, 0.9); const pitch = o.pitch ?? rng.range(-0.8, 0.8); const s = Math.sin(a); const c = Math.cos(a); const l = len * Math.cos(pitch);
    this.items.push({ x, y, ax: s * l, ay: c * l, w: len * ratio * 0.5 * Math.cos(roll), shape: SHAPE[shape], z: o.z ?? rng.next(), hue: o.hue ?? rng.range(-0.3, 0.3), nx: c * Math.sin(roll) - s * Math.sin(pitch), ny: -s * Math.sin(roll) - c * Math.sin(pitch), kind: o.kind ?? 0.5, dark: o.dark ?? 1 });
  }
  stem(pts, w0, w1, z = 0.2) {
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]]; const w = lerp(w0, w1, (i - 0.5) / (pts.length - 1)); const e = 0.02 / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1); this.items.push({ x: a[0], y: a[1], ax: (b[0] - a[0]) * (1 + e), ay: (b[1] - a[1]) * (1 + e), w, shape: -1, z, hue: 0, nx: 0, ny: 0, kind: 0, dark: 1 }); }
  }
  // Points of a twig of length len that starts at (x, y), leaves in direction a and bends by `bend` over its length.
  line(x, y, a, len, bend, n = 5) { const P = [[x, y, a]]; for (let i = 1; i <= n; i++) { const b = a + (bend * (i - 0.5)) / n; x += (Math.sin(b) * len) / n; y += (Math.cos(b) * len) / n; P.push([x, y, b]); } return P; }
  // Leaves left and right along a twig, one at its tip.
  dress(P, len, step, o) {
    const { rng } = this; const n = Math.max(2, Math.round(len / step)); let side = rng.chance(0.5) ? 1 : -1;
    for (let i = 0; i <= n; i++) {
      const t = i === n ? 1 : o.from + ((1 - o.from) * (i + rng.range(0.2, 0.8))) / n; const k = Math.min(P.length - 2, Math.floor(t * (P.length - 1))); const f = t * (P.length - 1) - k; const x = lerp(P[k][0], P[k + 1][0], f); const y = lerp(P[k][1], P[k + 1][1], f);
      const a = P[k + 1][2] + (i === n ? rng.range(-0.2, 0.2) : side * rng.range(...(o.angle ?? [0.6, 1.2]))); side = -side; o.put(this, x, y, a, rng.range(0.74, 1.08) * (i === n ? 1.05 : 1));
    }
  }
  // Stretches everything until it fills the card, remembers the true size in `wide` and `tall`, and works out an eight-sided outline that hugs it.
  finish(centred) {
    const ends = (l) => { const m = Math.hypot(l.ax, l.ay) || 1; const px = (l.ay / m) * l.w; const py = (-l.ax / m) * l.w; return [[l.x, l.y], [l.x + l.ax, l.y + l.ay], [l.x + l.ax * 0.45 + px, l.y + l.ay * 0.45 + py], [l.x + l.ax * 0.45 - px, l.y + l.ay * 0.45 - py]]; };
    const P = this.items.flatMap(ends); this.wide = Math.max(...P.map((p) => Math.abs(p[0]))) / 0.97; const top = Math.max(...P.map((p) => p[1])); this.tall = centred ? Math.max(top, -Math.min(...P.map((p) => p[1]))) / 0.97 : (top + 1) / 1.97; this.low = centred ? 0 : this.tall - 1;
    this.items.sort((a, b) => a.z - b.z); const Q = P.map(([x, y]) => [x / this.wide, Math.max(-1, (y - this.low) / this.tall)]); const far = Array.from({ length: 8 }, (_, i) => { const c = Math.cos((i / 8) * 2 * Math.PI); const s = Math.sin((i / 8) * 2 * Math.PI); return Math.max(...Q.map(([x, y]) => x * c + y * s)) + 0.015; });
    this.hull = far.map((d, i) => { const e = far[(i + 1) % 8]; const a = (i / 8) * 2 * Math.PI; const b = a + Math.PI / 4; const det = Math.sin(b - a); return [(d * Math.sin(b) - e * Math.sin(a)) / det, (e * Math.cos(a) - d * Math.cos(b)) / det].map((v) => Math.max(-1, Math.min(1, v))); });
    return this;
  }
}

// A twig with side twigs left and right. o: twigs, wide, step, put (draws one leaf), droop.
function twig(rng, o) {
  const s = new Spray(rng); const bow = rng.range(-0.3, 0.3); const axis = s.line(0, -1, -bow * 0.4, 1.62, bow * 1.4, 8); s.stem(axis, 0.013, 0.004); s.dress(axis, 1.6, o.step * 1.5, { ...o, from: 0.12 });
  for (let k = 0; k < o.twigs; k++) {
    const t = 0.05 + (0.86 * (k + rng.range(0.1, 0.9))) / o.twigs; const i = Math.min(7, Math.floor(t * 8)); const f = t * 8 - i; const side = k % 2 ? 1 : -1; const len = o.wide * Math.sin(Math.PI * (0.2 + 0.66 * t)) ** 0.8 * rng.range(0.5, 1.18);
    const P = s.line(lerp(axis[i][0], axis[i + 1][0], f), lerp(axis[i][1], axis[i + 1][1], f), axis[i][2] + side * lerp(1.15, 0.5, t) + rng.range(-0.34, 0.34), len, side * (o.droop ?? -0.3) + rng.range(-0.5, 0.5), 5); s.stem(P, 0.008, 0.003); s.dress(P, len, o.step, { from: 0.16, ...o });
    if (len > 0.6 && rng.chance(0.55)) { const [x, y, a] = P[2]; const l = len * rng.range(0.4, 0.62); const Q = s.line(x, y, a + (rng.chance(0.5) ? 1 : -1) * rng.range(0.5, 0.85), l, rng.range(-0.4, 0.4), 4); s.stem(Q, 0.005, 0.003); s.dress(Q, l, o.step, { from: 0.12, ...o }); }
  }
  return s.finish();
}
// Blades or stalks that rise from a tuft. put(s, x, a, len) draws one.
function tuft(rng, n, foot, spread, put) { const s = new Spray(rng); for (let i = 0; i < n; i++) { const u = rng.range(-1, 1); put(s, u * foot, u * spread * 0.7 + rng.range(-0.4, 0.4) * spread, rng.range(0.55, 1)); } return s.finish(); }
// A long leaf that bends over: a chain of narrow pieces, the last one pointed.
function strap(s, x, y, a, len, w, bend, o = {}) { const n = 4; const P = s.line(x, y, a, len, bend, n); const z = o.z ?? s.rng.next(); const hue = s.rng.range(-0.25, 0.25); for (let i = 0; i < n; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); s.leaf(P[i][0], P[i][1], Math.atan2(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), l * (i === n - 1 ? 1 : 1.12), (w * (1 - i * 0.12) * 2) / l, i === n - 1 ? 'lance' : 'blade', { roll: 0.3 + i * 0.1, pitch: 0, z: z + i * 1e-4, hue, dark: 0.62 + 0.38 * Math.min(1, (i + 1) / 3), ...o }); } return P[n]; }

const simple = (shape, len, ratio, o) => (s, x, y, a, k) => s.leaf(x, y, a, len * k, ratio, shape, o);
// Several leaflets on one stalk: a hand.
const hand = (shape, n, fan, len, ratio, stalk, fused) => (s, x, y, a, k) => {
  const { rng } = s; const z = rng.next(); const px = x + Math.sin(a) * stalk * k; const py = y + Math.cos(a) * stalk * k; const o = { z, hue: rng.range(-0.3, 0.3), roll: rng.range(-0.75, 0.75), pitch: rng.range(-0.65, 0.65) }; s.stem([[x, y], [px, py]], 0.005, 0.004, z - 1e-4);
  for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1; s.leaf(px, py, a + u * fan, len * k * (1 - 0.42 * Math.abs(u) ** 1.4), ratio, shape, { ...o, roll: fused ? o.roll : o.roll + u * 0.35, z: z - Math.abs(u) * 1e-3 }); }
};
// The whips of a weeping willow: side by side, leaves along them that point to the tip. At their ends each is as long as it happens to be, and the leaves get smaller.
function whips(r, n, ends) {
  const s = new Spray(r);
  for (let k = 0; k < n; k++) {
    const x = ((k + r.range(0.25, 0.75)) / n - 0.5) * 0.84; const len = ends ? r.range(0.7, 1.95) : r.range(1.86, 1.95); const P = s.line(x, -1, r.range(-0.07, 0.07), len, r.range(-0.2, 0.2), 10); s.stem(P, 0.005, ends ? 0.0015 : 0.004);
    s.dress(P, len, 0.042, { from: 0, angle: [0.12, 0.48], put: (_, px, py, a, m) => s.leaf(px, py, a, 0.15 * m * (ends ? 1 - 0.6 * ((py + 1) / len) ** 2 : 1), 0.16, 'lance') });
  }
  return s.finish();
}
const FLOWER = { kind: 1, hue: 0 };
function bloom(s, x, y, r, n, z) { const { rng } = s; const a0 = rng.range(0, 6); const hue = rng.range(-0.3, 0.3); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) s.leaf(x, y, a0 + ring * 0.6 + (i / n) * 2 * Math.PI, r * (ring ? 0.62 : 1), 0.95, 'petal', { kind: 1, hue, z: z + ring * 1e-3 + i * 1e-5, dark: ring ? 1 : 0.8 }); }
// The feathery plume of reed and tall grass: fine threads that hang over to the lee side, thickest a third of the way up.
function plume(s, [x, y, a], len, lean, z, n = 44) {
  const { rng } = s; const P = s.line(x, y, a, len, lean, 6); s.stem(P, 0.004, 0.002, z); const lee = Math.sign(lean) || 1;
  for (let i = 0; i < n; i++) { const t = (i + rng.next()) / n; const k = Math.min(5, Math.floor(t * 6)); const p = P[k]; const q = P[k + 1]; const f = t * 6 - k; s.leaf(lerp(p[0], q[0], f), lerp(p[1], q[1], f), p[2] + lee * (rng.chance(0.78) ? rng.range(0.15, 0.85) : rng.range(-0.5, 0)), len * (0.2 + 0.34 * Math.sin(Math.PI * (0.18 + 0.74 * t))) * rng.range(0.65, 1.1), rng.range(0.09, 0.15), 'plume', { kind: 1, hue: rng.range(-0.3, 0.3), z: z + rng.next() * 0.1, dark: rng.range(0.6, 1), roll: rng.range(-0.4, 0.4) }); }
}

// Every picture. Leaves are drawn a good third larger than life, so that they still read as leaves from across the street.
const PICTURES = {
  ovateA: (r) => twig(r, { twigs: 11, wide: 1.12, step: 0.05, put: simple('ovate', 0.14, 0.6) }),
  ovateB: (r) => twig(r, { twigs: 10, wide: 1.1, step: 0.053, droop: 0.25, put: simple('ovate', 0.145, 0.62) }),
  heart: (r) => twig(r, { twigs: 10, wide: 1.08, step: 0.066, put: simple('heart', 0.15, 0.92) }),
  palm: (r) => twig(r, { twigs: 9, wide: 1.02, step: 0.115, put: hand('point', 5, 1.35, 0.205, 0.52, 0.06, true) }),
  rhomb: (r) => { const s = new Spray(r); for (let k = 0; k < 13; k++) { const x = (k - 6) * 0.115; const len = r.range(1.1, 1.95); const P = s.line(x * r.range(0.15, 0.4), -1, x * 0.95 + r.range(-0.1, 0.1), len, -x * 0.7 + r.range(-0.3, 0.3), 8); s.stem(P, 0.005, 0.003); s.dress(P, len, 0.075, { from: 0, angle: [0.4, 1.1], put: simple('rhomb', 0.115, 0.78) }); } return s.finish(); },
  fingers: (r) => twig(r, { twigs: 8, wide: 0.98, step: 0.15, put: hand('finger', 7, 1.75, 0.25, 0.36, 0.1, false) }),
  oak: (r) => twig(r, { twigs: 10, wide: 1.08, step: 0.06, angle: [0.35, 1.1], put: simple('oak', 0.17, 0.62) }),
  willow: (r) => { const s = new Spray(r); for (let k = 0; k < 7; k++) { const x = (k - 3) * 0.15; const len = r.range(1.4, 1.95); const P = s.line(x * 0.8, -1, x * 0.3 + r.range(-0.1, 0.1), len, r.range(-0.16, 0.16), 8); s.stem(P, 0.007, 0.003); s.dress(P, len, 0.052, { from: 0.02, angle: [0.35, 0.75], put: simple('lance', 0.225, 0.17) }); } return s.finish(); },
  delta: (r) => twig(r, { twigs: 10, wide: 0.98, step: 0.06, put: simple('delta', 0.125, 0.95) }),
  hedge: (r) => { const s = new Spray(r); for (let k = 0; k < 26; k++) { const a = k * 2.39996 + r.range(-0.3, 0.3); const len = r.range(0.45, 1); const P = s.line(r.range(-0.25, 0.25), r.range(-0.25, 0.25), a, len, r.range(-0.7, 0.7), 5); s.stem(P, 0.008, 0.004); s.dress(P, len, 0.052, { from: 0, angle: [0.5, 1.2], put: simple('small', 0.17, 0.56) }); } return s.finish(true); },
  rose: (r) => { const s = new Spray(r); for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 1.9; const len = r.range(1.1, 1.75) * (1 - Math.abs(a) * 0.25); const P = s.line(a * 0.12, -1, a * 0.6, len, a * 0.5, 6); s.stem(P, 0.012, 0.005); s.dress(P, len, 0.115, { from: 0.14, put: hand('ovate', 5, 1.5, 0.16, 0.62, 0.07, false) }); for (const [i, p, q] of [[6, 1, 0.13], [4, 0.6, 0.1]]) if (r.chance(p)) bloom(s, P[i][0] + r.range(-0.08, 0.08), P[i][1] + 0.03, r.range(0.7, 1) * q, 6, 1 + r.next()); } return s.finish(); },
  globes: (r) => { const s = new Spray(r); const heads = [[-0.5, 0.32], [0.06, 0.62], [0.52, 0.2], [-0.12, -0.08]]; for (let k = 0; k < 30; k++) { const a = (k / 29 - 0.5) * 2.5 + r.range(-0.12, 0.12); const P = s.line(a * 0.05, -1, a * 0.8, r.range(0.35, 1.45) * (1 - 0.16 * Math.abs(a)), a * 0.3, 4); s.stem(P, 0.012, 0.008, 0.1); for (const q of [-1, 1]) s.leaf(P[4][0], P[4][1], P[4][2] + q * r.range(0.4, 1.4), 0.46, 0.6, 'broad', { dark: 0.62 + 0.38 * r.next(), z: 0.2 + 0.7 * r.next() }); }
    for (const [x, y] of heads) { const R = r.range(0.24, 0.29); s.stem([[x * 0.3, -0.6], [x, y]], 0.012, 0.01, 0.5); for (let i = 0; i < 90; i++) { const t = i * 2.39996; const q = Math.sqrt((i + 0.5) / 90) * R; s.leaf(x + Math.sin(t) * q, y + Math.cos(t) * q * 0.88, r.range(0, 6), 0.11, 1.05, 'petal', { kind: 1, hue: r.range(-0.25, 0.25), z: 2 - q + 0.02 * r.next(), roll: r.range(-0.4, 0.4), pitch: r.range(-0.4, 0.4), dark: (1 - 0.5 * (q / R) ** 2) * (0.86 + 0.14 * Math.cos(t)) }); } } return s.finish(); },
  cushion: (r) => tuft(r, 90, 0.42, 1.35, (s, x, a, k) => { const P = s.line(x, -1, a, 1.1 * k, a * 0.3, 4); const z = r.next(); s.stem(P, 0.006, 0.004, z - 0.01); for (let i = 1; i < 5; i++) for (const q of [-1, 1]) s.leaf(P[i][0], P[i][1], P[i][2] + q * r.range(0.4, 1), 0.13, 0.3, 'lance', { z, dark: 0.5 + 0.12 * i }); if (k > 0.66) { const e = P[4]; const n = 9; const hue = r.range(-0.3, 0.3); for (let i = 0; i < n; i++) s.leaf(e[0], e[1], (i / n) * 6.283, 0.075, 0.42, 'petal', { kind: 1, hue, z: z + 1, roll: 0, pitch: 0.2 }); s.leaf(e[0], e[1] - 0.018, 0, 0.036, 1, 'petal', { kind: 0, hue: 0, z: z + 1.01, roll: 0, pitch: 0 }); } }),
  broad: (r) => tuft(r, 34, 0.16, 1.15, (s, x, a, k) => { const P = s.line(x, -1, a, 0.8 * k, a * 0.5, 4); const z = r.next(); s.stem(P, 0.012, 0.008, z - 0.01); s.leaf(P[4][0], P[4][1], P[4][2] + a * 0.4, 0.56 * k, 0.62, 'broad', { z, pitch: r.range(-0.5, 0.9), dark: 0.6 + 0.4 * k }); }),
  spikes: (r) => tuft(r, 60, 0.26, 0.72, (s, x, a, k) => { for (let i = 0; i < 3; i++) strap(s, x, -1, a * 1.25 + r.range(-0.3, 0.3), r.range(0.6, 1.15) * k, 0.008, a * 0.9); if (r.chance(0.42)) { const P = s.line(x, -1, a, 1.35 * k, a * 0.3, 5); const z = 1 + r.next(); s.stem(P, 0.005, 0.004, z - 0.5); plume(s, P[5], 0.4, a * 0.5, z); } }),
  // The blades of reed hang over, most of them to the side the wind blows to, as the plumes do.
  reed: (r) => tuft(r, 46, 0.5, 0.2, (s, x, a, k) => { const P = s.line(x, -1, a, 1.78 * k, a * 0.4 + 0.08, 7); const z = r.next(); s.stem(P, 0.005, 0.003, z); for (let i = 1; i < 7; i++) { if (r.chance(0.2)) continue; const q = r.chance(0.74) ? 1 : -1; strap(s, P[i][0], P[i][1], P[i][2] + q * r.range(0.2, 0.55), r.range(0.24, 0.5) * k, 0.011, q * r.range(0.8, 2.1), { z: z + 0.01 }); } if (k > 0.7) plume(s, P[7], r.range(0.24, 0.34), r.range(0.5, 1.1), z + 1, 38); }),
  strand: (r) => whips(r, 6, false),
  tress: (r) => whips(r, 7, true),
  spring: (r) => { const s = new Spray(r); for (let k = 0; k < 20; k++) { const side = k % 2 ? 1 : -1; const a = side * r.range(0.05, 1.2); const len = r.range(1.2, 1.9); const P = s.line(r.range(-0.08, 0.08), r.range(-0.1, 0.05), a, len, side * (3.05 - Math.abs(a)) * r.range(0.8, 1), 12); s.stem(P, 0.008, 0.002); s.dress(P, len, 0.036, { from: 0.1, angle: [0.12, 0.5], put: (_, x, y, b, m) => s.leaf(x, y, b, 0.12 * m, 0.17, 'lance') }); } return s.finish(true); },
  iris: (r) => tuft(r, 40, 0.3, 0.42, (s, x, a, k) => strap(s, x, -1, a, 1.75 * k, 0.032, a * (k > 0.8 ? 1.9 : 0.7))),
  lawn: (r) => { const s = new Spray(r); for (let i = 0; i < 170; i++) { const a = r.range(-0.42, 0.42); strap(s, r.range(-1, 1), -1, a, 0.78 * r.range(0.35, 1), 0.011, a + r.range(-0.8, 0.8)); } return s.finish(); },
  meadow: (r) => tuft(r, 110, 0.72, 0.55, (s, x, a, k) => { if (r.chance(0.8)) { strap(s, x, -1, a, 1.2 * k * k, 0.012, a * 1.6); return; } const P = s.line(x, -1, a, 1.5 * k, a * 0.8, 5); s.stem(P, 0.005, 0.003, 0.9); plume(s, P[5], 0.26, a * 0.4, 1.5); }),
  clover: (r) => { const s = new Spray(r); for (let j = 0; j < 95; j++) { const q = Math.sqrt((j + 0.5) / 95); const a = j * 2.39996; const x = Math.sin(a) * q; const y = Math.cos(a) * q; const b = r.range(0, 6); const k = r.range(0.75, 1.1); const z = r.next(); for (let i = 0; i < 3; i++) s.leaf(x, y, b + i * 2.094, 0.1 * k, 1, 'petal', { z: z + i * 1e-3, roll: r.range(-0.3, 0.3), pitch: 0.2, dark: 0.8 + 0.2 * r.next() }); if (r.chance(0.12)) bloom(s, x * 0.9, y * 0.9, 0.045, 8, 2); } return s.finish(true); },
};
export const LEAF = Object.fromEntries(Object.keys(PICTURES).map((k, i) => [k, i]));

const VERTEX = `attribute vec4 iPose, iForm, iLean; uniform vec3 uFit; varying vec2 vL; flat varying vec4 vForm, vLean; flat varying vec2 vAxis; flat varying float vRatio;
  void main() { float len = length(iPose.zw); vAxis = iPose.zw / max(len, 1e-5); vec2 side = vec2(vAxis.y, -vAxis.x); float pad = .02; vL = vec2(position.x * 1.25, position.y * 1.1 - .05); vRatio = iForm.x / max(len, 1e-5);
    vForm = iForm; vLean = iLean; vec2 p = iPose.xy + iPose.zw * vL.y + side * vL.x * iForm.x; gl_Position = vec4(p.x / uFit.x, (p.y - uFit.z) / uFit.y, 0., 1.); }`;
const FRAGMENT = `varying vec2 vL; flat varying vec4 vForm, vLean; flat varying vec2 vAxis; flat varying float vRatio; uniform vec4 uShape[${Object.keys(SHAPES).length}], uMore[${Object.keys(SHAPES).length}]; uniform bool uSlope;
  float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main() {
    float v = vL.y, x = abs(vL.x), a, light = vForm.z, hue = vForm.w; vec2 lean = vLean.xy, across = vec2(vAxis.y, -vAxis.x); int k = int(vForm.y);
    if (k < 0) { a = smoothstep(1., .55, x); light *= .55 + .45 * sqrt(max(0., 1. - x * x)); lean = across * vL.x * .7; }
    else {
      vec4 S = uShape[k], M = uMore[k]; float u = clamp(v, 0., 1.), top = S.x / (S.x + S.y), w = pow(max(u, 1e-3), S.x) * pow(max(1. - u, 1e-3), S.y) / (pow(top, S.x) * pow(1. - top, S.y));
      w *= 1. - S.z * fract(u * S.w); float lobe = .5 + .5 * cos(u * M.y * 6.2832); w *= 1. - M.x * lobe * lobe * smoothstep(0., .2, u) * smoothstep(1., .9, u);
      float d = (w - x) * vRatio, e = max(fwidth(vL.y), 1e-4); a = clamp(.5 + d / e / max(length(vec2(1., dFdx(w) * vRatio / e)), 1.), 0., 1.) * step(0., v) * step(v, 1.);
      // Midrib, side veins, and the blade folded a little along the middle.
      float rib = smoothstep(.09, .02, x * (1. + v)), g = fract(u * M.z - x * 1.1), vein = smoothstep(.22, .03, abs(g - .5)) * M.w * smoothstep(1.05, .4, x / max(w, .05));
      light *= .86 + .16 * h1(vForm.zw * 91.) + .1 * vein - .13 * smoothstep(.45, 1., x / max(w, .05)) - .28 * smoothstep(.28, 0., v); light += .13 * rib; hue += .14 * smoothstep(.5, 1., x / max(w, .05)) - .1 * vein * M.w - .12 * rib + .12 * (h1(floor(vL * vec2(3., 7.)) + vForm.zw * 57.) - .5);
      lean += across * sign(vL.x) * (.3 + .25 * (g - .5) * M.w) + vAxis * (v - .4) * vLean.z;
    }
    if (a < .004) discard;
    gl_FragColor = uSlope ? vec4(clamp(lean * .5 + .5, 0., 1.), 0., a) : vec4(clamp(light, 0., 1.), clamp(hue + .5, 0., 1.), vLean.w, a);
  }`;

// The pictures as { leaf, slope }: two stacks of textures, empty until paint(renderer) has been called.
export class Foliage {
  constructor(size, anisotropy = 4) {
    const target = (n, format) => new THREE.WebGLArrayRenderTarget(n, n, Object.keys(PICTURES).length, { format, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy });
    this.leafTarget = target(size, THREE.RGBAFormat); this.slopeTarget = target(size / 2, THREE.RGFormat); this.leaf = this.leafTarget.texture; this.slope = this.slopeTarget.texture; const rng = makeRng(4711); this.sprays = Object.values(PICTURES).map((f) => f(rng)); this.cards = this.sprays.map((s) => ({ hull: s.hull, wide: s.wide, tall: s.tall }));
    const V = Object.values(SHAPES); const uniforms = { uFit: { value: new THREE.Vector3() }, uSlope: { value: false }, uShape: { value: V.map((s) => new THREE.Vector4(s.p, s.q, ...(s.teeth ?? [0, 1]))) }, uMore: { value: V.map((s) => new THREE.Vector4(...(s.lobes ?? [0, 1]), ...s.veins)) } };
    // What lies between the leaves gets their average look, so that smaller versions of the picture have no dark edges.
    this.painters = [new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
      new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Vector4() } }, vertexShader: 'void main() { gl_Position = vec4(position.x, position.y * 2. - 1., 0., 1.); }', fragmentShader: 'uniform vec4 c; void main() { gl_FragColor = c; }', depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false })];
  }
  paint(renderer) {
    const quad = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0); const [m, back] = this.painters; const { uniforms } = m;
    const scene = new THREE.Scene(); const bed = new THREE.Mesh(quad, back); bed.frustumCulled = false; scene.add(bed); const cam = new THREE.Camera(); const was = renderer.getRenderTarget();
    const meshes = this.sprays.map(({ items }) => {
      const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); const put = (name, f) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(items.flatMap(f)), 4)); const z1 = Math.max(...items.map((l) => l.z)); g.instanceCount = items.length;
      put('iPose', (l) => [l.x, l.y, l.ax, l.ay]); put('iForm', (l) => [l.w, l.shape, (0.52 + 0.48 * Math.min(1, l.z / Math.min(1, z1))) * l.dark, l.hue]); put('iLean', (l) => [l.nx, l.ny, 0.5, l.kind]); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
    });
    for (const slope of [false, true]) {
      const target = slope ? this.slopeTarget : this.leafTarget; uniforms.uSlope.value = slope; back.uniforms.c.value.set(...(slope ? [0.5, 0.5, 0, 0] : [0.7, 0.5, 0.5, 0]));
      meshes.forEach((o, k) => { target.texture.mipmapsAutoUpdate = k === meshes.length - 1; const s = this.sprays[k]; uniforms.uFit.value.set(s.wide, s.tall, s.low); scene.add(o); renderer.setRenderTarget(target, k); renderer.render(scene, cam); scene.remove(o); });
    }
    renderer.setRenderTarget(was); for (const o of [m, back, quad, ...meshes.map((q) => q.geometry)]) o.dispose(); this.sprays = this.painters = null;
  }
}
