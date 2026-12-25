import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { Blend } from '../src/core/blend.js';
import { elapsed } from '../src/core/util.js';
import { straight } from './places.js';

const STEP = 1 / 60;
const quiet = () => { const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; return g; };

// The frame loop of main.js with a clock like a browser's: vsync, 0.1 ms steps and a little noise.
function play(g, hz, secs, frame) {
  const blend = new Blend(); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  let acc = 0; let last = 0;
  for (let f = 1; f <= hz * secs; f++) {
    const now = Math.round((f * 1000 / hz + rnd() * 0.3) * 10) / 10; const dt = Math.min(0.1, (now - last) / 1000); last = now;
    acc = Math.min(acc + dt, 0.1);
    while (acc >= STEP) { blend.capture(g); g.step(STEP, { mx: 0, my: 0, yaw: 0 }); acc -= STEP; }
    blend.apply(g, acc / STEP); frame(dt); blend.restore();
  }
}

test('a car moves evenly on screen at any refresh rate', () => {
  for (const hz of [59.94, 60, 100, 120, 144]) {
    const g = quiet(); const p = straight(g.city); const v = g.addVehicle('sedan', p.x, p.z, p.yaw); v.driver = {}; v.keep = true; const way = () => (v.x - p.x) * p.s + (v.z - p.z) * p.c;
    g.world = { query: (x, z, r, out) => { out.length = 0; return out; } };
    let was = null; let worst = 0; let n = 0;
    play(g, hz, 4, (dt) => { if (was !== null && n++ > 5) worst = Math.max(worst, Math.abs((way() - was) / (25 * dt) - 1)); was = way(); v.vx = p.s * 25; v.vz = p.c * 25; });
    assert.ok(worst < 0.01, `${hz} Hz: a frame is off by ${(worst * 100).toFixed(1)}%`);
  }
});

test('drawing between steps leaves the simulation untouched', () => {
  const g = quiet(); const p = straight(g.city); const v = g.addVehicle('sedan', p.x, p.z, p.yaw + 0.4); v.driver = {}; v.vx = p.s * 20; v.vz = p.c * 20; v.w = 1;
  const b = new Blend(); b.capture(g); g.step(STEP, { mx: 1, my: 1, yaw: 0 });
  const pose = () => JSON.stringify([v.x, v.y, v.z, v.yaw, v.sin, v.cos, v.roll, v.wheelSpin, g.player.x, g.player.z, g.trams[0].cars[0].x, g.trams[0].cars[0].z, g.trams[0].cars[0].yaw]);
  const before = pose(); b.apply(g, 0.37); assert.notEqual(pose(), before, 'nothing was blended'); b.restore();
  assert.equal(pose(), before);
});

test('a teleport is a cut, not a smear', () => {
  const g = quiet(); const p = g.player; const b = new Blend();
  p.x = 60; p.z = -200; b.capture(g); p.x = 300; p.z = 90; b.apply(g, 0.5);
  assert.deepEqual([p.x, p.z], [300, 90]); b.restore();
});

test('turning past due south takes the short way round', () => {
  const g = quiet(); const p = g.player; const b = new Blend();
  p.yaw = 3.1; b.capture(g); p.yaw = -3.1; b.apply(g, 0.5);
  assert.ok(Math.abs(Math.cos(p.yaw) + 1) < 0.001, `drawn at ${p.yaw}`); b.restore();
  assert.equal(p.yaw, -3.1);
});

test('things that appear or vanish between steps are drawn where they are', () => {
  const g = quiet(); const b = new Blend(); const old = g.addVehicle('hatch', 45, -300, 0); b.capture(g);
  g.vehicles = g.vehicles.filter((v) => v !== old); const v = g.addVehicle('hatch', 45, -250, 0);
  b.apply(g, 0.5); assert.equal(v.z, -250); b.restore();
});

test('the driver is where the car is, not where it was', () => {
  const g = quiet(); const p = straight(g.city); const v = g.addVehicle('fiets', p.x, p.z, p.yaw); v.keep = true; g.board(v); p.go(v, 9);
  for (let i = 0; i < 20; i++) { g.step(STEP, { mx: 0.3, my: 1, yaw: 0 }); assert.deepEqual([g.player.x, g.player.z, g.player.yaw], [v.x, v.z, v.yaw]); }
});

test('time never runs backwards', () => {
  assert.ok(Math.abs(elapsed(1000, 983.3) - 0.0167) < 1e-9);
  assert.equal(elapsed(9000, 1000), 0.1); // after a long wait the game carries on where it was
  // Starting a game takes a moment, and the next frame may carry a time from before the click.
  for (const late of [0.4, 30, 400]) { const dt = elapsed(1000, 1000 + late); assert.ok(dt >= 0 && dt < 0.02, `${dt} s`); }
});
