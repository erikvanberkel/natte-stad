// Up De Spriet and down again: the lift, the gallery at the top, and over the railing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { Person } from '../src/sim/people.js';
import { LaneDriver, onLane, Tram } from '../src/sim/traffic.js';
import { pads } from '../src/touch.js';
import { aloft, RIDE } from '../src/sim/lookout.js';
import { cabin, hull, LOOKOUT as L, SCOPES } from '../src/world/lookout.js';
import { S } from '../src/world/layout.js';
import { roofTop } from '../src/world/roofline.js';
import { inside } from '../src/world/shape.js';
import { apart } from '../src/core/util.js';
import { Audio } from '../src/audio/index.js';

const DT = 1 / 60; const TAU = Math.PI * 2;
const world = ({ crowd = false } = {}) => { const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; if (!crowd) g.pedTick = 1e9; return g; };
const go = (g, secs, inp = {}) => { for (let t = 0; t < secs - 1e-9; t += DT) g.step(DT, { mx: 0, my: 0, yaw: 0, ...(typeof inp === 'function' ? inp(t) : inp) }); };
const out = (p) => Math.hypot(p.x - L.x, p.z - L.z);
const atFoot = (o) => { const g = world(o); g.teleport(L.x, L.z + 9); g.vehicles = []; g.peds = []; go(g, 1.2, { my: 1, yaw: Math.PI }); return g; };
const atTop = (o) => { const g = atFoot(o); go(g, DT, { use: true }); go(g, RIDE + 0.5); return g; };
// Puts her somewhere on the gallery, looking outwards.
const place = (g, a, r = 9) => Object.assign(g.player, { x: L.x + Math.sin(a) * r, z: L.z + Math.cos(a) * r, y: L.floor, vx: 0, vz: 0, vy: 0, yaw: a, airborne: false });

test('E at the door brings her up to the gallery, and E up there brings her down again', () => {
  const g = atFoot(); const p = g.player; assert.equal(g.prompt?.key, 'E'); assert.match(g.prompt.text, /lift up/);
  go(g, DT, { use: true }); assert.equal(p.state, 'lift'); assert.equal(p.free, false); let last = p.y;
  for (let t = 0; p.state === 'lift'; t += DT) { assert.ok(t < RIDE + 0.5, 'the lift never arrives'); go(g, DT); if (p.state === 'lift') { assert.ok(p.y >= last && p.y - last < 0.6, `goes ${p.y - last} m in one step`); last = p.y; } }
  assert.ok(last > cabin(1) - 0.1); assert.ok(aloft(p)); go(g, 1); assert.ok(Math.abs(p.y - L.floor) < 0.02, `stands at ${p.y}`); assert.equal(p.airborne, false); assert.ok(out(p) > L.inner && out(p) < L.rail); assert.equal(g.lift, null);
  go(g, 2, { my: 1, yaw: Math.PI }); assert.match(g.prompt?.text ?? '', /lift down/); go(g, DT, { use: true }); go(g, RIDE + 0.5); go(g, 0.5);
  assert.equal(p.state, 'foot'); assert.ok(p.y < 0.3, `still at ${p.y}`); assert.ok(out(p) > L.hall); const from = p.z; go(g, 1, { my: 1 }); assert.ok(p.z > from + 2, 'cannot walk away');
});
test('nobody goes up while the Stadswacht is after them, but down always goes', () => {
  const g = atFoot(); g.heat.set(2, g); go(g, DT); assert.deepEqual(g.prompt, { key: '!', text: 'Lose the Stadswacht first' }); go(g, DT, { use: true }); assert.equal(g.player.state, 'foot');
  const h = atTop(); place(h, 0, 7.2); h.heat.set(2, h); go(h, DT, { use: true }); assert.equal(h.player.state, 'lift');
});
test('on the gallery she stays between the wall and the railing, however she runs', () => {
  const g = atTop(); const p = g.player;
  for (let i = 0; i < 16; i++) for (const way of [0, Math.PI, 1.9]) { place(g, (i / 16) * TAU); go(g, 3, (t) => ({ my: 1, yaw: (i / 16) * TAU + way, run: t > 0.5 })); const r = out(p); assert.ok(r >= L.inner + p.r - 0.02 && r <= L.rail - p.r + 0.02, `${r} m from the middle`); assert.ok(Math.abs(p.y - L.floor) < 0.02, `at ${p.y} m`); }
  for (const a of SCOPES) for (const r of [7.5, 11.6]) { place(g, a, r); let near = 9; for (let t = 0; t < 1.5; t += DT) { go(g, DT, { my: 1, yaw: r < 9 ? a : a + Math.PI }); near = Math.min(near, Math.hypot(p.x - L.x - Math.sin(a) * L.scope, p.z - L.z - Math.cos(a) * L.scope)); } assert.ok(near > p.r + 0.1, `walks through a telescope, to ${near} m`); }
  place(g, 1); go(g, 3, (t) => ({ jump: Math.round(t / DT) % 50 === 0 })); go(g, 1); assert.ok(Math.abs(p.y - L.floor) < 0.02, 'a jump in the middle ends on the floor');
});
test('over the railing: under the umbrella she floats down unhurt, without it she ends up in hospital', () => {
  for (let i = 0; i < 8; i++) for (const run of [false, true]) { const g = atTop(); const a = (i / 8) * TAU; place(g, a, 11.2); g.player.hp = 100; go(g, 0.4, { my: 1, yaw: a, run }); go(g, DT, { my: 1, yaw: a, run, jump: true }); go(g, 1, { my: 1, yaw: a, run }); assert.ok(out(g.player) > L.edge && g.player.y < L.floor, `${out(g.player)} m out, at ${g.player.y} m`); if (i) continue;
    go(g, DT, { brolly: true }); const from = g.time; while (g.player.airborne) { assert.ok(g.time - from < 60); go(g, 0.1); } assert.ok(g.time - from > 30, `down in ${g.time - from} s`); assert.equal(g.player.hp, 100); assert.equal(g.player.state, 'foot'); }
  const g = atTop(); place(g, 0, 11.2); let ko = false; const real = g.knockOut.bind(g); g.knockOut = () => { ko = true; real(); }; go(g, 0.3, { my: 1 }); go(g, DT, { my: 1, jump: true }); go(g, 5); assert.ok(ko); go(g, 4); assert.equal(g.player.out, null); assert.ok(g.player.y < 0.3 && out(g.player) > 50, 'not at the hospital');
});
test('drifting back at the tower she slides along it and never ends up inside', () => {
  for (let i = 0; i < 8; i++) {
    const g = atTop(); const p = g.player; const a = (i / 8) * TAU; place(g, a, 11.3); go(g, DT, { my: 1, yaw: a, jump: true }); go(g, 1, { my: 1, yaw: a }); go(g, DT, { brolly: true }); let far = 0;
    for (let t = 0; t < 45 && p.airborne; t += DT) { const [x, z] = [p.x, p.z]; const b = Math.atan2(L.x - p.x, L.z - p.z); go(g, DT, { my: 1, yaw: b }); assert.ok(out(p) >= hull(p.y) + p.r - 0.05, `${out(p)} m from the middle at ${p.y} m`); far = Math.max(far, Math.hypot(p.x - x, p.z - z)); }
    assert.equal(p.airborne, false, 'hangs somewhere'); go(g, 0.5); assert.ok(p.y < 0.3, `stands at ${p.y} m`); assert.ok(far < 0.25, `pushed ${far} m in one step`);
  }
});
test('starting again or a knock-out, in the lift and on the gallery, puts her on the ground', () => {
  for (const where of ['lift', 'gallery']) for (const how of ['again', 'ko']) {
    const g = where === 'gallery' ? atTop() : atFoot(); if (where === 'lift') { go(g, DT, { use: true }); go(g, RIDE / 2); }
    if (how === 'again') g.teleport(0, -100); else { g.knockOut(); go(g, 4.2); } g.vehicles = []; go(g, 0.5); const p = g.player; assert.equal(p.state, 'foot', `${where}, ${how}`); assert.equal(g.lift, null); assert.ok(p.free); assert.ok(p.y < 0.5, `${where}, ${how}: at ${p.y} m`); const { x, z } = p; for (const yaw of [0, 1.57, 3.14, 4.7]) go(g, 0.5, { my: 1, yaw }); assert.ok(p.airborne === false && p.y < 0.5 && Math.hypot(p.x - x, p.z - z) < 5);
  }
});

test('height only counts once it is more than a few steps', () => {
  assert.equal(apart({ x: 0, z: 0, y: 0 }, { x: 3, z: 4, y: 3 }), 5); assert.ok(apart({ x: 0, z: 0, y: 0 }, { x: 0, z: 0, y: 90 }) > 80);
});
test('whoever is on the ground leaves her alone at the top', () => {
  const g = atTop(); const p = g.player; place(g, 0.3, 11); const crowd = []; for (let i = 0; i < 8; i++) { const o = new Person(L.x + Math.sin(0.3 + i * 0.03) * 11, L.z + Math.cos(0.3 + i * 0.03) * 11 + i * 0.1, i < 4 ? 'officer' : 'ped'); o.y = 0.12; crowd.push(o); }
  g.peds = crowd; g.heat.set(3.5, g); p.hp = 100; const still = crowd.slice(4).map((o) => { o.state = 'idle'; o.idle = 99; return o; });
  for (let t = 0; t < 20; t += DT) { go(g, DT); assert.equal(p.held, 0, 'held from below'); } assert.equal(p.hp, 100); assert.equal(p.out, null); assert.equal(g.shots.length, 0);
  // Alone on the plaza, straight under her: nothing pushes them aside.
  g.peds = [still[0]]; Object.assign(still[0], { x: p.x + 0.2, z: p.z, vx: 0, vz: 0, state: 'idle', idle: 99 }); const { x, z } = still[0]; go(g, 1); assert.ok(Math.hypot(still[0].x - x, still[0].z - z) < 0.01, 'pushed from above');
  g.cash.push({ x: p.x, z: p.z, n: 10, t: 40 }); const { money } = p; go(g, 0.5); assert.equal(p.money, money, 'picks up money 90 metres below');
});
test('trouble that starts at the top waits at the foot, on the ground it blows over', () => {
  const g = atTop(); g.heat.set(1, g); go(g, 30); assert.ok(g.heat.level > 0, 'forgotten at the top'); g.teleport(0, -100); g.vehicles = []; g.peds = []; go(g, 30); assert.equal(g.heat.level, 0);
});
test('fireworks high in the air hurt nobody on the ground, and a banger lies on the floor of the gallery', () => {
  const g = atTop(); const o = new Person(L.x, L.z + 11, 'ped'); o.y = 0.12; g.peds = [o]; const { hp } = o; g.explode(L.x, 90, L.z + 11, 1, true, true); assert.equal(o.hp, hp); assert.equal(o.down, 0);
  g.explode(L.x, 1, L.z + 11, 1, true, true); assert.ok(o.hp < hp && o.down > 0, 'and on the ground they do');
  const b = { kind: 'knaller', x: L.x, y: L.floor + 1.4, z: L.z + 9, vx: 0, vy: 1, vz: 0.5, t: 1.5 }; g.shots = [b]; for (let t = 0; t < 1.4; t += DT) { go(g, DT); assert.ok(b.y > L.floor, `falls through the floor, to ${b.y}`); }
});
test('straight above a car or a person she can neither get in nor hit them', () => {
  const g = atTop(); const p = g.player; place(g, 0.4, 11.4); const car = g.addVehicle('sedan', p.x, p.z, 0); const o = new Person(p.x + Math.sin(0.4) * 0.7, p.z + Math.cos(0.4) * 0.7, 'ped'); o.y = 0.12; o.state = 'idle'; o.idle = 99; g.peds = [o]; go(g, 0.2); assert.notEqual(g.prompt?.key, 'F');
  const was = [car.hp, o.hp]; p.item = 0; go(g, DT, { enter: true }); assert.equal(p.vehicle, null); assert.equal(p.entering, null); for (let i = 0; i < 4; i++) { go(g, DT, { attack: true, yaw: 0.4 }); go(g, 0.7); } assert.deepEqual([car.hp, o.hp], was); assert.equal(o.state, 'idle');
});
test('in the lift nobody gets hold of her, and at the foot they do again', () => {
  const g = atTop(); const p = g.player; place(g, 0, 7.2); go(g, DT, { use: true }); assert.equal(p.state, 'lift');
  g.heat.set(2, g); g.peds = [-1, 0, 1].map((k) => { const o = new Person(L.x + k, L.z + 7.5, 'officer'); o.y = 0.12; return o; }); while (p.state === 'lift') { go(g, DT); if (p.state === 'lift') assert.equal(p.held, 0); assert.equal(p.out, null); } let held = 0; for (let t = 0; t < 4 && !p.out; t += DT) { go(g, DT); held = Math.max(held, p.held); } assert.ok(held > 0 || p.out, 'nobody waits for her');
});
test('the lift hums on its way, also before anyone has worked the crane', () => {
  const g = atFoot(); go(g, DT, { use: true }); go(g, RIDE / 2); const heard = []; const desk = { dt: DT, bed: (name, amount, rate) => heard.push({ name, amount, rate }) };
  Audio.prototype.crane.call(desk, g.crane, false, g.lift); Audio.prototype.crane.call(desk, g.crane, false, null); const [on, off] = heard; assert.equal(on.name, 'winch'); assert.ok(on.amount > 0.3 && Number.isFinite(on.rate), `amount ${on.amount}, speed ${on.rate}`); assert.equal(off.amount, 0);
});

// In the air at x, z and y, umbrella open or not, until she is down.
const drop = (g, x, z, y, o = {}, inp = {}) => { const p = g.player; Object.assign(p, { x, z, y, vx: 0, vz: 0, vy: 0, airborne: true, down: 0, hp: 100, out: null, state: 'foot', brolly: true, ...o }); let far = 0; for (let t = 0; t < 60 && p.airborne && !p.out; t += DT) { const [a, b] = [p.x, p.z]; go(g, DT, inp); if (!p.out) far = Math.max(far, Math.hypot(p.x - a, p.z - b)); } return far; };

test('whoever floats into a closed courtyard is let out, and elsewhere nobody asks', () => {
  for (const [x, z] of [[-386, -123], [-390, -127], [-176, -326]]) {
    const g = world(); const p = g.player; drop(g, x, z, 14); go(g, 0.5); assert.ok(p.y < 0.5); assert.deepEqual([g.prompt?.key, g.prompt?.text], ['E', 'Ask to be let out'], `at ${x}, ${z}`);
    go(g, DT, { use: true }); go(g, 0.2); assert.equal(g.prompt?.text === 'Ask to be let out', false); assert.equal(g.city.surface(p.x, p.z), S.WALK); const from = [p.x, p.z]; let far = 0; for (let k = 0; k < 8; k++) { go(g, 3, { my: 1, yaw: k * 0.785 }); far = Math.max(far, Math.hypot(p.x - from[0], p.z - from[1])); } assert.ok(far > 8, `only gets ${far} m away`);
  }
  const g = world(); drop(g, L.x, L.z + 20, 14); go(g, 0.5); assert.equal(g.prompt, null);
});
test('nobody floats out of the world, however high', () => {
  for (const [x, z, yaw] of [[-470, -228, -Math.PI / 2], [-388, -420, Math.PI], [-470, -400, -Math.PI / 2 - 0.4]]) { const g = world(); drop(g, x, z, 88, {}, { my: 1, yaw, run: true }); const p = g.player; assert.ok(p.x > -494, `at ${p.x}`); go(g, 0.5); if (g.prompt) { go(g, DT, { use: true }); assert.equal(g.city.surface(p.x, p.z), S.WALK); } }
});
test('a fall of ninety metres ends in hospital, also when a blast came first or a car stands below', () => {
  const g = atTop(); place(g, 0.4, 13); Object.assign(g.player, { airborne: true, down: 1.2, hp: 100 }); go(g, 6); assert.ok(g.player.out, 'gets up again after a fall while knocked over');
  for (let k = 0; k < 24; k++) { const h = world(); const car = h.addVehicle('sedan', L.x, L.z + 24, 0.3); car.keep = true; drop(h, L.x + (k % 3) * 0.3, L.z + 24 + (k % 5) * 0.4, 60 + k * 0.13, { brolly: false }); go(h, 0.2); assert.ok(h.player.out, `unhurt on the roof of a car, from ${60 + k * 0.13} m`); }
});
test('on a roof she slides off to the street, and not by metres at once', () => {
  const g = world(); let n = 0; const steep = g.city.buildings.find((q) => q.style === 'house'); assert.ok(roofTop(steep, steep.x, steep.z) > steep.h + 2); { drop(g, steep.x, steep.z, steep.h + 9); const p = g.player; Object.assign(p, { x: steep.x, z: steep.z, y: roofTop(steep, steep.x, steep.z) + 1, vx: 0, vz: 0, vy: 0, airborne: true }); for (let k = 0; k < 400 && p.airborne; k++) { go(g, DT); if (inside(steep.poly, p.x, p.z)) assert.ok(p.y > roofTop(steep, p.x, p.z) - 0.4, `under the tiles at ${p.y.toFixed(1)} m`); } g.shut = null; }
  for (const b of g.city.buildings.filter((q) => q.poly && q.y < 1 && q.h < 24 && Math.hypot(q.x - L.x, q.z - L.z) < 230)) { if (n++ % 4) continue; const p = g.player; const far = drop(g, b.x, b.z, b.h + 6); assert.equal(p.airborne, false, `still on the roof at ${b.x.toFixed(0)}, ${b.z.toFixed(0)}`); assert.ok(far < 0.35, `jumps ${far.toFixed(2)} m from ${b.x.toFixed(0)}, ${b.z.toFixed(0)}`); assert.equal(p.hp, 100); go(g, 0.3); assert.ok(p.y < 1); g.shut = null; } assert.ok(n > 80, `${n} houses`);
});
test('lost umbrellas and money are for whoever stands beside them', () => {
  const g = world(); const p = g.player; const u = g.city.umbrellas[2]; const { money } = p; g.cash.push({ x: u.x, z: u.z, n: 10, t: 40 }); Object.assign(p, { x: u.x, z: u.z, y: 12, airborne: true, brolly: true }); go(g, 0.5); assert.equal(g.found.size, 0); assert.equal(p.money, money);
  Object.assign(p, { x: u.x, z: u.z, y: g.city.footHeight(u.x, u.z), vy: 0, airborne: false }); go(g, 0.2); assert.equal(g.found.size, 1); assert.equal(p.money, money + 60);
});
test('officers wait at the door of the lift, also those who came by car, and let her land first', () => {
  const g = atTop(); const p = g.player; place(g, 2.5, 11); g.heat.set(2, g); const car = g.addVehicle('wacht', L.x + 20, L.z + 12, 0); car.keep = true; car.update = () => {}; const men = Array.from({ length: 6 }, (_, k) => { const o = new Person(L.x - 14 + k, L.z - 12, 'officer'); o.y = 0.12; o.car = car; return o; }); g.peds = men;
  go(g, 12); const wait = () => { for (const o of men) { assert.equal(o.gone ?? false, false, 'went back to the car'); assert.ok(Math.hypot(o.x - L.x, o.z - L.z - 6.3) < 7, `waits at ${(o.x - L.x).toFixed(1)}, ${(o.z - L.z).toFixed(1)}`); } }; wait(); for (const a of men) for (const b of men) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.3, 'two in the same place');
  place(g, 0, 7.2); go(g, DT, { use: true }); go(g, RIDE - 0.5); assert.equal(p.state, 'lift'); wait();
  const h = world(); h.heat.set(3.2, h); const o = new Person(L.x, L.z + 24, 'officer'); o.y = 0.12; h.peds = [o]; Object.assign(h.player, { x: L.x + 0.5, z: L.z + 24, y: 9, airborne: true, brolly: true, hp: 100 }); while (h.player.y > 2.2) { go(h, DT); assert.equal(h.player.held, 0, `held at ${h.player.y.toFixed(1)} m`); }
});
test('traffic only minds her when she is on the street', () => {
  const g = world(); const p = g.player; const e = g.city.edges.filter((q) => q.len > 120)[0]; const l = g.city.lane(e, e.a, e.lane);
  const slowest = (y) => { const a = onLane(l, 10); const b = onLane(l, 70); const v = g.addVehicle('hatch', a.x, a.z, Math.atan2(a.dx, a.dz)); v.driver = g.makeDriver(v); v.ai = new LaneDriver(g.city, v, e, e.a, 12); v.vx = a.dx * 8; v.vz = a.dz * 8; g.vehicles = [v]; let slow = 99; for (let t = 0; t < 12 && (v.x - b.x) * b.dx + (v.z - b.z) * b.dz < 0; t += DT) { Object.assign(p, { x: b.x, z: b.z, y, vx: 0, vz: 0, vy: 0 }); go(g, DT); slow = Math.min(slow, v.speed); } return slow; };
  assert.ok(slowest(0.02) < 0.5); assert.ok(slowest(40) > 3);
  const rings = (y) => { const t = new Tram(g.city, 400, 1); g.trams = [t]; const f = t.cars[0]; Object.assign(p, { x: f.x + f.sin * 16, z: f.z + f.cos * 16, y }); t.update(DT, g); return t.bell > 0; }; assert.equal(rings(0.1), true); assert.equal(rings(40), false);
});
test('from high up nothing appears in front of her eyes', () => {
  const g = atTop(); place(g, 0.8, 11); g.view = { x: Math.sin(0.8), z: Math.cos(0.8) }; for (let k = -5; k <= 5; k++) for (const r of [70, 100, 140]) { const a = 0.8 + k * 0.15; assert.equal(g.population.hidden(L.x + Math.sin(a) * r, L.z + Math.cos(a) * r, 38), false, `${r} m away`); } assert.equal(g.population.hidden(L.x - Math.sin(0.8) * 90, L.z - Math.cos(0.8) * 90, 38), true);
});
test('only a jump at the railing gets her over it: not one along it, and not one from before', () => {
  for (const side of [-1, 1]) { const g = atTop(); const p = g.player; place(g, 0.5, 11.6); for (let t = 0; t < 2; t += DT) { const a = Math.atan2(p.x - L.x, p.z - L.z); go(g, DT, { my: 1, yaw: a + side * 1.5, jump: t > 0.4 && t < 0.42 }); } go(g, 1); assert.ok(out(p) < L.rail && p.y > L.floor - 0.1, 'over it while walking along it'); }
  const g = atTop(); const p = g.player; place(g, 0.5, 11.55); go(g, DT, { jump: true }); go(g, 1.2); assert.ok(out(p) < L.rail); g.explode(L.x + Math.sin(0.5) * 10, L.floor + 0.3, L.z + Math.cos(0.5) * 10, 0.6, true, true); go(g, 1.5); assert.ok(out(p) < L.rail + 0.01, 'blown through the railing');
});
test('up there she hears her own bangs from nearby and the footsteps of the street from far away', () => {
  const loud = (name, at) => { let v = 0; Audio.prototype.play.call({ live: true, c: { currentTime: 9 }, last: {}, ear: { x: L.x, y: 91, z: L.z + 9, yaw: 0, vx: 0, vz: 0 }, buf: () => ({}), shut: () => false, world: 1, front: 2, once: (b, gain) => { v = gain; return {}; } }, name, at); return v; };
  assert.ok(loud('boom', { x: L.x, y: 90, z: L.z + 11.5 }) / loud('boom', { x: L.x + 6, y: 90, z: L.z + 9 }) < 1.6); assert.equal(loud('step', { x: L.x, y: 0.1, z: L.z + 9.5 }), 0); const said = []; const g = world(); g.fx = new Proxy({}, { get: (_, k) => (k === 'sound' ? (...a) => said.push(a) : () => {}) }); g.explode(L.x, 90, L.z + 11, 1, true, true); assert.equal(said.find((q) => q[0] === 'boom')[4], 90);
  const heard = []; const o = new Person(L.x, L.z + 9, 'officer'); o.y = 0.12; o.gait = 5; Audio.prototype.walking.call({ feet: new Map(), dt: 1, ear: { x: L.x, z: L.z + 9 }, play: (...a) => heard.push(a) }, { city: g.city, peds: [o] }, { vehicle: null, out: null, airborne: true }); assert.equal(heard[0][1].y, 0.12);
});
test('in the lift there are no buttons to hit, jump or open an umbrella', () => { const g = atFoot(); go(g, DT, { use: true }); assert.equal(pads(g).mode, 'lift'); assert.equal(pads(g).hit, null); });
