// Light that goes on from wall to wall: where the points of the grid are, which way they look, and when they are worked out. What comes of it can only be seen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { TownLight } from '../src/render/light.js';
import { Bounce, GRID, HIGH, layerAt, paintMap, PARTS, rays, ROUND, SLICES, TRACE, WAYS } from '../src/render/bounce.js';
import { CORNER_LIGHT } from '../src/render/cornerlight.js';
import { QUALITY } from '../src/render/view.js';
import { buildCity } from '../src/world/layout.js';
import { S, WORLD } from '../src/world/surface.js';

const city = buildCity(); const near = (a, b, by, why) => assert.ok(Math.abs(a - b) <= by, `${why}: ${a}, not ${b}`);
// A renderer that only writes down what is drawn, and where.
function drawing(f) {
  const drawn = []; const r = { target: null, layer: 0, getRenderTarget() { return this.target; }, setRenderTarget(t, layer = 0) { this.target = t; this.layer = layer; }, render() {}, getClearColor: (c) => c, getClearAlpha: () => 1, setClearColor() {}, clear() {}, autoClear: true };
  const was = FullScreenQuad.prototype.render; FullScreenQuad.prototype.render = function (q) { drawn.push({ m: this.material, wipes: q.autoClear, cut: q.target?.scissorTest, mix: [this.material.blending, this.material.blendSrc, this.material.blendDst], to: q.target, layer: q.layer, from: this.material.uniforms.uWas?.value, weight: this.material.blendAlpha, source: this.material.uniforms.uFrom?.value, rows: q.target?.scissor?.toArray().slice(1), sun: this.material.uniforms.uSun?.value.clone(), high: this.material.uniforms.uHigh?.value, next: this.material.uniforms.uNext?.value, way: this.material.uniforms.uRay?.value }); }; try { return f(r, drawn); } finally { FullScreenQuad.prototype.render = was; }
}

test('the points stand as far apart as they say, all over the town, from the street to above the roofs', () => {
  const b = new Bounce(city, null, null); const { width, height, depth } = b.now; assert.equal(width * GRID, WORLD.maxX - WORLD.minX); assert.equal(height * GRID, WORLD.maxZ - WORLD.minZ); assert.equal(depth, SLICES); assert.equal(SLICES, HIGH.length * WAYS.length);
  assert.ok(HIGH[0] <= 1.5, 'knee-high'); assert.ok(HIGH.at(-1) > 60, 'high enough for the towers');
});
test('a height lies between the layers it should, and the shader reckons the same way', () => {
  HIGH.forEach((y, i) => near(layerAt(y), i, 1e-6, `${y} m`)); assert.equal(layerAt(-3), 0); assert.equal(layerAt(500), HIGH.length - 1); assert.ok(layerAt(6) > 1 && layerAt(6) < 2);
  const code = ROUND.match(/float storeyAt\(float y\) \{ return (.*?); \}/)[1].replaceAll('log2', 'Math.log2').replaceAll('max(', 'Math.max(').replace('clamp', 'c').replace(/(\d)\.(?!\d)/g, '$1.0'); const shader = new Function('y', 'c', `return ${code}`);
  for (const y of [0, 2, 5, 13, 40, 90]) near(shader(y, THREE.MathUtils.clamp) - 0.5, layerAt(y), 1e-3, `${y} m in the shader`);
});
test('the rays of a side leave on that side, spread evenly, and count as a surface there would count them', () => {
  WAYS.forEach((way, k) => {
    const all = rays(k); let sum = 0; const mean = new THREE.Vector3(); for (const d of all) { near(d.length(), 1, 1e-6, 'length'); const c = d.dot(new THREE.Vector3(...way)); assert.ok(c > 0, 'on its own side'); sum += c; mean.add(d); }
    near(sum / all.length, 2 / 3, 0.02, 'as many as a surface counts'); mean.divideScalar(all.length).addScaledVector(new THREE.Vector3(...way), -sum / all.length); assert.ok(mean.length() < 0.05, `no side gets more: ${mean.length()}`);
  });
  const up = (k) => rays(k).filter((d) => d.y > 0).length / rays(k).length; assert.equal(up(WAYS.findIndex((w) => w[1] > 0)), 1); for (const k of WAYS.keys()) if (!WAYS[k][1]) near(up(k), 0.5, 0.07, 'a wall sees as much sky as ground');
});
test('a surface asks for the slices of the side it faces', () => {
  const [, many, first, test] = ROUND.match(/z = \(k \+ (\d+)\. \* \(vec3\(([^)]*)\) \+ vec3\((\w+)\(n, vec3\(0\.\)\)\)\)\)/); assert.equal(+many, HIGH.length); assert.equal(test, 'lessThan'); const axes = first.split(',').map(Number);
  WAYS.forEach((way, k) => { const axis = way.findIndex((v) => v); assert.equal(axes[axis] + (way[axis] < 0 ? 1 : 0), k, `${way}`); }); for (const [i, c] of [...'xyz'].entries()) assert.match(ROUND, new RegExp(`w\\.${'xyz'[i]} \\* textureLod\\(grid, vec3\\(at, z\\.${c}\\), 0\\.\\)`));
  assert.equal(+ROUND.match(/storeyAt\(p\.y\) \+ (\d+)\.\)/)[1], HIGH.length * WAYS.findIndex((w) => w[1] > 0), 'the sky over a place is what looks up there');
});
const SUN = new THREE.Vector3(0.5, 0.6, 0.62); const ready = (r) => { const b = new Bounce(city, r, null); b.turn(SUN, null); b.warm(); return b; }; const traced = (drawn) => drawn.filter((d) => d.way); const faded = (drawn) => drawn.filter((d) => d.m.uniforms.uSlice);
test('at the start all of it is worked out, however it is divided, and only once; then it is shown', () => drawing((r, drawn) => {
  const b = new Bounce(city, r, null); b.turn(SUN, null, true); b.step(); assert.equal(drawn.length, 0, 'nothing in between while it loads'); b.warm(10); assert.equal(drawn.length, 10); b.warm(); assert.equal(traced(drawn).length, SLICES * 3);
  assert.deepEqual(drawn.slice(-SLICES).map((d) => [d.to, d.layer, d.weight]), Array.from({ length: SLICES }, (_, i) => [b.shown, i, 1]), 'all of the last round, last'); const n = drawn.length; b.warm(5); b.warm(); assert.equal(drawn.length, n); for (const d of traced(drawn)) assert.deepEqual([d.rows[0], d.rows[2]], [0, b.now.height], 'whole slices');
}));
test('after that a round takes a part of a slice every frame, covers everything once, and never draws into the picture it looks at', () => drawing((r, drawn) => {
  const b = ready(r); while (b.left) b.step(); drawn.length = 0; b.turn(SUN, null); const { now, texture } = b; for (let i = 0; i < SLICES * PARTS; i++) { assert.equal(b.now, now, 'not before the round is over'); b.step(); assert.equal(traced(drawn).length, i + 1); }
  assert.notEqual(b.now, now); assert.equal(b.texture, texture, 'materials keep the same picture'); const rows = Array.from({ length: SLICES }, () => 0); for (const d of traced(drawn)) { assert.equal(d.rows[0], rows[d.layer], 'where the last part ended'); rows[d.layer] += d.rows[2]; assert.notEqual(d.to.texture, d.from); assert.notEqual(d.to, b.shown); assert.equal(d.high, HIGH[d.layer % HIGH.length]); assert.equal(d.way, b.rays[Math.floor(d.layer / HIGH.length)]); } assert.ok(rows.every((n) => n === b.now.height));
}));
test('a round comes in bit by bit: every slice in even steps, all the way there just before the next one is ready', () => drawing((r, drawn) => {
  const b = ready(r); while (b.at || b.left > 0) b.step(); b.turn(SUN, null); for (let i = 0; i < SLICES * PARTS; i++) b.step(); drawn.length = 0; const from = b.now.texture; const far = Array.from({ length: SLICES }, () => [0]); let most = 0;
  for (let i = 0; i < SLICES * PARTS; i++) { const n = faded(drawn).length; b.step(); most = Math.max(most, faded(drawn).length - n); } assert.ok(most <= 4, 'a few small pictures a frame');
  for (const d of faded(drawn)) { assert.equal(d.to, b.shown); assert.equal(d.source, from); const f = far[d.layer]; f.push(f.at(-1) + (1 - f.at(-1)) * d.weight); } for (const f of far) { assert.ok(f.length > 12); near(f.at(-1), 1, 1e-9, 'there'); f.slice(1).forEach((v, i) => near(v - f[i], 1 / (f.length - 1), 1e-9, 'even steps')); }
}));
test('when the sun stands still it comes to rest, all of it shown, and begins again when the sun moves on', () => drawing((r, drawn) => {
  const b = ready(r); for (let i = 0; i < SLICES * PARTS * 9; i++) b.step(); const n = drawn.length; b.step(); assert.equal(drawn.length, n); assert.equal(b.at, 0, 'whole rounds'); near(faded(drawn).at(-1).weight, 1, 1e-9, 'the last step goes all the way'); b.turn(SUN, null); b.step(); assert.equal(drawn.length, n + 1);
}));
test('when the clock jumps it begins afresh, and has the new light four times as fast', () => drawing((r, drawn) => {
  const b = ready(r); for (let i = 0; i < 30; i++) b.step(); const moon = new THREE.Vector3(-0.45, 0.8, 0.42).normalize(); b.turn(moon, null, true); const { now } = b; drawn.length = 0; for (let i = 0; i < SLICES; i++) b.step();
  assert.notEqual(b.now, now); assert.equal(traced(drawn).length, SLICES); assert.ok(traced(drawn).every((d) => d.sun.distanceTo(moon) < 1e-6)); assert.ok(drawn.slice(-SLICES).every((d) => d.to === b.shown && d.weight === 1 && d.source === b.now.texture)); b.step(); assert.ok(drawn.at(-1).rows[2] < b.now.height, 'and then a part at a time again');
}));
test('the town keeps it going: a bit every frame, for the sun as it stands now, and materials look at what is shown', () => drawing((r, drawn) => {
  const looked = () => { const s = { uniforms: {} }; new THREE.MeshStandardMaterial().onBeforeCompile(s); return s.uniforms.uTownBounce.value; };
  for (const [q, on] of [[{ ...QUALITY.high }, true], [{ ...QUALITY.medium }, true], [{ ...QUALITY.low }, false], [{ ...QUALITY.high, small: true }, false]]) {
    const t = new TownLight(city, r, q, []); drawn.length = 0; t.update(0, SUN, 0, 0); assert.equal(!!t.bounce, on); assert.equal(!!t.open, !on, 'one of the two, or the ground looks at too many pictures'); if (!on) { assert.equal(traced(drawn).length, 0); continue; }
    t.bounce.warm(); assert.equal(looked(), t.bounce.shown.texture); const later = SUN.clone().add(new THREE.Vector3(-0.03, 0, 0)); for (let i = 0; i < SLICES * PARTS * 2; i++) { drawn.length = 0; t.update(1 / 60, i < 100 ? SUN : later, 0, 0); assert.equal(traced(drawn).length, 1, `frame ${i}`); }
    near(traced(drawn)[0].sun.distanceTo(later.clone().normalize()), 0, 1e-6, 'the sun as it is now');
  }
}));
test('what is shown is blended, never wiped first, and the renderer is left as it was', () => drawing((r, drawn) => {
  const b = ready(r); for (let i = 0; i < SLICES * PARTS; i++) b.step(); for (const d of drawn) assert.equal(d.wipes, false); assert.equal(r.autoClear, true, 'whatever comes next is wiped again'); assert.equal(r.target, null);
  for (const d of faded(drawn)) { assert.deepEqual(d.mix, [THREE.CustomBlending, THREE.ConstantAlphaFactor, THREE.OneMinusConstantAlphaFactor]); assert.ok(!d.cut, 'all of the slice'); } for (const d of traced(drawn)) assert.ok(d.cut, 'only its own part');
}));
test('a jump while it loads starts all over, and without a sun it still comes to rest', () => drawing((r, drawn) => {
  const b = new Bounce(city, r, null); b.turn(SUN, null, true); b.warm(50); const moon = new THREE.Vector3(-0.45, 0.8, 0.42).normalize(); b.turn(moon, null, true); drawn.length = 0; b.warm(); assert.equal(traced(drawn).length, SLICES * 3); assert.ok(traced(drawn).every((d) => d.sun.distanceTo(moon) < 1e-6)); assert.equal(faded(drawn).length, SLICES); assert.equal(b.cold, 0); assert.equal(b.at, 0);
  const c = new Bounce(city, r, null); c.warm(); drawn.length = 0; c.step(); assert.equal(drawn.length, 0);
}));
test('the town passes on that the clock jumped', () => drawing((r, drawn) => {
  const t = new TownLight(city, r, { ...QUALITY.high }, []); t.update(0, SUN, 0, 0); t.bounce.warm(); for (let i = 0; i < 200; i++) t.update(1 / 60, SUN, 0, 0); drawn.length = 0; t.update(1 / 60, new THREE.Vector3(-0.45, 0.8, 0.42), 0, 0); const [d] = traced(drawn); assert.equal(d.layer, 0); assert.equal(d.rows[2], t.bounce.now.height, 'whole slices, from the first');
}));
test('the shaders ask for the grid exactly where there is one', () => { const view = readFileSync(new URL('../src/render/view.js', import.meta.url), 'utf8'); assert.match(view, /corners\(rich\(this\.q\)\)/); assert.match(readFileSync(new URL('../src/render/light.js', import.meta.url), 'utf8'), /if \(rich\(q\)\) \{ this\.bounce = new Bounce/); assert.match(view, /n \|\| this\.town\.bounce\?\.cold; n = busy\(\)\) \{ this\.town\.bounce\?\.warm\(\d+\); yield/, 'the loading screen goes on until all of it is there'); });
test('what cars mirror goes by the street they stand in, not by the way a panel faces', () => { const paint = readFileSync(new URL('../src/render/paint.js', import.meta.url), 'utf8'); const calls = [...paint.matchAll(/= street\(.*?, (\w+), tAt\.xz\)/g)]; assert.equal(calls.length, 3); for (const c of calls) assert.equal(c[1], 'tStreet');
  const all = Object.values(THREE.ShaderChunk).join('\n'); assert.match(all, /tStreet = mix\(skyOver\(uTownBounce, uTown, tAt\)/, 'from the grid: what looks up there'); assert.match(all, /tStreet = tSky;/, 'without the grid there is one value for a place anyway'); });
test('no material looks at more pictures than before: the grid takes the place of the map of the open sky', () => {
  for (const code of [THREE.ShaderChunk.lights_pars_begin, CORNER_LIGHT]) { const m = code.match(/#ifdef CORNERS\s+([^]*?)#else\s+([^]*?)#endif/); assert.match(m[1], /sampler3D uTownBounce;/); assert.doesNotMatch(m[1], /uTownOpen/); assert.match(m[2], /sampler2D uTownOpen;/); assert.equal(code.replace(m[0], '').match(/sampler\w+ [^;]*(uTownBounce|uTownOpen)/), null); }
});
test('walls and leaves do not get returned sunlight twice', () => {
  const wall = readFileSync(new URL('../src/render/facade.js', import.meta.url), 'utf8').split('\n').find((l) => l.includes('a street in the sun lights the walls')); assert.match(wall, /#if NUM_DIR_LIGHTS > 0 && !defined\(CORNERS\)/);
});
test('the colours from above: walls where houses stand, ground around them, and none so bright or so loud that faces turn orange', () => {
  const { data, w, h, at } = paintMap(city); assert.equal(w * h * 4, data.length); const loud = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(r, g, b);
  const pale = city.buildings.find((b) => b.color === 0xd8d2c4 && b.solid && b.style === 'house'); const dark = city.buildings.find((b) => b.color === 0x5d3f38 && b.solid && b.style === 'house'); const [p, d] = [at(pale.x, pale.z), at(dark.x, dark.z)]; assert.ok(p[1] > d[1] * 3, 'a pale house throws back more than a dark one'); assert.ok(d[0] > d[2] * 1.15, 'brick is red');
  const kinds = {}; for (let j = 0; j < city.H; j += 7) for (let i = 0; i < city.W; i += 7) (kinds[city.raster[j * city.W + i]] ??= []).push(at(WORLD.minX + i + 0.5, WORLD.minZ + j + 0.5)); const mean = (k) => [0, 1, 2].map((c) => kinds[k].reduce((a, v) => a + v[c], 0) / kinds[k].length);
  const [road, walk, grass, water] = [S.ROAD, S.WALK, S.GRASS, S.WATER].map(mean); assert.ok(walk[1] > road[1], 'pavements are lighter than roads'); assert.ok(grass[1] > grass[2] * 1.2, 'grass is green'); assert.ok(water[1] < 0.06, 'water swallows light');
  for (const k in kinds) for (const c of kinds[k]) { assert.ok(Math.max(...c) < 0.75); assert.ok(loud(c) < 0.76, `${k}: ${c}`); }
});
test('a point inside a house looks from the nearest place outside; only what looks up may do so from above the roof, for that is what roofs ask', () => drawing((r, drawn) => {
  assert.match(TRACE, /if \(roof > uHigh/); assert.match(TRACE, /if \(roof > uNext\) for[^]*at\.xz = /); assert.match(TRACE, /if \(!out_\) at\.y = roof/); ready(r);
  for (const d of traced(drawn)) { const layer = d.layer % HIGH.length; const way = WAYS[Math.floor(d.layer / HIGH.length)]; if (way[1] > 0) assert.equal(d.next, HIGH[layer + 1] ?? 1e3, 'as far as the next layer, which looks over it, and the highest one has all the towers'); else assert.equal(d.next, 0); }
}));
