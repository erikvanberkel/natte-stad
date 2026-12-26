// How people are posed: the arithmetic behind the pictures, so without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Actor } from '../src/render/actor.js';
import { ARMS, CHEST, FOOT, FORE, GROIN, HAND, HEAD, HEM, HIPS, LEGS, PANELS, rest, SHIN, TIPS, TOE } from '../src/render/bones.js';
import { HAND_AXES } from '../src/render/hand.js';
import { BIKES, grip, pedal, SEATS } from '../src/render/seats.js';
import { WIDTH } from '../src/render/skin.js';
import { knock, movePerson, Person } from '../src/sim/people.js';
import { Vehicle } from '../src/sim/vehicle.js';
import { track } from './drive.js';

const DT = 1 / 60; const SEEDS = [0.31, 0.8]; const SIDES = [1, -1];
const style = (seed) => ({ seed, calm: 1, stoop: 0.03, wide: 0.2, feet: 1.15, uneven: 0.6, sway: 1, arms: 0.9, curious: 0.7, habit: 0, lively: 0.6, tall: 1, head: 1, waist: 1 });
const person = (o = {}) => ({ x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, vy: 0, gait: 0, phase: 0, act: 0, actKind: null, down: 0, airborne: false, swim: false, entering: null, look: { scale: 1 }, ...o });
// Somebody on the screen. step() goes on by one picture; at() is where a point of the standing body is now, side 1 on the left and -1 on the right.
function figure(p, seed = SEEDS[0], more = {}) {
  const a = new Actor(style(seed), { skirt: true, room: 0.227 }); const data = new Float32Array(WIDTH * 4); let time = 5;
  return {
    actor: a,
    step() { time += DT; a.update(p, { time, umbrella: null, hood: false, item: null, talk: false, vehicle: null, frame: null, glance: 0, rate: 240, ...more }); a.write(data, 0); assert.ok(data.every(Number.isFinite), 'part of the body is nowhere'); },
    at(bone, [x, y, z], side = 1) { const o = (bone + (side > 0 || bone <= HEAD ? 0 : bone >= GROIN ? LEGS : ARMS)) * 12; return [0, 4, 8].map((r) => data[o + r] * x * side + data[o + r + 1] * y + data[o + r + 2] * z + data[o + r + 3]); },
  };
}
const SOLE = { heel: [FOOT, [0.093, 0, -0.07]], toes: [TOE, [0.1, 0, 0.2]] };
const OUTSIDE = { ...SOLE, knee: [SHIN, [0.093, 0.5, 0.06]], elbow: [FORE, [0.357, 1.193, -0.07]], hand: [HAND, [0.51, 0.95, 0.01]], fingers: [TIPS, [0.565, 0.84, 0.03]], nose: [HEAD, [0, 1.6, 0.11]], head: [HEAD, [0, 1.63, -0.1]], chest: [CHEST, [0, 1.3, 0.1]], seat: [HIPS, [0, 0.92, -0.13]] };
const heights = (f, points) => Object.entries(points).flatMap(([name, [bone, at]]) => SIDES.map((side) => [name, f.at(bone, at, side)[1]]));

test('whoever stands, walks or runs has a foot on the ground and not in it', () => {
  for (const seed of SEEDS) for (const speed of [0, 1.5, 3.6, 7]) {
    const p = person({ gait: speed, vz: speed }); const f = figure(p, seed); let high = 0; // running, both feet are off it for a moment
    for (let t = 0; t < 4; t += DT) { p.z += speed * DT; p.phase += speed * DT * (speed > 3 ? 1.9 : 2.5); f.step(); const low = Math.min(...heights(f, SOLE).map(([, y]) => y)); assert.ok(low > -0.04, `a foot ${low} deep at ${speed} m/s`); high = Math.max(high, low); }
    assert.ok(high < (speed > 3 ? 0.13 : 0.02), `floats ${high} up at ${speed} m/s`);
  }
});

test('whoever is knocked over falls on the street, lies on it and gets up from it, but never sinks into it', () => {
  const game = { city: { ...track(), wet: { at: () => 0 } }, world: { query: (x, z, r, out) => { out.length = 0; return out; } }, fx: { sound() {}, burst() {} } };
  for (const seed of SEEDS) for (const [vx, vz] of [[0, 3], [0, -3], [3, 0]]) for (const up of [1, 3, 6]) for (const secs of [1.2, 2.5]) {
    const p = Object.assign(new Person(0, 0), { yaw: 0, look: { scale: 1 } }); const f = figure(p, seed); let flat = 9; let lying = 0;
    for (let i = 0; i < 300; i++) {
      if (i === 30) knock(p, vx, vz, up, secs, game); movePerson(p, 0, 0, DT, game); if (!p.airborne && p.down > 0) { p.down = Math.max(0, p.down - DT); lying += DT; }
      f.step(); for (const [name, y] of heights(f, OUTSIDE)) assert.ok(y > -0.07, `${name} ${y} deep, thrown up at ${up} m/s, ${lying} s after landing`); flat = Math.min(flat, f.at(HEAD, rest(HEAD))[1]);
    }
    assert.ok(flat < 0.3, 'nobody lies down'); assert.ok(f.at(HEAD, rest(HEAD))[1] > 1.4, 'nobody gets up');
  }
});

test('over the edge of a quay a coat keeps hanging, and out of the water somebody climbs instead of jumping', () => {
  const p = person(); const f = figure(p); const hips = () => f.at(HIPS, rest(HIPS))[1]; for (let i = 0; i < 40; i++) f.step();
  p.airborne = true; for (let vy = 0; p.y > -3; ) { vy -= 20 * DT; p.y += vy * DT; f.step(); for (let k = 0; k < PANELS; k++) { const [x, y, z] = rest(HEM + k); const hem = f.at(HEM + k, [x, y - 0.2, z])[1] - hips(); assert.ok(hem < -0.03, `the hem hangs ${hem} m above the hips, ${-p.y} m below the quay`); } }
  Object.assign(p, { airborne: false, swim: true, y: -3.25 }); for (let i = 0; i < 90; i++) f.step();
  Object.assign(p, { swim: false, y: 0 }); let last = hips(); let most = 0; for (let i = 0; i < 60; i++) { f.step(); most = Math.max(most, Math.abs(hips() - last)); last = hips(); }
  assert.ok(most < 0.4, `the hips go up ${most} m in one picture`); assert.ok(Math.abs(last - rest(HIPS)[1]) < 0.08, 'she does not stand on the quay');
});

test('climbing out of the water goes up in front of the wall and then over the edge', () => {
  const EDGE = 0.5; const p = person({ swim: true, y: -3.25 }); const f = figure(p); for (let i = 0; i < 90; i++) f.step(); Object.assign(p, { swim: false, y: 0, z: 1 }); let inside = 0;
  for (let i = 0; i < 60; i++) { f.step(); const [, y, z] = f.at(HIPS, rest(HIPS)); if (y < 0 && z > EDGE) inside++; } assert.equal(inside, 0, `her hips go through the quay in ${inside} pictures`);
});

test('whoever falls beside something high stays on the street', () => {
  const beside = { side: (x) => (x > 0.25 ? 1.2 : 0), 'other side': (x) => (x < -0.25 ? 1.2 : 0), head: (x, z) => (z > 0.6 ? 0.9 : 0), feet: (x, z) => (z < -0.6 ? 0.9 : 0) };
  for (const [name, high] of Object.entries(beside)) for (const fallYaw of [0, Math.PI]) { const f = figure(person({ down: 9, fallYaw }), SEEDS[0], { city: { footHeight: high, floorUnder: high, groundHeight: () => 0 } }); for (let i = 0; i < 90; i++) f.step(); const y = f.at(HIPS, rest(HIPS))[1]; assert.ok(y < 0.3, `${name}: lies ${y} m above the street`); }
});

test('a blow in a jump leaves the legs where they were', () => {
  const feet = (blow) => { const p = person(); const f = figure(p); for (let i = 0; i < 40; i++) f.step(); p.airborne = true; for (let i = 0, vy = 5.5; i < 20; i++) { vy -= 14 * DT; p.y += vy * DT; if (blow && i === 5) Object.assign(p, { act: 0.4, actKind: blow }); p.act = Math.max(0, p.act - DT); f.step(); } return SIDES.map((side) => f.at(...SOLE.heel, side)); };
  const plain = feet(null); for (const blow of ['punch', 'swing', 'throw']) feet(blow).forEach((at, i) => { const d = Math.hypot(...at.map((v, k) => v - plain[i][k])); assert.ok(d < 0.1, `${blow}: a foot moves ${d} m`); });
});

test('whoever lies across a kerb or on a bridge lies on it, and feet and the shadow under them follow a slope', () => {
  const grounds = { kerb: (x, z) => (z > 0.2 ? 0.12 : 0), 'kerb behind': (x, z) => (z < -0.3 ? 0.12 : 0), up: (x, z) => 0.17 * z, down: (x, z) => -0.17 * z, aside: (x) => 0.17 * x };
  for (const [name, high] of Object.entries(grounds)) {
    const city = { footHeight: high, floorUnder: high, groundHeight: name.startsWith('kerb') ? () => 0 : high }; const deep = (f, points) => Math.min(...Object.entries(points).flatMap(([, [bone, at]]) => SIDES.map((side) => { const [x, y, z] = f.at(bone, at, side); return y - high(x, z); })));
    for (const seed of SEEDS) for (const fallYaw of [0, Math.PI, 1.3]) { const p = person({ y: high(0, 0), down: 9, fallYaw }); const f = figure(p, seed, { city }); for (let i = 0; i < 90; i++) f.step(); const low = deep(f, OUTSIDE); assert.ok(low > -0.08, `${name}: lies ${low} deep, fallen towards ${fallYaw}`); }
    if (name.startsWith('kerb')) continue; const p = person({ gait: 1.5, vz: 1.5 }); const f = figure(p, SEEDS[0], { city }); for (let t = 0; t < 3; t += DT) { p.z += 1.5 * DT; p.y = high(p.x, p.z); p.phase += 1.5 * DT * 2.5; f.step(); const low = deep(f, SOLE); if (t > 0.5) assert.ok(low > -0.07, `${name}: a foot ${low} deep`); }
    const { gx, gz, ground } = f.actor; for (const [x, z] of [[0.5, 0.5], [-0.5, 0.5]]) assert.ok(Math.abs(ground + gx * x + gz * z - high(p.x + x, p.z + z)) < 0.01, `${name}: the shadow lies askew`);
  }
});

test('everybody has both hands on the wheel or the handlebar, and cyclists their feet on the pedals', () => {
  const frame = { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }; const { down, across, back } = HAND_AXES; const palm = rest(HAND).map((v, i) => v + down[i] * 0.08 + across[i] * 0.004 - back[i] * 0.02);
  for (const type of [...Object.keys(SEATS), ...Object.keys(BIKES)]) for (const scale of [0.92, 1.08]) for (const steer of [-0.4, 0, 0.4]) {
    const vehicle = new Vehicle(type, 0, 0, 0); vehicle.speed = 6; vehicle.steerAngle = steer; const f = figure(person({ look: { scale } }), SEEDS[0], { vehicle, frame });
    for (let i = 0; i < 40; i++) {
      vehicle.wheelSpin = i * 0.29; f.step(); if (i < 20) continue;
      for (const side of SIDES) {
        const [x, y, z] = f.at(HAND, palm, side);
        if (type in BIKES) { const g = grip(type, steer, side); assert.ok(Math.hypot(x - g[0], y - g[1], z - g[2]) < 0.05, `${type}: hand beside the handlebar`); const q = pedal(type, vehicle.wheelSpin, side); const ball = f.at(TOE, [0.1, 0, 0.12], side); assert.ok(Math.hypot(ball[1] - q[1], ball[2] - q[2]) < 0.05, `${type}: foot beside the pedal`); } else {
          const { wheel, rim, tilt } = SEATS[type]; const h = y - wheel[1]; const l = z - wheel[2]; assert.ok(Math.hypot(Math.hypot(x - wheel[0], h * Math.cos(tilt) + l * Math.sin(tilt)) - rim, l * Math.cos(tilt) - h * Math.sin(tilt)) < 0.06, `${type}: hand beside the wheel`);
        }
      }
    }
  }
});

test('a hand goes straight to its next place, not by way of the feet', () => {
  const hang = { umbrella: null, item: null, talk: false };
  for (const seed of SEEDS) for (const held of [{ umbrella: {} }, { item: 'pijl' }]) {
    const c = { ...hang }; const f = figure(person(), seed, c); const go = (frames) => Array.from({ length: frames }, () => { f.step(); return f.at(HAND, rest(HAND), -1); }); go(60);
    for (const next of [held, hang]) {
      Object.assign(c, next); const way = go(40); const [a, b] = [way[0], way.at(-1)]; const l = b.map((v, i) => v - a[i]); const len = Math.hypot(...l); assert.ok(len > 0.3, 'the hand stays where it was');
      const beside = Math.max(...way.map((q) => { const u = q.reduce((sum, v, i) => sum + (v - a[i]) * l[i], 0) / (len * len); return Math.hypot(...q.map((v, i) => v - a[i] - l[i] * u)); })); assert.ok(beside < 0.06, `${Object.keys(held)}: ${beside} m beside the way`);
    }
  }
});
