// Dutch bicycles, built round the places where the rider sits, steers and pedals (see seats.js).
import * as THREE from 'three';
import { Skin, steps } from './carskin.js';
import { K } from './paint.js';
import { CHROME, PAINT, PLASTIC, STEEL, facing, sticker } from './fittings.js';
import { BIKES, pedal } from './seats.js';

const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); const TYRE = { color: 0x17181a, rough: 0.85, kind: K.RIM }; const RIM = { color: 0xbfc4c7, rough: 0.25, metal: 0.9, kind: K.RIM };
const LEATHER = { color: 0x4a2c17, rough: 0.55 }; const WOOD = { color: 0x9a6b3c, rough: 0.6 }; const BLACK = { color: 0x131416, rough: 0.35 };
// A smooth line through a few points.
const bend = (p, n) => { const v = new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), false, 'centripetal').getPoints((p.length - 1) * n); return v.map((q) => [q.x, q.y, q.z]); };

// One bicycle wheel at z. pivot: the axis it steers round, or null.
function wheel(skin, z, r, pivot, lod) {
  const from = skin.size; const seg = [40, 24, 14][lod]; const w = 0.021;
  skin.place(M(0, r, z), () => {
    const tyre = [[0, 1], [1, 0.72], [0.75, 0.15], [0, 0], [-0.75, 0.15], [-1, 0.72], [0, 1]]; if (lod < 2) skin.turn(tyre.map(([x, k]) => [x * w, r - k * 0.038]), TYRE, seg); else skin.turn([[w, r - 0.03], [0, r], [-w, r - 0.03]], TYRE, seg);
    if (lod < 2) { skin.turn([[-0.012, r - 0.052], [0.012, r - 0.052], [0.015, r - 0.034], [0, r - 0.03], [-0.015, r - 0.034], [-0.012, r - 0.052]], RIM, seg); skin.turn([[0.055, 0.001], [0.055, 0.012], [0.032, 0.012], [0.03, 0.026], [-0.03, 0.026], [-0.032, 0.012], [-0.055, 0.012], [-0.055, 0.001]], RIM, 10); }
    const n = lod ? 14 : 28; if (lod < 2) for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const b = a + (k % 4 < 2 ? 0.75 : -0.75); const x = k % 2 ? 0.026 : -0.026; skin.tube([[x, Math.cos(b) * 0.022, Math.sin(b) * 0.022], [0, Math.cos(a) * (r - 0.05), Math.sin(a) * (r - 0.05)]], lod ? 0.0019 : 0.0013, RIM, 3, true); }
  });
  skin.tag(from, pivot ?? z, pivot === null ? -r : r, pivot === null ? 0 : (z - pivot) * 2);
}
// A band of steel over a wheel, from angle a to b (0: top, positive: forward).
function guard(skin, z, y, r, a, b, o, lod, w = 0.031) { const at = (u, v) => [w * Math.sin(v), y + Math.cos(u) * (r + 0.012 * Math.cos(v)), z + Math.sin(u) * (r + 0.012 * Math.cos(v))]; skin.sheet((u, v) => at(b + a - u, v), steps(a, b, lod ? 8 : 22), steps(-1.35, 1.35, lod ? 2 : 6), o); skin.sheet((u, v) => at(u, v), steps(a, b, lod ? 8 : 22), steps(-1.35, 1.35, lod ? 2 : 4), { ...o, ao: 0.5 }); }

export function bike(type, lod) {
  const solid = new Skin(); const b = BIKES[type]; const near = !lod; const cargo = type === 'bakfiets'; const [cy, cz] = [b.crank[1], b.crank[2]]; const R = 0.345; const fz = cargo ? 1.0 : 0.55; const fr = cargo ? 0.25 : R; const seg = [10, 6, 4][lod];
  const arc = (p, n = 6) => bend(p, lod > 1 ? 2 : lod ? Math.min(n, 4) : n); const tube = (p, r, o = PAINT) => solid.tube(p, r, o, r < 0.011 ? Math.max(4, seg - 3) : seg); const fork = (fn) => { const from = solid.size; fn(); solid.tag(from, b.axis, 1); }; const steer = (o) => ({ ...o, kind: K.FORK });
  wheel(solid, -0.55, R, null, lod); wheel(solid, fz, fr, cargo ? fz : b.axis, lod);
  const [sx, sy, sz] = b.saddle; const pair = (fn) => { const a = solid.size; const c = solid.i.length; fn(); solid.mirror(a, c); };
  // Frame: seat tube, down tube, stays, and the low swinging top tubes of a town bicycle.
  const head = [[0, 0.98, b.axis - 0.03], [0, 0.72, b.axis + 0.05]];
  tube([[0, cy, cz], [0, 0.86, sz + 0.075]], 0.016); tube([[0, 0.86, sz + 0.075], [0, sy - 0.05, sz + 0.02]], 0.0125, CHROME); tube(head, 0.021);
  if (cargo) { tube(arc([[0, 0.74, b.axis + 0.04], [0, 0.46, b.axis + 0.04], [0, 0.4, 0.5], [0, 0.42, 0.95]]), 0.024); tube([[0, cy, cz], [0, 0.44, b.axis + 0.05]], 0.022); tube(arc([[0, 0.78, b.axis + 0.03], [0, 0.6, 0.06], [0, 0.72, sz + 0.1]]), 0.018); }
  else { tube(arc([[0, 0.78, b.axis + 0.035], [0, 0.5, 0.2], [0, cy, cz + 0.01]]), 0.019); tube(arc([[0, 0.88, b.axis], [0, 0.64, 0.16], [0, 0.62, -0.05], [0, 0.72, sz + 0.12]]), 0.013); }
  pair(() => { tube([[0.035, cy, cz - 0.03], [0.062, R, -0.55]], 0.0095); tube([[0.02, 0.8, sz + 0.05], [0.062, R, -0.55]], 0.0085); });
  // Fork, stem and handlebar turn with the front wheel.
  const [gx, gy, gz] = b.grip; const bar = (k, r, o) => tube(arc([[0, gy - 0.01, b.axis - 0.02], [k * 0.12, gy + 0.045, b.axis + 0.035], [k * 0.24, gy + 0.03, b.axis - 0.05], [k * gx, gy, gz], [k * (gx + 0.012), gy - 0.012, gz - 0.06]], near ? 5 : 2), r, o);
  fork(() => {
    tube([[0, 0.96, b.axis - 0.03], [0, gy + 0.005, b.axis - 0.025]], 0.012, steer(CHROME)); bar(1, 0.0105, steer(CHROME)); bar(-1, 0.0105, steer(CHROME));
    for (const k of [1, -1]) solid.tube([[k * (gx - 0.003), gy + 0.003, gz + 0.045], [k * (gx + 0.014), gy - 0.014, gz - 0.072]], 0.0165, steer({ color: 0x1d1612, rough: 0.8 }), seg);
    if (!cargo) { for (const k of [1, -1]) tube(arc([[k * 0.03, 0.735, b.axis + 0.045], [k * 0.05, 0.6, b.axis + 0.075], [k * 0.052, R, fz]]), 0.0115, steer({ color: 0x1b1d1f, rough: 0.35 })); solid.box(0, 0.735, b.axis + 0.05, 0.085, 0.03, 0.045, 0.01, steer({ color: 0x1b1d1f, rough: 0.35 })); }
    if (near) { solid.pillow(0.13, gy + 0.075, b.axis + 0.03, 0.055, 0.05, 0.055, steer(CHROME), { e: 0.8, fine: 0.7 }); for (const k of [1, -1]) tube([[k * 0.2, gy + 0.03, b.axis - 0.0], [k * 0.235, gy + 0.005, gz + 0.09], [k * 0.26, gy - 0.012, gz + 0.0]], 0.0045, steer(STEEL)); }
  });
  // Front lamp on the head tube, dynamo look; rear lamp on the mudguard.
  const fine = lod > 1 ? 0.4 : 0.8; if (cargo) { solid.pillow(0, 0.68, 1.17, 0.07, 0.07, 0.07, BLACK, { e: 0.8, fine }); solid.pillow(0, 0.68, 1.195, 0.055, 0.055, 0.04, { color: 0xfff1dc, rough: 0.1, kind: K.HEAD }, { e: 0.9, fine }); } else { tube([[0, 0.86, b.axis + 0.02], [0, 0.89, b.axis + 0.09]], 0.007, STEEL); solid.pillow(0, 0.9, b.axis + 0.115, 0.075, 0.075, 0.08, CHROME, { e: 0.85, fine }); solid.pillow(0, 0.9, b.axis + 0.145, 0.06, 0.06, 0.035, { color: 0xfff1dc, rough: 0.1, kind: K.HEAD }, { e: 0.95, fine }); }
  solid.box(0, 0.6, -0.835, 0.045, 0.06, 0.035, 0.012, { color: 0xd8180c, rough: 0.2, kind: K.TAIL }); solid.box(0, 0.52, -0.862, 0.05, 0.05, 0.012, 0.005, { color: 0x9a1510, rough: 0.25 });
  // Mudguards, the closed chain case, carrier with straps, coat guard, stand.
  guard(solid, -0.55, R, R + 0.028, -2.0, 0.75, PAINT, lod); if (near) solid.quad([-0.022, 0.24, -0.905], [0.022, 0.24, -0.905], [0.022, 0.36, -0.925], [-0.022, 0.36, -0.925], { color: 0xe8e8e2, rough: 0.5 });
  if (cargo) guard(solid, fz, fr, fr + 0.022, -1.5, 0.9, PLASTIC, lod);
  { const c = [-0.052, 0.352, -0.27]; solid.pillow(...c, 0.045, 0.2, 0.26, BLACK, { e: 0.5, fine: lod ? 0.4 : 1 }); solid.pillow(-0.052, cy, cz, 0.05, 0.25, 0.25, BLACK, { e: 0.9, fine: lod ? 0.6 : 1.2 }); solid.pillow(-0.052, R, -0.5, 0.045, 0.15, 0.3, BLACK, { e: 0.75, fine: lod ? 0.4 : 1 }); solid.box(-0.052, 0.352, -0.27, 0.042, 0.17, 0.42, 0.018, BLACK); }
  if (lod < 2) { pair(() => { tube(arc([[0.062, 0.745, -0.31], [0.066, 0.75, -0.5], [0.062, 0.745, -0.83], [0, 0.745, -0.86]], 4), 0.006, BLACK); tube([[0.064, 0.745, -0.62], [0.066, R + 0.01, -0.56]], 0.005, BLACK); }); for (const z of [-0.45, -0.6, -0.75]) tube([[-0.064, 0.745, z], [0.064, 0.745, z]], 0.0045, BLACK); }
  if (near) { pair(() => { const o = { color: 0x0c0d0e, rough: 0.4 }; const at = (a, r) => [0.05, R + Math.cos(a) * r, -0.55 + Math.sin(a) * r]; for (let k = 0; k < 8; k++) { const [a, c] = [-0.2 + k * 0.13, -0.07 + k * 0.13]; const q = [at(a, 0.13), at(c, 0.13), at(c, R + 0.02), at(a, R + 0.02)]; solid.quad(...q, o); solid.quad(...q.slice().reverse(), { ...o, ao: 0.6 }); } }); const from = solid.size; pair(() => tube([[0.05, 0.33, -0.46], [0.15, 0.025, -0.42]], 0.008, { ...STEEL, kind: K.STAND })); solid.tag(from, -0.46, 0.33); }
  // Saddle on springs.
  solid.pillow(0, sy - 0.032, sz - 0.05, 0.2, 0.065, 0.17, LEATHER, { e: 0.75, pitch: -0.06, fine: [1, 0.6, 0.4][lod] }); solid.pillow(0, sy - 0.03, sz + 0.05, 0.075, 0.05, 0.22, LEATHER, { e: 0.85, pitch: 0.05, fine: [1, 0.6, 0.4][lod] }); if (near) pair(() => { for (const k of [0, 1, 2, 3]) solid.pillow(0.055, sy - 0.066 - k * 0.012, sz - 0.085, 0.034, 0.009, 0.034, CHROME, { e: 1, fine: 0.6 }); tube([[0.055, sy - 0.11, sz - 0.085], [0.012, sy - 0.1, sz + 0.02], [0.02, sy - 0.06, sz + 0.11]], 0.0045, CHROME); });
  // Cranks and pedals. They stand as they do before the wheels have turned.
  { const from = solid.size; for (const k of [1, -1]) { const p = pedal(type, 0, k); solid.tube([[k * 0.062, cy, cz], [k * 0.075, p[1], p[2]]], 0.0095, { ...CHROME, kind: K.CRANK }, seg); } solid.tube([[-0.065, cy, cz], [0.065, cy, cz]], 0.017, { ...STEEL, kind: K.CRANK }, seg); solid.tag(from, cz, cy); }
  { const from = solid.size; for (const k of [1, -1]) { const p = pedal(type, 0, k); solid.box(p[0], p[1], p[2], 0.095, 0.022, 0.07, 0.006, { color: 0x1a1b1d, rough: 0.85, kind: K.PEDAL }); } solid.tag(from, cz, cy); }
  if (cargo) crate(solid, lod, pair);
  return { solid, lamps: [cargo ? [0, 0.68, 1.24] : [0, 0.9, b.axis + 0.19], [0, 0.6, -0.87]] };
}

// The box of a cargo bicycle: boards with a rim, wider at the top, on a frame over the small wheel.
function crate(solid, lod, pair) {
  const [y0, y1, z0, z1] = [0.545, 0.99, 0.42, 1.2]; const w = (y) => 0.31 + (y - y0) * 0.2; const zf = (y) => z1 - 0.06 + (y - y0) * 0.13; const zb = (y) => z0 + 0.03 - (y - y0) * 0.06; const n = 4; const tone = (k) => ({ ...WOOD, color: [0x9a6b3c, 0xa8773f, 0x8c5f34, 0xa07042][k % 4] }); const t = 0.016;
  for (let k = 0; k < n; k++) {
    const [a, b] = [y0 + ((y1 - y0) * k) / n + 0.003, y0 + ((y1 - y0) * (k + 1)) / n - 0.003]; const o = tone(k); const IN = { ...o, ao: 0.6 };
    pair(() => { solid.quad([w(a), a, zf(a)], [w(a), a, zb(a)], [w(b), b, zb(b)], [w(b), b, zf(b)], o); solid.quad([w(a) - t, a, zb(a)], [w(a) - t, a, zf(a)], [w(b) - t, b, zf(b)], [w(b) - t, b, zb(b)], IN); });
    solid.quad([-w(a), a, zf(a)], [w(a), a, zf(a)], [w(b), b, zf(b)], [-w(b), b, zf(b)], tone(k + 1)); solid.quad([w(a), a, zb(a)], [-w(a), a, zb(a)], [-w(b), b, zb(b)], [w(b), b, zb(b)], tone(k + 2)); solid.quad([w(a), a, zf(a) - t], [-w(a), a, zf(a) - t], [-w(b), b, zf(b) - t], [w(b), b, zf(b) - t], IN); solid.quad([-w(a), a, zb(a) + t], [w(a), a, zb(a) + t], [w(b), b, zb(b) + t], [-w(b), b, zb(b) + t], IN);
  }
  solid.box(0, y0 - 0.008, (z0 + z1) / 2, 0.61, 0.022, z1 - z0 - 0.06, 0.004, tone(2)); const r = 0.013; const top = [[w(y1), y1, zf(y1)], [w(y1), y1, zb(y1)]];
  pair(() => { solid.tube([[0, y1, zf(y1)], ...top, [0, y1, zb(y1)]], r, PAINT, lod ? 4 : 8); solid.tube([[w(y0), y0, zf(y0)], [w(y1), y1, zf(y1)]], r, PAINT, lod ? 4 : 8); solid.tube([[w(y0), y0, zb(y0)], [w(y1), y1, zb(y1)]], r, PAINT, lod ? 4 : 8); if (lod < 2) { solid.tube([[0.16, 0.42, 0.55], [0.26, y0 - 0.02, 0.55]], 0.012, PAINT, 6); const from = solid.size; solid.tube([[0.05, 0.25, 1.0], [0.05, y0 - 0.02, 0.96]], 0.011, { ...PAINT, kind: K.FORK, paint: 0, color: 0x1b1d1f }, 6); solid.tag(from, 1.0, 1); } });
  if (!lod) for (const k of [1, -1]) { const y = 0.768; const ENAMEL = { color: 0x14352a, rough: 0.3 }; solid.place(facing([k * (w(y) + 0.003), y, 0.8], [k, -0.2, 0]), () => { solid.box(0, 0, 0, 0.36, 0.076, 0.006, 0.003, ENAMEL); sticker(solid, 'fietsmerk', 0.33, 0.055, { ...ENAMEL, paint: 0 }, 0.0036); }); } // an enamel plate with the name
}
