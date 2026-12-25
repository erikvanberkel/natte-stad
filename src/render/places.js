// Where street furniture can stand: which part of town a spot belongs to, what is taken already, and where a lamp is wanted.
import { S } from '../world/surface.js';
import { Path, contours, even } from '../world/fields.js';
import { circleVs } from '../sim/collide.js';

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
  for (const d of [-3, -7, 14, 18, 24, 32]) { const b = blockAt(city, l.x + c * d, l.z + s * d); if (b) return OLD.has(b.kind) ? 'lantern' : HARD.has(b.kind) ? 'harbour' : 'mast'; } return 'mast';
}

// Squares, courts and car parks are too wide for the lamps along their kerbs, so they have some of their own. Per kind of block: how far from a lamp it gets too dark.
const DARK = { station: 20, markt: 20, ster: 20, kerk: 20, dobbel: 20, kop: 20, centrum: 20, rondeel: 20, spriet: 20, teil: 27 }; const ROUND = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [Math.cos(k * 0.785) * 2.2, Math.sin(k * 0.785) * 2.2]);
// What hangs over the ground or shuts it in: how far from its middle a lamp has to stay, from west to east and from north to south.
const BULK = { die: [7, 7], muziektent: [7, 7], teil: [73, 59] };
export function squareLamps(city, room) {
  const out = []; const solid = city.colliders.filter((c) => c.kind !== 'building' && c.kind !== 'tree'); const bulky = city.landmarks.filter((l) => BULK[l.kind]);
  // Kept clear: the crowns of trees, and parking bays with the lane before them and where that comes out.
  const clear = new Room(); for (const t of city.trees) clear.take(t.x, t.z, 4.5); for (const q of city.parking) { clear.take(q.x, q.z, 3.2); clear.take(q.x + Math.sin(q.yaw) * 5, q.z + Math.cos(q.yaw) * 5, 6); }
  const paved = (x, z) => { const s = city.surface(x, z); return s === S.PLAZA || s === S.PARKING; };
  const fits = (x, z, things = solid) => room.free(x, z, 2.5) && clear.free(x, z, 0) && !bulky.some((l) => ((x - l.x) / BULK[l.kind][0]) ** 2 + ((z - l.z) / BULK[l.kind][1]) ** 2 < 1) && ROUND.every(([a, b]) => paved(x + a, z + b) && city.surface(x + a * 1.7, z + b * 1.7) !== S.BUILDING) && city.groundHeight(x, z) === 0
    && !things.some((c) => { const r = (c.r ?? c.hx + c.hz) + 1; return Math.abs(c.x - x) < r && Math.abs(c.z - z) < r && circleVs(x, z, 1, c); });
  const put = (b, x, z) => { const m = city.nearestEdge(x, z); room.take(x, z); out.push({ kind: QUAINT.has(b.kind) ? 'lantern' : 'mast', x, z, yaw: Math.atan2(x - m.x, z - m.z) }); };
  // First a row along the streets, some way in.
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
