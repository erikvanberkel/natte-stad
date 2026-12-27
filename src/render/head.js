// Heads. The shape comes from soft forms like in clay: skull, jaw, cheeks, nose, lips. Eyes, brows and mouth colours are
// drawn by the shader, at the same places. Measures are in metres from the point between the eyes, level with the ears.
import { clamp, lerp } from '../core/util.js';
import { curve, TAU, tube } from './cut.js';
import { CHEST, HEAD, NECK, smooth, weighTrunk } from './bones.js';
import { noise } from './relief.js';
import { Field, reach, Sheets } from './sheets.js';

const EYES = [0, 1.64, 0.008]; // that point in a standing body
// From the eyes down to the chin a head is this much shorter than its shape is worked out, as a woman's is. What the shader draws on a face keeps to the shape.
export const SHORT = 0.95; const CHIN = -0.11;
const DEG = Math.PI / 180; const bump = (x) => Math.exp(-x * x);
// Directions from the middle of the head, in degrees from the front and up, and what lies between two of them.
const way = (turn, up) => { const a = turn * DEG; const e = up * DEG; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
const slide = (a, b, t) => { const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); const s = Math.sin(w); if (s < 1e-4) return a; const p = Math.sin((1 - t) * w) / s; const q = Math.sin(t * w) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; };

// What makes one face differ from another. 1 is average; `man` and `old` run from 0 to 1, and what starts at 0 can go either way.
const FACE = { man: 0, old: 0, full: 0, wide: 1, jaw: 1, chin: 1, cheeks: 1, nose: 1, broad: 1, hook: 0, lips: 1, brow: 1, neck: 1, long: 1 };
export function headField(face) {
  const { man: m, old: o, full, wide: w, jaw, chin, cheeks, nose: n, broad, hook, lips: l, brow, neck, long } = { ...FACE, ...face }; const g = new Field(); const fat = 0.004 * full; g.long = long;
  // Skull, forehead and the middle of the face.
  g.ball(0, 0.034, -0.011, 0.0735 * w, 0.0835, 0.0885).ball(0, 0.036, 0.026, 0.0585 * w, 0.05, 0.0575, 0.03).ball(0, -0.034, 0.03, 0.048 * w, 0.058, 0.0535, 0.03);
  g.cones(0.0505 * w, 0.012, 0.0425, 0.0135 - 0.003 * o, 0.0555 * w, 0.004, 0.006, 0.0125, 0.03); // temples: they sink in with the years
  // Cheekbones run back to the ears; below them the jaw goes down to its corner and forward to the chin.
  g.cones(0.0435 * w, -0.0205, 0.0585, 0.0105 + 0.001 * cheeks, 0.0615 * w, -0.0125, 0.014, 0.009, 0.022); g.balls(0.0385 * w, -0.0225 - 0.002 * o, 0.0655, 0.0145, 0.0105 * cheeks, 0.0125 * cheeks, 0.02);
  const jx = (0.0405 + 0.0055 * m) * jaw * w; const jy = -0.0705 - 0.004 * m; const cy = -0.0985 * chin ** 0.3; g.cones(0.0535 * w, -0.03, 0.004, 0.0105, jx, jy, 0.012, 0.0125 + 0.0015 * m + fat * 0.5, 0.024).cones(jx, jy, 0.012, 0.0125 + 0.0015 * m + fat * 0.5, 0.0125 * (1 + 0.35 * m) * w, cy, 0.0695, 0.0125 + 0.001 * m, 0.024);
  g.ball(0, cy, 0.0765, 0.0165 + 0.004 * m, 0.0125, 0.0135 * chin, 0.018); g.balls(0.0325 * w, -0.048 - 0.004 * o, 0.048, 0.0252 + fat, 0.0275 + fat, 0.0242 + fat * 0.6, 0.03); // chin and cheeks
  if (o) g.balls(0.0335 * w, -0.0835, 0.0505, 0.0135 * o ** 0.5, 0.011 * o ** 0.5, 0.017 * o ** 0.5, 0.02); // they sag beside the chin
  // Brow, sockets, and eyes under their lids.
  g.cones(0.012, 0.0175, 0.0805 + 0.003 * m * brow, 0.0075 + 0.002 * m, 0.0425 * w, 0.0185 - 0.003 * o, 0.066, 0.0078 + 0.001 * m, 0.018); g.balls(0.0315, -0.0005, 0.0985, 0.0195, 0.0125, 0.019, 0.014, true); g.balls(0.0315, 0, 0.0655, 0.0142, 0.0132, 0.0142, 0.006);
  if (o) g.balls(0.0315, -0.0128, 0.0705, 0.0122, 0.0042 * o ** 0.5, 0.005 * o ** 0.5, 0.007); // bags
  // Nose: its broad foot, then bridge, tip, wings and nostrils.
  const tz = 0.1015 + 0.011 * (n - 1); const ty = -0.0385 - 0.004 * hook - 0.0015 * o; g.cone(0, 0.0, 0.0705, 0.0105, 0, -0.036, 0.0785, 0.0155 * broad, 0.014);
  g.cone(0, 0.005, 0.0795, 0.0058, 0, -0.0185, 0.0905 + 0.006 * (n - 1) + 0.0045 * hook, 0.0066 * n ** 0.5, 0.012).cone(0, -0.0185, 0.0905 + 0.006 * (n - 1) + 0.0045 * hook, 0.0066 * n ** 0.5, 0, ty, tz, 0.0082 * n ** 0.6 * broad ** 0.4, 0.01);
  const nx = 0.0118 * broad; g.balls(nx, -0.0428, 0.0925 + 0.004 * (n - 1), 0.0062 * broad, 0.0062, 0.0088, 0.007); g.balls(0.0062 * broad, -0.0492, 0.0975 + 0.008 * (n - 1), 0.0034 * broad, 0.0036, 0.0052, 0.003, true);
  // Round the mouth, then the lips with the line between them, the groove above them and the dent above the chin.
  g.ball(0, -0.0665, 0.0665, 0.0315, 0.0235, 0.0265, 0.02); g.cones(0.0215, -0.0715, 0.0835, 0.0022, 0.0055, -0.0655, 0.0932, 0.0037 * l, 0.005).cone(-0.0055, -0.0655, 0.0932, 0.0037 * l, 0.0055, -0.0655, 0.0932, 0.0037 * l, 0.003).cones(0.0195, -0.0725, 0.0832, 0.0026, 0.0045, -0.0768, 0.0912, 0.0051 * l, 0.005).cone(-0.0045, -0.0768, 0.0912, 0.0051 * l, 0.0045, -0.0768, 0.0912, 0.0051 * l, 0.003);
  g.cones(0.0245, -0.0722, 0.0865, 0.0011, 0, -0.0708, 0.0985, 0.0013, 0.004, true); g.ball(0, -0.058, 0.1015, 0.0034, 0.0075, 0.0042, 0.006, true); g.ball(0, -0.0872, 0.0985, 0.0135, 0.0038, 0.0085, 0.01, true);
  // Folds from the wings of the nose to beside the mouth, and on to the jaw: soft grooves that follow the skin.
  if (o) {
    const at = (x, y, z) => g.at(x, y, z); const P = [[0.0178 * broad, -0.0405, 0.7], [0.0238, -0.052, 1], [0.0288, -0.0645, 0.75], [0.0305, -0.0755, 0.2]].map(([x, y, k]) => [x, y, 0.02 + reach(at, x, y, 0.02, 0, 0, 1, 0.14) + 0.0042 - 0.0021 * o * k]);
    for (let i = 1; i < P.length; i++) g.cones(P[i - 1][0], P[i - 1][1], P[i - 1][2], 0.0032, P[i][0], P[i][1], P[i][2], 0.0032, 0.01, true);
  }
  // The neck leans forward, with a muscle from behind the ear to the breastbone on either side.
  const r = (0.0475 + 0.0075 * m) * neck; g.cone(0, -0.06, -0.022, r + 0.002, 0, -0.135, -0.034, r, 0.03).cone(0, -0.135, -0.034, r, 0, -0.24, -0.05, r + 0.014, 0.03).cones(0.05, -0.045, -0.02, 0.011, 0.016, -0.19, 0.004, 0.0085, 0.022); g.ball(0, -0.098, 0.034, 0.03, 0.013 + fat, 0.034, 0.024); if (m > 0.4) g.ball(0, -0.132, 0.0095 + 0.0095 * m, 0.01, 0.013, 0.009, 0.018);
  return g;
}
const MID = [0, -0.012, -0.002]; // the middle of the head
const put = (o, d, t) => { o.x = d[0] * t; o.y = EYES[1] + MID[1] + d[1] * t; o.z = EYES[2] + MID[2] + d[2] * t; };
// u runs round from the front to the left, with more columns in the face; v from the crown to the neck.
const faceTurn = (u) => { const t = u <= 0.5 ? u * 2 : u * 2 - 2; return Math.PI * (0.42 * t + 0.58 * t ** 3); };
// Rings start from the middle of the head, for mouth and chin from lower down, so that they meet the skin squarely. o gets the start, the way out and how far it is.
function headRay(f, u, v, o) {
  const a = faceTurn(u); const q = Math.min(v / 0.8, 1); const n = Math.max(0, (v - 0.8) / 0.2); const y = MID[1] - 0.07 * smooth(0.38, 0.9, q) - 0.088 * n; const z = MID[2] - 0.03 * n;
  // On the face the rings lie at even heights, down to the chin; above it they close over the crown, below it they turn under the jaw.
  const face = Math.atan2(0.0404 - 0.1654 * ((q - 0.17) / 0.76) - y + MID[1], 0.1); const e = q < 0.17 ? (90 - 68 * (q / 0.17) ** 1.15) * DEG : lerp(lerp(face, -50 * DEG, smooth(0.88, 1, q)), -14 * DEG, smooth(0, 1, n));
  o.x = Math.sin(a) * Math.cos(e); o.y = Math.sin(e); o.z = Math.cos(a) * Math.cos(e); o.y0 = y; o.z0 = z; o.t = reach(f, 0, y, z, o.x, o.y, o.z, 0.24); return o;
}
export const onHead = (w, x, y, z) => { const k = smooth(1.485, 1.56, y); weighTrunk(w, x * 0.4, Math.min(y, 1.5), z, 0); return w.keep(1 - k).add(NECK, k * (1 - smooth(1.535, 1.6, y - z * 0.25))).add(HEAD, k * smooth(1.535, 1.6, y - z * 0.25)); };
const stuckToHead = (w) => w.clear().add(HEAD, 1);

// How much light from all round reaches the skin at a place: less where the head itself is close to points a little way out from it, as in the eye sockets and beside the nose.
const HOLLOW = [[0.005, 0.3], [0.011, 0.46], [0.022, 0.46]]; // metres out, and how much each counts
function open(f, x, y, z) {
  const e = 0.0012; let a = f(x + e, y, z) - f(x - e, y, z); let b = f(x, y + e, z) - f(x, y - e, z); let c = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l; const on = f(x, y, z);
  let shut = 0; for (const [far, counts] of HOLLOW) shut += counts * Math.max(0, 1 - (f(x + a * far, y + b * far, z + c * far) - on) / far - 0.06); return Math.max(0.37, 1 - shut * (1 - 0.55 * bump((y + 0.06) / 0.013) * bump(x / 0.022))); // on the upper lip it would look like a moustache
}
export function head(s, field, tag, { nu = 144, nv = 96, steps = [1, 2, 4], shade = true } = {}) {
  const f = (x, y, z) => field.at(x, y, z); const w = nu + 1; const rays = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) rays.push(headRay(f, (i % nu) / nu, j / nv, {}));
  // Where the skin turns away steeply, as beside the nose, single points stick out: pull them back between their neighbours. The wider the grid, the more a nose may stand out.
  const calm = 0.0007 * (144 / nu) ** 2;
  for (let k = 0; k < 2; k++) { const t = rays.map((r) => r.t); for (let j = 1; j < nv; j++) for (let i = 0; i < nu; i++) { const at = (q, r) => t[(j + r) * w + ((i + q + nu) % nu)]; const d = (at(-1, 0) + at(1, 0) + at(0, -1) + at(0, 1)) / 4 - at(0, 0); const more = Math.abs(d) - calm; if (more > 0) rays[j * w + i].t += Math.sign(d) * more * 0.8; } for (let j = 0; j <= nv; j++) rays[j * w + nu].t = rays[j * w].t; }
  s.add(nu, nv, (u, v, o) => { const r = rays[Math.round(v * nv) * w + Math.round(u * nu)]; const y = r.y0 + r.y * r.t; const z = r.z0 + r.z * r.t; o.x = EYES[0] + r.x * r.t; o.y = EYES[1] + y + clamp(y, CHIN, 0) * (SHORT * field.long - 1) * smooth(-0.21, CHIN, y); o.z = EYES[2] + z; o.ao = Math.min(1 - 0.38 * smooth(-0.085, -0.115, y) * smooth(0.075, 0.03, z), shade && r.z > 0 ? open(f, r.x * r.t, y, z) : 1); }, onHead, tag, { flip: true, steps, uneven: true, rough: steps[1] && [steps[1] * 2, steps[1]] });
}
// An ear: a dish with a rolled rim, a ridge inside it and a lobe. It leans away from the head towards the back.
export function ear(s, tag, { steps = [1, 2, 0], nu = 24, nv = 14 } = {}) {
  const A = [0.46, 0, -0.888]; const B = [-0.05, 0.985, -0.16]; const N = [0.888, 0.05, 0.46];
  s.add(nu, nv, (u, v, o) => {
    const a = u * TAU; const c = Math.cos(a); const q = Math.sin(a); const back = v < 0.28; const r = back ? 0.62 + 0.38 * (v / 0.28) : 1 - ((v - 0.28) / 0.72);
    const wide = 0.0165 * (1 + 0.3 * q) * c + 0.003; const high = 0.0305 * q; const lobe = smooth(-0.55, -0.9, q);
    let h = back ? -0.0045 + 0.007 * (v / 0.28) ** 2 : 0.0025 + 0.0058 * bump((r - 0.87) / 0.1) * (1 - lobe * 0.7) + 0.0042 * bump((r - 0.52) / 0.12) * smooth(-0.9, -0.2, q) - 0.0055 * smooth(0.45, 0.15, r) + 0.006 * bump((r - 0.6) / 0.2) * bump((Math.abs(Math.abs(a - Math.PI)) - 0.25) / 0.4);
    const front = smooth(0.006, -0.012, wide * r); h = h * (1 - front * 0.5) - 0.002 * front;
    const x = wide * r; const y = high * r; o.x = EYES[0] + 0.0725 + A[0] * x + B[0] * y + N[0] * h; o.y = EYES[1] - 0.007 + A[1] * x + B[1] * y + N[1] * h; o.z = EYES[2] - 0.006 + A[2] * x + B[2] * y + N[2] * h;
    o.ao = back ? 0.6 : 0.5 + 0.5 * smooth(-0.002, 0.006, h);
  }, stuckToHead, tag, { mirror: true, steps });
}

// Where hair ends: [degrees from the front, degrees above the middle of the head]. It comes forward at the temples, runs down in front of the ear, over it and behind it to the nape. The other line is that of hair that is combed back.
const HAIRLINE = curve([[0, 50], [22, 52], [36, 49], [46, 39], [53, 25], [58, 12], [64, -1], [70, -11], [76, -13], [81, -4], [86, 12], [92, 24], [99, 26], [107, 20], [113, 4], [119, -12], [130, -27], [150, -36], [180, -39]]);
const COMBED = curve([[0, 49], [10, 51], [24, 51], [36, 47], [46, 37], [53, 25], [58, 14], [64, 4], [72, 1], [80, 6], [86, 16], [92, 24]]);
const OVER_EAR = curve([[84, 13], [89, 22], [95, 27], [102, 25], [109, 14], [116, 0], [124, -12], [136, -25], [155, -39], [180, -48]]);
export const hairline = (deg) => HAIRLINE(deg, 1);
// The shader thins hair out towards its ends, strand by strand. For that o.v runs down to 0 there, 1 for every 20 cm, and o.u from 0 to 1.4 between two loose edges, 1 for every 29 cm; from 2 on it goes round the head.
const THIN = 7; const apart = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) / 2; // so many degrees beyond its line the last thin strands end
// Loose locks over the hair: narrow strips that begin just below it, follow the strands of the style that `lies` works out, and come free of it towards their tips. They give the outline some life, and only show from close by.
// from: between where they begin, long: how far they go on, both in v; wide: in u; lift: how far they stand off; metres: how long that is; past: how far beyond the edge of the hair they may hang; ring: whether u goes all the way round; both: whether `lies` is one half of the head; back: whether the hair is combed away from its line, so that o.v grows towards the tips there.
export const LOCK = 8; // from here on o.u is the number of a lock, and what follows the comma runs from its one edge to the other
function locks(s, lies, weigh, tag, { n, from, long, wide, lift, metres, drift = 0.02, past = 1, ring = false, both = false, back = false, first = 0 }) {
  for (let k = 0, laid = 0; laid < n && k < n * 2; k++) {
    const r = (i) => noise((k + first) * 7.3 + i * 3.1, i * 5.7 + 0.4) * 0.5 + 0.5; const side = both && k % 2 ? -1 : 1; const middle = ring ? (k * 0.618034 + 0.03 * r(1)) % 1 : lerp(0.1, 0.9, (k * 0.618034 + 0.3) % 1);
    const start = lerp(...from, r(2)); const end = Math.min(past * (1 - 0.14 * r(8)), start + long * lerp(0.75, 1.25, r(3))); const p = {}; const q0 = {}; const q1 = {}; const q2 = {}; const E = 0.012; const bend = drift * (r(4) * 2 - 1); const up = lift * lerp(0.4, 1.1, r(5)); const kick = lift * 1.4 * r(6) ** 2; const half = lerp(0.7, 1.3, r(7)) / 2;
    // Steps of the same length in metres, not in v: over the top of the head a step in v can be 5 cm, and a lock would go straight through the hair there.
    const gone = [0]; for (let i = 0; i <= 24; i++) { const t = i % 2 ? q1 : q2; const last = i % 2 ? q2 : q1; lies(ring ? ((middle % 1) + 1) % 1 : middle, lerp(start, end, i / 24), t); if (i) gone.push(gone[i - 1] + Math.hypot(t.x - last.x, t.y - last.y, t.z - last.z)); }
    const reach = (v) => { const want = v * gone[24]; let i = 1; while (i < 24 && gone[i] < want) i++; return (i - 1 + (want - gone[i - 1]) / (gone[i] - gone[i - 1] || 1)) / 24; };
    const lock = (u, v, o) => {
      const at = lerp(start, end, reach(v)); const q = u * 2 - 1; const turn = middle + bend * v * v + q * half * (wide.call ? wide(at) : wide) * (0.08 + 0.92 * smooth(0, 0.45, v)) * (1 - 0.75 * v * v); const here = (a, b, to) => lies(ring ? ((a % 1) + 1) % 1 : clamp(a, 0, 1), b, to); here(turn, at, o);
      // It faces the way the hair below it does; away from the head is not the same thing.
      const y = o.y - EYES[1] - MID[1]; const z = o.z - EYES[2] - MID[2]; let d = [o.x, y * smooth(-0.13, -0.03, y), z]; const sure = Math.max(E, Math.min(at, 0.995 - E)); here(turn - E, sure, p); here(turn + E, sure, q0); here(turn, sure - E, q1); here(turn, sure + E, q2);
      const a = [q0.x - p.x, q0.y - p.y, q0.z - p.z]; const b = [q2.x - q1.x, q2.y - q1.y, q2.z - q1.z]; const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; if (Math.hypot(...c) > 1e-9) d = c.map((t) => t * Math.sign(c[0] * d[0] + c[1] * d[1] + c[2] * d[2] || 1)); if (o.lean) { const k = Math.hypot(...d); d = d.map((t, i) => lerp(t / k, o.slope[i], o.lean)); } const l = Math.hypot(...d); d = d.map((t) => t / l);
      const h = -0.0012 * smooth(0.2, 0, v) + up * smooth(0, 0.55, v) + kick * v ** 3 + 0.0012 * (1 - q * q) * smooth(0, 0.3, v) * (1 - v); o.x = (o.x + d[0] * h) * side; o.y += d[1] * h; o.z += d[2] * h;
      o.u = LOCK + first + k + 0.02 + 0.96 * u; o.v = ((1 - v) * metres) / 0.2; o.ao = clamp(o.ao * lerp(0.8, 1, smooth(0, 0.6, v)), 0.35, 1); o.lean = 0.85; o.slope = [d[0] * side, d[1], d[2]];
    };
    // Round an ear, and where all hair comes together, a lock would fold over and show its dark back: there none grows.
    const P = []; for (let j = 0; j <= 6; j++) for (let i = 0; i <= 2; i++) { const o = { ao: 1, own: 1, lean: 0 }; lock(i / 2, j / 6, o); P.push(o); }
    const turned = (a, b, c) => { const [u, v] = [b, c].map((q) => [q.x - a.x, q.y - a.y, q.z - a.z]); const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return Math.hypot(...f) > 1e-7 && [a, b, c].some((q) => (f[0] * q.slope[0] + f[1] * q.slope[1] + f[2] * q.slope[2]) * side < 0); };
    let folds = false; for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; folds ||= turned(P[a], P[a + 3], P[a + 1]) || turned(P[a + 1], P[a + 3], P[a + 4]); }
    if (folds) continue; laid++; s.add(2, 6, (u, v, o) => Object.assign(o, P[Math.round(v * 6) * 3 + Math.round(u * 2)]), weigh, tag, { closed: false, flip: side > 0, steps: [1, 0, 0], against: back });
  }
}
// Hair combed back to the nape: arches from ear to ear, from the hairline to where the braid begins. full: how much it stands up behind the forehead; lined: whether it needs an inside of its own; loose: how many locks lie over it.
export function combedHair(s, skin, tag, { thick = 0.007, full = 0.005, nu = 96, nv = 40, steps, lined = false, loose = 0 } = {}) {
  const lies = (u, v, o) => {
    const f = u * Math.PI; const q = Math.sin(f); const turn = 84 + 96 * v ** 0.9; const p = way(turn, OVER_EAR(turn, 1)); const a = (50 + 176 * v) * DEG;
    const y = p[1] * (1 - q) + Math.sin(a) * q; const z = p[2] * (1 - q) + Math.cos(a) * q - 0.18 * q * (1 - q) * (1 - v) * 2; const x = Math.cos(f) * p[0] * (1 + 1.5 * q); const m = Math.hypot(x, y, z);
    const from = 90 - 180 * u; const h = way(from, COMBED(Math.abs(from), 1) - THIN * smooth(0, 0.12, Math.min(u, 1 - u)) + 0.9 * noise(u * 47, 3) + 1.3 * noise(u * 11, 5)); const d = slide(h, [x / m, y / m, z / m], smooth(0, 0.32, v));
    const root = smooth(0.03, 0.17, v) * (0.25 + 0.75 * smooth(0, 0.07, Math.min(u, 1 - u))); const strand = noise(u * 46, v * 2.5, 512) * 0.0016 + noise(u * 17, v * 1.5, 512) * 0.002;
    put(o, d, skin(...d) + 0.0008 + root * (thick + strand + 0.004 * smooth(0.35, 0.75, v) + full * smooth(0.06, 0.26, v) * smooth(0.1, 0.6, d[1]))); o.u = u * 1.4; o.v = apart(h, d); o.ao = 0.8 + 48 * strand * root;
  };
  s.add(nu, nv, lies, stuckToHead, tag, { closed: false, flip: true, steps, rough: [4, 2] }); if (lined) lining(s, (u, v, o) => lies(u, v * 0.4, o), tag);
  locks(s, lies, stuckToHead, tag, { n: loose, from: [0.06, 0.6], long: 0.3, wide: 0.045, lift: 0.0026, metres: 0.06, drift: 0.03, past: 0.8, back: true });
}
// Hair stands off the head a little, and at the far temple one would look through under it: there it has a dark inside.
function lining(s, lies, tag, o = {}) { s.add(24, 6, (u, v, p) => { lies(u, v, p); p.ao = 0.3; p.lean = 0; }, stuckToHead, tag, { closed: false, steps: [1, 2, 0], ...o }); }
// Hairs that came loose from the edge of the hair at the temples, before the ears and in the nape. They lie along the skin, fall, and bend back the way the rest is combed.
export function strays(s, skin, tag, n) {
  for (let k = 0; k < n; k++) {
    const r = (i) => noise(k * 7.3 + i * 3.1, i * 5.7 + 0.4) * 0.5 + 0.5; const side = k % 2 ? 1 : -1; const nape = k % 3 === 2; const turn = nape ? lerp(118, 165, r(1)) : lerp(40, 80, r(1)); const up = nape ? OVER_EAR(turn, 1) + 6 : COMBED(turn, 1) + 2 + 3 * r(2);
    const fall = lerp(12, 30, r(3)); const back = nape ? lerp(-6, 6, r(5)) : lerp(3, 15, r(5)); const out = lerp(0.0008, 0.0045, r(4));
    s.add(1, 9, (u, v, o) => {
      const at = turn + back * v ** 0.7 + 1.5 * Math.sin(v * 5 + k); const d = way(at, up - fall * v ** 1.2); const e = way(at + 90, 0); const w = 0.0009 * Math.sqrt(1.02 - v) * (u * 2 - 1);
      put(o, d, skin(...d) + 0.0006 + out * Math.sin(v * 2.6)); o.x = (o.x + e[0] * w) * side; o.z += e[2] * w; o.u = 2 + k * 0.03 + u * 0.004; o.v = 0.2 * (1 - v) + 0.02; o.ao = 0.6; o.lean = 1; o.slope = [d[0] * side, d[1], d[2]];
    }, stuckToHead, tag, { closed: false, flip: side > 0, steps: [1, 0, 0] });
  }
}
// How far out the skin lies in every direction from the middle of the head, looked up instead of searched for.
export function skull(field) {
  const W = 72; const H = 40; const t = new Float32Array((W + 1) * (H + 1)); const at = (x, y, z) => field.at(x, y, z);
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const a = (i / W) * TAU; const e = (j / H - 0.5) * Math.PI; t[j * (W + 1) + i] = reach(at, ...MID, Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e), 0.24); }
  return (dx, dy, dz) => { const a = ((Math.atan2(dx, dz) / TAU + 1) % 1) * W; const e = (Math.asin(clamp(dy, -1, 1)) / Math.PI + 0.5) * H; const i = Math.min(W - 1, Math.floor(a)); const j = Math.min(H - 1, Math.floor(e)); const f = a - i; const g = e - j; const k = j * (W + 1) + i; return (t[k] * (1 - f) + t[k + 1] * f) * (1 - g) + (t[k + W + 1] * (1 - f) + t[k + W + 2] * f) * g; };
}
// Many heads out of one: how every point of the plain head moves for each of these faces, two rows per face, places and normals. Under the hair and round the ears nothing moves, or hair and hats would not fit.
export function morphs(faces, grid) {
  const make = (f) => { const s = new Sheets(); head(s, headField(f), { group: 0, option: 0, slot: 0, layer: 0 }, { ...grid, shade: false }); return s.made[0]; }; const base = make({}); const n = base.pos.length / 3; const data = new Float32Array(n * faces.length * 8); const EAR = way(94, 3);
  const free = Array.from({ length: n }, (_, i) => { const x = Math.abs(base.pos[i * 3]); const y = base.pos[i * 3 + 1] - EYES[1] - MID[1]; const z = base.pos[i * 3 + 2] - EYES[2] - MID[2]; const r = Math.hypot(x, y, z); const up = Math.asin(y / r) / DEG - hairline(Math.atan2(x, z) / DEG); return smooth(-5, -16, up) * smooth(15, 30, (2 * apart(EAR, [x / r, y / r, z / r])) / DEG); });
  faces.forEach((f, k) => { const m = make(f); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { data[(k * 2 * n + i) * 4 + c] = (m.pos[i * 3 + c] - base.pos[i * 3 + c]) * free[i]; data[((k * 2 + 1) * n + i) * 4 + c] = (m.nor[i * 4 + c] - base.nor[i * 4 + c]) * free[i]; } });
  return { data, n, rows: faces.length * 2 };
}

// ---- hair styles and hats, laid on the skull ----
const aside = (deg) => Math.min(deg, 360 - deg);
const FRINGE = curve([[0, 32], [16, 31], [32, 27], [46, 18], [56, 7], [64, -4], [70, -13], [76, -15], [81, -5], [86, 12], [92, 24], [99, 26], [107, 20], [113, 4], [119, -12], [130, -29], [150, -40], [180, -46]]);
export const HAIR_CAP = { crop: 1, swept: 2, combed: 3, parted: 4, curls: 5, ring: 6, fringe: 7 }; export const HAIR_TAIL = { bob: 1, long: 2, pony: 3, bun: 4, hatBob: 5, hatLong: 6 };
export function hairStyles(s, skin, cap, tail) {
  const CROWN = way(180, 72); const strand = (u, v) => noise(u * 44, v * 3, 44) * 0.6 + noise(u * 19, v * 2 + 7, 19);
  // Curls: round tufts with creases between them. How high a point lies on the tuft that it belongs to, 1 on top and 0 at the edge.
  const tuft = (x, y, z) => { let near = 9; const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); for (let n = 0; n < 27; n++) { const a = i + (n % 3) - 1; const b = j + (Math.floor(n / 3) % 3) - 1; const c = k + Math.floor(n / 9) - 1; const h = Math.imul(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791), 2654435761) >>> 0; near = Math.min(near, (a + 0.15 + 0.7 * ((h & 1023) / 1023) - x) ** 2 + (b + 0.15 + 0.7 * (((h >> 10) & 1023) / 1023) - y) ** 2 + (c + 0.15 + 0.7 * ((h >>> 22) / 1023) - z) ** 2); } return Math.max(0, 1 - near); };
  // Hair falls straight on over the ears; only its last stretch follows the edge round them. It grows out of nothing, or with `hangs` ends in the air.
  // sweep: so many degrees it falls to one side over the forehead, in uneven locks that hang lower there.
  const grown = (option, line, thick, { curl = 0, hangs = 0, sweep = 0, nu = 48, nv = 22, loose = null } = {}) => {
    const lies = (u, v, o) => {
      const deg = u * 360 + sweep * bump(aside(u * 360) / 48) * v; const q = aside(deg); const end = way(deg, line(q, 1) - sweep * (0.35 * Math.sin(deg * DEG) + 0.2 * noise(u * 34, 4, 34)) * bump(q / 48) - THIN - 34 * bump((q - 98) / 12) * smooth(1, 0.55, v)); const d = slide(CROWN, end, v); const y = apart(CROWN, end) * (1 - v); const edge = Math.max(smooth(0.01, 0.3, y), hangs * bump(q / 60)); const n = curl ? tuft(...d.map((c) => (c * (skin(...d) + thick(d, v, q))) / 0.019)) * 2 - 1 : strand(u, v);
      put(o, d, skin(...d) + 0.0008 + (thick(d, v, q) + (curl || 0.0016) * n) * edge); o.u = 2 + u * 1.7; o.v = y; o.ao = clamp(0.84 + (curl ? 0.3 : 0.16) * n * edge, 0.35, 1);
    };
    s.add(nu, nv, lies, stuckToHead, { ...cap, option }, { flip: true }); lining(s, (u, v, o) => lies(u, 0.25 + 0.75 * v, o), { ...cap, option }, { closed: true });
    // As wide everywhere, though the strands draw together on the crown; there some go round, so that they do not all meet in one point.
    if (loose) { const wide = (v) => 0.024 / Math.max(0.16, Math.sin(Math.min(1.57, v * 1.9))); locks(s, lies, stuckToHead, { ...cap, option }, { from: [0.12, 0.72], ring: true, wide, ...loose }); locks(s, lies, stuckToHead, { ...cap, option }, { ...loose, n: 16, from: [0.015, 0.07], long: 0.24, metres: 0.045, ring: true, wide, drift: 0.16, first: 200 }); }
  };
  grown(HAIR_CAP.crop, HAIRLINE, (d, v, q) => 0.005 + 0.006 * smooth(0.25, 0.8, d[1]) + 0.003 * bump(q / 40) * smooth(0.5, 0.8, v), { loose: { n: 84, long: 0.24, lift: 0.0019, metres: 0.038 } });
  // Longer on top and combed to one side.
  grown(HAIR_CAP.swept, HAIRLINE, (d, v, q) => 0.0055 + 0.016 * smooth(0.35, 0.8, d[1]) * (1 - 0.75 * bump((d[0] - 0.36) / 0.09) * smooth(-0.5, 0.1, d[2])) + 0.011 * bump(q / 42) * smooth(0.45, 0.85, v) * (1 - 0.3 * d[0]), { loose: { n: 70, long: 0.36, lift: 0.0034, metres: 0.06, drift: 0.05 } });
  grown(HAIR_CAP.curls, HAIRLINE, (d) => 0.016 + 0.013 * smooth(-0.2, 0.7, d[1]), { curl: 0.0045, nu: 96, nv: 48 });
  grown(HAIR_CAP.fringe, FRINGE, (d, v, q) => 0.0055 + 0.0055 * smooth(75, 35, q) + 0.007 * smooth(0.2, 0.8, d[1]) + 0.002 * v, { hangs: 0.45, sweep: 24, loose: { n: 70, from: [0.12, 0.8], long: 0.36, lift: 0.0026, metres: 0.06, past: 1.04 } });
  combedHair(s, skin, { ...cap, option: HAIR_CAP.combed }, { thick: 0.008, nu: 48, nv: 24, steps: [1, 2, 4], lined: true, loose: 44 });
  // Only a ring left, from behind one ear to behind the other: in front of it a full cheek would cut it to shreds.
  const upper = curve([[62, 12], [78, 38], [120, 47], [180, 38]]);
  s.add(40, 10, (u, v, o) => { const deg = 84 + 192 * u; const q = aside(deg); const hi = upper(q, 1) + THIN; const lo = HAIRLINE(q, 1) - THIN - 14 * bump((q - 97) / 9); const d = way(deg, hi + (lo - hi) * v); const edge = smooth(0, 0.4, v) * smooth(1, 0.6, v) * smooth(0, 0.1, Math.min(u, 1 - u)); put(o, d, skin(...d) + 0.0008 + (0.003 + 0.0045 * smooth(88, 112, q) + 0.001 * strand(u * 1.6, v)) * edge); o.u = u * 1.4; o.v = Math.min(v, 1 - v) * (hi - lo) * DEG * 0.5; }, stuckToHead, { ...cap, option: HAIR_CAP.ring }, { closed: false, flip: true, steps: [1, 2, 2], rough: 2 });
  // Parted in the middle, along the forehead to the temples and then down over the ears. A point of such hair, v of the way from the parting to where it hangs free; more: how much further out it lies there than usual.
  // It does not follow the skull inwards but falls straight down from where the head is widest. There it takes the light like a plain curtain, so that two sheets of it that cross look like one.
  const side = (u) => smooth(0, 0.09, u); const LOW = -18;
  const loose = (o, u, v, more) => {
    const turn = 60 + 120 * u; const face = smooth(0.3, 0, u); const bend = way(turn + 4 * (1 - u) - 16 * face, 52 - 44 * u - 16 * face); const d = slide(slide(way(0, 50 + 95 * u), bend, v), slide(bend, way(turn - 4 * face, LOW), v), v); const n = strand(u, v * 0.5); const e = Math.asin(d[1]) / DEG; const a = Math.atan2(d[0], d[2]);
    const off = (0.004 + 0.0105 * smooth(0, 0.3, v + 0.3 * smooth(0.7, 1, u)) + 0.009 * bump((turn - 92) / 26) * smooth(62, 8, e) + 0.0018 * n) * side(u) - 0.001 * (1 - side(u)) + more(e); let r = 0; for (let b = e; b === e || b < 36; b += 4) r = Math.max(r, Math.cos(b * DEG) * (skin(...way(a / DEG, b)) + off));
    o.x = Math.sin(a) * r; o.y = EYES[1] + MID[1] + d[1] * (skin(...d) + off); o.z = EYES[2] + MID[2] + Math.cos(a) * r; o.u = u * 0.8; o.v = 2.6 - v * 0.8; o.ao = clamp(0.82 + 0.18 * n, 0.5, 1) * (0.62 + 0.38 * smooth(0, 0.18, v));
    const l = Math.hypot(1.2 * d[0], d[2]); o.lean = smooth(20, 6, e); o.slope = [(1.2 * d[0]) / l, 0, d[2] / l];
  };
  s.add(24, 20, (u, v, o) => loose(o, u, v, (e) => 0.0015 * clamp((e + 5 + 6 * noise(u * 24, 9, 24)) / 13, -1, 1) - 0.002 * smooth(-7, LOW, e)), stuckToHead, { ...cap, option: HAIR_CAP.parted }, { closed: false, mirror: true, flip: true }); lining(s, (u, v, o) => loose(o, u * 0.5, v, () => 0), { ...cap, option: HAIR_CAP.parted }, { mirror: true }); locks(s, (u, v, o) => loose(o, u, v, () => 0), stuckToHead, { ...cap, option: HAIR_CAP.parted }, { n: 44, from: [0.08, 0.5], long: 0.5, wide: 0.05, lift: 0.0034, metres: 0.08, drift: 0.05, both: true });
  // What hangs down further is a sheet of its own. Its top lies under the crown, follows the same strands and comes out through it so gently, one lock higher than the next, that no edge shows. Under a hat it lies flat, over the ears a little thicker, until it is past the rim.
  // Fills in o, except o.x and o.z below the crown; hands back the turn, how far from the middle line it lies there, and how far down it is, from 0 where it hangs free to 1.
  const was = {}; // the same strand a little higher up: it goes on in that direction at first, and is straight six centimetres lower
  const RIM = curve([[60, 24], [75, 22], [95, 19], [130, 0], [180, -10]]); const hung = (u, v, o, top, length, inside, hat) => {
    const f = 1 - Math.abs(u * 2 - 1); const turn = 60 + 240 * u; const q = Math.min(1, v / top); const w = Math.max(0, (v - top) / (1 - top));
    if (hat) { const e = 25 - 35 * q; const rim = RIM(aside(turn), 1); const t = skin(...way(turn, e)) + (0.0065 + (0.007 + 0.0035 * bump((aside(turn) - 100) / 18)) * smooth(rim, rim - 8, e) + (inside ? -0.011 : 0.0012 * strand(f, 0.5))) * side(f) - 0.001 * (1 - side(f)); const r = Math.cos(e * DEG) * t; o.x = Math.sin(turn * DEG) * r; o.y = EYES[1] + MID[1] + Math.sin(e * DEG) * t; o.z = EYES[2] + MID[2] + Math.cos(turn * DEG) * r; o.u = f * 0.8; o.v = 1.8; } else { loose(o, f, 0.55 + 0.45 * q, () => -0.005 * smooth(0.4, 0, q) - 0.011 * inside * side(f)); if (w > 0) { loose(was, f, 0.95, () => -0.011 * inside * side(f)); const on = 0.03 * (1 - Math.exp((-w * length(turn)) / 0.03)) / (was.y - o.y); o.x += (o.x - was.x) * on; o.z += (o.z - was.z) * on; } if (u > 0.5) { o.x *= -1; o.slope[0] *= -1; } o.lean = inside ? 0 : o.lean * smooth(0.3, 0, w); }
    const z = o.z - EYES[2] - MID[2]; const r = Math.hypot(o.x, z); const a = f === 1 ? 180 : (Math.atan2(o.x, z) / DEG + 360) % 360; o.y -= w * length(turn); if (w > 0) o.v = 1.8 * (1 - w); if (inside) o.ao = 0.34; else if (hat || w > 0) o.ao = clamp(0.82 + 0.18 * strand(f, 0.5 + w * 0.6), 0.5, 1); return [a, r, w];
  };
  const bob = (inside, hat, top) => (u, v, o) => {
    const [turn, r0, w] = hung(u, v, o, top, (deg) => (hat ? 0.092 : 0.078) + 0.02 * smooth(110, 60, aside(deg)), inside, hat); if (!w) return; const r = r0 * (1 + 0.05 * Math.sin(w * 1.6) ** 2 - 0.15 * w ** 3) + inside * 0.011 * smooth(0.85, 1, w);
    o.x = Math.sin(turn * DEG) * r; o.z = EYES[2] + MID[2] + Math.cos(turn * DEG) * r;
  };
  const falls = (w, x, y, z) => onHead(w, x, Math.max(y, 1.575), z);
  for (const [hat, option] of [[0, HAIR_TAIL.bob], [1, HAIR_TAIL.hatBob]]) { s.add(48, 22, bob(0, hat, 9 / 22), falls, { ...tail, option }, { closed: false, flip: true, steps: [1, 2, 4], rough: 3 }); s.add(24, 11, bob(1, hat, 9 / 22), falls, { ...tail, option }, { closed: false, steps: [1, 2, 0] }); }
  locks(s, bob(0, 0, 9 / 22), falls, { ...tail, option: HAIR_TAIL.bob }, { n: 48, from: [0.42, 0.72], long: 0.42, wide: 0.034, lift: 0.0026, metres: 0.065, past: 1.07 });
  // Long: behind the shoulders and down the back. Per height the radii and where its front edge has gone.
  const fall = curve([[1.61, 0.094, 0.1, 60], [1.54, 0.096, 0.104, 78], [1.48, 0.106, 0.122, 92], [1.41, 0.124, 0.156, 101], [1.3, 0.118, 0.172, 108]]);
  const long = (inside, hat, top) => (u, v, o) => {
    const [turn, r, w] = hung(u, v, o, top, () => (inside ? 0.16 : 0.31) - (hat ? 0 : 0.014), inside, hat); if (!w) return; const y = o.y; const from = fall(y, 3); const a = lerp(turn, from + (360 - 2 * from) * u, smooth(0, 0.25, w)) * DEG; const k = smooth(1.55, 1.605, y); const g = (1 - inside) * 0.0028 * strand(1 - Math.abs(u * 2 - 1), 0.5 + w) - inside * 0.011 - 0.012 * smooth(0.93, 1, w);
    o.x = Math.sin(a) * lerp(fall(y, 1) + g, r, k); o.z = lerp(-0.012, EYES[2] + MID[2], k) + Math.cos(a) * lerp(fall(y, 2) + g, r, k); o.y += 0.02 * Math.cos(a) * smooth(0.6, 1, w) * (1 - inside);
  };
  const down = (w, x, y) => { const k = smooth(1.42, 1.5, y); const h = smooth(1.5, 1.58, y); return w.clear().add(HEAD, h).add(NECK, k * (1 - h)).add(CHEST, 1 - k); };
  for (const [hat, option] of [[0, HAIR_TAIL.long], [1, HAIR_TAIL.hatLong]]) { s.add(48, 28, long(0, hat, 9 / 28), down, { ...tail, option }, { closed: false, flip: true }); s.add(24, 14, long(1, hat, 9 / 28), down, { ...tail, option }, { closed: false, steps: [1, 2, 0] }); }
  locks(s, long(0, 0, 9 / 28), down, { ...tail, option: HAIR_TAIL.long }, { n: 56, from: [0.34, 0.84], long: 0.26, wide: 0.034, lift: 0.0042, metres: 0.09, past: 1.03 });
  const pony = curve([[0, 0.038, -0.085, 0.014], [0.08, 0.044, -0.112, 0.013], [0.22, 0.036, -0.142, 0.022], [0.45, -0.025, -0.158, 0.026], [0.75, -0.105, -0.152, 0.021], [1, -0.17, -0.143, 0.002]]);
  tube(s, 12, 20, (v) => [0, EYES[1] + pony(v, 1), EYES[2] + pony(v, 2)], (v, a) => pony(v, 3) * (1 + 0.12 * Math.sin(a * 5 + v * 4) + 0.06 * Math.sin(a * 9 + 2)), (w, x, y) => { const k = smooth(1.62, 1.48, y); return w.clear().add(HEAD, 1 - k * 0.6).add(NECK, k * 0.6); }, { ...tail, option: HAIR_TAIL.pony }, { steps: [1, 2, 4], dress: (u, v, o) => { o.u = 2 + u * 0.6; o.v = 2 * (1 - v); o.ao = 0.75 + 0.25 * Math.sin(u * TAU * 5 + v * 4); } });
  s.add(24, 14, (u, v, o) => { const a = u * TAU; const e = (0.5 - v) * Math.PI; const n = Math.sin(a * 3 + v * 7) * 0.0022 + noise(u * 22, v * 5, 22) * 0.0022; const r = 0.034 + n; o.x = Math.sin(a) * Math.cos(e) * r * 1.08; o.z = EYES[2] - 0.112 - Math.sin(e) * r * 0.86; o.y = EYES[1] + 0.05 + Math.cos(a) * Math.cos(e) * r; o.u = 2 + u * 0.5; o.v = 1 + v * 1.2 + u * 0.8; o.ao = 0.8 + 60 * n; }, stuckToHead, { ...tail, option: HAIR_TAIL.bun }, { flip: true, steps: [1, 2, 2] });
}

// Hair as seen from far away: a cap, and something that hangs down behind.
export function plainHair(s, skin, cap, tail, steps) {
  const CROWN = way(180, 72); s.add(14, 5, (u, v, o) => { const d = slide(CROWN, way(u * 360, HAIRLINE(aside(u * 360), 1)), v); put(o, d, skin(...d) + 0.012 * smooth(1.1, 0.8, v)); o.u = 2 + u * 1.7; o.v = 1 + v; }, stuckToHead, cap, { flip: true, steps });
  tube(s, 6, 4, (v) => [0, EYES[1] - 0.02 - v * 0.17, EYES[2] - 0.095 - 0.03 * v], (v, a) => 0.042 * Math.sqrt(1 - 0.9 * (v * 2 - 1) ** 2) * (1 + 0.5 * Math.abs(Math.cos(a))), stuckToHead, tail, { steps, dress: (u, v, o) => { o.u = 2 + u; o.v = 1 + v; } });
}
export function beanie(s, skin, tag, { nu = 48, nv = 24, steps = [1, 2, 0] } = {}) {
  const line = curve([[0, 25], [40, 21], [75, 8], [95, 0], [125, -10], [180, -19]]); const top = way(180, 76);
  s.add(nu, nv, (u, v, o) => {
    const w = Math.min(1, v * 1.09); const deg = u * 360; const d = slide(top, way(deg, line(aside(deg), 1)), w); const cuff = smooth(0.69, 0.72, w); const sag = 0.004 * bump((w - 0.52 - 0.05 * Math.sin(u * TAU * 2 + 1)) / 0.07) - 0.003 * bump((w - 0.66) / 0.03);
    put(o, d, skin(...d) + 0.0115 + 0.013 * smooth(0.5, 0, w) * (1 - 0.5 * d[2]) + sag + 0.0065 * cuff * (v * 1.09 > 1 ? -1.6 : 1)); if (v * 1.09 > 1) o.y += 0.004; o.u = u * 2; o.v = cuff > 0.5 ? (w - 0.71) * 1.3 : 0.4 + w * 0.8; o.ao = (v * 1.09 > 1 ? 0.25 : 1) * (1 - 0.45 * bump((w - 0.685) / 0.02));
  }, stuckToHead, tag, { flip: true, steps });
}
export function cap(s, skin, tag, badge) {
  const line = curve([[0, 33], [45, 29], [90, 17], [130, 0], [180, -10]]); const top = way(180, 84);
  // Six panels: those in front stand up from the forehead, the others lie closer to the head.
  const dome = (deg, w) => { const d = slide(top, way(deg, line(aside(deg), 1)), w); return [d, skin(...d) + 0.0095 + 0.0125 * smooth(1, 0.4, w) + 0.014 * bump(aside(deg) / 50) * smooth(0.1, 0.55, w) * smooth(1.1, 0.75, w)]; };
  const across = [0, 1.5, 7, 18, 30, 42, 53, 58.5]; // the lines of the grid within one panel, close together at its seams
  s.add(48, 16, (u, v, o) => {
    const k = Math.round(u * 48); const seam = k % 8 === 0; const w = Math.min(1, v * 1.07); const [d, t] = dome(Math.floor(k / 8) * 60 + across[k % 8], w); const under = v * 1.07 > 1; put(o, d, t - (under ? 0.012 : seam ? 0.0014 : 0)); o.ao = under ? 0.25 : (seam ? 0.6 : 1) * (1 - 0.3 * bump((w - 0.9) / 0.03)); o.v = w;
  }, stuckToHead, tag, { flip: true });
  // The button where the panels meet.
  const [up, high] = dome(0, 0); s.add(10, 3, (u, v, o) => { const e = v * 1.8; put(o, up, high + 0.0035 * Math.cos(e)); o.x += 0.0085 * Math.sin(e) * Math.sin(u * TAU); o.z += 0.0085 * Math.sin(e) * Math.cos(u * TAU); o.ao = 1 - 0.4 * v; }, stuckToHead, tag, { flip: true, steps: [1, 0, 0] });
  // The peak: curved, out over the eyes, with an underside, and its ends run out along the edge of the cap.
  s.add(20, 8, (u, v, o) => {
    const end = u * 2 - 1; const deg = end * 60; const [d, t] = dome((deg + 360) % 360, 0.97); put(o, d, t - 0.004); const under = v > 0.5; const q = under ? (1 - v) * 2 : v * 2; const slim = 1 - end ** 4; const far = 0.072 * Math.max(0, Math.cos(end * Math.PI * 0.5)) ** 0.75 * q;
    o.z += far; o.y -= far * 0.36 + (0.017 * end ** 2 * q + (under ? 0.0035 : 0)) * slim; o.ao = under ? 0.45 : 0.95;
  }, stuckToHead, tag, { closed: false, flip: true, steps: [1, 2, 4] });
  // For the Stadswacht: a coloured band and a shield.
  s.add(48, 2, (u, v, o) => { const [d, t] = dome(u * 360, 0.8 + 0.17 * v); put(o, d, t + 0.0012); }, stuckToHead, { ...badge, slot: badge.band }, { flip: true, steps: [1, 2, 2] });
  s.add(16, 5, (u, v, o) => { const a = u * TAU; const j = Math.round(v * 5); const r = [0, 0.42, 0.55, 0.82, 1, 1][j]; const y = Math.cos(a) * r; const x = Math.sin(a) * r * (y < 0 ? 1 + y * 0.6 : 1); const [d, t] = dome((x * 8.5 + 360) % 360, 0.66 - y * 0.125); put(o, d, t + [0.0044, 0.0042, 0.0026, 0.0028, 0.0034, -0.001][j]); o.ao = [1, 1, 0.55, 0.8, 0.95, 0.5][j]; }, stuckToHead, badge, { steps: [1, 1, 0] });
}
export function helmet(s, skin, stripe, shell, visor) {
  const line = curve([[0, 25], [35, 22], [60, -8], [90, -30], [130, -38], [180, -36]]); const top = way(180, 85); const out = (d) => 0.128 + 0.012 * smooth(0.2, -0.9, d[2]);
  s.add(48, 20, (u, v, o) => { const w = Math.min(1, v * 1.07); const deg = u * 360; const d = slide(top, way(deg, line(aside(deg), 1)), w); put(o, d, out(d) + 0.004 * bump((w - 0.94) / 0.05) - 0.003 * bump((Math.abs(d[0]) - 0.3) / 0.05) * smooth(0.9, 0.6, w) - (v * 1.07 > 1 ? 0.025 : 0)); o.ao = v * 1.07 > 1 ? 0.2 : 1; }, stuckToHead, shell, { flip: true });
  // The visor hangs outside the shell, from one hinge to the other, with a rim that turns in.
  s.add(32, 14, (u, v, o) => {
    const j = Math.round(v * 14); const i = Math.round(u * 32); const rim = j === 0 || j === 14 || i === 0 || i === 32; const q = clamp((i - 1) / 30, 0, 1) * 2 - 1; const deg = q * 74; const t = clamp((j - 1) / 12, 0, 1); const e = 31 - 8 * q * q + (-52 + 30 * Math.abs(q) ** 2.5) * t; const d = way((deg + 360) % 360, e);
    put(o, d, 0.1395 + 0.005 * Math.sin(t * Math.PI) * (1 - q * q) - 0.004 * smooth(0.8, 1, Math.abs(q)) - (rim ? 0.009 : 0)); o.ao = rim ? 0.4 : 1;
  }, stuckToHead, visor, { closed: false, flip: true, steps: [1, 2, 2] });
  // A stripe from the forehead over the crown to the nape.
  s.add(6, 24, (u, v, o) => { const a = (34 + 172 * v) * DEG; const x = (u - 0.5) * 0.24; const l = Math.sqrt(1 - x * x); const d = [x, Math.sin(a) * l, Math.cos(a) * l]; put(o, d, out(d) + (u === 0 || u === 1 ? -0.002 : 0.0025)); }, stuckToHead, stripe, { closed: false, steps: [1, 2, 0] });
}
export function glasses(s, skin, tag) {
  const at = (x, y, off) => { const l = Math.hypot(x, y, 0.095); const d = [x / l, (y - MID[1]) / l, 0.095 / l]; return skin(...d) * d[2] + MID[2] + EYES[2] + off; };
  for (const q of [1, -1]) {
    const ring = (v) => { const a = v * TAU; const x = 0.0325 + Math.sin(a) * 0.0205 * (1 + 0.05 * Math.sin(a)); return [q * x, EYES[1] - 0.003 + Math.cos(a) * 0.0155, 0.1005 - 0.34 * (x - 0.012) ** 1.2 * 1.1]; };
    tube(s, 5, 20, ring, () => 0.0016, stuckToHead, tag, { steps: [1, 2, 0], rough: 0 });
    const arm = curve([[0, q * 0.0525, 1.64, 0.092], [0.06, q * 0.0575, 1.6425, 0.0875], [0.16, q * 0.068, 1.643, 0.07], [0.45, q * 0.0775, 1.6445, 0.036], [0.8, q * 0.08, 1.646, -0.005], [1, q * 0.0775, 1.63, -0.028]]); tube(s, 4, 8, (v) => [arm(v, 1), arm(v, 2), arm(v, 3)], () => 0.0016, stuckToHead, tag, { steps: [1, 0, 0] });
  }
  tube(s, 5, 6, (v) => [(v - 0.5) * 0.026, 1.641 + 0.004 * Math.sin(v * Math.PI), at((v - 0.5) * 0.026, 0.002, 0.003) + 0.002], () => 0.0015, stuckToHead, tag, { steps: [1, 0, 0] });
}
