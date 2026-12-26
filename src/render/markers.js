// What shows the way and what there is to find: markers for jobs and goals, lost umbrellas, sensor masts, cash.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U } from './materials.js';
import { POOL } from './shine.js';
import { CURB, WATER_Y } from '../world/surface.js';

const TAU = Math.PI * 2; const { sin, cos, abs, max, min } = Math; const paint = new THREE.Color();
const COLORS = { story: 0xf2b632, job: 0x3ce0ff, goal: 0xf2b632, car: 0x7dff8a, foe: 0xff5a3c, plumb: 0xffffff };

// ---- shapes ----
const tinted = (g, hex) => { paint.set(hex); const n = g.attributes.position.count; const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) paint.toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
// A sheet of nu by nv quads; f(u, v) gives the place of each corner.
function sheet(nu, nv, f) {
  const p = []; const uv = []; const index = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; const b = a + nu + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
// A rod along at(t), t from 0 to 1, as thick as r(t) says. It lies in one plane, whose normal is `flat`.
function rod(at, r, steps = 16, sides = 10, flat = [0, 0, 1]) {
  const n = new THREE.Vector3(...flat); const a = new THREE.Vector3(); const b = new THREE.Vector3(); const side = new THREE.Vector3();
  return sheet(sides, steps, (u, v) => { a.set(...at(max(0, v - 1e-3))); b.set(...at(min(1, v + 1e-3))); side.subVectors(b, a).normalize().cross(n); const [x, y, z] = at(v); const k = r(v); const c = cos(u * TAU) * k; const s = sin(u * TAU) * k; return [x + side.x * c + n.x * s, y + side.y * c + n.y * s, z + side.z * c + n.z * s]; });
}
const round = (r0, r1, h, x, y, z, sides = 16) => new THREE.CylinderGeometry(r0, r1, h, sides).translate(x, y, z); const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const merged = (list) => mergeGeometries(list.map(([g, hex]) => tinted(g, hex)));
const plate = (points, thick, bevel) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), { depth: thick, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -thick / 2); g.setIndex([...Array(g.attributes.position.count).keys()]); return g; };

// The block and hook of a crane, a metre and a half high: Sjaan's idea of a signpost.
function craneHook() {
  const bend = (t) => { const a = (0.5 - 1.66 * t) * Math.PI; return [cos(a) * 0.33, sin(a) * 0.33, 0]; }; const thick = (t) => (t < 0.55 ? 0.075 + 0.055 * sin((t / 0.55) * Math.PI / 2) : 0.13 - 0.1 * ((t - 0.55) / 0.45) ** 1.3); const cheek = [[-0.2, 0.86], [0.2, 0.86], [0.31, 1.02], [0.31, 1.3], [0.17, 1.5], [-0.17, 1.5], [-0.31, 1.3], [-0.31, 1.02]];
  return merged([
    [rod(bend, thick, 30, 12), 0xffffff], [round(0.02, 0.03, 0.03, ...bend(1)), 0xffffff], [round(0.075, 0.075, 0.4, 0, 0.53, 0), 0xffffff], [round(0.15, 0.15, 0.13, 0, 0.77, 0, 6), 0x565656],
    [rod((t) => [0.02 - 0.27 * t, 0.42 - 0.23 * t, 0], () => 0.018, 1, 6), 0x565656], // the catch across its mouth
    ...[-0.16, 0.16].map((z) => [plate(cheek, 0.05, 0.016).translate(0, 0, z), 0xffffff]), [round(0.27, 0.27, 0.12, 0, 0, 0, 24).rotateX(Math.PI / 2).translate(0, 1.18, 0), 0x3a3a3a], [round(0.07, 0.07, 0.46, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(0, 1.18, 0), 0x8a8a8a],
    ...[-0.22, 0.22].map((x) => [round(0.022, 0.022, 0.5, x, 1.72, 0, 6), 0x565656]),
  ]);
}
const chevron = () => tinted(plate([[0, -0.42], [0.46, 0.1], [0.46, 0.42], [0, -0.08], [-0.46, 0.42], [-0.46, 0.1]], 0.13, 0.035), 0xffffff);

// An umbrella with eight ribs and the cloth pulled tight between them. The grip is at 0, the point at 0.82.
function umbrella() {
  const R = 0.6; const high = (r) => 0.74 - 0.215 * r ** 2.1;
  const cloth = sheet(64, 10, (u, r) => { const f = abs(((u * 8) % 1) * 2 - 1); const slack = 1 - f * f; const out = R * r * (1 - 0.09 * slack * r ** 3); return [sin(u * TAU) * out, high(r) - 0.024 * slack * sin(min(1, r * 1.05) * Math.PI) + 0.014 * slack * r ** 6, cos(u * TAU) * out]; });
  // Two shades by turns, and a darker hem.
  const c = new Float32Array(cloth.attributes.position.count * 3); for (let i = 0; i < c.length / 3; i++) { const k = (Math.floor((i % 65) / 8) % 2 ? 0.5 : 1) * (i >= 65 * 10 ? 0.55 : 1); c.fill(k, i * 3, i * 3 + 3); } cloth.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const ribs = Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * TAU; const rib = (r) => [sin(a) * R * r, high(r) - 0.007, cos(a) * R * r]; const across = [cos(a), 0, -sin(a)]; const e = rib(0.5); return [[rod((t) => rib(0.03 + t), () => 0.0035, 6, 5, across), 0xb9bec2], [rod((t) => [e[0] * t, 0.43 + (e[1] - 0.43) * t, e[2] * t], () => 0.003, 1, 5, across), 0xb9bec2]]; }).flat();
  const grip = (t) => { const a = t < 0.45 ? 0 : ((t - 0.45) / 0.55) * 3.5; return a ? [0.045 - cos(a) * 0.045, -0.12 - sin(a) * 0.045, 0] : [0, 0.06 - (t / 0.45) * 0.18, 0]; };
  return { cloth, frame: merged([...ribs, [round(0.0065, 0.0065, 0.78, 0, 0.42, 0, 8), 0xb9bec2], [round(0.001, 0.006, 0.05, 0, 0.83, 0, 8), 0xb9bec2], [round(0.014, 0.014, 0.06, 0, 0.43, 0, 10), 0x1c2023], [rod(grip, (t) => 0.014 * (t > 0.97 ? 0.5 : 1), 26, 8), 0x6b3f22]]) };
}

// The dark under it, seen from above: below the cloth, and where its rim and its handle rest.
const under = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'varying vec2 vAt; void main() { vAt = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: /* glsl */`
  varying vec2 vAt; float spot(vec2 c, vec2 r, float dark) { return 1. - dark * smoothstep(1., 0., length((vAt - c) / r)); }
  void main() { gl_FragColor = vec4(.004, .006, .01, 1. - spot(vec2(.46, 0.), vec2(.66, .78), .62) * spot(vec2(.76, 0.), vec2(.16, .3), .6) * spot(vec2(-.06, 0.), vec2(.1, .07), .7)); }` });

// Nine metres of municipal attention: foot, cabinet, pole with climbing pegs and a collar of cameras. The eye on top is a thing of its own.
function sensorMast() {
  const zinc = 0x8d979c; const dark = 0x23292d; const parts = [[box(1, 0.3, 1, 0, 0.15, 0), 0x9a978f], [box(0.86, 0.1, 0.86, 0, 0.35, 0), 0x8c8981], [round(0.26, 0.26, 0.05, 0, 0.425, 0), zinc], [round(0.095, 0.16, 8.2, 0, 4.5, 0, 20), zinc], [round(0.13, 0.15, 0.08, 0, 3.1, 0, 20), 0x6d777c], [round(0.115, 0.13, 0.08, 0, 6.1, 0, 20), 0x6d777c]];
  for (let k = 0; k < 6; k++) parts.push([round(0.022, 0.022, 0.09, sin((k / 6) * TAU) * 0.215, 0.47, cos((k / 6) * TAU) * 0.215, 6), dark]);
  parts.push([box(0.46, 0.82, 0.26, 0, 1.42, 0.27), 0xb7bcbc], [box(0.5, 0.03, 0.31, 0, 1.845, 0.28), 0x8f9698], [box(0.4, 0.74, 0.012, 0, 1.41, 0.405), 0xc6caca], [box(0.03, 0.1, 0.03, 0.15, 1.42, 0.42), dark], [box(0.2, 0.2, 0.006, -0.05, 1.6, 0.414), 0xf2b632], [box(0.05, 0.5, 0.05, 0, 0.75, 0.2), dark]);
  for (let k = 0; k < 17; k++) parts.push([round(0.013, 0.013, 0.24, 0, 0, 0, 6).rotateZ(Math.PI / 2).translate((k % 2 ? 1 : -1) * 0.21, 2.4 + k * 0.33, 0), 0x6d777c]);
  parts.push([new THREE.TorusGeometry(0.44, 0.03, 8, 32).rotateX(Math.PI / 2).translate(0, 8.3, 0), dark], [round(0.17, 0.17, 0.16, 0, 8.62, 0, 24), dark], [round(0.012, 0.018, 1.5, 0.3, 9.05, -0.3, 6), dark]);
  for (let k = 0; k < 3; k++) { const turn = (g) => g.rotateY((k / 3) * TAU + 0.5); parts.push([turn(round(0.02, 0.02, 0.44, 0, 0, 0, 6).rotateX(Math.PI / 2).translate(0, 8.3, 0.22)), dark], [turn(box(0.17, 0.16, 0.34, 0, 8.17, 0.5)), 0xd4d7d6], [turn(box(0.21, 0.025, 0.42, 0, 8.265, 0.53)), 0xd4d7d6], [turn(round(0.062, 0.062, 0.04, 0, 0, 0, 16).rotateX(Math.PI / 2).translate(0, 8.17, 0.68)), 0x0b0d0f]); }
  return merged(parts);
}
const eyeball = () => merged([[new THREE.SphereGeometry(0.36, 28, 20), 0x15191c], [new THREE.TorusGeometry(0.2, 0.035, 10, 32).translate(0, 0, 0.29), 0xc9cdcc], [new THREE.TorusGeometry(0.362, 0.018, 8, 36), 0x59636a]]);

// Banknotes: a little stack, not quite straight.
function notes() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#d9e4d4'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#4c8f78';
  for (let k = 0; k < 26; k++) { x.globalAlpha = 0.35; x.beginPath(); for (let i = 0; i <= 64; i++) x.lineTo(i * 4, 64 + sin(i * 0.19 + k * 0.24) * (10 + k * 1.9)); x.stroke(); } x.globalAlpha = 1; x.lineWidth = 5; x.strokeRect(6, 6, 244, 116); x.fillStyle = '#2c6e58'; x.font = 'bold 44px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('20', 46, 40); x.fillText('20', 212, 92);
  x.beginPath(); x.arc(130, 72, 34, Math.PI, 0); x.fill(); x.fillRect(128, 60, 4, 46); x.strokeStyle = '#2c6e58'; x.lineWidth = 4; x.beginPath(); x.arc(123, 104, 7, 0, Math.PI); x.stroke(); // an umbrella for a portrait
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const g = mergeGeometries([[-0.35, 0, 0], [0.1, 0.012, 0.03], [0.62, 0.024, -0.02], [1.7, 0.036, 0.01]].map(([yaw, y, d]) => sheet(8, 2, (u, v) => [(u - 0.5) * 0.42, 0.05 * (u - 0.5) ** 2 * 4 * (1 + yaw * 0.4), (0.5 - v) * 0.21]).rotateY(yaw).translate(d, y, d)));
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.75, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: 0.12 }));
}

// ---- light without a lamp ----
// The mark on the ground: a rim, dashes that turn, and a wave that runs out. p is in metres.
const mark = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tint: { value: new THREE.Color() }, wide: { value: 1 }, plumb: { value: 0 }, uTime: U.time },
  vertexShader: 'varying vec2 p; uniform float wide; void main() { p = position.xz * wide * 1.15; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * wide * 1.15, 0., position.z * wide * 1.15, 1.); }',
  fragmentShader: /* glsl */`
    varying vec2 p; uniform vec3 tint; uniform float wide, plumb, uTime;
    void main() {
      float r = length(p), a = atan(p.y, p.x) / 6.2832, w = max(fwidth(r), .001), wave = fract(uTime * .45), ring = (r - wide * wave) / (.12 * wide);
      #define LINE(at, half_) (1. - smoothstep(half_, half_ + w * 1.5, abs(r - (at))))
      float v = LINE(wide, .035) + .55 * LINE(wide * .84, .022) * smoothstep(.0, .06, abs(fract(a * 12. + uTime * .12) - .5) - .16) + .4 * (1. - wave) * exp(-ring * ring) + .1 * smoothstep(wide, wide * .3, r);
      if (plumb > .5) v = LINE(wide, .03) + LINE(wide * .55, .03) + (1. - smoothstep(.02, .02 + w, min(abs(p.x), abs(p.y)))) * step(r, wide);
      v = min(v, 1.) * step(r, wide * 1.12); gl_FragColor = vec4(tint * v * 1.5, v * .55);
    }`,
});
// A curtain of light that stands on it.
const curtain = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { tint: { value: new THREE.Color() }, uTime: U.time },
  vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 q; uniform vec3 tint; uniform float uTime; void main() { float s = .72 + .28 * sin(q.x * 75.4 + uTime * .9) * sin(q.x * 31.4 - uTime * .6); gl_FragColor = vec4(tint * (pow(max(1. - q.y, 0.), 2.6) * s * .42), 1.); }`,
});

export class Markers {
  constructor(scene, city, shine) {
    this.scene = scene; this.shine = shine; this.pool = []; this.masts = []; this.cash = []; this.notes = null;
    this.geo = { hook: craneHook(), arrow: chevron(), disc: new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), wall: new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, 0.5, 0) };
    const { cloth, frame } = umbrella(); const dark = new THREE.PlaneGeometry(2.4, 2.4).rotateX(-Math.PI / 2); const shade = under(); const steel = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.35 });
    this.umbrellas = city.umbrellas.map((u) => {
      const color = [0xd8432a, 0x1f9fc0, 0xe0a21c, 0xd05c8c][u.id % 4]; const tilt = new THREE.Group(); const g = new THREE.Group(); const skin = new THREE.Mesh(cloth, new THREE.MeshStandardMaterial({ color, vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, emissive: color, emissiveIntensity: 0.12 })); tilt.add(skin, new THREE.Mesh(frame, steel)); g.add(tilt); g.visible = false;
      // It lies as an open umbrella comes to rest, on its rim and its handle, and the wind rocks it on its rim.
      for (const m of tilt.children) { m.castShadow = true; m.receiveShadow = true; } const patch = new THREE.Mesh(dark, shade); patch.position.y = 0.008; patch.layers.set(1); g.add(patch); g.position.set(u.x, city.footHeight(u.x, u.z), u.z); g.scale.setScalar(1.25); scene.add(g); return { g, tilt, tint: new THREE.Color(color) };
    });
  }
  get(k) {
    return this.pool[k] ??= (() => {
      const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 }); const hook = new THREE.Mesh(this.geo.hook, m); const arrow = new THREE.Mesh(this.geo.arrow, m); hook.castShadow = true;
      const disc = new THREE.Mesh(this.geo.disc, mark()); const wall = new THREE.Mesh(this.geo.wall, curtain()); disc.layers.set(1); disc.frustumCulled = false; g.add(hook, arrow, disc, wall); this.scene.add(g); return { g, m, hook, arrow, disc, wall };
    })();
  }
  update(game, time, cam, night) {
    const dt = Math.min(0.1, time - (this.then ?? time)); this.then = time;
    const cr = game.crane; const list = game.cutscene ? [] : game.player.state === 'crane' ? [...game.markers, { x: cr.x + cr.sx, z: cr.z + cr.sz, kind: 'plumb', r: 1.5 }] : game.markers;
    for (let k = 0; k < max(list.length, this.pool.length); k++) {
      const a = list[k]; const own = game.player.vehicle; const o = this.get(k); o.g.visible = !!a && !(own && a.kind === 'car' && own.x === a.x); if (!o.g.visible) continue;
      const c = paint.setHex(COLORS[a.kind] ?? 0xffffff); const y = game.city.isWater(a.x, a.z) ? WATER_Y : game.city.groundHeight(a.x, a.z) + CURB + 0.04; const job = a.kind === 'story' || a.kind === 'job'; const plumb = a.kind === 'plumb'; const wide = min(a.r && a.r < 20 ? a.r : 1.6, 7);
      o.g.position.set(a.x, y, a.z); o.m.color.copy(c); o.m.emissive.copy(c); o.m.emissiveIntensity = 0.35 + 0.25 * night;
      o.hook.visible = job; o.hook.position.y = 1.75 + sin(time * 2) * 0.1; o.hook.rotation.y = time * 1.1; o.hook.rotation.z = sin(time * 1.3) * 0.05;
      o.arrow.visible = !job && !plumb; o.arrow.position.y = (a.high ? a.high + 1.6 : 2.9) + sin(time * 4) * 0.16; o.arrow.rotation.y = Math.atan2(cam.x - a.x, cam.z - a.z) + sin(time * 1.6) * 0.45;
      o.disc.visible = a.kind !== 'foe'; o.disc.material.uniforms.tint.value.copy(c); o.disc.material.uniforms.wide.value = wide; o.disc.material.uniforms.plumb.value = plumb ? 1 : 0;
      o.wall.visible = o.disc.visible && !plumb; o.wall.scale.set(wide, 1.1 + wide * 0.12, wide); o.wall.material.uniforms.tint.value.copy(c);
      if (o.disc.visible) this.shine.add(POOL, a.x, a.z, 0, 1, wide + 3, 0, y, c.r * 0.7, c.g * 0.7, c.b * 0.7);
    }
    game.city.umbrellas.forEach((u, i) => {
      const { g, tilt, tint } = this.umbrellas[i]; g.visible = !game.found.has(u.id) && Math.hypot(u.x - cam.x, u.z - cam.z) < 170; if (!g.visible) return;
      const gust = sin(time * 0.9 + i) * sin(time * 2.3 + i * 2); g.rotation.y = i * 2.4 + 0.25 * sin(time * 0.6 + i); tilt.rotation.x = 0.1 * gust; const lift = Math.abs(gust); tilt.rotation.z = -0.925 - 0.05 * lift; tilt.position.y = 0.166 + 0.036 * lift; this.shine.add(POOL, u.x, u.z, 0, 1, 4, 0, g.position.y, tint.r * 0.8, tint.g * 0.8, tint.b * 0.8);
    });
    // Sensor masts. The eye follows Sjaan for as long as it can.
    while (this.masts.length < game.targets.length) {
      this.mast ??= { pole: sensorMast(), eye: eyeball(), lens: new THREE.SphereGeometry(0.17, 20, 14).scale(1, 1, 0.5).translate(0, 0, 0.29), m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.35 }) };
      const { pole, eye, lens, m } = this.mast; const g = new THREE.Group(); const head = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0x4a0b06, emissive: 0xff2a12, roughness: 0.15 }); head.add(new THREE.Mesh(eye, m), new THREE.Mesh(lens, red)); head.position.y = 9.05; g.add(new THREE.Mesh(pole, m), head); g.traverse((o) => { o.castShadow = true; }); this.scene.add(g); this.masts.push({ g, head, red });
    }
    this.masts.forEach(({ g, head, red }, i) => {
      const t = game.targets[i]; g.visible = !!t; if (!t) return; g.position.set(t.x, 0.1, t.z); const p = game.player;
      if (t.hp <= 0) { t.fall = min(1.5, (t.fall ?? 0) + 1.8 * dt); g.rotation.x = t.fall; red.emissiveIntensity = Math.random() < 0.2 && t.fall < 1.4 ? 5 : 0; return; }
      g.rotation.x = 0; head.rotation.set(Math.atan2(8, Math.hypot(p.x - t.x, p.z - t.z)), Math.atan2(p.x - t.x, p.z - t.z), 0, 'YXZ'); red.emissiveIntensity = 3.5 + 2.5 * sin(time * 5 + i); this.shine.add(POOL, t.x, t.z, 0, 1, 7, 0, 0, 0.7, 0.06, 0.03);
    });
    while (this.cash.length < game.cash.length) { this.notes ??= notes(); const m = this.notes.clone(); m.castShadow = true; this.scene.add(m); this.cash.push(m); }
    this.cash.forEach((m, i) => { const c = game.cash[i]; m.visible = !!c; if (c) { m.position.set(c.x, game.city.footHeight(c.x, c.z) + 0.32 + sin(time * 3 + i) * 0.05, c.z); m.rotation.set(0.35, time * 1.6 + i, 0.12); } });
  }
}
