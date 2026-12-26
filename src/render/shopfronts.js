// Shops on the ground floor: painted fronts with big windows, a recessed door, a board for the name, awnings and things on the pavement.
import { BACK, BOTTOM, FRONT, LOOK, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { SHOP } from './interiors.js';
import { chalked, ink, neon, words } from './adverts.js';
import { IRON, STEEL, blank, bush, lantern, planter, stone, strip, tint, wood } from './parts.js';
import { TAU, makeRng } from '../core/util.js';
import { side } from '../world/shape.js';

const { PLAIN, STRIPES: STRIPED } = CLOTH;
export const STOREY = 4.35; export const GLASS = 3.2; const BOARD = 4.3; export const DEPTH = 0.42; export const FLUSH = 0.2; const RISER = 0.5;
const TRADES = [[/bakker/i, 'bakery'], [/fiets/i, 'bikes'], [/caf|koffie|kroeg/i, 'cafe'], [/nacht|super|markt/i, 'grocer'], [/paraplu/i, 'umbrellas'], [/kapper|knip/i, 'barber'], [/haring|vis/i, 'fish'], [/slager|worst/i, 'butcher'], [/kaas/i, 'cheese'], [/bami|tosti|meeuw|koek|friet|snack/i, 'snacks'], [/wasser/i, 'laundry'], [/boek/i, 'books'], [/plat/i, 'records'], [/plant|bloem/i, 'flowers'], [/drogist/i, 'chemist'], [/ijzer/i, 'hardware'], [/kansje|tweede/i, 'junk'], [/schoen/i, 'shoes'], [/mode|jas/i, 'clothes'], [/snoep|speel/i, 'sweets'], [/stadswacht/i, 'police'], [/druppel/i, 'hospital'], [/centraal/i, 'public', 'station'], [/haven|kantoor/i, 'lobby', 'brain']];
const CIVIC = ['public', 'police', 'hospital', 'lobby']; const KINDS = Object.keys(SHOP).filter((k) => !CIVIC.includes(k));
const PAINT = [0x284a40, 0x30406a, 0x642825, 0x34393d, 0x664628, 0x2f5a5c, 0x4a5944, 0x74341f, 0xd8cfb8, 0x484458];
const BRASS = skin(0xa88a4a, PLAIN, 0.3, 0.9); const OAK = skin(0x7a5a3c, CLOTH.WOOD); const DEAL = skin(0xa8885c, CLOTH.WOOD); const ZINC = skin(0x8a9296, PLAIN, 0.45, 0.6);
const AWNINGS = [[0xa03a2e, STRIPED], [0x2f5d46, STRIPED], [0x2c4a70, STRIPED], [0xb0802c, STRIPED], [0x6a2a34, PLAIN], [0x31504a, PLAIN], [0x5a6a72, PLAIN], [0x9a5230, PLAIN]];

const tradeOf = (sign) => sign && TRADES.find(([re]) => re.test(sign.text));
// Keeps shops of one trade well away from each other, also from those across the street, and has them say different things when they are not.
export class Trades {
  constructor(signs) { this.all = []; for (const s of signs) { const known = tradeOf(s); if (known) this.add(known[1], s.x, s.z); } }
  add(trade, x, z) { let near = Infinity; let line = 0; for (const s of this.all) { const d = Math.hypot(s.x - x, s.z - z); if (s.trade === trade && d < near) { near = d; line = s.line + 1; } } this.all.push({ trade, x, z, line }); return { trade, line }; }
  // One of the trades that are at least a street away, or else one of the three farthest.
  pick(x, z, rng) {
    const far = Object.fromEntries(KINDS.map((k) => [k, 1e4])); for (const s of this.all) if (s.trade in far) far[s.trade] = Math.min(far[s.trade], Math.hypot(s.x - x, s.z - z));
    const list = [...KINDS].sort((a, b) => far[b] - far[a]); const free = list.filter((k) => far[k] > 90); return this.add(rng.pick(free.length > 3 ? free : list.slice(0, 3)), x, z);
  }
}

// What kind of shop hangs behind a sign, what its boards say and how it is painted. Without a sign seek finds a trade.
export function shopOf(sign, rng, seek = () => ({ trade: rng.pick(KINDS), line: 0 })) {
  const known = tradeOf(sign); const { trade, line } = known ? { trade: known[1], line: Math.abs(Math.round(sign.x + sign.z)) || 0 } : seek(); const smart = CIVIC.includes(trade);
  return { trade, line, says: known?.[2] ?? trade, room: 8 + SHOP[trade], paint: smart ? 0x363f47 : rng.pick(PAINT), awning: !smart && rng.chance(0.6) ? rng.pick(AWNINGS) : null, modern: smart || rng.chance(0.2), warm: trade === 'laundry' || smart ? 0xcfe4ff : ['cafe', 'books', 'records'].includes(trade) ? 0xffb060 : 0xffd9a0, rng };
}

// Cloth over the points of T, from the wall outwards: w metres out, y high, slope there; from a to b along the wall and l and r wider per metre of depth. The number of the stripe,
// n of them from end to end, goes along with every corner: eight steps each.
export function canvas(f, a, b, [l, r], T, [color, cloth], n) {
  const { big } = f.c; const row = ({ w, y, slope }, up, right) => { const u = right ? b + r * w : a - l * w; const k = up / Math.hypot(1, slope); big.put(...f.at(u, y - (up > 0 ? 0 : 0.01), w), f.nx * slope * k, k, f.nz * slope * k, skin(up > 0 ? color : tint(color, 0.8), cloth, 0.85, cloth === STRIPED ? (32 + ((n * (u - a)) / (b - a)) * 8) / 255 : 0, up > 0 ? 0 : 0.3), up > 0 ? 1 : 0.65); };
  for (let k = 1; k < T.length; k++) { const [B, A] = [T[k - 1], T[k]]; big.room(8, 12); row(A, 1, false); row(A, 1, true); row(B, 1, true); row(B, 1, false); big.close(4); row(A, -1, true); row(A, -1, false); row(B, -1, false); row(B, -1, true); big.close(4); } // daylight comes through the cloth, and after dark the shop lights it from below
}
// The scalloped edge below it, h high. from and to: the numbers of the stripes at both ends.
export function scallops(f, a, b, y, w, h, [color, cloth], from, to) {
  const { iron } = f.c; const first = iron.n; iron.sheet(...f.at(a, y, w), ...f.at(b, y, w), h, skin(color, PLAIN, 0.85), 10); for (const [k, x] of [from, to, to, from].entries()) { iron.run[(first + k) * 2] = x; iron.tint[(first + k) * 4 + 3] = cloth === STRIPED ? 255 : 0; }
}
// Cloth on two folding arms, from a case above the window to a bar in front of it. It hangs down a little in between and ends in scallops. hem: how much farther it reaches
// per metre of depth at the left and at the right, where it goes on round a corner.
const REACH = 1.42;
export function awning(f, p, q, shade, hem, s) {
  const { big, small } = f.c; const [y0, y1, w1] = [2.66, 3.07, 0.36]; f.box(big, p - 0.02, 3, 0.1, q + 0.02, GLASS - 0.07, w1 + 0.03, s, BACK, 0.7);
  const m = Math.max(1, Math.round((q - p) / 5.2)); const T = [0, 0.36, 0.7, 1].map((t) => ({ w: w1 + (REACH - w1) * t, y: y1 + (y0 - y1) * t - 0.2 * t * (1 - t), slope: (y1 - y0 + 0.2 * (1 - 2 * t)) / (REACH - w1) }));
  for (let i = 0; i < m; i++) {
    const [a, b] = [p + ((q - p) * i) / m + (i ? 0.03 : 0), p + ((q - p) * (i + 1)) / m - (i < m - 1 ? 0.03 : 0)]; const [l, r] = [i ? 0 : hem[0], i < m - 1 ? 0 : hem[1]]; const n = 2 * Math.round((b - a) / 0.64) - 1; canvas(f, a, b, [l, r], T, shade, n); // an odd number of stripes
    const [c, d] = [a - l * REACH, b + r * REACH]; f.box(big, c, y0 - 0.03, REACH - 0.03, d, y0 + 0.02, REACH + 0.02, STEEL, 0); scallops(f, c, d, y0 - 0.24, REACH + 0.025, 0.24, shade, ...[c, d].map((u) => (n * (u - a)) / (b - a)));
    for (const [u, e] of [[a + 0.35, 1], [b - 0.35, -1]]) { const elbow = [u + e * Math.min(0.5, (b - a) * 0.2), 2.78, 0.82]; f.bar(small, [u, 2.93, 0.13], elbow, 0.035, STEEL); f.bar(small, elbow, [u + e * 0.08, y0 - 0.02, REACH - 0.02], 0.03, STEEL); }
  }
}
// Such a hem for both ends of wall i of a building; goes tells which walls have a shop.
export const hems = (b, i, goes) => [1, -1].map((d) => {
  const n = b.poly.length; const j = (i + d + n) % n; const [a, e] = [i, j].map((k) => side(b.poly[k], b.poly[(k + 1) % n])); const dot = a.nx * e.nx + a.nz * e.nz;
  return goes(j) && d * (a.ux * e.nx + a.uz * e.nz) > 0 && dot > -0.3 ? Math.sqrt((1 - dot) / (1 + dot)) : 0;
});

// A long front is a row of shops, a few bays each. How many bays it has: an odd number, so that the door under the name is between two columns.
export const bays = (w) => 2 * Math.round((w / 4.8 - 1) / 2) + 1;
// Which shop is at which corner, from where the walls begin: a shop goes round the corner, and all along a short wall.
function corners(b, next) {
  const n = b.poly.length; const cut = b.walls.map((w, i) => w === 'party' || w === 'back' || bays(side(b.poly[i], b.poly[(i + 1) % n]).len) > 3); const from = cut.indexOf(true); const out = Array(n).fill(b.kind);
  if (from >= 0) for (let k = 1, shop = null; k <= n; k++) { const i = (from + k) % n; out[i] = shop ??= next(b.poly[i]); if (cut[i]) shop = null; }
  return cut[b.front] ? out : out.map((s) => (s === out[b.front] ? b.kind : s));
}
// Wall i of building b as a row of shops. The one with the name is in the middle of the front. columns: these stand between the bays; pier: what separates the shops where
// there are none; way: whether there is room for a door; change: what all of them have in common; goes: which other walls have shops. What is decided once for the building is kept in b.kind.
export function parade(f, i, b, { columns = false, pier, height = STOREY, way = true, change, goes = () => false } = {}) {
  const { kind } = b; const main = i === b.front; const m = bays(f.len); const w = f.len / m; const whole = CIVIC.includes(kind.trade); const rng = kind.row ??= makeRng(b.seed * 31 + 7);
  const next = ([x, z]) => shopOf(null, rng, () => kind.trades.pick(x, z, rng)); const hem = hems(b, i, goes); const at = kind.corners ??= whole ? b.poly.map(() => kind) : corners(b, next);
  const put = (j, k, shop) => { const name = main && shop === kind; const door = way && (shop === kind ? main : b.walls[i] !== 'back' && !shop.open); if (door) shop.open = true; shopfront(f, j * w, (j + k) * w, { ...shop, ...change }, { door, sign: name, outside: door, height, bay: columns ? w : 0, hem: [j ? 0 : hem[0], j + k < m ? 0 : hem[1]] }); if (pier && j) f.box(f.c.big, j * w - 0.23, 0, 0, j * w + 0.23, height - 0.04, 0.34, pier, BACK | BOTTOM); };
  const split = (j, k, left, right) => { const n = Math.max(1, Math.round(k / 2.5)); for (let q = 0; q < n; q++) { const s = j + Math.round((q * k) / n); const e = j + Math.round(((q + 1) * k) / n); const [x, , z] = f.at(((s + e) / 2) * w, 0); put(s, e - s, (!q && left) || (q === n - 1 && right) || next([x, z])); } };
  if (m < 5 || whole || b.walls[i] === 'back') { put(0, m, main || b.walls[i] === 'back' ? kind : at[i]); return; } const [left, right] = [at[(i + 1) % at.length], at[i]]; const r = (m - 3) / 2;
  if (main) { split(0, r, left); put(r, 3, kind); split(r + 3, r, null, right); } else split(0, m, left, right);
}

// One front from u0 to u1. door: whether people go in here; outside: whether things stand on the pavement; bay: the distance between the columns in front of it; hem: how the board
// and the awning go on round the corner, see hems(); roofed: whether a balcony or a bay window begins above the board there, so that no lamp fits.
export function shopfront(f, u0, u1, shop, { door = true, sign = true, outside = sign, height = STOREY, bay = 0, hem = [0, 0], roofed = () => false } = {}) {
  const { big, small } = f.c; const { rng, modern } = shop; const L = u1 - u0; const s = wood(shop.paint); const inset = wood(tint(shop.paint, shop.paint >> 16 > 160 ? 0.6 : 1.6)); const riser = modern ? 0.14 : RISER; const dw = door ? Math.min(1.7, L * 0.42) : 0;
  const n = bay ? Math.round(L / bay) : Math.max(1, Math.round((L - dw) / 3)); const at = !door ? -1 : bay ? (n >> 1) + 1 : L > 7 ? n >> 1 : rng.chance(0.5) ? 0 : n; const wide = Array(n).fill(bay || (L - dw) / n); if (bay && door) wide.splice(n >> 1, 1, (bay - dw) / 2, (bay - dw) / 2);
  // The rooms behind the glass, 8 m wide at most and parted where a window ends. lot makes the display of every shop a different one.
  const ends = [u0]; for (let i = 0; i <= wide.length; i++) { if (i === at) ends.push(ends.at(-1) + dw); if (i < wide.length) ends.push(ends.at(-1) + wide[i]); } const rooms = Math.ceil(L / 8.1); const [x0, , z0] = f.at(u0, 0); const lot = Math.abs(Math.round(x0 + z0 * 3)) % 13;
  const cuts = Array.from({ length: rooms + 1 }, (_, q) => ends.reduce((a, b) => (Math.abs(b - u0 - (L * q) / rooms) < Math.abs(a - u0 - (L * q) / rooms) ? b : a)));
  const inside = (u, goods) => { let i = 0; while (i < rooms - 1 && u > cuts[i + 1] - 0.05) i++; const w = cuts[i + 1] - cuts[i]; const room = Math.max(4.5, w); return { shop: room, eaves: (u - cuts[i] + (room - w) / 2) / 25.5, seed: 200 + lot * 4 + (i % 2) * 2 + (goods ? 0 : 1) }; };
  const glass = (u, w, h, o, goods) => ({ ...LOOK, w, h, lift: 0, lintel: 0, sill: false, deep: 0.1, across: Math.max(1, Math.round(w / 1.7)), up: 1, transom: modern ? 0 : 0.78, above: modern ? 1 : Math.max(2, Math.round(w / 0.55)), wood: 0.07, bar: 0.022, cloth: PLAIN, color: shop.paint, frame: shop.paint, trim: shop.paint, room: shop.room, ...inside(u, goods), shelter: 0.25, drape: 0, ...o });
  let u = u0; let way = hem[0] && !hem[1] ? u0 : u1; const posts = [u0 + 0.13];
  for (let i = 0; i <= wide.length; i++) {
    if (i === at) {
      // The door stands back in a small porch.
      const back = 0.7; const g = f.shift(u + 0.1, 0.03, -back, dw - 0.2, GLASS - 0.03); g.patch(0, 0, g.len, g.h, glass(u + 0.1, g.len - 0.04, g.h - 0.04, { across: g.len > 1.3 ? 2 : 1, transom: 0.76, above: 1, wood: 0.08, deep: 0.04 }));
      for (const [x, dir] of [[u + 0.1, 1], [u + dw - 0.1, -1]]) { const t = f.turn(x, -back, 0, dir); t.patch(0, riser, t.len, GLASS, glass(u, t.len - 0.06, GLASS - riser - 0.06, { across: 1, transom: 0, deep: 0.03 })); t.box(big, 0, 0, 0, t.len, riser, 0.02, s, 63 - FRONT); }
      f.poly(big, [[u + 0.1, GLASS - 0.01, 0], [u + dw - 0.1, GLASS - 0.01, 0], [u + dw - 0.1, GLASS - 0.01, -back], [u + 0.1, GLASS - 0.01, -back]].reverse(), wood(0xd8d2c4), 0.6); f.poly(big, [[u + 0.1, 0.03, 0.04], [u + dw - 0.1, 0.03, 0.04], [u + dw - 0.1, 0.03, -back], [u + 0.1, 0.03, -back]], stone(0x5a5650), 0.7);
      f.box(big, u + dw / 2 - 0.12, GLASS - 0.09, -back * 0.6, u + dw / 2 + 0.12, GLASS - 0.02, -back * 0.3, skin(0xfff0d0, PLAIN, 0.4, 0, -3), TOP);
      g.box(small, 0.06, 0.02, 0, g.len - 0.06, 0.3, 0.02, s); for (const k of g.len > 1.3 ? [0.11, -0.11] : [g.len * 0.5 - 0.17]) { const x = g.len * 0.5 + k; g.box(small, x - 0.012, 0.85, 0.05, x + 0.012, 1.4, 0.075, BRASS, 0); for (const y of [0.9, 1.33]) g.box(small, x - 0.01, y, 0, x + 0.01, y + 0.02, 0.05, BRASS, BACK | FRONT); }
      if (modern) for (const x of [u, u + dw - 0.1]) f.box(big, x, 0, 0, x + 0.1, GLASS, 0.05, s, BACK | BOTTOM);
      way = u + dw / 2; u += dw; if (i) posts.push(u - dw + 0.02); if (i < wide.length) posts.push(u - 0.02);
    }
    if (i === wide.length) break; const ww = wide[i];
    f.patch(u, riser, u + ww, GLASS, glass(u, ww - 0.1, GLASS - riser - 0.04, {}, true)); f.patch(u, 0, u + ww, riser, glass(u, ww - 0.04, riser - 0.12, { lift: -0.02, across: Math.max(1, Math.round(ww / 0.8)), transom: 1, apron: 1, deep: 0.02, wood: 0.05, bar: 0.05, shelter: 0 }), 1, 1, 0.08); f.box(big, u, riser - 0.05, 0, u + ww, riser + 0.02, 0.15, s, BACK);
    if (door && i === Math.max(0, at - 1) && lot % 3 && !CIVIC.includes(shop.trade)) neon(f, shop.trade, u + ww / 2, 2.02, 0.56, 0.02, lot === 7);
    u += ww; if (i < wide.length - 1 && i + 1 !== at) posts.push(u);
  }
  posts.push(u1 - 0.13); f.patch(u0, GLASS, u1, height, blank(glass(u0, 0, 0)));
  if (!modern) for (const x of posts) { f.box(big, x - 0.11, 0, 0, x + 0.11, GLASS, 0.13, s, BACK | BOTTOM | TOP, 0.65, 0.9); f.box(big, x - 0.14, 0, 0, x + 0.14, 0.28, 0.17, s, BACK | BOTTOM, 0.6); f.box(small, x - 0.14, GLASS - 0.22, 0, x + 0.14, GLASS - 0.06, 0.17, s, BACK | TOP, 0.7); f.box(small, x - 0.05, 0.45, 0.13, x + 0.05, GLASS - 0.4, 0.142, inset, 63 - FRONT); }
  // The board that carries the name; named: how wide that is. Round the corner it has the colour of the woodwork, and on columns it rests on them. Where there is room it says what
  // there is to buy.
  const e = sign || bay ? DEPTH : FLUSH; const [gap, over] = [modern ? 0 : 0.02, 0.03].map((g) => hem.map((t) => (t ? 0 : g))); strip(f, u0 + gap[0], u1 - gap[1], GLASS, BOARD, e, sign ? wood(0x101214) : s, hem, 0.9); const beside = sign && shop.named; const free = beside ? (L - shop.named) / 2 : L;
  const post = modern ? 0 : 0.2; if (!beside || free > 2.4) for (const [a, z] of beside ? [[u0 + post, u0 + free], [u1 - free, u1 - post]] : [[u0 + post, u1 - post]]) words(f, shop.says, shop.line, a, z, (GLASS + BOARD) / 2, e + 0.015, ink(sign ? 0x101214 : shop.paint));
  strip(f, u0 - over[0], u1 + over[1], BOARD, BOARD + 0.1, e + 0.12, s, hem, 0.8); strip(f, u0 - over[0], u1 + over[1], GLASS - 0.07, GLASS + 0.02, e + 0.04, s, hem, 0.7);
  if (!modern) for (const x of [u0, u1 - 0.2].filter((_, k) => !hem[k])) { f.box(big, x, GLASS - 0.1, 0, x + 0.2, BOARD, e + 0.07, s, BACK, 0.8); f.box(small, x + 0.05, GLASS + 0.1, e + 0.07, x + 0.15, BOARD - 0.12, e + 0.08, inset, 63 - FRONT); }
  f.box(big, u0 + 0.25, GLASS - 0.1, 0.12, u1 - 0.25, GLASS - 0.06, 0.2, skin(shop.warm, PLAIN, 0.4, 0, -2.4), BACK | TOP);
  if (shop.awning) awning(f, u0 + (hem[0] ? 0 : 0.12), u1 - (hem[1] ? 0 : 0.12), shop.awning, hem, s);
  else if (!modern) for (let k = 0, m = Math.max(2, Math.round(L / 2.4)); k < m; k++) { const x = u0 + ((k + 0.5) / m) * L; if (!roofed(x)) lamp(f, x, BOARD + 0.32, e); }
  if (outside) street(f, u0, u1, way, dw, shop, bay ? 1 : 0.75);
}
// A lamp on a bent arm that shines on the board.
export function lamp(f, u, v, e) { const o = f.c.small; f.c.glow.halo(f, u, v - 0.28, 1.15, 0xffc880, e + 0.02, 0); f.bar(o, [u, v, 0], [u, v + 0.16, e * 0.7], 0.03, IRON); f.bar(o, [u, v + 0.16, e * 0.7], [u, v + 0.02, e + 0.3], 0.03, IRON); f.post(o, u, v - 0.12, e + 0.3, 0.13, 0.04, 0.15, 7, IRON); f.box(o, u - 0.05, v - 0.13, e + 0.25, u + 0.05, v - 0.08, e + 0.35, skin(0xffe0b0, PLAIN, 0.4, 0, -3), TOP); }

// The pole of a barber. See the solid material for how it turns.
function pole(f, u, v) {
  const o = f.c.small; const s = skin(0xe0382c, STRIPED, 0.2, 0, 0.5); const [x, y, z] = f.at(u, v, 0.2); o.room(32, 48);
  for (let i = 0; i < 8; i++) { for (const [k, up] of [[i, 0], [i + 1, 0], [i + 1, 1], [i, 1]]) { const [a, b] = [Math.sin((k / 8) * TAU), Math.cos((k / 8) * TAU)]; const q = o.n * 4; o.put(x + a * 0.07, y + up * 0.62, z + b * 0.07, a, 0, b, s, 1); o.skin[q + 2] = k * 2 + up * 32; } o.close(4); }
  for (const h of [-0.05, 0.62]) f.post(o, u, v + h, 0.2, 0.09, 0.09, 0.05, 8, STEEL); o.dome(x, y + 0.69, z, 0.07, STEEL, 0, 8); for (const h of [0, 0.62]) f.box(o, u - 0.02, v + h, 0, u + 0.02, v + h + 0.03, 0.13, STEEL, BACK | FRONT);
}
function bench(f, u) {
  const o = f.c.small; for (const x of [u - 0.6, u + 0.56]) { f.box(o, x, 0.12, 0.05, x + 0.04, 0.98, 0.09, IRON, 0); f.box(o, x, 0.12, 0.44, x + 0.04, 0.53, 0.48, IRON, 0); f.box(o, x, 0.49, 0.09, x + 0.04, 0.53, 0.44, IRON, 0); }
  for (const w of [0.12, 0.24, 0.36]) f.box(o, u - 0.72, 0.53, w, u + 0.72, 0.565, w + 0.1, OAK, 0); for (const v of [0.7, 0.84]) f.box(o, u - 0.72, v, 0.09, u + 0.72, v + 0.1, 0.12, OAK, 0);
}
// A board with a menu or an offer in chalk, on legs.
function easel(f, u, trade, rng) {
  const o = f.c.small; const s = wood(rng.pick([0x3a2a1c, 0x1f3a34, 0x55201f])); f.box(o, u - 0.3, 0.3, 0.3, u + 0.3, 1.08, 0.36, s, 0, 0.8); for (const x of [u - 0.3, u + 0.24]) f.box(o, x, 0.12, 0.3, x + 0.06, 0.3, 0.36, s, TOP, 0.6); f.box(o, u - 0.26, 0.34, 0.36, u + 0.26, 1.04, 0.365, skin(0x1b1f1e, PLAIN, 0.9), BACK); chalked(f, trade, rng, u, 0.36, 0.65, 0.375);
  for (const x of [u - 0.28, u + 0.24]) f.bar(o, [x + 0.02, 1.02, 0.3], [x + 0.02, 0.12, 0.08], 0.04, s);
}
// Fruit and vegetables: colours, how thick, and what lies in one crate at most.
const FRUIT = [[[0xb02a22, 0xc04a2a, 0xa83028], 0.043], [[0xd8781c, 0xe08a24], 0.045], [[0x7a9a30, 0x8aa83a, 0x9ab048], 0.043], [[0xd8b428, 0xe0c038], 0.038], [[0x5f8a3a, 0x7a9a4a, 0x86a656], 0.09], [[0xa88458, 0x9a7648, 0xb89468], 0.04], [[0x4a2440, 0x3a1c34], 0.05], [[0xc23a24, 0xb8301e], 0.05]].map(([c, r]) => [c.map((k) => skin(k, PLAIN, 0.38)), r]);
function crate(f, u, v, w, rng) {
  const o = f.c.small; const [a, e, d] = [0.27, 0.16, 0.27]; for (const y of [0, 0.085]) f.box(o, u - a, v + y, w + d - 0.012, u + a, v + y + 0.07, w + d, DEAL, 0, 0.8); for (const x of [u - a, u + a - 0.014]) f.box(o, x, v, w, x + 0.014, v + e, w + d - 0.012, DEAL, BACK, 0.7); f.box(o, u - a, v, w, u + a, v + e, w + 0.012, DEAL, BOTTOM, 0.7);
  f.poly(o, [[u - a, v + 0.09, w + d], [u + a, v + 0.09, w + d], [u + a, v + 0.09, w], [u - a, v + 0.09, w]], stone(0x3a2c20), 0.5);
  // Heaped up towards the middle.
  const [colors, r] = rng.pick(FRUIT); const n = Math.round(0.5 / (r * 2.1)); const m = Math.max(2, Math.round(0.24 / (r * 2.1)));
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const x = (i + 0.5) / n - 0.5; const z = (k + 0.5) / m - 0.5; const [px, py, pz] = f.at(u + x * 0.5 + rng.range(-0.1, 0.1) * r, v + 0.1 + r * 0.5 + 0.09 * (1 - 2.2 * x * x - 1.6 * z * z) * rng.range(0.7, 1.1), w + d / 2 + z * 0.23); o.dome(px, py, pz, r, rng.pick(colors), rng.range(0, 1)); }
}
// Zinc buckets with flowers.
function buckets(f, u, v, w, rng) { for (const x of [-0.36, 0, 0.36]) { f.post(f.c.small, u + x, v, w, 0.09, 0.125, 0.26, 9, ZINC, false); f.post(f.c.small, u + x, v + 0.2, w, 0.11, 0.11, 0.01, 9, stone(0x2a2c26)); bush(f, u + x, v + 0.24, w, 0.36, rng.range(0.3, 0.42), rng); } }
// Things in front of the shop, all within half a metre of it, and gap from its ends.
function street(f, u0, u1, door, dw, { trade, rng }, gap) {
  const o = f.c.small; const free = [u0 + gap, u1 - gap].filter((u) => Math.abs(u - door) > dw * 0.5 + 0.7);
  for (const u of free) {
    const r = rng.next();
    if (trade === 'flowers') { f.box(o, u - 0.56, 0.12, 0.02, u + 0.56, 0.4, 0.3, OAK, BACK, 0.7); buckets(f, u, 0.4, 0.16, rng); buckets(f, u, 0.12, 0.41, rng); }
    else if (trade === 'grocer') { f.box(o, u - 0.58, 0.12, 0.02, u + 0.58, 0.58, 0.3, OAK, BACK, 0.7); f.box(o, u - 0.58, 0.12, 0.3, u + 0.58, 0.3, 0.58, OAK, BACK, 0.7); for (const x of [-0.285, 0.285]) { crate(f, u + x, 0.58, 0.02, rng); crate(f, u + x, 0.3, 0.3, rng); } }
    else if (r < 0.35) { planter(f, u, rng.range(0.5, 0.9), rng, 0.12); }
    else if (r < 0.75 || trade === 'cafe') easel(f, u, trade, rng);
    else bench(f, u);
  }
  const [a, z] = [door - dw * 0.5 - 0.16, door + dw * 0.5 + 0.16]; const right = z + 0.11 <= u1; lantern(f, right ? z : a, 2.2); if (trade === 'barber') pole(f, !right ? a - 0.35 : a - 0.09 < u0 ? z + 0.35 : a, 1.7);
}
