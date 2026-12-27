// All street furniture, two to four meshes per kind: near by in full detail, farther off in a plain version, large things a long way off as little more than their outline, beyond that not at all.
import * as THREE from 'three';
import { Smith } from './smith.js';
import { DISSOLVE } from './finish.js';
import { bulk } from './bulk.js';
import { OVER } from './materials.js';
import { WATER_Y } from '../world/surface.js';

const M = new THREE.Matrix4(); const L = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const S = new THREE.Vector3();
const SIDE = 0.35; // cosine of half the widest view, with room to turn a little before the lists are made anew
const MIDDLE = 110; // as far as this the plain version is good for: the box of the shadow map ends there, so that only the plain ones need to be drawn into it
const SLACK = 2.5; // the lists are made anew when the camera has moved a metre and a half, and hold what may come into sight until then
const SHADE = 0.55; // how dark the ground is right at the foot of a thing; none for what stands on thin legs far apart

// The dark that gathers on the ground round whatever stands there, all of it in one mesh. The shadow map is too coarse for it, and in the shade there is none.
class Shade {
  constructor(scene, n) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    [this.spot, this.form] = ['spot', 'form'].map((name) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; });
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      ...OVER, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      // spot: where, and how dark; form: half its width and depth, which way it faces, and from how far it is seen.
      vertexShader: /* glsl */`attribute vec4 spot, form; varying vec2 vAt; flat varying vec4 vForm;
        void main() {
          float soft = clamp(min(form.x, form.y) * 1.4 + .07, .1, .4), s = sin(form.z), c = cos(form.z); vAt = position.xz * (form.xy + soft); vForm = vec4(form.xy, soft, spot.w * (1. - smoothstep(.7, 1., distance(cameraPosition, spot.xyz) / form.w)));
          gl_Position = projectionMatrix * viewMatrix * vec4(spot.xyz + vec3(vAt.x * c + vAt.y * s, .012, vAt.y * c - vAt.x * s), 1.);
        }`,
      fragmentShader: /* glsl */`varying vec2 vAt; flat varying vec4 vForm;
        void main() { float r = min(vForm.x, vForm.y) * .7; vec2 q = abs(vAt) - vForm.xy + r; float d = 1. - clamp((length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r) / vForm.z, 0., 1.); gl_FragColor = vec4(.004, .006, .01, vForm.w * d * d); }`,
    })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.layers.set(1); scene.add(m);
  }
  // Under everything that is near by and still stands.
  show(kinds) {
    const { array: p } = this.spot; const { array: f } = this.form; let n = 0;
    for (const { shade, foot, close, clear } of kinds) if (shade) for (const o of close) {
      if (o.hit || o.local) continue; const s = Math.sin(o.yaw); const c = Math.cos(o.yaw); const [x, z, w, d] = foot.map((v) => v * (o.scale[0] ?? o.scale)); p[n] = o.x + x * c + z * s; p[n + 1] = o.y; p[n + 2] = o.z - x * s + z * c; p[n + 3] = shade; f[n] = w; f[n + 1] = d; f[n + 2] = o.yaw; f[n + 3] = clear; n += 4;
    }
    this.g.instanceCount = n / 4; if (n) for (const b of [this.spot, this.form]) { b.clearUpdateRanges(); b.addUpdateRange(0, n); b.needsUpdate = true; }
  }
}

class Kind {
  constructor(name, def) { this.name = name; this.near = 38; this.far = 150; this.shadow = true; Object.assign(this, def); this.shade ??= this.shadow ? SHADE : 0; this.items = []; this.dirty = true; }
  build(scene, skins, prints) {
    const n = this.items.length; const make = (g, skin, [matrix, look, reach]) => { g.setAttribute('look', look); g.setAttribute('reach', reach); const m = new THREE.InstancedMesh(g, skin, n); m.instanceMatrix = matrix; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = this.name; scene.add(m); return m; };
    // Where each thing stands, how it looks, and one number for all of them: from how far this version is to be seen.
    const buffers = () => [...[16, 4].map((k) => new THREE.InstancedBufferAttribute(new Float32Array(n * k), k).setUsage(THREE.DynamicDrawUsage)), new THREE.InstancedBufferAttribute(new Float32Array(1), 1, false, 1e6)];
    const shape = (level, glass) => { const s = new Smith(level, glass); this.make(s, prints); return s.build(); };
    const pane = new Smith(); this.fineList = buffers(); this.plainList = buffers(); this.fine = make(shape(0, pane), skins.solid, this.fineList); this.fine.layers.set(1); this.fine.geometry.computeBoundingBox(); this.box = this.fine.geometry.boundingBox; this.plain = make(shape(1), skins.solid, this.plainList); this.plain.castShadow = this.shadow;
    if (this.far > MIDDLE * 1.4) { this.crudeList = buffers(); this.crude = make(shape(2), skins.solid, this.crudeList); }
    this.foot = this.under();
    if (pane.size) { this.glass = make(pane.build(), skins.glass, this.fineList); this.glass.layers.set(1); this.glass.renderOrder = 2; }
    // The plain list starts with what the picture itself shows. Shadows and reflections take the whole list, so also what is seen in full detail.
    this.plain.onBeforeRender = (r, s, camera) => { this.plain.count = camera.layers.mask & 2 ? this.away : this.total; }; this.plain.onBeforeShadow = () => { this.plain.count = this.total; };
  }
  // The middle and half the size of what it covers of the ground: all that lies lower than half a metre.
  under() { const p = this.plain.geometry.attributes.position.array; const a = [1e9, 1e9]; const b = [-1e9, -1e9]; for (let i = 0; i < p.length; i += 3) if (p[i + 1] < this.box.min.y + 0.5) for (const k of [0, 1]) { a[k] = Math.min(a[k], p[i + k * 2]); b[k] = Math.max(b[k], p[i + k * 2]); } return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; }
  // Fills the lists for a camera at x, y, z that looks along fx, fz. A version dissolves over the last part of its reach while the next one is already there behind it.
  sort(x, y, z, fx, fz, side, detail) {
    const far = this.far * (0.4 + 0.6 * detail); const near = this.near * detail; const mid = this.crude ? Math.min(far, MIDDLE) : far; const close = this.close = []; let c = 0; let n = 0; let e = 0; this.dirty = false;
    const put = ([m, l], i, o) => { m.array.set(o.m, i * 16); l.array.set(o.look, i * 4); }; const from = (r) => r * (1 - DISSOLVE) - SLACK; this.clear = from(near);
    for (const o of this.items) {
      const dx = o.m[12] - x; const dy = o.m[13] - y; const dz = o.m[14] - z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > far + SLACK) continue; const ahead = dx * fx + dz * fz - d * side; if (ahead < -25 - y) continue;
      if (d < near + SLACK && ahead > -7 - y) put(this.fineList, c++, o); if (d < this.clear) close.push(o); else if (d < mid + SLACK) put(this.plainList, n++, o); if (this.crude && d > from(mid)) put(this.crudeList, e++, o);
    }
    close.forEach((o, i) => put(this.plainList, n + i, o)); this.away = n; this.total = n + close.length;
    for (const [m, b, k, reach] of [[this.fine, this.fineList, c, near], [this.glass, null, c], [this.plain, this.plainList, this.total, mid], [this.crude, this.crudeList, e, far]]) {
      if (!m) continue; m.count = k; m.visible = k > 0; if (!b || !k) continue; if (b[2].array[0] !== reach) { b[2].array[0] = reach; b[2].needsUpdate = true; }
      for (const a of b.slice(0, 2)) { a.clearUpdateRanges(); a.addUpdateRange(0, k * a.itemSize); a.needsUpdate = true; }
    }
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
  // What somebody on foot bumps into, as boxes that name the thing they belong to. floor(x, z): how high the ground lies; what hangs overhead is in nobody's way.
  solids(floor) {
    const out = []; for (const k of this.kinds.values()) if (k.solid !== false) { const parts = bulk(k.plain.geometry); for (const o of k.items) if (!o.local && parts.length && o.y - Math.max(floor(o.x, o.z), WATER_Y) < 0.9) { const s = Math.sin(o.yaw); const c = Math.cos(o.yaw); const [u, v, w] = typeof o.scale === 'number' ? [o.scale, o.scale, o.scale] : o.scale; for (const p of parts) out.push({ x: o.x + p.x * u * c + p.z * w * s, z: o.z - p.x * u * s + p.z * w * c, hx: p.hx * u, hz: p.hz * w, top: o.y + p.top * v, yaw: o.yaw, kind: 'thing', of: o }); } }
    return out;
  }
  // How far below its foot a thing reaches as it is turned now.
  lowest(o) { const { min, max } = o.set.box; M.makeRotationFromEuler(E.set(o.pitch, o.yaw, o.roll, 'YXZ')); const e = M.elements; let y = Infinity; for (let k = 0; k < 8; k++) y = Math.min(y, e[1] * (k & 1 ? max.x : min.x) + e[5] * (k & 2 ? max.y : min.y) + e[9] * (k & 4 ? max.z : min.z)); return y; }
  state(o, s) { if (Math.floor(o.look[3]) !== s) { o.look[3] += s - Math.floor(o.look[3]); o.set.dirty = true; } }
  build(scene, skins) {
    let n = 0; for (const k of this.kinds.values()) { k.build(scene, skins, this.prints.at); if (k.shade) n += k.items.length; } this.ground = new Shade(scene, n);
    // The first to look, for the reflection or the picture itself, has the lists made for where it stands.
    const then = scene.onBeforeRender; scene.onBeforeRender = (...a) => { then.apply(scene, a); this.sort(a[2]); };
  }
  sort(camera) {
    const e = camera.matrixWorld.elements; const flat = Math.hypot(e[8], e[10]); const fx = -e[8] / (flat || 1); const fz = -e[10] / (flat || 1); const all = Math.hypot(e[12] - this.x, e[14] - this.z) > 1.5 || fx * this.fx + fz * this.fz < 0.997 || Math.abs(Math.abs(e[13]) - this.y) > 2 || this.q.detail !== this.detail;
    if (all) { this.x = e[12]; this.y = Math.abs(e[13]); this.z = e[14]; this.fx = fx; this.fz = fz; this.side = flat > 0.5 ? SIDE : -9; this.detail = this.q.detail; }
    let fresh = false; for (const k of this.kinds.values()) if (all || k.dirty) { k.sort(this.x, this.y, this.z, this.fx, this.fz, this.side, this.detail); fresh = true; } if (fresh) this.ground.show(this.kinds.values());
  }
}
