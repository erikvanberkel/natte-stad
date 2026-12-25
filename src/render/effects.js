// Rain, particles, light glows, skid marks, markers and the odd firework.
import * as THREE from 'three';
import { U } from './materials.js';
import { radialTexture } from './textures.js';
import { CURB, WATER_Y } from '../world/layout.js';

export class Rain {
  constructor(scene, count = 5200) {
    const p = new Float32Array(count * 6); const e = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) { const x = Math.random(); const y = Math.random(); const z = Math.random(); p.set([x, y, z, x, y, z], i * 6); e.set([0, 1], i * 2); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('end', new THREE.BufferAttribute(e, 1));
    this.m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uTime: U.time, cam: { value: new THREE.Vector3() }, wind: { value: new THREE.Vector2(1.6, 0.7) }, amount: { value: 1 }, tint: { value: new THREE.Color(0.6, 0.7, 0.75) } },
      vertexShader: `attribute float end; uniform float uTime; uniform vec3 cam; uniform vec2 wind; varying float a;
        void main(){ vec3 box = vec3(34., 20., 34.); vec3 fall = vec3(wind.x, -17., wind.y); vec3 p = position * box + fall * uTime * (.85 + .3 * position.x);
          vec3 q = mod(p - cam + box * .5, box) - box * .5 + cam; q -= fall * .028 * end; vec4 v = viewMatrix * vec4(q, 1.);
          float d = length(v.xyz); a = (1. - end * .9) * smoothstep(17., 6., d) * smoothstep(.6, 2.5, d); gl_Position = projectionMatrix * v; }`,
      fragmentShader: 'uniform float amount; uniform vec3 tint; varying float a; void main(){ gl_FragColor = vec4(tint, a * .34 * amount); }',
    });
    this.o = new THREE.LineSegments(g, this.m); this.o.frustumCulled = false; this.o.layers.set(1); scene.add(this.o);
  }
  update(cam, amount) { this.m.uniforms.cam.value.copy(cam); this.m.uniforms.amount.value = amount; this.o.visible = amount > 0.02; }
}

const N = 2600;
export class Particles {
  constructor(scene) {
    this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.s = new Float32Array(N); this.d = Array.from({ length: N }, () => ({ t: 0 })); this.i = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { h: { value: 900 } },
      vertexShader: 'attribute vec4 col; attribute float size; varying vec4 c; uniform float h; void main(){ c = col; vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(size * h / -v.z, 420.); }',
      // Negative alpha marks glowing particles, which add light instead of covering.
      fragmentShader: 'varying vec4 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; float f = 1. - r * r; float a = abs(c.a) * f; gl_FragColor = c.a < 0. ? vec4(c.rgb * a, 0.) : vec4(c.rgb * a, a); }',
    });
    this.m = m; this.o = new THREE.Points(g, m); this.o.frustumCulled = false; scene.add(this.o);
  }
  add(x, y, z, vx, vy, vz, life, s0, s1, rgb, alpha, grav = 0, drag = 0.5, glow = false) {
    const d = this.d[this.i];
    Object.assign(d, { x, y, z, vx, vy, vz, t: life, life, s0, s1, rgb, alpha, grav, drag, glow });
    this.i = (this.i + 1) % N;
  }
  burst(kind, x, y, z, n = 1) {
    const R = (a) => (Math.random() - 0.5) * 2 * a;
    if (kind === 'spark') for (let k = 0; k < 14 * n; k++) this.add(x, y, z, R(6), Math.random() * 5, R(6), 0.25 + Math.random() * 0.4, 0.07, 0.02, [9, 4.5, 1.2], 1, 14, 0.5, true);
    else if (kind === 'splash') { for (let k = 0; k < 40 * n; k++) this.add(x + R(1.4), y, z + R(1.4), R(3), 3 + Math.random() * 6 * Math.min(1.6, n), R(3), 0.6 + Math.random() * 0.7, 0.16, 0.5, [0.55, 0.66, 0.7], 0.4, 12); } else if (kind === 'grease') for (let k = 0; k < 16; k++) this.add(x + R(1), y, z + R(1), R(3), 2 + Math.random() * 3, R(3), 0.9, 0.14, 0.2, [0.75, 0.5, 0.08], 0.9, 12);
    else if (kind === 'stars') for (let k = 0; k < 7; k++) this.add(x, y, z, R(2.4), 1.5 + Math.random() * 2, R(2.4), 0.55, 0.13, 0.05, [5, 4, 1], 1, 4, 1, true);
    else if (kind === 'explosion') {
      for (let k = 0; k < 46 * n; k++) this.add(x + R(1), y + Math.random(), z + R(1), R(6), 2 + Math.random() * 7, R(6), 0.35 + Math.random() * 0.4, 1.2, 3.2, [7, 2.4, 0.5], 0.55, -2, 2, true);
      for (let k = 0; k < 40 * n; k++) this.add(x + R(1.4), y + Math.random() * 2, z + R(1.4), R(3), 2 + Math.random() * 3, R(3), 1.6 + Math.random() * 1.6, 1.4, 5, [0.05, 0.05, 0.055], 0.5, -1.2, 1.2);
    } else if (kind === 'firework') {
      const P = [[9, 1.2, 1], [1, 6, 2], [1.4, 3, 9], [9, 6, 1.4], [8, 1.6, 7]]; const a = P[Math.floor(Math.random() * P.length)]; const b = P[Math.floor(Math.random() * P.length)];
      for (let k = 0; k < 170 * n; k++) { const u = Math.random() * 6.283; const w = Math.acos(1 - 2 * Math.random()); const v = 8 + Math.random() * 5; this.add(x, y + 0.4, z, Math.sin(w) * Math.cos(u) * v, Math.cos(w) * v + 2.5, Math.sin(w) * Math.sin(u) * v, 0.8 + Math.random() * 0.8, 0.22, 0.05, k % 2 ? a : b, 1, 5, 1.5, true); }
      for (let k = 0; k < 14; k++) this.add(x + R(1), y + 0.5, z + R(1), R(2), 1 + Math.random() * 2, R(2), 1.8, 1, 3.6, [0.2, 0.2, 0.22], 0.3, -0.8, 1);
    }
  }
  update(dt, height) {
    this.m.uniforms.h.value = height * 1.1;
    for (let i = 0; i < N; i++) {
      const d = this.d[i];
      if (d.t <= 0) { this.s[i] = 0; continue; }
      d.t -= dt; const k = 1 - d.t / d.life; const f = Math.exp(-d.drag * dt);
      d.vx *= f; d.vz *= f; d.vy = d.vy * f - d.grav * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y < 0.03 && d.vy < 0 && d.y > -1) { d.y = 0.03; d.vy *= -0.3; }
      this.p.set([d.x, d.y, d.z], i * 3); this.s[i] = d.s0 + (d.s1 - d.s0) * k;
      const a = d.alpha * (1 - k) * Math.min(1, k * 12 + (d.glow ? 1 : 0)); this.c.set([d.rgb[0], d.rgb[1], d.rgb[2], d.glow ? -a : a], i * 4);
    }
    for (const k of ['position', 'col', 'size']) this.o.geometry.attributes[k].needsUpdate = true;
  }
}

// Soft light: glows in the air and pools on the ground, both drawn additively.
export class Lights {
  constructor(scene, city) {
    this.tex = radialTexture([[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,.42)'], [0.5, 'rgba(255,255,255,.1)'], [1, 'rgba(255,255,255,0)']]);
    const pool = new THREE.MeshBasicMaterial({ map: radialTexture([[0, 'rgba(255,255,255,.95)'], [0.45, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true });
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.street = new THREE.InstancedMesh(flat, pool, city.lamps.length); this.street.layers.set(1); this.street.frustumCulled = false;
    const o = new THREE.Object3D();
    city.lamps.forEach((l, i) => { o.position.set(l.x + Math.sin(l.yaw) * 1.7, l.fixed ? l.y + 0.06 : 0.14, l.z + Math.cos(l.yaw) * 1.7); o.scale.set(17, 1, 17); o.updateMatrix(); this.street.setMatrixAt(i, o.matrix); });
    scene.add(this.street); this.pool = pool;
    this.beams = new THREE.InstancedMesh(flat, pool.clone(), 140); this.beams.layers.set(1); this.beams.frustumCulled = false; this.beams.count = 0; this.beams.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(this.beams);
    this.max = 1500; this.gp = new Float32Array(this.max * 3); this.gc = new Float32Array(this.max * 3); this.gs = new Float32Array(this.max);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.gp, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.gc, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.gs, 1));
    this.gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: this.tex }, h: { value: 900 }, fog: { value: 0.004 } },
      vertexShader: 'attribute vec3 col; attribute float size; varying vec3 c; uniform float h, fog; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); float d = -v.z; c = col * exp(-d * fog); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * h / d, 1.5, 300.); }',
      fragmentShader: 'uniform sampler2D map; varying vec3 c; void main(){ gl_FragColor = vec4(c * texture2D(map, gl_PointCoord).a, 1.); }' });
    this.glow = new THREE.Points(g, this.gm); this.glow.frustumCulled = false; scene.add(this.glow);
    this.lamps = city.lamps; this.nodes = city.nodes.filter((n) => n.signal); this.o = o; this.city = city;
  }
  add(x, y, z, r, g, b, s) { const i = this.n; if (i >= this.max) return; this.gp[i * 3] = x; this.gp[i * 3 + 1] = y; this.gp[i * 3 + 2] = z; this.gc[i * 3] = r; this.gc[i * 3 + 1] = g; this.gc[i * 3 + 2] = b; this.gs[i] = s; this.n++; }
  update(game, props, night, cam, time, height) {
    this.n = 0; const on = Math.max(0, night - 0.15) / 0.85;
    this.gm.uniforms.h.value = height;
    this.pool.color.setRGB(0.6 * on, 0.33 * on, 0.14 * on);
    if (on > 0.01) props.lamps.forEach((l) => { if (l.hit) return; const d = Math.abs(l.x - cam.x) + Math.abs(l.z - cam.z); if (d < 420) this.add(l.x + Math.sin(l.yaw) * 1.7, l.y + 6.7, l.z + Math.cos(l.yaw) * 1.7, 1.5 * on, 0.8 * on, 0.36 * on, 2.6); });
    // Traffic lights: a lamp on the corner for each arriving lane.
    for (const n of this.nodes) {
      if (Math.abs(n.x - cam.x) > 170 || Math.abs(n.z - cam.z) > 170) continue;
      for (const [k, sx, sz, ax] of [['n', -1, -1, 'z'], ['s', 1, 1, 'z'], ['w', -1, 1, 'x'], ['e', 1, -1, 'x']]) {
        if (!n.legs[k]) continue;
        const c = this.city.light(n, ax, game.time); const x = n.x + sx * (n.hv + 0.8); const z = n.z + sz * (n.hh + 0.8);
        this.add(x, c === 'r' ? 3.3 : c === 'y' ? 3.0 : 2.7, z, c === 'g' ? 0.1 : 2.4, c === 'r' ? 0.12 : c === 'y' ? 1.4 : 2.2, c === 'g' ? 1.1 : 0.05, 0.75);
      }
    }
    let b = 0; const C = this.c ??= new THREE.Color();
    const pool = (x, y, z, yaw, w, l, r, g, bl) => { if (b >= 140) return; this.o.position.set(x, y, z); this.o.rotation.set(0, yaw, 0); this.o.scale.set(w, 1, l); this.o.updateMatrix(); this.beams.setMatrixAt(b, this.o.matrix); this.beams.setColorAt(b, C.setRGB(r, g, bl)); b++; };
    for (const v of game.vehicles) {
      const lit = v.driver && v.alive; if (!lit && !v.siren) continue;
      if (Math.abs(v.x - cam.x) > 230 || Math.abs(v.z - cam.z) > 230) continue;
      const f = v.spec.l / 2; const w = v.spec.bike ? 0 : v.spec.w * 0.33; const k = on * (v.spec.bike ? 0.4 : 1);
      if (k > 0.02) {
        for (const s of v.spec.bike ? [0] : [-1, 1]) { this.add(v.x + v.sin * f + v.cos * s * w, v.y + 0.68, v.z + v.cos * f - v.sin * s * w, 1.5 * k, 1.35 * k, 1.05 * k, 1.1); this.add(v.x - v.sin * f + v.cos * s * w, v.y + 0.72, v.z - v.cos * f - v.sin * s * w, 1.1 * k, 0.06 * k, 0.03 * k, v.brake > 0.05 ? 1.3 : 0.75); }
        if (v.y < 0.4) pool(v.x + v.sin * (f + 6.5), 0.15, v.z + v.cos * (f + 6.5), v.yaw, v.spec.bike ? 2.4 : 6.5, 15, 0.42 * k, 0.38 * k, 0.28 * k);
      }
      if (v.siren) { const s = Math.floor(time * 7) % 2 ? 1 : -1; const y = v.y + v.spec.h + 0.2; this.add(v.x + v.cos * s * 0.4, y, v.z - v.sin * s * 0.4, 0.25, 0.7, 4.5, 3.4); if (v.y < 0.4) pool(v.x + v.cos * s * 2, 0.16, v.z - v.sin * s * 2, 0, 13, 13, 0.02, 0.1, 0.75 * (0.35 + on)); }
    }
    const h = game.police.heli;
    if (h) { const p = game.player; pool(p.x + Math.sin(time) * 0.8, Math.max(0, p.y) + 0.17, p.z, 0, 13, 13, 0.3, 0.35, 0.42); this.add(h.x, h.y - 1.4, h.z, 3, 3.4, 4, 5); }
    for (const s of game.shots) if (s.kind === 'pijl') this.add(s.x, s.y, s.z, 5, 2.4, 0.7, 2); else if (s.kind === 'pellet') this.add(s.x, s.y, s.z, 1, 1.6, 2.4, 0.4); else if (Math.sin(time * 40) > 0) this.add(s.x, s.y + 0.1, s.z, 4, 1.5, 0.3, 0.7);
    for (const u of this.city.umbrellas) if (!game.found.has(u.id) && Math.abs(u.x - cam.x) < 150 && Math.abs(u.z - cam.z) < 150) this.add(u.x, 1.3, u.z, 0.9, 0.25, 0.5, 1.9 + Math.sin(time * 3) * 0.3);
    this.beams.count = b; this.beams.instanceMatrix.needsUpdate = true; if (this.beams.instanceColor) this.beams.instanceColor.needsUpdate = true;
    this.glow.geometry.setDrawRange(0, this.n); for (const k of ['position', 'col', 'size']) this.glow.geometry.attributes[k].needsUpdate = true;
  }
}

const SK = 900;
export class Skids {
  constructor(scene) {
    const g = new THREE.BufferGeometry(); this.p = new Float32Array(SK * 18); this.a = new Float32Array(SK * 6); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('al', new THREE.BufferAttribute(this.a, 1));
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'attribute float al; varying float a; void main(){ a = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.01, .01, .012, a); }' }));
    this.o.layers.set(1); this.o.frustumCulled = false; scene.add(this.o); this.i = 0; this.last = new Map();
  }
  update(game) {
    let dirty = false;
    for (const v of game.vehicles) {
      const on = v.slip > 1.4 && v.grounded && !v.spec.bike && !v.sunk && v.speed > 3;
      if (!on) { this.last.delete(v); continue; }
      const y = v.y + (v.y < 0.02 ? game.city.footHeight(v.x, v.z) : 0) + 0.025;
      const now = [-1, 1].map((s) => [v.x - v.sin * v.spec.l * 0.3 + v.cos * s * v.hx * 0.82, y, v.z - v.cos * v.spec.l * 0.3 - v.sin * s * v.hx * 0.82]);
      const was = this.last.get(v);
      if (was && Math.hypot(now[0][0] - was[0][0], now[0][2] - was[0][2]) < 0.25) continue;
      if (was) for (let k = 0; k < 2; k++) {
        const a = was[k]; const b = now[k]; const dx = b[0] - a[0]; const dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; if (l > 4) continue; const nx = (-dz / l) * 0.1; const nz = (dx / l) * 0.1;
        const q = [[a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz]];
        [0, 1, 2, 0, 2, 3].forEach((i, j) => this.p.set(q[i], this.i * 18 + j * 3)); this.a.fill(Math.min(0.5, v.slip * 0.09), this.i * 6, this.i * 6 + 6); this.i = (this.i + 1) % SK; dirty = true;
      }
      this.last.set(v, now);
    }
    if (dirty) { this.o.geometry.attributes.position.needsUpdate = true; this.o.geometry.attributes.al.needsUpdate = true; }
  }
}

// Floating crane hooks for jobs, rings for destinations, lost umbrellas, masts, cash.
export class Markers {
  constructor(scene, city) {
    this.scene = scene; this.pool = []; this.city = city;
    const hook = new THREE.TorusGeometry(0.42, 0.11, 8, 18, 4.4); hook.rotateZ(-2.3); const stem = new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8).translate(0, 0.85, 0); const block = new THREE.BoxGeometry(0.62, 0.5, 0.34).translate(0, 1.4, 0);
    this.geo = { hook, stem, block, ring: new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), arrow: new THREE.ConeGeometry(0.42, 0.8, 4).rotateX(Math.PI) };
    this.mat = (c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.5), transparent: true, opacity: 0.92, depthWrite: false });
    this.colors = { story: 0xf2b632, job: 0x3ce0ff, goal: 0xf2b632, car: 0x7dff8a, foe: 0xff5a3c, plumb: 0xffffff };
    this.umb = city.umbrellas.map((u) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.28, 8, 1, true), new THREE.MeshStandardMaterial({ color: [0xe5532d, 0x3ce0ff, 0xf2b632, 0xe07aa0][u.id % 4], side: THREE.DoubleSide, emissive: 0xe5532d, emissiveIntensity: 0.25 })); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 5), new THREE.MeshStandardMaterial({ color: 0x333333 })); s.position.y = -0.3; g.add(c, s); g.position.set(u.x, 1.1, u.z); scene.add(g); return g; });
    this.masts = []; this.cash = [];
  }
  get(k) {
    if (!this.pool[k]) { const g = new THREE.Group(); const m = this.mat(0xffffff); const top = new THREE.Group(); for (const p of ['hook', 'stem', 'block']) top.add(new THREE.Mesh(this.geo[p], m)); const arrow = new THREE.Mesh(this.geo.arrow, m); const rings = [0, 1, 2].map(() => { const r = new THREE.Mesh(this.geo.ring, this.mat(0xffffff)); r.layers.set(1); g.add(r); return r; }); g.add(top, arrow); this.scene.add(g); this.pool[k] = { g, m, top, arrow, rings }; }
    return this.pool[k];
  }
  update(game, time) {
    const cr = game.crane;
    const list = game.cutscene ? [] : game.player.state === 'crane' ? [...game.markers, { x: cr.x + cr.sx, z: cr.z + cr.sz, kind: 'plumb', r: 1.5 }] : game.markers;
    for (let k = 0; k < Math.max(list.length, this.pool.length); k++) {
      const o = this.get(k); const a = list[k]; o.g.visible = !!a; if (!a) continue;
      const own = game.player.vehicle; if (own && a.kind === 'car' && own.x === a.x) { o.g.visible = false; continue; }
      const c = this.colors[a.kind] ?? 0xffffff; o.m.color.setHex(c).multiplyScalar(1.05);
      const gy = game.city.isWater(a.x, a.z) ? WATER_Y : game.city.groundHeight(a.x, a.z) + CURB + 0.04;
      o.g.position.set(a.x, gy, a.z);
      const job = a.kind === 'story' || a.kind === 'job'; o.top.visible = job; o.arrow.visible = !job && a.kind !== 'plumb';
      o.top.position.y = 2.3 + Math.sin(time * 2) * 0.12; o.top.rotation.y = time * 1.2; o.arrow.position.y = (a.high ? a.high + 1.6 : 3) + Math.sin(time * 4) * 0.2; o.arrow.rotation.y = time * 2;
      const R = Math.min(a.r && a.r < 20 ? a.r : 1.6, 7);
      o.rings.forEach((r, i) => { const t = a.kind === 'plumb' ? 0.35 + i * 0.3 : (time * 0.45 + i / 3) % 1; r.visible = a.kind !== 'foe'; r.scale.setScalar(R * (0.25 + t * 0.75)); r.material.color.setHex(c).multiplyScalar(1.3); r.material.opacity = (1 - t) * 0.9; });
    }
    game.city.umbrellas.forEach((u, i) => { const m = this.umb[i]; m.visible = !game.found.has(u.id); m.rotation.y = time * 1.5; m.position.y = 1.25 + Math.sin(time * 2 + i) * 0.12; });
    // Sensor masts: a pole with a watchful eye.
    while (this.masts.length < game.targets.length) { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 9, 8).translate(0, 4.5, 0), new THREE.MeshStandardMaterial({ color: 0x23292e, roughness: 0.4 })); const e = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10).translate(0, 9.2, 0), new THREE.MeshStandardMaterial({ color: 0x3ce0ff, emissive: 0x3ce0ff, emissiveIntensity: 2.4 })); const i = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8).translate(0, 9.2, 0.5), new THREE.MeshBasicMaterial({ color: 0xff3020 })); g.add(p, e, i); p.castShadow = true; g.userData.eye = e; this.scene.add(g); this.masts.push(g); }
    this.masts.forEach((m, i) => { const t = game.targets[i]; m.visible = !!t; if (!t) return; m.position.set(t.x, 0.1, t.z); if (t.hp <= 0) { t.fall = Math.min(1.5, (t.fall ?? 0) + 0.03); m.rotation.x = t.fall; m.userData.eye.material.emissiveIntensity = Math.random() < 0.2 && t.fall < 1.4 ? 2 : 0; } else { m.rotation.x = 0; m.rotation.y = Math.atan2(game.player.x - t.x, game.player.z - t.z); m.userData.eye.material.emissiveIntensity = 2.4; } });
    while (this.cash.length < game.cash.length) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.17), new THREE.MeshStandardMaterial({ color: 0x4fa07a, emissive: 0x2c7a50, emissiveIntensity: 0.8 })); this.scene.add(m); this.cash.push(m); }
    this.cash.forEach((m, i) => { const c = game.cash[i]; m.visible = !!c; if (c) { m.position.set(c.x, 0.4 + Math.sin(time * 3 + i) * 0.06, c.z); m.rotation.y = time * 2 + i; } });
  }
}
