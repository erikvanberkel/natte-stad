// The police: that you can lose them, and what they know and hold against you.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, POI } from '../src/sim/game.js';
import { CHAPTERS } from '../src/sim/missions.js';
import { DT, fleer } from './flee.js';
import { straight } from './places.js';

const idle = () => ({ mx: 0, my: 0, yaw: 0 }); const quiet = new Proxy({}, { get: () => () => {} });
// The same luck every time.
function luck(t, seed) { let a = seed * 7919 + 13; t.mock.method(Math, 'random', () => { a = (a + 0x6D2B79F5) | 0; let q = Math.imul(a ^ (a >>> 15), 1 | a); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }); }
// A street with only you on it, at the wheel of a van.
function alone(type = 'van') { const g = new Game({ fx: quiet }); g.story.intro = false; g.story.chapter = 99; g.population.update = () => {}; const p = straight(g.city, 150, 4); g.teleport(p.x, p.z); g.vehicles = []; g.peds = []; g.trams = []; const v = g.addVehicle(type, p.x, p.z, p.yaw); v.keep = true; g.board(v); return { g, p, v }; }

// The first chase of the story, in the van with the grease, from the second drum on, with a patrol car that sees it from the start. Nobody helps: an arrest, a wreck, a swim or spilt grease is the end of it.
function chase(t, seed) {
  luck(t, seed); let end = null; const g = new Game({ fx: new Proxy({}, { get: (_, k) => (k === 'failed' ? () => { end ??= 'failed'; } : () => {}) }), save: { chapter: 1, money: 0, ammo: { knaller: 0, pijl: 0 }, found: [], clock: 18 } }); g.arrested = () => { end ??= 'arrested'; };
  g.teleport(POI.snackbar.x + 1, POI.snackbar.z); g.story.start(CHAPTERS[1]); for (let i = 0; i < 1200 && (i < 5 || g.cutscene); i++) g.step(DT, { ...idle(), skip: true });
  const v = g.vehicles.find((c) => c.gift && c.type === 'van'); g.board(v);
  for (const at of [POI.workshop, POI.station]) { Object.assign(v, { x: at.x, z: at.z, vx: 0, vz: 0 }); const was = g.objective; for (let i = 0; i < 400 && (i < 60 || g.objective === was); i++) g.step(DT, idle()); }
  assert.ok(g.heat.level > 0, 'the police do not come');
  const { hidden } = g.population; g.population.hidden = (x, z) => { const d = Math.hypot(x - v.x, z - v.z); return d > 45 && d < 75 && g.city.lineOfSight(x, z, v.x, v.z); }; for (let i = 0; i < 4000 && !g.police.spawnUnit('wacht'); i++); g.population.hidden = hidden;
  const flee = fleer(g); let secs = 0; for (; secs < 240 && !end && g.heat.level > 0; secs += DT) { const inp = idle(); flee(inp); g.step(DT, inp); if (v.sunk || !v.alive) end ??= 'wreck'; } return end ?? (g.heat.level ? 'still chased' : 'away');
}

test('you can shake off the police in the first job for Rinus', (t) => {
  const ends = Array.from({ length: 16 }, (_, i) => chase(t, i + 1)); const away = ends.filter((e) => e === 'away').length; console.log(`  got away ${away} times out of ${ends.length}: ${ends.join(', ')}`); assert.ok(away >= 9, `only ${away} of ${ends.length} get away`);
});

test('after a crime one car always comes to have a look, but who has lost you does not know where to send more, or a roadblock', () => {
  const { g, p, v } = alone('sport'); const come = (unseen, last = p.at(-400)) => { let n = 0; for (let i = 0; i < 60 * 30; i++) { p.go(v, 20); g.heat.points = 3; g.heat.unseen = unseen; g.heat.last = last; g.time += DT; g.police.update(DT); n += g.vehicles.filter((c) => c !== v).length; g.vehicles = [v]; g.peds = []; } return n; };
  assert.equal(come(5), 0, 'they come to where nobody saw you'); assert.ok(come(5, p) > 0, 'nobody comes to have a look'); assert.ok(come(0) > 5, 'nobody comes while they see you');
});

test('a police car that rams you is not your fault, but ramming one is', () => {
  const ram = (mine) => { const { g, p, v } = alone(); const q = p.at(22); const c = g.addVehicle('wacht', q.x, q.z, p.yaw + (mine ? 0 : Math.PI)); c.driver = g.makeDriver(c); g.police.update = () => {}; g.heat.set(1.5, g); (mine ? p.go(v, 14) : Object.assign(c, { vx: -p.go(v, 0).sin * 14, vz: -v.cos * 14 })); const at = c.hp + v.hp; for (let i = 0; i < 150; i++) g.step(DT, idle()); assert.ok(c.hp + v.hp < at, 'no crash'); return g.heat.points; };
  assert.equal(ram(false), 1.5, 'wanted for being rammed'); assert.ok(ram(true) > 1.5, 'nobody minds');
});

test('with one or two stars a van is faster than those who are after it', () => {
  for (const stars of [1, 2]) { const { g, p, v } = alone(); g.police.spawnUnit = () => null; const q = p.at(-30); const c = g.addVehicle('wacht', q.x, q.z, p.yaw); c.driver = g.makeDriver(c); let most = 0; p.go(v, 25); for (let i = 0; i < 60 * 4; i++) { g.heat.set(stars, g); g.step(DT, { ...idle(), my: 0.4 }); most = Math.max(most, c.speed); } assert.ok(most > 8 && most < 21, `with ${stars} they do ${(most * 3.6).toFixed(0)} km/h`); }
});
