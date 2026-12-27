// One player who can be two people: Sjaan and Barend.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { DUO, whyNot } from '../src/sim/duo.js';
import { CHAPTERS } from '../src/sim/missions.js';
import { enter } from '../src/sim/lookout.js';
import { POI, S } from '../src/world/layout.js';
import { dist } from '../src/core/util.js';

const DT = 1 / 60;
const OLD = { v: 1, chapter: 4, money: 321, ammo: { knaller: 2, pijl: 7 }, found: [1, 5], clock: 9 }; // a save from before there were two of them
const world = (save = {}) => { const g = new Game({ save: { ...OLD, met: true, ...save } }); g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; g.pedTick = 1e9; return g; };
const go = (g, secs, inp = {}) => { for (let t = 0; t < secs - 1e-9; t += DT) g.step(DT, { mx: 0, my: 0, yaw: 0, ...inp }); };
const purse = (g) => ({ money: g.player.money, ammo: { ...g.player.ammo }, found: [...g.found] });

test('a save from before Barend opens as it was, with Sjaan', () => {
  const g = new Game({ save: OLD }); assert.equal(g.who, 'S'); assert.equal(g.player.look, DUO.S.look); assert.equal(g.story.met, false); assert.equal(g.story.tour, 0);
  assert.equal(g.story.chapter, 4); assert.deepEqual(purse(g), { money: 321, ammo: { knaller: 2, pijl: 7 }, found: [1, 5] });
});
test('a save made as Barend opens as Barend, at the theatre', () => {
  const g = world(); go(g, DT, { swap: true }); assert.equal(g.who, 'B'); g.story.tour = 2;
  const h = new Game({ save: JSON.parse(JSON.stringify(g.save())) }); assert.equal(h.who, 'B'); assert.equal(h.player.look, DUO.B.look); assert.equal(h.story.met, true); assert.equal(h.story.tour, 2); assert.equal(h.story.chapter, 4);
  assert.ok(dist(h.player.x, h.player.z, POI.theatre.x, POI.theatre.z) < 3); assert.deepEqual(purse(h), purse(g));
});
test('starting again from a save keeps who you are, and a new story begins with Sjaan', () => {
  const g = world({ who: 'B' }); assert.equal(g.who, 'B'); g.restart(g.save()); assert.equal(g.who, 'B'); g.restart(null); assert.equal(g.who, 'S'); assert.equal(g.player.look, DUO.S.look); assert.equal(g.story.met, false);
});
test('T brings you to the other one, somewhere else, on dry land and with empty hands', () => {
  const g = world(); const p = g.player; const met = { S: new Set(), B: new Set() }; const before = purse(g);
  for (let k = 0; k < 40; k++) {
    const from = { x: p.x, z: p.z }; const was = g.who; p.item = 3; p.brolly = true; go(g, DT, { swap: true });
    assert.notEqual(g.who, was); assert.equal(p.look, DUO[g.who].look); assert.ok(dist(p.x, p.z, from.x, from.z) >= 60, 'too close to where you were'); assert.equal(p.item, 0); assert.equal(p.brolly, false);
    const at = DUO[g.who].places.find((q) => dist(q.x, q.z, p.x, p.z) < 1); assert.ok(at, `${g.who} is at ${p.x}, ${p.z}`); met[g.who].add(at);
    assert.equal(g.story.line?.who, DUO[g.who].name); assert.equal(g.story.line.text, at.line);
    g.vehicles = []; g.peds = []; const x = p.x; const z = p.z; go(g, 0.5); assert.ok(!p.swim && !p.airborne); go(g, 1, { my: 1, yaw: p.yaw }); assert.ok(dist(p.x, p.z, x, z) > 1.5, `cannot walk away at ${at.line}`);
  }
  assert.deepEqual([met.S.size, met.B.size], [3, 3], 'every place has its turn'); assert.deepEqual(purse(g), before);
});
test('from a closed courtyard you can switch, and are not still shut in afterwards', () => {
  const g = world(); g.shut = { x: 0, z: 0, yaw: 0 }; go(g, DT, { swap: true }); assert.equal(g.who, 'B'); assert.equal(g.shut, null);
});
test('switching has to wait until you have met him, and for a quiet moment', () => {
  assert.equal(whyNot(world()), null);
  const no = (why, make, save) => { const g = world(save); make?.(g); const text = whyNot(g); assert.ok(text?.length > 5, `${why}: ${text}`); const told = []; g.fx = new Proxy({}, { get: (_, k) => (k === 'toast' ? (t) => told.push(t) : () => {}) }); const was = g.who; g.step(DT, { mx: 0, my: 0, yaw: 0, swap: true }); assert.equal(g.who, was, why); assert.ok(told.includes(text), `${why}: nothing is said`); };
  no('not met', null, { met: false }); no('a chapter', (g) => g.story.start(CHAPTERS[3])); no('heat', (g) => g.heat.set(1, g)); no('a vehicle', (g) => g.board(g.addVehicle('hatch', g.player.x, g.player.z, 0, 0)));
  no('water', (g) => { g.player.swim = true; g.player.z = 0; g.player.x = -200; g.player.y = -1.5; }); no('air', (g) => { g.player.airborne = true; g.player.y = 9; }); no('lift', (g) => enter(g, true)); no('crane', (g) => g.enterCrane()); no('knocked out', (g) => g.knockOut()); no('on the ground', (g) => { g.player.down = 2; });
});
test('Barend is not offered the chapters of Sjaan, but both can do a snack run', () => {
  const kinds = (g, at) => { g.teleport(at.x, at.z); g.vehicles = []; g.peds = []; go(g, 2.2); return g.markers.map((m) => m.kind).sort(); };
  assert.deepEqual(kinds(world(), POI.home), ['job', 'story']); const b = world({ who: 'B' }); assert.deepEqual(kinds(b, POI.home), ['job']); assert.equal(b.story.chapter, 4);
});
test('whoever goes down is called by their own name', () => {
  for (const who of ['S', 'B']) { const g = world({ who }); g.story.start(CHAPTERS[3]); g.knockOut(); assert.match(g.story.failed.reason, new RegExp(DUO[who].name)); }
});
test('the theatre and the market can be reached, and the theatre is a house on the street', () => {
  const { city } = world(); for (const at of [POI.theatre, POI.market]) { assert.equal(city.surface(at.x, at.z), S.WALK, at.name); const r = city.routePoints(POI.home.x, POI.home.z, at.x, at.z); assert.ok(r.length > 3 && dist(r.at(-1).x, r.at(-1).z, at.x, at.z) < 25, at.name); }
  let near = 1e9; for (let a = 0; a < 6.28; a += 0.1) for (let r = 0.5; r < 4; r += 0.25) if (city.surface(POI.theatre.x + Math.sin(a) * r, POI.theatre.z + Math.cos(a) * r) === S.BUILDING) near = Math.min(near, r); assert.ok(near < 4, 'no house there');
});
