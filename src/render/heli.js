// The police helicopter. Built two metres higher than it hangs, because blocks of paint are measured up from zero (see LIVERY in paint.js).
import * as THREE from 'three';
import { Patch, Skin, curve, outline, steps } from './carskin.js';
import { U } from './materials.js';
import { K, carMaterial, glassMaterial, slimMaterial } from './paint.js';
import { STEEL, crew } from './fittings.js';
import { art } from './carart.js';

const UP = 2; const M = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z); const AHEAD = new THREE.Matrix4().makeRotationY(-Math.PI / 2); // turned parts have x for an axis
// From nose to tail: z, height of the middle, how far it reaches down, up and to the side.
const RIBS = [[2.6, 1.62, 0.001, 0.001, 0.001], [2.46, 1.64, 0.27, 0.3, 0.33], [2.1, 1.7, 0.5, 0.58, 0.58], [1.5, 1.82, 0.76, 0.84, 0.75], [0.7, 1.92, 0.9, 0.98, 0.81], [-0.4, 1.96, 0.92, 1.02, 0.82], [-1.3, 2.08, 0.82, 0.96, 0.74], [-2, 2.32, 0.52, 0.68, 0.5], [-2.8, 2.5, 0.28, 0.38, 0.29], [-3.8, 2.57, 0.21, 0.25, 0.2], [-5.2, 2.63, 0.17, 0.19, 0.16], [-6, 2.66, 0.14, 0.15, 0.1]];
const PAINT = { kind: K.PAINT, paint: 1, rough: 0.4 }; const TEAL = { ...PAINT, paint: 0, color: 0x12776f }; const GLASS = { color: 0x0d1518, rough: 0.03, ao: 0.34 }; const LINER = { color: 0x3a3e42, rough: 0.9, ao: 0.6 }; const DARK = { color: 0x17191b, rough: 0.6 }; const HOLE = { color: 0x050505, rough: 1, ao: 0.3 };

function hull({ solid, glass }, near) {
  const n = RIBS.length - 1; const xs = RIBS.map((_, i) => i / n); const f = [0, 1, 2, 3, 4].map((k) => curve(xs, RIBS.map((r) => r[k]), false));
  const at = (u, v) => { const a = v * Math.PI; const s = Math.sin(a); const c = -Math.cos(a); const e = 0.86; return [f[4](u) * Math.abs(s) ** e, f[1](u) + (c < 0 ? f[2](u) : f[3](u)) * Math.sign(c) * Math.abs(c) ** e, f[0](u)]; };
  const p = new Patch(at, [...steps(0, 0.12, near ? 5 : 2), ...steps(0.12, 0.64, near ? 26 : 9).slice(1), ...steps(0.64, 1, near ? 9 : 3).slice(1)], () => steps(0, 1, near ? 28 : 9), near ? 0.0015 : 0.02); const fore = [-1, 0.66, -1, 2];
  const flat = (poly, k) => { const o = outline(poly, k); return (q) => o(q[2], q[1]); }; const panes = [[[1.06, 1.62], [1.55, 1.62], [2.9, 2.18], [2.9, 3.2], [1.4, 3.2], [1.06, 2.58]], [[0.94, 1.72], [0.94, 2.6], [0.12, 2.6], [0.12, 1.72]], [[0, 1.72], [0, 2.6], [-0.92, 2.52], [-1.06, 1.76]], [[1.5, 1.22], [2.2, 1.42], [2.36, 1.72], [1.5, 1.49]]]; // seen from the side; the first runs right round the front up to a post in the middle
  const cut = (wide, out) => panes.reduce((m, o, i) => { const g = flat(o, 0.07); return m | p.cut((q) => Math.max(g(q) - wide, (i === 0 ? 0.035 : i === 3 ? 0.13 : -1) - out - q[0]), fore); }, 0);
  const all = cut(0, 0); const rim = near ? cut(0.022, 0.022) : 0; const band = p.cut((q) => Math.max(Math.abs(q[1] - 1.42) - 0.14, q[2] - 1.35, -2.4 - q[2]), [-1, 1, 0, 0.6]);
  if (near) for (const o of [[[1.0, 1.17], [1.0, 2.68], [0.06, 2.68], [0.06, 1.17]], [[0.06, 1.17], [0.06, 2.68], [-1.0, 2.6], [-1.12, 1.2]]]) p.line(flat(o, 0.09), 0, fore); p.tidy(); // doors
  p.emit(solid, (m) => !(m & (all | rim | band)), PAINT); p.emit(solid, (m) => m & band && !(m & (all | rim)), { ...PAINT, kind: K.LIVERY, paint: 0, color: (Math.round(1.28 / 4 * 255) << 16) | (Math.round(1.56 / 4 * 255) << 8) | Math.round(0.56 * 255) });
  if (!near) { p.emit(solid, (m) => m & all, { ...GLASS, ao: 1 }); return; }
  p.emit(solid, (m) => m & rim && !(m & all), { color: 0x0d0e10, rough: 0.2 }); p.emit(glass, (m) => m & all, GLASS); p.emit(solid, (m) => !(m & all), LINER, { flip: true, move: (q, m) => q.map((c, i) => c - m[i] * 0.025) });
}

// near: everything there is. Otherwise what the shadow map and the wet street need.
function body(near) {
  const out = { solid: new Skin(), glass: new Skin() }; const { solid } = out; hull(out, near); const pair = (fn) => { const a = solid.size; const b = solid.i.length; fn(); solid.mirror(a, b); }; const fine = near ? 1 : 0.4; const seg = (n) => (near ? n : Math.max(4, Math.round(n * 0.3)));
  // Engines under a cowling, intakes with a lip, exhausts, mast.
  solid.pillow(0, 2.98, -0.75, 1.08, 0.62, 2.7, PAINT, { e: 0.55, fine: 1.6 * fine });
  if (near) pair(() => { solid.place(M(0.29, 3, 0.66).multiply(AHEAD), () => { solid.turn([[-0.045, 0.001], [-0.045, 0.108]], HOLE, 20); solid.turn([[-0.045, 0.108], [-0.02, 0.112], [0.012, 0.124], [0, 0.142], [-0.06, 0.156], [-0.5, 0.16]], PAINT, 20); }); solid.tube([[0.3, 3.04, -1.6], [0.36, 3.06, -2.12]], [0.13, 0.15], STEEL, 14, true); solid.tube([[0.3, 3.04, -1.7], [0.34, 3.055, -2.02]], 0.12, HOLE, 12); for (let k = 0; k < 5; k++) solid.box(0.5, 2.96, -0.5 - k * 0.16, 0.06, 0.2, 0.09, 0.01, { ...DARK, ao: 0.5 }); });
  solid.tube([[0, 3.2, 0], [0, 3.5, 0]], [0.2, 0.13], DARK, seg(14)); solid.tube([[0, 3.5, 0], [0, 3.84, 0]], 0.055, STEEL, seg(12));
  // Tail: fan in a ring, fins, stabiliser.
  const X = new THREE.Matrix4(); solid.place(M(0, 2.78, -6.3), () => { solid.turn([[0.13, 0.42], [0.14, 0.5], [0.09, 0.66], [0, 0.7], [-0.09, 0.66], [-0.14, 0.5], [-0.13, 0.42], [0.13, 0.42]], PAINT, seg(40)); if (near) solid.turn([[0.09, 0.001], [0.09, 0.1], [0.04, 0.13], [-0.04, 0.13], [-0.09, 0.1], [-0.09, 0.001]], DARK, 16); for (let k = 0; k < 10; k += near ? 1 : 2) solid.place(X.makeRotationX((k / 10) * Math.PI * 2 + 0.1 * (k % 3)).clone(), () => solid.box(0, 0.27, 0, 0.05, 0.32, 0.085, near ? 0.01 : 0, STEEL, 0.6)); });
  const fin = (z0, y0, z1, y1, c0, c1) => pair(() => { const f = (u, v) => { const z = z0 + (z1 - z0) * v; const c = c0 + (c1 - c0) * v; return [0.055 * Math.sin(Math.PI * u ** 0.7) * (1 - 0.4 * v), y0 + (y1 - y0) * v, z + c * (0.5 - u)]; }; solid.sheet(f, steps(0, 1, near ? 8 : 2), steps(0, 1, near ? 5 : 1), TEAL); solid.quad([0, y1, z1 + c1 / 2], [0.02, y1, z1], [0, y1, z1 - c1 / 2], [0, y1, z1], TEAL); }); fin(-6.3, 3.4, -6.72, 4.2, 0.95, 0.55); fin(-6.32, 2.16, -6.5, 1.78, 0.7, 0.4);
  solid.pillow(0, 2.62, -5.05, 2.3, 0.05, 0.42, PAINT, { e: 0.35, fine }); pair(() => solid.pillow(1.15, 2.72, -5.12, 0.04, 0.62, 0.52, { ...PAINT, paint: 0, color: 0xe6e04a }, { e: 0.4, fine }));
  // Lights: red on the left, green on the right, white behind, and a red one below and a white one on the tail that flash.
  const light = (x, y, z, color, paint = 0) => solid.pillow(x, y, z, 0.07, 0.07, 0.09, { color, rough: 0.2, kind: K.ON, paint }, { e: 0.9, fine: 0.5 * fine }); light(0.83, 1.55, -0.2, 0xff2a18); light(-0.83, 1.55, -0.2, 0x20e060); light(0, 2.78, -7.02, 0xf2f4ff); light(0, 1.01, -0.5, 0xff1c10, 1); light(0, 4.23, -6.8, 0xf6f8ff, 1);
  // Skids, steps, searchlight, aerials.
  pair(() => { solid.tube([[1.02, 0.46, 2.35], [1.02, 0.4, 2.1], [1.02, 0.37, 1.7], [1.02, 0.37, -1.7]], 0.045, DARK, seg(10)); for (const z of [1.05, -0.85]) solid.tube([[0, 1.1, z], [0.45, 1.06, z], [0.82, 0.82, z], [1.0, 0.4, z]], 0.038, DARK, seg(8)); solid.box(0.9, 0.66, 0.1, 0.15, 0.03, 1.94, near ? 0.01 : 0, DARK); });
  solid.place(M(0, 0.8, 1.66).multiply(new THREE.Matrix4().makeRotationX(0.5)).multiply(AHEAD), () => { solid.turn([[-0.24, 0.001], [-0.24, 0.07], [-0.17, 0.13], [-0.04, 0.165], [0.15, 0.175], [0.16, 0.168], [0.13, 0.155]], DARK, seg(24)); solid.turn([[0.145, 0.001], [0.142, 0.07], [0.13, 0.155]], { color: 0xf4f8ff, rough: 0.1, kind: K.HEAD }, seg(24)); });
  solid.tube([[0, 1.12, 1.52], [0, 0.94, 1.62]], 0.035, DARK, seg(8)); solid.pillow(0, 1.18, 2.12, 0.22, 0.2, 0.24, { color: 0x101214, rough: 0.1 }, { e: 1, fine }); if (!near) return out;
  solid.tube([[0, 1.05, -1.2], [0, 0.72, -1.45]], [0.012, 0.005], DARK, 5);
  // Lettering on the boom, and two people in front.
  const [a, b, c, d] = art('wacht'); for (const k of [1, -1]) solid.quad([k * 0.29, 2.44, k > 0 ? -2.75 : -4.55], [k * (k > 0 ? 0.195 : 0.29), 2.44 + 0.02, k > 0 ? -4.55 : -2.75], [k * (k > 0 ? 0.195 : 0.29), 2.68, k > 0 ? -4.55 : -2.75], [k * (k > 0 ? 0.29 : 0.195), 2.68, k > 0 ? -2.75 : -4.55], { ...PAINT, kind: K.DECAL }, [[a, b], [c, b], [c, d], [a, d]]);
  pair(() => { solid.pillow(0.36, 1.42, 0.42, 0.46, 0.14, 0.5, LINER); solid.pillow(0.36, 1.78, 0.16, 0.46, 0.8, 0.14, LINER, { pitch: -0.15 }); crew(solid, [0.36, 1.53, 0.34], 0.44, { coat: 0x1d3040, hat: { color: 0xdfe3e2, rough: 0.3, ao: 0.8 }, helmet: true }); solid.pillow(0.36, 2.29, 0.45, 0.2, 0.1, 0.12, { color: 0x0a0c0e, rough: 0.05 }, { e: 0.8 }); }); solid.pillow(0, 1.5, 1.35, 1.1, 0.5, 0.4, DARK, { e: 0.35 });
  return out;
}

// Four blades that cone up a little, and the blur they leave, which fades out towards the tips.
function rotor(near) {
  const solid = new Skin(); const glass = new Skin(); solid.tube([[0, -0.08, 0], [0, 0.12, 0]], 0.16, DARK, near ? 14 : 5);
  for (let k = 0; k < 4; k++) solid.place(new THREE.Matrix4().makeRotationY((k * Math.PI) / 2), () => {
    if (!near) { solid.box(2.8, 0.15, 0, 4.8, 0.02, 0.28, 0, { color: 0x26292b, rough: 0.6 }, 0, 0, 0.045); return; }
    solid.box(0.45, 0.02, 0, 0.7, 0.06, 0.1, 0.02, STEEL); const f = (q) => (u, v) => { const x = 0.7 + u * 4.5; return [x, 0.02 + 0.045 * x + 0.02 * Math.sin(v * Math.PI) * q - (v - 0.5) * 0.06 * (1 - u), (0.5 - v) * 0.3 * q]; }; for (const q of [1, -1]) solid.sheet(f(q), [0, 0.3, 0.6, 0.9, 0.901, 1], [0, 0.2, 0.5, 1], (u) => ({ color: u > 0.9 ? 0xe6c21c : 0x26292b, rough: 0.6 }));
  });
  if (near) for (const q of [1, -1]) glass.sheet((u, v) => { const x = 0.3 + v * 5.1; const a = u * Math.PI * 2 * q; return [Math.cos(a) * x, 0.02 + 0.045 * x, -Math.sin(a) * x]; }, steps(0, 1, 48), [0, 0.12, 0.6, 0.85, 1], (u, v) => ({ color: 0x30353a, rough: 0.9, ao: v === 1 ? 0 : [0.02, 0.11, 0.12, 0.07][[0, 0.12, 0.6, 0.85].indexOf(v)] }));
  return { solid, glass };
}

// The beam of its searchlight, as far as haze and rain show it: a cone from the lamp to the spot on the ground. Only its far side is drawn, so that one can also stand in it.
export const WIDE = 6.5; // how far that spot reaches
export function beamMesh() {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(WIDE, 0.16, 1, 40, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { uNight: U.night, uRain: U.rain, uTime: U.time },
    vertexShader: 'varying vec3 at, eye; void main() { float l = length(modelMatrix[2].xyz); at = vec3(position.xy, position.z * l); eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz * vec3(1., 1., l); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    // Brightest where one looks through the middle of the cone, thinner the wider it gets, and in veils because rain and haze drift through it.
    fragmentShader: 'varying vec3 at, eye; uniform float uNight, uRain, uTime; void main() { vec3 v = at - eye; float d = length(v), s = max(length(v.xy) / d, .2), r = length(at.xy), c = max(0., dot(at.xy, v.xy)) / (r * length(v.xy)); float veil = .8 + .2 * sin(at.z * .7 - uTime * 2.6 + 2. * sin(at.z * .31 + atan(at.y, at.x) * 2. + uTime)); gl_FragColor = vec4(vec3(.8, .9, 1.) * min(.5, uNight * (.06 + .1 * uRain) * c * c * veil / (r * s)) * smoothstep(6.5, 5.5, r) * exp(-d * .008), 1.); }',
  })); o.renderOrder = 3; o.frustumCulled = false; o.layers.set(1); return o;
}

export function heliMesh() {
  const { r, g, b } = new THREE.Color(0xf2f4f3); const STATE = { iPaint: [r, g, b, 0], iLamp: [1, 0, 0, 0], iMove: [0, 0, 0, 0], iMore: [0.4, 0.1, 0, 0] };
  const mesh = (skin, material, y) => { const shape = skin.build(); for (const n in STATE) shape.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(STATE[n]), 4)); const o = new THREE.InstancedMesh(shape, material, 1); o.setMatrixAt(0, M(0, y, 0)); o.frustumCulled = false; return o; };
  // The fine one is for the camera, the simple one for the shadow map and the wet street.
  const both = (make, y) => {
    const group = new THREE.Group(); const [near, far] = [make(true), make(false)]; const all = mesh(far.solid, carMaterial(), y); all.castShadow = true; all.customDepthMaterial = slimMaterial(); all.onBeforeShadow = () => { all.count = 1; }; all.onBeforeRender = (_, s, camera) => { all.count = camera.layers.isEnabled(1) ? 0 : 1; };
    const fine = mesh(near.solid, carMaterial(), y); fine.receiveShadow = true; const glass = mesh(near.glass, glassMaterial(), y); glass.renderOrder = 2; for (const o of [fine, glass]) o.layers.set(1); return group.add(all, fine, glass);
  };
  const group = both(body, -UP); const blades = both(rotor, 0); blades.position.y = 1.8; group.add(blades); group.userData.rotor = blades; return group;
}
