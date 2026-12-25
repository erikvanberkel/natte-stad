// Patterns that clothes are cut from: a trunk with shoulders, sleeves, trouser legs, boots and hands.
// All of them are laid on soft shapes, so a sleeve grows out of the shoulder without an edge.
import { clamp, lerp } from '../core/util.js';
import { alongArm, ARM_LENGTHS, armAt, ARMS, FING, HAND, rest, smooth, THUMB, TIPS, weighArm } from './bones.js';
import { Field, reach } from './sheets.js';

export const TAU = Math.PI * 2;
// A smooth line through rows of [place, value, value, ...].
export function curve(rows) {
  const n = rows.length; const up = rows[n - 1][0] > rows[0][0];
  return (x, c) => {
    let i = 0; while (i < n - 2 && (up ? x > rows[i + 1][0] : x < rows[i + 1][0])) i++;
    const a = rows[Math.max(0, i - 1)]; const b = rows[i]; const d = rows[i + 1]; const e = rows[Math.min(n - 1, i + 2)]; const w = d[0] - b[0]; const t = clamp((x - b[0]) / w, 0, 1);
    const m0 = i ? ((d[c] - a[c]) / (d[0] - a[0])) * w : d[c] - b[c]; const m1 = i < n - 2 ? ((e[c] - b[c]) / (e[0] - b[0])) * w : d[c] - b[c]; const t2 = t * t; const t3 = t2 * t;
    return b[c] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + d[c] * (3 * t2 - 2 * t3) + m1 * (t3 - t2);
  };
}
const blend = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)); return Math.min(a, b) - (h * h) / (4 * k); };

// rows: [height, half the width, depth to the front, depth to the back], from top to bottom.
// sleeve(s): how wide the sleeve is s metres from the shoulder. trunk, arm and both: how far a point lies outside of them.
export function pattern({ rows, square = 2.3, shoulder = [0.045, 1.45, 0.052, 0.165, 1.405, 0.06], sleeve, middle = -0.02, soft = 0.06 }) {
  const r = curve(rows); const [nx, ny, nr, sx, sy, sr] = shoulder; const top = new Field().cones(nx, ny, middle - 0.006, nr, sx, sy, middle - 0.003, sr, 0.03).cone(-0.04, 1.436, middle - 0.038, 0.044, 0.04, 1.436, middle - 0.038, 0.044, 0.04); // both shoulders and the nape
  const trunk = (x, y, z) => {
    const a = r(y, 1); const b = z > middle ? r(y, 2) : r(y, 3); const q = (Math.abs(x / a) ** square + Math.abs((z - middle) / b) ** square) ** (1 / square);
    const d = (q - 1) * Math.min(a, b); return blend(-blend(-d, rows[0][0] + 0.024 - y, 0.05), top.at(x, y, z), soft);
  };
  const arm = (x, y, z) => nearArm(Math.abs(x), y, z, sleeve); const both = (x, y, z) => blend(trunk(x, y, z), arm(x, y, z), 0.055 - 0.047 * smooth(1.32, 1.41, y)); // round in the armpit, flat over the shoulder
  return { rows, sleeve, trunk, arm, both, middle, ...armhole(trunk, sleeve) };
}
const LEN = ARM_LENGTHS[0] + ARM_LENGTHS[1]; const [SX, SY, SZ, AX, AY, AZ] = armAt(0);
function nearArm(x, y, z, sleeve) {
  // Walk to the closest point of the bent middle line.
  let s = clamp((x - SX) * AX + (y - SY) * AY + (z - SZ) * AZ, 0, LEN); let p = armAt(s);
  for (let i = 0; i < 2; i++) { s = clamp(s + (x - p[0]) * p[3] + (y - p[1]) * p[4] + (z - p[2]) * p[5], 0, LEN + 0.05); p = armAt(s); }
  return Math.hypot(x - p[0], y - p[1], z - p[2]) - sleeve(s);
}
// Sleeves are sewn on in a slanting plane through the top of the shoulder and the fold of the armpit.
// beyond(x, y): how far a point lies on the arm's side of it.
function armhole(trunk, sleeve) {
  const x0 = 0.15; const y0 = 1.452; let x = 0; let y = 0; for (let s = 0.05; s < 0.3; s += 0.004) { const p = armAt(s); const r = sleeve(s); x = p[0] + p[4] * r; y = p[1] - p[3] * r; if (trunk(x, y, p[2]) > 0) break; }
  const l = Math.hypot(x - x0, y - y0); const nx = (y0 - y) / l; const ny = (x - x0) / l; return { seam: [(x + x0) / 2, (y + y0) / 2, nx, ny], pit: y, beyond: (px, py) => (Math.abs(px) - x0) * nx + (py - y0) * ny };
}
// Pushes a point outwards along n until it lies on trunk and arm flowing into each other, at most `most`.
function join(p, o, nx, ny, nz, most) {
  let run = 0; for (let i = 0; i < 5; i++) { const go = clamp(-p.both(o.x, o.y, o.z) * 0.8, -0.004, most - run); run += go; o.x += nx * go; o.y += ny * go; o.z += nz * go; if (Math.abs(go) < 1e-4) break; }
}
function slope(f, x, y, z, n) { const e = 0.002; const d = f(x, y, z); n[0] = f(x + e, y, z) - d; n[1] = f(x, y + e, z) - d; n[2] = f(x, y, z + e) - d; const l = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= l; n[1] /= l; n[2] /= l; return n; }

const N = [0, 0, 0]; const OWN = 0.085; // over how many metres a sleeve goes over from the trunk to the arm
// A point of the trunk: u runs round from the front to the left, v from the neck to the hem. fold(turn, y, o): how far the cloth stands off there.
// cells: how far apart the lines of the grid are, round and along. On every line the point closest to the edge of an armhole goes onto it, or that edge would run in steps.
export function trunkPoint(p, u, v, o, fold, { low, split = 0.24, steep = 1.27, from = 1.27, sewn = 0.005, cells }) {
  const at = (x, y) => { trunkAt(p, x * TAU, y < split ? steep * (1 - y / split) : 0, y < split ? from : from - ((y - split) / (1 - split)) * (from - low), o, fold, sewn); return o.edge; };
  const d = at(u, v); if (cells && Math.abs(d) < 0.02) {
    const [cu, cv] = cells; const a = at(u + cu / 2, v) - at(u - cu / 2, v); const b = at(u, v + cv / 2) - at(u, v - cv / 2);
    if (Math.abs(d) <= 0.5 * Math.max(Math.abs(a), Math.abs(b))) { let k = -d / (a * a + b * b); k *= clamp(d / (d - at(u + a * k * cu, v + b * k * cv)), 0.5, 1.6) || 1; u += a * k * cu; v += b * k * cv; } at(u, v);
  } o.u = u; o.v = v;
}
// The same by turn and by how steeply up it lies as seen from the middle at height y.
// sewn: how far beyond the seam of a sleeve the trunk may reach. Past the seam it is the wall of the body, seen in the armpit when the arm goes up. 0 for no sleeves.
// o.edge: how far beyond that it would have been. The wall keeps the slope that the body has there, as its own points lie too close together for one.
export function trunkAt(p, a, e, y, o, fold, sewn) {
  const sx = Math.sin(a); const sz = Math.cos(a); const c = Math.cos(e); const t = reach(p.trunk, 0, y, p.middle, sx * c, Math.sin(e), sz * c, 0.45);
  const x = o.x = sx * c * t; const h0 = o.y = y + Math.sin(e) * t; const z = o.z = p.middle + sz * c * t; const n = slope(p.trunk, x, h0, z, N); if (h0 > 1.1) join(p, o, n[0], n[1], n[2], 0.035 * (sewn ? smooth(p.pit, p.pit + 0.07, h0) : 1)); // no rounding in the armpit: a raised arm would leave it behind as a bump
  const far = sewn && o.y > 1.1 ? p.beyond(o.x, o.y) : -1; let more = 0; if (far > 0) { const k = smooth(0, 0.022, far); o.x += (x - o.x) * k; o.y += (h0 - o.y) * k; o.z += (z - o.z) * k; more = p.beyond(o.x, o.y) - sewn; } o.edge = far > 0 ? more : far - sewn; more = Math.max(0, more); o.lean = far > 0 ? smooth(-0.004, 0.002, o.edge) : 0; o.slope[0] = n[0]; o.slope[1] = n[1]; o.slope[2] = n[2]; o.fold = fold ? fold(a, o.y, o) : 0; const h = o.fold * (sewn && o.y > 1.1 ? smooth(0, -0.05, far) : 1) - 0.006 * smooth(0, 0.02, far); // flat along the seam, so that the sleeve lies close
  o.x += n[0] * h - Math.sign(sx) * p.seam[2] * more; o.y += n[1] * h - p.seam[3] * more; o.z += n[2] * h; o.own = 0; o.ao = 1 - 0.2 * smooth(-0.02, 0.004, far);
}
// A point of the left sleeve, from the seam to the cuff `end` metres down the arm. u runs round from the front to the outside; row 0 and 1 of nv lie tucked away under the seam.
// The first rings lie in the plane of the seam, further on they turn square to the arm. Returns the distance from the shoulder.
const LOFT = 0.17; const LOFTED = 0.13; const C = [0, 0, 0, 0, 0, 0]; const E = { x: 0, y: 0, z: 0 };
export function sleevePoint(p, u, j, nv, o, fold, end, lift = 0.0028) {
  const q = (LOFTED + end - LOFT) * Math.max(0, (j - 2) / (nv - 2)); const a = u * TAU; const lofted = q < LOFTED;
  if (lofted) {
    const g = armAt(LOFT); const [mx, my, nx, ny] = p.seam; const t = q / LOFTED; const t2 = t * t; const t3 = t2 * t; const h0 = 2 * t3 - 3 * t2 + 1; const h1 = (t3 - 2 * t2 + t) * LOFTED; const h2 = 3 * t2 - 2 * t3; const h3 = (t3 - t2) * LOFTED; const d0 = 6 * t2 - 6 * t; const d1 = (3 * t2 - 4 * t + 1) * LOFTED; const d3 = (3 * t2 - 2 * t) * LOFTED;
    const from = [mx, my, p.middle, nx, ny, 0]; let l = 0; for (let i = 0; i < 3; i++) { C[i] = h0 * from[i] + h1 * from[i + 3] + h2 * g[i] + h3 * g[i + 3]; C[i + 3] = d0 * from[i] + d1 * from[i + 3] - d0 * g[i] + d3 * g[i + 3]; l += C[i + 3] ** 2; } l = Math.sqrt(l); for (let i = 3; i < 6; i++) C[i] /= l;
  } else { const g = armAt(LOFT + q - LOFTED); for (let i = 0; i < 6; i++) C[i] = g[i]; }
  const [cx, cy, cz, dx, dy, dz] = C; let fx = -dz * dx; let fy = -dz * dy; let fz = 1 - dz * dz; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  const gx = dy * fz - dz * fy; const gy = dz * fx - dx * fz; const gz = dx * fy - dy * fx; const ca = Math.cos(a); const sa = Math.sin(a); // g points to the inside
  const nx = fx * ca - gx * sa; const ny = fy * ca - gy * sa; const nz = fz * ca - gz * sa; const r = lofted ? reach(p.arm, cx, cy, cz, nx, ny, nz, 0.16) : p.sleeve(LOFT + q - LOFTED);
  o.x = cx + nx * r; o.y = cy + ny * r; o.z = cz + nz * r; const pit = smooth(p.pit + 0.085, p.pit + 0.015, o.y); if (q < 0.25) join(p, o, nx, ny, nz, 0.035 * (1 - pit * smooth(0.05, 0, q)));
  if (pit > 0 && q < 0.02) { const k = pit * smooth(0.02, 0, q); E.x = o.x; E.y = o.y; E.z = o.z; lay(p.trunk, E, 0, 2); o.x += (E.x - o.x) * k; o.y += (E.y - o.y) * k; o.z += (E.z - o.z) * k; } // it comes out of the body there
  const s = lofted ? alongArm(o.x, o.y, o.z)[0] : LOFT + q - LOFTED; const far = Math.max(q, p.beyond(o.x, o.y)); const near = Math.exp(-((far / 0.02) ** 2)); o.own = j > 1 ? smooth(0, OWN, far) : 0; o.fold = fold ? fold(a, s) * smooth(0, 0.05, far) : 0;
  const h = o.fold + (j > 1 ? lift * near * (1 - 0.8 * pit) : j ? -0.003 : -0.018); o.x += nx * h - (j ? 0 : dx * 0.01); o.y += ny * h - (j ? 0 : dy * 0.01); o.z += nz * h; o.ao = j > 1 ? 1 - 0.25 * near : 0.55; return s;
}

// ---- legs ----
// Half a pair of trousers: above the crotch the inner side is a flat wall between the legs, which nobody sees.
// rows: [height, half the width of the hips, depth to the front, depth to the back]; leg(y): [middle x, middle z, radius].
export function trousers({ rows, leg, crotch = 0.8 }) {
  const r = curve(rows); const l = curve(leg);
  const f = (x, y, z) => {
    const ax = Math.abs(x); const dl = Math.hypot(ax - l(y, 1), z - l(y, 2)) - l(y, 3); if (y < crotch - 0.12) return dl;
    const a = r(y, 1); const b = z > -0.01 ? r(y, 2) : r(y, 3); const d = (Math.hypot(x / a, (z + 0.01) / b) - 1) * Math.min(a, b);
    return blend(Math.max(d, crotch - y), dl, 0.06);
  };
  return (u, y, o, fold) => {
    const a = u * TAU; const sx = Math.sin(a); const sz = Math.cos(a); const cx = l(y, 1); const cz = l(y, 2);
    let t = reach(f, cx, y, cz, sx, 0, sz, sx < 0 ? Math.min(0.3, (0.001 - cx) / sx) : 0.3);
    t += fold ? fold(a, y) : 0; o.x = Math.max(0.001, cx + sx * t); o.y = y; o.z = cz + sz * t;
  };
}

// ---- feet ----
// A shoe is a bent tube: down the ankle, round the heel and on to the toes. Its shape is a soft field.
// bend: height and place of the crease over the instep, which all slices on the way round the heel share.
export function shoePoint(f, u, v, o, { top, tip = 0.13, bend = [0.1, 0.034], r = 0.062 }) {
  const a = u * TAU; const turn = clamp((v - 0.34) / 0.26, 0, 1) * (Math.PI / 2); const on = clamp((v - 0.6) / 0.24, 0, 1); const end = clamp((v - 0.84) / 0.16, 0, 1);
  // The slice stands level round the ankle and upright across the foot; at the toe it closes like an umbrella.
  const y = v < 0.34 ? top + ((bend[0] - top) * v) / 0.34 : lerp(bend[0] - r * Math.sin(turn), 0.038, on); const z = lerp(bend[1] - r * Math.cos(turn), tip, on);
  const c = Math.cos(a); let dx = Math.sin(a); let dy = c * Math.sin(turn); let dz = c * Math.cos(turn); if (end > 0) { const e = (end * Math.PI) / 2; dx *= Math.cos(e); dy *= Math.cos(e); dz = Math.sin(e); }
  const t = reach(f, 0, y, z, dx, dy, dz, v < 0.3 ? 0.11 : 0.14); o.x = dx * t; o.y = Math.max(0.012, y + dy * t); o.z = z + dz * t;
}
// The sole that belongs to it: its outline a little above the ground, and a rim round that.
export function solePoint(f, u, v, o, { high = 0.03, rim = 0.003, level = 0.03 }) {
  const out = (x, y, z) => f(x, level, z) - rim; const mid = 0.03; const c = Math.cos(u * TAU); const way = Math.sign(c) || 1; const m = Math.sign(Math.sin(u * TAU)) || 1;
  const z = mid + way * reach(out, 0, level, mid, 0, 0, way, 0.2) * (1 - (1 - Math.abs(c)) ** 1.5); const edge = m * reach(out, 0, level, z, m, 0, 0, 0.1);
  const [grow, y] = v < 0.2 ? [v / 0.2, 0] : v < 0.4 ? [0.985, 0.002] : v < 0.7 ? [1, high * 0.5] : v < 0.9 ? [1, high] : [0.6, high + 0.002]; // it closes under the shoe
  // The heel is a block of its own: under the arch the sole lies higher, and at the toe it bends up.
  const arch = v < 0.3 ? 0.007 * smooth(-0.03, -0.015, z) * smooth(0.07, 0.03, z) : 0;
  o.x = edge * grow; o.z = mid + (z - mid) * grow; o.y = Math.max(y + arch, Math.min(high, Math.max(0, z - 0.14) * 0.2));
}
// How high a shape lies at a place near the neck, seen from above.
export const heightOf = (f) => (x, z) => 1.2 + reach((q, y) => f(x, y, z), 0, 1.2, 0, 0, 1, 0, 0.4);
// Moves a point straight in or out until it lies `lift` above a shape.
export function lay(f, o, lift, steps = 4) { for (let i = 0; i < steps; i++) { const n = slope(f, o.x, o.y, o.z, N); const d = lift - f(o.x, o.y, o.z); o.x += n[0] * d; o.y += n[1] * d; o.z += n[2] * d; } return o; }

// ---- hands ----
const H = rest(HAND); const K = rest(FING); const HD = [K[0] - H[0], K[1] - H[1], K[2] - H[2]]; const HL = Math.hypot(...HD); const DOWN = HD.map((q) => q / HL);
// Across the knuckles from the little finger to the index finger, and out of the back of the hand.
const ACROSS = (() => { const f = [0.12, 0.12, 1]; const k = f[0] * DOWN[0] + f[1] * DOWN[1] + f[2] * DOWN[2]; const q = f.map((v, i) => v - k * DOWN[i]); const l = Math.hypot(...q); return q.map((v) => v / l); })();
const BACK = [ACROSS[1] * DOWN[2] - ACROSS[2] * DOWN[1], ACROSS[2] * DOWN[0] - ACROSS[0] * DOWN[2], ACROSS[0] * DOWN[1] - ACROSS[1] * DOWN[0]];
export const HAND_AXES = { down: DOWN, across: ACROSS, back: BACK };
// a: along the hand from the wrist, b: towards the index finger, c: out of the back. Left hand.
const onHand = (a, b, c) => [0, 1, 2].map((i) => H[i] + DOWN[i] * a + ACROSS[i] * b + BACK[i] * c);
const FINGERS = [[0.086, 0.028, 0.076, 0.0092], [0.09, 0.0092, 0.085, 0.0095], [0.087, -0.0095, 0.078, 0.009], [0.08, -0.027, 0.06, 0.0078]];
export function hands(sheets, tag, { mirror = true, fine = 1, glove = 0 } = {}) {
  const palm = new Field(); const q = (a, b, c, r, a2, b2, c2, r2, k) => palm.cone(...onHand(a, b, c), r + glove, ...onHand(a2, b2, c2), r2 + glove, k);
  q(-0.03, 0.004, 0, 0.024, 0.01, 0.004, 0, 0.022, 0.01); q(-0.03, -0.006, 0, 0.022, 0.01, -0.006, 0, 0.021, 0.01);
  for (const [a, b, , r] of FINGERS) q(0.012, b * 0.62, 0, 0.0145, a - 0.004, b, 0.001, r + 0.0025, 0.018);
  q(0.02, 0.022, -0.008, 0.016, 0.05, 0.034, -0.006, 0.011, 0.02);
  const at = (d) => (u, v, o) => {
    // Rings round the hand; the last ones close over the knuckles.
    const a = u * TAU; const end = clamp((v - 0.8) / 0.2, 0, 1); const along = -0.035 + Math.min(v, 0.8) * 0.135; const e = end * 1.5; const ca = Math.cos(a) * Math.cos(e); const sa = Math.sin(a) * Math.cos(e); const c = onHand(along, 0, 0);
    const dir = [0, 1, 2].map((i) => ACROSS[i] * ca + BACK[i] * sa + DOWN[i] * Math.sin(e)); const t = reach(d, ...c, ...dir, 0.09); o.x = c[0] + dir[0] * t; o.y = c[1] + dir[1] * t; o.z = c[2] + dir[2] * t; o.ao = 0.8 + 0.2 * smooth(0, 0.3, v);
  };
  const weigh = (w, x, y, z) => { const o = x < 0 ? ARMS : 0; const s = (Math.abs(x) - H[0]) * DOWN[0] + (y - H[1]) * DOWN[1] + (z - H[2]) * DOWN[2]; return s < 0.012 ? weighArm(w, x, y, z) : w.clear().hinge(HAND + o, HAND + o, FING + o, (s - 0.074) / 0.03); };
  sheets.add(16 * fine, 12 * fine, at((x, y, z) => palm.at(x, y, z)), weigh, tag, { mirror, steps: [1, 2, 4], flip: true });
  // Fingers bend a little even at rest.
  const T = rest(TIPS); const KN = rest(FING);
  FINGERS.forEach(([a, b, len, r], k) => {
    const bones = [0.44, 0.31, 0.25].map((f) => f * len); const pts = [[a - 0.022, b * 0.95, 0]]; let bend = 0.12; let p = [a, b, 0.002]; pts.push(p); bones.forEach((l, i) => { bend += [0.12, 0.24, 0.16][i]; p = [p[0] + Math.cos(bend) * l, p[1] + (b * 0.12 * l) / 0.03, p[2] - Math.sin(bend) * l]; pts.push(p); });
    const line = curve(pts.map((c, i) => [i / 4, ...onHand(...c)]));
    tube(sheets, 8, 12 * Math.max(1, fine / 2), (v) => [line(v * 0.985, 1), line(v * 0.985, 2), line(v * 0.985, 3)], (v) => (r + glove) * (0.98 - 0.2 * v + 0.07 * Math.exp(-(((v - 0.5) / 0.06) ** 2)) + 0.05 * Math.exp(-(((v - 0.75) / 0.05) ** 2))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.9) / 0.1) ** 2)),
      (w, x, y, z) => { const o = x < 0 ? ARMS : 0; const s = (Math.abs(x) - KN[0]) * DOWN[0] + (y - KN[1]) * DOWN[1] + (z - KN[2]) * DOWN[2]; const t = (Math.abs(x) - T[0]) * DOWN[0] + (y - T[1]) * DOWN[1] + (z - T[2]) * DOWN[2]; return t > -0.012 ? w.clear().hinge(FING + o, FING + o, TIPS + o, (t + 0.012) / 0.022) : w.clear().hinge(HAND + o, HAND + o, FING + o, (s + 0.016) / 0.03); }, tag, { mirror, steps: [1, k === 1 || k === 2 ? 2 : 2, 4] });
  });
  const thumb = curve([[0.02, 0.018, -0.006], [0.042, 0.036, -0.012], [0.066, 0.051, -0.017], [0.09, 0.057, -0.026], [0.112, 0.056, -0.036]].map((c, i) => [i / 4, ...onHand(...c)]));
  tube(sheets, 8, 12, (v) => [thumb(v, 1), thumb(v, 2), thumb(v, 3)], (v) => (0.0125 + glove - 0.002 * v + 0.0012 * Math.exp(-(((v - 0.66) / 0.09) ** 2))) * Math.sqrt(Math.max(0, 1 - Math.max(0, (v - 0.86) / 0.14) ** 2)), (w, x, y, z) => { const o = x < 0 ? ARMS : 0; const M = rest(THUMB); const s = (Math.abs(x) - M[0]) * DOWN[0] + (y - M[1]) * DOWN[1] + (z - M[2]) * DOWN[2]; return w.clear().hinge(HAND + o, HAND + o, THUMB + o, (s + 0.005) / 0.03); }, tag, { mirror, steps: [1, 2, 4] });
}

// A tube along a line. at(v): the middle, radius(v, turn). Rings do not twist.
export function tube(sheets, nu, nv, at, radius, weigh, tag, o = {}) {
  const pts = []; const side = [];
  for (let j = 0; j <= nv; j++) {
    const a = at(Math.max(0, j / nv - 0.01)); const b = at(Math.min(1, j / nv + 0.01)); const d = [0, 1, 2].map((i) => b[i] - a[i]); const l = Math.hypot(...d) || 1; for (let i = 0; i < 3; i++) d[i] /= l;
    // Carry the previous ring's sideways direction along.
    let s = side[j - 1]?.[1] ?? (Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0]); const k = s[0] * d[0] + s[1] * d[1] + s[2] * d[2]; s = s.map((q, i) => q - k * d[i]); const m = Math.hypot(...s); s = s.map((q) => q / m); pts.push(at(j / nv)); side.push([d, s]);
  }
  return sheets.add(nu, nv, (u, v, q) => {
    const j = Math.round(v * nv); const [d, s] = side[j]; const c = pts[j]; const a = u * TAU; const r = radius(v, a); const t = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]];
    q.x = c[0] + (s[0] * Math.cos(a) + t[0] * Math.sin(a)) * r; q.y = c[1] + (s[1] * Math.cos(a) + t[1] * Math.sin(a)) * r; q.z = c[2] + (s[2] * Math.cos(a) + t[2] * Math.sin(a)) * r; o.dress?.(u, v, q);
  }, weigh, tag, { ...o, flip: !o.flip });
}
