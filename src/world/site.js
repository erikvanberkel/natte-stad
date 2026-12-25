// Everything a district needs to build with: what is free, buildings and their signs, trees, fences, containers, ramps and parking.
import { S, WORLD } from './surface.js';
import { centre, inset, rect, side } from './shape.js';
import { lots } from './lots.js';
import { circleVs } from '../sim/collide.js';
import { dist } from '../core/util.js';

const W = WORLD.maxX - WORLD.minX; const H = WORLD.maxZ - WORLD.minZ;
export const BRICK = [0x7a4636, 0x8f5b41, 0x6b4a3c, 0x9b6b4c, 0x5d3f38, 0xa67c5b, 0x745046];
export const PALE = [0xd8d2c4, 0xb9b4a8, 0xc9b79a, 0x9fa8a3];
const GLASS = [0x49606b, 0x5b7480, 0x3d4f5c, 0x6f8288, 0x7c8c8a, 0x39474f];
const NEON = [0xff5a3c, 0xffc23c, 0x3ce0ff, 0xff4fa0, 0x7dff8a, 0xffffff];
const CRATE = [0xb5442e, 0x2d6a8a, 0xd08a2c, 0x4c7a4a, 0x8b8f93, 0x7a3550, 0xe0d6bd];
const SHOPS = [
  'Bakkerij Kruimel', 'Lek & Plak Fietsen', 'Café Laatste Tram', 'Nachtwinkel Nooit Dicht', 'Paraplu Paleis', 'Kapper Knip', 'Haring Harrie', 'Bami & Zonen', 'Wasserette Droog',
  'Kaas en Zo', 'Boekhandel Ezelsoor', 'Tosti Totaal', 'Plantenasiel', 'Bloemen Bep', 'Drogist Hatsjoe', 'IJzerwaren Bout', 'Café De Regenpijp', 'Pannenkoek 10', 'Tweede Kansje',
  'Koffie Verkeerd', 'Slagerij Worst', 'Platenzaak Kras', 'Snoep & Zo', 'Schoenen Sjokker',
];

export class Site {
  // fields: kerb (distance to the kerb), front (distance to the building line), wet (how far into the water), own (number of the nearest street) and streets.
  constructor(city, fields, rng) { this.city = city; this.f = fields; this.rng = rng; this.block = new Uint8Array(W * H); this.taken = new Uint8Array(W * H); this.shop = 0; }

  // ---- the raster ----
  // Calls fn for every square metre whose middle lies inside the outline.
  cells(poly, fn) {
    let lo = Infinity; let hi = -Infinity; for (const p of poly) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    const j1 = Math.min(H - 1, Math.floor(hi - WORLD.minZ - 0.5)); const cut = [];
    for (let j = Math.max(0, Math.ceil(lo - WORLD.minZ - 0.5)); j <= j1; j++) {
      const z = WORLD.minZ + j + 0.5; cut.length = 0;
      for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) { const [ax, az] = poly[i]; const [bx, bz] = poly[k]; if (az > z !== bz > z) cut.push(ax + ((bx - ax) * (z - az)) / (bz - az)); }
      cut.sort((a, b) => a - b);
      for (let q = 0; q + 1 < cut.length; q += 2) for (let i = Math.max(0, Math.ceil(cut[q] - WORLD.minX - 0.5)); i <= Math.min(W - 1, Math.floor(cut[q + 1] - WORLD.minX - 0.5)); i++) fn(j * W + i);
    }
  }
  paint(poly, code) { const r = this.city.raster; this.cells(poly, (k) => { r[k] = code; }); }
  round(x, z, rx, rz = rx, n = 32) { return Array.from({ length: n }, (_, k) => [x + Math.cos((k / n) * 2 * Math.PI) * rx, z + Math.sin((k / n) * 2 * Math.PI) * rz]); }
  // A path of flagstones along points.
  path(pts, w) { for (let i = 0; i < pts.length - 1; i++) { const s = side(pts[i], pts[i + 1]); const h = w / 2; const [a, b] = [pts[i], pts[i + 1]]; this.paint([[a[0] + s.nx * h, a[1] + s.nz * h], [b[0] + s.nx * h, b[1] + s.nz * h], [b[0] - s.nx * h, b[1] - s.nz * h], [a[0] - s.nx * h, a[1] - s.nz * h]], S.PLAZA); this.paint(this.round(b[0], b[1], h, h, 12), S.PLAZA); } this.city.paths.push({ pts, w }); }
  // Keeps an outline clear of whatever the district would put there.
  claim(poly) { this.cells(poly, (k) => { this.taken[k] = 1; }); }
  k(x, z) { const i = Math.floor(x - WORLD.minX); const j = Math.floor(z - WORLD.minZ); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; }
  built(x, z) { const k = this.k(x, z); return k < 0 || this.taken[k] === 1 || this.city.raster[k] === S.BUILDING || this.city.raster[k] === S.WATER; }
  street(x, z) { return this.f.streets[this.f.own[Math.round(z - WORLD.minZ) * (W + 1) + Math.round(x - WORLD.minX)] - 1]; }

  // ---- what is free ----
  // Metres of free ground from a place on the building line into the block.
  room = (p, max) => { for (let d = 0.75; d < max; d += 0.75) { const x = p.x + p.nx * d; const z = p.z + p.nz * d; if (this.f.front.at(x, z) < d - 0.7 || this.built(x, z)) return d - 0.75; } return max; };
  // True when a whole outline is free and stays `pad` metres behind the building line.
  fits(poly, pad = 0) {
    for (let i = 0; i < poly.length; i++) { const [a, b] = [poly[i], poly[(i + 1) % poly.length]]; const n = Math.ceil(dist(...a, ...b) / 1.5); for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n; const z = a[1] + ((b[1] - a[1]) * k) / n; if (this.f.front.at(x, z) < pad || this.built(x, z)) return false; } }
    let ok = true; this.cells(poly, (k) => { if (this.taken[k] || this.city.raster[k] === S.BUILDING || this.city.raster[k] === S.WATER) ok = false; }); return ok;
  }
  // Direction to turn a front that looks at the nearest street from here.
  facing(x, z) { const g = this.f.front; const dx = g.at(x + 2, z) - g.at(x - 2, z); const dz = g.at(x, z + 2) - g.at(x, z - 2); return Math.atan2(dx, dz); }
  // A random free place in a block, at least `min` and at most `max` metres behind the building line.
  spot(b, min, max = 99, pad = 1) {
    for (let t = 0; t < 40; t++) { const x = this.rng.range(b.x0, b.x1); const z = this.rng.range(b.z0, b.z1); const d = this.f.front.at(x, z); if (this.block[this.k(x, z)] === b.id + 1 && d >= min && d <= max && this.clear(x, z, pad)) return { x, z }; }
    return null;
  }
  // No building, water or street right here.
  clear(x, z, pad = 1) { for (const [a, b] of [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]]) if (this.built(x + a, z + b) || this.f.kerb.at(x + a, z + b) < 0.2) return false; return true; }
  // Somewhere a person can stand.
  walkable = (x, z) => [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].every(([a, b]) => { const s = this.city.surface(x + a, z + b); return s !== S.BUILDING && s !== S.WATER && this.f.kerb.at(x + a, z + b) > 0.2; }) && !this.city.colliders.some((c) => circleVs(x, z, 1, c));

  // ---- solid things ----
  box(x, z, w, d, top = 50, o = {}) { const yaw = o.yaw ?? 0; const c = { x, z, hx: w / 2, hz: d / 2, top, ...o, yaw, sin: Math.sin(yaw), cos: Math.cos(yaw) }; this.city.colliders.push(c); return c; }
  post(x, z, r, top = 6, o = {}) { const c = { x, z, r, top, ...o }; this.city.colliders.push(c); return c; }
  row(b, o) { return lots(b.front, { room: this.room, built: (x, z) => this.built(x, z), ...o }, this.rng); }
  building(poly, h, o = {}) {
    const [x, z] = centre(poly); const b = { poly, walls: poly.map(() => 'street'), front: 0, x, z, y: 0, h, style: 'brick', roof: 'flat', color: 0x8a5a44, seed: Math.floor(this.rng.next() * 1e4), shop: false, solid: true, ...o };
    this.city.buildings.push(b); if (b.solid) { this.paint(poly, S.BUILDING); this.city.colliders.push({ poly, x, z, top: b.y + h, kind: 'building' }); }
    return b;
  }
  // A tower on a plinth, in one of four shapes.
  tower(poly, h, o = {}) {
    const { rng } = this; const glass = rng.chance(0.62); const style = glass ? 'glass' : 'concrete'; const color = rng.pick(glass ? GLASS : PALE);
    const base = this.building(poly, 8, { style: 'plinth', color: 0x4a4f52, shop: true, ...o }); const up = (p, y, tall, c = color) => p && this.building(p, tall, { y, style, color: c, solid: false });
    const move = (p, x, z) => p && p.map((q) => [q[0] + x, q[1] + z]); const kind = rng.int(0, 3); const body = inset(poly, 2.4) ?? poly;
    if (kind === 0) { let y = 8; for (let k = 0; y < h; k++) { const t = Math.min(h - y, rng.range(14, 26)); const s = (k % 2 ? 1 : -1) * 1.3; up(move(body, s, -s * 0.6), y, t < 9 ? h - y : t); y += t; } }
    else if (kind === 1) { const low = inset(poly, 1.6) ?? body; const f = 8 + (h - 8) * 0.55; up(low, 8, f - 8); up(inset(poly, 5) ?? body, f, h - f); }
    else if (kind === 2) { const f = 8 + (h - 8) * rng.range(0.25, 0.4); up(inset(poly, 1.2) ?? body, 8, f - 8, rng.pick(PALE)); up(inset(poly, 3.4) ?? body, f, h - f); }
    else up(body, 8, h - 8);
    base.top = h; return base;
  }
  sign(b, text, y = 3.7, color = null, i = b.front) {
    const [p, q] = [b.poly[i], b.poly[(i + 1) % b.poly.length]]; const s = side(p, q); const m = s.len > 0;
    if (m) this.city.signs.push({ text, y, x: (p[0] + q[0]) / 2 + s.nx * 0.36, z: (p[1] + q[1]) / 2 + s.nz * 0.36, yaw: Math.atan2(s.nx, s.nz), w: Math.min(s.len * 0.8, 9), h: 1.1, color: color ?? this.rng.pick(NEON) });
  }
  shopFront(b, chance) { if (!this.rng.chance(chance)) return; b.shop = true; this.sign(b, SHOPS[this.shop++ % SHOPS.length]); }
  // Containers are 12.2 x 2.5 x 2.6 m: `n` side by side, up to `high` on top of each other.
  stack(x, z, n, high, yaw) {
    const { rng } = this; const c = Math.cos(yaw); const s = Math.sin(yaw);
    for (let k = 0; k < n; k++) { const o = (k - (n - 1) / 2) * 2.6; for (let l = 0; l < Math.max(1, high - (rng.chance(0.3) ? 1 : 0)); l++) this.city.containers.push({ x: x + o * c, z: z - o * s, y: l * 2.62, yaw, color: rng.pick(CRATE) }); }
    this.box(x, z, n * 2.6, 12.2, high * 2.62, { kind: 'container', yaw }); this.paint(rect(x, z, n * 2.6, 12.2, yaw), S.BUILDING);
  }
  fence(x0, z0, x1, z1) { const l = dist(x0, z0, x1, z1); this.city.fences.push({ x0, z0, x1, z1 }); this.box((x0 + x1) / 2, (z0 + z1) / 2, 0.3, l + 0.3, 2.6, { kind: 'fence', yaw: Math.atan2(x1 - x0, z1 - z0) }); }
  // Wedge that rises along its yaw; a car leaves it at height h.
  ramp(x, z, yaw, len, wid, h) {
    const r = { x, z, yaw, len, wid, h, s: Math.sin(yaw), c: Math.cos(yaw) }; this.city.ramps.push(r);
    this.box(x + r.s * (len / 2 + 0.2), z + r.c * (len / 2 + 0.2), wid, 0.3, h, { yaw, kind: 'ramp' });
    for (const q of [-1, 1]) this.box(x + r.s * len * 0.2 - r.c * q * (wid / 2 + 0.1), z + r.c * len * 0.2 + r.s * q * (wid / 2 + 0.1), 0.2, len * 0.55, h * 0.55, { yaw, kind: 'ramp' });
  }
  tree(x, z, s = 1) { this.city.trees.push({ x, z, s, seed: this.rng.next() }); this.post(x, z, 0.28, 8, { kind: 'tree' }); }
  prop(kind, x, z, yaw = 0, o = {}) { this.city.props.push({ kind, x, z, yaw, ...o }); if (o.solid) { const [w, d, h] = o.solid; this.box(x, z, w, d, h, { kind: 'stall', yaw }); } }
  trees(b, n, min, size, max) { for (let k = 0; k < n; k++) { const p = this.spot(b, min, max, 2); if (p) this.tree(p.x, p.z, this.rng.range(...size)); } }
  // Two rows of parking places either side of an aisle, w long and 16 m deep; one row when it is less deep.
  parking(x, z, w, d, yaw = 0) {
    this.paint(rect(x, z, w, d, yaw), S.PARKING); this.city.yards.push({ poly: rect(x, z, w, d, yaw), kind: 'parking' }); const c = Math.cos(yaw); const s = Math.sin(yaw); const at = (a, b) => [x + a * c + b * s, z - a * s + b * c]; const n = Math.floor((w - 1) / 2.75);
    for (const q of d < 15 ? [-1] : [-1, 1]) for (let k = 0; k <= n; k++) {
      const a = (k - n / 2) * 2.75; const [mx, mz] = at(a, q * (d / 2 - 2.6)); this.city.markings.push({ x: mx, z: mz, w: 0.12, d: 5, yaw }); if (k === n) continue;
      const [px, pz] = at(a + 1.375, q * (d / 2 - 2.9)); this.city.parking.push({ x: px, z: pz, yaw: yaw + (q < 0 ? 0 : Math.PI), used: this.rng.chance(0.55) });
    }
  }
}
