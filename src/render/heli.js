// The police helicopter. Built two metres higher than it hangs, because blocks of paint are measured up from zero (see LIVERY in paint.js).
import * as THREE from 'three';
import { Patch, Skin, curve, outline, steps } from './carskin.js';
import { K, carMaterial, glassMaterial } from './paint.js';
import { STEEL, crew } from './fittings.js';
import { art } from './carart.js';

const UP = 2; const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
// From nose to tail: z, height of the middle, how far it reaches down, up and to the side.
const RIBS = [[2.6, 1.62, 0.01, 0.01, 0.01], [2.46, 1.64, 0.27, 0.3, 0.33], [2.1, 1.7, 0.5, 0.58, 0.58], [1.5, 1.82, 0.76, 0.84, 0.75], [0.7, 1.92, 0.9, 0.98, 0.81], [-0.4, 1.96, 0.92, 1.02, 0.82], [-1.3, 2.08, 0.82, 0.96, 0.74], [-2, 2.32, 0.52, 0.68, 0.5], [-2.8, 2.5, 0.28, 0.38, 0.29], [-3.8, 2.57, 0.21, 0.25, 0.2], [-5.2, 2.63, 0.17, 0.19, 0.16], [-6, 2.66, 0.14, 0.15, 0.1]];
const PAINT = { kind: K.PAINT, paint: 1, rough: 0.4 }; const GLASS = { color: 0x0d1518, rough: 0.03, ao: 0.45 }; const LINER = { color: 0x2c2f32, rough: 0.9, ao: 0.5 };

function hull(out, lod) {
  const n = RIBS.length - 1; const xs = RIBS.map((_, i) => i / n); const f = [0, 1, 2, 3, 4].map((k) => curve(xs, RIBS.map((r) => r[k]), false));
  const at = (u, v) => { const a = v * Math.PI; const s = Math.sin(a); const c = -Math.cos(a); const e = 0.86; return [f[4](u) * Math.abs(s) ** e, f[1](u) + (c < 0 ? f[2](u) : f[3](u)) * Math.sign(c) * Math.abs(c) ** e, f[0](u)]; };
  const { solid, glass } = out; const p = new Patch(at, [...steps(0, 0.12, 5), ...steps(0.12, 0.64, lod ? 14 : 26).slice(1), ...steps(0.64, 1, lod ? 4 : 9).slice(1)], () => steps(0, 1, lod ? 14 : 28), lod ? 0.006 : 0.0015); const near = [-1, 0.66, -1, 2];
  const flat = (poly, k) => { const o = outline(poly, k); return (q) => o(q[2], q[1]); }; const panes = [[[2.4, 1.72], [2.2, 2.18], [1.32, 2.62], [1.06, 2.62], [1.06, 1.62], [2.3, 1.62]], [[0.94, 1.72], [0.94, 2.6], [0.12, 2.6], [0.12, 1.72]], [[0, 1.72], [0, 2.6], [-0.92, 2.52], [-1.06, 1.76]], [[2.3, 1.5], [2.05, 1.36], [1.6, 1.22], [1.5, 1.5]]];
  const bits = panes.map((o, i) => { const g = flat(o, 0.07); return [p.cut((q) => Math.max(g(q), (i === 0 ? 0.035 : i === 3 ? 0.13 : -1) - q[0]), near), i]; }); const rims = panes.map((o, i) => { const g = flat(o, 0.07); return p.cut((q) => Math.max(g(q) - 0.022, (i === 0 ? 0.013 : i === 3 ? 0.11 : -1) - q[0]), near); });
  const all = bits.reduce((m, [b]) => m | b, 0); const rim = rims.reduce((a, b) => a | b); const band = p.cut((q) => Math.max(Math.abs(q[1] - 1.42) - 0.14, q[2] - 1.35, -2.4 - q[2]), [-1, 1, 0, 0.6]);
  if (!lod) for (const o of [[[1.0, 1.02], [1.0, 2.68], [0.06, 2.68], [0.06, 1.02]], [[0.06, 1.02], [0.06, 2.68], [-1.0, 2.6], [-1.12, 1.1]]]) p.line(flat(o, 0.09), 0, near); p.tidy();
  p.emit(solid, (m) => !(m & (all | rim | band)), PAINT); p.emit(solid, (m) => m & rim && !(m & all), { color: 0x0d0e10, rough: 0.2 }); p.emit(solid, (m) => m & band && !(m & (all | rim)), { ...PAINT, kind: K.LIVERY, paint: 0, color: (Math.round(1.28 / 4 * 255) << 16) | (Math.round(1.56 / 4 * 255) << 8) | Math.round(0.56 * 255) }); p.emit(glass, (m) => m & all, GLASS);
  p.emit(solid, (m) => !(m & all), LINER, { flip: true, move: (q, m) => q.map((c, i) => c - m[i] * 0.025) });
}

export function heliMesh() {
  const out = { solid: new Skin(), glass: new Skin() }; const { solid, glass } = out; hull(out, 0); const pair = (fn) => { const a = solid.size; const b = solid.i.length; fn(); solid.mirror(a, b); }; const DARK = { color: 0x17191b, rough: 0.6 };
  // Engines under a cowling, intakes, exhausts, mast.
  solid.pillow(0, 2.98, -0.75, 1.08, 0.62, 2.7, PAINT, { e: 0.55, fine: 1.6 }); pair(() => { solid.pillow(0.44, 3.02, 0.28, 0.26, 0.28, 0.3, { color: 0x060708, rough: 0.9, ao: 0.4 }, { e: 0.6 }); solid.tube([[0.3, 3.04, -1.6], [0.36, 3.06, -2.12]], [0.13, 0.15], STEEL, 14, true); solid.tube([[0.3, 3.04, -1.7], [0.34, 3.055, -2.02]], 0.12, { color: 0x050505, rough: 1, ao: 0.3 }, 12); for (let k = 0; k < 5; k++) solid.box(0.5, 2.96, -0.5 - k * 0.16, 0.06, 0.2, 0.09, 0.01, { ...DARK, ao: 0.5 }); });
  solid.tube([[0, 3.2, 0], [0, 3.5, 0]], [0.2, 0.13], DARK, 14); solid.tube([[0, 3.5, 0], [0, 3.84, 0]], 0.055, STEEL, 12);
  // Tail: fan in a ring, fins, stabiliser.
  const X = new THREE.Matrix4(); solid.place(M(0, 2.78, -6.3), () => { solid.turn([[0.13, 0.42], [0.14, 0.5], [0.09, 0.66], [0, 0.7], [-0.09, 0.66], [-0.14, 0.5], [-0.13, 0.42], [0.13, 0.42]], PAINT, 40); solid.turn([[0.09, 0.001], [0.09, 0.1], [0.04, 0.13], [-0.04, 0.13], [-0.09, 0.1], [-0.09, 0.001]], DARK, 16); for (let k = 0; k < 10; k++) solid.place(X.makeRotationX((k / 10) * Math.PI * 2 + 0.1 * (k % 3)).clone(), () => solid.box(0, 0.27, 0, 0.05, 0.32, 0.085, 0.01, STEEL, 0.6)); });
  const fin = (z0, y0, z1, y1, c0, c1, o) => pair(() => { const f = (u, v) => { const z = z0 + (z1 - z0) * v; const c = c0 + (c1 - c0) * v; return [0.055 * Math.sin(Math.PI * u ** 0.7) * (1 - 0.4 * v), y0 + (y1 - y0) * v, z + c * (0.5 - u)]; }; solid.sheet(f, steps(0, 1, 8), steps(0, 1, 5), o); solid.quad([0, y1, z1 + c1 / 2], [0.02, y1, z1], [0, y1, z1 - c1 / 2], [0, y1, z1], o); }); const TEAL = { ...PAINT, paint: 0, color: 0x12776f }; fin(-6.3, 3.4, -6.72, 4.2, 0.95, 0.55, TEAL); fin(-6.32, 2.16, -6.5, 1.78, 0.7, 0.4, TEAL);
  solid.pillow(0, 2.62, -5.05, 2.3, 0.05, 0.42, PAINT, { e: 0.35 }); pair(() => { solid.pillow(1.15, 2.72, -5.12, 0.04, 0.62, 0.52, { ...PAINT, paint: 0, color: 0xe6e04a }, { e: 0.4 }); solid.pillow(0.83, 1.55, -0.2, 0.05, 0.05, 0.07, { color: 0x20e060, rough: 0.2, kind: K.ON }, { fine: 0.5 }); });
  // Skids, steps, searchlight, aerials.
  pair(() => { solid.tube([[1.02, 0.46, 2.35], [1.02, 0.4, 2.1], [1.02, 0.37, 1.7], [1.02, 0.37, -1.7]], 0.045, DARK, 10); for (const z of [1.05, -0.85]) solid.tube([[0, 1.1, z], [0.45, 1.06, z], [0.82, 0.82, z], [1.0, 0.4, z]], 0.038, DARK, 8); solid.box(0.94, 0.72, 0.5, 0.16, 0.03, 0.7, 0.01, DARK); });
  solid.pillow(0, 0.82, 1.62, 0.34, 0.34, 0.36, DARK, { e: 0.9 }); solid.pillow(0, 0.76, 1.7, 0.26, 0.24, 0.3, { color: 0xf4f8ff, rough: 0.1, kind: K.ON }, { e: 0.95 }); solid.pillow(0, 1.18, 2.12, 0.22, 0.2, 0.24, { color: 0x101214, rough: 0.1 }, { e: 1 }); solid.tube([[0, 1.05, -1.2], [0, 0.72, -1.45]], [0.012, 0.005], DARK, 5);
  // Lettering on the doors and the boom, and two people in front.
  const [a, b, c, d] = art('wacht'); for (const k of [1, -1]) solid.quad([k * 0.29, 2.44, k > 0 ? -2.75 : -4.55], [k * (k > 0 ? 0.195 : 0.29), 2.44 + 0.02, k > 0 ? -4.55 : -2.75], [k * (k > 0 ? 0.195 : 0.29), 2.68, k > 0 ? -4.55 : -2.75], [k * (k > 0 ? 0.29 : 0.195), 2.68, k > 0 ? -2.75 : -4.55], { ...PAINT, kind: K.DECAL }, [[a, b], [c, b], [c, d], [a, d]]);
  pair(() => { solid.pillow(0.36, 1.42, 0.42, 0.46, 0.14, 0.5, LINER); solid.pillow(0.36, 1.78, 0.16, 0.46, 0.8, 0.14, LINER, { pitch: -0.15 }); crew(solid, 0.36, 1.53, 0.34, 0.44, 0x1d3040, { color: 0xdfe3e2, rough: 0.3, ao: 0.8 }, 0.05); solid.pillow(0.36, 2.29, 0.45, 0.2, 0.1, 0.12, { color: 0x0a0c0e, rough: 0.05 }, { e: 0.8 }); }); solid.pillow(0, 1.5, 1.35, 1.1, 0.5, 0.4, DARK, { e: 0.35 });
  const group = new THREE.Group(); const white = new THREE.Color(0xf2f4f3); const one = (skin, material, y, shadow) => { const g = skin.build(); for (const [n, v] of [['iPaint', [white.r, white.g, white.b, 0]], ['iLamp', [0, 0, 0, 0]], ['iMove', [0, 0, 0, 0]], ['iMore', [0.4, 0.1, 0, 0]]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(v), 4)); const o = new THREE.InstancedMesh(g, material, 1); o.setMatrixAt(0, M(0, y, 0)); o.frustumCulled = false; o.castShadow = shadow; o.receiveShadow = shadow; if (!shadow) o.renderOrder = 2; return o; };
  group.add(one(solid, carMaterial(), -UP, true), one(glass, glassMaterial(), -UP, false));
  // Rotor: four blades that cone up a little, and the blur they leave.
  const r = new Skin(); const blur = new Skin(); r.tube([[0, -0.08, 0], [0, 0.12, 0]], 0.16, DARK, 14); for (let k = 0; k < 4; k++) r.place(new THREE.Matrix4().makeRotationY((k * Math.PI) / 2), () => { r.box(0.45, 0.02, 0, 0.7, 0.06, 0.1, 0.02, STEEL); const f = (q) => (u, v) => { const x = 0.7 + u * 4.5; return [x, 0.02 + 0.045 * x + 0.02 * Math.sin(v * Math.PI) * q - (v - 0.5) * 0.06 * (1 - u), (0.5 - v) * 0.3 * q]; }; for (const q of [1, -1]) r.sheet(f(q), [0, 0.3, 0.6, 0.9, 0.901, 1], [0, 0.2, 0.5, 1], (u) => ({ color: u > 0.9 ? 0xe6c21c : 0x26292b, rough: 0.6 })); });
  for (const q of [1, -1]) blur.sheet((u, v) => { const x = 0.4 + v * 4.75; const a = u * Math.PI * 2 * q; return [Math.cos(a) * x, 0.02 + 0.045 * x, -Math.sin(a) * x]; }, steps(0, 1, 40), [0, 0.5, 1], { color: 0x30353a, rough: 0.9, ao: 0.1 });
  const rotor = new THREE.Group(); rotor.position.y = 1.8; rotor.add(one(r, carMaterial(), 0, true), one(blur, glassMaterial(), 0, false)); group.add(rotor); group.userData.rotor = rotor;
  return group;
}
