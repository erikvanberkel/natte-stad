// The small things in shop windows, modelled with the simple shapes of stage.js: bread, fish, flowers, tins, bicycles, and guests at a bar.
// s is the stage; x, y, z the middle of the foot.
import { TAU } from '../core/util.js';
import { LEAF, shade } from './stage.js';

export const PAPER = [0xf0ece0, 0xe8d8a0, 0xd8e4e8, 0xf0ece0]; export const METAL = 0xaab0b4; export const HANDLE = 0x9a6a3a; export const CRUST = [0xb0733a, 0xc98f4e, 0x9a5c2a, 0xd6a662]; const WICKER = 0xa87c48;
export const CLOTHES = [0x2f4a5c, 0x7a3a34, 0xd8cdb4, 0x4a5a48, 0xb0894a, 0x8fa3b8, 0xc23b2e]; export const BRIGHT = [0xc23b2e, 0xe0a52e, 0x2f7a4a, 0x2f5f9a, 0xd86a2e, 0x7a3f7a, 0x4fa3b0];
const SCALES = [0xa8b8c0, 0x7a8e9a, 0xc8d0d0, 0x5f7480];

export const pill = (s, a, b, r, c, r2 = r) => { s.limb(a, b, r, r2, c, 9); s.ball(...a, r, c); s.ball(...b, r2, c); };
export const disk = (s, x, y, z, r, h, c, r2 = r) => s.loft(
  [[x, y, z, r * 0.96, r * 0.96], [x, y + h * 0.12, z, r, r], [x, y + h * 0.88, z, r2, r2], [x, y + h, z, r2 * 0.95, r2 * 0.95], [x, y + h + 0.001, z, 0.001, 0.001]], c, 0, 18);
export const stand = (s, h, r, c = 0xeae4d8) => s.loft(
  [
    [0, 0, 0, r * 0.55, r * 0.55], [0, 0.02, 0, r * 0.4, r * 0.4], [0, 0.04, 0, 0.02, 0.02], [0, h - 0.03, 0, 0.02, 0.02], [0, h - 0.01, 0, r * 0.6, r * 0.6], [0, h, 0, r, r], [0, h + 0.012, 0, r, r],
    [0, h + 0.013, 0, 0.001, 0.001]
  ],
  c, 0, 18
);
export const label = (s, x, y, z, w = 0.1, h = 0.07) => {
  s.box(x, y, z, w, h, 0.006, 0xf4f0e6); s.box(x, y + h * 0.6, z - 0.005, w * 0.74, h * 0.13, 0.002, 0x2a2a2c); s.box(x, y + h * 0.2, z - 0.005, w * 0.5, h * 0.22, 0.002, 0xb03a2a);
};
// A shoe, seen from the side with its toe towards k. high: up to the ankle, or up the leg for a boot; thick: the sole; heel: how high it stands at the back.
export const shoe = (s, x, y, z, c, { k = 1, l = 0.28, high = 0.1, thick = 0.014, heel = 0.02, sole = 0x2a1c14, inside = 0x2a2018, laces = 0, rim = 0 } = {}) => {
  const p = l / 2; const b = y + heel + thick; const at = (u, v, a, w) => [x + k * u * p, v, z, a * p, w];
  s.loft([at(0, b - thick, 0.99, 0.044), at(0, b - thick / 2, 1.02, 0.047), at(0, b, 1, 0.045), at(0, b + 0.001, 0.001, 0.001)], sole); if (heel > 0.005) s.box(x - k * p * 0.68, y, z, p * 0.6, heel + 0.004, 0.078, sole);
  const boot = high > 0.13; const top = boot ? 0.4 : 0.37; const e = y + high; const low = Math.min(0.074, high * 0.72 - heel * 0.4);
  s.loft([at(0.01, b, 0.97, 0.043), at(0, b + 0.018, 0.96, 0.045), at(-0.08, b + low * 0.55, 0.87, 0.044), at(-0.3, b + low * 0.85, 0.65, 0.04), at(-0.5, b + low, 0.46, 0.036), ...(boot ? [at(-0.54, b + low + 0.03, 0.4, 0.036)] : []), at(-0.56, e, top, boot ? 0.042 : 0.032)], c, 0, 18);
  s.loft([at(-0.56, e - 0.002, top * 0.99, boot ? 0.041 : 0.031), at(-0.56, e + 0.004, top * 1.03, boot ? 0.044 : 0.034), at(-0.56, e + 0.006, top * 0.9, boot ? 0.036 : 0.027)], rim || shade(c, 0.8), 0, 18); s.loft([at(-0.56, e + 0.005, top * 0.9, boot ? 0.036 : 0.027), at(-0.56, e + 0.006, 0.001, 0.001)], inside, 0, 18);
  if (laces) for (let i = 0; i < 4; i++) { const [u, v] = [-0.04 - i * 0.085, b + low * (0.62 + i * 0.13)]; s.limb([x + k * u * p, v, z - 0.034], [x + k * (u - 0.04) * p, v + 0.012, z + 0.02], 0.0035, 0.0035, laces, 5); }
};
// A record sleeve, upright, with its record sticking out by that much; draw(x, y, z) prints the cover, x and y being its middle.
export const sleeve = (s, x, y, z, c, out, draw) => {
  if (out) { const [a, b] = [x + out, y + 0.158]; s.disc(a, b, z + 0.012, 0.15, 0x141416); for (const r of [0.13, 0.108, 0.086]) s.ring(a, b, z + 0.009, r, 0.002, 0x3c3c42); s.disc(a, b, z + 0.007, 0.05, 0xc23b2e); }
  s.box(x, y, z, 0.31, 0.31, 0.01, c); draw?.(x, y + 0.155, z - 0.007);
};
export const slab = (s, w, d, c, h = 0.03) => s.box(0, 0, 0, w, h, d, c);
export const mound = (s, y, a, b, h, n, f) => { for (let i = 0; i < n; i++) { const t = i * 2.4; const q = Math.sqrt((i + 0.5) / n); f(Math.cos(t) * q * a, y + (1 - q * q) * h, Math.sin(t) * q * b, i); } };
export const basket = (s, r, h, c = WICKER) => {
  const R = (t) => r * (0.76 + 0.24 * t);
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6]; s.loft([[0, h * a, 0, R(a), R(a)], [0, h * (a + b) / 2, 0, R(a) + 0.01, R(a) + 0.01], [0, h * b, 0, R(b), R(b)]], shade(c, i % 2 ? 0.8 : 1.05), 0, 18);
  }
  disk(s, 0, h * 0.86, 0, r * 0.92, 0.02, shade(c, 0.5)); s.loft([[0, h - 0.012, 0, r, r], [0, h + 0.004, 0, r + 0.014, r + 0.014], [0, h + 0.018, 0, r, r]], shade(c, 1.15), 0, 18);
};
export const crate = (s, w, h, d, c = 0xb08a5a) => {
  for (let i = 0; i < 3; i++) s.box(0, 0.01 + (i * h) / 3, 0, w, h / 3 - 0.014, d, shade(c, 0.94 + (i % 2) * 0.12));
  for (const k of [-1, 1]) s.box(k * (w / 2 - 0.02), 0, -d / 2 - 0.006, 0.04, h + 0.01, 0.012, shade(c, 0.8)); s.box(0, h * 0.8, 0, w - 0.03, h * 0.2, d - 0.03, 0x3a2c20);
};
export const pot = (s, x, y, z, r, h, c) => {
  s.loft([[x, y, z, r * 0.72, r * 0.72], [x, y + h * 0.8, z, r * 0.95, r * 0.95], [x, y + h * 0.81, z, r * 1.06, r * 1.06], [x, y + h, z, r * 1.06, r * 1.06], [x, y + h, z, r * 0.9, r * 0.9]], c, 0, 16);
  disk(s, x, y + h * 0.88, z, r * 0.9, 0.01, 0x2a1f16);
};
export const loaf = (s, x, y, z, r, c) => {
  s.loft([[x, y, z, r * 0.8, r * 0.7], [x, y + r * 0.3, z, r, r * 0.9], [x, y + r * 0.75, z, r * 0.86, r * 0.76], [x, y + r * 1.08, z, r * 0.45, r * 0.4], [x, y + r * 1.15, z, 0.004, 0.004]], c, 0, 14);
  for (const k of [-0.35, 0, 0.35]) s.limb([x + k * r - r * 0.12, y + r * 0.86, z - r * 0.6], [x + k * r + r * 0.12, y + r * 1.12, z - r * 0.1], 0.009, 0.006, 0xf0d8a8, 5);
};
export const roll = (s, x, y, z, r, c) => s.ball(x, y + r * 0.6, z, r, c, 0, 0.68);
export const croissant = (s, x, y, z, r, c) => {
  for (let i = -3; i <= 3; i++) { const a = i * 0.42; s.ball(x + Math.sin(a) * r, y + r * 0.34, z - Math.cos(a) * r * 0.6 + r * 0.4, r * (0.46 - Math.abs(i) * 0.085), i % 2 ? c : shade(c, 0.86)); }
};
export const cake = (s, y, r, h, body, icing, top) => {
  disk(s, 0, y, 0, r, h, body); s.loft([[0, y + h * 0.72, 0, r * 1.03, r * 1.03], [0, y + h * 0.98, 0, r * 1.03, r * 1.03], [0, y + h * 1.05, 0, r * 0.9, r * 0.9], [0, y + h * 1.06, 0, 0.001, 0.001]], icing, 0, 20);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU; s.ball(Math.cos(a) * r * 1.01, y + h * 0.72, Math.sin(a) * r * 1.01, 0.018, icing, 0, 1.3); s.ball(Math.cos(a) * r * 0.74, y + h * 1.12, Math.sin(a) * r * 0.74, 0.017, top);
  }
};
// A wedge of a wheel, its cut side towards the viewer.
export const wedge = (s, x, y, z, r, h, c, rind) => {
  const [a, b, t] = [[x - r * 0.5, z + r * 0.35], [x + r * 0.5, z + r * 0.35], [x + r * 0.12, z - r * 0.55]];
  const side_ = (p, q, n, k) => s.face([[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]]], n[0], 0, n[1], s.tone(k), 0); side_(a, t, [-0.75, -0.6], c); side_(t, b, [0.8, -0.5], shade(c, 0.94));
  s.face([[a[0], y + h, a[1]], [t[0], y + h, t[1]], [b[0], y + h, b[1]], [x, y + h, z + r * 0.5]], 0, 1, 0, s.tone(rind), 0); s.limb([a[0], y + h, a[1]], [t[0], y + h, t[1]], 0.006, 0.006, rind, 5);
  s.limb([t[0], y + h, t[1]], [b[0], y + h, b[1]], 0.006, 0.006, rind, 5);
};
export const wheel = (s, x, y, z, r, h, c) => {
  s.loft([[x, y, z, r * 0.94, r * 0.94], [x, y + h * 0.25, z, r, r], [x, y + h * 0.75, z, r, r], [x, y + h, z, r * 0.94, r * 0.94], [x, y + h + 0.002, z, 0.001, 0.001]], c, 0, 22);
};
export const steak = (s, x, y, z, r) => {
  disk(s, x, y, z, r, 0.022, 0xf0dcd0); disk(s, x + r * 0.06, y + 0.004, z - r * 0.05, r * 0.86, 0.022, 0xa8382e); s.limb([x - r * 0.4, y + 0.03, z], [x + r * 0.3, y + 0.03, z - r * 0.3], 0.006, 0.004, 0xe8c0b0, 5);
};
export const parsley = (s, x, y, z, r = 0.03) => { for (let i = 0; i < 7; i++) s.ball(x + s.r.range(-r, r), y + s.r.range(0, r), z + s.r.range(-r, r), r * 0.5, s.pick(LEAF)); };
export const tray = (s, w = 0.54, d = 0.32, c = 0xd8dedc) => {
  s.box(0, 0, 0, w, 0.03, d, c); for (const k of [-1, 1]) s.box((k * w) / 2, 0, 0, 0.012, 0.045, d, shade(c, 0.9)); s.box(0, 0, -d / 2, w, 0.045, 0.012, shade(c, 1.05));
};
export const ice = (s) => { tray(s); for (let i = 0; i < 70; i++) s.ball(s.r.range(-0.25, 0.25), 0.035, s.r.range(-0.15, 0.15), s.r.range(0.014, 0.03), s.pick([0xe8f2f6, 0xd4e4ec, 0xf4fafc]), 0, 0.7); };
// A fish on its side, its head to the left; a slants it.
export const fish = (s, x, y, z, l, c, a = 0) => {
  const P = (u, v) => [x + u * l, y + v * l + 0.02, z + u * l * a]; const n = [[-0.5, 0.02], [-0.42, 0.075], [-0.25, 0.115], [0, 0.12], [0.2, 0.075], [0.36, 0.03]];
  for (let i = 1; i < n.length; i++) {
    s.limb(P(n[i - 1][0], 0), P(n[i][0], 0), n[i - 1][1] * l, n[i][1] * l, c, 10); s.limb(P(n[i - 1][0], n[i - 1][1] * 0.45), P(n[i][0], n[i][1] * 0.45), n[i - 1][1] * l * 0.8, n[i][1] * l * 0.8, shade(c, 0.62), 8);
  }
  for (const k of [-1, 1]) s.face([P(0.34, 0), P(0.5, k * 0.1), P(0.46, k * 0.02), P(0.34, 0)], 0, 0.5, -0.85, s.tone(shade(c, 0.7)), 0);
  s.ball(...P(-0.4, 0.02).map((v, i) => (i === 2 ? v - 0.075 * l : v)), 0.018 * l + 0.002, 0x101418);
};
export const tin = (s, x, y, z, c, r = 0.11) => {
  s.can(x, y, z, r, r, r * 2.1, METAL, 0, 14); s.can(x, y + r * 0.35, z, r * 1.03, r * 1.03, r * 1.35, c, 0, 14); s.can(x, y + r * 2.1, z, r * 0.84, r * 0.84, 0.008, 0x7a8286, 0, 14);
  s.box(x, y + r * 0.75, z - r * 1.04, r * 0.9, r * 0.6, 0.004, 0xf0ece0);
};
export const pack = (s, x, y, z, w, h, c, d = w) => {
  s.box(x, y, z, w, h, d, c); s.box(x, y + h * 0.28, z - d / 2 - 0.002, w * 0.78, h * 0.42, 0.002, s.pick(PAPER)); s.box(x, y + h * 0.44, z - d / 2 - 0.005, w * 0.5, h * 0.1, 0.002, 0x2a2a2c);
};
export const bottle = (s, x, y, z, h, c, cap = 0xe8e2d2) => {
  const r = h * 0.15;
  s.loft(
    [[x, y, z, r * 0.95, r * 0.95], [x, y + h * 0.04, z, r, r], [x, y + h * 0.56, z, r, r], [x, y + h * 0.68, z, r * 0.72, r * 0.72], [x, y + h * 0.76, z, r * 0.36, r * 0.36], [x, y + h * 0.86, z, r * 0.34, r * 0.34]],
    c, 0, 12
  );
  s.can(x, y + h * 0.84, z, r * 0.42, r * 0.42, h * 0.16, cap, 0, 10); s.box(x, y + h * 0.16, z - r * 1.03, r * 1.35, h * 0.3, 0.002, s.pick(PAPER));
  s.box(x, y + h * 0.26, z - r * 1.06, r * 0.9, h * 0.06, 0.002, 0x3a3a3c);
};
export const jar = (s, x, y, z, r, h, c, lid = 0xb8bcc0) => {
  s.loft([[x, y, z, r * 0.92, r * 0.92], [x, y + 0.01, z, r, r], [x, y + h * 0.78, z, r, r], [x, y + h * 0.86, z, r * 0.8, r * 0.8]], shade(c, 0.9), 0, 14);
  s.can(x, y + h * 0.85, z, r * 0.84, r * 0.84, h * 0.15, lid, 0, 14); s.limb([x - r * 0.62, y + h * 0.1, z - r * 0.8], [x - r * 0.62, y + h * 0.7, z - r * 0.8], 0.006, 0.006, 0xffffff, 4);
};
export const towel = (s, x, y, z, w, d, c) => { s.box(x, y, z, w, 0.05, d, c); s.limb([x - w / 2, y + 0.027, z - d / 2], [x + w / 2, y + 0.027, z - d / 2], 0.027, 0.027, c, 8); };
export const book = (s, x, y, z, w, h, c, k = 0) => {
  s.face([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z + 0.06], [x - w / 2, y + h, z + 0.06]], 0, 0.2, -1, s.tone(c), 0);
  const at = (u, v, a, b, hex) => s.face(
    [
      [x + (u - a / 2) * w, y + v * h, z + 0.06 * v - 0.004], [x + (u + a / 2) * w, y + v * h, z + 0.06 * v - 0.004], [x + (u + a / 2) * w, y + (v + b) * h, z + 0.06 * (v + b) - 0.004],
      [x + (u - a / 2) * w, y + (v + b) * h, z + 0.06 * (v + b) - 0.004]
    ],
    0, 0.2, -1, s.tone(hex), 0
  );
  s.box(x + w / 2 + 0.004, y, z + 0.05, 0.02, h * 0.98, 0.05, 0xf0e8d0);
  if (k === 0) { at(0, 0.72, 0.76, 0.07, 0xf4ecd4); at(0, 0.61, 0.5, 0.05, 0xf4ecd4); at(0, 0.14, 0.66, 0.38, s.pick(BRIGHT)); } else if (k === 1) { at(0, 0.3, 0.7, 0.42, 0xf0e6cc); at(0, 0.5, 0.5, 0.06, 0x2a2a2c); at(0, 0.4, 0.34, 0.04, 0x2a2a2c); } else {
    at(0, 0.05, 0.86, 0.6, s.pick(BRIGHT)); at(-0.12, 0.12, 0.3, 0.3, 0xf0d8b0); at(0, 0.76, 0.8, 0.13, 0xf8f4e8);
  }
};
const bloom = (s, x, y, z, r, c, kind) => {
  if (kind === 0) { s.loft([[x, y - r, z, r * 0.4, r * 0.4], [x, y - r * 0.2, z, r * 0.8, r * 0.8], [x, y + r * 0.7, z, r * 0.62, r * 0.62], [x, y + r * 1.2, z, r * 0.2, r * 0.2]], c, 0, 7); return; }
  if (kind === 1) { for (let i = 0; i < 5; i++) { const a = i * 2.4; s.ball(x + Math.cos(a) * r * 0.4, y + (i % 2) * r * 0.3, z + Math.sin(a) * r * 0.4, r * 0.62, i % 2 ? c : shade(c, 0.82)); } return; }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.leaf([x, y, z], [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, z - 0.01], [x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, z], r * 0.24, c); }
  s.ball(x, y, z - 0.012, r * 0.42, kind === 2 ? 0x4a2c16 : 0xe8b83a, 0, 1, 0.6);
};
// A bucket or a pot full of flowers.
export const posy = (s, c, kind, r = 0.045, n = 15, w = 0.19, tall = 0.36, base = 0.2) => {
  mound(s, base + tall - 0.08, w, w * 0.6, 0.1, n, (x, y, z, i) => {
    s.limb([x * 0.35, base * 0.8, z * 0.35], [x, y, z], 0.005, 0.005, 0x3f6f34, 4); bloom(s, x, y, z, r * s.r.range(0.85, 1.15), Array.isArray(c) ? c[i % c.length] : shade(c, s.r.range(0.86, 1.1)), kind);
  });
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4; const l = s.r.range(0.7, 1.1);
    s.leaf(
      [Math.cos(a) * 0.04, base * 0.9, Math.sin(a) * 0.04], [Math.cos(a) * w * 0.6 * l, base + tall * 0.55 * l, Math.sin(a) * w * 0.4], [Math.cos(a) * w * 1.25 * l, base + tall * 0.5 * l, Math.sin(a) * w * 0.7], 0.02,
      s.pick(LEAF)
    );
  }
};
export const bucket = (s, r = 0.12, h = 0.24, c = 0x9aa4a8) => {
  s.loft(
    [
      [0, 0, 0, r * 0.72, r * 0.72], [0, h * 0.3, 0, r * 0.82, r * 0.82], [0, h * 0.32, 0, r * 0.86, r * 0.86], [0, h * 0.36, 0, r * 0.84, r * 0.84], [0, h * 0.95, 0, r, r], [0, h, 0, r * 1.05, r * 1.05],
      [0, h, 0, r * 0.9, r * 0.9]
    ],
    c, 0, 18
  );
  disk(s, 0, h * 0.8, 0, r * 0.9, 0.01, 0x26301f);
};
export const cup = (s, x, y, z, c = 0xf0ece2, inside = 0x4a2a16) => {
  s.loft([[x, y, z, 0.05, 0.05], [x, y + 0.006, z, 0.075, 0.075], [x, y + 0.012, z, 0.072, 0.072]], c, 0, 16);
  s.loft([[x, y + 0.012, z, 0.024, 0.024], [x, y + 0.04, z, 0.042, 0.042], [x, y + 0.08, z, 0.047, 0.047]], c, 0, 14); disk(s, x, y + 0.066, z, 0.042, 0.004, inside); s.ring(x + 0.055, y + 0.047, z, 0.017, 0.009, c);
};
export const glass = (s, x, y, z, h, c, foam) => {
  s.loft([[x, y, z, 0.032, 0.032], [x, y + 0.01, z, 0.034, 0.034], [x, y + h * 0.8, z, 0.043, 0.043]], c, 0.12, 12);
  s.loft([[x, y + h * 0.8, z, 0.044, 0.044], [x, y + h * 0.97, z, 0.045, 0.045], [x, y + h, z, 0.03, 0.03], [x, y + h + 0.004, z, 0.001, 0.001]], foam, 0.1, 12);
};
export const candle = (s, x, y, z, h = 0.13) => { s.can(x, y, z, 0.034, 0.038, 0.07, 0xd87a2a, 0.5, 12); s.can(x, y + 0.02, z, 0.018, 0.018, h - 0.05, 0xf4ecd8, 0.4, 8); s.ball(x, y + h, z, 0.011, 0xffe0a0, 4, 1.8); };
export const guest = (s, c, pose, turn = 0, x = 0) => s.person(x, 0.06, c, -1.18, pose, turn);
export const shirt = (s, c, y = 0) => {
  s.limb([0, y + 0.56, 0], [0, y + 0.49, 0], 0.006, 0.006, METAL, 5); s.limb([-0.17, y + 0.42, 0], [0, y + 0.49, 0], 0.008, 0.008, METAL, 5); s.limb([0.17, y + 0.42, 0], [0, y + 0.49, 0], 0.008, 0.008, METAL, 5);
  s.loft([[0, y + 0.02, 0, 0.165, 0.045], [0, y + 0.3, 0, 0.16, 0.05], [0, y + 0.4, 0, 0.18, 0.045], [0, y + 0.45, 0, 0.1, 0.035], [0, y + 0.47, 0, 0.045, 0.03]], c, 0, 16);
  for (const k of [-1, 1]) { s.limb([k * 0.155, y + 0.405, 0], [k * 0.205, y + 0.13, 0], 0.045, 0.036, c, 9); s.limb([k * 0.045, y + 0.47, -0.03], [0, y + 0.4, -0.052], 0.013, 0.01, shade(c, 1.15), 5); }
  for (let i = 0; i < 5; i++) s.ball(0, y + 0.06 + i * 0.075, -0.052, 0.006, 0xf4f0e6);
};
// An open umbrella: panels between ribs, h deep. y is its lower edge.
export const brolly = (s, x, y, z, r, h, a, b) => {
  const P = (i, t) => { const q = (i / 8) * TAU + 0.2; const l = r * Math.sin(t * Math.PI * 0.5); return [x + Math.cos(q) * l, y + h * Math.cos(t * Math.PI * 0.5), z + Math.sin(q) * l * 0.9]; };
  for (let i = 0; i < 8; i++) {
    for (let k = 0; k < 4; k++) {
      const [A, B, C, D] = [P(i, k / 4), P(i + 1, k / 4), P(i + 1, (k + 1) / 4), P(i, (k + 1) / 4)]; const q = ((i + 0.5) / 8) * TAU + 0.2; const t = (k + 0.5) / 4;
      s.face([A, D, C, B], Math.cos(q) * t, 1.1 - t, Math.sin(q) * t, s.tone(i % 2 ? a : b), 0);
    }
    const [p, q] = [P(i, 1), P(i + 1, 1)]; s.face([p, q, [(p[0] + q[0]) / 2, y - h * 0.1, (p[2] + q[2]) / 2], p], Math.cos((i / 8) * TAU), 0.1, Math.sin((i / 8) * TAU), s.tone(shade(i % 2 ? a : b, 0.85)), 0);
    s.limb(P(i, 0.02), P(i, 1), 0.004, 0.004, 0x2a2a2c, 4);
  }
  s.limb([x, y + h, z], [x, y + h + 0.05, z], 0.008, 0.004, METAL, 6); s.limb([x, y + h, z], [x, y - r * 0.75, z], 0.009, 0.009, 0x2a2a2c, 6); s.ring(x + 0.035, y - r * 0.75, z, 0.035, 0.016, 0x7a5232);
};
export const furled = (s, x, z, c, l = 0.62, lean = 0) => {
  s.limb([x + lean * 0.05, 0.06, z], [x + lean * l * 0.72, l * 0.72, z], 0.014, 0.036, c, 9); s.limb([x + lean * l * 0.72, l * 0.72, z], [x + lean * l * 0.8, l * 0.8, z], 0.036, 0.012, shade(c, 0.8), 9);
  s.limb([x + lean * l * 0.8, l * 0.8, z], [x + lean * l, l, z], 0.009, 0.009, 0x7a5232, 6); s.ring(x + lean * l + 0.03, l, z, 0.03, 0.016, 0x7a5232);
};
// Dressed up: a figure without a face, wearing coat a over b, long down to hem.
export const model = (s, a, b, hem, legs, arm = 0) => {
  const L = 0xe6ddcc; disk(s, 0, 0, 0, 0.16, 0.02, 0x3a3a3c);
  for (const k of [-1, 1]) {
    s.limb([k * 0.09, 0.92, 0], [k * 0.1, 0.5, -0.03], 0.084, 0.058, legs, 10); s.limb([k * 0.1, 0.5, -0.03], [k * 0.1, 0.09, 0.01], 0.058, 0.042, legs, 10); s.ball(k * 0.1, 0.05, -0.05, 0.048, 0x241c18, 0, 0.8, 2.1);
    const e = arm && k > 0 ? [k * 0.3, 1.16, 0.02] : [k * 0.255, 1.12, 0.02]; const w = arm && k > 0 ? [k * 0.15, 1.02, -0.09] : [k * 0.245, 0.88, -0.04]; s.ball(k * 0.185, 1.385, 0.005, 0.062, a);
    s.limb([k * 0.185, 1.385, 0.005], e, 0.06, 0.048, a, 10); s.ball(...e, 0.048, a); s.limb(e, w, 0.048, 0.038, a, 10); s.ball(w[0], w[1] - 0.045, w[2], 0.034, L, 0, 1.5);
  }
  const trunk = [
    [0, hem, 0, 0.2 + (0.9 - hem) * 0.08, 0.15 + (0.9 - hem) * 0.07], [0, 0.9, 0, 0.175, 0.13], [0, 1.06, 0, 0.142, 0.108], [0, 1.2, -0.005, 0.166, 0.124], [0, 1.3, -0.006, 0.178, 0.122], [0, 1.38, 0.003, 0.186, 0.105],
    [0, 1.43, 0.008, 0.16, 0.086], [0, 1.465, 0.01, 0.1, 0.068], [0, 1.485, 0.008, 0.056, 0.054]
  ];
  s.loft(trunk, a, 0, 22); s.collar(trunk, 1.47, 1.2, hem, 0.06, b, shade(a, 0.6)); for (const v of [1.13, 1.04, 0.95]) s.ball(...s.front(trunk, v, 0.024), 0.01, 0x2a2420);
  s.loft([[0, 1.03, 0, 0.15, 0.115], [0, 1.055, 0, 0.147, 0.113], [0, 1.08, 0, 0.149, 0.114]], shade(a, 0.7), 0, 22); s.limb([0, 1.46, 0.01], [0, 1.57, 0.004], 0.046, 0.042, L, 10);
  s.loft(
    [
      [0, 1.53, -0.03, 0.03, 0.03], [0, 1.565, -0.02, 0.056, 0.066], [0, 1.63, -0.004, 0.072, 0.09], [0, 1.7, 0.004, 0.074, 0.094], [0, 1.745, 0.008, 0.058, 0.076], [0, 1.772, 0.008, 0.032, 0.042],
      [0, 1.78, 0.008, 0.004, 0.004]
    ],
    L, 0, 16
  );
};
// A bicycle, seen from the side; k: how big, front: what it carries there.
export const bicycle = (s, c, { k = 1, wheel: R = 0.34, front = 0, race = false, child = false } = {}) => {
  const T = (x, y, r, t, hex) => {
    for (let i = 0; i < 22; i++) { const [a, b] = [(i / 22) * TAU, ((i + 1) / 22) * TAU]; s.limb([x + Math.cos(a) * r, y + Math.sin(a) * r, 0], [x + Math.cos(b) * r, y + Math.sin(b) * r, 0], t, t, hex, 6); }
  };
  const X = (v) => v * k; const tube = (a, b, t = 0.017, hex = c) => s.limb([X(a[0]), X(a[1]), a[2] ?? 0], [X(b[0]), X(b[1]), b[2] ?? 0], t * k, t * k, hex, 7); const [A, B] = [-0.52, front === 2 ? 0.78 : 0.52];
  const r2 = front === 2 ? R * 0.72 : R;
  for (const [x, r] of [[A, R], [B, r2]]) {
    T(X(x), X(r), X(r - 0.018), 0.018 * k, 0x1a1a1c); T(X(x), X(r), X(r - 0.045), 0.007 * k, METAL);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; tube([x, r], [x + Math.cos(a) * (r - 0.05), r + Math.sin(a) * (r - 0.05)], 0.0025, 0xb8bcc0); } s.ball(X(x), X(r), 0, 0.028 * k, METAL);
    if (!race) for (let i = 0; i < 9; i++) {
      const [a, b] = [0.1 + i * 0.3, 0.4 + i * 0.3]; tube([x + Math.cos(a) * (r + 0.02), r + Math.sin(a) * (r + 0.02)], [x + Math.cos(b) * (r + 0.02), r + Math.sin(b) * (r + 0.02)], 0.012, c);
    }
  }
  const [crank, seat, head] = [[-0.07, 0.28], [-0.2, 0.78], [0.34, race ? 0.8 : 0.86]]; tube([A, R], crank); tube([A, R], [seat[0], seat[1] - 0.04]); tube(crank, [seat[0] - 0.03, seat[1] + 0.1], 0.02);
  tube(crank, [head[0] + 0.01, head[1] - 0.12], 0.021); if (race || child) tube([seat[0], seat[1]], head, 0.019); else tube([-0.13, 0.52], [head[0] + 0.02, head[1] - 0.16], 0.019);
  tube([head[0] - 0.02, head[1] + 0.12], [front === 2 ? 0.42 : B - 0.02, front === 2 ? 0.3 : R + 0.05], 0.018); if (front !== 2) tube([B - 0.03, R + 0.06], [B, R], 0.014);
  else {
    tube([0.4, 0.3], [B, r2], 0.02); s.box(X(0.52), X(0.3), 0, X(0.62), X(0.36), 0.34, 0x9a6a3a); s.box(X(0.52), X(0.62), 0, X(0.66), X(0.05), 0.38, 0x6a4424);
  } T(X(crank[0]), X(crank[1]), X(0.085), 0.008 * k, 0x3a3c3e);
  tube([crank[0], crank[1], -0.04], [crank[0] + 0.1, crank[1] - 0.13, -0.05], 0.01, METAL); s.box(X(crank[0] + 0.1), X(crank[1] - 0.15), -0.09, X(0.1), 0.025, 0.08, 0x1c1c1e);
  tube([A, R + 0.02, -0.03], [crank[0], crank[1] + 0.085, -0.03], 0.007, 0x2a2a2c); tube([A, R - 0.03, -0.03], [crank[0], crank[1] - 0.085, -0.03], 0.007, 0x2a2a2c);
  s.loft(
    [
      [X(seat[0] - 0.05), X(seat[1] + 0.09), 0, X(0.09), 0.05], [X(seat[0] - 0.03), X(seat[1] + 0.125), 0, X(0.14), 0.07], [X(seat[0] - 0.03), X(seat[1] + 0.15), 0, X(0.13), 0.06],
      [X(seat[0] - 0.03), X(seat[1] + 0.155), 0, 0.001, 0.001]
    ],
    0x2a1c14, 0, 12
  );
  const bar = [head[0] - 0.03, head[1] + 0.16];
  if (race) { tube(bar, [bar[0] + 0.12, bar[1], -0.14], 0.012, 0x1c1c1e); tube([bar[0] + 0.12, bar[1], -0.14], [bar[0] + 0.13, bar[1] - 0.12, -0.14], 0.013, 0x1c1c1e); } else {
    tube(bar, [bar[0] - 0.06, bar[1] + 0.05, -0.2], 0.011, METAL); tube([bar[0] - 0.06, bar[1] + 0.05, -0.2], [bar[0] - 0.19, bar[1] + 0.03, -0.24], 0.017, 0x3a2418);
    s.ball(X(head[0] + 0.09), X(head[1] + 0.02), 0, 0.045 * k, 0xf4ecc8, 0.6); tube([-0.72, 0.72], [-0.24, 0.72], 0.01, 0x2a2a2c); tube([-0.7, 0.72], [A, R], 0.007, 0x2a2a2c);
  }
  if (front === 1) {
    crateAt(s, X(0.56), X(0.76), 0.36 * k, 0.2 * k);
    for (let i = 0; i < 9; i++) bloom(s, X(0.56) + s.r.range(-0.14, 0.14), X(0.99) + s.r.range(0, 0.08), s.r.range(-0.08, 0.08), 0.035, s.pick([0xe04a6a, 0xf0c040, 0xf4f0f4]), 1);
  }
};
const crateAt = (s, x, y, w, h) => { for (let i = 0; i < 3; i++) s.box(x, y + (i * h) / 3, 0, w, h / 3 - 0.01, 0.26, shade(0xb08a5a, 0.95 + (i % 2) * 0.1)); };
export const TOOLS = [
  (s, x, y, z) => {
    s.limb([x, y, z], [x, y + 0.42, z], 0.018, 0.014, HANDLE); s.box(x - 0.01, y + 0.4, z, 0.13, 0.05, 0.04, 0x4a5054); s.limb([x - 0.075, y + 0.425, z], [x - 0.12, y + 0.41, z], 0.024, 0.008, 0x4a5054);
    s.can(x + 0.07, y + 0.4, z, 0.03, 0.03, 0.05, 0x3a4044, 0, 10);
  },
  (s, x, y, z) => {
    s.face([[x - 0.03, y, z], [x + 0.03, y, z], [x + 0.075, y + 0.44, z], [x - 0.075, y + 0.44, z]], 0, 0.3, -0.95, s.tone(METAL), 0);
    for (let i = 0; i < 14; i++) s.limb([x + 0.032 + i * 0.0031, y + i * 0.03, z], [x + 0.045 + i * 0.0031, y + 0.015 + i * 0.03, z], 0.004, 0.002, 0x8a9094, 3); s.box(x, y + 0.43, z, 0.17, 0.14, 0.03, 0xb03a2a);
    s.box(x, y + 0.47, z - 0.02, 0.08, 0.05, 0.005, 0x3a1c16);
  },
  (s, x, y, z) => {
    for (const [k, l] of [[-0.09, 0.3], [0, 0.38], [0.09, 0.46]]) {
      s.limb([x + k, y + 0.5 - l, z], [x + k, y + 0.47, z], 0.014, 0.012, METAL, 6); s.ring(x + k, y + 0.5 - l, z, 0.026, 0.018, METAL);
      for (const e of [-1, 1]) s.limb([x + k + e * 0.01, y + 0.46, z], [x + k + e * 0.026, y + 0.53, z], 0.011, 0.009, METAL, 5);
    }
  },
  (s, x, y, z) => {
    for (const [k, c] of [[-0.09, 0xc23b2e], [0, 0xe0a52e], [0.09, 0x2f5f9a]]) {
      s.limb([x + k, y + 0.06, z], [x + k, y + 0.32, z], 0.007, 0.007, METAL, 6);
      s.loft([[x + k, y + 0.3, z, 0.014, 0.014], [x + k, y + 0.34, z, 0.024, 0.024], [x + k, y + 0.44, z, 0.022, 0.022], [x + k, y + 0.46, z, 0.01, 0.01]], c, 0, 8);
    }
  },
];
export const PRAWN = [0xe88a5a, 0xf0a070, 0xd87048];
