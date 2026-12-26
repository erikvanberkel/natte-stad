// Where street furniture can stand: which part of town a spot belongs to, what is taken already, and where a lamp is wanted.
import { S } from '../world/surface.js';
import { Path, contours, even } from '../world/fields.js';
import { circleVs } from '../sim/collide.js';
import { bays } from './shopfronts.js';

// Kinds of block with old houses, and those where people work with heavy goods.
export const OLD = new Set(['oud', 'gracht', 'kerk', 'spriet', 'markt', 'kop']); export const HARD = new Set(['haven', 'depot']);
export const QUAINT = new Set([...OLD, 'ster', 'park', 'rondeel']); // here benches, bins and bollards are of the old sort as well
export const blockAt = (city, x, z) => city.blocks[city.plot[Math.floor(z + 530) * 1000 + Math.floor(x + 500)] - 1];

// Remembers what is taken, so that nothing new ends up in a lamp post or a tree.
const SIDE = 6; const cell = (x, z) => (Math.floor(x / SIDE) + 500) * 1000 + Math.floor(z / SIDE) + 500;
export class Room {
  constructor(...lists) { this.cells = new Map(); for (const l of lists) for (const q of l) this.take(q.x, q.z); }
  take(x, z, r = 0) { const c = cell(x, z); if (!this.cells.has(c)) this.cells.set(c, []); this.cells.get(c).push([x, z, r]); }
  free(x, z, r) { const c = cell(x, z); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of this.cells.get(c + i * 1000 + j) ?? []) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (r + q[2]) ** 2) return false; return true; }
}

// Whether whoever walks along the street, or crosses it, stays at least r metres away from here.
const ways = new WeakMap();
export function crossed(city, x, z, r) {
  if (!ways.has(city)) ways.set(city, city.walks.flatMap((w) => w.cross.map((c) => [w.path.at(c.s, 0), c.to.path.at(c.ts, 0)])).filter(([a, b]) => a.x < b.x)); // each is there from both sides
  return ways.get(city).some(([a, b]) => { if (x < a.x - r || x > b.x + r) return false; const u = b.x - a.x; const v = b.z - a.z; const t = Math.max(0, Math.min(1, ((x - a.x) * u + (z - a.z) * v) / (u * u + v * v))); return Math.hypot(x - a.x - u * t, z - a.z - v * t) < r; });
}
export const aside = (city, x, z, r) => !city.walks.some((w) => x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r && w.path.near(x, z).d < r) && !crossed(city, x, z, r);

// The front of a building: its middle and how long it is.
export const front = (b) => { const p = b.poly[b.front]; const q = b.poly[(b.front + 1) % b.poly.length]; return { x: (p[0] + q[0]) / 2, z: (p[1] + q[1]) / 2, l: Math.hypot(q[0] - p[0], q[1] - p[1]) }; };
// The shops: s is the sign, l the length of the front, door how far to the right of the sign the door is. As shopfronts.js has it that is the middle of a wide front, or half a window
// to the left when their number is odd; a narrow front has it at either end, and then this is null. In a long front of glass or concrete the shop has the three bays in the middle.
export const shops = (city) => city.signs.flatMap((s) => {
  const b = s.y < 4.2 && city.buildings.find((q) => q.shop && Math.abs(q.x - s.x) < 40 && Math.abs(q.z - s.z) < 40 && Math.hypot(front(q).x - s.x, front(q).z - s.z) < 0.5); if (!b) return []; const { l } = front(b);
  const m = bays(l); const w = ['glass', 'concrete'].includes(b.style) && m > 4 ? (l * 3) / m : l; const n = Math.round((w - 1.7) / 3); return [{ s, l, door: b.style === 'plinth' ? 0 : w <= 7 ? null : n % 2 ? (1.7 - w) / n / 2 : 0 }];
});
export const doorstep = ({ s, door }, out) => [s.x + Math.cos(s.yaw) * door + Math.sin(s.yaw) * out, s.z - Math.sin(s.yaw) * door + Math.cos(s.yaw) * out];

// Every other point of a field is enough to follow its lines, and four times as quick.
export function halve({ v, w, h, x0, z0 }) { const W = w >> 1; const H = h >> 1; const o = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o[j * W + i] = v[j * 2 * w + i * 2]; return { v: o, w: W, h: H, x0: x0 / 2, z0: z0 / 2 }; }
export const lines = (half, level) => contours(half, level).map(({ pts, closed }) => ({ path: new Path(even(pts.map(([x, z]) => [x * 2, z * 2]), 2, closed)), closed }));

// ---- street lamps ----
// Whether a street with a tram in it is the nearest one. Most lamps are nowhere near the tram, and that is quickly seen.
let rails = null;
const byTram = (city, x, z) => { rails ??= Array.from({ length: Math.ceil(city.tram.path.len / 20) + 1 }, (_, k) => city.tram.path.at(k * 20)); return rails.some((p) => Math.abs(p.x - x) + Math.abs(p.z - z) < 45) && city.nearestEdge(x, z)?.e.street.kind === 'tram'; };
// What stands here is decided by the block behind the lamp, else the one across the street.
export function lampKind(city, l) {
  if (l.fixed) return 'mast'; if (byTram(city, l.x, l.z)) return 'double'; const c = Math.sin(l.yaw); const s = Math.cos(l.yaw);
  for (const d of [-3, -7, -11, -15, 14, 18, 24, 32]) { const b = blockAt(city, l.x + c * d, l.z + s * d); if (b) return OLD.has(b.kind) ? 'lantern' : HARD.has(b.kind) ? 'harbour' : 'mast'; } return 'mast';
}

// The lamps along the streets begin well away from a crossing, so that the middle of a wide one stays dark. There lamps stand on its corners, beside the tram of the sort that its wires can hang from.
export function cornerLamps(city, room) {
  const out = [];
  for (const n of city.nodes) {
    if (city.groundHeight(n.x, n.z) > 0) continue; const near = city.lamps.filter((l) => Math.hypot(l.x - n.x, l.z - n.z) < 60); const dark = (x, z) => [...near, ...out].reduce((m, l) => Math.min(m, Math.hypot(l.x - x, l.z - z)), 99); const spots = [];
    for (let r = 4; r < n.r + 9; r += 0.7) for (let k = 0; k < 48; k++) {
      const x = n.x + Math.sin(k * 0.1309) * r; const z = n.z + Math.cos(k * 0.1309) * r; const e = city.kerb.at(x, z); if (e < 0.75 || e > 1.1 || city.surface(x, z) !== S.WALK || city.groundHeight(x, z) > 0 || !room.free(x, z, 2.2) || crossed(city, x, z, 0.7)) continue; // people walk 1.9 m from the kerb
      spots.push({ x, z, yaw: Math.atan2(city.kerb.at(x - 0.5, z) - city.kerb.at(x + 0.5, z), city.kerb.at(x, z - 0.5) - city.kerb.at(x, z + 0.5)) });
    }
    // The first as near to the middle as can be, the others where it is still too dark.
    const put = (s) => { if (s) { room.take(s.x, s.z); out.push({ ...s, kind: city.tram.path.near(s.x, s.z).d < 14 ? 'double' : null }); } }; if (dark(n.x, n.z) > 17) put(spots[0]);
    for (let t = 0; t < 2; t++) put(spots.reduce((m, s) => { const d = dark(s.x, s.z); return d > (m?.d ?? 21) ? { ...s, d } : m; }, null));
  }
  return out;
}

// Squares, courts and car parks are too wide for the lamps along their kerbs, so they have some of their own. Per kind of block: how far from a lamp it gets too dark.
const DARK = { station: 20, markt: 20, ster: 20, kerk: 20, dobbel: 20, kop: 20, centrum: 20, rondeel: 20, spriet: 20, teil: 27 }; const ROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos(k * 0.785) * 2.2, Math.sin(k * 0.785) * 2.2]);
// The lamps in the vault of the market hall, which market.js draws, light the floor below them.
export const hallLamps = (city) => city.landmarks.filter((l) => l.kind === 'markt').flatMap((l) => [-2, -1, 0, 1, 2].flatMap((k) => [-9.5, 0, 9.5].map((u) => ({ kind: 'hall', x: l.x + u, y: u ? 11.4 : 13.9, z: l.z + k * 11, yaw: 0 }))));
// What hangs over the ground or shuts it in: how far from its middle a lamp has to stay, from west to east and from north to south.
const BULK = { die: [7, 7], muziektent: [7, 7], paraplu: [9, 9], spriet: [8, 8], teil: [78, 64], markt: [24, 40] };
export function squareLamps(city, room) {
  const out = []; const solid = city.colliders.filter((c) => c.kind !== 'building' && c.kind !== 'tree'); const bulky = city.landmarks.filter((l) => BULK[l.kind]);
  // Kept clear: the crowns of trees, the footbridges between the dice, and parking bays with the lane before them and where that comes out.
  const clear = new Room(); for (const t of city.trees) clear.take(t.x, t.z, 4.5); for (const q of city.parking) { clear.take(q.x, q.z, 3.2); clear.take(q.x + Math.sin(q.yaw) * 5, q.z + Math.cos(q.yaw) * 5, 6); }
  const dice = city.landmarks.filter((l) => l.kind === 'die'); for (const a of dice) for (const b of dice) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 18) clear.take((a.x + b.x) / 2, (a.z + b.z) / 2, 4.5);
  const paved = (x, z) => { const s = city.surface(x, z); return s === S.PLAZA || s === S.PARKING; };
  const fits = (x, z, things = solid) => room.free(x, z, 2.5) && clear.free(x, z, 0) && !bulky.some((l) => ((x - l.x) / BULK[l.kind][0]) ** 2 + ((z - l.z) / BULK[l.kind][1]) ** 2 < 1) && ROUND.every(([a, b]) => paved(x + a, z + b) && city.surface(x + a * 1.7, z + b * 1.7) !== S.BUILDING) && city.groundHeight(x, z) === 0
    && !things.some((c) => { const r = (c.r ?? c.hx + c.hz) + 1; return Math.abs(c.x - x) < r && Math.abs(c.z - z) < r && circleVs(x, z, 1, c); });
  const put = (b, x, z) => { const m = city.nearestEdge(x, z); room.take(x, z); out.push({ kind: QUAINT.has(b.kind) ? 'lantern' : 'mast', x, z, yaw: Math.atan2(x - m.x, z - m.z) }); };
  // Four round the fountain, then a row along the streets, some way in.
  for (const l of city.landmarks) if (l.kind === 'paraplu') for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const x = l.x + a * 7.5; const z = l.z + b * 7.5; if (fits(x, z)) put(blockAt(city, x, z), x, z); }
  for (const { path } of lines(halve(city.kerb), 16)) {
    const n = Math.floor(path.len / 22);
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) {
      const p = path.at(((i + 0.5) / n) * path.len + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.5); const b = blockAt(city, p.x, p.z); if (!b || !DARK[b.kind]) break;
      if (fits(p.x, p.z) && !out.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < 15)) { put(b, p.x, p.z); break; }
    }
  }
  // Then where it is darkest, until no spot is too dark.
  for (const b of city.blocks) {
    const r = DARK[b.kind]; if (!r) continue; const by = (q, m) => q.x > b.x0 - m && q.x < b.x1 + m && q.z > b.z0 - m && q.z < b.z1 + m; const lit = [...city.lamps, ...out].filter((l) => by(l, r)); const things = solid.filter((c) => by(c, 40)); const spots = [];
    for (let x = b.x0 + 3; x < b.x1; x += 5) for (let z = b.z0 + 3; z < b.z1; z += 5) {
      if (!paved(x, z) || blockAt(city, x, z) !== b || city.kerb.at(x, z) < 8) continue; let d = 1e9; for (const l of lit) d = Math.min(d, (l.x - x) ** 2 + (l.z - z) ** 2); if (d > r * r && fits(x, z, things)) spots.push({ x, z, d: Math.sqrt(d) });
    }
    for (;;) { const s = spots.reduce((m, q) => (q.d > m.d ? q : m), { d: r }); if (s.d === r) break; put(b, s.x, s.z); for (const q of spots) q.d = Math.min(q.d, Math.hypot(q.x - s.x, q.z - s.z)); }
  }
  return out;
}
