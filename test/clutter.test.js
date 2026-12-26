// Street furniture that the player bumps into.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bulk } from '../src/render/bulk.js';
import { StaticWorld } from '../src/sim/collide.js';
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
