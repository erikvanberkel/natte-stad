import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCity, S, POI, bridgeHeight } from '../src/world/layout.js';

const city = buildCity();

test('the city is identical on every build', () => {
  const again = buildCity();
  assert.equal(again.buildings.length, city.buildings.length);
  assert.deepEqual(again.raster.slice(0, 200000), city.raster.slice(0, 200000));
});

test('every junction can be reached from every other', () => {
  const start = city.nodes[0];
  for (const n of city.nodes) assert.ok(city.route(start, n).length > 0, `no route to ${n.x},${n.z}`);
});

test('no junction is a dead end for traffic', () => {
  for (const e of city.edges) for (const from of [e.a, e.b]) {
    assert.ok(city.exits(city.other(e, from), city.heading(e, from)).length > 0, `stuck after edge ${e.id}`);
  }
});

test('traffic lanes run over road or bridge, never through buildings', () => {
  for (const e of city.edges) for (const from of [e.a, e.b]) for (const off of [e.lane, e.bike]) {
    const l = city.lane(e, from, off);
    const n = Math.ceil(Math.hypot(l.x1 - l.x0, l.z1 - l.z0));
    for (let k = 0; k <= n; k++) {
      const x = l.x0 + ((l.x1 - l.x0) * k) / n, z = l.z0 + ((l.z1 - l.z0) * k) / n;
      const c = city.surface(x, z);
      assert.ok([S.ROAD, S.BIKE, S.BRIDGE, S.TRAM].includes(c), `edge ${e.id} at ${x},${z} is surface ${c}`);
    }
  }
});

test('story places and lost umbrellas stand on open ground', () => {
  for (const [k, p] of Object.entries(POI)) if (k !== 'depot') assert.ok(city.walkable(p.x, p.z), `${k} is blocked`);
  for (const u of city.umbrellas) assert.ok(city.walkable(u.x, u.z), `umbrella ${u.id} is blocked`);
});

test('solid things keep clear of the roads', () => {
  for (const c of city.colliders) {
    if (c.bridge || c.kind === 'rail') continue;
    const s = city.surface(c.x, c.z);
    assert.ok(s !== S.ROAD && s !== S.BIKE, `${c.kind} on the road at ${c.x},${c.z}`);
  }
});

test('the bridge meets the quay level and peaks mid river', () => {
  assert.ok(bridgeHeight(74) < 0.01);
  assert.equal(bridgeHeight(0), 8);
});

test('routes into fenced yards use a gate and avoid the container stacks', () => {
  for (const [from, to] of [[POI.home, POI.crane], [POI.snackbar, POI.crane], [POI.workshop, POI.depot], [POI.crane, POI.home]]) {
    const r = [{ x: from.x, z: from.z }, ...city.routePoints(from.x, from.z, to.x, to.z)];
    for (let k = 1; k < r.length; k++) assert.ok(r.length < 40 && city.lineOfSight(r[k - 1].x, r[k - 1].z, r[k].x, r[k].z), `leg ${k} is blocked`);
    assert.ok(Math.hypot(r.at(-1).x - to.x, r.at(-1).z - to.z) < 1);
  }
});
