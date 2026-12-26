// Streets, pavements, painted lines, rails, bridge decks and quays.
import * as THREE from 'three';
import { LAND, ROAD, groundMaterial } from './groundshader.js';
import { KIND } from './paving.js';
import { groundMap } from './groundmap.js';
import { GRATE, LID, wear } from './wear.js';
import { bridgeHeight, simple } from '../world/layout.js';
import { CRANE } from '../world/plan.js';
import { Grid, Path, contours, even } from '../world/fields.js';
import { area, inside, inset, side } from '../world/shape.js';
import { CURB, S, WORLD } from '../world/surface.js';
import { dist } from '../core/util.js';

const UP = [0, 1, 0];
const DRY = 64; // added to a kind that lies too high for the mirror of the wet streets

// Which way the corners of a piece of a band face if it is round over its narrow side, or over its length.
const leaning = (x, z) => { const l = Math.hypot(x, 1, z); return [x / l, 1 / l, z / l]; };
function round(e, f, lean, bead, along) {
  return [[e, -1, -1], [f, 1, -1], [f, 1, 1], [e, -1, 1]].map(([{ p: { dx, dz } }, i, j]) => { const k = lean + bead * (along ? i : j); return along ? leaning(dx * k, dz * k) : leaning(-dz * k, dx * k); });
}

// Triangles that carry their own kind of paving. at: metres along and across, T: the direction in which the courses run, n: the way they face, for all corners or for each.
class Patches {
  constructor() { this.p = []; this.n = []; this.k = []; this.at = []; this.t = []; this.i = []; }
  poly(pts, at, kind, T, n = UP, faces = null) {
    const b = this.p.length / 3; pts.forEach((q, i) => { this.p.push(...q); this.n.push(...(n[0].length ? n[i] : n)); this.k.push(kind); this.at.push(...at[i]); this.t.push(...T); });
    if (faces) for (const f of faces) this.i.push(b + f[0], b + f[1], b + f[2]); else for (let i = 1; i < pts.length - 1; i++) this.i.push(b, b + i, b + i + 1);
  }
  // An outline [[x, z], ...] at height y, clockwise on the map, paved in line with its first side.
  flat(poly, kind, y) {
    const { ux, uz } = side(poly[0], poly[1]); const pts = poly.map(([x, z]) => [x, y, z]); const at = poly.map(([x, z]) => [x * ux + z * uz, z * ux - x * uz]);
    this.poly(pts, at, kind, [ux, 0, uz], UP, faces(poly));
  }
  // A band along a path from s0 to s1, between a and b metres right of it, over bridges if need be.
  // across: what the pattern counts as metres across, if not the distance from the path. bead: how far its long edges lean outwards, for light that falls on it as on something round; lean: how far all of it does, to the right or to the far end.
  band(path, s0, s1, a, b, kind, y, { step = 3, high = null, down = 0, across = (d) => d, bead = 0, lean = 0 } = {}) {
    const way = across(b) < across(a) ? -1 : 1; // left of the middle the pattern turns round, so that across still grows to the right of along
    const n = Math.max(1, Math.ceil((s1 - s0) / step)); const row = Array.from({ length: n + 1 }, (_, i) => { const s = s0 + ((s1 - s0) * i) / n; const p = path.at(s, a); const q = path.at(s, b); return { s, p, q, h: y + (high ? high(p.z) : 0) }; });
    for (let i = 0; i < n; i++) {
      const [e, f] = [row[i], row[i + 1]]; const T = [e.p.dx * way, 0, e.p.dz * way]; let N = UP; if (high && Math.abs(f.h - e.h) > 1e-4) { const l = Math.hypot(f.s - e.s, f.h - e.h); N = [(-e.p.dx * (f.h - e.h)) / l, (f.s - e.s) / l, (-e.p.dz * (f.h - e.h)) / l]; }
      this.poly([[e.p.x, e.h, e.p.z], [f.p.x, f.h, f.p.z], [f.q.x, f.h - down, f.q.z], [e.q.x, e.h - down, e.q.z]], [[e.s * way, across(a)], [f.s * way, across(a)], [f.s * way, across(b)], [e.s * way, across(b)]], kind, T, bead ? round(e, f, lean, bead, s1 - s0 < b - a) : N, [[0, 2, 1], [0, 3, 2]]);
    }
  }
  // Upright, from the ground line up: the front looks to the left of the way from p to q.
  wall([ax, az], [bx, bz], y0, y1, s, kind) {
    const { ux, uz, len, nx, nz } = side([ax, az], [bx, bz]); this.poly([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], [[s, y0], [s + len, y0], [s + len, y1], [s, y1]], kind, [ux, 0, uz], [nx, 0, nz], [[0, 2, 1], [0, 3, 2]]);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(this.k, 1)); g.setAttribute('aAt', new THREE.Float32BufferAttribute(this.at, 2)); g.setAttribute('aAlong', new THREE.Float32BufferAttribute(this.t, 3)); g.setIndex(this.i);
    const m = new THREE.Mesh(g, material); m.receiveShadow = true; m.layers.set(1); return m;
  }
}
// Triangles of an outline with holes, front up.
function faces(outer, holes = []) {
  const V = (l) => l.map(([x, z]) => new THREE.Vector2(x, z)); const all = [outer, ...holes].flat(); const f = THREE.ShapeUtils.triangulateShape(V(outer), holes.map(V));
  return f.map(([a, b, c]) => { const [p, q, r] = [all[a], all[b], all[c]]; return (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0 ? [a, b, c] : [a, c, b]; });
}
// Outlines of the area where f(corner) is above zero, with their holes, cut off at the edge of the world.
function regions(f) {
  const g = new Grid(WORLD); const { w, h, v } = g; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; v[k] = i === 0 || j === 0 || i === w - 1 || j === h - 1 ? -0.001 : f(k, WORLD.minX + i, WORLD.minZ + j); }
  const loops = contours(g).filter((l) => l.pts.length > 5).map((l) => { const n = l.pts.length; let far = 0; for (let i = 1; i < n; i++) if (dist(...l.pts[i], ...l.pts[0]) > dist(...l.pts[far], ...l.pts[0])) far = i; const pts = [...simple(l.pts.slice(0, far + 1), 0.025).slice(0, -1), ...simple([...l.pts.slice(far), l.pts[0]], 0.025).slice(0, -1)]; return { pts, size: area(pts), holes: [] }; });
  const outer = loops.filter((l) => l.size > 0).sort((a, b) => a.size - b.size); for (const l of loops) if (l.size < 0) outer.find((o) => o.size > -l.size && inside(o.pts, ...l.pts[0]))?.holes.push(l.pts); return outer;
}

export function buildGround(city, pave) {
  const { kerb, wet } = city; const map = groundMap(city); const root = new THREE.Group();
  // Bridge decks take the place of the street between the ends of their slopes.
  const deck = (x, z) => Math.min(...city.bridges.map((b) => Math.max(Math.abs(x - b.x) - b.deck, Math.abs(z - b.z) - b.reach)));
  const land = regions((k, x, z) => Math.min(kerb.v[k], -wet.v[k], Math.abs(z) < 90 ? deck(x, z) : 9)); const road = regions((k, x, z) => Math.min(-kerb.v[k], Math.abs(z) < 90 ? deck(x, z) : 9));
  const P = []; const N = []; const K = []; const I = [];
  const lay = (r, y, kind) => { const b = P.length / 3; for (const [x, z] of [r.pts, ...r.holes].flat()) { P.push(x, y, z); N.push(0, 1, 0); K.push(kind); } for (const f of faces(r.pts, r.holes)) I.push(b + f[0], b + f[1], b + f[2]); };
  for (const r of land) lay(r, CURB, LAND); for (const r of road) lay(r, 0, ROAD);
  // Beyond the map the same grass goes on to the horizon, with the river in between.
  const far = (x0, z0, x1, z1) => { const b = P.length / 3; for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { P.push(x, CURB, z); N.push(0, 1, 0); K.push(LAND); } I.push(b, b + 2, b + 1, b, b + 3, b + 2); };
  const { minX, maxX, minZ, maxZ } = WORLD; const E = 1600; far(-E, -E, E, minZ + 1); far(-E, maxZ - 1, E, E); const bank = (x, s) => { let z = 0; while (Math.abs(z) < 300 && wet.at(x, z) > 0) z += s; return z; };
  for (const [x, a, b] of [[minX, -E, minX + 1], [maxX, maxX - 1, E]]) { far(a, minZ + 1, b, bank(x, -1)); far(a, bank(x, 1), b, maxZ - 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I);
  const base = new THREE.Mesh(g, groundMaterial({ map, city, pave })); base.receiveShadow = true; base.layers.set(1); base.frustumCulled = false; root.add(base);

  // Upright things and decks hide what is behind them; patches on the ground never fight with it for depth.
  const up = new Patches(); const on = new Patches(); const body = groundMaterial({ map, pave, over: true }); Object.assign(body, { depthWrite: true, polygonOffset: false }); const thin = groundMaterial({ map, pave, over: true });
  for (const r of land) for (const l of [r.pts, ...r.holes]) { let s = 0; for (let i = 0; i < l.length; i++) { const a = l[i]; const b = l[(i + 1) % l.length]; const x = (a[0] + b[0]) / 2; const z = (a[1] + b[1]) / 2; if (kerb.at(x, z) < 0.3 && wet.at(x, z) < -0.5) up.wall(a, b, -0.02, CURB, s, KIND.kerb + DRY); s += dist(...a, ...b); } }
  // Quay walls: brick along the canals, stone along the river, concrete at the terminal.
  for (const l of contours(wet)) { const pts = simple(l.closed ? [...l.pts, l.pts[0]] : l.pts, 0.04); let s = 0; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i + 1], pts[i]]; const d = dist(...a, ...b); const z = (a[1] + b[1]) / 2; const x = (a[0] + b[0]) / 2; const kind = kerb.at(x, z) < 6 ? KIND.brick : z > 0 && x < -160 && x > -425 ? KIND.slabs : KIND.setts; up.wall(a, b, -5, CURB, -s, kind + DRY); s += d; } }
  for (const b of city.bridges) bridgeDeck(up, b);
  // Where a deck begins, land and street both stop half a metre short of its corners.
  for (const b of city.bridges) for (const s of [-1, 1]) for (const t of [-1, 1]) { const x = b.x + s * b.half; const z = (d) => b.z + t * (b.reach + d); up.flat([[x - 1.2, z(-0.2)], [x + 1.2, z(-0.2)], [x + 1.2, z(1.2)], [x - 1.2, z(1.2)]], KIND.cycle + DRY, -0.02); }
  dyke(up, city);
  patches(on, city, map); worn(on, city); marks(on, city);
  const solid = up.mesh(body); const flat = on.mesh(thin); flat.renderOrder = 1; root.add(solid, flat); root.userData.map = map; return root;
}

// The road over a bridge, kerb to kerb, with a footway on either side.
function bridgeDeck(g, b) {
  const path = new Path([[b.x, b.z - b.reach], [b.x, b.z + b.reach]]); const o = { step: 4, high: (z) => bridgeHeight(z - b.z) }; const L = path.len; const tram = b.half > 8;
  const kerb = { ...o, across: (d) => Math.abs(d) - b.half }; // asphalt wears by its distance to the kerb, as it does on land
  const band = (from, to, kind, y = 0.004) => { for (const s of [-1, 1]) { const [p, q] = s > 0 ? [from, to] : [-to, -from]; g.band(path, 0, L, p, q, kind + DRY, y, kind === KIND.asphalt || kind === KIND.cycle ? kerb : o); } };
  band(b.half + 0.16, b.deck, KIND.tiles, CURB); band(b.half, b.half + 0.16, KIND.kerb, CURB); band(b.half - 2.1, b.half, KIND.cycle); band(tram ? 3.4 : 0, b.half - 2.1, KIND.asphalt); if (tram) band(0, 3.4, KIND.slabs);
  for (const s of [-1, 1]) for (let z = -b.reach; z < b.reach; z += 4) { const y0 = bridgeHeight(z); const y1 = bridgeHeight(z + 4); const x = b.x + s * b.half; const q = [[x, y0, b.z + z], [x, y1, b.z + z + 4], [x, y1 + CURB, b.z + z + 4], [x, y0 + CURB, b.z + z]]; g.poly(q, [[z, 0], [z + 4, 0], [z + 4, CURB], [z, CURB]], KIND.kerb + DRY, [0, 0, 1], [-s, 0, 0], s > 0 ? [[0, 1, 2], [0, 2, 3]] : [[0, 2, 1], [0, 3, 2]]); }
}

// The town ends at a dyke with a cycle path on top. The country lies to the right of its line.
// Its outline from the town to the country: metres from the line, height, and what lies on the strip up to the next point.
const DYKE = [[-0.6, 0], [1, 0.24], [2.6, 0.84], [11.4, 4.88], [12.8, 5.38], [14, 5.58], [15, 5.6, true], [18, 5.6], [19, 5.56], [20.4, 5.3], [35, 0.62], [37, 0.16], [39, 0]];
function dyke(g, city) {
  const up = DYKE.map((_, i) => { const [p, q] = [DYKE[Math.max(0, i - 1)], DYKE[Math.min(DYKE.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[1] - q[1]) / l, (q[0] - p[0]) / l]; }); // which way it looks at every point
  let far = 0; const across = DYKE.map(([o, y], i) => (far += i ? Math.hypot(o - DYKE[i - 1][0], y - DYKE[i - 1][1]) : 0));
  for (const l of city.rim) {
    const p = new Path(even(l, 8, false)); const row = Array.from({ length: Math.ceil(p.len / 8) + 1 }, (_, i) => { const s = Math.min(p.len, i * 8); const T = p.at(s); return { s, T, at: DYKE.map(([o, y]) => { const q = p.at(s, o); return [q.x, y + CURB, q.z]; }), n: up.map(([a, b]) => [-T.dz * a, b, T.dx * a]) }; });
    for (let i = 0; i < row.length - 1; i++) { const [e, f] = [row[i], row[i + 1]]; for (let k = 0; k < DYKE.length - 1; k++) g.poly([e.at[k], f.at[k], f.at[k + 1], e.at[k + 1]], [[e.s, across[k]], [f.s, across[k]], [f.s, across[k + 1]], [e.s, across[k + 1]]], (DYKE[k][2] ? KIND.cycle : KIND.grass) + DRY, [e.T.dx, 0, e.T.dz], [e.n[k], f.n[k], f.n[k + 1], e.n[k + 1]], [[0, 2, 1], [0, 3, 2]]); }
  }
}

// Squares, car parks, paths, the terminal's concrete, the grass under the tram and the soil round the trees.
function patches(g, city, map) {
  const y = CURB + 0.004; g.flat(city.terminal, KIND.slabs, y);
  // Shops that stand back from the pavement have it brought up to their door.
  for (const b of city.buildings) {
    if (!b.shop || b.y > 1) continue; const room = b.poly.map((p, i) => { const q = b.poly[(i + 1) % b.poly.length]; return b.walls[i] === 'street' ? city.front.at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : 0; });
    if (Math.max(...room) > 0.8 && Math.max(...room) < 7) g.flat(inset(b.poly, room.map((d) => (d > 0.8 ? -d - 1.2 : 0))) ?? b.poly, KIND.tiles, y);
  }
  for (const q of city.yards) g.flat(q.poly, q.kind === 'parking' ? KIND.lot : KIND.stone, y);
  for (const q of city.paths) { const p = new Path(q.pts); g.band(p, 0, p.len, -q.w / 2, q.w / 2, KIND.gravel, y + 0.002); }
  // The tram runs through grass, and over paving where others cross or get on.
  const { path, nodes, stops, s0, s1 } = city.tram; const cuts = [[-9, s0], [s1, path.len + 9], ...nodes.map((n) => [n.s - n.n.r - 3, n.s + n.n.r + 3]), ...stops.map((s) => [s - 16, s + 16])].sort((a, b) => a[0] - b[0]); let from = cuts[0][1]; const deck = city.bridges[0];
  for (const [a, b] of cuts.slice(1)) { if (a > from) for (const [p, q] of clip(from, a, path.near(deck.x, deck.z - deck.reach).s, path.near(deck.x, deck.z + deck.reach).s)) { g.band(path, p, q, -3.25, 3.25, KIND.grass, 0.004); for (const s of [-1, 1]) g.band(path, p, q, s > 0 ? 3.25 : -3.45, s > 0 ? 3.45 : -3.25, KIND.kerb, 0.006); } from = Math.max(from, b); }
  for (const t of city.trees) { const code = city.surface(t.x, t.z); if (code !== S.WALK && code !== S.PLAZA) continue; const [u, v] = map.way(t.x, t.z); const R = 0.62; const kerb = city.kerb.at(t.x, t.z); const h = (s) => s * (city.kerb.at(t.x - s * 0.5 * v, t.z + s * 0.5 * u) < kerb ? Math.min(R, Math.max(0.36, kerb - 0.21)) : R); g.flat([[-R, h(-1)], [R, h(-1)], [R, h(1)], [-R, h(1)]].map(([a, b]) => [t.x + a * u - b * v, t.z + a * v + b * u]), KIND.soil, y); }
}
// The parts of [a, b] outside [p, q].
const clip = (a, b, p, q) => [[a, Math.min(b, p)], [Math.max(a, q), b]].filter(([x, z]) => z - x > 1);

// Repairs, tar and ironwork, under the painted lines.
const OUTLINE = { lid: Array.from({ length: 20 }, (_, i) => [Math.cos(i * 0.1 * Math.PI) * LID, Math.sin(i * 0.1 * Math.PI) * LID]), grate: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [a * GRATE.long, b * GRATE.wide]) };
const BEAD = 0.45; const COLLAR = 0.1; const DISH = 0.14; // slope at the edges of a bead of tar, width and slope of what lies round a lid
// Round a lid the road slopes down to it: a ring of older asphalt, or in a brick street twelve bricks that run round it.
function collar(g, { x, z, u, v, s, o, half, paved }) {
  const ring = OUTLINE.lid; const n = ring.length; const wide = 1 + COLLAR / LID; const way = Math.sign(o);
  for (let i = 0; i < n; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % n]]; const line = [p, q, q.map((c) => c * wide), p.map((c) => c * wide)]; const flat = line.map(([a, b]) => [x + a * u - b * v, z + a * v + b * u]); const turn = ((i + 0.5) / n) * 2 * Math.PI; const c = Math.cos(turn); const d = Math.sin(turn);
    const lean = line.map(([a, b]) => { const k = -DISH / Math.hypot(a, b); return leaning((a * u - b * v) * k, (a * v + b * u) * k); });
    const at = paved ? line.map(([a, b]) => [(s + a) * way, Math.abs(o + b) - half]) : [[i, COLLAR], [i + 1, COLLAR], [i + 1, 0], [i, 0]].map(([k, r]) => [(k * 2.4) / n, r]);
    g.poly(flat.map(([a, b]) => [a, 0.006, b]), at, paved ? KIND.aged : KIND.gutter, paved ? [u * way, 0, v * way] : [-d * u - c * v, 0, -d * v + c * u], lean, faces(flat));
  }
}
function worn(g, city) {
  const { bands, irons } = wear(city); for (const b of bands) g.band(b.path, b.from, b.to, b.a, b.b, KIND[b.kind], 0.004, { across: (d) => Math.abs(d) - b.half, bead: b.kind === 'tar' ? BEAD : 0, lean: b.lean });
  for (const { x, z, yaw, kind, s, o, half, paved } of irons) { // the middle of the pattern is at 0.4, 0.4
    const u = Math.sin(yaw); const v = Math.cos(yaw); const line = OUTLINE[kind]; const flat = line.map(([a, b]) => [x + a * u - b * v, z + a * v + b * u]); if (kind === 'lid') collar(g, { x, z, u, v, s, o, half, paved });
    g.poly(flat.map(([p, q]) => [p, 0.006, q]), line.map(([a, b]) => [a + 0.4, b + 0.4]), KIND[kind], [u, 0, v], UP, faces(flat));
  }
}

// ---- painted lines and rails ----
function marks(g, city) {
  const W = KIND.paint; const y = 0.012;
  for (const e of city.edges) {
    const { path, half, tram } = e; const small = e.street.kind === 'small'; const s0 = e.cut[0]; const s1 = e.len - e.cut[1]; const o = e.bridge ? { step: 2, high: bridged(city, path.at(e.len / 2).x) } : {}; const kind = e.bridge ? W + DRY : W; const lines = (off, on, gap, w, a = 6) => { for (let s = s0 + a; s + on <= s1 - a; s += on + gap) g.band(path, s, s + on, off - w / 2, off + w / 2, kind, y, o); };
    if (small) { teeth(g, city, e); continue; }
    if (!tram) lines(0, 3, 4.5, 0.14); for (const s of [-1, 1]) lines(s * (half - 2.1), 1.2, 1.2, 0.12);
    for (const [k, n] of [[0, e.a], [1, e.b]]) {
      const at = (d) => (k ? e.len - e.cut[1] - d : e.cut[0] + d); const across = (d0, d1, a, b) => { const p = at(d0); const q = at(d1); g.band(path, Math.min(p, q), Math.max(p, q), a, b, W, y); };
      if (n.legs.length < 3 || e.len < 40) continue; const lane = half - 2.25;
      for (let q = -lane + 0.35; q < lane; q += 1.05) if (!(tram && Math.abs(q) < 3.7)) across(1.1, 4.1, q, q + 0.5);
      const from = tram ? 3.7 : 0.15; if (n.signal) across(4.95, 5.35, k ? from : -lane, k ? lane : -from); else if (city.gives(n, e)) teeth(g, city, e, k);
    }
  }
  const { path, offset } = city.tram; const deck = city.bridges[0]; const high = bridged(city, deck.x); const [on, off] = [-1, 1].map((s) => path.near(deck.x, deck.z + s * deck.reach).s);
  for (const s of [-1, 1]) for (const r of [-0.72, 0.72]) for (const [a, b, k] of [[-0.09, 0.09, KIND.gutter], [-0.035, 0.035, KIND.rail]]) for (const [from, to, dry] of [[2, on, 0], [on, off, DRY], [off, path.len - 2, 0]]) g.band(path, from, to, s * offset + r + a, s * offset + r + b, k + dry, 0.014, { high });
  // The container yard: rails for the cranes, lanes between their legs and a painted slot under every stack.
  const width = (z) => { const x = city.terminal.flatMap(([px, pz], i, l) => { const [qx, qz] = l[(i + 1) % l.length]; return (pz > z) !== (qz > z) ? [px + ((qx - px) * (z - pz)) / (qz - pz)] : []; }); return [Math.min(...x) + 3, Math.max(...x) - 5]; }; // from fence to fence
  const along = (z, a, b, w, kind, h = CURB + 0.012) => g.flat([[a, z - w / 2], [b, z - w / 2], [b, z + w / 2], [a, z + w / 2]], kind, h);
  for (const s of [-1, 1]) { const z = CRANE.z + s * CRANE.legs; along(z, ...width(z), 0.5, KIND.gutter); along(z, ...width(z), 0.09, KIND.rail, CURB + 0.016); }
  for (const o of [-6.3, -2.8, 0.7, 4.2, 7]) { const z = CRANE.z + o; const [a, b] = width(z); for (let x = a + 2; x < b - 3; x += 6) along(z, x, x + 3, 0.12, KIND.paint); }
  for (const c of city.containers) { if (c.y) continue; const u = Math.sin(c.yaw); const v = Math.cos(c.yaw); for (const [a, b, l, w] of [[0, -6.35, 2.72, 0.1], [0, 6.35, 2.72, 0.1], [-1.31, 0, 0.1, 12.8], [1.31, 0, 0.1, 12.8]]) g.flat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const p = a + (i * l) / 2; const q = b + (j * w) / 2; return [c.x + p * v + q * u, c.z - p * u + q * v]; }), KIND.yellow, CURB + 0.01); }
  for (const m of city.markings) { const c = Math.cos(m.yaw); const s = Math.sin(m.yaw); g.flat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [m.x + (a * m.w * c + b * m.d * s) / 2, m.z + (-a * m.w * s + b * m.d * c) / 2]), W, CURB + 0.012); }
}
// How high the road lies at z on the bridge at x.
const bridged = (city, x) => { const b = city.bridges.find((q) => Math.abs(q.x - x) < q.deck); return (z) => (Math.abs(z - b.z) < b.reach ? bridgeHeight(z - b.z) + 0.008 : 0); };
// Shark's teeth: give way, pointing at whoever has to.
function teeth(g, city, e, only = null) {
  for (const [k, n] of [[0, e.a], [1, e.b]]) {
    if ((only !== null && only !== k) || !city.gives(n, e) || (e.oneway && !k)) continue; const s = k ? e.len - e.cut[1] - 0.7 : e.cut[0] + 0.7; const back = k ? -1 : 1; const right = k ? 1 : -1; const lane = e.half - (e.half > 5.5 ? 2.25 : 0.4);
    for (let q = 0.45; q < lane - 0.3; q += 0.75) { const a = e.path.at(s, right * (q - 0.27)); const b = e.path.at(s, right * (q + 0.27)); const c = e.path.at(s + back * 0.75, right * q); const tri = [[a.x, 0.012, a.z], [b.x, 0.012, b.z], [c.x, 0.012, c.z]]; const flip = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z) > 0; g.poly(tri, [[0, 0], [0.5, 0], [0.25, 0.7]], KIND.paint, [a.dx, 0, a.dz], UP, [flip ? [0, 1, 2] : [0, 2, 1]]); }
  }
}

// Things along the water's edge that stand out from the wall.
export function quays(ch, city) {
  for (const l of contours(city.wet)) {
    const p = new Path(even(l.pts, 2, l.closed)); const canal = l.closed && p.len < 700;
    for (let s = 9; s < p.len - 2; s += canal ? 37 : 28) { const q = p.at(s, 0.16); const yaw = Math.atan2(-q.dz, q.dx); if (city.bridges.some((b) => Math.abs(q.x - b.x) < b.deck + 2 && Math.abs(q.z) < 90)) continue; if (canal) { for (let k = 0; k < 7; k++) ch.at(q.x, q.z).box(q.x, -2.5 + k * 0.38, q.z, 0.5, 0.05, 0.14, { color: 0x5b4a3a, metal: 0.4, rough: 0.6 }, yaw); } else ch.at(q.x, q.z).box(q.x, -2.9, q.z, 0.55, 2.9, 0.42, { color: 0x1b1c1d }, yaw); }
  }
}
