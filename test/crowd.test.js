// What Barend's audience is good for: hiding from the Stadswacht. And what it looks and sounds like.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/sim/game.js';
import { covered, endShow, mood, perform, updateShow } from '../src/sim/show.js';
import { Person } from '../src/sim/people.js';
import { circleVs } from '../src/sim/collide.js';
import { S } from '../src/world/layout.js';
import { dress } from '../src/render/outfit.js';
import { Actor } from '../src/render/actor.js';
import { ARMS, HAND } from '../src/render/bones.js';
import { DUO } from '../src/sim/duo.js';
import { Audio } from '../src/audio/index.js';
import { DeafContext } from './deaf.js';
import { dist } from '../src/core/util.js';

const DT = 1 / 60; const NEVER = () => 0.999; const ALWAYS = () => 0;
function town(fx = {}) {
  const g = new Game({ fx: new Proxy(fx, { get: (o, k) => o[k] ?? (() => {}) }), save: { v: 1, chapter: 2, met: true, who: 'B', money: 100, ammo: { knaller: 3, pijl: 0 }, found: [], clock: 13 } });
  g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; g.trams = []; g.pedTick = 1e9; const { x, z } = square(g); Object.assign(g.player, { x, z, y: g.city.footHeight(x, z), yaw: 0, item: 4 }); return g;
}
let OPEN = null; // the most open square there is
function square(g) { if (OPEN) return OPEN; for (let x = -200; x < 260; x += 6) for (let z = -330; z < 330; z += 6) { let n = 0; for (let a = 0; a < 16; a++) for (const r of [4, 9, 15, 20]) { const [qx, qz] = [x + Math.sin(a * 0.393) * r, z + Math.cos(a * 0.393) * r]; if (g.city.surface(qx, qz) === S.PLAZA && !g.world.query(qx, qz, 1, []).some((c) => circleVs(qx, qz, 0.8, c))) n++; } if (n > (OPEN?.n ?? 0)) OPEN = { x, z, n }; } return OPEN; }
const go = (g, secs, inp = {}) => { for (let t = 0; t < secs - 1e-9; t += DT) g.step(DT, { mx: 0, my: 0, yaw: 0, ...inp }); };
// A show with n people who have all arrived.
function show(g, n) { const p = g.player; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * 2; const q = new Person(p.x + Math.sin(a) * 8, p.z + Math.cos(a) * 8); Object.assign(q, { y: p.y, state: 'idle', idle: 1e9 }); g.peds.push(q); } assert.ok(perform(g, NEVER)); g.story.line.t = 99; go(g, 4); assert.equal(g.show.crowd.filter((o) => o.there).length, n); return g.show; }
const officer = (g, away, side = 0) => { const o = new Person(g.player.x + side, g.player.z + away, 'officer'); o.y = g.player.y; g.peds.push(o); return o; };

test('five listeners hide him like an umbrella does, four do not, and the applause counts', () => {
  const four = town(); show(four, 4); assert.equal(covered(four), false); const g = town(); show(g, 5); assert.equal(covered(g), true); endShow(g, 'bow'); assert.equal(g.show.stage, 'clap'); assert.equal(covered(g), true); go(g, 10.5); assert.equal(covered(g), false);
  const h = town(); show(h, 6); h.player.x += 20; assert.equal(covered(h), false, 'twelve metres away they no longer do'); assert.equal(covered(town()), false);
});
test('behind the crowd they see him from 17 metres instead of 48, and forget him 1.6 times as fast', () => {
  const seen = (n, away) => { const g = town(); if (n) show(g, n); const o = officer(g, away); g.heat.set(4, g); g.peds = [...g.peds.filter((q) => q !== o), o]; g.heat.update(DT, g); return g.heat.seen; };
  assert.deepEqual([seen(0, 15), seen(0, 30), seen(0, 46), seen(0, 52)], [true, true, true, false]); assert.deepEqual([seen(6, 15), seen(6, 19), seen(6, 30)], [true, false, false]);
  const forget = (n) => { const g = town(); if (n) show(g, n); g.heat.set(2, g); g.heat.update(1, g); return g.heat.unseen; }; assert.ok(Math.abs(forget(6) / forget(0) - 1.6) < 0.01, `${forget(6)} against ${forget(0)}`);
});
test('with one or two stars an officer who comes close stops to listen, once, for six seconds, and sees and holds nobody', () => {
  for (const level of [1, 2]) {
    const g = town(); show(g, 6); g.show.saying = null; const o = officer(g, 11, 6); g.heat.set(level, g); go(g, 0.2); assert.ok(o.listening > 5, `${level}: ${o.listening}`); const { x, z } = o; g.heat.unseen = 0.1; go(g, 4); assert.ok(dist(o.x, o.z, x, z) < 0.6, 'stands still'); assert.equal(g.player.held, 0); assert.equal(g.heat.seen, false); assert.ok(g.heat.unseen > 3); assert.ok(Math.cos(Math.atan2(g.player.x - o.x, g.player.z - o.z) - o.yaw) > 0.9, 'looks at him');
    go(g, 2.4); assert.ok(!(o.listening > 0)); g.heat.set(level, g); go(g, 1); assert.ok(!(o.listening > 0), 'no second time'); assert.ok(dist(o.x, o.z, x, z) > 1, 'comes for him');
  }
});
test('from three stars on nobody in uniform has a sense of humour', () => {
  const g = town(); show(g, 6); const o = officer(g, 11, 6); g.heat.set(3, g); go(g, 0.5); assert.ok(!(o.listening > 0)); const h = town(); show(h, 6); const q = officer(h, 11, 6); h.heat.set(2, h); go(h, 0.5); assert.ok(q.listening > 0); h.heat.set(3, h); go(h, 0.1); assert.ok(!(q.listening > 0), 'and whoever was listening stops');
});
test('an officer does not stop for an empty street or an applause', () => { const g = town(); const o = officer(g, 9); g.heat.set(1, g); go(g, 0.3); assert.ok(!(o.listening > 0)); const h = town(); show(h, 6); endShow(h, 'bow'); const q = officer(h, 9, 4); h.heat.set(1, h); go(h, 0.3); assert.ok(!(q.listening > 0)); });
test('two bars show the hat and the mood while he performs, and at no other time', () => {
  const g = town(); assert.equal(mood(g), null); const s = show(g, 6); for (const o of s.crowd) o.there = true; g.story.line = null; updateShow(g, 0); let m = mood(g); assert.equal(m.hat, '€6'); assert.ok(m.v > 0.6, `${m.v}`); assert.equal(m.says, 'Charmed'); s.edge = true; m = mood(g); assert.equal(m.says, 'On edge'); assert.ok(m.v < 0.25, 'and turns red'); endShow(g, 'bow'); assert.equal(mood(g), null);
});
test('they clap with both hands in front of them, and shorter when a line went well', () => {
  for (let n = 0; n < 40; n++) {
    const look = new Person(0, 0).look; const him = dress(look, 'ped', null, {}); const hands = (clap) => { const a = new Actor(him.style, { build: him.build, room: him.room }); const p = { x: 0, y: 0, z: 0, yaw: 0, gait: 0, phase: 0, act: 0, down: 0, look }; const gaps = []; for (let t = 1; t < 4; t += DT) { a.update(p, { time: t, clap }); if (t > 2) { const l = HAND * 3; const r = (HAND + ARMS) * 3; gaps.push(Math.hypot(a.p[l] - a.p[r], a.p[l + 1] - a.p[r + 1], a.p[l + 2] - a.p[r + 2])); } } return gaps; };
    const g = hands(true); const still = hands(false); const moves = (a) => Math.max(...a) - Math.min(...a); assert.ok(Math.min(...g) < 0.16, `${Math.min(...g).toFixed(2)} m apart`); assert.ok(moves(g) > 0.1, 'they move'); assert.ok(moves(still) < 0.1, `without applause they move ${moves(still).toFixed(3)} m`); // some stand with their hands together anyway
  }
  const t = town(); const s = show(t, 5); assert.ok(!(s.glad > 0)); t.story.line = null; updateShow(t, 0); assert.ok(s.glad > 1); go(t, 2.5); assert.ok(!(s.glad > 0));
});

const kit = new Audio(); while (kit.prepare(1e9));
test('applause after a bow, muttering when they are on edge and booing when it was too much: each at its moment, and never afterwards', () => {
  const ctx = new DeafContext(); const audio = new Audio(kit.kit); audio.start(ctx); const g = town({ sound: (n, x, z, v) => audio.play(n, x === undefined ? null : { x, z }, v), say: () => {} }); const p = g.player; const view = { yaw: 0, rainNow: 0, cam: { position: { x: p.x, y: 2, z: p.z - 5 } } };
  const run = (secs, inp) => { for (let t = 0; t < secs - 1e-9; t += DT) { g.step(DT, { mx: 0, my: 0, yaw: 0, ...inp }); Object.assign(view.cam.position, { x: p.x, z: p.z - 5 }); audio.update(g, view, true, DT); ctx.tick(DT); } }; const heard = () => ['mutter', 'applause', 'boo'].filter((n) => ctx.loops().some((s) => s.name === n));
  run(0.5); assert.deepEqual(heard(), []); const s = show(g, 8); g.story.line = null; s.saying = null; run(0.6); assert.deepEqual(heard(), []); s.edge = true; run(0.6); assert.deepEqual(heard(), ['mutter']); s.edge = false; run(0.8); assert.deepEqual(heard(), []);
  endShow(g, 'bow'); run(1); assert.deepEqual(heard(), ['applause']); run(10.5); assert.deepEqual(heard(), []);
  for (const o of g.peds) Object.assign(o, { state: 'idle', idle: 1e9, bored: 0 }); perform(g, ALWAYS); g.story.line.t = 99; run(4); g.story.line = null; g.show.edge = true; g.show.dice = ALWAYS; run(0.7); assert.equal(g.show.stage, 'angry'); assert.deepEqual(heard(), ['boo']); run(11); assert.deepEqual(heard(), []);
});

test('with his loudspeaker back it stands beside him for as long as the show lasts, on free pavement and out of the way of the audience', () => {
  const none = town(); show(none, 5); assert.equal(none.show.speaker, null); const g = town(); g.story.tour = 1; const s = show(g, 8); const q = s.speaker; const away = dist(q.x, q.z, s.x, s.z); assert.ok(away > 0.8 && away < 1.7, `${away.toFixed(2)} m`);
  assert.ok((q.x - s.x) * Math.sin(s.yaw) + (q.z - s.z) * Math.cos(s.yaw) < 0.4, 'not in front of him'); for (const o of s.crowd) assert.ok(dist(o.x, o.z, q.x, q.z) > 1.2, 'nobody stands against it'); assert.ok(!g.world.query(q.x, q.z, 1, []).some((c) => circleVs(q.x, q.z, 0.3, c))); assert.ok(Math.cos(q.yaw - s.yaw) > 0.8, 'turned towards them');
});
test('the loudspeaker and Kees are only drawn while they are there, and his mouth moves when he talks', async () => {
  const pen = new Proxy({}, { get: () => () => {}, set: () => true }); globalThis.document ??= { createElement: () => ({ getContext: () => pen }) }; const THREE = await import('three'); const { Gig } = await import('../src/render/gig.js');
  const scene = new THREE.Scene(); const lit = []; const gig = new Gig(scene, { add: (...a) => lit.push(a) }); const shown = () => ['speaker', 'kees'].filter((k) => gig[k].visible); const g = town(); g.kees = null; gig.update(g, 0, 0); assert.deepEqual(shown(), []);
  g.show = { speaker: { x: 3, y: 0.1, z: 4, yaw: 1 } }; gig.update(g, 0, 0); assert.deepEqual(shown(), ['speaker']); assert.deepEqual(gig.speaker.position.toArray(), [3, 0.1, 4]); g.show = null; g.kees = { x: 5, y: 0.1, z: 6, yaw: 0 }; gig.update(g, 1, 0); assert.deepEqual(shown(), ['kees']); assert.ok(lit.length, 'the screen gives light');
  const faces = (talks) => new Set(Array.from({ length: 60 }, (_, i) => { gig.update(g, 1 + i / 30, talks ? 0.5 + 0.5 * Math.sin(i) : 0); return gig.face.offset.x; })); assert.equal(faces(false).size, 1); assert.ok(faces(true).size > 2);
  const box = new THREE.Box3().setFromObject(gig.kees); assert.ok(box.max.y > 1.8 && box.max.y < 2.3 && box.min.y > 0.05, `${box.min.y} to ${box.max.y}`);
});
