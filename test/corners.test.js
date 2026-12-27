// The soft dark in corners: which light it takes away, and that nothing else notices.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { TownLight, corners } from '../src/render/light.js';
import { buildCity } from '../src/world/layout.js';
import { GLOW, OVER } from '../src/render/materials.js';
import { BLUR, BOUNCE, bounce, Corners, LOOK, REACHED, RING, TURN, turn } from '../src/render/corners.js';
import { Post } from '../src/render/post.js';
import { QUALITY } from '../src/render/view.js';

const C = THREE.ShaderChunk; const bare = (code) => code.replace(/\/\/.*$/gm, '');
// What is left of a piece of shader after its #if lines, for a given set of names.
function kept(code, names) {
  const on = [true]; const out = [];
  for (const line of bare(code).split('\n')) {
    const t = line.trim(); const say = (e) => new Function(`return ${e.replace(/defined\s*\(\s*(\w+)\s*\)/g, (_, n) => names.has(n)).replace(/\b[A-Z_]{3,}\b/g, '0')}`)();
    if (/^#ifdef/.test(t)) on.push(on.at(-1) && names.has(t.split(/\s+/)[1])); else if (/^#ifndef/.test(t)) on.push(on.at(-1) && !names.has(t.split(/\s+/)[1])); else if (/^#if/.test(t)) on.push(on.at(-1) && !!say(t.slice(3)));
    else if (/^#else/.test(t)) { const was = on.pop(); on.push(on.at(-1) && !was); } else if (/^#endif/.test(t)) on.pop(); else if (on.at(-1)) { if (/^#define/.test(t)) names.add(t.split(/\s+/)[1]); out.push(line); }
  }
  return out.join('\n');
}
const LIT = ['RE_Direct', 'RE_IndirectDiffuse', 'RE_IndirectSpecular', 'USE_FOG']; const writes = (code) => /gl_FragColor\.a\s*=/.test(code);

test('only solid things that light falls on note how much of it comes from all round', () => {
  const end = (...names) => kept(C.opaque_fragment, new Set(names));
  assert.ok(writes(end(...LIT, 'CORNERS', 'OPAQUE')), 'solid'); assert.ok(writes(end(...LIT, 'CORNERS', 'ALPHA_TO_COVERAGE')), 'solid, with soft edges');
  assert.ok(!writes(end(...LIT, 'OPAQUE')), 'not on Low'); assert.ok(!writes(end('USE_FOG', 'CORNERS', 'OPAQUE').replace(/if \(gl_FragColor\.a > 1\.\)[^;]*;/, '')), 'not without light');
  assert.ok(!writes(end(...LIT, 'CORNERS').replace(/if \(gl_FragColor\.a > 1\.\)[^;]*;/, '')), 'glass and smoke keep their opacity');
});
test('soft edges of leaves and hair stay as they are: whatever is not wholly there keeps its opacity', () => {
  const code = kept(C.opaque_fragment, new Set([...LIT, 'CORNERS', 'ALPHA_TO_COVERAGE'])); for (const m of code.matchAll(/.*gl_FragColor\.a\s*=.*/g)) assert.match(m[0], /if \(gl_FragColor\.a > (1\.|\.99)/);
});
test('the switch is there before the first shader and can go off again', () => {
  const was = C.common; corners(true); assert.match(C.common, /#define CORNERS\n/); corners(true); assert.equal(C.common.match(/#define CORNERS/g).length, 1); 
  for (const [, name] of kept(C.opaque_fragment, new Set([...LIT, 'CORNERS', 'OPAQUE'])).matchAll(/\b(t[A-Z]\w*)\b/g)) assert.match(C.common, new RegExp(`^(vec3|float) ${name} =`, 'm'), `${name} is there even where the light is worked out in a block of its own`);
  corners(false); assert.equal(C.common, was);
  const view = bare(readFileSync(new URL('../src/render/view.js', import.meta.url), 'utf8')); const on = view.indexOf('corners(taps > 0)'); assert.ok(on > 0 && on < view.indexOf('new Post(') && on < view.indexOf('paving('), 'the game puts it on before it makes a picture');
});
test('the note stays between nothing and all, and what is mirrored in a puddle, in water or on skin does not count as light from all round', () => {
  const note = kept(C.opaque_fragment, new Set([...LIT, 'CORNERS', 'OPAQUE'])); assert.match(note, /gl_FragColor\.a = 1\. \+ clamp\([^;]*, 0\., 1\.\);/); assert.match(note, /tKept \*/);
  for (const f of ['groundshader.js', 'water.js', 'skin.js']) { const text = readFileSync(new URL(`../src/render/${f}`, import.meta.url), 'utf8'); const changed = text.match(/outgoingLight (\*?=)(?!=)/g).length; assert.equal(text.match(/tKept \*?=/g)?.length, changed, `${f} changes the light ${changed} times`); }
});
test('paint and dark patches that lie on something leave the note of what is below them', () => {
  assert.equal(OVER.blendSrc, THREE.SrcAlphaFactor); assert.equal(OVER.blendDst, THREE.OneMinusSrcAlphaFactor); assert.equal(OVER.blendSrcAlpha, THREE.ZeroFactor); assert.equal(OVER.blendDstAlpha, THREE.OneFactor);
  for (const f of ['facade.js', 'shade.js', 'stock.js', 'paint.js', 'markers.js', 'effects.js']) assert.match(readFileSync(new URL(`../src/render/${f}`, import.meta.url), 'utf8'), /\.\.\.OVER/, f);
});
test('what only adds light leaves alone what is noted behind it', () => {
  assert.equal(GLOW.blendDst, THREE.OneFactor); assert.equal(GLOW.blendSrcAlpha, THREE.ZeroFactor); assert.equal(GLOW.blendDstAlpha, THREE.OneFactor); let n = 0; const dir = new URL('../src/render/', import.meta.url);
  for (const f of readdirSync(dir)) { const text = bare(readFileSync(new URL(f, dir), 'utf8')); if (f !== 'post.js') assert.ok(!text.includes('AdditiveBlending'), `${f} adds light in its own way`); n += (text.match(/\.\.\.GLOW/g) ?? []).length; }
  assert.equal(n, 6);
});

test('every four by four pixels look in sixteen different directions, and the blur counts each of them once', () => {
  const turns = new Set(); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) turns.add(turn(x, y)); assert.equal(turns.size, 16); assert.ok([...turns].every((t) => t >= 0 && t < 1));
  assert.match(LOOK(12), new RegExp(TURN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); const share = [0, 0, 0, 0]; const R = (BLUR.length - 1) / 2; BLUR.forEach((w, i) => { share[(i - R + 8) % 4] += w; }); for (const s of share) assert.ok(Math.abs(s - 0.25) < 1e-9, `${share}`);
});
test('the taps go round evenly and reach from close by to far away', () => {
  for (const n of [QUALITY.medium.corners, QUALITY.high.corners]) {
    const ring = RING(n); assert.equal(ring.length, n); let x = 0; let y = 0; for (const [a, b] of ring) { assert.ok(Math.abs(Math.hypot(a, b) - 1) < 1e-3); x += a; y += b; } assert.ok(Math.hypot(x, y) / n < 0.2, `${n} taps lean ${(Math.hypot(x, y) / n).toFixed(2)} to one side`);
    assert.equal(LOOK(n).match(/vec2\(-?\d+\.\d+, -?\d+\.\d+\)/g).length, n);
  }
});
test('Low and phones have no corners, and their last pass does not ask for depth', () => {
  assert.equal(QUALITY.low.corners, 0); assert.ok(QUALITY.high.corners > QUALITY.medium.corners && QUALITY.medium.corners > 0);
  const [with_, without] = [new Post({}, 4, 6, 12), new Post({}, 2, 0, 0)]; assert.ok(with_.scene.depthTexture); assert.equal(without.scene.depthTexture, null); assert.equal(without.corners, null);
  assert.match(with_.last.fragmentShader, /uniform[^;]*\bdepth\b/); for (const word of ['depth', 'dark']) assert.doesNotMatch(without.last.fragmentShader, new RegExp(`\\b${word}\\b`));
});

test('between light-coloured things a corner stays lighter, because light goes to and fro there; nowhere does it get lighter than without', () => {
  for (const paint of [0, 0.1, 0.3, BOUNCE]) { let was = -1; for (let v = 0; v <= 1.0001; v += 0.05) { const b = bounce(v, paint); assert.ok(b >= v - 1e-9 && b <= 1.02, `${v} of the light becomes ${b}`); assert.ok(b >= was, 'less light in, less light out'); was = b; } assert.equal(bounce(0, paint), 0); }
  assert.ok(bounce(0.3, BOUNCE) > 0.45, 'cream paint'); assert.ok(bounce(0.3, 0.05) < 0.33, 'tar'); assert.match(new Post({}, 4, 6, 12).last.fragmentShader, /bounced\(reached\(\), c\)/);
});
test('the shaders reckon as the tests do', () => {
  const js = (code) => code.replace(/\b(float|vec3)\(/g, '(').replace(/\bmax\(/g, 'Math.max('); const near = new Function('p', `return ${js(TURN)};`); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) assert.equal(near({ x, y }), turn(x, y));
  const [, code] = REACHED.match(/vec3 bounced\([^]*?return ([^;]*);/); const left = new Function('v', 'paint', `return ${js(code)};`); for (const v of [0, 0.2, 0.5, 0.9, 1]) for (const paint of [0.05, 0.3, 0.6]) assert.ok(Math.abs(left(v, paint) - bounce(v, paint)) < 1e-9);
});
test('far taps read the spot they mean, whatever the size of the picture', () => { assert.match(LOOK(12), /texelFetch\(coarse, /); assert.doesNotMatch(LOOK(12), /textureLod\(coarse/); });
test('the blur goes round twice, the second time in wider steps, or narrow frames stay blotchy', () => {
  const steps = []; const c = new Corners((code, uniforms) => ({ uniforms }), 12); c.size(64, 32); c.update(null, new THREE.PerspectiveCamera(), (m, from, to) => { if (m === c.soft) steps.push([...m.uniforms.along.value.toArray(), c.dark.indexOf(from), c.dark.indexOf(to)]); });
  assert.deepEqual(steps, [[1, 0, 0, 1], [0, 1, 1, 0], [2, 0, 0, 1], [0, 2, 1, 0]]); assert.equal(c.texture, c.dark[0].texture);
});

// What streets and walls in the sun throw back.
const calls = () => { const drawn = []; const r = { target: null, getRenderTarget() { return this.target; }, setRenderTarget(t) { this.target = t; }, render(o) { drawn.push([o.material, this.target]); }, getClearColor: (c) => c, getClearAlpha: () => 1, setClearColor() {}, clear() {}, autoClear: true }; return { r, drawn }; };
test('light that comes back is worked out with the richer pictures only, and costs no material another picture', () => {
  const city = buildCity(); const { r, drawn } = calls(); const was = FullScreenQuad.prototype.render; FullScreenQuad.prototype.render = function (q) { drawn.push([this.material, q.target]); };
  try {
    for (const [q, on] of [[{ ...QUALITY.high }, true], [{ ...QUALITY.medium }, true], [{ ...QUALITY.low }, false], [{ ...QUALITY.high, small: true }, false]]) {
      const t = new TownLight(city, r, q, []); drawn.length = 0; t.update(0.1, new THREE.Vector3(0.5, 0.6, 0.62), 0, 0); assert.equal(t.shown[0].texture.format, on ? THREE.RGBAFormat : THREE.RGFormat);
      assert.equal(drawn.some(([m]) => /uSun\b/.test(m.fragmentShader)), on, 'worked out'); assert.equal(drawn.filter(([m]) => m === t.last).length, 1);
    }
  } finally { FullScreenQuad.prototype.render = was; }
  const pictures = [...new Set([...kept(C.lights_pars_begin, new Set()).matchAll(/uniform[^;]*sampler2D([^;]*);/g)].flatMap((m) => m[1].split(',').map((s) => s.trim())))]; assert.deepEqual(pictures.filter((n) => /^uTown|^uClouds/.test(n)).sort(), ['uClouds', 'uTownLampMap', 'uTownLamps', 'uTownOpen', 'uTownShade', 'uTownShops']);
  const end = (...names) => kept(C.lights_fragment_end.replace(/NUM_DIR_LIGHTS > 0/, 'defined(SUN)'), new Set([...LIT, 'SUN', ...names])); assert.match(end('CORNERS'), /directionalLights\[0\]\.color/); // as strong as the sun is now, so that next to nothing is left of it under the moon
  const [, tint, side, down] = end('CORNERS').match(/color \* vec3\(([^)]*)\) \* \(mix\([^)]*\) \* \(([\d.]+) - ([\d.]+) \* tN\.y\)/); assert.ok(Math.min(...tint.split(',').map(Number)) > 0.8, 'streets are grey: with a colour of their own they turn faces orange'); assert.ok(+down < +side / 2, 'nor do they light up the underside of a chin');
  const wall = readFileSync(new URL('../src/render/facade.js', import.meta.url), 'utf8').split('\n').find((l) => l.includes('a street in the sun lights the walls')); const [, less, all] = wall.match(/#ifdef CORNERS\\nconst float back = ([\d.]+);\\n#else\\nconst float back = ([\d.]+);/); assert.ok(+less < +all, 'walls do not get all of it twice');
  assert.doesNotMatch(end(), /uTownShade/, 'Low has a map without it, where one would read light everywhere');
});
