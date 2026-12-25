import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, POI } from '../src/sim/game.js';
import { LaneDriver } from '../src/sim/traffic.js';
import { S } from '../src/world/layout.js';
import { dist } from '../src/core/util.js';

const DT = 1 / 60;
const idle = () => ({ mx: 0, my: 0, yaw: 0 });
const free = (o = {}) => { const g = new Game(o); g.story.intro = false; g.story.chapter = o.chapter ?? 99; return g; };

test('traffic keeps flowing and stays out of buildings for five minutes', () => {
  const g = free();
  g.player.x = 60; g.player.z = -200; g.player.safe = 1e9; // a busy junction downtown
  g.teleport(56, -200);
  let moving = 0, samples = 0, off = 0, wrecks = 0;
  for (let i = 0; i < 60 * 300; i++) {
    g.step(DT, idle());
    if (i % 30) continue;
    for (const v of g.vehicles) {
      if (!(v.ai instanceof LaneDriver)) continue;
      samples++;
      if (v.speed > 1) moving++;
      if (g.city.surface(v.x, v.z) === S.BUILDING) off++;
      if (v.wreck) wrecks++;
    }
  }
  const share = moving / samples;
  console.log(`moving ${(share * 100).toFixed(0)}% of ${samples} samples, in buildings ${off}, wrecks ${wrecks}, heat ${g.heat.level}`);
  assert.ok(share > 0.45, 'gridlock');
  assert.equal(off, 0);
  assert.equal(g.heat.level, 0, 'heat without a crime');
});

test('trams run the whole line', () => {
  const g = free();
  const t = g.trams[0];
  let lo = 1e9, hi = -1e9;
  for (let i = 0; i < 60 * 600; i++) { t.update(DT, g); g.time += DT; lo = Math.min(lo, t.z); hi = Math.max(hi, t.z); }
  assert.ok(lo < -400 && hi > 400, `${lo} to ${hi}`);
});

test('the Stadswacht finds and arrests someone who stands still', () => {
  const g = free();
  g.heat.set(2, g);
  let kind = null, t = 0;
  for (; t < 150 && !kind; t += DT) { if (g.heat.points > 0) g.heat.unseen = Math.min(g.heat.unseen, 1); g.step(DT, idle()); kind = g.player.out?.kind; }
  console.log(`arrested after ${t.toFixed(0)} s`);
  assert.equal(kind, 'arrest');
  for (let i = 0; i < 60 * 5; i++) g.step(DT, idle());
  assert.ok(g.player.free && g.heat.level === 0 && dist(g.player.x, g.player.z, POI.police.x, POI.police.z) < 3);
});

test('heat fades when nobody can see you, faster under an umbrella', () => {
  const time = (brolly) => {
    const g = free();
    g.heat.set(1, g); g.police.update = () => {}; g.vehicles = []; g.population.update = () => {};
    g.player.brolly = brolly;
    let t = 0;
    while (g.heat.level > 0 && t < 120) { g.step(DT, idle()); t += DT; }
    return t;
  };
  const a = time(false), b = time(true);
  assert.ok(b < a && a < 40, `${a} vs ${b}`);
});

test('driving off the quay sinks the car but not Sjaan', () => {
  const g = free();
  g.board(g.car);
  Object.assign(g.car, { x: -60, z: 80, yaw: Math.PI });
  for (let i = 0; i < 60 * 5; i++) g.step(DT, { ...idle(), my: 1 });
  assert.ok(g.car.sunk > 0 && !g.player.vehicle, 'still in the car');
  assert.ok(g.player.swim, 'not swimming');
  for (let i = 0; i < 60 * 25 && g.player.swim; i++) g.step(DT, { ...idle(), my: 1 });
  assert.ok(!g.player.swim && g.player.hp > 0, 'could not climb out');
});

test('running into a parked car does not hurt, being run over does', () => {
  const g = free();
  g.vehicles = [g.car]; g.population.update = () => {}; g.police.update = () => {};
  Object.assign(g.player, { x: g.car.x, z: g.car.z - 5, down: 0 });
  for (let i = 0; i < 60 * 3; i++) g.step(DT, { ...idle(), my: 1, run: true });
  assert.equal(g.player.hp, 100);
  assert.equal(g.player.down, 0);
  const v = g.addVehicle('sedan', g.player.x - 12, g.player.z, Math.PI / 2, 0);
  v.vx = 14;
  for (let i = 0; i < 60 * 2; i++) g.step(DT, idle());
  assert.ok(g.player.hp < 100, 'untouched by a car at 50 km/h');
});

test('getting in and out of a car works from every side', () => {
  for (const [dx, dz] of [[1.6, 0], [-1.6, 0], [0, 2.8], [0, -2.8]]) {
    const g = free();
    const v = g.car;
    Object.assign(g.player, { x: v.x + dx * v.cos + dz * v.sin, z: v.z - dx * v.sin + dz * v.cos });
    g.step(DT, { ...idle(), enter: true });
    for (let i = 0; i < 60; i++) g.step(DT, idle());
    assert.equal(g.player.vehicle, v);
    g.step(DT, { ...idle(), enter: true });
    assert.equal(g.player.vehicle, null);
    assert.ok(g.city.surface(g.player.x, g.player.z) !== S.BUILDING);
  }
});
