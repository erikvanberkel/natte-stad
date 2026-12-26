// Heads. The shape comes from soft forms like in clay: skull, jaw, cheeks, nose, lips. Eyes, brows and mouth colours are
// drawn by the shader, at the same places. Measures are in metres from the point between the eyes, level with the ears.
import { clamp, lerp } from '../core/util.js';
import { curve, TAU, tube } from './cut.js';
import { CHEST, HEAD, NECK, smooth, weighTrunk } from './bones.js';
import { noise } from './relief.js';
import { Field, reach, Sheets } from './sheets.js';

const EYES = [0, 1.64, 0.008]; // that point in a standing body
const DEG = Math.PI / 180; const bump = (x) => Math.exp(-x * x);
// Directions from the middle of the head, in degrees from the front and up, and what lies between two of them.
const way = (turn, up) => { const a = turn * DEG; const e = up * DEG; return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; };
const slide = (a, b, t) => { const w = Math.acos(clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)); const s = Math.sin(w); if (s < 1e-4) return a; const p = Math.sin((1 - t) * w) / s; const q = Math.sin(t * w) / s; return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q]; };

// What makes one face differ from another. 1 is average, `man` and `old` run from 0 to 1.
const FACE = { man: 0, old: 0, wide: 1, jaw: 1, chin: 1, cheeks: 1, nose: 1, hook: 0, lips: 1, brow: 1, neck: 1, full: 0 };
export function headField(face) {
  const f = { ...FACE, ...face }; const m = f.man; const o = f.old; const g = new Field(); const w = f.wide; const jx = (0.041 + 0.007 * m) * f.jaw * w;
  g.ball(0, 0.022, -0.003, 0.0745 * w, 0.088, 0.092).ball(0, 0.03, 0.03, 0.064 * w, 0.058, 0.058, 0.03);
  g.ball(0, -0.032, 0.028, 0.056 * w, 0.062, 0.058, 0.03);
  g.cones(jx, -0.062 - 0.004 * m, 0.006, 0.0155, 0.013 * w, -0.094 * f.chin ** 0.3, 0.068, 0.0155 + 0.002 * m, 0.03); // jaw
  g.balls(0.0325 * w, -0.047 - 0.004 * o, 0.0455, 0.0262 + 0.004 * f.full, 0.028 + 0.004 * f.full, 0.0265, 0.03); // cheeks
  g.balls(0.0468 * w, -0.0175, 0.0465, 0.0188, 0.0125, 0.0238 * f.cheeks, 0.024);
  g.ball(0, -0.0975 * f.chin ** 0.3, 0.073, 0.0175 + 0.004 * m, 0.0155, 0.0175 * f.chin, 0.018); // chin
  g.cones(0.011, 0.0165, 0.0812 + 0.003 * m * f.brow, 0.0085 + 0.002 * m, 0.043 * w, 0.0175 - 0.003 * o, 0.0665, 0.0085, 0.02); // brow
  g.balls(0.0315, -0.0015, 0.0968, 0.0205, 0.0125, 0.0195, 0.013, true); // eye sockets
  g.balls(0.031, 0, 0.0632, 0.0142, 0.0136, 0.0142, 0.006); // eyes under their lids
  if (o) g.balls(0.031, -0.0125, 0.0698, 0.0125, 0.0045, 0.0055, 0.007); // bags
  // Nose: bridge, tip, wings and nostrils.
  const n = f.nose; g.cone(0, 0.006, 0.0788, 0.0064, 0, -0.02, 0.0935 + 0.007 * (n - 1) + 0.004 * f.hook, 0.0074 * n, 0.013).cone(0, -0.02, 0.0935 + 0.007 * (n - 1) + 0.004 * f.hook, 0.0074 * n, 0, -0.0375 - 0.004 * f.hook, 0.1035 + 0.011 * (n - 1), 0.0092 * n, 0.008);
  const wing = 1 + (n - 1) * 0.35; g.balls(0.0112 * wing, -0.0415, 0.0945 + 0.004 * (n - 1), 0.0068 * wing, 0.0066 * wing, 0.0092, 0.007); g.balls(0.0062 * n, -0.0482, 0.0995 + 0.008 * (n - 1), 0.0034 * n, 0.0042, 0.0052, 0.003, true);
  // Round the mouth, then the lips with the line between them.
  g.ball(0, -0.066, 0.0665, 0.034, 0.025, 0.0285, 0.018); const l = f.lips;
  g.cones(0.0235, -0.0685, 0.083, 0.003, 0.0058, -0.063, 0.0935, 0.0042 * l, 0.004).cones(0.0058, -0.063, 0.0935, 0.0042 * l, 0, -0.0645, 0.0945, 0.0036 * l, 0.003).cones(0.0215, -0.0695, 0.083, 0.003, 0, -0.075, 0.0925, 0.0056 * l, 0.004);
  g.cones(0.0255, -0.0693, 0.086, 0.0012, 0, -0.0686, 0.1, 0.0014, 0.004, true); g.ball(0, -0.0555, 0.103, 0.0042, 0.008, 0.0045, 0.006, true);
  // Folds from the nose to beside the mouth and on to the jaw: soft grooves that follow the skin.
  if (o) {
    const at = (x, y, z) => g.at(x, y, z); const P = [[0.0172 * n, -0.0405, 0.6], [0.0232, -0.052, 1], [0.0282, -0.0645, 0.9], [0.0302, -0.075, 0.2]].map(([x, y, k]) => [x, y, 0.02 + reach(at, x, y, 0.02, 0, 0, 1, 0.14) + 0.0036 - 0.0016 * o * k]);
    for (let i = 1; i < P.length; i++) g.cones(P[i - 1][0], P[i - 1][1], P[i - 1][2], 0.003, P[i][0], P[i][1], P[i][2], 0.003, 0.009, true);
  }
  const r = (0.05 + 0.0065 * m) * f.neck; g.cone(0, -0.06, -0.018, r + 0.004, 0, -0.14, -0.03, r, 0.03).cone(0, -0.14, -0.03, r, 0, -0.24, -0.036, r + 0.012, 0.03); if (m > 0.4) g.ball(0, -0.135, 0.0115 + 0.0095 * m, 0.011, 0.015, 0.0095, 0.02);
  return g;
}
const MID = [0, -0.012, -0.002];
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

export function head(s, field, tag, { nu = 144, nv = 96, steps = [1, 2, 4], shade = () => 1 } = {}) {
  const f = (x, y, z) => field.at(x, y, z); const w = nu + 1; const rays = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) rays.push(headRay(f, (i % nu) / nu, j / nv, {}));
  // Where the skin turns away steeply, as beside the nose, single points stick out: pull them back between their neighbours. The wider the grid, the more a nose may stand out.
  const calm = 0.0007 * (144 / nu) ** 2;
  for (let k = 0; k < 2; k++) { const t = rays.map((r) => r.t); for (let j = 1; j < nv; j++) for (let i = 0; i < nu; i++) { const at = (q, r) => t[(j + r) * w + ((i + q + nu) % nu)]; const d = (at(-1, 0) + at(1, 0) + at(0, -1) + at(0, 1)) / 4 - at(0, 0); const more = Math.abs(d) - calm; if (more > 0) rays[j * w + i].t += Math.sign(d) * more * 0.8; } for (let j = 0; j <= nv; j++) rays[j * w + nu].t = rays[j * w].t; }
  s.add(nu, nv, (u, v, o) => { const r = rays[Math.round(v * nv) * w + Math.round(u * nu)]; o.x = EYES[0] + r.x * r.t; o.y = EYES[1] + r.y0 + r.y * r.t; o.z = EYES[2] + r.z0 + r.z * r.t; const y = o.y - EYES[1]; const z = o.z - EYES[2]; o.ao = (1 - 0.38 * smooth(-0.085, -0.115, y) * smooth(0.075, 0.03, z)) * shade(o); }, onHead, tag, { flip: true, steps, uneven: true });
}
// An ear: a dish with a rolled rim, a ridge inside it and a lobe. It leans away from the head towards the back.
export function ear(s, tag, { size = 1, out = 0.071, steps = [1, 2, 0], nu = 24, nv = 14 } = {}) {
  const A = [0.46, 0, -0.888]; const B = [-0.05, 0.985, -0.16]; const N = [0.888, 0.05, 0.46];
  s.add(nu, nv, (u, v, o) => {
    const a = u * TAU; const c = Math.cos(a); const q = Math.sin(a); const back = v < 0.28; const r = back ? 0.62 + 0.38 * (v / 0.28) : 1 - ((v - 0.28) / 0.72);
    const wide = 0.0165 * (1 + 0.3 * q) * c + 0.003; const high = 0.0305 * q; const lobe = smooth(-0.55, -0.9, q);
    let h = back ? -0.0045 + 0.007 * (v / 0.28) ** 2 : 0.0025 + 0.0058 * bump((r - 0.87) / 0.1) * (1 - lobe * 0.7) + 0.0042 * bump((r - 0.52) / 0.12) * smooth(-0.9, -0.2, q) - 0.0055 * smooth(0.45, 0.15, r) + 0.006 * bump((r - 0.6) / 0.2) * bump((Math.abs(Math.abs(a - Math.PI)) - 0.25) / 0.4);
    const front = smooth(0.006, -0.012, wide * r); h = h * (1 - front * 0.5) - 0.002 * front;
    const x = (wide * r) * size; const y = high * r * size; h *= size; o.x = EYES[0] + out + A[0] * x + B[0] * y + N[0] * h; o.y = EYES[1] - 0.007 + A[1] * x + B[1] * y + N[1] * h; o.z = EYES[2] - 0.006 + A[2] * x + B[2] * y + N[2] * h;
    o.ao = back ? 0.6 : 0.5 + 0.5 * smooth(-0.002, 0.006, h);
  }, stuckToHead, tag, { mirror: true, steps });
}

// Hair combed straight back to the nape: arches from ear to ear, from the hairline to where the braid begins. full: how much it stands up behind the forehead, sunk: how deep its edge goes into the skin.
const BROWLINE = curve([[0, 42], [20, 43], [38, 40], [54, 31], [66, 16], [76, 0], [84, -2], [92, 12]]);
export function combedHair(s, skin, tag, { thick = 0.007, full = 0.005, sunk = 0.0035, shade, nu = 96, nv = 40, steps } = {}) {
  s.add(nu, nv, (u, v, o) => {
    const f = u * Math.PI; const q = Math.sin(f); const e = (84 + 96 * v ** 0.9) * DEG; const low = (4 - 52 * v ** 0.8) * DEG; const a = (50 + 176 * v) * DEG; const p = [Math.sin(e) * Math.cos(low), Math.sin(low), Math.cos(e) * Math.cos(low)];
    const y = p[1] * (1 - q) + Math.sin(a) * q; const z = p[2] * (1 - q) + Math.cos(a) * q - 0.18 * q * (1 - q) * (1 - v) * 2; const x = Math.cos(f) * p[0] * (1 + 1.5 * q); const m = Math.hypot(x, y, z);
    const h = way(90 - 180 * u, BROWLINE(Math.abs(90 - 180 * u), 1) + 0.9 * noise(u * 47, 3) + 1.3 * noise(u * 11, 5)); const back = smooth(0, 0.32, v); const d = slide(h, [x / m, y / m, z / m], back);
    let t = skin(...d); const lift = smooth(0, 0.1, v) * smooth(0, 0.05, Math.min(u, 1 - u)); const strand = noise(u * 46, v * 2.5, 512) * 0.0016 + noise(u * 17, v * 1.5, 512) * 0.002;
    t += -sunk * (1 - lift) + lift * (thick + strand + 0.004 * smooth(0.35, 0.75, v) + full * smooth(0.03, 0.22, v) * smooth(0.1, 0.6, d[1])) + 0.0015 * noise(u * 90, 0) * (1 - lift); o.x = d[0] * t; o.y = EYES[1] + MID[1] + d[1] * t; o.z = EYES[2] + MID[2] + d[2] * t; o.u = u * 1.4; o.v = v * 1.2; o.ao = (0.8 + 120 * strand * 0.4) * (shade?.(o) ?? 1);
  }, stuckToHead, tag, { closed: false, flip: true, steps });
}
// How far out the skin lies in every direction from the middle of the head, looked up instead of searched for.
export function skull(field) {
  const W = 72; const H = 40; const t = new Float32Array((W + 1) * (H + 1)); const at = (x, y, z) => field.at(x, y, z);
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const a = (i / W) * TAU; const e = (j / H - 0.5) * Math.PI; t[j * (W + 1) + i] = reach(at, ...MID, Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e), 0.24); }
  return (dx, dy, dz) => { const a = ((Math.atan2(dx, dz) / TAU + 1) % 1) * W; const e = (Math.asin(clamp(dy, -1, 1)) / Math.PI + 0.5) * H; const i = Math.min(W - 1, Math.floor(a)); const j = Math.min(H - 1, Math.floor(e)); const f = a - i; const g = e - j; const k = j * (W + 1) + i; return (t[k] * (1 - f) + t[k + 1] * f) * (1 - g) + (t[k + W + 1] * (1 - f) + t[k + W + 2] * f) * g; };
}
// Many heads out of one: how every point of the plain head moves for each of these faces, two rows per face, places and normals.
export function morphs(faces, grid) {
  const make = (f) => { const s = new Sheets(); head(s, headField(f), { group: 0, option: 0, slot: 0, layer: 0 }, grid); return s.made[0]; }; const base = make({}); const n = base.pos.length / 3; const data = new Float32Array(n * faces.length * 8);
  faces.forEach((f, k) => { const m = make(f); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { data[(k * 2 * n + i) * 4 + c] = m.pos[i * 3 + c] - base.pos[i * 3 + c]; data[((k * 2 + 1) * n + i) * 4 + c] = m.nor[i * 4 + c] - base.nor[i * 4 + c]; } });
  return { data, n, rows: faces.length * 2 };
}

// ---- hair styles and hats, laid on the skull ----
const put = (o, d, t) => { o.x = d[0] * t; o.y = EYES[1] + MID[1] + d[1] * t; o.z = EYES[2] + MID[2] + d[2] * t; };
const aside = (deg) => Math.min(deg, 360 - deg);
// Where hair ends: [degrees from the front, degrees above the middle of the head]. It runs in front of the ear and over it.
const HAIRLINE = curve([[0, 44], [28, 46], [50, 38], [66, 22], [76, 0], [82, -4], [88, 14], [97, 28], [106, 24], [116, -8], [130, -28], [150, -38], [180, -42]]);
const FRINGE = curve([[0, 25], [30, 25], [52, 16], [66, 4], [76, -6], [82, -8], [88, 12], [97, 27], [106, 24], [116, -8], [130, -30], [150, -40], [180, -44]]);
export const HAIR_CAP = { crop: 1, swept: 2, combed: 3, parted: 4, curls: 5, ring: 6, fringe: 7 }; export const HAIR_TAIL = { bob: 1, long: 2, pony: 3, bun: 4, hatBob: 5, hatLong: 6 };
export function hairStyles(s, skin, cap, tail) {
  const CROWN = way(180, 72); const strand = (u, v) => noise(u * 44, v * 3, 44) * 0.6 + noise(u * 19, v * 2 + 7, 19);
  // Curls: round tufts with creases between them. How high a point lies on the tuft that it belongs to, 1 on top and 0 at the edge.
  const tuft = (x, y, z) => { let near = 9; const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); for (let n = 0; n < 27; n++) { const a = i + (n % 3) - 1; const b = j + (Math.floor(n / 3) % 3) - 1; const c = k + Math.floor(n / 9) - 1; const h = Math.imul(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791), 2654435761) >>> 0; near = Math.min(near, (a + 0.15 + 0.7 * ((h & 1023) / 1023) - x) ** 2 + (b + 0.15 + 0.7 * (((h >> 10) & 1023) / 1023) - y) ** 2 + (c + 0.15 + 0.7 * ((h >>> 22) / 1023) - z) ** 2); } return Math.max(0, 1 - near); };
  // Hair falls straight on over the ears; only its last stretch follows the edge round them. The edge itself goes into the skin, deep enough for every face.
  const grown = (option, line, thick, { curl = 0, nu = 48, nv = 20 } = {}) => s.add(nu, nv, (u, v, o) => {
    const deg = u * 360; const q = aside(deg); const d = slide(CROWN, way(deg, line(q, 1) - 34 * bump((q - 98) / 12) * smooth(1, 0.55, v)), v); const edge = smooth(1, curl ? 0.72 : 0.84, v); const r = skin(...d) + thick(d, v, q) * (0.12 + 0.88 * edge); const n = curl ? tuft(...d.map((c) => (c * r) / 0.019)) * 2 - 1 : strand(u, v);
    put(o, d, r + (curl || 0.0016) * n * edge - 0.01 * smooth(0.95, 1, v)); o.u = u * 1.7; o.v = (1 - v) * (curl ? 9 : 1); o.ao = clamp(0.84 + (curl ? 0.3 : 0.16) * n, 0.35, 1) * (0.72 + 0.28 * edge);
  }, stuckToHead, { ...cap, option }, { flip: true });
  grown(HAIR_CAP.crop, HAIRLINE, (d, v, q) => 0.005 + 0.006 * smooth(0.25, 0.8, d[1]) + 0.003 * bump(q / 40) * smooth(0.5, 0.8, v));
  // Longer on top and combed to one side.
  grown(HAIR_CAP.swept, HAIRLINE, (d, v, q) => 0.0055 + 0.016 * smooth(0.35, 0.8, d[1]) * (1 - 0.75 * bump((d[0] - 0.36) / 0.09) * smooth(-0.5, 0.1, d[2])) + 0.011 * bump(q / 42) * smooth(0.45, 0.85, v) * (1 - 0.3 * d[0]));
  grown(HAIR_CAP.curls, HAIRLINE, (d) => 0.016 + 0.013 * smooth(-0.2, 0.7, d[1]), { curl: 0.0045, nu: 96, nv: 48 });
  grown(HAIR_CAP.fringe, FRINGE, (d, v) => 0.012 + 0.005 * smooth(0.3, 0.9, d[1]) + 0.002 * v);
  combedHair(s, skin, { ...cap, option: HAIR_CAP.combed }, { thick: 0.008, sunk: 0.01, nu: 48, nv: 24, steps: [1, 2, 4] });
  // Only a ring left, from behind one ear to behind the other: in front of it a full cheek would cut it to shreds.
  const upper = curve([[62, 12], [78, 38], [120, 47], [180, 38]]);
  s.add(40, 10, (u, v, o) => { const deg = 84 + 192 * u; const q = aside(deg); const lo = HAIRLINE(q, 1) - 14 * bump((q - 97) / 9); const d = way(deg, upper(q, 1) + (lo - upper(q, 1)) * v); const edge = smooth(0, 0.25, v) * smooth(1, 0.72, v) * smooth(0, 0.1, Math.min(u, 1 - u)); const thick = 0.003 + 0.0045 * smooth(88, 112, q); put(o, d, skin(...d) + (thick + 0.001 * strand(u * 1.6, v)) * edge - 0.006 * (1 - edge)); o.u = u * 1.2; o.v = Math.min(v, 1 - v, u * 2.5, (1 - u) * 2.5); o.ao = 0.7 + 0.3 * edge; }, stuckToHead, { ...cap, option: HAIR_CAP.ring }, { closed: false, flip: true, steps: [1, 2, 2] });
  // Parted in the middle and falling over the ears. A point of such hair, v of the way from the parting down to where it hangs free; more: how much further out it lies there than usual.
  // It does not follow the skull inwards but falls straight down from where the head is widest.
  const side = (u) => smooth(0, 0.09, u); const LOW = -18;
  const loose = (o, u, v, more) => {
    const turn = 60 + 120 * u; const d = slide(way(0, 45 + 100 * u), way(turn, LOW), v); const n = strand(u, v * 0.5); const e = Math.asin(d[1]) / DEG; const a = Math.atan2(d[0], d[2]);
    const off = (0.004 + 0.0105 * smooth(0, 0.3, v) + 0.009 * bump((turn - 92) / 26) * smooth(62, 8, e) + 0.0018 * n) * side(u) - 0.001 * (1 - side(u)) + more(e); let r = 0; for (let b = e; b === e || b < 36; b += 4) r = Math.max(r, Math.cos(b * DEG) * (skin(...way(a / DEG, b)) + off));
    o.x = Math.sin(a) * r; o.y = EYES[1] + MID[1] + d[1] * (skin(...d) + off); o.z = EYES[2] + MID[2] + Math.cos(a) * r; o.u = u * 0.8; o.v = 1 + v * 0.8; o.ao = clamp(0.82 + 0.18 * n, 0.5, 1) * (0.62 + 0.38 * smooth(0, 0.18, v));
  };
  s.add(24, 20, (u, v, o) => loose(o, u, v, (e) => 0.0015 * clamp((e + 5 + 6 * noise(u * 24, 9, 24)) / 13, -1, 1) - 0.002 * smooth(-7, LOW, e)), stuckToHead, { ...cap, option: HAIR_CAP.parted }, { closed: false, mirror: true, flip: true });
  // What hangs down further is a sheet of its own. Its top lies under the crown, follows the same strands and comes out through it so gently, one lock higher than the next, that no edge shows. Under a hat it lies flat, over the ears a little thicker, until it is past the rim.
  // Fills in o, except o.x and o.z below the crown; hands back the turn, how far from the middle line it lies there, and how far down it is, from 0 where it hangs free to 1.
  const was = {}; // the same strand a little higher up: it goes on in that direction at first, and is straight three centimetres lower
  const RIM = curve([[60, 24], [75, 22], [95, 19], [130, 0], [180, -10]]); const hung = (u, v, o, top, length, inside, hat) => {
    const f = 1 - Math.abs(u * 2 - 1); const turn = 60 + 240 * u; const q = Math.min(1, v / top); const w = Math.max(0, (v - top) / (1 - top));
    if (hat) { const e = 25 - 35 * q; const rim = RIM(aside(turn), 1); const t = skin(...way(turn, e)) + (0.0065 + (0.007 + 0.0035 * bump((aside(turn) - 100) / 18)) * smooth(rim, rim - 8, e) + (inside ? -0.011 : 0.0012 * strand(f, 0.5))) * side(f) - 0.001 * (1 - side(f)); const r = Math.cos(e * DEG) * t; o.x = Math.sin(turn * DEG) * r; o.y = EYES[1] + MID[1] + Math.sin(e * DEG) * t; o.z = EYES[2] + MID[2] + Math.cos(turn * DEG) * r; o.u = f * 0.8; o.v = 1.8; } else { loose(o, f, 0.55 + 0.45 * q, () => -0.005 * smooth(0.4, 0, q) - 0.011 * inside * side(f)); if (w > 0) { loose(was, f, 0.95, () => -0.011 * inside * side(f)); const on = 0.016 * (1 - Math.exp((-w * length(turn)) / 0.016)) / (was.y - o.y); o.x += (o.x - was.x) * on; o.z += (o.z - was.z) * on; } if (u > 0.5) o.x *= -1; }
    const z = o.z - EYES[2] - MID[2]; const r = Math.hypot(o.x, z); const a = f === 1 ? 180 : (Math.atan2(o.x, z) / DEG + 360) % 360; o.y -= w * length(turn); o.v += w * length(turn) * 6; if (inside) o.ao = 0.34; else if (hat || w > 0) o.ao = clamp(0.82 + 0.18 * strand(f, 0.5 + w * 0.6), 0.5, 1); return [a, r, w];
  };
  const bob = (inside, hat, top) => (u, v, o) => {
    const [turn, r0, w] = hung(u, v, o, top, (deg) => (hat ? 0.092 : 0.078) + 0.02 * smooth(110, 60, aside(deg)), inside, hat); if (!w) return; const r = r0 * (1 + 0.05 * Math.sin(w * 1.6) ** 2 - 0.15 * w ** 3) + inside * 0.011 * smooth(0.85, 1, w);
    o.x = Math.sin(turn * DEG) * r; o.z = EYES[2] + MID[2] + Math.cos(turn * DEG) * r;
  };
  const falls = (w, x, y, z) => onHead(w, x, Math.max(y, 1.575), z);
  for (const [hat, option] of [[0, HAIR_TAIL.bob], [1, HAIR_TAIL.hatBob]]) { s.add(48, 22, bob(0, hat, 9 / 22), falls, { ...tail, option }, { closed: false, flip: true, steps: [1, 2, 4], rough: 3 }); s.add(24, 11, bob(1, hat, 9 / 22), falls, { ...tail, option }, { closed: false, steps: [1, 2, 0] }); }
  // Long: behind the shoulders and down the back. Per height the radii and where its front edge has gone.
  const fall = curve([[1.61, 0.094, 0.1, 60], [1.54, 0.096, 0.104, 78], [1.48, 0.106, 0.122, 92], [1.41, 0.124, 0.156, 101], [1.3, 0.118, 0.172, 108]]);
  const long = (inside, hat, top) => (u, v, o) => {
    const [turn, r, w] = hung(u, v, o, top, () => (inside ? 0.16 : 0.31) - (hat ? 0 : 0.014), inside, hat); if (!w) return; const y = o.y; const from = fall(y, 3); const a = lerp(turn, from + (360 - 2 * from) * u, smooth(0, 0.25, w)) * DEG; const k = smooth(1.55, 1.605, y); const g = (1 - inside) * 0.0028 * strand(1 - Math.abs(u * 2 - 1), 0.5 + w) - inside * 0.011 - 0.012 * smooth(0.93, 1, w);
    o.x = Math.sin(a) * lerp(fall(y, 1) + g, r, k); o.z = lerp(-0.012, EYES[2] + MID[2], k) + Math.cos(a) * lerp(fall(y, 2) + g, r, k); o.y += 0.02 * Math.cos(a) * smooth(0.6, 1, w) * (1 - inside);
  };
  const down = (w, x, y) => { const k = smooth(1.42, 1.5, y); const h = smooth(1.5, 1.58, y); return w.clear().add(HEAD, h).add(NECK, k * (1 - h)).add(CHEST, 1 - k); };
  for (const [hat, option] of [[0, HAIR_TAIL.long], [1, HAIR_TAIL.hatLong]]) { s.add(48, 28, long(0, hat, 9 / 28), down, { ...tail, option }, { closed: false, flip: true }); s.add(24, 14, long(1, hat, 9 / 28), down, { ...tail, option }, { closed: false, steps: [1, 2, 0] }); }
  const pony = curve([[0, 0.038, -0.085, 0.014], [0.08, 0.044, -0.112, 0.013], [0.22, 0.036, -0.142, 0.022], [0.45, -0.025, -0.158, 0.026], [0.75, -0.105, -0.152, 0.021], [1, -0.17, -0.143, 0.002]]);
  tube(s, 12, 20, (v) => [0, EYES[1] + pony(v, 1), EYES[2] + pony(v, 2)], (v, a) => pony(v, 3) * (1 + 0.12 * Math.sin(a * 5 + v * 4) + 0.06 * Math.sin(a * 9 + 2)), (w, x, y) => { const k = smooth(1.62, 1.48, y); return w.clear().add(HEAD, 1 - k * 0.6).add(NECK, k * 0.6); }, { ...tail, option: HAIR_TAIL.pony }, { steps: [1, 2, 4], dress: (u, v, o) => { o.u = u * 0.6; o.v = 1 + v * 1.6; o.ao = 0.75 + 0.25 * Math.sin(u * TAU * 5 + v * 4); } });
  s.add(24, 14, (u, v, o) => { const a = u * TAU; const e = (0.5 - v) * Math.PI; const n = Math.sin(a * 3 + v * 7) * 0.0022 + noise(u * 22, v * 5, 22) * 0.0022; const r = 0.034 + n; o.x = Math.sin(a) * Math.cos(e) * r * 1.08; o.z = EYES[2] - 0.112 - Math.sin(e) * r * 0.86; o.y = EYES[1] + 0.05 + Math.cos(a) * Math.cos(e) * r; o.u = u * 0.5; o.v = 1 + v * 1.2 + u * 0.8; o.ao = 0.8 + 60 * n; }, stuckToHead, { ...tail, option: HAIR_TAIL.bun }, { flip: true, steps: [1, 2, 2] });
}

// Hair as seen from far away: a cap, and something that hangs down behind.
export function plainHair(s, skin, cap, tail, steps) {
  const CROWN = way(180, 72); s.add(14, 5, (u, v, o) => { const d = slide(CROWN, way(u * 360, HAIRLINE(aside(u * 360), 1)), v); put(o, d, skin(...d) + 0.012 * smooth(1.1, 0.8, v)); o.u = u * 1.7; o.v = 1 + v; }, stuckToHead, cap, { flip: true, steps });
  tube(s, 6, 4, (v) => [0, EYES[1] - 0.02 - v * 0.17, EYES[2] - 0.095 - 0.03 * v], (v, a) => 0.042 * Math.sqrt(1 - 0.9 * (v * 2 - 1) ** 2) * (1 + 0.5 * Math.abs(Math.cos(a))), stuckToHead, tail, { steps });
}
export function beanie(s, skin, tag, { nu = 48, nv = 24, steps = [1, 2, 0] } = {}) {
  const line = curve([[0, 31], [40, 27], [75, 13], [95, 5], [125, -8], [180, -18]]); const top = way(180, 76);
  s.add(nu, nv, (u, v, o) => {
    const w = Math.min(1, v * 1.09); const deg = u * 360; const d = slide(top, way(deg, line(aside(deg), 1)), w); const cuff = smooth(0.69, 0.72, w); const sag = 0.004 * bump((w - 0.52 - 0.05 * Math.sin(u * TAU * 2 + 1)) / 0.07) - 0.003 * bump((w - 0.66) / 0.03);
    put(o, d, skin(...d) + 0.0125 + 0.022 * smooth(0.5, 0, w) * (1 - 0.3 * d[2]) + sag + 0.0065 * cuff * (v * 1.09 > 1 ? -1.6 : 1)); if (v * 1.09 > 1) o.y += 0.004; o.u = u * 2; o.v = cuff > 0.5 ? (w - 0.71) * 1.3 : 0.4 + w * 0.8; o.ao = (v * 1.09 > 1 ? 0.25 : 1) * (1 - 0.45 * bump((w - 0.685) / 0.02));
  }, stuckToHead, tag, { flip: true, steps });
}
export function cap(s, skin, tag, badge) {
  const line = curve([[0, 34], [45, 30], [90, 18], [130, 2], [180, -8]]); const top = way(180, 84);
  const dome = (deg, w) => { const d = slide(top, way(deg, line(aside(deg), 1)), w); const panel = Math.abs((((deg + 30) % 60) + 60) % 60 - 30); return [d, skin(...d) + 0.0085 + 0.0075 * smooth(1, 0.35, w) + 0.011 * bump(aside(deg) / 44) * smooth(0.2, 0.6, w) * smooth(1.05, 0.7, w) - 0.0014 * bump((panel - 30) / 2.6)]; };
  s.add(48, 16, (u, v, o) => { const w = Math.min(1, v * 1.07); const [d, t] = dome(u * 360, w); put(o, d, v * 1.07 > 1 ? t - 0.012 : t); o.ao = v * 1.07 > 1 ? 0.25 : 1; o.v = w; }, stuckToHead, tag, { flip: true });
  // The button where the panels meet.
  const [up, high] = dome(0, 0); s.add(10, 3, (u, v, o) => { const e = v * 1.8; put(o, up, high + 0.0035 * Math.cos(e)); o.x += 0.0085 * Math.sin(e) * Math.sin(u * TAU); o.z += 0.0085 * Math.sin(e) * Math.cos(u * TAU); o.ao = 1 - 0.4 * v; }, stuckToHead, tag, { flip: true, steps: [1, 0, 0] });
  // The peak: curved, out over the eyes, with an underside, and its ends run out along the edge of the cap.
  s.add(20, 8, (u, v, o) => {
    const end = u * 2 - 1; const deg = end * 60; const [d, t] = dome((deg + 360) % 360, 0.97); put(o, d, t - 0.004); const under = v > 0.5; const q = under ? (1 - v) * 2 : v * 2; const slim = 1 - end ** 4; const far = 0.072 * Math.max(0, Math.cos(end * Math.PI * 0.5)) ** 0.75 * q;
    o.z += far; o.y -= far * 0.36 + (0.017 * end ** 2 * q + (under ? 0.0035 : 0)) * slim; o.ao = under ? 0.45 : 0.95;
  }, stuckToHead, tag, { closed: false, flip: true, steps: [1, 2, 4] });
  // For the Stadswacht: a coloured band and a shield.
  s.add(48, 2, (u, v, o) => { const [d, t] = dome(u * 360, 0.8 + 0.17 * v); put(o, d, t + 0.0012); }, stuckToHead, { ...badge, slot: badge.band }, { flip: true, steps: [1, 2, 2] });
  s.add(12, 3, (u, v, o) => { const a = u * TAU; const r = Math.min(1, v * 1.5); const y = Math.cos(a) * r; const x = Math.sin(a) * r * (y < 0 ? 1 + y * 0.55 : 1); const [d, t] = dome((x * 10 + 360) % 360, 0.7 - y * 0.14); put(o, d, t + (v > 0.7 ? 0 : 0.003)); }, stuckToHead, badge, { steps: [1, 1, 0] });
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
    tube(s, 5, 20, ring, () => 0.0016, stuckToHead, tag, { steps: [1, 0, 0] });
    const arm = curve([[0, q * 0.0525, 1.64, 0.092], [0.06, q * 0.0575, 1.6425, 0.0875], [0.16, q * 0.068, 1.643, 0.07], [0.45, q * 0.0775, 1.6445, 0.036], [0.8, q * 0.08, 1.646, -0.005], [1, q * 0.0775, 1.63, -0.028]]); tube(s, 4, 8, (v) => [arm(v, 1), arm(v, 2), arm(v, 3)], () => 0.0016, stuckToHead, tag, { steps: [1, 0, 0] });
  }
  tube(s, 5, 6, (v) => [(v - 0.5) * 0.026, 1.641 + 0.004 * Math.sin(v * Math.PI), at((v - 0.5) * 0.026, 0.002, 0.003) + 0.002], () => 0.0015, stuckToHead, tag, { steps: [1, 0, 0] });
}
