// What lies on the stalls of the market: cheese, fish, flowers, fruit and bread, with the prices.
import { K } from './finish.js';
import { made, rounded } from './smith.js';
import { makeRng } from '../core/util.js';

const PI = Math.PI; const GREY = made(0x97897a, K.WOOD, 0.8); const BLACK = made(0x101112, K.PLASTIC, 0.3); const PRINT = made(0xffffff, K.PRINT, 0.5); const rng = makeRng(90210);
const shade = (c, f) => [16, 8, 0].reduce((s, b) => s | (Math.min(255, Math.round(((c >> b) & 255) * f)) << b), 0);
// Everything stands on the counter, which slopes a little to the front and has a lamp above it.
const goods = (lay) => ({ near: 34, far: 150, shadow: false, make(g, at) { g.lit = 0.45; g.at(0, 0.83, 0.1, () => lay(g, at), 0, 0.1); } });
// A card with a price: on a stick that goes so far down, or leaning on what it is about.
function price(g, at, name, x, y, z, stick) { if (g.fine) g.at(x, y, z, () => { if (stick) g.board(0, -stick, -0.004, 0.012, stick + 0.06, 0.006, GREY); g.plate(rounded(0.13, 0.082, 0.006, 1), -0.002, 0, made(0xf2efe4, K.PLASTIC, 0.6)); g.print(0, 0, 0.0008, 0.128, 0.078, at[`card:${name}`], PRINT); }, 0, -0.25); }

// ---- fish on ice ----
// One fish on its side with its head towards +z: a dark back, a light belly, an eye, a fin and a forked tail. l: its length without the tail.
function fish(g, l, back, belly) {
  const w = (t) => 0.13 * l * (t < 0.6 ? 0.24 + 0.76 * Math.sin((t / 0.6) * PI * 0.5) : Math.sqrt(Math.max(0.0004, 1 - ((t - 0.6) / 0.4) ** 2))); const dark = made(back, K.PLASTIC, 0.2, 0.35);
  for (const [a, b, s] of [[0, 1.25, dark], [1.25, PI, made(belly, K.PLASTIC, 0.16, 0.45)]]) g.sheet((u, v) => { const e = a + (b - a) * u; return [Math.cos(e) * w(v), Math.sin(e) * w(v) * 0.5, (v - 0.5) * l]; }, 2, 8, s);
  if (!g.fine) return; const y = 0.012 * l; const up = (...p) => g.poly(p.map(([a, b]) => [a * l, y + 0.02 * l, b * l]), dark);
  up([0, -0.47], [0.13, -0.68], [0, -0.6], [-0.13, -0.68]); up([0.1, 0.12], [0.18, 0], [0.1, -0.14]); g.turn(0.045 * l, 0.045 * l, 0.39 * l, [[0.02 * l, 0], [0.001, 0.008 * l]], BLACK, { seg: 6, cap: false });
}
// What each tray holds, laid on the ice at height y around the middle.
const CATCH = {
  Haring: (g, y) => { for (let k = 0; k < 14; k++) g.at(k % 2 ? 0.13 : -0.15, y + 0.004, -0.33 + (k >> 1) * 0.108 + rng.range(-0.008, 0.008), () => fish(g, 0.21, 0x2c4456, 0x9db0bb), PI / 2 + rng.range(-0.13, 0.13)); },
  // Slices of salmon with the lines of fat in them.
  Zalm: (g, y) => { const pink = made(0xe2703e, K.PLASTIC, 0.3); const fat = made(0xf0b08c, K.PLASTIC, 0.35); for (let k = 0; k < 6; k++) g.at(rng.range(-0.02, 0.02), y - 0.004, -0.31 + k * 0.124, () => {
    const dome = (a, b) => 0.034 * Math.sqrt(Math.max(0, 1 - b ** 4)) * Math.sqrt(Math.max(0, 1 - a ** 6)); g.sheet((u, v) => { const a = u * 2 - 1; const b = 1 - v * 2; return [a * 0.235, dome(a, b), b * 0.054]; }, 10, 6, pink);
    if (g.fine) for (let j = 0; j < 9; j++) { const a = -0.8 + j * 0.2; const p = (d, b) => { const e = a + d + 0.09 * (1 - Math.abs(b) * 2); return [e * 0.235, dome(e, b) + 0.0016, b * 0.054]; }; for (let i = -2; i < 2; i++) g.poly([p(0, (i + 1) / 3), p(0.022, (i + 1) / 3), p(0.022, i / 3), p(0, i / 3)], fat); }
  }, rng.range(-0.06, 0.06)); },
  Paling: (g, y) => { const s = made(0x6e4c26, K.PLASTIC, 0.2, 0.1); for (let k = 0; k < 9; k++) { const f = rng.range(0, 6); const z = -0.34 + k * 0.085; g.pipe(Array.from({ length: 8 }, (_, i) => [-0.25 + i * 0.071, y + 0.012, z + 0.016 * Math.sin(i * 0.9 + f)]), [0.004, 0.01, 0.014, 0.017, 0.018, 0.018, 0.015, 0.006], s, { seg: 7 }); } },
  // A heap of shrimps, each a small curl.
  Garnalen: (g, y) => {
    const e = (a, b) => y - 0.03 + 0.085 * Math.max(0, 1 - (a / 0.28) ** 2 - (b / 0.4) ** 2); g.sheet((u, v) => { const a = (u - 0.5) * 0.54; const b = (0.5 - v) * 0.76; return [a, e(a, b), b]; }, 10, 12, made(g.fine ? 0xa45f49 : 0xd08468, K.STONE, 0.5)); if (!g.fine) return;
    for (let k = 0; k < 170; k++) { const a = k * 2.4; const q = Math.sqrt((k + 0.5) / 170) * 1.03; const [x, z] = [Math.cos(a) * q * 0.25, Math.sin(a) * q * 0.35]; g.at(x, e(x, z) + 0.009, z, () => g.pipe([[-0.018, 0, -0.008], [-0.008, 0.004, 0.009], [0.009, 0.004, 0.009], [0.02, 0, -0.006]], [0.0035, 0.0065, 0.006, 0.002], made(shade(0xe08a6c, rng.range(0.8, 1.15)), K.PLASTIC, 0.3), { seg: 4, caps: false }), rng.range(0, 6), rng.range(-0.3, 0.3), rng.range(-0.3, 0.3), 1.35); }
  },
};

// ---- flowers ----
const BLOOMS = [[0xe0456c, 'tulip'], [0xf0b41e, 'sun'], [0xe8622a, 'tulip'], [0x8e4ac0, 'tulip'], [0xf2ebdf, 'rose'], [0xb81c26, 'rose']]; const GREENS = [0x3f6430, 0x527a3a, 0x466e34];
// Heads that look up; s: their colour, deep: the same in the shade of the petals.
const HEADS = {
  tulip: (g, s, deep) => { g.turn(0, 0, 0, [[0.005, -0.004], [0.022, 0.006], [0.027, 0.026], [0.017, 0.055]], s, { seg: 6, cap: false }); g.turn(0, 0, 0, [[0.017, 0.055], [0.001, 0.034]], deep, { seg: 6, cap: false }); },
  rose: (g, s, deep) => { g.turn(0, 0, 0, [[0.006, -0.02], [0.03, -0.006], [0.036, 0.012], [0.028, 0.02]], s, { seg: 8, cap: false }); g.turn(0, 0, 0, [[0.028, 0.02], [0.021, 0.01]], deep, { seg: 8, cap: false }); g.turn(0, 0, 0, [[0.021, 0.01], [0.021, 0.022], [0.013, 0.027]], s, { seg: 7, cap: false }); g.turn(0, 0, 0, [[0.013, 0.027], [0.001, 0.014]], deep, { seg: 7, cap: false }); },
  sun: (g, s, deep) => {
    for (let k = 0; k < 13; k++) { const a = (k / 13) * 2 * PI; const p = (d, r, y) => [Math.sin(a + d) * r, y, Math.cos(a + d) * r]; const q = [[0, 0, 0], p(-0.2, 0.042, 0.008), p(0, 0.062, 0.003), p(0.2, 0.042, 0.008)]; g.poly(q, s); g.poly(q.reverse(), deep); }
    g.turn(0, 0.003, 0, [[0.024, 0], [0.02, 0.01], [0.001, 0.013]], made(0x3c2412, K.STONE, 0.9), { seg: 8, cap: false });
  },
};
// A bunch in a bucket: stems that spread from its foot, leaves, and the heads in a dome above them.
function bunch(g, x, y, z, [color, kind]) {
  if (!g.fine) { g.turn(x, y, z, [[0.07, 0.2], [0.13, 0.36]], made(GREENS[1], K.LEAF, 0.7), { seg: 6, cap: false }); g.ball(x, y + 0.42, z, 0.15, made(color, K.LEAF, 0.6), { seg: 6, rows: 4, sy: 0.7 }); return; }
  const n = kind === 'sun' ? 8 : 14; const wide = kind === 'sun' ? 0.15 : 0.16; const stem = made(GREENS[1], K.LEAF, 0.6);
  for (let k = 0; k < n; k++) {
    const a = k * 2.4 + rng.range(-0.2, 0.2); const q = wide * Math.sqrt((k + 0.35) / n); const h = 0.49 - 0.11 * (q / wide) ** 2 + rng.range(-0.015, 0.015); const [c, d] = [Math.sin(a), Math.cos(a)]; const head = [x + c * q, y + h, z + d * q]; const f = rng.range(0.86, 1.12);
    g.pipe([[x + c * q * 0.2, y + 0.1, z + d * q * 0.2], [x + c * q * 0.5, y + 0.27, z + d * q * 0.5], head], 0.0038, stem, { seg: 4, caps: false });
    g.at(...head, () => HEADS[kind](g, made(shade(color, f), K.LEAF, 0.55), made(shade(color, f * 0.55), K.LEAF, 0.7)), a, q * 3.2);
  }
  // Tulips have blades that rise out of the bucket and bend over, the others small leaves along their stems.
  if (kind === 'tulip') for (let k = 0; k < 11; k++) {
    const a = k * 0.571 + rng.range(-0.2, 0.2); const [c, d] = [Math.sin(a), Math.cos(a)]; const r = k % 2 ? 1 : 0.7; const s = made(GREENS[k % 3], K.LEAF, 0.55);
    g.sheet((u, v) => { const w = (u - 0.5) * 0.05 * Math.sin((0.12 + v * 0.84) * PI); const q = (0.05 + 0.13 * v * v) * r; const h = 0.18 + 0.27 * v - 0.09 * v * v * r; return [x + c * q + d * w, y + h, z + d * q - c * w]; }, 1, 4, s, { thick: 0.0006, ao: (u, v) => 0.6 + 0.4 * v });
  } else g.leaves(x, y + 0.33, z, 0.13, 0.07, 0.13, 44, 0.055, GREENS, rng);
}

// ---- fruit ----
function crate(g, x, y, z, w, h, d) {
  if (!g.fine) { g.board(x, y, z, w, h * 0.7, d, GREY); return; } for (const k of [-1, 1]) { for (const j of [0.05, 0.56]) { g.board(x, y + h * j, z + k * (d / 2 - 0.006), w, h * 0.38, 0.011, GREY, 0.002); g.board(x + k * (w / 2 - 0.006), y + h * j, z, 0.011, h * 0.38, d - 0.02, GREY, 0.002); } for (const i of [-1, 1]) g.board(x + k * (w / 2 - 0.02), y, z + i * (d / 2 - 0.02), 0.02, h, 0.02, GREY, 0.002, 0.5); } g.board(x, y, z, w - 0.02, 0.012, d - 0.02, GREY, 0, 0.45);
}
// It lies in rows, with a few on top of the others. close: where a buyer looks at it.
function fruit(g, x, y, z, w, d, r, color, close) {
  if (!g.fine) { g.board(x, y, z, w, r * 2 + 0.03, d, made(color, K.PLASTIC, 0.5)); return; } g.board(x, y, z, w, r * 0.9, d, made(shade(color, 0.5), K.PLASTIC, 0.6), 0, 0.4); const nx = Math.floor(w / (r * 2)); const nz = Math.floor(d / (r * 2));
  const one = (a, b, h) => g.ball(a, h, b, r * rng.range(0.93, 1.05), made(shade(color, rng.chance(0.2) ? 1.25 : rng.range(0.8, 1.1)), K.PLASTIC, 0.35), { seg: close ? 12 : 8, rows: close ? 5 : 3, from: -0.35, ao: h > y + r * 1.4 ? 1 : 0.75 });
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) one(x - w / 2 + (i + (j % 2 ? 0.7 : 0.3)) * (w / nx) + rng.range(-1, 1) * r * 0.25, z - d / 2 + (j + 0.5) * (d / nz) + rng.range(-1, 1) * r * 0.15, y + r * rng.range(0.95, 1.15)); for (let k = 0; k < (nx * nz) / 4; k++) one(x + rng.range(-0.36, 0.36) * w, z + rng.range(-0.34, 0.34) * d, y + r * 2.5);
}
// Bananas on blue paper, in hands that are joined at one end.
function bananas(g, x, y, z) {
  if (!g.fine) { g.board(x, y, z, 0.42, 0.11, 0.32, made(0xe0b22c, K.PLASTIC, 0.5)); return; }
  g.board(x, y - 0.02, z, 0.46, 0.01, 0.36, made(0x3b5688, K.STONE, 0.9), 0); for (const [a, b, h, turn] of [[-0.12, -0.07, 0, 0.08], [0.1, -0.07, 0, 3.06], [-0.1, 0.07, 0, 3.2], [0.12, 0.07, 0, -0.08], [0, 0, 0.045, 0.7]]) g.at(x + a, y + h, z + b, () => {
    for (let k = 0; k < 6; k++) { const e = (k - 2.5) * 0.034; const s = made(shade(0xe6b82e, rng.range(0.9, 1.08)), K.PLASTIC, 0.45); g.pipe([-1, -0.65, 0, 0.6, 0.95, 1.12].map((t) => [e * (1 - 0.62 * Math.max(0, t) ** 2) + 0.02 * t * t, 0.01 + 0.034 * t * t, t * 0.09]), [0.005, 0.015, 0.018, 0.0145, 0.006, 0.005], s, { seg: 6 }); }
    g.ball(0.022, 0.054, 0.1, 0.016, made(0x5c4a1c, K.STONE, 0.8), { seg: 6, rows: 3 });
  }, turn);
}
const FRUIT = [['Elstar', 0.037, 0xb02a1c], ['Perziken', 0.042, 0xcf5a30], ['Granny', 0.036, 0x86a52e], ['Abrikozen', 0.028, 0xe0902a], ['Bananen']];

// ---- bread ----
// A loaf, lying on its flat underside unless it leans. cuts: where the crust was cut before it went into the oven, along the loaf from -1 to 1, and which way.
function loaf(g, x, y, z, yaw, [w, h, l], color, cuts, lean = 0) {
  const c = shade(color, rng.range(0.9, 1.1)); const pale = made(shade(c, 1.5), K.STONE, 0.8);
  g.at(x, y, z, () => {
    g.at(0, 0, 0, () => g.ball(0, 0, 0, 1, made(c, K.STONE, 0.6), { seg: 14, rows: 6, from: lean ? -1 : -0.3 }), 0, 0, 0, [w, h, l]); if (!g.fine) return;
    for (const [t, d] of cuts) g.sheet((u, v) => { const a = (u - 0.5) * 1.3; const e = (0.5 - v) * 0.2 * Math.sin((0.06 + u * 0.88) * PI); const X = a * Math.cos(d) - e * Math.sin(d); const Z = t + (a * Math.sin(d) + e * Math.cos(d)) * (w / l) ** 0.5; return [X * w, h * Math.sqrt(Math.max(0, 1 - X * X - Z * Z)) + 0.0018, Z * l]; }, 6, 1, pale);
  }, yaw, lean);
}
const ACROSS = [-0.6, -0.3, 0, 0.3, 0.6].map((t) => [t, 0.75]);
function basket(g, x, r, cloth) {
  const cane = made(0xa57a44, K.WICKER, 0.8); const rim = made(0x8a6234, K.WICKER, 0.8); const o = { seg: 24, cap: false, sz: 1.35 }; g.turn(x, 0, 0, [[r * 0.74, 0], [r * 0.94, 0.09], [r, 0.12]], cane, o); g.turn(x, 0, 0, [[r, 0.112], [r * 1.06, 0.122], [r * 1.04, 0.138], [r * 0.96, 0.134], [r * 0.95, 0.12]], rim, o);
  g.turn(x, 0, 0, [[r * 0.95, 0.12], [r * 0.9, 0.08]], cane, { ...o, ao: 0.7 }); g.turn(x, 0, 0, [[r * 0.93, 0.09], [r * 0.72, 0.03], [0.001, 0.026]], made(cloth, K.CLOTH, 0.9), { ...o, ao: 0.75 });
}

// The stalls in the market hall, from north to south and each time the western one first: what lies on them, and the name that hangs above it, on what colour and in what colour.
export const STALLS = [
  ['cheese', 'KAAS', '#f2c230', '#4a2a08'], ['fish', 'VIS', '#1f5f8a', '#ffffff'], ['flowers', 'BLOEMEN', '#c23a7a', '#ffffff'], ['fruit', 'FRUIT', '#d8402c', '#fff4d8'], ['bread', 'BROOD', '#8a4a1c', '#ffe9c0'],
  ['cheese', 'GEITENKAAS', '#5a3a1c', '#f2d9a0'], ['fish', 'HARING', '#e8e4d8', '#b02020'], ['flowers', 'TULPEN', '#5f7a24', '#fff8d8'], ['fruit', 'GROENTE', '#2f7a3a', '#ffffff'], ['bread', 'STROOPWAFELS', '#e08a1c', '#3a1a04'],
];
export const GOODS = {
  cheese: goods((g, at) => {
    const wheel = [[0.17, 0], [0.19, 0.02], [0.196, 0.055], [0.19, 0.092], [0.17, 0.112]]; const rind = [0xd99a26, 0xc9801c, 0x9c2a1c];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < (j ? 1 : 2 + (i % 2)); l++) g.turn(-1.12 + i * 0.45 + rng.range(-0.015, 0.015), l * 0.115, -0.3 + j * 0.42, wheel, made(rind[(i * 2 + j + (l % 2)) % 7 > 4 ? 2 : (i + l) % 2], K.PLASTIC, 0.35), { seg: 20, twist: rng.range(0, 3) });
    // One is cut.
    g.turn(0.9, 0.113, 0.12, wheel, made(rind[0], K.PLASTIC, 0.35), { seg: 16, arc: [0.6, 5.2] }); g.turn(0.9, 0.225, 0.12, [[0.17, 0], [0.001, 0.001]], made(rind[0], K.PLASTIC, 0.35), { seg: 14, cap: false, arc: [0.6, 5.2] });
    for (const a of [0.6, 5.2]) g.at(0.9, 0.113, 0.12, () => g.poly(a < 1 ? [[0, 0, 0], [0, 0, 0.18], [0, 0.112, 0.18], [0, 0.112, 0]] : [[0, 0, 0.18], [0, 0, 0], [0, 0.112, 0], [0, 0.112, 0.18]], made(0xe8c060, K.PLASTIC, 0.5)), a);
    ['Oude', 'Jong', 'Komijn'].forEach((n, k) => price(g, at, n, -1.12 + k * 0.9, 0.045, 0.334));
  }),
  fish: goods((g, at) => Object.keys(CATCH).forEach((name, k) => {
    const x = -0.99 + k * 0.66; const tray = made(0xd6dadb, K.PLASTIC, 0.4); g.board(x, 0, 0, 0.62, 0.05, 0.86, tray, 0.01); for (const s of [-1, 1]) { g.board(x + s * 0.3, 0.05, 0, 0.02, 0.055, 0.86, tray, 0.004); g.board(x, 0.05, s * 0.42, 0.6, 0.055, 0.02, tray, 0.004); }
    g.sheet((u, v) => [x - 0.29 + u * 0.58, 0.072 + 0.012 * Math.sin(u * 23 + k) * Math.sin(v * 31), 0.41 - v * 0.82], 14, 18, made(0xdde8ec, K.STONE, 0.15)); g.at(x, 0, 0, () => CATCH[name](g, 0.084)); price(g, at, name, x + 0.17, 0.17, 0.4, 0.05);
  })),
  flowers: goods((g, at) => {
    const tub = made(0x23282b, K.PLASTIC, 0.45); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const x = -1.16 + i * 0.33; const z = -0.26 + j * 0.42; const y = j ? 0 : 0.12; if (!j) g.board(x, 0, z, 0.32, 0.12, 0.3, GREY); g.turn(x, y, z, [[0.085, 0], [0.112, 0.19], [0.12, 0.195], [0.123, 0.222], [0.113, 0.224], [0.104, 0.15]], tub, { seg: 16, cap: false }); g.turn(x, y + 0.16, z, [[0.106, 0], [0.001, 0]], made(0x141a16, K.PLASTIC, 0.2), { seg: 12, cap: false });
      bunch(g, x, y, z, BLOOMS[(i * 5 + j * 2) % 6]);
    }
    [['Tulpen', 0], ['Zonnebloem', 1], ['Rozen', 3], ['Tulpen', 5]].forEach(([n, i]) => price(g, at, n, -1.16 + i * 0.33, 0.045, 0.325));
  }),
  fruit: goods((g, at) => {
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
      const x = -1.08 + i * 0.54; const z = -0.26 + j * 0.44; const y = j ? 0 : 0.1; const [name, r, color] = FRUIT[(i * 3 + j * 2) % 5]; crate(g, x, y, z, 0.5, 0.16, 0.4); if (r) fruit(g, x, y + 0.07, z, 0.45, 0.35, r, color, j); else bananas(g, x, y + 0.07, z); if (j) price(g, at, name, x + 0.13, 0.235, 0.3, 0.13);
    }
  }),
  bread: goods((g, at) => {
    const X = [-1.02, -0.41, 0.2, 0.79]; X.forEach((x, k) => basket(g, x, 0.265, [0xb8a888, 0x8c3a30, 0xb8a888, 0x47607a][k]));
    for (const [a, b, h] of [[-0.08, -0.15, 0], [0.09, -0.11, 0], [-0.09, 0.035, 0], [0.088, 0.085, 0], [-0.025, 0.19, 0], [0.01, -0.05, 0.075]]) loaf(g, X[0] + a, 0.085 + h, b, rng.range(0, 3), [0.092, 0.072, 0.092], 0xb47a3c, [[0, 0], [0, PI / 2]]);
    for (const [b, h] of [[-0.18, 0], [-0.06, 0], [0.06, 0], [0.18, 0], [-0.12, 0.07], [0.03, 0.07]]) loaf(g, X[1], 0.085 + h, b, PI / 2 + rng.range(-0.1, 0.1), [0.062, 0.058, 0.165], 0xc48a42, ACROSS);
    for (const [a, b, h] of [[-0.09, -0.15, 0], [0.09, -0.15, 0], [-0.09, 0.12, 0], [0.09, 0.12, 0], [0, -0.12, 0.095], [0.02, 0.13, 0.095]]) g.at(X[2] + a, 0.05 + h, b, () => g.board(0, 0, 0, 0.12, 0.092, 0.235, made(shade(0x744a28, rng.range(0.9, 1.15)), K.STONE, 0.75), 0.018), rng.range(-0.08, 0.08));
    for (let k = 0; k < 19; k++) { const top = k > 12; const a = (top ? k - 13 : k) * 2.4; const q = 0.175 * Math.sqrt(((top ? k - 13 : k) + 0.4) / 13); loaf(g, X[3] + Math.cos(a) * q * 0.95, top ? 0.115 : 0.065, Math.sin(a) * q * 1.3, rng.range(0, 3), [0.046, 0.036, 0.056], 0xd49a4a, [[0, PI / 2]]); }
    // Long ones stand upright in a tall basket.
    const [x, z] = [1.2, -0.24]; const cane = made(0x96703c, K.WICKER, 0.8); g.turn(x, 0, z, [[0.1, 0], [0.125, 0.3], [0.133, 0.31], [0.125, 0.325], [0.115, 0.31], [0.1, 0.12]], cane, { seg: 18, cap: false }); if (g.fine) g.turn(x, 0.14, z, [[0.105, 0], [0.001, 0]], made(0x2a1f14, K.WICKER, 0.9), { seg: 12, cap: false });
    for (let k = 0; k < 7; k++) { const a = k * 2.4; const q = 0.075 * Math.sqrt((k + 0.4) / 7); loaf(g, x + Math.sin(a) * q * 1.3, 0.38 + rng.range(-0.02, 0.03), z + Math.cos(a) * q * 1.3, a, [0.034, 0.03, 0.29], 0xc88c40, ACROSS, -PI / 2 + q * 1.6); }
    ['Tarwe', 'Volkoren', 'Rogge', 'Bolletjes'].forEach((n, k) => price(g, at, n, X[k] - 0.02, 0.06, 0.395));
  }),
};
