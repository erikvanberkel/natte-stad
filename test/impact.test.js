// What a collision sounds like.
import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { MADE, impact, stuffOf } from '../src/audio/impact.js';
import { Audio } from '../src/audio/index.js';
import { SOUNDS } from '../src/audio/samples.js';
import { makeRng } from '../src/core/util.js';
import { FURNITURE } from '../src/render/furniture.js';
import { SKIN } from '../src/render/bark.js';
import { dress } from '../src/render/dressing.js';
import { LOOK, Yard, pales } from '../src/render/gardens.js';
import { ODDMENTS } from '../src/render/oddments.js';
import { Room, shops } from '../src/render/places.js';
import { PropsView } from '../src/render/props.js';
import { trafficSigns } from '../src/render/trafficsigns.js';
import { tramway } from '../src/render/tramway.js';
import { StaticWorld } from '../src/sim/collide.js';
import { Game } from '../src/sim/game.js';
import { SPECS } from '../src/sim/vehicle.js';
import { buildCity } from '../src/world/layout.js';
import { DeafContext } from './deaf.js';
import { bright, rms } from './listen.js';
import { straight, walls } from './places.js';

const RATE = 32000; const DT = 1 / 60; const city = buildCity(); const idle = () => ({ mx: 0, my: 0, yaw: 0, jump: false, run: false, enter: false, use: false, attack: false, aim: false, brolly: false });
const car = (type = 'sedan') => ({ spec: SPECS[type], mass: SPECS[type].mass }); const names = (hit) => impact(hit).map(([n]) => n); const wall = { kind: 'building', poly: [] };
const strength = (list) => Math.sqrt(list.reduce((s, [n, vol]) => s + (vol * SOUNDS[n].vol) ** 2, 0)); const takes = (n, k = SOUNDS[n].n) => Array.from({ length: k }, (_, i) => SOUNDS[n].make(RATE, makeRng(i + 1)));

// A blow is over in a moment: how bright it is, is measured with that moment in the middle.
const light = (x) => { const y = new Float32Array(8192); y.set(x.subarray(0, 5192), 3000); return bright(y, RATE); };
// As the game plays it: all recordings of one collision together.
const desk = (() => { const s = readFileSync(new URL('../src/audio/index.js', import.meta.url), 'utf8'); const i = s.indexOf('const DESK = {'); return Object.fromEntries([...s.slice(i, s.indexOf('};', i)).matchAll(/(\w+): ([\d.]+)/g)].map((m) => [m[1], +m[2]])); })();
const mix = (list, k = 1) => { const all = new Float32Array(RATE * 2); for (const [n, vol, rate] of list) { const x = SOUNDS[n].make(RATE, makeRng(k)); for (let i = 0; i * rate < x.length - 1 && i < all.length; i++) all[i] += x[Math.floor(i * rate)] * vol * desk[n]; } return all; };

test('everything in town that can be hit is made of something', () => {
  const known = new Set(Object.values(MADE).flat()); const missing = new Set();
  for (const c of city.colliders) if (c.kind && !known.has(c.kind)) missing.add(c.kind); for (const k of [...Object.keys(FURNITURE), ...Object.keys(ODDMENTS)]) if (!known.has(k)) missing.add(k);
  assert.deepEqual([...missing], []); assert.equal([...known].length, Object.values(MADE).flat().length, 'one material each');
  for (const [stuff, kind] of [['stone', 'building'], ['wood', 'tree'], ['mesh', 'fence'], ['hollow', 'container'], ['steel', 'rail']]) assert.equal(stuffOf({ kind }), stuff);
  assert.equal(stuffOf({ r: 0.8, x: 0, z: 0 }), 'steel', 'a bare post'); assert.equal(stuffOf({ kind: 'thing', of: { kind: 'cone' } }), 'plastic'); assert.equal(stuffOf({ kind: 'thing', stuff: 'hedge', of: {} }), 'hedge'); assert.equal(stuffOf({ kind: 'thing', of: {} }), 'stone');
});
test('and so is everything a car can knock over', () => {
  const known = new Set(Object.values(MADE).flat()); const met = new Set(); const put = (kind, x, y, z, yaw, { loose = true, ...o } = {}) => { if (loose) met.add(kind); return { kind, x, y, z, yaw, loose, parts: [], ...o }; }; const room = new Room(city.lamps, city.trees, city.props, city.signals); const trade = shops(city);
  tramway(city, put, () => {}, [], room); trafficSigns(city, put, () => {}, room); dress(city, put, () => {}, room, trade); assert.ok(met.size > 15, `${[...met]}`); assert.deepEqual([...met].filter((k) => !known.has(k)), []);
});
test('what is hit can be heard', () => {
  for (const [kind, sound] of [['building', 'stone'], ['tree', 'wood'], ['fence', 'mesh'], ['container', 'hollow'], ['rail', 'steel']]) for (const power of [3, 9, 18]) assert.ok(names({ v: car(), c: { kind }, power }).includes(sound), `${kind} at ${power}`);
  assert.ok(names({ v: car(), o: { tram: {}, spec: { l: 10, w: 2.5 }, mass: 60000 }, power: 9 }).includes('hollow'), 'a tram'); assert.ok(names({ v: car(), o: car('fiets'), power: 9 }).includes('bike')); assert.ok(names({ v: car('fiets'), o: car(), power: 9 }).includes('bike'));
  for (const v of [car(), car('fiets'), { tram: {}, spec: { l: 10, w: 2.5 }, mass: 60000 }]) assert.ok(names({ v, who: {}, power: 8 }).includes('bonnet'), 'somebody hit by whatever it is'); assert.ok(names({ v: car(), c: { kind: 'tree' }, power: 9 }).includes('hedge'), 'the leaves of a tree'); const band = city.landmarks.find((l) => l.kind === 'muziektent'); const posts = city.colliders.filter((c) => c.r && Math.abs(Math.hypot(c.x - band.x, c.z - band.z) - 4.2) < 0.01); assert.equal(posts.length, 8); for (const c of posts) assert.deepEqual(names({ v: car('fiets'), c, power: 9 }), ['bike', 'steel'], 'the bandstand stands on iron columns'); for (const n of ['stone', 'hollow', 'bike', 'bonnet']) assert.ok(!names({ v: car(), o: car(), power: 9 }).includes(n), `two cars, and ${n}`);
});
test('from a tap to a wreck it gets louder all the time, without a jump', () => {
  for (const hit of [{ v: car(), c: wall }, { v: car('truck'), c: wall }, { v: car(), o: car() }, { v: car('fiets'), c: wall }, { v: car(), who: {} }]) {
    let was = 0; for (let power = 1.2; power < 30; power += 0.2) { const now = strength(impact({ ...hit, power })); assert.ok(now >= was * 0.995, `quieter at ${power.toFixed(1)}: ${now.toFixed(3)} after ${was.toFixed(3)}`); if (was) assert.ok(now < was * 1.35, `a jump at ${power.toFixed(1)}`); was = now; }
  }
  const at = (power) => strength(impact({ v: car(), c: wall, power })); assert.ok(at(20) > 6 * at(2), 'a wreck is far louder than a tap');
});
test('glass and loose parts only come when it is hard', () => {
  for (const power of [2, 4.4, 7.5]) for (const n of ['glass', 'bits', 'crash']) if (n !== 'crash' || power < 4.5) assert.ok(!names({ v: car(), c: wall, power }).includes(n), `${n} at ${power}`);
  for (const n of ['glass', 'bits', 'crash']) assert.ok(names({ v: car(), c: wall, power: 18 }).includes(n), n);
});
test('the heavier, the deeper; and a bicycle does not crunch', () => {
  const speed = (type) => impact({ v: car(type), c: wall, power: 15 }).find(([n]) => n === 'crash')[2]; const all = ['hatch', 'sedan', 'suv', 'truck', 'spuit'].map(speed); for (let i = 1; i < all.length; i++) assert.ok(all[i] < all[i - 1], `${all}`); assert.ok(all[0] < 1.2 && all.at(-1) > 0.7, 'but still a crash');
  for (const type of ['fiets', 'bakfiets']) for (const power of [3, 10, 20]) for (const n of ['crash', 'dent', 'glass', 'tap']) assert.ok(!names({ v: car(type), c: wall, power }).includes(n), `${n} on a ${type}`);
});
test('what gets knocked over sounds, and the car hardly', () => {
  const list = impact({ v: car(), c: { kind: 'thing', of: { kind: 'bin', loose: true } }, power: 14 }); assert.ok(list.some(([n]) => n === 'hollow')); assert.ok(!list.some(([n]) => n === 'crash' || n === 'glass')); assert.ok(names({ v: car(), c: { of: { kind: 'shelter', loose: true, tall: true } }, power: 9 }).includes('glass'), 'a shelter has windows');
  assert.deepEqual(names({ c: { of: { kind: 'cone', loose: true } }, power: 3 }), ['plastic'], 'when it comes down there is no car');
});
test('every recording that is asked for exists, at a strength and speed that make sense', () => {
  for (const v of [null, ...Object.keys(SPECS).map(car)]) for (const what of [{}, ...Object.values(MADE).flat().map((kind) => ({ c: { kind } })), { o: car() }, { o: car('fiets') }, { who: {} }]) for (const power of [0, 1.2, 6, 14, 60]) for (const [n, vol, rate] of impact({ v, ...what, power })) { assert.ok(SOUNDS[n], n); assert.ok(vol > 0 && vol <= 1.3 && rate > 0.6 && rate < 2.2, `${n} ${vol} ${rate}`); }
});

test('materials differ to the ear: how bright, and for how long', () => {
  const long = (n) => { const x = takes(n, 1)[0]; const w = 320; const e = []; for (let i = 0; i + w <= x.length; i += w) e.push(rms(x.subarray(i, i + w))); const top = Math.max(...e); return (e.findLastIndex((v) => v > top * 0.1) * w) / RATE; };
  const shine = Object.fromEntries(['stone', 'wood', 'mesh', 'hollow', 'steel', 'glass', 'bonnet', 'crash'].map((n) => [n, takes(n).reduce((s, x) => s + light(x), 0) / SOUNDS[n].n]));
  for (const [a, b] of [['glass', 'mesh'], ['mesh', 'steel'], ['steel', 'hollow'], ['stone', 'hollow'], ['crash', 'bonnet'], ['mesh', 'wood']]) assert.ok(shine[a] > shine[b] * 1.15, `${a} ${shine[a].toFixed(0)}, ${b} ${shine[b].toFixed(0)}`);
  assert.ok(long('hollow') > 2 * long('wood'), `hollow ${long('hollow')}, wood ${long('wood')}`); assert.ok(long('mesh') > 0.3); assert.ok(long('tap') < 0.12); assert.ok(long('bonnet') < 0.3);
});
test('the parts of a crash do not pile up into one distorted bang', () => { // up to here the compressor and the soft top of the mixer deal with it; measured in a browser
  for (const hit of [{ v: car(), c: wall }, { v: car(), c: { kind: 'container' } }, { v: car('spuit'), c: wall }, { v: car(), o: car() }, { v: car(), o: { tram: {}, spec: { l: 10 }, mass: 60000 } }, { v: car(), who: {} }]) for (const power of [8, 14, 25]) for (const k of [1, 2, 3]) { const top = mix(impact({ ...hit, power }), k).reduce((m, v) => Math.max(m, Math.abs(v)), 0); assert.ok(top < 2.8, `${Object.keys(hit)} at ${power}: ${top.toFixed(2)}`); }
});
test('metal crumples: no single note stands out for long, as it would in a bell', () => {
  for (const n of ['dent', 'crash']) for (const x of takes(n)) { const w = Math.round(RATE * 0.025); const e = []; for (let i = 0; i + w <= x.length; i += w) e.push(rms(x.subarray(i, i + w))); const top = Math.max(...e); assert.ok(e.indexOf(top) < 5, `${n}: loudest at the start`); assert.ok(e[Math.round(0.3 / 0.025)] === undefined || e[Math.round(0.3 / 0.025)] < top * 0.35, `${n} goes on ringing`); }
});
test('new recordings come in several takes and cost no time worth mentioning', () => {
  const start = performance.now(); for (const n of ['tap', 'dent', 'crash', 'glass', 'bits', 'stone', 'wood', 'hedge', 'mesh', 'hollow', 'steel', 'plastic', 'bike', 'bonnet']) { const all = takes(n); assert.ok(all.length >= 3, n); const [a, b] = all; let d = 0; const m = Math.min(a.length, b.length); for (let i = 0; i < m; i++) d += (a[i] - b[i]) ** 2; assert.ok(Math.sqrt(d / m) > 0.3 * rms(a), `${n}: the takes are the same`); }
  assert.ok(performance.now() - start < 1500, `${(performance.now() - start).toFixed(0)} ms`);
});

// ---- in the game
const quiet = new Proxy({}, { get: () => () => {} });
function crash(set, secs = 1) {
  const hits = []; const g = new Game({ fx: new Proxy({}, { get: (_, k) => (k === 'bang' ? (h) => hits.push(h) : () => {}) }) }); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; g.police.update = () => {}; g.vehicles = []; g.peds = []; g.trams = []; g.player.safe = 1e9; set(g);
  for (let t = 0; t < secs; t += DT) g.step(DT, idle()); return hits;
}
const first = (hits) => { assert.ok(hits.length, 'nothing was hit'); return impact(hits.reduce((a, b) => (b.power > a.power ? b : a))).map(([n]) => n); }; const away = (g) => { const p = walls(g.city, 14)[0]; const me = p.at(-3, 4); g.teleport(me.x, me.z); return p; };
const onto = (kind) => (g) => { const p = straight(g.city, 110, 5); const me = p.at(10, 5); g.teleport(me.x, me.z); g.world = new StaticWorld([{ x: p.x + p.s * 14, z: p.z + p.c * 14, r: 0.5, top: 6, kind }]); const v = g.addVehicle('sedan', p.x, p.z, p.yaw); v.keep = true; p.go(v, 13); };
test('the game says what was hit', () => {
  assert.ok(first(crash((g) => { const p = away(g); const v = p.go(g.addVehicle('sedan', p.x, p.z, p.yaw), 15); v.keep = true; })).includes('stone'), 'a house front');
  assert.ok(first(crash(onto('tree'), 1.5)).includes('wood')); assert.ok(first(crash(onto('fence'), 1.5)).includes('mesh'));
  const met = (type) => first(crash((g) => { const p = straight(g.city, 110, 5); const me = p.at(10, 6); g.teleport(me.x, me.z); const v = g.addVehicle('sedan', p.x, p.z, p.yaw); const q = p.at(14, 0); const o = g.addVehicle(type, q.x, q.z, p.yaw + Math.PI / 2); v.keep = o.keep = true; p.go(v, 13); }, 1.5));
  assert.ok(met('hatch').includes('dent')); assert.ok(met('fiets').includes('bike'));
  const body = crash((g) => { const p = straight(g.city, 110, 5); g.teleport(p.at(12, 0).x, p.at(12, 0).z); g.player.safe = 0; const v = g.addVehicle('sedan', p.x, p.z, p.yaw); v.keep = true; p.go(v, 11); }, 1.5); assert.ok(body.some((h) => h.who) && first(body).includes('bonnet'), 'somebody in the way');
  const mast = crash((g) => { const p = straight(g.city, 110, 5); g.teleport(p.at(10, 0).x, p.at(10, 0).z); const v = g.addVehicle('sedan', p.x, p.z, p.yaw); v.keep = true; g.board(v); const q = p.at(12, 0); g.targets = [{ x: q.x, z: q.z, h: 12, hp: 100 }]; p.go(v, 18); }, 1.5); assert.ok(first(mast).includes('crash') && first(mast).includes('steel'), 'through a mast');
});
test('something that stays pressed against a wall keeps quiet, and a harder knock does not', () => {
  const ctx = new DeafContext(); const a = new Audio(); while (a.prepare(1000)); a.start(ctx); const g = new Game({ fx: quiet }); g.story.intro = false; const view = { yaw: 0, rainNow: 0, cam: { position: { x: g.player.x, y: 2, z: g.player.z } } }; const count = () => [...ctx.sources].filter((s) => s.name in SOUNDS).length; a.update(g, view, true, DT); const v = car(); const at = { x: g.player.x + 2, y: 0, z: g.player.z };
  const bang = (power, more = {}) => { const n = count(); a.bang({ v, c: wall, power, ...at, ...more }); return count() - n; }; assert.ok(bang(10) >= 3); let heard = 0; for (let i = 0; i < 20; i++) { ctx.tick(DT); heard += bang(1.5 + (i % 3)); } assert.equal(heard, 0, 'it rattles'); assert.ok(bang(16) >= 1, 'the harder one');
  ctx.tick(2); assert.ok(bang(3) >= 1, 'later on it sounds again'); ctx.tick(0.06); assert.ok(bang(3, { v: car() }) >= 1, 'somebody else has their own crash'); ctx.tick(0.06); assert.ok(bang(6, { o: car(), c: null }) >= 1, 'pushed into the next car'); ctx.tick(0.06); assert.ok(bang(6, { c: { of: { kind: 'chair', loose: true } } }) >= 1, 'a row of chairs');
  ctx.tick(2); bang(16); ctx.tick(0.06); assert.ok(bang(6, { o: car(), c: null }) >= 1, 'the next car, right after a hard knock');
});
// The mixer alone, with nobody else about. hit(...) tells what is heard.
function alone() {
  const ctx = new DeafContext(); const a = new Audio(); while (a.prepare(1000)); a.start(ctx); const g = new Game({ fx: quiet }); g.story.intro = false; a.update(g, { yaw: 0, rainNow: 0, cam: { position: { x: g.player.x, y: 2, z: g.player.z } } }, true, DT); let list = []; const once = a.once; a.once = function (...q) { const s = once.apply(this, q); list.push(s); return s; };
  return { ctx, wait: (t) => ctx.tick(t), hit(what, off = 2) { list = []; a.bang({ x: g.player.x + off, y: 0, z: g.player.z, ...what }); return list.map((s) => s.name); } };
}
test('one collision does not swallow the next one, with something else', () => {
  const { wait, hit } = alone(); const tree = () => ({ kind: 'tree', r: 0.3 });
  for (const [one, two, gap, sound] of [[{ o: car('fiets'), power: 17 }, { c: wall, power: 8 }, 0.2, 'stone'], [{ who: {}, power: 15 }, { c: wall, power: 9 }, 0.15, 'stone'], [{ o: car(), power: 14 }, { c: wall, power: 6 }, 0.25, 'stone'], [{ c: tree(), power: 12 }, { c: tree(), power: 5 }, 0.25, 'wood'], [{ o: car('fiets'), power: 24 }, { o: car('van'), power: 8 }, 0.2, 'dent']]) {
    wait(3); const v = car(); assert.ok(hit({ v, ...one }).length); wait(gap); assert.ok(hit({ v, ...two }).includes(sound), `${sound} after ${Object.keys(one)[0]}`);
  }
  wait(3); const v = car(); hit({ v, c: wall, power: 12 }); wait(0.1); assert.deepEqual(hit({ v, c: { kind: 'building', poly: [] }, power: 2 }), [], 'but a scratch on the next house is lost in the crash');
  wait(3); const chair = { kind: 'chair', loose: true }; hit({ v, c: { of: chair }, power: 28 }); wait(0.05); assert.ok(hit({ c: { of: chair }, power: 3.5 }).length, 'what comes down is heard, however hard it was hit');
});
test('a light touch or a crash further on does not take the parts out of a hard blow', () => {
  const { wait, hit } = alone(); const v = car(); hit({ v, c: wall, power: 6 }); wait(DT); const all = hit({ v, c: wall, power: 14 }); for (const n of ['crash', 'glass', 'bits']) assert.ok(all.includes(n), `${n} right after a touch`);
  wait(3); hit({ v: car(), o: car(), power: 14 }, 45); wait(DT * 2); const own = hit({ v, c: wall, power: 14 }); for (const n of ['crash', 'glass', 'bits', 'stone']) assert.ok(own.includes(n), `${n} after a crash down the street`);
  wait(3); hit({ v: car(), c: wall, power: 14 }); wait(DT); assert.ok(!hit({ v: car(), c: wall, power: 14 }).includes('crash'), 'the same twice at once is one');
});
test('a car that goes through a terrace hits every chair', () => {
  const { wait, hit } = alone(); const v = car(); let n = 0; for (let i = 0; i < 6; i++) { if (hit({ v, c: { of: { kind: 'chair', loose: true } }, power: 8 - i * 0.6 }).length) n++; wait(0.08); } assert.equal(n, 6);
});
test('a steady push is heard once', () => {
  for (const power of [1.3, 3, 9]) { const { wait, hit } = alone(); const v = car(); const o = car(); let n = 0; for (let i = 0; i < 90; i++) { if (hit(i % 2 ? { v, o, power } : { v: o, o: v, power: power * 0.95 }).length) n++; wait(DT); } assert.equal(n, 1, `${n} times at ${power}`); wait(1); assert.ok(hit({ v, o, power }).length, 'and again after a pause'); }
});
test('a collision sounds from where it is, and a heavy car deeper', () => {
  const ctx = new DeafContext(); const a = new Audio(); while (a.prepare(1000)); a.start(ctx); const g = new Game({ fx: quiet }); g.story.intro = false; a.update(g, { yaw: 0, rainNow: 0, cam: { position: { x: g.player.x, y: 2, z: g.player.z } } }, true, DT); const list = []; const once = a.once; a.once = function (b, gain, h, out, at, rate) { const s = once.apply(this, arguments); list.push({ s, gain, rate }); return s; };
  const crash = (type, off) => { ctx.tick(2); list.length = 0; let gain = 0; let rate = 0; for (let k = 0; k < 12; k++) { ctx.tick(2); list.length = 0; a.bang({ v: car(type), c: wall, power: 15, x: g.player.x + off, y: 0, z: g.player.z }); const q = list.find((e) => e.s.name === 'crash'); if (q) { gain += q.gain; rate += q.rate / 12; } } return { gain, rate }; };
  const [near, far, heavy] = [crash('sedan', 2), crash('sedan', 70), crash('spuit', 2)]; assert.ok(near.gain > far.gain * 2, `${near.gain} near, ${far.gain} far`); assert.ok(heavy.rate < near.rate * 0.9, `${heavy.rate} against ${near.rate}`);
});

// ---- in the street, as far as that can be done without a graphics card
test('what is knocked over sounds when it is hit and once more when it lands', () => {
  for (const [kind, tall] of [['bin', false], ['mast', true]]) {
    const said = []; const o = { kind, tall, loose: true, x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0, parts: [], set: { box: { min: { x: -0.2, z: -0.2 }, max: { x: 0.2, z: 0.2 } } } }; const v = { ...car(), x: 0, y: 0, z: -1, vx: 0, vz: 10, speed: 10, sin: 0, cos: 1, hx: 0.9, hz: 2.2 };
    const street = { grid: new Map([['0,0', [{ o, x: 0, z: 0 }]]]), flying: [], signals: [], city: { footHeight: () => 0 }, wires: { userData: { drop() {} } }, stock: { state() {}, place() {}, lowest: () => 0 } }; const none = { query: () => [] };
    for (let i = 0; i < 300; i++) PropsView.prototype.update.call(street, { vehicles: [v], player: {}, world: none, clutter: none, time: 0 }, DT, { bang: (h) => said.push(h), burst() {}, shake() {} });
    assert.equal(said.length, 2, `${kind}: ${said.length} times`); assert.equal(said[0].v, v); assert.ok(!said[1].v, 'by itself'); for (const h of said) { assert.equal(h.c.of, o); assert.ok(h.power > 1 && [h.x, h.y, h.z].every(Number.isFinite)); assert.ok(names(h).length); }
  }
});
test('a mast that is blown up falls with a clang', () => {
  const said = []; const g = new Game({ fx: new Proxy({}, { get: (_, k) => (k === 'bang' ? (h) => said.push(h) : () => {}) }) }); g.breakTarget({ x: 3, z: 4, h: 12, hp: 5 }); assert.equal(said.length, 1); assert.deepEqual(names(said[0]), ['steel']); assert.equal(said[0].x, 3);
});
test('a hedge is leaves, a fence of boards is wood and a garden wall is stone', () => {
  const yard = new Yard({ map: null }); const line = [[0, 0], [6, 0]]; const look = { ...Object.values(LOOK)[0] }; const made = (build) => { yard.solid.length = 0; build(); assert.ok(yard.solid.length && yard.solid.every((b) => b.top > 0), 'something to bump into'); return [...new Set(yard.solid.map(stuffOf))]; };
  assert.deepEqual(made(() => yard.clipped(line, 0.5, 0, 1, look)), ['hedge']); for (const [skin, stuff] of [['BOARDS', 'wood'], ['BRICK', 'stone']]) assert.deepEqual(made(() => yard.band(line, 0.2, 0, 1, { ...look, skin: SKIN[skin] })), [stuff], skin);
  for (const [iron, stuff] of [[true, 'steel'], [false, 'wood']]) assert.deepEqual(made(() => pales({ yard }, [0, 0], [6, 0], 1, look, iron)), [stuff], 'palings');
});
