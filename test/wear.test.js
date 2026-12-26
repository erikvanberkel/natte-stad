import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCity, S } from '../src/world/layout.js';
import { TRAM } from '../src/world/plan.js';
import { KIND } from '../src/render/paving.js';
import { GRATE, wear } from '../src/render/wear.js';

const city = buildCity(); const { bands, irons } = wear(city); const near = (x, z, q) => Math.hypot(x - q.x, z - q.z);
const lids = irons.filter((i) => i.kind === 'lid'); const drains = irons.filter((i) => i.kind === 'grate'); const repairs = bands.filter((b) => b.kind !== 'tar');
// Points all over a band, its edges included.
function* over({ path, from, to, a, b }) { const n = Math.max(2, Math.ceil(to - from)); for (let i = 0; i <= n; i++) for (const o of [a, (a + b) / 2, b]) yield path.at(from + ((to - from) * i) / n, o); }

test('the same streets are worn in the same places every time, and there is enough of it', () => {
  const again = wear(city); const plain = (l) => l.map(({ from, to, a, b, kind }) => [from, to, a, b, kind]); assert.deepEqual(again.irons, irons); assert.deepEqual(plain(again.bands), plain(bands));
  assert.ok(drains.length > 150, `${drains.length} drains`); assert.ok(lids.length > 60, `${lids.length} lids`); assert.ok(repairs.length > 40, `${repairs.length} repairs`);
});

test('every kind of ground keeps its number, and those of repairs and ironwork exist', () => {
  assert.equal(KIND.asphalt, 0); assert.equal(KIND.lot, 19); for (const n of Object.values(KIND)) assert.ok(n < 64);
  for (const { kind } of [...bands, ...irons]) assert.ok(KIND[kind] > KIND.lot, kind);
});

test('drains lie in the gutter, lids in the road clear of the lines and of each other', () => {
  for (const { x, z } of lids) { const c = city.surface(x, z); assert.ok(c === S.ROAD, `lid on kind ${c} at ${x.toFixed(0)},${z.toFixed(0)}`); } // drains lie nearer to the kerb than the metres of the raster can tell
  for (const { x, z, yaw } of drains) for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const u = Math.sin(yaw); const v = Math.cos(yaw); const a = i * GRATE.long; const b = j * GRATE.wide; const k = city.kerb.at(x + a * u - b * v, z + a * v + b * u); assert.ok(k < -0.01 && k > -0.42, `drain ${k.toFixed(2)} m from the kerb at ${x.toFixed(0)},${z.toFixed(0)}`);
  }
  for (const [i, l] of lids.entries()) {
    const { e, side } = city.nearestEdge(l.x, l.z); const o = Math.abs(side); assert.ok(o > 0.5, `lid ${o.toFixed(2)} m from the middle`); if (e.half > 5.5) assert.ok(e.half - 2.1 - o > 0.5, `lid on the line of the cycle path, ${o.toFixed(2)} m from the middle`);
    for (const m of lids.slice(i + 1)) assert.ok(near(l.x, l.z, m) > 5, 'two lids side by side');
  }
});

test('crossings, ramps, bridges, rails and platforms are left alone', () => {
  const clear = ({ x, z }, what) => {
    for (const r of city.ramps) assert.ok(near(x, z, r) > 13, `${what} under a ramp`); for (const b of city.bridges) assert.ok(Math.abs(x - b.x) > b.deck || Math.abs(z - b.z) > b.reach, `${what} on a bridge`);
    const t = city.tram.path.near(x, z); assert.ok(t.d > TRAM.deck[1], `${what} on the tramway, ${t.d.toFixed(2)} m from its middle`);
  };
  // Zebras, stop lines and teeth lie within 5.4 m of the kerb of the crossing.
  const past = (e, from, to, what) => assert.ok(from > e.cut[0] + 5.9 && to < e.len - e.cut[1] - 5.9, `${what} on the lines before a crossing, street ${e.id} at ${from.toFixed(1)}`);
  for (const { x, z, kind } of irons) { const n = city.nearestEdge(x, z); past(n.e, n.s, n.s, kind); } for (const { path, from, to, kind } of bands) past(city.edges.find((e) => e.path === path), from, to, kind);
  for (const i of irons) clear(i, i.kind); for (const b of bands) for (const p of over(b)) { clear(p, b.kind); assert.ok(city.kerb.at(p.x, p.z) < 0.02, `${b.kind} over the kerb at ${p.x.toFixed(1)},${p.z.toFixed(1)}`); }
});

test('repairs keep off the painted lines, and out of each other', () => {
  for (const { a, b, half, from, to, kind } of bands) {
    assert.ok(a < b && from < to, kind); const [near, far] = a > 0 ? [a, b] : [-b, -a]; assert.ok(a * b > 0 && near > 0.1, `${kind} on the middle line`); const line = half - 2.1; const gap = to - from < 0.95 ? 0 : 0.06; // only a trench goes under the line of the cycle path
    if (kind !== 'tar') assert.ok(far <= line - gap + 1e-9 || near >= line + gap - 1e-9, `${kind} from ${near.toFixed(2)} to ${far.toFixed(2)} m, the line is at ${line.toFixed(2)}`);
  }
  for (const [i, p] of repairs.entries()) for (const q of repairs.slice(i + 1)) if (p.path === q.path) assert.ok(p.to <= q.from || q.to <= p.from || p.b <= q.a + 1e-9 || q.b <= p.a + 1e-9, `two repairs in one place, ${p.from.toFixed(1)} and ${q.from.toFixed(1)}`);
});
