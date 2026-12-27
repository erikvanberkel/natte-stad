// Disco De Dweil, the first place you can own: buying it, going in and out while the town waits, and the till.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/sim/game.js';
import { PLACES, earn, emptyTill, enterPlace, leavePlace, newDay, whyShut } from '../src/sim/places.js';
import { BUY } from '../src/sim/dweil.js';
import { CHAPTERS, SNACK_RUN } from '../src/sim/missions.js';
import { TOUR } from '../src/sim/tour.js';
import { DUO, whyNot } from '../src/sim/duo.js';
import { RINUS, cast, spoken } from '../src/sim/scenes.js';
import { TAKES } from '../src/sim/takes.js';
import { Person } from '../src/sim/people.js';
import { StaticWorld, circleVs } from '../src/sim/collide.js';
import { ROOM, indoors } from '../src/world/disco.js';
import { DISCO } from '../src/world/plan.js';
import { POI, S } from '../src/world/layout.js';
import { dist, makeRng, wrapAngle } from '../src/core/util.js';
import { script } from '../voices/lines.mjs';

const DT = 1 / 60; const D = POI.dweil; const DAY = 1320;
const OLD = { v: 1, chapter: 4, money: 321, ammo: { knaller: 2, pijl: 7 }, found: [1, 5], clock: 9, who: 'S', met: true, tour: 1 }; // a save from before there was anything to own
const MINE = { dweil: { jobs: 0, till: 0, song: 2, danced: 0, played: false } };
const go = (g, secs, inp = {}) => { for (let t = 0; t < secs - 1e-9; t += DT) g.step(DT, { mx: 0, my: 0, yaw: g.player.yaw, ...inp }); };
const listening = (fx) => new Proxy(fx, { get: (o, k) => o[k] ?? (() => {}) });
// The whole town, with its traffic and everybody in it, and with you before the door of the disco. own: what is yours.
function town(own = MINE, save = {}, fx = {}) {
  const g = new Game({ save: { ...OLD, chapter: 2, money: 0, own, ...save }, fx: listening(fx) }); g.clutter = new StaticWorld([{ x: D.x + 5, z: D.z + 1.5, r: 0.3, top: 1, of: {} }]); g.teleport(D.x, D.z, Math.PI); g.peds = g.peds.filter((o) => dist(o.x, o.z, D.x, D.z) > 6); return g;
}
// The same without anybody or anything that moves.
function quiet(own = MINE, save = {}, fx = {}) { const g = town(own, save, fx); g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; g.trams = []; g.pedTick = 1e9; go(g, DT); return g; }
const stand = (g, x, z, yaw = 0) => Object.assign(g.player, { x, z, y: g.city.footHeight(x, z), yaw, vx: 0, vz: 0, vy: 0, airborne: false, down: 0 });
const E = (g) => go(g, DT, { use: true });
const inDoor = (g) => stand(g, ROOM.door.x + Math.sin(ROOM.door.yaw) * 0.6, ROOM.door.z + Math.cos(ROOM.door.yaw) * 0.6, 0);
const atTill = (g) => stand(g, ROOM.till.x + Math.sin(ROOM.till.yaw) * 0.8, ROOM.till.z + Math.cos(ROOM.till.yaw) * 0.8);
const inRoom = (p, r = 0) => Math.abs(p.x - ROOM.x) <= ROOM.wide / 2 - r && Math.abs(p.z - ROOM.z) <= ROOM.deep / 2 - r;
// Nothing solid, no vehicle and nobody where you stand, and it is the pavement.
function free(g, r = 0.3) {
  const p = g.player; assert.ok([S.WALK, S.PLAZA].includes(g.city.surface(p.x, p.z)), `on ${g.city.surface(p.x, p.z)}`); assert.ok(!g.city.isWater(p.x, p.z)); assert.ok(Math.abs(p.y - g.city.footHeight(p.x, p.z)) < 0.05);
  for (const w of [g.world, g.clutter]) assert.ok(!w.query(p.x, p.z, 1, []).some((c) => circleVs(p.x, p.z, r, c)), 'in something solid');
  assert.ok(!g.vehicles.some((v) => circleVs(p.x, p.z, r, { ...v, r: undefined })), 'in a car'); assert.ok(!g.peds.some((o) => dist(o.x, o.z, p.x, p.z) < 0.6), 'in somebody');
}
// The town as it is: the very same things, and where they are.
const snap = (g) => ({ things: [g.city, g.world, g.clutter, g.population, g.police, ...g.vehicles, ...g.peds, ...g.trams, ...g.cash, ...g.shots], at: [...g.vehicles, ...g.peds, ...g.trams.flatMap((t) => t.cars), ...g.cash].map((o) => [o.x, o.y, o.z, o.yaw, o.vx]) });
const same = (a, b) => { assert.equal(a.things.length, b.things.length); a.things.forEach((o, i) => assert.ok(o === b.things[i], `thing ${i} is another one`)); assert.deepEqual(a.at, b.at); };
const inTown = (g) => { assert.equal(g.inside, null); assert.equal(g.city, g.town); assert.ok(g.city.streets.length > 20); assert.ok(g.world.list.length > 1000, 'not the walls of the town'); assert.ok(Math.abs(g.player.x) < 500); };

// ---------------------------------------------------------------- the address
test('the disco is on a pavement you can walk to, in the wall of a house, clear of trees and of the middle of the sign next door', () => {
  const { city } = new Game({ save: OLD }); assert.deepEqual(D, { x: 84.8, z: 178.6, yaw: 0, name: 'Disco De Dweil' }); assert.equal(city.surface(D.x, D.z), S.WALK); assert.ok(city.walkable(D.x, D.z));
  const r = [POI.home, ...city.routePoints(POI.home.x, POI.home.z, D.x, D.z)]; assert.ok(r.length > 4 && dist(r.at(-1).x, r.at(-1).z, D.x, D.z) < 1 && dist(r.at(-2).x, r.at(-2).z, D.x, D.z) < 40); for (let k = 2; k < r.length; k++) assert.ok(city.lineOfSight(r[k - 1].x, r[k - 1].z, r[k].x, r[k].z), `leg ${k} goes through a house`);
  let near = 1e9; for (let a = 0; a < 6.28; a += 0.1) for (let d = 0.5; d < 4; d += 0.25) if (city.surface(D.x + Math.sin(a) * d, D.z + Math.cos(a) * d) === S.BUILDING) near = Math.min(near, d); assert.ok(near <= 3, 'no house there');
  const f = city.dweil; assert.deepEqual([f.wide, f.deep, f.high], [8.4, 0.5, 4.9]); assert.deepEqual(DISCO, { wide: 8.4, deep: 0.5, high: 4.9 }); const box = { x: f.x + Math.sin(f.yaw) * 0.25, z: f.z + Math.cos(f.yaw) * 0.25, hx: 4.2, hz: 0.25, sin: Math.sin(f.yaw), cos: Math.cos(f.yaw) };
  const shop = city.signs.find((s) => s.text === 'Nachtwinkel Nooit Dicht' && dist(s.x, s.z, D.x, D.z) < 20); assert.ok(shop, 'the night shop has moved'); assert.equal(circleVs(shop.x, shop.z, 3, box), null, 'too close to its sign'); for (const t of city.trees) assert.equal(circleVs(t.x, t.z, 3, box), null, 'behind a tree');
});
test('its front is solid where it stands, square to the wall, and leaves the pavement free', () => {
  const g = quiet(); const f = g.city.dweil; const out = (u, v) => [f.x + Math.cos(f.yaw) * u + Math.sin(f.yaw) * v, f.z - Math.sin(f.yaw) * u + Math.cos(f.yaw) * v]; const hits = (u, v) => { const [x, z] = out(u, v); return g.world.query(x, z, 1, []).some((c) => circleVs(x, z, 0.32, c)); };
  assert.ok(Math.abs(f.yaw - D.yaw) < 0.1 && dist(f.x, f.z, D.x, D.z) < 3); for (const u of [-3.9, 0, 3.9]) { assert.equal(g.city.surface(...out(u, -0.8)), S.BUILDING, 'no house behind it'); assert.ok(hits(u, f.deep), 'one walks into it'); assert.ok(!hits(u, f.deep + 0.4)); }
  const t = g.city.theatre; assert.ok(dist(t.x, t.z, POI.theatre.x, POI.theatre.z) < 3.5 && t.awning === 2.2, 'the theatre is where it was');
});

// ---------------------------------------------------------------- saving
test('a save from before the disco opens as it was, and owns nothing', () => {
  const g = new Game({ save: OLD }); assert.deepEqual(g.own, {}); const { own, ...rest } = g.save(); assert.deepEqual(own, {}); assert.deepEqual(rest, OLD); assert.deepEqual(new Game().own, {}); assert.deepEqual(new Game({ save: { ...OLD, own: null } }).own, {});
});
test('what you own is saved, and is still yours when you go on', () => {
  const own = { dweil: { jobs: 2, till: 123.5, song: 1, danced: 3, played: true } }; const g = new Game({ save: { ...OLD, own } }); assert.deepEqual(g.own, own); assert.notEqual(g.own.dweil, own.dweil, 'the save itself is written over');
  const kept = JSON.parse(JSON.stringify(g.save())); assert.deepEqual(kept.own, own); g.restart(kept); assert.deepEqual(g.own, own); g.restart(g.save()); assert.deepEqual(g.own, own); g.restart(null); assert.deepEqual(g.own, {}, 'a new game begins with nothing');
});

// ---------------------------------------------------------------- buying it
const onOffer = (g) => { go(g, 2.2); return g.markers.filter((m) => m.kind === 'sale').map((m) => [m.x, m.z]); };
test('it is for sale from chapter 2 on, also further on in the story, to both of them, until you have it', () => {
  for (const who of ['S', 'B']) {
    for (const chapter of [0, 1]) { const g = quiet({}, { chapter, who }); g.story.intro = false; assert.deepEqual(onOffer(g), [], `${who} in chapter ${chapter}`); stand(g, D.x, D.z); go(g, DT); assert.equal(g.prompt?.key, '!', 'the door is shut, and says so'); }
    for (const chapter of [2, 4, 6]) assert.deepEqual(onOffer(quiet({}, { chapter, who })), [[D.x, D.z]], `${who} in chapter ${chapter}`);
    assert.deepEqual(onOffer(quiet(MINE, { who })), []);
  }
});
test('with a euro too little the text says so, and E does nothing', () => {
  const g = quiet({}, { money: 999 }); go(g, 2.2); assert.match(g.prompt.text, /€1 short/); assert.equal(g.prompt.key, '!'); E(g); go(g, 0.5); assert.equal(g.story.active, null); assert.equal(g.player.money, 999); assert.deepEqual(g.own, {});
  g.player.money = 0; go(g, DT); assert.match(g.prompt.text, /€1,000 short/);
});
test('with a thousand euros it is yours after a few words with the agent and his umbrella, whoever of the two you are', () => {
  for (const who of ['S', 'B']) {
    const saves = []; const said = []; const g = quiet({}, { money: 1000, who }, { save: () => saves.push(JSON.parse(JSON.stringify(g.save()))) }); go(g, 2.2); assert.equal(g.prompt.key, 'E'); assert.match(g.prompt.text, /€1,000/); E(g); assert.equal(g.story.active, BUY); go(g, 0.7); assert.ok(g.cutscene);
    const agent = g.peds.find((o) => o.name === 'Estate agent'); assert.ok(agent?.look.brolly, 'no umbrella'); assert.equal(agent.look.voice, 'clerk'); assert.equal(g.player.money, 1000, 'not before he has finished'); assert.deepEqual(g.own, {});
    for (let k = 0; k < 40 && g.story.active; k++) { const { line } = g.story; if (line && said.at(-1)?.text !== line.text) said.push(line); go(g, DT, { skip: true }); go(g, 0.1); }
    assert.equal(g.story.active, null); assert.equal(g.player.money, 0); assert.equal(g.own.dweil.jobs, 0); assert.ok(g.own.dweil.till < 0.1); assert.equal(saves.at(-1).money, 0); assert.deepEqual(saves.at(-1).own, MINE); assert.equal(g.cutscene, null); assert.equal(g.story.chapter, 2, 'counts as no chapter');
    assert.ok(said.some((l) => l.who === 'Estate agent' && l.text === 'It has character. The character is damp.')); assert.ok(said.some((l) => l.who === DUO[who].name)); assert.ok(!said.some((l) => l.who === DUO[who === 'S' ? 'B' : 'S'].name));
    assert.deepEqual(onOffer(g), [], 'only once'); stand(g, D.x, D.z); go(g, 4); assert.ok(dist(agent.x, agent.z, D.x, D.z) > 2 || agent.state === 'walk', 'he stays at your door'); assert.ok(whyShut(g) === null);
  }
});
test('the agent keeps his umbrella up, also when it is dry, and nobody else who has a name does', async () => {
  const pen = new Proxy({}, { get: (_, k) => (k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); const was = globalThis.document; globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  try {
    const THREE = await import('three'); const { PeopleView } = await import('../src/render/people.js'); const { ROW, WIDTH } = await import('../src/render/skin.js'); const { OPEN } = await import('../src/render/gear.js'); const { G } = await import('../src/render/wardrobe.js');
    const view = new PeopleView(new THREE.Scene(), { detail: 1 }); const g = quiet({}, { money: 1000 }); go(g, 2.2); E(g); go(g, 0.7); const agent = g.peds.find((o) => o.name === 'Estate agent'); const rinus = cast(g.story, 'Rinus', D.x + 3, D.z, 0, RINUS); const passer = new Person(D.x - 2, D.z); passer.look.brolly = 0xc8372d; g.peds.push(passer);
    const held = (o, rain) => { for (let k = 0; k < 60; k++) view.update(g, 5 + k / 60, rain, { x: D.x, y: 2, z: D.z + 4 }, { frame: () => undefined }); return view.rows.data[view.crowd.bodies.get(o).row * WIDTH * 4 + ROW.pick + G.held] === OPEN; };
    assert.deepEqual([held(agent, 0), held(rinus, 0), held(passer, 0)], [true, false, false]); assert.deepEqual([held(agent, 0.8), held(rinus, 0.8), held(passer, 0.8)], [true, false, true]);
  } finally { globalThis.document = was; }
});
test('trying the sale again with less money than it costs does not leave you with a debt', () => {
  const g = quiet({}, { money: 1000 }); go(g, 2.2); E(g); go(g, 0.7); g.story.abort('No.'); g.player.money = 996; assert.ok(g.retry()); for (let k = 0; k < 40 && g.story.active; k++) go(g, 0.3, { skip: true }); assert.equal(g.player.money, 996); assert.deepEqual(g.own, {}); assert.ok(g.story.failed);
});

// ---------------------------------------------------------------- in and out
test('E at the door brings you inside, and E at the inner door back to the pavement, with your back to it', () => {
  for (const who of ['S', 'B']) {
    const heard = []; let moved = 0; const g = quiet(MINE, { who }, { sound: (n) => heard.push(n), moved: () => { moved++; } }); assert.equal(g.prompt.key, 'E'); moved = 0; E(g); const p = g.player;
    assert.equal(g.inside.id, 'dweil'); assert.ok(inRoom(p, 1), `${p.x}, ${p.z}`); assert.ok(Math.cos(p.yaw - ROOM.door.yaw) > 0.99, 'looks at the door'); assert.ok(moved > 0, 'the camera is not told'); assert.ok(heard.includes('door')); assert.equal(g.town.dweil.wide, 8.4); assert.notEqual(g.city, g.town); assert.equal(g.prompt, null);
    go(g, 1, { my: 1, yaw: p.yaw }); assert.ok(inRoom(p)); go(g, DT); assert.equal(g.prompt, null, 'in the middle of the floor there is nothing to do'); inDoor(g); go(g, DT); assert.equal(g.prompt.key, 'E'); heard.length = 0; moved = 0; E(g);
    inTown(g); assert.ok(dist(p.x, p.z, D.x, D.z) < 3); assert.ok(Math.cos(p.yaw - g.city.dweil.yaw) > 0.99); assert.ok(moved > 0); assert.ok(heard.includes('door')); free(g); go(g, 1, { my: 1, yaw: 0 }); assert.ok(p.z > D.z + 1.5, 'walks into something'); assert.ok(g.player.free);
  }
});
test('the town stands still while you are inside: the same cars, people, trams and coins in the same places', () => {
  const g = town(); go(g, 3); g.dropCash(D.x + 9, D.z); stand(g, D.x, D.z); g.peds = g.peds.filter((o) => dist(o.x, o.z, D.x, D.z) > 2); assert.ok(g.vehicles.length > 10 && g.peds.length > 10 && g.trams.length === 3, 'an empty town proves nothing'); const was = snap(g); const { clock } = g;
  E(g); assert.ok(g.inside); assert.deepEqual([g.vehicles.length, g.peds.length, g.trams.length, g.cash.length], [0, 0, 0, 0]); go(g, 30, { my: 1, run: true, jump: true }); assert.ok(g.inside); assert.ok(Math.abs(g.clock - clock - 30 / 55) < 0.01, 'the clock goes on'); assert.equal(g.peds.length, 0, 'passers-by come in through the wall');
  inDoor(g); E(g); assert.equal(g.inside, null); same(snap(g), was); go(g, 2); assert.ok(g.trams.some((t, i) => t.cars[0].x !== was.at[g.vehicles.length + g.peds.length + i * 3]?.[0]), 'and afterwards it goes on');
});
test('your own car, left by the kerb, is still there with you in reach', () => {
  const g = town(); const v = g.addVehicle('hatch', D.x - 6, D.z + 4, Math.PI / 2); g.player.lastVehicle = v; const at = { x: v.x, z: v.z }; stand(g, D.x, D.z); go(g, DT); E(g); go(g, 20); inDoor(g); E(g); assert.ok(g.vehicles.includes(v) && !v.gone); assert.ok(dist(v.x, v.z, at.x, at.z) < 0.01);
});
test('the door stays shut for whoever is chased, at work or not the owner, and says why', () => {
  const no = (why, own, make) => { const g = quiet(own); make?.(g); const text = whyShut(g); assert.ok(text?.length > 5, `${why}: ${text}`); g.cutscene = null; g.story.run = g.story.run && (function* () { while (true) yield; })(); stand(g, D.x, D.z); g.prompt = null; go(g, DT); assert.deepEqual(g.prompt, { key: '!', text }, why); E(g); assert.equal(g.inside, null, why); return text; };
  assert.equal(whyShut(quiet()), null); const all = [no('heat', MINE, (g) => { g.heat.set(1, g); g.heat.update = () => {}; }), no('a chapter', MINE, (g) => g.story.start(CHAPTERS[3])), no('an odd job', MINE, (g) => g.story.start(SNACK_RUN)), no('a chapter of Barend', MINE, (g) => g.story.start(TOUR[1]))]; assert.equal(new Set(all.slice(1)).size, 1); assert.notEqual(all[0], all[1]);
  const g = quiet({}, { chapter: 1 }); assert.ok(whyShut(g)); assert.notEqual(whyShut(g), all[0]); assert.notEqual(whyShut(g), all[1]);
});
test('the jobs of the disco itself let you through, the sale does not', () => {
  const g = quiet(); const job = { title: 'A Job', at: 'dweil', side: true, pay: 0, * run() { while (true) yield; } }; g.story.start(job); assert.equal(whyShut(g), null); stand(g, D.x, D.z); E(g); assert.ok(g.inside); assert.equal(g.story.active, job, 'and go on inside'); go(g, 1); inDoor(g); E(g); assert.equal(g.inside, null); assert.equal(g.story.active, job);
  g.heat.set(2, g); assert.ok(whyShut(g), 'but nobody brings the Stadswacht along'); const h = quiet(MINE); h.story.start(BUY); assert.ok(whyShut(h));
});
test('inside there is no marker, no way to go and no task, and outside they are back', () => {
  const g = quiet(); go(g, 2.2); assert.ok(g.markers.length && g.waypoint && g.objective); E(g); assert.deepEqual([g.markers, g.waypoint, g.objective], [[], null, null]); go(g, 3); assert.deepEqual([g.markers, g.waypoint, g.objective], [[], null, null]); inDoor(g); E(g); go(g, DT); assert.ok(g.markers.length && g.waypoint && g.objective);
});
test('whoever is still shut in a courtyard, or performing, takes neither along', () => {
  const g = quiet(); g.shut = { x: 0, z: 0, yaw: 0 }; enterPlace(g, 'dweil'); go(g, DT); assert.equal(g.prompt, null); E(g); assert.ok(g.inside && inRoom(g.player));
  const h = quiet(MINE, { who: 'B' }); const fan = new Person(D.x + 3, D.z); h.peds.push(fan); h.player.item = 4; h.show = { stage: 'act', crowd: [fan], seats: [], hat: 12, x: D.x, y: 0.12, z: D.z, saying: null, line: 2 }; Object.assign(fan, { show: h.show, state: 'listen', there: true, seat: { x: fan.x, z: fan.z } }); enterPlace(h, 'dweil'); assert.equal(h.show, null); assert.equal(h.player.money, 12, 'the hat goes along'); assert.equal(fan.state, 'walk');
});

// ---------------------------------------------------------------- out again, however it happens
test('a new game, going on and trying a chapter again while you are inside all bring you back to town', () => {
  const back = (g, clutter) => { inTown(g); assert.equal(g.clutter, clutter, 'the furniture of the street'); assert.ok(g.vehicles.includes(g.car)); assert.ok(g.vehicles.length > 5 && g.peds.length > 10 && g.trams.length === 3); assert.ok(g.peds.every((o) => Math.abs(o.x) < 500)); assert.equal(g.population.game, g); assert.equal(g.police.game, g); assert.ok(g.population.parked && 'timer' in g.police); go(g, 1); assert.ok(g.markers.length || g.cutscene || g.story.active); assert.ok(g.player.free); };
  for (const save of [null, 'own']) { const g = town(); const { clutter } = g; E(g); assert.ok(g.inside); const kept = save && g.save(); g.restart(kept); g.story.intro = false; if (!save) assert.deepEqual(g.own, {}); else assert.ok(g.own.dweil); g.story.cool = 0; if (!save) g.story.chapter = 2; back(g, clutter); }
  const g = town(); const { clutter } = g; g.story.start(CHAPTERS[2]); g.story.abort('No.'); E(g); assert.ok(g.inside); assert.ok(g.retry()); assert.equal(g.story.active, CHAPTERS[2]); assert.ok(dist(g.player.x, g.player.z, POI.workshop.x, POI.workshop.z) < 3); back(g, clutter);
});
test('knocked out or arrested inside, you wake up in town as always, and the till is left alone', () => {
  for (const [how, at] of [['knockOut', POI.hospital], ['arrested', POI.police]]) {
    const g = town({ dweil: { ...MINE.dweil, till: 150 } }, { money: 200 }); const { clutter } = g; E(g); assert.ok(g.inside); g[how](); go(g, 1); assert.ok(g.inside, 'too soon'); go(g, 3); inTown(g); assert.equal(g.clutter, clutter); assert.ok(dist(g.player.x, g.player.z, at.x, at.z) < 1.5); assert.equal(g.player.hp, 100); assert.ok(g.player.money < 200, 'they have their fee');
    assert.ok(g.own.dweil.till >= 150 && g.own.dweil.till < 151, `${g.own.dweil.till} in the till`); assert.ok(g.vehicles.includes(g.car) && g.trams.length === 3); go(g, 1); assert.ok(g.player.free);
  }
});
test('whoever is brought somewhere else leaves the place first', () => {
  const g = town(); const { clutter } = g; E(g); g.teleport(POI.station.x, POI.station.z, 1); inTown(g); assert.equal(g.clutter, clutter); assert.ok(dist(g.player.x, g.player.z, POI.station.x, POI.station.z) < 0.1); assert.equal(g.player.yaw, 1); leavePlace(g); assert.ok(dist(g.player.x, g.player.z, POI.station.x, POI.station.z) < 0.1, 'leaving twice does nothing');
});
test('with a lorry against the door, somebody before it or the street full, you still come out on a free piece of pavement', () => {
  const blocks = {
    'a car against the front': (g) => g.addVehicle('hatch', D.x, D.z - 0.2, Math.PI / 2), 'a car with its nose at the door': (g) => g.addVehicle('sedan', D.x, D.z + 1.2, 0), 'a lorry': (g) => g.addVehicle('truck', D.x, D.z + 0.2, Math.PI / 2), 'three lorries in a row': (g) => { for (const k of [-1, 0, 1]) g.addVehicle('truck', D.x + k * 8.6, D.z + 0.2, Math.PI / 2); },
    somebody: (g) => { const o = new Person(D.x, D.z); Object.assign(o, { y: 0.12, state: 'idle', idle: 1e9 }); g.peds.push(o); }, 'a crowd': (g) => { for (let x = -3; x <= 3; x++) for (let z = -1; z <= 1; z++) { const o = new Person(D.x + x * 0.9, D.z + z * 0.9); Object.assign(o, { y: 0.12, state: 'idle', idle: 1e9 }); g.peds.push(o); } },
    'a bench': (g) => { g.clutter = new StaticWorld([{ x: D.x, z: D.z, hx: 1, hz: 0.4, yaw: 0, top: 0.5, of: {} }]); },
  };
  for (const [what, block] of Object.entries(blocks)) {
    const g = quiet(); enterPlace(g, 'dweil'); Object.assign(g, g.inside.town, { room: null }); const { inside } = g; block(g); for (const k of ['vehicles', 'peds', 'clutter']) inside.town[k] = g[k]; go.call(null, g, 0); leavePlace(g); const p = g.player;
    try { free(g); } catch (e) { e.message = `${what}: ${e.message}`; throw e; } assert.ok(g.city.kerb.at(p.x, p.z) > 0.3, `${what}: half on the road`); assert.ok(dist(p.x, p.z, D.x, D.z) < (/lorr/.test(what) ? 20 : 5), `${what}: ${dist(p.x, p.z, D.x, D.z).toFixed(1)} m from the door`);
    const best = Math.max(...[0, 0.8, 1.57, -0.8, -1.57, 3.14].map((yaw) => { const { x, z } = p; go(g, 1.2, { my: 1, yaw }); const far = dist(p.x, p.z, x, z); return far; })); assert.ok(best > 2, `${what}: cannot get away`);
  }
});

// ---------------------------------------------------------------- the room
test('the room has everything in it, inside its walls, and you can walk up to all of it', () => {
  assert.deepEqual([ROOM.x, ROOM.z, ROOM.wide, ROOM.deep, ROOM.high], [800, 0, 22, 15, 5]); assert.deepEqual([ROOM.floor.wide, ROOM.floor.deep, ROOM.stage.high], [8, 8, 0.45]); assert.ok(ROOM.seats.length >= 2);
  const { city, world } = indoors(); const hits = (x, z, r = 0.33) => world.query(x, z, 1, []).some((c) => circleVs(x, z, r, c));
  for (const q of [ROOM.floor, ROOM.stage, ROOM.booth, ROOM.bar, ROOM.till, ROOM.phone, ROOM.door, ...ROOM.seats]) assert.ok(inRoom(q), JSON.stringify(q)); for (let x = -4; x <= 4; x += 0.5) for (let z = -4; z <= 4; z += 0.5) assert.ok(!hits(ROOM.floor.x + x, ROOM.floor.z + z, 0.2), 'something stands on the dance floor');
  // Everywhere you can get to on foot from where you come in.
  const seen = new Map(); const todo = [[ROOM.door.x, ROOM.door.z - 2]]; while (todo.length) { const [x, z] = todo.pop(); const k = `${Math.round(x * 5)},${Math.round(z * 5)}`; if (seen.has(k) || hits(x, z)) continue; assert.ok(inRoom({ x, z }), 'a hole in the wall'); seen.set(k, [x, z]); todo.push([x + 0.2, z], [x - 0.2, z], [x, z + 0.2], [x, z - 0.2]); }
  const spots = [...seen.values()]; for (const what of ['booth', 'bar', 'till', 'phone', 'door']) assert.ok(spots.some(([x, z]) => dist(x, z, ROOM[what].x, ROOM[what].z) < 1.1), `${what} is out of reach`); assert.ok(spots.some(([x, z]) => city.footHeight(x, z) === 0.45), 'the stage is out of reach'); assert.ok(dist(ROOM.till.x, ROOM.till.z, ROOM.phone.x, ROOM.phone.z) > 0.8);
});
test('to everything that asks, the room is dry, flat but for the stage, and without streets', () => {
  const { city, world } = indoors(); const { stage, floor, door } = ROOM; for (const f of ['footHeight', 'groundHeight', 'floorUnder']) { assert.equal(city[f](stage.x, stage.z, 0), 0.45, f); assert.equal(city[f](floor.x, floor.z, 0), 0, f); }
  assert.equal(city.surface(stage.x, stage.z), S.BRIDGE); assert.equal(city.surface(floor.x, floor.z), S.PLAZA); assert.equal(city.surface(door.x, door.z - 1), S.PLAZA); assert.equal(city.isWater(floor.x, floor.z), false); assert.ok(city.wet.at(floor.x, floor.z) < 0); assert.equal(city.lineOfSight(790, 6, 810, -6), true); assert.deepEqual(city.walks, []); assert.deepEqual(city.umbrellas, []);
  const r = city.routePoints(floor.x, floor.z, door.x, door.z); assert.deepEqual([r.at(-1).x, r.at(-1).z], [door.x, door.z]); assert.ok(world instanceof StaticWorld); assert.notEqual(indoors().world, world);
});
test('nobody walks, runs or jumps out of the room, or ends up in the furniture', () => {
  const g = quiet(); enterPlace(g, 'dweil'); const p = g.player; const rng = makeRng(5); const { list } = g.world; const been = new Set();
  for (let n = 0; n < 2000; n++) {
    let yaw = rng.range(-3.2, 3.2); const run = rng.chance(0.5); for (let k = 0; k < 300; k++) { if (rng.chance(0.02)) yaw = rng.range(-3.2, 3.2); g.step(DT, { mx: 0, my: 1, yaw, run, jump: rng.chance(0.01) }); if (!inRoom(p, 0.25)) assert.fail(`walk ${n}: at ${p.x}, ${p.z}`); }
    for (let k = 0, on = 0; k < 120 && on < 20; k++) { g.step(DT, { mx: 0, my: 0, yaw }); on = p.airborne ? 0 : on + 1; } for (const c of list) if (circleVs(p.x, p.z, 0.25, c)) assert.fail(`walk ${n}: in ${c.kind} at ${p.x.toFixed(2)}, ${p.z.toFixed(2)}`); assert.ok(p.y < 0.5 && p.y > -0.05, `at ${p.y}`); been.add(`${Math.round(p.x / 3)},${Math.round(p.z / 3)}`);
  }
  assert.ok(been.size > 25, `only ${been.size} corners of the room seen`); assert.equal(p.hp, 100);
});
test('no umbrella, banger, rocket or blow works inside, and nobody becomes the other one there', () => {
  const g = quiet(MINE, { money: 0, ammo: { knaller: 5, pijl: 5 } }); g.player.item = 1; g.player.brolly = true; E(g); const p = g.player; assert.equal(p.brolly, false); assert.equal(p.item, 0); const o = new Person(p.x, p.z - 1); Object.assign(o, { y: 0, state: 'idle', idle: 1e9, keep: true }); g.peds.push(o);
  for (let item = 0; item < 5; item++) { p.item = item; go(g, 0.6, { attack: true, yaw: Math.PI, item, aim: true }); assert.equal(p.aiming, false); p.item = item; g.attack(); go(g, 0.6); } go(g, DT, { brolly: true }); assert.equal(p.brolly, false); assert.equal(g.shots.length, 0); assert.deepEqual(p.ammo, { knaller: 5, pijl: 5 }); assert.equal(o.hp, o.maxHp); assert.equal(o.down, 0); assert.equal(g.heat.level, 0);
  p.item = 0; for (let k = 0; k < 6; k++) { go(g, DT, { item: 'next' }); assert.equal(p.item, 0); } assert.ok(whyNot(g)?.length > 5); go(g, DT, { swap: true }); assert.equal(g.who, 'S'); assert.ok(g.inside);
  inDoor(g); E(g); assert.equal(whyNot(g), null); go(g, DT, { brolly: true }); assert.equal(p.brolly, true); go(g, DT, { item: 2 }); assert.equal(p.item, 2);
});
test('having found every umbrella is about the town, not about the room', () => {
  const g = quiet(); assert.equal(g.story.endless, false); E(g); assert.equal(g.story.endless, false); const all = quiet(MINE, { found: Array.from({ length: 20 }, (_, i) => i) }); E(all); assert.equal(all.story.endless, true);
});

// ---------------------------------------------------------------- the till
test('the till earns 100 euros a day, 325 after three jobs, and holds no more than three days', () => {
  assert.deepEqual([PLACES.dweil.price, PLACES.dweil.rate, PLACES.dweil.holds], [1000, [100, 175, 250, 325], 3]);
  for (const [jobs, day] of [[0, 100], [1, 175], [2, 250], [3, 325]]) { const g = quiet({ dweil: { ...MINE.dweil, jobs } }); g.own.dweil.till = 0; for (let t = 0; t < DAY; t++) earn(g, 1); assert.ok(Math.abs(g.own.dweil.till - day) < 1e-6, `${g.own.dweil.till}`); for (let t = 0; t < DAY * 4; t++) earn(g, 1); assert.ok(Math.abs(g.own.dweil.till - day * 3) < 1e-6); }
  const g = quiet({}); earn(g, DAY); assert.deepEqual(g.own, {}); const over = quiet({ dweil: { ...MINE.dweil, till: 400 } }); earn(over, 1); assert.equal(over.own.dweil.till, 400, 'what is in it stays in it');
});
test('it earns while you play, inside and outside, but not in a scene', () => {
  for (const inside of [true, false]) { const g = quiet(); if (inside) E(g); const a = g.own.dweil.till; go(g, 60); assert.ok(Math.abs(g.own.dweil.till - a - (60 * 100) / DAY) < 0.02, `${g.own.dweil.till}`); const b = g.own.dweil.till; g.cutscene = { x: 0, y: 1, z: 0, tx: 1, ty: 1, tz: 1, t: 0 }; go(g, 5); assert.equal(g.own.dweil.till, b); }
  const g = quiet(); g.step(DAY, { mx: 0, my: 0, yaw: 0 }); assert.ok(Math.abs(g.own.dweil.till - 100) < 0.01, 'one day of the clock');
});
test('E in the office empties the till into your purse, once, and saves', () => {
  let saves = 0; const told = []; const g = quiet({ dweil: { ...MINE.dweil, till: 99.9999999 } }, { money: 7 }, { save: () => { saves++; }, toast: (t) => told.push(t) }); assert.equal(emptyTill(g), 0, 'not from the street'); E(g); saves = 0; atTill(g); go(g, DT); assert.equal(g.prompt.key, 'E'); assert.match(g.prompt.text, /€100\b/); E(g); assert.equal(g.player.money, 107); assert.equal(saves, 1); assert.ok(told.some((t) => /€100\b/.test(t))); assert.ok(g.own.dweil.till < 1);
  go(g, DT); assert.equal(g.prompt.key, '!'); E(g); assert.equal(emptyTill(g), 0); assert.equal(g.player.money, 107); assert.equal(saves, 1); g.own.dweil.till = 12.75; assert.equal(emptyTill(g), 12); assert.equal(g.player.money, 119); assert.ok(Math.abs(g.own.dweil.till - 0.75) < 1e-9, 'the cents stay for tomorrow');
});
test('at midnight a new day begins: dancing and the stage may pay again', () => {
  const g = quiet({ dweil: { ...MINE.dweil, danced: 5, played: true, till: 9 } }, { clock: 23.99 }); go(g, 0.2); assert.equal(g.own.dweil.danced, 5); go(g, 0.6); assert.ok(g.clock < 1); assert.deepEqual([g.own.dweil.danced, g.own.dweil.played], [0, false]); assert.ok(g.own.dweil.till >= 9); g.own.dweil.danced = 2; go(g, 2); assert.equal(g.own.dweil.danced, 2, 'once a day'); newDay(g); assert.equal(g.own.dweil.danced, 0); newDay(quiet({}));
});

// ---------------------------------------------------------------- the map, and voices
// A page that takes everything and shows nothing. pens: what was drawn on which canvas; at: what the elements are like.
function page() {
  const any = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = any())), set: (t, k, v) => { t[k] = v; return true; }, apply: () => any() });
  const pens = {}; const at = {}; const make = (id) => { const e = any(); e.hidden = false; const calls = pens[id] = []; const pen = new Proxy({}, { get: (_, k) => (...a) => { calls.push([k, ...a]); return any(); }, set: () => true }); e.getContext = () => pen; return e; };
  globalThis.document = { getElementById: (id) => (at[id] ??= make(id)), createElement: () => make('new'), querySelectorAll: () => [], querySelector: () => null, body: any() }; globalThis.innerWidth = 800; globalThis.innerHeight = 600; return { pens, at };
}
test('the map shows the town with you at the door of the disco, and there is no small map inside', async () => {
  const { UI } = await import('../src/ui.js'); const was = globalThis.document; const { pens, at } = page(); try {
    const g = quiet(MINE, { found: [1, 5] }); const ui = new UI(g); const view = { yaw: 0, cam: { position: { x: 0, y: 0, z: 0 } } }; const audio = { station: 0 }; ui.update(DT, view, audio, true); assert.equal(at.mini.hidden, false); assert.ok(pens.mini.some(([k]) => k === 'drawImage'));
    E(g); pens.mini.length = 0; ui.routeT = 0; ui.update(DT, view, audio, true); assert.equal(at.mini.hidden, true); assert.equal(pens.mini.length, 0); assert.equal(at.health.hidden, false); pens.map.length = 0; ui.drawMap(); const me = pens.map.filter(([k]) => k === 'translate').at(-1); assert.ok(dist(me[1], me[2], D.x, D.z) < 3, `at ${me[1]}, ${me[2]}`);
    assert.ok(pens.map.some(([k, t]) => k === 'fillText' && t === 'Laagstraat'), 'not the map of the town'); assert.equal(pens.map.filter(([k, x, z, r]) => k === 'arc' && r === 5 && g.town.umbrellas.some((u) => u.x === x && u.z === z)).length, 2, 'the umbrellas you have found'); assert.match(at.stats.textContent, /2 of 20/);
    inDoor(g); E(g); ui.update(DT, view, audio, true); assert.equal(at.mini.hidden, false); stand(g, D.x + 20, D.z); pens.map.length = 0; ui.drawMap(); const now = pens.map.filter(([k]) => k === 'translate').at(-1); assert.ok(Math.abs(now[1] - D.x - 20) < 0.01, 'outside you are where you are');
  } finally { globalThis.document = was; }
});
test('the agent and Truus borrow a voice from the street, in the text, in the sound and on the list to be recorded', async () => {
  const text = 'Nice weather for ducks.'; for (const [who, name, voice] of [['T', 'Truus', 'granny'], ['A', 'Estate agent', 'clerk'], ['R', 'Rinus', 'R']]) { const line = spoken(who, voice === 'R' ? 'Harder!' : text); assert.equal(line.who, name); assert.equal(line.t, TAKES[voice][line.text] + 0.4); }
  const src = readFileSync(new URL('../src/sim/dweil.js', import.meta.url), 'utf8'); const lines = [...src.matchAll(/\['([A-Z])', '((?:[^'\\]|\\.)*)'/g)]; assert.ok(lines.length >= 5, `${lines.length} lines`); const all = script(); const voice = { A: 'clerk', T: 'granny' }; for (const [, who, t] of lines) assert.ok(all.some((l) => l.who === (voice[who] ?? who) && l.text === t.replace(/\\(.)/g, '$1') && l.kind === 'story'), `${who}: ${t}`);
  assert.ok(!all.some((l) => l.who === 'A' || l.who === 'T')); const { Audio } = await import('../src/audio/index.js'); const { DeafContext } = await import('./deaf.js'); const a = new Audio({ raw: new Map(), todo: [] }); a.c = new DeafContext(); a.talk = a.c.createGain(); a.game = quiet(); const said = []; a.say = (...x) => { said.push(x); return null; }; a.read({ who: 'Truus', text, t: 1 }); a.read({ who: 'Estate agent', text, t: 1 }); a.read({ who: 'Barend', text, t: 1 }); assert.deepEqual(said.map(([who]) => who), ['granny', 'clerk', 'B']);
});
test('what the door, the till and the agent say is short, dry and clean', () => {
  const src = ['dweil', 'places'].map((f) => readFileSync(new URL(`../src/sim/${f}.js`, import.meta.url), 'utf8')).join('\n'); assert.ok(!/\b(damn|hell|sex|fuck|shit|god|drug|naked)\b/i.test(src)); assert.ok(Math.abs(wrapAngle(ROOM.door.yaw - Math.PI)) < 1e-9);
});
