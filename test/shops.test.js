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

test('what hangs beside a door hangs on its wall, and no gate opens into the neighbours', (t) => {
  const city = buildCity(); const box = t.mock.method(Face.prototype, 'box'); const patch = t.mock.method(Face.prototype, 'patch'); buildingMeshes(houses(city), { detail: 1 }, {});
  // Lanterns, numbers and names: small things at eye height, flat on the wall.
  const small = box.mock.calls.filter(({ this: f, arguments: [, u0, v0, w0, u1, v1, w1] }) => f.len > 2 && u1 - u0 < 0.5 && v1 - v0 < 0.6 && v0 > 1.2 && v1 < 3 && w0 >= 0 && w0 < 0.01 && w1 < 0.06);
  const past = small.filter(({ this: f, arguments: [, u0, , , u1] }) => u0 + u1 < 0 || u0 + u1 > 2 * f.len); assert.ok(small.length > 400, `only ${small.length} things`); assert.equal(past.length, 0, `${past.length} hang beside their wall`);
  const inside = (poly, x, z) => { let d = 1e9; poly.forEach(([ax, az], i) => { const [bx, bz] = poly[(i + 1) % poly.length]; d = Math.min(d, Math.abs((bx - ax) * (z - az) - (bz - az) * (x - ax)) / Math.hypot(bx - ax, bz - az)); }); let odd = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[i]; const [bx, bz] = poly[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd; } return odd ? d : 0; };
  const gates = patch.mock.calls.filter(({ arguments: [, , , , look] }) => look.w > 2 && look.h > 3 && look.cloth !== undefined && !look.sill); const shut = gates.filter(({ this: f, arguments: [u0, , u1] }) => { const [x, y, z] = f.at((u0 + u1) / 2, 0, 0.05); return y < 1 && city.buildings.some((b) => b.poly && b.y < 1 && Math.hypot(b.x - x, b.z - z) < 90 && inside(b.poly, x, z) > 0.02); });
  assert.ok(gates.length > 40, `only ${gates.length} gates`); assert.equal(shut.length, 0, `${shut.length} gates open into a wall`);
});
