// The skeleton every person is built on, standing at 1.75 m with the arms well away from the body, so that sleeves come free of the trunk at the armpit.
// +x is the left-hand side, +z the front. Bones only have a place, no turn of their own.
import { clamp } from '../core/util.js';

export const HIPS = 0; export const SPINE = 1; export const CHEST = 2; export const NECK = 3; export const HEAD = 4;
// Per arm: collar bone, half-way shoulder, upper arm, half-way elbow, forearm, hand, fingers, finger tips, thumb.
export const CLAV = 5; export const SHO = 6; export const ARM = 7; export const ELB = 8; export const FORE = 9; export const HAND = 10; export const FING = 11; export const TIPS = 12; export const THUMB = 13;
export const ARMS = 9; // bones per arm: the right one follows the left one
// Per leg: half-way hip, thigh, half-way knee, shin, foot, toes.
export const GROIN = 23; export const THIGH = 24; export const KNEE = 25; export const SHIN = 26; export const FOOT = 27; export const TOE = 28;
export const LEGS = 6;
export const PROP = 35; // whatever is held
// Eight strips of cloth around the hips, each with an upper and a lower half, then a braid.
export const SKIRT = 36; export const HEM = 44; export const PANELS = 8; export const BRAID = 52; export const PLAITS = 4;
export const BONES = 56;

export const REST = new Float32Array(BONES * 3);
const set = (i, x, y, z) => REST.set([x, y, z], i * 3);
set(HIPS, 0, 0.95, -0.01); set(SPINE, 0, 1.06, -0.02); set(CHEST, 0, 1.22, -0.03); set(NECK, 0, 1.465, -0.028); set(HEAD, 0, 1.55, -0.008);
for (const [s, k] of [[1, 0], [-1, 1]]) {
  const a = k * ARMS; const l = k * LEGS;
  set(CLAV + a, s * 0.025, 1.425, -0.01); set(SHO + a, s * 0.175, 1.41, -0.025); set(ARM + a, s * 0.175, 1.41, -0.025);
  set(ELB + a, s * 0.357, 1.193, -0.035); set(FORE + a, s * 0.357, 1.193, -0.035); set(HAND + a, s * 0.49, 0.987, 0.005);
  set(FING + a, s * 0.534, 0.913, 0.02); set(TIPS + a, s * 0.5539, 0.8795, 0.0268); set(THUMB + a, s * 0.497, 0.961, 0.028);
  set(GROIN + l, s * 0.09, 0.915, -0.008); set(THIGH + l, s * 0.09, 0.915, -0.008); set(KNEE + l, s * 0.093, 0.495, 0.004); set(SHIN + l, s * 0.093, 0.495, 0.004);
  set(FOOT + l, s * 0.093, 0.085, -0.02); set(TOE + l, s * 0.1, 0.022, 0.105);
}
// Where the cloth strips hang: at the hips, half-way and at the hem. Angles run from the front to the left.
export const PANEL_Y = [0.92, 0.7, 0.47];
for (let k = 0; k < PANELS; k++) { const a = (k / PANELS) * Math.PI * 2; set(SKIRT + k, Math.sin(a) * 0.19, PANEL_Y[0], Math.cos(a) * 0.14 - 0.012); set(HEM + k, Math.sin(a) * 0.23, PANEL_Y[1], Math.cos(a) * 0.18 - 0.012); }
export const BRAID_Y = [1.5, 1.4, 1.3, 1.2, 1.1];
for (let k = 0; k < PLAITS; k++) set(BRAID + k, 0, BRAID_Y[k], -0.12);

export const rest = (i) => [REST[i * 3], REST[i * 3 + 1], REST[i * 3 + 2]];
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// Which bones move a point of the body, and how much. Kept between calls: read `bone` and `share` right away.
export class Weights {
  constructor() { this.bone = new Uint8Array(4); this.share = new Float32Array(4); this.all = new Float32Array(BONES); this.seen = new Uint8Array(BONES); this.used = []; }
  clear() { for (const i of this.used) this.all[i] = this.seen[i] = 0; this.used.length = 0; return this; }
  add(i, w) { if (w <= 0.001) return this; if (!this.seen[i]) { this.seen[i] = 1; this.used.push(i); } this.all[i] += w; return this; }
  // Make room for others: everything so far keeps this share.
  keep(k) { for (const i of this.used) this.all[i] *= k; return this; }
  // The four that matter most, adding up to one.
  pack() {
    const u = this.used.sort((a, b) => this.all[b] - this.all[a]); let sum = 0;
    for (let k = 0; k < 4; k++) { this.bone[k] = u[k] ?? 0; this.share[k] = u[k] === undefined ? 0 : this.all[u[k]]; sum += this.share[k]; }
    for (let k = 0; k < 4; k++) this.share[k] /= sum || 1;
    return this;
  }
  // From bone a by way of the half-way bone h to bone b, as t runs from 0 to 1.
  hinge(a, h, b, t, w = 1) { t = clamp(t, 0, 1); return this.add(a, (1 - t) * (1 - t) * w).add(h, 2 * t * (1 - t) * w).add(b, t * t * w); }
}

const S = rest(ARM); const L = rest(FORE); const W = rest(HAND);
const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d); return [d[0] / l, d[1] / l, d[2] / l, l]; };
const UP = unit(S, L); const LOW = unit(L, W);
export const ARM_LENGTHS = [UP[3], LOW[3]];
// How far a point (left side) lies down the arm from the shoulder, and how far from its middle line.
export function alongArm(x, y, z) {
  const a = (x - S[0]) * UP[0] + (y - S[1]) * UP[1] + (z - S[2]) * UP[2];
  const b = (x - L[0]) * LOW[0] + (y - L[1]) * LOW[1] + (z - L[2]) * LOW[2];
  if (b < 0) return [a, Math.hypot(x - S[0] - UP[0] * a, y - S[1] - UP[1] * a, z - S[2] - UP[2] * a)];
  return [UP[3] + b, Math.hypot(x - L[0] - LOW[0] * b, y - L[1] - LOW[1] * b, z - L[2] - LOW[2] * b)];
}
// A point on the middle line of the left arm, `s` metres from the shoulder, and the direction there: six numbers, good until the next call.
const AT = [0, 0, 0, 0, 0, 0];
export function armAt(s) {
  const k = smooth(UP[3] - 0.05, UP[3] + 0.05, s); const x = UP[0] + (LOW[0] - UP[0]) * k; const y = UP[1] + (LOW[1] - UP[1]) * k; const z = UP[2] + (LOW[2] - UP[2]) * k; const l = Math.sqrt(x * x + y * y + z * z);
  const [o, d, t] = s < UP[3] ? [S, UP, s] : [L, LOW, s - UP[3]]; for (let i = 0; i < 3; i++) AT[i] = o[i] + d[i] * t; AT[3] = x / l; AT[4] = y / l; AT[5] = z / l; return AT;
}

// Sleeves are sewn on in a slanting plane through the top of the shoulder and the fold of the armpit; beyond(x, y): how far a point lies on the arm's side of it.
const SEAM = { x: 0.15, y: 1.452, nx: 0.964, ny: 0.266 }; const beyond = (x, y) => (Math.abs(x) - SEAM.x) * SEAM.nx + (y - SEAM.y) * SEAM.ny;
// The cloth along that seam goes half-way with the arm. That fades out over REACH metres of the trunk and grows to all the way as far down the sleeve: however the arm swings, the two bend into each other.
const REACH = 0.11; const OVAL = { x: 0.174, y: 1.366, high: 0.125, deep: 0.078, z: -0.02 };
function pull(ax, y, z, down) {
  const d = Math.min(0, beyond(ax, y)); const a = ((y - OVAL.y) * SEAM.nx - (ax - OVAL.x) * SEAM.ny) / OVAL.high; const b = (z - OVAL.z) / OVAL.deep; const out = Math.max(0, Math.hypot(a, b) - 1) * 0.1;
  const near = Math.max(0, 1 - Math.hypot(d, out) / REACH); const left = Math.max(0, 1 - down / REACH); return 1 - (1 - 0.5 * near * near) * left * left;
}
// Trunk and shoulders. `cloth`: below this height the point hangs on the cloth strips instead of the pelvis; coats and skirts come loose at LOOSE.
// down: how many metres down a sleeve the point lies.
export const LOOSE = 0.97;
export function weighTrunk(w, x, y, z, cloth, down = 0) {
  const a = x < 0 ? ARMS : 0; const ax = Math.abs(x);
  w.clear();
  const chest = smooth(1.1, 1.26, y); const hips = 1 - smooth(0.96, 1.1, y); const neck = smooth(1.45, 1.53, y) * (1 - smooth(0.06, 0.12, ax));
  w.add(HIPS, hips).add(SPINE, 1 - hips - chest).add(CHEST, chest * (1 - neck)).add(NECK, neck);
  if (y < cloth) hang(w, x, y, z, smooth(cloth, cloth - 0.1, y));
  const top = smooth(1.28, 1.4, y) * smooth(0.05, 0.14, ax) * 0.75; if (top > 0) w.keep(1 - top).add(CLAV + a, top);
  const t = ax > 0.05 && y > 1.1 ? pull(ax, y, z, down) : 0; return t > 0 ? w.keep((1 - t) * (1 - t)).add(SHO + a, 2 * t * (1 - t)).add(ARM + a, t * t) : w;
}
// Cloth below the hips: between two strips next to each other, and from the upper to the lower half.
function hang(w, x, y, z, k) {
  const a = ((Math.atan2(x, z + 0.012) / (Math.PI * 2) + 1) % 1) * PANELS; const i = Math.floor(a); const f = smooth(0, 1, a - i); const low = smooth(0.79, 0.61, y);
  w.keep(1 - k);
  for (const [p, q] of [[i % PANELS, 1 - f], [(i + 1) % PANELS, f]]) w.add(SKIRT + p, k * q * (1 - low)).add(HEM + p, k * q * low);
  return w;
}
export function weighArm(w, x, y, z) {
  const o = x < 0 ? ARMS : 0; const [s] = alongArm(Math.abs(x), y, z); w.clear();
  if (s < UP[3] + LOW[3] - 0.03) return w.hinge(ARM + o, ELB + o, FORE + o, (s - UP[3] + 0.06) / 0.12);
  return w.hinge(FORE + o, FORE + o, HAND + o, (s - UP[3] - LOW[3] + 0.03) / 0.06);
}
export const weighSleeve = (w, x, y, z, v, down) => (down < REACH ? weighTrunk(w, x, y, z, 0, down) : weighArm(w, x, y, z));
export function weighLeg(w, x, y, z) {
  const o = x < 0 ? LEGS : 0; w.clear();
  if (y > 0.7) return w.hinge(THIGH + o, GROIN + o, HIPS, (y - 0.8 - Math.max(0, z) * 0.35 + 0.1 * smooth(0.045, 0.005, Math.abs(x))) / 0.19); // the crotch stays with the hips
  if (y > 0.3) return w.hinge(SHIN + o, KNEE + o, THIGH + o, (y - 0.425) / 0.14);
  if (z > 0.02 && y < 0.09) return w.hinge(FOOT + o, FOOT + o, TOE + o, (z - 0.07) / 0.075);
  return w.hinge(FOOT + o, FOOT + o, SHIN + o, (y - 0.06) / 0.09);
}
export const weighOne = (bone, right = bone) => (w, x) => w.clear().add(x < 0 ? right : bone, 1);
