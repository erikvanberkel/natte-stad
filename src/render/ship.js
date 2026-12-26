// The TEGENWIND, a feeder that never seems to leave. Everything is measured from the water line; z runs from the stern to the bow, x to port.
// She lies far enough east for her stern to clear the piers of the arch bridge.
import * as THREE from 'three';
import { Craft, mix } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { SHOP } from './interiors.js';
import { Stacks } from './containers.js';
import { makeRng } from '../core/util.js';

export const BERTH = { x: -361, z: 50 }; // the middle of the ship
const { PI, cos, sin, min, max, abs, round, sqrt, hypot } = Math; const { x: X, z: Z } = BERTH; const DECK = 5.2; const STERN = -52; const FORE = 38.6;
const WAIST = -33; const GATE = 0.75; const MID = -1.7; // where the gangway comes aboard and half the width of the opening in the bulwark there; the middle of the ship
const BLUE = { ...coat(0x1c3148, 0.42, 0.42), cloth: OWN.HULL }; const RED = { ...coat(0x7c2a22, 0.55, 0.6), cloth: OWN.HULL }; const WHITE = coat(0xdedcd2, 0.34, 0.42);
const LINE = coat(0xd6d6cc, 0.25, 0.5); const FLOOR = coat(0x4c5f55, 0.5, 0.75); const HATCH = coat(0x6e3a30, 0.5, 0.6); const DARK = coat(0x2b3236, 0.25, 0.5);
const STEEL = cloth(0x8e9699, 'PLAIN', 0.4, 0.7); const RAIL = skin(0xe6e4da, CLOTH.PLAIN, 0.5, 0.1); const LAMP = skin(0xfff0d6, CLOTH.PLAIN, 0.4, 0, -2.6); const ORANGE = coat(0xd9541c, 0.08, 0.4);
const ROPE = { ...cloth(0x9a8a63, 'PLAIN', 0.9), cloth: OWN.ROPE };

// Half the breadth of the hull at a height above the water, and where stem and sheer line run.
const RAKE = 0.62; const SWEEP = 0.034; const stem = (y) => 48.6 + RAKE * max(0, y) + SWEEP * max(0, y) ** 2; const sheer = (z) => DECK + 1.1 + 2.6 * max(0, (z - 26) / 28) ** 1.7 + 0.9 * max(0, (-z - 36) / 16) ** 2;
function breadth(z, y) {
  if (z > 24) return 9 * (1 - min(1, (z - 24) / (stem(y) - 24)) ** (2.1 + 0.14 * max(0, y))) ** (0.72 - 0.013 * max(0, y)); const run = max(0, (-z - 30) / 22);
  return 9 - run ** 2 * max(0, 5.2 - max(0, y + 1.2) * 1.5) - 0.7 * run ** 3;
}

export function ship(yard) {
  const at = (o) => yard.pile(X, Z, { cell: 400, key: 'ship', ...o }).at(X, 0, Z, PI / 2).lit(0.3); const big = at(); const fine = at({ near: 340 }); const close = at({ near: 90 });
  const c = yard.front(X, Z); const w = (x, y, z) => [X + z, y, Z - x]; const rng = makeRng(77); const lamp = (x, y, z, ...a) => yard.lamp([X + z, y, Z - x], ...a);
  const rail = (a, b, h = 1.05) => c.iron.sheet(...w(...a), ...w(...b), h, RAIL, 3);
  const fence = (P, h) => {
    for (let i = 1; i < P.length; i++) {
      const n = Math.ceil(hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2]) / 12.6); const at_ = (t) => P[i].map((v, k) => mix(P[i - 1][k], v, t));
      for (let q = 0; q < n; q++) rail(at_(q / n), at_((q + 1) / n), h);
    }
  };
  // Plating. Every strake runs from the transom to the stem, so the bow closes by itself.
  const hull = (s, t, y, d = 0) => {
    if (t > 0.9999) return [0, y, stem(y) + d]; const z = mix(STERN, stem(y) - 0.02, t); const b = breadth(z, y); const e = 0.05;
    const slope = (breadth(min(z + e, stem(y)), y) - breadth(z - e, y)) / (2 * e); const l = hypot(1, slope); return [s * (b + d / l), y, z - (d * slope) / l];
  };
  const LONG = stem(DECK) - 0.02 - STERN; const top = (t) => sheer(mix(STERN, 54, t));
  const COLUMNS = Array.from({ length: 47 }, (_, i) => 1 - (1 - i / 46) ** 1.7); // how far along the hull, closer together towards the bow
  for (const s of [-1, 1]) {
    const strake = (T, y0, y1, nv, skinOf) => {
      const n = T.length - 1; const t = (u) => T[round((s > 0 ? 1 - u : u) * n)]; const high = typeof y1 === 'function' ? y1 : () => y1;
      big.sheet(n, nv, (u, v) => { const y = mix(y0, high(t(u)), v); return hull(s, upright(t(u), y), y); }, skinOf, { uv: (u, v) => [t(u) * 106, mix(y0, min(high(0), 6.3), v)] });
    };
    // Above the deck the after part does not lean forward with the stem, so that the opening for the gangway on the quay side stands upright.
    const upright = (t, y) => (y > DECK ? t * mix(LONG / (stem(y) - 0.02 - STERN), 1, max(0, t - 0.25) / 0.75) : t);
    const gate = s < 0 ? [-GATE, GATE].map((d) => (WAIST + d - STERN) / LONG) : []; const T = [...COLUMNS, ...gate].sort((a, b) => a - b); const sides = gate.length ? [T.slice(0, T.indexOf(gate[0]) + 1), T.slice(T.indexOf(gate[1]))] : [T];
    strake(COLUMNS, -1.4, 0.62, 2, RED); strake(COLUMNS, 0.62, 0.8, 1, LINE); strake(COLUMNS, 0.8, DECK, 4, BLUE); for (const t of sides) strake(t, DECK, top, 2, BLUE);
    for (const d of gate) { const z = STERN + d * LONG; big.box(-9.06, DECK, z - 0.07, -8.76, top(d) + 0.06, z + 0.07, LINE); } if (s < 0) big.box(-9.05, DECK - 0.06, WAIST - GATE, -8.7, DECK + 0.02, WAIST + GATE, STEEL, '');
    // Bulwark: a rail along the edge, the inside, and stays that hold it up.
    for (const part of sides) for (let i = 0; i < part.length - 1; i++) {
      const [a, b] = [part[i], part[i + 1]].map((t) => hull(s, upright(t, top(t)), top(t))); const In = (p, d, y = p[1]) => [p[0] - s * min(d, abs(p[0])), y, p[2]]; const Q = (...P) => big.flat(s > 0 ? P.reverse() : P, LINE);
      Q([a[0] + s * 0.06, a[1] + 0.05, a[2]], [b[0] + s * 0.06, b[1] + 0.05, b[2]], In(b, 0.2, b[1] + 0.05), In(a, 0.2, a[1] + 0.05));
      Q([a[0], a[1] - 0.05, a[2]], [b[0], b[1] - 0.05, b[2]], [b[0] + s * 0.06, b[1] + 0.05, b[2]], [a[0] + s * 0.06, a[1] + 0.05, a[2]]);
      const foot = (p, d) => {
        const y = max((p[2] > FORE ? 6.9 : DECK) - 0.02, p[2] > 48.6 ? (sqrt(RAKE ** 2 + 4 * SWEEP * (p[2] - 48.6)) - RAKE) / (2 * SWEEP) : 0);
        return [s * max(0, min(abs(p[0]), breadth(p[2], y)) - d), y, p[2]];
      };
      const inner = [In(b, 0.2), In(a, 0.2), foot(a, 0.2), foot(b, 0.2)]; big.flat(s > 0 ? inner : inner.reverse(), WHITE, 0.7);
      if (i % 2 === 0 && a[2] < 50) close.beam([a[0] - s * 0.16, a[1] - 0.05, a[2]], foot(a, 0.6), 0.05, 0.16, WHITE, { up: [0, 0, 1], cap: false });
    }
    // Marks of the draught at bow, middle and stern, the owner in tall letters with the load line between the two words, and the name.
    const patch = (z0, z1, y0, y1, uv, skinOf, n = 4) => big.sheet(n, 2, (u, v) => {
      const y = mix(y0, y1, v); const z = s > 0 ? mix(z1, z0, u) : mix(z0, z1, u); return hull(s, (z - STERN) / (stem(y) - STERN - 0.02), y, 0.035);
    }, skinOf, { uv: (u, v) => [mix(uv[0][0], uv[1][0], u), mix(uv[0][1], uv[2][1], v)] });
    const ink = (base, k) => ({ ...skin(base, OWN.STENCIL, 0.45, 0.3), glow: k });
    const marks = yard.prints.cell('draught', 48, 384, (p) => {
      p.fillStyle = '#000'; p.fillRect(0, 0, 48, 384); p.fillStyle = '#fff'; p.font = '700 34px Arial'; p.textAlign = 'center';
      ['6M', '8', '6', '4', '2', '5M', '8', '6', '4', '2'].forEach((q, i) => p.fillText(q, 24, 32 + i * 38));
    });
    for (const z of [44.5, MID + s * 0.9, -45]) patch(z - 0.22, z + 0.22, 0.85, 4.1, marks, ink(0x1c3148, 235), 1);
    const plim = yard.prints.cell('plimsoll', 96, 96, (p) => {
      p.fillStyle = '#000'; p.fillRect(0, 0, 96, 96); p.strokeStyle = p.fillStyle = '#fff'; p.lineWidth = 7; p.beginPath(); p.arc(40, 48, 26, 0, 2 * PI); p.stroke(); p.fillRect(4, 45, 72, 6);
      p.fillRect(84, 14, 5, 68); for (const y of [14, 34, 54, 78]) p.fillRect(74, y, 14, 4);
    });
    patch(MID - s * 0.45 - 0.55, MID - s * 0.45 + 0.55, 1.1, 2.2, plim, ink(0x1c3148, 235), 1);
    for (const [word, w, k] of [['DRUPPEL', 704, s], ['LINE', 400, -s]]) {
      const [a, b] = [MID + k * 1.5, MID + k * (1.5 + w / 27.4)]; const uv = yard.prints.text(word, { w, h: 96, font: '800 {h}px "Bahnschrift", "Arial Narrow", Arial, sans-serif', size: 1.02, pad: 0.01 });
      patch(min(a, b), max(a, b), 1.35, 4.75, uv, ink(0x1c3148, 232), 8);
    }
    patch(37.5, 45.5, 5.9, 6.95, yard.prints.text('TEGENWIND', { w: 448, h: 64, size: 0.95, pad: 0.02 }), ink(0x1c3148, 240), 6);
    // Anchor in its pipe, fairleads, side lights.
    {
      const p = hull(s, (43.6 - STERN) / (stem(4.6) - STERN), 4.6, 0.05); const q = hull(s, (45 - STERN) / (stem(4.6) - STERN), 4.6, 0.05);
      const f = big.at(p[0], p[1], p[2], Math.atan2(s * abs(q[2] - p[2]), (p[0] - q[0]) * s), 0.2); f.at(0, 0, 0, 0, PI / 2).lathe([[0.8, 0], [0.75, 0.12], [0.6, 0.02], [0.001, 0.02]], 16, DARK);
      const g = f.at(0, 0, 0.16); g.beam([0, -1.6, 0], [0, 0.5, 0], 0.24, 0.24, DARK); g.beam([-0.85, -1.5, 0.05], [0.85, -1.5, 0.05], 0.34, 0.3, DARK);
      for (const e of [-1, 1]) g.beam([e * 0.8, -1.5, 0.08], [e * 1.05, -0.5, 0.12], 0.26, 0.2, DARK, { w1: 0.06, h1: 0.12 });
    }
  }
  {
    const y0 = -1.4; const y1 = sheer(STERN); const n = 8; const P = []; for (let i = 0; i <= n; i++) { const y = mix(y0, y1, i / n); P.push([breadth(STERN, y), y]); }
    for (let i = 0; i < n; i++) {
      const [a, b] = [P[i], P[i + 1]]; const S = (a[1] + b[1]) / 2 < 0.6 ? RED : BLUE; big.flat([[a[0], a[1], STERN], [-a[0], a[1], STERN], [-b[0], b[1], STERN], [b[0], b[1], STERN]], S);
    }
    {
      const b = P[n][0]; big.flat([[-b, DECK, STERN + 0.12], [b, DECK, STERN + 0.12], [b, y1, STERN + 0.12], [-b, y1, STERN + 0.12]], WHITE, 0.7);
      big.box(-b, y1 - 0.05, STERN - 0.06, b, y1 + 0.05, STERN + 0.2, LINE, '');
    }
    const f = big.at(0, 3.1, STERN - 0.03, PI);
    f.flat([[-3.6, 0, 0], [3.6, 0, 0], [3.6, 1.9, 0], [-3.6, 1.9, 0]], { ...skin(0x1c3148, OWN.STENCIL, 0.45, 0.3), glow: 238 }, 1, yard.prints.text('TEGENWIND\nNATTE STAD', { w: 448, h: 128, size: 0.8 }));
  }
  // Decks: the main one, the raised one at the bow; hatches, and the lashing bridges between them.
  const deckLine = (y, z0, z1, n) => {
    const L = []; for (let i = 0; i <= n; i++) { const z = mix(z0, z1, i / n); L.push([max(0.02, breadth(z, y) - 0.12), z]); }
    for (let i = 0; i < n; i++) { const [a, b] = [L[i], L[i + 1]]; big.flat([[-b[0], y, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], [-a[0], y, a[1]]], FLOOR, 0.85); }
  };
  deckLine(DECK, STERN, FORE, 12); deckLine(6.9, FORE, stem(6.9) - 0.1, 10);
  { const b = breadth(FORE, 6) - 0.1; big.flat([[-b, DECK, FORE], [b, DECK, FORE], [b, 6.9, FORE], [-b, 6.9, FORE]].map(([a, y, z]) => [-a, y, z]), WHITE, 0.7); }
  const bays = [-28, -15.2, -2.4, 10.4, 23.2];
  for (const z of bays) {
    big.box(-8, DECK, z - 6, 8, DECK + 0.9, z + 6, HATCH, 'y', 0.6); for (let k = -5.4; k < 6; k += 1.8) fine.box(-8.04, DECK + 0.1, z + k - 0.05, 8.04, DECK + 0.86, z + k + 0.05, HATCH, 'yYzZ', 0.7);
    for (const s of [-1, 1]) { fine.box(s * 8.4 - 0.2, DECK, z - 6.3, s * 8.4 + 0.2, DECK + 0.07, z + 6.3, STEEL, 'y'); } const e = z + 6.42;
    if (z < 20) {
      for (const x of [-8.7, -4.4, 0, 4.4, 8.7]) fine.beam([x, DECK, e], [x, DECK + 6.6, e], 0.16, 0.2, WHITE, { cap: false });
      for (const y of [DECK + 3.3, DECK + 6.5]) {
        fine.box(-8.8, y, e - 0.28, 8.8, y + 0.06, e + 0.28, STEEL, ''); rail([-8.8, y, e - 0.26], [0, y, e - 0.26]); rail([0, y, e - 0.26], [8.8, y, e - 0.26]);
      }
    }
  }
  const cargo = new Stacks(); const COLORS = [0xb5442e, 0x2d6a8a, 0xd08a2c, 0x4c7a4a, 0x8b8f93, 0x7a3550, 0xe0d6bd, 0xb5442e];
  for (const z of bays) for (let k = -3; k <= 3; k++) {
    const n = rng.int(z === -15.2 ? 1 : 2, 4) - (abs(k) === 3 ? 1 : 0);
    for (let y = 0; y < n; y++) { const [a, b, e] = w(k * 2.5, DECK + 0.95 + y * 2.62, z); cargo.add({ x: a, y: b, z: e, yaw: PI / 2, color: rng.pick(COLORS) }); }
  }

  // The house: five decks of cabins under a wheelhouse with wings, painted white and streaked with rust.
  const wall = (x0, z0, x1, z1, y, h, look) => {
    const [a, b] = [w(x0, 0, z0), w(x1, 0, z1)]; const f = new Face(c, [b[0], b[2]], [a[0], a[2]], y, h);
    return look ? (f.patch(0, 0, f.len, h, look, look.nx ?? max(1, Math.round(f.len / 2.3))), f) : f;
  };
  const CABIN = { ...LOOK, w: 0.85, h: 0.95, lift: 0.28, across: 1, up: 1, wood: 0.06, deep: 0.06, sill: false, cloth: CLOTH.PLASTER, color: 0xd4d2c8, frame: 0x3a4044, trim: 0xd4d2c8, room: 1, share: 1, drape: 1 };
  const tiers = [[7.4, -47.2, -35.8, 5.2, 2.7], [7.4, -46.6, -36, 7.9, 2.6], [6.8, -46.2, -36.4, 10.5, 2.6], [6.8, -46.2, -36.4, 13.1, 2.6], [6.4, -45.8, -36.8, 15.7, 2.6]]; tiers.forEach(([b, z0, z1, y, h], i) => {
    const l = { ...CABIN, seed: 5 + i }; wall(b, z1, b, z0, y, h, l); wall(-b, z0, -b, z1, y, h, l); wall(b, z0, -b, z0, y, h, l); wall(-b, z1, b, z1, y, h, l); const o = 0.95; const top = y + h;
    big.box(-b - o, top - 0.12, z0 - o, b + o, top, z1 + o * 0.6, WHITE, '', 1, FLOOR);
    const R = [[-b - o + 0.06, z0 - o + 0.06], [b + o - 0.06, z0 - o + 0.06], [b + o - 0.06, z1 + o * 0.6 - 0.06], [-b - o + 0.06, z1 + o * 0.6 - 0.06]];
    fence([...R, R[0]].map(([x, z]) => [x, top, z]));
    for (const s of [-1, 1]) { lamp(s * (b + 0.12), top - 0.35, -41, 1.1, 0xffe0b0, 0, 1.1); fine.box(s * b - 0.06, top - 0.5, -41.2, s * b + 0.06, top - 0.35, -40.8, LAMP, ''); }
    if (i < 4) {
      const s = i % 2 ? 1 : -1;
      fine.steps([s * (b + 0.45), top, z0 + (i % 2 ? 1.2 : 5)], [s * (tiers[i + 1][0] + 0.45), top + tiers[i + 1][4], z0 + (i % 2 ? 5 : 1.2)], 0.7, WHITE, { rail: 1, plate: STEEL });
    }
  });
  {
    const y = 18.3;
    const g = { ...LOOK, w: 1.42, h: 1.35, lift: 0.18, across: 1, up: 1, wood: 0.05, deep: 0.07, sill: false, cloth: CLOTH.PLASTER, color: 0xd4d2c8, frame: 0x23282b, trim: 0xd4d2c8, room: 8 + SHOP.lobby, shop: 14, drape: 0 };
    const [z0, z1] = [-44.5, -38];
    for (const [a, b] of [[[8.9, z1], [8.9, z0]], [[-8.9, z0], [-8.9, z1]], [[8.9, z0], [-8.9, z0]], [[-8.9, z1], [8.9, z1]]]) {
      const f = wall(a[0], a[1], b[0], b[1], y, 2.7); f.patch(0, 0, f.len, 2.7, g, Math.round(f.len / 1.6));
    }
    big.box(-9.3, y + 2.7, z0 - 0.4, 9.3, y + 2.95, z1 + 0.55, WHITE, '', 1, FLOOR); big.box(-8.9, y - 0.15, z0, 8.9, y, z1, WHITE, 'Y');
    fence([[-9.2, y + 2.95, z1 + 0.45], [9.2, y + 2.95, z1 + 0.45], [9.2, y + 2.95, z0 - 0.3], [-9.2, y + 2.95, z0 - 0.3], [-9.2, y + 2.95, z1 + 0.45]]);
    for (const s of [-1, 1]) {
      fine.beam([s * 8.8, y - 0.1, -41], [s * 6.5, y - 2.4, -41], 0.2, 0.3, WHITE, { cap: false }); const col = s > 0 ? 0xff3a22 : 0x3aff7a;
      big.box(s * 9 - 0.12, y + 0.4, -40, s * 9 + 0.12, y + 0.8, -39.4, skin(col, CLOTH.PLAIN, 0.4, 0, -2), ''); lamp(s * 9.15, y + 0.6, -39.7, 2, col, 0, 1.6);
    }
  }
  // Mast with radars and domes, funnel with the mark of the line, the lifeboat on its slide.
  {
    const y = 21.2; big.lattice([0, y, -42], [0, y + 6.4, -42], 1.3, 0.7, 5, WHITE, { t: 0.13, thin: 0.07, up: [0, 0, 1] }); big.box(-2.6, y + 3.4, -42.5, 2.6, y + 3.52, -40, WHITE, ''); big.box(-0.4, y + 6.32, -42.4, 0.4, y + 6.4, -41.6, WHITE, '');
    for (const [x, h] of [[-2, 0.7], [2, 0.5]]) fine.at(x, y + 3.5, -42).lathe([[0.2, 0], [0.25, h * 0.6], [0.42, h], [0.45, h + 0.35], [0.3, h + 0.75], [0.001, h + 0.9]], 14, WHITE);
    fine.pipe([0, y + 6.4, -42], [0, y + 9.4, -42], 0.05, WHITE, 6); for (const [a, h] of [[-2.4, 2.6], [2.4, 2.1]]) fine.pipe([a, y + 3.5, -41.2], [a, y + 3.5 + h, -41.2], 0.02, WHITE, 4);
    lamp(0, y + 6.9, -41.4, 2.6, 0xfff2e0, 0, 2); lamp(0, y + 9.4, -42, 1.6, 0xff2a16, 0, 1.4);
    for (const x of [-7, -3, 3, 7]) {
      fine.box(x - 0.3, y + 0.1, -37.7, x + 0.3, y + 0.5, -37.4, DARK, ''); fine.box(x - 0.25, y + 0.14, -37.42, x + 0.25, y + 0.46, -37.38, LAMP, 'z'); lamp(x, y + 0.3, -37.2, 1.7, 0xfff0d8, 0, 1.3);
    }
    // Both radars turn free of the mast and the domes: a short bar in front of it, a long one on its top.
    yard.then((f) => {
      return [[y + 3.82, -40.3, 1.5, 1.1], [y + 6.7, -42, -2.2, 1.9]].map(([b, e, k, l]) => {
        const p = new Craft(); p.box(-l, 0.15, -0.12, l, 0.38, 0.12, WHITE, ''); p.box(-l, 0.18, 0.12, l, 0.35, 0.16, DARK, 'z'); p.lathe([[0.18, -0.3], [0.18, 0.16]], 10, DARK);
        const o = new THREE.Mesh(p.heap.geometry(), f.solid); o.position.set(...w(0, b, e)); o.userData.near = 330; o.castShadow = true; o.layers.set(1); o.onBeforeRender = f.pass;
        o.onAfterRender = () => { o.rotation.y = f.uniforms.uTime.value * k; }; return o;
      });
    });
  }
  {
    const f = big.at(0, 7.9, -49.2); const O = [[-1.7, 1.9], [1.7, 1.9], [1.7, -1.4], [1.1, -1.9], [-1.1, -1.9], [-1.7, -1.4]]; f.walls(O, 0, 7.2, coat(0xb03a2a, 0.3, 0.45));
    f.walls(O, 7.2, 8.3, DARK); f.lid(O, 8.2, DARK, 0.4); f.course(O, 4.1, [[0.02, 0], [0.02, 2]], WHITE);
    for (const s of [-1, 1]) {
      const uv = yard.prints.cell('druppel', 128, 128, (p) => {
        p.fillStyle = '#dedcd2'; p.fillRect(0, 0, 128, 128); p.fillStyle = '#b03a2a'; p.beginPath(); p.moveTo(64, 8); p.bezierCurveTo(70, 46, 104, 62, 104, 86); p.arc(64, 84, 40, 0, PI);
        p.bezierCurveTo(24, 62, 58, 46, 64, 8); p.fill();
      });
      f.at(s * 1.73, 4.2, 0.2, (s * PI) / 2).flat([[-0.9, 0, 0], [0.9, 0, 0], [0.9, 1.8, 0], [-0.9, 1.8, 0]], print(-0.2), 1, uv);
    }
    for (const [x, z, h] of [[-0.6, 0.4, 9.2], [0.6, 0.4, 9.2], [0, -0.7, 8.8]]) f.at(x, 0, z).lathe([[0.32, 7.6], [0.32, h]], 12, DARK);
  }
  {
    const f = big.at(-4.6, 6.6, -48.6, PI, 0.5); for (const s of [-0.8, 0.8]) f.beam([s, -0.95, -3.4], [s, -0.95, 3.8], 0.18, 0.24, WHITE);
    f.sheet(18, 14, (u, v) => {
      const z = (v - 0.5) * 6.4; const k = sqrt(max(0, 1 - ((v - 0.5) * 2) ** 4)) * (1 - 0.12 * v); const a = u * 2 * PI; return [sin(a) * 1.15 * k, cos(a) * 1.05 * k * (cos(a) > 0 ? 1.12 : 0.85), z];
    }, ORANGE, { ringU: true, inside: true });
    f.box(-0.62, 0.85, -2.3, 0.62, 1.75, -1, ORANGE, 'y');
    for (const [x, yaw] of [[0, PI], [0.63, PI / 2], [-0.63, -PI / 2]]) f.at(x, 1.2, yaw === PI ? -2.32 : -1.65, yaw).flat([[-0.42, 0, 0], [0.42, 0, 0], [0.42, 0.36, 0], [-0.42, 0.36, 0]], skin(0x9fc4d0, OWN.PANE, 0.08));
    for (const s of [-1, 1]) fine.beam([-4.6 + s, DECK, -49.8], [-4.6 + s, 8.4, -50.2], 0.2, 0.2, WHITE);
  }
  // Foredeck: mast, windlasses, bitts, coiled rope; more bitts at the stern.
  big.beam([0, 6.9, 40.5], [0, 15.5, 40.5], 0.45, 0.45, WHITE, { w1: 0.25, h1: 0.25 }); lamp(0, 15.7, 40.6, 2.4, 0xfff2e0, 0, 2);
  fine.ladder([0, 7, 40.24], [0, 15, 40.32], [1, 0, 0], WHITE, { w: 0.4 });
  for (const s of [-1, 1]) {
    const f = fine.at(s * 2.6, 6.9, 45); f.pipe([-1.1, 0.75, 0], [1.1, 0.75, 0], 0.55, DARK, 14, 0.55, true); f.box(-1.3, 0, -0.7, -1.1, 1.3, 0.7, coat(0x3d6a4a, 0.4), 'y');
    f.box(1.1, 0, -0.7, 1.7, 1.4, 0.7, coat(0x3d6a4a, 0.4), 'y');
    for (const [x, z, y] of [[s * 5.4, 42, 6.9], [s * 3.4, 48.6, 6.9], [s * 6.6, -50, DECK], [s * 7.6, 32, DECK]]) for (const e of [-0.4, 0.4]) fine.at(x, y, z + e).lathe([[0.2, 0], [0.2, 0.7], [0.27, 0.74], [0.27, 0.86], [0.1, 0.9]], 10, DARK);
    fine.at(s * 4.4, 6.9, 44).lathe([[0.55, 0], [0.62, 0.12], [0.55, 0.26], [0.3, 0.26]], 14, ROPE);
  }
  // A lamp and a lifebuoy where the gangway comes aboard.
  fine.pipe([-8.9, 6.3, WAIST - 1], [-8.9, 7.9, WAIST - 1], 0.035, WHITE, 6); fine.beam([-8.9, 7.9, WAIST - 1], [-9.3, 7.9, WAIST - 0.7], 0.12, 0.08, DARK); lamp(-9.25, 7.8, WAIST - 0.7, 1.5, 0xffe0b0, 0, 1.3);
  fine.at(-9.06, 5.8, WAIST + 1.7, -PI / 2).tube(Array.from({ length: 16 }, (_, i) => [cos((i / 8) * PI) * 0.3, sin((i / 8) * PI) * 0.3, 0.07]), 0.07, ORANGE, 6, true);
  return { cargo, ends: { bow: [stem(6) + X - 5, 4.4, Z + breadth(stem(6) - 5, 6)], stern: [X + STERN + 1.5, 3.5, Z + 8.3], waist: [X + WAIST, DECK - 2.14, Z + 8.7] } };
}

// Lines to rings in the wall of the quay, and the gangway, which ends where the quay begins: at z = edge(x). These do not move with the ship.
export function moorings(yard, ends, edge) {
  const at = (x, o) => yard.pile(x, 66, { near: 190, cell: 60, key: 'moor', ...o });
  const line = (a, b, sag) => at(a[0]).tube(Array.from({ length: 11 }, (_, i) => {
    const t = i / 10; return [mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)];
  }), 0.045, ROPE, 6);
  const ring = (x) => {
    const z = edge(x) - 0.05; const f = at(x).at(x, -0.5, z); f.box(-0.28, -0.3, -0.05, 0.28, 0.22, 0.05, DARK, 'Z'); f.tube(Array.from({ length: 14 }, (_, i) => [cos((i / 7) * PI) * 0.2, sin((i / 7) * PI) * 0.2 - 0.12, -0.09]), 0.035, DARK, 6, true); return [x, -0.76, z - 0.11];
  };
  const { bow, stern, waist } = ends;
  for (const [d, sag] of [[13, 0.5], [15.5, 0.7], [-19, 0.9]]) line(bow, ring(bow[0] + d), sag); for (const [d, sag] of [[2.5, 0.3], [5, 0.4], [13.5, 0.7]]) line(stern, ring(stern[0] + d), sag);
  const f = at(waist[0]); const [x, y, z] = waist; const foot = edge(x) - 0.04; const Y = (q) => mix(y, 0.24, (q - z) / (foot - z)); f.steps([x, Y(foot), foot], waist, 0.9, STEEL, { rail: 1.05 });
  f.box(x - 0.5, 0.12, foot - 0.15, x + 0.5, 0.17, foot + 0.2, STEEL, 'y'); f.pipe([x - 0.5, 0.25, foot], [x + 0.5, 0.25, foot], 0.08, DARK, 10, 0.08, true);
  // Two chains keep visitors out.
  for (const h of [0.55, 0.98]) { const q = foot - 0.36; f.tube(Array.from({ length: 9 }, (_, i) => [x - 0.45 + i * 0.1125, Y(q) + h - 0.13 * (1 - ((i - 4) / 4) ** 2), q]), 0.016, DARK, 5); }
  { const q = foot - 0.34; const y1 = Y(q) + 0.6; f.box(x - 0.21, y1, q, x + 0.21, y1 + 0.3, q + 0.015, RED, ''); f.box(x - 0.15, y1 + 0.12, q + 0.015, x + 0.15, y1 + 0.18, q + 0.018, WHITE, 'z'); }
  // The name on canvas along either rail.
  const uv = yard.prints.text('TEGENWIND', { w: 256, h: 48, paper: '#1c3148', ink: '#f4f2ea' });
  for (const s of [-1, 1]) { const [a, b] = s > 0 ? [66.6, 63.2] : [63.2, 66.6]; const q = x + s * 0.5; f.flat([[q, Y(a) + 0.28, a], [q, Y(b) + 0.28, b], [q, Y(b) + 0.92, b], [q, Y(a) + 0.92, a]], print(-0.4), 1, uv); }
}
