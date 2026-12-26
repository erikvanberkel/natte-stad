// De Teil: a football ground in the shape of a bath. Outside white enamel on four claw feet with a mixer tap over the edge, inside a real
// ground with two tiers, a roof on trusses and a pitch. Everything stays within the ring that the game treats as solid.
import * as THREE from 'three';
import { Craft, circle, mix } from './craft.js';
import { OWN, cloth, coat, print, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { SHOP } from './interiors.js';

const { PI, cos, sin, hypot, round, floor, min, max, abs, sqrt } = Math; const TAU = PI * 2;
const N = 48; const EDGE = 7.15; const DECK = 5.1; const RIM = 25.7; // bays round the ground; gates (metres outside the middle of the ring); underside of the bath; top of its edge
const BLUE = 0x1d4a96; const YELLOW = 0xf0bd2a;
const ENAMEL = cloth(0xdfe2dc, 'PLAIN', 0.16); const SHELL = cloth(0xdfe2dc, 'PANEL', 0.16, 1); const CHROME = cloth(0xc9ced1, 'PLAIN', 0.13, 0.95); const GOLD = cloth(0xc2923a, 'PLAIN', 0.3, 0.92);
const CLAW = cloth(0x8a5f1d, 'PLAIN', 0.35, 0.9);
const CONCRETE = cloth(0x9c998f, 'CONCRETE', 0.85); const STEP = cloth(0x86847d, 'PLASTER', 0.9, 0, -0.1); const RISER = cloth(0x6a6964, 'PLASTER', 0.9, 0, -0.06);
const FLOOR = cloth(0x77756f, 'PLASTER', 0.7, 0, -0.35); const WHITE = coat(0xdddeda, 0.06, 0.4); const STEEL = cloth(0x90989b, 'PLAIN', 0.38, 0.75); const DARK = coat(0x2a3136, 0.05, 0.45);
const CLUB = coat(BLUE, 0.04, 0.35); const BARS = skin(0x7d868a, CLOTH.PLAIN, 0.4, 0.7);
const LAMP = skin(0xe9f1ff, CLOTH.PLAIN, 0.4, 0, -2.4); const TUBE = skin(0xffeccc, CLOTH.PLAIN, 0.5, 0, -2.2);

// Letters that need no curves, or just one.
const GLYPH = { E: [0.66, [[0, 0], [0.64, 0], [0.64, 0.19], [0.23, 0.19], [0.23, 0.41], [0.57, 0.41], [0.57, 0.59], [0.23, 0.59], [0.23, 0.81], [0.64, 0.81], [0.64, 1], [0, 1]]], T: [0.7, [[0.24, 0], [0.47, 0], [0.47, 0.8], [0.71, 0.8], [0.71, 1], [0, 1], [0, 0.8], [0.24, 0.8]]], I: [0.24, [[0, 0], [0.23, 0], [0.23, 1], [0, 1]]], L: [0.6, [[0, 0], [0.6, 0], [0.6, 0.2], [0.23, 0.2], [0.23, 1], [0, 1]]] };
{
  const bow = (r) => Array.from({ length: 9 }, (_, i) => { const a = -PI / 2 + (i / 8) * PI; return [0.3 + cos(a) * r, 0.5 + sin(a) * (r + 0.12)]; });
  GLYPH.D = [0.7, [[0, 0], ...bow(0.38), [0, 1]], [[0.23, 0.2], ...bow(0.17).map(([x, y]) => [x, 0.5 + (y - 0.5) * 1.035]), [0.23, 0.8]]];
}

// The club: a duck on a shield.
function crest(p, w, h) {
  const s = w / 100; p.scale(s, h / 120); p.fillStyle = '#16305f'; p.fillRect(0, 0, 100, 120);
  const shield = (e) => {
    p.beginPath(); p.moveTo(10 + e, 8 + e); p.lineTo(90 - e, 8 + e); p.lineTo(90 - e, 62); p.quadraticCurveTo(90 - e, 98 - e, 50, 114 - e * 1.2); p.quadraticCurveTo(10 + e, 98 - e, 10 + e, 62);
    p.closePath();
  };
  p.fillStyle = '#16305f'; shield(0); p.fill(); p.fillStyle = '#f0bd2a'; shield(3); p.fill(); p.fillStyle = '#1d4a96'; shield(5.5); p.fill(); p.save(); shield(5.5); p.clip(); p.fillStyle = '#f4f2e8';
  p.fillRect(0, 78, 100, 40); p.fillStyle = '#1d4a96';
  for (const y of [84, 93, 102]) {
    p.beginPath(); for (let x = 0; x <= 100; x += 4) p.lineTo(x, y + Math.sin(x / 5) * 2); for (let x = 100; x >= 0; x -= 4) p.lineTo(x, y + 3.4 + Math.sin(x / 5) * 2); p.fill();
  }
  p.restore();
  p.fillStyle = '#f0bd2a'; p.beginPath(); p.ellipse(52, 66, 25, 14, 0, 0, TAU); p.fill(); p.beginPath(); p.moveTo(70, 58); p.quadraticCurveTo(84, 50, 82, 42); p.quadraticCurveTo(76, 52, 60, 54);
  p.fill(); p.beginPath(); p.arc(36, 45, 13, 0, TAU); p.fill(); p.fillStyle = '#e0641c'; p.beginPath(); p.moveTo(25, 41); p.quadraticCurveTo(14, 43, 11, 49); p.quadraticCurveTo(18, 52, 26, 50);
  p.fill(); p.fillStyle = '#16191b'; p.beginPath(); p.arc(33, 42, 2.3, 0, TAU); p.fill(); p.strokeStyle = '#c9921a'; p.lineWidth = 2; p.beginPath(); p.arc(56, 62, 11, 0.2, 2.5); p.stroke();
  p.fillStyle = '#f4f2e8'; p.font = '700 11px "Bahnschrift", "Arial Narrow", Arial, sans-serif'; p.textAlign = 'center'; p.fillText('DE TEIL', 50, 23); p.font = '700 7px Arial'; p.fillText('ANNO 1908', 50, 31);
}
const poster = (title, line, paper, ink) => (p, w, h) => {
  p.fillStyle = paper; p.fillRect(0, 0, w, h); p.fillStyle = ink; p.globalAlpha = 0.14;
  for (let i = 0; i < 9; i++) { p.beginPath(); p.moveTo(w * 0.5, h * 0.62); p.arc(w * 0.5, h * 0.62, h, i * 0.7, i * 0.7 + 0.35); p.fill(); } p.globalAlpha = 1; p.textAlign = 'center';
  p.textBaseline = 'middle';
  const say = (t, y, q) => {
    p.font = `700 ${round(h * q)}px "Bahnschrift", "Arial Narrow", Arial, sans-serif`; const m = p.measureText(t).width; p.save(); p.translate(w / 2, h * y);
    if (m > w * 0.88) p.scale((w * 0.88) / m, 1); p.fillText(t, 0, 0); p.restore();
  };
  title.split('\n').forEach((t, i) => say(t, 0.2 + i * 0.2, 0.17)); say(line, 0.88, 0.07); p.beginPath(); p.ellipse(w * 0.5, h * 0.68, w * 0.16, h * 0.06, 0, 0, TAU);
  p.arc(w * 0.38, h * 0.61, w * 0.075, 0, TAU); p.fill();
};
const BOARDS = [['NATLIJN  ALTIJD OP WEG', '#0f3f63', '#ffffff'], ['DRUPPEL LIMONADE', '#c22b22', '#ffffff'], ['KRAKEN CONTAINERS', '#101418', '#37d6c0'], ['DE VETTE MEEUW', '#f0bd2a', '#2a1c10'], ['FENNA FIXT FIETSEN', '#12633f', '#ffffff'], ['PARAPLUIE & ZN', '#5a2460', '#ffe9c8'], ['POLDER & ZN  BAGGER', '#e8e4d6', '#25425c'], ['ZEEP VAN OMA', '#ffffff', '#d2417a']];

export function stadium(yard, l) {
  const { x, z, rx, rz } = l; const at = (o) => yard.pile(x, z, { cell: 400, key: 'teil', ...o }); const big = at({ rough: 200 }); const inside = at({ shadow: false, mirror: false, key: 'teil in' });
  const mid = at({ near: 800 }); const sheet = at({ kind: 'sheet' }); const c = yard.front(x, z); const local = (px, pz, o) => yard.pile(px, pz, { cell: 60, key: 'teil', ...o });
  // Bays of equal length: the angle at t bays from the east end.
  const M = 1440; const run = [0];
  for (let i = 1; i <= M; i++) { const [a, b] = [((i - 1) / M) * TAU, (i / M) * TAU]; run.push(run[i - 1] + hypot((cos(b) - cos(a)) * (rx + EDGE), (sin(b) - sin(a)) * (rz + EDGE))); }
  const table = [];
  for (let k = 0, i = 0; k <= N * 8; k++) { const d = (run[M] * k) / (N * 8); while (i < M - 1 && run[i + 1] < d) i++; table.push(((i + (d - run[i]) / (run[i + 1] - run[i])) / M) * TAU); }
  const LONG = run[M]; const angle = (t) => { const q = (((t % N) + N) % N) * 8; const i = min(floor(q), N * 8 - 1); return mix(table[i], table[i + 1], q - i); };
  const P = (t, r, y) => { const a = angle(t); return [x + cos(a) * (rx + r), y, z + sin(a) * (rz + r)]; };
  const near = (a) => { let b = 0; for (let k = 0; k < N; k++) if (cos(angle(k + 0.5) - a) > cos(angle(b + 0.5) - a)) b = k; return b; };
  // A band along the ring from t0 to t1 with the outline [r, y] followed from the outside up and over; sharp folds between bands, smooth ones inside.
  const band = (f, t0, t1, n, shape, s, o = {}) => {
    const m = shape.length - 1; const L = [0]; for (let i = 0; i < m; i++) L.push(L[i] + hypot(shape[i + 1][0] - shape[i][0], shape[i + 1][1] - shape[i][1])); const { size = 1, flat, ...rest } = o;
    const wide = ((t1 - t0) * LONG) / N;
    const lay = (g, n) => g.sheet(n, m, (u, v) => P(mix(t1, t0, u), ...shape[round(v * m)]), s, { uv: flat ?? ((u, v) => [(u * wide) / size, L[round(v * m)] / size]), ringU: t1 - t0 === N, ...rest });
    if (f.far) { lay(f.near, n); lay(f.far, n * 2); } else lay(f, n); // from afar with every bay too, or what is flatter would cut through what lies on it
  };
  const bay = (f, t, r = EDGE, w = 1) => { const a = P(t + w, r, 0); const b = P(t, r, 0); return f.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, Math.atan2(-(b[2] - a[2]), b[0] - a[0])); }; const W = LONG / N;

  // The bath itself, in enamelled plates, with a rolled edge.
  const SIDE = [[7.25, DECK], [8.1, 6.5], [8.85, 8.7], [9.45, 11.6], [9.9, 15], [10.2, 18.4], [10.45, 21.4], [10.9, 22.8]];
  const side = (y) => { let i = 0; while (i < SIDE.length - 2 && SIDE[i + 1][1] < y) i++; const [a, b] = [SIDE[i], SIDE[i + 1]]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])); };
  band(big, 0, N, N * 2, SIDE, SHELL, { size: 2, shade: (u, v) => 0.62 + 0.38 * min(1, v * 2.2) });
  band(big, 0, N, N * 2, [[10.9, 22.8], [11.55, 23.2], [12.05, 24], [12.05, 24.8], [11.6, 25.45], [10.8, RIM], [10, 25.5], [9.5, 24.9], [9.35, 24]], ENAMEL, { shade: (u, v) => (v < 0.2 ? 0.8 : 1) });
  band(big, 0, N, N * 2, [[1.5, DECK], [7.25, DECK]], cloth(0xc9c7be, 'PLASTER', 0.8, 0, -0.5), { shade: 0.55 });
  for (let k = 0; k < N; k += 2) {
    const uv = yard.prints.text(['FC DE TEIL  *  VOLGENDE THUISWEDSTRIJD ZONDAG 14.30', 'DE TEIL  -  KRAKEN 04   *   NEEM EEN HANDDOEK MEE', 'DE BADEENDEN DRIJVEN ALTIJD BOVEN  *  FC DE TEIL'][(k / 2) % 3], { w: 1024, h: 72, paper: '#07142e', ink: '#ffd23c', font: '700 {h}px Consolas, "Courier New", monospace', size: 0.7, pad: 0.03 });
    band(big, k, k + 2, 4, [[side(18.6) + 0.16, 18.6], [side(20.1) + 0.16, 20.1]], print(0.5), { flat: (u, v) => [mix(uv[0][0], uv[1][0], u), mix(uv[0][1], uv[2][1], v)] });
  }
  for (const y of [18.5, 20.1]) band(big, 0, N, N, [[side(y), y], [side(y) + 0.2, y], [side(y) + 0.2, y + 0.1], [side(y), y + 0.1]], DARK);
  // Light from the foot of every bay climbs up the enamel.
  {
    const glow = yard.pile(x, z, { near: 900, cell: 400, kind: 'light', key: 'light teil' });
    for (let k = 0; k < N; k++) band(glow, k - 0.2, k + 1.2, 2, SIDE.map(([r, y]) => [r + 0.07, y]), skin(k % 4 === 1 ? 0x7fb0ff : 0xc4dcff, 0, 0, 0, 3.4), { flat: (u, v) => [u * 2 - 1, v] });
  }

  // Ground floor: piers under the bath, and between them gates, fences, a ticket office and a shop; the hall behind them is lit.
  band(big, 0, N, N * 2, [[EDGE + 0.1, 0.13], [1.5, 0.13]], FLOOR, { shade: 0.7 }); band(big, 0, N, N * 2, [[1.5, -0.3], [1.5, 1.3]], cloth(BLUE, 'PLASTER', 0.6, 0, -0.35), { shade: 0.7 }); // into the ground, or the sun shines under it
  band(big, 0, N, N * 2, [[1.5, 1.3], [1.5, DECK]], cloth(0xb9b7ad, 'PLASTER', 0.8, 0, -0.45), { shade: 0.65 });
  const feet = [0.6, 2.5, 3.75, 5.7].map(near); const doors = [near(PI), near(0), near(1.05), near(4.5)]; const LETTER = 'ABCDEFGHJKLMNPRSTUVWXYZ'; let gate = 0;
  for (let k = 0; k < N; k++) {
    const p = P(k + 0.5, EDGE, 0); const f = bay(local(p[0], p[2], { near: 0, cell: 400, key: 'teil' }), k); const g = bay(local(p[0], p[2], { near: 260 }), k);
    const n = bay(local(p[0], p[2], { near: 75 }), k); const pier = P(k, EDGE - 0.45, 0);
    big.at(pier[0], 0, pier[2], Math.atan2(pier[0] - x, pier[2] - z)).box(-0.36, 0, -0.55, 0.36, DECK, 0.42, CONCRETE, 'yY', 0.7);
    g.box(-1.3, DECK - 0.1, -3.2, 1.3, DECK - 0.02, -2.95, TUBE, 'Y'); { const q = g.world(0, DECK - 0.2, -3.1); if (k % 2) yard.lamp(q, 1.2, 0xffe2b8, 0, 0.7); }
    const right = P(k + 0.045, EDGE - 0.1, 0); const left = P(k + 0.955, EDGE - 0.1, 0); const R = [right[0], right[2]]; const L = [left[0], left[2]];
    const fence = (h = 2.6) => {
      c.iron.sheet(left[0], 0.12, left[2], right[0], 0.12, right[2], h, BARS, 0); g.beam([-W / 2 + 0.36, h + 0.12, -0.1], [W / 2 - 0.36, h + 0.12, -0.1], 0.08, 0.06, STEEL);
    };
    const shop = (kind, h, sign, paper, ink) => {
      const w = new Face(c, R, L, 0.12, h);
      w.patch(0, 0, w.len, h, { ...LOOK, w: w.len - 0.3, h: h - 0.35, lift: 0.05, across: 4, up: 1, transom: 0.76, above: 1, wood: 0.07, bar: 0.04, deep: 0.08, sill: false, lintel: 0, cloth: CLOTH.PLAIN, color: 0x1f2a33, frame: 0x1f2a33, trim: 0x1f2a33, room: 8 + kind, shop: w.len, drape: 0 });
      f.box(-W / 2 + 0.36, h + 0.12, -1.2, W / 2 - 0.36, DECK, -0.06, CLUB, 'yY'); const uv = yard.prints.text(sign, { w: 640, h: 96, paper, ink });
      f.flat([[-2.9, 3.75, 0], [2.9, 3.75, 0], [2.9, 4.62, 0], [-2.9, 4.62, 0]], print(-1.1), 1, uv);
    };
    const kind = feet.includes(k) ? 'foot' : doors.some((d) => abs(((k - d + N * 1.5) % N) - N / 2) <= 1) ? 'gate' : k % 6 === 4 ? 'gate' : k % 12 === 1 ? 'tickets' : k % 12 === 7 ? 'shop' : k % 4 === 2 ? 'posters' : 'fence';
    if (kind === 'foot') {
      claw(bay(local(p[0], p[2], { rough: 150 }).lit(uplight(0.6, 8)), k)); { const [a, b] = [P(k + 0.045, EDGE - 3.4, 0), P(k + 0.955, EDGE - 3.4, 0)]; c.iron.sheet(b[0], 0.12, b[2], a[0], 0.12, a[2], 2.6, BARS, 0); }
      f.dressed(0, 0, -1.55, W - 0.9, 0.42, 2.6, cloth(0x7c7a72, 'STONE'), 0.06, 0.7);
    } else if (kind === 'tickets') shop(SHOP.lobby, 3.3, 'KASSA', '#1d4a96', '#ffffff');
    else if (kind === 'shop') shop(SHOP.clothes, 3.3, 'DE EENDENWINKEL', '#f0bd2a', '#16305f');
    else if (kind === 'posters') {
      f.box(-W / 2 + 0.36, 0, -0.42, W / 2 - 0.36, 2.9, -0.12, CONCRETE, 'yxX', 0.7); f.box(-W / 2 + 0.36, 2.9, -0.47, W / 2 - 0.36, 3, -0.07, DARK, 'xX');
      const A = [['VERS', poster('DE TEIL\nKRAKEN 04', 'ZONDAG 14.30 UUR', '#1d4a96', '#ffd23c')], ['LID', poster('WORD\nBADEEND', 'SEIZOENKAART VANAF 199,-', '#f0bd2a', '#16305f')], ['DUIK', poster('DUIK\nERIN!', 'OPEN DAG IN AUGUSTUS', '#c9372a', '#fff4e0')]];
      for (const i of [-1, 0, 1]) {
        const [key, draw] = A[(i + 1 + k) % 3]; const uv = yard.prints.cell(`poster ${key}`, 160, 240, draw); g.box(i * 2.05 - 0.78, 0.5, -0.12, i * 2.05 + 0.78, 2.66, -0.07, DARK, 'z');
        g.flat([[i * 2.05 - 0.7, 0.58, -0.065], [i * 2.05 + 0.7, 0.58, -0.065], [i * 2.05 + 0.7, 2.58, -0.065], [i * 2.05 - 0.7, 2.58, -0.065]], print(-0.5), 1, uv);
      }
    } else {
      if (kind === 'gate') {
        const main = doors.includes(k); const no = gate++; turnstiles(n, g, f, W);
        const uv = yard.prints.text(main ? 'HOOFDINGANG' : `INGANG ${LETTER[no % 23]}`, { w: 512, h: 80, paper: main ? '#f0bd2a' : '#1d4a96', ink: main ? '#16305f' : '#ffffff' });
        f.box(-W / 2 + 0.36, 3, -0.28, W / 2 - 0.36, 3.95, -0.1, main ? coat(YELLOW, 0.03, 0.4) : CLUB, 'xX');
        f.flat([[-2.6, 3.06, -0.09], [2.6, 3.06, -0.09], [2.6, 3.88, -0.09], [-2.6, 3.88, -0.09]], print(-1.1), 1, uv);
      } else fence();
      // In the hall behind it stairs go up to the stands, or there is something to eat.
      if (k % 3 === 0) n.steps([-3.1, 0.13, -3.9], [3.1, DECK - 0.2, -3.9], 1.7, coat(0x3c464b, 0.15), { rail: 1, plate: cloth(0x86847d, 'CONCRETE') });
      else if (k % 3 === 1) {
        const [a, b] = [P(k + 0.1, 1.6, 0), P(k + 0.9, 1.6, 0)]; const w = new Face(c, [a[0], a[2]], [b[0], b[2]], 0.13, 3);
        w.patch(0, 0, w.len, 3, {
          ...LOOK, w: w.len - 0.4, h: 1.75, lift: 0.25, across: 1, up: 1, wood: 0.05, deep: 0.1, sill: true, lintel: 0, cloth: CLOTH.PLAIN, color: k % 2 ? 0xb5362a : 0x1f6f5a, frame: 0x2a3136, trim: 0xd8d8d2,
          room: 8 + (k % 2 ? SHOP.snacks : SHOP.cafe), shop: w.len, drape: 0,
        });
      }
    }
  }

  // Letters over the two main doors, and the crest beside them.
  for (const k of doors.slice(0, 2)) {
    const words = 'DE TEIL'; const H = 4.6; const gap = 0.62; const wide = [...words].map((q) => (q === ' ' ? 2 : GLYPH[q][0] * H));
    let s = -(wide.reduce((a, b) => a + b, 0) + gap * (words.length - 1)) / 2;
    [...words].forEach((q, i) => {
      if (q !== ' ') {
        const t = k + 0.5 - (s + wide[i] / 2) / W; const p = P(t, side(12) + 0.65, 11); const f = big.at(p[0], p[1], p[2], bayYaw(P, t)); const o = GLYPH[q];
        const T = (Q) => Q.map(([a, b]) => [(a - o[0] / 2) * H, b * H]);
        f.plate(T(o[1]), -0.28, 0.2, skin(YELLOW, CLOTH.PLAIN, 0.35, 0, -1.3), { holes: o[2] ? [T(o[2])] : [], edge: skin(BLUE, CLOTH.PLAIN, 0.35, 0, -0.5) });
        for (const y of [0.9, 3.7]) mid.at(p[0], p[1], p[2], bayYaw(P, t)).beam([0, y, -0.9], [0, y, -0.2], 0.16, 0.16, STEEL, { cap: false });
      }
      s += wide[i] + gap;
    });
    for (const e of [-1, 1]) {
      const uv = yard.prints.cell('crest', 300, 360, crest); const t = k + 0.5 + e * 3.15; const p = P(t, side(9) + 0.45, 9); const f = big.at(p[0], p[1], p[2], bayYaw(P, t), 0.13);
      const O = [[10, 112], [90, 112], [90, 58], ...Array.from({ length: 15 }, (_, i) => {
        const q = (i + 1) / 16; return q < 0.5 ? bend([90, 58], [90, 22], [50, 6], q * 2) : bend([50, 6], [10, 22], [10, 58], q * 2 - 1);
      }), [10, 58]].reverse();
      const at = O.map(([a, b]) => [(a - 50) * 0.074, b * 0.066]);
      f.flat(at.map(([a, b]) => [a, b, 0.1]), print(-0.35, 0.2), 1, O.map(([a, b]) => [mix(uv[0][0], uv[1][0], a / 100), mix(uv[0][1], uv[2][1], b / 120)]));
      f.strip(at, 0.16, -0.35, 0.16, coat(0x16305f, 0.03, 0.3), { closed: true });
    }
  }

  // Tiers. Every row is a step with a strip of seats, blocks are parted by stairs.
  const rows = []; for (let k = 0; k < 9; k++) rows.push([-7.5 + k * 0.78, 1.35 + k * 0.5, 0.78, 0.5, 0.5 + k * 0.03]);
  for (let k = 0; k < 15; k++) rows.push([-4.6 + k * 0.8, 9.9 + k * 0.6, 0.8, 0.6, 0.92 - k * 0.022]); const low = rows[8]; const high = rows[23];
  band(inside, 0, N, N, [[-7.5, 1.35], [-7.5, 0.1]], CLUB, { shade: 0.6 }); rows.forEach(([r, y, d, h, shade], k) => {
    band(inside, 0, N, N, [[r + d, y], [r, y]], STEP, { shade }); if (k !== 0 && k !== 9) band(inside, 0, N, N, [[r, y], [r, y - h]], RISER, { shade: shade * 0.8 });
    const col = k > 8 && k % 5 === 0 ? YELLOW : BLUE;
    for (let b = 0; b < N / 2; b++) {
      if (k > 11 && k < 16) {
        for (const [a, e] of [[0.08, 0.82], [1.18, 1.92]]) band(inside, b * 2 + a, b * 2 + e, 1, [[r + 0.62, y + 0.86], [r + 0.34, y + 0.1]], skin(col, OWN.SEATS, 0.5, 0, -0.22), { shade, flat: (u, v) => [(1 - u) * (e - a) * W, k + 0.02 + (1 - v) * 0.96] });
      } else band(inside, b * 2 + 0.08, b * 2 + 1.92, 3, [[r + 0.62, y + 0.86], [r + 0.34, y + 0.1]], skin(col, OWN.SEATS, 0.5, 0, -0.22), { shade, flat: (u, v) => [(1 - u) * 1.84 * W, k + 0.02 + (1 - v) * 0.96] });
    }
  });
  for (let b = 0; b < N / 2; b++) {
    rows.forEach(([r, y, , h, shade], k) => {
      if (k !== 0 && k !== 9) {
        const p = P(b * 2, r - 0.2, 0); mid.at(p[0], y - h, p[2], Math.atan2(x - p[0], z - p[2])).box(-0.56, 0, -0.2, 0.56, h / 2, 0.2, cloth(0xb5b2a6, 'PLASTER', 0.9, 0, -0.15), 'yz', shade);
      }
    });
    const m = P(b * 2 + 1, -1.05, 0); const f = mid.at(m[0], 0, m[2], Math.atan2(x - m[0], z - m[2])); f.box(-1.35, 11.4, -2.6, 1.35, 14.3, 0.05, CONCRETE, 'yzZ', 0.8);
    f.flat([[-1.35, 11.4, 0.05], [-1.05, 11.4, 0.05], [-1.05, 14, 0.05], [-1.35, 14.3, 0.05]], CONCRETE);
    f.flat([[1.05, 11.4, 0.05], [1.35, 11.4, 0.05], [1.35, 14.3, 0.05], [1.05, 14, 0.05]], CONCRETE); f.flat([[-1.05, 14, 0.05], [1.05, 14, 0.05], [1.35, 14.3, 0.05], [-1.35, 14.3, 0.05]], CONCRETE);
    f.flat([[-1.05, 11.4, 0], [1.05, 11.4, 0], [1.05, 14, 0], [-1.05, 14, 0]], skin(0x3a3b38, CLOTH.PLASTER, 0.9, 0, -0.9), [1, 1, 0.5, 0.5]);
  }
  // Between the tiers the boxes of the board and its guests, over them a light band that says who paid for it all.
  band(inside, 0, N, N, [[0.9, low[1]], [low[0] + low[2], low[1]]], STEP, { shade: 0.5 }); band(inside, 0, N, N, [[0.9, 9], [0.9, low[1]]], skin(0xffdca8, OWN.PANE, 0.08, 0, -0.55), { shade: 0.6 });
  for (let k = 0; k < N * 2; k++) { const p = P(k / 2, 0.86, 0); mid.beam([p[0], low[1], p[2]], [p[0], 9, p[2]], 0.12, 0.12, WHITE, { cap: false, shade: 0.6 }); }
  band(inside, 0, N, N, [[-4.62, 8.95], [0.9, 9]], cloth(0xc9c7be, 'PLASTER', 0.8, 0, -0.3), { shade: 0.45 }); band(inside, 0, N, N, [[-4.3, 10.75], [-4.62, 10.75]], WHITE);
  for (let k = 0; k < N; k++) {
    const [t, paper, ink] = BOARDS[k % 8]; const uv = yard.prints.text(t, { w: 512, h: 72, paper, ink, size: 0.72 });
    const on = (r, y0, y1, s) => band(inside, k, k + 1, 2, [[r, y1], [r, y0]], s, { flat: (u, v) => [mix(uv[1][0], uv[0][0], u), mix(uv[2][1], uv[0][1], v)] }); on(-4.62, 8.95, 10.75, print(0.35));
    on(-8.6, 0.14, 1.1, print(0.35)); band(inside, k, k + 1, 2, [[-8.5, 1.1], [-8.6, 1.1]], DARK); band(inside, k, k + 1, 2, [[-8.5, 0.14], [-8.5, 1.1]], DARK, { shade: 0.6 });
  }
  band(inside, 0, N, N, [[9.3, high[1]], [high[0] + high[2], high[1]]], STEP, { shade: 0.6 }); band(inside, 0, N, N, [[9.3, 24.2], [9.3, high[1]]], cloth(0xc9ccc8, 'PLAIN', 0.5, 0, -0.18), { shade: 0.6 });

  // Roof: white trusses over a stretched skin, with the lights along its inner edge.
  const A = [9.6, 24.9, 27.9]; const B = [-6.6, 27.3, 28.1];
  for (let k = 0; k < N; k++) {
    const Q = (e, up) => P(k, mix(A[0], B[0], e), mix(up ? A[2] : A[1], up ? B[2] : B[1], e)); const n = 6; big.beam(Q(0, 1), Q(1, 1), 0.22, 0.24, WHITE);
    big.beam(Q(0, 0), Q(1, 0), 0.22, 0.24, WHITE);
    for (let i = 0; i < n; i++) { mid.beam(Q(i / n, 0), Q(i / n, 1), 0.13, 0.13, WHITE, { cap: false }); mid.beam(Q(i / n, 1), Q((i + 1) / n, 0), 0.11, 0.11, WHITE, { cap: false }); }
    big.beam(P(k, 11.7, RIM - 0.3), Q(0, 1), 0.2, 0.2, WHITE);
    for (const e of [0.34, 0.68]) { const a = P(k + 1, mix(A[0], B[0], e), mix(A[2], B[2], e)); mid.beam(Q(e, 1), a, 0.12, 0.12, WHITE, { cap: false }); }
  }
  const skinAt = (t, e) => P(t, mix(9.7, B[0], e), mix(A[1], B[1], e) - 0.16 - 0.55 * sin((t - floor(t)) * PI) * sin(e * PI * 0.9 + 0.2));
  for (let k = 0; k < N; k++) {
    sheet.sheet(4, 5, (u, v) => skinAt(k + 0.002 + (1 - u) * 0.996, v * 0.62), cloth(0xa3a9aa, 'PLAIN', 0.5, 0, -0.2), { shade: 0.95 });
    at({ kind: 'glass' }).sheet(2, 2, (u, v) => skinAt(k + (1 - u), 0.62 + v * 0.38), skin(0xa9bcc4, CLOTH.PLAIN, 0.2, 0.2));
  }
  const edge = Array.from({ length: N * 2 }, (_, i) => P(i / 2, B[0] - 0.25, 27.7)); big.tube(edge, 0.26, WHITE, 6, true);
  for (let k = 0; k < N * 2; k++) {
    const p = P(k / 2 + 0.25, B[0] - 0.5, 27.05); const f = mid.at(p[0], p[1], p[2], Math.atan2(x - p[0], z - p[2]), 0.75); f.box(-0.55, -0.3, -0.12, 0.55, 0.3, 0.1, DARK, 'Z');
    f.flat([[-0.5, -0.25, 0.1], [0.5, -0.25, 0.1], [0.5, 0.25, 0.1], [-0.5, 0.25, 0.1]], LAMP); if (k % 2) yard.lamp(p, 2.2, 0xdfeaff, 0, 1.5);
  }
  for (let k = 1; k < N; k += 2) {
    const p = P(k, 11.2, RIM); mid.pipe(p, [p[0], RIM + 5, p[2]], 0.05, WHITE, 5); const col = k % 4 === 1 ? BLUE : YELLOW; const yaw = 0.7;
    const f = at({ kind: 'sheet', near: 800 }).at(p[0], RIM + 3.4, p[2], yaw); f.sheet(6, 1, (u, v) => [u * 2.4, v * 1.5 - u * 0.25, 0.22 * sin(u * 5 + k) * u], cloth(col, 'PLAIN', 0.8));
  }

  // Pitch, goals, benches and the screen.
  inside.flat(Array.from({ length: N }, (_, i) => P(N - i, -7.55, 0.15)), skin(0x35502a, OWN.GRASS, 0.95, 0, -0.75), 0.9, Array.from({ length: N }, (_, i) => { const p = P(N - i, -7.55, 0); return [p[0] - x, p[2] - z]; }));
  for (const s of [-1, 1]) {
    const g = mid.at(x + s * 41, 0.15, z, (s * PI) / 2);
    for (const e of [-3.4, 3.4]) { g.pipe([e, 0, 0], [e, 2.4, 0], 0.06, WHITE, 6); g.pipe([e, 2.4, 0], [e, 2.2, 0.9], 0.03, WHITE, 4); g.pipe([e, 2.2, 0.9], [e, 0, 1.9], 0.03, WHITE, 4); }
    g.pipe([-3.46, 2.4, 0], [3.46, 2.4, 0], 0.06, WHITE, 6); const W3 = (a, b, y) => g.world(a, y, b); const net = skin(0xe4e6e2, CLOTH.PLAIN, 0.7);
    c.iron.sheet(...W3(-3.4, 1.4, 0), ...W3(3.4, 1.4, 0), 2.2, net, 4); for (const e of [-3.4, 3.4]) c.iron.sheet(...W3(e, 0, 0), ...W3(e, 1.4, 0), 2.2, net, 4);
    const d = mid.at(x + s * 14, 0.15, z - rz + 13.6); d.box(-4, 0, -0.9, 4, 0.12, 0.9, STEP, 'y'); d.box(-4, 0.5, -0.6, 4, 0.95, -0.1, CLUB, ''); for (const e of [-3.4, 0, 3.4]) d.box(e - 0.05, 0.12, -0.45, e + 0.05, 0.5, -0.25, DARK, 'y');
    at({ kind: 'glass', near: 300 }).at(x + s * 14, 0.15, z - rz + 13.6).sheet(1, 5, (u, v) => {
      const a = v * 1.9; return [mix(4, -4, u), 0.1 + sin(a) * 2, -1 + (1 - cos(a)) * 0.95];
    }, skin(0xa9bcc4, CLOTH.PLAIN, 0.15, 0.15));
  }
  {
    const f = big.at(x - rx + 7.4, 21.4, z, PI / 2); f.box(-6.4, -0.3, -0.5, 6.4, 5.6, 0, DARK, 'Z');
    const uv = yard.prints.cell('score', 640, 288, (p, w, h) => {
      p.fillStyle = '#07142e'; p.fillRect(0, 0, w, h); p.textAlign = 'center'; p.textBaseline = 'middle'; const F = (q) => `700 ${q}px "Bahnschrift", "Arial Narrow", Arial, sans-serif`;
      p.fillStyle = '#ffffff'; p.font = F(56); p.fillText('DE TEIL', 160, 60); p.fillText('KRAKEN 04', 480, 60); p.fillStyle = '#ffd23c'; p.font = F(130); p.fillText('2', 160, 155);
      p.fillText('1', 480, 155); p.fillStyle = '#7fd0ff'; p.font = F(44); p.fillText('67:12', 320, 140); p.fillStyle = '#ffffff'; p.font = F(30);
      p.fillText('BAL IN HET WATER  -  EVEN GEDULD', 320, 254);
    });
    f.flat([[-6.2, -0.1, 0.01], [6.2, -0.1, 0.01], [6.2, 5.4, 0.01], [-6.2, 5.4, 0.01]], print(1), 1, uv); for (const e of [-4, 4]) f.beam([e, 5.5, -0.3], [e, 6.4, -1.4], 0.2, 0.2, WHITE);
  }
  tap(yard, big, P, bayYaw, x, z, rx);
}
const bend = (a, b, c, t) => [0, 1].map((i) => a[i] * (1 - t) * (1 - t) + b[i] * 2 * t * (1 - t) + c[i] * t * t);
const bayYaw = (P, t) => { const a = P(t + 0.1, 0, 0); const b = P(t - 0.1, 0, 0); return Math.atan2(-(b[2] - a[2]), b[0] - a[0]); };

// Three turnstiles as high as a man, under one roof: a drum of bars in a cage. n: seen from nearby only.
function turnstiles(n, g, f, W) {
  for (const i of [-1, 0, 1]) {
    const x = i * 2.3; for (const e of [-0.95, 0.95]) for (const z of [-1.5, -0.25]) g.beam([x + e, 0.12, z], [x + e, 2.5, z], 0.09, 0.09, STEEL, { cap: false });
    g.box(x - 1.05, 2.5, -1.65, x + 1.05, 2.72, -0.12, CLUB, ''); g.box(x + 0.2, 2.55, -0.12, x + 0.4, 2.67, -0.1, skin(i ? 0x4dff8a : 0xff4a3a, CLOTH.PLAIN, 0.4, 0, 1.4), 'z');
    n.pipe([x + 0.1, 0.12, -0.85], [x + 0.1, 2.5, -0.85], 0.055, STEEL, 6);
    for (let y = 0.35; y < 2.4; y += 0.24) {
      for (let a = 0; a < 3; a++) {
        const t = a * (TAU / 3) + 0.5 + i; n.pipe([x + 0.1, y, -0.85], [x + 0.1 + sin(t) * 0.68, y, -0.85 + cos(t) * 0.58], 0.022, STEEL, 3, 0.012);
      }
      n.pipe([x - 0.95, y, -1.45], [x - 0.6, y, -0.85], 0.02, STEEL, 3); n.pipe([x - 0.6, y, -0.85], [x - 0.95, y, -0.3], 0.02, STEEL, 3);
    }
    n.box(x + 0.72, 0.9, -0.34, x + 0.92, 1.35, -0.14, coat(YELLOW, 0.05), 'z');
  }
  for (const e of [-1, 1]) for (let q = 3.4; q < W / 2 - 0.36; q += 0.14) n.beam([e * q, 0.12, -0.3], [e * q, 2.6, -0.3], 0.03, 0.03, STEEL, { cap: false });
}

// A lion's paw on a ball, as cast for baths of the better kind. z runs outwards from the gates.
function claw(f) {
  // The leg: height, distance out, half width and half depth, from the bath down to the knuckles.
  const L = [[11.8, 2.35, 1.5, 0.1], [10.6, 2.2, 2.5, 0.42], [9.2, 1.95, 2.85, 0.75], [7.8, 1.5, 2.6, 1.05], [6.4, 0.75, 2.05, 1.2], [5, -0.2, 1.55, 1.15], [3.9, -0.95, 1.3, 1.05], [3.1, -1.3, 1.45, 1.1], [2.4, -1.35, 1.75, 1.2], [1.8, -1.5, 1.6, 1.05], [1.4, -1.7, 1.2, 0.7]];
  const ring = (e) => {
    const q = min(e * (L.length - 1), L.length - 1.001); const i = floor(q); const t = q - i;
    return L[i].map((v, k) => {
      const p0 = L[max(0, i - 1)][k]; const p2 = L[i + 1][k]; const p3 = L[min(L.length - 1, i + 2)][k];
      return 0.5 * (2 * v + (p2 - p0) * t + (2 * p0 - 5 * v + 4 * p2 - p3) * t * t + (3 * v - p0 - 3 * p2 + p3) * t * t * t);
    });
  };
  const leg = (u, v) => {
    const [y, z, w, d] = ring(1 - v); const a = u * TAU; const fur = 1 + (0.035 * cos(a * 10) + 0.03 * cos(a * 5 + v * 6)) * min(1, v * 3); const q = abs(sin(a)) ** 0.85 * Math.sign(sin(a));
    const up = 1.5 * (1 - q * q) * max(0, v * 5 - 4) ** 2; return [q * w * fur, y + up, z + cos(a) * d * fur + up * 0.14]; // it ends in an arch against the bath, with a rolled edge
  };
  f.sheet(30, 24, leg, GOLD, { ringU: true, shade: (u, v) => 0.7 + 0.3 * min(1, v * 1.6) });
  f.tube(Array.from({ length: 17 }, (_, i) => leg(((i / 16 - 0.5) * 0.5 + 1) % 1, 1)), (t) => 0.02 + 0.13 * sqrt(sin(t * PI)), GOLD, 7);
  f.ball(0, 0.98, -1.4, 0.95, CHROME, 18);
  for (const s of [-1, -0.34, 0.34, 1]) {
    const T = (e, r) => [sin(s) * (1.35 + 0.25 * cos(e)) * r, 0.98 + sin(e) * r * 1.3, -1.4 + cos(s) * cos(e) * r * 1.02];
    f.tube([1.45, 1.15, 0.85, 0.5, 0.12, -0.2].map((e) => T(e, 1)), (e) => 0.36 + 0.2 * sin(e * PI * 0.9) ** 2 - 0.1 * e, GOLD, 12);
    f.tube([T(-0.1, 1.06), T(-0.4, 1.12), T(-0.72, 1.02)], (e) => 0.23 * (1 - e * 0.9), CLAW, 8);
  }
  // Three leaves grow from a ring round it, each with its lobes pulled tight round a rib and its tip rolled over.
  f.tube(Array.from({ length: 21 }, (_, i) => leg((i / 20 + 0.5) % 1, 0.535)), 0.22, GOLD, 8);
  const front = (x, y) => { let a = 0; let b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (ring(m)[0] > y) a = m; else b = m; } const [, z, w, d] = ring(a); return z + d * sqrt(max(0, 1 - abs(x / w) ** 2.35)); };
  for (const [s, h, w, n] of [[-1, 9.7, 0.8, 0.02], [1, 9.7, 0.8, 0.02], [0, 11.2, 1.1, 0.16]]) {
    const leaf = (u, v) => {
      const e = (u - 0.5) * 2; const lobe = abs(sin(v * 4 * PI)); const half = w * sin(mix(0.1, 0.86, v) * PI) ** 0.7 * (1 - 0.3 * (1 - lobe) ** 2);
      const x = s * mix(0.3, 1.6, v ** 0.8) + e * half; const free = min(1, v * 4); const y = mix(5.5, h, v) - e * e * 0.6 * (1 - v * v) * free; return [x, y, front(x, y) + 0.03 + (n + (1 - e * e) * 0.2 + abs(e) * lobe * 0.08) * free];
    };
    f.sheet(8, 24, leaf, GOLD, { shade: (u, v) => 0.75 + 0.25 * v - 0.3 * abs(u - 0.5) * (1 - abs(sin(v * 4 * PI))) ** 2 });
    f.tube(Array.from({ length: 10 }, (_, i) => { const p = leaf(0.5, i / 9); return [p[0], p[1], p[2] + 0.02]; }), (e) => 0.11 * (1 - e * 0.6), GOLD, 6);
    const tip = (u, v) => { const e = (u - 0.5) * 2; const t = 1 - v; const [x, y, z] = leaf(0.5, 1); return [x + e * w * (t < 0.3 ? 0.4 + t * 0.5 : 0.55 * sqrt(1 - ((t - 0.3) / 0.7) ** 2)), y + 0.12 - t ** 1.4 * w, z + 0.04 + 0.4 * sin(t * 1.8) - e * e * 0.14 * t]; };
    f.sheet(8, 6, tip, GOLD, { shade: (u, v) => 0.85 + 0.15 * v });
  }
}

// The mixer tap at the east end, hot and cold. It drips.
function tap(yard, big, P, yaw, x, z, rx) {
  const o = P(0, 10.85, RIM - 0.25); const f = big.at(o[0], o[1], o[2], -PI / 2); // +z points at the pitch
  const base = [[2.5, 0], [2.5, 0.25], [2.1, 0.55], [1.75, 0.8], [1.6, 1.6], [1.75, 1.85], [1.75, 2.05], [1.35, 2.4], [1.25, 5.2], [1.42, 5.35], [1.42, 5.75], [1.25, 5.9], [1.2, 7.6]];
  f.lathe(base, 32, CHROME); const G = [[0, 7.4, 0], [0, 9, 0]]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * (PI / 2); G.push([0, 9 + sin(a) * 4.6, (1 - cos(a)) * 4.6]); }
  for (const q of [8, 12, 15.5]) G.push([0, 13.6 + (q - 4.6) * 0.03, q]); for (let i = 1; i <= 7; i++) { const a = (i / 7) * (PI / 2); G.push([0, 13.93 - (1 - cos(a)) * 3.2, 15.5 + sin(a) * 3.2]); }
  G.push([0, 9.6, 18.7]); f.tube(G, (e) => 1.16 - 0.2 * e, CHROME, 22);
  const end = f.at(0, 8.2, 18.7); end.lathe([[0.75, 0.02], [1.08, 0], [1.12, 0.2], [1.12, 1], [0.98, 1.4], [0.96, 1.7]], 28, CHROME); end.lathe([[0.001, 0.1], [0.85, 0.1]], 24, DARK);
  const cap = (g, word, col) => {
    const uv = yard.prints.cell(`tap ${word}`, 128, 128, (p) => {
      p.fillStyle = '#f2f1ea'; p.fillRect(0, 0, 128, 128); p.strokeStyle = col; p.lineWidth = 9; p.beginPath(); p.arc(64, 64, 50, 0, TAU); p.stroke(); p.fillStyle = col;
      p.font = '700 70px Georgia, serif'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText(word, 64, 68);
    });
    const n = 20;
    g.flat(circle(0, 0, 0.82, n).map(([a, b]) => [a, 0.02, -b]), print(-0.4, 0.2), 1, circle(0, 0, 1, n).map(([a, b]) => [mix(uv[0][0], uv[1][0], 0.5 + a * 0.47), mix(uv[0][1], uv[2][1], 0.5 + b * 0.47)]));
  };
  for (const s of [-1, 1]) {
    const p = P(s * 1.08, 10.85, RIM - 0.25); const h = big.at(p[0], p[1], p[2], yaw(P, s * 1.08) + PI);
    h.lathe([[1.7, 0], [1.7, 0.22], [1.4, 0.5], [1.1, 0.7], [0.95, 1.6], [1.08, 1.75], [1.08, 2], [0.72, 2.25], [0.62, 3.2]], 26, CHROME);
    h.lathe([[0.62, 3.1], [1, 3.3], [1.12, 3.75], [1.05, 4.25], [0.92, 4.4], [0.88, 4.42]], 24, CHROME);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.4 * s; const d = [sin(a), cos(a)];
      h.tube([[d[0] * 0.8, 3.8, d[1] * 0.8], [d[0] * 1.6, 3.82, d[1] * 1.6], [d[0] * 2.3, 3.9, d[1] * 2.3]], (e) => 0.3 + 0.16 * e * e, CHROME, 12);
      h.ball(d[0] * 2.42, 3.92, d[1] * 2.42, 0.5, CHROME, 14);
    }
    cap(h.at(0, 4.42, 0), s < 0 ? 'W' : 'K', s < 0 ? '#c22b22' : '#1d4a96');
  }
  const lip = end.world(0, 0, 0);
  yard.then((m) => {
    const p = new Craft(); p.lathe([[0.001, -0.42], [0.26, -0.3], [0.4, -0.05], [0.36, 0.2], [0.2, 0.55], [0.06, 0.95], [0.001, 1.15]], 14, skin(0xa8d4e8, CLOTH.PLAIN, 0.05, 0.3, 0.1));
    const d = new THREE.Mesh(p.heap.geometry(), m.solid); d.position.set(...lip); d.matrixAutoUpdate = false; d.updateMatrix(); d.frustumCulled = false; d.layers.set(1); d.userData.near = 420;
    d.onBeforeRender = (...a) => {
      m.pass(...a); const t = (m.uniforms.uTime.value % 6) - 1.6; const s = min(1, max(0.01, (t + 1.6) / 1.5)); const y = t < 0 ? -0.35 * s : -4.9 * t * t - 0.35; const lost = lip[1] + y < 0.2;
      d.matrixWorld.makeScale(lost ? 0 : s, lost ? 0 : s, lost ? 0 : s).setPosition(lip[0], lip[1] + y, lip[2]);
    };
    return d;
  });
}

// A mast for the four corners of the car park, with its lamps turned to the pitch.
export function floodlight(yard, l, to) {
  const { x, z } = l; const yaw = Math.atan2(to.x - x, to.z - z); const at = (o) => yard.pile(x, z, { cell: 200, key: 'mast', ...o }).at(x, 0, z, yaw); const big = at();
  const fine = at({ near: 340 }); const close = at({ near: 60 }); const GREY = cloth(0x8d9599, 'PLAIN', 0.5, 0.55); const H = 33;
  big.lathe([[0.74, 0], [0.74, 0.5], [0.7, 0.56], [0.6, 0.6]], 12, CONCRETE); big.lathe([[0.56, 0.5], [0.5, 8], [0.4, 20], [0.3, H + 3.4]], 14, GREY);
  fine.lathe([[0.62, 0.58], [0.62, 0.66]], 14, GREY); for (const y of [11.5, 22.5]) fine.lathe([[mix(0.56, 0.3, y / 36) + 0.03, y - 0.25], [mix(0.56, 0.3, y / 36) + 0.03, y + 0.25]], 14, STEEL);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; close.pipe([sin(a) * 0.62, 0.6, cos(a) * 0.62], [sin(a) * 0.62, 0.76, cos(a) * 0.62], 0.03, STEEL, 6); }
  close.box(-0.2, 0.9, 0.42, 0.2, 2, 0.56, DARK, 'z');
  const uv = yard.prints.cell('volt', 96, 96, (p) => {
    p.fillStyle = '#f0bd2a'; p.beginPath(); p.moveTo(48, 6); p.lineTo(92, 86); p.lineTo(4, 86); p.fill(); p.fillStyle = '#16191b'; p.beginPath(); p.moveTo(54, 26); p.lineTo(34, 58); p.lineTo(47, 58);
    p.lineTo(42, 80); p.lineTo(62, 48); p.lineTo(49, 48); p.fill();
  });
  close.flat([[-0.12, 1.4, 0.565], [0.12, 1.4, 0.565], [0.12, 1.64, 0.565], [-0.12, 1.64, 0.565]], print(0), 1, uv);
  fine.ladder([0, 2.4, -0.62], [0, H - 1, -0.42], [1, 0, 0], GREY, { w: 0.4, step: 0.35, hoops: 1.6, out: [0, 0, -1] });
  // Head: a frame with four rows of six lamps, a gangway and a rail.
  const h = big.at(0, H + 1.3, 0.25, 0, 0.42); const g = fine.at(0, H + 1.3, 0.25, 0, 0.42); for (const y of [-2.1, 2.1]) h.beam([-3.4, y, 0], [3.4, y, 0], 0.16, 0.16, GREY);
  for (const e of [-3.4, -1.1, 1.1, 3.4]) h.beam([e, -2.1, 0], [e, 2.1, 0], 0.13, 0.13, GREY, { cap: false });
  for (let r = 0; r < 4; r++) {
    const y = -1.6 + r * 1.07; g.beam([-3.4, y, 0.05], [3.4, y, 0.05], 0.08, 0.08, GREY, { cap: false });
    for (let i = 0; i < 6; i++) {
      const q = h.at(-2.85 + i * 1.14, y, 0.1); q.at(0, 0, 0, 0, PI / 2).lathe([[0.2, -0.3], [0.42, 0], [0.44, 0.14], [0.4, 0.14]], 10, DARK);
      q.flat(circle(0, 0, 0.41, 10).map(([a, b]) => [a, b, 0.12]), LAMP); if ((i + r) % 2) yard.lamp(q.world(0, 0, 0.3), 3, 0xe4edff, 0, 0.6);
    }
  }
  fine.box(-3.4, H - 1.25, -1, 3.4, H - 1.17, -0.1, cloth(0x7b8386, 'STEEL', 0.6, 0.6), '');
  fine.railing([[-3.4, H - 1.17, -0.1], [-3.4, H - 1.17, -1], [3.4, H - 1.17, -1], [3.4, H - 1.17, -0.1]], 1.1, GREY, { every: 1.7 });
  big.beam([-2.4, H - 1.2, -0.5], [0, H - 3.4, 0], 0.12, 0.12, GREY); big.beam([2.4, H - 1.2, -0.5], [0, H - 3.4, 0], 0.12, 0.12, GREY); yard.lamp([x, H + 4.2, z], 2.2, 0xff2a16, 1.2, 2);
}
