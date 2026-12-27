// The city as plain data: streets, blocks, buildings, props, colliders and a raster of one metre with kinds of ground. Nothing here touches the DOM or Three.js.
import { makeRng, clamp, dist, wrapAngle } from '../core/util.js';
import { BANKS, BLOCKS, BRIDGES, CRANE, DISCO, HULLS, MASTS, POI, SHIP, THEATRE, TRAM, TUNNEL } from './plan.js';
import { BRIDGE_H, CURB, S, WATER_Y, WORLD } from './surface.js';
import { Grid, Path, contours, even, heightAt, streetFields } from './fields.js';
import { area, centre, inside, toSegment } from './shape.js';
import { footpaths, navigation, network } from './nav.js';
import { DISTRICT, GROUND, storyPlaces, terminal } from './districts.js';
import { LOOKOUT } from './lookout.js';
import { Front } from './lots.js';
import { BRICK, PALE, Site } from './site.js';

export { CRANE, CURB, MASTS, POI, S, WATER_Y, WORLD };
const W = WORLD.maxX - WORLD.minX; const H = WORLD.maxZ - WORLD.minZ;
const CANAL = 4.6; // metres from the kerb to the water
const RIM = 27; const SLOPE = 40; // metres from the last fronts to the dyke round the town, and what it needs to lie down in a bend

// Height of a bridge deck, d metres from its middle.
export function bridgeHeight(d) { const r = BRIDGES[0].reach; return Math.abs(d) >= r ? 0 : BRIDGE_H * (0.5 + 0.5 * Math.cos((Math.PI * d) / r)); }

let made = null;
// Building a city takes a moment and it never changes, so games share one. Only what gets taken, the parked cars and bicycles, is their own.
export function buildCity(seed = 1207) {
  if (made?.seed !== seed) made = make(seed);
  return { ...made, parking: made.parking.map((p) => ({ ...p })), bikeRacks: made.bikeRacks.map((p) => ({ ...p })) };
}

function make(seed) {
  const net = network(); const { streets, nodes, edges } = net; const { kerb, front, own } = streetFields(WORLD, streets);
  const raster = new Uint8Array(W * H);
  const city = {
    seed, W, H, raster, nodes, edges, streets, kerb, front, own, blocks: [], buildings: [], colliders: [], ramps: [], lamps: [], trees: [], props: [], signs: [], parking: [], bikeRacks: [], containers: [],
    fences: [], umbrellas: [], landmarks: [], markings: [], paths: [], yards: [], zones: [], bridges: BRIDGES, poi: POI, crane: CRANE,
  };

  // ---- blocks: every piece of land with streets all round it ----
  const site = new Site(city, { kerb, front, own, streets }, makeRng(seed)); const outer = [];
  for (const l of contours(front)) {
    const mine = l.closed && area(l.pts) > 0 ? BLOCKS.find(([x, z]) => inside(l.pts, x, z)) : null; if (!mine) { outer.push(l); continue; }
    const [x, z] = centre(even(l.pts, 4).slice(1)); const xs = l.pts.map((p) => p[0]); const zs = l.pts.map((p) => p[1]);
    const b = { id: city.blocks.length, kind: mine[2], outline: l.pts, front: new Front(l.pts), x, z, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), area: area(l.pts) };
    city.blocks.push(b); site.cells(l.pts, (k) => { site.block[k] = b.id + 1; });
  }
  // The two that are left: the river with its quays and the terminal, and the land outside town.
  const river = outer.find((l) => area(l.pts) > 0); const around = outer.find((l) => area(l.pts) < 0);

  // ---- water: the river and the canals ----
  const north = heightAt(BANKS.north); const south = heightAt(BANKS.south); const wet = new Grid(WORLD); const land = new Grid(WORLD);
  const canal = new Uint8Array(W * H);
  // A canal with its quays, right up to the street.
  for (const b of city.blocks) if (b.kind === 'gracht') site.cells(b.outline, (k) => { for (let j = -7; j <= 7; j++) canal.fill(1, k + j * W - 7, k + j * W + 8); });
  for (let i = 0; i <= W; i++) {
    const x = WORLD.minX + i; const a = north(x); const b = south(x);
    for (let j = 0; j <= H; j++) { const z = WORLD.minZ + j; const k = j * wet.w + i; const c = Math.min(j, H - 1) * W + Math.min(i, W - 1); wet.v[k] = canal[c] ? kerb.v[k] - CANAL : clamp(Math.min(z - a, b - z), -34, 34); land.v[k] = Math.max(a - z, z - b); }
  }
  Object.assign(city, { wet, land, plot: site.block }); Object.assign(site.f, { wet, land });
  const bridge = (x, z) => { for (const b of BRIDGES) if (Math.abs(x - b.x) <= b.deck && Math.abs(z - b.z) < b.reach) return b; return null; };
  city.isWater = (x, z) => wet.at(x, z) > 0 && kerb.at(x, z) > 0 && !bridge(x, z);

  // ---- the raster ----
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i; const q = j * kerb.w + i; const mean = (g) => (g.v[q] + g.v[q + 1] + g.v[q + kerb.w] + g.v[q + kerb.w + 1]) / 4; const d = mean(kerb); const x = WORLD.minX + i + 0.5; const z = WORLD.minZ + j + 0.5;
    if (d < 0) { const s = streets[own[q] - 1]; raster[k] = Math.abs(z) < 90 && bridge(x, z) ? S.BRIDGE : s.kind === 'track' ? S.TRAM : s.kind === 'tram' && d < -6.2 ? S.TRAM : d > (s.kind === 'small' ? -1.6 : -2.1) ? S.BIKE : S.ROAD; continue; }
    if (mean(wet) > 0) { raster[k] = Math.abs(z) < 90 && bridge(x, z) ? S.WALK : S.WATER; continue; }
    const f = mean(front); if (f < 0) { raster[k] = S.WALK; continue; }
    const b = city.blocks[site.block[k] - 1]; const g = b ? GROUND[b.kind] : null;
    if (g) { let code = g[0][1]; for (const [from, c] of g) if (f >= from) code = c; raster[k] = code; } else raster[k] = f < 17 && mean(land) < 26 ? S.PLAZA : S.GRASS;
  }
  city.surface = (x, z) => { const i = Math.floor(x - WORLD.minX); const j = Math.floor(z - WORLD.minZ); return i < 0 || j < 0 || i >= W || j >= H ? S.GRASS : raster[j * W + i]; };

  // ---- everything that stands on it ----
  const fence = simple(quayToQuay(river.pts), 0.35); site.paint([...fence, [fence[fence.length - 1][0], 69], [fence[0][0], 69]], S.YARD); city.terminal = fence;
  storyPlaces(site);
  terminal(site, fence);
  for (const b of city.blocks) DISTRICT[b.kind]?.(site, b);
  for (const l of BRIDGES) { city.landmarks.push({ ...l }); const n = l.kind === 'cableBridge' ? 2 : 0; for (const s of [-1, 1]) site.box(l.x + s * (l.deck + 0.35), l.z - n / 2, 0.7, l.reach * 2 + n, 40, { kind: 'rail', bridge: true }); } // n: the blocks that hold its cables
  outskirts(site, around);
  boats(site);
  trams(city, site, net);
  const { walks, zebras } = footpaths(kerb, net); city.walks = walks; city.zebras = zebras;
  furnish(site);
  umbrellas(site);

  // ---- height queries ----
  city.groundHeight = (x, z) => {
    if (Math.abs(z) < 90) { const b = bridge(x, z); if (b) return bridgeHeight(z - b.z); }
    if (city.isWater(x, z)) return WATER_Y - 3;
    for (const r of city.ramps) { const dx = x - r.x; const dz = z - r.z; const f = dx * r.s + dz * r.c; if (Math.abs(f) <= r.len / 2 && Math.abs(-dx * r.c + dz * r.s) <= r.wid / 2) return ((f + r.len / 2) / r.len) * r.h; }
    return 0;
  };
  // Pavements and the platforms of the tram sit a curb higher, and the pond in the park is knee-deep; only people and wheels care.
  const pond = city.landmarks.find((l) => l.kind === 'pond'); const bed = (x, z) => clamp(1.7 - 2 * ((x - pond.x) / pond.rx) ** 2 - 2 * ((z - pond.z) / pond.rz) ** 2, 0, 0.5);
  const decks = city.tram.platforms.flat(); const { ramp } = TRAM;
  const platform = (x, z) => { for (const d of decks) { if (Math.abs(x - d.x) > 17 || Math.abs(z - d.z) > 17) continue; const q = city.tram.path.near(x, z, d.from - ramp, d.to + ramp); const o = q.side * d.side; if (o > TRAM.deck[0] && o < TRAM.deck[1]) return CURB * clamp(Math.min(q.s - d.from, d.to - q.s) / ramp + 1, 0, 1); } return 0; }; // sloping down at both ends
  city.footHeight = (x, z) => { const g = city.groundHeight(x, z); return kerb.at(x, z) < 0 || (g !== 0 && !(Math.abs(z) < 90 && bridge(x, z))) ? g || platform(x, z) : g + CURB - bed(x, z); };
  // The same for somebody at height y: up on the gallery of the lookout tower there is a second floor.
  city.floorUnder = (x, z, y) => (y > LOOKOUT.floor - 0.8 && dist(x, z, LOOKOUT.x, LOOKOUT.z) < LOOKOUT.edge ? LOOKOUT.floor : city.footHeight(x, z));
  // True if nothing tall stands between two points.
  city.lineOfSight = (ax, az, bx, bz) => { const n = Math.ceil(dist(ax, az, bx, bz) / 2); for (let k = 1; k < n; k++) { const t = k / n; if (city.surface(ax + (bx - ax) * t, az + (bz - az) * t) === S.BUILDING) return false; } return true; };
  city.walkable = site.walkable; city.theatre = facade(city, POI.theatre, THEATRE); city.dweil = facade(city, POI.dweil, DISCO);
  navigation(city, net);
  return city;
}

// The theatre and the disco each take the ground floor of the house behind their address. Last of all, so that everything else stays where it was. size: see THEATRE.
function facade(city, { x, z }, size) {
  const { wide, deep, high } = size; let best = null; for (const { poly } of city.buildings) poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; const l = dist(...a, ...b); const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const s = (x - a[0]) * ux + (z - a[1]) * uz; if (s < wide / 2 || s > l - wide / 2) return; const q = { x: a[0] + ux * s, z: a[1] + uz * s }; q.d = dist(q.x, q.z, x, z); if (!best || q.d < best.d) best = q; });
  const yaw = Math.atan2(x - best.x, z - best.z);
  city.colliders.push({ x: best.x + (Math.sin(yaw) * deep) / 2, z: best.z + (Math.cos(yaw) * deep) / 2, hx: wide / 2, hz: deep / 2, top: high, yaw, sin: Math.sin(yaw), cos: Math.cos(yaw), kind: 'building' });
  return { x: best.x, z: best.z, yaw, ...size };
}
// Drops the points of a line that lie less than `off` metres from the straight way past them.
export function simple(pts, off) {
  const keep = [0]; const cut = (a, b) => { let m = 0; let at = -1; for (let i = a + 1; i < b; i++) { const { d } = toSegment(...pts[i], ...pts[a], ...pts[b]); if (d > m) { m = d; at = i; } } if (m > off) { cut(a, at); keep.push(at); cut(at, b); } };
  cut(0, pts.length - 1); keep.push(pts.length - 1); return keep.map((i) => pts[i]);
}
// Rolls a ball of radius r along the right-hand side of a line, which rounds off every bend that is too tight for it. corners: where the ball lay, the middle of the bend and half its width as seen from there.
function rolled(pts, r) {
  // Both ends go straight on for a while, so that the ball is on its way before it comes to the first bend.
  const [a, b, y, z] = [pts[0], pts[1], pts.at(-2), pts.at(-1)]; const on = (p, q) => { const l = dist(...p, ...q) || 1; return [q[0] + ((q[0] - p[0]) * r * 2) / l, q[1] + ((q[1] - p[1]) * r * 2) / l]; };
  const p = new Path(even([on(b, a), ...pts, on(y, z)], 2, false)); const line = []; const corners = []; let last = null; let lost = false;
  for (let s = 0; s <= p.len; s += 2) {
    const m = p.at(s, r); const { x, z } = p.at(s); if (p.near(m.x, m.z).d < r - 0.3) { lost = true; continue; } const now = { m, yaw: Math.atan2(x - m.x, z - m.z) };
    if (lost && last) {
      const turn = wrapAngle(now.yaw - last.yaw); const n = Math.ceil((Math.abs(turn) * r) / 2); for (let k = 1; k < n; k++) { const t = k / n; const yaw = last.yaw + turn * t; line.push([last.m.x + (m.x - last.m.x) * t + Math.sin(yaw) * r, last.m.z + (m.z - last.m.z) * t + Math.cos(yaw) * r]); }
      corners.push({ x: (last.m.x + m.x) / 2, z: (last.m.z + m.z) / 2, yaw: last.yaw + turn / 2, wide: Math.abs(turn) / 2 });
    }
    line.push([x, z]); last = now; lost = false;
  }
  return { line, corners };
}
// The part of the river's outline that runs round the terminal, from its quay in the west to its quay in the east, one step inside the building line.
function quayToQuay(outline) {
  const n = outline.length; const near = (x, z) => outline.reduce((m, p, i) => (dist(...p, x, z) < dist(...outline[m], x, z) ? i : m), 0); const a = near(-423, 72); const b = near(-162, 72); const part = [];
  const run = (from, to) => { const out = []; for (let i = from; i !== to; i = (i + 1) % n) out.push(outline[i]); return [...out, outline[to]]; }; const p = run(a, b); const q = run(b, a).reverse(); part.push(...(p.some(([, z]) => z > 250) ? p : q));
  return [[part[0][0], 71], ...part.filter(([, z]) => z > 73), [part[part.length - 1][0], 71]];
}

// Houses with their backs to the open country, a green belt, and the dyke.
function outskirts(c, around) {
  const { city, rng } = c; const front = new Front(around.pts); const far = (p) => c.f.land.at(p.x, p.z) > 62 && Math.abs(p.x - 44) > 30;
  const lived = (p) => far(p) && Math.sin(p.x * 0.021 + 1) + Math.sin(p.z * 0.027 + p.x * 0.008) > -0.25; let base = BRICK[0];
  for (const q of c.row({ front }, { width: [6.4, 8.6], depth: 9.5, low: 8, back: 3.6, gap: [[2, 5], 5], corner: false, room: (p, max) => (lived(p) ? c.room(p, max) : 0) })) {
    if (q.walls[3] !== 'party') base = rng.chance(0.2) ? rng.pick(PALE) : rng.pick(BRICK); c.building(q.poly, rng.pick([5.8, 6.2, 9]), { walls: q.walls, front: q.front, style: 'house', roof: rng.chance(0.75) ? 'gable' : 'hip', color: base });
  }
  // The dyke keeps the same distance from the last street all round, less where the world ends sooner, and follows the river out of sight.
  const rim = new Grid(WORLD); for (let k = 0; k < rim.v.length; k++) rim.v[k] = Math.max(Math.min(c.f.front.v[k], c.f.land.v[k]), RIM + 4 + Math.abs(WORLD.minZ + Math.floor(k / rim.w)) - WORLD.maxZ);
  city.rim = contours(rim, RIM).filter((l) => !l.closed).map((l) => {
    const { line, corners } = rolled(simple(l.pts, 0.5), SLOPE); const { front } = c.f;
    // What a rounded corner adds to the town is grass, not farmland.
    for (const q of corners) for (let z = Math.floor(q.z - 80); z < q.z + 80; z++) for (let x = Math.floor(q.x - 80); x < q.x + 80; x++) { const k = (z - front.z0) * front.w + x - front.x0; if (x < front.x0 || z < front.z0 || x >= front.x0 + front.w || z >= front.z0 + front.h || front.v[k] < 29 || dist(x, z, q.x, q.z) < SLOPE - 12) continue; const o = wrapAngle(Math.atan2(x - q.x, z - q.z) - q.yaw); if (Math.abs(o) < q.wide) front.v[k] = 29; }
    return simple(line, 0.2);
  });
  for (const l of city.rim) for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; c.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.6, dist(...a, ...b) + 1.4, 40, { kind: 'edge', yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }); }
  for (const s of [-1, 1]) c.box(s * 494, 0, 2, H, 40, { kind: 'edge' });
  for (let k = 0; k < 900 && city.trees.length < 4000; k++) { const x = rng.range(-490, 490); const z = rng.range(-520, 520); const d = c.f.front.at(x, z); if (c.block[c.k(x, z)] || d < 5 || d > RIM - 3 || c.f.land.at(x, z) < 6 || Math.abs(x - 44) < 12 || city.surface(x, z) !== S.GRASS || !c.clear(x, z, 3)) continue; if (rng.chance(0.55)) c.tree(x, z, rng.range(0.9, 1.7)); }
}

function boats(c) {
  // Houseboats on the river, Sjaan's own first. side: where the quay is; ark: a house on a tray, the others are barges. They keep swimmers out, and so does the gate on each gangway.
  for (const [x, color, side, ark] of [[-100, 0xf2b632, 1], [-60, 0x3f7d74, 1, true], [-20, 0x8f3f3a, 1], [96, 0x2d6a8a, 1, true], [-60, 0xb5442e, -1, true], [-260, 0x4c7a4a, -1], [-220, 0xd8d2c4, -1, true]]) {
    const at = heightAt(side > 0 ? BANKS.south : BANKS.north); const quay = at(x); const z = quay - side * 7; const yaw = -Math.atan2(at(x + 6) - at(x - 6), 12); c.city.landmarks.push({ kind: 'houseboat', x, z, quay, yaw, color, side, ark: !!ark });
    const { long, wide, gate } = HULLS[ark ? 'ark' : 'barge']; const u = side * gate; const v = side * 6.8; const o = { yaw, kind: 'boat' };
    c.box(x, z, long, wide, ark ? 2.4 : 2.2, o); c.box(x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw), 1.2, 0.2, 2.2, o);
  }
  // The ship, its bow, and the chain on its gangway.
  for (const [a, b, z, d, top] of [[SHIP.stern, 34, 0, SHIP.wide, 6], [34, 46, 0, 14, 6], [SHIP.gate - 0.55, SHIP.gate + 0.55, 19.6, 0.2, 2.2]]) c.box(SHIP.x + (a + b) / 2, SHIP.z + z, b - a, d, top, { kind: 'boat' });
}

function trams(city, c, net) {
  const { inner, outer, front, seen, end } = TUNNEL;
  const path = net.tram; const at = (x, z) => path.near(x, z).s; city.tram = { path, offset: TRAM.offset, stops: TRAM.stops.map(([x, z]) => at(x, z)), s0: 8, s1: path.len - 8, nodes: net.nodes.filter((n) => n.legs.some((e) => e.tram)).map((n) => ({ n, s: at(n.x, n.z), e: n.legs.find((e) => e.tram) })) };
  // Two platforms at every stop, as long as the crossings allow, on the side where the doors open: which side of the line, from where, to where, and their middle.
  const { stops, nodes } = city.tram; city.tram.platforms = stops.map((s) => [1, -1].map((side) => {
    let [a, b] = side > 0 ? [s - 27, s + 1] : [s - 1, s + 27]; for (const n of nodes) { const r = n.n.r + 6; if (n.s < s && n.s + r > a) a = n.s + r; if (n.s > s && n.s - r < b) b = n.s - r; }
    if (b - a < 14) { if (side > 0) b = Math.max(b, a + 14); else a = Math.min(a, b - 14); } const { x, z } = path.at((a + b) / 2); return { side, from: a + 1.2, to: b - 1.2, x, z };
  }));
  for (const s of [-1, 1]) { const p = path.at(s < 0 ? 8 : path.len - 8); const yaw = Math.atan2(p.dx * s, p.dz * s); city.landmarks.push({ kind: 'portal', x: p.x, z: p.z, yaw }); const q = (a, b) => [p.x + a * Math.cos(yaw) + b * Math.sin(yaw), p.z - a * Math.sin(yaw) + b * Math.cos(yaw)]; for (const e of [-1, 1]) c.box(...q((e * (inner + outer)) / 2, (front + end) / 2), outer - inner, end - front, 8, { yaw }); for (const b of [seen, end - 0.5]) c.box(...q(0, b), 14, 1, 8, { yaw }); c.paint([q(-outer, seen - 0.5), q(outer, seen - 0.5), q(outer, end), q(-outer, end)], S.BUILDING); }
}

// Lamps, trees, bins and bicycle racks along the kerbs, benches and bollards along the water.
function furnish(c) {
  const { city, rng } = c; const { kerb, front, wet } = c.f; const crossing = (x, z) => city.nodes.some((n) => dist(x, z, n.x, n.z) < n.r + 7) || city.ramps.some((r) => dist(x, z, r.x, r.z) < 13) || city.zones.some((q) => q.gates.some(([g]) => dist(x, z, ...g) < 11));
  const deck = (x, z) => BRIDGES.some((b) => Math.abs(z - b.z) < b.reach && Math.abs(x - b.x) < b.deck + 3); // the bridges have lamps of their own
  c.ramp(-250, -72, Math.PI / 2 + 0.03, 11, 4.6, 2.1); c.ramp(300, 71, -Math.PI / 2 + 0.05, 11, 4.6, 2.1);
  for (const b of BRIDGES) for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) city.lamps.push({ x: b.x + s * (b.half + 0.55), z: b.z + k * 20, y: bridgeHeight(k * 20), yaw: s > 0 ? -Math.PI / 2 : Math.PI / 2, fixed: true });
  for (const l of contours(kerb, 0.7)) {
    const path = new Path(even(l.pts, 2, l.closed)); let k = 0;
    for (let s = 3; s < path.len; s += 7, k++) {
      const p = path.at(s); const street = c.street(p.x, p.z); if (!street || street.kind === 'track' || crossing(p.x, p.z) || deck(p.x, p.z)) continue; const code = city.surface(p.x, p.z); if (code !== S.WALK && code !== S.PLAZA && code !== S.YARD) continue;
      const yaw = Math.atan2(p.dz, -p.dx); const leafy = Math.sin(path.len * 7.3 + Math.floor(s / 90) * 2.1) > -0.35; // the land is on the right, the street on the left
      if (k % 4 === 0) city.lamps.push({ x: p.x, z: p.z, y: 0, yaw }); else if (k % 4 === 2 && leafy) c.tree(p.x, p.z, rng.range(0.7, 0.95)); else if (rng.chance(0.13)) c.prop('bin', p.x, p.z, yaw); else if (rng.chance(0.12)) c.prop('bollard', p.x, p.z);
      else if (rng.chance(0.1)) { c.prop('rack', p.x, p.z, yaw); city.bikeRacks.push({ x: p.x, z: p.z, yaw: yaw + Math.PI / 2 }); }
    }
  }
  // Along the water: bollards at the edge, benches and trees on the wider quays. The terminal has no time for that.
  const docks = (x, z) => city.landmarks.some((l) => l.kind === 'houseboat' && Math.abs(l.x - x) < 14 && Math.abs(l.quay - z) < 8) || (z > 0 && x < -156) || Math.abs(x - 40) < 16 || Math.abs(x + 430) < 13 || Math.abs(x) > 440 || city.ramps.some((r) => dist(x, z, r.x, r.z) < 13);
  for (const l of contours(wet, -1.3)) { const path = new Path(even(l.pts, 2, l.closed)); const canal = l.closed && path.len < 500; let k = 0; for (let s = 4; s < path.len; s += canal ? 11 : 9, k++) { const p = path.at(s); if (!docks(p.x, p.z) && kerb.at(p.x, p.z) > 1 && city.surface(p.x, p.z) !== S.BUILDING) { if (canal && k % 2) c.tree(p.x, p.z, rng.range(0.8, 1.1)); else c.prop('bollard', p.x, p.z); } } }
  for (const l of contours(wet, -5.5)) { const path = new Path(even(l.pts, 2, l.closed)); let k = 0; for (let s = 12; s < path.len; s += 17, k++) { const p = path.at(s); if (docks(p.x, p.z) || front.at(p.x, p.z) < 1 || city.surface(p.x, p.z) !== S.PLAZA) continue; const yaw = Math.atan2(-p.dz, p.dx); if (k % 2) c.prop('bench', p.x, p.z, yaw); else c.tree(p.x, p.z, rng.range(0.8, 1.2)); } }
}

// Twenty lost umbrellas, each at the nearest place to these where a person can stand.
function umbrellas(c) {
  const spots = [[-100, 76], [80, -76], [-245, -130], [-330, -330], [-22, -392], [92, -232], [167, -150], [339, -242], [440, -330], [-462, -300], [-290, 270], [-398, 77], [62, 240], [365, 122], [238, 440], [452, 300], [-58, 312], [-210, 330], [112, 336], [430, 84]];
  for (const [sx, sz] of spots) { let x = sx; let z = sz; for (let k = 0; k < 900 && !c.walkable(x, z); k++) { const a = k * 2.4; x = sx + Math.cos(a) * k * 0.1; z = sz + Math.sin(a) * k * 0.1; } c.city.umbrellas.push({ x, z, id: c.city.umbrellas.length }); }
}
