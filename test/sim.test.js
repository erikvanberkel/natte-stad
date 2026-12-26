import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, POI } from '../src/sim/game.js';
import { LaneDriver } from '../src/sim/traffic.js';
import { knock, Person, populatePeds, say, scare } from '../src/sim/people.js';
import { CHAPTERS } from '../src/sim/missions.js';
import { S } from '../src/world/layout.js';
import { dist, wrapAngle } from '../src/core/util.js';
import { corner, quay, spot, straight, walls } from './places.js';

const DT = 1 / 60;
const idle = () => ({ mx: 0, my: 0, yaw: 0 });
const free = (o = {}) => { const g = new Game(o); g.story.intro = false; g.story.chapter = o.chapter ?? 99; return g; };

test('traffic still flows after eight minutes, and stays out of buildings', () => {
  const g = free();
  const c = corner(g.city); g.player.safe = 1e9; g.teleport(c.x, c.z); // a busy junction downtown
  let moving = 0, samples = 0, off = 0, wrecks = 0;
  for (let i = 0; i < 60 * 480; i++) {
    g.step(DT, idle());
    if (i % 30) continue; if (i === 60 * 360) moving = samples = 0; // jams take a while to grow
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
  assert.ok(share > 0.65, 'gridlock');
  assert.equal(off, 0);
  assert.equal(g.heat.level, 0, 'heat without a crime');
});

test('trams run the whole line', () => {
  const g = free();
  const t = g.trams[0]; g.trams = [t]; const { stops, s0, s1 } = g.city.tram; const halts = new Set(); const seen = new Set(); let jump = 0; let bend = 0;
  for (let i = 0; i < 60 * 600; i++) {
    const was = t.cars.map((c) => ({ ...c })); const turned = t.dir; t.update(DT, g); g.time += DT; if (t.dwell > 0) halts.add(t.lastStop); for (const c of t.cars) if (!c.hidden) seen.add(Math.round(g.city.tram.path.near(c.x, c.z).s / 50));
    if (t.dir === turned) t.cars.forEach((c, k) => { jump = Math.max(jump, dist(c.x, c.z, was[k].x, was[k].z)); bend = Math.max(bend, Math.abs(wrapAngle(c.yaw - was[k].yaw))); });
  }
  assert.equal(halts.size, stops.length, 'skips a stop'); for (let s = Math.ceil(s0 / 50) + 1; s < Math.floor(s1 / 50); s++) assert.ok(seen.has(s), `never came by at ${s * 50} m`);
  assert.ok(jump < 0.25 && bend < 0.03, `a car moves ${jump.toFixed(2)} m and turns ${bend.toFixed(3)} in one step`);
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

test('you get no blame for a wall that somebody else drives into', () => {
  const seen = { crash: 0, shake: 0 };
  const g = free({ fx: new Proxy({}, { get: (_, k) => (n) => { if (k === 'shake') seen.shake++; if (k === 'sound' && n === 'crash') seen.crash++; } }) });
  g.vehicles = []; g.peds = []; g.trams = []; g.population.update = () => {}; const p = walls(g.city, 14)[0]; const me = p.at(-3, 4); g.teleport(me.x, me.z);
  const v = p.go(g.addVehicle('wacht', p.x, p.z, p.yaw), 17); v.driver = g.makeDriver(v);
  for (let i = 0; i < 90; i++) g.step(DT, idle());
  assert.ok(seen.crash > 0, 'the police car hit nothing');
  assert.equal(g.heat.points, 0, 'wanted for it'); assert.equal(g.stats.crashes, 0, 'counted as yours'); assert.equal(seen.shake, 0, 'your screen shakes');
});

test('sirens and water jets stop when nobody is there to run them', () => {
  // A roadblock: police cars parked across the road ahead, their crew standing beside them.
  const g = free(); g.player.safe = 1e9; const p = straight(g.city, 150, 4); g.teleport(p.x, p.z); g.vehicles = []; g.population.update = () => {}; g.police.spawnUnit = () => null;
  const v = g.addVehicle('sport', p.x, p.z, p.yaw); v.keep = true; g.board(v); g.heat.set(4, g); g.police.block = 0; p.go(v, 20); g.police.update(DT);
  const block = g.vehicles.filter((c) => c.barricade); assert.ok(block.length && block.every((c) => c.siren), 'no roadblock');
  for (const c of block) { const at = g.city.nearestEdge(c.x, c.z); const q = at.e.path.at(at.s); assert.ok(at.d < 4, 'not on the street'); assert.ok(Math.abs(c.sin * q.dx + c.cos * q.dz) < 0.1, 'not across the street'); }
  g.heat.clear(); p.go(v, 0); for (let i = 0; i < 30; i++) g.step(DT, idle()); assert.ok(block.every((c) => !c.siren), 'the roadblock wails on after the chase');
  // Your own, once you get out.
  const cop = g.addVehicle('wacht', p.at(20).x, p.at(20).z, p.yaw); g.leave(); g.board(cop); g.step(DT, { ...idle(), use: true }); assert.ok(cop.siren); g.leave(); assert.ok(!cop.siren, 'still on after you got out');
  // And the water cannon, once its driver is pulled out.
  const w = g.addVehicle('spuit', p.at(40).x, p.at(40).z, p.yaw); w.driver = g.makeDriver(w); w.siren = true; w.jet = { x: 0, y: 0, z: 0 }; g.jack(w); assert.ok(!w.siren && !w.jet, 'still spraying');
});

test('a wreck burns out, and only then comes to rest', () => {
  const g = free(); g.player.safe = 1e9; g.vehicles = []; g.population.update = () => {}; const v = g.addVehicle('sedan', g.player.x + 25, g.player.z, 0); v.keep = true;
  g.blowUp(v); for (let i = 0; i < 120; i++) g.step(DT, idle()); assert.ok(v.burn > 0, 'no fire after an explosion');
  for (let i = 0; i < 60 * 30; i++) g.step(DT, idle()); assert.equal(v.burn, 0, 'burns forever'); assert.ok(v.asleep);
});

test('a car you leave right after braking hard does not stay on its nose', () => {
  for (const type of ['sedan', 'limo', 'van']) {
    const g = free(); g.vehicles = []; g.population.update = () => {}; const p = straight(g.city); const v = g.addVehicle(type, p.x, p.z, p.yaw); v.keep = true; g.board(v); p.go(v, 16);
    let i = 0; while (v.speed > 0.03 && i++ < 600) g.step(DT, { ...idle(), my: v.vf > 1 ? -1 : 0, hand: true }); g.leave();
    for (i = 0; i < 180; i++) g.step(DT, idle()); assert.ok(v.asleep, `${type} never comes to rest`); assert.ok(Math.abs(v.dive) < 0.002 && Math.abs(v.roll) < 0.002, `${type} stays tilted by ${(v.dive * 57.3).toFixed(1)} deg`);
  }
});

test('every ramp in the city launches every kind of vehicle, nose up', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9; assert.ok(g.city.ramps.length > 3);
  for (const [i, r] of g.city.ramps.entries()) for (const type of ['hatch', 'sport', 'limo', 'van', 'truck', 'fiets']) for (const speed of type === 'fiets' ? [7, 10] : [12, 17, 22]) {
    g.vehicles = []; g.peds = []; g.player.vehicle = null; g.player.state = 'foot'; const v = g.addVehicle(type, r.x - r.s * 14, r.z - r.c * 14, Math.atan2(r.s, r.c)); v.keep = true; g.board(v); v.vx = r.s * speed; v.vz = r.c * speed; v.vf = v.speed = speed;
    let left = null; let high = 0; for (let k = 0; k < 200 && left === null; k++) { g.step(DT, { ...idle(), my: v.vf < speed ? 0.6 : 0 }); if ((v.x - r.x) * r.s + (v.z - r.z) * r.c > r.len / 2 + v.hz + 0.5) left = v.speed; high = Math.max(high, v.y); }
    const who = `${type} at ${speed} m/s on ramp ${i + 1}`; assert.ok(left > speed * 0.75, `${who}: ${left?.toFixed(1)} m/s left after it`); assert.ok(high > r.h * 0.9, `${who}: only ${high.toFixed(1)} m high`); assert.ok(v.pitch < 0.08, `${who}: takes off with its nose ${(v.pitch * 57.3).toFixed(0)} deg down`);
  }
  // From behind it is still a wall.
  const r = g.city.ramps.at(-1); g.vehicles = []; g.player.vehicle = null; const v = g.addVehicle('hatch', r.x + r.s * 14, r.z + r.c * 14, Math.atan2(-r.s, -r.c)); v.keep = true; g.board(v); v.vx = -r.s * 15; v.vz = -r.c * 15; let near = 99;
  for (let k = 0; k < 120; k++) { g.step(DT, idle()); near = Math.min(near, (v.x - r.x) * r.s + (v.z - r.z) * r.c); } assert.ok(near > r.len / 2, 'drives in through the back');
});

test('with three stars a police car eases off when you meet head-on, but rams from behind; with fewer it only follows', () => {
  const meet = (gap, speed, stars = 3) => {
    const g = free(); g.population.update = () => {}; g.police.spawnUnit = () => null; g.player.hurt = () => {}; const p = straight(g.city, 150, 4); const mine = p.at(36); g.teleport(mine.x, mine.z); g.vehicles = []; g.peds = []; g.trams = [];
    const v = p.go(g.addVehicle('sedan', mine.x, mine.z, p.yaw), speed); v.keep = true; g.board(v); p.go(v, speed);
    const at = p.at(36 + gap); const back = spot(at.x, at.z, p.yaw + (gap > 0 ? Math.PI : 0)); const c = back.go(g.addVehicle('wacht', at.x, at.z, back.yaw), gap > 0 ? 10 : speed); c.crew = 2; c.driver = g.makeDriver(c); g.heat.set(stars, g);
    let power = 0; let was = 0; const hit = g.onHit; g.onHit = (a, b, ...rest) => { if (b && (a === v || b === v)) power ||= was; hit(a, b, ...rest); };
    for (let i = 0; i < 60 * 8 && !power; i++) { was = Math.hypot(v.vx - c.vx, v.vz - c.vz); g.step(DT, { ...idle(), my: v.vf < speed ? 1 : 0 }); }
    return power;
  };
  for (const gap of [55, 80]) for (const speed of [12, 18]) { const p = meet(gap, speed); assert.ok(p > 15 && p < 28, `from ${gap} m ahead at ${speed} m/s they meet at ${p.toFixed(0)} m/s`); }
  for (const speed of [12, 18]) { const p = meet(-35, speed); assert.ok(p > 10, `from behind at ${speed} m/s: ${p.toFixed(0)} m/s`); }
  for (const stars of [1, 2]) for (const speed of [8, 12]) { const p = meet(-35, speed, stars); assert.ok(p < 4, `with ${stars} they ram a car of ${speed} m/s at ${p.toFixed(0)} m/s`); }
});

test('crossing a ramp from the side does not throw a car into the air', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9;
  for (const [i, r] of g.city.ramps.entries()) for (const share of [0.02, 0.05, 0.08, 0.18, 0.28]) for (const speed of [6, 20, 38]) {
    const f = (share - 0.5) * r.len; g.vehicles = []; g.peds = []; g.player.vehicle = null; g.player.state = 'foot'; const v = g.addVehicle('sedan', r.x + r.s * f + r.c * 9, r.z + r.c * f - r.s * 9, Math.atan2(-r.c, r.s)); v.keep = true; g.board(v); v.vx = -r.c * speed; v.vz = r.s * speed; v.vf = v.speed = speed;
    let high = 0; let jump = 0; let ground = 0; let over = 0; for (let k = 0; k < 150; k++) { const y = v.y; g.step(DT, idle()); ground = Math.max(ground, g.city.groundHeight(v.x, v.z)); high = Math.max(high, v.y); over = Math.max(over, v.y - ground); jump = Math.max(jump, v.y - y); }
    const who = `ramp ${i + 1}, ${(share * 100).toFixed(0)}% up at ${speed} m/s`; assert.ok(high > share * r.h * 0.8, `${who}: never got onto it`); assert.ok(over < 0.1, `${who}: thrown ${over.toFixed(1)} m above anything it drove over`); assert.ok(jump < 0.25, `${who}: pops up ${jump.toFixed(2)} m in one step`);
  }
});

test('driving slowly off the end of a ramp does not shove a car along', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9;
  for (const [i, r] of g.city.ramps.entries()) for (const type of ['hatch', 'sedan', 'van', 'truck', 'fiets']) for (const speed of [2, 4, 7]) {
    const from = r.len / 2 + 3; g.vehicles = []; g.peds = []; g.player.vehicle = null; g.player.state = 'foot'; const v = g.addVehicle(type, r.x - r.s * from, r.z - r.c * from, Math.atan2(r.s, r.c)); v.keep = true; g.board(v); v.vx = r.s * speed; v.vz = r.c * speed; v.vf = v.speed = speed;
    const past = () => (v.x - r.x) * r.s + (v.z - r.z) * r.c - r.len / 2; const who = `ramp ${i + 1}, ${type} at ${speed} m/s`; const go = (my) => { const x = v.x; const z = v.z; g.step(DT, { ...idle(), my }); const d = Math.hypot(v.x - x, v.z - z); assert.ok(d < Math.max(v.speed, speed) * DT + 0.1, `${who}: moves ${d.toFixed(2)} m in one step, ${past().toFixed(1)} m past the end`); };
    let k = 0; for (; k < 1200 && !(past() > 0.6 && v.y < 0.05); k++) go(v.vf < speed ? 0.7 : 0); assert.ok(past() > 0.6, `${who}: never came down behind it`);
    // The tail still hangs over the wall. Reversing now does not take the car into the ramp.
    if (past() < v.hz - 0.3) { for (k = 0; k < 120; k++) go(-1); assert.ok(past() > 0, `${who}: reverses ${(-past()).toFixed(1)} m into the ramp`); }
    for (k = 0; k < 600 && past() < v.hz + 1; k++) go(1); assert.ok(past() > v.hz + 1, `${who}: never gets away from the ramp`);
  }
});

test('driving off the quay sinks the car but not Sjaan', () => {
  const g = free();
  g.board(g.car);
  const p = quay(g.city); Object.assign(g.car, { x: p.x, z: p.z }); p.go(g.car, 0);
  for (let i = 0; i < 60 * 5; i++) g.step(DT, { ...idle(), my: 1 });
  assert.ok(g.car.sunk > 0 && !g.player.vehicle, 'still in the car');
  assert.ok(g.player.swim, 'not swimming');
  for (let i = 0; i < 60 * 25 && g.player.swim; i++) g.step(DT, { ...idle(), my: 1, yaw: p.yaw + Math.PI });
  assert.ok(!g.player.swim && g.player.hp > 0, 'could not climb out');
});

test('a new Tuffer takes the place of the old one', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.vehicles = [g.car]; const old = g.car; const home = { x: old.x, z: old.z }; const there = () => g.vehicles.filter((v) => v.own);
  g.blowUp(old); g.step(DT, idle()); assert.ok(old.wreck && old.burn > 0, 'not on fire');
  Object.assign(old, home); const car = g.ownCar(); g.step(DT, idle()); assert.deepEqual(there(), [car], `${there().length} of them`); assert.ok(car.alive && car.hp === car.spec.hp && !car.burn, 'not a whole car');
  for (let k = 0; k < 60; k++) g.step(DT, idle()); assert.ok(dist(car.x, car.z, home.x, home.z) < 0.05, 'pushed off its parking place');
});

test('a parked car that is hit rolls on and comes to rest', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9; const way = []; const p = straight(g.city); const start = p.at(10);
  for (const first of ['parked', 'mine']) {
    g.vehicles = []; g.peds = []; g.player.vehicle = null; g.player.state = 'foot'; let parked; let mine;
    const add = { parked: () => { parked = g.addVehicle('hatch', start.x, start.z, p.yaw); parked.keep = true; }, mine: () => { mine = g.addVehicle('van', p.x, p.z, p.yaw); mine.keep = true; } };
    for (const who of first === 'parked' ? ['parked', 'mine'] : ['mine', 'parked']) add[who]();
    for (let k = 0; k < 60; k++) g.step(DT, idle()); assert.ok(parked.asleep, 'the parked car is not asleep');
    g.board(mine); p.go(mine, 12); for (let k = 0; k < 40; k++) g.step(DT, { ...idle(), my: -1 });
    for (let k = 0; k < 600; k++) g.step(DT, { ...idle(), hand: true }); way.push(dist(parked.x, parked.z, start.x, start.z)); assert.ok(Math.hypot(parked.vx, parked.vz) < 0.05, `${first} first: standing still with ${Math.hypot(parked.vx, parked.vz).toFixed(1)} m/s saved up`);
  }
  assert.ok(way[0] > 1 && Math.abs(way[0] - way[1]) < way[1] * 0.25, `pushed ${way[0].toFixed(1)} m or ${way[1].toFixed(1)} m, depending on which car was there first`);
});

test('a car left against a wall falls asleep', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9; g.trams = []; g.peds = []; const awake = [];
  const wall = walls(g.city, 7); assert.ok(wall.length > 100, `only ${wall.length} walls to try`);
  for (let k = 0; k < 24; k++) {
    const c = wall[(k * 37) % wall.length]; const type = ['hatch', 'van', 'wacht', 'truck'][k % 4]; const p = spot(c.x, c.z, c.yaw + ((k % 5) - 2) * 0.12); g.vehicles = [];
    const v = p.go(g.addVehicle(type, p.x, p.z, p.yaw), 5); v.keep = true; v.immortal = true;
    for (let t = 0; t < 60 * 14; t++) g.step(DT, idle()); if (!v.asleep) awake.push(`${type} at ${v.x.toFixed(0)}, ${v.z.toFixed(0)}, speed ${v.speed}`);
  }
  assert.deepEqual(awake, []);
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
    for (let i = 0; i < 100; i++) g.step(DT, idle()); // from the nose or the tail she runs to the door first
    assert.equal(g.player.vehicle, v);
    g.step(DT, { ...idle(), enter: true });
    assert.equal(g.player.vehicle, null);
    assert.ok(g.city.surface(g.player.x, g.player.z) !== S.BUILDING);
  }
});

test('a story that begins again in the same game goes on in that game', () => {
  const g = free(); const { buildings } = g.city; g.restart(null); g.story.intro = false; g.story.chapter = 99; assert.equal(g.city.buildings, buildings); for (const o of [g.population, g.police, g.story]) assert.equal(o.game, g);
  g.vehicles = []; g.peds = []; g.trams = []; g.population.update = () => {}; g.player.safe = 1e9; const p = straight(g.city, 60, 4); g.teleport(p.x, p.z); g.vehicles = []; g.peds = [];
  const v = g.addVehicle('hatch', p.x, p.z, p.yaw); v.keep = true; g.board(v); const at = p.at(12); const bike = g.addVehicle('fiets', at.x, at.z, p.yaw); bike.driver = g.makeDriver(bike); const { look } = bike.driver; p.go(v, 14); const aside = p.at(20, 6); g.peds.push(new Person(aside.x, aside.z, 'ped'));
  for (let i = 0; i < 90 && bike.driver; i++) g.step(DT, { ...idle(), my: 1 });
  assert.ok(!bike.driver, 'never hit the cyclist'); assert.ok(g.peds.some((o) => o.look === look), 'the cyclist is gone'); assert.ok(g.heat.points > 0, 'nobody minds');
});

test('nobody goes on getting into a car after being nicked or knocked out', () => {
  for (const end of ['arrested', 'knockOut']) {
    const g = free(); g.player.safe = 0; const v = g.car; g.player.x = v.x + 1.6; g.player.z = v.z + 1; g.player.entering = { v, t: 0, side: 1 }; g.step(DT, idle()); g[end]();
    for (let i = 0; i < 60 * 6; i++) g.step(DT, idle()); const at = end === 'arrested' ? POI.police : POI.hospital;
    assert.ok(!g.player.vehicle && !g.player.entering && dist(g.player.x, g.player.z, at.x, at.z) < 3, `${end}: ends up at ${g.player.x.toFixed(0)},${g.player.z.toFixed(0)}`);
  }
});

test('a fall ends a blow and a step into a car', () => {
  const g = free(); const p = g.player; const v = g.car; p.x = v.x + 1.6; p.z = v.z + 1; p.entering = { v, t: 0, side: 1 }; p.act = 0.4; p.actKind = 'swing'; knock(p, 0, 3, 3, 1, g);
  let swings = 0; for (let i = 0; i < 180; i++) { g.step(DT, idle()); if (p.act > 0) swings++; } assert.ok(!p.vehicle, 'she lies in the car'); assert.equal(swings, 0, 'she finishes the blow after getting up'); assert.ok(p.free, 'she never gets up');
});

test('an officer whose car sinks comes out of the water as an officer', () => {
  const g = free(); const v = g.addVehicle('wacht', g.player.x, g.player.z, 0); v.driver = g.makeDriver(v); const { look } = v.driver; g.splash(v); assert.equal(g.peds.find((o) => o.look === look)?.role, 'officer');
});

test('the people of the story look the same in every chapter, and there is one of each', () => {
  const g = free({ chapter: 1 }); const looks = {}; const { story } = g;
  for (const n of [1, 1, 2, 2, 3, 4]) {
    story.clean(); g.cutscene = null; const at = n === 1 ? POI.snackbar : POI.workshop; g.teleport(at.x + 6, at.z + 6); story.start(CHAPTERS[n]); for (let i = 0; i < 5; i++) g.step(DT, idle());
    const cast = g.peds.filter((o) => o.name); assert.ok(cast.length, `nobody plays in chapter ${n + 1}`); for (const { name, look } of cast) { assert.equal(cast.filter((o) => o.name === name).length, 1, `${name} meets ${name} in chapter ${n + 1}`); looks[name] ??= look; assert.deepEqual({ ...look }, { ...looks[name] }, `${name} is somebody else in chapter ${n + 1}`); }
  }
  assert.deepEqual(Object.keys(looks).sort(), ['Fenna', 'Rinus']);
});

test('you swim on under a bridge, and people on its deck stay up there', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.trams = []; const p = g.player; p.safe = 1e9;
  for (const b of g.city.bridges) for (const z of [-20, 0, 20]) {
    Object.assign(p, { x: b.x + b.deck + 9, z, y: -3.2, vx: 0, vz: 0, vy: 0, swim: true, down: 0 }); let high = -9; let far = 1e9;
    for (let i = 0; i < 60 * 25 && p.x > b.x - b.deck - 6; i++) { g.peds = []; g.step(DT, { ...idle(), mx: 0, my: 1, yaw: -Math.PI / 2 }); high = Math.max(high, p.y); far = Math.min(far, p.x); }
    assert.ok(high < -2, `under the bridge at ${b.x}, ${z} the height goes to ${high.toFixed(1)} m`); assert.ok(far < b.x - b.deck - 5, `gets no further than ${far.toFixed(0)}`);
  }
  const b = g.city.bridges[0]; const w = { x: b.x + b.half + 1, z: 0 }; Object.assign(p, { ...w, y: 8.2, vx: 0, vz: 0, vy: 0, swim: false }); for (let i = 0; i < 60; i++) { g.peds = []; g.step(DT, idle()); } assert.ok(p.y > 7 && !p.swim, 'falls through the deck');
});

test('in a borrowed police car you can still get away', () => {
  const g = free(); g.population.update = () => {}; g.police.spawnUnit = () => null; g.player.safe = 1e9; const p = straight(g.city, 60, 4); g.teleport(p.x, p.z); g.vehicles = []; g.peds = []; const v = g.addVehicle('wacht', p.x, p.z, p.yaw); v.keep = true; g.board(v); g.heat.set(2, g);
  let t = 0; for (; t < 60 && g.heat.level > 0; t += DT) { g.peds = []; g.step(DT, idle()); } assert.ok(t < 40, 'its own car keeps an eye on her');
});

test('a tram waits behind the one in front', () => {
  const g = free(); g.population.update = () => {}; g.vehicles = []; const [a, b] = g.trams; g.trams = [a, b]; b.dir = a.dir = 1; a.s = 260; b.s = 400; a.v = 12; b.v = 8; for (const t of g.trams) t.lastStop = null;
  const v = { x: 0, z: 0 }; Object.assign(v, g.city.tram.path.at(430, g.city.tram.offset)); const car = g.addVehicle('hatch', v.x, v.z, 0); car.keep = true; let least = 1e9;
  for (let i = 0; i < 60 * 90; i++) { g.time += DT; for (const t of g.trams) t.update(DT, g); least = Math.min(least, b.s - a.s); } assert.ok(least > 34, `only ${least.toFixed(1)} m from front to front`);
  g.vehicles = []; const was = a.s; for (let i = 0; i < 60 * 30; i++) { g.time += DT; for (const t of g.trams) t.update(DT, g); least = Math.min(least, b.s - a.s); } assert.ok(a.s > was + 20 && least > 34, 'they do not go on');
});

test('a roadblock stands on the street, also on a bridge, and stays there while you come', () => {
  const g = free(); g.population.update = () => {}; g.police.spawnUnit = () => null; g.player.safe = 1e9; const b = g.city.bridges[0]; const lane = 3; const from = b.z + b.reach + 60; g.teleport(b.x + lane, from); g.vehicles = []; g.peds = []; g.trams = [];
  const v = g.addVehicle('sport', b.x + lane, from, Math.PI); v.keep = true; g.board(v); v.vz = -20; v.vf = v.speed = 20; g.heat.set(4, g); let block = [];
  for (let k = 0; k < 40 && !block.length; k++) { g.police.block = 0; g.police.update(DT); block = g.vehicles.filter((c) => c.barricade); }
  assert.ok(block.length, 'no roadblock'); for (const c of block) assert.ok(Math.abs(c.y - g.city.groundHeight(c.x, c.z)) < 0.05, `a police car at ${c.y.toFixed(1)} m where the street is at ${g.city.groundHeight(c.x, c.z).toFixed(1)} m`);
  const was = block.map((c) => [c.x, c.z]); for (let i = 0; i < 120; i++) { v.vz = -12; v.vf = v.speed = 12; g.step(DT, { ...idle(), my: 1 }); } block.forEach((c, i) => assert.ok(!c.driver && dist(c.x, c.z, ...was[i]) < 0.5, 'drives off before you get there'));
  // You wait at a distance: the officers stay with their cars. The chase ends: they clear the street.
  const [c] = block; g.player.x = c.x; g.player.z = c.z + 150; populatePeds(g, 0); assert.ok(g.peds.some((o) => o.car === c && !o.gone), 'nobody stays with the cars');
  g.heat.clear(); for (let i = 0; i < 60 * 40; i++) { v.x = c.x; v.z = c.z + 90; Object.assign(v, { vx: 0, vz: 0, vf: 0, speed: 0 }); g.step(DT, idle()); } assert.ok(block.every((o) => o.gone || dist(o.x, o.z, ...was[block.indexOf(o)]) > 15), 'the street is still blocked after the chase');
});

test('the press that ends a conversation does nothing else', () => {
  for (const key of ['attack', 'enter', 'jump']) {
    const g = new Game({ save: { chapter: 5, money: 0, ammo: { knaller: 0, pijl: 8 }, found: [], clock: 18 } }); const p = g.player; p.item = 3; g.story.start(CHAPTERS[5]); g.step(DT, idle()); assert.ok(g.cutscene, 'no conversation');
    let i = 0; while (g.cutscene && i++ < 1200) { const press = i % 20 === 0; g.step(DT, { ...idle(), skip: press, [key]: press }); }
    assert.ok(!g.cutscene && p.ammo.pijl === 8 && !p.airborne && !p.entering && !g.shots.length, `${key} still counts`);
  }
});

test('people of the story keep their nerve, and let themselves finish', () => {
  const said = []; const g = free({ fx: new Proxy({}, { get: (_, k) => (k === 'say' ? (p, text) => said.push(text) : () => {}) }) }); const at = g.player;
  const make = (name) => { const o = new Person(at.x + 5, at.z, 'ped'); if (name) Object.assign(o, { name, immune: 1e9 }); o.state = 'idle'; return o; }; const boss = make('Van Weelde'); const other = make();
  for (const o of [boss, other]) scare(o, at.x, at.z, 6, g); assert.equal(boss.state, 'idle'); assert.equal(other.state, 'flee'); said.length = 0;
  for (const o of [boss, other]) o.sayCool = 0; g.story.line = { who: 'Van Weelde', text: 'My car!', t: 3 }; say(boss, 'bump', g); assert.equal(said.length, 0, 'talks through himself'); say(other, 'bump', g); assert.equal(said.length, 1, 'everybody else falls silent too');
  g.story.line = null; say(boss, 'bump', g); assert.equal(said.length, 2);
});

test('a car that turns right lets a cyclist go first', () => {
  const g = free(); g.population.update = () => {}; g.police.update = () => {}; g.player.safe = 1e9; g.trams = []; let turns = 0; const hit = [];
  const along = (type, e, from, back, fits) => { let v; do { const l = g.city.lane(e, from, type === 'fiets' ? e.bike : e.lane); if (l.len < back + 6) return null; v = g.addVehicle(type, 0, 0, 0); const ai = new LaneDriver(g.city, v, e, from, l.len - back + 2); const [a, b] = ai.pts; v.ai = ai; spot(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)).go(Object.assign(v, { x: a.x, z: a.z }), type === 'fiets' ? 4.5 : 6); if (!fits(ai.next.turn)) { g.vehicles.pop(); v = null; } } while (!v); v.driver = g.makeDriver(v); v.keep = true; return v; };
  for (const e of g.city.edges) for (const from of e.oneway ? [e.a] : [e.a, e.b]) {
    const outs = g.city.exits(g.city.other(e, from), e); if (!outs.some((o) => o.turn > 0.9 && o.w > 0) || !outs.some((o) => Math.abs(o.turn) < 0.4 && o.w > 0)) continue;
    g.vehicles = []; g.peds = []; const car = along('sedan', e, from, 24, (a) => a > 0.9); const bike = car && along('fiets', e, from, 25, (a) => Math.abs(a) < 0.4); if (!bike) continue; g.teleport(car.x + 60, car.z + 60); g.vehicles = [car, bike]; turns++;
    for (let i = 0; i < 60 * 40 && bike.driver && dist(car.x, car.z, bike.x, bike.z) < 40; i++) { g.peds = []; g.step(DT, idle()); } if (!bike.driver) hit.push(`${car.x.toFixed(0)},${car.z.toFixed(0)}`);
  }
  console.log(`${turns} turns, cut off at ${hit.join(' ') || 'none'}`); assert.ok(turns > 20); assert.ok(hit.length <= turns * 0.05, `${hit.length} of ${turns} cyclists cut off`);
});

test('the gate on a gangway keeps her dry, and nobody swims through a boat', () => {
  const g = free(); g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = g.player; const gates = g.city.colliders.filter((c) => c.kind === 'boat' && c.hx < 1); assert.equal(gates.length, 8);
  const go = (x, z, yaw, secs, o = {}) => { g.teleport(x, z); p.vx = p.vz = 0; for (let t = 0; t < secs; t += DT) { g.cutscene = null; g.story.run = null; g.step(DT, { ...idle(), my: 1, yaw, ...o }); } };
  for (const c of gates) {
    const yaw = c.yaw ?? 0; const [s, k] = [Math.sin(yaw), Math.cos(yaw)]; const out = [1, -1].find((e) => !g.city.isWater(c.x + s * e * 2.5, c.z + k * e * 2.5)); assert.ok(out, `no quay at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}`);
    for (const run of [false, true]) { go(c.x + s * out * 2.5, c.z + k * out * 2.5, yaw + (out > 0 ? Math.PI : 0), 2.5, { run }); assert.ok(!p.swim && p.y > -0.3, `she falls through the gangway at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}`); }
  }
  for (const c of g.city.colliders.filter((q) => q.kind === 'boat' && q.hx > 5 && q.hz < 4)) for (const e of [1, -1]) {
    const yaw = c.yaw ?? 0; const at = (d) => [c.x + Math.sin(yaw) * e * d, c.z + Math.cos(yaw) * e * d]; const [x, z] = at(c.hz + 2.2); if (!g.city.isWater(x, z)) continue; go(x, z, yaw + (e > 0 ? Math.PI : 0), 5); const left = ((p.x - c.x) * Math.sin(yaw) + (p.z - c.z) * Math.cos(yaw)) * e;
    assert.ok(p.swim, 'she does not swim'); assert.ok(left > c.hz, `she swims into the boat at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}`);
  }
});

test('a tram only appears and disappears behind the end of the tunnel that one sees', () => {
  const g = free(); const t = g.trams[0]; g.trams = [t]; const portals = g.city.landmarks.filter((l) => l.kind === 'portal'); let flips = 0; const was = t.cars.map((c) => c.hidden);
  for (let i = 0; i < 60 * 420; i++) {
    t.update(DT, g); g.time += DT;
    t.cars.forEach((c, k) => {
      if (c.hidden === was[k]) return; was[k] = c.hidden; flips++; const l = portals.reduce((a, b) => (dist(a.x, a.z, c.x, c.z) < dist(b.x, b.z, c.x, c.z) ? a : b)); const deep = (c.x - l.x) * Math.sin(l.yaw) + (c.z - l.z) * Math.cos(l.yaw);
      assert.ok(deep - c.hz > 7.4 && deep + c.hz < 18.5, `car ${k + 1} ${c.hidden ? 'vanishes' : 'appears'} standing from ${(deep - c.hz).toFixed(1)} to ${(deep + c.hz).toFixed(1)} m`);
    });
  }
  assert.ok(flips >= 12, `only ${flips} times in or out`);
});

test('nobody walks behind the end of the tunnel that one sees', () => {
  const g = new Game(); g.warm = true;
  for (const l of g.city.landmarks.filter((o) => o.kind === 'portal')) {
    const inside = (p) => { const x = p.x - l.x; const z = p.z - l.z; const across = x * Math.cos(l.yaw) - z * Math.sin(l.yaw); const deep = x * Math.sin(l.yaw) + z * Math.cos(l.yaw); return Math.abs(across) < 6 && deep > 8.5 && deep < 17.5; };
    assert.ok(g.city.walks.some((w) => w.path.pts.some(([x, z]) => inside({ x, z }))), 'no footpath here any more: this test has nothing to look at');
    g.player.x = l.x - 40 * Math.sin(l.yaw); g.player.z = l.z - 40 * Math.cos(l.yaw); g.peds.length = 0; for (let k = 0; k < 300; k++) populatePeds(g, 999);
    assert.ok(g.peds.length > 100); assert.equal(g.peds.filter(inside).length, 0, 'somebody appears in the tunnel');
  }
});

test('cars that stand parked stay there while nobody touches them', () => {
  const g = free(); g.peds = []; g.player.safe = 1e9; const c = corner(g.city); g.teleport(c.x, c.z); g.population.cars = g.population.bikes = 0; const parked = () => g.vehicles.filter((v) => v.parkedAt);
  for (let i = 0; i < 60; i++) g.step(DT, idle()); const first = parked(); assert.ok(first.length > 20, `only ${first.length} parked`); const far = first.filter((v) => dist(v.x, v.z, c.x, c.z) > 122).length; assert.ok(far > 0, 'none far away');
  for (let i = 0; i < 60 * 12; i++) g.step(DT, idle()); const now = new Set(parked()); const lost = first.filter((v) => !now.has(v)).length; assert.equal(lost, 0, `${lost} of ${first.length} were replaced`);
});

test('the helicopter flies over towers, not through them', () => {
  const g = free(); g.population.update = () => {}; g.vehicles = []; g.peds = []; const p = g.player; const { tall } = g.police; assert.ok(tall.length > 10);
  for (const [x, z, top] of [...tall].sort((a, b) => b[2] - a[2]).filter((q, i) => i % Math.ceil(tall.length / 12) === 0)) {
    p.x = x + 22; p.z = z + 6; g.police.heli = null; let close = Infinity; let low = Infinity;
    for (let i = 0; i < 60 * 40; i++) { g.time += DT; g.police.updateHeli(DT, 5); const h = g.police.heli; low = Math.min(low, h.y); for (const [a, b, t] of tall) if (dist(a, b, h.x, h.z) < 9) close = Math.min(close, h.y - t); }
    assert.ok(close > 3, `${close.toFixed(0)} m above a roof of ${top.toFixed(0)} m at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
  // A crane is higher than its legs, and a church tower than its walls: up to 55.5 and 61.1 m.
  const high = g.city.landmarks.filter((l) => ['quayCrane', 'kerk'].includes(l.kind)); assert.equal(high.length, 5);
  for (const { kind, x: a, z: b } of high) {
    const [x, z] = tall.filter((q) => dist(q[0], q[1], a, b) < 45).sort((q, r) => r[2] - q[2])[0]; p.x = x - 6; p.z = z + 7; g.police.heli = null; let low = Infinity;
    for (let i = 0; i < 60 * 40; i++) { g.time += DT; g.police.updateHeli(DT, 5); const h = g.police.heli; if (dist(x, z, h.x, h.z) < 15) low = Math.min(low, h.y); }
    assert.ok(low > (kind === 'kerk' ? 62 : 57) && low < 90, `flies ${low.toFixed(0)} m high over the ${kind} at ${x.toFixed(0)}, ${z.toFixed(0)}`);
  }
});
