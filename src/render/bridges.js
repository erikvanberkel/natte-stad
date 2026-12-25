// The two bridges: De Reiger, a cable-stayed one whose pylon stands folded like a wading heron, and the old riveted arch bridge. Roadway and
// footways are part of the ground; here is everything that carries them. What stands beside the deck stays outside the footway or within the railing.
import { bridgeHeight } from '../world/layout.js';
import { lerp, mix, softened } from './craft.js';
import { OWN, cloth, coat, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';

const { PI, cos, sin, min, max, floor, hypot } = Math; const STEP = 4;
const CONCRETE = cloth(0x8f8c83, 'CONCRETE', 0.88); const STONE = cloth(0x8c8576, 'STONE', 0.85); const COPING = cloth(0xa39c8b, 'PLASTER', 0.8); const TIMBER = cloth(0x54473a, 'BOARDS', 0.85);
const STEEL = cloth(0x949c9f, 'PLAIN', 0.35, 0.75); const DARK = coat(0x2b3236, 0.15, 0.5); const LED = skin(0xf4e6cc, CLOTH.PLAIN, 0.5, 0, -2.4);
// The deck is drawn straight from one step to the next, and so is all that is fixed to it.
const deckAt = (l, d) => { const k = min(max(floor((d + l.reach) / STEP), 0), (l.reach * 2) / STEP - 1); const a = k * STEP - l.reach; return mix(bridgeHeight(a), bridgeHeight(a + STEP), (d - a) / STEP); };
// An outline [x, y] of the deck, clockwise with x to the right, drawn out from one bank to the other; mirrored for the other side.
function drawn(f, l, shape, s, { both = true, shade = 1, from = -l.reach, to = l.reach, rivets = false } = {}) {
  for (const P of both ? [shape, shape.map(([x, y]) => [-x, y]).reverse()] : [shape]) for (let d = from; d < to; d += STEP) {
    const [y0, y1] = [deckAt(l, d), deckAt(l, d + STEP - 1e-6)]; let e = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]]; const w = hypot(b[0] - a[0], b[1] - a[1]);
      f.flat([[a[0], a[1] + y0, d], [a[0], a[1] + y1, d + STEP], [b[0], b[1] + y1, d + STEP], [b[0], b[1] + y0, d]], s, shade, rivets ? [[d, w / 2], [d + STEP, w / 2], [d + STEP, -w / 2], [d, -w / 2]] : [[d, e], [d + STEP, e], [d + STEP, e + w], [d, e + w]]);
      e += w;
    }
  }
}
// A pier with round ends, on piles, with timber that ships may rub against.
function pier(big, fine, x0, x1, z, r, top, s) {
  const plan = Array.from({ length: 20 }, (_, i) => { const a = -PI / 2 + (i < 10 ? i / 9 : 1 + (i - 10) / 9) * PI; return [(i < 10 ? x1 - r : x0 + r) + cos(a) * r, z - sin(a) * r]; });
  big.walls(plan, -5, top, s, { low: 0.6 }); big.lid(plan, top, COPING); big.course(plan, top - 0.4, [[0, 0], [0.16, 0.08], [0.16, 0.34], [0, 0.42]], COPING);
  big.course(plan, -2.4, [[0.02, 0], [0.02, 0.7]], cloth(0x3c4234, 'PLASTER', 0.6));
  for (let i = 0; i < 20; i++) {
    const [a, b] = [plan[i], plan[(i + 1) % 20]]; const n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 2.4)); const L = hypot(b[0] - a[0], b[1] - a[1]);
    const out = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    for (let k = 0; k < n; k++) {
      if (n === 1 && i % 2) continue; const [p, q] = [mix(a[0], b[0], (k + 0.5) / n) + out[0] * 0.22, mix(a[1], b[1], (k + 0.5) / n) + out[1] * 0.22];
      fine.beam([p, -4, q], [p, top - 0.5, q], 0.3, 0.3, TIMBER, { grain: true });
    }
    for (const y of [-1.7, top - 0.9]) fine.beam([a[0] + out[0] * 0.44, y, a[1] + out[1] * 0.44], [b[0] + out[0] * 0.44, y, b[1] + out[1] * 0.44], 0.16, 0.26, TIMBER, { grain: true, cap: false });
  }
  return plan;
}
// Comb joints where the deck begins, gratings along the kerb with pipes under them.
function furniture(yard, l, fine, close) {
  for (const s of [-1, 1]) {
    const d = s * (l.reach - 2.2); const y = deckAt(l, d) + 0.018; const wide = l.half - 0.05;
    close.flat([[-wide, y, d + 0.22], [wide, y, d + 0.22], [wide, y, d - 0.22], [-wide, y, d - 0.22]], cloth(0x4a4e50, 'STEEL', 0.45, 0.8)); const n = Math.round(wide * 2 / 0.32); const teeth = [];
    for (let i = 0; i < n; i++) { const a = -wide + ((i + 0.5) * wide * 2) / n; teeth.push([a - 0.09, a + 0.09]); }
    for (const [a, b] of teeth) close.flat([[a, y + 0.005, d + 0.11], [b, y + 0.005, d + 0.11], [b, y + 0.005, d - 0.11], [a, y + 0.005, d - 0.11]], cloth(0x0c0d0e, 'PLAIN', 0.95));
  }
  for (let d = -l.reach + 8; d < l.reach; d += 12) for (const s of [-1, 1]) {
    const x = s * (l.half - 0.24); const y = deckAt(l, d) + 0.016;
    close.flat([[x - 0.17, y, d + 0.3], [x + 0.17, y, d + 0.3], [x + 0.17, y, d - 0.3], [x - 0.17, y, d - 0.3]], cloth(0x3a3d3e, 'STEEL', 0.5, 0.7));
    for (let i = -2; i <= 2; i++) close.flat([[x - 0.13, y + 0.004, d + i * 0.11 + 0.025], [x + 0.13, y + 0.004, d + i * 0.11 + 0.025], [x + 0.13, y + 0.004, d + i * 0.11 - 0.025], [x - 0.13, y + 0.004, d + i * 0.11 - 0.025]], cloth(0x08090a, 'PLAIN', 0.95));
  }
}

export function reiger(yard, l) {
  const { x, z, deck, reach } = l; const at = (o) => yard.pile(x, z, { cell: 400, key: 'reiger', ...o }).at(x, 0, z); const big = at(); const fine = at({ near: 480 }); const c = yard.front(x, z);
  const near = (d, o) => yard.pile(x, z + d, { near: 70, cell: 50, key: 'reiger', ...o }).at(x, 0, z);
  const CORAL = { ...coat(0xc9463a, 0.24, 0.42), cloth: OWN.HULL }; const PAINT = coat(0xc9463a, 0.24, 0.42); const BOX = { ...coat(0x8b9599, 0.3, 0.5), cloth: OWN.HULL };
  const EDGE = coat(0xd3d5cf, 0.22, 0.42); const E = deck;
  // Deck: a flat steel box with ribs that carry the footways.
  drawn(big, l, [[E, 0.1], [E, 0.3], [E + 0.72, 0.3], [E + 0.72, -0.3], [E + 0.5, -0.42], [E + 0.5, -0.86]], EDGE); drawn(big, l, [[E + 0.5, -0.86], [6.2, -1.05]], BOX, { shade: 0.55 });
  drawn(big, l, [[6.2, -1.05], [4.5, -2.35], [-4.5, -2.35], [-6.2, -1.05]], BOX, { both: false, shade: 0.6, from: -reach + STEP, to: reach - STEP });
  for (let d = -reach + 4; d <= reach - 4; d += STEP) for (const s of [-1, 1]) { const y = deckAt(l, d); fine.beam([s * 5.1, y - 1.75, d], [s * (E + 0.4), y - 0.98, d], 0.14, 0.9, BOX, { h1: 0.25, shade: 0.7 }); }
  for (const s of [-1, 1]) for (let d = -reach + 4; d < reach - 4; d += STEP) {
    const [a, b] = [deckAt(l, d + 0.5), deckAt(l, d + 3.5)]; big.beam([s * (E + 0.76), a - 0.14, d + 0.5], [s * (E + 0.76), b - 0.14, d + 3.5], 0.05, 0.09, LED);
    fine.pipe([s * 7.2, deckAt(l, d) - 1.25, d], [s * 7.2, deckAt(l, d + 3.999) - 1.25, d + STEP], 0.11, STEEL, 6);
  }
  // Railing: leaning plates, level wires and a handrail with light under it.
  const RAIL = skin(0xa8b0b2, CLOTH.PLAIN, 0.35, 0.7); const X = E + 0.38;
  for (const s of [-1, 1]) for (let d = -reach; d < reach; d += STEP) {
    const [a, b] = [deckAt(l, d), deckAt(l, d + STEP - 1e-6)]; const n = near(d); fine.pipe([s * X, a + 1.32, d], [s * X, b + 1.32, d + STEP], 0.05, STEEL, 7);
    big.beam([s * (X - 0.02), a + 1.265, d], [s * (X - 0.02), b + 1.265, d + STEP], 0.05, 0.02, LED, { cap: false });
    c.iron.sheet(x + s * X, a + 0.32, z + d, x + s * X, b + 0.32, z + d + STEP, 0.94, RAIL, 3);
    for (const q of [0, 2]) {
      const y = deckAt(l, d + q); fine.beam([s * (X + 0.1), y + 0.28, d + q], [s * X, y + 1.3, d + q], 0.035, 0.16, DARK, { up: [s, 0, 0], h1: 0.08, cap: false });
      n.box(s * X - 0.13, y + 0.3, d + q - 0.1, s * X + 0.19, y + 0.33, d + q + 0.1, STEEL, 'y');
    }
  }

  // Pylon: two legs that rise beside the deck, lean in to the knee and out over the river again.
  const KNEE = [4.2, 40, -51]; const TIP = [0.85, 76, -29]; const leg = softened([[14.95, -1, -38], [14.75, 8.4, -39.2], KNEE, TIP], 5.5, 7);
  const size = (t) => [mix(2.35, 1.15, t), mix(3.4, 1.7, t ** 1.2), mix(0.42, 0.24, t)]; const glow = uplight(0.6, 26, 0.25); const wash = big.lit(glow); const washed = fine.lit(glow);
  for (const s of [-1, 1]) {
    wash.loft(leg.map(([a, b, e]) => [a * s, b, e]), size, CORAL, { shade: 1 }); const f = big.at(s * 14.95, 0, -38); f.dressed(0, 0.15, 0, 3.4, 0.75, 4.6, CONCRETE, 0.12);
    for (const [a, e] of [[-1.4, -1.9], [1.4, -1.9], [-1.4, 1.9], [1.4, 1.9], [-1.4, 0], [1.4, 0]]) fine.at(s * 14.95, 0.9, -38).pipe([a, 0, e], [a, 0.28, e], 0.09, STEEL, 6, 0.09, true);
  }
  const across = (y, zq, half, w, h) => wash.loft([[-half, y, zq], [half, y, zq]], () => [w, h, 0.18], CORAL, { up: [0, 1, 0], cap: false });
  const legAt = (y) => { let i = 0; while (i < leg.length - 2 && leg[i + 1][1] < y) i++; return lerp(leg[i], leg[i + 1], (y - leg[i][1]) / (leg[i + 1][1] - leg[i][1])); };
  for (const [y, w, h] of [[23, 1.6, 2.1], [39, 1.7, 1.9], [48, 0.7, 0.8], [54.5, 0.65, 0.75], [61, 0.6, 0.7], [67.5, 0.5, 0.6]]) { const p = legAt(y); across(y, p[2], p[0], w, h); }
  {
    const p = legAt(23);
    for (const e of [-1, 1]) {
      const uv = yard.prints.text('DE REIGER', { w: 576, h: 112, paper: '#173a5c', ink: '#f4f1e6', extra: (c, w, h) => {
        c.strokeStyle = '#f4f1e6'; c.lineWidth = 4; c.strokeRect(9, 9, w - 18, h - 18);
      } });
      const f = big.at(0, 23, p[2] + e * 0.8, e > 0 ? 0 : PI); f.box(-3.7, -0.72, 0, 3.7, 0.72, 0.09, DARK, 'z');
      f.flat([[-3.64, -0.66, 0.095], [3.64, -0.66, 0.095], [3.64, 0.66, 0.095], [-3.64, 0.66, 0.095]], skin(0xffffff, OWN.PRINT, 0.25, 0, -0.75), 1, uv);
    }
  }
  // The bill, a rod against lightning and the lamps for aircraft; the ladders the painters use.
  big.loft([[0, 75.4, -29.4], [0, 77.4, -28], [0, 83, -21.4]], (t) => [mix(1.7, 0.12, t), mix(1.5, 0.12, t), mix(0.3, 0.02, t)], PAINT, { cap: false });
  big.box(-1.45, 74.2, -31.3, 1.45, 75.9, -28.3, PAINT, '');
  for (const [y, a, k] of [[77.6, 0, 1.1], [40, 5.6, 1.6], [40, -5.6, 1.6]]) {
    const e = y > 50 ? -29.4 : -51; fine.ball(a, y + 0.5, e, 0.24, skin(0xff3a22, CLOTH.PLAIN, 0.3, 0, 1.4), 8); yard.lamp([x + a, y + 0.55, z + e], y > 50 ? 5 : 3.2, 0xff2a16, k, 2.4);
  }
  for (const s of [-1, 1]) {
    const o = (y, back) => { const p = legAt(y); return [p[0] * s, y, p[2] - back]; }; washed.ladder(o(1, 1.85), o(9, 1.8), [1, 0, 0], STEEL, { w: 0.44, hoops: 1.5, out: [0, 0, -1] });
    washed.ladder(o(9, 1.8), o(37, 1.42), [1, 0, 0], STEEL, { w: 0.44, hoops: 1.5, out: [0, 0, -1] });
    washed.ladder([legAt(41)[0] * s, 41.2, legAt(41)[2] - 1.35], [legAt(74)[0] * s, 74, legAt(74)[2] - 1.1], [1, 0, 0], STEEL, { w: 0.4 }); const p = legAt(39);
    washed.railing([[s * (p[0] - 1.4), 40.1, p[2] - 0.8], [0, 40.1, p[2] - 0.8]], 1.1, STEEL, {}); washed.railing([[s * (p[0] - 1.4), 40.1, p[2] + 0.8], [0, 40.1, p[2] + 0.8]], 1.1, STEEL, {});
    const f = fine.at(s * 14.95, 1.4, -38 - 1.68, PI); f.box(-0.4, 0, -0.1, 0.4, 1.9, 0.04, DARK, 'z');
  }

  // Stays. At the deck each is held by a tube with a rubber boot, at the pylon by a steel shoe.
  const WIRE = cloth(0xdfe1dc, 'PLAIN', 0.35);
  const stay = (a, b, r) => {
    const d = [0, 1, 2].map((i) => b[i] - a[i]); const L = hypot(...d); const P = (m) => a.map((v, i) => v + (d[i] / L) * m); big.lit(0.85).pipe(P(1.6), P(L - 1), r, WIRE, 6);
    fine.pipe(P(-0.2), P(1.9), 0.16, STEEL, 9); fine.pipe(P(1.9), P(2.5), 0.17, DARK, 9, 0.1); fine.pipe(P(1.2), P(1.35), 0.23, STEEL, 9, 0.23, true); washed.pipe(P(L - 1.8), P(L), 0.19, PAINT, 8);
  };
  for (const s of [-1, 1]) {
    for (let k = 1; k <= 9; k++) {
      const t = k / 9; const d = -26 + t * 94; const e = 0.25 + 0.75 * t; const p = lerp(KNEE, TIP, e * 0.985); const y = deckAt(l, d);
      stay([s * (E + 0.36), y + 0.35, d], [s * p[0], p[1], p[2] + 0.8], 0.075); const n = near(d); n.box(s * (E + 0.36) - 0.3, y + 0.3, d - 0.55, s * (E + 0.36) + 0.3, y + 0.42, d + 0.55, STEEL, 'y');
      for (const [a, b] of [[-0.22, -0.45], [0.22, -0.45], [-0.22, 0.45], [0.22, 0.45]]) n.pipe([s * (E + 0.36) + a, y + 0.42, d + b], [s * (E + 0.36) + a, y + 0.5, d + b], 0.035, DARK, 6, 0.035, true);
      yard.lamp([x + s * (E + 0.36), y + 0.62, z + d - 0.35], 0.5, 0xfff0d8, 0, 0.9);
    }
    for (let k = 0; k < 3; k++) {
      const d = -69.6 - k * 2.4; const y = deckAt(l, max(d, -reach)); big.box(s * (E + 0.37) - 0.33, y - 0.5, d - 1, s * (E + 0.37) + 0.33, y + 0.95, d + 1, CONCRETE, 'y', 0.7);
      stay([s * (E + 0.37), y + 0.9, d], [s * (0.9 + k * 0.22), 73.5 - k * 7, legAt(73.5 - k * 7)[2] - 0.7], 0.095);
    }
  }
  // Foundation in the river, marks for the ships.
  pier(big, fine, -19.4, 19.4, -38, 3.2, 0.15, CONCRETE);
  for (const s of [-1, 1]) {
    yard.lamp([x + s * 18.2, 1.4, z - 38], 1.6, s < 0 ? 0xff3a22 : 0x3aff7a, 0, 1.6); fine.pipe([s * 18.2, 0.15, -38], [s * 18.2, 1.35, -38], 0.05, STEEL, 6);
    for (const e of [-1, 1]) for (const q of [-0.7, 0.7]) {
      const f = fine.at(s * (E + 0.74), deckAt(l, 14) - 0.62, 14 + q, (s * PI) / 2, 0, PI / 4); if (e > 0) f.box(-0.42, -0.42, -0.03, 0.42, 0.42, 0.03, coat(0xf0bd2a, 0.05), 'z');
    }
  }
  furniture(yard, l, fine, at({ near: 60 }));
}

export function boog(yard, l) {
  const { x, z, deck, reach } = l; const at = (o) => yard.pile(x, z, { cell: 400, key: 'boog', ...o }).at(x, 0, z).lit(uplight(0.45, 14, 0.2)); const big = at(); const fine = at({ near: 480 });
  const close = at({ near: 110 }); const c = yard.front(x, z); const E = deck; const A = E + 0.98; const S = 6; const FOOT = 66;
  const GREEN = coat(0x33695a, 0.42, 0.5); const RIVET = { ...GREEN, cloth: OWN.RIVETS }; const bar = { rivets: true, cap: false };
  // Edge girders, cross girders at every hanger, stringers and the slab on top of them.
  drawn(big, l, [[E, 0.1], [E, 0.3], [E + 0.7, 0.3], [E + 0.7, 0.18]], GREEN); drawn(big, l, [[E + 0.7, 0.18], [E + 0.42, 0.16], [E + 0.42, 0.02]], GREEN);
  drawn(big, l, [[E + 0.42, 0.02], [E + 0.42, -0.72]], RIVET, { rivets: true }); drawn(big, l, [[E + 0.42, -0.72], [E + 0.68, -0.74], [E + 0.68, -0.8], [E + 0.12, -0.8]], GREEN, { shade: 0.8 });
  drawn(big, l, [[E + 0.14, -0.8], [E + 0.14, -0.2]], GREEN, { shade: 0.45 }); drawn(big, l, [[E + 0.14, -0.2], [-E - 0.14, -0.2]], cloth(0x5d5a53, 'CONCRETE', 0.9), { both: false, shade: 0.4 });
  for (let d = -FOOT; d <= FOOT; d += S) {
    const y = deckAt(l, d); big.girder([-A - 0.2, y - 0.72, d], [A + 0.2, y - 0.72, d], 0.34, 0.86, 0.05, GREEN, [0, 1, 0], 0.65);
    if (d < FOOT) for (const q of [-6.4, -3.8, -1.3, 1.3, 3.8, 6.4]) fine.beam([q, y - 0.42, d], [q, deckAt(l, d + S) - 0.42, d + S], 0.18, 0.4, GREEN, { cap: false, shade: 0.55 });
    if (d < FOOT) for (const [a, b] of [[-A, A], [A, -A]]) fine.beam([a, y - 1.05, d], [b, deckAt(l, d + S) - 1.05, d + S], 0.1, 0.1, GREEN, { cap: false, shade: 0.6 });
  }
  // Two trussed arches. The lower line is the one you see from the footway.
  const low = (d) => 24 * (1 - (d / FOOT) ** 2) - 1.4; const high = (d) => low(d) + 2.1 + 1.3 * (d / FOOT) ** 2; const n = (FOOT * 2) / S;
  for (const s of [-1, 1]) for (let k = 0; k <= n; k++) {
    const d = -FOOT + k * S; const L = [s * A, low(d), d]; const U = [s * A, high(d), d]; const D = d + S;
    if (k < n) {
      const [L1, U1] = [[s * A, low(D), D], [s * A, high(D), D]]; big.beam(L, L1, 0.62, 0.4, RIVET, bar); big.beam(U, U1, 0.62, 0.36, RIVET, bar);
      for (const e of [-0.24, 0.24]) { const o = (p) => [p[0] + e, p[1], p[2]]; fine.beam(o(L), o(U1), 0.05, 0.16, GREEN, { cap: false }); fine.beam(o(U), o(L1), 0.05, 0.16, GREEN, { cap: false }); }
      for (const e of [0.33, 0.66]) yard.lamp([x + s * (A + 0.36), mix(high(d), high(D), e) + 0.1, z + mix(d, D, e)], 0.8, 0xffc27a, 0, 1.6);
    }
    big.beam(L, U, 0.34, 0.3, RIVET, { ...bar, up: [0, 0, 1] });
    for (const p of [L, U]) for (const e of [-1, 1]) close.at(p[0] + e * 0.32, p[1], p[2], (e * PI) / 2).plate([[-0.62, -0.3], [0.62, -0.3], [0.62, 0.16], [0.3, 0.46], [-0.3, 0.46], [-0.62, 0.16]], -0.01, 0.025, { ...GREEN, cloth: OWN.RIVETS }, { back: true });
    const y = deckAt(l, d);
    if (low(d) > y + 1.2) {
      big.beam([s * A, y - 0.4, d], [s * A, low(d) - 0.1, d], 0.2, 0.26, RIVET, { ...bar, up: [0, 0, 1] });
      close.beam([s * (A - 0.02), y + 0.32, d], [s * (A - 0.02), y + 0.95, d], 0.3, 0.36, GREEN, { up: [0, 0, 1] });
    }
  }
  // Bracing over the road, where a tram could pass under it.
  const open = []; for (let k = 0; k <= n; k++) { const d = -FOOT + k * S; if (low(d) > deckAt(l, d) + 6.2) open.push(d); }
  open.forEach((d, i) => {
    const y = high(d) - 0.35; const end = i === 0 || i === open.length - 1; const h = end ? 1.5 : 0.8; const m = 8;
    big.beam([-A, y, d], [A, y, d], 0.3, 0.2, RIVET, bar); big.beam([-A, y - h, d], [A, y - h, d], 0.3, 0.2, RIVET, bar);
    for (let q = 0; q < m; q++) { const [a, b] = [mix(-A, A, q / m), mix(-A, A, (q + 1) / m)]; fine.beam([a, q % 2 ? y : y - h, d], [b, q % 2 ? y - h : y, d], 0.12, 0.1, GREEN, { cap: false }); }
    if (i < open.length - 1) { const e = open[i + 1]; const v = high(e) - 0.35; for (const s of [-1, 1]) big.beam([-A * s, y, d], [A * s, v, e], 0.16, 0.14, GREEN, { cap: false }); }
    if (end) {
      const s = i ? 1 : -1; const f = big.at(0, y - h / 2, d + s * 0.19, s > 0 ? 0 : PI);
      const uv = yard.prints.text('OUDE BOOGBRUG  1931', { w: 640, h: 80, paper: '#1c3d34', ink: '#f1d9a0', font: '700 {h}px Georgia, serif' }); f.box(-3.6, -0.5, -0.02, 3.6, 0.5, 0.06, GREEN);
      f.flat([[-3.45, -0.4, 0.07], [3.45, -0.4, 0.07], [3.45, 0.4, 0.07], [-3.45, 0.4, 0.07]], skin(0xffffff, OWN.PRINT, 0.5, 0, -0.4), 1, uv);
      for (const e of [-1, 1]) for (let q = 0; q < 5; q++) {
        const t = (q / 5) * (PI / 2); const u = ((q + 1) / 5) * (PI / 2); const B = (a) => [e * (A - 2.6 * (1 - sin(a))), y - h - 2.6 * (1 - cos(a)), d];
        big.beam(B(t), B(u), 0.24, 0.16, GREEN, { cap: false, up: [0, 0, 1] });
      }
    }
  });
  // Railing of upright bars with rings, posts with a ball on top.
  const RAIL = skin(0x33695a, CLOTH.PLAIN, 0.5, 0.15); const X = E + 0.35;
  for (const s of [-1, 1]) for (let d = -reach; d < reach; d += STEP) {
    const [a, b] = [deckAt(l, d), deckAt(l, d + STEP - 1e-6)]; c.iron.sheet(x + s * X, a + 0.34, z + d, x + s * X, b + 0.34, z + d + STEP, 0.9, RAIL, 1);
    fine.beam([s * X, a + 1.27, d], [s * X, b + 1.27, d + STEP], 0.12, 0.06, GREEN, { cap: false }); fine.block(s * X, a + 0.28, d, 0.16, 1.02, 0.16, GREEN);
    fine.ball(s * X, a + 1.4, d, 0.1, GREEN, 6); if (Math.round((d + reach) / STEP) % 3 === 1) yard.lamp([x + s * X, a + 1.62, z + d], 0.7, 0xffc98a, 0, 1);
  }

  // Stone piers in the river under the feet of the arches; pillars with lanterns stand on them beside the deck.
  for (const e of [-1, 1]) {
    const d = e * FOOT; const y = deckAt(l, d); pier(big, fine, -15.4, 15.4, d, 2.7, y - 1.2, STONE); for (const s of [-1, 1]) {
      const f = big.at(s * 11.4, 0, d); f.dressed(0, y - 1.25, 0, 3.4, 0.9, 4.2, STONE, 0.1); f.dressed(0.35 * s, y - 0.4, 0, 1.95, 3.1, 1.95, STONE, 0.08);
      f.course([[-1.0 + 0.35 * s, 1], [1 + 0.35 * s, 1], [1 + 0.35 * s, -1], [-1 + 0.35 * s, -1]], y + 2.6, [[0, 0], [0.18, 0.12], [0.22, 0.34], [0.05, 0.42], [-1, 0.95]], COPING);
      const q = s * 11.4 + 0.35 * s; big.at(q, y + 3.4, d).lathe([[0.2, 0], [0.12, 0.2], [0.09, 0.9], [0.16, 1]], 8, DARK);
      fine.at(q, y + 4.4, d).lathe([[0.17, 0], [0.32, 0.1], [0.38, 0.72], [0.1, 0.98], [0.03, 1.2]], 6, DARK, { flat: true });
      big.at(q, y + 4.52, d).lathe([[0.34, 0], [0.4, 0.56]], 6, skin(0xffe0aa, CLOTH.PLAIN, 0.3, 0, -2.6), { flat: true }); yard.lamp([x + q, y + 4.85, z + d], 2.4, 0xffc98a, 0, 1.5);
      // The shoe the arch turns on.
      const L = [s * A, low(d), d]; big.beam([L[0], L[1] - 0.2, L[2] + e * 0.3], [L[0], L[1] + 0.9, L[2] - e * 0.7], 0.9, 1.3, GREEN);
      fine.pipe([L[0] - 0.55, L[1] + 0.1, L[2]], [L[0] + 0.55, L[1] + 0.1, L[2]], 0.24, STEEL, 12, 0.24, true);
    }
  }
  furniture(yard, l, fine, at({ near: 60 }));
}
