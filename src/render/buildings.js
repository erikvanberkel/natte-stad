// Houses, towers and sheds: from outlines on the ground to meshes.
import * as THREE from 'three';
import { Face, Iron, Solid, Walls } from './mason.js';
import { fabrics } from './fabrics.js';
import { interiors } from './interiors.js';
import { adverts } from './adverts.js';
import { materials } from './facade.js';
import { block, canal, house } from './houses.js';
import { apartments, offices, podium, shed, tower } from './blocks.js';
import { STOREY, Trades, shopOf } from './shopfronts.js';
import { DESIGNS } from './murals.js';
import { NAMES, crown, ticker } from './crowns.js';
import { wood } from './parts.js';
import { centre, inside, rect, side } from '../world/shape.js';
import { S } from '../world/layout.js';
import { makeRng } from '../core/util.js';

const KIOSK = STOREY + 0.25; // even the lowest one has a wall behind its name and a roof above it
const STYLE = { canal, brick: block, house, flat: apartments, concrete: offices, glass: tower, plinth: podium, shed };

// Older records are a box without an outline: work out what every side looks onto.
function outline(b, city) {
  if (b.poly) return tidy(b);
  const poly = rect(b.x, b.z, b.w, b.d); const front = b.door === 'n' ? 0 : 2;
  const walls = poly.map((p, i) => { const q = poly[(i + 1) % 4]; const s = side(p, q); const at = city.surface((p[0] + q[0]) / 2 + s.nx * 2.5, (p[1] + q[1]) / 2 + s.nz * 2.5); return i === front ? 'street' : at === S.BUILDING ? 'party' : at === S.GRASS ? 'back' : 'street'; });
  return { ...b, poly, walls, front };
}

// Nothing fits on a wall shorter than a metre: a corner that is cut off by so little becomes a sharp one.
function tidy(b) {
  const n = b.poly.length; const keep = b.poly.map((p, i) => i === b.front || side(p, b.poly[(i + 1) % n]).len > 1); const o = { ...b, poly: [], walls: [] };
  b.poly.forEach((p, i) => { if (!keep[i]) return; const j = (i + n - 1) % n; const q = b.poly[j]; if (i === b.front) o.front = o.poly.length; o.poly.push(keep[j] ? p : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); o.walls.push(b.walls[i]); });
  return o;
}

// The light of a lantern on the wall behind it.
export class Glow extends Iron {
  // r: how far it reaches to all sides, but not past the end of the wall; up: how much of that above the middle; out: distance from the wall.
  halo(f, u, v, r, color, out = 0.15, up = 1) {
    const a0 = Math.max(-1, -u / r); const a1 = Math.min(1, (f.len - u) / r); this.lit([[a0, -1], [a1, -1], [a1, up], [a0, up]].map(([a, b]) => [f.at(u + a * r, v + b * r, out), a, b]), color);
  }
  // The same light on the underside of a small roof above the lamp: v high, w deep and from u0 to u1.
  soffit(f, u0, u1, v, w, u, r, color) { this.lit([[u0, 0], [u1, 0], [u1, w], [u0, w]].map(([x, z]) => [f.at(x, v, z), (x - u) / r, (z - 0.2) / r]), color); }
  lit(P, color) { this.room(4, 6); const c = wood(color); for (const [p, a, b] of P) { const q = this.corner(...p, 0, 1, 0); this.run[q / 2] = a; this.run[q / 2 + 1] = b; this.tint[q] = c.r; this.tint[q + 1] = c.g; this.tint[q + 2] = c.b; } this.close(4); }
}

// Big shapes per 150 m, small ones per 75 m: those are only drawn from nearby.
class Town {
  constructor() { this.far = new Map(); this.near = new Map(); this.solid = []; }
  at(x, z) {
    const get = (map, size, make) => { const k = `${Math.floor(x / size)},${Math.floor(z / size)}`; if (!map.has(k)) map.set(k, make()); return map.get(k); };
    return { ...get(this.far, 150, () => ({ walls: new Walls(), big: new Solid(), paint: new Iron() })), ...get(this.near, 75, () => ({ small: new Solid(), iron: new Iron(), glow: new Glow() })), solid: this.solid };
  }
}

// What is painted once: bricks and tiles, the rooms behind the windows and adverts. Returns the function that does it; see painter.js.
export function pictures(renderer, q) {
  const size = q.detail > 0.5 ? 1024 : 512; const cloth = fabrics(renderer, size); const rooms = interiors(renderer, size / 2);
  return () => ({ cloth: cloth(), ...rooms(), paint: adverts(size) });
}

// art: what the function above gives.
export function buildingMeshes(city, solid, q, art) {
  const town = new Town(); const signs = city.signs.map((s) => ({ s, used: false })); const all = city.buildings.map((r) => outline(r, city)); for (const b of all) if (b.style === 'plinth') b.h = Math.max(b.h, KIOSK); stack(all); overlook(all); gallery(all); highlights(all, signs); const trades = new Trades(city.signs);
  for (const b of all) {
    const [x, z] = centre(b.poly); const [x0, z0] = centre(b.root.poly); const rng = makeRng(b.root.seed * 7919 + Math.round(x0 * 13 + z0 * 7)); const c = town.at(x, z); const hung = signsOn(b, signs); const name = hung.find((h) => h.s.y < 4.1); if (name) { b.front = name.side; b.shop = true; }
    b.kind = { ...shopOf((name ?? hung[0])?.s, rng, b.shop ? () => trades.pick(x, z, rng) : undefined), named: name ? name.s.w * 1.14 + 1 : 0, trades }; // named leaves room for the small sign that sticks out at one end of a name
    // Names that hang higher than a shop board get one of their own.
    b.boards = hung.filter((h) => h !== name).map((h) => ({ side: h.side, v: h.s.y - b.y - 0.68, h })); for (const { v, h } of b.boards) h.f(c).box(c.big, h.u - h.s.w / 2 - 0.15, v, 0, h.u + h.s.w / 2 + 0.15, v + 1.36, 0.42, wood(0x101214));
    (STYLE[b.style] ?? block)(c, b, rng); const f = new Face(c, b.poly[b.front], b.poly[(b.front + 1) % b.poly.length], b.y, b.h); if (b.crown) crown(f, b.crown - 1, b.h); if (b.news) ticker(f, STOREY + 0.1, b.news);
  }
  const m = materials(art); const out = []; const add = (pile, material, near) => { if (!pile.n) return; const o = pile.mesh(material); if (near) { o.userData.near = near; o.layers.set(1); } o.castShadow = !near; o.receiveShadow = pile instanceof Glow === false; out.push(o); };
  for (const c of town.far.values()) { add(c.walls, m.wall); add(c.big, m.solid); }
  // Solid parts go before the walls, which take more work and are often behind them.
  for (const o of out) if (o.material === m.solid) o.renderOrder = -0.5;
  for (const w of out.filter((o) => o.material === m.wall)) { const o = new THREE.Mesh(w.geometry, m.depth); o.renderOrder = -1; out.push(o); }
  for (const c of town.near.values()) { add(c.small, m.solid, 90); add(c.iron, m.iron, Math.max(160, 100 / q.detail)); add(c.glow, m.glow, 140); } // railings are never gone before 100 m
  for (const c of town.far.values()) add(c.paint, m.paint, 450); // after the ironwork, which others find by its shape
  out.solid = town.solid; return out;
}

// High buildings are made of parts that stand on each other: they look alike, and only the last one ends in a crown.
function stack(all) {
  for (const b of all) {
    b.root = b; if (b.y < 1) continue; const [x, z] = centre(b.poly); const under = all.find((d) => Math.abs(d.y + d.h - b.y) < 0.1 && inside(d.poly, x, z)); if (!under) continue;
    under.capped = true; if (under.style === b.style) b.root = under.root;
  }
}

// High walls against a lower neighbour: from what height they rise above its roof.
function overlook(all) {
  const low = all.filter((d) => d.y < 1).map((d) => [d, ...centre(d.poly)]);
  for (const b of all) if ((b.style === 'brick' || b.style === 'canal') && b.h > 12) b.free = b.walls.map((w, i) => {
    const p = b.poly[i]; const q = b.poly[(i + 1) % b.poly.length]; const s = side(p, q); if (w !== 'party' || s.len < 5) return Infinity;
    const x = (p[0] + q[0]) / 2 + s.nx; const z = (p[1] + q[1]) / 2 + s.nz; const [d] = low.find(([d, a, c]) => d !== b && Math.hypot(a - x, c - z) < 30 && inside(d.poly, x, z)) ?? []; return d ? d.h + (d.roof === 'flat' ? 1 : 5) : 2.6;
  });
}

// Most big blind walls with open ground before them get a mural: the one whose nearest twin is farthest away.
function gallery(all) {
  const done = []; const blind = (b, w, i, len) => len > 8.4 && b.seed % 8 && (w === 'side' || (b.style === 'flat' && w === 'street' && i !== b.front && len < 14));
  for (const b of all) if (b.h > 13 && b.y < 1 && ['brick', 'canal', 'flat'].includes(b.style)) b.arts = b.walls.map((w, i) => {
    const p = b.poly[i]; const q = b.poly[(i + 1) % b.poly.length]; const s = side(p, q); const [x, z] = [(p[0] + q[0]) / 2 + s.nx * 6, (p[1] + q[1]) / 2 + s.nz * 6]; if (!blind(b, w, i, s.len) || all.some((d) => d !== b && inside(d.poly, x, z))) return 0;
    const gap = DESIGNS.map((_, k) => Math.min(9999 - k, ...done.filter((d) => d.k === k).map((d) => Math.hypot(d.x - x, d.z - z)))); const k = gap.indexOf(Math.max(...gap)); done.push({ k, x, z }); return k + 1;
  });
}

// Letters on the highest flat roofs of the older town, and the news above the shops of a few offices: not near another, and not where a name hangs already.
function highlights(all, signs) {
  const front = (b) => side(b.poly[b.front], b.poly[(b.front + 1) % b.poly.length]).len; const named = (b, y) => signs.some(({ s }) => s.y > y && inside(b.poly, s.x - Math.sin(s.yaw), s.z - Math.cos(s.yaw)));
  const far = (list, b, d) => { const [x, z] = centre(b.poly); if (list.some(([a, c]) => Math.hypot(a - x, c - z) < d)) return false; list.push([x, z]); return true; }; const [roofs, lines] = [[], []];
  for (const b of all.filter((b) => !b.capped && b.y < 1).sort((a, b) => b.h - a.h || a.seed - b.seed)) {
    if (b.roof === 'flat' && b.h > 15 && ['concrete', 'brick'].includes(b.style) && front(b) > 13 && roofs.length < NAMES.length && !named(b, 8) && far(roofs, b, 130)) b.crown = roofs.length;
    if (b.style === 'concrete' && b.shop && front(b) > 16 && lines.length < 6 && !named(b, 4.1) && far(lines, b, 90)) b.news = [0xff8a1e, 0xff3a22, 0x4ae070][lines.length % 3];
  }
}

// Signs that hang in front of a wall of this building.
function signsOn(b, signs) {
  const out = []; const n = b.poly.length;
  b.poly.forEach((p, i) => { const s = side(p, b.poly[(i + 1) % n]); for (const e of signs) { if (e.used) continue; const dx = e.s.x - p[0]; const dz = e.s.z - p[1]; const w = dx * s.nx + dz * s.nz; if (w < 0.2 || w > 0.6) continue; const t = dx * s.ux + dz * s.uz; if (t < 0 || t > s.len || e.s.y < b.y || e.s.y > b.y + b.h) continue; e.used = true; out.push({ s: e.s, side: i, u: s.len - t, f: (c) => new Face(c, p, b.poly[(i + 1) % n], b.y, b.h) }); } });
  return out;
}
