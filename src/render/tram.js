// The tram: a low-floor city tram of three sections. Both ends are the same shape; which lamps burn says which way it goes.
import * as THREE from 'three';
import { Skin, curve, steps } from './carskin.js';
import { smooth } from '../core/util.js';
import { K } from './paint.js';
import { SKIN, body } from './carbody.js';
import { art } from './carart.js';
import { PLASTIC, STEEL, badge, crew, driver, sticker, wipers } from './fittings.js';

const W = 1.22; const TEAL = 0x1f6f6b; const u = (z) => (z < -4 ? 3 - Math.atan2(1, -4 - z) * 2 / Math.PI : z > 4 ? Math.atan2(1, z - 4) * 2 / Math.PI : 1 + (4 - z) / 8); // along the side, see plan() in carbody.js
const pane = (z1, z0, y0, y1, k) => [[[z1, y0], [z0, y0], [z0, y1], [z1, y1]], k, [u(z1) - 0.05, u(z0) + 0.05, -1, 9]];
const door = (z) => [pane(z + 0.62, z + 0.03, 0.44, 2.52, 0.07), pane(z - 0.03, z - 0.62, 0.44, 2.52, 0.07)];
const window = (a, b) => pane(a, b, 1.2, 2.5, 0.11);
const joint = (z1, z0) => pane(z1, z0, 0.34, 1.05, 0.03); // round a panel of the skirt
const inside = curve([0.2, 1.1, 2.5, 2.9], [W - 0.07, W - 0.03, W - 0.08, W - 0.22], false); // half the width inside, at a height
const flat = 40; // how square an end is that joins another section
const SEAL = [[[2.48, -1], [4, -1], [4, 4], [2.48, 4]], 0.02]; const FORE = [SEAL[0].map(([a, y]) => [3 - a, y]).reverse(), 0.02]; // and the rubber round it
const line = (nose, w, y, r, end = flat) => [[nose[0], nose[1], -4, -5], [w, w, w], [end === flat ? flat : end, flat], Array(7).fill(y), [r, r, r]];
const PARTS = {
  end: {
    columns: [[16, 20, 8], [9, 16, 4], [6, 16, 4], [4, 4, 2]],
    lines: [line([4.8, 4], W - 0.05, 0.2, 0.03, 2.7), line([4.92, 4], W - 0.015, 0.32, 0.04, 2.7), line([5, 4], W, 0.95, 0.1, 2.6), line([4.99, 4], W, 1.06, 0.03, 2.6), line([4.97, 4], W - 0.002, 1.12, 0.02, 2.6), line([4.95, 3.9], W - 0.004, 1.15, 0.01, 2.6), line([4.32, 3.5], W - 0.05, 2.6, 0.06, 2.7), line([3.8, 3.2], W - 0.22, 2.98, 0.2, 2.8), line([3, 2.6], 0, 3.05, 0, 3)],
    parts: {
      posts: [0.7, 2.96], blind: true, bposts: [], win: { side: [6.1, 7.8, 9, 9], screen: [6.1, 7.86, 0.02] },
      panes: [window(3.62, 3.35), ...door(2.5), window(1.72, 0.06), window(-0.06, -1.72), ...door(-2.5), window(-3.28, -4.72)], frames: [[[[0.92, 1.13], [2.93, 1.13], [2.93, 2.6], [0.92, 2.6]], 0.06], pane(3.18, 1.82, 0.38, 2.6, 0.06), pane(-1.82, -3.18, 0.38, 2.6, 0.06)], seals: [SEAL], cab: 3.3,
      bands: [[[[0.4, 0.1], [4, 0.1], [4, 0.98], [0.4, 0.98]], 0.02, TEAL], [[[0.98, 2.7], [4, 2.7], [4, 2.79], [0.98, 2.79]], 0.02, 0xf2b632], [[[-1, 0.1], [0.9, 0.1], [0.9, 0.97], [0.6, 1.07], [-1, 1.07]], 0.02, TEAL]], bogie: [-1.45, 1.45, 0.56],
      doors: [joint(1.76, 0), joint(0, -1.76), joint(-3.24, -4.88)], face: { lamp: [[[0.4, 0.66], [0.66, 0.68], [0.72, 0.82], [0.44, 0.79]], 0.04], tail: [[[0.42, 0.52], [0.66, 0.54], [0.67, 0.61], [0.43, 0.59]], 0.02], skirt: [[[-1, 0.1], [0.9, 0.1], [0.9, 0.3], [-1, 0.3]], 0.03] }, bumper: [[[-1, 0], [0.86, 0], [0.86, 0.44], [-1, 0.44]]],
    },
  },
  middle: {
    columns: [[8, 20, 8], [4, 16, 4], [4, 16, 4], [2, 4, 2]],
    lines: [[W - 0.05, 0.2, 0.03], [W - 0.015, 0.32, 0.04], [W, 0.95, 0.1], [W, 1.06, 0.03], [W - 0.002, 1.12, 0.02], [W - 0.004, 1.15, 0.01], [W - 0.05, 2.6, 0.06], [W - 0.22, 2.98, 0.2], [0, 3.05, 0]].map(([w, y, r]) => line([5, 4], w, y, r)),
    parts: {
      posts: [0.06, 2.96], blind: true, bposts: [], win: { side: [6.1, 7.8, 9, 9], screen: [6.1, 7.86, 9] },
      panes: [window(4.72, 3.28), ...door(2.5), window(1.72, 0.06), window(-0.06, -1.72), ...door(-2.5), window(-3.28, -4.72)], frames: [[[[0.07, 1.13], [2.93, 1.13], [2.93, 2.6], [0.07, 2.6]], 0.06], pane(3.18, 1.82, 0.38, 2.6, 0.06), pane(-1.82, -3.18, 0.38, 2.6, 0.06)], seals: [SEAL, FORE],
      bands: [[[[-1, 0.1], [4, 0.1], [4, 0.98], [-1, 0.98]], 0.05, TEAL], [[[-1, 2.7], [4, 2.7], [4, 2.79], [-1, 2.79]], 0.02, 0xf2b632]], bogie: [-1.45, 1.45, 0.56], face: {}, doors: [joint(1.76, 0), joint(0, -1.76), joint(-3.24, -4.88), joint(4.88, 3.24)], bumper: [],
    },
  },
};
const ROOM = { kind: K.NIGHT, paint: 0.3 }; // the light of the lamps inside, which nothing else gives
const IN = { ...ROOM, color: 0xb9b6ab, rough: 0.8, ao: 0.6 }; const FLOOR = { ...ROOM, color: 0x3c4144, rough: 0.9, ao: 0.5 }; const SEAT = { ...ROOM, color: 0x1c5a5a, rough: 0.9, ao: 0.6 }; const CAB = { color: 0x26282a, rough: 0.8, ao: 0.5 }; const POLE = { ...ROOM, color: 0xe8b21c, rough: 0.35, ao: 0.8 }; const LIGHT = { color: 0xfff2dc, rough: 0.5, kind: K.NIGHT }; const DARK = { color: 0x101113, rough: 0.9, ao: 0.4 }; const ROOF = { color: 0x8a8f92, rough: 0.6, metal: 0.3 };

for (const k in PARTS) PARTS[k] = { wipe: k === 'end' ? 0.8 : 0, bulbs: [[0.5, 0.735, 0.055], [0.61, 0.75, 0.055]], w: W * 2, l: 10, h: 3.2, zF: 4, zR: -4, arches: [], deck: 4, fine: [0.002, 0.005, 0.02, 0.06], bow: [0, 0, 0], glass: [0.05, 0, 0], g: [[0, 0.5, 1, 1.5, 2, 2.5, 3], [0, 0.5, 1, 1.5, 2, 2.5, 3]], pane: { color: 0x0e1517, rough: 0.03, ao: 0.3 }, lining: IN, ...PARTS[k] };

export function tram(part, lod) {
  const t = PARTS[part]; const out = { solid: new Skin(), glass: new Skin() }; const { solid } = out; const s = body(out, t, lod); const end = part === 'end'; const near = !lod; const box = (x, y, z, w, h, d, o, r = 0.01) => solid.box(x, y, z, w, h, d, r, o); const across = (z, f, y0, y1, o, [w, lo, hi] = [0, 2.5, 2.5]) => { for (const [us, ys] of [[[-1, 1], [y0, 1.1, lo]], [[-1, 1], [hi, y1]], ...(w ? [[[-1, -w], [lo, hi]], [[w, 1], [lo, hi]]] : [])]) solid.sheet((a, y) => [f * a * inside(y), y, z], us, ys, o); }; const pair = (fn) => { const a = solid.size; const b = solid.i.length; fn(); solid.mirror(a, b); };
  // Ends that join the next section, floor from below, bogie. A wall across faces forward (1) or back (-1), and may have a window in it.
  for (const k of end ? [-1] : [-1, 1]) { across(k * 5.004, k, 0.22, 2.9, DARK); if (lod < 2) across(k * 4.94, -k, 0.36, 2.76, IN); }
  box(0, 0.3, end ? -0.3 : 0, W * 2 - 0.12, 0.05, 9.2, DARK, lod > 2 ? 0 : 0.01);
  const arms = (n) => { // the pantograph
    const o = { color: 0x24272a, rough: 0.5, metal: 0.5 }; const bow = (z) => solid.tube([[0, 5.38, z], [0.62, 5.38, z], [0.86, 5.3, z], [0.98, 5.15, z]], 0.02, o, n); const bar = (w, y, z, r) => solid.tube([[-w, y, z], [w, y, z]], r, o, n);
    pair(() => { if (n > 3) box(0.45, 3.2, 0.2, 0.06, 0.16, 1.5, o); solid.tube([[0.4, 3.3, -0.35], [0.12, 4.42, 0.75]], 0.03, o, n); solid.tube([[0.12, 4.42, 0.75], [0.3, 5.3, -0.5]], 0.018, o, n); bow(-0.62); if (n > 3) bow(-0.38); }); if (n > 3) { bar(0.42, 3.3, -0.35, 0.035); bar(0.14, 4.42, 0.75, 0.03); bar(0.32, 5.3, -0.5, 0.02); pair(() => { solid.tube([[0.3, 5.37, -0.62], [0.3, 5.31, -0.5], [0.3, 5.37, -0.38]], 0.014, o, n); for (const z of [-0.45, 0.85]) box(0.45, 3.08, z, 0.09, 0.14, 0.09, o); }); }
  };
  if (end) { // the sign with line and destination, mirrors, and whoever drives it
    solid.place(s.spot(0, 2.5, lod > 1 ? 0.02 : -0.08), () => { if (lod < 2) box(0, 0, 0, 1.36, 0.2, 0.02, { color: 0x060708, rough: 0.15 }); sticker(solid, 'tram', 1.28, 0.13, { kind: K.SIGN, paint: 0, rough: 0.2 }, 0.0115); });
    pair(() => { const e = s.spot(0.86, 2.3).elements; if (lod < 3) solid.tube([[e[12] - 0.02, 2.42, e[14]], [e[12] + 0.16, 2.44, e[14] + 0.16]], 0.013, PLASTIC, lod > 1 ? 3 : 6); if (lod > 1) box(e[12] + 0.17, 2.24, e[14] + 0.17, 0.1, 0.36, 0.09, PLASTIC, 0); else solid.pillow(e[12] + 0.17, 2.24, e[14] + 0.17, 0.1, 0.36, 0.09, PLASTIC, { e: 0.5, fine: 0.6 }); }); driver(solid, { x: 0, y: 1.02, z: 3.62 }, true);
  }
  if (lod > 2) { for (const [z, l] of end ? [[1.2, 2.2], [-2.4, 3]] : [[3, 2.6], [-2.6, 3.4]]) box(0, 3.24, z, 1.5, 0.3, l, ROOF, 0); if (!end) arms(3); return out; }
  box(0, 0.36, 0, 1.4, 0.3, 2.7, DARK);
  pair(() => { solid.quad([W - 0.44, 0.2, 1.45], [W - 0.44, 0.2, -1.45], [W - 0.44, 0.58, -1.45], [W - 0.44, 0.58, 1.45], DARK); for (const z of [-0.88, 0.88]) solid.place(new THREE.Matrix4().makeTranslation(W - 0.32, 0.29, z), () => { const n = [32, 16, 8][lod]; solid.turn([[0.03, 0.001], [0.03, 0.06], [0.005, 0.075], [-0.02, 0.1], [-0.02, 0.225], [0, 0.24]], { color: 0x34373a, rough: 0.7, metal: 0.3, ao: 0.6 }, n); solid.turn([[0, 0.24], [0, 0.28], [-0.012, 0.29], [-0.1, 0.29]], { ...STEEL, ao: 0.7 }, n); }); if (lod < 2) box(W - 0.24, 0.36, 0, 0.1, 0.18, 2.3, { ...DARK, ao: 0.8 }, 0.04); });
  // On the roof: boxes with grilles behind a low screen, and on the middle section the pantograph.
  for (const [z, l] of end ? [[1.2, 2.2], [-2.4, 3]] : [[3, 2.6], [-2.6, 3.4]]) { box(0, 3.24, z, 1.5, 0.3, l, ROOF, 0.05); if (near) for (let k = -4; k <= 4; k++) for (const x of [-0.76, 0.76]) box(x, 3.25, z + (k * l) / 10, 0.012, 0.18, l / 14, DARK, 0.002); }
  { // The screens rise out of the roof behind the front, and end where the next section begins.
    const [z0, z1] = [end ? 3.2 : 4.9, -4.9]; const S = [[0, 0], [0.05, 0.6], [0.08, 0.93], [0.11, 1], [0.14, 0.93], [0.14, 0]]; const at = (k, v) => { const i = Math.min(4, Math.floor(v)); const [a, h] = [0, 1].map((j) => S[i][j] + (S[i + 1][j] - S[i][j]) * (v - i)); return [W - 0.24 - a, 2.94 + h * 0.38 * (end ? smooth(0, 0.14, k) : 1), z0 + (z1 - z0) * k]; };
    pair(() => { solid.sheet(at, end ? [0, 0.03, 0.06, 0.09, 0.12, 0.14, 1] : [0, 1], [[0, 1, 2, 3, 4, 5], [0, 2, 3, 5], [0, 3, 5]][lod], SKIN); for (const k of end ? [1] : [0, 1]) solid.sheet((v, q) => { const [a, b] = [at(k, 2.5 - v), at(k, 2.5 + v)]; const f = k ? q : 1 - q; return a.map((c, i) => c + (b[i] - c) * f); }, [2.5, 1.5, 0.5], [0, 1], SKIN); });
  }
  if (!end) arms(6);
  if (lod < 2) { // inside: lit at night
    const back = -4.9; const front = end ? 3.3 : 4.9; const len = front - back; const mid = (front + back) / 2; const y0 = 0.37; const y1 = 2.76; for (const [x, a, b] of [[W - 0.05, front, 1.46], [0.76, 1.46, -1.46], [W - 0.05, -1.46, back]]) solid.quad([-x, y0, a], [x, y0, a], [x, y0, b], [-x, y0, b], FLOOR); solid.quad([W - 0.16, y1, front], [-W + 0.16, y1, front], [-W + 0.16, y1, back], [W - 0.16, y1, back], IN);
    pair(() => { box(0.65, 0.53, 0, 0.22, 0.34, 2.7, IN, 0.03); box(0.86, 0.64, 0, 0.62, 0.12, 2.7, IN, 0.03); box(0.55, y1 - 0.02, mid, 0.16, 0.03, len - 0.6, LIGHT, 0.004); for (const [a, b] of end ? [[1.82, -1.82], [-3.18, back]] : [[front, 3.18], [1.82, -1.82], [-3.18, back]]) solid.quad([W - 0.06, y0, b], [W - 0.06, y0, a], [W - 0.06, 1.14, a], [W - 0.06, 1.14, b], IN); });
    if (end) { for (const [d, o] of [[1, CAB], [-1, IN]]) across(front + d * 0.02, d, y0, y1, o, [0.62, 1.42, 2.3]); out.glass.quad([-0.72, 1.42, front], [0.72, 1.42, front], [0.72, 2.3, front], [-0.72, 2.3, front], { color: 0x0b1012, rough: 0.05, ao: 0.45 }); solid.pillow(0, 1.02, 4.32, 1.8, 0.36, 0.8, CAB, { e: 0.3, fine: 0.7 }); solid.pillow(0, 0.9, 3.6, 0.5, 0.14, 0.5, CAB, { fine: 0.6 }); solid.pillow(0, 1.3, 3.4, 0.5, 0.8, 0.13, CAB, { fine: 0.6 }); crew(solid, [0, 1.02, 3.62], 0.42, { coat: 0x1c2a3c, hat: { color: 0x2a1d14, rough: 0.9 }, fine: near ? 1 : 0.6 }); }
    const rows = [1.35, 0.55, -0.3, -1.1, -3.6, -4.35, ...(end ? [] : [4.35, 3.6])]; for (const [i, z] of rows.entries()) for (const x of [0.86, 0.42, -0.86]) { const f = i % 2 ? -1 : 1; solid.box(x, 0.82, z, 0.42, 0.08, 0.42, 0.03, SEAT); solid.box(x, 1.16, z - f * 0.21, 0.42, 0.66, 0.07, 0.028, SEAT, 0, -0.12 * f); const on = Math.abs(z) < 1.4 && Math.abs(x) > 0.5 ? 0.69 : y0; if (near) box(x, (on + 0.79) / 2, z, 0.06, 0.79 - on, 0.3, { ...IN, color: 0x55585a }); }
    // Passengers. Which of these seats are taken differs from tram to tram (see NIGHT in paint.js).
    for (const [k, [i, x]] of [[0, 0.86], [0, -0.86], [1, 0.42], [2, 0.86], [1, -0.86], [3, 0.86], [3, -0.86], [4, 0.42], [4, -0.86], [5, 0.86], ...(end ? [] : [[6, -0.86], [6, 0.42], [7, 0.86]])].entries()) {
      const look = (list) => list[(k * 5 + (end ? 0 : 3)) % list.length]; crew(solid, [x, 0.95, rows[i]], 0, { coat: look([0x26324a, 0x5c2f2b, 0x3c4630, 0x6f675a, 0x202226, 0x7d6030, 0x46587a, 0x8c867a]), hat: { color: look([0x15100c, 0x5b4024, 0x9a9488, 0x2a1d14, 0xb08a52, 0x7a2f24, 0x1d2a33]), rough: 0.9, ao: 0.8 }, skin: look([0xd0a184, 0xb4835f, 0x7c5236]), fine: near ? 0.6 : 0.3, turn: i % 2 ? Math.PI : 0, feet: Math.abs(rows[i]) < 1.4 && Math.abs(x) > 0.5 ? 0.21 : 0.54, kind: K.NIGHT, paint: 0.33 + k / 100 });
    }
    if (near) pair(() => { for (const z of [1.78, -1.78, -3.2, ...(end ? [] : [3.2])]) solid.tube([[W - 0.18, y0, z], [W - 0.18, y1, z]], 0.017, POLE, 6, true); solid.tube([[0.34, 2.2, front - 0.02], [0.34, 2.2, back + 0.02]], 0.014, POLE, 6, true); for (const z of steps(front - 0.5, back + 0.5, 6)) solid.tube([[0.34, 2.2, z], [0.34, y1, z]], 0.009, POLE, 5, true); });
  }
  if (lod < 2) { // lettering on the skirt and a sign in a window, on both sides
    const side = (name, z, y, w, h, x, o) => { const [a, b, c, d] = art(name); for (const k of [1, -1]) solid.sheet((p, q) => [k * x(y + q * h), y + q * h, k * (z + (0.5 - p) * w)], [0, 1], [0, 1], o, (p, q) => [a + (c - a) * p, b + (d - b) * q]); };
    const on = (y) => W - 0.0125 + ((y - 0.32) / 0.63) * 0.015; // just in front of the side
    for (const [n, z] of [['carrier', 0.86], ['motto', -0.86]]) side(n, z, 0.63, 1.45, 0.17, on, { ...SKIN, kind: K.DECAL, paint: 0, color: TEAL });
    side('tram', 0.89, 2.31, 1.3, 0.132, () => W - 0.11, { kind: K.SIGN, paint: 0, rough: 0.2 }); for (const k of [1, -1]) box(k * (W - 0.125), 2.376, k * 0.89, 0.026, 0.17, 1.36, DARK);
    if (near) pair(() => { for (const z of [2.5, -2.5]) solid.place(s.spot(u(z), 1.24, 0.004), () => solid.pillow(0, 0, 0, 0.062, 0.062, 0.02, { color: 0x27a85a, rough: 0.4, kind: K.NIGHT }, { fine: 0.5 })); });
  }
  if (!end || lod > 1) return out;
  pair(() => { for (const [a, y, r] of t.bulbs) solid.place(s.spot(a, y, -0.045), () => solid.pillow(0, 0, 0, r * 2, r * 2, r * 1.3, { color: 0xfff1dc, rough: 0.12, kind: K.HEAD, paint: 0.6 }, { e: 0.95, fine: near ? 0.8 : 0.5 })); });
  wipers(solid, s, t, lod);
  solid.box(0, 0.42, 4.92, 0.5, 0.16, 0.1, 0.03, PLASTIC); solid.place(s.spot(0, 0.88, 0.003), () => badge(solid, 'sjouwer', 0.16, near, { paint: 0, color: TEAL }));
  return out;
}

// The folds between two sections. The shader stretches and bends them (see BELLOWS in paint.js).
export function bellows(lod) {
  const solid = new Skin(); const n = [27, 11][lod]; const half = 0.3; const w = 1.1; const [y0, y1] = [0.42, 2.98]; const h = (y1 - y0) / 2;
  const ring = (a, r) => { const c = Math.cos(a); const s = Math.sin(a); const k = (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (-1 / 7); return [s * k * (w - r), y0 + h - c * k * (h - r)]; };
  const fold = (v) => 0.075 * Math.abs(((v / half) * 4.5 + 100.5) % 1 * 2 - 1); const a = solid.size; const b = solid.i.length;
  solid.sheet((u, v) => { const [x, y] = ring(u, fold(v)); return [x, y, v]; }, steps(0, Math.PI, [28, 14][lod]), steps(-half, half, n * 2), (u, v) => ({ color: 0x17181a, rough: 0.85, kind: K.BELLOWS, ao: 0.35 + 0.65 * (1 - fold(v) / 0.075) })); solid.mirror(a, b); solid.box(0, 0.3, 0, 1.3, 0.22, 1.3, 0.03, DARK); // and the joint below
  return { solid };
}
