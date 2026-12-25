// Signwriting on shops and landmarks: gilded, painted and planked boards, light boxes, lit box letters and neon script, and a small sign on a bracket here and there.
// Near by the letters are cut out of the font itself; farther off a sign is one flat print.
import * as THREE from 'three';
import { K, finishes } from './finish.js';
import { Smith, made, own, rounded, disc } from './smith.js';
import { trace } from './letters.js';
import { Sheet, flood, circle, shape, line, umbrella, bicycle } from './prints.js';

const PI = Math.PI; const NEAR = 55; const CHUNK = 90; const F = 0.066; // where the front of the fascia lies, seen from the place of the sign
const SERIF = (p) => `700 ${p}px Georgia, "Times New Roman", serif`; const SWASH = (p) => `italic 700 ${p}px "Palatino Linotype", Palatino, Georgia, serif`; const BLOCK = (p) => `900 ${p}px "Arial Black", Arial, sans-serif`;
const PLAIN = (p) => `700 ${p}px Bahnschrift, "DIN Alternate", "Arial Narrow", Arial, sans-serif`; const ROUND = (p) => `700 ${p}px "Trebuchet MS", Verdana, sans-serif`;
const SCRIPT = (p) => `700 ${p}px "Segoe Script", "Brush Script MT", cursive`; const BRUSH = (p) => `italic 400 ${p}px "Brush Script MT", "Segoe Script", cursive`;
const PRINTED = (p) => `700 ${p}px "Segoe Print", "Comic Sans MS", cursive`; const TALL = (p) => `400 ${p}px Impact, "Arial Narrow", sans-serif`;
const GOLD = 0xd9a441; const CREAM = 0xf0e6cc;
// How each shop is signed: a kind of sign, its font, the colour of the board, and for some of the letters. Two for most, so that shops of one name differ.
const HANDS = {
  'Bakkerij Kruimel': [['gilt', SWASH, 0x4a1c18], ['paint', SERIF, 0xe6d3a8, 0x5a2a1a]], 'Lek & Plak Fietsen': [['box', BLOCK], ['light', PLAIN, 0x1d5fa8]], 'Café Laatste Tram': [['gilt', SERIF, 0x17382c], ['neon', SCRIPT]], 'Nachtwinkel Nooit Dicht': [['neon', PLAIN], ['light', PLAIN, 0x8a1f58]], 'Paraplu Paleis': [['gilt', SWASH, 0x16243f], ['rim', ROUND]], 'Kapper Knip': [['rim', TALL], ['neon', SCRIPT]],
  'Haring Harrie': [['light', BLOCK, 0x14589c], ['paint', SERIF, 0x1c3f66, CREAM]], 'Bami & Zonen': [['neon', BRUSH], ['light', TALL, 0xb3201a]], 'Wasserette Droog': [['light', ROUND, 0x1f8aa8], ['rim', PLAIN]], 'Kaas en Zo': [['paint', SERIF, 0xe0a826, 0x4a2412], ['plank', PRINTED]], 'Boekhandel Ezelsoor': [['gilt', SERIF, 0x1f2f3a], ['gilt', SWASH, 0x3a1f24]], 'Tosti Totaal': [['light', BLOCK, 0xd8701a], ['neon', PLAIN]],
  Plantenasiel: [['plank', PRINTED], ['box', ROUND]], 'Bloemen Bep': [['neon', SCRIPT], ['paint', SWASH, 0xe8e0d0, 0x9c2f58]], 'Drogist Hatsjoe': [['light', PLAIN, 0x1f8a4c], ['rim', PLAIN]], 'IJzerwaren Bout': [['box', TALL], ['gilt', TALL, 0x1c1f22]], 'Café De Regenpijp': [['neon', SCRIPT], ['gilt', SWASH, 0x3a1518]], 'Pannenkoek 10': [['plank', PRINTED], ['box', ROUND]],
  'Tweede Kansje': [['plank', PRINTED], ['paint', PRINTED, 0x3f6f74, CREAM]], 'Koffie Verkeerd': [['gilt', SWASH, 0x20382c], ['neon', SCRIPT]], 'Slagerij Worst': [['paint', SERIF, 0x9c231c, CREAM], ['light', BLOCK, 0xb3201a]], 'Platenzaak Kras': [['neon', TALL], ['box', BLOCK]], 'Snoep & Zo': [['light', ROUND, 0xd8407c], ['neon', BRUSH]], 'Schoenen Sjokker': [['rim', SERIF], ['gilt', SERIF, 0x2a1c16]],
  HAVENBREIN: [['rim', PLAIN]], 'DE VETTE MEEUW': [['box', BLOCK]],
};
const handsOf = (t) => HANDS[t] ?? [['box', PLAIN]];
const EMBLEMS = [[/bakker/i, 'loaf'], [/fiets/i, 'bike'], [/caf|koffie/i, 'cup'], [/paraplu/i, 'umbrella'], [/kapper/i, 'comb'], [/haring/i, 'fish'], [/kaas/i, 'cheese'], [/boek/i, 'book'], [/plant|bloem/i, 'tulip'], [/schoen/i, 'boot'], [/plat/i, 'disc'], [/pannen|bami|tosti/i, 'pan']];
const INK = '#f3e3b0'; const GROUND = { loaf: '#5a2318', bike: '#1c4f86', cup: '#1f3d2f', umbrella: '#1b2c4c', comb: '#7c1f2c', fish: '#1d4a72', cheese: '#8a3a12', book: '#2c2f3a', tulip: '#3a5a34', boot: '#3b241a', disc: '#17181c', pan: '#a3521a' };
const EMBLEM = {
  loaf(x, s) { x.fillStyle = INK; x.beginPath(); x.ellipse(s / 2, s * 0.54, s * 0.34, s * 0.2, -0.25, 0, 7); x.fill(); for (const k of [-1, 0, 1]) line(x, GROUND.loaf, s * 0.035, [[s * (0.46 + k * 0.17), s * (0.42 - k * 0.04)], [s * (0.56 + k * 0.17), s * (0.6 - k * 0.04)]]); }, bike(x, s) { bicycle(x, INK, s / 2, s * 0.53, s * 0.72); }, umbrella(x, s) { umbrella(x, INK, s / 2, s * 0.5, s * 0.72); },
  cup(x, s) {
    shape(x, INK, [[s * 0.24, s * 0.42], [s * 0.66, s * 0.42], [s * 0.6, s * 0.72], [s * 0.3, s * 0.72]]); x.strokeStyle = INK; x.lineWidth = s * 0.05; x.beginPath(); x.arc(s * 0.67, s * 0.53, s * 0.085, -1.4, 1.7); x.stroke();
    line(x, INK, s * 0.045, [[s * 0.2, s * 0.79], [s * 0.72, s * 0.79]]); for (const k of [0, 1]) line(x, INK, s * 0.03, [[s * (0.38 + k * 0.13), s * 0.35], [s * (0.41 + k * 0.13), s * 0.29], [s * (0.38 + k * 0.13), s * 0.22]]);
  },
  comb(x, s) { line(x, INK, s * 0.055, [[s * 0.36, s * 0.24], [s * 0.6, s * 0.62]], [[s * 0.64, s * 0.24], [s * 0.4, s * 0.62]]); x.strokeStyle = INK; x.lineWidth = s * 0.055; for (const k of [0.34, 0.66]) { x.beginPath(); x.arc(s * k, s * 0.71, s * 0.08, 0, 7); x.stroke(); } }, fish(x, s) { x.fillStyle = INK; x.beginPath(); x.ellipse(s * 0.46, s * 0.5, s * 0.28, s * 0.13, 0, 0, 7); x.fill(); shape(x, INK, [[s * 0.68, s * 0.5], [s * 0.86, s * 0.36], [s * 0.86, s * 0.64]]); circle(x, GROUND.fish, s * 0.28, s * 0.47, s * 0.025); },
  cheese(x, s) {
    shape(x, INK, [[s * 0.18, s * 0.66], [s * 0.82, s * 0.66], [s * 0.82, s * 0.48], [s * 0.18, s * 0.48]]); shape(x, INK, [[s * 0.18, s * 0.45], [s * 0.82, s * 0.45], [s * 0.62, s * 0.3]]);
    for (const [a, b, r] of [[0.34, 0.57, 0.045], [0.55, 0.6, 0.035], [0.68, 0.53, 0.03]]) circle(x, GROUND.cheese, s * a, s * b, s * r);
  }, book(x, s) { for (const k of [-1, 1]) shape(x, INK, [[s * (0.5 + k * 0.015), s * 0.36], [s * (0.5 + k * 0.34), s * 0.29], [s * (0.5 + k * 0.34), s * 0.65], [s * (0.5 + k * 0.015), s * 0.73]]); },
  tulip(x, s) {
    shape(x, INK, [[s * 0.36, s * 0.24], [s * 0.44, s * 0.33], [s * 0.5, s * 0.22], [s * 0.56, s * 0.33], [s * 0.64, s * 0.24], [s * 0.63, s * 0.43], [s * 0.5, s * 0.52], [s * 0.37, s * 0.43]]);
    line(x, INK, s * 0.04, [[s * 0.5, s * 0.5], [s * 0.5, s * 0.8]], [[s * 0.5, s * 0.76], [s * 0.66, s * 0.58]], [[s * 0.5, s * 0.78], [s * 0.35, s * 0.62]]);
  }, boot(x, s) { shape(x, INK, [[s * 0.36, s * 0.22], [s * 0.57, s * 0.22], [s * 0.58, s * 0.52], [s * 0.76, s * 0.6], [s * 0.78, s * 0.7], [s * 0.34, s * 0.7]]); line(x, INK, s * 0.05, [[s * 0.34, s * 0.77], [s * 0.78, s * 0.77]]); },
  disc(x, s) { circle(x, INK, s / 2, s / 2, s * 0.3); circle(x, GROUND.disc, s / 2, s / 2, s * 0.13); circle(x, INK, s / 2, s / 2, s * 0.03); }, pan(x, s) { circle(x, INK, s * 0.43, s * 0.5, s * 0.22); line(x, INK, s * 0.07, [[s * 0.62, s * 0.5], [s * 0.85, s * 0.5]]); circle(x, GROUND.pan, s * 0.43, s * 0.5, s * 0.15); circle(x, INK, s * 0.41, s * 0.48, s * 0.09); },
};
const css = (c) => `#${c.toString(16).padStart(6, '0')}`; const DARK = made(0x1b1d20, K.PAINT, 0.45); const GILT = made(GOLD, K.PAINT, 0.24, 0.92, -0.35); const FLAT = [500, 70];

// What a sign stands on, its middle at 0, 0; its capitals are k metres high. bare: there is no fascia behind it.
function backing(g, t, [kind, , board, ink], k, bare) {
  const [lw, lh] = [t.w * k, t.h * k]; const width = lw + 0.55; const plank = () => g.plate(rounded(width, 0.92, 0.03, 3), F, F + 0.035, made(board, K.PAINT, 0.42), { e: 0.01, back: null });
  const frame = (color, rough) => g.plate(rounded(width + 0.07, 0.99, 0.03, 3), F, F + 0.06, made(color, K.PAINT, rough), { e: 0.01, back: null, holes: [rounded(width - 0.03, 0.89, 0.02, 3).reverse()] });
  if (bare) { if (!board && kind !== 'plank') g.plate(rounded(width + 0.1, 1.02, 0.04, 3), F - 0.05, F, DARK, { e: 0.012, back: null }); for (const x of [-0.4, 0, 0.4]) for (const y of [-0.25, 0.25]) g.board(x * width, y - 0.03, F - 0.12, 0.05, 0.06, 0.22, DARK, 0.004); }
  if (kind === 'gilt') { plank(); frame(board, 0.35); g.plate(rounded(width - 0.1, 0.8, 0.05, 4), F + 0.035, F + 0.038, GILT, { back: null, holes: [rounded(width - 0.125, 0.775, 0.045, 4).reverse()] }); }
  else if (kind === 'paint') { plank(); frame(ink, 0.4); }
  else if (kind === 'plank') {
    for (let i = 0; i < 4; i++) g.board(0, -0.46 + i * 0.232, F + 0.02, width - (i % 2) * 0.06, 0.222, 0.035, made([0x8a6844, 0x7a5a3a, 0x94704a, 0x80603e][i], K.WOOD, 0.75), 0.006);
    for (const x of [-1, 1]) for (const y of [-0.34, 0.34]) g.at(x * (width / 2 - 0.09), y, F + 0.036, () => g.turn(0, 0, 0, [[0.016, 0], [0.013, 0.008]], DARK, { seg: 8 }), 0, PI / 2);
  }
  else if (kind === 'light') { g.plate(rounded(width, 0.94, 0.06, 4), F, F + 0.12, made(0xb9bec0, K.PAINT, 0.35, 0.6), { e: 0.015, back: null }); g.plate(rounded(width - 0.06, 0.88, 0.04, 4), F + 0.12, F + 0.123, made(board, K.PLASTIC, 0.25, 0, -0.75), { back: null }); }
  else if (kind === 'neon') { for (let i = 0; i < 6; i++) g.at(-lw * 0.42 + i * lw * 0.168, 0, F, () => g.turn(0, 0, 0, [[0.008, 0], [0.008, 0.045]], DARK, { seg: 6 }), 0, PI / 2); g.board(lw / 2 + 0.12, -0.1, F + 0.03, 0.1, 0.16, 0.06, DARK, 0.008); }
  else if (kind === 'box') for (const y of [-0.16, 0.14]) g.board(0, y * lh / 0.6, F + 0.012, lw * 0.98, 0.025, 0.02, DARK, 0);
}
// Its letters, with capitals of one metre. Per kind: from where to where they stand out from the fascia, and what their sides and faces are made of.
const CUT = {
  gilt: [0.035, 0.05, GILT], paint: [0.035, 0.039], plank: [0.037, 0.043, made(CREAM, K.PAINT, 0.6, 0, -0.3)], light: [0.123, 0.129, made(0xf6f3ea, K.PLASTIC, 0.3, 0, -1.2)], neon: [0.045, 0.068, own(made(0xffffff, K.PLASTIC, 0.3, 0, 1.75))],
  rim: [0.02, 0.085, own(made(0xffffff, K.PLASTIC, 0.35, 0, -4)), made(0xdfe2e2, K.PLASTIC, 0.3, 0.2)], box: [0.02, 0.105, DARK, own(made(0xffffff, K.PLASTIC, 0.28, 0, -2.4))],
};
function letters(g, t, [kind, , , ink]) { const [z0, z1, side = made(ink, K.PAINT, 0.4, 0, -0.25), face = side] = CUT[kind]; for (const { outline, holes } of t.shapes) g.plate(outline, F + z0, F + z1, side, { face, back: null, holes }); }
// The same as one flat print on a plain board.
function flat(g, t, [kind, , board, ink], k, q) {
  const width = t.w * k + 0.55; const e = k / t.scale; if (board || kind === 'plank') g.poly([[-width / 2, -0.46, F + 0.1], [width / 2, -0.46, F + 0.1], [width / 2, 0.46, F + 0.1], [-width / 2, 0.46, F + 0.1]], kind === 'light' ? made(board, K.PLASTIC, 0.25, 0, -0.75) : made(board ?? 0x86664a, K.PAINT, 0.5));
  const s = board || kind === 'plank' ? made(board ?? 0x86664a, K.PRINT, 0.4, 0, kind === 'light' ? -0.9 : -0.3) : own(made(0xffffff, K.INK, 0.35, 0, kind === 'neon' ? 1.75 : -2.4)); g.print(0, 0, F + 0.104, FLAT[0] * e, FLAT[1] * e, q, s);
}
// A round or square board on a wrought bracket, seen by who comes along the pavement; x is the middle of it, the wall lies behind.
function hanging(g, q, round) {
  const iron = made(0x1d2123, K.PAINT, 0.45); const y = 1.32; const z = 0.4; g.pipe([[0, y + 0.42, -0.36], [0, y + 0.42, z + 0.34]], 0.014, iron, { seg: 8 }); g.board(0, y + 0.2, -0.35, 0.05, 0.36, 0.016, iron, 0.003);
  g.ball(0, y + 0.42, z + 0.36, 0.028, iron, { seg: 8, rows: 6 });
  const curl = Array.from({ length: 22 }, (_, k) => { const a = k * 0.42; const r = 0.13 * (1 - k / 26); return [0, y + 0.27 + Math.sin(a - 1.2) * r, -0.17 + Math.cos(a - 1.2) * r]; });
  g.pipe([[0, y + 0.06, -0.34], ...curl], 0.009, iron, { seg: 6 }); for (const d of [-0.16, 0.16]) g.pipe([[0, y + 0.42, z + d], [0, y + (round ? 0.24 : 0.29), z + d]], 0.006, iron, { seg: 5 });
  const o = round ? disc(0.3, 32) : rounded(0.6, 0.6, 0.05); const s = made(0xffffff, K.PRINT, 0.35, 0, -0.9);
  for (const a of [-1, 1]) g.at(0, y, z, () => { g.plate(o, 0, 0.022, iron, { e: 0.006, back: null }); g.plate(round ? disc(0.275, 32) : rounded(0.55, 0.55, 0.04), 0.022, 0.0235, s, { back: null, uv: (u, v) => [q.u0 + (q.u1 - q.u0) * (u / 0.56 + 0.5), q.v0 + (q.v1 - q.v0) * (v / 0.56 + 0.5)] }); }, (a * PI) / 2);
}
// Gathers copies of made shapes in one mesh, each turned about the vertical, moved, k times as wide and high, and with the parts that ask for it in the colour of the sign.
class Heap {
  constructor() { this.list = []; }
  add(g, x, y, z, yaw, color = 0xffffff, k = 1) { this.list.push({ g, x, y, z, c: Math.cos(yaw), s: Math.sin(yaw), color, k }); }
  build() {
    const n = this.list.reduce((k, q) => k + q.g.attributes.position.count, 0); const m = this.list.reduce((k, q) => k + q.g.index.count, 0); const P = new Float32Array(n * 3); const N = new Int8Array(n * 4); const U = new Float32Array(n * 2); const T = new Uint8Array(n * 4); const E = new Uint8Array(n * 4); const I = new Uint32Array(m); let v = 0; let i = 0;
    for (const { g, x, y, z, c, s, color, k } of this.list) {
      const a = g.attributes; const p = a.position.array; const q = a.normal.array; const t = a.tint.array; const f = a.finish.array; const u = a.put.array; T.set(t, v * 4); E.set(f, v * 4);
      for (let j = 0, l = a.position.count; j < l; j++) {
        const w = v + j; const px = p[j * 3] * k; const pz = p[j * 3 + 2]; P[w * 3] = x + px * c + pz * s; P[w * 3 + 1] = y + p[j * 3 + 1] * k; P[w * 3 + 2] = z - px * s + pz * c; const nx = q[j * 4]; const nz = q[j * 4 + 2];
        N[w * 4] = nx * c + nz * s; N[w * 4 + 1] = q[j * 4 + 1]; N[w * 4 + 2] = -nx * s + nz * c; U[w * 2] = u[j * 2] * k; U[w * 2 + 1] = u[j * 2 + 1] * k;
        if (f[j * 4] & K.OWN) { E[w * 4] = f[j * 4] - K.OWN; for (let b = 0; b < 3; b++) T[w * 4 + b] = (t[j * 4 + b] * ((color >> (16 - b * 8)) & 255)) / 255; }
      }
      const idx = g.index.array; for (let j = 0; j < idx.length; j++) I[i + j] = idx[j] + v; v += a.position.count; i += idx.length;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('put', new THREE.BufferAttribute(U, 2));
    g.setAttribute('tint', new THREE.BufferAttribute(T, 4, true)); g.setAttribute('finish', new THREE.BufferAttribute(E, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
    for (const b of [...Object.values(g.attributes), g.index]) b.onUpload(function () { this.array = null; }); return g;
  }
}

const BARE = { glass: -0.06, plinth: 0.24 }; // fronts without a fascia, or with columns before it: how much farther out a sign hangs
const onFront = (b, s) => { const p = b.poly[b.front]; const q = b.poly[(b.front + 1) % b.poly.length]; return Math.hypot((p[0] + q[0]) / 2 - s.x, (p[1] + q[1]) / 2 - s.z) < 0.5; };

export function signs(city) {
  const sheet = new Sheet(2048, 1280); const [W, H] = FLAT; const { x } = sheet; const texts = new Map(); const shapes = new Map(); const chunks = new Map(); const root = new THREE.Group();
  const jobs = city.signs.map((s) => {
    const hands = handsOf(s.text); const n = Math.abs(Math.round(s.x * 3 + s.z * 7)); const i = n % hands.length;
    return { s, n, id: `${s.text}:${i}`, hand: hands[i], bare: s.y < 4.2 ? BARE[city.buildings.find((b) => b.shop && Math.abs(b.x - s.x) < 40 && Math.abs(b.z - s.z) < 40 && onFront(b, s))?.style] ?? 0 : 0, emblem: n % 3 === 0 && s.y < 4.2 ? EMBLEMS.find(([re]) => re.test(s.text))?.[1] : null };
  });
  for (const { s, id, hand } of jobs) {
    if (texts.has(id)) continue; const t = trace(s.text, hand[1]); texts.set(id, t); t.scale = Math.min((W - 10) / t.w, (H - 8) / t.h); const board = hand[2] ?? (hand[0] === 'plank' ? 0x86664a : null); const ink = hand[3] ?? (hand[0] === 'gilt' ? GOLD : CREAM);
    sheet.put(id, W, H, (w, h) => { if (board) flood(x, css(board), w, h); x.fillStyle = board ? css(ink) : '#fff'; x.beginPath(); for (const p of t.shapes) for (const l of [p.outline, ...p.holes]) { l.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](w / 2 + a * t.scale, h / 2 - b * t.scale)); x.closePath(); } x.fill(); });
  }
  for (const k in EMBLEM) sheet.put(k, 128, 128, (w) => { flood(x, GROUND[k], w, w); EMBLEM[k](x, w); }); sheet.fill();
  const shapeOf = (key, fine, make) => { if (!shapes.has(key)) { const g = new Smith(fine); make(g); shapes.set(key, g.build()); } return shapes.get(key); };
  for (const { s, n, id, hand, bare, emblem } of jobs) {
    const [sx, sz] = [s.x + Math.sin(s.yaw) * bare, s.z + Math.cos(s.yaw) * bare];
    const c = `${Math.floor(s.x / CHUNK)},${Math.floor(s.z / CHUNK)}`; if (!chunks.has(c)) chunks.set(c, [new Heap(), new Heap()]); const [near, far] = chunks.get(c); const t = texts.get(id);
    const k = Math.min(hand[0] === 'neon' ? 0.62 : 0.54, 0.84 / t.h, Math.floor(((s.w - 0.35) / t.w) * 25) / 25); near.add(shapeOf(id, true, (g) => letters(g, t, hand)), sx, s.y, sz, s.yaw, s.color, k); near.add(shapeOf(`${id}:${k}:${bare}`, true, (g) => backing(g, t, hand, k, bare)), sx, s.y, sz, s.yaw);
    far.add(shapeOf(`${id}:${k}`, false, (g) => flat(g, t, hand, k, sheet.at[id])), sx, s.y, sz, s.yaw, s.color);
    if (emblem) { const u = (n % 2 ? 1 : -1) * s.w * 0.57; near.add(shapeOf(`${emblem}:${n % 4 < 2}`, true, (g) => hanging(g, sheet.at[emblem], n % 4 < 2)), s.x + Math.cos(s.yaw) * u, s.y, s.z - Math.sin(s.yaw) * u, s.yaw); }
  }
  const { solid } = finishes(sheet.texture); for (const pair of chunks.values()) pair.forEach((h, i) => { const m = new THREE.Mesh(h.build(), solid); m.receiveShadow = true; m.userData[i ? 'far' : 'near'] = NEAR; root.add(m); }); return root;
}
