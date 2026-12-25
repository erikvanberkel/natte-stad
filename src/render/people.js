// Everyone on foot or on a bicycle, Sjaan included.
import * as THREE from 'three';
import { ITEMS } from '../sim/game.js';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(); const V = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1); const C = new THREE.Color();

const CAP = 96;
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8).translate(0, -l / 2, 0);
export class PeopleView {
  constructor(scene, q) {
    this.scene = scene; this.q = q;
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.75 });
    const shiny = new THREE.MeshStandardMaterial({ roughness: 0.35, side: THREE.DoubleSide });
    const part = (geo, m = mat, n = CAP) => { const i = new THREE.InstancedMesh(geo, m, n); i.frustumCulled = false; i.castShadow = true; i.count = 0; i.setColorAt(0, C.setHex(0xffffff)); scene.add(i); return i; };
    const torso = new THREE.CylinderGeometry(0.2, 0.17, 0.5, 10).scale(1, 1, 0.68).translate(0, 0.27, 0);
    const brolly = new THREE.ConeGeometry(0.72, 0.3, 8, 1, true).translate(0, 0.15, 0);
    this.p = {
      torso: part(torso), chest: part(new THREE.SphereGeometry(0.205, 10, 6).scale(1, 0.55, 0.7).translate(0, 0.5, 0)), skirt: part(new THREE.CylinderGeometry(0.19, 0.29, 0.42, 10, 1, true).scale(1, 1, 0.78).translate(0, -0.14, 0), shiny),
      head: part(new THREE.SphereGeometry(0.125, 12, 9).scale(0.92, 1.1, 1).translate(0, 0.09, 0)), nose: part(new THREE.SphereGeometry(0.026, 6, 5).translate(0, 0.08, 0.125)),
      hair: part(new THREE.SphereGeometry(0.138, 10, 7, 0, 6.3, 0, 1.75).scale(0.95, 1.12, 1.02).translate(0, 0.1, -0.02)),
      braid: part(cap(0.045, 0.34).translate(0, 0.06, -0.13)), hood: part(new THREE.SphereGeometry(0.17, 10, 8, 0, 6.3, 0, 1.9).scale(1, 1.12, 1.08).rotateX(-0.42).translate(0, 0.08, -0.03), shiny),
      beanie: part(new THREE.SphereGeometry(0.146, 10, 6, 0, 6.3, 0, 1.35).scale(0.95, 1.2, 1).translate(0, 0.1, -0.01)), brim: part(new THREE.BoxGeometry(0.2, 0.02, 0.15).translate(0, 0.16, 0.16)),
      upper: part(cap(0.058, 0.24), mat, CAP * 2), fore: part(cap(0.048, 0.22), mat, CAP * 2), hand: part(new THREE.SphereGeometry(0.052, 7, 6).translate(0, -0.27, 0), mat, CAP * 2),
      thigh: part(cap(0.082, 0.34), mat, CAP * 2), shin: part(cap(0.064, 0.34), mat, CAP * 2), shoe: part(new THREE.BoxGeometry(0.11, 0.08, 0.27).translate(0, -0.42, 0.06), mat, CAP * 2),
      vest: part(new THREE.CylinderGeometry(0.21, 0.185, 0.36, 10, 1, true).scale(1, 1, 0.72).translate(0, 0.32, 0), shiny),
      brolly: part(brolly, shiny), stick: part(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 5).translate(0, -0.2, 0)), rolled: part(new THREE.ConeGeometry(0.05, 0.85, 6).translate(0, 0.42, 0)), pipe: part(new THREE.CylinderGeometry(0.055, 0.055, 1.15, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.2), shiny),
    };
  }
  put(part, m, color) { const p = this.p[part]; if (p.count >= p.instanceMatrix.count) return; p.setMatrixAt(p.count, m); p.setColorAt(p.count, C.setHex(color)); p.count++; }
  begin() { for (const k in this.p) this.p[k].count = 0; }
  end() { for (const k in this.p) { const p = this.p[k]; p.instanceMatrix.needsUpdate = true; if (p.instanceColor) p.instanceColor.needsUpdate = true; } }
  joint(parent, x, y, z, rx, ry, rz) { E.set(rx, ry, rz, 'YXZ'); return new THREE.Matrix4().multiplyMatrices(parent, M.compose(V.set(x, y, z), Q.setFromEuler(E), ONE)); }
  // pose: {sit, item, rain}
  draw(p, time, pose = {}) {
    const L = p.look; const s = L.scale ?? 1;
    let hip = 0.88; let lean = 0; let lt = 0; let rt = 0; let lk = 0; let rk = 0; let la = 0.06; let ra = 0.06; let le = 0.2; let re = 0.2; let lz = 0.07; let rz = 0.07; let roll = 0; let head = 0;
    const run = Math.min(1, Math.max(0, (p.gait - 2) / 3)); const amp = Math.min(1, p.gait / 1.3) * (0.5 + run * 0.45); const a = p.phase;
    const act = p.act > 0 ? p.actKind : null;
    if (pose.sit === 'bike') { hip = 0.98; lean = 0.32; const c = p.phase * 0.9; lt = -1.0 - Math.sin(c) * 0.42; rt = -1.0 + Math.sin(c) * 0.42; lk = 1.25 + Math.cos(c) * 0.42; rk = 1.25 - Math.cos(c) * 0.42; la = ra = -1.05; le = re = 0.12; head = -0.25; } else if (p.down > 0 && !p.swim) { hip = 0.2; lt = 0.35; rt = -0.45; lk = 0.5; rk = 0.9; la = -2.4; ra = -1.2; lz = 0.7; rz = 0.9; } else if (p.swim) { lean = 1.15; hip = 1.1; lt = Math.sin(time * 5) * 0.4; rt = -lt; la = -2.4 + Math.sin(time * 3) * 0.8; ra = -2.4 - Math.sin(time * 3) * 0.8; head = -0.9; } else if (p.airborne && p.y > 0.6) { lt = -0.7; rt = 0.25; lk = 1; rk = 0.7; la = ra = -0.6; lz = rz = 0.7; } else {
      lt = -Math.sin(a) * amp; rt = Math.sin(a) * amp; lk = Math.max(0, Math.sin(a - 1.35 + Math.PI)) * amp * 1.5; rk = Math.max(0, Math.sin(a - 1.35)) * amp * 1.5;
      la = Math.sin(a) * amp * 0.9; ra = -Math.sin(a) * amp * 0.9; le = 0.25 + run * 1.1; re = le; lean = 0.03 + run * 0.17; hip = 0.88 - amp * 0.035 + Math.abs(Math.cos(a)) * amp * 0.045; roll = Math.sin(a) * amp * 0.05;
      if (amp < 0.1) { const b = Math.sin(time * 1.8 + (p.id ?? 0)) * 0.02; la += b; ra -= b; head = b * 2; }
    }
    if (pose.talk) { ra = -0.7 + Math.sin(time * 6) * 0.25; re = 1.2; head = Math.sin(time * 5) * 0.06; }
    if (act === 'punch') { const k = Math.sin(Math.min(1, p.act / 0.36) * Math.PI); ra = -1.5 * k; re = 1.5 - 1.4 * k; la = -0.7; le = 1.7; lean += 0.12 * k; }
    if (act === 'swing') { const k = p.act / 0.5; ra = -2.7 + (1 - k) * 2.6; re = 0.2; lean += 0.1; }
    if (act === 'throw') { const k = p.act / 0.5; ra = -2.9 + (1 - k) * 2.4; re = 0.5 * k; }
    const launcher = pose.item === 'pijl' && !pose.sit;
    if (launcher && (p.aiming || act === 'shoot')) { ra = -1.45; re = 0.5; la = -1.3; le = 0.6; lz = -0.35; } else if (act === 'shoot') { ra = la = -1.5; re = le = 0.05; lz = rz = -0.15; }
    const root = new THREE.Matrix4();
    if (p.down > 0 && !p.swim) {
      // Lie along the direction of the fall.
      E.set(p.airborne ? -1.1 - Math.sin(time * 9) * 0.3 : -Math.PI / 2, p.fallYaw + Math.PI, 0, 'YXZ');
      root.compose(V.set(p.x, p.y + 0.12, p.z), Q.setFromEuler(E), new THREE.Vector3(s, s, s));
      root.multiply(M.makeTranslation(0, -0.7, 0)); hip = 0.88;
    } else { E.set(pose.pitch ?? 0, p.yaw, pose.lean ?? 0, 'YXZ'); root.compose(V.set(p.x, p.y + (pose.sit ? 0 : 0), p.z), Q.setFromEuler(E), new THREE.Vector3(s, s, s)); if (pose.sit === 'bike') root.multiply(M.makeTranslation(0, 0.02, -0.3)); }
    const pel = this.joint(root, 0, hip, 0, 0, 0, roll);
    const tor = this.joint(pel, 0, 0, 0, lean, 0, -roll);
    this.put('torso', tor, L.coat); this.put('chest', tor, L.coat);
    if (L.braid) this.put('skirt', pel, L.coat);
    if (L.vest) this.put('vest', tor, L.vest);
    const hd = this.joint(tor, 0, 0.62, 0.02, head - lean * 0.6, 0, 0);
    this.put('head', hd, L.skin); this.put('nose', hd, L.skin); this.put('hair', hd, L.hair);
    if (L.braid) this.put('braid', hd, L.hair);
    const wetHood = L.hat === 'hood' && pose.rain && !p.brolly;
    if (wetHood) this.put('hood', hd, L.hatColor); else if (L.hat === 'beanie' || L.hat === 'cap' || L.hat === 'helmet') { this.put('beanie', hd, L.hatColor); if (L.hat !== 'beanie') this.put('brim', hd, L.hatColor); }
    const open = pose.umbrella;
    if (open) { ra = -0.95; re = 1.35; rz = 0.05; }
    // Local +x is the left-hand side because the figure faces +z.
    for (const [sx, up, el, z] of [[1, la, le, lz], [-1, ra, re, rz]]) {
      const u = this.joint(tor, sx * 0.212, 0.48, 0, up - lean, 0, sx * z); this.put('upper', u, L.coat);
      const f = this.joint(u, 0, -0.26, 0, -el, 0, 0); this.put('fore', f, L.coat); this.put('hand', f, L.skin);
      if (sx < 0) {
        if (open) { E.set(0, p.yaw, 0, 'YXZ'); const h = new THREE.Vector3(0, -0.27, 0).applyMatrix4(f); const b = new THREE.Matrix4().compose(V.set(h.x, h.y + 0.62, h.z), Q.setFromEuler(E), ONE); this.put('brolly', b, open); this.put('stick', b, 0x333333); } else if (pose.item === 'brolly') this.put('rolled', this.joint(f, 0, -0.27, 0, act === 'swing' ? 2.2 : 2.6, 0, 0), L.brolly);
        else if (launcher) { E.set(p.aiming ? -Math.asin(Math.max(-0.9, Math.min(0.9, p.aim.y))) : 0.6, p.yaw, 0, 'YXZ'); const h = new THREE.Vector3(0, -0.27, 0).applyMatrix4(f); this.put('pipe', new THREE.Matrix4().compose(h, Q.setFromEuler(E), ONE), 0xb9bdbf); }
      }
    }
    for (const [sx, t, k] of [[1, lt, lk], [-1, rt, rk]]) {
      const u = this.joint(pel, sx * 0.095, 0, 0, t, 0, 0); this.put('thigh', u, L.pants);
      const f = this.joint(u, 0, -0.42, 0, k, 0, 0); this.put('shin', f, L.pants); this.put('shoe', f, 0x1b1c1e);
    }
  }
  // eye: camera position. cars: the VehicleView, whose frame(v) says where a car body is.
  update(game, time, rain, eye, cars) {
    this.begin();
    for (const p of game.peds) this.draw(p, time, { rain, umbrella: p.look.brolly && rain > 0.25 && p.down <= 0 && p.state !== 'flee' && !p.swim && p.role === 'ped' && !p.name ? p.look.brolly : null, talk: p.name && game.story.line?.who === p.name });
    for (const v of game.vehicles) {
      if (!v.spec.bike || !v.driver || v.driver === game.player) continue;
      this.draw({ x: v.x, y: v.y, z: v.z, yaw: v.yaw, look: v.driver.look, phase: v.wheelSpin * 0.35, gait: 0, act: 0, down: 0 }, time, { sit: 'bike', lean: v.lean, pitch: v.pitch, rain });
    }
    const p = game.player;
    const v = p.vehicle;
    if (p.state === 'crane') { /* in the cabin */ } else if (!v || v.spec.bike) this.draw(p, time, { rain, item: v ? null : ITEMS[p.item].id, umbrella: p.brolly ? p.look.brolly : null, sit: v ? 'bike' : null, lean: v?.lean, pitch: v?.pitch, talk: game.story.line?.who === 'Sjaan' && game.cutscene });
    this.end();
  }
}
