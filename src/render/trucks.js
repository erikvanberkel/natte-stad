// The truck and the water cannon: a cab stretched over lines like the cars, and what stands on the frame behind it.
import * as THREE from 'three';
import { Skin, steps } from './carskin.js';
import { lerp } from '../core/util.js';
import { K } from './paint.js';
import { art } from './carart.js';
import { body } from './carbody.js';
import { CHROME, PAINT, PLASTIC, badge, cabin, driver, lightBar, mirrors, plate, sticker, wipers } from './fittings.js';
import { wheel } from './wheels.js';
import { SEATS } from './seats.js';
import { hinge, sides } from './doorway.js';
import { SPECS } from '../sim/vehicle.js';

const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); const OUT = new THREE.Matrix4().makeRotationY(-Math.PI / 2);
const HEAD = { color: 0xfff1dc, rough: 0.12, kind: K.HEAD }; const DAY = { color: 0xf4f6ff, rough: 0.2, kind: K.DAY }; const TAIL = { color: 0xe01a0c, rough: 0.2, kind: K.TAIL }; const AMBER = { color: 0xff8a10, rough: 0.2, kind: K.NIGHT }; const FRAME = { color: 0x141517, rough: 0.8, ao: 0.6 }; const ALU = { color: 0xb4b8bb, rough: 0.38, metal: 0.85 };
const STRIPE = { ...PAINT, kind: K.LIVERY, paint: 0, color: (Math.round(1.02 / 4 * 255) << 16) | (Math.round(1.42 / 4 * 255) << 8) | Math.round(0.62 * 255) }; const RIB = { color: 0xa9aeb1, rough: 0.42, metal: 0.7 }; // blocks of the police and roller shutters

// n: z of the nose, w: half width, axle: z of the front wheels.
const CAB = (n, w, axle) => ({ wipe: 0.72,
  w: w * 2, zF: n - 0.75, zR: n - 1.85, wheel: 0.495, arch: 0.57, arches: [[axle, 0.495, 0.57]], deck: 4, cabover: true, bow: [0, 0, 0], glass: [0.05, 0.01, 0], g: [[0, 0.5, 1, 1.5, 2, 2.5, 3], [0, 0.5, 1, 1.5, 2, 2.5, 3]],
  bulbs: [[0.5, 0.71, 0.07], [0.65, 0.71, 0.06]], drl: [[0.45, 0.635], [0.7, 0.635]], // headlights and light guides, as in cars.js
  lines: [
    [[n - 0.1, , , n - 2.02], [w - 0.07, w - 0.05, w - 0.05], [5, 12], [0.36, 0.38, 0.42, 0.44, 0.5, 0.5, 0.5], [0.04, 0.03, 0.03]],
    [[n - 0.03, , , n - 2.05], [w - 0.03, w - 0.02, w - 0.02], [4.6, 12], [0.5, 0.52, 0.55, 0.56, 0.62, 0.62, 0.62], [0.05, 0.03, 0.03]],
    [[n, , , n - 2.05], [w - 0.006, w - 0.004, w - 0.01], [4.4, 12], [0.86, 0.88, 0.95, 0.98, 1, 1, 1], [0.1, 0.1, 0.05]],
    [[n - 0.02, , , n - 2.05], [w - 0.012, w - 0.012, w - 0.015], [4.2, 12], [1.42, 1.42, 1.46, 1.48, 1.5, 1.5, 1.5], [0.06, 0.04, 0.03]],
    [[n - 0.06, , , n - 2.05], [w - 0.03, w - 0.03, w - 0.03], [4.2, 12], [1.6, 1.6, 1.63, 1.66, 1.68, 1.68, 1.68], [0.03, 0.02, 0.02]],
    [[n - 0.08, , , n - 2.05], [w - 0.04, w - 0.036, w - 0.036], [4.2, 12], [1.65, 1.65, 1.67, 1.7, 1.72, 1.72, 1.72], [0.01, 0.01, 0.01]],
    [[n - 0.36, n - 0.95, , n - 2.04], [w - 0.12, w - 0.11, w - 0.11], [4.2, 12], [2.46, 2.46, 2.46, 2.46, 2.46, 2.46, 2.46], [0.05, 0.04, 0.04]],
    [[n - 0.56, n - 1.1, , n - 1.98], [w - 0.27, w - 0.26, w - 0.26], [3.8, 8], [2.68, 2.68, 2.69, 2.69, 2.69, 2.69, 2.68], [0.14, 0.12, 0.1]],
    [[n - 1, n - 1.2, n - 1.7, n - 1.8], [0, 0, 0], [3, 3], [2.74, 2.74, 2.74, 2.74, 2.74, 2.74, 2.73], [0, 0, 0]],
  ],
  parts: {
    posts: [0.64, 2.5], blind: true, bposts: [[n - 1.0, 0, 0.025]], win: { side: [6.12, 7.75, 0.06, 0.05], screen: [6.1, 7.8, 0.03], spans: [[n - 1.72, 99]] },
    face: {
      lamp: [[[0.4, 0.6], [0.72, 0.62], [0.76, 0.84], [0.44, 0.8]], 0.04], grille: [[[-1, 0.95], [0.46, 0.95], [0.5, 1.4], [-1, 1.4]], 0.05], intake: [[[-1, 0.5], [0.33, 0.5], [0.35, 0.68], [-1, 0.68]], 0.03],
      skirt: [[[-1, 0.1], [4, 0.1], [4, 0.5], [-1, 0.5]], 0.02],
    },
    doors: [[[[n - 0.72, 0.62], [n - 0.68, 1.2], [n - 0.7, 1.66], [n - 1, 2.55], [n - 1.8, 2.55], [n - 1.8, 0.62]], 0.08]], bumper: [[[-1, 0], [0.86, 0], [0.86, 0.9], [-1, 0.9]]],
  },
});
const TRUCKS = {
  truck: { cab: CAB(3.8, 1.2, 2.356), l: 7.6, wheels: { look: 'truck', rim: 0.56, w: 0.27, color: 0xb9bdc0, metal: 0.6 } },
  spuit: { cab: CAB(3.9, 1.25, 2.418), l: 7.8, wheels: { look: 'truck', rim: 0.56, w: 0.28, color: 0x2b2e31, metal: 0.4 } },
};
TRUCKS.spuit.cab.livery = [1.02, 1.42, 0.62]; TRUCKS.spuit.cab.parts.face.grille = [[[-1, 1], [0.46, 1], [0.5, 1.34], [-1, 1.34]], 0.05];

export function truck(type, lod) {
  const t = TRUCKS[type]; const out = { solid: new Skin(), glass: new Skin() }; const { solid } = out; const s = body(out, t.cab, lod); out.hinge = hinge(t.cab, s); const near = !lod; const W = t.cab.w / 2; const nose = t.l / 2; const back = -nose; const S = SEATS[type]; const spuit = type === 'spuit';
  const pair = (fn) => { const a = solid.size; const b = solid.i.length; fn(); solid.mirror(a, b); };
  const box = (x, y, z, w, h, d, o, r = 0.012) => solid.box(x, y, z, w, h, d, r, o);
  const axles = [0.31 * t.l, -0.3 * t.l]; out.lamps = [s.spot(0.5, 0.71, 0.06).elements.slice(12, 15), [W * 0.66 + 0.06, 0.72, back - 0.02], spuit && [0.5, 2.8, s.zF]]; if (lod > 1) driver(solid, S);
  if (lod > 2) { hint(out, s, t, W, back, spuit); return out; }
  axles.forEach((z, i) => { wheel(solid, { x: W - 0.14, z, r: 0.495, steer: !i, ...t.wheels }, lod); if (i && lod < 2) wheel(solid, { x: W - 0.44, z, r: 0.495, ...t.wheels, look: 'fan' }, 2); });
  // Ladder frame, axles, tanks and mudguards.
  pair(() => { box(0.42, 0.8, (nose - 0.4 + back) / 2, 0.09, 0.24, t.l - 0.7, FRAME); box(0.42, 0.957, (nose - 1.95 + back) / 2, 0.07, 0.096, t.l - 2.25, FRAME); if (near) { box(0.5, 0.52, axles[1] + 0.75, 0.05, 0.05, 1.1, FRAME); for (const e of [-0.45, 0.45]) box(0.47, 0.61, axles[1] + 0.75 + e, 0.11, 0.18, 0.05, FRAME); } });
  for (const z of axles) solid.tube([[-W + 0.2, 0.495, z], [W - 0.2, 0.495, z]], 0.075, FRAME, lod ? 5 : 10); box(0, 0.62, nose - 1.2, W * 1.4, 0.5, 1.9, { ...FRAME, ao: 0.3 });
  pair(() => { solid.place(M(W - 0.14, 0.495, axles[1]), () => solid.turn([[0.15, 0.56], [0.15, 0.6], [-0.44, 0.6], [-0.44, 0.56]], { ...PLASTIC, ao: 0.7 }, lod ? 8 : 18, 0.75, 1.25)); box(W - 0.28, 0.36, axles[1] - 0.6, 0.5, 0.46, 0.016, FRAME, 0.004); });
  // The cab: floor, seats, sun visor, mirrors on arms, steps, grab rails, lamps.
  if (lod < 2) cabin(solid, { S, W: W - 0.08, belt: 1.7, floor: 0.98, dash: { y: 1.72, z: nose - 0.22 }, rows: [] }, lod); if (lod < 2) sides(solid, t.cab, s, lod, { u0: 0.8, u1: 2, floor: [W * 0.85, 1.045] }); box(0, 1.02, nose - 1.1, W * 1.7, 0.05, 1.7, FRAME); box(0, 1.75, nose - 1.99, W * 1.8, 1.4, 0.03, { ...FRAME, color: 0x3a3c3e });
  mirrors(solid, W + 0.02, 2.02, nose - 0.5, lod, 1.15, PLASTIC, 2.5); if (lod < 2) { mirrors(solid, W + 0.02, 1.62, nose - 0.5, lod, 0.9, PLASTIC, 1.2); pair(() => solid.tube([[W - 0.14, 2.42, nose - 0.62], [W + 0.12, 2.36, nose - 0.5], [W + 0.13, 1.56, nose - 0.49], [W - 0.03, 1.5, nose - 0.55]], 0.014, PLASTIC, 6)); }
  const visor = (u, v) => { const p = s.at(Math.min(0.62, u), 7.9); return [p[0], p[1] - v * 0.24, p[2] + 0.06 + v * 0.13]; }; if (!spuit) pair(() => { const us = steps(0, 0.62, lod ? 4 : 10); solid.sheet((u, v) => visor(u, 1 - v), us, [0, 1], { color: 0x14181a, rough: 0.15 }); solid.sheet((u, v) => visor(u, v), us, [0, 1], { color: 0x14181a, rough: 0.4 }); });
  if (lod < 2) pair(() => { for (const u of [0.13, 0.42]) { const p = s.at(u, 8.75); solid.pillow(p[0], p[1] + 0.012, p[2], 0.12, 0.035, 0.06, AMBER, { fine: 0.5 }); } solid.tube([[W - 0.03, 1.1, nose - 1.86], [W + 0.03, 1.15, nose - 1.86], [W + 0.03, 1.95, nose - 1.86], [W - 0.07, 2.0, nose - 1.86]], 0.013, CHROME, 6); box(W - 0.06, S.step[1], S.step[0], 0.14, 0.05, 0.3, FRAME); const h = s.spot(s.uz(S.handle[0]), S.handle[1], 0.014).elements; solid.door(() => solid.pillow(h[12], h[13], h[14], 0.03, 0.045, 0.2, PLASTIC, { fine: 0.6 })); });
  const strip = (y0, a, b, d, r, o) => { const p = steps(a, b, 6).map((u) => { const e = s.spot(u, y0, d).elements; return [e[12], e[13], e[14]]; }); solid.tube(a ? p : [...p.slice(1).reverse().map(([x, y, z]) => [-x, y, z]), ...p], r, o, 6); };
  if (lod < 2) {
    for (const [u, y, r] of t.cab.bulbs) pair(() => solid.place(s.spot(u, y, -0.05).multiply(OUT), () => { solid.turn(near ? [[0.03, 0.001], [0.026, r * 0.5], [0.014, r * 0.85], [0, r]] : [[0.03, 0.001], [0, r]], HEAD, near ? 20 : 8); solid.turn(near ? [[0, r], [0.014, r * 1.06], [0.01, r * 1.18], [-0.03, r * 1.25]] : [[0, r], [0.012, r * 1.15], [-0.03, r * 1.25]], CHROME, near ? 20 : 8); }));
    const [, [a, lo], [b, hi]] = t.cab.parts.face.grille[0]; for (let k = 0; k < 5; k++) { const q = (k + 0.5) / 5; strip(lo + (hi - lo) * q, 0, lerp(a, b, q) - 0.004, near ? -0.012 : -0.004, near ? 0.013 : 0.016, PLASTIC); } // slats from side to side of the opening
    const [[a0, y0], [b0]] = t.cab.drl; pair(() => strip(y0, a0, b0, near ? -0.03 : 0.003, 0.008, DAY)); wipers(solid, s, t.cab, lod);
  }
  if (near) solid.place(s.spot(0, 1.5, 0.004), () => badge(solid, spuit ? 'crest' : 'sjouwer', 0.2, near));
  plate(solid, s.spot(0, 0.59, 0.02), false, lod); plate(solid, new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 0.68, back + 0.05), false, lod);
  // Lamps at the back, in a bar that keeps cars from sliding underneath.
  box(0, 0.5, back + 0.12, W * 1.8, 0.12, 0.08, FRAME); box(0, 0.64, back + 0.085, 0.34, 0.2, 0.06, FRAME); pair(() => { box(0.42, 0.62, back + 0.17, 0.07, 0.32, 0.1, FRAME); box(W * 0.66, 0.72, back + 0.08, 0.46, 0.16, 0.07, PLASTIC); box(W * 0.66 + 0.06, 0.72, back + 0.05, 0.28, 0.11, 0.03, TAIL, 0.008); box(W * 0.66 - 0.13, 0.72, back + 0.05, 0.08, 0.11, 0.03, { color: 0xf2f2ea, rough: 0.2, kind: K.BACK }, 0.008); box(W * 0.66, 0.6, back + 0.1, 0.05, 0.16, 0.05, FRAME); });
  if (!spuit) pair(() => { for (const y of [0.56, 0.86]) box(W - 0.05, y, 0.05, 0.03, 0.11, 2.9, ALU, lod > 1 ? 0 : 0.012); if (lod < 2) for (const z of [1.2, 0, -1.2]) box(W - 0.1, 0.78, z, 0.05, 0.5, 0.06, FRAME); });
  if (spuit) tank(out, s, W, back, lod, pair, box); else crate(solid, s, W, back, lod, pair, box);
  return out;
}

// All there is of it from far away: wheels, frame, and the load as a box.
function hint(out, s, t, W, back, spuit) {
  const { solid } = out;
  for (const z of [0.31 * t.l, -0.3 * t.l]) wheel(solid, { x: W - 0.14, z, r: 0.495, ...t.wheels }, 3); solid.box(0, 0.75, (t.l / 2 + back) / 2, W * 1.5, 0.45, t.l - 1.2, 0, { ...FRAME, ao: 0.4 });
  const [y0, y1, z0, z1] = spuit ? [0.98, 2.62, back + 0.08, 1.62] : [1.0, 3.08, back + 0.05, 1.48]; const w = spuit ? W - 0.01 : W; const part = (a, b, o, out = 0) => solid.box(0, (a + b) / 2, (z0 + z1) / 2, (w + out) * 2, b - a, z1 - z0 + out * 2, 0, o); part(y0, y1, { ...PAINT, rough: 0.5 });
  if (spuit) { part(1.55, 2.4, RIB, 0.01); for (const k of [1, -1]) { const q = [[k * (w + 0.01), 1.02, k > 0 ? z1 : z0], [k * (w + 0.01), 1.02, k > 0 ? z0 : z1], [k * (w + 0.01), 1.42, k > 0 ? z0 : z1], [k * (w + 0.01), 1.42, k > 0 ? z1 : z0]]; solid.quad(...q, STRIPE); } lightBar(out, 2.74, s.zF, 1.8, 3); solid.box(0, 2.9, 2.0, 0.4, 0.5, 0.6, 0, FRAME); }
  else { const [a, b, c, d] = art('firm'); for (const k of [1, -1]) solid.sheet((u, v) => [k * (W + 0.01), 1.42 + v * 1.45, (z0 + z1) / 2 + k * (0.5 - u) * 3.6], [0, 1], [0, 1], { ...PAINT, rough: 0.5, kind: K.DECAL }, (u, v) => [a + (c - a) * u, b + (d - b) * v]); solid.box(0, 2.8, 2.45, W * 1.6, 0.5, 1, 0, PAINT); }
  for (const x of [0.67, -0.67]) solid.box(W * x, 0.72, back + 0.05, 0.4, 0.13, 0.04, 0, TAIL);
}

// The box of the truck, with a fairing on the cab in front of it.
function crate(solid, s, W, back, lod, pair, box) {
  const [y0, y1, z0, z1] = [1.0, 3.08, back + 0.05, 1.48]; const near = !lod; const h = y1 - y0; const l = z1 - z0;
  solid.place(M(0.86, 0.72, 0.62).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)), () => solid.turn([[0.55, 0.001], [0.55, 0.25], [0.52, 0.28], [-0.52, 0.28], [-0.55, 0.25], [-0.55, 0.001]], ALU, [24, 10, 8][lod])); if (lod < 2) box(-0.86, 0.7, 0.7, 0.5, 0.5, 0.9, PLASTIC, 0.03);
  const n = 5; const side = { ...PAINT, rough: 0.5 }; const bulge = (u) => 0.012 * (1 - (2 * (u - Math.floor(Math.min(u, n - 1e-6))) - 1) ** 2); // panels are never quite flat, which shows in what they reflect
  for (const k of [1, -1]) { for (let i = 0; i < n; i++) solid.sheet((u, v) => [k * (W - 0.012 + bulge(u) * 4 * v * (1 - v)), y0 + v * h, k > 0 ? z1 - ((i + u) / n) * l : z0 + ((i + u) / n) * l], steps(0, 1, near ? 6 : 2), steps(0, 1, near ? 6 : 2), side); const [a, b, c, d] = art('firm'); solid.sheet((u, v) => [k * (W + 0.003), 1.42 + v * 1.45, z0 + l / 2 + k * (0.5 - u) * 3.6], [0, 1], [0, 1], { ...side, kind: K.DECAL }, (u, v) => [a + (c - a) * u, b + (d - b) * v]); }
  solid.quad([-W, y1, z1], [W, y1, z1], [W, y1, z0], [-W, y1, z0], side, [[9, 9], [9, 9], [9, 9], [9, 9]]); solid.quad([-W, y0, z1], [W, y0, z1], [W, y1, z1], [-W, y1, z1], side, [[9, 9], [9, 9], [9, 9], [9, 9]]); solid.quad([-W, y0, z0], [W, y0, z0], [W, y0, z1], [-W, y0, z1], FRAME);
  for (const x of [0, 1]) solid.sheet((u, v) => [W * (1 - x - u), y0 + v * h, z0 + 0.012 - bulge(u) * 4 * v * (1 - v)], steps(0, 1, near ? 6 : 2), steps(0, 1, near ? 6 : 2), side, (u) => [Math.min(u + x, 2 - u - x) === 0 ? 9 : Math.abs(u + x - 1) * W]);
  if (lod < 2) pair(() => { for (let k = 1; k < n; k++) box(W, (y0 + y1) / 2, z0 + (k * l) / n, 0.009, h - 0.04, 0.007, { color: 0x1a1c1d, rough: 0.8 }, 0.001); }); // joints between the panels
  const r = 0.028; pair(() => { for (const [a, b] of [[[W, y0, z0], [W, y0, z1]], [[W, y1, z0], [W, y1, z1]], [[W, y0, z0], [W, y1, z0]], [[W, y0, z1], [W, y1, z1]], [[0, y0, z0], [W, y0, z0]], [[0, y1, z0], [W, y1, z0]], [[0, y1, z1], [W, y1, z1]]]) solid.tube([a, b], r, ALU, lod ? 4 : 8); });
  if (lod < 2) pair(() => { for (const x of [0.12, 0.62]) { solid.tube([[x, y0 + 0.06, z0 - 0.04], [x, y1 - 0.06, z0 - 0.04]], 0.014, CHROME, 6); box(x + 0.09, y0 + 0.42, z0 - 0.045, 0.2, 0.05, 0.025, CHROME, 0.006); } for (const y of [0.25, 0.75, 1.3, 1.85]) box(W - 0.1, y0 + y, z0 - 0.015, 0.22, 0.06, 0.03, ALU, 0.006); box(W - 0.09, y1 - 0.09, z0 - 0.02, 0.08, 0.05, 0.03, TAIL, 0.006); });
  // The fairing lifts the wind over the box.
  const fair = (u, v) => { const a = u * Math.PI / 2; const e = 0.45; const x = (W - 0.22) * Math.sin(a) ** e; const z = 3.02 - (1 - Math.cos(a) ** e) * 1.0; const k = Math.sin(v * Math.PI / 2); return [x * (1 - 0.08 * k), 2.6 + 0.46 * k, z - (1 - Math.cos(v * Math.PI / 2)) * 0.95 * Math.cos(a) ** 0.5]; };
  pair(() => { solid.sheet(fair, steps(0, 1, lod ? 5 : 14), steps(0, 1, lod ? 4 : 8), PAINT); solid.sheet((u, v) => { const p = fair(1 - u, 1); return u < 0.001 ? [p[0] * v, p[1], 2.05] : [p[0] * v, p[1] + (1 - v) * 0.015, p[2] * v + 2.06 * (1 - v)]; }, steps(0, 1, 5), [0, 1], PAINT); solid.sheet((u, v) => { const p = fair(1, v); return [p[0] * (1 - u), p[1], p[2]]; }, [0, 1], steps(0, 1, 3), { ...PAINT, ao: 0.6 }); });
}

// The water cannon: lockers behind roller shutters, a turret on the roof, bars and wire in front.
function tank(out, s, W, back, lod, pair, box) {
  const { solid } = out; const near = !lod; const [y0, y1, z0, z1] = [0.98, 2.62, back + 0.08, 1.62]; const l = z1 - z0;
  const side = (z, w, a, b, o, uv) => pair(() => solid.quad([W - 0.01, a, z + w / 2], [W - 0.01, a, z - w / 2], [W - 0.01, b, z - w / 2], [W - 0.01, b, z + w / 2], o, uv)); const far = [[9, 9], [9, 9], [9, 9], [9, 9]]; const mid = (z0 + z1) / 2;
  side(mid, l, y0, 1.02, PAINT, far); side(mid, l, 1.02, 1.42, STRIPE); side(mid, l, 1.42, 1.55, PAINT, far); side(mid, l, 2.4, y1, PAINT, far);
  { const n = 4; const w = l / n; for (let k = 0; k <= n; k++) side(z0 + 0.05 + (k * (l - 0.1)) / n, 0.1, 1.55, 2.4, PAINT, far); const rows = near ? 26 : lod === 1 ? 6 : 1; pair(() => solid.sheet((u, v) => [W - 0.05 + (near ? Math.abs(Math.sin(v * rows * Math.PI / 2)) * 0.012 : 0), 1.55 + v * 0.85, z1 - u * l], [0, 1], steps(0, 1, near ? rows * 2 : rows), RIB)); if (lod < 2) pair(() => { for (let k = 0; k < n; k++) solid.tube([[W - 0.02, 1.62, z0 + w * (k + 0.3)], [W - 0.02, 1.62, z0 + w * (k + 0.7)]], 0.014, CHROME, 5); }); }
  solid.quad([-W + 0.01, y1, z1], [W - 0.01, y1, z1], [W - 0.01, y1, z0], [-W + 0.01, y1, z0], PAINT, far); solid.quad([W - 0.01, y0, z0], [-W + 0.01, y0, z0], [-W + 0.01, y1, z0], [W - 0.01, y1, z0], PAINT, far); solid.quad([-W + 0.01, y0, z1], [W - 0.01, y0, z1], [W - 0.01, y1, z1], [-W + 0.01, y1, z1], PAINT, far); solid.quad([-W, y0, z0], [W, y0, z0], [W, y0, z1], [-W, y0, z1], FRAME); box(0, 0.82, mid - 0.2, W * 1.7, 0.4, l - 1.2, { ...FRAME, ao: 0.35 }, 0.03);
  pair(() => { solid.tube([[W - 0.05, y1, z0 + 0.03], [W - 0.05, y1, z1 - 0.03]], 0.035, ALU, lod ? 4 : 8); solid.tube([[W - 0.03, y0, z0 + 0.02], [W - 0.03, y1, z0 + 0.02]], 0.03, ALU, lod ? 4 : 8); if (lod < 2) { box(W - 0.14, 1.9, z0 - 0.01, 0.14, 0.6, 0.03, { color: 0xc9260f, rough: 0.4 }); } });
  solid.place(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.95, z0 - 0.004), () => { sticker(solid, 'wacht', 1.7, 0.22, { rough: 0.4 }, 0.002, 0, 0.36); }); if (near) solid.place(new THREE.Matrix4().makeRotationY(Math.PI).setPosition(0, 1.85, z0 - 0.004), () => badge(solid, 'crest', 0.5));
  { const [a, b, c, d] = art('wacht'); for (const k of [1, -1]) solid.sheet((u, v) => [k * (W - 0.006), 2.42 + v * 0.18, mid + k * (0.5 - u) * 1.44], [0, 1], [0, 1], { ...PAINT, kind: K.DECAL }, (u, v) => [a + (c - a) * u, b + (d - b) * v]); }
  // Turret.
  solid.place(M(0, 0, 1.92).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)), () => solid.turn([[3.0, 0.001], [3.0, 0.2], [2.96, 0.24], [2.78, 0.26], [2.74, 0.36], [2.62, 0.36]], { color: 0x33373a, rough: 0.45, metal: 0.5 }, lod ? 10 : 24)); pair(() => box(0.17, 3.04, 1.95, 0.05, 0.28, 0.3, { color: 0x2a2d30, rough: 0.5 }, 0.02));
  const [tip, high] = SPECS.spuit.jet; solid.place(M(0, high, 0).multiply(OUT), () => solid.turn([[tip, 0.045], [tip, 0.07], [2.5, 0.075], [2.48, 0.055], [2.1, 0.07], [2.06, 0.1], [1.78, 0.1], [1.74, 0.001]], { color: 0xc9cdd0, rough: 0.25, metal: 0.9 }, lod ? 8 : 18)); solid.place(M(0, high, tip - 0.01).multiply(OUT), () => solid.turn([[0, 0.001], [0, 0.046]], FRAME, 10));
  // Blue lights, bull bar and wire over the windscreen.
  const n = s.zF + 0.75; lightBar(out, 2.74, s.zF, 1.8, lod);
  const bar = (p, r, o = { color: 0x1d2022, rough: 0.5, metal: 0.4 }) => solid.tube(p, r, o, lod ? 4 : 8); const f = n + 0.03; if (lod < 2) { bar([[-0.95, 0.62, f - 0.1], [-0.9, 0.72, f], [0.9, 0.72, f], [0.95, 0.62, f - 0.1]], 0.04); bar([[-0.95, 1.18, f - 0.08], [-0.88, 1.12, f], [0.88, 1.12, f], [0.95, 1.18, f - 0.08]], 0.035); for (const x of [-0.6, 0.6]) bar([[x, 0.5, f - 0.05], [x, 0.6, f + 0.01], [x, 1.42, f + 0.01], [x, 1.5, f - 0.05]], 0.035);
    for (const x of steps(-1, 1, near ? 14 : 8)) solid.tube([[x * 1.02, 1.64, n - 0.02 - Math.abs(x) ** 6 * 0.2], [x * 0.98, 2.5, n - 0.25 - Math.abs(x) ** 6 * 0.2]], 0.006, FRAME, 4, true); for (const y of steps(0, 1, near ? 7 : 4)) solid.tube(steps(-1, 1, 10).map((x) => [x * (1.02 - 0.04 * y), 1.64 + y * 0.86, n - 0.02 - y * 0.23 - Math.abs(x) ** 6 * 0.2]), y % 1 ? 0.006 : 0.013, FRAME, 4, true); for (const x of [-1, 1]) solid.tube([[x * 1.02, 1.64, n - 0.22], [x * 0.98, 2.5, n - 0.45]], 0.013, FRAME, 5); }
}
