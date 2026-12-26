// Ornaments for house fronts: mouldings, doors, steps, balconies, bay windows, turrets, dormers, chimneys.
// Positions are on a Face: u to the right, v up, w towards the street.
import { BACK, BOTTOM, FRONT, Face, LEFT, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { number } from './adverts.js';
import { TAU } from '../core/util.js';

const { PLAIN, ZINC } = CLOTH;
export const IRON = skin(0x14171a, PLAIN, 0.45, 0.5);
export const STEEL = skin(0x9aa0a4, PLAIN, 0.35, 0.8);
export const LEAD = skin(0x6d7478, ZINC, 0.5, 0.4);
const PIPE = skin(0x60625f, PLAIN, 0.6);
const BULB = skin(0xffcf90, PLAIN, 0.4, 0, -2.2);
export const wood = (c) => skin(c, PLAIN, 0.42);
export const stone = (c) => skin(c, PLAIN, 0.85);
// Lighter or darker; never so light that the hue is lost.
export const tint = (hex, k) => { const most = Math.max(hex >> 16, (hex >> 8) & 255, hex & 255, 1); return [16, 8, 0].reduce((s, b) => s + (Math.round(((hex >> b) & 255) * Math.max(0, Math.min(k, 255 / most))) << b), 0); };
export const blend = (a, b, t) => [16, 8, 0].reduce((s, k) => s + (Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k), 0);

// A storey, or several alike: one look for every bay from left to right. Equal neighbours share a patch. Only the top one is in the shade of the eaves.
export function storey(f, v0, v1, looks, rows = 1, u0 = 0, u1 = f.len) {
  const cw = (u1 - u0) / looks.length; const open = v1 < f.h - 0.1 ? { eaves: 0 } : null;
  for (let i = 0, j; i < looks.length; i = j) { j = i + 1; while (j < looks.length && looks[j] === looks[i]) j++; f.patch(u0 + i * cw, v0, u0 + j * cw, v1, { ...looks[i], ...open }, j - i, rows); }
}
export const blank = (look) => ({ ...look, w: 0 });
// Places a window with its lower edge at foot in a bay h high.
export const from = (look, h, foot) => ({ ...look, lift: foot + look.h / 2 - h / 2 });

// How the fronts of homes are divided; the gardens before them go by it too. The door of a house is at one end, in a hall dw wide; a front of flats has m bays, with the entrance in the middle one, or in the first when there are few.
export function homeDoor(b, W) { const left = b.seed % 2 === 0; const dw = Math.min(1.9, W * 0.34); return { left, dw, door: left ? dw / 2 : W - dw / 2 }; }
export function flatBays(W) { const m = Math.max(2, Math.round(W / 3.3)); return { m, middle: m > 3 ? m >> 1 : 0 }; }
// A moulding in three steps, the top one sticking out most, with blocks under it.
export function cornice(f, v, h, out, s, blocks = 0) {
  const { big, small } = f.c; const [u0, u1] = [0, f.len];
  f.box(big, u0, v, 0, u1, v + h * 0.3, out * 0.28, s, BACK, 0.75); f.box(big, u0 - 0.02, v + h * 0.3, 0, u1 + 0.02, v + h * 0.66, out * 0.45, s, BACK | BOTTOM | TOP, 0.55, 0.45); f.box(big, u0 - 0.04, v + h * 0.66, 0, u1 + 0.04, v + h, out, s, BACK, 0.9);
  if (blocks) { const n = Math.round((u1 - u0) / blocks); for (let i = 0; i <= n; i++) { const u = u0 + 0.07 + ((u1 - u0 - 0.14) * i) / n; f.box(small, u - 0.07, v + h * 0.12, out * 0.28, u + 0.07, v + h * 0.66, out * 0.9, s, BACK | TOP, 0.8, 0.5); } }
}
// A strip whose ends slant, so that it meets the one round the corner. hem: how much longer it gets per metre outwards at the left and at the right.
export const strip = (f, u0, u1, v0, v1, out, s, [l, r], low = 1) => f.prism(f.c.big, [[u1, 0], [u1 + r * out, out], [u0 - l * out, out], [u0, 0]], v0, v1, s, false, low);
export const band = (f, v, h, out, s, u0 = 0, u1 = f.len) => f.box(f.c.big, u0, v, 0, u1, v + h, out, s, BACK, 0.8);

// Stone along the top of an outline of points [u, v], from right to left, between w0 and w1.
export function coping(f, pts, w0, w1, t, s) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1]; const [c, d] = pts[i]; const l = Math.hypot(c - a, d - b); if (l < 0.02) continue;
    const du = (c - a) / l; const dv = (d - b) / l; const e = t * 0.45; const P = [a - du * e, b - dv * e]; const Q = [c + du * e, d + dv * e]; const O = [P[0] + dv * t, P[1] - du * t]; const R = [Q[0] + dv * t, Q[1] - du * t];
    for (const [q, k] of [[[[Q, w1], [P, w1], [O, w1], [R, w1]], 1], [[[R, w1], [O, w1], [O, w0], [R, w0]], 1], [[[P, w0], [Q, w0], [R, w0], [O, w0]], 1], [[[P, w1], [Q, w1], [Q, w0], [P, w0]], 0.6]]) f.poly(f.c.big, q.map(([p, w]) => [p[0], p[1], w]), s, k);
  }
}

// The look of a bay with a front door: closed panels below, a fanlight above.
export const doorway = (look, h, foot, color, o = {}) => from({ ...look, w: 1.08, h: 2.75, sill: false, lintel: look.lintel === 2 ? 2 : 0, across: 2, up: 2, transom: 0.79, above: 1, apron: 1, trim: color, wood: 0.09, bar: 0.05, room: 3, drape: 0, share: 1, deep: 0.24, joints: false, ...o }, h, foot);
// A number on a small enamel plate.
export function plate(f, n, u, v) { f.box(f.c.small, u - 0.1, v, 0, u + 0.1, v + 0.16, 0.014, skin(0x1f3350, PLAIN, 0.25)); number(f, n, u - (n > 9 ? 0.068 : 0.034), v + 0.02, 0.12, PLAIN, 0xf0ece0, 0.019); }
// Step, bell and number of a door with its foot at v.
export function doorSet(f, u, v, w = 1.08, n = 0) {
  if (n) plate(f, n, u + w / 2 + 0.22, v + 1.56);
  const o = f.c.small; const b = Math.min(u + w / 2 + 0.205, f.len - 0.06); f.box(o, u - w / 2 - 0.06, v, 0, u + w / 2 + 0.06, v + 0.05, 0.03, stone(0x8a8880)); f.box(o, b - 0.035, v + 1.2, 0, b + 0.035, v + 1.34, 0.02, skin(0xb08a3c, PLAIN, 0.3, 0.9), 63 - FRONT - LEFT); f.box(o, b - 0.02, v + 1.25, 0.02, b + 0.02, v + 1.29, 0.022, skin(0x1a1a1a), 63 - FRONT);
}
// Pilasters and a small roof round a door.
export function surround(f, u, v, w, h, s, fancy) {
  const { big } = f.c; const a = w / 2; for (const k of [-1, 1]) { const x = u + k * (a + 0.13); f.box(big, x - 0.12, v, 0, x + 0.12, v + h, 0.1, s, BACK | BOTTOM | TOP, 0.8, 0.9); f.box(big, x - 0.15, v, 0, x + 0.15, v + 0.3, 0.14, s, BACK | BOTTOM, 0.7); }
  f.box(big, u - a - 0.27, v + h, 0, u + a + 0.27, v + h + 0.26, 0.12, s, BACK, 0.7); f.box(big, u - a - 0.36, v + h + 0.26, 0, u + a + 0.36, v + h + 0.38, 0.32, s, BACK, 0.8);
  if (fancy) { const top = v + h + 0.38; f.poly(big, [[u - a - 0.34, top, 0.2], [u + a + 0.34, top, 0.2], [u, top + 0.42, 0.2]], s); f.poly(big, [[u + a + 0.36, top, 0.3], [u + a + 0.36, top, 0], [u, top + 0.5, 0], [u, top + 0.5, 0.3]], s); f.poly(big, [[u, top + 0.5, 0.3], [u, top + 0.5, 0], [u - a - 0.36, top, 0], [u - a - 0.36, top, 0.3]], s); }
}
// Steps along the wall up to a door at height v; they go down towards dir.
export function stoop(f, u, v, dir, s) {
  const { big } = f.c; const w = 1.36; const out = 0.57; const n = Math.max(2, Math.round(v / 0.18)); const run = 0.27;
  f.box(big, u - w / 2, 0, 0, u + w / 2, v, out, s, BACK | BOTTOM, 0.6); f.box(big, u - w / 2 - 0.03, v - 0.05, 0, u + w / 2 + 0.03, v + 0.02, out + 0.02, s, BACK, 0.8);
  for (let i = 1; i < n; i++) { const a = u + dir * (w / 2 + (i - 1) * run); f.box(big, Math.min(a, a + dir * run), 0, 0, Math.max(a, a + dir * run), v * (1 - i / n), out, s, BACK | BOTTOM, 0.65); }
  const e = u + dir * w / 2; const g = e + dir * (n - 1) * run; const l = (p, q, y0, y1) => (dir > 0 ? f.rail([p, y0, out - 0.03], [q, y1, out - 0.03], 0.9, IRON, 0) : f.rail([q, y1, out - 0.03], [p, y0, out - 0.03], 0.9, IRON, 0));
  f.rail([u - w / 2, v, out - 0.03], [u + w / 2, v, out - 0.03], 0.9, IRON, 1); l(e, g, v, v / n); f.rail([u - dir * (w / 2 - 0.02), v, 0.02], [u - dir * (w / 2 - 0.02), v, out - 0.03], 0.9, IRON, 0);
  f.post(f.c.small, g, 0, out - 0.03, 0.03, 0.03, 1.05, 6, IRON); f.post(f.c.small, e, v, out - 0.03, 0.026, 0.026, 0.98, 6, IRON);
}

export function balcony(f, u0, u1, v, out, s, pattern) {
  const { big, small } = f.c; f.box(big, u0, v - 0.16, 0, u1, v, out, s, BACK, 0.55, 0.9); f.box(big, u0 - 0.03, v - 0.05, 0, u1 + 0.03, v + 0.01, out + 0.03, s, BACK | BOTTOM);
  f.rail([u0 + 0.03, v, out - 0.04], [u1 - 0.03, v, out - 0.04], 1, IRON, pattern); f.rail([u0 + 0.03, v, 0], [u0 + 0.03, v, out - 0.04], 1, IRON, pattern); f.rail([u1 - 0.03, v, out - 0.04], [u1 - 0.03, v, 0], 1, IRON, pattern);
  for (const u of [u0 + 0.2, u1 - 0.2]) { f.poly(small, [[u + 0.07, v - 0.16, 0], [u + 0.07, v - 0.62, 0], [u + 0.07, v - 0.5, out * 0.22], [u + 0.07, v - 0.16, out * 0.75]].reverse(), s, 0.7); f.poly(small, [[u - 0.07, v - 0.16, 0], [u - 0.07, v - 0.62, 0], [u - 0.07, v - 0.5, out * 0.22], [u - 0.07, v - 0.16, out * 0.75]], s, 0.7); f.poly(small, [[u - 0.07, v - 0.5, out * 0.22], [u + 0.07, v - 0.5, out * 0.22], [u + 0.07, v - 0.16, out * 0.75], [u - 0.07, v - 0.16, out * 0.75]], s, 0.6); }
}

// What a bay stands on: mouldings that step back towards the wall. ring(k): the outline, with k from 0 at the top to 1 at the bottom.
function corbel(f, ring, v, h, s, round = false) {
  const o = f.c.big; for (const [k, top, low] of [[0, 0, 0.3], [0.3, 0.3, 0.56], [0.62, 0.56, 0.78], [1, 0.78, 1]]) { const P = ring(k); const [y0, y1] = [v - h * low, v - h * top]; for (let i = 0; i < P.length - (round ? 0 : 1); i++) { const [a, c] = P[i]; const [b, d] = P[(i + 1) % P.length]; f.poly(o, [[b, y0, d], [a, y0, c], [a, y1, c], [b, y1, d]], s, 0.9 - k * 0.2); } f.poly(o, P.map(([u, w]) => [u, y0, w]), s, 0.6 - k * 0.1); }
}
// A bay window with slanted sides, from v0 to v1, on a tapering foot and with a small roof.
export function bay(f, u, v0, v1, w, out, look, rows, s) {
  const { big } = f.c; const a = w / 2; const k = out * 0.75; const foot = (g) => [[u + a + g, 0], [u + a - k + g * 0.6, out + g], [u - a + k - g * 0.6, out + g], [u - a - g, 0]]; const P = foot(0);
  for (let i = 0; i < 3; i++) { const p = f.at(P[i][0], v0, P[i][1]); const q = f.at(P[i + 1][0], v0, P[i + 1][1]); const g = new Face(f.c, [p[0], p[2]], [q[0], q[2]], p[1], v1 - v0); const wide = i === 1; g.patch(0, 0, g.len, g.h, { ...look, w: g.len - (wide ? 0.34 : 0.28), h: (v1 - v0) / rows - 1.02, lift: 0.14, across: wide ? 2 : 1, above: wide ? 2 : 1, sill: false, lintel: 0, rise: 0, deep: 0.08, share: 1 }, 1, rows); }
  corbel(f, (k) => foot(0.03 - k * 0.42), v0, 0.56, stone(0xb8ae9c));
  const h = (v1 - v0) / rows; for (let i = 0; i < rows; i++) f.prism(big, foot(0.04), v0 + i * h - 0.02, v0 + i * h + 0.14, s, false, 0.8);
  f.prism(big, foot(0.06), v1 - 0.12, v1 + 0.06, s, false, 0.7); f.prism(big, foot(0.16), v1 + 0.06, v1 + 0.18, s, false, 0.6);
  const R = foot(0.1); const T = [[u + a * 0.7, 0], [u + a * 0.45, out * 0.35], [u - a * 0.45, out * 0.35], [u - a * 0.7, 0]]; for (let i = 0; i < 3; i++) f.poly(big, [[R[i + 1][0], v1 + 0.18, R[i + 1][1]], [R[i][0], v1 + 0.18, R[i][1]], [T[i][0], v1 + 0.62, T[i][1]], [T[i + 1][0], v1 + 0.62, T[i + 1][1]]], LEAD); f.poly(big, [...T].reverse().map(([x, z]) => [x, v1 + 0.62, z]), LEAD);
}

// A round corner tower over a cut-off corner: c is that short wall. It starts at v0 and ends in a pointed roof above v1.
export function turret(f, v0, v1, look, rows, s, slate) {
  const { big } = f.c; const r = Math.max(1.5, f.len * 0.52); const cu = f.len / 2; const cw = -r * 0.42; const ring = (k) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = ((3.5 - i) / 8) * TAU; return [cu + Math.sin(a) * k, cw + Math.cos(a) * k]; });
  const P = ring(r / Math.cos(TAU / 16));
  for (let i = 0; i < 8; i++) { const p = f.at(P[i][0], v0, P[i][1]); const q = f.at(P[(i + 1) % 8][0], v0, P[(i + 1) % 8][1]); const g = new Face(f.c, [p[0], p[2]], [q[0], q[2]], p[1], v1 - v0); g.patch(0, 0, g.len, g.h, { ...look, w: g.len * 0.58, across: 1, above: 1, sill: true, eaves: 0.4 }, 1, rows); }
  corbel(f, (q) => ring((r * (1 - q * 0.62)) / Math.cos(TAU / 16)), v0, 1, s, true);
  const k = 1 / Math.cos(TAU / 16); f.prism(big, ring((r + 0.07) * k), v0 - 0.02, v0 + 0.16, s, true, 0.8); f.prism(big, ring((r + 0.1) * k), v1 - 0.3, v1 - 0.12, s, true, 0.7); f.prism(big, ring((r + 0.3) * k), v1 - 0.12, v1 + 0.06, s, true, 0.6);
  const curve = [[r + 0.24, 0.06], [r * 0.86, 0.5], [r * 0.55, 1.35], [r * 0.24, 2.5], [0.05, 3.7]].map(([q, v]) => [ring(q * k), v1 + v * r * 0.62 + 0.02]);
  for (let j = 1; j < curve.length; j++) for (let i = 0; i < 8; i++) { const [A, a] = curve[j - 1]; const [B, b] = curve[j]; const n = (i + 1) % 8; f.poly(big, [[A[n][0], a, A[n][1]], [A[i][0], a, A[i][1]], [B[i][0], b, B[i][1]], [B[n][0], b, B[n][1]]], slate); }
  const top = v1 + 3.7 * r * 0.62; f.post(big, cu, top - 0.1, cw, 0.035, 0.02, 1.1, 5, IRON); f.post(big, cu, top + 0.28, cw, 0.03, 0.12, 0.1, 6, IRON); f.post(big, cu, top + 0.38, cw, 0.12, 0.02, 0.12, 6, IRON);
}

// A window that stands on a roof: v is the height of the eaves, d how far back its front is, pitch how fast the roof rises.
export function dormer(f, u, v, w, h, d, pitch, look, s, roof, gabled, n = 1) {
  const { big } = f.c; const y0 = v + d * pitch; const y1 = y0 + h; const a = w / 2; const back = d + h / pitch; const g = f.shift(u - a, y0, -d, w, h);
  g.patch(0, 0, w, h, { ...look, w: w / n - 0.26, h: h - 0.34, lift: 0.03, lintel: 0, sill: false, rise: 0, bands: false, deep: 0.05, eaves: 0.2, cloth: PLAIN, color: look.frame }, n, 1);
  f.poly(big, [[u + a, y0, -d], [u + a, y1, -back], [u + a, y1, -d]], s, 0.8); f.poly(big, [[u - a, y0, -d], [u - a, y1, -d], [u - a, y1, -back]], s, 0.8);
  if (!gabled) { f.box(big, u - a - 0.12, y1, -back - 0.05, u + a + 0.12, y1 + 0.13, -d + 0.2, wood(look.frame), BACK | TOP, 0.7); f.poly(big, [[u - a - 0.12, y1 + 0.13, -d + 0.2], [u + a + 0.12, y1 + 0.13, -d + 0.2], [u + a + 0.12, y1 + 0.13, -back - 0.05], [u - a - 0.12, y1 + 0.13, -back - 0.05]], roof); return; }
  const p = w * 0.42; const e = 0.14; const b2 = back + p / pitch; const o = -d + 0.16; f.poly(big, [[u - a - e, y1, o - 0.04], [u + a + e, y1, o - 0.04], [u, y1 + p + 0.06, o - 0.04]], wood(look.frame)); f.box(big, u - a - e, y1 - 0.08, -d, u + a + e, y1 + 0.06, o, wood(look.frame), BACK, 0.7);
  f.poly(big, [[u + a + e, y1 - 0.02, o], [u + a + e, y1 - 0.02, -back], [u, y1 + p + 0.1, -b2], [u, y1 + p + 0.1, o]], roof); f.poly(big, [[u, y1 + p + 0.1, o], [u, y1 + p + 0.1, -b2], [u - a - e, y1 - 0.02, -back], [u - a - e, y1 - 0.02, o]], roof);
}

// A window in a slope, l long, on a raised frame with lead round it. v: height of the eaves, d: how far back its lower edge is.
export function skylight(f, u, v, d, w, l, pitch, look) {
  const { big } = f.c; const h = Math.hypot(1, pitch); const at = (x, s, n) => [x, v + d * pitch + (s * pitch + n) / h, -d + (n * pitch - s) / h]; const a = w / 2; const [e, up] = [0.1, 0.09]; const dark = skin(0x3c4144, PLAIN, 0.5);
  f.poly(big, [at(u - a - e, -e * 1.6, 0.02), at(u + a + e, -e * 1.6, 0.02), at(u + a + e, l + e, 0.02), at(u - a - e, l + e, 0.02)], LEAD, 0.9);
  for (const [p, q] of [[[-a, 0], [a, 0]], [[a, 0], [a, l]], [[a, l], [-a, l]], [[-a, l], [-a, 0]]]) f.poly(big, [at(u + p[0], p[1], 0), at(u + q[0], q[1], 0), at(u + q[0], q[1], up), at(u + p[0], p[1], up)], dark, 0.8);
  const [A, B] = [at(0, 0, up), at(0, l, up)]; f.pane(u - a, A[1], A[2], u + a, B[1], B[2], { ...look, w, h: l, lift: 0, deep: 0.03, wood: 0.055, across: 1, up: 1, transom: 0, apron: 0, sill: false, lintel: 0, rise: 0, bands: false, cloth: PLAIN, color: 0x3c4144, frame: 0x3c4144, share: 4, drape: 0, eaves: 0 });
}

// Returns where its smoke comes out.
export function chimney(c, x, z, y, h, ux, uz, s, w = 0.9, d = 0.55) {
  const g = Face.stand(c, x, z, y, ux, uz); const o = c.big; g.box(o, -w / 2, 0, -d / 2, w / 2, h, d / 2, s, TOP | BOTTOM, 0.8); g.box(o, -w / 2 - 0.06, h, -d / 2 - 0.06, w / 2 + 0.06, h + 0.12, d / 2 + 0.06, stone(0xa39c8c), 0, 0.8);
  const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) g.post(o, -w / 2 + ((i + 0.5) / n) * w, h + 0.12, 0, 0.12, 0.09, 0.34, 7, skin(i % 2 ? 0x7a4a36 : 0x8f5a40, PLAIN, 0.9));
  return [x, y + h + 0.42, z];
}
export const downpipe = (f, u, v0, v1, s = PIPE, w = 0) => { f.post(f.c.small, u, v0, w + 0.07, 0.036, 0.036, v1 - v0, 5, s, false); f.box(f.c.small, u - 0.08, v1 - 0.2, 0, u + 0.08, v1, w + 0.15, s, BACK | BOTTOM); };
// A lamp in a ceiling: a disc that faces down.
export function downlight(f, u, v, w, warm = 0xffe4bc) { for (const [r, s] of [[0.13, STEEL], [0.1, skin(warm, PLAIN, 0.4, 0, -3)]]) f.poly(f.c.big, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [u + Math.cos((i / 8) * TAU) * r, v - 0.02 + r * 0.1, w + Math.sin((i / 8) * TAU) * r]), s); }
export const gutter = (f, v, out, s, u0 = 0, u1 = f.len) => f.box(f.c.big, u0, v - 0.16, out - 0.17, u1, v, out, s, 0, 0.7);
// Four slanted sides, r0 wide below and r1 above.
function taper(f, u, w, v0, v1, r0, r1, s, o = f.c.small) { const P = (r, v) => [[u - r, v, w + r], [u + r, v, w + r], [u + r, v, w - r], [u - r, v, w - r]]; const A = P(r0, v0); const B = P(r1, v1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.poly(o, [A[i], A[j], B[j], B[i]], s); } }
// A lamp beside a door also lights the wall behind it, and its glass is big enough to be seen in a wet street. kind: 0 a lantern, 1 a ball, 2 a tube that shines up and down.
export function lantern(f, u, v, out = 0.22, kind = 0) {
  const { big, glow, small: o } = f.c;
  if (kind > 1) { for (const k of [0.4, -0.5]) glow.halo(f, u, v + k, 0.95, 0xffb870); f.box(o, u - 0.03, v - 0.03, 0, u + 0.03, v + 0.03, 0.06, STEEL); f.post(o, u, v - 0.13, 0.1, 0.05, 0.05, 0.26, 8, STEEL); f.poly(big, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [u + Math.cos((i / 8) * TAU) * 0.045, v - 0.13, 0.1 + Math.sin((i / 8) * TAU) * 0.045]), BULB); return; }
  glow.halo(f, u, v - 0.12, 1.5, 0xffb060);
  if (kind) { f.box(o, u - 0.05, v - 0.1, 0, u + 0.05, v + 0.04, 0.025, IRON); f.bar(o, [u, v - 0.04, 0.02], [u, v - 0.04, out], 0.028, IRON); f.post(o, u, v - 0.07, out, 0.03, 0.065, 0.06, 8, IRON); const [x, y, z] = f.at(u, v + 0.08, out); big.dome(x, y, z, 0.12, BULB, 0, 10, BALL); return; }
  f.box(o, u - 0.02, v + 0.07, 0, u + 0.02, v + 0.11, out, IRON, BACK | BOTTOM | FRONT); f.box(o, u - 0.04, v - 0.06, 0, u + 0.04, v + 0.16, 0.02, IRON, 63 - FRONT); taper(f, u, out, v - 0.24, v - 0.02, 0.05, 0.085, BULB, big); taper(f, u, out, v - 0.02, v + 0.08, 0.11, 0.025, IRON); taper(f, u, out, v - 0.28, v - 0.24, 0.02, 0.055, IRON);
}
const BALL = [-0.86, -0.5, 0, 0.5, 0.86].map((v) => [v, 1]);
// The small roof over a front door: flat with zinc on it, or a slope of tiles on two brackets. The lamp at l shines on its underside.
export function porch(f, u, s, tiles, l) {
  const { big } = f.c; f.c.glow.soffit(f, u - 0.8, u + 0.8, tiles ? 2.62 : 2.7, tiles ? 0.74 : 0.79, l, 1.7, 0xffb060); if (!tiles) { f.box(big, u - 0.8, 2.72, 0, u + 0.8, 2.84, 0.8, s, BACK, 0.55); f.box(big, u - 0.83, 2.84, 0, u + 0.83, 2.89, 0.84, LEAD, BACK); return; }
  f.poly(big, [[u - 0.86, 2.74, 0.8], [u + 0.86, 2.74, 0.8], [u + 0.86, 3.14, 0], [u - 0.86, 3.14, 0]], tiles); f.box(big, u - 0.8, 2.64, 0, u + 0.8, 2.74, 0.75, s, BACK | TOP, 0.55);
  for (const k of [-0.8, 0.8]) { const P = [[u + k, 2.74, 0.75], [u + k, 2.74, 0], [u + k, 3.11, 0]]; f.poly(big, k > 0 ? P : P.reverse(), s); f.bar(big, [u + k * 0.9, 2.28, -0.03], [u + k * 0.9, 2.66, 0.56], 0.06, s); }
}
export function shutters(f, u, v, w, h, s) { for (const k of [-1, 1]) { const a = u + k * (w / 2 + 0.05); const b = a + k * w * 0.48; f.box(f.c.big, Math.min(a, b), v, 0, Math.max(a, b), v + h, 0.06, s, BACK, 0.85); f.box(f.c.small, Math.min(a, b) + 0.05, v + h * 0.2, 0.06, Math.max(a, b) - 0.05, v + h * 0.24, 0.08, IRON); f.box(f.c.small, Math.min(a, b) + 0.05, v + h * 0.76, 0.06, Math.max(a, b) - 0.05, v + h * 0.8, 0.08, IRON); } }
// Plants are drawn on a few crossing sheets by the iron material.
const BLOOMS = [0xb83a46, 0xd0a030, 0xcfc8d0, 0x9a4fa8, 0xc8602c].map((c) => skin(c, PLAIN, 0.75));
export function bush(f, u, v, w, len, h, rng) {
  const s = rng.pick(BLOOMS); f.rail([u - len / 2, v - 0.04, w - 0.06], [u + len / 2, v - 0.04, w + 0.06], h, s, 6); if (len > 0.7) f.rail([u - len / 2, v - 0.04, w + 0.07], [u + len / 2, v - 0.04, w - 0.05], h * 0.9, s, 6);
  const n = Math.max(1, Math.round(len / 0.5)); const d = Math.min(0.18, h * 0.42); for (let i = 0; i < n; i++) { const x = u + ((i + 0.5) / n - 0.5) * len * 0.8; f.rail([x - 0.06, v - 0.04, w - d], [x + 0.06, v - 0.04, w + d], h * 0.92, s, 6); }
}
export function planter(f, u, w, rng, v = 0, out = 0.5, h = 0.45) { f.box(f.c.small, u - w / 2, v, out - 0.36, u + w / 2, v + h, out, stone(rng.pick([0x4a4e50, 0x7a5a42, 0x9a948a, 0x33403a])), BOTTOM, 0.7); bush(f, u, v + h, out - 0.18, w * 1.1, rng.range(0.32, 0.6), rng); }
export const ivy = (f, u0, u1, h, rng) => f.rail([u0, 0, 0.05], [u1, 0, 0.05], h, rng.pick([skin(0x7a2f22, PLAIN, 0.7), skin(0x3f5a24, PLAIN, 0.7), skin(0x8a5a2a, PLAIN, 0.7)]), 7);
const PAINTS = [0x1c1e20, 0x1c1e20, 0x1f3a5a, 0x7a2a22, 0x2f5a4a, 0xb0a890, 0x5a4a7a].map((c) => skin(c, PLAIN, 0.35, 0));
// A bicycle against the wall, its saddle and handlebars sticking out a little.
export function bicycle(f, u, v, rng) { const dir = rng.chance(0.5) ? 1 : -1; const s = rng.pick(PAINTS); const w = 0.3; const X = (x) => u + dir * (x - 0.94); const a = [X(0), v, w]; const b = [X(1.88), v, w + 0.02]; f.c.iron.sheet(...f.at(...a), ...f.at(...b), 1.12, s, 8); f.box(f.c.small, Math.min(X(0.7), X(0.94)), v + 0.88, w - 0.07, Math.max(X(0.7), X(0.94)), v + 0.95, w + 0.08, skin(0x2a1c14, PLAIN, 0.6), 0); f.box(f.c.small, X(1.14) - 0.02, v + 1.03, w - 0.26, X(1.14) + 0.02, v + 1.06, w + 0.26, skin(0x2a2c2e, PLAIN, 0.4, 0.5), 0); }
