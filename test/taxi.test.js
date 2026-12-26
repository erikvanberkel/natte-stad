// Taxi drivers know the way out: when they take fright, or stand behind a car that nobody will ever move, they go round it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { LaneDriver, onLane } from '../src/sim/traffic.js';
import { S } from '../src/world/layout.js';

const DT = 1 / 60; const ROAD = [S.ROAD, S.BIKE, S.BRIDGE, S.TRAM]; const quiet = new Proxy({}, { get: () => () => {} }); const CAR = 4.6; // a sedan and a taxi are equally long
// The same luck every time.
function luck(t, seed) { let a = seed * 7919 + 13; t.mock.method(Math, 'random', () => { a = (a + 0x6D2B79F5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }); }
// A town without traffic, and every lane in it that is long enough to go round something.
function town() {
  const g = new Game({ fx: quiet }); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9; g.trams = [];
  const lanes = g.city.edges.flatMap((e) => (e.oneway ? [e.a] : [e.a, e.b]).map((from) => ({ e, from, l: g.city.lane(e, from, e.lane) }))).filter(({ l }) => l.len > 90); return { g, lanes };
}
// Puts something `at` metres along a lane, with somebody at the wheel or nobody.
function put(g, type, { e, from }, at, speed = null) {
  const bike = type === 'fiets'; const q = onLane(g.city.lane(e, from, bike ? e.bike : e.lane), at); const v = g.addVehicle(type, q.x, q.z, Math.atan2(q.dx, q.dz)); v.y = g.city.groundHeight(q.x, q.z); v.keep = true;
  if (speed !== null) { v.driver = g.makeDriver(v); v.ai = new LaneDriver(g.city, v, e, from, at + 2); v.vx = q.dx * speed; v.vz = q.dz * speed; v.vf = v.speed = speed; } return v;
}
// How far from the middle of its lane something is.
const beside = (l, v) => l.pts.slice(1).reduce((m, b, k) => { const a = l.pts[k]; const [dx, dz] = [b.x - a.x, b.z - a.z]; const u = Math.min(1, Math.max(0, ((v.x - a.x) * dx + (v.z - a.z) * dz) / (dx * dx + dz * dz))); return Math.min(m, Math.hypot(v.x - a.x - dx * u, v.z - a.z - dz * u)); }, 1e9);
// Lets them drive until the taxi is `past` metres beyond that place on the lane, or time is up. Tells how long it took, whom it touched and whether it left the road.
function go(g, taxi, { e, from }, at, { secs = 12, scared = 0, each } = {}) {
  const goal = onLane(g.city.lane(e, from, e.lane), at); const touched = new Set(); let off = false; let wide = 0; const { onHit } = g;
  g.onHit = (a, b, ...rest) => { if (a === taxi || b === taxi) touched.add((a === taxi ? b : a) ?? 'wall'); onHit(a, b, ...rest); };
  g.teleport(taxi.x + 70, taxi.z + 70); let t = 0; let past = null;
  for (; t < secs && past === null; t += DT) {
    if (t < scared) taxi.ai.panic = Math.max(taxi.ai.panic, 0.1); g.peds = []; g.step(DT, { mx: 0, my: 0, yaw: 0 }); each?.(t);
    for (const s of [1, -1]) for (const f of [1, -1]) if (!ROAD.includes(g.city.surface(taxi.x + taxi.sin * f * taxi.hz + taxi.cos * s * taxi.hx, taxi.z + taxi.cos * f * taxi.hz - taxi.sin * s * taxi.hx))) off = true;
    wide = Math.max(wide, beside(g.city.lane(e, from, e.lane), taxi)); if ((taxi.x - goal.x) * goal.dx + (taxi.z - goal.z) * goal.dz > 0) past = t;
  }
  g.onHit = onHit; return { past, touched, off, wide };
}
const where = ({ e, from }) => `${e.name ?? 'street'} ${from.x.toFixed(0)},${from.z.toFixed(0)}`;

test('a scared taxi goes round a car that stands in its way, and does not ram it', (t) => {
  luck(t, 1); const { g, lanes } = town(); const wrong = []; let sum = 0;
  for (const lane of lanes) {
    g.vehicles = []; const at = lane.l.len / 2 - 14; const taxi = put(g, 'taxi', lane, at, 0); const car = put(g, 'sedan', lane, at + 16); g.vehicles = [taxi, car];
    const r = go(g, taxi, lane, at + 16 + 9, { scared: 8 }); sum += r.past ?? 12; if (r.past === null || r.touched.size || r.off) wrong.push(`${where(lane)}: ${r.past === null ? 'stays' : 'past'}${r.touched.size ? ', touches' : ''}${r.off ? ', off the road' : ''}`);
  }
  console.log(`  ${lanes.length} streets, ${(sum / lanes.length).toFixed(1)} s on average, wrong: ${wrong.join('; ') || 'none'}`); assert.ok(lanes.length > 80); assert.deepEqual(wrong, []);
});

test('right behind the bumper it first backs up, then goes round', (t) => {
  luck(t, 2); const { g, lanes } = town(); const wrong = []; let sum = 0;
  for (const lane of lanes) {
    g.vehicles = []; const at = lane.l.len / 2 - 6; const taxi = put(g, 'taxi', lane, at, 0); const car = put(g, 'sedan', lane, at + CAR + 1.7); g.vehicles = [taxi, car];
    const r = go(g, taxi, lane, at + CAR + 1.7 + 9, { scared: 14, secs: 14 }); sum += r.past ?? 14; if (r.past === null || r.touched.size || r.off) wrong.push(`${where(lane)}: ${r.past === null ? 'stays' : 'past'}${r.touched.size ? ', touches' : ''}${r.off ? ', off the road' : ''}`);
  }
  console.log(`  ${lanes.length} streets, ${(sum / lanes.length).toFixed(1)} s on average, wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('it also goes past a whole row of cars that wait', (t) => {
  luck(t, 3); const { g, lanes } = town(); const wrong = [];
  for (const lane of lanes) {
    g.vehicles = []; const at = lane.l.len / 2 - 28; const taxi = put(g, 'taxi', lane, at, 8); const row = [22, 28.5, 35].map((d) => { const v = put(g, 'sedan', lane, at + d); v.driver = g.makeDriver(v); v.ai = { update() { v.brake = 1; } }; return v; }); g.vehicles = [taxi, ...row];
    const r = go(g, taxi, lane, at + 35 + 9, { scared: 8 }); if (r.past === null || r.touched.size || r.off) wrong.push(`${where(lane)}: ${r.past === null ? 'stays' : 'past'}${r.touched.size ? ', touches' : ''}${r.off ? ', off the road' : ''}`);
  }
  console.log(`  ${lanes.length} streets, wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('it lets whoever comes the other way go first', (t) => {
  luck(t, 4); const { g, lanes } = town(); const two = lanes.filter(({ e }) => !e.oneway).filter((_, i) => i % 4 === 0); let n = 0; const wrong = [];
  for (const lane of two) for (const far of [20, 32, 44, 56]) {
    g.vehicles = []; const { e, from, l } = lane; const at = l.len / 2 - 14; const taxi = put(g, 'taxi', lane, at, 6); const car = put(g, 'sedan', lane, at + 16); const other = { e, from: g.city.other(e, from) }; const back = g.city.lane(e, other.from, e.lane).len - at - 16 - far; if (back < 3) continue;
    const met = put(g, 'van', other, back, 10); g.vehicles = [taxi, car, met]; n++; const r = go(g, taxi, lane, at + 16 + 9, { scared: 16, secs: 16 }); if (r.past === null || r.touched.size) wrong.push(`${where(lane)}, ${far} m: ${r.past === null ? 'stays' : 'past'}${r.touched.has(met) ? ', hits who comes' : r.touched.size ? ', touches' : ''}`);
  }
  console.log(`  ${n} meetings, wrong: ${wrong.join('; ') || 'none'}`); assert.ok(n > 50); assert.deepEqual(wrong, []);
});

test('it does not cut off a cyclist beside it', (t) => {
  luck(t, 5); const { g, lanes } = town(); const wrong = [];
  for (const lane of lanes.filter((_, i) => i % 3 === 0)) for (const behind of [-6, 2, 10]) {
    g.vehicles = []; const at = lane.l.len / 2 - 14; const taxi = put(g, 'taxi', lane, at, 6); const car = put(g, 'sedan', lane, at + 16); const bike = put(g, 'fiets', lane, at - behind, 5); g.vehicles = [taxi, car, bike];
    const r = go(g, taxi, lane, at + 16 + 9, { scared: 10 }); if (r.past === null || r.touched.size || !bike.driver) wrong.push(`${where(lane)}, ${behind} m behind: ${r.touched.has(bike) ? 'hits the cyclist' : r.past === null ? 'stays' : 'touches'}`);
  }
  console.log(`  wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('a calm taxi goes round whoever just stands in the street, with or without a driver, and past the queue behind it', (t) => {
  luck(t, 6); const { g, lanes } = town(); const some = lanes.filter((_, i) => i % 3 === 0); const wrong = [];
  for (const lane of some) for (const kind of ['nobody in it', 'a driver', 'a queue']) {
    g.vehicles = []; const at = lane.l.len / 2 - 18; const far = kind === 'a queue' ? 23 : 16; const taxi = put(g, 'taxi', lane, at, 6); const car = put(g, 'sedan', lane, at + far); if (kind !== 'nobody in it') { car.driver = g.makeDriver(car); car.ai = { update() { car.brake = 1; } }; }
    g.vehicles = [taxi, car]; if (kind === 'a queue') put(g, 'sedan', lane, at + 14, 4); const r = go(g, taxi, lane, at + far + 9, { secs: 24 });
    if (r.touched.size || r.off || r.past === null) wrong.push(`${where(lane)}, ${kind}: ${r.past === null ? 'stays' : 'past'}, ${r.wide.toFixed(1)} m aside${r.touched.size ? ', touches' : ''}${r.off ? ', off the road' : ''}`);
  }
  console.log(`  ${some.length} streets, wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('a calm taxi waits its turn behind cars at a red light, and nobody there backs into the car behind', (t) => {
  luck(t, 9); const { g, lanes } = town(); const wrong = []; const lit = lanes.filter(({ l }) => l.to.signal); assert.ok(lit.length > 15);
  for (const lane of lit) {
    // The lights have just turned red, and stay so for ten seconds.
    g.vehicles = []; g.time = 0; while (g.city.light(lane.l.to, lane.e, g.time) !== 'y') g.time += 0.1; while (g.city.light(lane.l.to, lane.e, g.time) !== 'r') g.time += 0.1;
    const end = lane.l.len; const first = put(g, 'sedan', lane, end - 14, 4); const second = put(g, 'sedan', lane, end - 23, 4); const taxi = put(g, 'taxi', lane, end - 32, 4); g.vehicles = [taxi, first, second];
    const r = go(g, taxi, lane, end - 6, { secs: 9.8 }); if (r.past !== null || r.wide > 1 || r.touched.size) wrong.push(`${where(lane)}: ${r.wide.toFixed(1)} m aside${r.touched.size ? ', touches' : ''}`);
  }
  console.log(`  ${lit.length} lights, wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('closed in it waits a moment, then makes room by pushing, and does not calm down before it is out', (t) => {
  luck(t, 8); const { g, lanes } = town(); const wrong = []; const sum = [0, 0]; let most = 0; const some = lanes.filter(({ e }) => !e.oneway).filter((_, i) => i % 8 === 0);
  for (const lane of some) for (const closed of [0, 1]) {
    g.vehicles = []; const at = lane.l.len / 2; const taxi = put(g, 'taxi', lane, at, 0);
    const wait = (d, left) => { const v = put(g, 'sedan', lane, at + d); v.x += v.cos * left; v.z -= v.sin * left; v.driver = g.makeDriver(v); v.ai = { update() { v.brake = 0.6; } }; return v; };
    const front = wait(6.3, 0); g.vehicles = [taxi, front, wait(-6.3, 0), ...(closed ? [-6.3, 0, 6.3, 12.6].map((d) => wait(d, 3)) : [])]; taxi.ai.panic = 5; // as after a blow with an umbrella
    let first = null; const r = go(g, taxi, lane, at + 25, { secs: 50, each: (now) => { if (first === null && front.speed > 0.3) first = now; } }); sum[closed] += r.past ?? 50; most = Math.max(most, r.past ?? 50);
    if (first < 1 || first > 4 || r.past === null) wrong.push(`${where(lane)}, ${closed ? 'on all sides' : 'before and behind'}: ${r.past === null ? 'stays' : `out after ${r.past.toFixed(1)} s`}, pushes from ${first?.toFixed(1) ?? 'no time'}`);
  }
  console.log(`  ${some.length} streets, out after ${sum.map((q) => (q / some.length).toFixed(1)).join(' and ')} s on average, ${most.toFixed(0)} s at most, wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('without a fright a taxi that is closed in pushes nobody', (t) => {
  luck(t, 10); const { g, lanes } = town(); const wrong = [];
  for (const lane of lanes.filter(({ e }) => !e.oneway).filter((_, i) => i % 8 === 0)) {
    g.vehicles = []; const at = lane.l.len / 2; const taxi = put(g, 'taxi', lane, at, 0); const wait = (d, left) => { const v = put(g, 'sedan', lane, at + d); v.x += v.cos * left; v.z -= v.sin * left; v.driver = g.makeDriver(v); v.ai = { update() { v.brake = 0.6; } }; return v; };
    g.vehicles = [taxi, wait(6.3, 0), wait(-6.3, 0), ...[-6.3, 0, 6.3, 12.6].map((d) => wait(d, 3))]; const r = go(g, taxi, lane, at + 25, { secs: 15 }); if (r.touched.size) wrong.push(where(lane));
  }
  console.log(`  wrong: ${wrong.join('; ') || 'none'}`); assert.deepEqual(wrong, []);
});

test('any other driver stays in the lane', (t) => {
  luck(t, 7); const { g, lanes } = town();
  for (const lane of lanes.slice(0, 6)) { g.vehicles = []; const at = lane.l.len / 2 - 14; const one = put(g, 'sedan', lane, at, 6); const car = put(g, 'sedan', lane, at + 16); g.vehicles = [one, car]; const r = go(g, one, lane, at + 16 + 9, { secs: 15 }); assert.ok(r.past === null && r.wide < 1.5, `${where(lane)}: ${r.wide.toFixed(1)} m aside`); }
});
