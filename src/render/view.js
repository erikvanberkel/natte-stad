// Camera, daylight, the wet-street mirror and post-processing.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { U, solidMaterial, skyMaterial } from './materials.js';
import { buildCityMeshes } from './citymesh.js';
import { VehicleView, heliMesh } from './vehicles.js';
import { PeopleView } from './people.js';
import { PropsView } from './props.js';
import { surroundings } from './surroundings.js';
import { Rain, Particles, Lights, Skids, Markers } from './effects.js';
import { circleVs } from '../sim/collide.js';
import { clamp, damp, dampAngle, lerp, smooth, wrapAngle } from '../core/util.js';
import { S, WATER_Y } from '../world/layout.js';
import { Chase, fovFor } from './chase.js';

// hour, sky top, horizon, sun colour, sun power, sky light, ground light, ambient power, night, glow, haze
const DAY = [
  [0, 0x0a1826, 0x24323f, 0x9fc0e0, 0.6, 0x5a7ea2, 0x3a3634, 1.75, 1, 0x000000, 0x172634],
  [5.4, 0x0d1d2e, 0x2a3a48, 0x9fc0e0, 0.6, 0x5a7ea2, 0x3a3634, 1.75, 1, 0x000000, 0x1b2b3a],
  [7, 0x35506a, 0xb98f80, 0xffbc94, 1.2, 0x8099b4, 0x4a4542, 1.35, 0.55, 0x8a4a28, 0x70808e],
  [9, 0x5f7a8e, 0xb0bec4, 0xfff0dc, 2.2, 0xb4c6d2, 0x6a6660, 1.5, 0.02, 0x3a2c1c, 0x9babb3],
  [13, 0x64839a, 0xbdc9cc, 0xfff6e8, 2.7, 0xc0d0da, 0x706c64, 1.6, 0, 0x302818, 0xa6b5bb],
  [15.8, 0x55728a, 0xbcb3a4, 0xffe2ba, 2.4, 0xa8bacb, 0x665e54, 1.5, 0.08, 0x5a3c22, 0x94a2aa],
  [17.4, 0x2b455e, 0xb98474, 0xffae78, 1.45, 0x7793b2, 0x464244, 1.4, 0.55, 0x9a4a26, 0x5a6d80],
  [18.6, 0x14283c, 0x5c5866, 0xb898a8, 0.8, 0x5c7ea6, 0x3b3735, 1.6, 0.93, 0x3a1c18, 0x2b3c4e],
  [20, 0x0a1826, 0x24323f, 0x9fc0e0, 0.6, 0x5a7ea2, 0x3a3634, 1.75, 1, 0x000000, 0x172634],
  [24, 0x0a1826, 0x24323f, 0x9fc0e0, 0.6, 0x5a7ea2, 0x3a3634, 1.75, 1, 0x000000, 0x172634],
];
// detail: how far away small things stay visible, and how fine models are
export const QUALITY = {
  high: { ratio: 1.5, samples: 4, shadow: 2048, mirror: 0.5, bloom: true, rain: 5200, lamps: 3, detail: 1 },
  medium: { ratio: 1, samples: 4, shadow: 1536, mirror: 0.36, bloom: true, rain: 3200, lamps: 2, detail: 0.6 },
  low: { ratio: 0.8, samples: 0, shadow: 1024, mirror: 0, bloom: false, rain: 1600, lamps: 0, detail: 0.3 },
};

export class View {
  constructor(canvas, game, quality) {
    this.game = game;
    this.q = QUALITY[quality] ?? QUALITY.high;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: !this.q.bloom, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.q.ratio));
    r.info.autoReset = false;
    const s = this.scene = new THREE.Scene();
    s.fog = new THREE.FogExp2(0x8899a0, 0.0042);
    this.cam = new THREE.PerspectiveCamera(62, 1, 0.12, 2200); this.cam.layers.enable(1);
    this.mirrorCam = new THREE.PerspectiveCamera(); this.mirrorCam.layers.set(0);

    this.solid = solidMaterial();
    this.city = buildCityMeshes(game.city, this.solid, this.q, r);
    s.add(this.city.root);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), skyMaterial()); this.sky.frustumCulled = false; this.sky.renderOrder = -10; s.add(this.sky);
    this.envScene = new THREE.Scene(); this.envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), this.sky.material); this.around = surroundings(); this.envScene.add(this.envSky, this.around);
    this.pmrem = new THREE.PMREMGenerator(r); this.envAt = -9;

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); s.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(this.q.shadow, this.q.shadow);
    Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 420 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.06; s.add(sun, sun.target);
    this.lampLights = Array.from({ length: this.q.lamps }, () => { const l = new THREE.PointLight(0xffb060, 0, 20, 1.6); s.add(l); return l; });
    this.head = new THREE.SpotLight(0xfff0d0, 0, 55, 0.62, 0.7, 1.3); s.add(this.head, this.head.target);

    this.vehicles = new VehicleView(s, this.solid, this.q); this.people = new PeopleView(s, this.q); this.props = new PropsView(s, game.city, this.solid);
    this.rain = new Rain(s, this.q.rain); this.particles = new Particles(s); this.lights = new Lights(s, game.city); this.skids = new Skids(s); this.markers = new Markers(s, game.city);
    this.heli = heliMesh(this.solid); this.heli.visible = false; s.add(this.heli);
    this.cable = this.makeCrane();

    if (this.q.mirror) { this.mirror = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: false }); U.mirror.value = this.mirror.texture; }
    U.mirrorOn.value = this.q.mirror ? 1 : 0;

    this.yaw = Math.PI * 0.75; this.pitch = 0.16; this.idle = 9; this.dist = 5; this.shake = 0; this.fov = 62; this.t = 0; this.mode = 'title'; this.chase = new Chase();
    this.pos = new THREE.Vector3(); this.look = new THREE.Vector3(); this.rainNow = 0.8; this.hurt = 0;
    this.compose();
    this.resize();
  }
  compose() {
    if (!this.q.bloom) return;
    const t = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: this.q.samples });
    const c = this.composer = new EffectComposer(this.r, t);
    c.addPass(new RenderPass(this.scene, this.cam));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.7, 1.0); c.addPass(this.bloom);
    c.addPass(new OutputPass());
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, time: U.time, hurt: { value: 0 }, grey: { value: 0 } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float time, hurt, grey;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
        void main(){ vec2 q = u - .5; vec3 c = texture2D(tDiffuse, u).rgb; float l = dot(c, vec3(.3, .59, .11));
          c = mix(vec3(l), c, 1.1); c = mix(c, c * vec3(.93, 1.0, 1.06), smoothstep(.5, .0, l) * .7); c = mix(c, c * vec3(1.05, 1.0, .94), smoothstep(.4, .9, l));
          c *= 1. - dot(q, q) * .62; c += (h(u * 900. + fract(time)) - .5) * .022;
          c = mix(c, vec3(.55, .08, .05), hurt * smoothstep(.18, .75, length(q)) * .7); c = mix(c, vec3(l) * vec3(.8, .92, 1.), grey);
          gl_FragColor = vec4(c, 1.); }`,
    });
    c.addPass(this.grade);
  }
  makeCrane() {
    const m = new THREE.MeshStandardMaterial({ color: 0x24292c, roughness: 0.5 }); const y = new THREE.MeshStandardMaterial({ color: 0xf2b632, roughness: 0.5 });
    const g = new THREE.Group(); const trolley = new THREE.Mesh(new THREE.BoxGeometry(5, 0.8, 3), y); const spreader = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 1.8), y);
    const ropes = [0, 1, 2, 3].map(() => new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), m)); g.add(trolley, spreader, ...ropes); for (const o of g.children) o.castShadow = true; this.scene.add(g);
    return { g, trolley, spreader, ropes };
  }
  resize() {
    const w = window.innerWidth; const h = window.innerHeight;
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    const p = this.r.getPixelRatio(); this.composer?.setPixelRatio(p); this.composer?.setSize(w, h);
    this.mirror?.setSize(Math.max(2, Math.floor(w * p * this.q.mirror)), Math.max(2, Math.floor(h * p * this.q.mirror)));
    this.pxH = h * p;
  }
  // Mouse or stick movement, in radians.
  turn(dx, dy) {
    if (!dx && !dy) return;
    this.yaw = wrapAngle(this.yaw - dx); this.pitch = clamp(this.pitch + dy, -0.75, 1.2); this.idle = 0;
  }
  daylight(dt) {
    const h = this.game.clock; let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] < h) i++;
    const a = DAY[i]; const b = DAY[i + 1]; const t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    const c = (k, out) => out.setHex(a[k]).lerp(this._c.setHex(b[k]), t); this._c ??= new THREE.Color();
    const n = (k) => lerp(a[k], b[k], t); const u = this.sky.material.uniforms;
    // Showers come and go; the ground stays wet for a while after. `weather` fixes both, for pictures.
    const w = Math.sin(this.game.time * 0.021 + 1.1) * 0.5 + Math.sin(this.game.time * 0.0073) * 0.5; const want = smooth(-0.65, 0.35, w); const fixed = this.weather;
    this.rainNow = fixed ? fixed.rain : damp(this.rainNow, want, 0.2, dt); U.rain.value = this.rainNow; U.wet.value = fixed ? fixed.wet : damp(U.wet.value, 0.55 + 0.45 * smooth(0.05, 0.5, this.rainNow), 0.05, dt);
    c(1, u.top.value); c(2, u.horizon.value); c(9, u.glow.value); u.cover.value = 0.62 + this.rainNow * 0.3;
    const night = U.night.value = n(8); this.night = night;
    c(3, this.sun.color); this.sun.intensity = n(4) * (1 - this.rainNow * 0.35); c(5, this.hemi.color); c(6, this.hemi.groundColor); this.hemi.intensity = n(7);
    c(10, this.scene.fog.color); this.scene.fog.density = 0.0022 + this.rainNow * 0.0016 + night * 0.0006;
    const d = clamp((h - 6) / 12, 0.03, 0.97) * Math.PI; const k = smooth(0.6, 0.95, night);
    const dir = this.dir ??= new THREE.Vector3(); dir.set(lerp(Math.cos(d), -0.45, k), lerp(Math.sin(d) * 0.8 + 0.16, 0.8, k), lerp(0.55, 0.42, k)).normalize();
    u.sun.value.set(Math.cos(d), Math.sin(d) * 0.55 + 0.03, 0.5).normalize();
    if (Math.abs(h - this.envAt) > 0.3) { this.envAt = h; const old = this.env; this.env = this.pmrem.fromScene(this.envScene, 0.02); this.scene.environment = this.env.texture; old?.dispose(); }
    this.scene.environmentIntensity = 0.75;
  }
  follow(dt, inp) {
    const g = this.game; const p = g.player; const v = p.vehicle; const cam = this.cam; this.idle += dt; this.t += dt;
    let fov = 62; const at = this._at ??= new THREE.Vector3(); const pos = this._p ??= new THREE.Vector3();
    if (this.mode === 'title') {
      const t = this.t * 0.035 + 0.4; pos.set(40 + Math.sin(t) * 118, 15 + Math.sin(t * 1.7) * 7, Math.cos(t) * 86 + 6); at.set(34, 21, -16); fov = 52;
      this.cut = true;
    } else if (g.cutscene) {
      const c = g.cutscene; c.t += dt; pos.set(c.x + c.dx * c.t * 0.35, c.y + c.dy * c.t * 0.35, c.z + c.dz * c.t * 0.35); at.set(c.tx, c.ty, c.tz); fov = 46; this.cut = true; if (this.lastScene !== c) { this.lastScene = c; this.pos.copy(pos); this.look.copy(at); }
    } else if (p.state === 'crane') {
      const c = g.crane; const hx = c.x + c.sx; const hz = c.z + c.sz; if (this.cut || this.was !== 'crane') { this.yaw = Math.PI; this.pitch = 0.3; this.seat = null; }
      // Cabin seat: under the boom, a little to one side, trailing the trolley. The mouse leans you around.
      const lean = clamp(wrapAngle(this.yaw - Math.PI), -0.7, 0.7); this.yaw = Math.PI + lean; this.pitch = clamp(this.pitch, -0.1, 0.8);
      const want = [c.x + 4.6 - lean * 7, 27 - (0.8 - this.pitch) * 7, c.z + 14]; this.seat ??= want; this.seat = this.seat.map((q, i) => damp(q, want[i], 4, dt));
      pos.set(...this.seat); at.set(lerp(c.x, hx, 0.6), Math.max(-1, c.hook - 2.5), hz); fov = 58; this.cut = false;
    } else {
      if (this.cut) { this.yaw = p.yaw; this.pitch = 0.16; this.snap = true; }
      this.cut = false;
      const aim = p.aiming && !v; let dist = 4.3; let h = 1.62; let side = 0.35;
      if (v) {
        const c = this.chase.update(dt, v, this.yaw, this.pitch, this.idle); this.yaw = c.yaw; this.pitch = c.pitch; h = c.high; fov = c.fov; side = 0;
        dist = c.dist * (Math.tan(fov * Math.PI / 360) / Math.tan(fovFor(fov, cam.aspect) * Math.PI / 360)) ** 0.4; // a step back where the lens is narrower
      }
      if (aim) { dist = 1.75; side = 0.62; h = 1.66; fov = 50; }
      if (p.out) { dist = 5 + p.out.t; this.pitch = damp(this.pitch, 0.9, 1, dt); this.yaw += dt * 0.25; }
      const back = inp.behind ? Math.PI : 0; const y = this.yaw + back; const cp = Math.cos(this.pitch); const sp = Math.sin(this.pitch);
      const fx = Math.sin(y); const fz = Math.cos(y); const rise = p.y + (v && v.y < 0.02 ? 0.05 : 0);
      this.eyeY = this.snap ? rise : damp(this.eyeY ?? rise, rise, v ? 10 : 14, dt);
      this.side = damp(this.side ?? side, side, 10, dt); this.reach = this.snap ? dist : damp(this.reach ?? dist, dist, aim ? 12 : 5, dt); this.high = damp(this.high ?? h, h, 9, dt);
      at.set(p.x - fz * this.side, this.eyeY + this.high, p.z + fx * this.side);
      // Keep walls out of the shot.
      let D = this.reach; const near = this._n ??= [];
      for (let q = 0.4; q <= this.reach + 0.3; q += 0.35) {
        const x = at.x - fx * cp * q; const z = at.z - fz * cp * q; const yy = at.y + sp * q;
        g.world.query(x, z, 0.4, near); if (near.some((c) => c.top > yy - 0.3 && c.kind !== 'rail' && c.kind !== 'fence' && c.kind !== 'tree' && c.kind !== 'ramp' && circleVs(x, z, 0.28, c))) { D = Math.max(0.5, q - 0.5); break; }
      }
      this.pull = D < (this.pull ?? D) || this.snap ? D : damp(this.pull, D, 4, dt);
      pos.set(at.x - fx * cp * this.pull, at.y + sp * this.pull, at.z - fz * cp * this.pull);
      const floor = g.city.isWater(pos.x, pos.z) ? WATER_Y + 0.4 : g.city.groundHeight(pos.x, pos.z) + 0.35; if (p.y > -1 || !g.city.isWater(p.x, p.z)) pos.y = Math.max(pos.y, floor); else pos.y = Math.max(pos.y, WATER_Y + 0.4);
      at.set(at.x + fx * cp * 10, at.y - sp * 10, at.z + fz * cp * 10); this.snap = false;
    }
    this.was = p.state;
    this.shake = Math.max(0, this.shake - dt * 1.8); let k = this.shake * this.shake * 0.5; const t = this.t * 33;
    // Loose ground and high speed are felt a little all the time.
    if (v?.grounded && this.mode !== 'title' && !g.cutscene) k += (v.surf === S.GRASS ? 0.022 : v.surf === S.ROAD || v.surf === S.BIKE || v.surf === S.BRIDGE || v.surf === S.TRAM ? 0 : 0.008) * Math.min(1, v.speed / 14) + smooth(26, 48, v.speed) * 0.01;
    cam.position.set(pos.x + Math.sin(t * 1.1) * k, pos.y + Math.sin(t * 1.7) * k, pos.z + Math.cos(t * 1.3) * k); cam.up.set(0, 1, 0); cam.lookAt(at); this.facing = Math.atan2(at.x - pos.x, at.z - pos.z);
    this.fov = this.cut ? fov : damp(this.fov, fov, 6, dt);
    const lens = this.mode === 'title' || g.cutscene ? this.fov : fovFor(this.fov, cam.aspect);
    if (Math.abs(cam.fov - lens) > 0.01) { cam.fov = lens; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();
  }
  // Where the crosshair points, seen from Sjaan's hands.
  aimFor() {
    const g = this.game; const p = g.player; const c = this.cam; const d = c.getWorldDirection(this._d ??= new THREE.Vector3()); let t = 2.4; const near = this._n ??= [];
    for (; t < 90; t += 0.6) {
      const x = c.position.x + d.x * t; const y = c.position.y + d.y * t; const z = c.position.z + d.z * t;
      if (y < g.city.groundHeight(x, z)) break; g.world.query(x, z, 0.3, near); if (near.some((q) => q.top > y && q.kind !== 'edge' && circleVs(x, z, 0.1, q))) break;
      if (g.targets.some((m) => m.hp > 0 && Math.hypot(m.x - x, m.z - z) < 0.9 && y < m.h + 1.2)) break;
      if (g.vehicles.some((v) => Math.abs(v.x - x) < 4 && Math.abs(v.z - z) < 4 && y < v.y + v.spec.h && circleVs(x, z, 0.1, { ...v, r: undefined }))) break;
    }
    const x = c.position.x + d.x * t - p.x; const y = c.position.y + d.y * t - p.y - 1.45; const z = c.position.z + d.z * t - p.z; const l = Math.hypot(x, y, z) || 1;
    return { x: x / l, y: y / l, z: z / l };
  }
  emit(dt) {
    const g = this.game; const P = this.particles; const c = this.cam.position; const R = () => Math.random() - 0.5;
    for (const v of g.vehicles) {
      if (Math.abs(v.x - c.x) > 120 || Math.abs(v.z - c.z) > 120) continue;
      const bx = v.x - v.sin * v.spec.l * 0.42; const bz = v.z - v.cos * v.spec.l * 0.42;
      if (U.wet.value > 0.6 && v.speed > 9 && v.grounded && !v.spec.bike && Math.random() < 0.55) for (const s of [-1, 1]) P.add(bx + v.cos * s * v.hx * 0.8, v.y + 0.25, bz - v.sin * s * v.hx * 0.8, v.vx * 0.35 + R(), 0.8 + v.speed * 0.035, v.vz * 0.35 + R(), 0.5, 0.3, 1.3 + v.speed * 0.03, [0.5, 0.57, 0.6], 0.1, 3);
      if (v.slip > 2 && !v.spec.bike && v.grounded) P.add(bx + R(), v.y + 0.2, bz + R(), R(), 0.7, R(), 0.9, 0.5, 2.2, [0.5, 0.52, 0.54], 0.16, -0.3);
      const hurt = v.hp / v.spec.hp; if (!v.sunk && !v.spec.bike && (hurt < 0.4 || v.wreck) && Math.random() < (v.wreck ? 0.35 : 0.5 - hurt)) { const f = v.spec.l * 0.36; const x = v.x + v.sin * f; const z = v.z + v.cos * f; const k = v.wreck || hurt < 0.18 ? 0.05 : 0.3; P.add(x, v.y + 1, z, v.vx * 0.5 + R(), 1.6, v.vz * 0.5 + R(), 1.5, 0.4, 2.3, [k, k, k], 0.35, -1); if (hurt < 0.18 && !v.wreck) for (let q = 0; q < 2; q++) P.add(x + R(), v.y + 0.9, z + R(), v.vx * 0.8, 2, v.vz * 0.8, 0.4, 0.6, 0.15, [6, 2, 0.4], 0.7, -2, 1, true); }
      if (v.sunk && v.sunk < 5 && Math.random() < 0.4) P.add(v.x + R() * 3, WATER_Y, v.z + R() * 3, 0, 0.8, 0, 0.7, 0.15, 0.5, [0.6, 0.7, 0.72], 0.4, 1);
      if (v.jet) { const n = 5; for (let k = 0; k < n; k++) { const t = 0.42 + Math.random() * 0.06; const h = 3.1; P.add(v.x + v.sin * 2.6, v.y + h, v.z + v.cos * 2.6, (v.jet.x - v.x - v.sin * 2.6) / t * 0.9 + R() * 2, (v.jet.y - v.y - h) / t + 5 * t + R(), (v.jet.z - v.z - v.cos * 2.6) / t * 0.9 + R() * 2, t, 0.2, 0.7, [0.62, 0.74, 0.8], 0.55, 10, 0.1); } }
    }
    for (const s of g.shots) if (s.kind === 'pijl') { for (let k = 0; k < 2; k++) P.add(s.x, s.y, s.z, R(), R(), R(), 0.7, 0.2, 0.8, [0.3, 0.3, 0.32], 0.3, -0.4); P.add(s.x, s.y, s.z, R() * 2, R() * 2, R() * 2, 0.3, 0.14, 0.03, [9, 4, 1], 1, 3, 1, true); }
    void dt;
  }
  update(dt, inp) {
    const g = this.game; U.time.value += dt; const T = U.time.value;
    this.daylight(dt); this.follow(dt, inp);
    const c = this.cam; const p = g.player; const f = this.mode === 'title' ? { x: 40, y: 0, z: -40 } : g.cutscene ? { x: g.cutscene.tx, z: g.cutscene.tz } : p;
    // Shadow box follows, snapped to whole texels so edges do not crawl.
    const texel = 150 / this.q.shadow; const sx = Math.round((f.x + (this.mode === 'title' ? 0 : Math.sin(this.yaw) * 28)) / texel) * texel; const sz = Math.round((f.z + (this.mode === 'title' ? 0 : Math.cos(this.yaw) * 28)) / texel) * texel;
    this.sun.target.position.set(sx, 0, sz); this.sun.position.set(sx + this.dir.x * 200, this.dir.y * 200, sz + this.dir.z * 200); this.sky.position.copy(c.position);
    this.vehicles.update(g, dt, T, c.position); this.people.update(g, T, this.rainNow > 0.2 ? this.rainNow : 0, c.position, this.vehicles);
    for (const m of this.city.near) { const { ball, near = Infinity, far = -Infinity } = m.userData; const d = (Math.hypot(ball.center.x - c.position.x, ball.center.z - c.position.z) - ball.radius) / this.q.detail; m.visible = d < near && d >= far; }
    this.props.update(g, dt, g.fx);
    this.emit(dt); this.particles.update(dt, this.pxH); this.lights.update(g, this.props, this.night, c.position, T, this.pxH); this.skids.update(g); this.markers.update(g, T); this.rain.update(c.position, this.rainNow);
    // Real lights are few: the nearest street lamps and your own headlights.
    if (this.lampLights.length) { const q = this.props.lamps.filter((l) => !l.hit && Math.abs(l.x - f.x) < 34 && Math.abs(l.z - f.z) < 34).sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z)); this.lampLights.forEach((l, i) => { const o = q[i]; l.intensity = o ? 46 * Math.max(0, this.night - 0.2) : 0; if (o) l.position.set(o.x + Math.sin(o.yaw) * 1.7, o.y + 6.4, o.z + Math.cos(o.yaw) * 1.7); }); }
    const v = p.vehicle; this.head.intensity = v?.alive ? (v.spec.bike ? 25 : 130) * Math.max(0, this.night - 0.15) : 0; if (v) { this.head.position.set(v.x + v.sin * v.spec.l * 0.4, v.y + 0.9, v.z + v.cos * v.spec.l * 0.4); this.head.target.position.set(v.x + v.sin * 20, v.y - 0.3, v.z + v.cos * 20); }
    const h = g.police.heli; this.heli.visible = !!h; if (h) { this.heli.position.set(h.x, h.y, h.z); this.heli.rotation.set(0.12, h.yaw, 0, 'YXZ'); this.heli.userData.rotor.rotation.y = T * 34; }
    const k = this.cable; const cr = g.crane; const L = 30.4 - cr.hook; k.trolley.position.set(cr.x, 30.6, cr.z); k.spreader.position.set(cr.x + cr.sx, cr.hook + 0.15, cr.z + cr.sz); k.ropes.forEach((r, i) => { const ox = i % 2 ? 1 : -1; const oz = i < 2 ? 0.7 : -0.7; r.position.set(cr.x + ox + cr.sx / 2, cr.hook + L / 2 + 0.2, cr.z + oz + cr.sz / 2); r.scale.y = L; r.rotation.set(-Math.atan2(cr.sz, L), 0, Math.atan2(cr.sx, L)); });
    this.city.ship.position.y = WATER_Y + Math.sin(T * 0.5) * 0.12;
    this.hurt = Math.max(0, this.hurt - dt * 1.4);
    if (this.grade) { this.grade.uniforms.hurt.value = this.hurt; this.grade.uniforms.grey.value = damp(this.grade.uniforms.grey.value, p.out ? 0.85 : 0, 3, dt); this.bloom.strength = 0.3 + this.night * 0.3; }
  }
  reflect() {
    const c = this.cam; const m = this.mirrorCam; const y = 0.06; const d = c.getWorldDirection(this._d ??= new THREE.Vector3());
    m.position.set(c.position.x, 2 * y - c.position.y, c.position.z); const up = this._u ??= new THREE.Vector3(); up.set(0, 1, 0).applyQuaternion(c.quaternion); up.y *= -1; m.up.copy(up);
    m.lookAt(m.position.x + d.x, m.position.y - d.y, m.position.z + d.z); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse); m.near = c.near; m.far = c.far; m.updateMatrixWorld();
    U.mirrorMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const r = this.r; const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; U.mirrorOn.value = 0; r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, m); r.setRenderTarget(null); U.mirrorOn.value = 1; r.shadowMap.autoUpdate = au;
  }
  render() { this.r.info.reset(); if (this.mirror && this.cam.position.y > -1) this.reflect(); if (this.composer) this.composer.render(); else this.r.render(this.scene, this.cam); }
}
