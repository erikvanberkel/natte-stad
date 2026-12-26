import test from 'node:test';
import assert from 'node:assert/strict';
import { Vehicle, stepVehicle, collideStatic, collideVehicles, SPECS } from '../src/sim/vehicle.js';
import { StaticWorld } from '../src/sim/collide.js';
import { track } from './drive.js';

const flat = track();
const DT = 1 / 60;
const run = (v, secs, fn) => { for (let t = 0; t < secs; t += DT) { fn?.(v, t); stepVehicle(v, DT, flat); } return v; };
const make = (type) => { const v = new Vehicle(type, 0, 0, 0); v.driver = {}; return v; };

test('every vehicle gets close to its top speed in a straight line', () => {
  for (const type in SPECS) {
    const v = run(make(type), 40, (c) => { c.throttle = 1; });
    assert.ok(v.vf > SPECS[type].top * 0.6, `${type} only reached ${v.vf.toFixed(1)}`);
    assert.ok(v.vf <= SPECS[type].top + 0.1);
    assert.ok(Math.abs(v.x) < 0.01, `${type} drifted sideways`);
  }
});

test('steering right turns right, and full lock at speed does not spin the car', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van', 'truck', 'wacht']) {
    const v = run(make(type), 5, (c) => { c.throttle = 1; });
    const yaw = v.yaw;
    let worst = 0;
    run(v, 2.5, (c) => { c.throttle = 0.6; c.steer = 1; worst = Math.max(worst, Math.abs(Math.atan2(c.vx * -c.cos + c.vz * c.sin, c.vf))); });
    assert.ok(v.yaw < yaw - 0.4, `${type} did not turn right`);
    assert.ok(worst < 0.6, `${type} spun: slip ${worst.toFixed(2)}`);
  }
});

test('the handbrake makes the tail slide and the car can be caught again', () => {
  const v = run(make('sedan'), 5, (c) => { c.throttle = 1; });
  let slid = 0;
  run(v, 0.9, (c) => { c.steer = 1; c.hand = true; c.throttle = 0; slid = Math.max(slid, c.slip); });
  assert.ok(slid > 3, `slip ${slid}`);
  run(v, 2.5, (c) => { c.steer = 0; c.hand = false; c.throttle = 0.5; });
  assert.ok(v.slip < 0.5 && Math.abs(v.w) < 0.3, 'still sliding');
});

test('a tight turn fits inside a junction', () => {
  const v = make('sedan');
  let maxX = 0;
  run(v, 9, (c) => { c.throttle = c.vf < 5 ? 0.6 : 0; c.steer = 1; maxX = Math.max(maxX, Math.abs(c.x)); });
  assert.ok(maxX < 13, `turning circle ${maxX.toFixed(1)} m`);
});

test('walls stop cars and crashes conserve momentum', () => {
  const world = new StaticWorld([{ x: 0, z: 40, hx: 20, hz: 1, top: 9 }]);
  const v = make('sedan');
  let hits = 0;
  run(v, 6, (c) => { c.throttle = 1; collideStatic(c, world, () => hits++); });
  assert.ok(hits > 0 && v.z < 38, `z ${v.z}`);

  const a = new Vehicle('sedan', 0, 0, 0); const b = new Vehicle('van', 0.3, 4.6, 0);
  a.vz = 20;
  const p0 = a.vz * a.mass;
  collideVehicles(a, b, () => {});
  assert.ok(Math.abs(a.vz * a.mass + b.vz * b.mass - p0) < 1);
  assert.ok(b.vz > 2 && a.vz < 20);
});

test('a car that sinks drifts on under a high bridge, but not through a low one or into the quay', () => {
  // A canal along x, with a bridge from x = 12 to 24.
  const sink = (type, yaw, high) => {
    const over = (x) => x > 12 && x < 24; const canal = { ...flat, wet: { at: (x, z) => 7 - Math.abs(z) }, isWater: (x, z) => Math.abs(z) < 7 && !over(x), groundHeight: (x) => (over(x) ? high : 0) };
    const v = make(type); Object.assign(v, { yaw, y: -2.2, vx: Math.sin(yaw) * 20, vz: Math.cos(yaw) * 20, speed: 20, sunk: 0.1 }); for (let t = 0; t < 6; t += DT) stepVehicle(v, DT, canal);
    assert.ok(Math.abs(v.speed - Math.hypot(v.vx, v.vz)) < 0.01, `people jump aside for a ${type} that lies still under water: it counts as doing ${v.speed.toFixed(1)} m/s`); return v;
  };
  for (const type of ['truck', 'van', 'sedan']) {
    const l = SPECS[type].l / 2; const quay = sink(type, 0, 6); assert.ok(quay.z > 1, `${type} hangs still`); assert.ok(quay.z + l < 7.4, `the nose of the ${type} is ${(quay.z + l - 7).toFixed(1)} m into the quay`);
    const under = sink(type, Math.PI / 2, 6); assert.ok(under.x + l > 13, `${type} stops dead at the edge of a high bridge`);
    if (type !== 'sedan') { const low = sink(type, Math.PI / 2, 0.2); assert.ok(low.x + l < 12.4 && low.x > 1, `${type} at ${low.x.toFixed(1)} is inside a low bridge`); } // a sedan is under water by then
  }
});
