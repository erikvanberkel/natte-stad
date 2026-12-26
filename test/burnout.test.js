// Burning rubber: handbrake and accelerator together in a car with rear-wheel drive.
import test from 'node:test';
import assert from 'node:assert/strict';
import { car, drive, track, turned, DT, DEG } from './drive.js';
import { SPECS, SPIN, collideStatic, stepVehicle } from '../src/sim/vehicle.js';
import { StaticWorld } from '../src/sim/collide.js';
import { Chase } from '../src/render/chase.js';
import { wheelSize } from '../src/render/dents.js';
import { Skids } from '../src/render/effects.js';
import { View } from '../src/render/view.js';
import { S } from '../src/world/layout.js';
import { Game } from '../src/sim/game.js';
import { Person } from '../src/sim/people.js';
import { straight } from './places.js';

const REAR = Object.keys(SPECS).filter((t) => SPECS[t].drive === 'r'); const OTHERS = Object.keys(SPECS).filter((t) => SPECS[t].drive && SPECS[t].drive !== 'r');
const quiet = new Proxy({}, { get: () => () => {} });
const burn = (steer = 0) => () => ({ gas: 1, hand: true, steer });
// Where the front axle is: a car that burns rubber turns round that.
const nose = (v) => [v.x + v.sin * v.spec.l * 0.3, v.z + v.cos * v.spec.l * 0.3];
// Degrees turned to the right in all, also past a full circle.
function rounds(v, secs, keys, city, each) { let was = v.yaw; let sum = 0; drive(v, secs, keys, city, (c, t) => { sum -= (c.yaw - was) * DEG; was = c.yaw; each?.(c, t); }); return sum; }

test('handbrake and accelerator spin the wheels of a car that stays where it is', () => {
  for (const type of REAR) {
    const v = car(type); let far = 0; drive(v, 3, burn(), undefined, (c) => { far = Math.max(far, Math.hypot(c.x, c.z)); });
    assert.ok(far < 0.3, `${type} creeps ${far.toFixed(2)} m`); assert.ok(v.spin > 10, `${type}: wheels at ${v.spin.toFixed(1)} m/s`); assert.ok(v.rpm > 0.85, `${type} revs to ${v.rpm.toFixed(2)}`); assert.ok(v.rearSpin > 20, `${type}: the rear wheels have not turned`);
    assert.ok(v.slip > 4, `${type} makes no noise`); assert.ok(Math.abs(turned(v)) < 0.1, `${type} turns by itself`);
  }
});

test('with the wheel turned it swings round its front wheels', () => {
  const by = {};
  for (const type of REAR) for (const steer of [1, -1]) {
    const v = car(type); const [x, z] = nose(v); let off = 0;
    const deg = steer * rounds(v, 3, burn(steer), undefined, (c) => { const [a, b] = nose(c); off = Math.max(off, Math.hypot(a - x, b - z)); });
    assert.ok(off < 0.5, `${type}: the nose wanders ${off.toFixed(2)} m`); assert.ok(deg > 40, `${type} turned ${deg.toFixed(0)} deg, steering ${steer}`); by[type] = deg;
  }
  assert.ok(by.sport > 360 && by.sport < 720, `sport: ${by.sport.toFixed(0)}`); assert.ok(by.sedan > 270 && by.sedan < by.sport, `sedan: ${by.sedan.toFixed(0)}`); assert.ok(by.truck < 180 && by.truck < by.van, `truck: ${by.truck.toFixed(0)}`);
});

test('only rear-wheel drive does it', () => {
  for (const type of OTHERS) for (const steer of [0, 1]) { const v = drive(car(type), 3, burn(steer)); assert.equal(v.spin, 0, type); assert.equal(v.rearSpin, 0, type); assert.ok(Math.hypot(v.x, v.z) > 3, `${type} is held in place`); }
  for (const type of ['fiets', 'bakfiets']) assert.equal(drive(car(type), 2, burn()).spin, 0, type);
});

test('the handbrake alone, the accelerator alone and reverse spin nothing', () => {
  for (const type of REAR) for (const keys of [{ hand: true }, { gas: 1 }, { gas: -1, hand: true }, { gas: 1, brake: 1 }]) { const v = car(type); let most = 0; drive(v, 2, () => keys, undefined, (c) => { most = Math.max(most, c.spin); }); assert.equal(most, 0, `${type}: ${JSON.stringify(keys)}`); }
});

test('a handbrake slide goes over into turning on the spot, without a jerk', () => {
  for (const type of REAR) for (const speed of [8, 12, 15, 20]) {
    const v = car(type, speed); let was = 0;
    drive(v, 7, burn(1), undefined, (c, t) => { const jump = Math.abs(c.w - was) * DEG; assert.ok(jump < 25, `${type} from ${speed} m/s: turn rate jumps by ${jump.toFixed(0)} deg/s after ${t.toFixed(2)} s`); was = c.w; });
    const [x, z] = nose(v); let off = 0; drive(v, 2, burn(1), undefined, (c) => { const [a, b] = nose(c); off = Math.max(off, Math.hypot(a - x, b - z)); });
    assert.ok(off < 0.5 && v.spin > 10 && v.w < -0.4, `${type} from ${speed} m/s: nose wanders ${off.toFixed(1)} m, spin ${v.spin.toFixed(1)}, turning ${(-v.w * DEG).toFixed(0)} deg/s`);
  }
});

test('driving straight on, the handbrake wins from the accelerator, and then the wheels spin', () => {
  for (const type of REAR) for (const speed of [5, 7, 10, 20]) { const v = car(type, speed); let last = speed; drive(v, 7, burn(), undefined, (c) => { assert.ok(c.speed < last + 0.01, `${type} speeds up from ${last.toFixed(1)} m/s`); last = c.speed; }); assert.ok(v.speed < 0.1 && v.spin > 10, `${type} from ${speed} m/s: ${v.speed.toFixed(1)} m/s, spin ${v.spin.toFixed(1)}`); }
});

test('at speed the handbrake slide is what it was', () => {
  for (const type of REAR) { const v = car(type, 20); let least = 99; drive(v, 0.8, burn(1), undefined, (c) => { least = Math.min(least, c.speed); assert.equal(c.spin, 0, `${type} spins at ${c.speed.toFixed(0)} m/s`); }); assert.ok(least > 9, `${type} is stopped`); }
});

test('letting go of the handbrake: off it goes, with a short wheelspin', () => {
  for (const type of REAR) for (const steer of [0, 1]) {
    const v = drive(car(type), 2, burn(steer)); let was = v.w; let marks = 0;
    drive(v, 1.5, () => ({ gas: 1 }), undefined, (c, t) => { assert.ok(Math.abs(c.w - was) * DEG < 25, `${type}: a jerk after ${t.toFixed(2)} s`); was = c.w; if (c.spin > 1) marks = t; });
    assert.ok(v.speed > (type === 'truck' ? 3 : 5), `${type} only does ${v.speed.toFixed(1)} m/s`); assert.ok(marks > 0.4 && marks < 1.5, `${type} spins for ${marks.toFixed(2)} s more`); assert.ok(v.spin < 1);
  }
});

test('letting go of the accelerator stops the wheels, and the car stands', () => {
  for (const type of REAR) { const v = drive(car(type), 2, burn(1)); drive(v, 0.35, () => ({ hand: true })); assert.ok(v.spin < 0.5, `${type} still spins at ${v.spin.toFixed(1)}`); drive(v, 1, () => ({ hand: true })); assert.ok(v.speed < 0.1 && Math.abs(v.w) < 0.05 && v.spin === 0, `${type} goes on at ${v.speed.toFixed(2)} m/s, ${(v.w * DEG).toFixed(0)} deg/s`); }
});

test('a trigger pressed halfway neither creeps nor stutters', () => {
  for (const type of REAR) for (const gas of [0.1, 0.2, 0.3, 0.5, 0.8]) { const v = car(type); drive(v, 4, () => ({ gas, hand: true })); assert.ok(Math.hypot(v.x, v.z) < 0.5, `${type} at ${gas}: ${Math.hypot(v.x, v.z).toFixed(2)} m`); }
  for (const type of REAR) for (const gas of [0.2, 0.25, 0.3, 0.35, 0.5]) { const v = car(type); const [x, z] = nose(v); let off = 0; drive(v, 4, () => ({ gas, hand: true, steer: 1 }), undefined, (c) => { const [a, b] = nose(c); off = Math.max(off, Math.hypot(a - x, b - z)); }); assert.ok(off < 0.5, `${type} at ${gas}, steering: the nose wanders ${off.toFixed(2)} m`); }
  const v = car('sport'); let was = 0; drive(v, 6, (t) => ({ gas: 0.5 + 0.5 * Math.sin(t * 9), hand: true, steer: 1 }), undefined, (c) => { assert.ok(Math.abs(c.w - was) * DEG < 25, 'a jerk'); was = c.w; }); assert.ok(Math.hypot(...nose(v)) < 3, 'it wanders off');
});

test('with its tail against a wall it leans on it, and is not ground to scrap', () => {
  for (const type of REAR) for (const steer of [1, -1]) {
    const v = car(type); const world = new StaticWorld([{ x: steer * -(v.hx + 0.6 + 2), z: 0, hx: 2, hz: 30, sin: 0, cos: 1, top: 9, kind: 'wall' }, { x: steer * (v.hx + 0.6 + 2), z: 0, hx: 2, hz: 30, sin: 0, cos: 1, top: 9, kind: 'wall' }]); let hurt = 0; let deep = 0;
    for (let i = 0; i < 600; i++) { Object.assign(v, { throttle: 1, hand: true, steer }); stepVehicle(v, DT, track()); collideStatic(v, world, (a, b, power, hit) => { hurt += Math.max(0, power - 5) * 0.7; if (i > 60) deep = Math.max(deep, hit.depth); }); } // as much as onHit in game.js
    assert.ok(hurt < v.spec.hp * 0.1, `${type} loses ${hurt.toFixed(0)} of its ${v.spec.hp} health in ten seconds`); assert.ok(deep < 0.25, `${type} sinks ${deep.toFixed(2)} m into the wall`); assert.ok(Math.abs(v.x) < v.hz && Number.isFinite(v.x), `${type} went through the wall`);
  }
});

test('the wheels stop with nobody at the wheel, in the air and under water', () => {
  const on = () => drive(car('sedan'), 2, burn(1)); let v = on(); v.driver = null; for (let i = 0; i < 60; i++) stepVehicle(v, DT, track()); assert.equal(v.spin, 0, 'without a driver'); assert.ok(v.slip < 0.1);
  v = on(); v.wreck = true; drive(v, 1, burn(1)); assert.equal(v.spin, 0, 'as a wreck');
  v = on(); v.y = 30; v.grounded = false; stepVehicle(v, DT, track()); assert.equal(v.spin, 0, 'in the air');
  v = on(); v.sunk = 0.01; stepVehicle(v, DT, { ...track(), isWater: () => true, wet: { at: () => 1 } }); assert.equal(v.spin, 0, 'under water');
});

test('it works on grass too, a little slower', () => {
  const on = (surface) => rounds(car('sport'), 3, burn(1), track(surface)); assert.ok(on(S.GRASS) > 200 && on(S.GRASS) < on(S.ROAD), `${on(S.GRASS).toFixed(0)} deg on grass, ${on(S.ROAD).toFixed(0)} on the road`);
});

test('spinning wheels do not seem to stand still on a screen that shows 60 pictures a second', () => {
  const spokes = { sedan: 10, taxi: 9, limo: 16, sport: 5, van: 9, truck: 8 }; assert.deepEqual(Object.keys(spokes).sort(), [...REAR].sort()); // see the rims in render/wheels.js
  for (const type of REAR) { const v = drive(car(type), 3, burn()); const was = v.rearSpin; drive(v, DT, burn()); const part = ((v.rearSpin - was) * 0.33 / wheelSize(SPECS[type].h)) / (2 * Math.PI / spokes[type]); assert.ok(Math.abs(part - Math.round(part)) > 0.2, `${type}: ${part.toFixed(2)} of the way to the next spoke`); }
});

test('the camera does not whirl round with it', () => {
  for (const type of REAR) {
    const v = drive(car(type), 0.5, burn(1)); const chase = new Chase(); let yaw = 0.3; let pitch = 0.16; const from = yaw;
    drive(v, 2, burn(1), undefined, (c) => { ({ yaw, pitch } = chase.update(DT, c, yaw, pitch, 9)); }); assert.ok(Math.abs(yaw - from) * DEG < 5, `${type}: the camera turns ${(Math.abs(yaw - from) * DEG).toFixed(0)} deg`);
  }
});

test('nor does the camera jump when the accelerator is let go', () => {
  for (const type of REAR) for (let secs = 1; secs < 3; secs += 0.1) for (const steer of [0, 1]) {
    const v = car(type); const chase = new Chase(); let yaw = 0.3; let pitch = 0.16; const film = (c) => { ({ yaw, pitch } = chase.update(DT, c, yaw, pitch, 9)); };
    drive(v, secs, burn(1), undefined, film); const from = yaw; drive(v, 1.5, () => ({ hand: true, steer }), undefined, film); assert.ok(Math.abs(yaw - from) * DEG < 5, `${type} after ${secs.toFixed(1)} s: ${(Math.abs(yaw - from) * DEG).toFixed(0)} deg`);
  }
});

test('it gets going in half a second, not at once', () => {
  for (const type of REAR) { const rate = []; drive(car(type), 2, burn(1), undefined, (c) => rate.push(-c.w)); const at = (t) => rate[Math.round(t / DT)] / rate.at(-1); assert.ok(at(0.15) < 0.4 && at(0.7) > 0.8, `${type}: ${(at(0.15) * 100).toFixed(0)}% after 0.15 s, ${(at(0.7) * 100).toFixed(0)}% after 0.7 s`); }
});

// A quiet street with only Sjaan on it, at the wheel.
function street(type) {
  const g = new Game({ fx: quiet }); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; const p = straight(g.city, 110, 5); g.teleport(p.x, p.z); g.vehicles = []; g.peds = []; g.trams = [];
  const q = p.at(20); const v = g.addVehicle(type, q.x, q.z, p.yaw); g.board(v); return { g, p, v, run(secs, keys) { for (let t = 0; t < secs; t += DT) g.step(DT, { mx: 0, my: 0, yaw: 0, ...keys }); } };
}

test('a car that she leaves while it burns rubber goes quiet', () => {
  for (const type of REAR) for (const steer of [0, 1]) for (const leave of [(g, run) => run(DT, { mx: steer, my: 1, hand: true, enter: true }), (g) => g.arrested()]) {
    const { g, v, run } = street(type); run(3, { mx: steer, my: 1, hand: true }); assert.ok(v.spin > 10); leave(g, run); run(1.5, {}); assert.ok(g.player.vehicle !== v, 'still in it'); assert.equal(v.spin, 0, `${type}: its wheels go on spinning, steering ${steer}`); assert.ok(v.slip < 0.1 && v.speed < 0.1, `${type}: it goes on screeching`);
  }
});

test('whoever stands beside a swinging tail is knocked over, and nobody is by a car that burns rubber straight on', () => {
  const swing = (steer, type = 'sedan') => {
    const { g, p, v } = street(type); const w = p.at(20 - v.hz * 0.6, -v.hx - 0.9); const o = new Person(w.x, w.z, 'ped'); o.state = 'idle'; o.idle = 99; g.peds.push(o); let down = false;
    for (let i = 0; i < 90; i++) { g.step(DT, { mx: steer, my: 1, hand: true, yaw: 0 }); down ||= o.down > 0; } return down;
  };
  assert.ok(swing(1), 'the tail passes through somebody'); assert.ok(!swing(0), 'knocked over by a car that stands still'); assert.ok(!swing(0, 'hatch'));
});

// ---------------------------------------------------------------- what it leaves behind
// A car, and the marks that it makes: list() gives every piece that is there, with its middle and how dark it is.
function marks(type, surface) {
  const v = car(type); const city = track(surface); const skids = new Skids({ add() {} }); const game = { vehicles: [v], city };
  const list = () => { const out = []; for (let i = 0; i < skids.a.length; i += 6) if (skids.a[i] > 0) { const p = skids.p.subarray(i * 3, i * 3 + 18); out.push({ x: (p[0] + p[6]) / 2, y: p[1], z: (p[2] + p[8]) / 2, dark: skids.a[i] }); } return out; };
  return { v, list, run(secs, keys) { drive(v, secs, keys, city, () => skids.update(game, DT)); return list(); } };
}

test('wheels that spin in one place leave two marks, darker and darker', () => {
  for (const type of REAR) {
    const m = marks(type); const early = m.run(0.8, burn()); const late = m.run(3, burn()); assert.equal(early.length, 2, `${type}: ${early.length} marks`); assert.equal(late.length, 2);
    assert.ok(late[0].dark > early[0].dark + 0.2 && late[0].dark < 0.86, `${type}: from ${early[0].dark.toFixed(2)} to ${late[0].dark.toFixed(2)}`);
    const { spec } = m.v; for (const side of [-1, 1]) assert.ok(late.some((p) => Math.abs(p.x - side * spec.w * 0.41) < 0.1 && Math.abs(p.z + spec.l * 0.3) < 0.15), `${type}: a mark beside the tyre`);
  }
});

test('turning on the spot draws a ring round the front wheels, and it stays', () => {
  const m = marks('sedan'); const [x, z] = nose(m.v); const first = m.run(3.2, burn(1)); assert.ok(first.length > 100, `${first.length} pieces`);
  const { l, w } = m.v.spec; const far = Math.hypot(l * 0.6, w * 0.41); for (const p of first) assert.ok(Math.abs(Math.hypot(p.x - x, p.z - z) - far) < 0.5, 'a mark off the ring');
  const sides = new Set(first.map((p) => Math.floor((Math.atan2(p.x - x, p.z - z) / Math.PI + 1) * 6))); assert.ok(sides.size >= 12, 'the ring is not closed');
  m.run(4, () => ({ gas: 1 })); const place = m.list().filter((p) => Math.abs(Math.hypot(p.x - x, p.z - z) - far) < 0.5).length; m.v.x += 200; m.run(60, burn(1)); // a minute of turning elsewhere
  assert.equal(m.list().filter((p) => Math.abs(Math.hypot(p.x - x, p.z - z) - far) < 0.5).length, place, 'the first ring is gone');
});

test('pulling away leaves two stripes', () => { const m = marks('sport'); m.run(1, burn()); const from = m.v.z - m.v.spec.l * 0.3; const all = m.run(3, () => ({ gas: 1 })); const long = Math.max(...all.map((p) => p.z)) - from; assert.ok(long > 1.5 && long < 12, `${long.toFixed(1)} m of stripes`); });

test('marks lie on the road, also on a slope and on a pavement', () => {
  const slope = (x, z) => 3 + z * 0.08; const city = { ...track(), groundHeight: slope, footHeight: (x, z) => slope(x, z) + 0.12 }; const v = car('sedan'); v.y = v.floor = 3; const skids = new Skids({ add() {} }); drive(v, 2, burn(1), city, () => skids.update({ vehicles: [v], city }, DT));
  assert.ok(skids.n > 40); for (let i = 0; i < skids.n * 18; i += 3) { const [x, y, z] = skids.p.subarray(i, i + 3); assert.ok(Math.abs(y - slope(x, z) - 0.145) < 0.06, `${(y - slope(x, z)).toFixed(2)} m above the ground`); }
  const low = car('sedan'); low.y = -2; const under = new Skids({ add() {} }); Object.assign(low, { spin: 9, grounded: true }); under.update({ vehicles: [low], city: track() }, DT); assert.ok(under.p[1] < -1.9, 'the marks of a car below lie on the road above it');
});

test('no black marks on grass, or from a car that cannot do it', () => {
  for (const [type, ground] of [['sedan', S.GRASS], ['sedan', S.YARD], ['hatch', S.ROAD], ['fiets', S.ROAD]]) assert.equal(marks(type, ground).run(2, burn()).length, 0, `${type} on ${ground}`);
});

test('a slide at speed leaves marks as before', () => { const m = marks('hatch'); m.v.vz = m.v.vf = m.v.speed = 18; const all = m.run(1, () => ({ steer: 1, hand: true })); assert.ok(all.length > 30 && all.every((p) => p.dark <= 0.5), `${all.length} pieces`); });

test('only the pieces that changed go to the graphics card', () => {
  const m = marks('sedan'); m.run(2, burn(1)); const skids = new Skids({ add() {} }); const v = car('sedan'); const game = { vehicles: [v], city: track() }; let most = 0;
  drive(v, 3, burn(1), undefined, () => { const { al } = skids.o.geometry.attributes; al.clearUpdateRanges(); const was = al.version; skids.update(game, DT); const sent = al.updateRanges.reduce((s, r) => s + r.count, 0); if (al.version > was) assert.ok(sent > 0, 'everything is sent'); most = Math.max(most, sent); }); assert.ok(most > 0 && most <= 24, `${most} numbers in one frame`);
});

// What the picture throws into the air while a car does this for so many seconds: every puff and clod, with the moment it appeared.
function thrown(type, keys, { rain = 0, surface, secs = 5, after } = {}) {
  const v = car(type); const city = { ...track(surface), wet: { at: () => 1 } }; const out = []; let now = 0; const add = (x, y, z, vx, vy, vz, life, s0, s1, rgb, alpha, grav) => out.push({ at: now, life, size: s1, alpha, grav, x, z, rgb });
  const view = { game: { vehicles: [v], shots: [] }, particles: { add }, cam: { position: { x: 0, y: 2, z: -6 } }, rainNow: rain };
  drive(v, secs, keys, city, (c, t) => { now = t; View.prototype.emit.call(view); }); if (after) { after(v); out.length = 0; drive(v, 2, keys, city, () => View.prototype.emit.call(view)); }
  return out;
}
const alive = (out, t) => out.filter((p) => p.at <= t && p.at + p.life > t).length;

test('burning rubber smokes, but not so much that the picture stutters', () => {
  for (const type of REAR) for (const steer of [0, 1]) {
    const all = thrown(type, burn(steer)); let most = 0; for (let t = 0; t < 5; t += 0.1) most = Math.max(most, alive(all, t)); assert.ok(alive(all, 3) > 15, `${type}: only ${alive(all, 3)} puffs`); assert.ok(most <= 45, `${type}: ${most} puffs`);
    assert.ok(all.every((p) => p.size > 1 && p.grav < 0), 'something other than smoke');
    if (!steer) for (const side of [-1, 1]) assert.ok(all.filter((p) => Math.abs(p.x - side * SPECS[type].w * 0.41) < 0.3).length > all.length * 0.3, `${type}: no smoke from one of the tyres`);
  }
  assert.equal(thrown('hatch', burn()).length, 0, 'a car that cannot do it smokes');
});

test('in heavy rain there is less smoke, and on grass mud flies instead', () => {
  const thick = (rain) => { const all = thrown('sedan', burn(), { rain }); return all.reduce((s, p) => s + p.alpha, 0) / all.length; }; assert.ok(thick(1) < thick(0) * 0.7, `${thick(1).toFixed(2)} in the rain, ${thick(0).toFixed(2)} without`);
  for (const surface of [S.GRASS, S.YARD]) { const all = thrown('sedan', burn(), { surface }); assert.ok(all.length > 100 && all.every((p) => p.size < 0.3 && p.grav > 5), `not mud on ${surface}`); }
});

test('without a driver, or as a wreck, the smoke of the tyres stops', () => { for (const after of [(v) => { v.driver = null; }, (v) => { v.hand = false; v.sunk = 9; }]) assert.ok(thrown('sedan', burn(), { after }).length < 12); });

test('the spin never exceeds what it is said to be', () => { for (const type of REAR) { const v = car(type); drive(v, 5, burn(1), undefined, (c) => { assert.ok(c.spin >= 0 && c.spin <= SPIN); }); } });
