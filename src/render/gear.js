// What people hold: an umbrella, open or rolled, a drainpipe full of fireworks, a telephone, a paint gun, a microphone.
// Everything is built round the hand: the origin lies in the palm, +y runs along the shaft away from it, +z is below when that points ahead.
import { PROP, weighOne } from './bones.js';
import { curve, TAU, tube } from './cut.js';

export const OPEN = 1; export const ROLLED = 2; export const PIPE = 3; export const PHONE = 4; export const GUN = 5; export const MIC = 6;
const RIBS = 8; export const TOP = 0.74; const { sin, cos, sqrt, max, abs } = Math; // TOP: where the ribs of an umbrella meet

export function gear(s, L, G) {
  const w = weighOne(PROP); const tag = (option, slot, layer) => ({ group: G.held, option, slot, layer });
  const line = (nu, nv, at, r, t, o) => tube(s, nu, nv, at, typeof r === 'function' ? r : () => r, w, t, o);
  // ---- open umbrella: eight ribs with the cloth pulled tight between them ----
  const R = 0.56; const high = (r) => TOP - 0.205 * r ** 2.1; const canopy = tag(OPEN, 8, L.nylon);
  const cloth = (under) => (u, v, o) => {
    const a = u * TAU; const f = abs(((u * RIBS) % 1) * 2 - 1); const between = 1 - f * f; const r = v; const out = R * r * (1 - 0.085 * between * r ** 3);
    o.x = sin(a) * out; o.z = cos(a) * out; o.y = high(r) - 0.02 * between * sin(Math.min(1, r * 1.05) * Math.PI) * 1.3 - under * 0.0025 + 0.014 * between * r ** 6; o.ao = under ? 0.42 + 0.2 * r : 0.86 + 0.14 * f; o.v = r;
  };
  s.add(64, 14, cloth(0), w, canopy, { steps: [1, 2, 0], flip: true }); s.add(64, 14, cloth(1), w, canopy, { steps: [1, 2, 0] });
  s.add(16, 3, cloth(0), w, canopy, { steps: [0, 0, 1], flip: true }); s.add(16, 3, cloth(1), w, canopy, { steps: [0, 0, 1] });
  const steel = tag(OPEN, 7, L.metal);
  for (let k = 0; k < RIBS; k++) {
    const a = (k / RIBS) * TAU; const x = sin(a); const z = cos(a); const rib = (r) => [x * R * r, high(r) - 0.006, z * R * r];
    line(4, 8, (v) => rib(0.02 + v * 1.0), 0.0022, steel, { steps: [1, 0, 0] }); line(4, 4, (v) => { const e = rib(0.5); return [e[0] * v, 0.42 + (e[1] - 0.42) * v, e[2] * v]; }, 0.0018, steel, { steps: [1, 0, 0] }); line(6, 4, (v) => { const e = rib(0.985 + v * 0.045); return e; }, (v) => 0.005 * sqrt(max(0, 1 - (v * 2 - 1) ** 2)), steel, { steps: [1, 0, 0] });
  }
  line(8, 4, (v) => [0, 0.4 + v * 0.05, 0], (v) => 0.013 * (v > 0.9 ? 0.6 : 1), tag(OPEN, 9, L.plain), { steps: [1, 0, 0] });
  for (const option of [OPEN, ROLLED]) {
    const end = option === OPEN ? TOP + 0.075 : 0.79; const t = tag(option, 7, L.metal);
    line(8, 4, (v) => [0, 0.03 + v * (end - 0.03), 0], (v) => (v > 0.99 ? 0.0015 : 0.0058), t, { steps: [1, 1, 2] });
    // The handle: a wooden hook.
    const hook = curve([[0, 0.05, 0], [0.42, -0.105, 0], [0.55, -0.143, 0.011], [0.7, -0.164, 0.037], [0.85, -0.146, 0.064], [1, -0.105, 0.074]]);
    line(8, 24, (v) => [0, hook(v, 1), hook(v, 2)], (v) => 0.0118 * sqrt(max(0, 1 - max(0, abs(v * 2 - 1) - 0.94) ** 2 / 0.0036)), tag(option, 6, L.wood), { steps: [1, 2, 4] });
  }
  // Rolled up: folds wound round the shaft, held by a strap.
  line(16, 32, (v) => [0, 0.075 + v * 0.63, 0], (v, a) => (0.0085 + 0.021 * sin(Math.min(1, v * 1.25 + 0.12) * Math.PI * 0.62) * (1 - v) ** 0.45) * (1 + 0.17 * sin(a * 4 + v * 7)), tag(ROLLED, 8, L.nylon), { steps: [1, 2, 4], dress: (u, v, o) => { o.ao = 0.62 + 0.38 * (0.5 + 0.5 * sin(u * TAU * 4 + v * 7)); } });
  line(16, 4, (v) => [0, 0.28 + v * 0.022, 0], 0.0318, tag(ROLLED, 9, L.plain), { steps: [1, 0, 0] });

  // ---- the drainpipe ----
  const grey = tag(PIPE, 10, L.shell); const dark = tag(PIPE, 9, L.plain); const from = -0.45; const to = 0.7;
  const pipe = curve([[0, from, 0.064], [0.004, from, 0.0665], [0.085, from + 0.1, 0.0665], [0.093, from + 0.108, 0.0555], [0.93, to - 0.075, 0.0555], [0.936, to - 0.07, 0.061], [0.96, to - 0.045, 0.061], [0.966, to - 0.04, 0.0555], [0.996, to, 0.0555], [1, to, 0.05]]);
  const barrel = [0, 0.004, 0.085, 0.093, 0.35, 0.6, 0.93, 0.936, 0.96, 0.966, 0.996, 1];
  s.add(24, barrel.length, (u, v, o) => { const q = barrel[Math.min(barrel.length - 1, Math.round(v * barrel.length))]; const a = u * TAU; const r = pipe(q, 2); o.x = sin(a) * r; o.z = cos(a) * r; o.y = pipe(q, 1); }, w, grey, { steps: [1, 2, 4] });
  for (const [y0, y1, r] of [[from, from + 0.12, 0.05], [to, to - 0.14, 0.049]]) s.add(24, 4, (u, v, o) => { const a = u * TAU; o.x = sin(a) * r * (1 - max(0, v - 0.75) * 4); o.z = cos(a) * r * (1 - max(0, v - 0.75) * 4); o.y = y0 + (y1 - y0) * Math.min(1, v * 1.34); o.ao = 0.55 - 0.5 * Math.min(1, v * 1.3); }, w, dark, { steps: [1, 2, 4], flip: y1 > y0 });
  // Hose clamps, tape, a wooden grip and a shoulder pad.
  const band = (y, wide, r, t) => s.add(24, 4, (u, v, o) => { const a = u * TAU; o.x = sin(a) * (v === 0 || v === 1 ? 0.05 : r); o.z = cos(a) * (v === 0 || v === 1 ? 0.05 : r); o.y = y + wide * Math.min(1, Math.max(0, (v - 0.25) * 2)); }, w, t, { steps: [1, 2, 4] });
  band(0.085, 0.014, 0.0578, tag(PIPE, 7, L.metal)); band(0.165, 0.014, 0.0578, tag(PIPE, 7, L.metal)); band(-0.1, 0.17, 0.0605, tag(PIPE, 9, L.plain)); band(0.42, 0.05, 0.0568, tag(PIPE, 8, L.nylon)); band(0.5, 0.05, 0.0568, tag(PIPE, 8, L.nylon));
  const grip = curve([[0, 0.135, 0.05], [0.25, 0.132, 0.075], [1, 0.1, 0.178]]);
  line(12, 16, (v) => [0, grip(v, 1), grip(v, 2)], (v, a) => (0.0165 + 0.004 * sin(v * 5 + 0.6)) * (1 + 0.18 * cos(a * 2)) * sqrt(max(0.02, 1 - max(0, (v - 0.9) / 0.1) ** 2)), tag(PIPE, 6, L.wood), { steps: [1, 2, 4] });
  // The rocket that looks out of it.
  line(16, 8, (v) => [0, to - 0.03 + v * 0.12, 0], (v) => 0.037 * sqrt(max(0, 1 - (v * 1.0) ** 2.2)), tag(PIPE, 11, L.nylon), { steps: [1, 2, 4] });

  // ---- a telephone ----
  s.add(16, 6, (u, v, o) => { const a = u * TAU; const c = cos(a); const n = sin(a); const r = 1 / (abs(c) ** 8 + abs(n) ** 8) ** 0.125; const k = v < 0.2 ? v / 0.2 : v > 0.8 ? (1 - v) / 0.2 : 1; const e = v > 0.2 && v < 0.8 ? 1 : 0.97; o.x = r * n * 0.036 * k * e; o.y = r * c * 0.074 * k * e + 0.03; o.z = -0.0045 + 0.009 * (v < 0.3 ? 0 : v > 0.7 ? 1 : 0.5) - 0.006; }, w, tag(PHONE, 9, L.shell), { flip: true, steps: [1, 2, 0], rough: [2, 4] });

  // ---- a microphone: a dark handle that widens towards a ball of wire mesh with a ring round it ----
  const neck = curve([[0, -0.085, 0.0095], [0.06, -0.082, 0.0118], [0.7, 0.07, 0.0142], [0.92, 0.108, 0.0205], [1, 0.116, 0.0195]]); line(16, 12, (v) => [0, neck(v, 1), 0], (v) => neck(v, 2) * (v === 0 ? 0.3 : 1), tag(MIC, 9, L.shell), { steps: [1, 2, 4] });
  line(16, 10, (v) => [0, 0.112 + v * 0.054, 0], (v) => 0.0265 * sqrt(max(0, 1 - (v * 1.72 - 0.72) ** 2)), tag(MIC, 7, L.metal), { steps: [1, 2, 2] }); line(16, 4, (v) => [0, 0.13 + v * 0.008, 0], 0.0282, tag(MIC, 9, L.shell), { steps: [1, 1, 2] });

  // ---- the paint gun of the Stadswacht ----
  const g = (slot, layer) => tag(GUN, slot, layer);
  line(12, 8, (v) => [0, 0.02 + v * 0.29, -0.052], (v) => (v > 0.45 ? 0.0115 : 0.021) * (v < 0.02 ? 0.5 : 1), g(9, L.shell), { steps: [1, 2, 4] }); line(12, 8, (v) => [0, 0.004 - v * 0.012, -0.045 + v * 0.105], (v, a) => 0.0155 * (1 + 0.25 * cos(a * 2)) * sqrt(max(0.05, 1 - max(0, (v - 0.92) / 0.08) ** 2)), g(9, L.plain), { steps: [1, 2, 4] });
  line(12, 8, (v) => [0, 0.045 + v * 0.1, -0.1], (v) => 0.034 * sqrt(max(0, 1 - (v * 2 - 1) ** 2)), g(8, L.nylon), { steps: [1, 2, 4] }); line(12, 8, (v) => [0, -0.01 - v * 0.15, -0.045 + 0.02 * v], (v) => 0.02 * sqrt(max(0, 1 - max(0, abs(v * 2 - 1) - 0.75) ** 2 / 0.0625)), g(7, L.metal), { steps: [1, 2, 4] });
}
