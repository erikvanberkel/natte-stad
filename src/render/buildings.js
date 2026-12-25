// Houses, towers and sheds: from outlines on the ground to meshes.
import * as THREE from 'three';
import { Face, Iron, Solid, Walls } from './mason.js';
import { Fabrics, together } from './fabrics.js';
import { Interiors } from './interiors.js';
import { materials } from './facade.js';
import { block, canal, house } from './houses.js';
import { apartments, offices, podium, shed, tower } from './blocks.js';
import { shopOf } from './shopfronts.js';
import { wood } from './parts.js';
import { centre, rect, side } from '../world/shape.js';
import { S, WORLD } from '../world/layout.js';
import { makeRng } from '../core/util.js';

const STYLE = { canal, brick: block, house, flat: apartments, concrete: offices, glass: tower, plinth: podium, shed };

// Older records are a box without an outline: work out what every side looks onto.
function outline(b, city) {
  if (b.poly) return b;
  const poly = rect(b.x, b.z, b.w, b.d); const front = b.door === 'n' ? 0 : 2;
  const walls = poly.map((p, i) => { const q = poly[(i + 1) % 4]; const s = side(p, q); const at = city.surface((p[0] + q[0]) / 2 + s.nx * 2.5, (p[1] + q[1]) / 2 + s.nz * 2.5); return i === front ? 'street' : at === S.BUILDING ? 'party' : at === S.GRASS ? 'back' : 'street'; });
  return { ...b, poly, walls, front };
}

// How much light of street lamps (red) and shop windows (green) reaches every spot in town.
function lampMap(city) {
  const step = 2; const W = Math.ceil((WORLD.maxX - WORLD.minX) / step); const H = Math.ceil((WORLD.maxZ - WORLD.minZ) / step); const d = new Uint8Array(W * H * 2);
  const spill = (x, z, r, k, c) => {
    const i = (x - WORLD.minX) / step - 0.5; const j = (z - WORLD.minZ) / step - 0.5; const n = r / step;
    for (let b = Math.max(0, Math.ceil(j - n)); b <= Math.min(H - 1, j + n); b++) for (let a = Math.max(0, Math.ceil(i - n)); a <= Math.min(W - 1, i + n); a++) { const q = 1 - ((a - i) ** 2 + (b - j) ** 2) / (n * n); if (q > 0) { const o = (b * W + a) * 2 + c; d[o] = Math.min(255, d[o] + q * q * k); } }
  };
  for (const l of city.lamps) spill(l.x + Math.sin(l.yaw) * 1.7, l.z + Math.cos(l.yaw) * 1.7, 17, 150, 0);
  for (const s of city.signs) spill(s.x + Math.sin(s.yaw) * 2, s.z + Math.cos(s.yaw) * 2, 11, 130, 1);
  const texture = new THREE.DataTexture(d, W, H, THREE.RGFormat); texture.magFilter = texture.minFilter = THREE.LinearFilter; texture.needsUpdate = true;
  return { texture, box: new THREE.Vector4(WORLD.minX, WORLD.minZ, 1 / (W * step), 1 / (H * step)) };
}

// Light that falls through a shop window onto the pavement.
class Glow extends Iron {
  pool(f, u0, u1, color) {
    this.room(4, 6); const y = 0.16 - f.y; const c = wood(color); const out = 4.2;
    for (const [u, w, a, b] of [[u0 - 1.6, out, -1, 1], [u1 + 1.6, out, 1, 1], [u1, 0.02, 0.8, 0], [u0, 0.02, -0.8, 0]]) { const [x, h, z] = f.at(u, y, w); const q = this.corner(x, h, z, 0, 1, 0); this.run[q / 2] = a; this.run[q / 2 + 1] = b; this.tint[q] = c.r; this.tint[q + 1] = c.g; this.tint[q + 2] = c.b; } this.close(4);
  }
}

// Big shapes per 150 m, small ones per 75 m: those are only drawn from nearby.
class Town {
  constructor() { this.far = new Map(); this.near = new Map(); }
  at(x, z) {
    const get = (map, size, make) => { const k = `${Math.floor(x / size)},${Math.floor(z / size)}`; if (!map.has(k)) map.set(k, make()); return map.get(k); };
    return { ...get(this.far, 150, () => ({ walls: new Walls(), big: new Solid() })), ...get(this.near, 75, () => ({ small: new Solid(), iron: new Iron(), glow: new Glow() })) };
  }
}

export function buildingMeshes(city, solid, q) {
  const town = new Town(); const signs = city.signs.map((s) => ({ s, used: false }));
  for (const b of city.buildings.map((r) => outline(r, city))) {
    const [x, z] = centre(b.poly); const rng = makeRng(b.seed * 7919 + Math.round(x * 13 + z * 7)); const c = town.at(x, z); const hung = signsOn(b, signs); const name = hung.find((h) => h.s.y < 4.1); if (name) { b.front = name.side; b.shop = true; }
    b.kind = shopOf(name?.s, rng); (STYLE[b.style] ?? block)(c, b, rng);
    // Names that hang higher than a shop board get one of their own.
    for (const h of hung) if (h !== name) h.f(c).box(c.big, h.u - h.s.w / 2 - 0.15, h.s.y - b.y - 0.68, 0, h.u + h.s.w / 2 + 0.15, h.s.y - b.y + 0.68, 0.42, wood(0x101214));
  }
  const size = q.detail > 0.5 ? 1024 : 512; const fabrics = new Fabrics(size); const rooms = new Interiors(size / 2); const m = materials(fabrics.texture, rooms.rooms.texture, rooms.shops.texture, lampMap(city));
  const out = []; const add = (pile, material, near) => { if (!pile.n) return; const o = pile.mesh(material); if (near) { o.userData.near = near; o.layers.set(1); } o.castShadow = !near; o.receiveShadow = pile instanceof Glow === false; out.push(o); };
  for (const c of town.far.values()) { add(c.walls, m.wall); add(c.big, m.solid); }
  for (const w of out.filter((o) => o.material === m.wall)) { const o = new THREE.Mesh(w.geometry, m.depth); o.renderOrder = -1; o.layers.set(1); out.push(o); }
  for (const c of town.near.values()) { add(c.small, m.solid, 90); add(c.iron, m.iron, 160); add(c.glow, m.glow, 140); }
  // The pictures are painted when the first building is about to be drawn, because that takes a renderer.
  let done = false; const develop = (r, scene, camera) => { if (done) return; done = true; const t = r.getRenderTarget(); together(r, new Map(out.map((o) => [o.material, o.geometry])), camera, scene); fabrics.paint(r); rooms.paint(r); r.setRenderTarget(t); };
  for (const o of out) o.onBeforeRender = develop;
  return out;
}

// Signs that hang in front of a wall of this building.
function signsOn(b, signs) {
  const out = []; const n = b.poly.length;
  b.poly.forEach((p, i) => { const s = side(p, b.poly[(i + 1) % n]); for (const e of signs) { if (e.used) continue; const dx = e.s.x - p[0]; const dz = e.s.z - p[1]; const w = dx * s.nx + dz * s.nz; if (w < 0.2 || w > 0.6) continue; const t = dx * s.ux + dz * s.uz; if (t < 0 || t > s.len || e.s.y < b.y || e.s.y > b.y + b.h) continue; e.used = true; out.push({ s: e.s, side: i, u: s.len - t, f: (c) => new Face(c, p, b.poly[(i + 1) % n], b.y, b.h) }); } });
  return out;
}
