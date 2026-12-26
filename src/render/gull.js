// The gull on the roof of the snack bar: painted fibreglass on a steel frame, with neon along its edges and a chip it did not pay for.
import { circle, mix, softened } from './craft.js';
import { cloth, coat, print, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';

const { PI, cos, sin, min, max, abs, sqrt } = Math;
const gloss = (color, rough = 0.34) => coat(color, 0, rough); const neon = (color) => skin(color, CLOTH.PLAIN, 0.25, 0, -3.2);
const WHITE = gloss(0xe9e7dd); const GREY = gloss(0x7f8a92); const PALE = gloss(0xb4bcc0); const BLACK = gloss(0x1b1d20, 0.28); const BEAK = gloss(0xe39a1c, 0.3); const RED = gloss(0xb92c1e, 0.3);
const LEG = gloss(0xd98a62, 0.4); const CHIP = skin(0xe2ab3c, CLOTH.PLASTER, 0.5); const MAYO = gloss(0xf3ecc8, 0.22); const STEEL = coat(0x5b6367, 0.45, 0.5);
const TILE = cloth(0x85827a, 'CONCRETE', 0.9);

// The body is one skin over a few eggs that melt together: for every height the distance from a line in the middle to the outside.
const egg = (x, y, z, cy, cz, a, b, c, tilt = 0) => {
  y -= cy; z -= cz; const [Y, Z] = tilt ? [y * cos(tilt) - z * sin(tilt), y * sin(tilt) + z * cos(tilt)] : [y, z]; const p = x / a; const q = Y / b; const r = Z / c;
  const k = sqrt(p * p + q * q + r * r); const m = sqrt((p / a) ** 2 + (q / b) ** 2 + (r / c) ** 2); return m < 1e-6 ? -b : (k * (k - 1)) / m;
};
const melt = (a, b, k) => { const h = max(0, min(1, 0.5 + (0.5 * (b - a)) / k)); return mix(b, a, h) - k * h * (1 - h); };
const solid = (x, y, z) => melt(melt(egg(x, y, z, 2, -0.35, 1.72, 1.46, 2.1, 0.3), egg(x, y, z, 3.25, 0.72, 0.98, 1.1, 0.95), 0.62), egg(x, y, z, 4.42, 0.86, 1.16, 1.06, 1.14), 0.34);
const middle = (y) => { const t = max(0, min(1, (y - 2.2) / 1.8)); return mix(-0.3, 0.86, t * t * (3 - 2 * t)); };
function skinAt(a, y, d = 0) {
  const z = middle(y); const [s, c] = [sin(a), cos(a)]; let r = 0; while (r < 4 && solid(s * r, y, z + c * r) < 0) r += 0.3; let lo = max(0, r - 0.3);
  for (let i = 0; i < 9; i++) { const m = (lo + r) / 2; if (solid(s * m, y, z + c * m) < 0) lo = m; else r = m; } return [s * (r + d), y, z + c * (r + d)];
}

// A folded wing lies round the body like a shell. Along it (a, 0 at the shoulder, 1 at the tip): place, size of the section it is wrapped round, and the angles of its upper and lower edge.
const WING = [[1.12, 1.2, 0.95, 2.55, 42, 6], [0.7, 1.6, 1.34, 2.42, 52, -22], [-0.05, 1.86, 1.6, 2.12, 60, -30], [-1.15, 1.74, 1.46, 1.86, 64, -22], [-2.15, 1.24, 1.06, 1.74, 68, 0], [-2.95, 0.74, 0.74, 1.74, 74, 20], [-3.7, 0.3, 0.44, 1.84, 80, 50]];
const AT = [0, 0.13, 0.33, 0.59, 0.8, 0.92, 1];
function wing(a, b, d = 0) {
  let i = 0; while (i < 5 && a > AT[i + 1]) i++; const t = (a - AT[i]) / (AT[i + 1] - AT[i]);
  const P = (k) => {
    const [p0, p1, p2, p3] = [max(0, i - 1), i, i + 1, min(6, i + 2)].map((q) => WING[q][k]); return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  };
  const [z, rx, ry, y, up, low] = [0, 1, 2, 3, 4, 5].map(P); const h = (mix(up, low, b) * PI) / 180; return [cos(h) * (rx + d), y + sin(h) * (ry + d), z];
}

export function gull(yard, l) {
  const at = (o) => yard.pile(l.x, l.z, { cell: 60, key: 'gull', ...o }).at(l.x, l.y + 0.02, l.z, PI); const glow = uplight(0.5, 4, 0.1, l.y); const big = at({ rough: 130 }).lit(glow);
  const fine = at({ near: 140 }).lit(glow);
  // Skin, tail, and the two halves that mirror each other.
  {
    const [y0, y1] = [0.64, 5.47];
    big.sheet(38, 32, (u, v) => {
      const y = mix(y0, y1, 0.5 - 0.5 * cos(v * PI)); return v < 0.002 || v > 0.998 ? [0, y, middle(y)] : skinAt((u * 2 + 1) * PI, y);
    }, WHITE, { ringU: true, shade: (u, v) => mix(0.72, 1, min(1, v * 2.2)) });
  }
  for (let i = -3; i <= 3; i++) {
    const yaw = i * 0.1;
    big.sheet(4, 5, (u, v) => {
      const w = (u - 0.5) * 0.52 * (0.7 + 0.3 * v) * (v > 0.8 ? sqrt(max(0, 1 - ((v - 0.8) / 0.2) ** 2)) : 1); const r = v * 1.75;
      return [sin(yaw) * r + cos(yaw) * w + i * 0.05, 1.72 - r * 0.12 - abs(i) * 0.035 + 0.05 * (1 - (2 * u - 1) ** 2), -1.95 - cos(yaw) * r + sin(yaw) * w];
    }, i % 2 ? WHITE : gloss(0xd9d8d0), {});
    big.sheet(4, 5, (u, v) => {
      const w = (0.5 - u) * 0.52 * (0.7 + 0.3 * v) * (v > 0.8 ? sqrt(max(0, 1 - ((v - 0.8) / 0.2) ** 2)) : 1); const r = v * 1.75;
      return [sin(yaw) * r + cos(yaw) * w + i * 0.05, 1.66 - r * 0.12 - abs(i) * 0.035, -1.95 - cos(yaw) * r + sin(yaw) * w];
    }, WHITE, { shade: 0.6 });
  }
  for (const s of [1, -1]) half(big.scaled(s, 1, 1));
  // The head is turned to the cone, so that nobody gets any ideas. A few feathers on its crown will not lie down.
  const [head, trim] = [big, fine].map((f) => f.at(0, 0, 0.86, -0.3).at(0, 0, -0.86)); for (const s of [1, -1]) eye(head.scaled(s, 1, 1), trim.scaled(s, 1, 1)); beak(head, trim);
  for (const [x, h] of [[-0.13, 0.3], [0.02, 0.46], [0.15, 0.26]]) head.tube([[x, 5.4, 0.8], [x * 1.4, 5.46 + h * 0.6, 0.72], [x * 2, 5.46 + h, 0.46]], (t) => 0.075 * (1 - t) + 0.006, WHITE, 7);
  cone(big.at(-4.1, 0, 0.35, 0.35), fine.at(-4.1, 0, 0.35, 0.35), yard.prints);
  // What holds it up: a frame on concrete tiles, and the box of the neon.
  for (const s of [-0.75, 0.75]) {
    fine.pipe([s, 0.1, -3], [s * 0.6, 1.5, -1.5], 0.06, STEEL, 8); fine.pipe([s, 0.1, -3], [s, 0.1, 0.4], 0.05, STEEL, 8); for (const z of [-3, -1.6]) fine.block(s, 0, z, 0.5, 0.09, 0.5, TILE);
  }
  fine.pipe([-0.75, 0.1, -3], [0.75, 0.1, -3], 0.05, STEEL, 8); fine.block(1.5, 0, -2.8, 0.5, 0.45, 0.3, STEEL);
  // Neon: round the head and the belly, and along the edges of the wings.
  {
    const far = (t, d) => { const [a, b] = [sin(t), cos(t)]; let r = 0.6; while (solid(a * r, 4.2 + b * r, 0.8) < 0) r += 0.02; return [a * (r + d), 4.2 + b * (r + d), 0.8]; };
    big.tube(Array.from({ length: 31 }, (_, i) => far(mix(-2.35, 2.35, i / 30), 0.07)), 0.034, neon(0xa8e2ff), 6);
    big.tube(Array.from({ length: 21 }, (_, i) => { const t = i / 20; return skinAt(mix(-1.02, 1.02, t), 0.98 + 1.0 * abs(2 * t - 1) ** 2.2, 0.06); }), 0.03, neon(0xa8e2ff), 6);
  }
}

function half(f) {
  // The wing: a shell, and on it rows of feathers that overlap like tiles, each with a pale edge.
  f.sheet(18, 8, (u, v) => { const e = min(u * 5, (1 - u) * 8, v * 5, (1 - v) * 5, 1); return wing(u * 0.985, 1 - v, -0.12 + 0.13 * sqrt(max(0, e))); }, GREY);
  f.sheet(12, 3, (u, v) => wing(u * 0.985, 1 - v, -0.12), GREY, { inside: true, shade: 0.5 });
  const feather = (a0, b0, a1, b1, w, d, colour, edge = PALE) => {
    const leaf = (to, k, e, s1, n, v0) => to.sheet(4, n, (u, v) => {
      const t = mix(v0, 1, v); const q = u * 2 - 1; const p = (0.72 + 0.28 * sin(t * PI)) * (t > 0.76 ? sqrt(max(0, 1 - ((t - 0.76) / 0.24) ** 2)) : 1);
      return wing(mix(a0, a1, t) + (k - 1) * 0.02 * t, mix(b0, b1, t) + q * w * k * p, d + 0.075 * t + 0.03 * (1 - q * q) + e);
    }, s1);
    leaf(f.near, 1.16, -0.012, edge, 4, 0.5); leaf(f, 1, 0.012, colour, 6, 0);
  };
  for (let i = 0; i < 5; i++) { const b = 0.2 + i * 0.13; feather(0.56 + i * 0.012, 0.42 + i * 0.1, 1.04 - i * 0.055, b + 0.08, 0.085, 0.02 + i * 0.012, BLACK, WHITE); }
  for (let i = 8; i >= 0; i--) feather(0.17 + i * 0.055, 0.6, 0.37 + i * 0.058, 1.03, 0.062, 0.03 + (i % 2) * 0.012, i % 2 ? GREY : gloss(0x77828a));
  for (let i = 8; i >= 0; i--) feather(0.12 + i * 0.06, 0.34, 0.29 + i * 0.062, 0.73, 0.064, 0.07 + (i % 2) * 0.012, i % 2 ? gloss(0x87929a) : GREY);
  for (let i = 8; i >= 0; i--) feather(0.07 + i * 0.065, 0.08, 0.22 + i * 0.066, 0.46, 0.07, 0.11 + (i % 2) * 0.012, i % 2 ? gloss(0x8f9aa1) : gloss(0x87929a));
  for (const b of [0, 1]) f.tube(Array.from({ length: 22 }, (_, i) => wing(mix(0.04, 0.97, i / 21), b, 0.16 - 0.06 * b)), 0.03, neon(0xff6aa6), 5);
  // Leg and webbed foot.
  {
    const x = 0.68; f.tube(softened([[x, 0.14, 0.02], [x, 0.62, -0.12], [x * 0.95, 1.15, -0.05]], 0.2, 4), (t) => 0.105 + 0.12 * max(0, t - 0.6) * 2.5, LEG, 10); f.ball(x, 0.56, -0.11, 0.14, LEG, 10);
    const toes = [-0.42, 0, 0.42]; for (const a of toes) f.tube([0, 0.35, 0.7, 1].map((t) => [x + sin(a) * t * 1.02, 0.12 - 0.05 * t, 0.02 + cos(a) * t * 1.02]), (t) => mix(0.1, 0.055, t), LEG, 8);
    for (const a of toes) f.pipe([x + sin(a) * 1, 0.08, 0.02 + cos(a) * 1], [x + sin(a) * 1.16, 0.02, 0.02 + cos(a) * 1.16], 0.05, BLACK, 7, 0.01);
    for (const [a, b] of [[toes[0], toes[1]], [toes[1], toes[2]]]) f.sheet(4, 4, (u, v) => {
      const q = mix(a, b, u); const r = v * (0.94 - 0.16 * sin(u * PI)); return [x + sin(q) * r, 0.085 - 0.03 * v, 0.02 + cos(q) * r];
    }, gloss(0xc97a55, 0.4));
    f.tube([[x, 0.1, 0], [x, 0.06, -0.34]], 0.06, LEG, 7);
  }
}

// An eye that looks down the beak from under a heavy lid and a brow that sees no reason to be friendly.
function eye(f, g) {
  const R = 0.4; const c = [0.6, 4.78, 1.52, 0.5]; const e = f.at(...c); const on = (a, b, r) => [sin(a) * cos(b) * r, sin(b) * r, cos(a) * cos(b) * r]; const low = (a) => 0.16 + 0.32 * sin(a); // where the lid ends
  const rim = (n, w, rise, r) => Array.from({ length: n }, (_, i) => { const a = mix(-w, w, i / (n - 1)); return on(a, low(a) + rise, r); });
  e.ball(0, 0, 0, R, gloss(0xf4e9ae, 0.08), 22); e.at(0, 0, 0, -0.16, 0.12).at(0, 0, R - 0.045).scaled(1, 1, 0.4).ball(0, 0, 0, 0.155, gloss(0x08090a, 0.05), 16); g.at(...c).ball(...on(-0.36, 0.04, R + 0.015), 0.045, gloss(0xffffff, 0.1), 8);
  e.sheet(18, 5, (u, v) => { const a = mix(-PI * 0.56, PI * 0.56, u); return on(a, mix(low(a), PI / 2, v), R + 0.045); }, gloss(0xb9c1c4)); e.tube(circle(0, 0, R, 26).map(([x, y]) => [x, y, 0.06]), 0.045, RED, 6, true);
  e.tube(rim(15, PI * 0.56, 0, R + 0.05), 0.03, gloss(0x6f7a80), 6); e.tube(rim(11, 0.95, 0.5, R + 0.08), (t) => 0.03 + 0.06 * sin(t * PI), gloss(0x434c52), 7);
}

function beak(f, g) {
  // The mouth stands open just far enough for the chip, which hangs out of a corner like a cigar.
  const ring = (P, seg, colour, o = {}) => f.sheet(seg, P.length - 1, (u, v) => {
    const [y, z, w, h] = P[Math.round(v * (P.length - 1))]; const a = -u * 2 * PI; return [sin(a) * w, y + cos(a) * h, z];
  }, colour, { ringU: true, ...o });
  const upper = [[4.16, 1.5, 0.52, 0.38], [4.21, 1.95, 0.46, 0.34], [4.21, 2.35, 0.39, 0.3], [4.16, 2.75, 0.32, 0.27], [4.07, 3.05, 0.26, 0.26], [3.95, 3.26, 0.2, 0.28], [3.8, 3.37, 0.12, 0.26], [3.62, 3.41, 0.035, 0.13], [3.6, 3.415, 0.001, 0.05]];
  ring(upper, 20, BEAK);
  const lower = [[3.62, 1.5, 0.47, 0.24], [3.57, 1.95, 0.41, 0.18], [3.49, 2.35, 0.33, 0.15], [3.41, 2.72, 0.24, 0.12], [3.38, 2.98, 0.11, 0.07], [3.39, 3.07, 0.015, 0.02], [3.39, 3.075, 0.001, 0.001]];
  ring(lower, 18, gloss(0xd58d18, 0.3)); ring([[3.83, 1.5, 0.45, 0.16], [3.81, 1.95, 0.39, 0.14], [3.77, 2.35, 0.28, 0.12], [3.74, 2.55, 0.14, 0.07], [3.73, 2.6, 0.001, 0.001]], 14, gloss(0x4a1512, 0.5));
  for (const s of [-1, 1]) {
    const e = g.at(s * 0.262, 3.45, 2.52, (s * PI) / 2 - s * 0.24); e.scaled(1, 0.75, 0.3).ball(0, 0, 0, 0.13, RED, 12); const n = g.at(s * 0.36, 4.36, 2.15, (s * PI) / 2 - s * 0.2, -0.3);
    n.scaled(1, 0.4, 0.3).ball(0, 0, 0.06, 0.15, BLACK, 10);
  }
  f.at(0, 3.64, 2.42, 0, 0.2).scaled(1, 0.35, 2.2).ball(0, 0, 0, 0.18, gloss(0xb8524c, 0.35), 14); fry(f, [0.72, 3.82, 2.42], -0.12, 0.1, 2.1, 0.24);
  for (const [x, y, z, q, k] of [[1.7, 3.97, 2.54, 0.22, 0.85], [1.54, 4.04, 2.5, 0.15, 0.8], [1.76, 3.74, 2.56, 0.09, 1.7]]) f.ball(x, y, z, q, MAYO, 12, k);
  f.tube(upper.slice(0, 7).map(([y, z, , h]) => [0, y + h + 0.05, z]), 0.028, neon(0xffb43a), 5);
}
// A chip, square and a little bent, along x.
function fry(f, at, yaw, roll, len, w) {
  f.at(at[0], at[1], at[2], yaw, 0.35, roll).loft([0, 0.33, 0.66, 1].map((t) => [(t - 0.5) * len, 0.12 * sin(t * PI) * w * 3 - 0.02, 0]), () => [w, w, w * 0.2], CHIP, { up: [0, 1, 0] });
}

// A paper cone of chips with mayonnaise in a wire stand.
function cone(f, g, prints) {
  const H = 1.75; const R = 0.82;
  const uv = prints.cell('puntzak', 512, 192, (p) => {
    p.fillStyle = '#f2ecdc'; p.fillRect(0, 0, 512, 192); p.fillStyle = '#b92c1e'; for (let i = 0; i < 16; i++) p.fillRect(i * 32, 0, 16, 192); p.fillStyle = '#f2ecdc'; p.beginPath();
    p.ellipse(256, 58, 66, 44, 0, 0, 7); p.fill(); p.strokeStyle = '#b92c1e'; p.lineWidth = 4; p.beginPath(); p.ellipse(256, 58, 60, 38, 0, 0, 7); p.stroke(); p.fillStyle = '#b92c1e';
    p.textAlign = 'center'; p.font = 'italic 800 24px Georgia, serif'; p.fillText('De Vette', 256, 55); p.fillText('Meeuw', 256, 79);
  });
  const c = f.at(0, 0.18, 0, 0, 0.06, -0.05);
  const P = (u, v, d = 0) => { const a = (u - 0.5) * 2 * PI; const r = mix(0.05, R, v) + d; return [sin(a) * r, v * (H - 0.2 * cos(a) + 0.05 * abs(((u * 9) % 1) - 0.5)), cos(a) * r]; };
  c.sheet(36, 6, (u, v) => P(u, v), print(-0.35, 0.55), { ringU: true, uv: (u, v) => [mix(uv[0][0], uv[1][0], u), mix(uv[0][1], uv[2][1], v)] });
  c.sheet(36, 2, (u, v) => P(1 - u, 0.6 + v * 0.4, -0.02), gloss(0xe9e2d0, 0.6), { ringU: true, shade: 0.7 });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4; const r = 0.13 * sqrt(i); const q = c.at(sin(a) * r * 0.4, H - 1.05 + (i % 5) * 0.06, cos(a) * r * 0.4, a, Math.atan(r * 0.62));
    q.loft([0, 0.5, 1].map((t) => [0, t * 1.35, 0.05 * sin(t * PI)]), () => [0.16, 0.16, 0.03], i % 3 ? CHIP : skin(0xd29a30, CLOTH.PLASTER, 0.5), { up: [0, 0, 1] });
  }
  for (const [x, y, z, r] of [[0.05, 0.42, 0.1, 0.34], [0.26, 0.36, 0.26, 0.2], [-0.2, 0.36, 0.2, 0.22], [0.12, 0.6, 0.05, 0.2], [0.32, 0.16, 0.44, 0.13]]) c.ball(x, H + y - 0.05, z, r, MAYO, 14, 0.75);
  {
    const q = c.at(-0.34, H + 0.1, 0.1, 0.5, -0.2, 0.35); q.box(-0.05, -0.4, -0.02, 0.05, 0.75, 0.02, gloss(0x2f8f9a), ''); q.box(-0.13, 0.75, -0.02, 0.13, 0.86, 0.02, gloss(0x2f8f9a), '');
    for (const x of [-0.1, 0, 0.1]) q.box(x - 0.025, 0.86, -0.02, x + 0.025, 1.12, 0.02, gloss(0x2f8f9a), '');
  }
  for (const [y, r] of [[1.0, 0.52], [0.1, 0.62]]) g.tube(Array.from({ length: 20 }, (_, i) => [sin((i / 20) * 2 * PI) * r, y, cos((i / 20) * 2 * PI) * r]), 0.028, STEEL, 6, true);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.5; g.pipe([sin(a) * 0.52, 1, cos(a) * 0.52], [sin(a) * 0.62, 0, cos(a) * 0.62], 0.026, STEEL, 6); }
  c.tube(Array.from({ length: 36 }, (_, i) => P(i / 36, 1, 0.03)), 0.026, neon(0xffb43a), 5, true);
}
