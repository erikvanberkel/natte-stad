// Patterns that clothes are cut from: a trunk with shoulders, sleeves, trouser legs and boots.
// All of them are laid on soft shapes, so a sleeve grows out of the shoulder without an edge.
import { clamp, lerp } from '../core/util.js';
import { alongArm, ARM_LENGTHS, armAt, smooth } from './bones.js';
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
export function pattern({ rows, square = 2.3, shoulder = [0.045, 1.45, 0.052, 0.165, 1.405, 0.06], sleeve, middle = -0.02, soft = 0.06, nape = [1.436, 0.038] }) {
  const r = curve(rows); const [nx, ny, nr, sx, sy, sr] = shoulder; const top = new Field().cones(nx, ny, middle - 0.006, nr, sx, sy, middle - 0.003, sr, 0.03).cone(-0.04, nape[0], middle - nape[1], 0.044, 0.04, nape[0], middle - nape[1], 0.044, 0.04); // both shoulders and the nape
  const trunk = (x, y, z) => {
    const a = r(y, 1); const b = z > middle ? r(y, 2) : r(y, 3); const q = (Math.abs(x / a) ** square + Math.abs((z - middle) / b) ** square) ** (1 / square);
    const d = (q - 1) * Math.min(a, b); return blend(-blend(-d, rows[0][0] + 0.024 - y, 0.05), top.at(x, y, z), soft);
  };
  const arm = (x, y, z) => nearArm(Math.abs(x), y, z, sleeve); const both = (x, y, z) => blend(trunk(x, y, z), arm(x, y, z), 0.055 - 0.047 * smooth(1.32, 1.41, y)); // round in the armpit, flat over the shoulder
  // skin: what cloth lies on where a sleeve is sewn on, trunk and arm flowing into each other, but not in the fold of the armpit, as a raised arm would leave that rounding behind as a bump.
  const hole = armhole(trunk, sleeve); const skin = (x, y, z) => { const t = trunk(x, y, z); return t + (both(x, y, z) - t) * smooth(hole.pit + 0.015, hole.pit + 0.085, y); };
  return { rows, sleeve, trunk, arm, both, skin, middle, ...hole };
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
// Pushes a point outwards along n, at most 35 mm, until it lies on f.
function join(f, o, nx, ny, nz) {
  let run = 0; for (let i = 0; i < 6; i++) { const go = clamp(-f(o.x, o.y, o.z) * 0.85, -0.004, 0.035 - run); run += go; o.x += nx * go; o.y += ny * go; o.z += nz * go; if (Math.abs(go) < 5e-5) break; }
}
function slope(f, x, y, z, n) { const e = 0.002; const d = f(x, y, z); n[0] = f(x + e, y, z) - d; n[1] = f(x, y + e, z) - d; n[2] = f(x, y, z + e) - d; const l = Math.hypot(n[0], n[1], n[2]) || 1; n[0] /= l; n[1] /= l; n[2] /= l; return n; }

const N = [0, 0, 0];
// A point of the trunk: u runs round from the front to the left, v from the neck to the hem. fold(turn, y, o): how far the cloth stands off there.
// cells: how far apart the lines of the grid are, round and along. On every line the point closest to the edge of an armhole goes onto it, or that edge would run in steps.
export function trunkPoint(p, u, v, o, fold, { low, split = 0.24, steep = 1.27, from = 1.27, sewn = 0, cells }) {
  const at = (x, y) => { trunkAt(p, x * TAU, y < split ? steep * (1 - y / split) : 0, y < split ? from : from - ((y - split) / (1 - split)) * (from - low), o, fold, sewn); return o.edge; };
  const d = at(u, v); if (cells && Math.abs(d) < 0.02) {
    const [cu, cv] = cells; const a = at(u + cu / 2, v) - at(u - cu / 2, v); const b = at(u, v + cv / 2) - at(u, v - cv / 2);
    if (Math.abs(d) <= 0.5 * Math.max(Math.abs(a), Math.abs(b))) { let k = -d / (a * a + b * b); k *= clamp(d / (d - at(u + a * k * cu, v + b * k * cv)), 0.5, 1.6) || 1; u += a * k * cu; v += b * k * cv; } at(u, v);
  } o.u = u; o.v = v;
}
// The same by turn and by how steeply up it lies as seen from the middle at height y.
// sewn: how far the trunk goes on under the sleeve, 0 when the two are to share the points of the seam; -1 for no sleeves. After that it turns inwards, a wall that closes the body.
// o.edge: how far beyond that it would have been.
export function trunkAt(p, a, e, y, o, fold, sewn) {
  const sx = Math.sin(a); const sz = Math.cos(a); const c = Math.cos(e); const t = reach(p.trunk, 0, y, p.middle, sx * c, Math.sin(e), sz * c, 0.45); o.x = sx * c * t; o.y = y + Math.sin(e) * t; o.z = p.middle + sz * c * t;
  const n = slope(p.trunk, o.x, o.y, o.z, N); const high = o.y > 1.1; if (high) join(sewn < 0 ? p.both : p.skin, o, n[0], n[1], n[2]);
  const far = high && sewn >= 0 ? p.beyond(o.x, o.y) : -1; const over = far - sewn; o.edge = over; o.own = 0; o.ao = 1 - 0.2 * smooth(-0.02, 0.004, far); o.seam = Math.abs(over) < 2e-4;
  o.fold = fold ? fold(a, o.y, o) : 0; const h = o.fold * (far > -0.05 ? smooth(0, -0.05, far) : 1) - (sewn > 0 ? 0.5 * sewn * smooth(-0.004, sewn, far) : 0); // flat along the seam, and then below the sleeve
  if (o.seam) { slope(p.skin, o.x, o.y, o.z, o.slope); o.lean = 1; } o.x += n[0] * h; o.y += n[1] * h; o.z += n[2] * h; if (over < 2e-4) return;
  const k = smooth(0, 0.02, over); const back = over + 0.014 * k; const m = Math.sign(sx); o.x -= m * p.seam[2] * back; o.y -= p.seam[3] * back; o.x += (m * p.seam[0] - o.x) * 0.15 * k; o.y += (p.seam[1] - o.y) * 0.15 * k; o.z += (p.middle - o.z) * 0.15 * k;
}
// A point of the left sleeve, from the seam to the cuff `end` metres down the arm. u runs round from the front to the outside; row 0 and 1 of nv lie tucked away under the seam.
// The first rings lie in the plane of the seam, further on they turn square to the arm. lift: how far it stands off the trunk along the seam. Returns the distance from the shoulder.
const LOFT = 0.17; const LOFTED = 0.13; const C = [0, 0, 0, 0, 0, 0];
export function sleevePoint(p, u, j, nv, o, fold, end, lift = 0) {
  const q = (LOFTED + end - LOFT) * Math.max(0, (j - 2) / (nv - 2)); const a = u * TAU; const lofted = q < LOFTED;
  if (lofted) {
    const g = armAt(LOFT); const [mx, my, nx, ny] = p.seam; const t = q / LOFTED; const t2 = t * t; const t3 = t2 * t; const h0 = 2 * t3 - 3 * t2 + 1; const h1 = (t3 - 2 * t2 + t) * LOFTED; const h2 = 3 * t2 - 2 * t3; const h3 = (t3 - t2) * LOFTED; const d0 = 6 * t2 - 6 * t; const d1 = (3 * t2 - 4 * t + 1) * LOFTED; const d3 = (3 * t2 - 2 * t) * LOFTED;
    const from = [mx, my, p.middle, nx, ny, 0]; let l = 0; for (let i = 0; i < 3; i++) { C[i] = h0 * from[i] + h1 * from[i + 3] + h2 * g[i] + h3 * g[i + 3]; C[i + 3] = d0 * from[i] + d1 * from[i + 3] - d0 * g[i] + d3 * g[i + 3]; l += C[i + 3] ** 2; } l = Math.sqrt(l); for (let i = 3; i < 6; i++) C[i] /= l;
  } else { const g = armAt(LOFT + q - LOFTED); for (let i = 0; i < 6; i++) C[i] = g[i]; }
  const [cx, cy, cz, dx, dy, dz] = C; let fx = -dz * dx; let fy = -dz * dy; let fz = 1 - dz * dz; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  const gx = dy * fz - dz * fy; const gy = dz * fx - dx * fz; const gz = dx * fy - dy * fx; const ca = Math.cos(a); const sa = Math.sin(a); // g points to the inside
  const nx = fx * ca - gx * sa; const ny = fy * ca - gy * sa; const nz = fz * ca - gz * sa; const r = lofted ? reach(p.arm, cx, cy, cz, nx, ny, nz, 0.16) : p.sleeve(LOFT + q - LOFTED); o.x = cx + nx * r; o.y = cy + ny * r; o.z = cz + nz * r;
  if (q < 0.25) { const on = smooth(0, 0.05, q); join(on ? (x, y, z) => lerp(p.skin(x, y, z), p.both(x, y, z), on) : p.skin, o, nx, ny, nz); } if (j === 2) { slope(p.skin, o.x, o.y, o.z, o.slope); o.lean = 1; }
  const s = lofted ? alongArm(o.x, o.y, o.z)[0] : LOFT + q - LOFTED; const far = Math.max(q, p.beyond(o.x, o.y)); const near = Math.exp(-((far / 0.02) ** 2)); const pit = smooth(p.pit + 0.085, p.pit + 0.015, o.y); o.fold = fold ? fold(a, s) * smooth(0, 0.05, far) : 0;
  o.own = j > 1 ? Math.max(0, far) * (1 + 0.4 * Math.min(0, sa)) : 0; // the inner side stays with the trunk longer, as cloth does under an arm
  const h = o.fold + (j > 1 ? lift * near * (1 - 0.8 * pit) : j ? -0.003 : -0.018); o.x += nx * h - (j ? 0 : dx * 0.01); o.y += ny * h - (j ? 0 : dy * 0.01); o.z += nz * h; o.ao = (j > 1 ? 1 - 0.25 * near : 0.55) * (1 - 0.6 * pit * smooth(0.09, 0.01, q)); return s;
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
