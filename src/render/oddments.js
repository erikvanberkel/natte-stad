// Odds and ends of a street: post boxes, cabinets, advertising columns, meters, hydrants, bottle banks, and what lies about on quays and near work.
import { K } from './finish.js';
import { ZINC, made, own, bend, rounded } from './smith.js';
import { makeRng } from '../core/util.js';

const PI = Math.PI; const rng = makeRng(777); const PRINT = made(0xffffff, K.PRINT, 0.5); const DARK = made(0x17191b, K.PLASTIC, 0.6); const OAK = made(0x8a7a66, K.WOOD, 0.8); const DEAL = made(0xb79a6a, K.WOOD, 0.8); const CONCRETE = made(0xa3a19a, K.STONE, 0.9);
const cone = (g) => {
  const o = made(0xe8571c, K.PLASTIC, 0.5); g.board(0, 0, 0, 0.4, 0.035, 0.4, made(0x24272a, K.PLASTIC, 0.7), 0.01); g.turn(0, 0.03, 0, [[0.15, 0], [0.14, 0.02], [0.03, 0.68], [0.02, 0.7], [0.001, 0.7]], o, { seg: 18 });
  for (const [a, b] of [[0.22, 0.36], [0.46, 0.56]]) { const r = (h) => 0.142 - 0.166 * (h - 0.02) + (g.fine ? 0.002 : 0.01); g.turn(0, 0.03, 0, [[r(a), a], [r(b), b]], made(0xe9e8e2, K.PLASTIC, 0.4), { seg: 18, cap: false }); }
};
// A board on edge in planks with gaps, for pallets and boxes.
const planksOn = (g, y, n, w, d, s) => { for (let k = 0; k < n; k++) g.board(0, y, -d / 2 + 0.05 + (k * (d - 0.1)) / (n - 1), w, 0.02, 0.095, s, 0); };

export const ODDMENTS = {
  post: { near: 36, far: 150, make(g, at) {
    const o = made(0xe0601f, K.PAINT, 0.35); const f = made(0x3a4146, K.PAINT, 0.45); g.board(0, 0, 0, 0.46, 0.02, 0.36, f, 0.004, 0.6); g.board(0, 0.02, 0, 0.36, 0.5, 0.25, f, 0.02, [0.6, 1]);
    g.at(0, 0.83, 0, () => g.plate(rounded(0.86, 0.68, 0.06, g.fine ? 5 : 2), -0.2, 0.2, o, { e: 0.018 }));
    // The lid is a barrel vault that comes a little way down over the box.
    g.board(0, 1.15, 0, 0.89, 0.04, 0.43, o, 0.006); g.at(0, 1.188, 0, () => g.sheet((u, v) => { const a = v * PI; return [(u - 0.5) * 0.878, Math.sin(a) * 0.075, Math.cos(a) * 0.209]; }, 1, g.fine ? 12 : 6, o));
    for (const s of [-1, 1]) g.at(s * 0.439, 1.188, 0, () => g.poly(Array.from({ length: 13 }, (_, k) => [Math.cos((k / 12) * PI) * 0.209, Math.sin((k / 12) * PI) * 0.075, 0]), o), (s * PI) / 2);
    for (const x of [-0.21, 0.21]) {
      g.board(x, 1.05, 0.195, 0.34, 0.05, 0.02, made(0x0a0a0b, K.PLASTIC, 0.9), 0); g.board(x, 1.1, 0.205, 0.36, 0.016, 0.05, f, 0.003); g.print(x, 0.92, 0.2015, 0.3, 0.1, at.post, PRINT);
    }
    g.at(0, 0, 0, () => g.print(0, 0.9, 0.2015, 0.66, 0.22, at.post, PRINT), PI); for (const s of [-1, 1]) g.at(s * 0.4315, 0, 0, () => g.print(0, 0.94, 0, 0.3, 0.1, at.post, PRINT), (s * PI) / 2); // cars see its back
    g.print(0.21, 0.71, 0.2015, 0.2, 0.15, at['times:post'], PRINT); if (g.fine) {
      g.board(-0.21, 0.55, 0.197, 0.36, 0.3, 0.012, made(0xd05818, K.PAINT, 0.4), 0.004); g.at(-0.06, 0.7, 0.205, () => g.turn(0, 0, 0, [[0.014, 0], [0.014, 0.006]], ZINC, { seg: 8 }), 0, PI / 2);
      g.at(0.24, 0.62, -0.2015, () => g.print(0, 0, 0, 0.13, 0.13, at['sticker:0'], PRINT), PI, 0, 0.2); for (const x of [-0.19, 0.19]) for (const z of [-0.14, 0.14]) g.turn(x, 0.02, z, [[0.014, 0], [0.014, 0.01], [0.009, 0.014]], ZINC, { seg: 6 }); } } },
  // Cabinet of the power company, with whatever people stick and spray on it.
  cabinet: { near: 36, far: 150, make(g, at) {
    const s = own(made(0xffffff, K.PAINT, 0.55)); g.board(0, 0, 0, 1.3, 0.12, 0.42, CONCRETE, 0.012, 0.7); g.board(0, 0.12, 0, 1.24, 1.12, 0.36, s, 0.012, [0.7, 1]); g.board(0, 1.24, 0, 1.32, 0.05, 0.46, s, 0.012);
    if (g.fine) { g.board(0, 0.155, 0.176, 1.224, 1.05, 0.01, DARK, 0); for (const x of [-0.305, 0.305]) { g.board(x, 0.165, 0.18, 0.592, 1.03, 0.014, s, 0.004); for (let k = 0; k < 5; k++) g.board(x, 0.95 + k * 0.035, 0.19, 0.3, 0.014, 0.012, s, 0.003); } g.board(0.06, 0.66, 0.19, 0.03, 0.14, 0.024, DARK, 0.004); }
    else for (const x of [-0.606, 0, 0.606]) g.board(x, 0.165, 0.18, 0.012, 1.04, 0.004, DARK); g.print(-0.48, 0.82, 0.1935, 0.13, 0.13, at.danger, PRINT);
    g.print(0.2, 0.5, 0.194, 0.86, 0.42, at['tag:0'], { ...PRINT, kind: K.PRINT + K.SHIFT + K.OWN });
    for (const [k, x, y, r] of [[0, 0.62, 0.72, 0.02], [3, 0.62, 0.74, -0.03]]) g.at(k ? -x : x + 0.0015, y, 0, () => g.at(0, 0, 0, () => g.print(0, 0, 0.004, 0.32, 0.45, at[`bill:${k}`], PRINT), 0, 0, r), k ? -PI / 2 : PI / 2);
    g.at(0, 0, -0.1845, () => { g.print(-0.3, 0.72, 0, 0.42, 0.59, at['bill:1'], PRINT); g.print(0.17, 0.7, 0, 0.42, 0.59, at['bill:4'], PRINT); }, PI); } },
  // Column with posters all round under a domed cap.
  column: { near: 50, far: 400, make(g, at) {
    const s = made(0x2f4a3e, K.PAINT, 0.42); g.turn(0, 0, 0, [[0.68, 0], [0.68, 0.1], [0.62, 0.14], [0.6, 0.34], [0.64, 0.37], [0.64, 0.42]], s, { seg: 32, ao: (h) => 0.6 + h });
    g.turn(0, 0, 0, [[0.58, 0.4], [0.58, 2.86]], made(0xc9c2ae, K.PLASTIC, 0.8), { seg: 32, cap: false });
    g.turn(0, 0, 0, [[0.6, 2.84], [0.68, 2.88], [0.72, 2.96], [0.72, 3.02], [0.62, 3.08], [0.5, 3.24], [0.3, 3.4], [0.1, 3.47], [0.05, 3.5], [0.05, 3.58], [0.08, 3.62], [0.05, 3.68], [0.001, 3.72]], s, { seg: 32 });
    // Posters pasted over one another: a row of small ones, then the large ones.
    for (const [n, y, h, w, r] of [[8, 0.47, 0.66, 0.47, 0.5838], [8, 1.02, 0.6, 0.43, 0.5852], [4, 1.5, 1.3, 0.9, 0.5866]]) for (let k = 0; k < n; k++) { const e = rng.range(-0.05, 0.05); g.wrap(0, 0, r + (k % 2) * 0.0008, y + e, y + e + h, (k / n) * 2 * PI + n + e, w, at[n > 4 ? `bill:${(k * 5 + n * y | 0) % 6}` : `ad:${[0, 3, 4, 1][k]}`], { ...PRINT, rough: 0.65 }); } } },
  panel: { near: 45, far: 300, make(g) { const s = made(0x3a4146, K.PAINT, 0.4); g.board(0, 0, 0, 0.5, 0.42, 0.13, s, 0.012, [0.6, 1]); g.board(0, 0.4, 0, 1.22, 1.78, 0.17, s, 0.025); } },
  meter: { near: 34, far: 150, make(g, at) {
    const s = made(0x3d4a52, K.PAINT, 0.4); g.board(0, 0, 0, 0.26, 0.05, 0.2, DARK, 0.01); g.board(0, 0.04, 0, 0.22, 1.2, 0.16, s, 0.02, [0.6, 1]); g.board(0, 1.2, 0, 0.3, 0.46, 0.22, s, 0.03);
    g.print(0, 1.44, 0.1105, 0.23, 0.33, at.meter, PRINT); g.board(0, 1.64, 0, 0.045, 0.56, 0.045, s, 0.006);
    g.at(0, 2.34, 0, () => g.plate(rounded(0.34, 0.34, 0.03), -0.012, 0.012, made(0x1b4f9c, K.PAINT, 0.35))); for (const a of [0, PI]) g.at(0, 2.34, 0, () => g.print(0, 0, 0.0125, 0.32, 0.32, at.parking, PRINT), a);
    g.at(0, 1.706, -0.02, () => g.board(0, 0, 0, 0.3, 0.012, 0.2, made(0x101a2c, K.PLASTIC, 0.15), 0.002), 0, 0.5);
  } },
  // A slim red post with a grey head: a lug for the key on top, an outlet with a cap on a chain on either side.
  hydrant: { near: 34, far: 130, make(g) {
    const s = made(0xb3241c, K.PAINT, 0.35); const alu = made(0xa9aba8, K.PAINT, 0.45, 0.35);
    g.turn(0, 0, 0, [[0.13, 0], [0.13, 0.025], [0.074, 0.035], [0.07, 0.05], [0.07, 0.6], [0.084, 0.61], [0.084, 0.63]], s, { seg: 18, ao: (h) => 0.6 + Math.min(0.4, h * 2) }); if (g.fine) for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * PI; g.turn(Math.sin(a) * 0.105, 0.025, Math.cos(a) * 0.105, [[0.012, 0], [0.012, 0.012]], ZINC, { seg: 6, flat: true }); }
    g.turn(0, 0, 0, [[0.084, 0.63], [0.09, 0.64], [0.09, 0.8], [0.08, 0.84], [0.045, 0.87], [0.03, 0.875]], alu, { seg: 18 }); g.board(0, 0.87, 0, 0.034, 0.05, 0.034, alu, 0.004); g.turn(0, 0, 0, [[g.fine ? 0.0715 : 0.076, 0.44], [g.fine ? 0.0715 : 0.076, 0.52]], made(0xe8e6de, K.PAINT, 0.35), { seg: 18, cap: false });
    for (const a of [PI / 2, -PI / 2]) g.at(0, 0.72, 0, () => { g.turn(0, 0, 0, [[0.045, 0.06], [0.045, 0.11], [0.058, 0.112], [0.058, 0.145], [0.05, 0.152], [0.001, 0.153]], alu, { seg: 14 }); if (g.fine) { for (const k of [0, 1, 2]) g.at(0, 0, 0, () => g.board(0.056, 0.118, 0, 0.014, 0.018, 0.022, alu, 0.002), (k * 2 * PI) / 3); g.pipe([[0, 0.13, 0.058], [0.02, 0.08, 0.13], [0.01, 0.03, 0.105], [0, 0.0, 0.08]].map(([x, y, z]) => [x, y, z]), 0.004, ZINC, { seg: 4 }); } }, a, PI / 2);
  } },
  // Bottle bank: a drum over a steel plate, with round holes for the glass.
  bank: { near: 40, far: 150, make(g, at) {
    g.board(0, 0, 0, 1.5, 0.03, 1.5, ZINC, 0.005, 0.7); const s = made(0x2f6b4a, K.PAINT, 0.45);
    g.turn(0, 0, 0, [[0.62, 0.03], [0.62, 0.98], [0.6, 1.02], [0.5, 1.2], [0.3, 1.32], [0.05, 1.36], [0.001, 1.36]], s, { seg: 28, ao: (h) => 0.6 + Math.min(0.4, h) });
    for (const y of [0.1, 0.92]) g.turn(0, 0, 0, [[0.625, y - 0.03], [0.632, y - 0.025], [0.632, y + 0.025], [0.625, y + 0.03]], ZINC, { seg: 28, cap: false });
    for (const a of [-0.5, 0.5, PI]) g.at(Math.sin(a) * 0.53, 1.12, Math.cos(a) * 0.53, () => { g.turn(0, 0, 0, [[0.12, -0.02], [0.13, 0.05], [0.115, 0.06], [0.1, 0.05], [0.1, 0]], DARK, { seg: 18, cap: false }); g.turn(0, 0, 0, [[0.1, 0.024], [0.001, 0.026]], made(0x050506, K.PLASTIC, 0.9), { seg: 14, cap: false }); }, a, 1.05);
    g.wrap(0, 0, 0.6235, 0.4, 0.68, 0, 0.8, at.glas, PRINT); g.wrap(0, 0, 0.6238, 0.32, 0.7, 2.4, 0.72, at['tag:1'], PRINT);
  } },
  // ---- goods and work ----
  crates: { near: 30, far: 120, make(g) { const kinds = [0x2f5a8a, 0xb8322a, 0x3f6b3a]; for (let l = 0; l < 4; l++) {
    const s = made(kinds[l % 3], K.PLASTIC, 0.5);
    g.at(rng.range(-0.02, 0.02), l * 0.252, rng.range(-0.02, 0.02), () => { if (!g.fine) { for (const h of [0, 0.1, 0.2]) g.board(0, h, 0, 0.6, 0.05, 0.4, s); g.board(0, 0.02, 0, 0.56, 0.2, 0.36, made(0x2a221a, K.STONE, 0.9), 0, 0.5); if (l === 3) g.sheet((u, v) => [(u - 0.5) * 0.55, 0.252 + 0.03 * Math.sin(u * PI) * Math.sin(v * PI), (0.5 - v) * 0.35], 6, 6, made(0x96784a, K.STONE, 0.8)); return; } for (const k of [-1, 1]) { for (const h of [0, 0.1, 0.2]) { g.board(0, h, k * 0.19, 0.6, 0.05, 0.02, s, 0); g.board(k * 0.29, h, 0, 0.02, 0.05, 0.38, s, 0); } for (const q of [-1, 0, 1]) g.board(q * 0.28, 0, k * 0.19, 0.03, 0.25, 0.024, s, 0); } g.board(0, 0.02, 0, 0.55, 0.14, 0.35, made(0x3a2f24, K.STONE, 0.9), 0, 0.4);
      if (l === 3) for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) g.ball(-0.225 + i * 0.09 + rng.range(-0.01, 0.01), 0.155 + rng.range(0, 0.02), -0.13 + j * 0.087, 0.045, made(rng.pick([0xa98a55, 0x96784a, 0xb89a66]), K.STONE, 0.8), { seg: 7, rows: 3, from: -0.2, sy: 0.85 }); // potatoes
    }, rng.range(-0.1, 0.1));
  } } },
  pallets: { near: 34, far: 130, make(g) { for (let l = 0; l < 5; l++) g.at(rng.range(-0.04, 0.04), l * 0.145, rng.range(-0.04, 0.04), () => {
    if (!g.fine) { g.board(0, 0, 0, 1.2, 0.135, 0.8, DEAL, 0, 0.8); return; } planksOn(g, 0.12, 6, 1.2, 0.8, DEAL); planksOn(g, 0, 3, 1.2, 0.8, DEAL);
    for (const x of [-0.53, 0, 0.53]) for (const z of [-0.34, 0, 0.34]) g.board(x, 0.02, z, 0.13, 0.1, 0.1, DEAL, 0, 0.6);
  }, rng.range(-0.05, 0.05)); } },
  drums: { near: 34, far: 140, make(g) { for (const [x, z, c] of [[0, 0, 0x2b5f96], [0.62, 0.1, 0x2b5f96], [0.28, 0.56, 0xc8791c]]) {
    const s = made(c, K.PAINT, 0.45);
    g.turn(x, 0, z, [[0.28, 0], [0.29, 0.01], [0.29, 0.29], [0.3, 0.3], [0.29, 0.31], [0.29, 0.59], [0.3, 0.6], [0.29, 0.61], [0.29, 0.87], [0.295, 0.885], [0.28, 0.89], [0.27, 0.865], [0.001, 0.865]], s, { seg: 24, ao: (h) => 0.6 + Math.min(0.4, h) });
    if (g.fine) g.turn(x + 0.14, 0.865, z, [[0.03, 0], [0.03, 0.014], [0.001, 0.015]], DARK, { seg: 10 });
  } } },
  stack: { near: 34, far: 150, make(g) { for (const [x, y, z, w, r] of [[0, 0, 0, 0.9, 0.05], [0.95, 0, 0.1, 0.8, -0.08], [0.35, 0.72, 0.02, 0.7, 0.3]]) g.at(x, y, z, () => {
    const h = w * 0.8; g.board(0, 0.02, 0, w - 0.06, h - 0.03, w * 0.8 - 0.06, { ...DEAL, kind: K.BOARDS }, 0.004, [0.7, 1]);
    for (const a of [-1, 1]) { for (const q of [0, h - 0.09]) { g.board(0, q, a * (w * 0.4 - 0.02), w, 0.09, 0.03, DEAL, 0.004); g.board(a * (w / 2 - 0.02), q, 0, 0.03, 0.09, w * 0.8, DEAL, 0.004); } for (const b of [-1, 1]) g.board(a * (w / 2 - 0.045), 0, b * (w * 0.4 - 0.02), 0.09, h, 0.032, DEAL, 0.004); }
  }, r); } },
  cone: { near: 34, far: 100, make: cone },
  // Barrier in red and white bands on rubber feet, with a lamp that flashes after dark.
  barrier: { near: 40, far: 150, shade: 0.35, make(g, at) {
    const white = made(0xe9e6dd, K.PLASTIC, 0.45); for (const x of [-0.85, 0.85]) { g.board(x, 0, 0, 0.18, 0.09, 0.62, DARK, 0.02); g.board(x, 0.08, -0.014, 0.045, 1.04, 0.045, white, 0.006); }
    for (const y of [0.78, 0.3]) { g.board(0, y, 0, 1.96, 0.26, 0.04, white, 0.012); for (const s of [0, PI]) g.at(0, y + 0.13, 0.0212, () => g.print(0, 0, 0, 1.92, 0.236, at.bands, { ...PRINT, kind: K.SIGN }), s); }
    g.board(-0.85, 1.12, 0, 0.12, 0.11, 0.09, DARK, 0.012); g.at(-0.85, 1.3, 0, () => {
      g.turn(0, 0, 0, [[0.09, -0.034], [0.1, -0.03], [0.1, 0.03], [0.09, 0.034]], DARK, { seg: 18, cap: false });
      // A lens in either side, domed, with rings in it.
      for (const a of [0, PI]) g.at(0, 0, 0, () => g.turn(0, 0, 0, [[0.09, 0.03], [0.078, 0.045], [0.074, 0.041], [0.056, 0.054], [0.052, 0.05], [0.032, 0.059], [0.028, 0.055], [0.001, 0.061]], made(0xd2700e, K.PLASTIC, 0.2, 0, -5), { seg: 18, cap: false }), 0, a);
    }, 0, PI / 2);
  } },
  // Work on the pavement: slabs are out and a pipe lies bare in the sand below them, with the heap that came out, the slabs on a stack, and a spade left standing.
  dig: { near: 45, far: 150, shade: 0, make(g) {
    // Where slabs are out, row by row, the sand is dark, darkest along the slabs that are left: that makes it look sunk.
    const rows = [[1, 7], [0, 8], [0, 8], [1, 8], [2, 6]]; const out = (i, j) => rows[j] && i >= rows[j][0] && i < rows[j][1]; const sand = made(0x6a5840, K.STONE, 1); const shade = (i, j) => ([[0, 0], [-1, 0], [0, -1], [-1, -1]].every(([a, b]) => out(i + a, j + b)) ? 0.85 : 0.3);
    rows.forEach(([a, b], j) => { for (let i = a; i < b; i++) { const c = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; g.poly(c.map(([k, l]) => [k * 0.3 - 1.2, 0.008, l * 0.3 - 0.75]), sand, c.map(([k, l]) => [k * 0.3, l * 0.3]), c.map(([k, l]) => shade(k, l))); } });
    g.pipe([[-0.62, 0.03, -0.46], [0.2, 0.035, -0.5], [1.26, 0.025, -0.44]], 0.032, made(0x8a4a2a, K.PLASTIC, 0.45), { seg: 9 }); g.pipe([[-0.4, 0.02, -0.6], [0.3, 0.022, -0.57], [1.2, 0.02, -0.6]], 0.012, made(0x1d2022, K.PLASTIC, 0.5), { seg: 6 });
    for (const [x, z, a] of [[-0.95, -0.62, 0.3], [-1.0, 0.2, -0.2], [1.12, 0.5, 0.5], [0.1, 0.63, 0.1]]) g.at(x, 0.012, z, () => g.board(0, 0, 0, 0.3, 0.045, 0.3, made(0x9a9c9a, K.STONE, 0.9), 0.006), a, 0.04, 0.03);
    // The heap is a cone with a round top, a ragged foot and lumps, no steeper than sand can lie.
    const ground = (u, v) => { const a = u * 2 * PI; const r = 1.004 - v; const w = r * (1 + r ** 3 * (0.1 * Math.sin(a * 2 + 0.6) + 0.06 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 9))); return [-0.35 + 0.86 * w * Math.sin(a), 0.6 * w * Math.cos(a)]; };
    g.sheet((u, v) => { const [x, z] = ground(u, v); return [x, 0.002 + 0.44 * Math.max(0, 1 - Math.hypot(1.004 - v, 0.16)) + 0.018 * v * Math.sin(x * 21 + z * 17) * Math.sin(z * 25 - x * 9), z]; }, 36, 11, made(0xa8926c, K.STONE, 1), { uv: ground });
    for (let l = 0; l < 5; l++) for (const x of [0.62, 0.95]) g.board(x + rng.range(-0.01, 0.01), l * 0.062, -0.18 + rng.range(-0.01, 0.01), 0.3, 0.058, 0.3, made([0x9a9c9a, 0x8c8e8d, 0xa6a7a3][(l + (x > 0.8 ? 1 : 0)) % 3], K.STONE, 0.9), 0.006);
    g.at(-0.5, 0.3, 0.05, () => { g.pipe([[0, 0, 0], [0, 0.95, 0]], 0.016, OAK, { seg: 7 }); g.pipe([[-0.07, 0.95, 0], [0.07, 0.95, 0]], 0.014, OAK, { seg: 6 }); g.plate([[-0.1, -0.22], [0, -0.28], [0.1, -0.22], [0.09, 0.04], [-0.09, 0.04]], -0.004, 0.004, ZINC); }, 0.4, 0.12, -0.16);
  } },
  // Steel tubes, planks and netting against a front; its back towards the wall.
  scaffold: { near: 60, far: 460, shade: 0.15, make(g) {
    const t = ZINC; const bay = 2.2;
    for (let i = 0; i < 4; i++) for (const z of [-0.42, 0.42]) { const x = (i - 1.5) * bay; g.board(x, 0, z, 0.22, 0.04, 0.22, OAK, 0.004); g.pipe([[x, 0.04, z], [x, z > 0 ? 9.3 : 8.6, z]], 0.026, t, { seg: 7 }); } for (let l = 0; l < 4; l++) {
      const y = 2.1 + l * 2; for (const z of [-0.42, 0.42]) for (const h of [0, 0.55, 1.05]) if (h === 0 || z > 0) g.pipe([[-1.5 * bay - 0.12, y + h, z], [1.5 * bay + 0.12, y + h, z]], 0.022, t, { seg: 6 });
      for (let i = 0; i < 4; i++) g.pipe([[(i - 1.5) * bay, y, -0.55], [(i - 1.5) * bay, y, 0.52]], 0.022, t, { seg: 6 }); for (let k = 0; k < 3; k++) g.board(0, y + 0.025, -0.26 + k * 0.26, 3 * bay + 0.3, 0.04, 0.24, DEAL, 0.004);
      g.board(0, y + 0.07, 0.4, 3 * bay + 0.2, 0.15, 0.025, made(0xc89a2c, K.PAINT, 0.6), 0.003);
    }
    g.pipe([[-1.5 * bay, 0.15, 0.44], [-0.5 * bay, 2.05, 0.44]], 0.02, t, { seg: 6 }); // only here, with the ladder behind it: people have to get at the front door
    // Netting that the wind pulls at, tied to the tubes; you can see the front through it.
    const net = { ...made(0x76877f, K.CLOTH, 0.95), ao: 1 };
    for (let i = 0; i < 3; i++) for (let l = 0; l < 2; l++) g.glass.sheet((u, v) => [(i - 1.5 + u) * bay, 4.15 + l * 2.15 + v * 2.15, 0.47 + 0.12 * Math.sin(u * PI) * Math.sin(v * PI) * (i % 2 ? 1 : 0.6) + 0.035 * Math.sin(u * 9 + v * 7 + i * 2) * Math.sin(v * PI) + 0.02 * Math.sin(u * 23 - v * 11 + l)], 14, 10, net, { uv: (u, v) => [u * 2.2, v * 2.1] });
    if (g.fine) { g.at(-1.6, 0, 0.1, () => { for (const s of [-0.18, 0.18]) g.pipe([[s, 0, 0], [s, 2.5, 0]], 0.02, t, { seg: 6 }); for (let k = 1; k < 9; k++) g.pipe([[-0.18, k * 0.28, 0], [0.18, k * 0.28, 0]], 0.012, t, { seg: 5 }); }, PI / 2, 0.16); } } },
  // ---- along the water ----
  buoy: { near: 34, far: 160, make(g) {
    const w = made(0xe8e6de, K.PAINT, 0.45); g.board(0, 0, 0, 0.08, 1.5, 0.08, w, 0.008, [0.65, 1]); g.board(0, 0.72, 0.045, 0.62, 0.72, 0.02, made(0x2b5f96, K.PAINT, 0.45), 0.006); const o = made(0xd9481c, K.PLASTIC, 0.45);
    g.at(0, 1.08, 0.105, () => {
      const n = 28;
      g.pipe(Array.from({ length: n + 1 }, (_, k) => { const t = (k / n) * 2 * PI; return [Math.sin(t) * 0.24, Math.cos(t) * 0.24, 0]; }), 0.062, o, { seg: 10, caps: false });
      for (let q = 0; q < 4; q++) g.pipe(Array.from({ length: 5 }, (_, k) => { const t = (q / 4 + 0.125 + (k - 2) * 0.018) * 2 * PI; return [Math.sin(t) * 0.24, Math.cos(t) * 0.24, 0]; }), g.fine ? 0.065 : 0.072, w, { seg: 10 });
    });
    if (g.fine) g.board(0, 1.5, 0.03, 0.66, 0.03, 0.2, w, 0.005);
  } },
  // Three posts that lean together, held by a band.
  dolphin: { near: 45, far: 420, shade: 0, make(g) {
    const s = made(0x5a4a3a, K.WOOD, 0.85); const wet = made(0x20241a, K.WOOD, 0.35); // up to where the tide comes they are dark and green
    for (let k = 0; k < 3; k++) { const a = (k * 2 * PI) / 3; g.at(Math.sin(a) * 0.46, -2, Math.cos(a) * 0.46, () => { g.turn(0, 0, 0, [[0.17, 0], [0.166, 2.62 + k * 0.03]], wet, { seg: 12, cap: false }); g.turn(0, 0, 0, [[0.166, 2.62 + k * 0.03], [0.16, 4.1 + k * 0.05], [0.12, 4.16 + k * 0.05], [0.001, 4.17 + k * 0.05]], s, { seg: 12 }); }, a, -0.07); }
    g.turn(0, 1.55, 0, [[0.365, 0], [0.38, 0.02], [0.378, 0.1], [0.36, 0.12]], made(0x5a4a44, K.RUST, 0.8, 0.4), { seg: 16, cap: false });
  } },
  // A clinker-built rowing boat, its bow towards +z: closed, for under a tarpaulin, or open with the oars shipped.
  boat: { near: 48, far: 260, shade: 0, make: (g) => hull(g) },
  // The tarpaulin, over a pole from bow to stern, with a hem that hangs clear of the side and ropes across it that are tied below.
  cover: { near: 48, far: 260, shadow: false, make(g) {
    const s = own(made(0xffffff, K.CLOTH, 0.6)); const wide = (t) => half(t) + 0.046; const top = (t, a) => 0.506 + sheer(t) + 0.28 * (1 - t * t * 0.8) * (1 - Math.abs(a) ** 1.6) - 0.022 * Math.sin(t * 10.5 + 10.5) * (1 - Math.abs(a)) - 0.012 * Math.sin(a * 9 + t * 5) * Math.sin(Math.abs(a) * PI);
    g.sheet((u, v) => { const [t, a] = [v * 2 - 1, u * 2 - 1]; return [a * wide(t), top(t, a), -t * 1.87]; }, 14, 28, s, { thick: 0.006, uv: (u, v) => [u * 1.4, v * 3.7] }); const hem = (t) => 0.145 + 0.025 * Math.sin(t * 18.5);
    for (const side of [-1, 1]) g.sheet((u, v) => { const t = (side > 0 ? u : 1 - u) * 2 - 1; return [side * (wide(t) + 0.008 * v), top(t, 1) - v * hem(t), -t * 1.87]; }, 30, 1, s, { thick: 0.006, uv: (u, v) => [u * 3.7, v * 0.12] });
    const rope = made(0xcfc6ae, K.ROPE, 0.9); for (let k = -3; k < 4; k++) {
      const t = k / 4; const n = g.fine ? 14 : 6; const over = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 2 - 1; return [a * (wide(t) + 0.004), top(t, a) + 0.009, -t * 1.87]; }); const down = (e) => [[e * (wide(t) + 0.018), top(t, 1) - hem(t) - 0.02, -t * 1.87], [e * (half(t) - 0.02), top(t, 1) - hem(t) - 0.075, -t * 1.87]];
      g.pipe([...down(-1).reverse(), ...over, ...down(1)], 0.008, rope, { seg: 5, caps: false });
    }
  } },
  dinghy: { near: 48, far: 260, shade: 0, make(g) {
    // The seats reach from side to side: as wide as the inside of the hull is there.
    hull(g, true); for (const z of [-0.95, 0.05, 0.95]) g.board(0, 0.27, z, 2 * (Math.min(...[-0.12, 0.12].map((d) => half(-(z + d) / 1.85))) * 0.97 - 0.03), 0.03, 0.24, OAK, 0.006);
    for (const x of [-0.24, 0.28]) { g.pipe([[x, 0.33, -1.3], [x * 0.8, 0.36, 0.9]], 0.02, DEAL, { seg: 7 }); g.board(x * 0.8 - 0.005, 0.34, 1.15, 0.12, 0.016, 0.5, DEAL, 0.004); } if (g.fine) {
      for (const s of [-1, 1]) { const x = s * half(-0.14 / 1.85); g.pipe([[x, 0.47, 0.14], [x, 0.53, 0.14]], 0.008, ZINC, { seg: 5 }); g.pipe(bend([[x, 0.6, 0.085], [x, 0.525, 0.1], [x, 0.525, 0.18], [x, 0.6, 0.195]], 0.03, 3), 0.008, ZINC, { seg: 5 }); } // rowlocks
      g.turn(0.2, 0.08, -0.5, [[0.1, 0], [0.13, 0.2], [0.135, 0.21], [0.125, 0.2], [0.097, 0.01], [0.001, 0.01]], made(0xb8322a, K.PLASTIC, 0.5), { seg: 14, cap: false }); g.sheet((u, v) => [(u - 0.5) * 0.7, 0.1, 0.5 - v], 1, 1, made(0x2f4648, K.PLASTIC, 0.08));
    }
  } },
};
const half = (t) => 0.68 * Math.max(0.02, 1 - Math.max(0, -t) ** 2.6) * (1 - 0.22 * Math.max(0, t) ** 2); // half the width of a boat, t from -1 at the bow to 1 at the stern
const sheer = (t) => 0.16 * Math.max(0, -t) ** 2 + 0.05 * Math.max(0, t) ** 2;
function hull(g, open = false) {
  const paint = own(made(0xffffff, K.PAINT, 0.45)); const wood = made(0x7d5a38, K.WOOD, 0.6); const n = 5; const row = (v) => [Math.sin(v * PI / 2) ** 0.75, 1 - Math.cos(v * PI / 2)]; // a cross-section, from the keel up
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) g.sheet((u, v) => { const t = (s > 0 ? u : 1 - u) * 2 - 1; const [w, h] = row((k + v) / n); return [s * (half(t) * w + (1 - v) * 0.012), -0.12 + h * (0.58 + sheer(t)) + (1 - h) * 0.1 * Math.max(0, -t) ** 3, -t * 1.85]; }, 20, 1, k === n - 1 ? wood : paint, { thick: open ? 0.02 : 0, back: wood, uv: (u, v) => [u * 3.7, v * 0.12], ao: 0.75 + 0.05 * k });
  const [a, b] = [half(1), 0.46 + sheer(1)]; const T = Array.from({ length: 9 }, (_, k) => { const v = k / 4 - 1; const [w, h] = row(Math.abs(v)); return [Math.sign(v) * a * w, -0.12 + h * (b + 0.12), -1.85]; }); g.poly([...T].reverse(), wood); if (open) g.poly(T.map(([x, y, z]) => [x, y, z + 0.03]), wood);
  for (const s of [-1, 1]) g.pipe(Array.from({ length: 17 }, (_, k) => { const t = (k / 16) * 2 - 1; return [s * half(t), 0.47 + sheer(t), -t * 1.85]; }), 0.026, wood, { seg: 6 }); g.pipe([[0, 0.66, 1.87], [0, 0.3, 1.82], [0, 0.0, 1.62]], 0.03, wood, { seg: 6 });
}
