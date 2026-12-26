// The market hall De Oogst: a hill of flats with green terraces, bent into an arch over the market. Its vault is painted from side to side.
import { circle, mix, rect } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { FLUSH, GLASS, shopOf, shopfront } from './shopfronts.js';
import { harvest } from './mural.js';
import { makeRng } from '../core/util.js';

const { PI, cos, sin, abs, max, hypot } = Math;
const STONE = cloth(0xa79c89, 'STONE', 0.85); const TRIM = cloth(0xc4bba9, 'PLASTER', 0.75); const SOFFIT = cloth(0x8f8676, 'WOOD', 0.7); const ROOF = cloth(0x5d5a54, 'GRAVEL', 0.95);
const SOIL = cloth(0x33431f, 'FELT', 0.95); const DARK = coat(0x23272a, 0, 0.45); const STEEL = coat(0xb9bec0, 0, 0.35); const CABLE = cloth(0x8d9294, 'PLAIN', 0.35, 0.8);
const PANES = skin(0x9fb2b4, CLOTH.PLAIN, 0.04, 0.05); const RAIL = skin(0x55686a, CLOTH.PLAIN, 0.08, 0.1); const TROUGH = cloth(0x8c8579, 'CONCRETE', 0.85);
const BULB = skin(0xffdba8, CLOTH.PLAIN, 0.5, 0, 1.5);
// Half widths of the arch outside and inside at height y.
const OUT = (y) => 28 * max(0, 1 - (y / 35) ** 2.6) ** (1 / 1.9); const IN = (y) => 20.4 * max(0, 1 - (y / 26.6) ** 2.3) ** (1 / 2.1); const SHOP = 4.6; const H = 3.2; const FLOORS = 9;
const STALLS = [['KAAS', '#f2c230', '#4a2a08'], ['VIS', '#1f5f8a', '#ffffff'], ['BROOD', '#8a4a1c', '#ffe9c0'], ['FRUIT', '#d8402c', '#fff4d8'], ['BLOEMEN', '#c23a7a', '#ffffff'], ['NOTEN', '#5a3a1c', '#f2d9a0'], ['OLIJVEN', '#5f7a24', '#fff8d8'], ['STROOPWAFELS', '#e08a1c', '#3a1a04'], ['GROENTE', '#2f7a3a', '#ffffff'], ['HARING', '#e8e4d8', '#b02020']];
// The shops on the west and on the east side. What hangs behind their windows follows from the name (shopOf).
const NAMES = [['De Kaaskoning', 'Bakkerij Korst', 'Koffie Boven', 'Boek & Bol', 'Bami Express', 'Plantenbak', 'Slager Worst', 'Snoep van Toen', 'Paraplu Piet'], ['Haring Harry', 'Bloem & Blad', 'De Tostibar', 'Drogist Druppel', 'Kaas uit het Vuistje', 'Supermarkt Jet', 'Vis van Vandaag', 'De Knipperij', 'IJzerwaren Ida']];

export function market(yard, l) {
  const { x: X, z: Z, d } = l; const D = d / 2; const rng = makeRng(811); const pile = (o) => yard.pile(X, Z, { cell: 400, key: 'markt', ...o }).at(X, 0, Z); const big = pile().lit(0.2);
  const fine = pile({ near: 140 }); const far = pile({ near: 800, shadow: true, mirror: true }).lit(0.2); const c = yard.front(X, Z);
  const levels = Array.from({ length: FLOORS + 1 }, (_, j) => (j ? SHOP + (j - 1) * H : 0)); const wide = levels.map((y, j) => (j ? OUT(y + H) : 28));
  yard.mural = harvest(); const base = { ...LOOK, cloth: CLOTH.STONE, color: 0xb3a893, frame: 0x26292b, trim: 0x3a3d3e, lintel: 0, sill: false, room: 1, transom: 0, wood: 0.055, bar: 0.035, up: 1, above: 1 };
  const loggia = { ...base, w: 2.9, h: 2.5, lift: -0.12, deep: 0.95, across: 3, shelter: 0.35, seed: 41 }; const window_ = { ...base, w: 1.7, h: 2.1, lift: 0.05, deep: 0.3, across: 2, seed: 43 };
  const wall = { ...base, w: 3.05, h: 2.55, lift: -0.1, deep: 0.22, across: 3, shelter: 0.2, seed: 47 };

  for (const s of [-1, 1]) {
    const iron = yard.railings((p) => s * (p.x - X) > 12 || abs(p.z - Z) > D + 6); // not for those inside
    const side = (w, y, h) => new Face({ ...c, iron }, [X + s * w, Z - s * D], [X + s * w, Z + s * D], y, h); const n = 16; const bay = d / n; const edge = far.at(0, 0, 0, (s * PI) / 2); // edge: x runs to the right along this side, z outwards
    for (let j = 1; j <= FLOORS; j++) {
      const w = wide[j]; const y = levels[j]; const f = side(w, y, H); const deep = wide[j - 1] - w; const terrace = deep > 1.35; let i = 0;
      // Lower floors have loggias, higher ones step back behind terraces.
      while (i < n) {
        const pick = terrace ? wall : (i + j * 2) % 5 < 2 ? loggia : window_; let k = i + 1; while (k < n && (terrace ? wall : (k + j * 2) % 5 < 2 ? loggia : window_) === pick) k++;
        f.patch(i * bay, 0, k * bay, H, pick, k - i, 1); if (pick === loggia) for (let q = i; q < k; q++) f.rail([q * bay + 0.38, 0.12, 0.02], [(q + 1) * bay - 0.38, 0.12, 0.02], 1.05, RAIL, 5);
        i = k;
      }
      big.box(s > 0 ? w - 0.3 : -wide[j - 1] - 0.12, y - 0.34, -D, s > 0 ? wide[j - 1] + 0.12 : -w + 0.3, y, D, TRIM, 'zZ', 1, TRIM);
      if (deep > 0.1) edge.box(-D, y - 0.36, w - 0.2, D, y - 0.34, wide[j - 1] + 0.1, SOFFIT, 'zxXYZ');
      const e = wide[j - 1] - 0.1; if (terrace) {
        edge.box(-D, y, e - 0.5, D, y + 0.55, e, TROUGH, 'yY'); edge.box(-D, y + 0.5, e - 0.45, D, y + 0.52, e - 0.05, SOIL, 'yxXzZ'); edge.box(-D, y, w, D, y + 0.03, e - 0.5, cloth(0x7b6a55, 'BOARDS', 0.8), 'yzZxX');
        for (let q = 0; q < n * 2; q++) if (rng.chance(0.86)) {
          const a = -D + (q / (n * 2)) * d + 0.05; const h = rng.range(0.45, 0.95); const P = edge.world(a, 0, e - 0.25); const Q = edge.world(a + bay / 2 - 0.1, 0, e - 0.25);
          iron.sheet(P[0], y + 0.42, P[2], Q[0], y + 0.42, Q[2], h, skin(rng.pick([0xc86a8a, 0xe0a030, 0x9a5ab0, 0xd8d4c0]), CLOTH.PLAIN, 0.9), 6);
        }
        for (let q = 1; q < n; q++) if (q % 2 === j % 2) {
          const a = -D + q * bay; edge.box(a - 0.06, y, w, a + 0.06, y + 1.9, w + deep * 0.62, STONE, 'yz');
          if (rng.chance(0.7) && deep > 1.8) seat(fine.at(0, 0, 0, (s * PI) / 2).at(a + 1.7, y + 0.03, w + deep * 0.42), rng);
        }
        for (let q = 0; q < n; q += 2) { const P = edge.world(-D + (q + 0.5) * bay, 0, w + 0.05); yard.lamp([P[0] + s * 0.1, y + 2.5, P[2]], 0.5, 0xffc080, 0, 0.7); }
      } else edge.box(-D, y, e - 0.16, D, y + 0.02, e, DARK, 'yzxX');
    }
    // Ground floor on the street side, with entrances to the flats.
    const g = side(28, 0, SHOP); g.patch(0, 0.5, d, SHOP - 0.34, { ...base, w: 2.9, h: 2.9, lift: -0.1, deep: 0.35, across: 2, room: 2, drape: 0, seed: 51 }, n, 1);
    edge.box(-D + 0.05, 0, 27.7, D - 0.05, 0.5, 28.06, cloth(0x6a675f, 'STONE', 0.8), 'yz');
    for (const q of [3, 8, 13]) {
      const u = -D + (q - 0.5) * bay; edge.box(u - 1.3, 0, 27.6, u + 1.3, 3.2, 28.08, DARK, 'yz');
      for (const k of [-1, 1]) edge.box(u + (k < 0 ? -1.14 : 0.06), 0.14, 28.06, u + (k < 0 ? -0.06 : 1.14), 2.6, 28.09, skin(0xffd9a8, OWN.PANE, 0.1, 0, -0.5), 'xXyYz');
      edge.box(u - 1.7, 3.05, 27.9, u + 1.7, 3.25, 29.2, TRIM, 'z'); const P = edge.world(u, 2.95, 28.6); yard.lamp(P, 0.7, 0xffc080, 0, 0.8);
    }
    // Shops along the passage, each with its name on the board over the windows and a terrace on the roof.
    const names = NAMES[s > 0 ? 1 : 0]; const uw = d / names.length; const inner = far.at(0, 0, 0, (-s * PI) / 2); const row = new Face(c, [X + s * 12, Z + s * D], [X + s * 12, Z - s * D], 0, SHOP);
    names.forEach((name, q) => {
      const shop = Object.assign(shopOf({ text: name }, rng), { says: null, awning: null, modern: q % 2 === 0 }); shopfront(row, q * uw, (q + 1) * uw, shop, { sign: false, height: SHOP - 0.1 });
      const uv = yard.prints.text(name, { w: 512, h: 80, paper: ['#1f3a34', '#55201f', '#27304a', '#5c4026', '#2b5254'][q % 5], ink: '#f4e6c4', font: 'italic 700 {h}px Georgia, serif', size: 0.62 }); const [x0, z1] = [(q + 0.5) * uw - D, FLUSH + 0.01 - 12];
      inner.flat([[x0 - 2.5, GLASS + 0.14, z1], [x0 + 2.5, GLASS + 0.14, z1], [x0 + 2.5, GLASS + 0.92, z1], [x0 - 2.5, GLASS + 0.92, z1]], print(0.25), 1, uv);
    });
    inner.box(0.04 - D, SHOP - 0.12, -20.6, D - 0.04, SHOP + 0.06, -11.35, TRIM, '', 1, cloth(0x7b6a55, 'BOARDS', 0.8));
    for (let q = 0; q < 14; q++) {
      const a = Face.stand(c, X, Z, 0, 1, 0); const z0 = -D + (q / 14) * d + 0.08; a.rail([s * 11.5, SHOP + 0.06, z0], [s * 11.5, SHOP + 0.06, z0 + d / 14 - 0.16], 1.05, RAIL, 5);
    }
    for (let q = 0; q < 11; q++) if (q % 3 !== 1) seat(fine.at(s * rng.range(13.4, 14.2), SHOP + 0.06, -D + 2.6 + q * 5.3, rng.range(0, 3)), rng, true);
    // Small windows of the flats look down on the market. By day you see the light of the street through some of them.
    for (let j = 1; j < 7; j++) for (let q = 0; q < 8; q++) {
      if ((j + q * 2) % 5 === 0) continue; const y = levels[j] + 1.7; const w = IN(y); const t = Math.atan2(IN(y - 0.5) - IN(y + 0.5), 1);
      const o = far.at(s * w, y, -D + 4.2 + q * 7.1, (-s * PI) / 2, t); o.box(-0.85, -0.75, 0, 0.85, 0.75, 0.14, DARK, 'z');
      o.flat([[-0.74, -0.64, 0.145], [0.74, -0.64, 0.145], [0.74, 0.64, 0.145], [-0.74, 0.64, 0.145]], [skin(0xffd9a0, OWN.PANE, 0.08, 0, 0.75), skin(0xc4d8e4, OWN.PANE, 0.08, 0, 0.3), skin(0xffcf94, OWN.PANE, 0.08, 0, 0.45), skin(0xd8dcd0, OWN.PANE, 0.08, 0, 0.16)][(j * 3 + q * 5) % 7 % 4]);
      o.box(-0.03, -0.64, 0.14, 0.03, 0.64, 0.17, DARK, 'z');
    }
    big.box(s > 0 ? 12.2 : -20.5, 0, -D + 0.1, s > 0 ? 20.5 : -12.2, SHOP - 0.1, D - 0.1, cloth(0x4a4844, 'PLAIN'), 'yYzZ');
  }
  // The roof of the arch and the lights in it.
  {
    const y = levels[FLOORS] + H; const w = wide[FLOORS]; big.box(-w - 0.12, y - 0.34, -D, w + 0.12, y + 0.25, D, TRIM, 'yzZ', 1, ROOF);
    for (let k = -3; k <= 3; k++) {
      far.box(-2.6, y + 0.2, k * 8 - 2.6, 2.6, y + 0.9, k * 8 + 2.6, DARK, 'yY'); far.box(-2.5, y + 0.86, k * 8 - 2.5, 2.5, y + 0.92, k * 8 + 2.5, skin(0xffd9a0, OWN.PANE, 0.08, 0, -0.5), 'xXyzZ');
    }
    for (const [x, z, h] of [[5.4, -20, 1.6], [-5.6, 6, 1.4], [5.5, 17, 1.8]]) {
      far.block(x, y + 0.2, z, 2.2, h, 3.4, cloth(0x9aa0a2, 'STEEL', 0.5, 0.3)); far.at(x, y + 0.2 + h, z).lathe([[0.55, 0], [0.55, 0.35], [0.4, 0.4], [0, 0.4]], 12, DARK);
    }
  }
  // The vault: points at equal steps along the curve, so that the painting is nowhere stretched.
  const curve = [];
  {
    const P = []; for (let i = 0; i <= 600; i++) { const a = (i / 600) * PI; const x = -Math.sign(cos(a)) * 20.4 * abs(cos(a)) ** (2 / 2.1); P.push([x, 26.6 * sin(a) ** (2 / 2.3)]); } const L = [0];
    for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    for (let k = 0, i = 0; k <= 72; k++) {
      const at = (k / 72) * L[600]; while (i < 599 && L[i + 1] < at) i++; const t = (at - L[i]) / (L[i + 1] - L[i]); curve.push([mix(P[i][0], P[i + 1][0], t), mix(P[i][1], P[i + 1][1], t)]);
    }
  }
  big.sheet(4, 72, (u, v) => { const [x, y] = curve[Math.round(v * 72)]; return [x, y, mix(D, -D, u)]; }, skin(0xffffff, OWN.MURAL, 0.55, 0, 0.34), { uv: (u, v) => [u, v], shade: (u, v) => 0.75 + 0.25 * sin(v * PI) });
  // End walls: stone between the stepped outside and the curve, with glass below the vault.
  for (const s of [-1, 1]) {
    const e = big.at(0, 0, 0, s > 0 ? 0 : PI); const g = fine.at(0, 0, 0, s > 0 ? 0 : PI); const m = far.at(0, 0, 0, s > 0 ? 0 : PI);
    const f = (x0, x1, y, h) => (s > 0 ? new Face(c, [X + x1, Z + D], [X + x0, Z + D], y, h) : new Face(c, [X - x1, Z - D], [X - x0, Z - D], y, h));
    for (const k of [-1, 1]) {
      const P = [[k * 12, 0], [k * 28, 0]]; for (let j = 1; j <= FLOORS; j++) P.push([k * wide[j - 1], levels[j]], [k * wide[j], levels[j]]); const top = levels[FLOORS] + H;
      P.push([k * wide[FLOORS], top], [0, top]); for (const [x, y] of curve) if (k * x > -0.01 && y > SHOP) P.push([k * abs(x), y]); const head = P.slice(0, 2 + FLOORS * 2 + 2);
      const low = P.slice(head.length).sort((a, b) => b[1] - a[1]); const all = [...head, ...low, [k * IN(SHOP), SHOP], [k * 12, SHOP]]; const holes = [];
      for (let j = 0; j <= 7; j++) {
        const y = levels[j]; const h = j ? H : SHOP; const x0 = j ? max(IN(y), 0) + 1.1 : 13; const x1 = wide[j] - 0.7; const n = Math.floor((x1 - x0) / (j ? 2.9 : 3.4)); if (n < 1) continue;
        const w = (x1 - x0) / n; const [a, b] = k > 0 ? [x0, x1] : [-x1, -x0];
        f(a, b, y + (j ? 0.1 : 0.5), h - (j ? 0.45 : 0.9)).patch(0, 0, b - a, h - (j ? 0.45 : 0.9), j ? { ...((j + (k > 0)) % 3 ? window_ : loggia), w: Math.min(w - 0.7, 2.5), lift: 0 } : { ...base, w: w - 0.5, h: 3, deep: 0.35, across: 2, room: 2, drape: 0 }, n, 1);
        holes.push(rect(a, y + (j ? 0.1 : 0.5), b, y + h - (j ? 0.35 : 0.4)));
      }
      e.plate(k > 0 ? all : all.reverse(), D, D, STONE, { holes, sides: false });
      for (let j = 1; j <= FLOORS; j++) m.box(Math.min(k * wide[j - 1], k * (IN(levels[j]) + 0.2)), levels[j] - 0.34, D - 0.1, max(k * wide[j - 1], k * (IN(levels[j]) + 0.2)), levels[j], D + 0.1, TRIM, 'z');
    }
    m.box(-wide[FLOORS] - 0.12, levels[FLOORS] + H - 0.34, D - 0.3, wide[FLOORS] + 0.12, levels[FLOORS] + H + 0.45, D + 0.1, TRIM, '');
    // A net of cables carries the panes; people walk in underneath.
    const Y0 = 6.4; const glass = yard.pile(X, Z, { cell: 400, kind: 'glass', key: 'markt', near: 800 }).at(X, 0, Z, s > 0 ? 0 : PI);
    const O = [[-IN(Y0), Y0], [IN(Y0), Y0], ...curve.filter((p) => p[1] > Y0).reverse()]; glass.plate(O, D - 0.9, D - 0.9, PANES, { sides: false });
    e.pipe([-IN(Y0) - 0.2, Y0, D - 0.9], [IN(Y0) + 0.2, Y0, D - 0.9], 0.16, STEEL, 10); const roof = (x) => { let y = Y0; for (let t = Y0; t < 26.6; t += 0.05) if (IN(t) > abs(x)) y = t; return y; };
    for (let i = -7; i <= 7; i++) { const x = i * 2.6; m.beam([x, Y0, D - 0.9], [x, roof(x), D - 0.9], 0.05, 0.05, CABLE, { cap: false }); }
    for (let y = Y0 + 2.6; y < 26; y += 2.6) m.beam([-IN(y), y, D - 0.9], [IN(y), y, D - 0.9], 0.05, 0.05, CABLE, { cap: false });
    for (let i = -7; i <= 7; i++) for (let y = Y0 + 2.6; y < roof(i * 2.6); y += 2.6) g.at(i * 2.6, y, D - 0.9, 0, PI / 2).lathe([[0.001, -0.07], [0.12, 0], [0.001, 0.07]], 7, STEEL);
    m.strip(curve.filter((p) => p[1] > SHOP), 0.5, D - 1.1, D + 0.14, TRIM);
    const uv = yard.prints.text('DE OOGST', { w: 640, h: 112, paper: '#16191b', ink: '#f6e7c2', font: '700 {h}px "Bahnschrift", "DIN Condensed", Arial, sans-serif' });
    m.box(-3.5, Y0 + 0.25, D - 0.82, 3.5, Y0 + 1.55, D - 0.6, coat(0x16191b, 0, 0.4), 'Z');
    m.flat([[-3.5, Y0 + 0.25, D - 0.6], [3.5, Y0 + 0.25, D - 0.6], [3.5, Y0 + 1.55, D - 0.6], [-3.5, Y0 + 1.55, D - 0.6]], print(-1.3), 1, uv);
  }
  // Lamps and names over the stalls, on two rails that hang from the vault.
  for (const s of [-1, 1]) {
    fine.pipe([s * 6.5, 6.9, -D + 3], [s * 6.5, 6.9, D - 3], 0.05, DARK, 6); fine.pipe([s * 6.5, 7.35, -D + 3], [s * 6.5, 7.35, D - 3], 0.03, DARK, 5);
    for (let z = -D + 3; z < D - 3; z += 1.3) fine.beam([s * 6.5, 6.9, z], [s * 6.5, 7.35, z + 0.65], 0.03, 0.03, DARK, { cap: false });
    for (let k = -2; k <= 2; k++) {
      fine.pipe([s * 6.5, 7.35, k * 10 + 4], [s * 7.5, 24.2, k * 10 + 4], 0.018, CABLE, 4); const [t, paper, ink] = STALLS[(k + 2) * 2 + (s > 0 ? 1 : 0)];
      const uv = yard.prints.text(t, { w: 384, h: 112, paper, ink, font: '700 {h}px Rockwell, Georgia, serif', extra: (p, w, h) => {
        p.strokeStyle = ink; p.lineWidth = 4; p.strokeRect(9, 9, w - 18, h - 18);
      } });
      const o = fine.at(s * 6.5, 4.4, k * 10); const S = print(0.5); o.box(-0.035, 0, -1.4, 0.035, 0.82, 1.4, DARK, 'xX');
      o.flat([[0.035, 0, 1.4], [0.035, 0, -1.4], [0.035, 0.82, -1.4], [0.035, 0.82, 1.4]], S, 1, uv);
      o.flat([[-0.035, 0, -1.4], [-0.035, 0, 1.4], [-0.035, 0.82, 1.4], [-0.035, 0.82, -1.4]], S, 1, uv); for (const z of [-1.2, 1.2]) o.pipe([0, 0.82, z], [0, 2.5, z], 0.012, CABLE, 4);
      for (const z of [-3.2, -1.2, 1.2, 3.2]) {
        fine.at(s * 6.5, 6.4, k * 10 + z).lathe([[0.17, 0], [0.12, 0.28], [0.04, 0.4], [0.02, 0.5]], 9, DARK);
        fine.at(s * 6.5, 6.41, k * 10 + z).flat(circle(0, 0, 0.15, 9).map(([a, b]) => [a, 0, b]), BULB); yard.lamp([X + s * 6.5, 6.36, Z + k * 10 + z], 0.5, 0xffc98a, 0, 0.6);
      }
    }
  }
  for (let k = -2; k <= 2; k++) for (const x of [-9.5, 0, 9.5]) {
    const y = x ? 11.5 : 14; const top = x ? 23.2 : 26.4; const o = far.at(x, y, k * 11);
    o.lathe([[0.95, 0], [1, 0.12], [0.8, 0.5], [0.25, 0.75], [0.12, 1.1]], 16, coat([0xd8a02c, 0xb8402c, 0x2f6a5a, 0xe8e0cc][(k + 2 + (x > 0) + (x ? 0 : 2)) % 4], 0, 0.35));
    o.flat(circle(0, 0, 0.92, 16).map(([a, b]) => [a, 0.05, b]), BULB); fine.pipe([x, y + 1, k * 11], [x, top, k * 11], 0.02, DARK, 4); yard.lamp([X + x, y - 0.1, Z + k * 11], 2.2, 0xffcf96, 0, 0.45);
  }
}

// A small table with chairs, now and then a parasol that is folded up for the rain.
function seat(f, rng, cafe = false) {
  const wood = cloth(rng.pick([0x8a6a44, 0x6d4f34, 0xb0a48c]), 'PLAIN', 0.6);
  f.lathe([[0.24, 0.02], [0.03, 0.06], [0.03, 0.73], [0.4, 0.73], [0.4, 0.76], [0, 0.76]], 9, cafe ? wood : DARK); const n = cafe ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const c = f.at(0, 0, 0, (i / n) * PI * 2 + rng.range(-0.3, 0.3)).at(0, 0, 0.72); c.box(-0.2, 0.42, -0.2, 0.2, 0.46, 0.2, wood); c.box(-0.2, 0.46, 0.17, 0.2, 0.9, 0.2, wood);
    for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) c.beam([a, 0, b], [a, 0.42, b], 0.03, 0.03, DARK, { cap: false });
  }
  if (rng.chance(0.4)) {
    f.pipe([0, 0.7, 0], [0, 2.5, 0], 0.022, cloth(0xb08a5a, 'PLAIN', 0.6), 5);
    f.lathe([[0.05, 1.05], [0.12, 1.15], [0.08, 2.1], [0.02, 2.45]], 8, cloth(rng.pick([0xc23b2e, 0xe8e0cc, 0x2f6a5a]), 'FELT', 0.9));
  }
}
