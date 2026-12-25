// All street furniture, one or two meshes per kind: near by in full detail, farther off in a plain version, beyond that not at all.
import * as THREE from 'three';
import { Smith } from './smith.js';

const M = new THREE.Matrix4(); const L = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
const SIDE = 0.35; // cosine of half the widest view, with room to turn a little before the lists are made anew

class Kind {
  constructor(name, def) { this.name = name; this.near = 38; this.far = 150; this.shadow = true; Object.assign(this, def); this.items = []; this.dirty = true; }
  build(scene, skins, prints) {
    const n = this.items.length; const make = (g, skin, matrix, look) => { g.setAttribute('look', look); const m = new THREE.InstancedMesh(g, skin, n); m.instanceMatrix = matrix; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = this.name; scene.add(m); return m; };
    const buffers = () => [new THREE.InstancedBufferAttribute(new Float32Array(n * 16), 16), new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)].map((b) => b.setUsage(THREE.DynamicDrawUsage));
    const pane = new Smith(); const fine = new Smith(true, pane); this.make(fine, prints); const plain = new Smith(false); this.make(plain, prints);
    const near = this.fineBuffers = buffers(); const all = this.plainBuffers = buffers(); this.fine = make(fine.build(), skins.solid, ...near); this.fine.layers.set(1); this.fine.geometry.computeBoundingBox(); this.box = this.fine.geometry.boundingBox; this.plain = make(plain.build(), skins.solid, ...all); this.plain.castShadow = this.shadow;
    if (pane.size) { this.glass = make(pane.build(), skins.glass, ...near); this.glass.layers.set(1); this.glass.renderOrder = 2; }
    // The plain list starts with what is far away. Shadows and reflections take the whole list, the picture itself only that first part.
    this.plain.onBeforeRender = (r, s, camera) => { this.plain.count = camera.layers.mask & 2 ? this.away : this.total; }; this.plain.onBeforeShadow = () => { this.plain.count = this.total; };
  }
  sort(x, y, z, fx, fz, side, detail) {
    const near = (this.near * detail) ** 2; const far = (this.far * (0.4 + 0.6 * detail)) ** 2; const close = []; const [am, al] = this.plainBuffers; const [bm, bl] = this.fineBuffers; let n = 0; let c = 0; this.dirty = false;
    const put = (m, l, i, o) => { m.array.set(o.m, i * 16); l.array.set(o.look, i * 4); };
    for (const o of this.items) { const dx = o.m[12] - x; const dy = o.m[13] - y; const dz = o.m[14] - z; const d = dx * dx + dy * dy + dz * dz; if (d > far) continue; const ahead = dx * fx + dz * fz - Math.sqrt(d) * side; if (ahead < -25 - y) continue; if (d < near) { close.push(o); if (ahead > -7 - y) put(bm, bl, c++, o); } else put(am, al, n++, o); }
    close.forEach((o, i) => put(am, al, n + i, o)); this.away = n; this.total = n + close.length; this.fine.count = c; this.fine.visible = c > 0; this.plain.visible = this.total > 0; if (this.glass) { this.glass.count = c; this.glass.visible = c > 0; }
    for (const [b, k] of [[am, this.total], [al, this.total], [bm, c], [bl, c]]) if (k) { b.clearUpdateRanges(); b.addUpdateRange(0, k * b.itemSize); b.needsUpdate = true; }
  }
}

export class Stock {
  constructor(defs, prints, q) { this.defs = defs; this.prints = prints; this.q = q; this.kinds = new Map(); this.x = 1e9; this.z = this.fx = this.fz = 0; }
  // A thing. color: for the parts that take their own; print: [the picture it was made with, the one it gets]; state: which of its lamps burns; parts: things fixed to it.
  put(kind, x, y, z, yaw = 0, { color = 0xffffff, print, state = 9, scale = 1, pitch = 0, roll = 0, ...rest } = {}) {
    if (!this.kinds.has(kind)) this.kinds.set(kind, new Kind(kind, this.defs[kind])); const k = this.kinds.get(kind); const seed = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
    const o = { x, y, z, yaw, pitch, roll, scale, kind, set: k, hit: false, parts: [], m: new Float32Array(16), look: Float32Array.of(...(print ? this.prints.shift(...print) : [0, 0]), color, state + seed * 0.98), ...rest }; k.items.push(o); this.place(o); return o;
  }
  // Something fixed to another thing: it goes where that goes.
  fix(parent, kind, x, y, z, yaw = 0, o = {}) { const p = this.put(kind, x, y, z, yaw, o); p.local = Array.from(p.m); parent.parts.push(p); this.place(parent); return p; }
  place(o) {
    M.compose(V.set(o.x, o.y, o.z), Q.setFromEuler(E.set(o.pitch, o.yaw, o.roll, 'YXZ')), typeof o.scale === 'number' ? S.setScalar(o.scale) : S.set(...o.scale)); o.m.set(M.elements); o.set.dirty = true;
    for (const p of o.parts) { p.m.set(L.fromArray(p.local).premultiply(M).elements); p.set.dirty = true; }
  }
  // How far below its foot a thing reaches as it is turned now.
  lowest(o) { const { min, max } = o.set.box; M.makeRotationFromEuler(E.set(o.pitch, o.yaw, o.roll, 'YXZ')); const e = M.elements; let y = Infinity; for (let k = 0; k < 8; k++) y = Math.min(y, e[1] * (k & 1 ? max.x : min.x) + e[5] * (k & 2 ? max.y : min.y) + e[9] * (k & 4 ? max.z : min.z)); return y; }
  state(o, s) { if (Math.floor(o.look[3]) !== s) { o.look[3] += s - Math.floor(o.look[3]); o.set.dirty = true; } }
  build(scene, skins) {
    for (const k of this.kinds.values()) k.build(scene, skins, this.prints.at);
    // The first to look, for the reflection or the picture itself, has the lists made for where it stands.
    const then = scene.onBeforeRender; scene.onBeforeRender = (...a) => { then.apply(scene, a); this.sort(a[2]); };
  }
  sort(camera) {
    const e = camera.matrixWorld.elements; const flat = Math.hypot(e[8], e[10]); const fx = -e[8] / (flat || 1); const fz = -e[10] / (flat || 1); const all = Math.hypot(e[12] - this.x, e[14] - this.z) > 1.5 || fx * this.fx + fz * this.fz < 0.997 || Math.abs(Math.abs(e[13]) - this.y) > 2 || this.q.detail !== this.detail;
    if (all) { this.x = e[12]; this.y = Math.abs(e[13]); this.z = e[14]; this.fx = fx; this.fz = fz; this.side = flat > 0.5 ? SIDE : -9; this.detail = this.q.detail; }
    for (const k of this.kinds.values()) if (all || k.dirty) k.sort(this.x, this.y, this.z, this.fx, this.fz, this.side, this.detail);
  }
}
