// Street furniture that the player bumps into.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bulk, slab } from '../src/render/bulk.js';
import { StaticWorld, circleVs } from '../src/sim/collide.js';
import { Game } from '../src/sim/game.js';

const DT = 1 / 60; const input = (o = {}) => ({ mx: 0, my: 0, yaw: 0, jump: false, run: false, enter: false, use: false, attack: false, aim: false, brolly: false, ...o });
// Upright walls as a geometry: each from [x, z] to [x, z], between two heights.
function walls(list) { const p = []; for (const [x0, z0, x1, z1, y0, y1] of list) p.push(x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y0, z0, x1, y1, z1, x0, y1, z0); return { attributes: { position: { array: p } } }; }
const inside = (boxes, x, z) => boxes.some((b) => Math.abs(x - b.x) <= b.hx + 1e-6 && Math.abs(z - b.z) <= b.hz + 1e-6);

test('a closed thing is solid inside, and a shelter is open at the front', () => {
  const cabinet = bulk(walls([[-0.5, -0.2, 0.5, -0.2, 0, 1.2], [0.5, -0.2, 0.5, 0.2, 0, 1.2], [0.5, 0.2, -0.5, 0.2, 0, 1.2], [-0.5, 0.2, -0.5, -0.2, 0, 1.2]]));
  assert.ok(inside(cabinet, 0, 0), 'somebody fits in the cabinet'); assert.ok(!inside(cabinet, 0, 0.5) && !inside(cabinet, 0.8, 0)); assert.ok(cabinet.every((b) => b.top > 1.1 && b.top < 1.25));
  const shelter = bulk(walls([[-2, -0.7, 2, -0.7, 0, 2.3], [-2, -0.7, -2, 0.7, 0, 2.3], [2, -0.7, 2, 0.7, 0, 2.3]]));
  assert.ok(inside(shelter, 0, -0.7) && inside(shelter, 2, 0)); assert.ok(!inside(shelter, 0, 0) && !inside(shelter, 0, 0.7), 'nobody can shelter');
});

test('what lies low or hangs high is in nobody\'s way', () => {
  assert.deepEqual(bulk(walls([[-1, 0, 1, 0, 0, 0.2], [-1, 0, 1, 0, 1.9, 2.6]])), []);
});

test('the player bumps into furniture, but not when it has been knocked over, and a new game keeps it', () => {
  const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = g.player; const e = g.city.edges.find((q) => q.street.kind === 'main' && q.len > 60) ?? g.city.edges[0]; const { x, z } = e.path.at(e.len / 2, 0);
  const thing = { y: 0, hit: false }; g.clutter = new StaticWorld([{ x, z: z + 1.5, hx: 1, hz: 0.1, top: 3, yaw: 0, of: thing }]);
  const walk = () => { g.teleport(x, z); p.vx = p.vz = 0; for (let t = 0; t < 1.5; t += DT) { g.cutscene = null; g.story.run = null; g.step(DT, input({ my: 1, run: true })); } return p.z - z; };
  assert.ok(walk() < 1.2, 'she walks through it'); thing.hit = true; assert.ok(walk() > 2, 'it still stands there after it was knocked over');
  const { clutter } = g; g.restart(null); assert.equal(g.clutter, clutter);
});

test('something straight is solid from end to end, unless it lies low or hangs high', () => {
  const b = slab([2, 3], [2, 7], 0.4, 0, 1.2); assert.deepEqual([b.x, b.z, b.hx, b.hz, b.top], [2, 5, 2, 0.2, 1.2]);
  const w = new StaticWorld([b]); const hit = (x, z) => w.query(x, z, 1, []).some((c) => circleVs(x, z, 0.1, c)); assert.ok(hit(2, 3.1) && hit(2, 6.9) && hit(2.2, 5), 'it has holes'); assert.ok(!hit(2.5, 5) && !hit(2, 7.3), 'it lies the wrong way round');
  assert.equal(slab([0, 0], [4, 0], 0.4, 0, 0.4), null); assert.equal(slab([0, 0], [4, 0], 0.4, 1.9, 2.4), null); assert.equal(slab([0, 0], [4, 0], 0.4, 0, 3).top, 3);
});

test('she jumps over a fence that she cannot walk through, also out of a closed garden, but not over a wall', () => {
  const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = g.player; const e = g.city.edges.find((q) => q.street.kind === 'main' && q.len > 60) ?? g.city.edges[0]; const { x, z } = e.path.at(e.len / 2, 0);
  const yard = (top) => { const [a, b, c, d] = [[x - 2, z - 2], [x + 2, z - 2], [x + 2, z + 2], [x - 2, z + 2]]; g.clutter = new StaticWorld([[a, b], [b, c], [c, d], [d, a]].map(([q, r]) => slab(q, r, 0.1, 0, top))); };
  const go = (yaw, run, jump, at = 1.2) => { g.teleport(x, z); p.vx = p.vz = 0; for (let t = 0; t < 2.5; t += DT) { g.cutscene = null; g.story.run = null; g.step(DT, input({ my: 1, yaw, run, jump: jump && t > at && t < at + DT * 1.5 })); } return Math.max(Math.abs(p.x - x), Math.abs(p.z - z)); };
  for (const top of [0.9, 1.92]) { yard(top); for (const run of [false, true]) for (const yaw of [0, Math.PI / 2, Math.PI, 0.4]) { assert.ok(go(yaw, run, false) < 1.75, `she walks through a fence of ${top} m`); assert.ok(go(yaw, run, true) > 2.3, `a fence of ${top} m keeps her in, ${run ? 'running' : 'walking'} at ${yaw}`); assert.ok(p.up && !p.airborne); } }
  yard(1.92); for (const at of [0.12, 0.16, 0.2, 0.25]) assert.ok(go(0, true, true, at) > 2.3, `running at a fence and jumping after ${at} s, she bounces off`);
  yard(3); assert.ok(go(0, true, true) < 1.75, 'she jumps over a wall of three metres');
});
