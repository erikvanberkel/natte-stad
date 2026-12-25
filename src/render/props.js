// Street lamps and loose things you can knock over.
import * as THREE from 'three';
import { Geo } from './geo.js';
import { CURB } from '../world/layout.js';

const DARK = { color: 0x16181a, rough: 0.8 };
const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1);

const PROP = {
  bin(g) { g.cyl(0, 0, 0, 0.26, 0.3, 0.95, 10, { color: 0x2f5d50, top: 0x111111 }); },
  bollard(g) { g.cyl(0, 0, 0, 0.13, 0.1, 0.8, 8, { color: 0x24292c }); g.cyl(0, 0.6, 0, 0.125, 0.12, 0.09, 8, { color: 0xe9e4d6 }); },
  bench(g) { for (let k = 0; k < 3; k++) g.box(0, 0.45, -0.18 + k * 0.17, 1.9, 0.05, 0.14, { color: 0x8a5a34 }); for (let k = 0; k < 2; k++) g.box(0, 0.62 + k * 0.2, -0.3, 1.9, 0.14, 0.05, { color: 0x8a5a34 }); for (const s of [-1, 1]) g.box(s * 0.75, 0, 0, 0.08, 0.45, 0.5, { color: 0x24292c }); },
  rack(g) { for (let k = -2; k <= 2; k++) { g.beam([k * 0.6, 0, 0], [k * 0.6, 0.7, 0], 0.05, { color: 0xb9bdbf, metal: 0.8, rough: 0.3 }); g.beam([k * 0.6, 0.7, 0], [k * 0.6, 0.7, 0.5], 0.05, { color: 0xb9bdbf, metal: 0.8, rough: 0.3 }); g.beam([k * 0.6, 0.7, 0.5], [k * 0.6, 0, 0.5], 0.05, { color: 0xb9bdbf, metal: 0.8, rough: 0.3 }); } },
  table(g) { g.cyl(0, 0.72, 0, 0.45, 0.45, 0.05, 10, { color: 0xe9e4d6, under: true }); g.cyl(0, 0, 0, 0.05, 0.05, 0.72, 6, DARK); for (const s of [-1, 1]) { g.box(s * 0.8, 0.4, 0, 0.42, 0.05, 0.42, { color: 0xd9553b }); g.box(s * 1.0, 0.45, 0, 0.05, 0.45, 0.42, { color: 0xd9553b }); g.box(s * 0.8, 0, 0, 0.3, 0.4, 0.3, DARK); } g.cyl(0, 0.77, 0, 0.03, 0.03, 1.5, 5, DARK); g.cyl(0, 2.1, 0, 1.3, 0.05, 0.45, 8, { color: 0xf2b632, under: true }); },
  stall(g) { g.box(0, 0, 0, 2.8, 0.95, 1.5, { color: 0x7a5636, top: 0xd9b36a }); for (const s of [-1, 1]) for (const q of [-1, 1]) g.box(s * 1.3, 0, q * 0.7, 0.07, 2.2, 0.07, DARK); for (let k = 0; k < 6; k++) g.quad([-1.6 + k * 0.533, 2.1, 1.3], [-1.6 + (k + 1) * 0.533, 2.1, 1.3], [-1.6 + (k + 1) * 0.533, 2.6, -0.9], [-1.6 + k * 0.533, 2.6, -0.9], { color: k % 2 ? 0xe9e4d6 : 0xd9553b }); for (let k = 0; k < 10; k++) g.ball(-1.2 + k * 0.27, 1.05, Math.sin(k * 5) * 0.4, 0.14, { color: [0xd9553b, 0xf2a23a, 0x5b8a3a, 0xf2d24a][k % 4] }, 1, 0); },
  // Traffic light: the lamps themselves are drawn with the other lights.
  signal(g) { g.cyl(0, 0, 0, 0.09, 0.06, 3.5, 8, { color: 0x2b3135, metal: 0.4 }); g.box(0, 2.45, 0.08, 0.36, 1.06, 0.2, { color: 0x101214, under: true }); g.box(0, 2.38, 0.02, 0.5, 1.2, 0.05, { color: 0x1c1f21, under: true }); for (let k = 0; k < 3; k++) { g.cyl(0, 2.55 + k * 0.33, 0.13, 0.12, 0.12, 0.02, 10, { color: 0x050505 }); g.box(0, 2.79 + k * 0.33, 0.27, 0.27, 0.03, 0.2, { color: 0x101214, under: true }); } g.box(0, 1.05, 0.12, 0.13, 0.2, 0.1, { color: 0xf2b632 }); },
  shed(g) { const w = { color: 0x6b5139, rough: 0.9 }; g.box(0, 0, 0, 2.5, 1.95, 2.1, w); for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) g.box(k * 0.28, 0, s * 1.06, 0.03, 1.95, 0.03, { ...w, shade: 0.6 }); g.gable(0, 1.95, 0, 2.8, 2.2, 0.75, 'x', { color: 0x3b3f41, rough: 0.8 }, w); g.box(0.4, 0.05, 1.07, 0.85, 1.75, 0.05, { color: 0x3f5c50 }); g.box(-0.65, 0.95, 1.07, 0.6, 0.55, 0.05, { color: 0x1c2b33, rough: 0.1, metal: 0.4 }); },
  lamp(g) { g.cyl(0, 0, 0, 0.12, 0.07, 6.6, 6, { color: 0x2b3135, metal: 0.4 }); g.beam([0, 6.5, 0], [0, 6.9, 1.5], 0.09, { color: 0x2b3135 }); g.box(0, 6.78, 1.7, 0.34, 0.12, 0.7, { color: 0x2b3135 }); g.box(0, 6.74, 1.7, 0.26, 0.05, 0.56, { color: 0xffbe78, glow: -6, under: true }); },
};
// Where the light of a street lamp comes from.
export const lampHead = (l) => ({ x: l.x + Math.sin(l.yaw) * 1.7, y: (l.fixed ? l.y : CURB) + 6.6, z: l.z + Math.cos(l.yaw) * 1.7 });

export class PropsView {
  constructor(scene, city, solid) {
    this.sets = {}; this.grid = new Map(); this.flying = [];
    const all = {};
    for (const p of city.props) (all[p.kind] ??= []).push({ x: p.x, z: p.z, y: CURB, yaw: p.yaw, kind: p.kind, loose: !p.solid });
    all.lamp = city.lamps.map((l) => ({ x: l.x, z: l.z, y: l.fixed ? l.y : CURB, yaw: l.yaw, kind: 'lamp', loose: !l.fixed, tall: true }));
    all.signal = city.signals.map((l) => ({ x: l.x, z: l.z, y: CURB, yaw: l.yaw, kind: 'signal', loose: true, tall: true }));
    for (const k in all) {
      const g = new Geo(); PROP[k](g);
      const m = new THREE.InstancedMesh(g.build(), solid, all[k].length); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
      all[k].forEach((o, i) => { o.i = i; o.m = m; E.set(0, o.yaw, 0, 'YXZ'); m.setMatrixAt(i, M.compose(V.set(o.x, o.y, o.z), Q.setFromEuler(E), ONE)); if (o.loose) { const c = `${Math.floor(o.x / 8)},${Math.floor(o.z / 8)}`; if (!this.grid.has(c)) this.grid.set(c, []); this.grid.get(c).push(o); } });
      scene.add(m); this.sets[k] = m;
    }
    this.lamps = all.lamp; this.signals = all.signal;
  }
  update(game, dt, fx) {
    for (const v of game.vehicles) {
      if (v.speed < 3 || v.y > 1 || v.sunk || v.spec.bike) continue;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of this.grid.get(`${Math.floor(v.x / 8) + i},${Math.floor(v.z / 8) + j}`) ?? []) {
        if (o.hit) continue;
        const dx = o.x - v.x; const dz = o.z - v.z; const l = Math.abs(dx * v.cos - dz * v.sin); const f = Math.abs(dx * v.sin + dz * v.cos);
        if (l > v.hx + 0.2 || f > v.hz + 0.2) continue;
        o.hit = true; o.p = [o.x, o.y, o.z]; o.v = [v.vx * 0.75, o.tall ? 1.5 : 3 + v.speed * 0.12, v.vz * 0.75]; o.r = [0, 0, 0]; o.w = [v.vz * 0.16, (Math.random() - 0.5) * 5, -v.vx * 0.16]; o.t = 5;
        this.flying.push(o); fx.sound(o.tall ? 'clunk' : 'dent', o.x, o.z, 0.6); fx.burst('spark', o.x, 0.7, o.z, 0.4);
        const k = o.tall ? 0.94 : 0.985; v.vx *= k; v.vz *= k; if (v === game.player.vehicle) fx.shake(0.12);
      }
    }
    for (const o of this.flying) {
      o.t -= dt; o.v[1] -= 16 * dt;
      for (let k = 0; k < 3; k++) { o.p[k] += o.v[k] * dt; o.r[k] += o.w[k] * dt; }
      if (o.p[1] < 0.15) { o.p[1] = 0.15; o.v[1] *= -0.3; o.v[0] *= 0.8; o.v[2] *= 0.8; for (let k = 0; k < 3; k++) o.w[k] *= 0.72; if (o.tall) { o.r[0] += (Math.sign(o.r[0] || 1) * 1.57 - o.r[0]) * 0.2; } }
      E.set(o.r[0], o.yaw + o.r[1], o.r[2], 'YXZ'); o.m.setMatrixAt(o.i, M.compose(V.set(...o.p), Q.setFromEuler(E), ONE)); o.m.instanceMatrix.needsUpdate = true;
    }
    this.flying = this.flying.filter((o) => o.t > 0);
  }
}
