// Grows the plants everything green is made of: a handful of examples per species, as pieces of wood and sprays of leaves in metres, foot at the
// origin. thicket.js draws them all over the city.
import { clamp, lerp, makeRng } from '../core/util.js';
import { SKIN } from './bark.js';
import { LEAF } from './leaves.js';

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const UP = [0, 1, 0];
// d turned by angle a towards the side that lies at angle r around it.
function turn(d, a, r) { const s = unit(cross(d, Math.abs(d[1]) < 0.95 ? UP : [1, 0, 0])); const t = cross(s, d); const side = add(add([0, 0, 0], s, Math.cos(r)), t, Math.sin(r)); return unit(add(add([0, 0, 0], d, Math.cos(a)), side, Math.sin(a))); }

class Plant {
  constructor(rng, look) { this.rng = rng; this.look = look; this.wood = []; this.sprays = []; this.limb = 0; }
  // Wood from a to b that starts in direction d and arrives in direction e, in n pieces that get thinner from r0 to r1. flex: how much it gives in the wind at either end.
  branch(a, d, b, e, r0, r1, n, { crook = 0, flex = [0, 0], order = 1, steps } = {}) {
    const { rng } = this; const L = len(sub(b, a)); const side = unit(cross(sub(b, a), [0.3, 0.2, 0.9])); const other = unit(cross(sub(b, a), side)); const k1 = rng.range(-1, 1) * crook * L; const k2 = rng.range(-1, 1) * crook * L;
    const at = (t) => { const u = 1 - t; const p = add(add(add(add([0, 0, 0], a, u * u * (1 + 2 * t)), d, L * t * u * u), b, t * t * (3 - 2 * t)), e, -L * t * t * u); const w = Math.sin(Math.PI * t); return add(add(p, side, k1 * w * Math.cos(5 * t + k2)), other, k2 * w * Math.sin(4 * t + 1 + k1)); };
    const T = steps ?? Array.from({ length: n + 1 }, (_, i) => i / n); const P = T.map(at); const D = P.map((_, i) => unit(sub(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]))); let run = 0;
    const thick = (t) => (t === 1 && order > 1 ? 0.001 : lerp(r0, r1, t ** 0.85)); const bend = (t) => lerp(flex[0], flex[1], t);
    for (let i = 1; i < P.length; i++) { const l = len(sub(P[i], P[i - 1])); this.wood.push({ a: P[i - 1], b: P[i], d: D[i - 1], e: D[i], r0: thick(T[i - 1]), r1: thick(T[i]), v0: run, v1: run + l, f0: bend(T[i - 1]), f1: bend(T[i]), limb: this.limb, order }); run += l; }
    // What grows from it starts on the straight pieces that are drawn, not on the curve they follow.
    const on = (t) => { let i = 1; while (i < T.length - 1 && T[i] < t) i++; return mix(P[i - 1], P[i], clamp((t - T[i - 1]) / (T[i] - T[i - 1]), 0, 1)); };
    return { at: on, dir: (t) => unit(sub(at(Math.min(1, t + 0.04)), at(Math.max(0, t - 0.04)))), thick, bend, long: run };
  }
  // A spray that starts at p in direction d. size: metres per unit of the picture; face: which way its upper side looks.
  spray(p, d, size, leaf, { face, flex = 0.6, hue = 0, soft = 1 } = {}) {
    const { rng } = this; const up = face ?? unit([rng.range(-1, 1), rng.range(0.1, 1.5), rng.range(-1, 1)]); let n = sub(up, add([0, 0, 0], d, dot(up, d))); n = len(n) < 0.05 ? unit(cross(d, [0.7, 0.1, 0.7])) : unit(n);
    this.sprays.push({ p, d, n, size, leaf: LEAF[leaf], flex, hue: hue + 0.42 * Math.sin(this.limb * 2.1) * Math.sin(this.limb * 5.3 + 1) + rng.range(-0.12, 0.12), limb: this.limb, soft });
  }
}

// Width of the crown at height t (0 bottom, 1 top): t^a (1 - t)^b, one at its widest.
const crown = (a, b) => { const m = a / (a + b); const top = m ** a * (1 - m) ** b; return (t) => (clamp(t, 1e-3, 0.999) ** a * (1 - clamp(t, 1e-3, 0.999)) ** b) / top; };

// Trees with a trunk and limbs that head for the edge of the crown. high, clear (lowest leaves), wide (radius), lead: how far up the trunk goes
// before it falls apart; steep: how far below its end a limb leaves the trunk, per metre sideways; droop: how the ends hang; girth: radius of the trunk.
export const SPECIES = {
  elm: { high: 11.4, clear: 4.3, wide: 3.9, form: crown(0.62, 0.36), lead: 0.42, limbs: 13, steep: 1.25, droop: 0.1, girth: 0.21, leaf: ['ovateA', 'ovateB'], size: 0.56, skin: SKIN.FURROW, bark: [0x776b5d, 0x5f6248], crook: 0.05, turn: [[0x39491c, 0x6b7424, 0xb3942c, 0x8a6528], 0.42] },
  lime: { high: 11, clear: 4.3, wide: 3.35, form: crown(0.42, 0.55), lead: 0.8, limbs: 15, steep: 0.75, droop: 0.32, girth: 0.2, leaf: ['heart'], size: 0.54, skin: SKIN.FURROW, bark: [0x7a7267, 0x626650], crook: 0.04, turn: [[0x3f531e, 0x85892a, 0xc4a02f, 0x977031], 0.44] },
  plane: { high: 12, clear: 4.3, wide: 4.5, form: crown(0.5, 0.42), lead: 0.4, limbs: 12, steep: 0.85, droop: 0.12, girth: 0.25, leaf: ['palm'], size: 0.64, skin: SKIN.PLATES, bark: [0x757160, 0xa09a88], crook: 0.09, turn: [[0x465424, 0x7c7a30, 0xa8853a, 0x7b5630], 0.45] },
  birch: { high: 9, clear: 2.7, wide: 2.2, form: crown(0.42, 0.62), lead: 0.96, limbs: 17, steep: 1.1, droop: 1, girth: 0.115, leaf: ['rhomb'], size: 0.47, skin: SKIN.BIRCH, bark: [0xd9d6cc, 0x2c2a28], crook: 0.04, turn: [[0x56631f, 0x9a9029, 0xcfa632, 0xa67a35], 0.6] },
  cherry: { high: 5.6, clear: 2.2, wide: 2.5, form: crown(0.6, 0.4), lead: 0.36, limbs: 9, steep: 1.1, droop: 0.05, girth: 0.12, leaf: ['ovateB', 'ovateA'], size: 0.44, skin: SKIN.SMOOTH, bark: [0x664f45, 0x75705a], crook: 0.06, turn: [[0x4c4a20, 0x93602b, 0x99552f, 0x6f3c29], 0.55] },
  maple: { high: 9, clear: 3, wide: 3.1, form: crown(0.46, 0.46), lead: 0.62, limbs: 13, steep: 0.9, droop: 0.1, girth: 0.16, leaf: ['palm'], size: 0.52, skin: SKIN.FURROW, bark: [0x756b60, 0x5c6147], crook: 0.04, turn: [[0x4b5a20, 0xa1862c, 0xa66932, 0x81472b], 0.55] },
  chestnut: { high: 13.5, clear: 2.7, wide: 5.3, form: crown(0.4, 0.46), lead: 0.62, limbs: 19, steep: 0.55, droop: 0.3, girth: 0.3, leaf: ['fingers'], size: 0.72, skin: SKIN.FURROW, bark: [0x75685a, 0x62634a], crook: 0.05, turn: [[0x44561f, 0x868030, 0xa97f33, 0x7d5229], 0.42] },
  beech: { high: 14.5, clear: 2.5, wide: 5.4, form: crown(0.44, 0.44), lead: 0.7, limbs: 20, steep: 0.8, droop: 0.22, girth: 0.3, leaf: ['ovateA', 'ovateB'], size: 0.62, skin: SKIN.SMOOTH, bark: [0x968870, 0x7a7259], crook: 0.04, turn: [[0x485a20, 0x918230, 0xb07b31, 0x82552c], 0.42] },
  oak: { high: 13, clear: 2.9, wide: 5.7, form: crown(0.42, 0.38), lead: 0.5, limbs: 16, steep: 0.35, droop: 0.05, girth: 0.32, leaf: ['oak'], size: 0.64, skin: SKIN.FURROW, bark: [0x6d6254, 0x5b6045], crook: 0.12, turn: [[0x41541f, 0x78782d, 0x967332, 0x6f4e2d], 0.36] },
  willow: { high: 10.2, clear: 2, wide: 5, grow: weeping, limbs: 13, girth: 0.32, leaf: ['strand', 'tress', 'spring'], size: 0.8, skin: SKIN.FURROW, bark: [0x6b6354, 0x606843], crook: 0.07, turn: [[0x5c6a2a, 0x87872f, 0xb09a37, 0x9a7d3c], 0.35] },
  knot: { high: 4.7, clear: 2, wide: 1.9, grow: pollard, girth: 0.27, leaf: ['willow'], size: 0.5, skin: SKIN.FURROW, bark: [0x6f6757, 0x5f6646], turn: [[0x5c6a2a, 0x85852f, 0xa99537, 0x96793c], 0.4] },
  alder: { high: 10.5, clear: 2, wide: 3.1, form: crown(0.42, 0.5), lead: 0.9, limbs: 19, steep: 0.8, droop: 0.12, girth: 0.17, leaf: ['heart', 'ovateB'], size: 0.5, skin: SKIN.FURROW, bark: [0x5c554c, 0x4f5a3c], crook: 0.05, turn: [[0x3c4f20, 0x5b6a2a, 0x7c7830, 0x6d5a30], 0.25] },
  poplar: { high: 19, clear: 2.6, wide: 2.9, form: crown(0.32, 0.46), lead: 0.95, limbs: 27, steep: 1.9, droop: 0, girth: 0.28, leaf: ['delta'], size: 0.62, skin: SKIN.FURROW, bark: [0x757064, 0x5e6845], crook: 0.03, turn: [[0x53621f, 0x9a9228, 0xc9a42f, 0x9c7830], 0.5] },
};

function tree(rng, s) {
  const P = new Plant(rng, s); const base = s.clear + 0.35; const lean = [rng.range(-0.25, 0.25), 0, rng.range(-0.25, 0.25)]; const top = lerp(base, s.high - 0.4, s.lead);
  const trunk = P.branch([0, -0.12, 0], UP, [lean[0], top, lean[2]], unit([lean[0] * 0.4, 1, lean[2] * 0.4]), s.girth, s.girth * lerp(0.62, 0.24, s.lead), 0, { crook: s.crook * 0.3, order: 0, flex: [0, 0.1], steps: [0, 0.12, 0.2, 0.32, 0.6, 1.1, 1.9, 2.9].map((y) => y / top).concat([0.45, 0.58, 0.7, 0.8, 0.9, 1]).filter((t, i, all) => i < 8 || t > all[7] + 0.06) });
  const middle = [lean[0], lerp(s.clear, s.high, 0.42), lean[2]]; const reach = (y) => s.wide * s.form((y - s.clear) / (s.high - s.clear));
  // Leaves along a twig: a spray at its end and some at its sides.
  const leafy = (b, from, every) => {
    const n = Math.max(1, Math.round((b.long * (1 - from)) / every)); let r = rng.range(0, 6.28);
    for (let i = 0; i <= n; i++) {
      const t = i === n ? 1 : lerp(from, 1, (i + rng.range(0.1, 0.7)) / n); const p = b.at(t); let d = b.dir(Math.min(t, 0.96)); if (i < n) { r += 2.4 + rng.range(-0.5, 0.5); d = turn(d, rng.range(0.6, 1.15), r); } const out = unit(sub(p, middle));
      d = unit(add(add(d, out, 0.35), UP, s.droop > 0.6 ? -1.5 : 0.12 - s.droop * 0.5)); const size = s.size * rng.range(0.82, 1.14);
      const face = unit(add(add([rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1)], out, 0.55), UP, 0.75)); P.spray(p, d, size, rng.pick(s.leaf), { face, flex: b.bend(t) });
    }
  };
  const phase = rng.range(0, 6.28);
  for (let i = 0; i < s.limbs; i++) {
    const k = (i + 0.5) / s.limbs; const yt = lerp(s.clear + 0.7, s.high - 0.3, k ** 0.85); const az = phase + i * 2.39996 + rng.range(-0.3, 0.3); const R = Math.max(0.25, reach(yt) * rng.range(0.7, 0.92) - s.size * 0.5);
    const lift = R * s.steep; const from = clamp((yt - lift) / top, Math.min(0.93, (s.clear - 0.5) / top), 0.985 - 0.05 * rng.next()); const a = trunk.at(from); const b = [lean[0] + Math.cos(az) * R, yt, lean[2] + Math.sin(az) * R]; const way = sub(b, a); const out = unit([way[0], 0, way[2]]);
    const start = unit(add(unit(add(out, UP, 0.35 + s.steep * 0.7)), UP, from > 0.9 ? 0.7 : 0)); const end = unit(add(add(unit(way), UP, 0.35 - s.droop), out, 0.25)); const L = len(way); const r0 = Math.min(trunk.thick(from) * 0.8, 0.018 + L * 0.0165 * (s.girth / 0.2) ** 0.5); P.limb = i + 1;
    const limb = P.branch(a, start, b, end, r0, 0.012, 0, { crook: s.crook, flex: [0.1, 0.75], steps: L > 3 ? [0, 0.1, 0.24, 0.42, 0.68, 1] : [0, 0.14, 0.36, 0.66, 1] });
    leafy(limb, 0.6, s.size * 1.3);
    const m = Math.max(2, Math.round((L * 1.25) / s.size)); let r = rng.range(0, 6.28);
    for (let j = 0; j < m; j++) {
      const t = lerp(0.28, 0.9, (j + rng.range(0.2, 0.8)) / m); const p = limb.at(t); r += 2.4 + rng.range(-0.6, 0.6); const d = unit(add(add(turn(limb.dir(t), rng.range(0.7, 1.15), r), UP, 0.22 - s.droop * 0.25), unit(sub(p, middle)), 0.4)); let l = L * lerp(0.46, 0.24, t) * rng.range(0.8, 1.2) + 0.25;
      // No twig grows out of the crown, or below it.
      for (let q = 0; q < 4; q++) { const e = add(p, d, l); if (Math.hypot(e[0] - lean[0], e[2] - lean[2]) > reach(e[1]) - s.size * 0.4 || e[1] < s.clear + s.size * 0.5 || e[1] > s.high - s.size * 0.6) l *= 0.72; }
      const e = add(p, d, l); if (e[1] < s.clear + 0.2) continue; const twig = P.branch(p, d, e, unit(add(d, UP, 0.25 - s.droop * 0.6)), Math.min(limb.thick(t) * 0.75, 0.008 + l * 0.011), 0.006, l > 1.7 ? 3 : 2, { crook: s.crook, flex: [limb.bend(t), 0.95], order: 2 }); leafy(twig, 0.28, s.size * 1.1);
    }
  }
  // Nothing hangs lower than it should.
  P.sprays = P.sprays.filter((q) => Math.min(q.p[1], q.p[1] + q.d[1] * q.size * 1.8) > s.clear - 0.1); P.middle = middle; P.wide = s.wide; P.high = s.high; P.deep = (s.high - s.clear) * 0.56; return P;
}

// A weeping willow: a short trunk, limbs that rise and arch over, and whips that spring from all along them, bend over and hang down, longest at the rim.
function weeping(rng, s) {
  const P = new Plant(rng, s); const top = [rng.range(-0.3, 0.3), 4.6, rng.range(-0.3, 0.3)]; const trunk = P.branch([0, -0.12, 0], UP, top, unit([top[0], 3, top[2]]), s.girth, s.girth * 0.55, 0, { crook: 0.03, order: 0, flex: [0, 0.1], steps: [0, 0.025, 0.04, 0.07, 0.13, 0.24, 0.42, 0.62, 0.82, 1] }); const phase = rng.range(0, 6.28);
  const hang = (p, flex, rim, way) => {
    const out = unit([p[0] - top[0], 0, p[2] - top[2]]); const az = Math.atan2(out[2], out[0]); const end = lerp(p[1] - rng.range(1.4, 2.6), 0.9 + 0.8 * (1 + Math.sin(az * 5 + phase * 3)) + rng.range(0, 1.3), rim); const face = unit(add(out, [rng.range(-0.8, 0.8), 0.1, rng.range(-0.8, 0.8)])); let q = p;
    // First a few that rise and fall over to all sides, then long ones, straight down.
    P.spray(p, unit(add(UP, way, 0.35)), s.size * rng.range(0.8, 1.15), 'spring', { face: unit([rng.range(-1, 1), 0.2, rng.range(-1, 1)]), flex }); q = add(p, way, rng.range(0.15, 0.7));
    const n = Math.max(1, Math.round((q[1] - end) / (s.size * 1.72))); const size = (q[1] - end) / n / 1.76;
    for (let i = 1, d = unit(add([0, -1, 0], way, 0.12)); i <= n; i++) { P.spray(q, d, size, i < n ? 'strand' : 'tress', { face, flex }); q = add(q, d, size * 1.72); d = unit(add([rng.range(-0.05, 0.05), -1, rng.range(-0.05, 0.05)], out, 0.03)); flex = Math.min(1.35, flex + 0.18); }
  };
  for (let i = 0; i < s.limbs; i++) {
    const k = (i + 0.5) / s.limbs; const az = phase + i * 2.39996 + rng.range(-0.25, 0.25); const share = Math.sqrt(1 - k) * rng.range(0.86, 1); const R = s.wide * share * 0.82; const side = [Math.cos(az), 0, Math.sin(az)]; const from = lerp(0.5, 0.99, k); const b = add([top[0], lerp(s.high - 0.9, s.high * 0.54, share ** 2.2), top[2]], side, R); P.limb = i + 1;
    const limb = P.branch(trunk.at(from), unit(add(side, UP, 1.3 + k)), b, unit(add(side, UP, -0.35)), trunk.thick(from) * 0.72, 0.014, 0, { crook: 0.06, flex: [0.1, 0.6], steps: [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1] }); const m = Math.round(4 + limb.long * 1.1); let turned = rng.range(0, 6);
    for (let j = 0; j < m; j++) {
      const t = lerp(0.4, 1, (j + rng.range(0.2, 0.8)) / m); const p = limb.at(t); const rim = clamp(Math.hypot(p[0] - top[0], p[2] - top[2]) / (s.wide * 0.6), 0, 1); turned += 2.4; if (j % 2 || t > 0.8) hang(p, limb.bend(t), rim ** 1.5, unit(add(side, [rng.range(-1, 1), 0, rng.range(-1, 1)], 0.8)));
      const d = unit(add(turn(limb.dir(t), 1.1, turned), side, 0.5)); d[1] = Math.abs(d[1]) * 0.5; const l = rng.range(0.7, 1.5) * (0.6 + 0.4 * rim); const e = add(add(p, unit(d), l), UP, -0.12); const twig = P.branch(p, unit(d), e, unit(add(d, UP, -0.9)), 0.016, 0.006, 3, { flex: [limb.bend(t), 0.75], order: 2 }); hang(twig.at(1), twig.bend(1), clamp(rim * 1.1, 0, 1) ** 1.5, unit([d[0], 0, d[2]]));
    }
  }
  P.middle = [top[0], 5.4, top[2]]; P.wide = s.wide; P.high = s.high; P.deep = 4.7; return P;
}

// A pollard willow: a stout trunk with a knob on top, from which straight rods grow.
function pollard(rng, s) {
  const P = new Plant(rng, s); const top = [rng.range(-0.15, 0.15), s.clear, rng.range(-0.15, 0.15)]; P.middle = [0, 3, 0]; P.wide = s.wide; P.high = s.high; P.deep = 1.7; const trunk = P.branch([0, -0.12, 0], UP, top, unit([top[0], 1, top[2]]), s.girth, s.girth * 1.15, 0, { crook: 0.05, order: 0, flex: [0, 0.05], steps: [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1] }); P.branch(trunk.at(0.93), UP, add(top, UP, 0.3), UP, s.girth * 1.35, 0.08, 2, { order: 0 });
  for (let i = 0; i < 26; i++) { P.limb = i % 9; const t = (i + 0.5) / 26; const az = i * 2.39996; const lean = 1.15 * Math.sqrt(t); const d = unit([Math.cos(az) * Math.sin(lean), Math.cos(lean), Math.sin(az) * Math.sin(lean)]); const l = rng.range(1.7, 2.5) * (1 - 0.2 * t); const a = add(top, d, 0.12); const b = add(add(a, d, l), UP, 0.25); const rod = P.branch(a, d, b, unit(add(d, UP, 0.4)), 0.028, 0.008, 3, { flex: [0.1, 0.9], order: 1 }); for (const q of [0.3, 0.52, 0.76]) P.spray(rod.at(q), turn(rod.dir(q), rng.range(0.1, 0.35), rng.range(0, 6)), s.size * rng.range(0.85, 1.1), 'willow', { flex: rod.bend(q) }); }
  return P;
}

// Low plants. n: sprays, from the foot or over a dome; core: sprays in the heart of a dome, which would be hollow without.
function bush(rng, s) {
  const P = new Plant(rng, s); P.middle = [0, s.high * 0.3, 0]; P.wide = s.wide; P.high = s.high; P.deep = s.high * 0.7; const k = s.size;
  for (let i = 0; i < s.n; i++) {
    P.limb = i % 7; const az = i * 2.39996 + rng.range(-0.4, 0.4); const out = [Math.cos(az), 0, Math.sin(az)]; const leaf = rng.pick(s.leaf); const size = k * rng.range(0.82, 1.12);
    if (s.dome) { const t = Math.sqrt((i + 0.5) / s.n); const e = Math.acos(1 - t * 0.98); const d = [Math.sin(e) * out[0], Math.cos(e), Math.sin(e) * out[2]]; const p = [d[0] * (s.wide - k * 1.75), Math.max(0.02, d[1] * (s.high - k * 1.75)), d[2] * (s.wide - k * 1.75)]; P.spray(p, unit(add(d, [rng.range(-0.4, 0.4), 0.35, rng.range(-0.4, 0.4)])), size, leaf, { face: unit(add([rng.range(-0.8, 0.8), 0.2, rng.range(-0.8, 0.8)], d, 0.8)), flex: 0.3 }); } else P.spray(add([0, -0.02, 0], out, s.wide * s.foot * Math.sqrt(rng.next())), unit(add(UP, out, s.lean * rng.range(0.3, 1))), size, leaf, { face: unit([rng.range(-1, 1), 0.15, rng.range(-1, 1)]), flex: 0.5 });
  }
  for (let i = 0; i < (s.core ?? 0); i++) { const az = i * 2.39996; const d = unit([Math.cos(az), rng.range(0.2, 1.2), Math.sin(az)]); P.limb = i % 7; P.spray([d[0] * s.wide * 0.12, s.high * 0.3 * Math.sqrt((i + 0.5) / s.core), d[2] * s.wide * 0.12], d, k * rng.range(0.9, 1.15), s.heart ?? s.leaf[0], { flex: 0.2 }); }
  if (s.stems) for (let i = 0; i < s.stems; i++) { const az = i * 2.39996; const e = [Math.cos(az) * s.wide * 0.6, s.high * rng.range(0.55, 0.8), Math.sin(az) * s.wide * 0.6]; P.branch([e[0] * 0.1, -0.05, e[2] * 0.1], UP, e, unit(add(unit(e), UP, 0.3)), 0.012 + s.high * 0.006, 0.006, 3, { crook: 0.05, flex: [0, 0.4], order: 1 }); }
  return P;
}
// A metre of clipped hedge, one high and one thick, to be stretched to size: leaf patches on the top and both sides that hide the edges of the box inside.
// The third example is for the end of a hedge, which it closes on the side of positive x.
function hedge(rng, s, i) {
  const P = new Plant(rng, s); P.middle = [0, 0.4, 0]; P.wide = 0.8; P.high = 1; P.deep = 0.7; const put = (p, n) => { P.limb = rng.int(1, 6); const d = unit(add([rng.range(-1, 1), rng.range(-0.2, 1), rng.range(-1, 1)], n, -0.1)); P.spray(add(p, n, -0.02), unit(sub(d, add([0, 0, 0], n, dot(d, n) * 0.7))), s.size * rng.range(0.85, 1.15), rng.pick(s.leaf), { face: unit(add(n, [rng.range(-0.4, 0.4), rng.range(-0.2, 0.5), rng.range(-0.4, 0.4)])), flex: 0.12 }); };
  if (i === 2) { for (const y of [0.08, 0.3, 0.52, 0.74, 0.94]) for (const z of [-0.42, -0.14, 0.14, 0.42]) put([-0.12 * Math.abs(z) * 2, y + rng.range(-0.08, 0.03), z + rng.range(-0.06, 0.06)], unit([1, y > 0.9 ? 0.7 : 0, z * 1.5])); return P; }
  for (let i = 0; i < 5; i++) for (const y of [0.1, 0.32, 0.54, 0.76, 0.95]) for (const z of [-1, 1]) put([(i + rng.range(0.1, 0.9)) / 5 - 0.5, y + rng.range(-0.08, 0.03), z * 0.5], [0, y > 0.9 ? 0.7 : 0, z]);
  for (let i = 0; i < 6; i++) for (const z of [-0.38, 0, 0.38]) put([(i + rng.range(0.1, 0.9)) / 6 - 0.5, 1, z + rng.range(-0.1, 0.1)], UP); return P;
}

const SHRUBS = {
  shrub: { high: 1.5, wide: 1.2, n: 46, core: 10, size: 0.36, dome: true, stems: 5, leaf: ['ovateB', 'ovateA'], turn: [[0x35451d, 0x5f6826, 0x9a7a2b, 0x7d4a26], 0.35] },
  laurel: { high: 1.6, wide: 1.2, n: 46, core: 14, size: 0.36, dome: true, stems: 4, leaf: ['broad', 'ovateB'], turn: [[0x3a5428, 0x52692f, 0x737c37, 0x6b6431], 0.16] },
  box: { high: 0.85, wide: 0.6, n: 40, core: 6, size: 0.2, dome: true, leaf: ['hedge'], turn: [[0x2c3f1b, 0x3f5122, 0x5f6a2c, 0x6f6a35], 0.15] },
  rose: { high: 0.95, wide: 0.5, n: 7, size: 0.42, foot: 0.25, lean: 0.5, leaf: ['rose'], turn: [[0x33431f, 0x4f5a26, 0x7d6a2c, 0x74472a], 0.25] },
  hydrangea: { high: 1.05, wide: 0.8, n: 26, core: 14, size: 0.32, dome: true, stems: 4, leaf: ['globes'], heart: 'broad', turn: [[0x43552a, 0x6b7232, 0x9a8338, 0x7a5530], 0.3] },
  aster: { high: 0.5, wide: 0.42, n: 8, size: 0.26, foot: 0.3, lean: 0.8, leaf: ['cushion'], turn: [[0x3c4b27, 0x57602d, 0x7c6f35, 0x6e5030], 0.2] },
  hosta: { high: 0.42, wide: 0.5, n: 6, size: 0.3, foot: 0.12, lean: 0.8, leaf: ['broad'], turn: [[0x46592c, 0x7d8236, 0xb09a40, 0x8e6f3a], 0.45] },
  plume: { high: 1.4, wide: 0.75, n: 9, size: 0.72, foot: 0.16, lean: 0.55, leaf: ['spikes'], bloom: 0xb0a48c, turn: [[0x77783f, 0xa3924f, 0xb39a5a, 0x957a4a], 0.55] },
  reed: { high: 2.1, wide: 0.75, n: 7, size: 1.02, foot: 0.7, lean: 0.14, leaf: ['reed'], bloom: 0x83766a, turn: [[0x68702f, 0x96863f, 0xb0985a, 0x9a804f], 0.55] },
  iris: { high: 0.95, wide: 0.5, n: 6, size: 0.48, foot: 0.4, lean: 0.35, leaf: ['iris'], turn: [[0x4a5f2a, 0x76793a, 0xa38c48, 0x8a7040], 0.35] },
  meadow: { high: 0.62, wide: 0.5, n: 5, size: 0.34, foot: 0.6, lean: 0.4, leaf: ['meadow'], bloom: 0xa38d62, turn: [[0x4d5c28, 0x7d7c3a, 0xa08c50, 0x8d774a], 0.45] },
  privet: { high: 1, wide: 0.6, size: 0.155, hedge: true, leaf: ['hedge'], turn: [[0x31471c, 0x4a6023, 0x6f782d, 0x7d6f33], 0.2] },
  copper: { high: 1, wide: 0.6, size: 0.165, hedge: true, leaf: ['hedge'], turn: [[0x555a2b, 0x756a36, 0x86673f, 0x6d5037], 0.55] },
};
export const LOOKS = { ...SPECIES, ...SHRUBS };
export const KINDS = Object.keys(LOOKS); // the number of a look in the tables of the shaders

// How open to the sky every spray is, from the leaves that lie around and above it, and an order in which leaves can be left out evenly.
function finish(P, kind) {
  const { sprays, middle, wide, deep } = P; const size = Math.max(wide, deep); const N = 14; const grid = new Float32Array(N * N * N); const slot = (v, m) => Math.floor(((v - m) / (size * 1.15)) * 0.5 * N + N / 2); const cell = (p) => { const x = slot(p[0], middle[0]); const y = slot(p[1], middle[1]); const z = slot(p[2], middle[2]); return x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N ? -1 : (y * N + z) * N + x; };
  const heart = (q) => add(q.p, q.d, q.size * 0.9); const step = (size * 2.3) / N; for (const q of sprays) { const k = cell(heart(q)); if (k >= 0) grid[k] += (q.size * q.size * 1.6) / (step * step); }
  const rays = Array.from({ length: 11 }, (_, i) => { const y = 1 - ((i + 0.5) / 11) * 1.35; const r = Math.sqrt(1 - y * y); return [Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r]; });
  // Openness is worked out for the cells of a grid and blended in between, so that neighbours look alike.
  const known = new Map(); const openAt = (x, y, z) => {
    const k = (y * 64 + z) * 64 + x; let v = known.get(k); if (v !== undefined) return v; const c = [x, y, z].map((e, i) => ((e + 0.5 - N / 2) / (0.5 * N)) * size * 1.15 + middle[i]); let open = 0; let all = 0;
    for (const r of rays) { let mass = 0; for (let i = 1; i < 7; i++) { const e = cell(add(c, r, i * step)); if (e < 0) break; mass += grid[e]; } const w = 0.6 + r[1]; open += w * Math.exp(-mass * 0.42); all += w; } v = open / all; known.set(k, v); return v;
  };
  const between = (p) => { const g = p.map((e, i) => ((e - middle[i]) / (size * 1.15)) * 0.5 * N + N / 2 - 0.5); const o = g.map(Math.floor); const f = g.map((e, i) => e - o[i]); let v = 0; for (let k = 0; k < 8; k++) { const b = [k & 1, (k >> 1) & 1, k >> 2]; v += openAt(o[0] + b[0], o[1] + b[1], o[2] + b[2]) * b.reduce((w, e, i) => w * (e ? f[i] : 1 - f[i]), 1); } return v; };
  const limbs = new Map(); for (const q of sprays) { const m = limbs.get(q.limb) ?? [0, 0, 0, 0]; heart(q).forEach((v, i) => { m[i] += v; }); m[3]++; limbs.set(q.limb, m); }
  for (const q of sprays) {
    const c = heart(q); q.open = between(c);
    const m = limbs.get(q.limb); const own = [m[0] / m[3], m[1] / m[3], m[2] / m[3]]; const far = sub(c, middle); q.out = unit(add(add(unit([far[0] / wide, far[1] / deep, far[2] / wide]), unit(sub(c, own)), 0.5), q.n, 0.08)); q.c = c;
  }
  // The first sixty-odd are spread as evenly as can be, the rest in random order.
  const left = sprays.slice(); const order = []; const near = new Float32Array(left.length).fill(1e9); let pick = 0;
  for (let i = 0; i < Math.min(72, sprays.length); i++) { const q = left[pick]; order.push(q); near[pick] = -1; let best = -1; let at = 0; for (let j = 0; j < left.length; j++) { if (near[j] < 0) continue; const a = left[j].c; const d = (a[0] - q.c[0]) ** 2 + (a[1] - q.c[1]) ** 2 + (a[2] - q.c[2]) ** 2; if (d < near[j]) near[j] = d; const score = near[j] * (0.4 + left[j].open); if (score > best) { best = score; at = j; } } pick = at; }
  const rest = left.filter((_, j) => near[j] >= 0); for (let i = rest.length - 1; i > 0; i--) { const j = P.rng.int(0, i); [rest[i], rest[j]] = [rest[j], rest[i]]; }
  P.sprays = order.concat(rest); const thick = (w) => (w.order === 0 ? 10 : 0) + w.r0; P.wood.sort((a, b) => thick(b) - thick(a)); P.kind = KINDS.indexOf(kind); P.tree = kind in SPECIES;
  P.reach = Math.max(...sprays.map((q) => Math.hypot(q.p[0] + q.d[0] * q.size * 1.9, q.p[2] + q.d[2] * q.size * 1.9))); return P; // metres to the side, at the most
}

// The examples: { species: [plant, ...] }.
export function grow() {
  const rng = makeRng(907); const out = {}; const many = { elm: 3, lime: 3, plane: 2, birch: 2, oak: 2, beech: 2 };
  for (const [kind, s] of Object.entries(SPECIES)) out[kind] = Array.from({ length: many[kind] ?? 2 }, () => finish((s.grow ?? tree)(rng, s), kind));
  for (const [kind, s] of Object.entries(SHRUBS)) out[kind] = Array.from({ length: 3 }, (_, i) => finish(s.hedge ? hedge(rng, s, i) : bush(rng, s), kind));
  return out;
}
