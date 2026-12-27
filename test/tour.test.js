// Room for Barend's story: who is offered what, the evening he is met, an audience that is brought along, and lines that can be found.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Game } from '../src/sim/game.js';
import { CHAPTERS } from '../src/sim/missions.js';
import { audience, face, gig, MEETING, stand, TOUR } from '../src/sim/tour.js';
import { RINUS, cast } from '../src/sim/scenes.js';
import { ACT, REMARKS } from '../src/sim/barend.js';
import { DUO } from '../src/sim/duo.js';
import { POI, S } from '../src/world/layout.js';
import { dist, wrapAngle } from '../src/core/util.js';
import { circleVs } from '../src/sim/collide.js';
import { script } from '../voices/lines.mjs';

const DT = 1 / 60; const go = (g, secs, inp = {}) => { for (let t = 0; t < secs - 1e-9; t += DT) g.step(DT, { mx: 0, my: 0, yaw: 0, ...(typeof inp === 'function' ? inp() : inp) }); };
const world = (save = {}, fx = {}) => { const g = new Game({ save: { v: 1, chapter: 2, met: true, money: 0, ammo: { knaller: 0, pijl: 0 }, found: [], clock: 13, ...save }, fx: new Proxy(fx, { get: (o, k) => o[k] ?? (() => {}) }) }); g.population.update = () => {}; g.police.update = () => {}; g.vehicles = g.vehicles.filter((v) => v === g.car); g.peds = []; g.pedTick = 1e9; return g; };
const offered = (g) => { go(g, 2.2); return g.markers.map((m) => [m.kind, Object.keys(POI).find((k) => dist(POI[k].x, POI[k].z, m.x, m.z) < 1) ?? 'beside the snack bar']); };
const walkUp = (g, at) => { g.teleport(at.x, at.z); g.vehicles = []; g.peds = []; go(g, 2.2); return g.prompt?.text ?? null; };

test('each is offered their own chapters, and both the snack run and the disco', () => {
  assert.deepEqual(offered(world({ chapter: 3 })), [['story', 'workshop'], ['job', 'beside the snack bar'], ['sale', 'dweil']]); assert.deepEqual(offered(world({ chapter: 3, who: 'B' })), [['story', 'theatre'], ['job', 'beside the snack bar'], ['sale', 'dweil']]);
  for (let tour = 0; tour < 3; tour++) { const g = world({ who: 'B', tour, chapter: 6 }); assert.equal(g.story.next, TOUR[tour]); assert.match(walkUp(g, POI.theatre), new RegExp(TOUR[tour].title)); } const done = world({ who: 'B', tour: 3 }); assert.equal(done.story.next, null); assert.deepEqual(offered(done), [['job', 'beside the snack bar'], ['sale', 'dweil']]);
  assert.equal(world({ who: 'S', chapter: 6 }).story.next, null); assert.equal(world({ who: 'S', chapter: 4 }).story.next, CHAPTERS[4]); assert.deepEqual(TOUR.map((c) => c.pay), [300, 450, 650]); assert.ok(TOUR.every((c) => c.by === 'B' && c.at === 'theatre'));
});
test('Barend is met once, at De Vette Meeuw, from chapter 2 on, also when the story of Sjaan is over', () => {
  for (const chapter of [0, 1]) { const g = world({ chapter, met: false }); g.story.intro = false; assert.ok(!offered(g).some(([, at]) => at === 'snackbar') || chapter === 1); assert.notEqual(g.story.offers().at(0)?.[0], MEETING); }
  for (const chapter of [2, 4, 6]) {
    const told = []; const g = world({ chapter, met: false }, { toast: (t) => told.push(t) }); assert.ok(offered(g).some(([kind, at]) => kind === 'story' && at === 'snackbar'), `chapter ${chapter}`); if (chapter === 6) assert.ok(g.waypoint && /Vette Meeuw/.test(g.objective)); const money = g.player.money;
    assert.match(walkUp(g, POI.snackbar), /Meeuw|Anecdote/); go(g, DT, { use: true }); assert.equal(g.story.active, MEETING); assert.equal(g.story.met, false, 'not before it is over'); for (let k = 0; k < 60 && g.story.active; k++) go(g, 0.6, { skip: true });
    assert.equal(g.story.active, null); assert.equal(g.story.met, true); assert.equal(g.story.chapter, chapter, 'counts as no chapter'); assert.equal(g.player.money, money); assert.ok(told.some((t) => /\(T\)/.test(t)), 'says how to be him'); assert.equal(g.save().met, true); assert.ok(!offered(g).some(([, at]) => at === 'snackbar'));
  }
});
test('a chapter counts for whoever played it, and is announced as theirs', () => {
  const titles = []; const g = world({ who: 'B', chapter: 4, tour: 1 }, { title: (...a) => titles.push(a) }); g.story.start(TOUR[1]); g.story.complete(); assert.equal(g.story.tour, 2); assert.equal(g.story.chapter, 4); assert.equal(g.player.money, 450); assert.deepEqual(titles, [['On Tour', 'Barend, part 2']]);
  const h = world({ chapter: 4, tour: 1 }); h.story.start(CHAPTERS[4]); h.story.complete(); assert.equal(h.story.tour, 1); assert.equal(h.story.chapter, 5);
});
test('trying a chapter of the other one again makes you the other one first', () => {
  const g = world(); g.story.start(CHAPTERS[2]); g.story.abort('No.'); go(g, 0.1, {}); g.who = 'S'; go(g, DT, { swap: true }); assert.equal(g.who, 'B'); g.heat.set(3, g); g.player.item = 4; g.retry(); assert.equal(g.who, 'S'); assert.equal(g.player.look, DUO.S.look); assert.equal(g.player.item, 0); assert.equal(g.story.active, CHAPTERS[2]); assert.equal(g.heat.level, 0); assert.ok(dist(g.player.x, g.player.z, POI.workshop.x, POI.workshop.z) < 2);
  g.story.abort('No.'); g.retry(); assert.equal(g.who, 'S'); const h = world({ who: 'B' }); h.story.start(TOUR[0]); h.knockOut(); h.retry(); assert.equal(h.who, 'B'); assert.equal(h.story.active, TOUR[0]); assert.ok(h.player.free); assert.equal(h.player.hp, 100); const none = world(); none.retry(); assert.equal(none.story.active, null);
});
test('an audience that is brought along stands on the pavement, looks at him, listens as often as he likes and goes home afterwards', () => {
  const g = world({ who: 'B' }); const at = POI.market; g.teleport(at.x, at.z, 0); g.peds = []; const s = g.story; s.active = TOUR[0]; const fans = audience(s, at, 14); assert.equal(fans.length, 14);
  for (const o of fans) { assert.ok([S.WALK, S.PLAZA].includes(g.city.surface(o.x, o.z)), 'on the road'); const d = dist(o.x, o.z, at.x, at.z); assert.ok(d > 3 && d < 14, `${d.toFixed(1)} m`); }
  for (let a = 0; a < 14; a++) for (let b = 0; b < a; b++) assert.ok(dist(fans[a].x, fans[a].z, fans[b].x, fans[b].z) > 0.6); assert.equal(audience(s, at, 14).length, 14); assert.equal(g.peds.filter((o) => o.fan).length, 14, 'the same people, not as many again'); s.clean(); assert.ok(g.peds.every((o) => !o.keep && !(o.idle > 60)));
});
const perform = (seats, o, play) => { const g = world({ who: 'B' }); const { story: s } = g; g.teleport(POI.market.x, POI.market.z, 0); g.peds = []; s.active = TOUR[0]; let out = null; s.run = (function* () { out = yield* gig(s, { at: POI.market, seats, text: 'Perform', ...o }); while (true) yield; })(); play(g, () => out); return out; };
// He says a line, everybody arrives, and it sinks in. tip: it is the one line too many.
const line = (g, tip = false) => { g.player.item = 4; go(g, DT, { attack: true }); g.story.line.t = 99; go(g, 4.5); if (!g.show) return; Object.assign(g.show, { edge: tip, dice: () => (tip ? 0 : 0.999) }); g.story.line = null; go(g, 0.1); };
test('a gig brings an audience, waits for the bow and tells what was in the hat', () => {
  const r = perform(14, {}, (g, out) => { go(g, 0.5); assert.equal(out(), null); line(g); line(g); assert.ok(g.show.crowd.length >= 12); assert.equal(out(), null); g.player.item = 0; go(g, 0.2); assert.ok(out()); }); assert.equal(r.how, 'bow'); assert.ok(r.hat >= 36 && r.hat <= 45, `${r.hat}`); assert.ok(r.most >= 12);
});
test('the people of a gig come back for another try, also when the last one went wrong', () => {
  const g = world({ who: 'B' }); const { story: s } = g; g.teleport(POI.market.x, POI.market.z, 0); g.peds = []; s.active = TOUR[0]; const all = []; s.run = (function* () { for (let k = 0; k < 2; k++) all.push(yield* gig(s, { at: POI.market, seats: 12, text: 'Perform' })); while (true) yield; })(); g.player.hurt = () => {};
  line(g); line(g, true); assert.equal(all[0]?.how, 'tip'); assert.equal(all[0].hat, 0); go(g, 12); g.player.x = POI.market.x; g.player.z = POI.market.z; go(g, 0.5); line(g); assert.ok(g.show?.crowd.length >= 10, `${g.show?.crowd.length}`); g.player.item = 0; go(g, 0.3); assert.equal(all[1]?.how, 'bow');
});
test('on the market he faces the square and on the station square the station, whichever way he came', () => {
  for (const [at, toward] of [[POI.market, 0], [POI.station, Math.PI]]) for (const yaw of [0, 1.6, 3.1, -1.6]) { const g = world({ who: 'B' }); const { story: s } = g; g.teleport(at.x, at.z, yaw); g.peds = []; s.active = TOUR[0]; s.run = (function* () { yield* gig(s, { at, toward, seats: 12, text: 'Perform' }); while (true) yield; })(); go(g, 0.2, { yaw }); line(g); assert.ok(Math.abs(wrapAngle(g.show.yaw - toward)) < 0.8, `${at.name}, came ${yaw}: ${g.show.yaw.toFixed(2)}`); s.clean(); assert.equal(s.toward, null); }
});
test('with a full circle round them, the camera finds a view of Barend, Rinus and Kees with no head in it', () => {
  const M = POI.market; for (let n = 0; n < 8; n++) {
    const g = world({ who: 'B' }); const p = g.player; const { story: s } = g; g.teleport(M.x, M.z, 0); g.peds = []; s.active = TOUR[0]; const k = g.kees = stand(g, M); const r = cast(s, 'Rinus', M.x - 2.9, M.z + 3.4, Math.atan2(2.9, -3.4), RINUS); s.run = (function* () { yield* gig(s, { at: M, toward: 0, seats: 14, text: 'Perform' }); while (true) yield; })(); go(g, 0.2); line(g); go(g, 3); assert.ok(g.show.size >= 14);
    for (const [who, o] of [['Barend', p], ['Rinus', r], ['Kees', k]]) {
      const c = face(g, o); const d = dist(c.x, c.z, o.x, o.z); assert.ok(d > 1.4 && d < 3 && c.y > o.y + 1.3 && c.y < o.y + 2.2, `${who}: ${d}`); assert.equal(c.tx, o.x); assert.equal(c.tz, o.z);
      for (const q of [...g.peds, p]) if (q !== o) for (let f = 0; f < d - 0.5; f += 0.1) assert.ok(dist(q.x, q.z, c.x + ((o.x - c.x) * f) / d, c.z + ((o.z - c.z) * f) / d) > 0.3, `${who}: somebody ${f.toFixed(1)} m before the camera`);
    }
  }
});
test('in silence only leaving counts: a line loses, walking away wins', () => {
  const spoke = perform(12, { silent: true }, (g) => { go(g, 0.5); line(g); }); assert.equal(spoke.how, 'spoke'); const quiet = perform(12, { silent: true }, (g, out) => { go(g, 3); assert.equal(out(), null, 'standing there is not leaving'); go(g, 6, { my: 1, yaw: Math.PI }); }); assert.equal(quiet.how, 'quiet');
});
test('every line of Barend and his story can be found to be recorded, in the right voice', () => {
  const all = script(); const has = (who, text) => all.some((l) => l.who === who && l.text === text); for (const text of [...ACT.flat(), ...Object.values(REMARKS).flat(), ...DUO.B.places.map((p) => p.line)]) assert.ok(has('B', text), text); for (const p of DUO.S.places) assert.ok(has('S', p.line), p.line);
  const tour = readFileSync(new URL('../src/sim/tour.js', import.meta.url), 'utf8'); const lines = [...tour.matchAll(/\['([A-Z])', (['"`])((?:[^\\]|\\.)*?)\2[,\]]/g)]; assert.ok(lines.length > 12, `${lines.length} lines`); for (const [, who, , text] of lines) assert.ok(has(who, text.replace(/\\(.)/g, '$1')), text); assert.ok(lines.some(([, who]) => who === 'B'));
  for (const { text } of all.filter((l) => l.who === 'B')) assert.ok(!/\b(damn|hell|sex|fuck|shit|god)\b/i.test(text), text);
});
test('the theatre has a front that is solid where it is drawn, leaves the pavement free, and hangs its awning over heads and not over the road', async () => {
  const g = world(); const { theatre: t } = g.city; assert.ok(t, 'no theatre'); const out = (u, v) => [t.x + Math.cos(t.yaw) * u + Math.sin(t.yaw) * v, t.z - Math.sin(t.yaw) * u + Math.cos(t.yaw) * v]; const hits = (u, v, r = 0.32) => { const [x, z] = out(u, v); return g.world.query(x, z, 1, []).some((c) => circleVs(x, z, r, c)); };
  for (const u of [-t.wide / 2 + 0.3, 0, t.wide / 2 - 0.3]) { assert.equal(g.city.surface(...out(u, -0.8)), S.BUILDING, 'no house behind it'); assert.ok(hits(u, t.deep), 'one walks into it'); assert.ok(!hits(u, t.deep + 0.4)); for (let v = t.deep + 0.5; v < t.deep + 2; v += 0.25) assert.equal(g.city.surface(...out(u, v)), S.WALK); }
  assert.ok(dist(t.x, t.z, POI.theatre.x, POI.theatre.z) < 3.5); assert.equal(g.city.surface(...out(0, t.awning)), S.WALK, 'hangs over the road');
  const pen = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true }); globalThis.document ??= { createElement: () => ({ getContext: () => pen }) };
  const THREE = await import('three'); const { Theatre } = await import('../src/render/theatre.js'); const scene = new THREE.Scene(); const lit = []; const front = new Theatre(scene, g.city, { add: (...a) => lit.push(a) }); const local = new THREE.Matrix4().copy(front.group.matrixWorld).invert(); front.group.updateMatrixWorld(true); local.copy(front.group.matrixWorld).invert(); const v = new THREE.Vector3();
  front.group.traverse((o) => { const at = o.geometry?.attributes.position; if (!at) return; for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).applyMatrix4(local); assert.ok(Math.abs(v.x) < t.wide / 2 + 0.5 && v.z > -0.6 && v.z < t.awning + 0.1, `${v.x}, ${v.z}`); if (v.z > t.deep + 0.12) assert.ok(v.y > 2.7, `at head height: ${v.y.toFixed(2)}`); } });
  front.update(g, POI.theatre, 0); const day = lit.length; front.update(g, POI.theatre, 1); assert.equal(day, 0); assert.ok(lit.length, 'no light on the street at night'); const bill = () => front.bills.map((b) => b.visible); assert.deepEqual(bill(), [true, false]); g.story.tour = 3; front.update(g, POI.theatre, 1); assert.deepEqual(bill(), [false, true], 'the theatre is his now'); front.update(g, { x: 400, z: 400 }, 1); assert.equal(front.group.visible, false);
});
test('every stage of his tour has room for the people who come, wherever on it he stands', () => {
  for (const [at, n] of [[POI.market, 14], [POI.station, 9], [POI.hospital, 9], [POI.dropEast, 9]]) for (let k = 0; k < 10; k++) {
    const g = world({ who: 'B' }); const { story: s } = g; g.teleport(at.x + ((k % 5) - 2) * 1.2, at.z + (k > 4 ? 1.2 : -1.2), k * 0.63); g.peds = []; s.active = TOUR[0]; assert.equal(audience(s, at, n).length, n, at.name); line(g); for (let t = 0; t < 8 && !(g.show?.size >= n); t += 0.5) go(g, 0.5); assert.ok(g.show?.size >= n, `${at.name}, place ${k}: only ${g.show?.size} of ${n} can stand there`);
  }
});
test('the opening night: more than €40, more than €120, and then nothing at all', () => {
  const told = []; const g = world({ who: 'B', tour: 2 }, { toast: (t) => told.push(t) }); const p = g.player; const m = POI.market; g.teleport(POI.theatre.x, POI.theatre.z); g.peds = []; g.story.start(TOUR[2]); go(g, DT); const skip = () => { for (let k = 0; k < 80 && (g.cutscene || (g.story.line && !g.show)); k++) go(g, 0.6, { skip: true }); };
  skip(); p.x = m.x; p.z = m.z; go(g, 0.5); skip(); assert.ok(g.kees, 'no Kees'); assert.ok(g.peds.some((o) => o.name === 'Rinus')); assert.match(g.objective, /€40/); const bow = () => { p.item = 0; go(g, 0.2); };
  line(g); bow(); go(g, 11); assert.match(g.objective, /€40/, 'one line is not enough'); assert.ok(told.some((t) => /again/i.test(t))); line(g); line(g); assert.match(g.objective, /walk away/i); bow(); skip(); assert.match(g.objective, /€120/);
  go(g, 11); line(g); line(g, true); go(g, 11); p.x = m.x; p.z = m.z; assert.match(g.objective, /€120/, 'a hat that is lost is not a round that is won'); go(g, 0.5); line(g); line(g); line(g); assert.match(g.objective, /€120/, 'three lines are not enough'); g.show.edge = false; line(g); assert.match(g.objective, /walk away/i); bow(); skip();
  assert.match(g.objective, /nothing/i); go(g, 11); line(g); skip(); assert.match(g.objective, /nothing/i, 'whoever speaks has to try again'); assert.equal(g.story.active, TOUR[2]); go(g, 0.5); go(g, 5, { my: 1, yaw: Math.PI, run: true }); skip(); go(g, 1); assert.equal(g.story.tour, 3); assert.equal(g.kees, null);
});
// Goes through what is said until he can move again.
const skipAll = (g) => { go(g, DT); for (let k = 0; k < 80 && (g.cutscene || g.story.line); k++) go(g, 0.6, { skip: true }); };
test('the karaoke van: too far behind and it is gone, stay near and it stops, and the loudspeaker is his again', () => {
  const why = []; const g = world({ who: 'B' }, { failed: (r) => why.push(r) }); const p = g.player; g.teleport(POI.theatre.x, POI.theatre.z); g.peds = []; g.story.start(TOUR[0]); go(g, DT); while (g.cutscene) go(g, 0.1, { skip: true }); const van = g.vehicles.find((v) => v.locked); assert.ok(van?.driver, 'no van'); assert.match(g.objective, /^Follow/); go(g, 5); assert.equal(g.story.active, TOUR[0]); p.x = 300; p.z = 310; go(g, 8); assert.equal(g.story.active, null, 'nobody waits for ever'); assert.equal(why.length, 1); assert.ok(!g.vehicles.some((v) => v.locked));
  g.retry(); skipAll(g); const on = g.vehicles.find((v) => v.locked && v.driver); const from = g.time; for (let k = 0; k < 7200 && /^Follow/.test(g.objective); k++) { p.x = on.x - on.cos * 3; p.z = on.z + on.sin * 3; p.vx = p.vz = 0; p.down = 0; go(g, DT); } const t = g.time - from; assert.ok(t > 10 && t < 100, `${t.toFixed(0)} s after the talking`); assert.ok(on.speed < 0.5); assert.ok(!g.city.nodes.some((n) => dist(n.x, n.z, on.x, on.z) < 12), 'stopped on a crossing');
  assert.equal(g.story.loud, false); for (let k = 0; k < 40 && g.waypoint && !g.story.loud; k++) { p.x = g.waypoint.x; p.z = g.waypoint.z; go(g, 0.1); } assert.equal(g.story.loud, true); const { x, z } = on; skipAll(g); go(g, 6); g.story.line = null; assert.ok(on.ai && dist(on.x, on.z, x, z) > 5, 'the van stays there');
  p.x = POI.market.x; p.z = POI.market.z; go(g, 0.5); for (let k = 0; k < 30 && g.story.line; k++) { g.story.line = null; go(g, 0.1); } line(g); assert.ok(g.show.speaker, 'performs without it'); g.story.abort('No.'); assert.equal(g.story.loud, false, 'it is only his when the chapter is done');
});
test('on tour the clock goes on while he performs, and at closing time it is over', () => {
  const why = []; const g = world({ who: 'B', tour: 1 }, { failed: (r) => why.push(r) }); const p = g.player; g.teleport(POI.theatre.x, POI.theatre.z); g.peds = []; g.story.start(TOUR[1]); skipAll(g); const van = g.vehicles.find((v) => v.gift && v.type === 'van'); assert.ok(van, 'no van'); const way = [POI.theatre, ...g.city.routePoints(POI.theatre.x, POI.theatre.z, van.x, van.z)]; assert.ok(way.slice(1).reduce((n, q, i) => n + dist(q.x, q.z, way[i].x, way[i].z), 0) < 200, 'too far to walk'); for (let i = 1; i < way.length; i++) assert.ok(g.city.lineOfSight(way[i - 1].x, way[i - 1].z, way[i].x, way[i].z), 'the way there goes through a house'); assert.equal(g.timer, null, 'not before he has the van'); for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = van.x + van.cos * van.hx * a + van.sin * van.hz * b; const z = van.z - van.sin * van.hx * a + van.cos * van.hz * b; assert.equal(g.city.surface(x, z), S.WALK, 'not on the pavement'); assert.ok(!g.world.query(x, z, 1, []).some((c) => circleVs(x, z, 0.1, c)), 'stands in something'); }
  Object.assign(p, { x: van.x, z: van.z, vehicle: van }); van.driver = p; go(g, 0.2); assert.ok(g.timer); g.leave(); p.vehicle = null; Object.assign(van, { x: POI.station.x + 12, z: POI.station.z }); Object.assign(p, { x: van.x, z: van.z, vehicle: van }); van.driver = p; van.vx = van.vz = 0; go(g, 0.3); g.leave(); p.x = POI.station.x; p.z = POI.station.z; go(g, 0.5); assert.match(g.objective, /€20/); const t = g.timer.t; go(g, 2); assert.ok(Math.abs(t - g.timer.t - 2) < 0.1, 'the clock stands still'); g.timer.t = 0.5; go(g, 1); assert.equal(why.length, 1); assert.equal(g.timer, null);
});
test('Kees on his stand is solid, for people and for cars, and nobody listens from inside him', () => {
  const g = world({ who: 'B' }); const m = POI.market; const p = g.player; g.teleport(m.x, m.z, 0); g.peds = []; g.kees = stand(g, m); const k = g.kees; assert.equal(g.city.surface(k.x, k.z), S.WALK); assert.ok(dist(k.x, k.z, m.x, m.z) > 1.5 && dist(k.x, k.z, m.x, m.z) < 4);
  p.x = k.x; p.z = k.z - 2; let least = 9; for (let i = 0; i < 90; i++) { go(g, DT, { my: 1, yaw: 0 }); least = Math.min(least, dist(p.x, p.z, k.x, k.z)); } assert.ok(least > 0.6, `${least.toFixed(2)} m`);
  p.x = m.x - 8; const van = g.addVehicle('hatch', k.x, k.z - 6, 0, 0); van.vz = 9; van.driver = g.makeDriver(van); let near = 9; for (let i = 0; i < 90; i++) { go(g, DT); near = Math.min(near, k.z - van.z); } assert.ok(near > van.hz, `${near.toFixed(2)} m`); g.vehicles = []; p.x = m.x; p.z = m.z; p.vx = p.vz = 0; g.story.active = TOUR[2]; audience(g.story, m, 14); line(g); assert.ok(g.show.crowd.length > 10); for (const o of g.show.crowd) assert.ok(dist(o.x, o.z, k.x, k.z) > 0.8);
});
test('his story gives nothing away about hers', () => { const tour = readFileSync(new URL('../src/sim/tour.js', import.meta.url), 'utf8'); assert.ok(!/\beels?\b|bottom of the river|limo|Van Weelde|harbour called/i.test(tour)); });
