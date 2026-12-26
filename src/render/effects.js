// Rain, smoke and fire, the glow of lamps, skid marks and the odd firework.
import * as THREE from 'three';
import { FALLOFF } from './light.js';
import { U } from './materials.js';
import { lampHead } from './props.js';
import { BEAM, POOL, RIM, SPOT } from './shine.js';
import { WIDE } from './heli.js';
import { clamp } from '../core/util.js';
import { HALL } from '../world/plan.js';
import { CURB, S } from '../world/surface.js';

// For things in the air: how much light there is at p, from the sky, the nearest lamps and whatever shines in the street. eye: where one looks
// from. Drops and smoke pass most of it on, so against a lamp they are brightest.
const LIGHT = /* glsl */`
  uniform vec4 uTown; uniform highp sampler2D uTownLampMap, uTownLamps; uniform sampler2D uTownShops; uniform float uTownLit; uniform vec3 uHorizon, uTop, uLit;${FALLOFF}
  vec3 lightAt(vec3 p, vec3 eye) {
    vec3 l = uHorizon * .7 + uTop * .3; l = mix(vec3(dot(l, vec3(.3333))), l, .25) + uLit * .15; if (uTownLit < .01) return l; vec3 d = normalize(p - eye);
    ivec4 near = lampsAt(uTownLampMap, uTown, p.xz);
    for (int i = 0; i < 2; i++) { int k = lampNo(near, i); if (k == 0) break; vec4 head = texelFetch(uTownLamps, ivec2(k - 1, 0), 0), tint = texelFetch(uTownLamps, ivec2(k - 1, 1), 0); vec3 to = head.xyz - p; float d2 = dot(to, to), s = max(dot(d, to) / sqrt(d2), 0.); l += tint.rgb * (uTownLit * head.w * lampFall(d2) * (.05 + .25 * s * s * s)); }
    return l + shineAt(textureLod(uTownShops, (p.xz - uTown.xy) * uTown.zw, 0.), p.y) * (uTownLit * .16);
  }`;
const wet = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

// Drops that fall past the camera, drawn as streaks with their broad side to it, and the splashes they make on the ground around it.
const SPLASHES = 700;
export class Rain {
  constructor(scene, count, city) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('at', new THREE.InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, Math.random), 4)); g.instanceCount = count;
    const m = city.landmarks.find((l) => l.kind === 'markt'); // the one roof over the heads of people
    this.uniforms = { uTime: U.time, cam: { value: new THREE.Vector3() }, amount: { value: 1 }, px: { value: 0.001 }, hall: { value: new THREE.Vector4(m.x, m.z, HALL - 0.4, m.d / 2) } }; this.city = city; this.n = 0; this.due = 0;
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...wet, side: THREE.DoubleSide, uniforms: this.uniforms,
      vertexShader: `attribute vec4 at; uniform float uTime, amount, px; uniform vec3 cam; uniform vec4 hall; varying vec2 q; varying vec4 c; ${LIGHT}
        void main() {
          vec3 box = vec3(38., 20., 38.), fall = vec3(1.6, -15. - 5. * at.w, .7), p = mod(at.xyz * box + fall * uTime - cam + box * .5, box) - box * .5; float d = length(p), wide = max(.0019, d * px * .6); q = position.xy;
          // Never thinner than a pixel, but fainter instead. Drops right in front of the eye are left out.
          c = vec4(lightAt(p + cam, cam), 1.) * (.3 * amount * step(at.w, amount * 1.1) * min(1., .0042 / wide) * smoothstep(19., 9., d) * smoothstep(.7, 2.2, d)); c.a *= .4; vec2 o = abs((p + cam).xz - hall.xy) / hall.zw; c *= step(1., max(o.x, o.y));
          gl_Position = projectionMatrix * viewMatrix * vec4(p + cam + normalize(cross(fall, p)) * wide * position.x - fall * .024 * position.y, 1.);
        }`,
      fragmentShader: `varying vec2 q; varying vec4 c; void main() { gl_FragColor = c * (max(1. - q.x * q.x, 0.) * smoothstep(0., .2, q.y) * max(1. - q.y, 0.) * 1.7); }` }));
    const s = new THREE.BufferGeometry(); this.at = new Float32Array(SPLASHES * 4).fill(-99); s.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPLASHES * 3), 3)); s.setAttribute('at', new THREE.BufferAttribute(this.at, 4).setUsage(THREE.DynamicDrawUsage));
    this.drops = new THREE.Points(s, new THREE.ShaderMaterial({ ...wet, uniforms: this.uniforms,
      vertexShader: `attribute vec4 at; uniform float uTime, px; uniform vec3 cam; varying float age; varying vec4 c; ${LIGHT}
        void main() { age = (uTime - at.w) / .26; float d = distance(at.xyz, cam); gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + vec3(0., .035, 0.), 1.); gl_PointSize = age > 1. ? 0. : .1 / (px * d); if (age > 1.) gl_Position.z = 2. * gl_Position.w; c = vec4(lightAt(at.xyz + vec3(0., .1, 0.), cam), .35) * (.55 * smoothstep(17., 8., d)); }`,
      // A crown: a ring on the ground that widens, and a few drops thrown up from it.
      fragmentShader: `varying float age; varying vec4 c; void main() {
          vec2 p = gl_PointCoord * 2. - 1.; vec2 g = vec2(p.x, (p.y - .62) * 3.2); float w = .25 + .6 * age, a = smoothstep(.16, .0, abs(length(g) - w)) * (1. - age) * .7;
          for (int i = 0; i < 3; i++) { float s = float(i) - 1.; vec2 o = vec2(s * (.22 + .5 * age), .62 - (1.5 - .5 * abs(s)) * age * (2. - 2. * age) - .05); a += smoothstep(.13, .05, length(p - o)) * (1. - age); } if (a < .01) discard; gl_FragColor = c * a; }` }));
    for (const o of [this.o, this.drops]) { o.frustumCulled = false; o.layers.set(1); o.renderOrder = 10; scene.add(o); }
  }
  // height: of the picture in pixels.
  update(cam, dt, amount, height) {
    const u = this.uniforms; const h = u.hall.value; const c = cam.position; u.cam.value.copy(c); u.amount.value = amount; u.px.value = (2 * Math.tan(cam.fov * Math.PI / 360)) / height; this.o.visible = this.drops.visible = amount > 0.02; if (!this.o.visible) return;
    this.due = Math.min(60, this.due + dt * amount * 1500); const { at } = this;
    for (; this.due > 1; this.due--) { const a = Math.random() * 6.283; const r = 1.2 + 15 * Math.random() ** 0.8; const x = c.x + Math.sin(a) * r; const z = c.z + Math.cos(a) * r; if (Math.max(Math.abs(x - h.x) / h.z, Math.abs(z - h.y) / h.w) < 1) continue; const s = this.city.surface(x, z); if (s === S.BUILDING || s === S.GRASS || s === S.WATER) continue; this.n = (this.n + 1) % SPLASHES; at.set([x, this.city.footHeight(x, z), z, U.time.value + Math.random() * 0.02], this.n * 4); }
    this.drops.geometry.attributes.at.needsUpdate = true;
  }
}

const N = 2600;
// All fields at once: an object that gets this many one by one is slow for good.
const particle = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, s0: 0, s1: 0, rgb: null, alpha: 0, grav: 0, drag: 0, glow: false, low: 0, seed: 0 });
export class Particles {
  constructor(scene) {
    this.p = new Float32Array(N * 3); this.c = new Float32Array(N * 4); this.d = Array.from({ length: N }, particle); this.i = 0; this.flashes = []; // light that a bang throws around
    const g = new THREE.BufferGeometry(); this.m3 = new Float32Array(N * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('more', new THREE.BufferAttribute(this.m3, 3));
    const m = new THREE.ShaderMaterial({
      ...wet, uniforms: { h: { value: 900 } },
      // more: size, a number for the puff (below 0: a drop or a spark), and how far it is through its life. Negative alpha marks what glows: it adds
      // light instead of covering.
      vertexShader: `attribute vec4 col; attribute vec3 more; varying vec4 c; varying vec3 k; uniform float h; ${LIGHT}
        void main() { c = col; k = more; if (col.a > 0.) c.rgb *= min(lightAt(position, cameraPosition) * 2., vec3(3.)); vec4 v = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(more.x * h / -v.z, 700.); if (more.x <= 0.) gl_Position.z = 2. * gl_Position.w; }`,
      // Smoke and fire billow, and what lies lower in them is in the shade of the rest.
      fragmentShader: `varying vec4 c; varying vec3 k; uniform sampler2D uClouds;
        float thick(vec2 p, vec2 at) { return texture2D(uClouds, p * .055 + at).r * .72 + texture2D(uClouds, p * .19 + at.yx * 3.).g * .28; }
        void main() {
          vec2 p = gl_PointCoord * 2. - 1.; float r = dot(p, p); if (r > 1.) discard; float a = abs(c.a);
          if (k.y < 0.) { a *= 1. - r; gl_FragColor = vec4(c.rgb * a, c.a < 0. ? 0. : a); } else {
          float t = k.y * 40. + k.z * (k.y - .5) * 2.4; mat2 turn = mat2(cos(t), sin(t), -sin(t), cos(t)); vec2 at = k.y * vec2(7.3, 3.1); float n = thick(turn * p, at), d = (1. - r) * 1.15 + n * 1.5 - 1.25 - k.z * .3;
          a *= smoothstep(0., .5, d); if (a < .003) discard; float lit = clamp(.72 + (n - thick(turn * (p + vec2(0., -.35)), at)) * 2.2 - p.y * .22, .3, 1.35);
          gl_FragColor = c.a < 0. ? vec4(c.rgb * vec3(1., .45 + .9 * d, .2 + 1.6 * d * d) * a * (.5 + d), a * .25) : vec4(c.rgb * lit * a, a); }
        }`,
    });
    this.m = m; this.o = new THREE.Points(g, m); this.o.frustumCulled = false; scene.add(this.o);
  }
  add(x, y, z, vx, vy, vz, life, s0, s1, rgb, alpha, grav = 0, drag = 0.5, glow = false) {
    const d = this.d[this.i];
    Object.assign(d, { x, y, z, vx, vy, vz, t: life, life, s0, s1, rgb, alpha, grav, drag, glow, low: y < -1 ? -9 : 0.03, seed: s1 < 0.6 ? -Math.random() : Math.random() });
    this.i = (this.i + 1) % N;
  }
  burst(kind, x, y, z, n = 1) {
    const R = (a) => (Math.random() - 0.5) * 2 * a;
    if (kind === 'spark') for (let k = 0; k < 14 * n; k++) this.add(x, y, z, R(6), Math.random() * 5, R(6), 0.25 + Math.random() * 0.4, 0.07, 0.02, [9, 4.5, 1.2], 1, 14, 0.5, true);
    else if (kind === 'splash') {
      // A crown of drops, and the white water it throws up in the middle.
      const up = Math.min(1.6, n);
      for (let k = 0; k < 60 * n; k++) { const a = Math.random() * 6.283; const r = (0.3 + Math.random()) * up; const v = 1 + Math.random() * 2.8; this.add(x + Math.sin(a) * r, y, z + Math.cos(a) * r, Math.sin(a) * v, 2.5 + Math.random() * 5.5 * up, Math.cos(a) * v, 0.6 + Math.random() * 0.7, 0.05 + Math.random() * 0.09, 0.05, [0.8, 0.88, 0.9], 0.8, 12); }
      for (let k = 0; k < 10 * n; k++) this.add(x + R(0.7 * up), y + 0.1, z + R(0.7 * up), R(1.3), 2 + Math.random() * 4 * up, R(1.3), 0.6 + Math.random() * 0.6, 0.5, 1.8, [0.72, 0.8, 0.83], 0.5, 11);
    } else if (kind === 'grease') for (let k = 0; k < 16; k++) this.add(x + R(1), y, z + R(1), R(3), 2 + Math.random() * 3, R(3), 0.9, 0.14, 0.2, [0.75, 0.5, 0.08], 0.9, 12);
    else if (kind === 'stars') for (let k = 0; k < 7; k++) this.add(x, y, z, R(2.4), 1.5 + Math.random() * 2, R(2.4), 0.55, 0.13, 0.05, [5, 4, 1], 1, 4, 1, true);
    else if (kind === 'explosion') {
      this.flashes.push({ x, y: Math.max(0, y - 1), z, t: 0.7, life: 0.7, wide: 26, rgb: [9, 4.4, 1.4] });
      for (let k = 0; k < 46 * n; k++) this.add(x + R(1), y + Math.random(), z + R(1), R(6), 2 + Math.random() * 7, R(6), 0.35 + Math.random() * 0.4, 1.2, 3.2, [7, 2.4, 0.5], 0.55, -2, 2, true);
      for (let k = 0; k < 40 * n; k++) this.add(x + R(1.4), y + Math.random() * 2, z + R(1.4), R(3), 2 + Math.random() * 3, R(3), 1.6 + Math.random() * 1.6, 1.4, 5, [0.05, 0.05, 0.055], 0.5, -1.2, 1.2);
    } else if (kind === 'firework') {
      const P = [[9, 1.2, 1], [1, 6, 2], [1.4, 3, 9], [9, 6, 1.4], [8, 1.6, 7]]; const a = P[Math.floor(Math.random() * P.length)]; const b = P[Math.floor(Math.random() * P.length)];
      this.flashes.push({ x, y: 0, z, t: 0.9, life: 0.9, wide: 40, rgb: a.map((v) => v * 0.35) });
      for (let k = 0; k < 170 * n; k++) { const u = Math.random() * 6.283; const w = Math.acos(1 - 2 * Math.random()); const v = 8 + Math.random() * 5; this.add(x, y + 0.4, z, Math.sin(w) * Math.cos(u) * v, Math.cos(w) * v + 2.5, Math.sin(w) * Math.sin(u) * v, 0.8 + Math.random() * 0.8, 0.22, 0.05, k % 2 ? a : b, 1, 5, 1.5, true); }
      for (let k = 0; k < 14; k++) this.add(x + R(1), y + 0.5, z + R(1), R(2), 1 + Math.random() * 2, R(2), 1.8, 1, 3.6, [0.2, 0.2, 0.22], 0.3, -0.8, 1);
    }
  }
  update(dt, height) {
    this.m.uniforms.h.value = height * 1.1; let alive = 0;
    for (let i = 0; i < N; i++) {
      const d = this.d[i];
      if (d.t <= 0) { this.m3[i * 3] = 0; continue; }
      alive++; d.t -= dt; const k = 1 - d.t / d.life; const f = Math.exp(-d.drag * dt);
      d.vx *= f; d.vz *= f; d.vy = d.vy * f - d.grav * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.y < d.low && d.vy < 0) { d.y = d.low; d.vy *= -0.3; }
      this.p.set([d.x, d.y, d.z], i * 3); this.m3.set([d.s0 + (d.s1 - d.s0) * k, d.seed, k], i * 3);
      const a = d.alpha * (1 - k) * Math.min(1, k * 12 + (d.glow ? 1 : 0)); this.c.set([d.rgb[0], d.rgb[1], d.rgb[2], d.glow ? -a : a], i * 4);
    }
    this.o.visible = alive > 0; if (alive) for (const k of ['position', 'col', 'more']) this.o.geometry.attributes[k].needsUpdate = true;
  }
}

// Light sources: the glow around each of them, and what those that move throw on the street.
export class Lights {
  constructor(scene, city, shine) {
    this.max = 1500; this.gp = new Float32Array(this.max * 3); this.gc = new Float32Array(this.max * 3); this.gs = new Float32Array(this.max);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.gp, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.gc, 3)); g.setAttribute('size', new THREE.BufferAttribute(this.gs, 1));
    this.gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 900 }, fog: { value: 0.004 }, uRain: U.rain },
      // Close by one sees the lamp itself, with only a haze around it. Far off the spot of light is all there is. It counts as ninety centimetres nearer, or the front of a car would stick out of it.
      vertexShader: 'attribute vec3 col; attribute float size; varying vec3 c; varying float far; uniform float h, fog; void main() { vec4 v = modelViewMatrix * vec4(position, 1.); float d = -v.z; far = smoothstep(10., 70., d); c = col * exp(-d * fog); v.xyz *= 1. - min(.3, .9 / d); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * h / d, 2., h * .2); }',
      fragmentShader: `varying vec3 c; varying float far; uniform float uRain; void main() { float r = length(gl_PointCoord * 2. - 1.); if (r > 1.) discard; float s = 1. - r; gl_FragColor = vec4(c * (far * exp(-r * r * 34.) + s * s * s * mix(s * s, 1., far) * (.05 + .05 * uRain + .1 * far)), 1.); }` });
    this.glow = new THREE.Points(g, this.gm); this.glow.frustumCulled = false; scene.add(this.glow);
    this.city = city; this.shine = shine;
  }
  add(x, y, z, r, g, b, s) { const i = this.n; if (i >= this.max) return; this.gp[i * 3] = x; this.gp[i * 3 + 1] = y; this.gp[i * 3 + 2] = z; this.gc[i * 3] = r; this.gc[i * 3 + 1] = g; this.gc[i * 3 + 2] = b; this.gs[i] = s; this.n++; }
  // cars: the VehicleView, which knows where every lamp is.
  update(game, props, night, cam, time, dt, height, flashes, cars) {
    this.n = 0; const { shine } = this; const on = Math.max(0, night - 0.15) / 0.85;
    this.gm.uniforms.h.value = height;
    if (on > 0.01) props.lamps.forEach((l) => { if (l.hit) return; const d = Math.abs(l.x - cam.x) + Math.abs(l.z - cam.z); if (d < 420) { const { x, y, z, color = [1, 0.55, 0.25], power = 1 } = lampHead(l); const k = 5 * on * Math.sqrt(power); this.add(x, y, z, k * color[0], k * color[1], k * color[2], 2.2); } });
    // Traffic lights, on their posts beside each arriving lane.
    this.city.signals.forEach((l, i) => {
      if (Math.abs(l.x - cam.x) > 170 || Math.abs(l.z - cam.z) > 170 || props.signals[i].hit) return; const c = this.city.light(l.n, l.e, game.time);
      if ((cam.x - l.x) * Math.sin(l.yaw) + (cam.z - l.z) * Math.cos(l.yaw) > -1) this.add(l.x + Math.sin(l.yaw) * 0.3, CURB + (c === 'r' ? 3.21 : c === 'y' ? 2.88 : 2.55), l.z + Math.cos(l.yaw) * 0.3, c === 'g' ? 0.1 : 2.4, c === 'r' ? 0.12 : c === 'y' ? 1.4 : 2.2, c === 'g' ? 1.1 : 0.05, 1.2);
    });
    // How much the lamps of something in front of the camera dazzle: those at its front, and those at the back.
    const glare = ({ x, y, z, sin, cos }, k) => { const away = Math.hypot(cam.x - x, cam.y - y, cam.z - z) || 1; const face = ((cam.x - x) * sin + (cam.z - z) * cos) / away; const near = k * (1 + 3 * clamp(1.3 - away / 50, 0, 1)); return [near * clamp(face * 1.8 - 0.1, 0.03, 1), near * clamp(0.1 - face * 1.5, 0.03, 1)]; };
    for (const v of game.vehicles) {
      const lit = v.driver && v.alive; if (!lit && !v.siren) continue;
      if (Math.abs(v.x - cam.x) > 230 || Math.abs(v.z - cam.z) > 230) continue;
      const f = v.spec.l / 2; const k = on * (v.spec.bike ? 0.4 : 1); const [fore, aft] = glare(v, k);
      if (lit && k > 0.02) {
        for (const s of v.spec.bike ? [0] : [-1, 1]) for (const [end, l, r, g, b, size] of [['front', fore, 4, 3.6, 2.9, 2], ['rear', aft, 2.2, 0.1, 0.05, v.brake > 0.05 ? 2 : 1.2]]) {
          const p = cars.lamp(v, end, s); if (!p) continue; const turn = cars.blinks(v, s); const m = turn ? l * 0.4 : l; this.add(p.x, p.y, p.z, r * m, g * m, b * m, size); if (turn) this.add(p.x, p.y, p.z, 4.5 * l, 1.5 * l, 0.06 * l, 1.8);
        }
        // The player's car has a real light in front.
        const whole = (end) => (v.spec.bike ? 1 : [-1, 1].filter((s) => cars.lamp(v, end, s)).length / 2); const p = (v === game.player.vehicle ? 1.2 : 3.6) * whole('front'); if (v.spec.bike) shine.add(POOL, v.x + v.sin * 3.4, v.z + v.cos * 3.4, 0, 1, 2.6, 0, v.y, 0.7, 0.65, 0.5); else shine.add(BEAM, v.x + v.sin * f, v.z + v.cos * f, v.sin, v.cos, 11, 34, v.y, p, p * 0.92, p * 0.74);
        const t = (v.brake > 0.05 ? 0.9 : 0.3) * whole('rear'); if (!v.spec.bike) shine.add(POOL, v.x - v.sin * (f + 0.7), v.z - v.cos * (f + 0.7), 0, 1, 4.2, 0, v.y, t, t * 0.05, t * 0.03);
      }
      if (v.siren) { const s = Math.floor(time * 7) % 2 ? 1 : -1; const p = cars.lamp(v, 'blue', s); if (p) this.add(p.x, p.y, p.z, 0.25, 0.7, 4.5, 3.4); shine.add(POOL, v.x + v.cos * s * 1.2, v.z - v.sin * s * 1.2, 0, 1, 17, 0, v.y, 0.08, 0.35, 2.6); }
    }
    const h = game.police.heli;
    if (h?.lit) { const { lamp, spot } = cars.search; shine.add(SPOT, spot.x, spot.z, 0, 1, WIDE, 0, spot.y, 2.6, 2.9, 3.4); this.add(lamp.x, lamp.y, lamp.z, 3, 3.4, 4, 5); }
    for (const s of game.shots) if (s.kind === 'pijl') this.add(s.x, s.y, s.z, 5, 2.4, 0.7, 2); else if (s.kind === 'pellet') this.add(s.x, s.y, s.z, 1, 1.6, 2.4, 0.4); else if (Math.sin(time * 40) > 0) this.add(s.x, s.y + 0.1, s.z, 4, 1.5, 0.3, 0.7);
    // Trams: the lamps at both ends and what the windows throw on the street. Then rockets on their way, and bangs.
    for (const t of game.trams) t.cars.forEach((c, i) => {
      if (c.hidden) return; shine.add(RIM, c.x, c.z, c.sin, c.cos, 1.2, 4.6, c.y, 0.62, 0.6, 0.5); if (i === 1 || on < 0.02) return; const d = i ? -4.74 : 4.74; const l = glare(c, on)[i ? 1 : 0];
      for (const s of [-0.96, 0.96]) this.add(c.x + c.sin * d + c.cos * s, c.y + (i ? 0.57 : 0.74), c.z + c.cos * d - c.sin * s, (i ? 2.2 : 4) * l, (i ? 0.1 : 3.6) * l, (i ? 0.05 : 2.9) * l, i ? 1.4 : 2); if (!i) shine.add(BEAM, c.x + c.sin * 5, c.z + c.cos * 5, c.sin, c.cos, 11, 34, c.y, 3, 2.8, 2.2);
    });
    for (const s of game.shots) if (s.kind === 'pijl') shine.add(POOL, s.x, s.z, 0, 1, 7, 0, 0, 1.6, 0.8, 0.25);
    for (let i = flashes.length - 1; i >= 0; i--) { const q = flashes[i]; q.t -= dt; if (q.t <= 0) { flashes.splice(i, 1); continue; } const e = (q.t / q.life) ** 2; shine.add(POOL, q.x, q.z, 0, 1, q.wide, 0, q.y, q.rgb[0] * e, q.rgb[1] * e, q.rgb[2] * e); }
    if (on > 0) shine.paint(cam.x, cam.z); else shine.n = 0;
    this.glow.geometry.setDrawRange(0, this.n); for (const k of ['position', 'col', 'size']) this.glow.geometry.attributes[k].needsUpdate = true;
  }
}

// Where a rear tyre meets the road: x and z, on the left (1) or the right (-1).
export const tyreAt = (v, side) => [v.x - v.sin * v.spec.l * 0.3 + v.cos * side * v.hx * 0.82, v.z - v.cos * v.spec.l * 0.3 - v.sin * side * v.hx * 0.82];

// Rubber on the road: the marks of sliding and spinning tyres. The oldest make way for new ones.
const SK = 6000;
export class Skids {
  constructor(scene) {
    const g = new THREE.BufferGeometry(); this.p = new Float32Array(SK * 18); this.a = new Float32Array(SK * 6); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('al', new THREE.BufferAttribute(this.a, 1)); g.setDrawRange(0, 0);
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: 'attribute float al; varying float a; void main(){ a = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(.01, .01, .012, a); }' }));
    this.o.layers.set(1); this.o.frustumCulled = false; scene.add(this.o); this.i = 0; this.n = 0; this.last = new WeakMap(); // of every car: where its tyres were, and the pieces that end there
  }
  // Only what changed goes to the graphics card.
  send(name, i, n) { const b = this.o.geometry.attributes[name]; b.addUpdateRange(i * n, n); b.needsUpdate = true; }
  shade(i, dark) { this.a.fill(dark, i * 6, i * 6 + 6); this.send('al', i, 6); }
  // A piece from a to b, 20 cm wide. Returns its number.
  piece(a, b, dark) {
    const dx = b[0] - a[0]; const dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; const nx = (-dz / l) * 0.1; const nz = (dx / l) * 0.1; const { i } = this;
    const q = [[a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz]];
    [0, 1, 2, 0, 2, 3].forEach((c, j) => this.p.set(q[c], i * 18 + j * 3)); this.send('position', i, 18); this.shade(i, dark);
    this.i = (i + 1) % SK; if (this.n < SK) this.o.geometry.setDrawRange(0, ++this.n * 6); return i;
  }
  update(game, dt) {
    for (const v of game.vehicles) {
      const burns = v.spin > 1; const on = v.grounded && !v.spec.bike && !v.sunk && (burns ? v.surf !== S.GRASS && v.surf !== S.YARD : v.slip > 1.4 && v.speed > 3); // spinning wheels dig into loose ground instead
      if (!on) { this.last.delete(v); continue; }
      const up = v.y - game.city.groundHeight(v.x, v.z) + 0.025; const at = [-1, 1].map((s) => { const [x, z] = tyreAt(v, s); return [x, up + game.city.footHeight(x, z), z]; });
      const was = this.last.get(v); const far = was ? Math.hypot(at[0][0] - was.at[0][0], at[0][2] - was.at[0][2]) : 0;
      if (was && far < 0.25) { // the longer they spin in one place, the blacker it gets
        if (burns && was.pieces) { was.dark = Math.min(0.85, was.dark + dt * 0.03 * v.spin); for (const i of was.pieces) this.shade(i, was.dark); }
        continue;
      }
      let pieces = null; let dark = Math.min(0.5, v.slip * 0.09);
      if (was) { if (far < 4) pieces = at.map((b, k) => this.piece(was.at[k], b, dark)); } else if (burns) { dark = 0.05; pieces = at.map(([x, y, z]) => this.piece([x - v.sin * 0.13, y, z - v.cos * 0.13], [x + v.sin * 0.13, y, z + v.cos * 0.13], dark)); }
      this.last.set(v, { at, pieces, dark });
    }
  }
}
