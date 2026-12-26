import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCity, S, POI, MASTS, bridgeHeight } from '../src/world/layout.js';
import { StaticWorld, circleVs } from '../src/sim/collide.js';
import { inside } from '../src/world/shape.js';

const city = buildCity();
const name = (code) => Object.keys(S).find((k) => S[k] === code);
const world = new StaticWorld(city.colliders); const near = [];
const hits = (x, z, r) => world.query(x, z, r, near).some((c) => c.kind !== 'ramp' && circleVs(x, z, r, c));
// Every metre of a line of points.
function* along(pts) { for (let k = 1; k < pts.length; k++) { const a = pts[k - 1]; const b = pts[k]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z))); for (let i = 0; i < n; i++) yield { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }; } }

test('every game gets the same city, and its own parked cars', () => {
  const again = buildCity(); assert.equal(again.buildings, city.buildings); assert.notEqual(again.parking, city.parking); assert.deepEqual(again.parking, city.parking); again.parking[0].taken = true; assert.ok(!buildCity().parking[0].taken);
  // A different seed gives different houses in the same streets.
  const other = buildCity(3); assert.notDeepEqual(other.buildings.map((b) => b.color), city.buildings.map((b) => b.color)); assert.equal(other.edges.length, city.edges.length);
});

test('the town is not a grid: streets bend, meet at all angles, and blocks come in all shapes', () => {
  // Directions of all streets, by the metre, in steps of 15 degrees. In a grid two of the six would hold everything.
  const dirs = new Array(6).fill(0); let total = 0; for (const e of city.edges) for (let s = 0; s < e.len; s += 2) { const p = e.path.at(s); const a = ((Math.atan2(p.dx, p.dz) * 180) / Math.PI + 360) % 90; dirs[Math.floor(a / 15)]++; total++; }
  assert.ok(Math.max(...dirs) / total < 0.5, `one direction holds ${((100 * Math.max(...dirs)) / total).toFixed(0)}%`);
  const bent = city.edges.filter((e) => e.len / Math.hypot(e.a.x - e.b.x, e.a.z - e.b.z) > 1.01).length; assert.ok(bent > city.edges.length * 0.2, `only ${bent} streets bend`);
  const legs = new Set(city.nodes.map((n) => n.legs.length)); assert.ok(legs.has(3) && legs.has(4), 'every junction looks alike');
  const sizes = city.blocks.filter((b) => b.area > 500).map((b) => b.area).sort((a, b) => a - b); assert.ok(sizes.at(-3) > sizes[2] * 4, 'every block has the same size');
});

test('every junction can be reached from every other', () => {
  const start = city.nodes[0];
  for (const n of city.nodes) for (const [a, b] of [[start, n], [n, start]]) { const r = city.route(a, b); assert.ok(r, `no route from ${a.x},${a.z} to ${b.x},${b.z}`); let at = a; for (const { e, from } of r.path) { assert.equal(from, at); assert.ok(!e.oneway || from === e.a, 'the wrong way down a one-way street'); at = city.other(e, from); } assert.equal(at, b); }
});

test('no junction is a dead end for traffic', () => {
  for (const e of city.edges) for (const from of e.oneway ? [e.a] : [e.a, e.b]) { const out = city.exits(city.other(e, from), e); assert.ok(out.length > 0, `stuck after street ${e.id}`); for (const o of out) assert.ok(o.e !== e && (!o.e.oneway || o.e.a === city.other(e, from))); }
});

test('traffic lanes run over the street and nothing stands on them', () => {
  for (const e of city.edges) for (const from of e.oneway ? [e.a] : [e.a, e.b]) for (const off of [e.lane, e.bike]) {
    const l = city.lane(e, from, off); assert.ok(l.len > 3, `street ${e.id} is ${l.len.toFixed(1)} m long`);
    for (const { x, z } of along(l.pts)) { const c = city.surface(x, z); assert.ok([S.ROAD, S.BIKE, S.BRIDGE, S.TRAM].includes(c), `street ${e.id} at ${x.toFixed(0)},${z.toFixed(0)} is ${name(c)}`); assert.ok(!hits(x, z, off === e.lane ? 1.2 : 0.5), `something on street ${e.id} at ${x.toFixed(0)},${z.toFixed(0)}`); }
  }
});

test('trams have a clear track, from one end of town to the other', () => {
  const { path, offset, s0, s1, stops } = city.tram; assert.ok(stops.length > 5); for (const s of stops) assert.ok(s > s0 && s < s1);
  for (let s = s0; s < s1; s++) for (const o of [-offset, offset]) { const p = path.at(s, o); assert.ok(!hits(p.x, p.z, 1.3), `something on the rails at ${p.x.toFixed(0)},${p.z.toFixed(0)}`); }
});

test('footpaths go round over the pavement, and cross where there is a crossing', () => {
  assert.ok(city.walks.length > 20);
  for (const w of city.walks) {
    let off = 0; let n = 0; for (let s = 0; s < w.len; s += 2) { const p = w.path.at(s); n++; if ([S.ROAD, S.BIKE, S.TRAM, S.WATER, S.BUILDING].includes(city.surface(p.x, p.z)) || hits(p.x, p.z, 0.25)) off++; } assert.ok(off / n < 0.06, `${off} of ${n} steps on the path round ${w.path.at(0).x.toFixed(0)},${w.path.at(0).z.toFixed(0)} are not on the pavement`);
    for (const c of w.cross) { const a = w.path.at(c.s); const b = c.to.path.at(c.ts); const d = Math.hypot(a.x - b.x, a.z - b.z); assert.ok(d < c.edge.half * 2 + 8, `${d.toFixed(0)} m to the other side`); assert.ok(c.to.cross.some((o) => o.to === w), 'no way back'); }
  }
});

test('houses keep off the street and out of each other', () => {
  const list = city.buildings.filter((b) => b.solid); assert.ok(list.length > 700, `${list.length} buildings`);
  for (const b of list) {
    assert.ok(b.h > 2 && b.walls.length === b.poly.length && b.front < b.poly.length);
    for (const [x, z] of [...b.poly, [b.x, b.z]]) if (Math.abs(x) < 490 && Math.abs(z) < 520) { const c = city.surface(x * 0.98 + b.x * 0.02, z * 0.98 + b.z * 0.02); assert.ok(![S.ROAD, S.BIKE, S.TRAM, S.WATER, S.BRIDGE].includes(c), `a ${b.style} at ${b.x.toFixed(0)},${b.z.toFixed(0)} stands on ${name(c)}`); }
    for (const o of list) if (o !== b && Math.hypot(o.x - b.x, o.z - b.z) < 60) assert.ok(!inside(o.poly, b.x, b.z), `two buildings at ${b.x.toFixed(0)},${b.z.toFixed(0)}`);
  }
});

test('a row of houses follows its street and closes at the corners', () => {
  // Walk past the fronts of the old town: a house wall within reach most of the way.
  const old = city.blocks.filter((b) => b.kind === 'oud' && b.area > 1500); let closed = 0; let total = 0;
  for (const b of old) for (let s = 0; s < b.front.len; s += 2) { const p = b.front.at(s); total++; if (city.surface(p.x + p.nx * 2.5, p.z + p.nz * 2.5) === S.BUILDING) closed++; }
  assert.ok(closed / total > 0.8, `${((100 * closed) / total).toFixed(0)}% of the street front is built`);
});

test('story places, masts and lost umbrellas stand on open ground', () => {
  for (const [k, p] of Object.entries(POI)) if (k !== 'depot') assert.ok(city.walkable(p.x, p.z), `${k} is blocked`);
  for (const [x, z] of MASTS) assert.ok(!hits(x, z, 1) && [S.WALK, S.PLAZA].includes(city.surface(x, z)), `no room for a mast at ${x},${z}`);
  assert.equal(city.umbrellas.length, 20); for (const u of city.umbrellas) assert.ok(city.walkable(u.x, u.z), `umbrella ${u.id} is blocked`);
});

test('solid things keep clear of the roads', () => {
  for (const c of city.colliders) {
    if (c.bridge || c.kind === 'rail') continue;
    const s = city.surface(c.x, c.z);
    assert.ok(s !== S.ROAD && s !== S.BIKE, `${c.kind} on the road at ${c.x},${c.z}`);
  }
});

test('parked cars stand clear of walls and of each other', () => {
  const P = city.parking; assert.ok(P.length > 300, `${P.length} places`);
  P.forEach((p, i) => { assert.ok(!hits(p.x, p.z, 0.9), `something on the parking place at ${p.x.toFixed(0)},${p.z.toFixed(0)}`); assert.ok(!city.isWater(p.x, p.z)); for (let k = 0; k < i; k++) assert.ok(Math.hypot(P[k].x - p.x, P[k].z - p.z) > 2.2, `two parking places at ${p.x.toFixed(0)},${p.z.toFixed(0)}`); });
});

test('the bridges meet the quays, peak mid river and are wide enough', () => {
  assert.ok(bridgeHeight(74) < 0.01); assert.equal(bridgeHeight(0), 8); assert.equal(city.bridges.length, 2);
  for (const b of city.bridges) { for (const s of [-1, 1]) { assert.ok(!city.isWater(b.x, b.z + s * (b.reach + 1)), 'ends in the water'); assert.ok(Math.abs(city.groundHeight(b.x, b.z + s * (b.reach - 0.5))) < 0.05, 'a step at the end'); } assert.equal(city.groundHeight(b.x, b.z), 8); assert.ok(city.isWater(b.x + b.half + 3, b.z), 'no water underneath'); }
});

test('routes into fenced yards use a gate and avoid the container stacks', () => {
  for (const [from, to] of [[POI.home, POI.crane], [POI.snackbar, POI.crane], [POI.workshop, POI.depot], [POI.crane, POI.home]]) {
    const r = [{ x: from.x, z: from.z }, ...city.routePoints(from.x, from.z, to.x, to.z)];
    for (let k = 2; k < r.length; k++) assert.ok(city.lineOfSight(r[k - 1].x, r[k - 1].z, r[k].x, r[k].z), `leg ${k}, ${r[k - 1].x.toFixed(0)},${r[k - 1].z.toFixed(0)} to ${r[k].x.toFixed(0)},${r[k].z.toFixed(0)}, is blocked`);
    assert.ok(Math.hypot(r.at(-1).x - to.x, r.at(-1).z - to.z) < 1);
  }
});

test('every lost umbrella can be reached from a street', () => {
  for (const u of city.umbrellas) {
    const seen = new Set(); const todo = [[u.x, u.z]]; let out = false;
    for (let i = 0; i < todo.length && !out; i++) { const [x, z] = todo[i]; const k = `${Math.round(x * 2)},${Math.round(z * 2)}`; if (seen.has(k) || city.isWater(x, z) || hits(x, z, 0.35)) continue; seen.add(k); out = city.kerb.at(x, z) < 0; todo.push([x + 0.5, z], [x - 0.5, z], [x, z + 0.5], [x, z - 0.5]); }
    assert.ok(out, `umbrella ${u.id} at ${u.x.toFixed(0)},${u.z.toFixed(0)} is walled in`);
  }
});

test('footpaths stay dry, and nothing stands in a gate', () => {
  for (const w of city.walks) for (let s = 0; s < w.len; s += 0.5) { const p = w.path.at(s); assert.ok(!city.isWater(p.x, p.z), `a footpath runs through the water at ${p.x.toFixed(1)},${p.z.toFixed(1)}`); }
  for (const q of city.zones) for (const [a, b] of q.gates) for (const { x, z } of along([a, b].map(([x, z]) => ({ x, z })))) assert.ok(!hits(x, z, 4), `something in the gate at ${x.toFixed(0)},${z.toFixed(0)}`);
});

test('nothing solid stands over the building line', () => {
  for (const c of city.colliders) if (c.poly && c.kind === 'building') for (const [x, z] of c.poly) assert.ok(city.front.at(x, z) > -0.9, `the building at ${c.x.toFixed(0)},${c.z.toFixed(0)} reaches ${(-city.front.at(x, z)).toFixed(1)} m over it at ${x.toFixed(0)},${z.toFixed(0)}`);
});

test('the pond is for wading', () => {
  const p = city.landmarks.find((l) => l.kind === 'pond'); assert.ok(city.footHeight(p.x, p.z) < -0.3); const { footHeight } = city;
  for (let k = 0; k < 40; k++) { let was = footHeight(p.x, p.z); for (let s = 0; s < 1.3; s += 0.01) { const h = footHeight(p.x + Math.cos(k) * p.rx * s, p.z + Math.sin(k) * p.rz * s); assert.ok(Math.abs(h - was) < 0.05, 'a step at the shore'); was = h; } assert.ok(was > 0.1, 'no shore'); }
});

test('the platforms at the tram stops are a step up, and the road beside them is not', () => {
  const { path, platforms, stops } = city.tram; assert.equal(platforms.length, stops.length);
  for (const d of platforms.flat()) {
    assert.ok(d.to - d.from > 11, `only ${(d.to - d.from).toFixed(0)} m long`);
    for (let s = d.from + 0.3; s < d.to; s += 2) for (const [r, y] of [[2.9, 0], [3.2, 0.12], [3.5, 0.12], [3.8, 0.12], [4.1, 0]]) { const p = path.at(s, d.side * r); assert.equal(city.footHeight(p.x, p.z), y, `at ${s.toFixed(0)} m along the line, ${r} m from its middle`); }
  }
});

test('no invisible walls beyond the railings of the bridges', () => {
  for (const b of city.bridges) for (const s of [-1, 1]) for (const e of [-1, 1]) { if (b.kind === 'cableBridge' && e < 0) continue; const [x, z] = [b.x + s * (b.deck + 0.35), b.z + e * (b.reach + 0.6)]; assert.ok(!hits(x, z, 0.3), `at ${x.toFixed(0)}, ${z.toFixed(0)}`); }
});
