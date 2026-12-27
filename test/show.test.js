// Barend performs in the street: who comes to listen, what it pays, and how it ends.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, ITEMS } from '../src/sim/game.js';
import { ACT, remark, REMARKS } from '../src/sim/barend.js';
import { endShow, perform, updateShow } from '../src/sim/show.js';
import { Person, populatePeds } from '../src/sim/people.js';
import { circleVs } from '../src/sim/collide.js';
import { LOOKOUT } from '../src/world/lookout.js';
import { POI, S } from '../src/world/layout.js';
import { pads } from '../src/touch.js';
import { dist, makeRng } from '../src/core/util.js';

const DT = 1 / 60; const MIC = 4;
// Barend with the microphone in hand, in a town without traffic or anybody else, and with every text that comes up on the screen kept.
function town(save = {}) {
  const texts = []; const said = []; const fx = new Proxy({}, { get: (_, k) => (k === 'toast' ? (t) => texts.push(t) : k === 'say' ? (p, t) => said.push([p, t]) : () => {}) });
  const g = new Game({ fx, save: { v: 1, chapter: 2, met: true, who: 'B', money: 100, ammo: { knaller: 3, pijl: 0 }, found: [], clock: 13, ...save } });
  g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; g.trams = []; g.pedTick = 1e9; g.texts = texts; g.said = said; stand(g, POI.market.x, POI.market.z); return g;
}
function stand(g, x, z, yaw = 0) { Object.assign(g.player, { x, z, y: g.city.footHeight(x, z), yaw, vx: 0, vz: 0, vy: 0, airborne: false, down: 0, item: MIC }); }
const go = (g, secs, inp = {}, dt = DT) => { for (let t = 0; t < secs - 1e-9; t += dt) g.step(dt, { mx: 0, my: 0, yaw: g.player.yaw, ...inp }); };
// n passers-by in the open, about `far` metres in front of him.
function passers(g, n, far = 9) { const p = g.player; const all = []; for (let i = 0; i < n; i++) { const a = p.yaw + ((i + 0.5) / n - 0.5) * 2; const q = new Person(p.x + Math.sin(a) * far, p.z + Math.cos(a) * far); q.y = g.city.footHeight(q.x, q.z); q.state = 'idle'; q.idle = 1e9; g.peds.push(q); all.push(q); } return all; }
// The open square south of the market hall, where there is room on every side.
function square(g) { let best = null; for (let x = -200; x < 260; x += 6) for (let z = -330; z < 330; z += 6) { let n = 0; for (let a = 0; a < 12; a++) for (const r of [4, 8, 12]) { const qx = x + Math.sin(a * 0.52) * r; const qz = z + Math.cos(a * 0.52) * r; if (g.city.surface(qx, qz) === S.PLAZA && !g.world.query(qx, qz, 1, []).some((c) => circleVs(qx, qz, 1, c))) n++; } if (n > (best?.n ?? 0)) best = { x, z, n }; } assert.ok(best.n > 30, `${best.n} of 36 free`); return best; }
let OPEN = null; const open = (g) => { OPEN ??= square(g); stand(g, OPEN.x, OPEN.z); };
// Says the line that is due without waiting for it, with everybody in their place.
const press = (g, dice) => { const was = g.show?.line ?? 0; perform(g, dice); assert.equal(g.show?.line, was + 1); for (const o of g.show.crowd) o.there = true; g.story.line = null; updateShow(g, 0); };
const NEVER = () => 0.999; const ALWAYS = () => 0;

test('only Barend has a microphone: key 5 gives it to him, and the wheel passes it by for Sjaan', () => {
  assert.equal(ITEMS[MIC].id, 'mic'); const b = town(); b.selectItem(0); b.selectItem(MIC); assert.equal(b.player.item, MIC); assert.equal(pads(b).hit, 'joke'); b.selectItem('next'); assert.equal(b.player.item, 0); b.selectItem('prev'); assert.equal(b.player.item, MIC);
  const s = town({ who: 'S' }); s.selectItem(0); s.selectItem(MIC); assert.equal(s.player.item, 0); const seen = new Set(); for (let i = 0; i < 12; i++) { s.selectItem('next'); seen.add(s.player.item); } assert.ok(!seen.has(MIC)); s.selectItem(0); s.selectItem('prev'); assert.notEqual(s.player.item, MIC);
});
test('people come up, stop a few metres away in a half circle, and look at him', () => {
  const g = town(); open(g); passers(g, 8, 15); go(g, DT, { attack: true }); assert.equal(g.show.stage, 'act'); assert.equal(g.show.line, 1); assert.equal(g.story.line.who, 'Barend'); assert.ok(ACT[0].includes(g.story.line.text));
  go(g, 9); const p = g.player; const all = g.show.crowd; assert.equal(all.length, 8); for (const o of all) { const d = dist(o.x, o.z, p.x, p.z); assert.ok(o.there && d > 2.8 && d < 6.2, `${d.toFixed(1)} m`); const a = Math.atan2(p.x - o.x, p.z - o.z); assert.ok(Math.cos(a - o.yaw) > 0.9, 'looks at him'); assert.ok(o.gait < 0.2, 'stands still'); }
  for (const a of all) for (const b of all) if (a !== b) assert.ok(dist(a.x, a.z, b.x, b.z) > 0.7, 'not on top of each other');
});
test('fifteen people at most, and only those who can hear him', () => {
  const g = town(); open(g); passers(g, 24, 12); go(g, DT, { attack: true }); go(g, 3); assert.equal(g.show.crowd.length, 15);
  const reach = (tour, far) => { const h = town({ tour }); open(h); const [near] = passers(h, 1, 10); const [o] = passers(h, 1, 1); let at = null; for (let a = 0; a < 6.28 && !at; a += 0.1) { const x = h.player.x + Math.sin(a) * far; const z = h.player.z + Math.cos(a) * far; let dry = true; for (let d = 1; d < far && dry; d += 1) { const [qx, qz] = [h.player.x + Math.sin(a) * d, h.player.z + Math.cos(a) * d]; if (h.city.isWater(qx, qz) || h.city.surface(qx, qz) === S.BUILDING || h.world.query(qx, qz, 1, []).some((c) => circleVs(qx, qz, 0.8, c))) dry = false; } if (dry) at = { x, z }; } assert.ok(at, 'a straight way'); Object.assign(o, at); go(h, DT, { attack: true }); go(h, 1); return [near.state, o.state]; };
  assert.deepEqual(reach(0, 36), ['listen', 'listen']); assert.deepEqual(reach(0, 45), ['listen', 'idle']); assert.deepEqual(reach(1, 45), ['listen', 'listen'], 'with his loudspeaker');
});
test('a press during a line does nothing', () => {
  const g = town(); open(g); passers(g, 6); go(g, DT, { attack: true }); const { line } = g.story; go(g, 0.5, { attack: true }); assert.equal(g.show.line, 1); assert.equal(g.story.line, line);
  for (let t = 0; t < 20 && g.show.line === 1; t += DT) go(g, DT, { attack: true }); assert.equal(g.show.line, 2); assert.notEqual(g.story.line, line); assert.ok(ACT[1].includes(g.story.line.text));
});
test('each line adds to the hat: 1, 2, 3, 5 and 8 euros a listener, and after the fifth he bows by himself', () => {
  const g = town(); open(g); passers(g, 4); const hat = []; for (let k = 0; k < 4; k++) { press(g, NEVER); hat.push(g.show.hat); } assert.deepEqual(hat, [4, 12, 24, 44]); assert.equal(g.player.money, 100, 'not his yet');
  press(g, NEVER); assert.equal(g.show.stage, 'clap'); assert.equal(g.player.money, 100 + 76);
});
test('the first three lines never tip them, nor does any line without a warning, and with one about half do', () => {
  const g = town(); open(g); const all = passers(g, 3); const dice = makeRng(5).next; const at = [0, 0, 0, 0, 0, 0]; const warned = [0, 0, 0, 0, 0, 0]; const calm = [0, 0, 0, 0, 0, 0]; let risky = 0; let tipped = 0; // calm: how often a line did not tip them
  for (let n = 0; n < 2000; n++) {
    for (const o of all) Object.assign(o, { state: 'idle', idle: 1e9, bored: 0 }); g.show = null; g.story.line = null;
    for (let k = 1; k <= 5; k++) { const edge = g.show?.edge ?? false; press(g, dice); at[k]++; const tip = g.show.stage === 'angry'; if (tip) assert.ok(edge && k > 3, `tipped at line ${k} without a warning`); if (edge) { risky++; if (tip) tipped++; } if (tip) break; calm[k]++; if (g.show.edge) warned[k]++; }
  }
  assert.ok(tipped / risky > 0.45 && tipped / risky < 0.55, `${tipped} of ${risky}`); assert.deepEqual([warned[1], warned[2], warned[5]], [0, 0, 0]); assert.equal(at[4], 2000); assert.ok(Math.abs(warned[3] / calm[3] - 0.5) < 0.05, `${warned[3]} of ${calm[3]}`); assert.ok(Math.abs(warned[4] / calm[4] - 0.75) < 0.05, `${warned[4]} of ${calm[4]}`);
});
test('a line after the warning that goes well pays double', () => {
  const g = town(); open(g); passers(g, 4); for (let k = 0; k < 2; k++) press(g, NEVER); press(g, ALWAYS); assert.equal(g.show.edge, true); assert.equal(g.show.hat, 24); press(g, NEVER); assert.equal(g.show.hat, 24 + 2 * 4 * 5); assert.equal(g.show.edge, false, 'and they breathe again');
});
test('on edge they step back, but not into anything', () => {
  const g = town(); open(g); passers(g, 8); go(g, DT, { attack: true }); go(g, 8); const far = () => g.show.crowd.reduce((s, o) => s + dist(o.x, o.z, g.player.x, g.player.z), 0) / g.show.crowd.length; const was = far(); g.show.edge = true; go(g, 2.5); assert.ok(far() > was + 0.6, `${was.toFixed(1)} -> ${far().toFixed(1)}`); g.show.edge = false; go(g, 2.5); assert.ok(far() < was + 0.3);
});
test('walking away is the bow: the hat is his, once, and they clap for ten seconds', () => {
  const g = town(); open(g); passers(g, 5); press(g, NEVER); press(g, NEVER); assert.equal(g.show.hat, 15); const back = { my: -1, yaw: g.player.yaw }; let t = 0; while (g.show.stage === 'act' && t < 5) { go(g, DT, back); t += DT; } assert.equal(g.show.stage, 'clap'); assert.equal(g.player.money, 115); assert.ok(t < 2.5, `${t.toFixed(1)} s of walking`);
  go(g, 9, back); assert.equal(g.show?.stage, 'clap'); assert.equal(g.player.money, 115); go(g, 2); assert.equal(g.show, null); assert.equal(g.player.money, 115); assert.ok(g.peds.every((o) => o.state !== 'listen')); assert.ok(g.texts.some((q) => q.includes('€15')));
});
test('so is taking something else in hand, getting into a car, and going to Sjaan', () => {
  for (const how of ['item', 'car', 'swap']) {
    const g = town(); open(g); passers(g, 5); press(g, NEVER); press(g, NEVER); const p = g.player; if (how === 'car') g.addVehicle('hatch', p.x - 1.6, p.z, 0); go(g, DT, how === 'item' ? { item: 0 } : how === 'car' ? { enter: true } : { swap: true }); go(g, 0.2); assert.equal(p.money, 115, how); assert.notEqual(g.show?.stage, 'act', how); go(g, 1); assert.equal(p.money, 115, how);
  }
});
test('when they tip the hat is gone, and three at most run after him for ten seconds', () => {
  const g = town(); open(g); passers(g, 9); for (let k = 0; k < 2; k++) press(g, NEVER); press(g, ALWAYS); g.show.edge = true; press(g, ALWAYS); assert.equal(g.show.stage, 'angry'); assert.equal(g.player.money, 100); const angry = () => g.peds.filter((o) => o.state === 'angry').length; assert.equal(angry(), 3); assert.ok(g.peds.every((o) => o.state !== 'listen'), 'the others leave');
  const { hp } = g.player; go(g, 6); assert.ok(g.player.hp < hp, 'they hit him'); assert.ok(g.player.hp > 0, 'but not for ever'); assert.ok(angry() <= 3); go(g, 5); assert.equal(angry(), 0); assert.equal(g.show, null); assert.equal(g.player.money, 100);
});
test('whoever runs gets away from them', () => {
  const g = town(); open(g); passers(g, 6); for (let k = 0; k < 3; k++) press(g, k === 2 ? ALWAYS : NEVER); press(g, ALWAYS); assert.equal(g.show.stage, 'angry'); const p = g.player; const { hp } = p; go(g, 4, { my: 1, run: true, yaw: p.yaw + Math.PI }); assert.ok(p.hp > hp - 15, `${p.hp} of ${hp}`);
});
test('the same people do not stop again for three minutes', () => {
  const g = town(); open(g); const all = passers(g, 5); press(g, NEVER); endShow(g, 'bow'); go(g, 11); assert.equal(g.show, null); for (const o of all) Object.assign(o, { state: 'idle', idle: 1e9 }); stand(g, OPEN.x, OPEN.z); g.texts.length = 0; assert.equal(perform(g), false); assert.equal(g.show, null); assert.match(g.texts[0], /heard/);
  g.time += 175; for (const o of all) Object.assign(o, { state: 'idle', idle: 1e9 }); assert.equal(perform(g), false, 'after 175 seconds'); g.time += 6; for (const o of all) Object.assign(o, { state: 'idle', idle: 1e9 }); assert.equal(perform(g), true);
});
test('no line comes back before the other five of its step have been said, also in the next show', () => {
  const g = town(); open(g); const all = passers(g, 2); const said = ACT.map(() => []);
  for (let n = 0; n < 40; n++) { for (const o of all) Object.assign(o, { state: 'idle', idle: 1e9, bored: 0 }); g.show = null; for (let k = 0; k < 5; k++) { perform(g, NEVER); said[k].push(g.story.line.text); for (const o of g.show.crowd) o.there = true; g.story.line = null; updateShow(g, 0); if (n % 3 === 1 && k === 2) break; } }
  said.forEach((list, k) => { for (let i = 0; i + 6 <= list.length; i++) assert.equal(new Set(list.slice(i, i + 6)).size, 6, `step ${k + 1}`); });
});
test('a show that nobody goes on with ends by itself', () => { const g = town(); open(g); passers(g, 4); press(g, NEVER); go(g, 40); assert.equal(g.show, null); assert.equal(g.player.money, 104); assert.ok(g.peds.every((o) => o.state !== 'listen')); });
test('an explosion, a car, an arrest, a knock-out or a new start: nobody stays standing there', () => {
  const ways = {
    explosion: (g) => g.explode(g.player.x + 4, g.player.y, g.player.z, 1, false, false), car: (g) => { const p = g.player; const v = g.addVehicle('hatch', p.x - 7, p.z, Math.PI / 2); Object.assign(v, { vx: 15, vf: 15, speed: 15 }); }, arrest: (g) => g.arrested(), 'knock-out': (g) => g.knockOut(),
    chapter: (g) => g.teleport(POI.home.x, POI.home.z), 'new start': (g) => g.restart(g.save()),
  };
  for (const [name, way] of Object.entries(ways)) {
    const g = town(); open(g); passers(g, 7); go(g, DT, { attack: true }); go(g, 6); assert.equal(g.show.stage, 'act', name); way(g); go(g, 0.7); assert.notEqual(g.show?.stage, 'act', `${name}: the bars are still there`); go(g, 15); assert.equal(g.show, null, name); assert.ok(g.peds.every((o) => o.state !== 'listen' && o.state !== 'angry'), `${name}: somebody still stands there`);
  }
});
test('up on De Spriet, on a car, or with nobody near, a text says why nobody comes', () => {
  const g = town(); const why = () => { g.texts.length = 0; assert.equal(perform(g), false); assert.equal(g.show, null); assert.equal(g.story.line, null); assert.equal(g.texts.length, 1); return g.texts[0]; };
  open(g); const alone = why(); passers(g, 4); const p = g.player; Object.assign(p, { x: LOOKOUT.x, z: LOOKOUT.z + 8.7, y: LOOKOUT.floor }); const high = why(); open(g); p.y += 1.5; const car = why(); assert.equal(car, high); assert.notEqual(alone, high);
});
test('at sixty places through the town nobody stands in the road, in water or in a wall, and all of them go home', () => {
  const g = town(); const at = [[POI.theatre.x, POI.theatre.z], [POI.market.x, POI.market.z], [POI.home.x, POI.home.z], [POI.crane.x, POI.crane.z]]; const all = g.city.walks.filter((w) => w.len > 60); const rng = makeRng(11);
  for (const b of g.city.landmarks.filter((l) => l.reach).slice(0, 4)) at.push([b.x + b.deck - 1.5, b.z], [b.x + b.deck - 1.5, b.z + b.reach * 0.6]); assert.ok(at.length > 6, 'bridges too'); for (let i = 0; at.length < 60; i++) { const w = all[(i * 7) % all.length]; const q = w.path.at(rng.range(0, w.len), 0); at.push([q.x, q.z]); } let shows = 0; let people = 0;
  for (const [x, z] of at) {
    g.peds = []; g.show = null; g.story.line = null; stand(g, x, z, rng.range(0, 6)); g.player.hp = 100; g.warm = true; for (let k = 0; k < 60; k++) populatePeds(g, 40); g.warm = false; g.texts.length = 0; const where = `${x.toFixed(0)}, ${z.toFixed(0)}`;
    if (!perform(g, NEVER)) { assert.equal(g.texts.length, 1, where); continue; } shows++; go(g, 9, {}, 1 / 30); const s = g.show; if (s?.stage === 'act') s.edge = true; go(g, 2, {}, 1 / 30);
    for (const o of s.crowd) if (o.there && o.state === 'listen') { people++; const code = g.city.surface(o.x, o.z); assert.ok([S.WALK, S.PLAZA, S.GRASS].includes(code), `${where}: stands on ${Object.keys(S).find((k) => S[k] === code)}`); assert.ok(!g.city.isWater(o.x, o.z) && !o.swim, where); assert.ok(!g.world.query(o.x, o.z, 1, []).some((c) => o.y < c.top && circleVs(o.x, o.z, 0.2, c)), `${where}: in a wall`); }
    endShow(g, 'bow'); go(g, 15, {}, 1 / 30); assert.equal(g.show, null, where); assert.ok(g.peds.every((o) => o.state !== 'listen' && o.state !== 'angry'), `${where}: somebody still listens`);
  }
  assert.ok(shows > 30, `${shows} shows`); assert.ok(people / shows > 2, `${(people / shows).toFixed(1)} people a show`);
});
test('thirty lines for the act and twenty remarks, all different and short enough to say', () => {
  assert.deepEqual(ACT.map((l) => l.length), [6, 6, 6, 6, 6]); assert.deepEqual(Object.keys(REMARKS).sort(), ['brolly', 'bump', 'car', 'land', 'officer']); for (const l of Object.values(REMARKS)) assert.equal(l.length, 4);
  const all = [...ACT.flat(), ...Object.values(REMARKS).flat()]; assert.equal(new Set(all).size, 50); for (const t of all) { assert.ok(t.length > 14 && t.length < 135, `${t.length}: ${t}`); assert.match(t, /[.!?]$/); assert.ok(!/["“”—–()]/.test(t), t); }
});
test('now and then he remarks on something, never twice in a row, and never during a line, a show or a job for Sjaan', () => {
  const g = town(); g.player.item = 0; const said = []; for (let i = 0; i < 60; i++) { g.time += 100; if (remark(g, 'car')) said.push(g.said.at(-1)[1]); } assert.equal(said.length, 60); said.forEach((t, i) => { assert.ok(REMARKS.car.includes(t)); if (i) assert.notEqual(t, said[i - 1]); }); assert.equal(remark(g, 'bump'), false, 'he has only just said something');
  g.time += 100; g.story.line = { who: 'Rinus', text: 'Hey', t: 1 }; assert.equal(remark(g, 'car'), false); g.story.line = null; g.player.item = MIC; assert.equal(remark(g, 'car'), false, 'with the microphone in hand he saves it for the audience'); g.player.item = 0; assert.equal(remark(g, 'car', 0), false); assert.equal(remark(g, 'car'), true); g.time += 100; g.who = 'S'; assert.equal(remark(g, 'car'), false);
});
test('he has something to say about a car, somebody he walks into, an officer, a hard landing and his umbrella', () => {
  const heard = (setup, secs = 6, inp = {}) => { for (let n = 0; n < 40; n++) { const g = town(); open(g); g.player.item = 0; const more = setup(g) ?? {}; go(g, DT, { ...inp, ...more }); go(g, secs, { ...inp, brolly: false, enter: false }); const mine = g.said.filter(([p]) => p === g.player).map(([, t]) => t); if (mine.length) return mine[0]; } return null; };
  assert.ok(REMARKS.car.includes(heard((g) => { g.addVehicle('hatch', g.player.x - 1.6, g.player.z, 0); return { enter: true }; }, 3))); assert.ok(REMARKS.brolly.includes(heard(() => ({ brolly: true }), 0.1)));
  assert.ok(REMARKS.land.includes(heard((g) => { g.player.y += 4; g.player.airborne = true; }, 1.5))); assert.ok(REMARKS.bump.includes(heard((g) => { passers(g, 1, 1.2); }, 1, { my: 1 })));
  assert.ok(REMARKS.officer.includes(heard((g) => { g.peds.push(Object.assign(new Person(g.player.x, g.player.z + 4, 'officer'), { y: g.player.y })); }, 3)));
});
