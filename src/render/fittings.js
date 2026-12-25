// What is screwed onto a car body and what stands inside it: mirrors, handles, wipers, plates, seats, dashboard.
import * as THREE from 'three';
import { K } from './paint.js';
import { art } from './carart.js';
import { cross, steps, unit } from './carskin.js';

export const PAINT = { kind: K.PAINT, paint: 1, rough: 0.42 };
export const RUBBER = { color: 0x101112, rough: 0.55 }; export const BLACK = { color: 0x0d0e10, rough: 0.16 }; export const PLASTIC = { color: 0x1a1c1e, rough: 0.72 };
export const CHROME = { color: 0xd8dcde, rough: 0.12, metal: 1 }; export const STEEL = { color: 0x7d8286, rough: 0.4, metal: 0.8 };
const CLOTH = { color: 0x24272b, rough: 0.95 }; const TRIM = { color: 0x1b1d20, rough: 0.8 };

// A picture from the sheet on a flat piece in front of the point where the skin is placed.
export function sticker(skin, name, w, h, o = {}, out = 0.002, x = 0, y = 0) {
  const [a, b, c, d] = name ? art(name) : [0, 0, 1, 1]; skin.quad([x - w / 2, y - h / 2, out], [x + w / 2, y - h / 2, out], [x + w / 2, y + h / 2, out], [x - w / 2, y + h / 2, out], { kind: K.DECAL, paint: 1, rough: 0.35, ...o }, [[a, b], [c, b], [c, d], [a, d]]);
}
export function plate(skin, at, cab = false) {
  skin.place(at, () => { skin.box(0, 0, 0, 0.54, 0.126, 0.024, 0.006, PLASTIC); sticker(skin, null, 0.52, 0.11, { kind: K.PLATE, paint: cab ? 1 : 0, rough: 0.4 }, 0.0135); });
}
// Matrix of a spot: x along the surface, y up, z out of it.
export function facing(p, n, up = [0, 1, 0]) { const z = unit(n); const x = unit(cross(up, z)); const y = cross(z, x); return new THREE.Matrix4().set(x[0], y[0], z[0], p[0], x[1], y[1], z[1], p[1], x[2], y[2], z[2], p[2], 0, 0, 0, 1); }

// A mirror from the front to its glass: how far back, and how wide.
const CAP = [[-0.068, 0], [-0.063, 0.42], [-0.046, 0.76], [-0.016, 0.97], [0.016, 1], [0.038, 0.97], [0.042, 0.9], [0.032, 0.86]];
export function mirrors(skin, x, y, z, lod, k = 1, o = PAINT, tall = 1) {
  const from = skin.size; const start = skin.i.length; const X = x + 0.115 * k; const f = (c, r) => Math.sign(c) * Math.abs(c) ** (1 - 0.45 * r) * r;
  const at = (a, r, d) => [f(Math.sin(a * 2 * Math.PI), r) * 0.1 * k, -f(Math.cos(a * 2 * Math.PI), r) * 0.068 * k * tall, d * k]; // round in front, squarer towards the glass
  if (lod > 1) skin.box(X, y, z, 0.19 * k, 0.13 * k * tall, 0.09 * k, 0.03, o);
  else skin.place(facing([X, y, z], [-0.14, 0.07, -1]), () => {
    const us = steps(0, 1, lod ? 10 : 24); skin.sheet((u, v) => { const i = Math.min(CAP.length - 2, Math.floor(v)); const [d, r] = [0, 1].map((j) => CAP[i][j] + (CAP[i + 1][j] - CAP[i][j]) * (v - i)); return at(u, r, d); }, us, lod ? [0, 1, 3, 4, 7] : steps(0, CAP.length - 1, CAP.length - 1), o);
    skin.sheet((u, v) => at(u, v * 0.88, 0.032 + 0.009 * (1 - v * v)), us.reverse(), lod ? [0, 1] : [0, 0.5, 1], { color: 0xc8d2d6, rough: 0.02, metal: 1 }); // bulging, so that it shows the road as well as the houses
  });
  if (lod < 2) skin.pillow(x + 0.02, y - 0.035 * k, z + 0.01, 0.1 * k, 0.05 * k, 0.07 * k, PLASTIC, { e: 0.7, fine: 0.5 });
  skin.mirror(from, start);
}

// Somebody at the controls of a vehicle whose crew never gets out, hips at (x, y, z), hands `reach` in front of them. hat: a cap or helmet.
export function crew(skin, x, y, z, reach, coat, hat, big = 0, fine = 1) {
  const o = { color: coat, rough: 0.9, ao: 0.7 }; const face = { color: 0xb4835f, rough: 0.6, ao: 0.75 }; const seg = fine < 1 ? 5 : 9;
  skin.pillow(x, y + 0.26, z, 0.38, 0.6, 0.25, o, { e: 0.75, fine }); skin.pillow(x, y + 0.49, z, 0.46, 0.17, 0.21, o, { e: 0.9, fine }); skin.tube([[x, y + 0.52, z], [x, y + 0.66, z + 0.02]], 0.053, face, seg);
  skin.pillow(x, y + 0.72, z + 0.035, 0.16, 0.24, 0.2, face, { e: 0.95, fine }); skin.pillow(x, y + 0.775, z + 0.015, 0.185 + big, 0.16 + big * 1.4, 0.225 + big, hat, { e: 0.95, fine });
  if (fine === 1) { // a face
    skin.pillow(x, y + 0.7, z + 0.137, 0.032, 0.058, 0.036, face, { e: 0.9, fine: 0.5 }); skin.pillow(x, y + 0.65, z + 0.124, 0.052, 0.013, 0.016, { ...face, color: 0x7c4637 }, { e: 0.9, fine: 0.4 });
    for (const q of [-1, 1]) { skin.pillow(x + q * 0.082, y + 0.71, z + 0.02, 0.02, 0.062, 0.036, face, { e: 0.9, fine: 0.5 }); skin.pillow(x + q * 0.034, y + 0.732, z + 0.123, 0.028, 0.013, 0.02, { color: 0x14100e, rough: 0.2 }, { e: 0.9, fine: 0.4 }); skin.pillow(x + q * 0.036, y + 0.752, z + 0.124, 0.042, 0.01, 0.02, { color: 0x2a1d14, rough: 0.9 }, { e: 0.9, fine: 0.4 }); }
  }
  for (const q of [-1, 1]) { skin.tube([[x + q * 0.2, y + 0.49, z], [x + q * 0.27, y + 0.24, z + 0.08], [x + q * 0.17, y + 0.27, z + reach]], [0.058, 0.048, 0.034], o, seg); skin.pillow(x + q * 0.165, y + 0.275, z + reach + 0.03, 0.07, 0.07, 0.09, face, { e: 0.8, fine: 0.5 }); skin.tube([[x + q * 0.09, y + 0.02, z], [x + q * 0.11, y + 0.09, z + 0.42], [x + q * 0.1, y - 0.36, z + 0.52]], [0.09, 0.072, 0.05], { ...o, color: 0x1a1d22 }, seg); }
}
// A seat for somebody whose hips are at (x, y, z), leaning back by `recline`.
function seat(skin, x, y, z, recline, w, o, fine) {
  const s = Math.sin(recline); const c = Math.cos(recline); const back = (d, h) => [x, y - 0.06 + c * h - s * d * 0.3, z - 0.16 - s * h - d];
  skin.pillow(x, y - 0.165, z + 0.13, w, 0.17, 0.54, o, { e: 0.4, pitch: -0.1, fine }); skin.pillow(...back(0.05, 0.3), w * 0.98, 0.68, 0.15, o, { e: 0.42, pitch: -recline, fine });
  skin.pillow(...back(0.055, 0.72), w * 0.52, 0.18, 0.1, o, { e: 0.55, pitch: -recline * 0.8, fine });
  if (fine > 0.7) for (const q of [-1, 1]) { skin.pillow(x + q * w * 0.43, y - 0.13, z + 0.12, 0.09, 0.15, 0.46, o, { e: 0.6, pitch: -0.1, fine: 0.6 }); const p = back(-0.03, 0.26); skin.pillow(p[0] + q * w * 0.42, p[1], p[2], 0.09, 0.5, 0.12, o, { e: 0.6, pitch: -recline, fine: 0.6 }); const h = back(0.05, 0.6); skin.tube([[x + q * 0.06, h[1], h[2]], [x + q * 0.06, h[1] + 0.09, h[2] - 0.02]], 0.007, CHROME, 6, true); }
}
function steering(skin, [x, y, z], rim, tilt, lod) {
  const c = Math.cos(tilt); const s = Math.sin(tilt); const at = (a, r, d = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r * c + d * s, z + Math.sin(a) * r * s - d * c]; const n = lod ? 10 : 24; const o = { color: 0x131416, rough: 0.55 };
  skin.tube(steps(0, 2 * Math.PI, n).map((a) => at(a, rim)), 0.014, o, lod ? 4 : 8, true);
  for (const a of [0.12, Math.PI - 0.12, -Math.PI / 2]) skin.tube([at(a, 0.03, -0.015), at(a, rim)], 0.012, o, 5, true);
  if (!lod) { skin.pillow(...at(0, 0, -0.005), 0.13, 0.11, 0.05, o, { e: 0.6, pitch: tilt, fine: 0.8 }); skin.tube([at(0, 0, -0.02), at(0, 0, -0.3)], 0.025, TRIM, 6); }
}
// Seats, dashboard and doors from the inside. S: seat of the driver, see seats.js. rows: z of the benches behind.
export function cabin(skin, { S, W, floor = 0.24, belt, dash, rows = [], cloth = CLOTH, second = true }, lod) {
  const fine = lod ? 0.45 : 0.8; const o = { ao: 0.62, ...cloth }; const w = Math.min(0.52, S.x * 1.38); const [wx, wy, wz] = S.wheel; const T = { ...TRIM, ao: 0.6 };
  seat(skin, S.x, S.y, S.z, S.recline, w, o, fine); if (second) seat(skin, -S.x, S.y, S.z, S.recline, w, o, fine);
  for (const z of rows) { skin.pillow(0, S.y - 0.15, z + 0.14, W * 1.55, 0.18, 0.5, o, { e: 0.3, pitch: -0.1, fine }); skin.pillow(0, S.y + 0.22, z - 0.2, W * 1.5, 0.62, 0.16, o, { e: 0.3, pitch: -0.36, fine }); for (const x of [-0.42, 0.42]) skin.pillow(x * W, S.y + 0.55, z - 0.33, 0.24, 0.14, 0.09, o, { e: 0.55, pitch: -0.3, fine: fine * 0.8 }); }
  // The dashboard runs from the windscreen to in front of the knees, with a hood over the dials.
  const top = dash?.y ?? belt - 0.03; const deep = dash?.z ?? wz + 0.52; skin.pillow(0, top - 0.13, (wz + 0.16 + deep) / 2, W * 1.72, 0.26, deep - wz - 0.16, T, { e: 0.35, fine }); skin.pillow(wx, top + 0.005, wz + 0.24, 0.36, 0.09, 0.24, T, { e: 0.6, fine });
  if (!lod) { skin.place(facing([wx, top + 0.002, wz + 0.118], [0, 0.18, -1]), () => sticker(skin, 'dials', 0.27, 0.075, { kind: K.SIGN, paint: 0 }, 0.004)); skin.box(0, top - 0.12, wz + 0.17, 0.24, 0.16, 0.05, 0.012, { color: 0x0a0b0c, rough: 0.12, ao: 0.6 }, 0, 0.25); }
  skin.pillow(0, floor + 0.17, wz - 0.18, 0.2, 0.3, 1.0, T, { e: 0.3, fine }); steering(skin, S.wheel, S.rim, S.tilt, lod); if (!lod) skin.pillow(0, floor + 0.4, wz - 0.12, 0.045, 0.06, 0.045, T, { e: 0.8, fine: 0.5 });
}
