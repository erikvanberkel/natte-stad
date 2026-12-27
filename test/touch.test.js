// Playing with fingers: what they do to the controls, and what comes of it in the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RIM, Touch, modeOf, pads } from '../src/touch.js';
import { Game } from '../src/sim/game.js';
import { straight } from './places.js';

const DT = 1 / 60; const quiet = new Proxy({}, { get: () => () => {} });
const game = () => { const g = new Game({ fx: quiet, save: null }); g.story.intro = false; g.markers = []; return g; };
// The stick, pushed this far (1: to the rim) to the right and up.
const push = (t, x, y, id = 1) => { t.down(id, 100, 300, 'stick'); t.move(id, 100 + x * RIM, 300 - y * RIM); };
const near = (a, b, d = 0.02) => assert.ok(Math.abs(a - b) <= d, `${a} is not ${b}`);
// Plays on for so many seconds; each(t) moves the fingers.
function play(g, t, secs, { yaw = 0, each } = {}) {
  for (let s = 0; s < secs; s += DT) { each?.(s); g.cutscene = null; t.aims = pads(g).hit === 'aim'; g.step(DT, { ...t.read(modeOf(g.player)), yaw: typeof yaw === 'function' ? yaw() : yaw }); }
}

test('the stick starts where the thumb lands and gives nothing until it moves', () => {
  const t = new Touch(); t.down(1, 80, 280, 'stick'); const i = t.read('foot'); assert.deepEqual([i.mx, i.my, i.run], [0, 0, false]);
  t.move(1, 80 + 3, 280); near(t.read('foot').mx, 0, 1e-9); // a trembling thumb
});
test('on foot the stick walks a little, walks, and runs at the rim', () => {
  const t = new Touch(); push(t, 0, 0.4); const slow = t.read('foot'); assert.ok(slow.my > 0.1 && slow.my < 0.7 && !slow.run); assert.equal(slow.mx, 0);
  t.move(1, 100, 300 - 0.8 * RIM); const walk = t.read('foot'); near(walk.my, 1); assert.equal(walk.run, false);
  t.move(1, 100, 300 - RIM); assert.equal(t.read('foot').run, true);
  t.move(1, 100, 300 - 0.9 * RIM); assert.equal(t.read('foot').run, true, 'a thumb that slips back a little keeps running');
  t.move(1, 100, 300 - 0.7 * RIM); assert.equal(t.read('foot').run, false);
  t.move(1, 100 - RIM, 300); near(t.read('foot').mx, -1); near(t.read('foot').my, 0);
});
test('a thumb that goes far past the rim takes the stick along, so that turning back works at once', () => {
  const t = new Touch(); push(t, 0, 4); near(t.read('foot').my, 1); const y = 300 - 4 * RIM; t.move(1, 100, y + 1.35 * RIM + 0.9 * RIM); assert.ok(t.read('foot').my < -0.9);
});
test('in a car the stick only steers', () => {
  const t = new Touch(); push(t, 0.5, 1); const i = t.read('car'); assert.ok(i.mx > 0.3 && i.mx < 0.6); assert.equal(i.my, 0); assert.equal(i.run, false);
  t.move(1, 100 - 1.2 * RIM, 300); near(t.read('car').mx, -1);
});
test('gas, brake, handbrake and steering work together, and let go one by one', () => {
  const t = new Touch(); push(t, 1, 0); t.down(2, 700, 300, 'gas'); t.down(3, 640, 300, 'hand'); let i = t.read('car'); near(i.mx, 1); assert.equal(i.my, 1); assert.equal(i.hand, true);
  t.up(3); i = t.read('car'); assert.equal(i.hand, false); assert.equal(i.my, 1); t.up(2); t.down(2, 640, 340, 'brake'); assert.equal(t.read('car').my, -1); t.up(2); t.up(1); i = t.read('car'); assert.deepEqual([i.mx, i.my, i.hand], [0, 0, false]);
});
test('one thumb can cover gas and handbrake by sliding from one onto the other', () => {
  const t = new Touch(); t.down(2, 700, 300, 'gas'); t.over(2, ['gas', 'hand']); let i = t.read('car'); assert.equal(i.my, 1); assert.equal(i.hand, true);
  t.over(2, ['gas']); i = t.read('car'); assert.equal(i.hand, false); assert.equal(i.my, 1); t.over(2, []); assert.equal(t.read('car').my, 1, 'a thumb that slides off keeps what it held'); t.up(2); assert.equal(t.read('car').my, 0);
});
test('on a bike the stick pedals as well, and all the way up it pedals harder', () => {
  const t = new Touch(); push(t, 0, 0.8); let i = t.read('bike'); assert.ok(i.my > 0.8); assert.equal(i.run, false); t.move(1, 100, 300 - RIM); i = t.read('bike'); assert.equal(i.my, 1); assert.equal(i.run, true);
  t.move(1, 100 + RIM, 300); i = t.read('bike'); near(i.mx, 1); assert.equal(i.my, 0); assert.equal(i.run, false, 'a sharp turn is no sprint'); t.move(1, 100, 300 + RIM); assert.ok(t.read('bike').my < -0.9);
  t.down(2, 0, 0, 'gas'); assert.equal(t.read('bike').my, 1, 'the button goes before the stick');
});
test('in the crane the hook has its own buttons, and the stick never moves it', () => {
  const t = new Touch(); push(t, 0, 1); let i = t.read('crane'); near(i.my, 1); assert.equal(i.run, false); assert.equal(i.hand, false);
  t.down(2, 0, 0, 'up'); assert.equal(t.read('crane').hand, true); t.up(2); t.down(2, 0, 0, 'down'); i = t.read('crane'); assert.equal(i.run, true); assert.equal(i.hand, false);
});
test('a finger anywhere else looks around, also while the other hand walks', () => {
  const t = new Touch(); push(t, 0, 1); t.down(2, 500, 200); t.move(2, 520, 190); t.move(2, 540, 185); let i = t.read('foot'); assert.deepEqual([i.dx, i.dy], [40, -15]); i = t.read('foot'); assert.deepEqual([i.dx, i.dy], [0, 0]); near(i.my, 1);
});
test('a tap on a button counts once', () => {
  for (const [what, key] of [['jump', 'jump'], ['enter', 'enter'], ['use', 'use'], ['brolly', 'brolly'], ['radio', 'radio'], ['pause', 'pause'], ['attack', 'attack']]) {
    const t = new Touch(); t.down(1, 0, 0, what); assert.equal(t.read('foot')[key], true, what); assert.equal(t.read('foot')[key], false, what); t.up(1); assert.equal(t.read('foot')[key], false, what);
  }
  const t = new Touch(); t.down(1, 0, 0, 'next'); assert.equal(t.read('foot').item, 'next'); assert.equal(t.read('foot').item, null);
});
test('a tap that is over before the next picture still counts', () => { const t = new Touch(); t.down(1, 0, 0, 'jump'); t.up(1); assert.equal(t.read('foot').jump, true); });
test('any tap goes to the next line of a scene, a finger that was already there does not', () => {
  const t = new Touch(); t.down(1, 0, 0); assert.equal(t.read('foot').skip, true); assert.equal(t.read('foot').skip, false); t.move(1, 50, 50); assert.equal(t.read('foot').skip, false);
});
test('with rockets the button aims while it is held and fires when it is let go', () => {
  const t = new Touch(); t.aims = true; t.down(1, 0, 0, 'attack'); let i = t.read('foot'); assert.deepEqual([i.aim, i.attack], [true, false]); t.move(1, 12, 0); i = t.read('foot'); assert.equal(i.dx, 12, 'the same finger points'); assert.equal(i.aim, true);
  t.up(1); i = t.read('foot'); assert.deepEqual([i.aim, i.attack], [true, true]); i = t.read('foot'); assert.deepEqual([i.aim, i.attack], [false, false]);
});
test('a finger the phone takes away does not fire, and leaves nothing pressed', () => {
  const t = new Touch(); t.aims = true; t.down(1, 0, 0, 'attack'); t.down(2, 0, 0, 'gas'); t.read('foot'); t.up(1, true); t.up(2, true); const i = t.read('foot'); assert.deepEqual([i.aim, i.attack], [false, false]); assert.equal(t.read('car').my, 0);
});
test('after a pause nothing is pressed any more, and old fingers are forgotten', () => {
  const t = new Touch(); push(t, 0, 1); t.down(2, 0, 0, 'gas'); t.down(3, 0, 0, 'jump'); t.clear(); t.move(1, 100, 100); let i = t.read('foot'); assert.deepEqual([i.my, i.jump, i.dx, i.dy], [0, false, 0, 0]); t.up(2); assert.equal(t.read('car').my, 0);
});
test('what was held in the car is not held on foot', () => { const t = new Touch(); t.down(1, 0, 0, 'gas'); t.down(2, 0, 0, 'hand'); const i = t.read('foot'); assert.deepEqual([i.my, i.hand], [0, false]); });

test('Sjaan walks and runs where the stick points', () => {
  const g = game(); const s = straight(g.city); const go = (y) => { g.teleport(s.x, s.z, s.yaw); g.player.vx = g.player.vz = 0; g.vehicles.length = 0; const t = new Touch(); push(t, 0, y); play(g, t, 2, { yaw: s.yaw }); return Math.hypot(g.player.x - s.x, g.player.z - s.z); };
  const walk = go(0.8); const run = go(1.1); assert.ok(walk > 6 && walk < 8.5, `walked ${walk}`); assert.ok(run > 11, `ran ${run}`);
});
test('she gets in with the prompt, drives off, steers, and gets out again', () => {
  const g = game(); const p = g.player; const s = straight(g.city); g.vehicles.length = 0; const v = g.addVehicle('sport', s.x, s.z, s.yaw); v.keep = true; const side = s.at(0, -1.9); g.teleport(side.x, side.z, s.yaw); const t = new Touch();
  play(g, t, 0.1); assert.equal(modeOf(p), 'foot'); assert.equal(g.prompt?.key, 'F'); assert.equal(pads(g).mode, 'foot');
  t.down(1, 0, 0, 'enter'); t.up(1); play(g, t, 4); assert.equal(p.vehicle, v); assert.equal(modeOf(p), 'car'); assert.equal(pads(g).mode, 'car');
  t.down(2, 0, 0, 'gas'); play(g, t, 3); assert.ok(v.speed > 12, `${v.speed} m/s`); t.up(2); t.down(2, 0, 0, 'brake'); play(g, t, 4, { each: () => { if (v.speed < 1) t.up(2); } }); assert.ok(v.speed < 3); t.down(3, 0, 0, 'enter'); t.up(3); play(g, t, 0.5); assert.equal(p.vehicle, null); assert.equal(modeOf(p), 'foot');
});
test('gas and handbrake together burn rubber', () => {
  const g = game(); const s = straight(g.city); g.vehicles.length = 0; const v = g.addVehicle('sport', s.x, s.z, s.yaw); v.keep = true; g.board(v); const t = new Touch(); t.down(1, 0, 0, 'gas'); t.over(1, ['gas', 'hand']); play(g, t, 2); assert.ok(v.spin > 10, `wheels at ${v.spin}`); assert.ok(v.speed < 1);
});
test('a rocket leaves when the button is let go', () => {
  const g = game(); const s = straight(g.city); g.teleport(s.x, s.z, s.yaw); g.player.ammo.pijl = 2; g.selectItem(3); assert.equal(pads(g).hit, 'aim'); const t = new Touch(); play(g, t, 0.1, { yaw: s.yaw }); t.down(1, 0, 0, 'attack'); play(g, t, 0.5, { yaw: s.yaw }); assert.equal(g.player.aiming, true); assert.equal(g.player.ammo.pijl, 2);
  t.up(1); play(g, t, 0.1, { yaw: s.yaw }); assert.equal(g.player.ammo.pijl, 1); assert.ok(g.shots.some((q) => q.kind === 'pijl')); play(g, t, 0.1, { yaw: s.yaw }); assert.equal(g.player.aiming, false);
});
test('the second button says what it does', () => {
  const g = game(); assert.equal(pads(g).hit, 'hit'); g.player.ammo.knaller = 3; g.selectItem(2); assert.equal(pads(g).hit, 'throw'); const v = g.addVehicle('wacht', 0, 0, 0); g.board(v); assert.equal(pads(g).hit, 'throw'); assert.equal(pads(g).siren, true); g.player.item = 0; assert.equal(pads(g).hit, null, 'nothing to throw from a car');
  g.player.vehicle = null; g.player.state = 'foot'; g.player.item = 3; g.player.brolly = true; g.player.ammo.pijl = 1; assert.equal(pads(g).hit, 'fire', 'no aiming with an umbrella up'); g.player.brolly = false; assert.equal(pads(g).hit, 'aim');
});
test('the crane lifts, lowers and moves by touch', () => {
  const g = game(); g.enterCrane(); assert.equal(pads(g).mode, 'crane'); const c = g.crane; const t = new Touch(); const h = c.hook; t.down(1, 0, 0, 'down'); play(g, t, 1); assert.ok(c.hook < h - 3); t.up(1); const low = c.hook; t.down(1, 0, 0, 'up'); play(g, t, 0.5); assert.ok(c.hook > low + 1); t.up(1); const z = c.z; push(t, 0, 1); play(g, t, 1); assert.ok(c.z < z - 1);
});
test('a vehicle next to someone with work for you can still be taken', () => {
  const g = game(); const s = straight(g.city); g.vehicles.length = 0; g.teleport(s.x, s.z, s.yaw); const side = s.at(0, 1.9); g.addVehicle('fiets', side.x, side.z, s.yaw).keep = true; g.story.update = () => { g.prompt = { key: 'E', text: 'Start: something' }; }; const t = new Touch(); play(g, t, 0.1); assert.equal(g.prompt.key, 'E'); assert.equal(pads(g).ride, true); g.vehicles.length = 0; play(g, t, 0.1); assert.equal(pads(g).ride, false);
});
test('a button knows that it is pressed', () => { const t = new Touch(); t.down(1, 0, 0, 'jump'); t.down(2, 0, 0, 'gas'); t.over(2, ['gas', 'hand']); assert.deepEqual(['jump', 'gas', 'hand', 'brake'].map((n) => t.pressed(n)), [true, true, true, false]); t.up(1); assert.equal(t.pressed('jump'), false); t.over(2, ['hand']); assert.deepEqual([t.pressed('gas'), t.pressed('hand')], [false, true], 'one that a thumb has slid off is not'); });
test('a thumb between two that work against each other presses the nearest', () => {
  const t = new Touch(); t.down(1, 0, 0, 'gas'); t.over(1, ['brake', 'gas', 'hand']); let i = t.read('car'); assert.deepEqual([i.my, i.hand], [-1, true]); t.over(1, ['gas', 'brake']); i = t.read('car'); assert.deepEqual([i.my, i.hand], [1, false]);
  const u = new Touch(); u.down(1, 0, 0, 'up'); u.over(1, ['down', 'up']); i = u.read('crane'); assert.deepEqual([i.hand, i.run], [false, true]);
});
test('there is a button for the other one, but only when you can go there', () => {
  const g = game(); assert.equal(pads(g).swap, false, 'before you have met him'); g.story.met = true; assert.equal(pads(g).swap, true); g.heat.set(1, g); assert.equal(pads(g).swap, false); g.heat.clear(); g.board(g.addVehicle('hatch', 0, 0, 0)); assert.equal(pads(g).swap, false);
});
