// The Dice: homes in cubes that stand on one corner on a concrete stalk, joined by footbridges. The eyes of the dice are round windows.
import { circle, grown, mix, rect } from './craft.js';
import { OWN, cloth, coat, print, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';
import { makeRng } from '../core/util.js';

const { PI, cos, sin, hypot, sqrt, round } = Math; const R = 1.86; const SIDE = R * cos(PI / 6); const E = 10; const MID = 13; const LOW = MID - (E * sqrt(3)) / 2; const DECK = 4.15;
const CONCRETE = cloth(0x9a968c, 'CONCRETE', 0.85); const ZINC = cloth(0x5f676b, 'ZINC', 0.5, 0.3); const TRIM = coat(0x3a4044, 0, 0.4); const WOOD = cloth(0xa97b4c, 'WOOD', 0.65);
const BOARDS = cloth(0x86705a, 'BOARDS', 0.8); const STEEL = cloth(0x8f979a, 'PLAIN', 0.4, 0.7); const LAMP = skin(0xffd9a0, CLOTH.PLAIN, 0.5, 0, -2.4);
const RAIL = skin(0x8f979a, CLOTH.PLAIN, 0.35, 0.7);
const EYES = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

// The outline of a window in a wall at z = 0: its glass lies back, a steel frame stands out a little. Lit in the evening, or not. far: the outline for the version
// that is seen from afar, where frame and glass simply fill a hole in the wall.
function pane(f, P, far, rng, d = 0.24) {
  const s = skin(rng.pick([0xffd59a, 0xffc27a, 0xffe6c0, 0xd8e6ff]), OWN.PANE, 0.06, 1, rng.chance(0.62) ? -rng.range(0.45, 0.95) : -0.06);
  f.near.plate(P, -d, -d, s, { sides: false }); f.near.strip(grown(P, 0.04), 0.1, -d, 0.05, TRIM, { closed: true }); const inner = grown(far, -0.1);
  f.far.plate(far, 0, 0, TRIM, { holes: [inner], sides: false }); f.far.plate(inner, 0, 0, s, { sides: false });
}
// A front door in a wall at z = 0 of s, on a floor at height 0, with a small window, the number of the house and a lamp under a little roof.
function door(yard, s, color, no) {
  s.box(-0.56, 0, -0.02, 0.56, 2.3, 0.06, TRIM, 'z'); s.box(-0.47, 0.03, 0.06, 0.47, 2.18, 0.09, coat(color, 0, 0.4), 'z'); s.box(0.34, 0.9, 0.09, 0.38, 1.1, 0.15, STEEL, 'z');
  s.flat([[-0.2, 1.2, 0.095], [0.2, 1.2, 0.095], [0.2, 1.9, 0.095], [-0.2, 1.9, 0.095]], skin(0xffd59a, OWN.PANE, 0.08, 0, -0.8)); s.box(-0.7, 2.43, 0, 0.7, 2.5, 0.55, STEEL, 'z'); s.box(-0.1, 2.36, 0.2, 0.1, 2.43, 0.4, LAMP, 'Y');
  s.flat([[-0.12, 1.94, 0.095], [0.12, 1.94, 0.095], [0.12, 2.14, 0.095], [-0.12, 2.14, 0.095]], print(-0.3, 0.3), 1, yard.prints.text(String(no), { w: 64, h: 56, paper: '#1c2f4c', ink: '#fff' })); yard.lamp(s.world(0, 2.3, 0.4), 0.7, 0xffcf8a, 0, 0.9);
}

export function die(yard, l) {
  const rng = makeRng(round(l.x * 31 + l.z * 17) >>> 0); const at = { cell: 46, key: 'die' }; const big = yard.pile(l.x, l.z, { ...at, rough: 130 });
  const fine = yard.pile(l.x, l.z, { ...at, near: 200 }); const base = big.at(l.x, 0, l.z, l.yaw); const lit = base.lit(uplight(0.62, 6, 0, DECK));
  const small = fine.at(l.x, 0, l.z, l.yaw); const c = yard.front(l.x, l.z);
  const skinOf = cloth(l.color === 0xe8e2d0 ? 0xc9c4b4 : l.color === 0xd9553b ? 0xb2422e : l.color === 0xf2b632 ? 0xd9981f : 0xdcb63a, 'PLAIN', 0.42); const PANEL = { ...skinOf, cloth: OWN.PANEL };
  const e = [0, 1, 2].map((k) => { const a = (k * 2 * PI) / 3; return [sqrt(2 / 3) * sin(a), 1 / sqrt(3), sqrt(2 / 3) * cos(a)]; }); const neg = (v) => v.map((q) => -q);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // Lower faces hang over the street: panels, the eyes four to six, triangular windows in the corners. Upper ones are zinc, with one to three.
  for (let k = 0; k < 3; k++) {
    for (const top of [false, true]) {
      const [a, b] = [e[(k + 1) % 3], e[k]].map((v) => (top ? neg(v) : v)); const [X, Y] = top ? [b, a] : [a, b]; const n = cross(X, Y); const o = [0, MID + (top ? 1 : -1) * ((E * sqrt(3)) / 2), 0];
      const f = lit.frame(o, X, Y, n); const w = 0.62;
      const tri = (x, y, sx, sy, q) => [[x, y], [x + sx * q, y], [x, y + sy * q]].sort((p, r) => Math.atan2(p[1] - y - sy * q * 0.3, p[0] - x - sx * q * 0.3) - Math.atan2(r[1] - y - sy * q * 0.3, r[0] - x - sx * q * 0.3));
      const holes = (i) => (top ? [tri(0.35, 0.35, 1, 1, 3), tri(E - 0.6, 0.6, -1, 1, 2.2), tri(0.6, E - 0.6, 1, -1, 2.2)] : [tri(E - 0.55, i, -1, 1, 3.45 - i), tri(i, E - 0.55, 1, -1, 3.45 - i), tri(E - 0.55, E - 0.55, -1, -1, 2.5)]);
      const eyes = EYES[top ? k + 1 : 6 - k].map((p) => p.map((q) => (top ? 5.6 : 5.2) + q * 1.75)); const eye = (sides) => eyes.map(([x, y]) => circle(x, y, 0.58, sides, PI / sides)); const low = top ? 0 : w;
      const [near, far] = [[...holes(0.55), ...eye(top ? 12 : 20)], [...holes(w + 0.04), ...eye(8)]]; const whole = top ? ZINC : PANEL;
      f.near.plate(rect(0, 0, E, E), 0, 0, whole, { holes: near.map((h) => grown(h, 0.05)), sides: false });
      f.far.plate(rect(low, low, E, E), 0, 0, whole, { holes: far, sides: false }); near.forEach((h, i) => pane(f, h, far[i], rng));
      if (!top) for (const s of [0, 1]) {
        const P = s ? [[0.02, 0.02], [w, w], [w, E], [0.02, E]] : [[0.02, 0.02], [E, 0.02], [E, w], [w, w]]; const o = { sides: false, shade: 0.9 }; f.near.plate(P, 0.05, 0.06, WOOD, o); f.far.plate(P, 0, 0, WOOD, o);
        f.near.strip(s ? [[w, w], [w, E]] : [[w, w], [E, w]], 0.05, 0, 0.09, TRIM);
      }
    }
    // Strips over the edges: three from the top corner, six round the middle.
    const P = (i, j, q) => [0, 1, 2].map((v) => (v === 1 ? LOW : 0) + E * (e[k][v] * i + e[(k + 1) % 3][v] * j + e[(k + 2) % 3][v] * q));
    lit.beam(P(1, 1, 1), P(0, 1, 1), 0.26, 0.26, TRIM, { cap: false }); lit.beam(P(1, -0.003, 0), P(1, 1.003, 0), 0.3, 0.3, TRIM); lit.beam(P(1.003, 1, 0), P(-0.003, 1, 0), 0.3, 0.3, TRIM);
    lit.beam(P(0.16, 0, 0), P(1, 0, 0), 0.2, 0.2, TRIM, { cap: false });
    // A spotlight on the landing under each of the hanging faces.
    const s = small.at(0, DECK, 0, ((k * 2 + 1) * PI) / 3).at(0, 0.02, 2.74, 0, 0.25); s.box(-0.13, 0, -0.1, 0.13, 0.16, 0.1, TRIM, 'Y');
    s.flat([[-0.12, 0.15, 0.09], [0.12, 0.15, 0.09], [0.12, 0.15, -0.09], [-0.12, 0.15, -0.09]], LAMP); yard.lamp(s.world(0, 0.2, 0), 0.45, 0xffcf98, 0, 0.7);
  }
  small.at(0, MID + (E * sqrt(3)) / 2 - 0.05, 0).lathe([[0.16, 0], [0.12, 0.25], [0.025, 0.3], [0.02, 1.5]], 6, STEEL);
  // The stalk, six-sided, with a front door, slits that light the stairs, and boarding up to where the cube begins.
  base.lathe([[R, 0], [R, 6.2]], 6, CONCRETE, { flat: true, shade: [0.75, 1] }); base.lathe([[R + 0.03, 0], [R + 0.03, 0.35]], 6, cloth(0x5f5d57, 'CONCRETE'), { flat: true });
  lit.lathe([[R - 0.1, 5.2], [R + 0.42, 6.35]], 6, WOOD, { flat: true, shade: [0.6, 0.8] }); const [color, no] = [rng.pick([0x2f5a4a, 0x7a2e24, 0x27304a, 0xc78a22]), 2 + ((round(l.x) * 7 + round(l.z)) & 63)];
  for (let i = 0; i < 6; i++) {
    const s = small.at(0, 0, 0, ((i + 0.5) * PI) / 3).at(0, 0, SIDE + 0.005);
    if (i === 0) door(yard, s.at(0, 0.12, 0), color, no);
    else for (const y of i % 2 ? [1.2, 3.1] : [2.2]) {
      s.box(-0.16, y, -0.02, 0.16, y + 1.1, 0.04, TRIM, 'z');
      s.flat([[-0.1, y + 0.06, 0.045], [0.1, y + 0.06, 0.045], [0.1, y + 1.04, 0.045], [-0.1, y + 1.04, 0.045]], skin(0xffd59a, OWN.PANE, 0.08, 0, -0.9));
    }
  }
  // A landing round the stalk, and bridges to the neighbours that are already there.
  const land = 3.25; const plan = Array.from({ length: 6 }, (_, i) => [sin((i * PI) / 3) * land, cos((i * PI) / 3) * land]); base.lid(plan, DECK, BOARDS);
  base.walls(plan, DECK - 0.26, DECK, CONCRETE); base.flat([...plan].reverse().map(([x, z]) => [x, DECK - 0.26, z]), CONCRETE, 0.6);
  for (let i = 0; i < 6; i++) { const [x, z] = plan[i]; small.beam([x * 0.55, DECK - 0.9, z * 0.55], [x * 0.94, DECK - 0.28, z * 0.94], 0.14, 0.2, CONCRETE); }
  const all = (yard.dice ??= []); const gaps = [];
  for (const o of all) {
    const d = hypot(o.x - l.x, o.z - l.z); if (d > 18) continue; const dir = Math.atan2(o.x - l.x, o.z - l.z); const row = Math.abs(sin(dir - 1.93)) < 0.2;
    if (!row && (round(l.x + o.x) % 3)) continue; bridge(yard, l, o, dir, d, c, big, fine); gaps.push([l, dir], [o, dir + PI]);
  }
  // The stairs inside the stalk end at a door on the landing, in a porch that comes out from under the cube.
  const upper = (i) => {
    const s = small.at(0, DECK, 0, ((i + 0.5) * PI) / 3).at(0, 0, SIDE + 0.42); s.box(-0.6, 0, -0.9, 0.6, 2.34, 0, WOOD, 'yz', 0.8); door(yard, s, color, no);
  };
  all.push({ ...l, gaps: [], upper }); for (const [o, a] of gaps) (o === l ? all[all.length - 1] : o).gaps.push(a);
}

const WIDE = 1.5; const REACH = 3.25 * cos(PI / 6);
function bridge(yard, a, b, dir, d, c, big, fine) {
  const f = big.at(a.x, 0, a.z, dir); const g = fine.at(a.x, 0, a.z, dir); const z0 = REACH - 0.25; const z1 = d - REACH + 0.25;
  f.box(-WIDE / 2 - 0.02, DECK - 0.05, z0, WIDE / 2 + 0.02, DECK + 0.012, z1, BOARDS, 'zZ');
  for (const s of [-1, 1]) {
    g.girder([s * (WIDE / 2 - 0.08), DECK - 0.21, z0], [s * (WIDE / 2 - 0.08), DECK - 0.21, z1], 0.16, 0.34, 0.03, coat(0x4a5256, 0.25)); const P = f.world(s * (WIDE / 2 - 0.03), DECK, z0 + 0.4);
    const Q = f.world(s * (WIDE / 2 - 0.03), DECK, z1 - 0.4); c.iron.sheet(...P, ...Q, 1.05, RAIL, 0);
    g.beam([s * (WIDE / 2 - 0.03), DECK + 1.06, z0 + 0.3], [s * (WIDE / 2 - 0.03), DECK + 1.06, z1 - 0.3], 0.07, 0.035, STEEL);
    for (let z = z0 + 0.4; z < z1; z += 2.1) g.beam([s * (WIDE / 2 - 0.03), DECK - 0.1, z], [s * (WIDE / 2 - 0.03), DECK + 1.05, z], 0.05, 0.05, STEEL);
  }
  for (let i = 1; i < 6; i++) { const z = mix(z0, z1, i / 6); g.beam([-WIDE / 2, DECK - 0.2, z], [WIDE / 2, DECK - 0.2, z], 0.1, 0.14, coat(0x4a5256, 0.25)); }
  for (const k of [0.3, 0.7]) { const z = mix(z0, z1, k); g.block(0, DECK - 0.16, z, 0.2, 0.06, 0.8, LAMP, ''); yard.lamp(f.world(0, DECK - 0.2, z), 0.9, 0xffcf8a, 0, 0.7); }
}

// Railings round the landings, open where a bridge arrives, and a door on the side farthest from those; called when all the dice are there.
export function landings(yard) {
  for (const l of yard.dice ?? []) {
    const c = yard.front(l.x, l.z); const free = (i) => Math.min(PI, ...l.gaps.map((a) => Math.acos(cos(a - l.yaw - ((i + 0.5) * PI) / 3)))); l.upper([0, 1, 2, 3, 4, 5].reduce((a, b) => (free(b) > free(a) + 1e-6 ? b : a)));
    for (let i = 0; i < 6; i++) {
      const P = [0, 1].map((k) => { const a = l.yaw + ((i + k) * PI) / 3; return [l.x + sin(a) * 3.2, l.z + cos(a) * 3.2]; }); let from = 0; const L = hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]);
      const cuts = l.gaps.map((a) => {
        const [dx, dz] = [sin(a), cos(a)]; const [ux, uz] = [(P[1][0] - P[0][0]) / L, (P[1][1] - P[0][1]) / L]; const den = dx * uz - dz * ux; if (Math.abs(den) < 1e-6) return null;
        const [px, pz] = [P[0][0] - l.x, P[0][1] - l.z]; const t = (px * uz - pz * ux) / den; const s = (px * dz - pz * dx) / den; return t > 0 && s > -0.9 && s < L + 0.9 ? s : null;
      }).filter((s) => s !== null).sort((a, b) => a - b);
      const rail = (a, b) => { if (b - a < 0.15) return; const at = (t) => [mix(P[0][0], P[1][0], t / L), DECK, mix(P[0][1], P[1][1], t / L)]; c.iron.sheet(...at(a), ...at(b), 1.05, RAIL, 0); };
      for (const s of cuts) { rail(from, Math.min(L, s - 0.85)); from = Math.max(from, s + 0.85); } rail(from, L);
    }
  }
}
