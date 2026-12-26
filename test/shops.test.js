// The shops in the houses of the town and in the market hall.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCity } from '../src/world/layout.js';
import { buildingMeshes } from '../src/render/buildings.js';
import { houses } from '../src/render/landmarks.js';
import { Face } from '../src/render/mason.js';
import { doorstep, shops } from '../src/render/places.js';
import { GOODS, STALLS } from '../src/render/goods.js';

const PORCH = -0.7; // how far a shop door stands back
// How far a spot is from the wall between two points.
function away([x, z], [ax, az], [bx, bz]) { const [u, v] = [bx - ax, bz - az]; const t = Math.max(0, Math.min(1, ((x - ax) * u + (z - az) * v) / (u * u + v * v))); return Math.hypot(x - ax - u * t, z - az - v * t); }

// Every shop door in town: where it is, and in which wall of which house.
function doors(t, city) {
  const shift = t.mock.method(Face.prototype, 'shift'); buildingMeshes(houses(city), { detail: 1 }, {}); const all = city.buildings.filter((b) => b.y < 1 && b.poly);
  return shift.mock.calls.filter(({ arguments: [, up, back] }) => up < 0.1 && back === PORCH).map(({ this: f, arguments: [u, , , w] }) => {
    const [x, , z] = f.at(u + w / 2, 0); let best = { d: 9 }; for (const b of all) if (Math.hypot(b.x - x, b.z - z) < 60) b.poly.forEach((p, i) => { const d = away([x, z], p, b.poly[(i + 1) % b.poly.length]); if (d < best.d) best = { d, b, i }; });
    return { x, z, ...best };
  });
}

test('every shop has one door, and it is where the things on the pavement leave room for it', (t) => {
  const city = buildCity(); const list = doors(t, city); assert.ok(list.length > 300, `only ${list.length} shop doors`); const wrong = [];
  // In a block from around 1900 the whole ground floor is one shop.
  const blocks = city.buildings.filter((b) => b.style === 'brick' && b.shop && b.y < 1); for (const b of blocks) { const n = list.filter((q) => q.b === b).length; if (n !== 1) wrong.push(`${n} doors in the shop at ${b.x.toFixed()}, ${b.z.toFixed()}`); }
  let seen = 0; for (const q of shops(city)) {
    if (q.door === null) continue; const [x, z] = doorstep(q, 0); const near = list.filter(({ b, i }) => i === b.front && Math.hypot(b.x - q.s.x, b.z - q.s.z) < 40 && away([q.s.x, q.s.z], b.poly[i], b.poly[(i + 1) % b.poly.length]) < 0.6).map((d) => Math.hypot(d.x - x, d.z - z)); if (!near.length) continue; // the door is round the corner
    seen++; if (Math.min(...near) > 0.7) wrong.push(`${q.s.text}: the door is ${Math.min(...near).toFixed(1)} m from where it should be`);
  }
  assert.ok(blocks.length > 100 && seen > 150, `${blocks.length} blocks, ${seen} names`); assert.deepEqual(wrong, []);
});

test('what lies on the stalls of the market is what their names say', () => {
  const city = buildCity(); assert.equal(city.props.filter((p) => p.kind === 'stall').length, STALLS.length); for (const [goods, name] of STALLS) assert.ok(GOODS[goods], `nothing to sell under ${name}`);
});
