// Murals on the blind ends of buildings. They are made of shapes and not of a picture, so that they are sharp from close by.
import { ShapeUtils, Vector2 } from 'three';
import { PLAIN_PAINT } from './adverts.js';
import { BACK, TOP, skin } from './mason.js';
import { IRON } from './parts.js';
import { TAU } from '../core/util.js';

// The points of a path in the notation of SVG; it knows M, L, Q and C.
function trace(d) {
  const P = []; const n = d.match(/[MLQC]|-?[\d.]+/g); let c;
  for (let i = 0; i < n.length;) {
    if (/[A-Z]/.test(n[i])) c = n[i++];
    const a = P[P.length - 1]; const q = Array.from({ length: { M: 1, L: 1, Q: 2, C: 3 }[c] }, () => [+n[i++], +n[i++]]); if (q.length === 1) { P.push(q[0]); continue; }
    for (let k = 1; k <= 9; k++) { const t = k / 9; const s = 1 - t; P.push([0, 1].map((e) => (q.length === 2 ? s * s * a[e] + 2 * s * t * q[0][e] + t * t * q[1][e] : s ** 3 * a[e] + 3 * s * s * t * q[0][e] + 3 * s * t * t * q[1][e] + t ** 3 * q[2][e]))); }
  }
  return P;
}
const disc = (x, y, r, ry = r, n = 10 + Math.round(r)) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * ry]);
// Water: everything below a wavy line.
const swell = (y, a, long, at) => [...Array.from({ length: 41 }, (_, i) => [50 - i * 2.5, y + a * Math.sin(((50 - i * 2.5) / long + at) * TAU)]), [-50, 0], [50, 0]];

// Every design fills a wall 100 wide and h high, 110 or more; x runs from -50 to 50, y up from the foot. b.fill(colour, points or path, dx, dy, scale)
// and b.line(colour, path, width at the start, width at the end, dx, dy, scale) put one shape over the other.
const NAVY = 0x16293f; const CREAM = 0xf2ead6; const CORAL = 0xe2583a; const GOLD = 0xf0b43c;
export const DESIGNS = [
  // A heron in front of a low sun. In higher walls it stands on longer legs.
  (b, h) => {
    const y = 45 + (h - 110) * 0.5; b.fill(0xe9b250, [[-50, 0], [50, 0], [50, h], [-50, h]]); b.fill(0xe4853f, disc(12, y + 16, 34)); b.fill(CORAL, disc(12, y + 16, 27));
    for (const [k, x, l] of [[0, -30, 26], [1, 26, 18], [2, -12, 14], [3, 34, 22]]) b.line(0xf3cf86, `M${x - l / 2} ${h - 9 - k * 6} L${x + l / 2} ${h - 9 - k * 6}`, 1.6, 1.6);
    b.fill(0x8ec6bd, swell(30, 1.3, 26, 0)); b.fill(0x3d95a0, swell(23, 1.5, 31, 0.3)); b.line(0x22384a, `M-6 ${y - 6} L-3 ${(y + 14) / 2} L-6 12`, 2, 1.3); b.line(0x22384a, `M4 ${y - 6} L9 ${(y + 12) / 2} L5 15`, 2, 1.3);
    b.fill(0x276a80, swell(16, 1.5, 24, 0.55)); for (const [x, v] of [[-6, 13], [5, 16]]) { b.line(0xbfe0d8, `M${x - 7} ${v} L${x + 7} ${v}`, 0.7, 0.7); b.line(0xbfe0d8, `M${x - 4} ${v - 2.6} L${x + 9} ${v - 2.6}`, 0.6, 0.6); } b.fill(0x1b4560, swell(7, 1.2, 29, 0.1));
    b.fill(0x35526b, 'M-14 2 C-24 -2 -34 -10 -41 -20 C-30 -16 -20 -14 -8 -10 Z', 0, y); b.fill(0x9fb7c2, 'M-30 -8 C-16 -18 8 -16 16 -4 C22 6 18 18 8 20 C-8 22 -22 8 -30 -8 Z', 0, y); b.fill(0x5b7d94, 'M-34 -12 C-20 -14 0 -12 8 0 C10 10 2 16 -6 15 C-18 12 -26 0 -34 -12 Z', 0, y); b.fill(0x35526b, 'M-34 -12 C-20 -13 -6 -10 2 0 C-10 1 -24 -4 -34 -12 Z', 0, y);
    b.line(CREAM, 'M8 6 C24 12 20 26 10 32 C0 38 2 50 14 53', 9, 5.4, 0, y); b.fill(CREAM, 'M8 53 C8 60 18 62 26 57 L27 52 C20 49 10 48 8 53 Z', 0, y); b.fill(0xd4582e, 'M25 57.8 L51 50.4 L25 54.4 Z', 0, y); b.fill(0x9c3a22, 'M25 54.4 L49 50.2 L25 51.4 Z', 0, y); b.fill(0x1c2c3a, 'M22 58 C12 62 2 60 -12 50 C0 54 10 55 22 55 Z', 0, y); b.fill(GOLD, disc(20.5, y + 55, 1.5)); b.fill(0x101820, disc(20.8, y + 55, 0.8));
    for (const [x, t, lean] of [[-44, 66, 4], [-39, 52, -3], [-34, 44, 5], [44, 50, -4], [39, 40, 3]]) { b.line(0x2f5a4a, `M${x} 0 Q${x} ${t / 2} ${x + lean} ${t}`, 1.7, 0.9); b.line(0x6a3a26, `M${x + lean * 0.86} ${t - 12} L${x + lean} ${t}`, 3.4, 3); }
  },
  // An octopus that is ready for the weather.
  (b, h) => {
    const y = Math.max(63, h * 0.5); b.fill(0x1b3a57, [[-50, 0], [50, 0], [50, h], [-50, h]]); for (let i = 0; i < 54; i++) { const x = -48 + ((i * 37) % 97); const v = ((i * 61) % 100) * 0.01 * h; b.line(0x3f7391, `M${x} ${v} L${x - 2} ${Math.max(0, v - 7)}`, 0.8, 0.8); }
    const [skin, dark] = [CORAL, 0xb23a2a]; const arm = (d, c = skin) => b.line(c, d, 9, 2.4, 0, y);
    arm('M-8 -8 C-30 -6 -44 -22 -36 -34 C-30 -42 -18 -36 -22 -28', dark); arm('M8 -8 C30 -6 46 -20 40 -33 C34 -42 20 -38 24 -28', dark); arm('M-12 0 C-30 4 -42 10 -36 26'); arm('M12 0 C30 4 44 12 37 28'); arm('M-6 -8 C-14 -24 -30 -30 -26 -52'); arm('M6 -8 C16 -24 28 -32 24 -54'); arm('M-2 -8 C-6 -26 6 -34 -2 -50 C-6 -58 -14 -54 -12 -48');
    const brolly = (x, v, s, c1, c2, turn) => { b.line(CREAM, 'M0 -13 L0 12', 1.1, 1.1, x, v, s); for (let i = 0; i < 4; i++) { const [p, q] = [-16 + i * 8, -8 + i * 8]; b.fill(i % 2 ? c2 : c1, `M0 14 C${p * 0.7} 13 ${p} 7 ${p} 0 Q${(p + q) / 2} 3.4 ${q} 0 C${q} 7 ${q * 0.7} 13 0 14 Z`, x + turn, v, s); } };
    brolly(-36, y + 34, 0.95, GOLD, CREAM, 0); brolly(37, y + 36, 0.95, 0x3fa39a, CREAM, 0);
    b.fill(CREAM, 'M-7 5 L7 5 L5 -7 L-5 -7 Z', -26, y - 56); b.line(CREAM, 'M6 3 C12 3 11 -4 5 -4', 1.5, 1.5, -26, y - 56); for (const x of [-3, 1]) b.line(0x7fa9bd, 'M0 8 C-2 11 2 13 0 17', 0.9, 0.9, -26 + x, y - 56);
    b.fill(0x8fc0cc, 'M-13 0 C-6 7 5 7 11 1 L17 6 L16 -5 L11 -1 C5 -7 -6 -7 -13 0 Z', 25, y - 58); b.fill(0x16293f, disc(17, y - 57.5, 0.9));
    b.fill(skin, 'M-19 -4 C-15 8 -26 18 -22 32 C-18 47 18 47 22 32 C26 18 15 8 19 -4 C10 -12 -10 -12 -19 -4 Z', 0, y); b.fill(0xee7a52, 'M-17 30 C-13 40 0 43 8 40 C-2 38 -10 32 -12 24 C-14 24 -17 26 -17 30 Z', 0, y);
    for (const s of [-1, 1]) { b.fill(CREAM, disc(s * 8, y + 9, 5.6, 6.2)); b.fill(NAVY, disc(s * 8 + 1, y + 8, 2.8, 3.4)); b.fill(CREAM, disc(s * 8 + 2, y + 9.4, 0.9)); } b.line(dark, 'M-5 -2 Q0 -6 6 -1', 1.3, 1.3, 0, y); for (const [x, v, r] of [[-12, 26, 2], [-7, 31, 1.4], [13, 24, 2.2], [9, 30, 1.3], [15, 18, 1.2]]) b.fill(dark, disc(x, y + v, r));
    b.fill(GOLD, 'M-15 36 C-12 48 12 48 15 36 L24 35 C24 39 18 40 15 40 L-15 40 C-18 40 -24 39 -24 35 Z', 0, y + 2); // a sou'wester
  },
  // Tulips as high as the house.
  (b, h) => {
    b.fill(0x20385a, [[-50, 0], [50, 0], [50, h], [-50, h]]); b.fill(0x2b4a72, disc(-14, h * 0.7, 46)); b.fill(0x365a86, disc(-14, h * 0.7, 32)); const top = h - 39; const T = [[-36, 0.68, 1.05, GOLD, 0xd8902a], [37, 0.76, 1, 0xf0e6d0, 0xd2b8a8], [-15, 0.97, 1.25, CORAL, 0xb03328], [18, 1, 1.15, 0xe88a9a, 0xc05a72], [2, 0.64, 1.15, 0xf08a3c, 0xc8602a]];
    for (const [x, t, s] of T) b.line(0x3f8a5a, `M${x * 0.72} 0 Q${x * 0.8} ${t * top * 0.5} ${x} ${t * top - 4}`, 2.8 * s, 1.8 * s);
    for (const [x, t, s, e] of [[-40, 0.5, 1, 1], [-22, 0.63, 1.2, -1], [6, 0.57, 1.1, 1], [28, 0.48, 1, -1], [42, 0.57, 1.1, 1], [-6, 0.42, 1, -1]]) { const v = t * top; b.fill(0x2f7550, `M${x - 5 * s} 0 C${x - 12 * s * e} ${v * 0.4} ${x + 2 * e} ${v * 0.8} ${x + 13 * s * e} ${v} C${x + 9 * s * e} ${v * 0.6} ${x + 7 * s} ${v * 0.3} ${x + 5 * s} 0 Z`); b.line(0x58a874, `M${x} 0 C${x - 5 * s * e} ${v * 0.4} ${x + 3 * e} ${v * 0.75} ${x + 12.4 * s * e} ${v * 0.985}`, 1.5, 0.3); }
    for (const [x, t, s, c, d] of T) { const v = t * top; b.fill(d, 'M-8 0 C-13 10 -9 20 -4 27 L0 20 L4 27 C9 20 13 10 8 0 C4 -5 -4 -5 -8 0 Z', x, v, s); b.fill(c, 'M-10 2 C-15 12 -13 20 -11 27 C-4 20 1 12 2 -3 C-4 -5 -8 -3 -10 2 Z', x, v, s); b.fill(c, 'M10 2 C15 12 13 20 11 27 C4 20 -1 12 -2 -3 C4 -5 8 -3 10 2 Z', x, v, s); b.line(d, 'M-9 6 C-11 13 -11 17 -10 22', 0.9, 0.4, x, v, s); }
    for (const [x, v] of [[-31, 0.9], [36, 0.86]]) { const y = v * h; b.fill(GOLD, disc(x, y, 4.4, 3.2)); for (const k of [-1.6, 1.2]) b.line(NAVY, `M${x + k} ${y - 3} L${x + k} ${y + 3}`, 1.1, 1.1); b.fill(0xcfe4ee, disc(x - 1, y + 4.6, 2.2, 3.4)); b.fill(0xcfe4ee, disc(x + 2.4, y + 4.4, 2, 3)); }
  },
  // A whale that has given up waiting for the pumps and takes the old town out to sea.
  (b, h) => {
    const y = 48 + (h - 115) * 0.34; b.fill(0xf3cfa0, [[-50, 0], [50, 0], [50, h], [-50, h]]); b.fill(0xf7e3bd, disc(24, h - 24, 15)); for (const [x, t, s] of [[-26, 12, 1], [4, 30, 0.8], [-34, 40, 0.7]]) if (h - t > y + 66) b.fill(0xfaf3e2, 'M-12 0 C-14 5 -8 8 -5 6 C-4 12 6 12 7 6 C12 8 15 3 12 0 Z', x, h - t, s);
    b.fill(0x79b6b4, swell(y + 9, 1.6, 27, 0.2)); const C = [CORAL, GOLD, 0x3f8f8a, CREAM, 0xb04a5c]; const roof = [(w, t) => `L${w} ${t} L0 ${t + 8} L${-w} ${t} Z`, (w, t) => `L${w} ${t} L${w * 0.55} ${t} L${w * 0.55} ${t + 5} L${w * 0.2} ${t + 5} L${w * 0.2} ${t + 9} L${-w * 0.2} ${t + 9} L${-w * 0.2} ${t + 5} L${-w * 0.55} ${t + 5} L${-w * 0.55} ${t} L${-w} ${t} Z`, (w, t) => `L${w} ${t} C${w * 0.5} ${t} ${w * 0.6} ${t + 8} 0 ${t + 9} C${-w * 0.6} ${t + 8} ${-w * 0.5} ${t} ${-w} ${t} Z`];
    for (const [i, x, t] of [[0, -20, 24], [1, -10, 30], [2, 0, 26], [3, 10, 33], [4, 20, 23]]) { b.fill(C[i], `M-4.8 0 L4.8 0 ${roof[i % 3](4.8, t)}`, x, y + 14); for (let v = 8; v < t - 2; v += 6) for (const u of [-2.2, 2.2]) b.fill(NAVY, [[u - 1.1, v], [u + 1.1, v], [u + 1.1, v + 3.6], [u - 1.1, v + 3.6]], x, y + 14); }
    b.fill(0x24465f, 'M-46 8 C-44 22 -20 25 2 23 C22 21 32 12 38 16 C42 24 36 32 45 36 C43 30 47 26 50 24 C48 18 50 8 42 8 C34 -6 16 -16 -8 -17 C-32 -18 -46 -8 -46 8 Z', 0, y); b.fill(0xdfe4dc, 'M-46 6 C-36 2 -20 0 -6 -5 C6 -9 12 -12 14 -14 C4 -17 -8 -17 -8 -17 C-32 -18 -45 -8 -46 6 Z', 0, y); for (const k of [0, 1, 2, 3]) b.line(0x9fb0ae, `M${-43 + k * 4} ${2 - k * 4.4} C${-30 + k * 3} ${-1 - k * 3.6} ${-16 + k * 2} ${-4 - k * 3} ${-1 + k * 1.5} ${-8.5 - k * 2}`, 0.8, 0.5, 0, y);
    b.line(0x142c40, 'M-45.5 7 C-36 3 -28 3 -21 5', 1.2, 0.7, 0, y); b.fill(CREAM, disc(-19, y + 9, 2.2)); b.fill(0x101c28, disc(-19.4, y + 8.9, 1.3)); b.fill(0x1a3650, 'M0 -6 C2 -16 12 -22 20 -21 C17 -14 14 -8 10 -3 Z', 0, y);
    b.fill(0x3d95a0, swell(y - 4, 1.7, 24, 0.6)); b.fill(0x276a80, swell(y - 18, 1.6, 30, 0.15)); b.fill(0x1b4560, swell(y - 31, 1.4, 26, 0.45)); for (const [x, v, s, e] of [[-30, 0.42, 0.7, 1], [18, 0.3, 0.9, -1], [-8, 0.16, 0.6, 1]]) b.fill([GOLD, CORAL, CREAM][Math.round(v * 5)] ?? CREAM, `M${-9 * e} 0 C${-4 * e} 5 ${4 * e} 5 ${8 * e} 1 L${13 * e} 4.5 L${12 * e} -4 L${8 * e} -1 C${4 * e} -5 ${-4 * e} -5 ${-9 * e} 0 Z`, x, v * y, s);
  },
  // The real owner of the town, with chips.
  (b, h) => {
    const y = Math.max(59, h * 0.5); b.fill(0x3c9c98, [[-50, 0], [50, 0], [50, h], [-50, h]]); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.1; const far = h; b.fill(0x55b0a8, [[0, y + 20], [Math.cos(a) * far, y + 20 + Math.sin(a) * far], [Math.cos(a + 0.34) * far, y + 20 + Math.sin(a + 0.34) * far]]); }
    b.fill(0x8d9aa2, `M-50 0 L-50 ${y - 26} C-42 ${y - 10} -28 ${y - 6} -18 ${y - 8} L18 ${y - 8} C30 ${y - 6} 44 ${y - 12} 50 ${y - 28} L50 0 Z`); b.fill(0xf6f3ea, `M-24 0 C-30 ${y * 0.4} -26 ${y - 12} -21 ${y + 8} L21 ${y + 8} C25 ${y - 12} 30 ${y * 0.4} 25 0 Z`); b.fill(0xf6f3ea, disc(0, y + 20, 24, 23)); b.fill(0xdfe3e0, 'M-24 18 C-24 2 -14 -6 -6 -10 C-14 4 -14 14 -16 30 C-20 30 -24 26 -24 18 Z', 0, y);
    b.fill(GOLD, 'M10 27 C24 30 40 26 48 16 C50 12 49 6 46 5 C42 10 30 12 10 10 Z', 0, y); b.fill(0xd8902a, 'M10 17 C24 18 38 15 46 5 C42 9 28 11 10 10 Z', 0, y); b.fill(CORAL, disc(38, y + 11.4, 3.4, 2)); b.fill(GOLD, disc(6, y + 26, 5)); b.fill(0xfaf6e8, disc(6, y + 26, 3.9)); b.fill(0x14202a, disc(7, y + 26, 2.2)); b.line(0x5a666c, 'M-3 34 L14 30.5', 2.4, 1.6, 0, y); // it is not in the mood
    b.fill(0x1d3557, 'M-25 36 C-24 56 24 56 25 36 C10 41 -10 41 -25 36 Z', 0, y); b.fill(CREAM, 'M-25 36 C-10 41 10 41 25 36 L25 41 C10 46 -10 46 -25 41 Z', 0, y); b.fill(0x14202a, 'M2 38 C14 39 30 36 36 31 C32 30 18 32 2 34 Z', 0, y); b.line(GOLD, 'M0 46.5 L0 53', 1.3, 1.3, 0, y); b.line(GOLD, 'M-3 51 L3 51', 1.1, 1.1, 0, y); b.line(GOLD, 'M-4 48.5 Q0 44.5 4 48.5', 1.2, 1.2, 0, y);
    const q = y - 30; for (const [x, t, a] of [[-9, 21, -3], [-5, 26, -1.5], [-1, 23, 0], [3, 28, 1], [7, 22, 2.4], [11, 19, 4]]) b.line(x % 2 ? 0xf6c94e : 0xe8b038, `M${x} 0 L${x + a} ${t}`, 3.2, 3.2, 1, q); b.fill(CORAL, 'M-14 6 L16 6 L4 -28 L-2 -28 Z', 0, q); b.fill(CREAM, 'M-10.2 -5 L12.2 -5 L9.2 -13.5 L-7.2 -13.5 Z', 0, q);
  },
  // Everybody swims to work, and one swims back.
  (b, h) => {
    b.fill(0xefe3c8, [[-50, 0], [50, 0], [50, h], [-50, h]]); const rows = Math.round(h / 18); const d = h / rows; const C = [0x24566e, 0x3d95a0, 0x8ec6bd, 0x1b3a57];
    for (let r = 0; r < rows; r++) for (let i = -2; i < 3; i++) { const odd = r === rows - 3 && i === 0; const e = odd ? 1 : -1; const [x, y] = [i * 32 + (r % 2 ? 8 : -8), (r + 0.5) * d]; if (Math.abs(x) > 62) continue; const c = odd ? CORAL : C[(r * 3 + i + 6) % 4]; b.fill(c, `M${-10 * e} 0 C${-5 * e} 5.6 ${4 * e} 5.6 ${8 * e} 0.8 L${12.5 * e} 5 L${11.5 * e} -4.6 L${8 * e} -0.8 C${4 * e} -5.6 ${-5 * e} -5.6 ${-10 * e} 0 Z`, x, y, 1.3); b.line(0xefe3c8, `M${-3.6 * e} 3.4 Q${-1.4 * e} 0 ${-3.6 * e} -3.4`, 0.8, 0.8, x, y, 1.3); b.fill(0xefe3c8, disc(x - 8.6 * e, y + 1.2, 1.25)); }
  },
];

// Paints design number which, from 1, between (u0, v0) and (u1, v1) on a wall. After dark three lamps below it shine upwards.
const LAMP = skin(0xfff0d0, 0, 0.4, 0, -3);
export function mural(f, which, u0, v0, u1, v1, cloth, flip = false) {
  for (const t of [0.18, 0.5, 0.82]) { const u = u0 + (u1 - u0) * t; const v = v0 - 0.12; f.box(f.c.small, u - 0.16, v - 0.12, 0.22, u + 0.16, v, 0.42, IRON, 0); f.box(f.c.small, u - 0.13, v, 0.25, u + 0.13, v + 0.012, 0.39, LAMP, 63 - TOP); f.box(f.c.small, u - 0.03, v - 0.1, 0, u + 0.03, v - 0.05, 0.22, IRON, BACK); f.c.glow.halo(f, u, v + 0.35, 1.7, 0xffc880); }
  const o = f.c.paint; const k = (u1 - u0) / 100; const h = (v1 - v0) / k; const put = (c, P) => {
    o.room(P.length, 0); const at = o.n; for (const [x, y] of P) { const q = o.corner(...f.at(u0 + ((flip ? -1 : 1) * Math.max(-50, Math.min(50, x)) + 50) * k, v0 + Math.max(0, Math.min(h, y)) * k, 0.04), f.nx, 0, f.nz); o.run.set(PLAIN_PAINT, q / 2); o.tint.set([c >> 16, (c >> 8) & 255, c & 255, 52 - (42 * y) / h], q); o.skin.set([9, 10, cloth, 0], q); } return at;
  };
  const face = (at, T) => { o.room(0, T.length * 3); for (const [a, b, c] of T) { o.index[o.m++] = at + a; o.index[o.m++] = at + (flip ? c : b); o.index[o.m++] = at + (flip ? b : c); } };
  const move = (d, dx, dy, s) => (typeof d === 'string' ? trace(d) : d).map(([x, y]) => [x * s + dx, y * s + dy]);
  DESIGNS[which - 1]({
    fill(c, d, dx = 0, dy = 0, s = 1) { const P = move(d, dx, dy, s).map(([x, y]) => new Vector2(x, y)); if (ShapeUtils.area(P) < 0) P.reverse(); face(put(c, P.map(({ x, y }) => [x, y])), ShapeUtils.triangulateShape(P, [])); },
    line(c, d, w0, w1, dx = 0, dy = 0, s = 1) {
      const P = move(d, dx, dy, s); const n = P.length - 1; const S = P.flatMap(([x, y], i) => { const [a, b] = [P[Math.max(0, i - 1)], P[Math.min(n, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const w = ((w0 + ((w1 - w0) * i) / n) * s) / 2 / l; return [[x - (b[1] - a[1]) * w, y + (b[0] - a[0]) * w], [x + (b[1] - a[1]) * w, y - (b[0] - a[0]) * w]]; });
      face(put(c, S), Array.from({ length: n }, (_, i) => [[2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2]]).flat());
    },
  }, h);
}
