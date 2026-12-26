// Hands: a palm, four fingers and a thumb grown out of one soft shape, with skin between the fingers and a ball below the thumb.
import { clamp, lerp } from '../core/util.js';
import { ARMS, FING, HAND, rest, smooth, THUMB, TIPS, weighArm } from './bones.js';
import { curve, TAU } from './cut.js';
import { Field, reach } from './sheets.js';

const H = rest(HAND); const K = rest(FING); const HD = [K[0] - H[0], K[1] - H[1], K[2] - H[2]]; const HL = Math.hypot(...HD); const DOWN = HD.map((q) => q / HL);
// Across the knuckles from the little finger to the index finger, and out of the back of the hand.
const ACROSS = (() => { const f = [0.12, 0.12, 1]; const k = f[0] * DOWN[0] + f[1] * DOWN[1] + f[2] * DOWN[2]; const q = f.map((v, i) => v - k * DOWN[i]); const l = Math.hypot(...q); return q.map((v) => v / l); })();
const BACK = [ACROSS[1] * DOWN[2] - ACROSS[2] * DOWN[1], ACROSS[2] * DOWN[0] - ACROSS[0] * DOWN[2], ACROSS[0] * DOWN[1] - ACROSS[1] * DOWN[0]];
export const HAND_AXES = { down: DOWN, across: ACROSS, back: BACK, thumb: DOWN.map((q, i) => 0.416 * q - 0.448 * ACROSS[i] + 0.791 * BACK[i]) }; // thumb: what it turns round to close over the fingers
// a: along the hand from the wrist, b: towards the index finger, c: out of the back. Left hand.
const onHand = (a, b, c) => [0, 1, 2].map((i) => H[i] + DOWN[i] * a + ACROSS[i] * b + BACK[i] * c);
const along = (x, y, z) => (x - H[0]) * DOWN[0] + (y - H[1]) * DOWN[1] + (z - H[2]) * DOWN[2];

// Per finger: its knuckle along and across the hand, its length, its thickness, how far its three joints are bent at rest, each finger a little more than the one before, and how much of it lies before the middle joint: that one bends round the same line in all four.
const FINGERS = [[0.086, 0.0285, 0.084, 0.0092, [0.06, 0.2, 0.12], 0.48], [0.09, 0.0096, 0.092, 0.0095, [0.12, 0.26, 0.15], 0.43], [0.087, -0.0095, 0.086, 0.0091, [0.19, 0.3, 0.17], 0.47], [0.081, -0.0272, 0.07, 0.008, [0.25, 0.32, 0.18], 0.6]];
const LINES = FINGERS.map(([a, b, len, , bent, near]) => { let turn = 0; let p = [a, b, 0.001]; return [[a - 0.026, b * 0.88, 0], p, ...[near, (1 - near) * 0.54, (1 - near) * 0.46].map((f, i) => { turn += bent[i]; const l = f * len; return (p = [p[0] + Math.cos(turn) * l, p[1] + b * 2.6 * l, p[2] - Math.sin(turn) * l]); })]; });
const THUMBS = [[0.014, 0.014, -0.008], [0.04, 0.036, -0.014], [0.066, 0.05, -0.019], [0.09, 0.057, -0.028], [0.111, 0.056, -0.04]];

const cone = (f, a, r, b, r2, k) => f.cone(...onHand(...a), r, ...onHand(...b), r2, k);
// The palm, with a stump for every finger: the skin between two of them hangs from those.
function palm() {
  const f = new Field(); cone(f, [-0.03, 0.005, 0], 0.0235, [0.008, 0.005, 0], 0.0205, 0.01); cone(f, [-0.03, -0.006, 0], 0.0215, [0.008, -0.007, 0], 0.0195, 0.01);
  for (const [a, b, , r] of FINGERS) cone(f, [0.012, b * 0.6, 0], 0.0135, [a - 0.006, b, -0.001], r + 0.0012, 0.016);
  cone(f, [0.018, 0.02, -0.009], 0.0155, [0.052, 0.034, -0.01], 0.0115, 0.018); cone(f, [0.018, -0.021, -0.006], 0.0135, [0.062, -0.0265, -0.005], 0.0108, 0.016);
  FINGERS.forEach(([a, b, , r], i) => { cone(f, [0.02, b * 0.5, 0.0072], 0.0052, [a - 0.008, b * 0.97, 0.0058], 0.0048, 0.005); // its sinew
    const p = LINES[i][1]; const q = LINES[i][2]; cone(f, p, r, p.map((v, k) => lerp(v, q[k], 0.42)), r * 0.97, 0.009); f.ball(...onHand(a - 0.001, b, 0.0052), r * 0.82, r * 0.82, r * 0.82, 0.007); });
  return f;
}
const finger = (f, line, r) => { for (let i = 1; i < 4; i++) { cone(f, line[i], r * [0, 1, 0.9, 0.79][i], line[i + 1], r * [0, 0.86, 0.77, 0.66][i], i > 1 ? 0.003 : 0.009); if (i > 1) f.ball(...onHand(...line[i]), r * (i > 2 ? 0.83 : 0.95), r * (i > 2 ? 0.83 : 0.95), r * (i > 2 ? 0.83 : 0.95), 0.004); } return f; };
const thumb = (f) => { cone(f, THUMBS[0], 0.013, THUMBS[2], 0.0102, 0.012); f.ball(...onHand(...THUMBS[2]), 0.0108, 0.0108, 0.0108, 0.006); cone(f, THUMBS[2], 0.0098, THUMBS[3], 0.0098, 0.006); return cone(f, THUMBS[3], 0.0098, THUMBS[4], 0.0077, 0.006); };

const UNDER = 0.0006; // where a finger grows out of the palm the two lie on each other: first the one is on top, then the other
// own: 0 for the palm, 1 to 4 for a finger, 5 for the thumb.
function weigh(w, x, y, z, v, own) {
  const o = x < 0 ? ARMS : 0; const ax = Math.abs(x); const a = along(ax, y, z); if (a < 0.012 && own < 5) return weighArm(w, x, y, z); w.clear();
  if (own === 5 || !own) { const M = onHand(...THUMBS[1]); const d = Math.hypot(ax - M[0], y - M[1], z - M[2]); const out = own ? Math.max(smooth(0.03, 0, d) * 0.5, smooth(0.022, 0.062, a)) : smooth(0.03, 0.006, d) * 0.5; if (own || out > 0) return w.add(THUMB + o, out).add(HAND + o, 1 - out); }
  return a > 0.112 ? w.hinge(FING + o, FING + o, TIPS + o, (a - 0.114) / 0.021) : w.hinge(HAND + o, HAND + o, FING + o, (a - 0.0725) / 0.028);
}

// Both hands. nu, nv: cells round and along a finger; the palm has twice as many.
// For the shader the first number of a point says what it is: from 1 on the palm, from 2 on a finger with its nail at 2.5, from 3 on the thumb. The second runs along a finger: joints lie at 0.25, 0.5 and 0.75, the tip at 1.
export function hands(sheets, tag, nu, nv) {
  const all = palm(); LINES.forEach((l, i) => finger(all, l, FINGERS[i][3])); thumb(all);
  // Puts a point on the skin of f, t metres from c; what lies between two fingers is dark.
  const skin = (f, o, c, d, t) => {
    const x = o.x = c[0] + d[0] * t; const y = o.y = c[1] + d[1] * t; const z = o.z = c[2] + d[2] * t; const e = 0.0006; const s = o.slope; s[0] = f.at(x + e, y, z) - f.at(x - e, y, z); s[1] = f.at(x, y + e, z) - f.at(x, y - e, z); s[2] = f.at(x, y, z + e) - f.at(x, y, z - e);
    const l = Math.hypot(...s) || 1; for (let i = 0; i < 3; i++) s[i] /= l; o.lean = 1; const far = 0.009; o.ao = clamp(0.45 + 0.55 * all.at(x + s[0] * far, y + s[1] * far, z + s[2] * far) / far, 0.35, 1);
  };
  const p = palm(); const on = (f) => (x, y, z) => f.at(x, y, z);
  sheets.add(nu * 2, nv * 2, (u, v, o) => {
    // Rings round the hand; the last ones close over the knuckles.
    const a = u * TAU; const e = Math.max(0, v - 0.6) / 0.4 * 1.52; const ca = Math.cos(a) * Math.cos(e); const sa = Math.sin(a) * Math.cos(e); const c = onHand(-0.035 + (Math.min(v, 0.6) / 0.6) * 0.112, 0.021 * ca * smooth(0.1, 0.6, v), 0);
    const d = [0, 1, 2].map((i) => ACROSS[i] * ca * 0.7 + BACK[i] * sa + DOWN[i] * Math.sin(e)); const l = Math.hypot(...d); for (let i = 0; i < 3; i++) d[i] /= l; const t = reach(on(p), ...c, ...d, 0.06); const q = along(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t); skin(p, o, c, d, t - UNDER * smooth(0.09, 0.1, q)); o.ao *= 0.75 + 0.25 * smooth(0, 0.25, v); o.u = 1 + u * 0.999; o.v = q < 0.086 ? q * 2.9 : 0.25 + (q - 0.086) * 6; o.own = 0;
  }, weigh, tag, { mirror: true, steps: [1, 2, 4], flip: true });
  // Along a line, with the nail on the side of `back`.
  const digit = (line, f, r, back, own) => {
    const at = curve(line.map((q, i) => [i / 4, ...onHand(...q)])); const from = own === 5 ? 0.06 : 0.13; const e = onHand(...line[4]); const last = Math.hypot(...line[4].map((q, i) => q - line[3][i])); const g = on(f);
    sheets.add(nu, nv, (u, v, o) => {
      const k = lerp(from, 1, 1 - (1 - v) ** 1.25); const c = [1, 2, 3].map((i) => at(k, i)); const c2 = [1, 2, 3].map((i) => at(k - 0.02, i)); const d = c.map((q, i) => q - c2[i]); const l = Math.hypot(...d); for (let i = 0; i < 3; i++) d[i] /= l;
      const b = back[0] * d[0] + back[1] * d[1] + back[2] * d[2]; const n = back.map((q, i) => q - b * d[i]); const m = Math.hypot(...n); for (let i = 0; i < 3; i++) n[i] /= m; const s = [n[1] * d[2] - n[2] * d[1], n[2] * d[0] - n[0] * d[2], n[0] * d[1] - n[1] * d[0]];
      // The last rings close over the tip.
      const cap = Math.max(0, v - 0.8) / 0.2 * 1.5; const w = u * TAU; const cw = -Math.cos(w) * Math.cos(cap); const sw = Math.sin(w) * Math.cos(cap); const dir = [0, 1, 2].map((i) => n[i] * cw + s[i] * sw + d[i] * Math.sin(cap)); const t = Math.min(reach(g, ...c, ...dir, r * 1.6), r * 1.35); skin(f, o, c, dir, t - UNDER * smooth(0.34, 0.27, k));
      if (cw > 0) { const flat = 0.0011 * cw * smooth(0.72, 0.84, v); for (let i = 0; i < 3; i++) { const q = 'xyz'[i]; o[q] -= n[i] * flat; } } // under the nail a finger is flat
      const ahead = ((o.x - e[0]) * d[0] + (o.y - e[1]) * d[1] + (o.z - e[2]) * d[2]) / last; o.u = own === 5 ? 3 + u * 0.999 : 2 + u * 0.999; o.v = ahead > -1 ? 1 + ahead / 4 : k; o.own = own;
    }, weigh, tag, { mirror: true, steps: [1, 2, 4] });
  };
  LINES.forEach((line, i) => digit(line, finger(palm(), line, FINGERS[i][3]), FINGERS[i][3], BACK, i + 1));
  digit(THUMBS, thumb(palm()), 0.012, [0, 1, 2].map((i) => BACK[i] * 0.55 + ACROSS[i] * 0.8), 5);
}
