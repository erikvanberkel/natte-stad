// The front doors of cars: when they open, where she stands then, and what they are made of.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { circleVs, StaticWorld } from '../src/sim/collide.js';
import { knock } from '../src/sim/people.js';
import { angle, spot, stepDoors, WIDE } from '../src/sim/doors.js';
import { SPECS } from '../src/sim/vehicle.js';
import { straight } from './places.js';
import { dress } from '../src/render/outfit.js';
import { DUO } from '../src/sim/duo.js';
import { Actor } from '../src/render/actor.js';
import { ARMS, FOOT, GROIN, HAND, HEAD, HIPS, LEGS, rest } from '../src/render/bones.js';
import { SEATS } from '../src/render/seats.js';
import { WIDTH } from '../src/render/skin.js';
import { makeRng } from '../src/core/util.js';
import { SOUNDS } from '../src/audio/samples.js';

const DT = 1 / 60; const idle = () => ({ mx: 0, my: 0, yaw: 0 }); const F = () => ({ ...idle(), enter: true }); const CARS = Object.keys(SPECS).filter((k) => !SPECS[k].bike);
// An empty street with one vehicle in it and Sjaan beside its front door, on this side: 1 left, -1 right.
function street(type = 'hatch', side = 1, { driver = false } = {}) {
  const g = new Game(); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; g.trams = []; const at = straight(g.city, 60, 4); g.teleport(at.x, at.z); g.vehicles = []; g.peds = []; g.pedTick = 1e9; g.player.safe = 1e9;
  const heard = []; g.fx = new Proxy({}, { get: (_, k) => (k === 'sound' ? (n) => heard.push(n) : () => {}) }); const p = at.at(20); const v = g.addVehicle(type, p.x, p.z, at.yaw); v.keep = true; if (driver) v.driver = g.makeDriver(v);
  Object.assign(g.player, spot(v, side, 0.7, v.spec.door?.[1] ?? 0)); const run = (secs, fn) => { for (let t = 0; t < secs - 1e-9; t += DT) { g.step(DT, idle()); fn?.(g.time); } }; return { g, p: g.player, v, run, heard };
}
const open = (v, side) => (side > 0 ? v.openL : v.openR);
// How far to the left of a vehicle somebody is.
const left = (v, o) => (o.x - v.x) * v.cos - (o.z - v.z) * v.sin;

test('she opens the door she stands at, gets in within a second, and it shuts behind her', () => {
  for (const type of CARS) for (const side of [1, -1]) {
    const { g, p, v, run, heard } = street(type, side); assert.equal(open(v, side), 0); g.step(DT, F()); assert.ok(p.entering, `${type}: not getting in`); let most = 0; let other = 0; let secs = DT;
    while (!p.vehicle && secs < 3) { run(DT); secs += DT; most = Math.max(most, open(v, side)); other = Math.max(other, open(v, -side)); }
    assert.ok(secs > 0.8 && secs < 1, `${type}: ${secs.toFixed(2)} s`); assert.ok(most > 0.9, `${type}: ${most} open`); assert.equal(other, 0, `${type}: the other door opens too`);
    run(0.5); assert.equal(open(v, side), 0, `${type}: still open`); assert.deepEqual(heard.filter((n) => n === 'latch' || n === 'door'), ['latch', 'door'], type);
  }
});

test('from the tail of a truck she first runs to the door, round it and not through it', () => {
  for (const [type, x, z] of [['truck', 0.3, -4.6], ['truck', -1.9, -3], ['hatch', 0.2, 2.6]]) {
    const { g, p, v, run } = street(type); Object.assign(p, { x: v.x + v.cos * x + v.sin * z, z: v.z - v.sin * x + v.cos * z }); g.step(DT, F()); assert.ok(p.entering); const { side } = p.entering; assert.equal(side, x > 0 ? 1 : -1); let last = { x: p.x, z: p.z }; let secs = 0; let opened = null;
    while (!p.vehicle && secs < 4) {
      run(DT); secs += DT; if (p.vehicle) break; const step = Math.hypot(p.x - last.x, p.z - last.z); last = { x: p.x, z: p.z }; assert.ok(step < 0.13, `${type}: ${step.toFixed(2)} m in one step`); const ahead = (p.x - v.x) * v.sin + (p.z - v.z) * v.cos; if (open(v, side) && opened === null) opened = ahead;
      assert.ok(Math.abs(left(v, p)) > v.hx || Math.abs(ahead) > v.hz, `${type}: runs through it`);
    }
    assert.equal(p.vehicle, v, `${type}: never gets there`); assert.ok(secs < 2.6, `${type}: ${secs.toFixed(1)} s`); assert.ok(Math.abs(opened - v.spec.door[1]) < 0.7, `${type}: opens the door from ${opened} m`);
  }
});

test('getting into an ordinary car takes about a second, wherever she stands beside it', () => {
  const [hx, hz] = [SPECS.hatch.w / 2, SPECS.hatch.l / 2]; for (const [x, z] of [[hx + 0.7, hz], [hx + 0.7, 0], [hx + 0.7, -hz], [-hx - 0.7, hz], [0.2, hz + 0.7], [-0.2, -hz - 0.7]]) { const { g, p, v, run } = street('hatch'); Object.assign(p, { x: v.x + v.cos * x + v.sin * z, z: v.z - v.sin * x + v.cos * z }); g.step(DT, F()); let secs = DT; while (!p.vehicle && secs < 3) { run(DT); secs += DT; } assert.ok(secs < (Math.abs(x) > hx ? 1.15 : 1.35), `${secs.toFixed(2)} s from ${x.toFixed(1)}, ${z.toFixed(1)}`); }
});

// Puts somebody beside a vehicle: so far to its left, and so far ahead of its middle.
const stand = (p, v, x, z) => Object.assign(p, { x: v.x + v.cos * x + v.sin * z, z: v.z - v.sin * x + v.cos * z });

test('while she runs to the door and gets in she stays on the ground, also on a slope', () => {
  for (const [type, z] of [['hatch', 0], ['truck', -4.4]]) {
    const { g, p, v, run } = street(type); const at = (x, zz) => ((x - v.x) * v.sin + (zz - v.z) * v.cos) * 0.15; g.city = Object.assign(Object.create(g.city), { groundHeight: at, footHeight: at, floorUnder: at }); run(0.2); stand(p, v, v.hx + 0.6, z); p.y = at(p.x, p.z); g.step(DT, F()); assert.ok(p.entering);
    while (p.entering) { run(DT); if (p.entering) assert.ok(Math.abs(p.y - at(p.x, p.z)) < 0.08, `${type}: ${(p.y - at(p.x, p.z)).toFixed(2)} m above the ground`); }
  }
});

test('at the door she stands still: no running feet, no blow that goes on, and no water cannon', () => {
  const { g, p, v, run } = street('spuit'); stand(p, v, v.hx + 0.6, -3); v.driver = g.makeDriver(v); v.jet = { x: p.x, y: 1, z: p.z }; p.act = 0.3; p.actKind = 'punch'; g.step(DT, F()); assert.equal(v.jet, null, 'it goes on spraying'); assert.equal(p.act, 0);
  run(0.1); assert.ok(p.gait > 5, 'she does not run'); while (!p.entering.t) run(DT); run(0.1); assert.equal(p.gait, 0, 'her feet go on running');
});

test('the door opens as far as there is room at that moment, not when she pressed the key', () => {
  const { g, v, run } = street('hatch', 1); const o = g.addVehicle('hatch', 0, 0, v.yaw); o.keep = true; o.locked = true; stand(o, v, v.hx + 0.7 + o.hx, 0); stand(g.player, v, v.hx + 0.3, v.spec.door[1] - 0.2); g.step(DT, F()); assert.equal(g.player.entering?.v, v); stand(o, v, 30, 0); let most = 0; run(0.8, () => { most = Math.max(most, v.openL); }); assert.ok(most > 0.95, `only ${most.toFixed(2)} open, though the other car is gone`);
});

test('from the nose of a car beside a wall she takes the side where there is room', () => {
  const { g, p, v, run } = street('hatch', 1); g.world = new StaticWorld([{ ...spot(v, 1, 0.3, 0), hx: 0.1, hz: 3, yaw: v.yaw, top: 9 }]); g.clutter = new StaticWorld([]); stand(p, v, 0.2, v.hz + 0.6); g.step(DT, F()); assert.equal(p.entering?.side, -1); run(1.6); assert.equal(p.vehicle, v);
});

test('the story that takes her elsewhere also takes her away from the car', () => {
  const { g, p, run } = street('hatch', 1); g.step(DT, F()); run(0.2); assert.ok(p.entering); g.enterCrane(); assert.equal(p.entering, null);
});

test('a driver comes out through the door that she opened, and only once it is open', () => {
  for (const side of [1, -1]) {
    const { g, v, run } = street('sedan', side, { driver: true }); const { look } = v.driver; g.step(DT, F()); run(0.28); assert.equal(v.driver?.look, look, 'out before the door is open');
    run(0.3); const o = g.peds.find((q) => q.look === look); assert.ok(o, 'never came out'); assert.ok(left(v, o) * side > v.hx, 'came out on the other side'); assert.ok(o.down > 0); run(0.5); assert.equal(g.player.vehicle, v);
  }
});

test('stopped halfway, the door falls shut and the driver drives on', () => {
  const { g, p, v, run } = street('sedan', 1, { driver: true }); const ai = { n: 0, update() { this.n++; v.brake = 0; } }; v.ai = ai; run(0.1); g.step(DT, F()); const n = ai.n; run(0.3); assert.equal(ai.n, n, 'drives off while she opens the door'); assert.ok(v.openL > 0);
  knock(p, 3, 0, 1, 1, g); run(1); assert.ok(!p.vehicle && !p.entering); assert.equal(v.openL, 0); assert.ok(v.driver && v.ai === ai && ai.n > n, 'the driver sits there and does nothing');
});

test('getting out opens the door beside her, she can walk at once, and it shuts', () => {
  for (const type of ['hatch', 'van', 'truck']) {
    const { g, p, v, run } = street(type); g.board(v); g.step(DT, F()); assert.ok(!p.vehicle); const side = Math.sign(left(v, p)); assert.equal(side, 1, 'the driver sits on the left');
    const was = { x: p.x, z: p.z }; let most = 0; for (let i = 0; i < 20; i++) { g.step(DT, { ...idle(), my: 1, yaw: v.yaw + Math.PI }); most = Math.max(most, v.openL); } assert.ok(Math.hypot(p.x - was.x, p.z - was.z) > 0.5, 'she waits for the door'); assert.ok(most > 0.8, `${type}: ${most} open`); assert.equal(v.openR, 0);
    run(1); assert.equal(v.openL, 0);
  }
});

test('standing beside the car after getting out, she is clear of the door', () => {
  for (const type of CARS) { const { g, p, v } = street(type); g.board(v); g.step(DT, F()); const [front, back] = v.spec.door; const [a, b] = [left(v, p) - v.hx, (p.x - v.x) * v.sin + (p.z - v.z) * v.cos - front]; assert.ok(Math.hypot(a, b) > front - back + 0.05, `${type}: the door hits her when it shuts`); }
});

test('a door turns back from where it is', () => {
  const { g, p, v, run } = street(); g.board(v); g.step(DT, F()); let last = v.openL; let jump = 0; const watch = () => { jump = Math.max(jump, Math.abs(v.openL - last)); last = v.openL; };
  run(0.75, watch); assert.ok(v.openL > 0.1 && v.openL < 0.95, `${v.openL}: this test comes at the wrong moment`); g.step(DT, F()); watch(); assert.ok(p.entering); run(1.5, watch); assert.equal(p.vehicle, v); g.step(DT, F()); watch(); run(1.2, watch); assert.equal(v.openL, 0); assert.ok(jump < 0.1, `jumps by ${jump}`);
});

test('beside a wall or another car the door opens only as far as there is room', () => {
  for (const what of ['wall', 'car']) {
    const { g, v, run } = street('hatch', 1); const [front, back] = v.spec.door; const near = spot(v, 1, what === 'wall' ? 0.7 : 0.7 + 0.86, 0); let list;
    if (what === 'wall') { const wall = { ...near, hx: 0.02, hz: 6, yaw: v.yaw, top: 9 }; g.world = new StaticWorld([wall]); list = [wall]; } else { const o = g.addVehicle('hatch', near.x, near.z, v.yaw); o.keep = true; o.locked = true; list = [{ ...o, r: undefined }]; }
    Object.assign(g.player, spot(v, 1, 0.3, back - 0.2)); g.player.entering = null; g.step(DT, F()); assert.equal(g.player.entering?.v, v, 'gets into something else'); let most = 0;
    run(1.4, () => { most = Math.max(most, v.openL); const a = angle(v.openL); const tip = spot(v, 1, (front - back) * Math.sin(a), front - (front - back) * Math.cos(a)); assert.ok(!list.some((c) => circleVs(tip.x, tip.z, 0.02, c)), `the door goes into the ${what} at ${v.openL}`); });
    assert.ok(most > 0.2, 'does not open at all'); assert.equal(g.player.vehicle, v);
  }
});

test('bicycles have no doors, and a wreck has none that stand open', () => {
  const b = street('fiets', 1); b.g.step(DT, F()); b.run(0.6, () => assert.equal(b.v.openL + b.v.openR, 0)); assert.equal(b.p.vehicle, b.v); assert.ok(!b.heard.includes('latch'));
  const { g, p, v, run } = street(); g.step(DT, F()); run(0.4); assert.ok(v.openL > 0.3); g.blowUp(v); run(0.1); assert.ok(!p.entering && v.openL === 0); assert.equal(stepDoors(v, DT), null);
});

test('the lock can be heard, softer and shorter than the door that shuts', () => {
  const take = (name) => { assert.ok(SOUNDS[name], `there is no sound called ${name}`); return SOUNDS[name].make(48000, makeRng(3)); }; const loud = (x) => { let most = 0; for (let i = 0; i + 1920 <= x.length; i += 480) most = Math.max(most, Math.hypot(...x.subarray(i, i + 1920)) / Math.sqrt(1920)); return most; };
  const [a, b] = [take('latch'), take('door')]; assert.ok(a.length < b.length); assert.ok(loud(a) < loud(b) * 0.7, `${loud(a).toFixed(3)} against ${loud(b).toFixed(3)}`);
});

// ---- how she goes through it ----
// Sjaan as she is drawn, one picture for every step. at(): where a point of her standing body is, seen from the vehicle: x to its left, z ahead. side: 1 for her left half.
// who: Sjaan or Barend, who is taller and a good deal wider.
const BAREND = dress(DUO.B.look, 'ped', 'Barend', {});
function drawn(p, v, who = 'S') {
  if (who === 'B') p.look = DUO.B.look; const a = who === 'B' ? new Actor(BAREND.style, { build: BAREND.build, skirt: BAREND.cloth, room: BAREND.room }) : new Actor({ seed: 0.31, calm: 1, stoop: 0.03, wide: 0.2, feet: 1.15, uneven: 0.6, sway: 1, arms: 0.9, curious: 0.7, habit: 0, lively: 0.6, tall: 0.975, head: 1, waist: 1 }, { skirt: true, room: 0.227 }); const data = new Float32Array(WIDTH * 4); let time = 5;
  return {
    actor: a,
    step() { time += DT; const frame = p.vehicle ? { elements: [v.cos, 0, -v.sin, 0, 0, 1, 0, 0, v.sin, 0, v.cos, 0, v.x, v.y, v.z, 1] } : null; a.update(p, { time, umbrella: null, hood: false, item: null, talk: false, vehicle: p.vehicle, frame, glance: 0, rate: 240 }); a.write(data, 0); assert.ok(data.every(Number.isFinite), 'part of the body is nowhere'); },
    at(bone, [x, y, z], side = 1) { const o = (bone + (side > 0 || bone <= HEAD ? 0 : bone >= GROIN ? LEGS : ARMS)) * 12; const [wx, wy, wz] = [0, 4, 8].map((r) => data[o + r] * x * side + data[o + r + 1] * y + data[o + r + 2] * z + data[o + r + 3]); return [(wx - v.x) * v.cos - (wz - v.z) * v.sin, wy - v.y, (wx - v.x) * v.sin + (wz - v.z) * v.cos]; },
  };
}
const CROWN = [0, 1.73, -0.02]; const PALM = [0.51, 0.9, 0.02]; const far = (a, b) => Math.hypot(...a.map((q, i) => q - b[i]));

for (const who of ['S', 'B']) test(`${DUO[who].name} goes in through the door and comes out of it in one movement, without a bump on the head`, () => {
  for (const type of CARS) for (const side of [1, -1]) {
    const { g, p, v, run } = street(type, side); const [front, back] = v.spec.door; const f = drawn(p, v, who); const hips = () => f.at(HIPS, rest(HIPS)); run(0.5, () => f.step()); let last = hips(); let held = 9; let through = 0;
    const watch = (what) => () => {
      f.step(); const h = hips(); const step = far(h, last); last = h; assert.ok(step < 0.15, `${type} ${side} ${what}: the hips move ${step.toFixed(2)} m in one picture`);
      const out = h[0] * side - v.hx; if (Math.abs(out) < 0.12) { through++; assert.ok(h[2] > back - (who === 'B' ? 0.04 : 0.02) && h[2] < front, `${type} ${side} ${what}: goes through the bodywork at z ${h[2].toFixed(2)}`); }
      const [x, y] = f.at(HEAD, CROWN); if (Math.abs(x) < v.hx - 0.1) assert.ok(y < v.spec.h + 0.01, `${type} ${side} ${what}: her head is ${y.toFixed(2)} m up, the roof ${v.spec.h}`);
      for (const s of [1, -1]) { const sole = f.at(FOOT, [0.093, 0, -0.07], s)[1]; assert.ok(sole > -0.05, `${type} ${side} ${what}: a foot ${sole} deep`); }
      if (p.entering?.t > 0.14 && p.entering.t < 0.25) { const [z, high] = SEATS[type].handle; const l = front - z; const a = angle(open(v, side)); held = Math.min(held, 9); const d = far(f.at(HAND, PALM, -side), [side * (v.hx + l * Math.sin(a)), high, front - l * Math.cos(a)]); assert.ok(d < (who === 'B' ? 0.18 : 0.16), `${type} ${side}: the hand is ${d.toFixed(2)} m from the handle after ${p.entering.t.toFixed(2)} s`); held = d; }
    };
    g.step(DT, F()); watch('in')(); run(1.6, watch('in')); assert.equal(p.vehicle, v); assert.ok(held < 1 && through > 0, `${type} ${side}: not in through the door`); assert.ok(far(last, [SEATS[type].x, SEATS[type].y, SEATS[type].z]) < 0.12, `${type}: does not sit in the driver's seat but at ${last.map((q) => q.toFixed(2))}`);
    // Out again on the same side: something stands against the other one.
    if (side < 0) { const wall = { ...spot(v, 1, 0.5, 0), hx: 0.1, hz: 6, yaw: v.yaw, top: 9 }; g.world = new StaticWorld([wall]); } g.clutter = new StaticWorld([]); through = 0; g.step(DT, F()); assert.ok(!p.vehicle && left(v, p) * side > v.hx, `${type} ${side}: gets out elsewhere`); watch('out')(); run(1.2, watch('out')); assert.ok(through > 0, `${type} ${side}: not out through the door`);
    assert.ok(Math.abs(last[1] - rest(HIPS)[1]) < 0.12, `${type}: does not stand up`);
  }
});

test('getting out she can walk any way at once, and her body goes along instead of round the car', () => {
  for (const type of CARS) for (const [mx, my] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (const fast of [false, true]) {
    const { g, p, v, run } = street(type); g.clutter = new StaticWorld([]); g.world = new StaticWorld([]); const f = drawn(p, v); g.board(v); run(0.5, () => f.step()); const hips = () => f.at(HIPS, rest(HIPS)); let last = hips(); const keys = { mx, my, run: fast, yaw: v.yaw }; g.step(DT, { ...keys, enter: true });
    for (let i = 0; i < 60; i++) { f.step(); const h = hips(); const step = far(h, last); last = h; assert.ok(step < 0.3, `${type}, key ${mx} ${my}${fast ? ' running' : ''}: the hips move ${step.toFixed(2)} m in one picture`); assert.ok(h[0] > -0.1, `${type}: comes by the other side`); g.step(DT, keys); }
    assert.ok(Math.hypot(last[0] - left(v, p), last[2] - ((p.x - v.x) * v.sin + (p.z - v.z) * v.cos)) < 0.2, `${type}: her body is not where she is`);
  }
});

test('out of a car that still rolls she goes through the door and not through what is behind it', () => {
  for (const speed of [2, 4, 8]) {
    const { g, p, v, run } = street('sedan'); g.clutter = new StaticWorld([]); g.world = new StaticWorld([]); const f = drawn(p, v); g.board(v); run(0.3, () => f.step()); v.asleep = false; v.vx = v.sin * speed; v.vz = v.cos * speed; g.step(DT, idle()); f.step(); g.step(DT, F()); assert.ok(!p.vehicle && v.speed > speed * 0.8); let through = 0;
    for (let i = 0; i < 50; i++) { f.step(); const h = f.at(HIPS, rest(HIPS)); if (Math.abs(h[0] - v.hx) < 0.15) { through++; assert.ok(h[2] > v.spec.door[1] - 0.12, `at ${speed} m/s she leaves the car at z ${h[2].toFixed(2)}`); } g.step(DT, idle()); } assert.ok(through > 0);
  }
});

test('whoever has no door to go through is there at once', () => {
  const { g, p, v, run } = street('hatch', 1); const f = drawn(p, v); run(0.3, () => f.step()); g.board(v); g.step(DT, idle()); f.step(); assert.ok(far(f.at(HIPS, rest(HIPS)), [SEATS.hatch.x, SEATS.hatch.y, SEATS.hatch.z]) < 0.12, 'glides in from the street without a door');
  for (const s of [1, -1]) { const wall = { ...spot(v, s, 0.5, 0), hx: 0.1, hz: 6, yaw: v.yaw, top: 9 }; (g.walls ??= []).push(wall); } g.world = new StaticWorld(g.walls); g.step(DT, F()); f.step(); const h = f.at(HIPS, rest(HIPS)); assert.ok(Math.abs(h[2]) > v.hz, `is dragged through the car, at ${h.map((q) => q.toFixed(2))}`);
});

// ---- what a door is made of ----
const { car } = await import('../src/render/cars.js'); const { truck } = await import('../src/render/trucks.js'); const { DOOR } = await import('../src/render/paint.js');
const model = (type, lod) => (SPECS[type].h > 3 ? truck : car)(type, lod); const marked = (s, i) => s.f[i * 4 + 3] >= DOOR;
// Where a point of a door is once that stands so far open.
const swung = ([hx, hz], [x, y, z], a) => { const s = Math.sign(x); const q = x * s - hx; const d = z - hz; return [s * (hx + q * Math.cos(a) - d * Math.sin(a)), y, hz + q * Math.sin(a) + d * Math.cos(a)]; };
const BEFORE = { hatch: [24497, 8648], sedan: [28159, 9790], estate: [26378, 9853], suv: [27219, 10492], sport: [25394, 8856], taxi: [27081, 9667], limo: [32159, 11046], wacht: [29697, 11082], van: [27112, 9773], wachtbus: [30790, 12217] };

test('the front doors are pieces of their own, on both sides, and only close by', () => {
  for (const type of CARS) for (const lod of [0, 1, 2, 3]) {
    const { solid, glass, hinge } = model(type, lod); const [front, back] = SPECS[type].door; let n = [0, 0]; let panes = 0;
    for (const s of [solid, glass]) {
      for (let i = 0; i < s.size; i++) if (marked(s, i)) { const [x, y, z] = s.p.subarray(i * 3, i * 3 + 3); n[x > 0 ? 0 : 1]++; if (s === glass) panes++; assert.ok(Math.abs(x) > 0.3 && y > 0.1, `${type}: something of a door at ${[x, y, z].map((q) => q.toFixed(2))}`); if (y < 1.2 && Math.abs(x) < SPECS[type].w / 2) assert.ok(z < front + 0.12 && z > back - 0.12, `${type} ${lod}: something of a door at z ${z.toFixed(2)}, y ${y.toFixed(2)}`); }
      for (let k = 0; k < s.i.length; k += 3) { const m = [0, 1, 2].map((j) => marked(s, s.i[k + j])); assert.ok(m[0] === m[1] && m[1] === m[2], `${type}: a door is stuck to the body`); }
    }
    if (lod > 1) { assert.deepEqual(n, [0, 0]); continue; } assert.ok(n[0] > 100 && n[0] === n[1], `${type}: ${n}`); assert.ok(panes > 10, `${type}: no window in the door`);
    assert.ok(Math.abs(hinge[1] - front) < 0.06, `${type}: the hinge is at ${hinge[1].toFixed(2)} and the door begins at ${front}`); assert.ok(hinge[0] > 0.6 && hinge[0] <= SPECS[type].w / 2 + 0.01);
    if (BEFORE[type]) assert.ok(solid.size < BEFORE[type][lod] * 1.2, `${type} ${lod}: ${solid.size} points, there were ${BEFORE[type][lod]}`);
  }
});

test('a door that opens swings clear of the wing in front of it', () => {
  for (const type of CARS) {
    const { solid, hinge } = model(type, 0); let wing = 0; for (let i = 0; i < solid.size; i++) { const [x, y, z] = solid.p.subarray(i * 3, i * 3 + 3); if (marked(solid, i) && Math.abs(x) < hinge[0] + 0.005) for (const a of [0.3, 0.7, WIDE]) wing = Math.max(wing, swung(hinge, [x, y, z], a)[2] - hinge[1]); }
    assert.ok(wing < 0.02, `${type}: ${(wing * 100).toFixed(1)} cm into the wing`);
  }
});
