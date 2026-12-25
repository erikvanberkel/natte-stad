// Cars, vans, bicycles, trams and the helicopter.
import * as THREE from 'three';
import { Geo } from './geo.js';

const GLASS = { color: 0x11181d, rough: 0.08, metal: 0.6 };
const DARK = { color: 0x16181a, rough: 0.8 };
const HEAD = { color: 0xfff2d0, glow: -3.2, rough: 0.1 };
const TAIL = { color: 0xc4140c, glow: -0.9, rough: 0.2 };
const PLATE = { color: 0xf2c230, rough: 0.5 };

// Side profile per body: [z from rear to front as share of length, bottom, top], then the cabin.
const BODY = {
  hatch: { hood: 0.92, belt: 0.95, roof: 1.5, cab: [-0.46, -0.36, 0.06, 0.27] },
  sedan: { hood: 0.88, belt: 0.92, roof: 1.42, cab: [-0.33, -0.17, 0.08, 0.26] },
  estate: { hood: 0.88, belt: 0.92, roof: 1.46, cab: [-0.47, -0.4, 0.08, 0.26] },
  suv: { hood: 1.1, belt: 1.16, roof: 1.84, cab: [-0.47, -0.41, 0.1, 0.24] },
  sport: { hood: 0.74, belt: 0.8, roof: 1.18, cab: [-0.36, -0.12, 0.04, 0.27] },
  limo: { hood: 0.9, belt: 0.94, roof: 1.44, cab: [-0.38, -0.27, 0.14, 0.27] },
};
BODY.taxi = BODY.sedan; BODY.wacht = BODY.estate;

function section(z, w, y0, y1, taper = 0.93) {
  return [z, [[-w * 0.9, y0], [-w, y0 + 0.14], [-w, (y0 + y1) * 0.56], [-w * taper, y1], [w * taper, y1], [w, (y0 + y1) * 0.56], [w, y0 + 0.14], [w * 0.9, y0]]];
}

export function vehicleGeometry(type, spec, color) {
  const g = new Geo();
  const W = spec.w / 2; const L = spec.l;
  const paint = { color, rough: 0.28, metal: 0.35 };
  if (spec.bike) return bike(g, type, color).build();
  if (BODY[type]) {
    const b = BODY[type]; const y0 = type === 'suv' ? 0.36 : 0.24;
    g.loft([
      section(-L * 0.5, W * 0.86, y0 + 0.12, b.belt - 0.12), section(-L * 0.47, W * 0.96, y0, b.belt - 0.02), section(-L * 0.3, W, y0, b.belt),
      section(L * 0.24, W, y0, b.belt - 0.01), section(L * 0.42, W * 0.96, y0, b.hood - 0.08), section(L * 0.485, W * 0.9, y0 + 0.04, b.hood - 0.2), section(L * 0.5, W * 0.82, y0 + 0.1, b.hood - 0.32),
    ], paint);
    const [r0, r1, f1, f0] = b.cab.map((k) => k * L); const by = b.belt - 0.03; const ry = b.roof; const wb = W * 0.93; const wt = W * 0.74;
    const A = [[-wb, by, r0], [wb, by, r0], [wb, by, f0], [-wb, by, f0]]; const T = [[-wt, ry, r1], [wt, ry, r1], [wt, ry, f1], [-wt, ry, f1]];
    g.quad(A[1], A[0], T[0], T[1], GLASS); g.quad(A[3], A[2], T[2], T[3], GLASS); g.quad(A[2], A[1], T[1], T[2], GLASS); g.quad(A[0], A[3], T[3], T[0], GLASS);
    g.quad([-wt, ry, f1], [wt, ry, f1], [wt, ry, r1], [-wt, ry, r1], paint);
    g.quad([-wt * 0.9, ry + 0.05, f1 - 0.12], [wt * 0.9, ry + 0.05, f1 - 0.12], [wt * 0.9, ry + 0.05, r1 + 0.12], [-wt * 0.9, ry + 0.05, r1 + 0.12], paint);
    for (const s of [0, 1, 2, 3]) g.beam(A[s], T[s], 0.09, paint);
    const m = (r0 + f0) / 2 - 0.05; for (const s of [-1, 1]) { g.beam([s * wb, by, m], [s * wt, ry, (r1 + f1) / 2], 0.09, paint); g.beam([s * wt, ry, r1], [s * wt, ry, f1], 0.08, paint); g.box(s * (W + 0.09), b.belt - 0.02, f0 - 0.35, 0.18, 0.15, 0.12, paint); }
    lights(g, W, L, b.hood - 0.36, b.belt - 0.32);
    arches(g, W, L, type === 'suv' ? 0.42 : 0.37);
    if (type === 'sport') { g.box(0, 0.98, -L * 0.45, W * 1.8, 0.05, 0.32, DARK); for (const s of [-1, 1]) g.box(s * 0.6, 0.76, -L * 0.45, 0.06, 0.24, 0.2, DARK); }
    if (type === 'taxi') g.box(0, ry + 0.05, 0.1, 0.62, 0.18, 0.2, { color: 0x3ce0ff, glow: -2 });
    if (type === 'hatch' && color === 0xf2b632) for (const s of [-1, 1]) g.box(s * 0.32, b.hood - 0.02, L * 0.33, 0.16, 0.025, L * 0.26, { color: 0x24292c });
    if (type === 'wacht') { livery(g, W, L, 0.5, 0.8); bar(g, ry + 0.05, -0.1, W); }
  } else if (type === 'van' || type === 'wachtbus') {
    const H = spec.h;
    g.loft([section(-L * 0.5, W * 0.97, 0.34, H - 0.05, 0.94), section(L * 0.2, W, 0.34, H, 0.94)], paint);
    g.loft([section(L * 0.2, W, 0.34, 1.25), section(L * 0.44, W * 0.97, 0.34, 1.12), section(L * 0.5, W * 0.86, 0.42, 0.9)], paint);
    const f = [L * 0.2, L * 0.37]; const w2 = W * 0.9;
    g.quad([-w2, 1.2, f[1]], [w2, 1.2, f[1]], [w2, H - 0.1, f[0]], [-w2, H - 0.1, f[0]], GLASS);
    for (const s of [-1, 1]) { const q = [[s * w2, 1.2, f[1]], [s * w2, 1.2, f[0] - 0.1], [s * w2, H - 0.1, f[0]]]; if (s > 0) g.tri(q[0], q[1], q[2], GLASS); else g.tri(q[1], q[0], q[2], GLASS); g.box(s * (W + 0.005), 1.35, L * 0.08, 0.02, 0.6, 0.95, GLASS); }
    lights(g, W, L, 0.72, 1.0); arches(g, W, L, 0.38);
    if (type === 'wachtbus') { livery(g, W, L, 0.75, 1.15); bar(g, H, L * 0.12, W); }
  } else if (type === 'truck' || type === 'spuit') {
    const H = spec.h; const cz = L * 0.5 - 2.1;
    g.box(0, 0.5, -0.1, W * 1.1, 0.25, L * 0.94, DARK);
    g.loft([section(cz, W * 0.98, 0.5, 2.55), section(L * 0.47, W * 0.98, 0.5, 2.5), section(L * 0.5, W * 0.93, 0.6, 1.5)], type === 'truck' ? { ...paint } : { color: 0xf2f4f3, rough: 0.3 });
    g.quad([-W * 0.88, 1.5, L * 0.503], [W * 0.88, 1.5, L * 0.503], [W * 0.86, 2.42, L * 0.476], [-W * 0.86, 2.42, L * 0.476], GLASS);
    for (const s of [-1, 1]) g.box(s * (W * 0.985), 1.5, L * 0.5 - 1.15, 0.03, 0.75, 0.9, GLASS);
    if (type === 'truck') g.box(0, 0.75, (cz - 0.15 - L / 2) / 2, W * 2, H - 0.75, L / 2 + cz - 0.15, { color: 0xd8d5ca, rough: 0.6 });
    else {
      g.box(0, 0.75, (cz - 0.2 - L / 2) / 2, W * 1.9, 1.9, L / 2 + cz - 0.2, { color: 0x1f6f8b, rough: 0.3, metal: 0.3 });
      livery(g, W, L, 1.0, 1.5); g.cyl(0, 2.6, cz - 1, 0.5, 0.4, 0.35, 10, DARK); g.beam([0, 3, cz - 1], [0, 3.15, cz + 1], 0.26, DARK); bar(g, 2.56, L * 0.36, W);
    }
    lights(g, W, L, 0.75, 0.75); arches(g, W, L, 0.5);
  }
  return g.build();
}
function lights(g, W, L, yh, yt) {
  for (const s of [-1, 1]) { g.box(s * W * 0.66, yh, L * 0.488, W * 0.4, 0.16, 0.09, HEAD); g.box(s * W * 0.72, yt, -L * 0.492, W * 0.34, 0.16, 0.07, TAIL); }
  g.box(0, 0.42, L * 0.5, 0.5, 0.11, 0.03, PLATE); g.box(0, 0.55, -L * 0.502, 0.5, 0.11, 0.03, PLATE); g.box(0, 0.27, L * 0.48, W * 1.7, 0.13, 0.14, DARK); g.box(0, 0.27, -L * 0.49, W * 1.75, 0.15, 0.1, DARK);
}
function arches(g, W, L, r) {
  for (const s of [-1, 1]) for (const z of [L * 0.31, -L * 0.3]) for (let k = 0; k < 9; k++) {
    const a = Math.PI * (k / 9); const b = Math.PI * ((k + 1) / 9); const R = r + 0.07; const x = s * (W + 0.006);
    const p = [[x, 0.18, z], [x, 0.3 + Math.sin(a) * R, z + Math.cos(a) * R], [x, 0.3 + Math.sin(b) * R, z + Math.cos(b) * R]];
    if (s > 0) g.tri(p[0], p[2], p[1], DARK); else g.tri(p[0], p[1], p[2], DARK);
  }
}
// Teal and yellow blocks: the Stadswacht's own colours.
function livery(g, W, L, y0, y1) {
  const n = Math.round(L / 0.55); const h = (y1 - y0) / 2;
  for (let k = 1; k < n - 1; k++) for (const r of [0, 1]) for (const s of [-1, 1]) g.box(s * (W + 0.004), y0 + r * h, -L / 2 + (k + 0.5) * (L / n), 0.02, h, L / n, { color: (k + r) % 2 ? 0x12776f : 0xe6e04a, rough: 0.35, glow: -0.12 });
}
function bar(g, y, z, W) { g.box(0, y, z, W * 1.3, 0.13, 0.28, { color: 0x1c2a55, rough: 0.1 }); }
function bike(g, type, color) {
  const o = { color, rough: 0.35, metal: 0.4 }; const c = { color: 0xb9bdbf, metal: 0.8, rough: 0.3 };
  const zr = -0.55; const zf = type === 'bakfiets' ? 1.0 : 0.55; const zh = type === 'bakfiets' ? 0.3 : 0.4;
  g.beam([0, 0.36, 0], [0, 0.92, -0.28], 0.045, o); g.beam([0, 0.36, 0], [0, 0.34, zr], 0.03, o); g.beam([0, 0.85, -0.25], [0, 0.34, zr], 0.03, o);
  g.beam([0, 0.36, 0], [0, 0.82, zh], 0.05, o); g.beam([0, 1.04, zh - 0.05], [0, 0.34, type === 'bakfiets' ? zh + 0.12 : zf], 0.045, o);
  g.beam([-0.27, 1.06, zh - 0.14], [0, 1.06, zh - 0.02], 0.035, c); g.beam([0.27, 1.06, zh - 0.14], [0, 1.06, zh - 0.02], 0.035, c);
  g.box(0, 0.93, -0.32, 0.16, 0.07, 0.26, DARK); g.box(0, 0.7, zr - 0.02, 0.14, 0.03, 0.42, c); g.box(0, 0.62, zf - 0.1, 0.06, 0.08, 0.05, HEAD); g.box(0, 0.62, zr - 0.3, 0.06, 0.06, 0.04, TAIL);
  if (type === 'bakfiets') { g.box(0, 0.34, 0.72, 0.72, 0.5, 0.72, { color: 0x9a6b3c, rough: 0.8, top: 0x3a2a1c }); g.beam([0, 0.36, 0], [0, 0.34, zf], 0.05, o); }
  return g;
}
function wheelGeo(r, w, bikeWheel) {
  const g = new Geo();
  if (bikeWheel) {
    for (let k = 0; k < 16; k++) { const a = (k / 16) * 6.283; const b = ((k + 1) / 16) * 6.283; g.beam([0, Math.cos(a) * r, Math.sin(a) * r], [0, Math.cos(b) * r, Math.sin(b) * r], 0.045, DARK); if (k % 2) g.beam([0, 0, 0], [0, Math.cos(a) * r, Math.sin(a) * r], 0.008, { color: 0xaaaaaa }); }
    return g.build();
  }
  g.mat = new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(w / 2, 0, 0);
  g.cyl(0, 0, 0, r, r, w, 14, { ...DARK, under: true }, false);
  g.mat = null;
  for (const s of [-1, 1]) { for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; g.beam([s * (w / 2 + 0.006), 0, 0], [s * (w / 2 + 0.006), Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66], 0.1, { color: 0xb4b8ba, metal: 0.8, rough: 0.3 }, 0.03); } }
  return g.build();
}

const M = new THREE.Matrix4(); const M2 = new THREE.Matrix4(); const GROUND = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1);

export class VehicleView {
  constructor(scene, solid, q) {
    this.scene = scene; this.solid = solid; this.q = q; this.cache = new Map(); this.map = new Map();
    this.brake = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 0.25, 0.12) });
    this.blue = [new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.4, 9) }), new THREE.MeshBasicMaterial({ color: 0x0a1230 })];
    this.wheels = this.inst(wheelGeo(0.33, 0.22), 420); this.rims = this.inst(wheelGeo(0.33, 0.04, true), 260);
    this.trams = [];
  }
  // Where the body of this vehicle is drawn, leaning and bouncing included. Undefined when it is not drawn.
  frame(v) { return this.map.get(v)?.g.matrix; }
  inst(geo, n) { const m = new THREE.InstancedMesh(geo, this.solid, n); m.frustumCulled = false; m.count = 0; m.castShadow = true; this.scene.add(m); return m; }
  geometry(v) {
    const k = `${v.type}:${v.color}`;
    if (!this.cache.has(k)) this.cache.set(k, vehicleGeometry(v.type, v.spec, v.color));
    return this.cache.get(k);
  }
  make(v) {
    const g = new THREE.Group(); g.rotation.order = 'YXZ';
    const body = new THREE.Mesh(this.geometry(v), this.solid); body.castShadow = true; body.receiveShadow = true; g.add(body);
    const o = { v, g, body, color: v.color, dents: 0, lift: 0 };
    if (!v.spec.bike) {
      const b = new Geo(); const W = v.spec.w / 2; const y = v.type === 'truck' || v.type === 'spuit' ? 0.74 : v.type === 'van' || v.type === 'wachtbus' ? 0.99 : (BODY[v.type]?.belt ?? 1) - 0.33;
      for (const s of [-1, 1]) b.box(s * W * 0.72, y, -v.spec.l * 0.497, W * 0.36, 0.18, 0.07, {});
      o.stop = new THREE.Mesh(b.build(), this.brake); o.stop.visible = false; g.add(o.stop);
    }
    if (v.spec.police) {
      const y = v.type === 'wacht' ? 1.51 : v.type === 'wachtbus' ? v.spec.h : 2.56; const z = v.type === 'wacht' ? -0.1 : v.type === 'wachtbus' ? v.spec.l * 0.12 : v.spec.l * 0.36;
      o.bars = [-1, 1].map((s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.26), this.blue[1]); b.position.set(s * v.spec.w * 0.22, y + 0.08, z); g.add(b); return b; });
    }
    this.scene.add(g);
    return o;
  }
  dent(o) {
    // Push panels in around each impact, on a private copy of the shape.
    if (!o.own) { o.body.geometry = o.body.geometry.clone(); o.own = true; }
    const P = o.body.geometry.attributes.position;
    for (; o.dents < o.v.dents.length; o.dents++) {
      const d = o.v.dents[o.dents];
      const lx = -d.x; const l = Math.hypot(lx, d.z) || 1;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i); const y = P.getY(i); const z = P.getZ(i);
        const q = Math.hypot(x - lx, (y - 0.7) * 0.7, z - d.z);
        if (q > 1.15) continue;
        const f = (1 - q / 1.15) * d.p; const j = Math.sin(x * 31 + y * 17 + z * 23) * 0.3 + 0.8;
        P.setXYZ(i, x - (lx / l) * f * j, y - f * 0.12 * j, z - (d.z / l) * f * j);
      }
    }
    P.needsUpdate = true; o.body.geometry.computeVertexNormals();
  }
  update(game, dt, time) {
    for (const [v, o] of this.map) if (v.gone || !game.vehicles.includes(v)) { this.scene.remove(o.g); if (o.own) o.body.geometry.dispose(); this.map.delete(v); }
    let w = 0; let r = 0;
    for (const v of game.vehicles) {
      let o = this.map.get(v);
      if (!o) { o = this.make(v); this.map.set(v, o); }
      if (o.color !== v.color) { o.color = v.color; if (o.own) o.body.geometry.dispose(); o.own = false; o.dents = v.dents.length; o.body.geometry = this.geometry(v); }
      if (v.dents.length > o.dents) this.dent(o);
      const flat = v.y < 0.02 && v.grounded && !v.sunk;
      const want = flat ? game.city.footHeight(v.x, v.z) : 0;
      o.lift += (want - o.lift) * Math.min(1, 16 * dt);
      const shake = v.driver && !v.spec.bike ? Math.sin(time * 40 + v.id) * 0.003 : 0;
      o.g.position.set(v.x, v.y + o.lift + shake, v.z);
      const lean = v.driver || !(v.wreck || v.asleep) ? v.lean : v.wreck ? 1.3 : 0.16;
      // Wheels stand on the ground; the body leans, dives and bounces above them.
      o.g.rotation.set(v.pitch, v.yaw, v.spec.bike ? lean : 0); o.g.updateMatrix(); GROUND.copy(o.g.matrix);
      if (!v.spec.bike) { o.g.position.y += v.heave; o.g.rotation.set(v.pitch + v.dive, v.yaw, v.roll); }
      if (o.stop) o.stop.visible = !!v.driver && (v.brake > 0.05 || (v.hand && v.driver !== null)) && !v.wreck;
      if (o.bars) { const f = Math.floor(time * 7) % 2; o.bars[0].material = this.blue[v.siren && f ? 0 : 1]; o.bars[1].material = this.blue[v.siren && !f ? 0 : 1]; }
      o.g.updateMatrix();
      const s = v.spec; const big = s.h > 3 ? 1.5 : s.h > 1.8 ? 1.15 : 1;
      const rad = 0.33 * big;
      const list = s.bike ? (v.type === 'bakfiets' ? [[0, 1.0, 1, 0.75], [0, -0.55, 0, 1]] : [[0, 0.55, 1, 1], [0, -0.55, 0, 1]]) : [[-1, 0.31, 1, big], [1, 0.31, 1, big], [-1, -0.3, 0, big], [1, -0.3, 0, big]];
      for (const [x, z, front, k] of list) {
        const mesh = s.bike ? this.rims : this.wheels;
        if ((s.bike ? r : w) >= mesh.instanceMatrix.count) break;
        E.set(v.wheelSpin / (s.bike ? 1 : big), front ? -v.steerAngle : 0, 0, 'YXZ');
        V.set(x * (s.w / 2 - 0.1), rad * (s.bike ? k : 1), s.bike ? z : z * s.l);
        M.compose(V, Q.setFromEuler(E), ONE.clone().multiplyScalar(k)); M2.multiplyMatrices(GROUND, M);
        mesh.setMatrixAt(s.bike ? r++ : w++, M2);
      }
    }
    this.wheels.count = w; this.rims.count = r; this.wheels.instanceMatrix.needsUpdate = true; this.rims.instanceMatrix.needsUpdate = true;
    this.updateTrams(game);
  }
  updateTrams(game) {
    game.trams.forEach((t, i) => {
      this.trams[i] ??= t.cars.map((c, k) => { const m = new THREE.Mesh(tramGeo(k), this.solid); m.castShadow = true; m.rotation.order = 'YXZ'; this.scene.add(m); return m; });
      t.cars.forEach((c, k) => { const m = this.trams[i][k]; m.visible = !c.hidden; m.position.set(c.x, c.y, c.z); m.rotation.set(c.pitch, c.yaw, 0); });
    });
  }
}
function tramGeo(k) {
  const g = new Geo(); const o = { color: 0xe9e4d6, rough: 0.35, metal: 0.1 }; const b = { color: 0x1f6f6b, rough: 0.35, metal: 0.2 };
  const nose = (z, w, y) => section(z, w, 0.3, y, 0.92);
  const s = [[-5, 1.22, 3.2], [5, 1.22, 3.2]];
  if (k === 0) { s[1] = [3.6, 1.22, 3.2]; s.push([4.7, 1.1, 2.9], [5.1, 0.95, 1.7]); }
  if (k === 2) { s[0] = [-3.6, 1.22, 3.2]; s.unshift([-5.1, 0.95, 1.7], [-4.7, 1.1, 2.9]); }
  g.loft(s.map((q) => nose(...q)), o);
  for (const q of [-1, 1]) { g.box(q * 1.225, 0.45, 0, 0.03, 0.75, 7, b); g.box(q * 1.23, 1.35, 0, 0.03, 1.2, 7.2, { color: 0xffe0a8, fac: [1.2, 1.2, 0.9, 0.86], seed: -30, rough: 0.1 }); g.box(q * 1.235, 2.7, 0, 0.03, 0.14, 7.4, { color: 0xf2b632 }); }
  g.box(0, 3.2, 0, 1.5, 0.3, 5, { color: 0x8a8f93 });
  if (k === 0) { g.quad([-0.9, 1.75, 5.12], [0.9, 1.75, 5.12], [1.0, 2.85, 4.76], [-1.0, 2.85, 4.76], GLASS); for (const q of [-1, 1]) g.box(q * 0.7, 0.9, 5.06, 0.26, 0.18, 0.1, HEAD); }
  if (k === 2) for (const q of [-1, 1]) g.box(q * 0.7, 0.9, -5.08, 0.26, 0.2, 0.08, TAIL);
  if (k === 1) { g.beam([0, 3.5, -0.8], [0, 4.6, 0.3], 0.08, DARK); g.beam([0, 4.6, 0.3], [0, 5.4, -0.5], 0.08, DARK); g.box(0, 5.4, -0.5, 1.4, 0.06, 0.1, DARK); }
  return g.build();
}

export function heliMesh(solid) {
  const g = new Geo(); const w = { color: 0xf2f4f3, rough: 0.35 };
  g.ball(0, 0, 0.6, 1.5, w, 0.85, 2); g.ball(0, 0.15, 1.35, 1.1, GLASS, 0.8, 2); g.beam([0, 0.3, -0.6], [0, 0.6, -6], 0.55, w, 0.6); g.beam([0, 0.4, -5.8], [0, 1.9, -6.6], 0.2, { color: 0x12776f }, 0.9);
  g.box(0, 1.2, 0, 0.5, 0.5, 0.9, DARK); for (const s of [-1, 1]) { g.beam([s * 1, -1.6, -1.6], [s * 1, -1.6, 2.2], 0.1, DARK); for (const q of [-0.7, 1.2]) g.beam([s * 0.6, -0.9, q], [s * 1, -1.6, q], 0.08, DARK); g.box(s * 1.32, -0.3, 0, 0.04, 0.4, 1.6, { color: 0xe6e04a }); }
  const m = new THREE.Mesh(g.build(), solid); m.castShadow = true;
  const r = new Geo(); r.box(0, 0, 0, 0.28, 0.05, 10.5, DARK); r.box(0, 0, 0, 10.5, 0.05, 0.28, DARK);
  const rotor = new THREE.Mesh(r.build(), solid); rotor.position.y = 1.8; m.add(rotor); m.userData.rotor = rotor;
  return m;
}
