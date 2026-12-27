// Barend as he is drawn: always the same man, and never together with Sjaan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Game } from '../src/sim/game.js';
import { become, DUO } from '../src/sim/duo.js';
import { dress } from '../src/render/outfit.js';
import { HAIR_CAP } from '../src/render/head.js';
import { OPEN } from '../src/render/gear.js';
import { PeopleView } from '../src/render/people.js';
import { ROW, WIDTH } from '../src/render/skin.js';
import { G, TOP } from '../src/render/wardrobe.js';

const { look } = DUO.B;
test('Barend is a big bald man with a ring of hair, a beard and a suit, every time', () => {
  const a = dress(look, 'ped', 'Barend', {}); const b = dress({ ...look }, 'ped', 'Barend', {}); assert.deepEqual(a, b);
  assert.equal(a.pick[G.top], TOP.suit); assert.equal(a.hair, HAIR_CAP.ring); assert.equal(a.tail, 0); assert.ok(a.state[17] > 0.8, 'no beard'); assert.equal(a.pick[G.eyes], 0, 'wears glasses'); assert.equal(a.pick[G.bag], 0, 'carries a bag'); assert.ok(a.build > 1.1); assert.equal(a.hood, false);
});

// A canvas that writes nothing: words on clothes are for the eye.
const pen = new Proxy({}, { get: (o, k) => (k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen }) };
const view = new PeopleView(new THREE.Scene(), { detail: 1 }); const none = { frame: (v) => ({ elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, v.x, v.y, v.z, 1] }) };
const world = () => { const g = new Game({}); g.story.intro = false; g.story.chapter = 99; g.vehicles = []; g.peds = []; return g; };
let time = 5; const draw = (g, rain = 0) => { time += 1 / 60; view.update(g, time, rain, { x: g.player.x, y: 2, z: g.player.z - 4 }, none); return view.crowd.bodies.get(g.player); };
test('only one of the two is drawn', () => {
  const g = world(); assert.ok(!draw(g)); assert.equal(view.shown, 1); become(g, 'B'); assert.ok(draw(g), 'Barend is nowhere'); assert.equal(view.shown, 0); become(g, 'S'); assert.ok(!draw(g)); assert.equal(view.shown, 1);
});
test('Barend holds up his umbrella when you want it, also when it is dry', () => {
  const g = world(); become(g, 'B'); g.player.brolly = true; let b; for (let k = 0; k < 60; k++) b = draw(g); assert.equal(view.rows.data[b.row * WIDTH * 4 + ROW.pick + G.held], OPEN);
  g.player.brolly = false; for (let k = 0; k < 60; k++) b = draw(g); assert.equal(view.rows.data[b.row * WIDTH * 4 + ROW.pick + G.held], 0);
});
test('in the crane and in the lift nobody is drawn beside it', () => {
  const g = world(); become(g, 'B'); g.player.state = 'lift'; assert.ok(!draw(g)); assert.equal(view.shown, 0);
});
