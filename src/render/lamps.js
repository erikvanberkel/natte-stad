// Street lamps by district, and traffic lights.
import { K } from './finish.js';
import { ZINC, made, bend, rounded } from './smith.js';

const PI = Math.PI; const GREEN = made(0x2a4436, K.PAINT, 0.42); const DARK = made(0x15171a, K.PLASTIC, 0.6); const STEEL = made(0x485257, K.PAINT, 0.4, 0.15); const HOUSING = made(0x17191b, K.PLASTIC, 0.5);
const WARM = 0xf3dcb8; const PRINT = made(0xffffff, K.PRINT, 0.4);
// A plate that lies flat, its front down: x to the left, y forward.
const flat = (g, x, y, z, fn) => g.at(x, y, z, fn, 0, PI / 2);
// A little door in a round post, at height y, facing away from the street.
const door = (g, r, y, h, w, s) => { if (!g.fine) return; const a = w / r; g.sheet((u, v) => { const t = PI + (u - 0.5) * a; return [Math.sin(t) * (r + 0.004), y + v * h, Math.cos(t) * (r + 0.004)]; }, 5, 1, s); for (const k of [0.12, 0.88]) g.at(Math.sin(PI) * r, y + h * k, -r - 0.004, () => g.turn(0, 0, 0, [[0.008, 0], [0.006, 0.004]], DARK, { seg: 6 }), 0, -PI / 2); };
// The head of a modern lamp: a flat paddle with ribs on top and small lamps in rows below, its arm coming in at the origin.
function paddle(g, l, w, s, glow) {
  flat(g, 0, 0, 0, () => {
    g.plate([[-0.035, -0.06], [0.035, -0.06], [w * 0.36, l * 0.16], [w / 2, l * 0.42], [w / 2, l * 0.86], [w * 0.4, l], [-w * 0.4, l], [-w / 2, l * 0.86], [-w / 2, l * 0.42], [-w * 0.36, l * 0.16]], -0.035, 0.03, s, { e: 0.012 });
    g.poly([[-w * 0.38, l * 0.42, 0.032], [w * 0.38, l * 0.42, 0.032], [w * 0.38, l * 0.93, 0.032], [-w * 0.38, l * 0.93, 0.032]], made(WARM, K.PLASTIC, 0.2, 0, -glow));
    if (g.fine) for (let k = 0; k < 6; k++) g.board(0, l * (0.46 + k * 0.075), -0.045, w * 0.7, 0.008, 0.024, s, 0.002);
  });
}
// The glass lantern on an old post, y0 its lowest point.
function lantern(g, y0) {
  g.at(0, y0, 0, () => {
    const hex = (r, y) => Array.from({ length: 7 }, (_, k) => [Math.sin((k / 6) * 2 * PI) * r, y, Math.cos((k / 6) * 2 * PI) * r]);
    g.turn(0, 0, 0, [[0.044, 0], [0.062, 0.03], [0.07, 0.06], [0.05, 0.09], [0.034, 0.13], [0.04, 0.17], [0.055, 0.2]], GREEN, { seg: 12 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 2 * PI; const c = Math.sin(a); const d = Math.cos(a); g.pipe(bend([[c * 0.045, 0.1, d * 0.045], [c * 0.13, 0.14, d * 0.13], [c * 0.132, 0.31, d * 0.132]], 0.08, g.fine ? 4 : 1), 0.009, GREEN, { seg: 6, caps: g.fine });
      g.pipe([[c * 0.138, 0.31, d * 0.138], [c * 0.25, 0.85, d * 0.25]], 0.011, GREEN, { seg: 6, caps: g.fine }); if (g.fine) g.ball(c * 0.262, 0.9, d * 0.262, 0.02, GREEN, { seg: 6, rows: 4, sy: 1.5 });
    }
    g.turn(0, 0, 0, [[0.03, 0.2], [0.12, 0.27], [0.15, 0.3], [0.15, 0.325]], GREEN, { seg: 6, flat: true }); g.pipe(hex(0.249, 0.855), 0.013, GREEN, { seg: 6 });
    g.glass.turn(0, 0, 0, [[0.134, 0.325], [0.246, 0.855]], { ...made(0xe9dcbc, g.fine ? K.PLASTIC : K.PANE, 0.08, 0, -0.35), ao: g.fine ? 0.28 : 1 }, { seg: 6, flat: true, cap: false });
    if (!g.crude) { g.turn(0, 0, 0, [[0.05, 0.325], [0.05, 0.36], [0.03, 0.37], [0.03, 0.42]], GREEN, { seg: 10 }); g.turn(0, 0, 0, [[0.03, 0.42], [0.048, 0.46], [0.052, 0.58], [0.036, 0.66], [0.01, 0.69]], made(WARM, K.PLASTIC, 0.3, 0, -7), { seg: 10 }); }
    g.turn(0, 0, 0, [[0.272, 0.855], [0.278, 0.885], [0.262, 0.9], [0.2, 0.95], [0.142, 1.03], [0.112, 1.12], [0.108, 1.16]], GREEN, { seg: 6, flat: true });
    g.turn(0, 0, 0, [[0.07, 1.15], [0.07, 1.21], [0.118, 1.215], [0.112, 1.235], [0.07, 1.27], [0.03, 1.31], [0.016, 1.33], [0.028, 1.355], [0.03, 1.375], [0.016, 1.4], [0.006, 1.47]], GREEN, { seg: 12 });
  });
}

// head: height of the light, how far out along the yaw, its colour, its strength (1 is a normal lamp) and how much of it goes sideways and up.
export const LAMPS = {
  hall: { head: { up: 0, out: 0, color: [1, 0.81, 0.59], power: 1, spill: 0.15 } }, // only the light: the lamp itself belongs to the building it hangs in
  shelter: { head: { up: 2.06, out: 0.1, color: [1, 0.9, 0.76], power: 0.2, spill: 0.3 } }, // at a tram stop, see tramway.js
  lantern: {
    head: { up: 3.72, out: 0, color: [1, 0.7, 0.38], power: 0.8, spill: 0.5 }, near: 42, far: 500,
    make(g, at) {
      g.turn(0, 0, 0, [[0.2, 0], [0.2, 0.1], [0.175, 0.125]], GREEN, { seg: 8, flat: true, ao: (h) => 0.6 + Math.min(0.4, h * 3) });
      g.turn(0, 0, 0, [[0.15, 0.12], [0.162, 0.15], [0.15, 0.185], [0.128, 0.22], [0.12, 0.27], [0.112, 0.66], [0.118, 0.7], [0.142, 0.735], [0.142, 0.76], [0.112, 0.79], [0.085, 0.83], [0.074, 0.9], [0.074, 0.93], [0.088, 0.95], [0.088, 0.97], [0.066, 0.99]], GREEN, { seg: 20 });
      g.turn(0, 0, 0, [[0.064, 0.98], [0.063, 1.03], [0.049, 2.86], [0.048, 2.9]], GREEN, { seg: 40, flutes: [10, 0.009, 1.0, 2.87] });
      g.turn(0, 0, 0, [[0.05, 2.88], [0.064, 2.9], [0.07, 2.925], [0.064, 2.95], [0.05, 2.97], [0.046, 3.02], [0.048, 3.08]], GREEN, { seg: 14 });
      if (g.fine) { g.wrap(0, 0, 0.1225, 0.36, 0.52, 0, 0.16, at.drops, made(0x2a4436, K.PRINT, 0.42)); for (const s of [-1, 1]) g.pipe(bend([[s * 0.05, 2.78, 0], [s * 0.12, 2.8, 0], [s * 0.17, 2.94, 0]], 0.06), 0.008, GREEN, { seg: 6 }); }
      g.pipe([[-0.31, 2.985, 0], [0.31, 2.985, 0]], 0.014, GREEN, { seg: 8 }); for (const s of [-1, 1]) g.ball(s * 0.32, 2.985, 0, 0.026, GREEN, { seg: 8, rows: 6 });
      lantern(g, 3.06);
    },
  },
  mast: {
    head: { up: 6.32, out: 1.35, color: [1, 0.83, 0.6], power: 1, spill: 0.1 }, near: 42, far: 500,
    make(g, at) {
      g.turn(0, 0, 0, [[0.125, 0], [0.125, 0.02], [0.1, 0.045], [0.092, 0.05]], DARK, { seg: 16 });
      g.turn(0, 0, 0, [[0.088, 0.03], [0.086, 1.18], [0.078, 1.24], [0.046, 6.02], [0.046, 6.1]], ZINC, { seg: 16 }); door(g, 0.0875, 0.5, 0.44, 0.115, { ...ZINC, color: 0x8b9194 });
      if (g.fine) { g.wrap(0, 0, 0.0795, 1.52, 1.62, PI, 0.1, at['sticker:5'], PRINT); g.wrap(0, 0, 0.0812, 1.36, 1.46, PI + 0.35, 0.1, at['sticker:0'], { ...PRINT, kind: K.PRINT + K.SHIFT }); g.turn(0, 0, 0, [[0.05, 5.98], [0.056, 6.0], [0.056, 6.06], [0.05, 6.08]], ZINC, { seg: 14 }); }
      g.pipe(bend([[0, 6.05, 0], [0, 6.3, 0], [0, 6.38, 0.98]], 0.3, 5), 0.028, ZINC, { seg: 10 }); g.at(0, 6.385, 0.98, () => paddle(g, 0.66, 0.29, made(0x4a5054, K.PAINT, 0.38, 0.2), 5), 0, -0.07);
    },
  },
  // Along the wide boulevard: one arm over the road, a lower one over the pavement. The wires of the tram hang from it too.
  double: {
    head: { up: 8.12, out: 2.45, color: [1, 0.87, 0.68], power: 1.45, spill: 0.1 }, near: 46, far: 560,
    make(g, at) {
      g.turn(0, 0, 0, [[0.18, 0], [0.18, 0.03], [0.15, 0.06], [0.14, 0.07], [0.14, 1.3], [0.15, 1.33], [0.15, 1.38], [0.105, 1.46], [0.1, 1.5], [0.082, 7.9], [0.05, 8.35], [0.02, 8.44], [0.001, 8.45]], STEEL, { seg: 20, ao: (h) => 0.6 + Math.min(0.4, h * 2) }); door(g, 0.14, 0.45, 0.6, 0.15, { ...STEEL, color: 0x343c41 });
      const ring = made(0xc9ced0, K.PAINT, 0.25, 0.9); for (const y of [1.36, 4.52, 7.3]) g.turn(0, 0, 0, [[y < 2 ? 0.153 : 0.1, y - 0.03], [y < 2 ? 0.156 : 0.103, y - 0.02], [y < 2 ? 0.156 : 0.103, y + 0.02], [y < 2 ? 0.153 : 0.1, y + 0.03]], ring, { seg: 18, cap: false });
      const arm = (y, z, up, r) => { const n = 8; g.pipe(Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [0, y + up * Math.sin(t * PI / 2), z * t]; }), Array.from({ length: n + 1 }, (_, k) => r * (1 - 0.4 * (k / n))), STEEL, { seg: 10 }); };
      arm(7.3, 2.0, 0.86, 0.05); g.pipe([[0, 8.3, 0.03], [0, 8.2, 1.62]], 0.011, STEEL, { seg: 6 }); g.at(0, 8.18, 1.98, () => paddle(g, 0.82, 0.34, STEEL, 6));
      arm(4.52, -0.95, 0.42, 0.036); g.at(0, 4.96, -0.93, () => paddle(g, 0.52, 0.25, STEEL, 5), PI);
      if (g.fine) g.wrap(0, 0, 0.103, 1.62, 1.74, PI, 0.12, at['sticker:0'], { ...PRINT, kind: K.PRINT + K.SHIFT });
    },
  },
  harbour: {
    head: { up: 7.72, out: 2.0, color: [1, 0.6, 0.24], power: 1.3, spill: 0.2 }, near: 42, far: 520,
    make(g, at) {
      const block = made(0x9a9993, K.STONE, 0.9); g.board(0, 0, 0, 0.52, 0.38, 0.52, block, 0.02, [0.7, 1]); g.turn(0, 0, 0, [[0.13, 0.37], [0.125, 1.5], [0.06, 7.7], [0.05, 7.72]], ZINC, { seg: 8, flat: true });
      const e = g.fine ? 0.133 : 0.148; for (let k = 0; k < 4; k++) g.turn(0, 0, 0, [[e, 0.55 + k * 0.2], [e - 0.001, 0.75 + k * 0.2]], made(k % 2 ? 0x17181a : 0xe0a81c, K.PAINT, 0.55), { seg: 8, flat: true, cap: false });
      if (g.fine) { g.board(0, 1.5, -0.17, 0.26, 0.42, 0.14, made(0x7d8a8c, K.PAINT, 0.5), 0.012); g.at(0, 1.74, -0.242, () => g.print(0, 0, 0, 0.13, 0.13, at.danger, PRINT), PI); g.pipe([[0.06, 0.38, -0.15], [0.06, 1.5, -0.17]], 0.014, ZINC, { seg: 6 }); }
      g.pipe(bend([[0, 7.5, 0], [0, 7.95, 0.02], [0, 8.05, 1.62]], 0.4, 6), 0.034, ZINC, { seg: 10 }); const cap = made(0x8f979a, K.PAINT, 0.45, 0.3);
      g.at(0, 7.98, 1.98, () => {
        g.at(0, 0, 0, () => g.ball(0, 0, 0, 1, cap, { seg: 14, rows: 5, from: 0 }), 0, 0, 0, [0.17, 0.13, 0.4]);
        g.at(0, 0, 0, () => g.ball(0, 0, 0, 1, made(0xf4c27c, K.PLASTIC, 0.12, 0, -5), { seg: 14, rows: 5, from: -1, to: 0 }), 0, 0, 0, [0.14, 0.12, 0.3]);
        g.at(0, 0, 0, () => g.turn(0, 0, 0, [[1, -0.03], [1.04, 0], [1, 0.03]], cap, { seg: 14, cap: false }), 0, 0, 0, [0.17, 1, 0.4]);
      }, 0, -0.08);
    },
  },
};

// ---- traffic lights: red 3.21, amber 2.88 and green 2.55 m above the pavement, 0.3 m in front of the post ----
const RED = 0xff2a18; const AMBER = 0xffa010; const GO = 0x2bff8a;
const lens = (color, id) => ({ color, kind: K.LENS, rough: 0.2, metal: 0, glow: id / 16 });
// One lamp: a round lens under a hood. z: the front of its housing.
function lamp(g, x, y, z, r, color, id, q) {
  const n = g.fine ? 18 : 8; const v = (k) => [Math.cos((k / n) * 2 * PI), Math.sin((k / n) * 2 * PI)];
  g.poly(Array.from({ length: n }, (_, k) => [x + v(k)[0] * r, y + v(k)[1] * r, z + 0.012]), lens(color, id), Array.from({ length: n }, (_, k) => [(q.u0 + q.u1) / 2 + v(k)[0] * (q.u1 - q.u0) / 2, (q.v0 + q.v1) / 2 + v(k)[1] * (q.v1 - q.v0) / 2]));
  g.sheet((u, w) => { const a = (-0.12 + u * 1.24) * PI; const e = r * 1.14 * (1 - w * 0.06); return [x + Math.cos(a) * e, y + Math.sin(a) * e, z + w * r * (1.0 + 0.9 * Math.sin(Math.max(0, Math.min(1, u)) * PI))]; }, 14, 1, HOUSING, { thick: 0.004 });
}
// Three lamps above each other with a black board behind them.
function head(g, x, y, z, at, board = true) {
  if (board) g.at(x, y, z, () => { g.plate(rounded(0.6, 1.36, 0.1, 5), -0.012, 0, HOUSING); if (g.fine) { const o = rounded(0.57, 1.33, 0.088, 5); g.plate(o, 0, 0.002, made(0xe9e7df, K.PAINT, 0.4), { holes: [rounded(0.51, 1.27, 0.062, 5).reverse()] }); } });
  for (const [k, c, id] of [[1, RED, 0], [0, AMBER, 1], [-1, GO, 2]]) { g.at(x, y + k * 0.33, z + 0.075, () => { g.plate(rounded(0.32, 0.322, 0.05, 3), -0.075, 0.075, HOUSING, { e: 0.01 }); lamp(g, 0, 0, 0.075, 0.1, c, id, at.lens); }); }
}
const bands = (g, r, from, to) => { const n = Math.round((to - from) / 0.42); for (let k = 0; k < n; k++) { const a = from + ((to - from) * k) / n; const b = from + ((to - from) * (k + 1)) / n; g.turn(0, 0, 0, [[r, a], [r, b]], made(k % 2 ? 0x1b1d1f : 0xdeddd6, K.PAINT, 0.45), { seg: 16, cap: false }); } };
function signal(g, at) {
  g.turn(0, 0, 0, [[0.1, 0], [0.1, 0.03], [0.075, 0.05]], DARK, { seg: 14 }); bands(g, 0.06, 0.03, 3.66); g.turn(0, 0, 0, [[0.064, 3.64], [0.064, 3.67], [0.04, 3.7], [0.01, 3.71]], DARK, { seg: 14 });
  head(g, 0, 2.88, 0.14, at); for (const y of [2.45, 3.3]) g.board(0, y, 0.08, 0.05, 0.06, 0.14, HOUSING);
  // For cyclists, low on the post; for people who cross here, facing along the kerb, with their own button.
  for (const [k, c, id] of [[1, RED, 0], [0, AMBER, 1], [-1, GO, 2]]) g.at(0, 1.62 + k * 0.125, 0.1, () => { g.plate(rounded(0.12, 0.12, 0.02, 2), -0.05, 0.02, HOUSING, { e: 0.004 }); lamp(g, 0, 0, 0.02, 0.042, c, id, at['lens:bike']); });
  g.at(-0.1, 0, 0, () => { for (const [k, c, id, q] of [[1, RED, 4, 'lens:stand'], [0, GO, 0, 'lens:walk']]) g.at(0, 2.18 + k * 0.23, 0, () => { g.plate(rounded(0.22, 0.225, 0.03, 3), -0.05, 0.06, HOUSING, { e: 0.008 }); lamp(g, 0, 0, 0.06, 0.08, c, id, at[q]); }); }, -PI / 2);
  g.board(0, 0.98, -0.085, 0.1, 0.2, 0.06, made(0xe5b31f, K.PAINT, 0.45), 0.01); g.at(0, 1.1, -0.116, () => g.turn(0, 0, 0, [[0.026, 0], [0.022, 0.008]], made(0xb9bdbf, K.PAINT, 0.3, 0.8), { seg: 10 }), 0, -PI / 2);
  if (g.fine) g.wrap(0, 0, 0.0612, 1.25, 1.35, PI, 0.1, at['sticker:0'], { ...PRINT, kind: K.PRINT + K.SHIFT });
}
export const SIGNALS = {
  signal: { near: 48, far: 420, make: signal },
  // On wide roads a second set hangs over the lanes.
  gantry: {
    near: 55, far: 460,
    make(g, at) {
      signal(g, at); const s = ZINC; g.turn(0, 0, 0, [[0.09, 3.62], [0.078, 5.55], [0.076, 5.6]], s, { seg: 14 });
      g.pipe(bend([[0, 5.45, 0], [0, 5.82, 0], [-4.75, 5.98, 0]], 0.35, 5), 0.05, s, { seg: 10 }); g.at(-4.35, 5.42, 0.09, () => head(g, 0, 0, 0, at)); for (const y of [5.2, 5.7]) g.board(-4.35, y, 0.03, 0.05, 0.05, 0.14, HOUSING); g.pipe([[-4.35, 5.95, 0], [-4.35, 4.95, 0]], 0.022, s, { seg: 6 });
    },
  },
};
