// One sheet with everything that is printed, painted or stuck on in the street: road signs, street names, posters, tram information,
// chalk boards, stickers and tags. All makes, shops and shows are invented.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';

const SIZE = 2048; const TAU = Math.PI * 2; const SANS = 'Bahnschrift, "DIN Alternate", "Arial Narrow", Arial, sans-serif'; const SERIF = 'Georgia, "Times New Roman", serif'; const HAND = '"Segoe Script", "Brush Script MT", cursive'; const CHALK = '"Segoe Print", "Comic Sans MS", cursive';
const BLUE = '#1b4f9c'; const RED = '#c0231f'; const WHITE = '#f1f0ea'; const BLACK = '#17181a'; const YELLOW = '#f0b323';
// Text in the middle of a place, narrowed when it is too wide. It is set in one size and scaled, because browsers need a millisecond for every size they have not seen.
const EM = 64;
export function text(x, t, cx, cy, size, { color = WHITE, font = SANS, weight = 700, max = 1e9, align = 'center' } = {}) {
  x.font = `${weight} ${EM}px ${font}`; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic'; const k = size / EM; const w = x.measureText(t).width * k;
  x.save(); x.translate(cx, cy + size * 0.355); x.scale(w > max ? (k * max) / w : k, k); x.fillText(t, 0, 0); x.restore();
}
export const flood = (x, c, w, h) => { x.fillStyle = c; x.fillRect(-3, -3, w + 6, h + 6); };
export const shape = (x, c, pts) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
export const circle = (x, c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
export const line = (x, c, w, ...lines) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; for (const l of lines) { x.beginPath(); l.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); } };

// ---- pictograms, s wide, middle at a, b ----
export function bicycle(x, c, a, b, s) {
  const P = (u, v) => [a + u * s, b + v * s]; x.strokeStyle = c; x.lineWidth = s * 0.055; for (const u of [-0.29, 0.29]) { x.beginPath(); x.arc(...P(u, 0.1), s * 0.2, 0, TAU); x.stroke(); }
  line(x, c, s * 0.055, [P(-0.29, 0.1), P(-0.12, -0.15), P(0.17, -0.15), P(-0.03, 0.1), P(-0.29, 0.1)], [P(-0.03, 0.1), P(-0.15, -0.24)], [P(-0.22, -0.25), P(-0.08, -0.25)], [P(0.29, 0.1), P(0.15, -0.3), P(0.25, -0.31)]);
}
function walker(x, c, a, b, s) { const P = (u, v) => [a + u * s, b + v * s]; circle(x, c, ...P(0.02, -0.4), s * 0.085); line(x, c, s * 0.12, [P(0, -0.22), P(-0.02, 0.06)]); line(x, c, s * 0.085, [P(-0.02, 0.06), P(0.12, 0.24), P(0.14, 0.45)], [P(-0.02, 0.06), P(-0.09, 0.26), P(-0.22, 0.43)]); line(x, c, s * 0.06, [P(0, -0.24), P(0.14, -0.1), P(0.22, -0.04)], [P(0, -0.24), P(-0.13, -0.12), P(-0.15, 0.03)]); }
function tram(x, c, back, a, b, s) {
  x.fillStyle = c; x.beginPath(); x.roundRect(a - s * 0.26, b - s * 0.32, s * 0.52, s * 0.66, s * 0.09); x.fill(); x.fillStyle = back; x.beginPath(); x.roundRect(a - s * 0.19, b - s * 0.2, s * 0.38, s * 0.24, s * 0.03); x.fill();
  for (const k of [-1, 1]) circle(x, back, a + k * s * 0.15, b + s * 0.19, s * 0.04);
  line(x, c, s * 0.035, [[a - s * 0.14, b - s * 0.33], [a, b - s * 0.45], [a + s * 0.14, b - s * 0.33]], [[a - s * 0.17, b - s * 0.46], [a + s * 0.17, b - s * 0.46]], [[a - s * 0.3, b + s * 0.42], [a + s * 0.3, b + s * 0.42]]);
}
export function umbrella(x, c, a, b, s) {
  x.fillStyle = c; x.beginPath(); x.arc(a, b, s * 0.46, Math.PI, 0); for (let k = 3; k > -1; k--) x.quadraticCurveTo(a - s * 0.46 + (k + 0.5) * s * 0.23, b - s * 0.09, a - s * 0.46 + k * s * 0.23, b); x.fill(); x.strokeStyle = c;
  x.lineWidth = s * 0.05; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b - s * 0.5); x.lineTo(a, b + s * 0.32); x.arc(a - s * 0.08, b + s * 0.32, s * 0.08, 0, Math.PI); x.stroke();
}
function gull(x, c, a, b, s) { x.strokeStyle = c; x.lineWidth = s * 0.075; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - s * 0.48, b); x.quadraticCurveTo(a - s * 0.26, b - s * 0.36, a, b + s * 0.04); x.quadraticCurveTo(a + s * 0.26, b - s * 0.36, a + s * 0.48, b); x.stroke(); }
const drops = (x, c, a, b, s) => { for (const k of [-1, 0, 1]) { const u = a + k * s * 0.32; const v = b + (k ? s * 0.08 : -s * 0.06); const r = s * 0.12; x.fillStyle = c; x.beginPath(); x.moveTo(u, v - r * 2.1); x.quadraticCurveTo(u + r * 1.25, v - r * 0.4, u + r * 0.93, v + r * 0.35); x.arc(u, v + r * 0.2, r * 0.95, 0.15, Math.PI - 0.15); x.quadraticCurveTo(u - r * 1.25, v - r * 0.4, u, v - r * 2.1); x.fill(); } };
const arrow = (x, c, a, b, s, turn) => { x.save(); x.translate(a, b); x.rotate(turn); shape(x, c, [[-0.09, 0.4], [-0.09, -0.08], [-0.27, -0.08], [0, -0.42], [0.27, -0.08], [0.09, -0.08], [0.09, 0.4]].map(([u, v]) => [u * s, v * s])); x.restore(); };

// ---- road signs, on a square of side s ----
const danger = (x, s, down = false) => { flood(x, RED, s, s); const q = down ? [[0.16, 0.1], [0.84, 0.1], [0.5, 0.69]] : [[0.16, 0.835], [0.84, 0.835], [0.5, 0.245]]; shape(x, WHITE, q.map(([a, b]) => [a * s, b * s])); };
const ROAD = {
  give: (x, s) => danger(x, s, true), noentry: (x, s) => { flood(x, RED, s, s); x.fillStyle = WHITE; x.fillRect(s * 0.16, s * 0.41, s * 0.68, s * 0.18); },
  nostop: (x, s) => { flood(x, RED, s, s); circle(x, BLUE, s / 2, s / 2, s * 0.385); line(x, RED, s * 0.1, [[s * 0.2, s * 0.2], [s * 0.8, s * 0.8]], [[s * 0.8, s * 0.2], [s * 0.2, s * 0.8]]); }, nopark: (x, s) => { flood(x, RED, s, s); circle(x, BLUE, s / 2, s / 2, s * 0.385); line(x, RED, s * 0.1, [[s * 0.2, s * 0.2], [s * 0.8, s * 0.8]]); },
  cycle: (x, s) => { flood(x, BLUE, s, s); bicycle(x, WHITE, s / 2, s * 0.52, s * 0.66); }, keepright: (x, s) => { flood(x, BLUE, s, s); arrow(x, WHITE, s / 2, s / 2, s * 0.78, Math.PI * 0.75); },
  roundabout: (x, s) => { flood(x, BLUE, s, s); for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU - 0.6; x.strokeStyle = WHITE; x.lineWidth = s * 0.085; x.lineCap = 'butt'; x.beginPath(); x.arc(s / 2, s / 2, s * 0.24, a + 1.45, a, true); x.stroke();
    const [u, v] = [s / 2 + Math.cos(a - 0.12) * s * 0.24, s / 2 + Math.sin(a - 0.12) * s * 0.24]; x.save(); x.translate(u, v); x.rotate(a - 0.1); shape(x, WHITE, [[-0.115 * s, 0.04 * s], [0.115 * s, 0.04 * s], [0, -0.17 * s]]);
    x.restore();
  } },
  zebra: (x, s) => { flood(x, BLUE, s, s); shape(x, WHITE, [[s * 0.5, s * 0.12], [s * 0.93, s * 0.86], [s * 0.07, s * 0.86]]); x.fillStyle = BLACK; for (let k = 0; k < 5; k++) shape(x, BLACK, [[s * (0.2 + k * 0.13), s * 0.79], [s * (0.27 + k * 0.13), s * 0.79], [s * (0.24 + k * 0.145), s * 0.85], [s * (0.16 + k * 0.145), s * 0.85]]); walker(x, BLACK, s * 0.5, s * 0.555, s * 0.46); },
  parking: (x, s) => { flood(x, BLUE, s, s); text(x, 'P', s / 2, s * 0.49, s * 0.82); }, oneway: (x, s) => { flood(x, BLUE, s, s); arrow(x, WHITE, s / 2, s / 2, s * 0.9, Math.PI / 2); }, priority: (x, s) => { flood(x, WHITE, s, s); x.fillStyle = YELLOW; x.fillRect(s * 0.15, s * 0.15, s * 0.7, s * 0.7); },
  tram: (x, s) => { danger(x, s); tram(x, BLACK, WHITE, s / 2, s * 0.64, s * 0.36); },
  water: (x, s) => { danger(x, s); x.save(); x.translate(s * 0.53, s * 0.58); x.rotate(0.5); x.fillStyle = BLACK; x.fillRect(-s * 0.12, -s * 0.05, s * 0.24, s * 0.075); shape(x, BLACK, [[-0.07 * s, -0.05 * s], [-0.04 * s, -0.11 * s], [0.04 * s, -0.11 * s], [0.07 * s, -0.05 * s]]); circle(x, BLACK, -s * 0.07, s * 0.035, s * 0.028); circle(x, BLACK, s * 0.07, s * 0.035, s * 0.028); x.restore(); shape(x, BLACK, [[s * 0.25, s * 0.68], [s * 0.42, s * 0.68], [s * 0.42, s * 0.8], [s * 0.19, s * 0.8]]); line(x, BLACK, s * 0.022, [0.46, 0.53, 0.6, 0.67, 0.74, 0.81].map((u, i) => [u * s, (i % 2 ? 0.76 : 0.79) * s])); },
  works: (x, s) => { danger(x, s); circle(x, BLACK, s * 0.53, s * 0.44, s * 0.035); line(x, BLACK, s * 0.055, [[s * 0.52, s * 0.52], [s * 0.45, s * 0.64], [s * 0.42, s * 0.78]], [[s * 0.45, s * 0.64], [s * 0.54, s * 0.69], [s * 0.53, s * 0.79]]); line(x, BLACK, s * 0.03, [[s * 0.52, s * 0.52], [s * 0.6, s * 0.6]], [[s * 0.48, s * 0.55], [s * 0.7, s * 0.75]]); shape(x, BLACK, [[s * 0.62, s * 0.8], [s * 0.71, s * 0.69], [s * 0.79, s * 0.8]]); },
};
// Signs of one shape have places of one size on the sheet, so that a plate can show any of them.
export const SHAPES = { disc: ['noentry', 'nostop', 'nopark', 'cycle', 'keepright', 'roundabout'], square: ['zebra', 'parking', 'oneway', 'priority'], point: ['give', 'tram', 'water', 'works'] };

// ---- posters ----
const POSTERS = [
  (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0f2f4a'); g.addColorStop(1, '#3a7ca0'); x.fillStyle = g; x.fillRect(-3, -3, w + 6, h + 6);
    for (let k = 0; k < 60; k++) line(x, 'rgba(210,230,240,.35)', 2, [[(k * 83) % w, (k * 131) % h], [((k * 83) % w) - 6, ((k * 131) % h) + 26]]); umbrella(x, '#e5532d', w / 2, h * 0.5, w * 0.8);
    text(x, 'DRUPPEL', w / 2, h * 0.12, w * 0.19, { max: w * 0.9 }); text(x, "Paraplu's voor wie nat blijft", w / 2, h * 0.21, w * 0.075, { weight: 400, max: w * 0.88 });
    text(x, 'nu 2 voor 1, u verliest er toch een', w / 2, h * 0.93, w * 0.062, { max: w * 0.9, weight: 400 });
  },
  (x, w, h) => {
    flood(x, '#e8c23a', w, h); text(x, 'DE VETTE', w / 2, h * 0.11, w * 0.2, { color: '#a32318', max: w * 0.9 }); text(x, 'MEEUW', w / 2, h * 0.23, w * 0.27, { color: '#a32318', max: w * 0.9 });
    for (const k of [-1, 0, 1]) {
      x.save(); x.translate(w / 2 + k * w * 0.24, h * 0.52); x.rotate(k * 0.25); x.fillStyle = '#8a4a18'; x.beginPath(); x.roundRect(-w * 0.075, -h * 0.14, w * 0.15, h * 0.28, w * 0.07); x.fill(); x.fillStyle = 'rgba(255,220,150,.35)';
      for (let i = 0; i < 40; i++) x.fillRect(-w * 0.06 + ((i * 37) % 100) / 100 * w * 0.12, -h * 0.12 + ((i * 53) % 100) / 100 * h * 0.24, 3, 3); x.restore();
    } gull(x, WHITE, w * 0.24, h * 0.35, w * 0.26);
    text(x, '2e kroket halve prijs', w / 2, h * 0.79, w * 0.095, { color: '#a32318', max: w * 0.9 }); text(x, 'Laagstraat 1, open tot het op is', w / 2, h * 0.9, w * 0.06, { color: '#5a2a10', weight: 400, max: w * 0.88 });
  },
  (x, w, h) => {
    flood(x, '#0c1418', w, h); const g = x.createRadialGradient(w / 2, h * 0.46, 4, w / 2, h * 0.46, w * 0.55); g.addColorStop(0, '#7ff0ff'); g.addColorStop(0.25, '#1c8fa8'); g.addColorStop(1, 'rgba(12,20,24,0)'); x.fillStyle = g;
    x.fillRect(0, 0, w, h); circle(x, '#0c1418', w / 2, h * 0.46, w * 0.12); circle(x, '#ff4a30', w / 2, h * 0.46, w * 0.045); text(x, 'HAVENBREIN', w / 2, h * 0.12, w * 0.16, { max: w * 0.88, color: '#9ff2ff' });
    text(x, 'Wij denken met u mee.', w / 2, h * 0.78, w * 0.095, { max: w * 0.9, weight: 400 }); text(x, 'Ook nu.', w / 2, h * 0.87, w * 0.095, { weight: 400 });
  },
  (x, w, h) => {
    flood(x, '#efe7d6', w, h); x.fillStyle = '#7a2436'; x.fillRect(0, h * 0.58, w, h * 0.45); tram(x, '#1f6f6b', '#efe7d6', w / 2, h * 0.37, w * 0.62);
    text(x, 'De Laatste Tram', w / 2, h * 0.68, w * 0.14, { font: SERIF, max: w * 0.9 }); text(x, 'een musical in elf vertragingen', w / 2, h * 0.77, w * 0.066, { font: SERIF, max: w * 0.88 });
    text(x, 'THEATER DE REGENPIJP', w / 2, h * 0.9, w * 0.07, { max: w * 0.88 }); text(x, '"Ik zat droog", een bezoeker', w / 2, h * 0.07, w * 0.07, { color: '#7a2436', font: SERIF, max: w * 0.88 });
  },
  (x, w, h) => {
    flood(x, '#d9e2df', w, h); x.fillStyle = '#e0702a'; x.beginPath(); x.arc(w * 0.5, h * 0.4, w * 0.32, 0, TAU); x.fill(); for (let k = 0; k < 7; k++) line(x, '#d9e2df', 6, [[0, h * (0.36 + k * 0.035)], [w, h * (0.3 + k * 0.035)]]);
    text(x, 'MARATHON', w / 2, h * 0.67, w * 0.17, { color: '#1b3a4a', max: w * 0.9 }); text(x, 'NATTE STAD', w / 2, h * 0.76, w * 0.12, { color: '#1b3a4a', max: w * 0.9 });
    text(x, '42 kilometer tegenwind', w / 2, h * 0.85, w * 0.075, { color: '#1b3a4a', weight: 400, max: w * 0.88 }); text(x, 'ook de terugweg', w / 2, h * 0.92, w * 0.06, { color: '#1b3a4a', weight: 400 });
  },
  (x, w, h) => {
    flood(x, '#2c4a3a', w, h); circle(x, '#f3ead2', w / 2, h * 0.42, w * 0.3); circle(x, '#5a3420', w / 2, h * 0.42, w * 0.235); x.strokeStyle = '#d9b98a'; x.lineWidth = w * 0.03; x.beginPath();
    x.arc(w * 0.47, h * 0.42, w * 0.12, 0.4, 4.4); x.stroke(); text(x, 'Koffie Verkeerd', w / 2, h * 0.11, w * 0.13, { font: HAND, max: w * 0.92, color: '#f3ead2' });
    text(x, 'Al dertig jaar', w / 2, h * 0.76, w * 0.1, { font: SERIF, color: '#f3ead2', max: w * 0.9 }); text(x, 'niet wat u besteld had.', w / 2, h * 0.85, w * 0.075, { font: SERIF, color: '#f3ead2', max: w * 0.9 });
  },
];
const BILLS = [['LEKKAGE', 'live in De Regenpijp', '#d23b2a', '#f3ead2'], ['VLOOIENMARKT', 'zondag, als het droog is', '#f0b323', '#17181a'], ['GEZOCHT: KAT', 'luistert niet', '#f1f0ea', '#17181a'], ['OPEN DAG', 'Brandweer Natte Stad', '#1b4f9c', '#f1f0ea'], ['SJOUWERSBAL', 'Loods 12, 21 uur', '#17181a', '#ff4fa0'], ['REDT DE KRAAN', 'teken nu', '#2f7d5a', '#f1f0ea']];
const CHALKED = [['Vandaag', 'Erwtensoep 7,50', 'Met roggebrood', 'Zonder regen +2'], ['Terras', 'open bij droog', 'Koffie 3,-', 'Appeltaart 4,-'], ['Happy hour', 'van 5 tot nat', 'Bitterballen', '8 voor 6,-'],
  ['Haring', 'vers van het mes', 'Kibbeling 7,50', 'Meeuwen wachten'], ['Vers brood', 'Krentenbol 1,10', 'Appelflap 2,25', 'Op is op'], ['Soepbot', 'Rookworst 3,95', 'Gehakt 8,- per kilo', 'Hond mag mee'], ['Binnen', 'is het droog', 'Kom erin', 'en koop wat']];
const CARDS = ['Oude 14,95', 'Jong 9,95', 'Komijn 12,50', 'Haring 3,-', 'Zalm 24,-', 'Paling 8,-', 'Garnalen 6,95', 'Tulpen 5,-', 'Zonnebloem 1,25', 'Rozen 7,50', 'Elstar 1,99', 'Perziken 2,75', 'Granny 1,79', 'Abrikozen 3,-', 'Bananen 1,49', 'Tarwe 2,60', 'Volkoren 2,75', 'Rogge 2,40', 'Bolletjes 0,45'];
// Where signposts point to, by name, and where that is.
export const PLACES = [['Centraal', 40, -330], ['Markthal', 92, -245], ['Kop', 80, 104], ['Haven', -262, 97], ['Stadion', 300, 330], ['Sterplein', 216, -238], ['Park', -300, -260], ['Kabelbrug', 40, 0]];
const STOPS = ['Centraal', 'Markthal', 'Natte Kade', 'Nieuwe Kop', 'Rondeel', 'Stadion'];

// Finds a place for every picture, row by row, and paints it.
export class Sheet {
  constructor(width = SIZE, height = SIZE) { const c = this.canvas = document.createElement('canvas'); c.width = width; c.height = height; this.x = c.getContext('2d'); this.at = {}; this.list = []; }
  put(name, w, h, paint) { this.list.push({ name, w, h, paint }); }
  // Highest first, each in the first row that has room for it, so that the rows fill up.
  fill() {
    const rows = []; let end = 2; const { x } = this; const { width: W, height: H } = this.canvas;
    for (const { name, w, h, paint } of this.list.sort((a, b) => b.h - a.h)) {
      let row = rows.find((r) => r.x + w + 6 <= W); if (!row) { rows.push(row = { x: 2, y: end }); end += h + 6; if (end > H + 4) throw new Error(`no room for ${name}`); } const { x: px, y: py } = row; row.x += w + 6;
      x.save(); x.beginPath(); x.rect(px - 2, py - 2, w + 4, h + 4); x.clip(); x.translate(px, py); paint(w, h); x.restore(); this.at[name] = { u0: px / W, u1: (px + w) / W, v0: 1 - (py + h) / H, v1: 1 - py / H };
    }
    this.list = null; const t = this.texture = new THREE.CanvasTexture(this.canvas); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; return this;
  }
  // How far the print of a plate has to move from the picture it was made with to another one of the same size.
  shift(from, to) { return [this.at[to].u0 - this.at[from].u0, this.at[to].v0 - this.at[from].v0]; }
}
export class Prints extends Sheet {
  constructor(names) {
    super(); const { x } = this; const rng = makeRng(4711);
    for (const k in SHAPES) for (const s of SHAPES[k]) this.put(s, 198, 198, (w) => ROAD[s](x, w));
    // Street names in white on blue, ways for cyclists in red on white, both on plates of one size.
    for (const n of names) this.put(`name:${n}`, 340, 68, (w, h) => { flood(x, '#16407f', w, h); x.strokeStyle = WHITE; x.lineWidth = 3; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 8); x.stroke(); text(x, n, w / 2, h / 2, h * 0.6, { max: w - 40, weight: 700 }); });
    PLACES.forEach(([n], i) => { for (const k of [0, 1]) this.put(`way:${i}:${k}`, 340, 68, (w, h) => {
      flood(x, WHITE, w, h); x.strokeStyle = RED; x.lineWidth = 4; x.strokeRect(5, 5, w - 10, h - 10); const a = k ? w - 48 : 48; bicycle(x, RED, k ? 50 : w - 50, h * 0.5, 62);
      shape(x, RED, [[a + (k ? 30 : -30), h / 2], [a + (k ? 4 : -4), h * 0.22], [a + (k ? 4 : -4), h * 0.78]]); text(x, n, w / 2, h / 2, h * 0.52, { color: RED, max: w - 190 });
    }); });
    POSTERS.forEach((f, i) => this.put(`ad:${i}`, 254, 372, (w, h) => f(x, w, h)));
    BILLS.forEach(([a, b, back, ink], i) => this.put(`bill:${i}`, 130, 182, (w, h) => {
      flood(x, back, w, h); text(x, a, w / 2, h * 0.24, 34, { color: ink, max: w - 14 }); text(x, b, w / 2, h * 0.86, 16, { color: ink, max: w - 14, weight: 400 }); x.globalAlpha = 0.85;
      if (i === 2) { circle(x, ink, w / 2, h * 0.56, 26); shape(x, ink, [[w / 2 - 25, h * 0.52], [w / 2 - 22, h * 0.34], [w / 2 - 6, h * 0.46]]); shape(x, ink, [[w / 2 + 25, h * 0.52], [w / 2 + 22, h * 0.34], [w / 2 + 6, h * 0.46]]); } else if (i % 2) umbrella(x, ink, w / 2, h * 0.58, 74);
      else gull(x, ink, w / 2, h * 0.58, 92); x.globalAlpha = 1;
    }));
    CHALKED.forEach((l, i) => this.put(`chalk:${i}`, 150, 220, (w, h) => {
      flood(x, '#1b201e', w, h); x.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 24; k++) x.fillRect(rng.range(0, w), rng.range(0, h), rng.range(10, 60), rng.range(2, 9));
      l.forEach((t, k) => text(x, t, w / 2, h * (0.17 + k * 0.22), k ? 23 : 34, { font: CHALK, weight: 400, color: k ? '#d9d6cb' : ['#e8b84a', '#8fc7b0', '#e39a8a'][i % 3], max: w - 16 }));
    }));
    CARDS.forEach((t, i) => { const [a, b] = t.split(' '); this.put(`card:${a}`, 92, 56, (w, h) => { flood(x, i % 3 === 1 ? '#f3df8c' : '#f4f1e6', w, h); text(x, a, w / 2, h * 0.27, 19, { color: '#22262a', font: CHALK, weight: 400, max: w - 10 }); text(x, b, w / 2, h * 0.7, 27, { color: RED, font: CHALK, weight: 400, max: w - 10 }); }); });
    // At the tram stop: flag, timetable, and what the display promises.
    STOPS.forEach((n, i) => this.put(`stop:${i}`, 300, 90, (w, h) => {
      flood(x, '#1f6f6b', w, h); tram(x, WHITE, '#1f6f6b', 40, h * 0.52, 62); text(x, n, 82, h * 0.36, 40, { align: 'left', max: w - 92 }); x.fillStyle = YELLOW; x.beginPath(); x.roundRect(82, h * 0.62, 34, 26, 5); x.fill();
      text(x, '7', 99, h * 0.765, 26, { color: BLACK }); text(x, 'Noorderdijk - Zuiderdijk', 126, h * 0.765, 19, { align: 'left', weight: 400, max: w - 136 });
    }));
    this.put('halte', 128, 128, (w) => { flood(x, BLUE, w, w); x.fillStyle = WHITE; x.beginPath(); x.roundRect(w * 0.15, w * 0.15, w * 0.7, w * 0.7, w * 0.06); x.fill(); tram(x, BLUE, WHITE, w / 2, w * 0.51, w * 0.6); });
    this.put('times', 120, 170, (w, h) => {
      flood(x, WHITE, w, h); x.fillStyle = '#1f6f6b'; x.fillRect(0, 0, w, 28); text(x, 'Lijn 7', w / 2, 14, 20);
      for (let k = 0; k < 11; k++) { x.fillStyle = k % 2 ? '#e2e4de' : WHITE; x.fillRect(6, 34 + k * 10, w - 12, 10); text(x, String(6 + k).padStart(2, '0'), 14, 39 + k * 10, 9, { color: '#1f6f6b' }); text(x, '04 14 24 34 44 54', 68, 39 + k * 10, 8.5, { color: BLACK, weight: 400 }); } text(x, 'Bij regen rijden wij later', w / 2, h - 14, 9, { color: RED, max: w - 8 });
    });
    this.put('due', 200, 74, (w, h) => {
      flood(x, '#0a0b0c', w, h); const o = { color: '#ffb02a', weight: 700 }; text(x, '7 Zuiderdijk', 8, h * 0.24, 20, { ...o, align: 'left' });
      text(x, "3'", w - 8, h * 0.24, 20, { ...o, align: 'right' }); text(x, '7 Noorderdijk', 8, h * 0.54, 20, { ...o, align: 'left' }); text(x, "9'", w - 8, h * 0.54, 20, { ...o, align: 'right' });
      text(x, '... of later', 8, h * 0.83, 15, { ...o, align: 'left', weight: 400 });
    });
    // Small things that get stuck on posts and cabinets, and what is sprayed over them.
    const S = [(w) => { circle(x, '#e5532d', w / 2, w / 2, w * 0.47); umbrella(x, WHITE, w / 2, w * 0.55, w * 0.7); },
      (w) => { x.fillStyle = '#f1f0ea'; x.fillRect(4, w * 0.25, w - 8, w * 0.5); text(x, 'NAT!', w / 2, w / 2, w * 0.36, { color: BLACK }); },
      (w) => { circle(x, '#1b4f9c', w / 2, w / 2, w * 0.47); gull(x, WHITE, w / 2, w * 0.55, w * 0.7); },
      (w) => { shape(x, YELLOW, [[w / 2, 3], [w - 3, w - 6], [3, w - 6]]); shape(x, BLACK, [[w * 0.55, w * 0.32], [w * 0.36, w * 0.66], [w * 0.5, w * 0.64], [w * 0.43, w * 0.88], [w * 0.66, w * 0.54], [w * 0.52, w * 0.56]]); },
      (w) => { x.fillStyle = '#17181a'; x.beginPath(); x.roundRect(3, w * 0.2, w - 6, w * 0.6, 8); x.fill(); text(x, 'LEKKAGE', w / 2, w / 2, w * 0.24, { color: '#ff4fa0', max: w - 14 }); },
      (w) => { x.fillStyle = '#e8e5da'; x.fillRect(6, w * 0.3, w - 12, w * 0.4); text(x, '7-0412', w / 2, w / 2, w * 0.24, { color: BLACK }); }];
    S.forEach((f, i) => this.put(`sticker:${i}`, 64, 64, (w) => f(w)));
    ['NAT', 'zOef', 'KRAAN', 'mies'].forEach((t, i) => this.put(`tag:${i}`, 250, 120, (w, h) => {
      const c = ['#e9e6dc', '#1a1c1e', '#c23a6a', '#2f8fb0'][i]; x.save(); x.translate(w / 2, h / 2); x.rotate(-0.08); x.transform(1, 0, -0.25, 1, 0, 0); x.lineJoin = 'round';
      x.font = i % 2 ? `700 ${EM}px ${HAND}` : `900 ${EM}px "Arial Black", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const k = (h * 0.62) / EM; x.scale(Math.min(k, (w * 0.8) / x.measureText(t).width), k);
      if (i !== 1) { x.strokeStyle = '#17181a'; x.lineWidth = 8; x.strokeText(t, 0, 4); } x.fillStyle = c; x.fillText(t, 0, 4); x.restore(); line(x, c, 3, [[w * 0.12, h * 0.9], [w * 0.88, h * 0.82]]);
    }));
    // Lamps of traffic lights: a full disc of small lights, a bicycle, and people who stand or walk.
    const dots = (w) => { for (let j = 0; j < 13; j++) for (let i = 0; i < 13; i++) { const a = (i + 0.5 + (j % 2) * 0.5) * w / 13.5; const b = (j + 0.5) * w / 13; if (Math.hypot(a - w / 2, b - w / 2) < w * 0.45) circle(x, WHITE, a, b, w * 0.033); } }; const soft = (w) => { x.globalAlpha = 0.45; circle(x, WHITE, w / 2, w / 2, w * 0.47); x.globalAlpha = 1; };
    this.put('lens', 96, 96, (w) => { soft(w); dots(w); }); this.put('lens:bike', 96, 96, (w) => bicycle(x, WHITE, w / 2, w * 0.53, w * 0.84));
    this.put('lens:stand', 96, 96, (w) => { circle(x, WHITE, w / 2, w * 0.15, w * 0.085); line(x, WHITE, w * 0.15, [[w / 2, w * 0.34], [w / 2, w * 0.56]]); line(x, WHITE, w * 0.09, [[w * 0.44, w * 0.56], [w * 0.44, w * 0.92]], [[w * 0.56, w * 0.56], [w * 0.56, w * 0.92]]); line(x, WHITE, w * 0.07, [[w * 0.4, w * 0.31], [w * 0.36, w * 0.58]], [[w * 0.6, w * 0.31], [w * 0.64, w * 0.58]]); });
    this.put('lens:walk', 96, 96, (w) => walker(x, WHITE, w / 2, w / 2, w * 0.95));
    this.put('post', 180, 60, (w, h) => { flood(x, '#e0601f', w, h); gull(x, WHITE, 38, h * 0.55, 52); text(x, 'POST', w * 0.62, h * 0.52, 44, { weight: 900 }); }); this.put('times:post', 80, 60, (w, h) => { flood(x, WHITE, w, h); text(x, 'Lichting', w / 2, h * 0.24, 15, { color: BLACK }); text(x, '17.00 u', w / 2, h * 0.56, 19, { color: '#e0601f' }); text(x, 'of morgen', w / 2, h * 0.82, 11, { color: BLACK, weight: 400 }); });
    this.put('town', 420, 110, (w, h) => { text(x, 'NATTE STAD', w / 2, h * 0.36, h * 0.56, { max: w - 30 }); text(x, 'gemeente Druppel', w / 2, h * 0.82, h * 0.23, { weight: 400 }); });
    this.put('zone', 120, 150, (w, h) => { flood(x, WHITE, w, h); circle(x, RED, w / 2, h * 0.4, w * 0.42); circle(x, WHITE, w / 2, h * 0.4, w * 0.32); text(x, '30', w / 2, h * 0.4, w * 0.42, { color: BLACK }); text(x, 'ZONE', w / 2, h * 0.86, 28, { color: BLACK }); });
    this.put('meter', 90, 130, (w, h) => {
      flood(x, '#23282c', w, h); x.fillStyle = '#9fb7a6'; x.fillRect(12, 12, w - 24, 36); text(x, 'BETAAL', w / 2, 24, 13, { color: BLACK }); text(x, '€ 6,50 / uur', w / 2, 39, 11, { color: BLACK, weight: 400 });
      for (let k = 0; k < 9; k++) { x.fillStyle = k === 8 ? '#3f9a5a' : '#b9bdbf'; x.fillRect(16 + (k % 3) * 21, 58 + Math.floor(k / 3) * 15, 16, 11); } text(x, 'gepast', w / 2, h - 13, 11, { weight: 400 });
    });
    this.put('drops', 128, 128, (w) => drops(x, WHITE, w / 2, w * 0.54, w * 0.95));
    this.put('glas', 170, 60, (w, h) => { flood(x, '#e9e6da', w, h); text(x, 'GLAS', w / 2, h * 0.4, 36, { color: '#2f6b4a' }); text(x, 'geen paraplu’s', w / 2, h * 0.79, 15, { color: '#2f6b4a', weight: 400 }); });
    this.put('danger', 96, 96, (w) => { flood(x, YELLOW, w, w); shape(x, BLACK, [[w * 0.56, w * 0.08], [w * 0.28, w * 0.54], [w * 0.48, w * 0.5], [w * 0.4, w * 0.92], [w * 0.74, w * 0.38], [w * 0.53, w * 0.42]]); });
    this.put('bands', 480, 59, (w, h) => { flood(x, WHITE, w, h); for (let k = -1; k < 9; k++) shape(x, RED, [[k * 60, h], [k * 60 + 34, 0], [k * 60 + 64, 0], [k * 60 + 30, h]]); });
    this.fill();
  }
}
export const STOP_COUNT = STOPS.length;
