// Everything written or drawn on vehicles, on one sheet: badges, lettering, and what number plates are put together from (see PLATE in paint.js). And the raindrops and dirt that lie over them.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';
import { spend } from './thrift.js';

const SIZE = 1024;
// Place on the sheet in pixels: left, top, width, height.
const SHEET = {
  plate: [0, 0, 256, 56], cab: [256, 0, 256, 56], glyphs: [0, 64, 40, 64], taxi: [512, 60, 256, 64], wacht: [520, 128, 496, 64],
  tuffer: [512, 196, 64, 64], baron: [576, 196, 64, 64], dijk: [640, 196, 64, 64], zoef: [704, 196, 64, 64], sjouwer: [768, 196, 64, 64], crest: [896, 196, 128, 128], dials: [832, 196, 64, 64],
  kleintje: [512, 264, 192, 32], baron300: [704, 264, 192, 32], combi: [512, 296, 192, 32], directie: [704, 296, 192, 32], dijkgraaf: [512, 328, 192, 32], zoefr: [704, 328, 192, 32], sjouwerxl: [512, 360, 192, 32], fietsmerk: [704, 360, 192, 32],
  tram: [512, 396, 512, 52], carrier: [0, 450, 512, 60], motto: [512, 450, 512, 60], firm: [0, 512, 512, 256],
};
// Texture coordinates of a drawing: left, bottom, right, top. A little inside, because the neighbours blur into its edges.
export const art = (name) => { const [x, y, w, h] = SHEET[name]; return [(x + 1.5) / SIZE, 1 - (y + h - 1.5) / SIZE, (x + w - 1.5) / SIZE, 1 - (y + 1.5) / SIZE]; };

// The outlines of the emblems, in half their size, anticlockwise from the bottom: how much flatter than round, or the right half of a shield.
const RIMS = { tuffer: 1, baron: 0.8, dijk: 0.74, sjouwer: 0.87, zoef: [[0, -0.99], [0.83, 0.26], [0.69, 0.86]], crest: [[0, -0.91], [0.37, -0.59], [0.62, -0.22], [0.76, 0.22], [0.78, 0.72], [0.43, 0.74], [0, 0.88]] };
export const rim = (name, n) => { const r = RIMS[name]; return r.map ? [...r, ...r.filter(([x]) => x).reverse().map(([x, y]) => [-x, y])] : Array.from({ length: n }, (_, i) => [0.945 * Math.sin((i / n) * 2 * Math.PI), -0.945 * r * Math.cos((i / n) * 2 * Math.PI)]); };

let sheet = null;
export function artTexture() {
  if (sheet) return sheet;
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const x = c.getContext('2d');
  const box = (n, i = 0, j = 0) => { const [a, b, w, h] = SHEET[n]; return [a + i * w, b + j * h, w, h]; };
  const text = (s, [a, b, w, h], font, fill, wide = w * 0.94) => { x.font = font; x.fillStyle = fill; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, a + w / 2, b + h * 0.54, wide); };
  for (const [n, ground] of [['plate', '#f5b80c'], ['cab', '#6fb4dc']]) {
    const [a, b, w, h] = box(n); x.fillStyle = ground; x.fillRect(a, b, w, h); x.strokeStyle = '#15140f'; x.lineWidth = 2; x.strokeRect(a + 3, b + 3, w - 6, h - 6); x.fillStyle = '#1b3f9a'; x.fillRect(a + 2, b + 2, 25, h - 4); text('NL', [a + 2, b + 18, 25, 38], 'bold 15px Arial', '#fff');
  }
  [...'BDFGHJKLNPRSTVXZ0123456789-'].forEach((s, i) => text(s, box('glyphs', i % 12, Math.floor(i / 12)), 'bold 66px "Arial Narrow", Arial, sans-serif', '#fff', 35));
  { const b = box('taxi'); x.fillStyle = '#dca428'; x.fillRect(...b); text('TAXI', b, 'bold 56px Arial', '#14161a'); }
  { const [a, ...b] = box('wacht'); text('STADSWACHT', [a + 10, ...b], 'bold 62px Arial', '#0c5f56'); } // with the gap between S and W in the middle, where that between two doors may be
  // Emblems: each make its own shape in a chrome ring.
  const emblem = (n, draw) => { const [a, b, w] = box(n); x.save(); x.translate(a + w / 2, b + w / 2); const g = x.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, '#f6f8f9'); g.addColorStop(0.5, '#8d959a'); g.addColorStop(1, '#dfe4e6'); x.fillStyle = g; x.strokeStyle = g; x.lineWidth = 4.5; draw(); x.restore(); };
  const ring = (f, rx = 28, ry = 28) => { x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fillStyle = f; const g = x.strokeStyle; x.fill(); x.strokeStyle = g; x.stroke(); x.fillStyle = g; };
  const poly = (...p) => { x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
  emblem('tuffer', () => { ring('#101418'); poly([-17, -14], [17, -14], [17, -6], [5, -6], [5, 18], [-5, 18], [-5, -6], [-17, -6]); });
  emblem('baron', () => { ring('#1a2634', 28, 22); poly([-20, 9], [-22, -9], [-10, 0], [0, -14], [10, 0], [22, -9], [20, 9]); });
  emblem('dijk', () => { ring('#14211b', 28, 20); poly([-20, 8], [-6, -10], [8, -10], [21, 8], [12, 8], [3, -3], [-3, -3], [-11, 8]); });
  emblem('zoef', () => { x.beginPath(); x.moveTo(0, 29); x.lineTo(-24, -8); x.lineTo(-20, -25); x.lineTo(20, -25); x.lineTo(24, -8); x.closePath(); const g = x.fillStyle; x.fillStyle = '#a51d12'; x.fill(); x.stroke(); x.fillStyle = g; poly([-13, -17], [13, -17], [-2, 6], [6, 6], [-3, 17], [-13, 1], [0, -9], [-13, -9]); });
  emblem('sjouwer', () => { ring('#15181b', 28, 24); for (const s of [-9, 1, 11]) poly([-16, s], [0, s - 11], [16, s], [16, s + 5], [0, s - 5], [-16, s + 5]); });
  { const [a, b, w] = box('crest'); x.save(); x.translate(a + w / 2, b + w / 2); x.fillStyle = '#0c5f56'; x.beginPath(); x.moveTo(0, -56); x.quadraticCurveTo(30, -44, 50, -46); x.quadraticCurveTo(54, 22, 0, 58); x.quadraticCurveTo(-54, 22, -50, -46); x.quadraticCurveTo(-30, -44, 0, -56); x.fill(); x.fillStyle = '#e6e04a'; for (let i = 0; i < 3; i++) { x.beginPath(); for (let k = 0; k <= 24; k++) { const p = -36 + k * 3; const y = -8 + i * 17 + Math.sin(k * 0.78) * 5; if (k) x.lineTo(p * (1 - i * 0.18), y); else x.moveTo(p * (1 - i * 0.18), y); } x.lineWidth = 6; x.strokeStyle = '#e6e04a'; x.stroke(); } x.font = 'bold 26px Arial'; x.textAlign = 'center'; x.fillText('SW', 0, -22); x.restore(); }
  { const [a, b, w] = box('dials'); x.fillStyle = '#050607'; x.fillRect(a, b, w, w); for (const s of [18, 46]) { x.strokeStyle = '#cfe8ee'; x.lineWidth = 2; x.beginPath(); x.arc(a + s, b + 32, 12, 2.5, 7); x.stroke(); x.strokeStyle = '#ff5a30'; x.beginPath(); x.moveTo(a + s, b + 32); x.lineTo(a + s - 7, b + 26); x.stroke(); } }
  for (const [n, s, f] of [['kleintje', 'Kleintje', 'italic bold 28px Georgia'], ['baron300', 'BARON 300', 'bold 26px Arial'], ['combi', 'BARON COMBI', 'bold 25px Arial'], ['directie', 'Directie', 'italic bold 29px Georgia'], ['dijkgraaf', 'DIJKGRAAF', 'bold 27px Arial'], ['zoefr', 'ZOEF R', 'italic bold 31px Arial'], ['sjouwerxl', 'SJOUWER', 'bold 29px Arial'], ['fietsmerk', 'Tegenwind', 'italic bold 28px Georgia']]) text(s, box(n), f, '#dde2e4');
  { const b = box('tram'); x.fillStyle = '#070809'; x.fillRect(...b); text('5  Centraal Station', b, 'bold 41px Arial', '#ffab2e'); }
  text('NATTE STAD VERVOER', box('carrier'), 'bold 46px Arial', '#efe8d6'); text('altijd onderweg, soms op tijd', box('motto'), 'italic 36px Georgia', '#efe8d6');
  // Firms that own a van or a truck. White on the paint of the vehicle.
  const firm = (i, name, line, font, mark) => { const b = box('firm', i % 2, i >> 1); x.save(); x.translate(b[0], b[1]); x.fillStyle = '#f3f1ea'; x.strokeStyle = '#f3f1ea'; x.lineWidth = 9; x.lineCap = 'round'; mark(); x.restore(); text(name, [b[0], b[1] + 118, 512, 70], font, '#f3f1ea'); text(line, [b[0], b[1] + 188, 512, 40], '27px Arial', '#f3f1ea'); };
  firm(0, 'Druppel & Zn.', 'loodgieters sinds het lekte', 'bold 62px Georgia', () => { x.beginPath(); x.moveTo(256, 14); x.bezierCurveTo(300, 66, 306, 108, 256, 110); x.bezierCurveTo(206, 108, 212, 66, 256, 14); x.fill(); });
  firm(1, 'DE NATTE KRANT', 'elke ochtend door de brievenbus', 'bold 56px Arial', () => { x.strokeRect(196, 26, 120, 78); for (const y of [46, 65, 84]) { x.beginPath(); x.moveTo(214, y); x.lineTo(y > 80 ? 270 : 298, y); x.stroke(); } });
  firm(2, 'Kaaskoerier', 'rond, geel en op tijd', 'italic bold 66px Georgia', () => { x.beginPath(); x.moveTo(256, 66); x.arc(256, 66, 48, 0.35, 5.93); x.closePath(); x.fill(); });
  firm(3, 'VLOTTENTIL', 'verhuizers op hoog water', 'bold 64px Arial', () => { x.beginPath(); x.moveTo(176, 66); x.lineTo(336, 66); x.lineTo(306, 104); x.lineTo(206, 104); x.closePath(); x.fill(); x.fillRect(222, 22, 30, 36); x.fillRect(262, 34, 40, 24); });
  sheet = spend(new THREE.CanvasTexture(c)); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 8;
  return sheet;
}

let grime = null;
// Repeats every way. Red and green: how a raindrop tilts the surface; blue: where drops are; alpha: cloudy noise.
export function grimeTexture() {
  if (grime) return grime;
  const N = 256; const d = new Uint8Array(N * N * 4); const { next: R } = makeRng(5);
  for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; }
  for (let k = 0; k < 620; k++) {
    const r = 1.6 + 4.2 * R() ** 3; const cx = R() * N; const cy = R() * N; const n = Math.ceil(r);
    for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const q = Math.hypot(x, y) / r; if (q > 1) continue; const i = ((((cy | 0) + y + N) % N) * N + (((cx | 0) + x + N) % N)) * 4; const f = q * (1.6 - q * 0.6); d[i] = 128 + 126 * f * (x / (r * q || 1)); d[i + 1] = 128 - 126 * f * (y / (r * q || 1)); d[i + 2] = 255 * Math.min(1, (1 - q) * 3); }
  }
  const cloud = new Float32Array(N * N); let amp = 0.5;
  for (const P of [4, 9, 19, 41, 83]) {
    const g = Float32Array.from({ length: P * P }, () => R()); const col = Array.from({ length: N }, (_, x) => { const q = (x / N) * P; const i = q | 0; const f = q - i; return [i, (i + 1) % P, f * f * (3 - 2 * f)]; });
    for (let y = 0; y < N; y++) { const [a, b, f] = col[y]; for (let x = 0; x < N; x++) { const [i, j, h] = col[x]; const p = g[a * P + i]; const q = g[b * P + i]; cloud[y * N + x] += amp * ((p + (g[a * P + j] - p) * h) * (1 - f) + (q + (g[b * P + j] - q) * h) * f); } }
    amp *= 0.5;
  }
  for (let i = 0; i < N * N; i++) d[i * 4 + 3] = Math.min(255, Math.max(0, ((cloud[i] / 0.97 - 0.5) * 1.9 + 0.5) * 255));
  grime = spend(new THREE.DataTexture(d, N, N, THREE.RGBAFormat)); grime.wrapS = grime.wrapT = THREE.RepeatWrapping; grime.magFilter = THREE.LinearFilter; grime.minFilter = THREE.LinearMipmapLinearFilter; grime.generateMipmaps = true; grime.anisotropy = 4; grime.needsUpdate = true;
  return grime;
}
