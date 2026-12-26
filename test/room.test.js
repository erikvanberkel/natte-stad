// Phones have less room in their graphics chip than computers. A shader that asks for more than there is does not run at all there, and what it should draw is missing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ShaderLib } from 'three';
import { buildCity } from '../src/world/layout.js';
import { materials } from '../src/render/facade.js';
import { groundMaterial } from '../src/render/groundshader.js';
import { KIND } from '../src/render/paving.js';

// What WebGL 2 promises everywhere, less what three.js, the lamps and the haze take of it.
const ROWS = 224 - 60; const LANES = 15 - 4;
const SIZE = { mat4: 4, mat3: 3, mat2: 2 };
// Everything the shader itself declares, in rows: four numbers at most, and a small one takes a whole row as well.
function declared(code, word) {
  const out = {}; const bare = code.replace(/\/\*[^]*?\*\/|\/\/.*$/gm, '');
  for (const [, type, names] of bare.matchAll(new RegExp(`\\b${word}\\s+(?:highp\\s+|mediump\\s+|lowp\\s+)?(\\w+)\\s+([^;()]+);`, 'g'))) if (!/sampler/i.test(type)) for (const n of names.split(',')) { const [, name, many] = n.trim().match(/^(\w+)\s*(?:\[\s*(\w+)\s*\])?$/); out[name] = (SIZE[type] ?? 1) * (many === undefined ? 1 : +many); assert.ok(out[name] > 0, `${name}: how many?`); }
  return out;
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
function compile(m) { const s = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: ShaderLib.standard.fragmentShader }; const before = declared(s.fragmentShader, 'uniform'); m.onBeforeCompile(s); const uniforms = declared(s.fragmentShader, 'uniform'); for (const k in before) delete uniforms[k]; const lanes = declared(s.fragmentShader, 'varying'); delete lanes.vViewPosition; return { ...s, own: uniforms, lanes }; }

const city = buildCity(); const map = { w: 4, h: 4 }; const pave = { fine: true, relief: true };
const all = { ground: groundMaterial({ map, city, pave }), ribbons: groundMaterial({ map, pave, over: true }), ...Object.fromEntries(Object.entries(materials({})).filter(([, m]) => m.isMeshStandardMaterial)) };

for (const [name, m] of Object.entries(all)) test(`the shader of ${name} fits in a phone`, () => {
  const { own, lanes } = compile(m); assert.ok(sum(own) > 2 && sum(lanes) > 1, 'counted something'); assert.ok(sum(own) <= ROWS, `${sum(own)} rows of ${ROWS}: ${JSON.stringify(own)}`); assert.ok(sum(lanes) <= LANES, `${sum(lanes)} lanes of ${LANES}: ${JSON.stringify(lanes)}`);
});
test('every table is as long as the shader says', () => {
  for (const [name, m] of Object.entries(all)) { const { own, uniforms } = compile(m); for (const [k, n] of Object.entries(own)) if (n > 1 && Array.isArray(uniforms[k]?.value)) { const v = uniforms[k].value; const length = typeof v[0] === 'number' ? v.length / (k === 'SPAN' ? 2 : 4) : v.length; assert.equal(length, n, `${name}: ${k}`); } }
});
test('every block has its paving: what lies in front of the fronts, and what behind them', () => {
  const { uniforms } = compile(all.ground); const v = uniforms.uPlot.value; const read = ({ x, y, z, w }) => ({ dir: [x, y], walk: z & 31, front: (z >> 5) & 31, back: z >> 10, from: Math.abs(w), open: w < 0 }); assert.equal(v.length, city.blocks.length + 1);
  const sea = read(v.at(-1)); assert.deepEqual([sea.walk, sea.front, sea.back, sea.from, sea.open], [KIND.tiles, KIND.setts, KIND.polder, 999, true]); let n = 0;
  for (const b of city.blocks) { const p = read(v[b.id]); assert.ok(Math.abs(Math.hypot(...p.dir) - 1) < 1e-9); assert.equal(p.open, false); if (b.kind === 'oud') { n++; assert.deepEqual([p.walk, p.front, p.back, p.from], [KIND.geel, KIND.geel, KIND.grass, 12.5]); } if (b.kind === 'gracht') assert.deepEqual([p.walk, p.front, p.back, p.from], [KIND.setts, KIND.setts, KIND.setts, 999]); } assert.ok(n > 0);
});
