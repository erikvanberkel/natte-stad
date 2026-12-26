// The houseboats. Barges that carried peat until somebody put a stove in the hold, and arks: wooden houses on a concrete tray. People live on
// them all year round, and it shows. Drawn with the quay on the +z side; heights are those of the city.
import { arc, mix, plot } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { bicycle, bush } from './parts.js';
import { makeRng } from '../core/util.js';
import { HULLS } from '../world/plan.js';

const { PI, cos, sin, min, max, abs, sqrt, sign, round } = Math; const QUAY = 0.12;
const TAR = coat(0x17191b, 0.3, 0.42); const BOOT = coat(0x6e2620, 0.35, 0.6); const WHITE = coat(0xe6e1d2, 0.12, 0.45); const STEEL = cloth(0x8e9699, 'PLAIN', 0.4, 0.7);
const IRON = coat(0x23282b, 0.2, 0.5); const VARNISH = cloth(0x6c3a1c, 'WOOD', 0.32); const DECKING = cloth(0x7d6a50, 'BOARDS', 0.8); const CREAM = skin(0xe8e2d0, CLOTH.PLAIN, 0.45);
const RUBBER = cloth(0x151718, 'PLAIN', 0.9); const BRASS = cloth(0xb08a3a, 'PLAIN', 0.3, 0.8);
const ROPE = skin(0xa8976c, OWN.ROPE, 0.9); const POT = cloth(0xa35a38, 'PLASTER', 0.8); const GLASS = skin(0x9fb4b4, CLOTH.PLAIN, 0.05, 0.1); const LAMP = skin(0xffd9a0, CLOTH.PLAIN, 0.5, 0, -2.4);
const SUN = skin(0x101a2c, OWN.PANE, 0.12); const RAIL = skin(0x23282b, CLOTH.PLAIN, 0.5, 0.3);

// name: painted on the bow or on a board; roof: that of an ark, a barge has none.
const HOMES = { '-100,1': { name: 'VROUWE SJAAN' }, '-60,1': { name: 'WATERRAT', roof: 'moss' }, '-20,1': { name: 'NOOIT VOLMAAKT' }, '96,1': { name: 'DROOG BROOD', roof: 'gable' }, '-60,-1': { name: 'ONS OPTREKJE', roof: 'round' }, '-260,-1': { name: 'DE GROENE ZEEP' }, '-220,-1': { name: 'ZORGENVRIJ', roof: 'sun' } };

const home = (l) => HOMES[`${l.x},${l.side}`] ?? HOMES['-60,1'];
// Half its length and width, the height of its top and of the edge of its hull above the water, and its colours; for the reflection in the river.
const { ark: ARK, barge: BARGE } = HULLS; const halves = ({ long, wide }) => ({ long: long / 2, wide: wide / 2 });
export const hullOf = (l) => ({ x: l.x, z: l.z, yaw: l.yaw, side: l.color, ...(l.ark ? { ...halves(ARK), top: 4.4, edge: 1.12, round: 1.45, foot: 0x8b897f } : { ...halves(BARGE), top: 3.7, edge: 1.1, round: 1.14, foot: 0x17191b }) });

export function houseboat(yard, l) {
  const o = home(l); const yaw = l.yaw + (l.side < 0 ? PI : 0); const at = (q) => yard.pile(l.x, l.z, { cell: 60, key: 'boat', ...q }).at(l.x, 0, l.z, yaw).lit(0.35);
  const big = at({ rough: 130 }); const c = yard.front(l.x, l.z); const P = (x, z) => { const p = big.world(x, 0, z); return [p[0], p[2]]; }; const dir = [cos(yaw), -sin(yaw)];
  const b = {
    big, fine: at({ near: 260 }), close: at({ near: 65 }), glass: at({ near: 260, kind: 'glass' }), color: l.color, name: o.name, roof: o.roof, reach: abs(l.quay - l.z), rng: makeRng(round(abs(l.x) * 7 + l.side)), prints: yard.prints,
    // A wall with windows from one point to another, going to the right as seen from outside.
    wall(x0, z0, x1, z1, y, h, look, n) {
      const f = new Face(c, P(x1, z1), P(x0, z0), y, h); if (look) f.patch(0, 0, f.len, h, look.w ? { ...look, seed: awake(c.walls, n, round(n * 0.7), look.seed) } : look, n); return f;
    },
    leaves(x, y, z, len, h, across = false) { const [a, e] = P(x, z); bush(Face.stand(c, a, e, y, across ? -dir[1] : dir[0], across ? dir[0] : dir[1]), 0, 0, 0, len, h, this.rng); },
    rail(p, q, h, k = 3) { c.iron.sheet(...big.world(...p), ...big.world(...q), h, RAIL, k); },
    lamp(x, y, z, size, power = 1, color = 0xffd09a) { yard.lamp(big.world(x, y, z), size, color, 0, power); },
    // What a lamp throws down a wall (the size of its fan is negative: it hangs upside down), and on the quay.
    shine(x, y, z, w, h) { const p = big.world(x, y, z); yard.beam(...p, yaw, -w, -h, 2.4, 0xffc98a); },
    pool(x, z, w, d, power) { const p = big.world(x, 0, z); yard.pool(p[0], p[2], w, d, power, 0xffcf96); },
  };
  (l.ark ? ark : barge)(b);
}

// The seed that leaves the wanted number of n windows lit at night, by the same sum as the wall material does.
function awake(walls, n, want, from) {
  const part = (v) => v - Math.floor(v);
  const hash = (x, y) => { const [a, b] = [part(x * 0.1031), part(y * 0.1031)]; const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33); return part((a + b + 2 * d) * (a + d)); };
  for (let k = 0; k < 200; k++) {
    const seed = (from + k * 7) % 250; let lit = 0; for (let i = 0; i < n; i++) if (hash(i + seed * 3 + 1.5, (walls.salt & 31) * 40 + seed * 3 + 1.5) < 0.5) lit++; if (lit === want) return seed;
  }
  return from;
}

// ---- What both kinds have ----
function pot(b, x, y, z, r = 0.17, h = 0.5) {
  b.close.at(x, y, z).lathe([[r * 0.7, 0], [r, r * 1.5], [r * 1.12, r * 1.5], [r * 1.12, r * 1.85], [r * 0.85, r * 1.85], [r * 0.8, r * 1.5]], 11, POT); b.leaves(x, y + r * 1.6, z, r * 2.2, h);
}
function trough(b, x, y, z, len, across = false, s = DECKING) {
  const f = b.fine.at(x, y, z, across ? PI / 2 : 0); f.box(-len / 2, 0, -0.17, len / 2, 0.3, 0.17, s, 'y'); b.leaves(x, y + 0.26, z, len * 1.02, 0.42, across);
}
function stove(b, x, y, z, h = 1.25) {
  const f = b.fine.at(x, y, z); f.lathe([[0.24, 0], [0.13, 0.1], [0.11, 0.14]], 14, IRON); b.big.at(x, y, z).lathe([[0.085, 0.05], [0.085, h]], 12, coat(0x3a4042, 0.55, 0.55));
  f.lathe([[0.1, h * 0.55], [0.1, h * 0.55 + 0.05]], 12, IRON);
  for (let i = 0; i < 3; i++) f.pipe([sin(i * 2.1) * 0.08, h - 0.02, cos(i * 2.1) * 0.08], [sin(i * 2.1) * 0.1, h + 0.12, cos(i * 2.1) * 0.1], 0.008, IRON, 4);
  f.lathe([[0.19, h + 0.1], [0.19, h + 0.12], [0.02, h + 0.24]], 14, IRON);
}
function chair(b, x, y, z, yaw, s) {
  const f = b.close.at(x, y, z, yaw);
  for (const e of [-0.22, 0.22]) {
    f.beam([e, 0, 0.24], [e, 0.46, -0.16], 0.03, 0.04, s); f.beam([e, 0, -0.26], [e, 0.44, 0.22], 0.03, 0.04, s); f.beam([e, 0.42, -0.2], [e, 0.92, -0.34], 0.03, 0.04, s);
  }
  for (let i = 0; i < 5; i++) f.box(-0.23, 0.44, -0.18 + i * 0.085, 0.23, 0.46, -0.11 + i * 0.085, s, '');
  for (const e of [0.62, 0.76, 0.88]) f.beam([-0.22, e, -0.25 - (e - 0.6) * 0.3], [0.22, e, -0.25 - (e - 0.6) * 0.3], 0.02, 0.09, s);
}
function table(b, x, y, z, s) {
  const f = b.close.at(x, y, z); f.lathe([[0.42, 0.72], [0.44, 0.735], [0.42, 0.75], [0.001, 0.75]], 20, s); f.lathe([[0.24, 0], [0.22, 0.03], [0.03, 0.06], [0.03, 0.72]], 12, IRON);
  f.lathe([[0.03, 0.75], [0.04, 0.84], [0.035, 0.84], [0.001, 0.77]], 10, CREAM);
  f.at(0.18, 0.75, 0.1).lathe([[0.034, 0], [0.034, 0.15], [0.014, 0.21], [0.014, 0.27]], 10, skin(0x1f3a22, CLOTH.PLAIN, 0.12));
}
function sag(a, b, d, n = 12) { return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(a[0], b[0], t), mix(a[1], b[1], t) - d * 4 * t * (1 - t), mix(a[2], b[2], t)]; }); }
// A line from the boat to a ring in the wall of the quay.
function moor(b, from, x, d = 0.35) {
  const z = b.reach - 0.1; const f = b.fine; f.tube(sag(from, [x, -0.42, z], d), 0.028, ROPE, 5); const g = b.close.at(x, -0.42, z + 0.06);
  g.tube(Array.from({ length: 12 }, (_, i) => [cos((i / 12) * PI * 2) * 0.1, sin((i / 12) * PI * 2) * 0.1 - 0.08, -0.03]), 0.016, IRON, 5, true); g.block(0, -0.06, 0, 0.12, 0.12, 0.06, IRON, '');
}
// The gangway: planks on two steel beams with a handrail that ends just before the quay begins, a gate, a letterbox and a light on its last post.
function gangway(b, x, y) {
  const { fine, close, big } = b; const z0 = 2.35; const z1 = b.reach + 0.3; const top = QUAY + 0.07; const Y = (z) => mix(y, top, min(1, (z - z0) / (b.reach + 0.05 - z0))); const e = b.reach - 0.25;
  for (const s of [-0.48, 0.48]) big.beam([x + s, y - 0.08, z0], [x + s, Y(e) - 0.08, e], 0.06, 0.16, IRON); const n = 24;
  for (let i = 0; i < n; i++) {
    const z = mix(z0, z1, (i + 0.5) / n); fine.beam([x - 0.52, Y(z) + (i % 3 ? 0 : 0.012), z], [x + 0.52, Y(z) + (i % 3 ? 0 : 0.012), z], ((z1 - z0) / n) * 0.93, 0.035, DECKING, { grain: true });
  }
  for (const s of [-0.5, 0.5]) { fine.railing([[x + s, y, z0], [x + s, Y(e), e]], 0.98, IRON, { every: 1.4, rails: [0.5, 1], t: 0.045 }); } const q = [x + 0.56, Y(e), e - 0.3];
  const g = close.at(...q, 0); g.block(0, 0.6, 0, 0.12, 0.34, 0.4, coat(b.color, 0.15, 0.4), '');
  g.at(0.062, 0.86, 0, PI / 2).flat([[-0.13, -0.02, 0], [0.13, -0.02, 0], [0.13, 0.02, 0], [-0.13, 0.02, 0]], IRON); close.pipe([x - 0.5, Y(e) + 0.95, e], [x - 0.5, Y(e) + 1.35, e], 0.02, IRON, 6);
  {
    const g = close.at(x - 0.5, Y(e) + 1.33, e); g.lathe([[0.02, 0], [0.07, 0.02], [0.07, 0.035]], 10, IRON); g.lathe([[0.05, 0.035], [0.05, 0.15]], 10, LAMP);
    g.lathe([[0.085, 0.15], [0.07, 0.18], [0.02, 0.23], [0.001, 0.24]], 10, IRON);
  }
  {
    const g = fine.at(x, Y(e), e + 0.05); const HIGH = 0.94; for (const s of [-0.44, 0.44]) g.beam([s, 0.07, 0], [s, HIGH, 0], 0.035, 0.035, IRON); for (const h of [0.1, 0.52, HIGH]) g.beam([-0.44, h, 0], [0.44, h, 0], 0.03, 0.04, IRON);
    for (let i = 1; i < 7; i++) close.at(x, Y(e), e + 0.05).pipe([-0.44 + i * 0.1257, 0.1, 0], [-0.44 + i * 0.1257, HIGH, 0], 0.008, IRON, 5); close.at(x + 0.38, Y(e) + 0.52, e + 0.05).block(0, 0, 0, 0.09, 0.13, 0.05, BRASS, '');
  }
  b.lamp(x - 0.5, Y(e) + 1.45, e, 1.5, 1.2); b.pool(x, b.reach + 2.8, 12, 9, 13);
}
// Glow worms: bulbs on a sagging wire.
function bulbs(b, p, q, n, d = 0.25) {
  const L = sag(p, q, d, n); b.close.tube(L, 0.006, RUBBER, 4);
  L.forEach((v, i) => { if (i && i < n) { b.close.at(v[0], v[1] - 0.05, v[2]).lathe([[0.001, -0.035], [0.034, 0.01], [0.001, 0.05]], 5, LAMP); b.lamp(v[0], v[1] - 0.05, v[2], 0.42, 1, [0xffd09a, 0xffb86a][i % 2]); } });
}
function panels(b, x, y, z, n, yaw = 0) {
  for (let i = 0; i < n; i++) {
    const f = b.fine.at(x + i * 1.08, y, z, yaw, -0.2); f.box(-0.5, 0.12, -0.82, 0.5, 0.155, 0.82, STEEL, '');
    f.flat([[-0.47, 0.157, 0.79], [0.47, 0.157, 0.79], [0.47, 0.157, -0.79], [-0.47, 0.157, -0.79]], SUN); for (const s of [-0.7, 0.7]) f.box(-0.45, -0.1, s - 0.02, 0.45, 0.12, s + 0.02, IRON, 'yY');
  }
}

// ---- The barge ----
function barge(b) {
  const { big, fine, close, glass, rng } = b; const PAINT = skin(b.color, CLOTH.BOARDS, 0.42); const BAND = coat(b.color, 0.1, 0.4); const TRIM = 0xe9e4d4;
  const rim = (x) => -0.74 + 0.72 * max(0, (x - 2) / 8) ** 2.2 + 0.36 * max(0, (-x - 4.5) / 5.5) ** 2; const deck = (x) => rim(x) - 0.2;
  // The hull as a ring, seen from outside with u going to the right: bluff at the stern, a little finer at the bow, tucked in under water.
  const LONG = (y) => 9.35 + 0.8 * max(0, min(1, (y + 2.75) / 2.3)) ** 0.8; const WIDE = (y) => 2.66 - 0.55 * max(0, (-1.9 - y) / 0.85) ** 2; const FORM = (x) => (x > 0 ? 3.3 : 4.6);
  const half = (x, y) => WIDE(y) * sqrt(max(0, 1 - min(1, abs(x) / LONG(y)) ** FORM(x)));
  const skinAt = (u, yOf, d = 0) => {
    const a = PI - 2 * PI * u; const y = yOf(cos(a) * 10); const x = cos(a) * (LONG(y) + d); return [x, y, sign(sin(a)) * (half(cos(a) * LONG(y), y) + (abs(sin(a)) > 1e-6 ? d : 0))];
  };
  const strake = (y0, y1, n, s, d = 0) => big.sheet(80, n, (u, v) => skinAt(u, (x) => mix(y0(x), y1(x), v), d), s, { ringU: true, uv: (u, v) => [u * 44, mix(y0(0), y1(0), v)] });
  strake(() => -2.75, () => -2.04, 2, BOOT); strake(() => -2.04, () => -1.98, 1, WHITE); strake(() => -1.98, (x) => rim(x) - 0.36, 3, TAR); strake((x) => rim(x) - 0.36, rim, 1, BAND);
  const ring = (yOf, d) => Array.from({ length: 80 }, (_, i) => skinAt(i / 80, yOf, d)); big.tube(ring((x) => rim(x) - 0.37, 0.03), 0.06, coat(0x2b2f31, 0.35), 6, true);
  big.sheet(80, 1, (u, v) => skinAt(u, rim, mix(0.05, -0.12, v)), WHITE, { ringU: true });
  fine.sheet(80, 1, (u, v) => { const p = skinAt(1 - u, (x) => mix(deck(x), rim(x), v), -0.12); return p; }, BAND, { ringU: true, shade: 0.75 });
  {
    const X = Array.from({ length: 27 }, (_, i) => sin((i / 26 - 0.5) * PI) * 10.02);
    for (let i = 0; i < 26; i++) {
      const [p, q] = [X[i], X[i + 1]]; const [wp, wq] = [p, q].map((x) => max(0, half(x, deck(x)) - 0.1));
      big.flat([[p, deck(p), wp], [q, deck(q), wq], [q, deck(q), -wq], [p, deck(p), -wp]], cloth(0x59675f, 'FELT', 0.7), 0.85);
    }
  }
  for (const s of [-1, 1]) {
    const uv = b.prints.text(b.name, { w: 512, h: 72, size: 0.86, pad: 0.03 });
    big.sheet(6, 1, (u, v) => {
      const x = s > 0 ? mix(5.6, 8.6, u) : mix(8.6, 5.6, u); const y = mix(rim(x) - 0.31, rim(x) - 0.05, v); return [x, y, s * (half(x, y) + 0.012)];
    }, { ...skin(b.color, OWN.STENCIL, 0.4, 0.05), glow: 8 }, { uv: (u, v) => [mix(uv[0][0], uv[1][0], u), mix(uv[0][1], uv[2][1], v)] });
  }
  // The hold, now a home: boarded sides with small windows, and a cambered roof with a grab rail along either edge.
  const [x0, x1, w, y0, y1] = [-3.5, 6.3, 1.88, deck(0) - 0.02, 1.12]; const h = y1 - y0;
  const L = { ...LOOK, w: 0.98, h: 0.8, lift: 0.3, across: 2, up: 1, wood: 0.07, deep: 0.07, cloth: CLOTH.BOARDS, color: b.color, frame: TRIM, trim: TRIM, room: 1, share: 1, drape: 1, seed: 3 + rng.int(0, 60) };
  b.wall(x0, w, x1, w, y0, h, L, 5); b.wall(x1, -w, x0, -w, y0, h, { ...L, seed: L.seed + 9 }, 5); const front = b.wall(x1, w, x1, -w, y0, h); front.patch(0, 0, front.len, h, { ...L, w: 0 });
  const aft = b.wall(x0, -w, x0, w, y0, h); aft.patch(0, 0, aft.len, h, { ...L, w: 0 }); const camber = (z) => y1 + 0.34 * (1 - (z / (w + 0.14)) ** 2); const ROOF = cloth(0x6b756c, 'FELT', 0.6);
  big.sheet(1, 10, (u, v) => { const z = mix(w + 0.14, -w - 0.14, v); return [mix(x0 - 0.16, x1 + 0.16, u), camber(z) + 0.03, z]; }, ROOF);
  for (const [x, s] of [[x1 + 0.16, 1], [x0 - 0.16, -1]]) {
    const f = big.at(x, 0, 0, (s * PI) / 2); const top = Array.from({ length: 11 }, (_, i) => { const z = mix(w + 0.14, -w - 0.14, i / 10); return [z, camber(z) + 0.03]; });
    f.plate([...top, ...top.map(([z, y]) => [z, y - 0.13]).reverse()].reverse(), -0.04, 0, CREAM, { sides: false });
    f.plate([[-w, y1 - 0.02], [w, y1 - 0.02], ...top.slice(1, -1).map(([z, y]) => [z * 0.93, y - 0.04])], -0.17, -0.17, PAINT, { sides: false, shade: 0.7 });
  }
  for (const s of [-1, 1]) {
    big.box(x0 - 0.15, y1 - 0.12, s > 0 ? w : -w - 0.14, x1 + 0.15, y1 + 0.045, s > 0 ? w + 0.14 : -w, CREAM, s > 0 ? 'zY' : 'ZY', 0.8);
    fine.beam([x0 + 0.5, camber(1.5) + 0.17, s * 1.5], [x1 - 0.5, camber(1.5) + 0.17, s * 1.5], 0.07, 0.05, VARNISH);
    for (let x = x0 + 0.6; x < x1; x += 1.45) close.block(x, camber(1.5), s * 1.5, 0.12, 0.17, 0.05, VARNISH);
  }
  // On the side of the quay a brass lamp between every two windows.
  for (let i = 1; i < 5; i++) {
    const x = mix(x0, x1, i / 5); const f = close.at(x, y1 - 0.24, w); f.box(-0.07, -0.02, 0, 0.07, 0.03, 0.16, BRASS, 'z'); f.at(0, -0.12, 0.09).lathe([[0.001, 0], [0.05, 0.02], [0.055, 0.1]], 10, LAMP);
    b.lamp(x, y1 - 0.32, w + 0.12, 0.7, 1); b.shine(x, y1 - 0.24, w + 0.03, 2.1, 1.7);
  }
  // On the roof: a skylight, flowers, solar panels, the stove pipe.
  {
    const f = fine.at(-1.7, camber(0) - 0.04, 0); f.box(-0.75, 0, -0.5, 0.75, 0.26, 0.5, VARNISH, 'y');
    for (const s of [-1, 1]) {
      const p = f.at(0, 0.26, 0, s > 0 ? 0 : PI); p.flat([[-0.75, 0, 0.52], [0.75, 0, 0.52], [0.75, 0.3, 0], [-0.75, 0.3, 0]], skin(0xffd6a0, OWN.PANE, 0.08, 0, -0.8));
      for (const e of [-0.73, -0.25, 0.25, 0.73]) p.beam([e, 0.01, 0.52], [e, 0.32, 0], 0.05, 0.04, VARNISH); p.flat([[0.75, 0, 0.52], [0.75, 0, 0], [0.75, 0.3, 0]], VARNISH);
      p.flat([[-0.75, 0, 0], [-0.75, 0, 0.52], [-0.75, 0.3, 0]], VARNISH);
    }
    f.beam([-0.8, 0.57, 0], [0.8, 0.57, 0], 0.08, 0.05, VARNISH);
  }
  trough(b, 1.1, camber(0.9) + 0.02, 0.95, 1.5); trough(b, 3, camber(0.9) + 0.02, 0.95, 1.2, false, POT); trough(b, 0.6, camber(0) + 0.03, -0.7, 1.4, false, IRON);
  panels(b, 1.9, camber(0.5) + 0.1, -0.55, 3); stove(b, 5.4, camber(0.7) - 0.02, 0.7); pot(b, 4.5, camber(0.2) + 0.02, 0.35, 0.16, 0.42); pot(b, 4.95, camber(0.4) + 0.02, -0.25, 0.13, 0.34);
  // The companionway and the wheelhouse, varnished every other spring.
  {
    const f = fine.at(x0, 0, 0, -PI / 2); f.plate([[-0.42, y0], [0.42, y0], [0.42, y1 - 0.1], [-0.42, y1 - 0.1]], 0, 0.05, VARNISH); f.box(-0.4, y0 + 0.02, 0.05, -0.02, y1 - 0.14, 0.07, VARNISH, 'z');
    f.box(0.02, y0 + 0.02, 0.05, 0.4, y1 - 0.14, 0.07, VARNISH, 'z');
  }
  {
    const [a, e, z] = [-6.7, -4.15, 1.42]; const [low, sill, head, top] = [deck(-5) - 0.05, 1.02, 1.86, 2.08]; const O = plot(a, -z, e, z); big.walls(O, low, sill, VARNISH, { low: 0.7 });
    big.course(O, sill, [[0.05, -0.05], [0.05, 0], [0, 0.03]], VARNISH); big.walls(O, head, top, VARNISH); big.lid(O, low + 0.35, DECKING, 0.6);
    for (const [p, q] of [[low + 0.35, sill + 0.03], [head, top]]) big.walls(plot(a + 0.05, 0.05 - z, e - 0.05, z - 0.05), p, q, VARNISH, { flip: true, low: 0.6, high: 0.75 });
    for (const [px, pz] of [...O, [(a + e) / 2, z], [(a + e) / 2, -z], [a, 0], [e, 0.45], [e, -0.45]]) big.block(px - sign(px - (a + e) / 2) * 0.05, sill, pz - sign(pz) * 0.05 * (abs(pz) > 1), 0.1, head - sill, 0.1, VARNISH, 'yY');
    plot(a + 0.05, 0.05 - z, e - 0.05, z - 0.05).forEach((p, i, G) => { const q = G[(i + 1) % 4]; glass.flat([[p[0], sill, p[1]], [q[0], sill, q[1]], [q[0], head, q[1]], [p[0], head, p[1]]], GLASS); });
    big.sheet(6, 8, (u, v) => {
      const px = mix(a - 0.28, e + 0.28, u); const pz = mix(z + 0.26, -z - 0.26, v); return [px, top + 0.07 + 0.2 * (1 - ((v - 0.5) * 2) ** 2) * (1 - ((u - 0.5) * 2) ** 4), pz];
    }, cloth(0xd9d3c2, 'FELT', 0.55));
    big.box(a - 0.28, top - 0.03, -z - 0.26, e + 0.28, top + 0.075, z + 0.26, VARNISH, 'Y');
    const m = [e - 0.55, 1.12, 0]; const W = close.at(m[0], m[1], m[2], PI / 2, -0.25);
    W.tube(Array.from({ length: 20 }, (_, i) => [cos((i / 20) * PI * 2) * 0.36, sin((i / 20) * PI * 2) * 0.36, 0]), 0.026, VARNISH, 6, true);
    for (let i = 0; i < 4; i++) { const t = (i / 4) * PI; W.pipe([cos(t) * 0.46, sin(t) * 0.46, 0], [-cos(t) * 0.46, -sin(t) * 0.46, 0], 0.016, VARNISH, 6); }
    W.pipe([0, 0, -0.3], [0, 0, 0.04], 0.05, BRASS, 10, 0.05, true); close.box(e - 0.42, low + 0.35, -0.5, e - 0.1, 1, 0.5, VARNISH, 'y');
    pot(b, e - 0.28, 1, 0.75, 0.1, 0.3); big.box(-5.6, top - 0.09, -0.12, -5.3, top - 0.03, 0.12, LAMP, ''); b.lamp(-5.4, 1.7, 0, 1.6, 0.8);
    { const f = close.at(-4.5, top + 0.2, 0.5); f.pipe([0, 0, 0], [0, 0.16, 0], 0.02, STEEL, 6); f.pipe([-0.1, 0.24, 0], [0.12, 0.26, 0], 0.09, STEEL, 12, 0.1, true); }
    fine.pipe([-6.2, top + 0.15, -0.6], [-6.25, top + 1.9, -0.6], 0.012, CREAM, 5); fine.pipe([-5.2, top + 0.18, 0], [-5.2, top + 0.62, 0], 0.02, CREAM, 6);
    fine.ball(-5.2, top + 0.68, 0, 0.055, CREAM, 8);
    // Frames round the panels, and a door on the quay side.
    for (const s of [-1, 1]) {
      const f = fine.at((a + e) / 2, low, s * z, s > 0 ? 0 : PI); const W = (e - a) / 2;
      for (const [p, q] of [[-W, -W + 0.12], [-0.42, -0.3], [0.3, 0.42], [W - 0.12, W]]) f.box(p, 0.12, 0, q, sill - low - 0.05, 0.03, VARNISH, 'z'); f.box(-W, 0, 0, W, 0.14, 0.035, VARNISH, 'z');
      f.box(-W, sill - low - 0.17, 0, W, sill - low - 0.05, 0.03, VARNISH, 'z');
      if (s > 0) { f.box(0.2, sill - low - 0.36, 0.03, 0.26, sill - low - 0.26, 0.08, BRASS, 'z'); f.box(-0.42, 0.14, 0.02, 0.42, 0.18, 0.05, STEEL, 'z'); }
    }
    for (const [x, s] of [[a, -1], [e, 1]]) {
      const f = fine.at(x, low, 0, (s * PI) / 2); for (const [p, q] of [[-z, -z + 0.12], [-0.06, 0.06], [z - 0.12, z]]) f.box(p, 0.12, 0, q, sill - low - 0.05, 0.03, VARNISH, 'z');
      f.box(-z, sill - low - 0.17, 0, z, sill - low - 0.05, 0.03, VARNISH, 'z'); f.box(-z, 0, 0, z, 0.14, 0.035, VARNISH, 'z');
    }
  }
  // Bow and stern: windlass, bitts, rope, rudder with its tiller, and boards on the sides that kept the barge from drifting.
  {
    const y = deck(8); const f = fine.at(7.7, y, 0); f.pipe([0, 0.42, -0.5], [0, 0.42, 0.5], 0.17, coat(0x2f5a46, 0.3), 14, 0.17, true);
    for (const s of [-1, 1]) {
      f.box(-0.14, 0, s * 0.55 - 0.05, 0.14, 0.66, s * 0.55 + 0.05, IRON, 'y'); f.pipe([0, 0.42, s * 0.6], [0, 0.42, s * 0.78], 0.09, STEEL, 10, 0.09, true);
      f.beam([0, 0.42, s * 0.78], [0.24, 0.62, s * 0.82], 0.03, 0.04, IRON);
    }
    fine.at(8.9, deck(8.9), 0).lathe([[0.16, 0], [0.16, 0.05], [0.13, 0.06], [0.13, 0.5], [0.17, 0.52], [0.17, 0.58], [0.05, 0.62]], 12, IRON);
    close.at(7, deck(7), -1.1).lathe([[0.3, 0], [0.34, 0.06], [0.32, 0.14], [0.2, 0.15], [0.17, 0.08]], 16, ROPE);
  }
  pot(b, 6.75, deck(6.8), 0.95, 0.2, 0.55); pot(b, 7.1, deck(7.1), 1.45, 0.14, 0.4); pot(b, -7.4, deck(-7.4), 1.7, 0.18, 0.5);
  for (const [x, z] of [[-8.6, 1.35], [-8.6, -1.35], [8.3, 1.2], [8.3, -1.2]]) for (const e of [-0.16, 0.16]) fine.at(x + e, deck(x), z).lathe([[0.07, 0], [0.07, 0.34], [0.1, 0.36], [0.1, 0.42], [0.03, 0.44]], 10, IRON);
  {
    const f = big.at(-10.12, 0, 0); f.box(-0.42, -2.7, -0.05, 0.05, -0.3, 0.05, VARNISH, ''); f.box(-0.3, -0.3, -0.08, 0.06, 0.18, 0.08, VARNISH, 'y');
    fine.beam([-10.2, 0.1, 0], [-7.5, 0.34, 0], 0.13, 0.13, VARNISH, { w1: 0.07, h1: 0.07 });
    for (const t of [0.5, 0.62, 0.74]) fine.beam([mix(-10.2, -7.5, t), mix(0.1, 0.34, t), 0], [mix(-10.2, -7.5, t + 0.05), mix(0.1, 0.34, t + 0.05), 0], 0.115, 0.115, CREAM);
  }
  fine.pipe([-9.6, deck(-9.6), 0.35], [-9.95, 1.75, 0.35], 0.022, CREAM, 6);
  // The flag: three strips of cloth, each seen from both sides.
  [0x2c4a7a, 0xe6e1d2, 0xa83226].forEach((color, i) => {
    for (const back of [0, 1]) fine.sheet(8, 1, (u, v) => {
      const q = back ? 1 - u : u; return [-9.93 - q * 0.95, 1.68 - (1 - (i + v) / 3) * (0.52 - 0.12 * q) - 0.18 * q * q, 0.35 + 0.07 * sin(q * 7) * q];
    }, skin(color, OWN.CANVAS, 0.8));
  });
  for (const s of [-1, 1]) {
    const f = fine.at(3.7, rim(3.7) - 0.28, s * 2.76, s > 0 ? 0 : PI, 0, s > 0 ? PI + 0.3 : -0.3);
    f.plate([...arc(2.45, 0, 0.72, -PI / 2, PI / 2, 9), ...arc(0, 0, 0.27, PI / 2, (PI * 3) / 2, 6)], -0.035, 0.035, VARNISH, { back: true }); f.box(-0.12, -0.2, 0.035, 0.7, 0.2, 0.05, IRON, 'z');
    f.at(0, 0, 0.05, 0, PI / 2).lathe([[0.07, 0], [0.07, 0.03], [0.02, 0.05]], 10, STEEL);
  }
  for (const x of [-7.4, 0.9, 6]) {
    const f = fine.at(x, -1.42, half(x, -1.42) + 0.1, 0, PI / 2);
    f.lathe([[0.16, 0.06], [0.2, 0.1], [0.3, 0.09], [0.33, 0], [0.3, -0.09], [0.2, -0.1], [0.16, -0.06], [0.16, 0.06]].reverse(), 18, RUBBER);
    fine.pipe([x, -1.14, half(x, -1.42) + 0.1], [x, rim(x), half(x, rim(x)) + 0.02], 0.014, ROPE, 5);
  }
  { const f = b.wall(x1, w, x1, -w, deck(6.6), 1); bicycle(f, 1.35, 0, rng); } gangway(b, BARGE.gate, deck(BARGE.gate) + 0.16); moor(b, [8.3, deck(8.3) + 0.36, 1.3], 11.2);
  moor(b, [8.3, deck(8.3) + 0.3, 1.3], 4.6, 0.2); moor(b, [-8.6, deck(-8.6) + 0.36, 1.45], -11.4); bulbs(b, [-4.3, 2.2, 1.5], [6.2, 1.95, 1.55], 12, 0.28);
  fine.beam([6.2, y1 + 0.1, 1.55], [6.2, 1.98, 1.55], 0.045, 0.045, VARNISH);
}

// ---- The ark ----
function ark(b) {
  const { big, fine, rng, roof: kind } = b; const X = ARK.long / 2; const Z = ARK.wide / 2; const TRAY = cloth(0x8b897f, 'CONCRETE', 0.9); const Y = -1.02; const TRIM = kind === 'sun' ? 0x2a3033 : 0xe9e4d4; const FRAME = skin(TRIM, CLOTH.PLAIN, 0.45);
  big.box(-X, -2.9, -Z, X, Y - 0.14, Z, TRAY, 'yY', 0.55); big.course(plot(-X, -Z, X, Z), Y - 0.14, [[0, 0], [0.05, 0.01], [0.05, 0.12], [0.02, 0.14], [-0.6, 0.14]], TRAY);
  big.course(plot(-X, -Z, X, Z), -2.42, [[0.012, 0], [0.012, 0.4], [0.004, 0.46]], cloth(0x3a4630, 'FELT', 0.7)); big.lid(plot(-8.4, -2.6, 8.4, 2.6), Y + 0.012, DECKING, 0.9);
  // The house: boards in the owner's colour, wide windows, glass doors to the terrace at the end.
  const [x0, x1, w, y1] = [-4.7, 7.3, 2.06, 1.5]; const h = y1 - Y; const modern = kind === 'sun';
  const L = { ...LOOK, w: modern ? 1.9 : 1.35, h: modern ? 1.6 : 1.25, lift: modern ? 0.02 : 0.16, across: 2, up: 1, wood: modern ? 0.05 : 0.08, deep: 0.08, transom: kind === 'gable' ? 0.74 : 0, sill: !modern, cloth: modern ? CLOTH.WOOD : CLOTH.BOARDS, color: b.color, frame: TRIM, trim: TRIM, room: 1, share: 1, drape: 1, seed: 7 + rng.int(0, 80) };
  const door = { ...L, w: 1.55, h: 2.06, lift: -0.18, across: 2, sill: false, share: 2 };
  const south = b.wall(x0, w, x1, w, Y, h); const d = 3.4; south.patch(0, 0, d - 0.62, h, L, 1); south.patch(d - 0.62, 0, d + 0.62, h, { ...L, w: 0 });
  south.patch(d + 0.62, 0, south.len, h, { ...L, seed: awake(south.c.walls, 3, 2, L.seed) }, modern ? 3 : 4); b.wall(x1, -w, x0, -w, Y, h, { ...L, seed: L.seed + 7 }, modern ? 5 : 6);
  b.wall(x0, -w, x0, w, Y, h, door, 2); b.wall(x1, w, x1, -w, Y, h, { ...L, seed: L.seed + 12 }, 2);
  {
    const f = fine.at(x0 + d, Y, w); const C = coat([0x2f4a3c, 0x7a2a22, 0x23384a][rng.int(0, 2)], 0, 0.35); f.box(-0.52, 0, 0, 0.52, 2.16, 0.05, FRAME, 'z');
    f.box(-0.43, 0.04, 0.05, 0.43, 2.08, 0.075, C, 'z'); f.flat([[-0.27, 1.1, 0.08], [0.27, 1.1, 0.08], [0.27, 1.9, 0.08], [-0.27, 1.9, 0.08]], skin(0xffd6a0, OWN.PANE, 0.1, 0, -0.9));
    f.box(0.32, 0.98, 0.075, 0.36, 1.1, 0.13, STEEL, 'z'); f.box(-0.4, 0, 0.05, 0.4, 0.03, 0.5, RUBBER, ''); f.box(-0.8, 1.87, 0.02, -0.69, 2.01, 0.1, LAMP, 'z');
    f.box(-0.82, 2.01, 0, -0.67, 2.04, 0.12, IRON, 'z'); f.box(-0.82, 1.84, 0, -0.67, 1.87, 0.12, IRON, 'z'); b.lamp(x0 + d - 0.74, Y + 1.95, w + 0.16, 1.1, 1.1);
    const n = b.prints.text(b.name, { w: 384, h: 72, paper: '#243a3a', ink: '#f1ead6', font: 'italic 700 {h}px Georgia, serif', size: 0.62 }); f.box(1, 1.92, 0, 2.5, 2.22, 0.035, VARNISH, 'z');
    f.flat([[1.03, 1.95, 0.037], [2.47, 1.95, 0.037], [2.47, 2.19, 0.037], [1.03, 2.19, 0.037]], print(-0.3), 1, n);
  }
  for (const [x, z] of [[x0, w], [x0, -w], [x1, w], [x1, -w]]) big.block(x, Y, z, 0.13, h, 0.13, FRAME, 'yY'); big.course(plot(x0, -w, x1, w), Y, [[0.03, 0], [0.03, 0.14], [0, 0.17]], cloth(0x4a4e50, 'PLAIN', 0.7));
  // The roof.
  const e = 0.34; const O = plot(x0 - e, -w - e, x1 + e, w + e); let top = y1 + 0.24;
  if (kind === 'moss' || kind === 'sun') {
    big.course(O, y1, [[-0.4, 0], [0, 0], [0, 0.24], [-0.09, 0.24], [-0.09, 0.17]], FRAME);
    big.lid(O.map(([x, z]) => [x - sign(x) * 0.02, z]), y1 + 0.18, kind === 'moss' ? cloth(0x66733a, 'GRAVEL', 0.95) : cloth(0x5b5c5a, 'FELT', 0.85)); top = y1 + 0.18;
  }
  if (kind === 'gable') {
    const r = y1 + 0.86; const TILE = cloth(0x8f4630, 'TILES', 0.75);
    for (const s of [-1, 1]) {
      const f = big.at(0, 0, 0, s > 0 ? 0 : PI); const [a, q] = s > 0 ? [x0 - e, x1 + e] : [-x1 - e, -x0 + e];
      f.sheet(1, 6, (u, v) => { const z = mix(w + e, 0, v); return [mix(a, q, u), mix(y1 - 0.1, r, v), z]; }, TILE);
      f.beam([a, y1 - 0.14, w + e], [q, y1 - 0.14, w + e], 0.12, 0.1, coat(0xc9c4b4, 0.1));
      f.flat([[a, y1 - 0.2, w + e - 0.03], [a, r - 0.1, 0], [q, r - 0.1, 0], [q, y1 - 0.2, w + e - 0.03]], FRAME, 0.6); const g = big.at(s > 0 ? x1 : x0, 0, 0, (s * PI) / 2);
      g.flat([[-w, y1, 0], [w, y1, 0], [0, r - 0.12, 0]], { ...skin(b.color, CLOTH.BOARDS, 0.7) });
      for (const k of [-1, 1]) g.beam([k * (w + e), y1 - 0.12, e], [0, r - 0.02, e], 0.05, 0.2, FRAME, { up: [0, 1, 0] });
      g.at(0, y1 + 0.36, 0.01).plate(arc(0, 0, 0.22, 0, PI * 2 - 0.3, 14), 0, 0.02, skin(0xffd6a0, OWN.PANE, 0.08, 0, -0.8));
    }
    big.beam([x0 - e, r + 0.02, 0], [x1 + e, r + 0.02, 0], 0.24, 0.09, cloth(0x7a3b28, 'TILES', 0.75)); top = r - 0.45;
  }
  if (kind === 'round') {
    const r = (z) => y1 - 0.06 + 0.86 * (1 - (z / (w + e)) ** 2);
    big.sheet(1, 16, (u, v) => { const z = mix(w + e, -w - e, v); return [mix(x0 - e, x1 + e, u), r(z) + 0.05, z]; }, cloth(0x7d8a88, 'ZINC', 0.42, 0.35));
    for (let x = x0 - e + 0.3; x < x1 + e; x += 0.62) fine.tube(Array.from({ length: 13 }, (_, i) => {
      const z = mix(w + e, -w - e, i / 12); return [x, r(z) + 0.055, z];
    }), 0.018, cloth(0x7d8a88, 'PLAIN', 0.42, 0.35), 4);
    for (const s of [-1, 1]) {
      const g = big.at(s > 0 ? x1 : x0, 0, 0, (s * PI) / 2); const A = Array.from({ length: 15 }, (_, i) => { const z = mix(w + e, -w - e, i / 14); return [z, r(z)]; });
      g.plate([[-w, y1 - 0.05], [w, y1 - 0.05], ...A.filter(([z]) => abs(z) < w)], 0, 0, skin(b.color, CLOTH.BOARDS, 0.7), { sides: false }); g.strip(A, 0.17, 0, e, FRAME);
      g.at(0, y1 + 0.3, 0.01).plate(arc(0, 0, 0.27, 0, PI * 2 - 0.3, 14), 0, 0.02, skin(0xffd6a0, OWN.PANE, 0.08, 0, -0.8));
    }
    top = y1 + 0.55;
  }
  if (kind === 'moss') {
    fine.at(1.2, top, -0.2).lathe([[0.62, 0], [0.62, 0.16], [0.55, 0.3], [0.3, 0.44], [0.001, 0.48]], 20, skin(0xffd6a0, OWN.PANE, 0.1, 0, -0.7)); trough(b, -2.2, top, 1.3, 1.8);
    trough(b, 5.6, top, 1.3, 1.6, false, POT); stove(b, 3.6, top, -0.9); panels(b, 4.8, top + 0.12, -0.5, 2);
  }
  if (kind === 'sun') { panels(b, -3.4, top + 0.14, 0.35, 5); panels(b, 3.6, top + 0.14, 0.35, 3); stove(b, 6.6, top, -1.2, 1); } if (kind === 'gable') stove(b, 4.4, top, -0.95, 1.5);
  if (kind === 'round') stove(b, 2.6, top, -1.05, 1.4);
  // The terrace: a table, somewhere to sit, plants, a rail round it and bulbs overhead.
  const PAINTED = coat([0x2f6a6a, 0xb0442e, 0xd8d2c0, 0x3a5a8a][rng.int(0, 3)], 0.05, 0.45); table(b, -6.7, Y, 0.3, PAINTED); chair(b, -7.45, Y, 0.35, PI / 2, PAINTED);
  chair(b, -5.85, Y, 0.1, -PI / 2, PAINTED); trough(b, -8.15, Y, 1.35, 1.7, true); trough(b, -8.15, Y, -1.4, 1.6, true); pot(b, -5.2, Y, 2.3, 0.2, 0.6); pot(b, -5.05, Y, -2.3, 0.18, 0.7);
  pot(b, 7.85, Y, 1.9, 0.2, 0.55); b.rail([-8.42, Y, 2.62], [-8.42, Y, -2.62], 0.95); b.rail([-8.42, Y, -2.62], [-4.5, Y, -2.62], 0.95); b.rail([-8.42, Y, 2.62], [-2.2, Y, 2.62], 0.95);
  for (const z of [-2.55, 2.55]) fine.beam([-8.3, Y, z], [-8.3, Y + 2.5, z], 0.06, 0.06, VARNISH); bulbs(b, [-8.3, Y + 2.45, 2.55], [x0, y1 - 0.1, 2], 7);
  bulbs(b, [-8.3, Y + 2.45, -2.55], [x0, y1 - 0.1, -2], 7);
  if (kind !== 'moss') {
    const f = fine.at(-7.6, Y, -1.5); f.pipe([0, 0, 0], [0, 2.35, 0], 0.025, CREAM, 6);
    f.lathe([[0.05, 0.75], [0.13, 1.1], [0.05, 2.3], [0.01, 2.34]], 10, skin([0xc8452e, 0xd9a02e, 0x2f6a6a][rng.int(0, 2)], OWN.CANVAS, 0.8));
  }
  { const f = b.wall(2.5, w, x1, w, Y, 1); bicycle(f, 3.2, 0, rng); bicycle(f, 1.5, 0, rng); } gangway(b, ARK.gate, Y + 0.12);
  for (const x of [-8.1, 8.1]) for (const z of [-2.35, 2.35]) {
    const f = fine.at(x, Y, z); f.block(0, 0, 0, 0.1, 0.3, 0.1, IRON); f.pipe([-0.18, 0.22, 0], [0.18, 0.22, 0], 0.035, IRON, 8, 0.035, true);
  }
  moor(b, [8.1, Y + 0.22, 2.4], 10.6); moor(b, [8.1, Y + 0.22, 2.4], 5, 0.15); moor(b, [-8.1, Y + 0.22, 2.4], -10.8); moor(b, [-8.1, Y + 0.22, 2.4], -4.4, 0.15);
  if (kind !== 'sun') sloop(b, rng.pick([0x9a3a2c, 0x2c5a72, 0xd9d2bf]));
}
// A rowing boat on the water side.
function sloop(b, color) {
  const f = b.fine.at(3.4, 0, -3.62, 0.04); const O = coat(color, 0, 0.4);
  const H = (u, v, d = 0) => {
    const a = PI - 2 * PI * u; const x = cos(a) * (1.5 + 0.35 * v - d); const w = (0.35 + 0.35 * v ** 0.6 - d) * (1 - max(0, cos(a)) ** 3.4) ** 0.8 * (1 - 0.3 * max(0, -cos(a)) ** 6);
    return [x, -2.42 + v * 0.62 + 0.1 * max(0, cos(a)) ** 3 * v, sign(sin(a)) * max(0.001, w) * min(1, abs(sin(a)) * 3)];
  };
  f.sheet(36, 4, (u, v) => H(u, v), O, { ringU: true }); f.sheet(36, 3, (u, v) => H(1 - u, 0.25 + v * 0.75, 0.05), DECKING, { ringU: true, shade: 0.7 });
  f.tube(Array.from({ length: 36 }, (_, i) => H(i / 36, 1, 0.02)), 0.03, VARNISH, 5, true); f.box(-1.4, -2.24, -0.4, 1.2, -2.2, 0.4, DECKING, 'y', 1);
  for (const x of [-0.9, 0.1, 0.9]) f.box(x - 0.13, -1.98, -0.6, x + 0.13, -1.94, 0.6, VARNISH, ''); f.beam([-1.2, -1.88, 0.25], [1.1, -1.86, 0.18], 0.04, 0.04, VARNISH);
  b.fine.tube(sag([5.1, -1.76, -3.55], [6.4, -0.82, -2.6], 0.15), 0.015, ROPE, 5);
}
