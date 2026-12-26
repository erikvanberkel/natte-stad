// What lights up the town above the shops: big letters on a few roofs, and the news that runs along a few fronts.
import { skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { IRON, STEEL, wood } from './parts.js';
import { news } from './adverts.js';

// Letters of straight tubes: how wide they are, then lines in a field that is 1 high.
const GLYPHS = {
  A: [0.66, [[0, 0], [0.22, 1], [0.44, 1], [0.66, 0]], [[0.1, 0.34], [0.56, 0.34]]], B: [0.6, [[0.4, 0.52], [0, 0.52], [0, 1], [0.4, 1], [0.54, 0.88], [0.54, 0.64], [0.4, 0.52], [0.6, 0.4], [0.6, 0.13], [0.45, 0], [0, 0], [0, 0.52]]],
  D: [0.62, [[0, 0], [0, 1], [0.38, 1], [0.62, 0.78], [0.62, 0.22], [0.38, 0], [0, 0]]], E: [0.54, [[0.54, 0], [0, 0], [0, 1], [0.54, 1]], [[0, 0.52], [0.44, 0.52]]], G: [0.64, [[0.62, 0.8], [0.44, 1], [0.2, 1], [0, 0.78], [0, 0.22], [0.2, 0], [0.44, 0], [0.64, 0.2], [0.64, 0.46], [0.36, 0.46]]],
  H: [0.6, [[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.52], [0.6, 0.52]]], K: [0.6, [[0, 0], [0, 1]], [[0.58, 1], [0, 0.44]], [[0.2, 0.62], [0.6, 0]]], L: [0.5, [[0, 1], [0, 0], [0.5, 0]]], N: [0.62, [[0, 0], [0, 1], [0.62, 0], [0.62, 1]]],
  O: [0.66, [[0.2, 0], [0.46, 0], [0.66, 0.22], [0.66, 0.78], [0.46, 1], [0.2, 1], [0, 0.78], [0, 0.22], [0.2, 0]]], R: [0.6, [[0, 0], [0, 1], [0.42, 1], [0.58, 0.87], [0.58, 0.62], [0.42, 0.48], [0, 0.48]], [[0.3, 0.48], [0.6, 0]]], T: [0.62, [[0.31, 0], [0.31, 1]], [[0, 1], [0.62, 1]]],
};
export const NAMES = [['HOTEL NAT', 0xff3a22], ['LEKBANK', 0x3aa0ff], ['DE KRANT', 0xfff0dc], ['DROOGDOK', 0xffa828], ['HET ANKER', 0x3ae08c], ['BOTERBERG', 0xffd84c]];
const GAP = 0.3; const SPACE = 0.5;

// One of the names on the edge of a roof v high, on a frame of steel. After dark it glows.
export function crown(f, nth, v) {
  const { big } = f.c; const [text, color] = NAMES[nth % NAMES.length]; const wide = [...text].reduce((n, c) => n + (c === ' ' ? SPACE : GLYPHS[c][0] + GAP), -GAP); const h = Math.min(2.9, (f.len - 2.4) / wide); const t = 0.16 * h; const face = skin(color, CLOTH.PLAIN, 0.4, 0, -2.6); const foot = v + 1.3; const out = -0.25; // high and far enough to the front to be read from the street below
  let u = (f.len - wide * h) / 2; const [u0, u1] = [u - 0.3, f.len - u + 0.3];
  for (const c of text) {
    if (c === ' ') { u += SPACE * h; continue; } const [w, ...lines] = GLYPHS[c];
    for (const P of lines) for (let i = 1; i < P.length; i++) {
      const [a, b] = [P[i - 1], P[i]].map(([x, y]) => [u + x * h, foot + y * h]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [dx, dy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l].map((d) => (d * t) / 2);
      const [A, B, C, D] = [[a[0] - dx + dy, a[1] - dy - dx], [b[0] + dx + dy, b[1] + dy - dx], [b[0] + dx - dy, b[1] + dy + dx], [a[0] - dx - dy, a[1] - dy + dx]]; const at = (p, k) => [p[0], p[1], out - k * 0.32];
      f.poly(big, [at(A, 0), at(B, 0), at(C, 0), at(D, 0)], face); for (const [p, q] of [[B, A], [C, B], [D, C], [A, D]]) f.poly(big, [at(p, 0), at(q, 0), at(q, 1), at(p, 1)], IRON); f.poly(big, [at(D, 1), at(C, 1), at(B, 1), at(A, 1)], IRON);
    }
    u += (w + GAP) * h;
  }
  for (const y of [0.18, 0.82]) f.bar(big, [u0, foot + y * h, out - 0.4], [u1, foot + y * h, out - 0.4], 0.09, STEEL);
  const n = Math.max(2, Math.round((u1 - u0) / 2.6)); for (let i = 0; i <= n; i++) { const x = u0 + ((u1 - u0) * i) / n; f.bar(big, [x, v - 0.4, out - 0.5], [x, foot + h * 0.95, out - 0.5], 0.1, STEEL); f.bar(big, [x, foot + h * 0.8, out - 0.5], [x, v - 0.4, out - 2.2], 0.07, STEEL); }
}

// The news in small lamps on a black case, 0.75 m high; v is its foot.
export function ticker(f, v, color) { f.box(f.c.big, 0.3, v, 0, f.len - 0.3, v + 0.75, 0.56, wood(0x0b0d10)); news(f, 0.4, f.len - 0.4, v + 0.1, 0.55, 0.575, color); }
