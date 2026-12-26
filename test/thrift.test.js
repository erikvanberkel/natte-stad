// The page lets go of what the graphics card has, and of nothing else.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { SHEET, release, rich, spend } from '../src/render/thrift.js';
import { Sheet } from '../src/render/prints.js';
import { Prints } from '../src/render/stonework.js';
import { wires } from '../src/render/tramway.js';

const upload = (g) => { for (const a of [...Object.values(g.attributes), g.index]) a?.onUploadCallback?.(); }; // what three.js calls once the card has the data
const box = () => new THREE.BoxGeometry(2, 4, 6);

test('nothing goes before the graphics card has it, and then the numbers are gone but not their count', () => {
  const g = box(); const m = new THREE.Mesh(g); const { count } = g.attributes.position; release(new THREE.Group().add(m)); assert.ok(g.attributes.position.array && g.index.array); upload(g); assert.equal(g.attributes.position.array, null); assert.equal(g.attributes.uv.array, null); assert.equal(g.index.array, null); assert.equal(g.attributes.position.count, count); assert.equal(g.index.count, 36);
});
test('how large a shape is stays known, or it could not be left out when it is out of sight', () => {
  const g = box(); const twin = new THREE.BufferGeometry(); twin.setAttribute('position', g.attributes.position); twin.setIndex(g.index); const m = new THREE.Group().add(new THREE.Mesh(g), new THREE.Mesh(twin)); release(m); upload(g);
  for (const o of m.children) { const f = new THREE.Frustum(); assert.equal(f.intersectsObject(o), true); assert.ok(Math.abs(o.geometry.boundingSphere.radius - Math.sqrt(14)) < 1e-6); }
  const many = new THREE.InstancedMesh(box(), undefined, 2); release(many); upload(many.geometry); many.computeBoundingSphere(); assert.ok(many.boundingSphere.radius > 3);
});
test('what changes while playing is kept', () => {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(8), 4)); const b = new THREE.InterleavedBuffer(new Float32Array(12), 4); g.setAttribute('mix', new THREE.InterleavedBufferAttribute(b, 2, 0));
  release(new THREE.Mesh(g)); upload(g); assert.ok(g.attributes.position.array && g.attributes.at.array && b.array); const many = new THREE.InstancedMesh(box(), undefined, 3); release(many); upload(many.geometry); assert.ok(many.instanceMatrix.array);
});
test('a wire still drops when its mast is knocked over', () => {
  const o = {}; const mesh = wires([{ a: [0, 7, 0], b: [10, 7, 0], r: 0.01, o }]); release(mesh); upload(mesh.geometry); mesh.userData.drop(o, 0); assert.ok(mesh.geometry.attributes.position.array[1] < 0.1);
});
test('a drawing or a table goes when the card has it', () => {
  const canvas = { width: 2048, height: 1024, getContext() {} }; const t = spend(new THREE.CanvasTexture(canvas)); assert.equal(canvas.width, 2048); t.onUpdate(t); assert.deepEqual([canvas.width, canvas.height], [0, 0]);
  const d = spend(new THREE.DataTexture(new Uint8Array(16), 2, 2)); assert.ok(d.image.data); d.onUpdate(d); assert.equal(d.image.data, null); assert.equal(d.image.width, 2);
});
test('sheets on a phone are half as wide and high, and everything is in the same place on them', () => {
  const was = globalThis.document; const drawn = []; const pen = new Proxy({}, { get: (o, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'scale' ? (x) => drawn.push(x) : o[k] ?? (() => {})), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen }) };
  try {
    const make = () => { const s = new Sheet(2048, 1280); for (const n of ['a', 'b', 'c']) s.put(n, 340, 68, () => {}); s.fill(); const p = new Prints(); const cell = p.cell('x', 512, 96, () => {}); return { s, p, cell }; }; const a = make(); SHEET.k = 0.5; const b = make();
    assert.deepEqual([a.s.canvas.width, a.s.canvas.height, a.p.canvas.width, a.p.canvas.height], [2048, 1280, 2048, 4096]); assert.deepEqual([b.s.canvas.width, b.s.canvas.height, b.p.canvas.width, b.p.canvas.height], [1024, 640, 1024, 2048]); assert.deepEqual(b.s.at, a.s.at); assert.ok(drawn.includes(0.5));
    a.cell.flat().forEach((v, i) => assert.ok(Math.abs(v - b.cell.flat()[i]) < 0.0005)); b.p.texture().onUpdate(); assert.equal(b.p.canvas.width, 0); assert.ok(b.p.cell('x', 512, 96, () => {}) === b.cell, 'where it lies is still known');
  } finally { SHEET.k = 1; globalThis.document = was; }
});
test('phones and tablets take the small pictures whatever level is chosen', () => { assert.equal(rich({ detail: 1 }), true); assert.equal(rich({ detail: 0.3 }), false); assert.equal(rich({ detail: 1, small: true }), false); });

test('the painting in the market hall is the same one on a phone, only with fewer dots', async () => {
  const { harvest } = await import('../src/render/mural.js'); const { SHEET } = await import('../src/render/thrift.js'); const old = globalThis.document;
  const paint = (k) => {
    const calls = []; let size = 0; const pen = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (...a) => { calls.push([n, ...a.filter((v) => typeof v === 'number')]); return { addColorStop() {} }; }), set: (o, n, v) => { o[n] = v; return true; } });
    globalThis.document = { createElement: () => ({ getContext: () => pen, set width(v) { size = v; }, get width() { return size; }, height: 0 }) }; SHEET.k = k; try { harvest(); } finally { SHEET.k = 1; globalThis.document = old; } return { calls, size };
  };
  const [full, half] = [paint(1), paint(0.5)]; assert.deepEqual([full.size, half.size], [2048, 1024]); assert.ok(full.calls.length > 1000); assert.deepEqual(half.calls[0], ['scale', 0.5, 0.5]); assert.deepEqual(half.calls.slice(1), full.calls);
});
