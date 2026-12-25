// Shops on the ground floor: painted fronts with big windows, a recessed door, a board for the name, awnings and things on the pavement.
import { BACK, BOTTOM, FRONT, LOOK, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { SHOP } from './interiors.js';
import { ink, words } from './adverts.js';
import { IRON, blank, bush, lantern, planter, stone, tint, wood } from './parts.js';
import { makeRng } from '../core/util.js';
import { side } from '../world/shape.js';

const { PLAIN, STRIPES: STRIPED } = CLOTH;
export const STOREY = 4.35; export const GLASS = 3.2; const BOARD = 4.3; export const DEPTH = 0.42; export const FLUSH = 0.2; const RISER = 0.5;
const TRADES = [[/bakker/i, 'bakery'], [/fiets/i, 'bikes'], [/caf|koffie|kroeg/i, 'cafe'], [/nacht|super|markt/i, 'grocer'], [/paraplu/i, 'umbrellas'], [/kapper|knip/i, 'barber'], [/haring|vis/i, 'fish'], [/slager|worst/i, 'butcher'], [/kaas/i, 'cheese'], [/bami|tosti|meeuw|koek|friet|snack/i, 'snacks'], [/wasser/i, 'laundry'], [/boek|plat/i, 'books'], [/plant|bloem/i, 'flowers'], [/drogist/i, 'chemist'], [/ijzer/i, 'hardware'], [/kansje|tweede/i, 'junk'], [/schoen|mode|jas/i, 'clothes'], [/snoep|speel/i, 'sweets'], [/stadswacht/i, 'public', 'police'], [/druppel/i, 'public', 'hospital'], [/centraal/i, 'public', 'station'], [/haven|kantoor/i, 'lobby', 'brain']];
const PAINT = [0x284a40, 0x30406a, 0x642825, 0x34393d, 0x664628, 0x2f5a5c, 0x4a5944, 0x74341f, 0xd8cfb8, 0x484458];
const BRASS = skin(0xa88a4a, PLAIN, 0.3, 0.9);
const AWNINGS = [[0xa03a2e, STRIPED], [0x2f5d46, STRIPED], [0x2c4a70, STRIPED], [0xb0802c, STRIPED], [0x6a2a34, PLAIN], [0x31504a, PLAIN], [0x5a6a72, PLAIN], [0x9a5230, PLAIN]];

// What kind of shop hangs behind a sign, what its boards say and how it is painted. Without a sign the seed decides.
export function shopOf(sign, rng) {
  const kinds = Object.keys(SHOP); const known = sign && TRADES.find(([re]) => re.test(sign.text)); const trade = known?.[1] ?? rng.pick(kinds.slice(0, -2)); const smart = trade === 'public' || trade === 'lobby';
  return { trade, says: known?.[2] ?? trade, room: 8 + SHOP[trade], paint: smart ? 0x363f47 : rng.pick(PAINT), awning: !smart && rng.chance(0.6) ? rng.pick(AWNINGS) : null, modern: smart || rng.chance(0.2), warm: trade === 'laundry' || smart ? 0xcfe4ff : trade === 'cafe' || trade === 'books' ? 0xffb060 : 0xffd9a0, rng };
}

function awning(f, p, q, [color, cloth]) {
  const o = f.c.big; const [y0, y1, w0, w1] = [2.6, 3.17, 1.42, 0.3]; const s = skin(color, cloth, 0.85); const lit = skin(tint(color, 0.8), cloth, 0.9, 0, 0.3); // daylight comes through the cloth, and after dark the shop lights it from below
  f.poly(o, [[p, y0, w0], [q, y0, w0], [q, y1, w1], [p, y1, w1]], s); f.poly(o, [[q, y0 - 0.01, w0], [p, y0 - 0.01, w0], [p, y1 - 0.01, w1], [q, y1 - 0.01, w1]], lit, 0.6); f.poly(o, [[p, y0 - 0.18, w0], [q, y0 - 0.18, w0], [q, y0, w0], [p, y0, w0]], s); f.poly(o, [[q, y0 - 0.18, w0 - 0.01], [p, y0 - 0.18, w0 - 0.01], [p, y0, w0 - 0.01], [q, y0, w0 - 0.01]], lit, 0.7);
  for (const u of [p + 0.02, q - 0.02]) { const end = [[u, y0, w0], [u, y1, w1], [u, y0, w1]]; f.poly(o, end, skin(color, PLAIN, 0.85)); f.poly(o, end.reverse(), skin(color, PLAIN, 0.85)); }
}

// A long front is a row of shops, a few bays each. How many bays it has: an odd number, so that the door under the name is between two columns.
export const bays = (w) => 2 * Math.round((w / 4.8 - 1) / 2) + 1;
// Which shop is at which corner, from where the walls begin: a shop goes round the corner, and all along a short wall.
function corners(b, next) {
  const n = b.poly.length; const cut = b.walls.map((w, i) => w === 'party' || w === 'back' || bays(side(b.poly[i], b.poly[(i + 1) % n]).len) > 3); const from = cut.indexOf(true); const out = Array(n).fill(b.kind);
  if (from >= 0) for (let k = 1, shop = null; k <= n; k++) { const i = (from + k) % n; out[i] = shop ??= next(); if (cut[i]) shop = null; }
  return cut[b.front] ? out : out.map((s) => (s === out[b.front] ? b.kind : s));
}
// Wall i of building b as a row of shops. The one with the name is in the middle of the front, and no trade is there twice or next door. columns: these stand between the bays; pier: what
// separates the shops where there are none; change: what all of them have in common. What is decided once for the building is kept in b.kind.
export function parade(f, i, b, { columns = false, pier, height = STOREY, change } = {}) {
  const { kind } = b; const main = i === b.front; const m = bays(f.len); const w = f.len / m; const whole = kind.trade === 'public' || kind.trade === 'lobby'; const rng = kind.row ??= makeRng(b.seed * 31 + 7); const seen = kind.seen ??= new Set([kind.trade]);
  const next = () => { for (;;) { const s = shopOf(null, rng); if (seen.size + kind.beside.length > 17 || !(seen.has(s.trade) || kind.beside.includes(s.trade))) { seen.add(s.trade); return s; } } }; const at = kind.corners ??= whole ? b.poly.map(() => kind) : corners(b, next);
  const put = (j, k, shop) => { const name = main && shop === kind; const door = shop === kind ? main : b.walls[i] !== 'back' && !shop.open; if (door) shop.open = true; shopfront(f, j * w, (j + k) * w, { ...shop, ...change }, { door, sign: name, outside: door, height, bay: columns ? w : 0 }); if (pier && j) f.box(f.c.big, j * w - 0.2, 0, 0, j * w + 0.2, height - 0.04, 0.34, pier, BACK | BOTTOM); };
  const split = (j, k, left, right) => { const n = Math.max(1, Math.round(k / 2.5)); for (let q = 0; q < n; q++) { const s = Math.round((q * k) / n); put(j + s, Math.round(((q + 1) * k) / n) - s, (!q && left) || (q === n - 1 && right) || next()); } };
  if (m < 5 || whole || b.walls[i] === 'back') { put(0, m, main ? kind : at[i]); return; } const [left, right] = [at[(i + 1) % at.length], at[i]]; const r = (m - 3) / 2;
  if (main) { split(0, r, left); put(r, 3, kind); split(r + 3, r, null, right); } else split(0, m, left, right);
}

// One front from u0 to u1. door: whether people go in here; outside: whether things stand on the pavement; bay: the distance between the columns in front of it.
export function shopfront(f, u0, u1, shop, { door = true, sign = true, outside = sign, height = STOREY, bay = 0 } = {}) {
  const { big, small } = f.c; const { rng, modern } = shop; const L = u1 - u0; const s = wood(shop.paint); const inset = wood(tint(shop.paint, shop.paint >> 16 > 160 ? 0.6 : 1.6)); const riser = modern ? 0.14 : RISER; const dw = door ? Math.min(1.7, L * 0.42) : 0;
  const n = bay ? Math.round(L / bay) : Math.max(1, Math.round((L - dw) / 3)); const at = !door ? -1 : bay ? (n >> 1) + 1 : L > 7 ? n >> 1 : rng.chance(0.5) ? 0 : n; const wide = Array(n).fill(bay || (L - dw) / n); if (bay && door) wide.splice(n >> 1, 1, (bay - dw) / 2, (bay - dw) / 2);
  const room = Math.min(25, L / Math.max(1, Math.round(L / 7.5)));
  const glass = (u, w, h, o) => ({ ...LOOK, w, h, lift: 0, lintel: 0, sill: false, deep: 0.1, across: Math.max(1, Math.round(w / 1.7)), up: 1, transom: modern ? 0 : 0.78, above: modern ? 1 : Math.max(2, Math.round(w / 0.55)), wood: 0.07, bar: 0.022, cloth: PLAIN, color: shop.paint, frame: shop.paint, trim: shop.paint, room: shop.room, shop: room, eaves: ((u - u0) % room) / 25.5, shelter: 0.25, drape: 0, seed: 7, ...o });
  let u = u0; let way = u1; const posts = [u0 + 0.13];
  for (let i = 0; i <= wide.length; i++) {
    if (i === at) {
      // The door stands back in a small porch.
      const back = 0.7; const g = f.shift(u + 0.1, 0.03, -back, dw - 0.2, GLASS - 0.03); g.patch(0, 0, g.len, g.h, glass(u + 0.1, g.len - 0.04, g.h - 0.04, { across: g.len > 1.3 ? 2 : 1, transom: 0.76, above: 1, wood: 0.08, deep: 0.04 }));
      for (const [x, dir] of [[u + 0.1, 1], [u + dw - 0.1, -1]]) { const t = f.turn(x, -back, 0, dir); t.patch(0, riser, t.len, GLASS, glass(u, t.len - 0.06, GLASS - riser - 0.06, { across: 1, transom: 0, deep: 0.03 })); t.box(big, 0, 0, 0, t.len, riser, 0.02, s, 63 - FRONT); }
      f.poly(big, [[u + 0.1, GLASS - 0.01, 0], [u + dw - 0.1, GLASS - 0.01, 0], [u + dw - 0.1, GLASS - 0.01, -back], [u + 0.1, GLASS - 0.01, -back]].reverse(), wood(0xd8d2c4), 0.6); f.poly(big, [[u + 0.1, 0.03, 0.04], [u + dw - 0.1, 0.03, 0.04], [u + dw - 0.1, 0.03, -back], [u + 0.1, 0.03, -back]], stone(0x5a5650), 0.7);
      f.box(big, u + dw / 2 - 0.12, GLASS - 0.09, -back * 0.6, u + dw / 2 + 0.12, GLASS - 0.02, -back * 0.3, skin(0xfff0d0, PLAIN, 0.4, 0, -3), TOP);
      g.box(small, 0.06, 0.02, 0, g.len - 0.06, 0.3, 0.02, s); for (const k of g.len > 1.3 ? [0.11, -0.11] : [g.len * 0.5 - 0.17]) { const x = g.len * 0.5 + k; g.box(small, x - 0.012, 0.85, 0.05, x + 0.012, 1.4, 0.075, BRASS, 0); for (const y of [0.9, 1.33]) g.box(small, x - 0.01, y, 0, x + 0.01, y + 0.02, 0.05, BRASS, BACK | FRONT); }
      if (modern) for (const x of [u, u + dw - 0.1]) f.box(big, x, 0, 0, x + 0.1, GLASS, 0.05, s, BACK | BOTTOM);
      way = u + dw / 2; u += dw; posts.push(u - dw + 0.02, u - 0.02);
    }
    if (i === wide.length) break; const ww = wide[i];
    f.patch(u, riser, u + ww, GLASS, glass(u, ww - 0.1, GLASS - riser - 0.04)); f.patch(u, 0, u + ww, riser, glass(u, ww - 0.04, riser - 0.12, { lift: -0.02, across: Math.max(1, Math.round(ww / 0.8)), transom: 1, apron: 1, deep: 0.02, wood: 0.05, bar: 0.05, shelter: 0 }), 1, 1, 0.08); f.box(big, u, riser - 0.05, 0, u + ww, riser + 0.02, 0.15, s, BACK);
    u += ww; if (i < wide.length - 1 && i + 1 !== at) posts.push(u);
  }
  posts.push(u1 - 0.13); f.patch(u0, GLASS, u1, height, blank(glass(u0, 0, 0)));
  if (!modern) for (const x of posts) { f.box(big, x - 0.11, 0, 0, x + 0.11, GLASS, 0.13, s, BACK | BOTTOM | TOP, 0.65, 0.9); f.box(big, x - 0.14, 0, 0, x + 0.14, 0.28, 0.17, s, BACK | BOTTOM, 0.6); f.box(small, x - 0.14, GLASS - 0.22, 0, x + 0.14, GLASS - 0.06, 0.17, s, BACK | TOP, 0.7); f.box(small, x - 0.05, 0.45, 0.13, x + 0.05, GLASS - 0.4, 0.135, inset, 63 - FRONT); }
  // The board that carries the name; named: how wide that is. Round the corner it has the colour of the woodwork. Where there is room it says what there is to buy.
  const e = sign ? DEPTH : FLUSH; f.box(big, u0, GLASS, 0, u1, BOARD, e, sign ? wood(0x101214) : s, BACK, 0.9); const beside = sign && shop.named; const free = beside ? (L - shop.named) / 2 - 0.6 : L;
  const post = modern ? 0 : 0.2; if (!beside || free > 2.4) for (const [a, z] of beside ? [[u0 + post, u0 + free], [u1 - free, u1 - post]] : [[u0 + post, u1 - post]]) words(f, shop.says, a, z, (GLASS + BOARD) / 2, e + 0.015, ink(sign ? 0x101214 : shop.paint));
  f.box(big, u0 - 0.03, BOARD, 0, u1 + 0.03, BOARD + 0.1, e + 0.12, s, BACK, 0.8); f.box(big, u0 - 0.02, GLASS - 0.07, 0, u1 + 0.02, GLASS + 0.02, e + 0.04, s, BACK, 0.7);
  if (!modern) for (const x of [u0, u1 - 0.2]) { f.box(big, x, GLASS - 0.1, 0, x + 0.2, BOARD, e + 0.07, s, BACK, 0.8); f.box(small, x + 0.05, GLASS + 0.1, e + 0.07, x + 0.15, BOARD - 0.12, e + 0.08, inset, 63 - FRONT); }
  f.box(big, u0 + 0.25, GLASS - 0.1, 0.12, u1 - 0.25, GLASS - 0.06, 0.2, skin(shop.warm, PLAIN, 0.4, 0, -2.4), BACK | TOP);
  if (shop.awning) awning(f, u0 + 0.12, u1 - 0.12, shop.awning);
  else if (!modern) for (let k = 0; k < Math.max(2, Math.round(L / 2.4)); k++) lamp(f, u0 + ((k + 0.5) / Math.max(2, Math.round(L / 2.4))) * L, BOARD + 0.32, e);
  if (outside) street(f, u0, u1, way, dw, shop, bay ? 1 : 0.6);
}
// A lamp on a bent arm that shines on the board.
function lamp(f, u, v, e) { const o = f.c.small; f.c.glow.halo(f, u, v - 0.28, 1.15, 0xffc880, e + 0.02, 0); f.bar(o, [u, v, 0], [u, v + 0.16, e * 0.7], 0.03, IRON); f.bar(o, [u, v + 0.16, e * 0.7], [u, v + 0.02, e + 0.3], 0.03, IRON); f.post(o, u, v - 0.12, e + 0.3, 0.13, 0.04, 0.15, 7, IRON); f.box(o, u - 0.05, v - 0.13, e + 0.25, u + 0.05, v - 0.08, e + 0.35, skin(0xffe0b0, PLAIN, 0.4, 0, -3), TOP); }
// Things in front of the shop, all within half a metre of it, and gap from its ends.
function street(f, u0, u1, door, dw, { trade, rng }, gap) {
  const o = f.c.small; const free = [u0 + gap, u1 - gap].filter((u) => Math.abs(u - door) > dw * 0.5 + 0.7);
  for (const u of free) {
    const r = rng.next();
    if (trade === 'flowers' || trade === 'grocer') { for (let k = 0; k < 2; k++) { f.box(o, u - 0.55, 0.12, 0.12 + k * 0.2, u + 0.55, 0.36 + (1 - k) * 0.3, 0.32 + k * 0.22, skin(0x7a5a3c, CLOTH.WOOD), BACK, 0.7); if (trade === 'flowers') bush(f, u, 0.36 + (1 - k) * 0.3, 0.22 + k * 0.2, 1.1, 0.42, rng); else for (let i = 0; i < 7; i++) f.post(o, u - 0.45 + i * 0.15, 0.34 + (1 - k) * 0.3, 0.22 + k * 0.2, 0.06, 0.04, 0.09, 5, skin(rng.pick([0xb8702a, 0x9a3228, 0x6a8a34, 0xb89a34]))); } }
    else if (r < 0.4) { planter(f, u, rng.range(0.5, 0.9), rng, 0.12); }
    else if (r < 0.75) { const s = wood(rng.pick([0x3a2a1c, 0x1f3a34, 0x55201f])); f.box(o, u - 0.3, 0.12, 0.3, u + 0.3, 1.05, 0.36, s, 0, 0.8); f.box(o, u - 0.24, 0.24, 0.36, u + 0.24, 0.98, 0.37, skin(0x1a1d1c, PLAIN, 0.9), BACK); for (let i = 0; i < 6; i++) f.box(o, u - 0.18, 0.82 - i * 0.09, 0.37, u - 0.18 + rng.range(0.12, 0.36), 0.85 - i * 0.09, 0.375, skin(i ? 0xd8d4c8 : 0xe0b040, PLAIN, 0.9), BACK); f.poly(o, [[u - 0.3, 1.05, 0.3], [u - 0.3, 0.12, 0.08], [u - 0.24, 0.12, 0.08], [u - 0.24, 1.05, 0.3]], s); }
    else { f.box(o, u - 0.7, 0.52, 0.1, u + 0.7, 0.57, 0.48, skin(0x7a5a3c, CLOTH.WOOD), 0); f.box(o, u - 0.7, 0.7, 0.08, u + 0.7, 0.95, 0.12, skin(0x7a5a3c, CLOTH.WOOD), 0); for (const k of [-0.6, 0.6]) f.box(o, u + k - 0.03, 0.12, 0.12, u + k + 0.03, 0.52, 0.46, IRON, 0); }
  }
  lantern(f, door + dw * 0.5 + 0.16, 2.2);
}
