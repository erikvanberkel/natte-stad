// Walls: the painted picture of brick and the shader that colours every brick have to agree, and lighter picture settings do without the wear.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOND, CLOTH, COURSES, TONES, pattern } from '../src/render/fabrics.js';
import { materials } from '../src/render/facade.js';
import { ShaderLib } from 'three';

const code = (o, name = 'wall') => { const m = materials(o)[name]; const s = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader }; m.onBeforeCompile(s); return { text: s.fragmentShader.replace(/\/\/.*$/gm, ''), key: m.customProgramCacheKey() }; };

test('the tones of the bricks do not change the colour of a street', () => {
  const all = TONES.reduce((n, [share]) => n + share, 0); assert.ok(Math.abs(all - 1) < 1e-9, `shares add up to ${all}`);
  for (const k of [0, 1, 2]) { const mean = TONES.reduce((n, [share, tint]) => n + share * tint[k], 0); assert.ok(Math.abs(mean - 1) < 0.01, `part ${k} is ${mean} on average`); }
  const light = TONES.map(([, t]) => (t[0] + t[1] + t[2]) / 3); assert.ok(Math.max(...light) - Math.min(...light) > 0.3, 'and one does see the difference');
});
test('a tone lies on the brick that was painted', () => {
  // Every bond repeats within one picture, or the bricks at its edges would be cut in two.
  assert.equal(COURSES[1] % 4, 0); const n = `vec2(${COURSES.map((c) => c.toFixed(1)).join(', ')})`; const wall = code({}).text;
  for (const text of [pattern('BRICK'), pattern('OLD'), wall]) { assert.ok(text.includes(BOND), 'the same bond'); assert.ok(text.includes(n), 'as many bricks'); }
  assert.match(pattern('BRICK'), /brick\([^;]*, false,/); assert.match(pattern('OLD'), /brick\([^;]*, true,/); assert.match(wall, new RegExp(`brick\\([^;]*, cloth == ${CLOTH.OLD},`));
});
test('Low draws walls without the wear, and does not share a program with High', () => {
  for (const name of ['wall', 'solid']) { const [high, low] = [code({ fine: true }, name), code({ fine: false }, name)]; assert.ok(low.text.length < high.text.length); assert.notEqual(low.key, high.key); assert.ok(!low.text.includes('brick('), `${name}: no tone per brick`); }
  const [high, low] = [code({ fine: true }).text, code({ fine: false }).text]; for (const word of ['damp', 'moss', 'rust']) { assert.match(high, new RegExp(`\\b${word} =`)); assert.doesNotMatch(low, new RegExp(`\\b${word}\\b`)); }
});
