// What is screwed onto a car body and what stands inside it: mirrors, handles, wipers, plates, seats, dashboard.
import * as THREE from 'three';
import { K } from './paint.js';
import { art, rim } from './carart.js';
import { cross, curve, steps, unit } from './carskin.js';

export const PAINT = { kind: K.PAINT, paint: 1, rough: 0.42 };
export const RUBBER = { color: 0x101112, rough: 0.55 }; export const BLACK = { color: 0x0d0e10, rough: 0.16 }; export const PLASTIC = { color: 0x1a1c1e, rough: 0.72 };
export const CHROME = { color: 0xd8dcde, rough: 0.12, metal: 1 }; export const STEEL = { color: 0x7d8286, rough: 0.4, metal: 0.8 };
const CLOTH = { color: 0x24272b, rough: 0.95 }; const TRIM = { color: 0x1b1d20, rough: 0.8, ao: 0.6, kind: K.INSIDE };

// A picture from the sheet on a flat piece in front of the point where the skin is placed.
export function sticker(skin, name, w, h, o = {}, out = 0.002, x = 0, y = 0) {
  const [a, b, c, d] = name ? art(name) : [0, 0, 1, 1]; skin.quad([x - w / 2, y - h / 2, out], [x + w / 2, y - h / 2, out], [x + w / 2, y + h / 2, out], [x - w / 2, y + h / 2, out], { kind: K.DECAL, paint: 1, rough: 0.35, ...o }, [[a, b], [c, b], [c, d], [a, d]]);
}
// The emblem of a make, cut out along its edge: a thin piece of metal in front of the point where the skin is placed.
export function badge(skin, name, w, near, o = {}) {
  const [a, b, c, d] = art(name); const pts = rim(name, near ? 24 : 10); const r = w / 2; const id = pts.map(([x, y]) => skin.vert([x * r, y * r, 0.005], [0, 0, 1], { kind: K.DECAL, paint: 1, rough: 0.35, ...o }, a + (c - a) * (x + 1) / 2, b + (d - b) * (y + 1) / 2));
  id.forEach((q, i) => { if (i > 1) skin.tri(id[0], id[i - 1], q); }); if (near) pts.forEach(([x, y], i) => { const [p, q] = pts[(i + 1) % pts.length]; skin.quad([x * r, y * r, -0.006], [p * r, q * r, -0.006], [p * r, q * r, 0.005], [x * r, y * r, 0.005], CHROME); });
}
// A number plate with a black edge, all in one plane: when a crash bends it nothing comes through.
export function plate(skin, at, cab = false, lod = 0) {
  const xs = [-0.27, -0.26, ...(lod ? [] : [-0.13, 0, 0.13]), 0.26, 0.27]; const ys = [-0.063, -0.055, 0.055, 0.063]; const face = { kind: K.PLATE, paint: cab ? 1 : 0, rough: 0.4 }; const spot = (x, y) => [x, y, 0.012];
  skin.place(at, () => {
    xs.slice(1).forEach((x, i) => ys.slice(1).forEach((y, j) => { const [a, b] = [xs[i], ys[j]]; const on = j === 1 && a > -0.265 && x < 0.265; const u = (q) => q / 0.52 + 0.5; skin.quad(spot(a, b), spot(x, b), spot(x, y), spot(a, y), on ? face : PLASTIC, on ? [[u(a), 0], [u(x), 0], [u(x), 1], [u(a), 1]] : undefined); }));
    for (const [a, b, c, d] of [[-0.27, 0.063, 0.27, 0.063], [0.27, 0.063, 0.27, -0.063], [0.27, -0.063, -0.27, -0.063], [-0.27, -0.063, -0.27, 0.063]]) skin.quad([a, b, 0.012], [c, d, 0.012], [c, d, -0.012], [a, b, -0.012], PLASTIC);
  });
}
// Tells the painted windows of a simple model where the head of its driver is: see PANE in paint.js. S: the seat, see seats.js.
// dark: one cannot look right through it.
export function driver(skin, S, dark = false) { for (let i = 0; i < skin.size; i++) if (skin.f[i * 4 + 3] === K.PANE) { if (dark) skin.u[i * 2] = 0; skin.u[i * 2 + 1] = Math.round(S.x * 100) * 1000 + Math.round((S.z + 3.95) * 100) + (S.y + 0.7) / 4; } }
// Blue lights on a roof: one low housing from end to end, with lamps in front of mirrors inside. y: the roof, w: how wide.
export function lightBar({ solid, glass }, y, z, w, lod) {
  const BLUE = { color: 0x1c55f0, rough: 0.12, kind: K.BLUE }; const h = 0.088; const d = 0.27;
  if (lod > 1) { for (const n of [1, -1]) solid.box(n * w * 0.295, y + 0.05, z, w * 0.41, h, d, 0, BLUE); solid.box(0, y + 0.048, z, w * 0.18, h, d * 0.96, 0, BLACK); return; }
  const near = !lod; for (const n of [1, -1]) solid.box(n * w * 0.33, y - 0.012, z, 0.07, 0.05, d * 0.7, 0.008, PLASTIC); solid.box(0, y + 0.014, z, w * 0.985, 0.022, d * 0.94, near ? 0.008 : 0, PLASTIC);
  // From side to side, tapering towards the ends; the profile goes from the front edge over the top to the back.
  const rim = [[0.5, 0], [0.5, 0.45], [0.43, 0.8], [0.3, 0.97], [0, 1], [-0.3, 0.97], [-0.43, 0.8], [-0.5, 0.45], [-0.5, 0]]; const slim = (u) => (1 - 0.22 * u * u) * Math.min(1, (1 - Math.abs(u)) * 30) ** 0.5; const at = (u, v) => { const i = Math.min(7, Math.floor(v)); const p = [0, 1].map((j) => rim[i][j] + (rim[i + 1][j] - rim[i][j]) * (v - i)); const k = slim(u); return [u * w / 2, y + 0.024 + p[1] * h * (0.35 + 0.65 * k), z + p[0] * d * k + 0.03 * (1 - u * u)]; };
  const vs = near ? steps(0, 8, 8) : [0, 2, 4, 6, 8]; const part = (a, b, o) => glass.sheet(at, near ? [...new Set([a, ...[-1, -0.997, -0.985, -0.95, -0.85, -0.6, 0.6, 0.85, 0.95, 0.985, 0.997, 1].filter((u) => u > a && u < b), b])] : steps(a, b, 3), vs, o);
  const TINT = { color: 0x0a32dc, rough: 0.04, ao: 0.42 }; part(-1, -0.17, TINT); part(-0.17, 0.17, { color: 0x20262b, rough: 0.05, ao: 0.6 }); part(0.17, 1, TINT);
  for (const n of [1, -1]) for (const [i, u] of [0.27, 0.45, 0.63, 0.81].entries()) {
    const x = n * u * w / 2; const deep = d * slim(u); const q = z + 0.03 * (1 - u * u); solid.box(x, y + 0.055, q, 0.135 * w * 0.5, 0.05, deep * 0.5, 0, { color: 0xb9c2c8, rough: 0.12, metal: 1 }); for (const f of [1, -1]) solid.pillow(x, y + 0.06, q + f * deep * 0.29, 0.13 * w * 0.5, 0.042, 0.035, BLUE, { e: 0.5, fine: near ? 0.5 : 0.25 });
    if (near && i < 3) solid.box(n * (u + 0.09) * w / 2, y + 0.055, q, 0.008, 0.07, deep * 0.82, 0, PLASTIC);
  }
}
// How far the blades of the wipers reach on the windscreen or on the rear window of a body, if it has any there.
export const reach = (t, rear) => (rear ? (t.trim && t.deck > 3 && !t.cabover ? 0.33 : 0) : t.wipe ?? (t.trim ? t.w * 0.36 : 0));
// The wipers themselves, two in front and one behind, along the foot of the glass. The shader moves them (see WIPER in paint.js).
export function wipers(skin, { at }, t, lod, rear = false) {
  const long = reach(t, rear); if (!rear) wipers(skin, { at }, t, lod, true); if (!long) return;
  const d = rear ? -1 : 1; const middle = rear ? 3 : 0; const o = { ...PLASTIC, kind: K.WIPER }; const n = lod ? 3 : 5; const v = rear ? 6.42 : 6.16;
  const on = (x, v) => { let [a, b] = [middle, middle + d]; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (at(m, v)[0] < Math.abs(x)) a = m; else b = m; } const p = at(a, v); return [x, p[1] + 0.01, p[2] + 0.012 * d]; };
  const [low, high, side] = [on(0, 6.2), on(0, 7.6), on(0.5, 6.2)]; const lean = Math.atan2((low[2] - high[2]) * d, high[1] - low[1]); const bow = Math.min(1, Math.abs(side[2] - low[2]) * 8);
  for (const x of rear ? [0] : [long, 0]) {
    const from = skin.size; const axle = on(x, rear ? 6.12 : 5.9); skin.tube(steps(0.05, -1, lod ? 3 : 7).map((k) => on(x + d * k * long, v)), 0.0075, o, n); skin.tube([axle, on(x - 0.45 * d * long, v + 0.05)], [0.01, 0.006], o, n);
    skin.tag(from, Math.round((axle[0] + 2) * 1000) + axle[1] / 4, d * (Math.round((axle[2] + 4) * 1000) + lean / 2), bow); if (rear) skin.pillow(...axle, 0.036, 0.036, 0.03, PLASTIC, { e: 0.9 });
  }
}
// Matrix of a spot: x along the surface, y up, z out of it.
export function facing(p, n, up = [0, 1, 0]) { const z = unit(n); const x = unit(cross(up, z)); const y = cross(z, x); return new THREE.Matrix4().set(x[0], y[0], z[0], p[0], x[1], y[1], z[1], p[1], x[2], y[2], z[2], p[2], 0, 0, 0, 1); }

// A mirror from the front to its glass: how far back, and how wide.
const CAP = [[-0.068, 0], [-0.063, 0.42], [-0.046, 0.76], [-0.016, 0.97], [0.016, 1], [0.038, 0.97], [0.042, 0.9], [0.032, 0.86]];
export function mirrors(skin, x, y, z, lod, k = 1, o = PAINT, tall = 1, side = x) {
  const from = skin.size; const start = skin.i.length; const X = x + 0.115 * k; const f = (c, r) => Math.sign(c) * Math.abs(c) ** (1 - 0.45 * r) * r;
  const at = (a, r, d) => [f(Math.sin(a * 2 * Math.PI), r) * 0.1 * k, -f(Math.cos(a * 2 * Math.PI), r) * 0.068 * k * tall, d * k]; // round in front, squarer towards the glass
  if (lod > 1) skin.box(X, y, z, 0.19 * k, 0.13 * k * tall, 0.09 * k, 0.03, o);
  else skin.place(facing([X, y, z], [-0.14, 0.07, -1]), () => {
    const us = steps(0, 1, lod ? 10 : 24); skin.sheet((u, v) => { const i = Math.min(CAP.length - 2, Math.floor(v)); const [d, r] = [0, 1].map((j) => CAP[i][j] + (CAP[i + 1][j] - CAP[i][j]) * (v - i)); return at(u, r, d); }, us, lod ? [0, 1, 3, 4, 7] : steps(0, CAP.length - 1, CAP.length - 1), o);
    skin.sheet((u, v) => at(u, v * 0.88, 0.032 + 0.009 * (1 - v * v)), us.reverse(), lod ? [0, 1] : [0, 0.5, 1], { color: 0xc8d2d6, rough: 0.02, metal: 1 }); // bulging, so that it shows the road as well as the houses
  });
  if (lod < 2) { const a = Math.min(x - 0.03 * k, side - 0.04); const b = x + 0.07 * k; skin.pillow((a + b) / 2, y - 0.035 * k, z + 0.01, b - a, 0.05 * k, 0.07 * k, PLASTIC, { e: 0.7, fine: 0.5 }); } // its foot
  skin.mirror(from, start);
}

// Somebody who never gets out, hips at (x, y, z), hands `reach` in front of them, or without that in the lap. feet: how far below the hips. turn: 0 looks ahead. helmet: worn instead of hair of that colour.
// Trunk: height, half width, half depth, how far forward. Head: height, half width, how far it goes to the front and to the back. Hair and helmet begin at a height that depends on the way round.
const TRUNK = [[-0.06, 0.02, 0.12, 0.2, 0.32, 0.41, 0.47, 0.51, 0.54, 0.56], [0.17, 0.166, 0.156, 0.16, 0.182, 0.19, 0.178, 0.14, 0.09, 0.064], [0.13, 0.126, 0.116, 0.116, 0.122, 0.112, 0.098, 0.082, 0.068, 0.06], [0, 0, 0.005, 0.01, 0.012, 0.004, -0.004, -0.008, -0.01, -0.008]];
const HEAD = [[0, 0.02, 0.055, 0.1, 0.14, 0.175, 0.21, 0.23, 0.238], [0.012, 0.036, 0.055, 0.067, 0.073, 0.073, 0.058, 0.03, 0.001], [0.07, 0.092, 0.094, 0.09, 0.094, 0.088, 0.06, 0.028, 0.001], [-0.02, 0.0, 0.03, 0.07, 0.092, 0.096, 0.07, 0.034, 0.001]]; const HAIR = [[0, 0.6, 1, 1.3, 1.7, 2.3, 3.2], [0.19, 0.186, 0.15, 0.1, 0.11, 0.055, 0.045]]; const HELMET = [[0, 0.7, 1, 1.4, 3.2], [0.158, 0.15, 0.05, 0.02, 0.035]];
export function crew(skin, [x, y, z], hands, { coat, hat, skin: tone = 0xb4835f, helmet = false, fine = 1, turn = 0, feet = 0.4, kind = K.CREW, paint = 0 }) {
  const from = skin.size;
  const o = { color: coat, rough: 0.9, ao: 0.75 }; const face = { color: tone, rough: 0.6, ao: 0.8 }; const near = fine === 1; const seg = near ? 9 : 5; const [w, d, m] = [1, 2, 3].map((i) => curve(TRUNK[0], TRUNK[i])); const [hw, hf, hb, line] = [curve(HEAD[0], HEAD[1]), curve(HEAD[0], HEAD[2]), curve(HEAD[0], HEAD[3]), curve(...(helmet ? HELMET : HAIR))];
  const round = steps(-Math.PI, Math.PI, near ? 24 : fine > 0.5 ? 12 : 8); const bump = (q, k) => Math.exp(-q * q / (k * k)); const pow = (c, k) => Math.sign(c) * Math.abs(c) ** k;
  const trunk = (a, h, out = 0) => [(w(h) + out) * pow(Math.sin(a), 0.86), h, m(h) + (d(h) + out) * pow(Math.cos(a), 0.86)];
  const skull = (a, h, out = 0) => { const c = Math.cos(a); const nose = !near ? 0 : 0.024 * bump(a, 0.17) * (h < 0.088 ? bump(h - 0.088, 0.012) : bump(h - 0.088, 0.034)); const eye = 0.007 * bump(Math.abs(a) - 0.4, 0.2) * bump(h - 0.126, 0.014); return [(hw(h) + out) * pow(Math.sin(a), 0.92), 0.585 + h + out * Math.max(0, h / 0.068 - 2.5), 0.012 + (c > 0 ? hf(h) + out + nose - eye : hb(h) + out) * pow(c, 0.92)]; };
  const [far, high, side] = hands ? [hands, 0.268, 0.165] : [0.25, 0.14, 0.085];
  skin.place(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z), () => {
    skin.sheet(trunk, round, near ? steps(-0.06, 0.56, 14) : TRUNK[0].filter((_, i) => i % 2), o); skin.tube([[0, 0.5, -0.006], [0, 0.63, 0.012]], [0.056, 0.05], face, seg);
    skin.sheet(skull, near ? [...steps(-3.1416, -0.75, 7), -0.55, -0.4, -0.26, -0.14, 0, 0.14, 0.26, 0.4, 0.55, ...steps(0.75, 3.1416, 7)] : round, near ? [0, 0.012, 0.03, 0.05, 0.068, 0.076, 0.084, 0.092, 0.105, 0.118, 0.13, 0.145, 0.17, 0.2, 0.225, 0.238] : [0, 0.03, 0.076, 0.092, 0.13, 0.175, 0.215, 0.238], face);
    skin.sheet((a, v) => { const h0 = line(Math.abs(a)); return skull(a, h0 + (0.238 - h0) * v, 0.001 + (helmet ? 0.032 : 0.011) * Math.min(1, v * (helmet ? 12 : 4))); }, round, near ? [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1] : [0, 0.25, 0.7, 1], hat);
    if (near && !helmet) { // shirt, tie, lapels and a button
      const V = (h) => Math.min(0.016 + 0.28 * Math.max(0, h - 0.3), w(h) * 0.72); const hs = steps(0.3, 0.55, 8); const white = { color: 0xd9dcde, rough: 0.9, ao: 0.8 };
      skin.sheet((u, h) => trunk(u * V(h) / w(h), h, 0.005), [-1, -0.6, -0.3, 0, 0.3, 0.6, 1], hs, white); skin.sheet((a, v) => [0.063 * Math.sin(a), 0.545 + 0.035 * v - 0.012 * Math.cos(a), -0.004 + 0.008 * v + 0.063 * Math.cos(a)], steps(-Math.PI, Math.PI, 12), [0, 1], white);
      skin.sheet((u, h) => trunk(u * (0.019 - 0.05 * Math.max(0, h - 0.4)) / w(h), h, 0.009), [-1, 0, 1], [0.305, ...hs.slice(1, -1), 0.545], { color: 0x0f6a62, rough: 0.6, ao: 0.8 }); for (const q of [-1, 1]) skin.tube(hs.map((h) => trunk(q * V(h) / w(h), h, 0.004)), 0.009, o, 5); skin.pillow(0, 0.285, m(0.285) + d(0.285) + 0.002, 0.016, 0.016, 0.008, PLASTIC, { e: 1, fine: 0.4 });
    }
    if (near) { // a face
      for (const q of [-1, 1]) {
        skin.pillow(q * 0.076, 0.69, 0.004, 0.016, 0.058, 0.034, face, { e: 0.9, yaw: q * 0.3, fine: 0.5 });
        const e = skull(q * 0.4, 0.126); skin.pillow(e[0], e[1], e[2] - 0.003, 0.026, 0.012, 0.012, { color: 0x14100e, rough: 0.2 }, { e: 0.9, yaw: q * 0.35, fine: 0.4 }); const b = skull(q * 0.42, 0.146); skin.pillow(b[0], b[1], b[2] + 0.001, 0.04, 0.008, 0.008, { color: 0x2a1d14, rough: 0.9 }, { e: 0.8, yaw: q * 0.4, roll: -q * 0.12, fine: 0.4 });
      }
      const e = skull(0, 0.05); skin.pillow(0, e[1], e[2] - 0.003, 0.046, 0.011, 0.012, { ...face, color: 0x8a4a3c }, { e: 0.9, fine: 0.4 });
    }
    for (const q of [-1, 1]) {
      skin.tube([[0.11, 0.44, -0.004], [0.165, 0.452, -0.004], [0.2, 0.434, 0], [0.226, 0.385, 0.012], [0.244, 0.3, 0.045], [0.246, 0.235, 0.1], [0.222 - (0.165 - side) * 0.3, 0.232 + (high - 0.268) * 0.3, 0.1 + far * 0.35], [side, high, far]].map(([a, b, c]) => [q * a, b, c]), [0.03, 0.054, 0.06, 0.059, 0.052, 0.048, 0.044, 0.034], o, seg); if (near && !helmet) skin.tube([[q * 0.169, 0.266, far - 0.006], [q * 0.163, 0.27, far + 0.014]], 0.032, { color: 0xd9dcde, rough: 0.9 }, seg);
      skin.pillow(q * (side - 0.007), high + 0.004, far + 0.05, 0.062, 0.05, 0.1, face, { e: 0.8, fine: 0.5 }); skin.tube([[q * 0.09, 0.02, 0], [q * 0.11, 0.09, 0.42], [q * 0.1, 0.04 - feet, 0.52]], [0.09, 0.072, 0.05], { ...o, color: 0x1a1d22 }, seg);
    }
  });
  for (let i = from; i < skin.size; i++) { skin.f[i * 4 + 3] = kind; skin.c[i * 4 + 3] = paint * 255; }
}
// A seat for somebody whose hips are at (x, y, z), leaning back by `recline`.
function seat(skin, x, y, z, recline, w, o, fine) {
  const s = Math.sin(recline); const c = Math.cos(recline); const back = (d, h) => [x, y - 0.06 + c * h - s * d * 0.3, z - 0.16 - s * h - d];
  skin.pillow(x, y - 0.165, z + 0.13, w, 0.17, 0.54, o, { e: 0.4, pitch: -0.1, fine }); skin.pillow(...back(0.05, 0.3), w * 0.98, 0.68, 0.15, o, { e: 0.42, pitch: -recline, fine });
  skin.pillow(...back(0.055, 0.72), w * 0.52, 0.18, 0.1, o, { e: 0.55, pitch: -recline * 0.8, fine: fine * 1.4 });
  if (fine > 0.7) for (const q of [-1, 1]) { skin.pillow(x + q * w * 0.43, y - 0.13, z + 0.12, 0.09, 0.15, 0.46, o, { e: 0.6, pitch: -0.1, fine: 0.6 }); const p = back(-0.03, 0.26); skin.pillow(p[0] + q * w * 0.42, p[1], p[2], 0.09, 0.5, 0.12, o, { e: 0.6, pitch: -recline, fine: 0.6 }); const h = back(0.05, 0.6); skin.tube([[x + q * 0.06, h[1], h[2]], [x + q * 0.06, h[1] + 0.09, h[2] - 0.02]], 0.007, CHROME, 6, true); }
}
function steering(skin, [x, y, z], rim, tilt, lod) {
  const c = Math.cos(tilt); const s = Math.sin(tilt); const at = (a, r, d = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r * c + d * s, z + Math.sin(a) * r * s - d * c]; const n = lod ? 10 : 24; const o = { color: 0x131416, rough: 0.55, kind: K.INSIDE };
  skin.tube(steps(0, 2 * Math.PI, n).map((a) => at(a, rim)), 0.014, o, lod ? 4 : 8, true);
  for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) skin.tube([at(a, 0.03, -0.015), at(a, rim)], 0.012, o, 5, true);
  if (!lod) { skin.pillow(...at(0, 0, -0.005), 0.13, 0.11, 0.05, o, { e: 0.6, pitch: tilt, fine: 0.8 }); skin.tube([at(0, 0, -0.02), at(0, 0, -0.3)], 0.025, TRIM, 6); }
}
// Seats, dashboard and doors from the inside. S: seat of the driver, see seats.js. rows: z of the benches behind.
export function cabin(skin, { S, W, floor = 0.24, belt, dash, rows = [], cloth = CLOTH }, lod) {
  const fine = lod ? 0.45 : 0.8; const o = { ao: 0.62, ...cloth, kind: K.INSIDE }; const w = Math.min(0.52, S.x * 1.38); const [wx, , wz] = S.wheel; const T = TRIM;
  seat(skin, S.x, S.y, S.z, S.recline, w, o, fine); seat(skin, -S.x, S.y, S.z, S.recline, w, o, fine);
  if (S.y - 0.3 > floor) for (const x of [S.x, -S.x]) skin.box(x, (floor + S.y - 0.2) / 2, S.z + 0.1, w * 0.8, S.y - 0.2 - floor, 0.42, 0, T); // high seats stand on something
  for (const z of rows) { skin.pillow(0, S.y - 0.15, z + 0.14, W * 1.55, 0.18, 0.5, o, { e: 0.3, pitch: -0.1, fine }); skin.pillow(0, S.y + 0.22, z - 0.2, W * 1.5, 0.62, 0.16, o, { e: 0.3, pitch: -0.36, fine }); for (const x of [-0.42, 0.42]) skin.pillow(x * W, S.y + 0.55, z - 0.33, 0.24, 0.14, 0.09, o, { e: 0.55, pitch: -0.3, fine: fine * 0.8 }); }
  // The dashboard runs from the windscreen to in front of the knees, with a hood over the dials.
  const top = dash?.y ?? belt - 0.03; const deep = dash?.z ?? wz + 0.52; skin.pillow(0, top - 0.13, (wz + 0.16 + deep) / 2, W * 1.72, 0.26, deep - wz - 0.16, T, { e: 0.35, fine }); skin.pillow(wx, top + 0.005, wz + 0.24, 0.36, 0.09, 0.24, T, { e: 0.6, fine });
  if (!lod) { skin.place(facing([wx, top + 0.002, wz + 0.118], [0, 0.18, -1]), () => sticker(skin, 'dials', 0.27, 0.075, { kind: K.SIGN, paint: 0 }, 0.004)); skin.box(0, top - 0.12, wz + 0.17, 0.24, 0.16, 0.05, 0.012, { color: 0x0a0b0c, rough: 0.12, ao: 0.6 }, 0, 0.25); }
  skin.pillow(0, floor + 0.17, wz - 0.18, 0.2, 0.3, 1.0, T, { e: 0.3, fine }); steering(skin, S.wheel, S.rim, S.tilt, lod); if (!lod) { skin.pillow(0, floor + 0.4, wz - 0.12, 0.045, 0.06, 0.045, T, { e: 0.8, fine: 0.5 }); skin.tube([[0, floor + 0.28, wz - 0.1], [0, floor + 0.39, wz - 0.12]], 0.008, T, 5); }
}
