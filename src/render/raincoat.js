// Sjaan's own clothes: a yellow raincoat of rubberised cloth with a hood, a storm flap and pockets, a braid, and rubber boots.
import { lerp } from '../core/util.js';
import { BRAID, BRAID_Y, CHEST, FOOT, HEAD, LEGS, LOOSE, NECK, PLAITS, smooth, TOE, weighLeg, weighOne, weighSleeve, weighTrunk } from './bones.js';
import { curve, heightOf, lay, pattern, shoePoint, sleevePoint, solePoint, TAU, trousers, trunkPoint, tube } from './cut.js';
import { Relief, noise } from './relief.js';
import { Field, reach } from './sheets.js';

const HEMLINE = 0.47; const NECKLINE = 1.27; const SPLIT = 0.24; const ROUND = 1.3; const LONG = 1.06; const CUFF = 0.548; const DEG = Math.PI / 180;
export const turnTo = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return d; };
export const bump = (x) => Math.exp(-x * x);

// Loose, wide enough for a jumper, and flaring to the hem at the knee.
const COAT = pattern({
  rows: [[1.4, 0.17, 0.112, 0.118], [1.34, 0.19, 0.132, 0.126], [1.26, 0.2, 0.153, 0.127], [1.18, 0.199, 0.153, 0.122], [1.08, 0.2, 0.147, 0.122], [0.98, 0.212, 0.15, 0.142], [0.88, 0.227, 0.158, 0.16], [0.75, 0.246, 0.172, 0.176], [0.6, 0.264, 0.19, 0.194], [0.47, 0.28, 0.205, 0.21]],
  shoulder: [0.052, 1.452, 0.05, 0.16, 1.396, 0.05], sleeve: ((c) => (s) => c(s, 1))(curve([[0, 0.047], [0.035, 0.057], [0.09, 0.0665], [0.2, 0.067], [0.285, 0.0645], [0.4, 0.061], [0.5, 0.058], [0.56, 0.0575]])),
});
// Folds that run from one point of the cloth to another: [turn, height, turn, height, width, how far it stands out], turns in degrees from the front to the left.
const FOLDS = [
  [118, 1.31, 160, 1.16, 0.019, 0.006], [126, 1.36, 172, 1.24, 0.016, 0.0045], [112, 1.2, 150, 1.02, 0.022, 0.007], [240, 1.32, 200, 1.14, 0.02, 0.0065], [236, 1.23, 212, 1.0, 0.021, 0.007], [232, 1.37, 190, 1.26, 0.015, 0.004],
  [70, 1.3, 38, 1.14, 0.02, 0.006], [66, 1.2, 40, 0.98, 0.022, 0.006], [-72, 1.29, -36, 1.12, 0.02, 0.0065], [-64, 1.17, -44, 0.96, 0.02, 0.006],
  [140, 1.07, 208, 1.045, 0.014, 0.005], [150, 1.015, 196, 1.03, 0.012, 0.004], [96, 1.06, 134, 1.02, 0.014, 0.0045], [262, 1.04, 226, 1.06, 0.013, 0.005], [30, 1.06, 80, 1.03, 0.014, 0.004], [-28, 1.05, -84, 1.07, 0.014, 0.0045],
];
// Pipes in the skirt: [turn at the hem, how far it wanders on the way down, width in degrees, how far it stands out].
const PIPES = [[26, 4, 13, 0.009], [63, -6, 15, 0.013], [103, 5, 15, 0.015], [146, 6, 14, 0.017], [186, -3, 11, 0.009], [219, -6, 14, 0.017], [258, -4, 15, 0.015], [299, 5, 15, 0.013], [336, -4, 13, 0.009]].map(([a, b, w, h]) => [a * DEG, b * DEG * 1.6, w * DEG, h]);
// How far the cloth stands off at a turn and a height. folds, pipes: how strong the folds of the trunk and the pipes of the skirt are. wide: folds must be wider than the cells of the grid they are for.
export function drape(a, y, folds = 1, pipes = 1, wide = 1) {
  let h = 0.005 * folds * noise((a / TAU) * 9, y * 5, 9);
  if (y > 0.9) for (const [a0, y0, a1, y1, w0, s] of FOLDS) {
    const w = w0 * wide; const px = turnTo(a, a0 * DEG) * 0.19; const py = y - y0; const dx = turnTo(a1 * DEG, a0 * DEG) * 0.19; const dy = y1 - y0; const l = dx * dx + dy * dy; const t = (px * dx + py * dy) / l; if (t < -0.15 || t > 1.15) continue;
    const d = (px * dy - py * dx) / Math.sqrt(l); const f = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t + 0.15) / 1.3)))); h += 1.7 * folds * s * f * (bump(d / w) - 0.6 * bump((d - w * 1.8) / (w * 1.1)));
  }
  const k = pipes * smooth(1.16, 0.5, y);
  if (k > 0) for (const [c, wander, w, s] of PIPES) { const d = turnTo(a, c + wander * (1 - k)) / (w * (0.75 + 0.35 * k)); h += 1.25 * s * k * (bump(d) - 0.55 * bump(d / 2.1)); }
  return h;
}
// Hollows see less of the sky than ridges.
const hollow = (h) => 1 - 0.42 * smooth(0, -0.012, h);
const flapTurn = 0.17; // half the storm flap, as a turn
function coatFold(a, y) {
  const f = Math.abs(turnTo(a, 0)); const pocket = smooth(0.1, 0.14, 0.24 - Math.abs(f - 0.92) * 0.62) * smooth(0.675, 0.7, y) * smooth(0.93, 0.915, y);
  return drape(a, y, 1, 1, 1.3) * (1 - 0.75 * smooth(0.4, 0.12, f)) + 0.004 * smooth(flapTurn + 0.03, flapTurn - 0.03, f) + 0.005 * pocket;
}
// What the braid needs to know: how far behind the middle of the body the clothes lie, and from where it hangs, with the hood up or down.
const BACK = [[[0.9, 0.182], [1.0, 0.158], [1.1, 0.144], [1.2, 0.142], [1.3, 0.146], [1.4, 0.142], [1.5, 0.128]], [[0.9, 0.182], [1.0, 0.16], [1.1, 0.15], [1.2, 0.15], [1.27, 0.168], [1.32, 0.2], [1.38, 0.217], [1.43, 0.21], [1.47, 0.18], [1.51, 0.145], [1.56, 0.12]]].map(curve);
export const BRAIDED = { up: { back: (y) => BACK[0](y, 1), y: -0.02, z: 0.046 }, down: { back: (y) => BACK[1](y, 1), y: 0.034, z: 0.038 } };
// The other way round: where a height of the coat lies on its map.
const mapY = (y) => (SPLIT + ((NECKLINE - y) / (NECKLINE - HEMLINE)) * (1 - SPLIT)) * LONG;
const mapX = (deg) => (deg / 360) * ROUND;

export function sleeveFold(a, s) {
  // Creases bunch up inside the elbow, which is at the front, and above the cuff.
  const inside = 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(a - 0.4)); let h = 0.0025 * noise((a / TAU) * 4, s * 14, 4);
  for (const [at, tilt, turn, w, k] of [[0.075, 0.03, 2.2, 0.017, 0.004], [0.15, 0.035, 1.2, 0.016, 0.0045]]) h += k * bump((s - at - tilt * Math.sin(a + turn)) / w);
  for (const [at, tilt, w, k] of [[0.215, 0.016, 0.0125, 0.0075], [0.249, -0.012, 0.012, 0.0095], [0.284, 0.012, 0.013, 0.0105], [0.32, -0.014, 0.0125, 0.0085], [0.354, 0.012, 0.012, 0.006]]) h += k * inside * (bump((s - at - tilt * Math.sin(a + 0.6)) / w) - 0.12);
  for (const [at, tilt, w, k] of [[0.415, 0.012, 0.013, 0.005], [0.452, -0.014, 0.012, 0.0075], [0.484, 0.012, 0.0105, 0.0075], [0.512, -0.008, 0.009, 0.0045]]) h += k * (bump((s - at - tilt * Math.sin(a + 2)) / w) - 0.1);
  return h;
}

// ---- the hood ----
const EAR = [0, 1.625, -0.012];
const UP = new Field().ball(0, 1.658, -0.006, 0.106, 0.112, 0.126).ball(0, 1.6, 0.02, 0.093, 0.11, 0.096, 0.05).cone(0, 1.6, -0.034, 0.088, 0, 1.46, -0.03, 0.099, 0.055);
// Arches from the throat over the head and back to the nape: u runs along an arch from left to right, v from the rim to the nape.
// Under the chin both ends of the first arches meet, so that no rain gets in.
function hoodRay(u, v) {
  const e = (24 + 156 * v ** 0.85) * DEG; const p = [0.09 * Math.sin(e), 1.478 - 0.03 * smooth(1.6, 3, e) - 0.06 * smooth(1.2, 0.35, e) - EAR[1], -0.022 + 0.092 * Math.cos(e) - EAR[2]]; const l = Math.hypot(...p); const a = (47 + 183 * v) * DEG;
  const f = u * Math.PI; const s = Math.sin(f); const y = (p[1] / l) * (1 - s) + Math.sin(a) * s; const z = (p[2] / l) * (1 - s) + Math.cos(a) * s; const shut = 1 - 0.93 * smooth(0.2, 0, v) * smooth(0.36, 0.1, s); const x = Math.cos(f) * (p[0] / l) * (1 + 1.75 * s) * shut; const m = Math.hypot(x, y, z);
  return [x / m, y / m, z / m];
}
// seat(x, z): how high the coat lies there; the hood is sewn on in a ring round the neck.
export function hoodPoint(u, v, o, { inside = 0, seat } = {}) {
  const [dx, dy, dz] = hoodRay(u, v); let t = reach((x, y, z) => UP.at(x, y, z), ...EAR, dx, dy, dz, 0.3);
  const y = EAR[1] + dy * t; const turn = Math.atan2(dx, dz); const back = smooth(1.2, 2.4, Math.abs(turn)); const low = smooth(1.62, 1.52, y);
  // The rim stands off the forehead; behind the neck the cloth sags into rolls.
  t += 0.012 * Math.exp(-v * 16) * smooth(-0.6, 0.4, dy) - inside;
  if (!inside) {
    const plait = bump(turnTo(turn, Math.PI) / 0.2); // the braid comes out from under the edge
    t += low * (0.0055 * Math.sin(turn * 7 + 1.3) * (0.4 + 0.6 * back) + 0.034 * plait * smooth(1.535, 1.47, y) + 0.005 * smooth(1.5, 1.46, y)) + back * (0.006 * bump((y - 1.503 - 0.014 * Math.sin(turn + 0.7)) / 0.012) - 0.003 * bump((y - 1.524 - 0.014 * Math.sin(turn + 0.7)) / 0.01)); // level folds only down at the nape: higher up they would draw a face
    t += 0.003 * noise((turn / TAU) * 16, y * 16, 16) * smooth(0, 0.15, v) + (0.0045 * bump((Math.abs(dx * t) - 0.05) / 0.012) + 0.004 * bump((dx * t) / 0.03) * smooth(0.1, 0.5, v)) * smooth(1.6, 1.68, y) * smooth(0.02, 0.1, v);
  }
  o.x = dx * t; o.y = EAR[1] + dy * t; o.z = EAR[2] + dz * t;
  const sewn = smooth(0.26, 0, Math.sin(u * Math.PI)); if (seat && sewn > 0) { const e = (24 + 156 * v ** 0.85) * DEG * (1 - 0.9 * smooth(0.22, 0, v)); const r = 0.1 - inside; const x = Math.sin(e) * r * Math.sign(0.5 - u); const z = -0.026 + Math.cos(e) * r; o.x += (x - o.x) * sewn; o.z += (z - o.z) * sewn; o.y += (seat(x, z) - 0.01 - o.y) * sewn ** 2; }
}
// Hanging down the back it is an open bag. Its cloth comes from under the bag, up the outside, over the rim and down inside to the collar: [distance from the middle of the neck, height] for each
// of these steps, in the front beside the throat, over the shoulder and in the middle of the back. Both ends go into the coat, so nothing gapes.
const RIM = 7; const BAG = [
  [[0.1, 1.4], [0.112, 1.418], [0.117, 1.432], [0.118, 1.444], [0.116, 1.454], [0.113, 1.461], [0.108, 1.464], [0.1, 1.461], [0.09, 1.452], [0.082, 1.442], [0.077, 1.432], [0.074, 1.42]],
  [[0.132, 1.436], [0.146, 1.45], [0.152, 1.467], [0.151, 1.483], [0.146, 1.496], [0.139, 1.506], [0.131, 1.511], [0.123, 1.509], [0.117, 1.499], [0.113, 1.486], [0.104, 1.478], [0.092, 1.478]],
  [[0.105, 1.35], [0.135, 1.312], [0.165, 1.306], [0.189, 1.334], [0.198, 1.38], [0.193, 1.426], [0.18, 1.455], [0.168, 1.462], [0.158, 1.45], [0.147, 1.425], [0.122, 1.42], [0.09, 1.452]],
].map((rows) => curve(rows.map((q, k) => [k, ...q])));
// coat: how far a point lies outside of coat and sleeves; dip: how deep the braid lies in it.
export function foldedHood(u, v, o, coat, dip = 0.012) {
  const deg = 25 + 310 * u; const a = deg * DEG; const off = 180 - Math.abs(180 - deg); const side = smooth(22, 82, off); const back = smooth(96, 172, off); const w = v * (BAG.length * 4 - 1);
  const at = (c) => lerp(lerp(BAG[0](w, c), BAG[1](w, c), side), BAG[2](w, c), back); let r = at(1); let y = at(2);
  // It sags into folds that hang from one shoulder to the other, deeper on one side than on the other.
  const out = smooth(0.6, 2, w) * smooth(6.6, 5, w) * smooth(60, 110, off); const swag = w + 0.5 * Math.cos((a - Math.PI) * 1.4) + 0.25 * Math.sin(a * 2 + 0.6);
  const fold = out * (0.0075 * bump((swag - 3.05) / 0.42) - 0.006 * bump((swag - 3.75) / 0.36) + 0.0065 * bump((swag - 4.5) / 0.45) - 0.004 * bump((swag - 5.2) / 0.4) + 0.004 * noise(u * 9, w * 0.9)) + 0.0022 * noise(u * 26, w * 0.6 + 4) * smooth(9, 6, w);
  r += fold; y += 0.004 * Math.sin(a * 5 + 1) * smooth(4, 6, w) * smooth(9.5, 8, w) - dip * bump(turnTo(a, Math.PI) / 0.2) * smooth(4, 6, w) * smooth(10, 8, w);
  o.x = Math.sin(a) * r * (1 + 0.1 * back); o.y = y; o.z = -0.02 + Math.cos(a) * r;
  // In front and over the shoulders it lies on the coat, ever thinner towards the throat, where it is sewn into the seam of the collar.
  const thin = smooth(0, 0.16, Math.min(u, 1 - u)); if (w < RIM + 1) { const lift = w < 1 ? -0.012 + 0.014 * w : 0.002 + (0.004 + 0.028 * thin) * Math.sin((Math.PI * (w - 1)) / (RIM + 1)); const far = coat(o.x, o.y, o.z); const close = smooth(150, 95, off) * (w < 1 ? 1 : 1 - thin) + (w < 1 ? 1 - smooth(95, 150, off) : 0); if (far < lift || close > 0) lay(coat, o, far < lift ? lift : lerp(far, lift, Math.min(1, close)), 3); }
  const shut = smooth(0.06, 0, Math.min(u, 1 - u)); if (shut > 0) { const p = lay(coat, { x: Math.sin(a) * 0.098, y: 1.43, z: -0.02 + Math.cos(a) * 0.098 }, -0.006); o.x += (p.x - o.x) * shut; o.y += (p.y - o.y) * shut; o.z += (p.z - o.z) * shut; }
  o.fold = fold; o.ao = w > RIM ? 0.75 - 0.5 * smooth(RIM, 10, w) : (0.45 + 0.55 * smooth(0, 2.2, w)) * hollow(fold * 1.4); o.u = 0.5 + u * 0.5; o.v = w > RIM ? 0.02 : 0.03 + ((RIM - w) / RIM) * 0.6; return w > RIM + 0.4;
}

const upper = (w, x, y, z) => weighTrunk(w, x, y, z, LOOSE);
// A folded hood lies on the shoulders and keeps out of the way of the sleeves.
export const onCoat = (w, x, y, z) => weighTrunk(w, Math.max(-0.1, Math.min(0.1, x)), Math.min(1.44, y), z, LOOSE);
const onHead = (w, x, y, z) => { const k = smooth(1.49, 1.6, y); weighTrunk(w, x, Math.min(y, 1.47), z, 0); return w.keep(1 - k).add(NECK, k * (1 - smooth(1.55, 1.63, y))).add(HEAD, k * smooth(1.55, 1.63, y)); };

// L: which layer of cloth is which; G: the optional parts.
export function raincoat(s, L, G) {
  const sunk = (x, z) => 1.44 + 0.07 * smooth(0.084, 0.096, Math.hypot(x, z + 0.018)); // how high the coat may come round the neck
  const coat = { group: 0, option: 0, slot: 2, layer: L.coat, over: 1 }; const arms = { ...coat, layer: L.sleeve, over: false };
  s.add(112, 88, (u, v, o) => {
    trunkPoint(COAT, u, v, o, coatFold, { low: HEMLINE, split: SPLIT, cells: [1 / 112, 1 / 88] }); const over = o.y - sunk(o.x, o.z); if (over > 0) { o.y -= over; o.ao *= 1 - 0.7 * smooth(0, 0.02, over); } // inside the collar it stays out of sight
    const arm = COAT.arm(o.x, o.y, o.z); o.ao *= (1 - 0.4 * Math.exp(-Math.max(0, arm) / 0.03) * smooth(1.42, 1.34, o.y)) * (0.75 + 0.25 * smooth(0.02, 0.12, v)) * hollow(o.fold);
  }, upper, coat, { flip: true });
  const cap = 0.046; const N = 56;
  s.add(36, N, (u, v, o) => {
    const q = sleevePoint(COAT, u, Math.round(v * N), N, o, sleeveFold, CUFF); o.u = u * 0.5; o.v = (q + cap) / (CUFF + cap); const t = COAT.trunk(o.x, o.y, o.z); o.ao *= (1 - 0.4 * Math.exp(-Math.max(0, t) / 0.03) * smooth(1.42, 1.34, o.y)) * hollow(o.fold * 1.2);
  }, weighSleeve, arms, { mirror: true, flip: true });

  // Collar: stands on the coat round the neck, one side over the other at the throat; inside the raised hood it lies lower and closer.
  const seat = heightOf(COAT.trunk);
  for (const up of [1, 0]) s.add(64, 14, (u, v, o) => {
    const a = u * TAU; const inside = v > 0.6; const h = inside ? 1 - (v - 0.6) / 0.4 : v / 0.6; const lap = smooth(0.3, 0.22, Math.abs(turnTo(a, 0.06))); const front = smooth(1.5, 0, Math.abs(turnTo(a, 0)));
    const r = v > 0.95 ? 0.028 : 0.09 - up * 0.019 + 0.005 * h + 0.006 * front * h * h + (inside ? -0.006 : 0.0035 * lap) + (0.0022 * Math.sin(a * 5 + 1) + 0.0016 * Math.sin(a * 11)) * (1 - front * 0.6);
    o.x = Math.sin(a) * r * 0.98; o.z = -0.016 + Math.cos(a) * r * 0.97 + 0.005 * h * Math.cos(a); const base = 1.462 - up * 0.022 - 0.012 * Math.cos(a); const foot = inside ? base : Math.min(base, seat(Math.sin(a) * 0.09, -0.016 + Math.cos(a) * 0.088) - 0.035); o.y = foot + (1.512 - up * 0.036 - 0.013 * front - foot) * h; if (inside) o.y -= 0.03 * (1 - h) ** 2;
    o.ao = (inside ? 0.12 + 0.6 * h : 0.8 + 0.2 * h) * (1 - up * 0.25); o.v = 0.046 - 0.04 * h;
  }, onHead, { ...coat, over: false, group: G.hat, option: 2 - up }, { steps: [1, 0, 2 - up * 2] });

  const hood = { group: G.hat, option: 1, slot: 2, layer: L.sleeve };
  // The first rows fold inwards behind the rim.
  s.add(64, 52, (u, v, o) => { const w = (v * 52 - 4) / 48; hoodPoint(u, Math.abs(w) * (w < 0 ? 0.4 : 1), o, { inside: w < 0 ? 0.008 * Math.min(1, -w * 24) : 0, seat: (x, z) => Math.min(seat(x, z), sunk(x, z)) }); o.u = 0.5 + u * 0.5; o.v = Math.max(0, w); o.ao = 0.62 + 0.38 * smooth(1.45, 1.56, o.y); }, onHead, hood, { closed: false, flip: true });
  s.add(80, 44, (u, v, o) => { if (foldedHood(u, v, o, COAT.both)) { o.slot = 12; o.layer = L.plain; } }, onCoat, { ...hood, option: 2 }, { closed: false, steps: [1, 2, 4] });
  // Two cords with toggles at the throat.
  for (const q of [1, -1]) {
    const line = curve([[0, q * 0.03, 1.49, 0.068], [0.3, q * 0.036, 1.475, 0.092], [0.65, q * 0.04, 1.44, 0.105], [1, q * 0.043, 1.395, 0.119]]);
    tube(s, 6, 8, (v) => [line(v, 1), line(v, 2), line(v, 3)], () => 0.0026, weighOne(CHEST), { group: 0, option: 0, slot: 3, layer: L.plain }, { steps: [1, 0, 0] });
    tube(s, 8, 4, (v) => { const t = 0.86 + v * 0.14; return [line(t, 1), line(t, 2), line(t, 3)]; }, (v) => 0.0062 * Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 4)), weighOne(CHEST), { group: 0, option: 0, slot: 7, layer: L.plain }, { steps: [1, 0, 0] });
  }
  braid(s, L); boots(s, L);
  // Dark trousers, tucked into the boots.
  const legs = trousers({ rows: [[1.05, 0.12, 0.06, 0.06], [0.95, 0.12, 0.06, 0.07], [0.85, 0.13, 0.065, 0.075], [0.76, 0.135, 0.065, 0.07]], leg: [[1.05, 0.07, -0.01, 0.05], [0.85, 0.088, -0.006, 0.05], [0.68, 0.091, -0.002, 0.052], [0.56, 0.093, 0.002, 0.064], [0.5, 0.093, 0.002, 0.068], [0.41, 0.093, -0.01, 0.068], [0.36, 0.093, -0.016, 0.059], [0.28, 0.093, -0.02, 0.052]] });
  s.add(24, 28, (u, v, o) => { legs(u, 0.9 - v * 0.62, o, (a, y) => 0.004 * bump((y - 0.44 - 0.015 * Math.sin(a)) / 0.018) + 0.004 * bump((y - 0.39 + 0.012 * Math.sin(a + 1)) / 0.014) + 0.003 * noise(a, y * 12, 6)); o.u = u; o.ao = 0.25 + 0.75 * smooth(0.55, 0.38, o.y); }, weighLeg, { group: 0, option: 0, slot: 4, layer: L.trousers }, { mirror: true, flip: true });
}

// Three strands over and under each other.
function braid(s, L) {
  const top = BRAID_Y[0] + 0.03; const long = top - BRAID_Y[PLAITS] + 0.02; const turns = 6.2; const w = (o, x, y) => { let k = (BRAID_Y[0] - y) / 0.1; k = Math.max(0, Math.min(PLAITS - 0.001, k)); const i = Math.floor(k); const f = smooth(0.7, 1, k - i); return o.clear().add(BRAID + i, 1 - f).add(BRAID + Math.min(PLAITS - 1, i + 1), f); };
  for (let k = 0; k < 3; k++) {
    const phase = (k / 3) * TAU; const at = (v) => { const t = v * turns * TAU + phase; const thin = 1 - 0.34 * v; return [0.0155 * thin * Math.sin(t), top - v * long, -0.12 + 0.0085 * thin * Math.sin(t * 2)]; };
    tube(s, 10, 96, at, (v, a) => (0.0125 - 0.0035 * v) * (1 + 0.12 * Math.cos(a * 2)) * smooth(-0.05, 0.05, v) * smooth(1.004, 0.985, v), w, { group: 0, option: 0, slot: 1, layer: L.hair }, { steps: [1, 2, 0], dress: (u, v, o) => { o.u = 2 + u * 0.5; o.v = 1 + v * 5; o.ao = 0.55 + 0.45 * smooth(0.004, 0.017, Math.hypot(o.x, o.z + 0.12)); } });
  }
  const end = BRAID_Y[PLAITS] - 0.02;
  tube(s, 12, 4, (v) => [0, end + 0.012 - v * 0.022, -0.12], (v) => 0.0145 + 0.003 * Math.sin(v * Math.PI), w, { group: 0, option: 0, slot: 7, layer: L.plain }, { steps: [1, 2, 0] });
  tube(s, 12, 8, (v) => [0.004 * v, end - 0.006 - v * 0.065, -0.12 - 0.006 * v], (v, a) => (0.011 + 0.006 * Math.sin(v * 2.6)) * (1 - v ** 4) * (1 + 0.14 * Math.sin(a * 5 + 1)), w, { group: 0, option: 0, slot: 1, layer: L.hair }, { steps: [1, 2, 0], dress: (u, v, o) => { o.u = 2 + u * 0.5; o.v = 0.35 * (1 - v); } });
  // One plain rope for far away.
  tube(s, 16, 16, (v) => [0, top - v * (long + 0.05), -0.12], (v) => 0.021 * (1 - 0.4 * v) * smooth(1.02, 0.9, v), w, { group: 0, option: 0, slot: 1, layer: L.hair }, { steps: [0, 0, 4], dress: (u, v, o) => { o.u = 2 + u; o.v = 1 + v; } });
}

function boots(s, L) {
  const f = new Field().cone(0, 0.38, -0.018, 0.0655, 0, 0.27, -0.024, 0.063, 0.01).cone(0, 0.27, -0.024, 0.063, 0, 0.12, -0.022, 0.052, 0.03).ball(0, 0.052, -0.046, 0.0375, 0.046, 0.046, 0.03).cone(0, 0.09, -0.005, 0.044, 0.002, 0.05, 0.09, 0.041, 0.04).ball(0.004, 0.036, 0.118, 0.0465, 0.034, 0.062, 0.04).ball(-0.004, 0.03, 0.13, 0.039, 0.03, 0.055, 0.03).ball(0, 0.036, 0.03, 0.037, 0.032, 0.085, 0.025);
  const o0 = 0.093; const rubber = { group: 0, option: 0, slot: 5, layer: L.boots }; const at = (x, y, z) => f.at(x, y, z);
  const weigh = (w, x, y, z) => (y > 0.1 ? weighLeg(w, x, y, z) : w.clear().hinge(FOOT + (x < 0 ? LEGS : 0), FOOT + (x < 0 ? LEGS : 0), TOE + (x < 0 ? LEGS : 0), (z - 0.06) / 0.09));
  s.add(24, 44, (u, v, o) => {
    shoePoint(at, u, v, o, { top: 0.345, bend: [0.12, 0.042], r: 0.066 }); const a = u * TAU; const front = 0.5 + 0.5 * Math.cos(a);
    // Rubber creases over the instep, a band round the top and a cap over the toes.
    const k = 0.0035 * (bump((o.y - 0.128) / 0.009) - bump((o.y - 0.111) / 0.007) + 0.8 * bump((o.y - 0.156) / 0.01)) * front * smooth(0.05, 0.02, o.z) + 0.003 * smooth(0.028, 0.024, Math.abs(o.y - 0.335)) + 0.002 * smooth(0.088, 0.094, o.z);
    const l = Math.hypot(o.x, o.z + 0.02) || 1; if (o.y > 0.09) { o.x += (o.x / l) * k; o.z += ((o.z + 0.02) / l) * k; } else o.y += k; o.x += o0; o.ao = 0.7 + 0.3 * smooth(0.02, 0.07, o.y);
  }, weigh, rubber, { mirror: true, flip: true });
  s.add(24, 4, (u, v, o) => { const a = u * TAU; const r = v < 0.3 ? 0.0655 : 0.061; o.x = o0 + Math.sin(a) * r; o.z = -0.02 + Math.cos(a) * r; o.y = 0.345 - Math.max(0, v - 0.3) * 0.05; o.ao = 0.6 - 0.5 * v; }, weigh, rubber, { mirror: true });
  s.add(32, 10, (u, v, o) => { solePoint(at, u, v, o, { high: 0.022, rim: 0.0035 }); o.x += o0; o.ao = v < 0.35 ? 0.4 : 0.9; }, weigh, { ...rubber, slot: 6, layer: L.plain }, { mirror: true, steps: [1, 2, 2] });
}

// What is sewn, printed and pressed into the cloth.
export function coatMaps() {
  const n = 1024; const body = new Relief(n); const b = body.part(0, 1, ROUND, LONG); const X = mapX; const Y = mapY; const hem = Y(HEMLINE);
  b.crumple(1.6, 0.14, 0.2, 1).crumple(0.6, 0.05, 0.07, 2);
  b.creases(46, 0, Y(0.98), ROUND, Y(0.5), { turn: Math.PI / 2, play: 0.35, long: [0.14, 0.4], wide: [0.007, 0.015], high: [1.2, 3], seed: 3 }).creases(34, 0, Y(1.13), ROUND, Y(0.95), { play: 0.4, long: [0.07, 0.2], wide: [0.005, 0.01], high: [1, 2.6], seed: 5 });
  for (const [x0, x1, t] of [[95, 175, 0.95], [185, 265, -0.95], [20, 85, -1.05], [275, 340, 1.05]]) b.creases(11, X(x0), Y(1.36), X(x1), Y(1.08), { turn: t, play: 0.35, long: [0.09, 0.24], wide: [0.006, 0.012], high: [1.2, 2.8], seed: x0 });
  // Yoke: the upper half of the back lies over the lower half, so rain runs off and air gets in.
  b.each(X(96), 0, X(264), Y(1.24), (x, y) => { const edge = Y(1.262) + 0.012 * Math.cos(((x - X(180)) / X(84)) * 1.5); return 2.6 * smooth(edge + 0.0018, edge - 0.0018, y) * smooth(X(96), X(97), x) * smooth(X(264), X(263), x); });
  const yoke = []; for (let d = 97; d <= 263; d += 6) yoke.push([X(d), Y(1.262) + 0.012 * Math.cos(((X(d) - X(180)) / X(84)) * 1.5) - 0.007]); b.stitches(yoke).stitches(yoke.map(([x, y]) => [x, y - 0.007]));
  // Seams down the sides and the back, and a slit behind the knees.
  b.seam([[X(180), Y(1.24)], [X(180), Y(0.74)]], { rows: [0.006] });
  for (const d of [90, 270]) b.seam([[X(d), Y(1.24)], [X(d), hem]], { rows: [0.006] });
  b.each(X(180) - 0.004, Y(0.74), X(180) + 0.05, hem, (x) => 2.4 * smooth(X(180) - 0.0015, X(180) + 0.0015, x) * smooth(X(180) + 0.05, X(180) + 0.02, x)); b.stitches([[X(180) + 0.028, Y(0.75)], [X(180) + 0.028, hem]]).stitches([[X(180) - 0.004, Y(0.752)], [X(180) + 0.028, Y(0.738)]]);
  b.stitches([[0, hem - 0.026], [ROUND, hem - 0.026]]).each(0, hem - 0.026, ROUND, hem, () => 0.5);
  // Storm flap with studs over the zip.
  b.flap(-0.036, Y(1.52), 0.036, hem + 0.05, { r: 0.004, lift: 2.8, sewn: 0.006 }); for (let k = 0; k < 7; k++) b.stud(-0.014, Y(1.2 - k * 0.108), 0.0068, 1.7, 255); b.stitches([[0, 0.0125], [ROUND, 0.0125]]);
  // Pockets with their own flaps.
  for (const c of [52, 308]) { const x = X(c); b.flap(x - 0.088, Y(0.905), x + 0.088, Y(0.7), { r: 0.018, lift: 2 }).flap(x - 0.094, Y(0.925), x + 0.094, Y(0.862), { r: 0.012, lift: 2.6 }); for (const q of [-0.06, 0.06]) b.stud(x + q, Y(0.88), 0.0062, 1.7, 255); }
  // The strip that lights up in headlamps.
  strip(b, 0, Y(0.628), ROUND, Y(0.58));

  const other = new Relief(n); const a = other.part(0, 0.5, 0.42, CUFF + 0.046); const S = (q) => q + 0.046;
  a.crumple(1.2, 0.1, 0.09, 3).crumple(0.45, 0.035, 0.03, 4).creases(16, 0, S(0.02), 0.42, S(0.2), { turn: 1.2, play: 0.5, long: [0.06, 0.16], high: [0.8, 1.9], seed: 7 }).creases(20, 0, S(0.2), 0.42, S(0.36), { play: 0.45, long: [0.06, 0.15], high: [1, 2.2], seed: 8 }).creases(12, 0, S(0.42), 0.42, S(0.5), { play: 0.35, long: [0.06, 0.14], high: [1, 2.2], seed: 9 }).seam([[0.23, S(0.02)], [0.23, S(CUFF)]]).stitches([[0, S(CUFF) - 0.024], [0.42, S(CUFF) - 0.024]]);
  strip(a, 0, S(0.375), 0.42, S(0.42)); a.flap(0.13, S(0.497), 0.25, S(0.529), { r: 0.014, lift: 2.4 }).stud(0.152, S(0.513), 0.006, 1.7, 255);
  const h = other.part(0.5, 1, 0.8, 0.46); h.crumple(1.2, 0.12, 0.1, 5).crumple(0.4, 0.04, 0.04, 6).creases(10, 0, 0.385, 0.8, 0.45, { play: 0.35, long: [0.08, 0.2], high: [1, 2.2], seed: 11 }).creases(14, 0, 0.03, 0.8, 0.3, { turn: 1.5, play: 0.8, long: [0.05, 0.12], high: [0.7, 1.5], seed: 12 }).stitches([[0, 0.021], [0.8, 0.021]]).each(0, 0, 0.8, 0.021, () => 0.7).stitches([[0, 0.012], [0.8, 0.012]], 0.25);
  // The middle strip of the hood keeps its width all the way from the rim to the nape.
  for (const q of [1, -1]) { const line = []; for (let v = 0; v <= 0.86; v += 0.04) { const o = {}; let lo = 0; let hi = 0.5; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; hoodPoint(m, v, o); if (o.x > 0.044) lo = m; else hi = m; } line.push([(q > 0 ? lo : 1 - lo) * 0.8, v * 0.46]); } h.seam(line, { rows: [0.006], deep: 1.2 }); }
  return [body, other];
}
function strip(p, x0, y0, x1, y1) { p.each(x0, y0 - 0.004, x1, y1 + 0.004, (x, y, k) => { const d = Math.min(y - y0, y1 - y); if (d > 0) p.map.ink[k] = 255; return 0.7 * smooth(-0.001, 0.001, d) + (d > 0 ? 0.12 * (Math.sin(x * 1500) * Math.sin(y * 1500)) : 0); }).stitches([[x0, y0 + 0.004], [x1, y0 + 0.004]]).stitches([[x0, y1 - 0.004], [x1, y1 - 0.004]]); }
