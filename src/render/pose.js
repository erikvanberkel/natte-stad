// How people move. A posture is a list of numbers (hips, trunk, where hands and feet go), so postures can be mixed;
// solve() turns one into the turns and places of all bones. Everything here is seen from the person: +z ahead, +x to the left.
import { clamp, lerp } from '../core/util.js';
import { ARM, ARM_LENGTHS, ARMS, BRAID, CHEST, CLAV, ELB, FING, FOOT, FORE, GROIN, HAND, HEAD, HIPS, KNEE, LEGS, NECK, PLAITS, REST, SHIN, SHO, smooth, SPINE, THIGH, THUMB, TIPS, TOE } from './bones.js';
import { HAND_AXES } from './hand.js';

const TAU = Math.PI * 2; const { sin, cos, sqrt, abs, min, max, PI } = Math;
// ---- places in the list ----
export const HX = 0; export const HY = 1; export const HZ = 2; export const HP = 3; export const HW = 4; export const HR = 5; // hips: shift, then pitch, yaw, roll
export const SP = 6; export const SW = 7; export const SR = 8; export const CP = 9; export const CW = 10; export const CR = 11; // waist and chest, on top of what is below
export const NP = 12; export const NW = 13; export const NR = 14; // head, as seen from the ground
const ARM_AT = 15; export const FLEX = 0; export const WIDE = 1; export const BEND = 2; export const TWIST = 3; export const SHRUG = 4; // an arm that hangs or swings
export const IK = 5; export const TX = 6; export const TY = 7; export const TZ = 8; export const PX = 9; export const PY = 10; export const PZ = 11; // a hand that goes somewhere, and where the elbow points
export const HOLD = 12; export const DX = 13; export const DY = 14; export const DZ = 15; export const AX = 16; export const AY = 17; export const AZ = 18; // how the hand is turned: along the fingers, towards the index finger
export const CURL = 19; export const PINCH = 20; const ARM_SIZE = 21;
const LEG_AT = ARM_AT + ARM_SIZE * 2; export const LX = 0; export const LY = 1; export const LZ = 2; export const LP = 3; export const LW = 4; export const LB = 5; export const LK = 6; export const LS = 7; const LEG_SIZE = 8; // ankle, pitch and yaw of the foot, bend of the toes, knee outwards, 1 for a leg at rest that may be quite straight
export const SIZE = LEG_AT + LEG_SIZE * 2;
export const arm = (side, k) => ARM_AT + side * ARM_SIZE + k; export const leg = (side, k) => LEG_AT + side * LEG_SIZE + k;

// ---- small algebra on flat arrays ----
const V = [0, 0, 0]; const A = [0, 0, 0]; const B = [0, 0, 0]; const T4 = new Float64Array(4);
function mul(o, i, a, j, b, k) {
  const ax = a[j]; const ay = a[j + 1]; const az = a[j + 2]; const aw = a[j + 3]; const bx = b[k]; const by = b[k + 1]; const bz = b[k + 2]; const bw = b[k + 3];
  o[i] = aw * bx + ax * bw + ay * bz - az * by; o[i + 1] = aw * by - ax * bz + ay * bw + az * bx; o[i + 2] = aw * bz + ax * by - ay * bx + az * bw; o[i + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
// First roll, then pitch, then yaw.
function euler(o, i, x, y, z) {
  const c1 = cos(x / 2); const s1 = sin(x / 2); const c2 = cos(y / 2); const s2 = sin(y / 2); const c3 = cos(z / 2); const s3 = sin(z / 2);
  o[i] = s1 * c2 * c3 + c1 * s2 * s3; o[i + 1] = c1 * s2 * c3 - s1 * c2 * s3; o[i + 2] = c1 * c2 * s3 - s1 * s2 * c3; o[i + 3] = c1 * c2 * c3 + s1 * s2 * s3;
}
function axis(o, i, x, y, z, a) { const s = sin(a / 2); o[i] = x * s; o[i + 1] = y * s; o[i + 2] = z * s; o[i + 3] = cos(a / 2); }
function turned(o, q, i, x, y, z) {
  const a = q[i]; const b = q[i + 1]; const c = q[i + 2]; const w = q[i + 3]; const tx = 2 * (b * z - c * y); const ty = 2 * (c * x - a * z); const tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o;
}
function unit(o) { const l = sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; }
function middle(o, i, a, j, b, k, t) { const d = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -t : t; let l = 0; for (let q = 0; q < 4; q++) { o[i + q] = a[j + q] * (1 - t) + b[k + q] * d; l += o[i + q] ** 2; } l = sqrt(l); for (let q = 0; q < 4; q++) o[i + q] /= l; }

// ---- limbs at rest: the way each bone points, and the axis its joint bends round ----
const FRAMES = new Map();
function frameOf(b, d, a) { unit(d); const k = d[0] * a[0] + d[1] * a[1] + d[2] * a[2]; for (let i = 0; i < 3; i++) a[i] -= k * d[i]; unit(a); FRAMES.set(b, [...d, ...a, d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]]); }
const between = (a, b) => [0, 1, 2].map((i) => REST[b * 3 + i] - REST[a * 3 + i]);
for (let s = 0; s < 2; s++) {
  const a = s * ARMS; const l = s * LEGS; const m = s ? -1 : 1; const flip = (v) => [v[0] * m, v[1], v[2]];
  frameOf(ARM + a, between(ARM + a, FORE + a), [-1, 0, 0]); frameOf(FORE + a, between(FORE + a, HAND + a), [-1, 0, 0]); frameOf(HAND + a, flip(HAND_AXES.down), flip(HAND_AXES.across));
  frameOf(THIGH + l, between(THIGH + l, SHIN + l), [1, 0, 0]); frameOf(SHIN + l, between(SHIN + l, FOOT + l), [1, 0, 0]);
}
for (let k = 0; k < PLAITS; k++) frameOf(BRAID + k, [0, -1, 0], [1, 0, 0]);
const L1 = Math.hypot(...between(THIGH, SHIN)); const L2 = Math.hypot(...between(SHIN, FOOT)); const [U1, U2] = ARM_LENGTHS;
// The turn that brings bone b from rest to pointing along d with its axis along a (at right angles).
function point(q, b, dx, dy, dz, ax, ay, az) {
  const f = FRAMES.get(b); const cx = dy * az - dz * ay; const cy = dz * ax - dx * az; const cz = dx * ay - dy * ax;
  const m00 = dx * f[0] + ax * f[3] + cx * f[6]; const m01 = dx * f[1] + ax * f[4] + cx * f[7]; const m02 = dx * f[2] + ax * f[5] + cx * f[8];
  const m10 = dy * f[0] + ay * f[3] + cy * f[6]; const m11 = dy * f[1] + ay * f[4] + cy * f[7]; const m12 = dy * f[2] + ay * f[5] + cy * f[8];
  const m20 = dz * f[0] + az * f[3] + cz * f[6]; const m21 = dz * f[1] + az * f[4] + cz * f[7]; const m22 = dz * f[2] + az * f[5] + cz * f[8];
  const i = b * 4; const t = m00 + m11 + m22;
  if (t > 0) { const s = sqrt(t + 1) * 2; q[i] = (m21 - m12) / s; q[i + 1] = (m02 - m20) / s; q[i + 2] = (m10 - m01) / s; q[i + 3] = s / 4; } else if (m00 > m11 && m00 > m22) { const s = sqrt(1 + m00 - m11 - m22) * 2; q[i] = s / 4; q[i + 1] = (m01 + m10) / s; q[i + 2] = (m02 + m20) / s; q[i + 3] = (m21 - m12) / s; } else if (m11 > m22) { const s = sqrt(1 + m11 - m00 - m22) * 2; q[i] = (m01 + m10) / s; q[i + 1] = s / 4; q[i + 2] = (m12 + m21) / s; q[i + 3] = (m02 - m20) / s; } else { const s = sqrt(1 + m22 - m00 - m11) * 2; q[i] = (m02 + m20) / s; q[i + 1] = (m12 + m21) / s; q[i + 2] = s / 4; q[i + 3] = (m10 - m01) / s; }
}
// Two bones from the joint at p[i] to a target, bending towards the pole; up to `ease` of their length they go all the way. Leaves the direction of the lower bone in A and the axis in B.
function reachTo(q, p, upper, lower, tx, ty, tz, px, py, pz, a, b, ease) {
  const i = upper * 3; let dx = tx - p[i]; let dy = ty - p[i + 1]; let dz = tz - p[i + 2]; let d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; dx /= d; dy /= d; dz /= d;
  // Nearly straight limbs give way softly instead of snapping.
  const full = a + b; const soft = full * ease; if (d > soft) d = soft + (full - soft) * (1 - Math.exp(-(d - soft) / (full - soft))) * 0.98; d = max(d, abs(a - b) + 0.02);
  const k = px * dx + py * dy + pz * dz; let ex = px - k * dx; let ey = py - k * dy; let ez = pz - k * dz; const el = sqrt(ex * ex + ey * ey + ez * ez) || 1e-6; ex /= el; ey /= el; ez /= el;
  const c = (a * a + d * d - b * b) / (2 * a * d); const s = sqrt(max(0, 1 - c * c)); const ux = dx * c + ex * s; const uy = dy * c + ey * s; const uz = dz * c + ez * s;
  const lx = (dx * d - ux * a) / b; const ly = (dy * d - uy * a) / b; const lz = (dz * d - uz * a) / b; const nx = ey * dz - ez * dy; const ny = ez * dx - ex * dz; const nz = ex * dy - ey * dx;
  point(q, upper, ux, uy, uz, nx, ny, nz); point(q, lower, lx, ly, lz, nx, ny, nz); A[0] = lx; A[1] = ly; A[2] = lz; B[0] = nx; B[1] = ny; B[2] = nz;
}
function place(q, p, b, from) { const i = b * 3; const j = from * 3; turned(V, q, from * 4, REST[i] - REST[j], REST[i + 1] - REST[j + 1], REST[i + 2] - REST[j + 2]); p[i] = p[j] + V[0]; p[i + 1] = p[j + 1] + V[1]; p[i + 2] = p[j + 2] + V[2]; }

// How far something beside the hips has sunk into the clothes; room is half their width at 0.88 m. They widen downwards.
function sunk(p, x, y, z, room) { const wide = room * (1 + 0.6 * (0.88 - y)); const d = abs(z - p[2] + 0.01) / (0.7 * wide + 0.02); return d < 1 ? (wide + 0.03) * (1 - d ** 2.3) ** 0.435 - x : 0; }
// t: a posture. q, p: turns and places of all bones, filled in here. room: how much of it the clothes round the hips take, 0 when they do not hang.
export function solve(t, q, p, room = 0) {
  p[0] = REST[0] + t[HX]; p[1] = REST[1] + t[HY]; p[2] = REST[2] + t[HZ];
  euler(q, HIPS * 4, t[HP], t[HW], t[HR]); euler(T4, 0, t[SP], t[SW], t[SR]); mul(q, SPINE * 4, q, HIPS * 4, T4, 0); euler(T4, 0, t[CP], t[CW], t[CR]); mul(q, CHEST * 4, q, SPINE * 4, T4, 0);
  euler(q, HEAD * 4, t[NP], t[NW], t[NR]); middle(q, NECK * 4, q, CHEST * 4, q, HEAD * 4, 0.5);
  place(q, p, SPINE, HIPS); place(q, p, CHEST, SPINE); place(q, p, NECK, CHEST); place(q, p, HEAD, NECK);
  for (let s = 0, out = 0; s < 2; s++) {
    const m = s ? -1 : 1; const o = s * ARMS; const at = ARM_AT + s * ARM_SIZE; const f = t[at + FLEX]; const w = t[at + WIDE] + out; const e = t[at + BEND];
    // The way the upper arm would hang from the chest by itself.
    const cw = cos(w); turned(A, q, CHEST * 4, m * sin(w), -cw * cos(f), cw * sin(f)); const ux = A[0]; const uy = A[1]; const uz = A[2];
    const tw = t[at + TWIST] * m; turned(A, q, CHEST * 4, -cos(tw), 0, -sin(tw)); // a positive twist brings the forearm in front of the body
    const k = A[0] * ux + A[1] * uy + A[2] * uz; A[0] -= k * ux; A[1] -= k * uy; A[2] -= k * uz; unit(A);
    const ax = A[0]; const ay = A[1]; const az = A[2]; const se = sin(e); const ce = cos(e); let lx = ux * ce + (ay * uz - az * uy) * se; let ly = uy * ce + (az * ux - ax * uz) * se; let lz = uz * ce + (ax * uy - ay * ux) * se;
    // The shoulder rises with the arm.
    const ik = t[at + IK]; const lift = clamp((ik > 0 ? lerp(uy, clamp((t[at + TY] - 1.3) * 1.6, -1, 0.8), ik) : uy) + 0.9, 0, 1.7) * 0.24 + t[at + SHRUG];
    const ahead = clamp(ik > 0 ? lerp(uz, clamp(t[at + TZ] * 1.4, -0.4, 0.8), ik) : uz, -0.6, 1) * 0.2; euler(T4, 0, 0, -m * ahead, m * lift); mul(q, (CLAV + o) * 4, q, CHEST * 4, T4, 0); place(q, p, CLAV + o, CHEST); place(q, p, ARM + o, CLAV + o);
    const i = (ARM + o) * 3; const ex = p[i] + ux * U1; const ey = p[i + 1] + uy * U1; const ez = p[i + 2] + uz * U1; let hx; let hy; let hz;
    if (ik > 0.001) {
      const wx = lerp(ex + lx * U2, t[at + TX] + m * out * 0.6, ik); const wy = lerp(ey + ly * U2, t[at + TY], ik); const wz = lerp(ez + lz * U2, t[at + TZ], ik);
      const px = lerp(ex - (p[i] + ex + lx * U2) / 2, t[at + PX] * 0.1, ik); const py = lerp(ey - (p[i + 1] + ey + ly * U2) / 2, t[at + PY] * 0.1, ik); const pz = lerp(ez - (p[i + 2] + ez + lz * U2) / 2, t[at + PZ] * 0.1, ik);
      reachTo(q, p, ARM + o, FORE + o, wx, wy, wz, px, py, pz, U1, U2, 0.965); lx = A[0]; ly = A[1]; lz = A[2]; hx = B[0]; hy = B[1]; hz = B[2];
    } else { point(q, ARM + o, ux, uy, uz, ax, ay, az); point(q, FORE + o, lx, ly, lz, ax, ay, az); hx = ax; hy = ay; hz = az; }
    // The hand follows the forearm, thumb to the front, unless it has hold of something.
    let cx = hy * lz - hz * ly; let cy = hz * lx - hx * lz; let cz = hx * ly - hy * lx; const hold = t[at + HOLD];
    if (hold > 0.001) { A[0] = lerp(lx, t[at + DX], hold); A[1] = lerp(ly, t[at + DY], hold); A[2] = lerp(lz, t[at + DZ], hold); unit(A); lx = A[0]; ly = A[1]; lz = A[2]; A[0] = lerp(cx, t[at + AX], hold); A[1] = lerp(cy, t[at + AY], hold); A[2] = lerp(cz, t[at + AZ], hold); const g = A[0] * lx + A[1] * ly + A[2] * lz; A[0] -= g * lx; A[1] -= g * ly; A[2] -= g * lz; unit(A); cx = A[0]; cy = A[1]; cz = A[2]; }
    point(q, HAND + o, lx, ly, lz, cx, cy, cz); place(q, p, FORE + o, ARM + o); place(q, p, HAND + o, FORE + o);
    // A hand inside a wide coat that was not sent there: the same arm once more, further out.
    if (room && !out && ik < 1) { const h = (HAND + o) * 3; out = clamp(1.7 * min(1, 6 * (1 - ik)) * sunk(p, m * (p[h] + lx * 0.09 - p[0]), p[h + 1] + ly * 0.09, p[h + 2] + lz * 0.09, room), 0, 0.35); if (out > 0) { s--; continue; } } out = 0;
    const c = t[at + CURL]; const { across: g, thumb: d } = HAND_AXES; axis(T4, 0, -g[0], -g[1] * m, -g[2] * m, c * 1.35); mul(q, (FING + o) * 4, q, (HAND + o) * 4, T4, 0); axis(T4, 0, -g[0], -g[1] * m, -g[2] * m, c * 1.5); mul(q, (TIPS + o) * 4, q, (FING + o) * 4, T4, 0);
    axis(T4, 0, d[0], d[1] * m, d[2] * m, t[at + PINCH]); mul(q, (THUMB + o) * 4, q, (HAND + o) * 4, T4, 0); place(q, p, FING + o, HAND + o); place(q, p, TIPS + o, FING + o); place(q, p, THUMB + o, HAND + o);
  }
  for (let s = 0; s < 2; s++) {
    const m = s ? -1 : 1; const o = s * LEGS; const at = LEG_AT + s * LEG_SIZE; place(q, p, THIGH + o, HIPS); const w = t[at + LW] * 0.6 + t[at + LK];
    turned(V, q, HIPS * 4, m * sin(w), 0.12, cos(w)); /* knees point the way the hips do */ reachTo(q, p, THIGH + o, SHIN + o, t[at + LX], t[at + LY], t[at + LZ], V[0], V[1], V[2], L1, L2, lerp(0.983, 0.997, t[at + LS])); place(q, p, SHIN + o, THIGH + o); place(q, p, FOOT + o, SHIN + o);
    euler(q, (FOOT + o) * 4, t[at + LP], m * t[at + LW], 0); euler(T4, 0, -t[at + LB], 0, 0); mul(q, (TOE + o) * 4, q, (FOOT + o) * 4, T4, 0); place(q, p, TOE + o, FOOT + o);
  }
}
// The half-way joints, which keep shoulders, elbows, hips and knees round when they bend: each turns half as far as the second of its two neighbours, and sits where that one does.
const HALVES = [0, 1].flatMap((s) => { const a = s * ARMS; const l = s * LEGS; return [SHO + a, CLAV + a, ARM + a, ELB + a, ARM + a, FORE + a, GROIN + l, HIPS, THIGH + l, KNEE + l, THIGH + l, SHIN + l]; });
export function joints(q, p) { for (let i = 0; i < HALVES.length; i += 3) { const h = HALVES[i]; const at = HALVES[i + 2]; middle(q, h * 4, q, HALVES[i + 1] * 4, q, at * 4, 0.5); for (let k = 0; k < 3; k++) p[h * 3 + k] = p[at * 3 + k]; } }
export { frameOf, mul, turned, middle, point };

// Goes part of the way from one posture to another. An arm hangs in the one and is sent somewhere in the other: how it hangs is then only known in the first, and where it goes only in the second.
function take(o, from, first, last) { if (from) for (let k = first; k <= last; k++) o[k] = from[k]; }
export function blend(o, a, b, w) {
  for (let i = 0; i < SIZE; i++) o[i] = a[i] + (b[i] - a[i]) * w;
  for (let s = 0; s < 2; s++) {
    const at = arm(s, 0); const [i, j] = [a[at + IK], b[at + IK]]; take(o, i > 0.999 ? b : j > 0.999 ? a : null, at + FLEX, at + TWIST);
    take(o, !i ? b : !j ? a : null, at + TX, at + PZ); take(o, !a[at + HOLD] ? b : !b[at + HOLD] ? a : null, at + DX, at + AZ);
  }
}

// ---- standing ----
// Everything a relaxed body does by itself: breathing, shifting its weight from one leg to the other, looking about.
export function stand(t, time, s) {
  t.fill(0); const seed = s.seed; const slow = time * 0.33 * s.calm + seed * 7; const side = clamp(sin(slow) * 2.2 + sin(slow * 0.43 + 1) * 0.8, -1, 1); const breath = sin(time * 1.75 + seed * 9);
  const hip = side * s.sway; t[HX] = hip * 0.036; t[HY] = -0.004 - 0.008 * abs(hip); t[HZ] = -0.004; t[HR] = hip * 0.07; t[HW] = hip * 0.06; t[HP] = 0.01;
  t[SP] = 0.02 + s.stoop * 0.5 - breath * 0.006; t[SR] = -hip * 0.075; t[SW] = -hip * 0.045; t[CP] = 0.015 + s.stoop - breath * 0.012; t[CR] = -hip * 0.03; t[CW] = -hip * 0.03;
  const about = sin(time * 0.21 * s.calm + seed * 11) + sin(time * 0.13 + seed * 5); t[NW] = clamp(about * about * about * 0.12, -0.55, 0.55) * s.curious; t[NP] = 0.03 + 0.03 * sin(time * 0.27 + seed) + breath * 0.004; t[NR] = 0.03 * sin(time * 0.19 + seed * 3);
  for (let k = 0; k < 2; k++) {
    const m = k ? -1 : 1; const at = arm(k, 0); t[at + FLEX] = 0.05 + 0.015 * sin(time * 0.9 + seed + k) + s.stoop * 0.5; t[at + WIDE] = s.wide + breath * 0.004 - m * side * 0.03; t[at + BEND] = 0.3 + 0.05 * sin(seed * 5 + k * 2) + breath * 0.008; t[at + TWIST] = 0.75; t[at + SHRUG] = breath * 0.012; t[at + CURL] = 0.36; t[at + PINCH] = 0.24;
    // The leg that carries stands straight, the other rests with a loose knee.
    const free = max(0, -m * side); const l = leg(k, 0); t[l + LX] = m * (0.094 + 0.03 * free) * s.feet; t[l + LY] = 0.085; t[l + LZ] = -0.02 + (k ? 0.03 : -0.02) * s.uneven + 0.06 * free; t[l + LW] = 0.13 + 0.2 * free; t[l + LK] = 0.05 * free; t[l + LS] = 1;
  }
}

// ---- walking and running ----
const STEP = [0, 0, 0, 0]; // ankle ahead, ankle up, pitch, bend of the toes
const HEEL = 0.055; const BALL = 0.125; const ANKLE = 0.085; const TIP = 0.07; // the ball and then the tip of the toes, each seen from the one before
const track = (t, ...k) => { let i = 0; while (i < k.length - 4 && t > k[i + 2]) i += 2; const u = clamp((t - k[i]) / (k[i + 2] - k[i]), 0, 1); return k[i + 1] + (k[i + 3] - k[i + 1]) * u * u * (3 - 2 * u); };
// One foot, `at` of the way through its cycle: planted on the ground while the body passes over it, then carried ahead.
// The ground moves back exactly as fast as the body goes, so a planted foot never slides.
function step(at, stride, duty, run, power) {
  const front = stride * duty * lerp(0.4, 0.44, run); const strike = lerp(0.36, 0.04, run) * power; const push = lerp(1.2, 1.12, run) * lerp(0.6, 1, power); const tip = lerp(0.5, 0, run) * power;
  if (at < duty) {
    const s = at / duty; const flat = front - stride * at; const land = strike * max(0, 1 - s / 0.17) ** 1.4; const off = lerp(0.45, 0.42, run); const up = max(0, (s - off) / (1 - off)); const rise = push * up ** lerp(1.85, 1.55, run); const toes = tip * max(0, up * 2 - 1) ** 2; // first the heel comes up, then the foot rolls over the toes
    if (land > 0) { STEP[0] = flat - HEEL + HEEL * cos(land) - ANKLE * sin(land); STEP[1] = HEEL * sin(land) + ANKLE * cos(land); STEP[2] = -land; STEP[3] = 0; } else { STEP[0] = flat + BALL - BALL * cos(rise) + ANKLE * sin(rise) + TIP * (1 - cos(toes)); STEP[1] = BALL * sin(rise) + ANKLE * cos(rise) + TIP * sin(toes); STEP[2] = rise; STEP[3] = rise - toes; }
    return;
  }
  const t = (at - duty) / (1 - duty); const end = front - stride * duty; const x0 = end + BALL - BALL * cos(push) + ANKLE * sin(push) + TIP * (1 - cos(tip)); const y0 = BALL * sin(push) + ANKLE * cos(push) + TIP * sin(tip); const x1 = front - HEEL + HEEL * cos(strike) - ANKLE * sin(strike); const y1 = HEEL * sin(strike) + ANKLE * cos(strike);
  const back = stride * (1 - duty); const m0 = -back * lerp(0.12, 0.3, run); const m1 = -back * lerp(0.3, 0.42, run); const t2 = t * t; const t3 = t2 * t;
  STEP[0] = x0 * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + x1 * (3 * t2 - 2 * t3) + m1 * (t3 - t2);
  const walk = track(t, 0, y0, 0.18, y0 + 0.028 * power, 0.62, ANKLE + 0.028, 0.84, ANKLE + 0.03 * power, 1, y1); const high = lerp(0.3, 0.43, clamp((power - 0.55) / 0.45, 0, 1));
  STEP[1] = run > 0 ? lerp(walk, track(t, 0, y0, 0.32, high, 0.52, high * 0.86, 0.8, 0.2, 1, y1), run) : walk;
  STEP[2] = track(t, 0, push, 0.14, push * lerp(1.02, 1.2, run), 0.58, lerp(0.02, 0.28, run), 0.86, -strike, 1, -strike); STEP[3] = (push - tip) * max(0, 1 - t / 0.3) ** 2;
}
// How high the ankle is while a foot at this angle just touches the ground: with the heel, the ball, the tip of the toes, or the top of a foot that is stretched out behind.
export const ankle = (pitch, toes) => { const c = cos(pitch); const s = sin(pitch); const c2 = cos(pitch - toes); const s2 = sin(pitch - toes); return max(ANKLE * c + max(-HEEL * s, BALL * s), 0.063 * c + BALL * s + max(0.022 * c2 + 0.09 * s2, 0.07 * s2 - 0.045 * c2)); };
export const strideOf = (v) => { const run = smooth(2, 3, v); return lerp(0.6 + 0.62 * v, 1.0 + 0.44 * v, run); };
// Mixes a moving body into the posture. v: speed, phase: 0 to 1 from one landing of the left foot to the next, k: how much.
export function walk(t, v, phase, k, s) {
  const run = smooth(2, 3, v); const fast = clamp((v - 3) / 4, 0, 1); const w = phase * TAU; const stride = strideOf(v); const duty = lerp(0.62 - 0.02 * clamp(v - 1.2, -1, 1), 0.36 - 0.125 * fast, run); const power = run > 0 ? lerp(clamp(v / 1.35, 0.35, 1), 0.55 + 0.45 * fast, run) : clamp(v / 1.35, 0.35, 1);
  const set = (i, x) => { t[i] = lerp(t[i], x, k); }; const mid = duty * 0.5 * TAU; const sway = s.sway;
  // Highest as the body passes over the standing leg when walking, lowest there when running.
  const bob = lerp(0.021 * power * cos(2 * (w - mid * 0.92)), -0.042 * cos(2 * (w - mid * 1.05)), run);
  set(HY, lerp(-0.019 - 0.012 * power, -0.075 - 0.02 * fast, run) + bob); set(HX, lerp(0.021, 0.01, run) * sway * sin(w + 0.25)); set(HZ, lerp(0, 0.03, run) + 0.012 * sin(2 * w));
  set(HP, lerp(0.03, 0.16 + 0.08 * fast, run) + s.stoop * 0.3); set(HW, -lerp(0.085, 0.16, run) * power * cos(w)); set(HR, lerp(0.055, 0.045, run) * sway * power * sin(w + 0.35));
  set(SP, lerp(0.02, 0.05, run) + s.stoop * 0.5); set(SW, lerp(0.08, 0.16, run) * power * cos(w - 0.1)); set(SR, -lerp(0.06, 0.05, run) * sway * power * sin(w + 0.3));
  set(CP, lerp(0.015, 0.05, run) + s.stoop + 0.012 * cos(2 * w)); set(CW, lerp(0.085, 0.2, run) * power * cos(w - 0.2)); set(CR, -lerp(0.012, 0.02, run) * sin(w + 0.2));
  set(NP, lerp(0.05, 0.04, run) - 0.012 * cos(2 * w)); set(NW, lerp(0.02, 0.03, run) * cos(w - 0.4)); set(NR, 0.012 * sin(w));
  for (let q = 0; q < 2; q++) {
    const m = q ? -1 : 1; const at = arm(q, 0); const a = w + (q ? PI : 0) + PI; // each arm goes with the other leg
    const swing = cos(a - 0.22); const late = cos(a - 0.62); const behind = max(0, -swing); // a running arm stays clear of the coat
    set(at + FLEX, lerp(0.02 + 0.3 * power * s.arms * swing, -0.12 + (0.55 + 0.25 * fast) * swing, run)); set(at + WIDE, lerp(s.wide - 0.02, 0.23 + 0.06 * behind, run) + 0.02 * abs(swing)); set(at + BEND, lerp(0.24 + 0.22 * power * s.arms * (0.5 + 0.5 * late), 1.62 + 0.28 * late + 0.1 * fast, run)); set(at + TWIST, lerp(0.42, 0.48 + 0.24 * swing - 0.12 * behind, run)); set(at + SHRUG, lerp(0, 0.06, run)); set(at + CURL, lerp(0.28, 0.62, run)); set(at + PINCH, lerp(0.2, 0.5, run));
    const l = leg(q, 0); step((phase + (q ? 0.5 : 0)) % 1, stride, duty, run, power);
    set(l + LX, m * lerp(0.068, 0.045, run) * s.feet); set(l + LY, STEP[1]); set(l + LZ, STEP[0] + lerp(-0.012, 0.02, run)); set(l + LP, STEP[2]); set(l + LB, STEP[3]); set(l + LW, lerp(0.13, 0.05, run)); set(l + LK, 0.02); set(l + LS, 0);
  }
}
