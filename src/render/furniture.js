// Street furniture: benches, bins, bollards, bicycle hoops, cafe terraces, market stalls and garden sheds.
import { K } from './finish.js';
import { made, own, bend, rounded } from './smith.js';
import { makeRng } from '../core/util.js';

const PI = Math.PI; const IRON = made(0x2a3532, K.PAINT, 0.45); const OAK = made(0x846a51, K.WOOD, 0.66); const GREY = made(0x97897a, K.WOOD, 0.8); const STEEL = made(0xb4babc, K.ZINC, 0.34, 0.85); const DARK = made(0x1a1c1e, K.PLASTIC, 0.55); const ANTHRACITE = made(0x3b4347, K.PAINT, 0.42);
const PRINT = made(0xffffff, K.PRINT, 0.5); const BLACK = made(0x101112, K.PLASTIC, 0.9); const rng = makeRng(90210);
const along = (n, w, f) => { for (let k = 0; k < n; k++) f(-w / 2 + (k * w) / (n - 1), k); };
// A slat with round edges from x0 to x1, its middle at y, z, leaning back by a.
const slat = (g, y, z, w, t, l, s, a = 0) => g.at(0, y, z, () => g.board(0, -t / 2, 0, l, t, w, s, 0.007), 0, a);
// Things for sale and to drink, in heaps.
const APPLES = [0xb02a1c, 0xc4502a, 0x8aa32c, 0xd89a2a]; const FLOWERS = [0xd8365a, 0xe8b02a, 0xe86a28, 0xb64ac0, 0xf0e8dc, 0xd02a2a];
function crate(g, x, y, z, w, h, d, s = GREY) {
  if (!g.fine) { g.board(x, y, z, w, h * 0.7, d, s); return; } for (const k of [-1, 1]) { for (const j of [0.05, 0.56]) { g.board(x, y + h * j, z + k * (d / 2 - 0.006), w, h * 0.38, 0.011, s, 0.002); g.board(x + k * (w / 2 - 0.006), y + h * j, z, 0.011, h * 0.38, d - 0.02, s, 0.002); } for (const i of [-1, 1]) g.board(x + k * (w / 2 - 0.02), y, z + i * (d / 2 - 0.02), 0.02, h, 0.02, s, 0.002, 0.5); } g.board(x, y, z, w - 0.02, 0.012, d - 0.02, s, 0, 0.45);
}
// Fruit lies in rows, a few on top of the others.
function fruit(g, x, y, z, w, d, r, color) {
  const deep = made(shade(color, 0.7), K.PLASTIC, 0.5); if (!g.fine) { g.board(x, y, z, w, r * 2, d, made(color, K.PLASTIC, 0.5)); return; } g.board(x, y, z, w, r * 0.9, d, deep, 0, 0.4); const nx = Math.floor(w / (r * 2)); const nz = Math.floor(d / (r * 2));
  const one = (a, b, h) => g.ball(a, h, b, r * rng.range(0.93, 1.05), made(shade(color, rng.chance(0.2) ? 1.3 : rng.range(0.8, 1.1)), K.PLASTIC, 0.35), { seg: 7, rows: 3, from: -0.35, ao: h > y + r * 1.4 ? 1 : 0.75 });
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) one(x - w / 2 + (i + 0.5) * (w / nx) + rng.range(-1, 1) * r * 0.15, z - d / 2 + (j + 0.5) * (d / nz) + rng.range(-1, 1) * r * 0.15, y + r * rng.range(0.95, 1.15)); for (let k = 0; k < (nx * nz) / 4; k++) one(x + rng.range(-0.36, 0.36) * w, z + rng.range(-0.34, 0.34) * d, y + r * 2.5);
}
const shade = (c, f) => [16, 8, 0].reduce((s, b) => s | (Math.min(255, Math.round(((c >> b) & 255) * f)) << b), 0);
// A bunch of flowers: stems, leaves, and small round heads of petals.
function bunch(g, x, y, z, r, h, color) { if (!g.fine) { g.ball(x, y + h * 0.8, z, r, made(color, K.LEAF, 0.6), { seg: 6, rows: 4 }); return; } g.leaves(x, y + h * 0.45, z, r * 0.8, h * 0.3, r * 0.8, 14, 0.12, [0x3a5c2a, 0x4c7034], rng); for (let k = 0; k < 13; k++) { const a = k * 2.4; const q = r * Math.sqrt((k + 0.4) / 13); const b = y + h * (0.95 - 0.25 * (q / r) ** 2) + rng.range(-0.015, 0.015); g.ball(x + Math.cos(a) * q, b, z + Math.sin(a) * q, 0.032, made(shade(color, rng.range(0.85, 1.2)), K.LEAF, 0.6), { seg: 7, rows: 3, sy: 0.75, from: -0.6 }); } }
function price(g, at, i, x, y, z) { if (g.fine) g.at(x, y, z, () => { g.board(0, -0.04, -0.004, 0.012, 0.1, 0.006, GREY); g.plate(rounded(0.13, 0.082, 0.006, 1), -0.002, 0, made(0xf2efe4, K.PLASTIC, 0.6)); g.print(0, 0, 0.0008, 0.128, 0.078, at[`card:${i}`], PRINT); }, 0, -0.25); }

export const FURNITURE = {
  // Two cast legs with a scroll, slats of varnished wood, and an iron arm at either end.
  bench: {
    near: 36, far: 120,
    make(g) {
      const leg = [[-0.31, 0], [-0.23, 0], [-0.2, 0.07], [-0.13, 0.2], [0.02, 0.27], [0.14, 0.2], [0.19, 0.06], [0.2, 0], [0.28, 0], [0.265, 0.1], [0.235, 0.27], [0.25, 0.4], [0.2, 0.415], [-0.16, 0.4], [-0.215, 0.5], [-0.3, 0.84], [-0.335, 0.86], [-0.35, 0.82], [-0.27, 0.45], [-0.255, 0.33], [-0.27, 0.14]];
      for (const x of [-0.72, 0, 0.72]) { g.at(x, 0, 0, () => g.plate(leg, -0.022, 0.022, IRON, { e: 0.006 }), -PI / 2, 0, 0, [1, 1, 1]); }
      for (let k = 0; k < 4; k++) slat(g, 0.432 + (k === 3 ? 0.006 : 0), 0.185 - k * 0.107, 0.092, 0.036, 1.86, own(OAK), k === 3 ? 0.12 : 0); for (let k = 0; k < 3; k++) g.at(0, 0.535 + k * 0.118, -0.222 - k * 0.037, () => g.board(0, -0.048, 0, 1.86, 0.096, 0.032, own(OAK), 0.007), 0, -0.3);
      for (const x of [-0.72, 0.72]) { g.pipe(bend([[x, 0.62, -0.255], [x, 0.665, -0.08], [x, 0.66, 0.2], [x, 0.56, 0.255], [x, 0.41, 0.225]], 0.09, 4), 0.014, IRON, { seg: 8 }); if (g.fine) for (const [y, z] of [[0.66, 0.0], [0.66, 0.1]]) g.ball(x, y, z, 0.02, IRON, { seg: 8, rows: 4, sy: 0.7 }); }
      if (g.fine) for (const x of [-0.72, 0, 0.72]) for (let k = 0; k < 4; k++) g.turn(x, 0, 0.185 - k * 0.107, [[0.009, 0.449 + (k === 3 ? 0.006 : 0)], [0.007, 0.454 + (k === 3 ? 0.006 : 0)]], STEEL, { seg: 6 });
    },
  },
  // The modern one: a slab of slats on two legs of concrete.
  slab: {
    near: 36, far: 120,
    make(g) {
      const c = made(0xa9a7a0, K.STONE, 0.85); for (const x of [-0.62, 0.62]) g.board(x, 0, 0, 0.16, 0.4, 0.44, c, 0.015, [0.65, 1]); for (let k = 0; k < 6; k++) slat(g, 0.445, 0.215 - k * 0.086, 0.074, 0.05, 2, own(GREY));
      if (g.fine) g.board(0, 0.4, 0, 1.7, 0.02, 0.3, ANTHRACITE); for (const x of [-0.5, 0.5]) g.pipe(bend([[x, 0.44, -0.2], [x, 0.56, -0.26], [x, 0.84, -0.32]], 0.05, 3), 0.018, ANTHRACITE, { seg: 8 });
      for (let k = 0; k < 2; k++) g.at(0, 0.66 + k * 0.12, -0.262 - k * 0.026, () => g.board(0, -0.045, 0, 2, 0.09, 0.036, own(GREY), 0.007), 0, -0.21);
    },
  },
  // A round bin with ribs on a foot, a hood over the openings, and an ash tray on top.
  bin: {
    near: 34, far: 110,
    make(g, at) {
      const body = own(made(0xffffff, K.PAINT, 0.4)); const rim = made(0x8e9699, K.ZINC, 0.35, 0.8); g.turn(0, 0, 0, [[0.17, 0], [0.17, 0.05], [0.14, 0.08]], DARK, { seg: 18 });
      g.turn(0, 0, 0, [[0.2, 0.08], [0.226, 0.1], [0.232, 0.14], [0.232, 0.74], [0.226, 0.76]], body, { seg: 28, ao: (h) => 0.6 + Math.min(0.4, h) });
      if (g.fine) { along(24, 2 * PI * (23 / 24), (a) => g.at(Math.sin(a) * 0.232, 0.17, Math.cos(a) * 0.232, () => g.board(0, 0, 0, 0.014, 0.54, 0.012, body, 0.003), a)); }
      for (const y of [0.13, 0.735]) g.turn(0, 0, 0, [[0.236, y - 0.018], [0.243, y - 0.01], [0.243, y + 0.012], [0.236, y + 0.02]], rim, { seg: 28, cap: false }); g.turn(0, 0, 0, [[0.224, 0.75], [0.19, 0.755], [0.185, 0.6]], BLACK, { seg: 20, cap: false }); g.turn(0, 0.6, 0, [[0.185, 0], [0.001, 0.001]], BLACK, { seg: 14, cap: false });
      for (const a of [0.8, 2.35, 3.93, 5.5]) g.board(Math.sin(a) * 0.205, 0.74, Math.cos(a) * 0.205, 0.05, 0.22, 0.05, body, 0.006);
      g.turn(0, 0, 0, [[0.2, 0.95], [0.246, 0.945], [0.25, 0.965], [0.235, 1.0], [0.17, 1.04], [0.1, 1.055]], body, { seg: 28 }); g.turn(0, 0, 0, [[0.098, 1.05], [0.1, 1.085], [0.092, 1.09], [0.08, 1.06]], rim, { seg: 18, cap: false });
      g.turn(0, 1.058, 0, [[0.09, 0], [0.001, 0.001]], made(0x6b675f, K.STONE, 0.95), { seg: 12, cap: false });
      if (g.fine) { g.wrap(0, 0, 0.2455, 0.36, 0.56, 0, 0.2, at.drops, { ...body, kind: K.PRINT + K.OWN }); g.wrap(0, 0, 0.2455, 0.4, 0.5, 2.2, 0.1, at['sticker:0'], { ...PRINT, kind: K.PRINT + K.SHIFT }); for (const [x, z, r] of [[0.02, 0.03, 1], [-0.04, -0.02, 2.2], [0.05, -0.03, 4]]) g.at(x, 1.066, z, () => g.pipe([[0, 0, 0], [0.03, 0.006, 0]], 0.004, made(0xe8dcc0, K.PLASTIC, 0.8), { seg: 5 }), r); }
    },
  },
  // Cast iron in the old town, with a ring, a round head and three drops; steel with a white band elsewhere; and a thick one for ropes.
  iron: { near: 34, far: 110, make(g, at) {
    const s = made(0x4a2620, K.CAST, 0.55);
    g.turn(0, 0, 0, [[0.098, 0], [0.098, 0.1], [0.09, 0.13], [0.08, 0.15], [0.066, 0.62], [0.07, 0.635], [0.082, 0.645], [0.082, 0.675], [0.07, 0.685], [0.063, 0.7], [0.062, 0.78], [0.072, 0.79], [0.076, 0.805], [0.07, 0.85], [0.05, 0.885], [0.02, 0.9], [0.001, 0.902]], s, { seg: 20, ao: (h) => 0.55 + Math.min(0.45, h * 1.6) });
    if (g.fine) { g.wrap(0, 0, 0.0765, 0.36, 0.48, 0, 0.1, at.drops, { ...s, kind: K.PRINT }); g.turn(0, 0, 0, [[0.089, 0.13], [0.094, 0.14], [0.094, 0.155], [0.082, 0.165]], s, { seg: 20, cap: false }); }
  } },
  steel: { near: 34, far: 110, make(g) {
    const s = made(0x596065, K.PAINT, 0.42, 0.2); g.turn(0, 0, 0, [[0.09, 0], [0.09, 0.012], [0.062, 0.016]], STEEL, { seg: 16 });
    g.turn(0, 0, 0, [[0.057, 0.01], [0.057, 0.86], [0.05, 0.885], [0.03, 0.897], [0.001, 0.9]], s, { seg: 18, ao: (h) => 0.6 + Math.min(0.4, h * 1.6) });
    g.turn(0, 0, 0, [[0.0585, 0.68], [0.0585, 0.78]], made(0xe8e6de, K.PAINT, 0.3), { seg: 18, cap: false });
  } },
  mooring: { near: 40, far: 130, make(g) {
    const s = made(0x34383a, K.CAST, 0.6);
    g.turn(0, 0, 0, [[0.24, 0], [0.24, 0.03], [0.17, 0.05], [0.13, 0.1], [0.12, 0.3], [0.14, 0.38], [0.2, 0.42], [0.215, 0.46], [0.19, 0.51], [0.1, 0.545], [0.001, 0.555]], s, { seg: 22, ao: (h) => 0.55 + Math.min(0.45, h * 2) });
    if (g.fine) {
      for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * PI + 0.3; g.turn(Math.sin(a) * 0.205, 0.03, Math.cos(a) * 0.205, [[0.022, 0], [0.02, 0.018]], s, { seg: 6, flat: true }); } const r = made(0xa89468, K.WICKER, 0.9);
      for (let l = 0; l < 3; l++) g.pipe(Array.from({ length: 19 }, (_, k) => [Math.sin((k / 18) * 2 * PI) * 0.145, 0.15 + l * 0.034 + k * 0.0018, Math.cos((k / 18) * 2 * PI) * 0.145]), 0.018, r, { seg: 6, caps: false });
      g.pipe(bend([[0.145, 0.16, 0], [0.28, 0.05, 0.12], [0.36, 0.02, 0.4], [0.2, 0.018, 0.62]], 0.12, 4), 0.018, r, { seg: 6 });
    }
  } },
  // Three hoops in a row along the kerb.
  hoops: { near: 34, far: 100, make(g) { for (const x of [-1.95, 0, 1.95]) { g.at(x, 0, 0.13, () => {
    g.pipe(bend([[-0.4, 0, 0], [-0.4, 0.78, 0], [0.4, 0.78, 0], [0.4, 0, 0]], 0.16, 5), 0.024, STEEL, { seg: 10 }); g.pipe([[-0.4, 0.42, 0], [0.4, 0.42, 0]], 0.014, STEEL, { seg: 8, caps: false });
    if (g.fine) for (const s of [-0.4, 0.4]) g.turn(s, 0, 0, [[0.06, 0], [0.06, 0.008], [0.026, 0.012]], STEEL, { seg: 12 });
  }); } } },

  // ---- terraces ----
  table: { near: 32, far: 90, make(g, at) {
    const s = made(0x23272a, K.CAST, 0.5); g.lit = 0.2; g.turn(0, 0, 0, [[0.364, 0.7497], [0.35, 0.75]], made(0xb9b2a4, K.STONE, 0.3), { seg: 44 });
    g.turn(0, 0, 0, [[0.362, 0.714], [0.374, 0.716], [0.378, 0.722], [0.378, 0.745], [0.374, 0.7512], [0.364, 0.7497]], made(0xb48a4a, K.PAINT, 0.3, 0.9), { seg: 44, cap: false }); // a brass band round the marble
    g.turn(0, 0, 0, [[0.03, 0.06], [0.05, 0.09], [0.022, 0.15], [0.022, 0.6], [0.05, 0.69], [0.2, 0.712], [0.362, 0.714]], s, { seg: 22, cap: false });
    for (let k = 0; k < 3; k++) { const a = (k / 3) * 2 * PI; g.pipe([[Math.sin(a) * 0.03, 0.1, Math.cos(a) * 0.03], [Math.sin(a) * 0.18, 0.06, Math.cos(a) * 0.18], [Math.sin(a) * 0.29, 0.015, Math.cos(a) * 0.29]], [0.02, 0.018, 0.02], s, { seg: 8 }); }
    if (g.fine) {
      const cup = made(0xefece2, K.PLASTIC, 0.2); g.turn(0.14, 0.75, 0.1, [[0.03, 0], [0.066, 0.006], [0.07, 0.012]], cup, { seg: 16 }); g.turn(0.14, 0.756, 0.1, [[0.02, 0], [0.034, 0.02], [0.038, 0.05]], cup, { seg: 14, cap: false });
      g.turn(0.14, 0.756, 0.1, [[0.036, 0.042], [0.001, 0.043]], made(0x4a2a16, K.PLASTIC, 0.2), { seg: 12, cap: false });
      g.turn(-0.12, 0.75, -0.13, [[0.033, 0], [0.035, 0.005], [0.035, 0.085]], made(0xf1eee6, K.PLASTIC, 0.12), { seg: 16, cap: false }); g.turn(-0.12, 0.835, -0.13, [[0.036, 0], [0.036, 0.012], [0.03, 0.02], [0.009, 0.03], [0.007, 0.05]], made(0xc3c8cc, K.PAINT, 0.22, 1), { seg: 16 }); // sugar
      g.at(-0.1, 0.75, 0.16, () => { for (const q of [0, PI]) g.at(0, 0, 0, () => g.at(0, 0, 0.03, () => { g.board(0, 0, 0, 0.12, 0.18, 0.003, made(0x24302a, K.PLASTIC, 0.6), 0.001); g.print(0, 0.092, 0.0018, 0.112, 0.164, at['chalk:1'], { ...PRINT, rough: 0.5 }); }, 0, -0.16), q); }, 0.5); // the card
      g.turn(0.02, 0.75, -0.02, [[0.034, 0], [0.04, 0.01], [0.042, 0.078], [0.039, 0.078], [0.036, 0.03]], made(0xe8c890, K.PLASTIC, 0.15, 0, -2.2), { seg: 16, cap: false });
      g.turn(0.02, 0.752, -0.02, [[0.036, 0.034], [0.006, 0.036], [0.007, 0.05], [0.001, 0.066]], made(0xffdca0, K.PLASTIC, 0.4, 0, -7), { seg: 10, cap: false }); } } },
  // Woven seat and back on a frame of bent cane.
  chair: { near: 30, far: 75, make(g) {
    g.lit = 0.12; const w = own(made(0xffffff, K.WICKER, 0.75)); const c = made(0x8a5f34, K.WOOD, 0.45);
    g.sheet((u, v) => { const x = (u - 0.5) * (0.44 - 0.05 * (1 - v)); return [x, 0.455 - 0.018 * Math.sin(u * PI) * Math.sin(v * PI) + 0.012 * v, 0.2 - v * 0.42]; }, 6, 6, w, { thick: 0.018, uv: (u, v) => [u * 0.44, v * 0.42] });
    g.sheet((u, v) => { const a = (u - 0.5) * 2.5; const r = 0.235 + 0.02 * v; return [Math.sin(a) * r, 0.5 + v * (0.36 - 0.08 * (2 * u - 1) ** 2), -0.02 - Math.cos(a) * r - 0.07 * v]; }, 10, 5, w, { thick: 0.014, uv: (u, v) => [u * 0.6, v * 0.36] });
    const back = Array.from({ length: 13 }, (_, k) => { const u = k / 12; const a = (u - 0.5) * 2.5; return [Math.sin(a) * 0.256, 0.86 - 0.08 * (2 * u - 1) ** 2, -0.09 - Math.cos(a) * 0.256]; });
    g.pipe([[-0.215, 0, 0.17], [-0.215, 0.44, 0.17], ...back.slice(1, -1), [0.215, 0.44, 0.17], [0.215, 0, 0.17]].map((p, i, all) => (i === 1 ? [-0.235, 0.62, 0.1] : i === all.length - 2 ? [0.235, 0.62, 0.1] : p)), 0.014, c, { seg: 7 });
    for (const s of [-1, 1]) { g.pipe([[s * 0.2, 0, -0.27], [s * 0.18, 0.44, -0.2], [s * 0.15, 0.82, -0.32]], 0.013, c, { seg: 6 }); g.pipe([[s * 0.21, 0.2, 0.17], [s * 0.19, 0.2, -0.235]], 0.009, c, { seg: 5 }); } g.pipe([[-0.22, 0.44, 0.19], [0.22, 0.44, 0.19]], 0.012, c, { seg: 6 });
  } },
  // A square parasol: four sagging planes on ribs with a scalloped edge, on a pole in a heavy foot.
  parasol: { near: 40, far: 130, make(g) {
    const cloth = own(made(0xffffff, K.CLOTH, 0.85)); const pole = made(0x8a6238, K.WOOD, 0.5); const R = 1.45; const top = 2.72; const low = 2.16; g.board(0, 0, 0, 0.5, 0.07, 0.5, made(0x8f8d86, K.STONE, 0.9), 0.012);
    g.turn(0, 0, 0, [[0.045, 0.07], [0.045, 0.24], [0.03, 0.25]], DARK, { seg: 12 }); g.turn(0, 0, 0, [[0.024, 0.2], [0.024, 2.7]], pole, { seg: 12 });
    g.turn(0, 0, 0, [[0.03, 2.74], [0.02, 2.78], [0.012, 2.8], [0.02, 2.82], [0.001, 2.84]], pole, { seg: 10 });
    for (let k = 0; k < 4; k++) g.at(0, 0, 0, () => {
      const p = (u, v) => { const x = (u * 2 - 1) * R * v; return [x, top - (top - low) * v ** 0.9 - 0.05 * Math.sin(v * PI) * (1 - (2 * u - 1) ** 2) - 0.03 * v * (1 - (2 * u - 1) ** 2), R * v]; };
      g.sheet((u, v) => p(u, 0.02 + v * 0.98), 8, 6, cloth, { thick: 0.004, uv: (u, v) => [u * 2.9, v * 1.6], ao: 1, back: { ...cloth, glow: -0.4 } }); const n = 7;
      g.sheet((u, v) => { const [x, y, z] = p(u, 1); return [x, y - v * (0.17 + 0.06 * Math.abs(Math.sin(u * n * PI)) ** 0.7), z + 0.012 * Math.sin(u * n * 2 * PI) * v]; }, g.fine ? n * 4 : 3, 1, cloth, { thick: 0.004, uv: (u, v) => [u * 2.9, 1.6 + v * 0.2] });
      if (g.fine) { g.pipe([[0, 2.05, 0], [R * 0.52, 2.47, R * 0.52]], 0.009, pole, { seg: 5 }); g.pipe([[R * 0.6, 2.42, R * 0.6], [R * 0.6, 2.33, R * 0.6]], 0.012, DARK, { seg: 6 }); g.ball(R * 0.6, 2.3, R * 0.6, 0.034, made(0xffd29a, K.PLASTIC, 0.3, 0, -6), { seg: 8, rows: 6 }); }
    }, (k * PI) / 2);
    if (g.fine) for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2; g.pipe([[0, top - 0.03, 0], [Math.sin(a) * R * 1.4, low - 0.012, Math.cos(a) * R * 1.4]], 0.01, pole, { seg: 5 }); } g.turn(0, 0, 0, [[0.03, 2.0], [0.05, 2.02], [0.05, 2.08], [0.03, 2.1]], DARK, { seg: 10 });
  } },
  // A chalk board that stands like an A.
  chalk: { near: 30, far: 70, make(g, at) { for (const s of [0, PI]) g.at(0, 0, 0, () => g.at(0, 0, 0.2, () => {
    for (const x of [-1, 1]) g.board(x * 0.29, 0, 0, 0.045, 1.08, 0.025, OAK, 0.005); for (const y of [0.12, 1.02]) g.board(0, y, 0, 0.55, 0.05, 0.024, OAK, 0.005); g.board(0, 0.16, -0.004, 0.55, 0.87, 0.01, BLACK, 0);
    g.print(0, 0.595, 0.0022, 0.55, 0.86, at['chalk:0'], { ...PRINT, kind: K.PRINT + K.SHIFT, rough: 0.9 });
  }, 0, -0.19), s); } },
  // A tub with a clipped bush, or a trough that keeps a terrace apart from the pavement.
  tub: { near: 34, far: 100, make(g) {
    const s = own(made(0xffffff, K.STONE, 0.8)); g.turn(0, 0, 0, [[0.2, 0], [0.215, 0.02], [0.27, 0.42], [0.29, 0.44], [0.29, 0.5], [0.255, 0.5], [0.25, 0.46]], s, { seg: 24, cap: false });
    g.turn(0, 0.46, 0, [[0.25, 0], [0.001, 0.02]], made(0x2a2019, K.STONE, 1), { seg: 12, cap: false }); g.turn(0, 0, 0, [[0.03, 0.46], [0.02, 0.8]], made(0x4a3a28, K.WOOD, 0.9), { seg: 7 });
    g.ball(0, 0.98, 0, 0.26, made(0x22361c, K.LEAF, 0.7), { seg: 10, rows: 6, ao: 0.4 }); g.leaves(0, 0.92, 0, 0.36, 0.36, 0.36, 260, 0.085, [0x35522a, 0x446434, 0x2c4824, 0x55723a], rng);
  } },
  trough: { near: 34, far: 100, make(g) {
    for (const z of [-0.16, 0.16]) g.board(0, 0.05, z, 1.4, 0.5, 0.03, { ...GREY, kind: K.BOARDS }, 0.005, [0.7, 1]); for (const x of [-0.69, 0.69]) g.board(x, 0.03, 0, 0.05, 0.55, 0.36, GREY, 0.006, [0.7, 1]);
    g.board(0, 0.06, 0, 1.34, 0.44, 0.29, made(0x2a2019, K.STONE, 1), 0, 0.5); g.leaves(-0.33, 0.52, 0, 0.42, 0.26, 0.24, 130, 0.09, [0x3d5a2c, 0x4f6d36, 0x2f4a26], rng);
    g.leaves(0.33, 0.52, 0, 0.42, 0.3, 0.24, 130, 0.09, [0x3d5a2c, 0x4f6d36, 0x2f4a26], rng);
    if (g.fine) for (let k = 0; k < 26; k++) g.ball(rng.range(-0.62, 0.62), rng.range(0.62, 0.8), rng.range(-0.18, 0.18), 0.026, made(rng.pick([0xc83a30, 0xd8b23a, 0xe9e4d8]), K.LEAF, 0.6), { seg: 6, rows: 3, sy: 0.7 });
  } },

  // ---- the market ----
  // Four posts, a counter with a skirt, and striped canvas that hangs a little between its poles.
  stall: {
    near: 40, far: 130,
    make(g) {
      const wood = made(0xa9855a, K.WOOD, 0.7); const cloth = own(made(0xffffff, K.STRIPES, 0.85)); for (const x of [-1.32, 1.32]) { g.board(x, 0, 0.68, 0.06, 2.16, 0.06, wood, 0.006, [0.7, 1]); g.board(x, 0, -0.7, 0.06, 2.42, 0.06, wood, 0.006, [0.7, 1]); g.board(x, 0.72, 0, 0.045, 0.08, 1.4, wood, 0.005); g.at(x, 2.11, 0.0, () => g.board(0, 0, 0.18, 0.045, 0.06, 2.34, wood, 0.005), 0, 0.17); }
      for (const [y, z] of [[2.0, 0.68], [2.28, -0.7]]) g.board(0, y, z, 2.9, 0.055, 0.05, wood, 0.006); g.at(0, 0.8, 0.1, () => { for (let k = 0; k < 5; k++) g.board(0, 0, -0.42 + k * 0.21, 2.74, 0.03, 0.2, { ...wood, glow: -0.4 }, 0.004); }, 0, 0.1);
      const roof = (u, v) => { const x = -1.5 + u * 3; const s = Math.sin(((u * 3) % 1) * PI) * 0.045 + Math.sin(v * PI) * 0.05; return [x, 2.46 - v * 0.42 - s, -0.98 + v * 2.32]; }; g.sheet(roof, 18, 8, cloth, { thick: 0.005, uv: (u, v) => [u * 3, v * 2.4], back: { ...cloth, glow: -0.5 } }); const n = 9;
      for (const [v, d] of [[1, 1], [0, -1]]) g.sheet((u, w) => { const a = d > 0 ? u : 1 - u; const [x, y, z] = roof(a, v); return [x, y - w * (0.16 + 0.07 * Math.abs(Math.sin(a * n * PI)) ** 0.7), z + d * 0.015 * w * Math.sin(a * 40)]; }, n * 4, 1, cloth, { thick: 0.004, uv: (u) => [(d > 0 ? u : 1 - u) * 3, 0] });
      g.sheet((u, v) => [-1.3 + u * 2.6, 0.1 + v * 0.62, 0.66 + 0.025 * Math.sin(u * 44) * (1 - v * 0.6)], 40, 2, own(made(0xffffff, K.CLOTH, 0.9)), { thick: 0.004, uv: (u, v) => [u * 2.6, v * 0.6], ao: (u, v) => 0.6 + 0.4 * v }); g.sheet((u, v) => [1.28 - u * 2.56, 0.75 + v * 1.45, -0.72 - 0.03 * Math.sin(u * 30) * (1 - v)], 26, 2, own(made(0xb8b4aa, K.CLOTH, 0.9)), { back: own(made(0xb8b4aa, K.CLOTH, 0.9, 0, -0.5)), thick: 0.004, uv: (u, v) => [u * 2.6, v * 1.4] });
      if (g.fine) { g.pipe([[-1.3, 1.98, 0.1], [0, 1.94, 0.1], [1.3, 1.98, 0.1]], 0.004, BLACK, { seg: 4 }); for (const x of [-0.7, 0.7]) { g.pipe([[x, 1.95, 0.1], [x, 1.8, 0.1]], 0.004, BLACK, { seg: 4 }); g.turn(x, 1.7, 0.1, [[0.1, 0], [0.09, 0.03], [0.03, 0.09], [0.02, 0.11]], ANTHRACITE, { seg: 14 }); g.ball(x, 1.71, 0.1, 0.035, made(0xffd9a0, K.PLASTIC, 0.3, 0, -7), { seg: 8, rows: 5 }); } }
    },
  },
  cheese: { near: 34, far: 60, shadow: false, make(g, at) {
    g.lit = 0.45; const rind = [0xd99a26, 0xc9801c, 0x9c2a1c, 0x2a2622];
    g.at(0, 0.83, 0.1, () => { for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = -1.12 + i * 0.45; const z = -0.3 + j * 0.42;
      for (let l = 0; l < (j ? 1 : 2 + (i % 2)); l++) { const s = made(rind[(i * 2 + j + (l % 2)) % 7 > 4 ? 2 : (i + l) % 2], K.PLASTIC, 0.35); g.turn(x + rng.range(-0.015, 0.015), l * 0.115, z, [[0.17, 0], [0.19, 0.02], [0.196, 0.055], [0.19, 0.092], [0.17, 0.112]], s, { seg: 20, twist: rng.range(0, 3) }); } }
      g.turn(0.9, 0.113, 0.12, [[0.17, 0], [0.19, 0.02], [0.196, 0.055], [0.19, 0.092], [0.17, 0.112]], made(rind[0], K.PLASTIC, 0.35), { seg: 16, arc: [0.6, 5.2] });
      for (const a of [0.6, 5.2]) g.at(0.9, 0.113, 0.12, () => g.poly(a < 1 ? [[0, 0, 0], [0, 0, 0.18], [0, 0.112, 0.18], [0, 0.112, 0]] : [[0, 0, 0.18], [0, 0, 0], [0, 0.112, 0], [0, 0.112, 0.18]], made(0xe8c060, K.PLASTIC, 0.5)), a);
      g.turn(0.9, 0.225, 0.12, [[0.17, 0], [0.001, 0.001]], made(rind[0], K.PLASTIC, 0.35), { seg: 14, cap: false, arc: [0.6, 5.2] }); for (let k = 0; k < 3; k++) price(g, at, k % 2, -0.9 + k * 0.85, 0.16, 0.36); }, 0, 0.1); } },
  fish: { near: 34, far: 60, shadow: false, make(g, at) {
    g.lit = 0.45;
    g.at(0, 0.83, 0.1, () => { for (let k = 0; k < 4; k++) {
      const x = -0.99 + k * 0.66; const tray = made(0xd6dadb, K.PLASTIC, 0.4); g.board(x, 0, 0, 0.62, 0.05, 0.86, tray, 0.01);
      for (const s of [-1, 1]) { g.board(x + s * 0.3, 0.05, 0, 0.02, 0.05, 0.86, tray, 0.004); g.board(x, 0.05, s * 0.42, 0.6, 0.05, 0.02, tray, 0.004); } g.sheet((u, v) => [x - 0.29 + u * 0.58, 0.075 + 0.016 * Math.sin(u * 23 + k) * Math.sin(v * 31), 0.4 - v * 0.8], 14, 18, made(0xdde8ec, K.STONE, 0.15));
      const c = [0x8d9aa2, 0xd97a55, 0x6f7f74, 0xb8b2a6][k]; for (let i = 0; i < 6; i++) g.at(x + (i % 2 ? 0.02 : -0.02), 0.105, -0.32 + i * 0.128, () => fish(g, c), 1.5 + rng.range(-0.14, 0.14));
      price(g, at, 2 + (k % 2), x, 0.17, 0.38);
    } }, 0, 0.1);
  } },
  flowers: { near: 34, far: 60, shadow: false, make(g, at) {
    g.lit = 0.45; const zinc = made(0x9aa2a4, K.ZINC, 0.4, 0.8);
    g.at(0, 0.8, 0.1, () => { for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const x = -1.16 + i * 0.33; const z = -0.26 + j * 0.42; const y = j ? 0 : 0.12; if (!j) g.board(x, 0, z, 0.32, 0.12, 0.3, GREY); g.turn(x, y, z, [[0.085, 0], [0.115, 0.22], [0.12, 0.225]], zinc, { seg: 14, cap: false });
      bunch(g, x, y + 0.16, z, 0.15, 0.32, FLOWERS[(i * 5 + j * 2) % 6]);
    }
      for (let k = 0; k < 3; k++) price(g, at, 4 + (k % 2), -0.85 + k * 0.85, 0.2, 0.42); }, 0, 0.1);
  } },
  fruit: { near: 34, far: 60, shadow: false, make(g, at) {
    g.lit = 0.45;
    g.at(0, 0.83, 0.1, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) {
      const x = -1.08 + i * 0.54; const z = -0.26 + j * 0.44; const y = j ? 0 : 0.1; crate(g, x, y, z, 0.5, 0.16, 0.4); const e = (i * 3 + j * 2) % 5;
      if (e === 4) { for (let k = 0; k < (g.fine ? 5 : 0); k++) g.at(x - 0.18 + k * 0.09, y + 0.1, z, () => g.pipe(bend([[0, 0, -0.14], [0, 0.08, 0], [0, 0, 0.14]], 0.12, 3), 0.018, made(0xe2b52a, K.PLASTIC, 0.5), { seg: 6 })); fruit(g, x, y + 0.03, z, 0.44, 0.34, 0.04, 0xd9a82a); } else fruit(g, x, y + 0.07, z, 0.45, 0.35, [0.037, 0.042, 0.036, 0.022][e], [...APPLES][e]);
    }
      for (let k = 0; k < 4; k++) price(g, at, 6 + (k % 2), -0.8 + k * 0.54, 0.2, 0.42); }, 0, 0.1);
  } },
  bread: { near: 34, far: 60, shadow: false, make(g, at) {
    g.lit = 0.45;
    g.at(0, 0.83, 0.1, () => {
      for (let i = 0; i < 4; i++) {
        const x = -1.0 + i * 0.67; g.turn(x, 0, 0, [[0.2, 0], [0.27, 0.1], [0.28, 0.12]], made(0xa57a44, K.WICKER, 0.8), { seg: 20, cap: false, sz: 1.35 });
        g.turn(x, 0.03, 0, [[0.24, 0], [0.001, 0.01]], made(0xe4dccb, K.CLOTH, 0.9), { seg: 14, cap: false, sz: 1.3 });
        for (let k = 0; k < 9; k++) {
          const a = k * 2.4; const q = 0.17 * Math.sqrt(k / 9); const c = shade([0xb9762e, 0xc98a3c, 0x7a4a20, 0xd2a050][i], rng.range(0.85, 1.1));
          if (i % 2) g.at(x + Math.cos(a) * q, 0.09 + (k % 3) * 0.03, Math.sin(a) * q * 1.3, () => g.ball(0, 0, 0, 1, made(c, K.STONE, 0.6), { seg: 10, rows: 5 }), a, 0, 0, [0.075, 0.05, 0.13]);
          else g.at(x + Math.cos(a) * q, 0.09 + (k % 3) * 0.025, Math.sin(a) * q * 1.3, () => g.ball(0, 0, 0, 1, made(c, K.STONE, 0.6), { seg: 10, rows: 5 }), 0, 0, 0, [0.065, 0.045, 0.065]);
        }
      } price(g, at, 1, -0.66, 0.2, 0.36);
      price(g, at, 0, 0.68, 0.2, 0.36);
    }, 0, 0.1);
  } },

  // ---- gardens ----
  shed: { near: 34, far: 230, make(g) { shed(g, 2.4, 2.0, 1.92, 0.62); } },
  lean: { near: 34, far: 230, make(g) { hut(g); } },
};
function fish(g, c) { const s = made(c, K.PLASTIC, 0.18, 0.35); g.at(0, 0, 0, () => g.ball(0, 0, 0, 1, s, { seg: 8, rows: 6 }), 0, 0, 0, [0.036, 0.024, 0.15]); if (g.fine) { g.poly([[0, 0.006, -0.13], [0.045, 0.008, -0.21], [0, 0.008, -0.185], [-0.045, 0.008, -0.21]].reverse(), s); g.ball(0.018, 0.012, 0.115, 0.006, BLACK, { seg: 5, rows: 3 }); } }

// ---- garden sheds, the door towards +z ----
const FELT = made(0x34383a, K.STONE, 0.95); const TRIM = made(0xd8d2c2, K.PAINT, 0.6);
const planks = own(made(0xffffff, K.BOARDS, 0.82));
// Upright planks on a wall from a to b, seen from the right-hand side of that line; tops: its height at either end.
function planking(g, a, b, y0, ya, yb, s = planks) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); g.poly([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]]], s, [[0, 0], [0, l], [yb - y0, l], [ya - y0, 0]], [0.6, 0.6, 1, 1]); }
function pane(g, x, y, z, w, h, n = 2) {
  g.board(x, y - 0.04, z, w + 0.1, 0.05, 0.07, TRIM, 0.006); for (const s of [-1, 1]) g.board(x + s * w / 2, y, z, 0.05, h, 0.05, TRIM, 0.005); g.board(x, y + h - 0.02, z, w + 0.06, 0.05, 0.05, TRIM, 0.005);
  g.poly([[x - w / 2, y, z + 0.004], [x + w / 2, y, z + 0.004], [x + w / 2, y + h, z + 0.004], [x - w / 2, y + h, z + 0.004]], made(0x1d262a, K.PLASTIC, 0.06));
  if (g.fine) { for (let k = 1; k < n; k++) g.board(x - w / 2 + (k * w) / n, y, z + 0.01, 0.025, h, 0.02, TRIM, 0.003); g.sheet((u, v) => [x - w * 0.48 + u * w * 0.36, y + 0.03 + v * h * 0.9, z + 0.007 + 0.003 * Math.sin(u * 20)], 5, 1, made(0xb9a98c, K.CLOTH, 0.9), { ao: 0.6 }); }
}
function entry(g, x, z, w, h, color) {
  const s = made(color, K.BOARDS, 0.6); g.board(x, 0.06, z, w, h, 0.035, TRIM, 0.004);
  g.poly([[x - w / 2 + 0.05, 0.08, z + 0.02], [x + w / 2 - 0.05, 0.08, z + 0.02], [x + w / 2 - 0.05, h, z + 0.02], [x - w / 2 + 0.05, h, z + 0.02]], s, [[0, 0], [0, w], [h, w], [h, 0]]);
  if (g.fine) {
    for (const y of [0.35, h - 0.35]) { g.board(x, y, z + 0.024, w - 0.16, 0.07, 0.016, s, 0.003); g.board(x - w / 2 + 0.16, y + 0.018, z + 0.036, 0.24, 0.032, 0.006, BLACK, 0.002); } g.board(x + w / 2 - 0.12, h * 0.52, z + 0.03, 0.05, 0.13, 0.01, STEEL, 0.002);
    g.pipe([[x + w / 2 - 0.12, h * 0.56, z + 0.04], [x + w / 2 - 0.12, h * 0.56, z + 0.075], [x + w / 2 - 0.21, h * 0.56, z + 0.075]], 0.008, STEEL, { seg: 6 });
  }
}
function butt(g, x, z) {
  const s = made(0x35564a, K.PLASTIC, 0.5); g.turn(x, 0, z, [[0.2, 0], [0.2, 0.18]], made(0x7d7a72, K.STONE, 0.9), { seg: 8 });
  g.turn(x, 0.18, z, [[0.2, 0], [0.225, 0.03], [0.245, 0.4], [0.225, 0.78], [0.235, 0.8], [0.235, 0.83], [0.2, 0.85]], s, { seg: 20 });
  if (g.fine) { for (const y of [0.32, 0.56, 0.8]) g.turn(x, y, z, [[0.243, 0], [0.248, 0.008], [0.248, 0.022], [0.243, 0.03]], s, { seg: 20, cap: false }); g.pipe([[x, 0.3, z + 0.22], [x, 0.3, z + 0.29], [x, 0.27, z + 0.3]], 0.012, made(0xb48a4a, K.PAINT, 0.3, 0.9), { seg: 6 }); }
}
const tufts = (g, w, d) => { if (g.fine) for (let k = 0; k < 12; k++) { const s = k % 4; const t = rng.range(-0.48, 0.48); g.leaves(s < 2 ? t * w : (s === 2 ? 1 : -1) * (w / 2 + 0.08), 0.02, s < 2 ? (s ? 1 : -1) * (d / 2 + 0.08) : t * d, 0.13, 0.17, 0.1, 12, 0.13, [0x44602c, 0x5a7236, 0x6d7a40], rng); } };
// With a ridge along x, felt on the roof and boards along its edges.
function shed(g, w, d, h, rise) {
  const [X, Z] = [w / 2, d / 2]; planking(g, [-X, Z], [X, Z], 0.06, h, h); planking(g, [X, -Z], [-X, -Z], 0.06, h, h); for (const s of [-1, 1]) { const x = s * X; const a = [[x, 0.06, s * Z], [x, 0.06, -s * Z], [x, h, -s * Z], [x, h + rise, 0], [x, h, s * Z]]; g.poly(a, planks, a.map((p) => [p[1], p[2] + 1.2]), [0.6, 0.6, 1, 1, 1]); }
  g.board(0, 0, 0, w + 0.06, 0.08, d + 0.06, made(0x8d8a82, K.STONE, 0.95), 0.01, 0.6); for (const x of [-X, X]) for (const z of [-Z, Z]) g.board(x, 0.06, z, 0.07, h - 0.06, 0.07, TRIM, 0.006, [0.65, 1]);
  const out = 0.16; const run = Math.hypot(Z + out, rise * (Z + out) / Z); const tilt = Math.atan2(rise, Z);
  for (const s of [-1, 1]) g.at(0, h + rise + 0.03, 0, () => {
    g.board(0, -0.02, run / 2, w + 0.3, 0.035, run, FELT, 0.006); for (const x of [-1, 1]) g.board(x * (w / 2 + 0.15), -0.1, run / 2, 0.022, 0.13, run + 0.02, TRIM, 0.004); g.board(0, -0.08, run, w + 0.3, 0.1, 0.02, TRIM, 0.004);
    if (g.fine) for (let k = 1; k < 3; k++) g.board(0, 0.015, (run * k) / 3, w + 0.3, 0.004, 0.05, FELT, 0.001);
  }, s > 0 ? 0 : PI, tilt);
  g.pipe([[-X - 0.15, h + rise + 0.03, 0], [X + 0.15, h + rise + 0.03, 0]], 0.035, FELT, { seg: 8 });
  entry(g, 0.45, Z, 0.82, 1.78, 0x3f5c50); pane(g, -0.55, 1.0, Z + 0.01, 0.62, 0.56); g.at(-X, 0, 0, () => pane(g, 0, 1.05, 0.01, 0.5, 0.5), -PI / 2); butt(g, X + 0.32, Z - 0.3);
  if (g.fine) { g.pipe(bend([[X + 0.12, h - 0.14, Z - 0.12], [X + 0.12, h - 0.4, Z - 0.12], [X + 0.3, 1.2, Z - 0.3], [X + 0.3, 1.03, Z - 0.3]], 0.08, 3), 0.028, made(0x8f979a, K.PLASTIC, 0.5), { seg: 8 }); tool(g, -X - 0.05, Z - 0.35); } tufts(g, w, d);
}
const tool = (g, x, z) => g.at(x, 0, z, () => { g.pipe([[0, 0.25, 0], [0, 1.35, 0]], 0.014, OAK, { seg: 6 }); g.plate([[-0.09, 0], [0, -0.03], [0.09, 0], [0.08, 0.24], [-0.08, 0.24]].map(([a, b]) => [a, b + 0.03]), -0.006, 0.006, STEEL); }, -PI / 2, 0, 0.1);
// With a roof of corrugated sheet that slopes to the back.
function hut(g) {
  const [X, Z, a, b] = [1.05, 0.9, 2.12, 1.82]; const zinc = made(0x9da4a6, K.RUST, 0.55, 0.5); planking(g, [-X, Z], [X, Z], 0.05, a, a); planking(g, [X, -Z], [-X, -Z], 0.05, b, b); planking(g, [X, Z], [X, -Z], 0.05, a, b);
  planking(g, [-X, -Z], [-X, Z], 0.05, b, a); g.board(0, 0, 0, 2.14, 0.06, 1.84, made(0x8d8a82, K.STONE, 0.95), 0.01, 0.6);
  for (const x of [-X, X]) for (const [z, h] of [[-Z, b], [Z, a]]) g.board(x, 0.05, z, 0.06, h - 0.05, 0.06, OAK, 0.005, [0.65, 1]);
  const n = 16; g.sheet((u, v) => [-1.22 + u * 2.44, 2.19 - v * 0.34 + 0.018 * Math.sin(u * n * 2 * PI), 1.1 - v * 2.2], g.fine ? n * 6 : 6, 1, zinc, { thick: 0.004, uv: (u, v) => [u * 2.4, v * 2.2] }); g.board(0, 2.06, 1.0, 2.3, 0.09, 0.03, OAK, 0.004);
  entry(g, -0.42, Z, 0.8, 1.8, 0x7c3b2c); pane(g, 0.5, 1.05, Z + 0.01, 0.56, 0.5, 1); butt(g, -X - 0.3, -Z + 0.35); if (g.fine) { tool(g, X + 0.05, 0.3); for (let k = 0; k < 9; k++) g.board(X + 0.2, 0.02 + Math.floor(k / 3) * 0.13, -0.5 + (k % 3) * 0.14 + rng.range(-0.02, 0.02), 0.32, 0.12, 0.12, made(0x8a6a48, K.WOOD, 0.9), 0.012); } tufts(g, 2.1, 1.8);
}
export const GOODS = ['cheese', 'fish', 'flowers', 'fruit', 'bread'];
