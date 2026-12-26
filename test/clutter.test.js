// Street furniture that the player bumps into.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bulk, slab } from '../src/render/bulk.js';
import { StaticWorld, circleVs } from '../src/sim/collide.js';
import { Game } from '../src/sim/game.js';
import { collideStatic, stepVehicle } from '../src/sim/vehicle.js';
import { car, track } from './drive.js';
import { straight } from './places.js';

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

test('whoever jumps onto a parked car or a hedge slides off it', () => {
  const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = g.player; const e = g.city.edges.find((q) => q.street.kind === 'main' && q.len > 60) ?? g.city.edges[0]; const { x, z } = e.path.at(e.len / 2, 0);
  // Runs at something that begins 5 m ahead and jumps this far before it. Returns the longest way she goes in a single step.
  const leap = (before) => { g.teleport(x, z); p.vx = p.vz = 0; let most = 0; let up = false; for (let i = 0; i < 150; i++) { g.cutscene = null; g.story.run = null; const jump = !up && 5 - (p.z - z) < before; up ||= jump; const [a, b] = [p.x, p.z]; g.step(DT, input({ my: 1, run: true, jump })); most = Math.max(most, Math.hypot(p.x - a, p.z - b)); } assert.ok(up, 'she never jumped'); return most; };
  for (const type of ['hatch', 'sedan']) for (const yaw of [0, Math.PI / 2]) for (let before = 0.6; before < 3.8; before += 0.4) { const v = g.addVehicle(type, x, z, yaw); v.keep = v.asleep = true; v.z = z + 5 + (yaw ? v.hx : v.hz); g.vehicles = [v]; const most = leap(before); assert.ok(most < 0.3, `${type}: she is thrown ${most} m aside after a jump ${before} m before it`); }
  g.vehicles = []; g.clutter = new StaticWorld([{ x, z: z + 5.5, hx: 3, hz: 0.5, top: 1.3, yaw: 0, of: { y: 0, hit: false } }]); for (let before = 0.4; before < 3; before += 0.2) { const most = leap(before); assert.ok(most < 0.3, `a hedge throws her ${most} m aside after a jump ${before} m before it`); }
});

test('a car stops at what it cannot knock over, a bicycle at everything that still stands', () => {
  const of = { y: 0, hit: false, loose: false }; const things = new StaticWorld([{ x: 0, z: 14, hx: 3, hz: 0.2, top: 1.2, yaw: 0, of }]); const nothing = new StaticWorld([]); const flat = track();
  const drive = (type) => { const v = car(type, 7); for (let i = 0; i < 240; i++) { v.throttle = 0.5; stepVehicle(v, DT, flat); collideStatic(v, nothing, () => {}, things); } return v.z; };
  assert.ok(drive('sedan') < 13, 'a car drives through a hedge'); assert.ok(drive('fiets') < 14, 'a bicycle rides through a hedge');
  of.loose = true; assert.ok(drive('sedan') > 16, 'a car stops at a bin'); assert.ok(drive('fiets') < 14, 'a bicycle rides through a bin'); of.hit = true; assert.ok(drive('fiets') > 16, 'a bin stands in the way after it was knocked over');
  Object.assign(of, { hit: false, loose: false, kind: 'hoops' }); assert.ok(drive('fiets') > 16, 'a bicycle cannot get out of its rack'); assert.ok(drive('sedan') < 13, 'a car drives through a bicycle rack'); of.kind = 'dig'; assert.ok(drive('sedan') > 16, 'a heap of sand stops a car dead');
});

test('nobody gets out of a car into a hedge', () => {
  const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = straight(g.city); g.teleport(p.x, p.z);
  for (const [side, sides] of [[1, 1], [-1, 1], [0, 2]]) {
    const v = g.addVehicle('sedan', p.x, p.z, p.yaw); v.keep = true; g.vehicles = [v]; const row = (s) => slab([p.x + p.c * s * 1.7 - p.s * 4, p.z - p.s * s * 1.7 - p.c * 4], [p.x + p.c * s * 1.7 + p.s * 4, p.z - p.s * s * 1.7 + p.c * 4], 0.9, 0, 1.4);
    g.clutter = new StaticWorld(sides === 2 ? [row(1), row(-1)] : [row(side)]); g.board(v); g.leave();
    assert.ok(!g.clutter.query(g.player.x, g.player.z, 1, []).some((c) => circleVs(g.player.x, g.player.z, 0.3, c)), `she stands in the hedge (${side})`); g.player.vehicle = null; g.player.state = 'foot';
  }
});
