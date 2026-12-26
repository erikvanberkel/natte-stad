// Signs of life: what people hang on their houses, and smoke from their chimneys. Flags, washing, sun blinds, dishes and boards.
import { BACK, BOTTOM, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { IRON, STEEL, tint, wood } from './parts.js';
import { canvas, scallops } from './shopfronts.js';
import { notice } from './adverts.js';
import { TAU } from '../core/util.js';

const { PLAIN, STRIPES } = CLOTH;
export const BLINDS = [[0xc8642a, STRIPES], [0x3f6f4a, STRIPES], [0x2c4a70, STRIPES], [0xb0802c, STRIPES], [0x8a4a2a, PLAIN], [0x4a5a3c, PLAIN]];
export const WIND = [0.8, 0.6]; // the same for all flags and all smoke in town
const WHITE = wood(0xe8e2d2); const BAGS = [0x2a4a7a, 0x8a2f2a, 0x3a3c40, 0x6a5a2a]; const DISHES = [0xb8bcbe, 0xd8d6ce, 0x5a5f62].map((c) => skin(c, PLAIN, 0.4)); const SHADES = [0xc8502e, 0x2f6f8a, 0xd8b040, 0x4a7a4a, 0xe0dccc];

// A flag on a slanting pole; its foot is at (u, v). Whoever has passed an exam hangs the school bag out with it.
export function flag(f, u, v, rng) {
  const { small, iron } = f.c; const k = f.tx * WIND[0] + f.tz * WIND[1] > 0 ? 1 : -1; const on = (t) => [u, v + 1.5 * t, 0.03 + 1.3 * t]; const [, top, out] = on(1); const which = rng.pick([0, 0, 0, 1, 1, 2]); const n = 6;
  f.bar(small, on(0), on(1), 0.045, WHITE); small.dome(...f.at(...on(1)), 0.05, skin(0xc09a3a, PLAIN, 0.3, 0.6)); f.box(small, u - 0.06, v - 0.1, 0, u + 0.06, v + 0.14, 0.09, IRON);
  // It hangs from the outer half of the pole and blows along the wall, a little downwards; the shader makes it wave.
  const [a, b, c] = [-0.345, -0.615 * k, 0.71 * k]; iron.room(4 * n, 6 * n);
  for (let i = 0; i < n; i++) {
    for (const [s, t] of [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]]) { const [x, y, w] = on(0.42 + 0.55 * t); const q = iron.corner(...f.at(x + (k * 1.25 * s) / n, y - (0.7 * s) / n, w), f.tx * a + f.nx * c, b, f.tz * a + f.nz * c); iron.run[q / 2] = (1.43 * s) / n; iron.run[q / 2 + 1] = 1.09 * t; iron.tint.set([255, 255, 255, 255], q); iron.skin.set([12, 200, which, 1.09 * 20], q); }
    iron.close(4);
  }
  if (which || rng.chance(0.4)) return; const bag = rng.pick(BAGS); for (const e of [-0.1, 0.1]) f.bar(small, [u, top, out], [u + e, top - 0.34, out], 0.03, IRON);
  f.box(small, u - 0.18, top - 0.76, out - 0.08, u + 0.18, top - 0.34, out + 0.07, wood(bag), 0); f.box(small, u - 0.17, top - 0.54, out + 0.07, u + 0.17, top - 0.35, out + 0.085, wood(tint(bag, 1.4)), BACK);
}

// Smoke from the top of a chimney, if somebody has the stove on. All corners are at the foot of the plume: the paint material gives it its shape, 4 to 8 m high.
export function smoke(c, [x, y, z]) {
  const nth = Math.abs(Math.round(x * 7 + z * 13)); if (nth % 4) return; const o = c.paint; const n = 5; o.room(4 * n, 6 * n);
  for (let i = 0; i < n; i++) { for (const [e, t] of [[-1, i], [1, i], [1, i + 1], [-1, i + 1]]) { const q = o.corner(x, y, z, 0, 1, 0); o.run[q / 2] = e; o.run[q / 2 + 1] = t / n; o.tint[q] = o.tint[q + 1] = o.tint[q + 2] = 226; o.tint[q + 3] = 0; o.skin[q] = 9; o.skin[q + 1] = 13; o.skin[q + 2] = 40 + (nth % 41); o.skin[q + 3] = nth & 255; } o.close(4); }
}

// Washing on a line between two points, h long; the shader draws what hangs there. Poles carry it where there is nothing else.
export function washing(f, a, b, h, foot) {
  f.rail([a[0], a[1] - h, a[2]], [b[0], b[1] - h, b[2]], h, WHITE, 11); if (foot !== undefined) for (const [u, v, w] of [a, b]) f.bar(f.c.small, [u, foot, w], [u, v + 0.03, w], 0.03, STEEL);
}

// A dish looks south-east, at a satellite; so only walls on that side have one. It sits on a mast at (u, v), w out from the wall.
export const sees = (f) => f.nz > 0.1 || f.nx > 0.6;
export function dish(f, u, v, w, rng, wall = true) {
  const o = f.c.small; const s = rng.pick(DISHES); f.bar(o, [u, v - 0.42, w], [u, v, w], 0.035, STEEL); if (wall) for (const y of [v - 0.36, v - 0.16]) f.bar(o, [u, y, 0], [u, y, w], 0.025, STEEL);
  const d = [0.4, 0.5, 0.768]; const [a, b] = [[0.887, 0, -0.462], [-0.231, 0.866, -0.444]]; const c = f.at(u, v, w); const P = (r, t, k) => [0, 1, 2].map((i) => c[i] + (a[i] * Math.cos(t) + b[i] * Math.sin(t)) * r + d[i] * k); const pit = P(0, 0, 0.05); const n = 10;
  for (let i = 0; i < n; i++) { const [p, q] = [P(0.32, (i / n) * TAU, 0.13), P(0.32, ((i + 1) / n) * TAU, 0.13)]; o.poly([pit, p, q], s); o.poly([pit, q, p], s, 0.6); }
  const eye = P(0.02, -TAU / 4, 0.42); o.bar(P(0.3, -TAU / 4, 0.12), eye, 0.02, STEEL); o.bar(eye, P(0, 0, 0.34), 0.055, IRON);
}

// An old-fashioned blind over a window, bulging like half a barrel; v is its top.
export function hood(f, u, v, w, h, shade) {
  const out = 0.6; const [a, b] = [u - w / 2, u + w / 2]; const n = 2 * Math.round(w / 0.4) + 1; const s = wood(tint(shade[0], 0.7));
  const T = [0, 1, 2, 3, 4].map((i) => { const t = (i / 16) * TAU; return { w: 0.02 + out * Math.sin(t), y: v - h + h * Math.cos(t), slope: Math.min(40, (h / out) * Math.tan(Math.min(t, 1.55))) }; });
  canvas(f, a, b, [0, 0], T, shade, n); scallops(f, a, b, v - h - 0.13, out + 0.03, 0.15, shade, 0, n);
  for (const [x, e] of [[a, 1], [b, -1]]) { const P = [[x, v - h, 0.02], ...T.map((p) => [x, p.y, p.w])]; f.poly(f.c.big, e > 0 ? P : [...P].reverse(), s, 0.9); f.poly(f.c.big, e > 0 ? [...P].reverse() : P, s, 0.5); }
}

export function parasol(f, u, v, w, rng) {
  const o = f.c.small; const s = skin(rng.pick(SHADES), PLAIN, 0.8); f.post(o, u, v, w, 0.02, 0.02, 2.1, 5, WHITE, false); const top = [u, v + 2.12, w]; const P = (i) => { const t = (i / 8) * TAU; return [u + Math.cos(t) * 0.78, v + 1.78, w + Math.sin(t) * 0.5]; };
  for (let i = 0; i < 8; i++) { f.poly(o, [top, P(i + 1), P(i)], s); f.poly(o, [top, P(i), P(i + 1)], s, 0.5); }
}

// The board of an estate agent, h high; v is its foot.
export function sale(f, u, v, h, rng) { f.box(f.c.small, u - h * 0.68, v, 0, u + h * 0.68, v + h * 1.02, 0.03, WHITE, BACK, 0.8); notice(f, rng.int(0, 3), u, v + h * 0.01, h, 0.036); }
// A small enamel sign: 0 beware of the gull, 1 no bicycles here, 2 the neighbours are watching, 3 the bell is broken.
export function enamel(f, which, u, v, h = 0.27) { f.box(f.c.small, u - h * 0.67, v, 0, u + h * 0.67, v + h, 0.012, WHITE, BACK | BOTTOM); notice(f, 4 + which, u, v, h, 0.018); }
