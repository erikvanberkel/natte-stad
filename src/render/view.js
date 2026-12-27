// Camera, daylight, the wet-street mirror and post-processing.
import * as THREE from 'three';
import { TownLight, corners } from './light.js';
import { SKYLIGHT, U, solidMaterial } from './materials.js';
import { Post } from './post.js';
import { AIR, cloudTexture, skyMaterial } from './sky.js';
import { buildCityMeshes } from './citymesh.js';
import { pictures as houses } from './buildings.js';
import { pictures as greenery } from './nature.js';
import { paving } from './paving.js';
import { waves } from './water.js';
import { VehicleView, heliMesh } from './vehicles.js';
import { PeopleView } from './people.js';
import { craneRig } from './landmarks.js';
import { PropsView } from './props.js';
import { Rain, Particles, Lights, Skids, tyreAt } from './effects.js';
import { Gig } from './gig.js';
import { Theatre } from './theatre.js';
import { Markers } from './markers.js';
import { StaticWorld, circleVs } from '../sim/collide.js';
import { aloft } from '../sim/lookout.js';
import { SPIN } from '../sim/vehicle.js';
import { clamp, damp, lerp, smooth, wrapAngle } from '../core/util.js';
import { S, WATER_Y } from '../world/layout.js';
import { LOOKOUT, clearOf } from '../world/lookout.js';
import { roofTop } from '../world/roofline.js';
import { Chase, fovFor } from './chase.js';
import { SHEET, release, rich } from './thrift.js';
import { ratioFor } from './sharpness.js';

// A dry day. hour, sky top, horizon, sun colour, sun power, sky light, ground light, ambient power, night, glow round the sun, clouds in the sun, clouds in the shade
const NIGHT = [0x08111f, 0x2b3444, 0xa8c2e6, 0.6, 0x5577a0, 0x34302f, 1.5, 1, 0x000000, 0x3a4658, 0x1b222e];
const DAY = [
  [0, ...NIGHT],
  [5.6, ...NIGHT],
  [6.6, 0x24406a, 0xa07f86, 0xffa678, 1.2, 0x6f8db4, 0x46403f, 0.9, 0.6, 0x8a3c1c, 0xd08a78, 0x3c4460],
  [7.6, 0x3a679a, 0xd9b296, 0xffbf90, 3.1, 0x8eabc8, 0x5c544c, 0.8, 0.12, 0x9a5226, 0xffcfae, 0x6b7690],
  [10, 0x2f68a6, 0xc4d5de, 0xffecd2, 5.2, 0xa9c4da, 0x716a60, 0.63, 0, 0x4a3c28, 0xfff6ea, 0x8896a6],
  [13, 0x2963a4, 0xc6d7e0, 0xfff4e4, 5.7, 0xaec8dc, 0x767066, 0.6, 0, 0x33302a, 0xffffff, 0x8d9caa],
  [15.6, 0x2f629c, 0xd2cec2, 0xffdfb2, 5.1, 0xa2bcd4, 0x70675a, 0.63, 0.02, 0x6a4c2c, 0xfff0d6, 0x828d9c],
  [17, 0x2a5080, 0xdeb491, 0xffb878, 3.6, 0x89a4c4, 0x5c5048, 0.74, 0.28, 0xa8602c, 0xffcb9e, 0x646b82],
  [17.7, 0x1c3862, 0xcb8763, 0xff8e50, 2.3, 0x6d8ab2, 0x463e40, 0.85, 0.6, 0xb84c1e, 0xf29468, 0x474664],
  [18.6, 0x10203e, 0x6a5260, 0xc08c90, 0.5, 0x5876a2, 0x353138, 1.1, 0.95, 0x5a2618, 0x84586a, 0x2a2e46],
  [19.6, ...NIGHT],
  [24, ...NIGHT],
];
const MOON = new THREE.Vector3(-0.45, 0.8, 0.42).normalize();
const NEAR = 116; // metres around you with exact shadows; beyond that light.js knows where the town casts its own
// samples: per pixel, for smooth edges. mirror: size of the picture that wet streets and water reflect. glow: how far bright light spills.
// detail: how far away small things stay visible, and how fine models are. lamps: how many light one spot. corners: how closely the soft dark in corners is looked at.
export const QUALITY = {
  high: { ratio: 1.5, samples: 4, shadow: 2048, mirror: 0.5, glow: 6, rain: 7000, lamps: 6, detail: 1, corners: 16 },
  medium: { ratio: 1, samples: 4, shadow: 1536, mirror: 0.36, glow: 5, rain: 3200, lamps: 4, detail: 0.6, corners: 10 },
  low: { ratio: 0.8, samples: 2, shadow: 1024, mirror: 0, glow: 0, rain: 1600, lamps: 3, detail: 0.3, corners: 0 },
};

const PLANE = new THREE.Plane(); const CUT = new THREE.Vector4(); const CORNER = new THREE.Vector4();
// Lays the near plane of a camera that looks up from below on height y, so that it sees nothing lower than that (after Eric Lengyel).
function cutBelow(cam, y) {
  PLANE.normal.set(0, 1, 0); PLANE.constant = -y; PLANE.applyMatrix4(cam.matrixWorldInverse); CUT.set(PLANE.normal.x, PLANE.normal.y, PLANE.normal.z, PLANE.constant);
  const e = cam.projectionMatrix.elements; CORNER.set((Math.sign(CUT.x) + e[8]) / e[0], (Math.sign(CUT.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); CUT.multiplyScalar(2 / CUT.dot(CORNER)); e[2] = CUT.x; e[6] = CUT.y; e[10] = CUT.z + 1; e[14] = CUT.w;
}

// Whole numbers in bytes make the driver on Windows translate a shader all over again for the first picture. As small floats they do not.
const easy = (o) => globalThis.Float16Array && o.traverse(({ geometry }) => { for (const a of Object.values(geometry?.attributes ?? {})) if (!a.normalized && !a.isInterleavedBufferAttribute && a.array instanceof Uint8Array) a.array = new Float16Array(a.array); });

export class View {
  // small: on a phone or a tablet, which has little memory.
  constructor(canvas, quality, small = false) {
    this.level = quality; this.q = { ...(QUALITY[quality] ?? QUALITY.high), small }; SHEET.k = small ? 0.5 : 1; this.sharp = 1;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.failed = []; r.debug.onShaderError = (gl, ...made) => { const why = made.map((o, i) => (i ? gl.getShaderInfoLog(o) : gl.getProgramInfoLog(o))?.trim()).filter(Boolean).join(' | ') || 'no reason given'; this.failed.push(why.slice(0, 300)); console.error('A shader does not run here:', why); }; // ?fps shows them on a phone, which has no console
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    r.setPixelRatio(this.ratio());
    r.info.autoReset = false;
    const s = this.scene = new THREE.Scene();
    s.fog = new THREE.Fog(0x000000); // light.js puts its own haze in the place of this one
    this.cam = new THREE.PerspectiveCamera(62, 1, 0.12, 2200); this.cam.layers.enable(1);
    this.mirrorCam = new THREE.PerspectiveCamera(); this.mirrorCam.layers.set(0);

    const taps = small ? 0 : this.q.corners; corners(rich(this.q)); this.post = new Post(r, this.q.samples, this.q.glow, taps); // before the first shader is made
    this.art = { clouds: cloudTexture(r), paving: paving(r, rich(this.q) && this.q.detail > 0.8 ? 1024 : 512, this.q.detail > 0.8, this.q.detail > 0.5), waves: waves(r), houses: houses(r, this.q), green: greenery(this.q, r) }; // painted later
  }
  // Everything there is to see, in steps: each yields how far the start is, what comes next, and sometimes what to wait for.
  *build(game) {
    this.game = game; const { r, scene: s } = this;
    // Light and air first: every shader depends on them.
    yield [0.12, 'Blowing up the clouds']; AIR.uClouds.value = this.art.clouds(); this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), skyMaterial()); this.sky.frustumCulled = false; this.sky.renderOrder = 9; s.add(this.sky); // after everything solid, so that only what shows of it costs anything
    this.envScene = new THREE.Scene(); this.envSky = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), this.sky.material); this.envScene.add(this.envSky);
    this.pmrem = new THREE.PMREMGenerator(r); this.envAt = -9; this.envFoul = 0;
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1); s.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(this.q.shadow, this.q.shadow);
    Object.assign(sun.shadow.camera, { left: -NEAR / 2, right: NEAR / 2, top: NEAR / 2, bottom: -NEAR / 2, near: 10, far: 620 }); sun.shadow.bias = -0.0001; sun.shadow.normalBias = 0.05; s.add(sun, sun.target);
    this.head = new THREE.SpotLight(0xfff0d0, 0, 55, 0.62, 0.7, 1.3); s.add(this.head, this.head.target);
    this.solid = solidMaterial(); this.props = new PropsView(s, game.city, this.q); game.clutter = new StaticWorld(this.props.stock.solids((x, z) => game.city.footHeight(x, z))); this.town = new TownLight(game.city, r, this.q, this.props.lamps);
    this.rainNow = 0.1; this.daylight(0); this.hand(s);

    this.city = yield* buildCityMeshes(game.city, this.solid, this.q, this.art, (o) => this.hand(o)); for (const c of this.city.solids) game.clutter.add(c);
    yield [0.46, 'Parking on the cycle path']; this.vehicles = new VehicleView(s, this.q); this.hand(s);
    yield [0.55, 'Handing out raincoats']; this.people = new PeopleView(s, this.q); this.hand(s); s.add(this.city.root); release(s); // from here on come the things that change shape
    yield [0.65, 'Opening the sluices'];
    this.rain = new Rain(s, this.q.rain, game.city); this.particles = new Particles(s); this.lights = new Lights(s, game.city, this.town.shine); this.skids = new Skids(s); this.markers = new Markers(s, game.city, this.town.shine);
    this.heli = heliMesh(); this.heli.visible = false; s.add(this.heli);
    this.cable = craneRig(); s.add(this.cable.g); this.gig = new Gig(s, this.town.shine); this.theatre = new Theatre(s, game.city, this.town.shine);

    if (this.q.mirror) { this.mirror = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); U.mirror.value = this.mirror.texture; }
    U.mirrorOn.value = this.q.mirror ? 1 : 0;

    this.yaw = Math.PI * 0.75; this.pitch = 0.16; this.idle = 9; this.shake = 0; this.fov = 62; this.t = 0; this.mode = 'title'; this.chase = new Chase();
    this.hurt = 0;
    this.resize(); this.update(0, {}); r.setRenderTarget(this.post.scene); const all = [...r.compile(s, this.cam)]; r.setRenderTarget(null);
    // The driver is still translating shaders, and the bar follows it. Meanwhile, or after that, the light from all round is worked out.
    const busy = () => all.filter((m) => r.properties.get(m).currentProgram?.isReady() === false).length; const most = busy();
    for (let n = most; n || this.town.bounce?.cold; n = busy()) { this.town.bounce?.warm(12); yield [0.95 - 0.28 * (n / Math.max(most, 1)), 'Waiting for the rain', new Promise((ok) => setTimeout(ok, 40))]; }
    this.render();
  }
  // Hands over the shaders of o. The driver translates them side by side while we go on building; without this each has to wait until something
  // shows that needs it.
  hand(o) { easy(o); this.r.setRenderTarget(this.post.scene); this.r.compile(o, this.cam, this.scene); this.r.setRenderTarget(null); }
  ratio() { const most = window.devicePixelRatio || 1; return this.q.small ? ratioFor(this.level, window.innerWidth, window.innerHeight, most) : Math.min(most, this.q.ratio); }
  resize() {
    const w = window.innerWidth; const h = window.innerHeight; this.r.setPixelRatio(this.ratio()); // another screen, or the page zoomed in
    this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.sizes();
  }
  // The 3D picture may be smaller than the canvas it is shown on: that much of its width and height.
  sharpen(k) { this.sharp = k; this.sizes(); }
  sizes() {
    const w = window.innerWidth; const h = window.innerHeight; const p = this.r.getPixelRatio() * this.sharp; this.post.size(Math.floor(w * p), Math.floor(h * p));
    this.mirror?.setSize(Math.max(2, Math.floor(w * p * this.q.mirror)), Math.max(2, Math.floor(h * p * this.q.mirror)));
    this.pxH = h * p;
  }
  // Mouse or stick movement, in radians.
  turn(dx, dy) {
    if (!dx && !dy) return;
    this.yaw = wrapAngle(this.yaw - dx); this.pitch = clamp(this.pitch + dy, -0.75, 1.2); this.idle = 0;
  }
  daylight(dt) {
    this.t0 = (this.t0 ?? 0) + dt; const h = this.game.clock; let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] < h) i++;
    const a = DAY[i]; const b = DAY[i + 1]; const t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    const c = (k, out) => out.setHex(a[k]).lerp(this._c.setHex(b[k]), t); this._c ??= new THREE.Color(); const n = (k) => lerp(a[k], b[k], t);
    // Showers come and go; the ground stays wet for a while after. A game begins just after one. `weather` fixes both, for pictures.
    const w = Math.sin(this.game.time * 0.021 + 3.5) * 0.5 + Math.sin(this.game.time * 0.0073) * 0.5; const want = smooth(-0.35, 0.6, w); const fixed = this.weather;
    this.rainNow = fixed ? fixed.rain : damp(this.rainNow, want, 0.2, dt); U.rain.value = this.rainNow; U.wet.value = fixed ? fixed.wet : damp(U.wet.value, 0.55 + 0.45 * smooth(0.05, 0.5, this.rainNow), 0.05, dt);
    U.hour.value = h; const night = U.night.value = n(8); this.night = night; const foul = smooth(0.05, 0.7, this.rainNow);
    // Rain clouds take the colour out of the light and most of its direction.
    const dull = (k, u, by, dim) => { const o = c(k, u); const l = (o.r * 0.25 + o.g * 0.6 + o.b * 0.15) * dim; o.lerp(this._c.setRGB(l * 0.92, l, l * 1.09), foul * by); };
    dull(1, AIR.uTop.value, 0.9, 1.15); dull(2, AIR.uHorizon.value, 0.72, 0.8); dull(9, AIR.uGlow.value, 0.85, 0.2); dull(10, AIR.uLit.value, 0.9, 0.55); dull(11, AIR.uBase.value, 0.7, 0.72);
    AIR.uCover.value = 0.42 + foul * 0.58; AIR.uThick.value.set(0.00055 + foul * 0.0013 + night * 0.0002, 90); AIR.uDrift.value.set(this.t0 * 0.0034, this.t0 * 0.0013, this.t0 * 0.0052, this.t0 * 0.0009);
    // The sun goes down, and a moment later the moon takes over.
    const e = ((h - 6) / 12) * Math.PI; const high = Math.sin(e) * 0.8 + 0.02; const moon = smooth(0.82, 0.97, night); c(3, this.sun.color); this.sun.intensity = n(4) * (1 - foul * 0.8) * Math.max(moon, smooth(-0.02, 0.1, high) * (h < 12 ? 1 - smooth(0.6, 0.82, night) : 1)); c(5, this.hemi.color); c(6, this.hemi.groundColor); this.hemi.intensity = n(7) * (1 + foul * 0.35);
    const dir = this.dir ??= new THREE.Vector3(); if (moon > 0) dir.copy(MOON); else dir.set(Math.cos(e), Math.max(high, 0.02) + 0.09, 0.55).normalize();
    AIR.uSunAt.value.set(Math.cos(e), high, 0.55).normalize().lerp(MOON, smooth(0.86, 0.99, night)).normalize();
    // The light of the sky is worked out now and then, and in between it brightens and fades with the colours of the air.
    const l = ({ value: q }) => q.r * 0.25 + q.g * 0.6 + q.b * 0.15; const air = l(AIR.uHorizon) + l(AIR.uTop) * 0.5 + l(AIR.uLit) * 0.4;
    if (Math.abs(h - this.envAt) + Math.abs(foul - this.envFoul) > 0.3) { this.envAt = h; this.envFoul = foul; this.envAir = air; const old = this.env; this.env = this.pmrem.fromScene(this.envScene, 0.02); this.scene.environment = this.env.texture; old?.dispose(); }
    this.scene.environmentIntensity = SKYLIGHT * air / this.envAir;
    this.town.update(dt, dir, smooth(0.2, 0.6, night), 0.62 * (1 - foul) * (1 - night));
  }
  follow(dt, inp) {
    const g = this.game; const p = g.player; const v = p.vehicle; const cam = this.cam; this.idle += dt; this.t += dt;
    let fov = 62; const at = this._at ??= new THREE.Vector3(); const pos = this._p ??= new THREE.Vector3();
    if (this.mode === 'title') {
      const t = this.t * 0.035 + 0.4; pos.set(40 + Math.sin(t) * 118, 15 + Math.sin(t * 1.7) * 7, Math.cos(t) * 86 + 6); at.set(34, 21, -16); fov = 52;
      this.cut = true;
    } else if (g.cutscene) {
      const c = g.cutscene; c.t += dt; pos.set(c.x + c.dx * c.t * 0.35, c.y + c.dy * c.t * 0.35, c.z + c.dz * c.t * 0.35); at.set(c.tx, c.ty, c.tz); fov = 46; this.cut = true;
    } else if (p.state === 'crane') {
      const c = g.crane; const hx = c.x + c.sx; const hz = c.z + c.sz; if (this.cut || this.was !== 'crane') { this.yaw = Math.PI; this.pitch = 0.3; this.seat = null; }
      // Cabin seat: under the boom, a little to one side, trailing the trolley. The mouse leans you around.
      const lean = clamp(wrapAngle(this.yaw - Math.PI), -0.7, 0.7); this.yaw = Math.PI + lean; this.pitch = clamp(this.pitch, -0.1, 0.8);
      const want = [c.x + 4.6 - lean * 7, 27 - (0.8 - this.pitch) * 7, c.z + 14]; this.seat ??= want; this.seat = this.seat.map((q, i) => damp(q, want[i], 4, dt));
      pos.set(...this.seat); at.set(lerp(c.x, hx, 0.6), Math.max(-1, c.hook - 2.5), hz); fov = 58; this.cut = false;
    } else if (p.state === 'lift') {
      // Through her own eyes. She stands as far back as she can, or every crossbar would flash by right in front of her.
      if (this.cut || this.was !== 'lift') { this.yaw = 0; this.pitch = 0.2; } this.cut = false; this.yaw = clamp(wrapAngle(this.yaw), -1.1, 1.1); this.pitch = clamp(this.pitch, -0.4, 1); const cp = Math.cos(this.pitch);
      pos.set(p.x, p.y + 1.7, p.z - 0.34); at.set(pos.x + Math.sin(this.yaw) * cp * 10, pos.y - Math.sin(this.pitch) * 10, pos.z + Math.cos(this.yaw) * cp * 10);
    } else {
      if (this.cut || this.was === 'lift') { this.yaw = p.yaw; this.pitch = 0.16; this.snap = true; }
      this.cut = false;
      const aim = p.aiming && !v; let dist = 4.3; let h = 1.62; let side = 0.35;
      if (v) {
        const c = this.chase.update(dt, v, this.yaw, this.pitch, this.idle); this.yaw = c.yaw; this.pitch = c.pitch; h = c.high; fov = c.fov; side = 0;
        dist = c.dist * (Math.tan(fov * Math.PI / 360) / Math.tan(fovFor(fov, cam.aspect) * Math.PI / 360)) ** 0.4; // a step back where the lens is narrower
      }
      if (aim) { dist = 1.75; side = 0.62; h = 1.66; fov = 50; }
      if (p.out) { dist = 5 + p.out.t; this.pitch = damp(this.pitch, 0.9, 1, dt); this.yaw += dt * 0.25; }
      // Getting in or out she is somewhere else at once, in a truck by metres. The camera takes a third of a second for it.
      if (this.on !== v) { this.on = v; const x = this.px - p.x; const z = this.pz - p.z; this.hop = !this.snap && x * x + z * z < 36 ? [x, z, 0] : null; }
      const hop = this.hop; let px = p.x; let pz = p.z; if (hop) { hop[2] += dt; const k = 1 - smooth(0, 0.35, hop[2]); px += hop[0] * k; pz += hop[1] * k; if (!k) this.hop = null; } this.px = px; this.pz = pz;
      const back = inp.behind ? Math.PI : 0; const y = this.yaw + back; const cp = Math.cos(this.pitch); const sp = Math.sin(this.pitch);
      const fx = Math.sin(y); const fz = Math.cos(y); const rise = p.y + (v && v.y < 0.02 ? 0.05 : 0);
      this.eyeY = this.snap ? rise : damp(this.eyeY ?? rise, rise, v ? 10 : 14, dt);
      this.side = damp(this.side ?? side, side, 10, dt); this.reach = this.snap ? dist : damp(this.reach ?? dist, dist, aim ? 12 : 5, dt); this.high = damp(this.high ?? h, h, 9, dt);
      // Over her right shoulder, unless there is a wall or a quay: then straight behind her, at once, and back slowly.
      const near = this._n ??= []; const wall = (c) => c.kind !== 'rail' && c.kind !== 'fence' && c.kind !== 'tree' && c.kind !== 'ramp'; const quay = (x, y, z) => p.y < -1 && y < 0.4 && g.city.wet.at(x, z) < 0.28;
      const eye = this.eyeY + this.high; const up = aloft(p); const deck = LOOKOUT.floor + 0.35; const tower = (x, y, z) => clearOf(x, up ? Math.max(y, deck) : y, z) < 0.28 || (up && clearOf(x, y + 0.3, z) < 0); // the lookout tower is not the same all the way up
      const inside = (o) => { const x = px - fz * o; const z = pz + fx * o; return quay(x, eye, z) || tower(x, eye, z) || near.some((c) => c.top > eye - 0.3 && wall(c) && circleVs(x, z, 0.28, c)); };
      let out = this.side; if (out > 0.01) { g.world.query(px, pz, 1, near); while (out > 0 && inside(out)) out -= 0.03; } out = this.out = Math.min(Math.max(0, out), damp(this.out ?? out, this.side, 8, dt));
      at.set(px - fz * out, eye, pz + fx * out);
      // Keep walls out of the shot.
      let D = this.reach;
      for (let q = 0.4; q <= this.reach + 0.3; q += 0.35) {
        const x = at.x - fx * cp * q; const z = at.z - fz * cp * q; const yy = at.y + sp * q;
        g.world.query(x, z, 0.4, near); if (quay(x, yy, z) || tower(x, yy, z) || near.some((c) => c.top > yy - 0.3 && wall(c) && circleVs(x, z, 0.28, c))) { D = Math.max(0.5, q - 0.5); break; }
      }
      this.pull = D < (this.pull ?? D) || this.snap ? D : damp(this.pull, D, 4, dt);
      pos.set(at.x - fx * cp * this.pull, at.y + sp * this.pull, at.z - fz * cp * this.pull); if (!v) this.free(pos, wall);
      const floor = up ? deck : g.city.isWater(pos.x, pos.z) ? WATER_Y + 0.4 : g.city.groundHeight(pos.x, pos.z) + 0.35; if (p.y > -1) pos.y = Math.max(pos.y, floor); else pos.y = Math.max(pos.y, WATER_Y + 0.4);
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
  // With a wall or a quay right behind Sjaan there is no room for the camera: it moves aside until it is out of what it stands in. Walls are drawn from outside only, so from within one would look through them.
  free(pos, wall) {
    const g = this.game; const near = this._n; const R = 0.2; g.world.query(pos.x, pos.z, R, near);
    for (const c of near) { const h = c.top > pos.y - 0.3 && wall(c) && circleVs(pos.x, pos.z, R, c); if (h) { pos.x += h.nx * h.depth; pos.z += h.nz * h.depth; } }
    for (const c of near) if (c.house && c.top <= pos.y - 0.3 && circleVs(pos.x, pos.z, 0, c)) pos.y = Math.max(pos.y, roofTop(c.house, pos.x, pos.z) + 0.4); // above the tiles, not in the attic
    const gap = clearOf(pos.x, pos.y, pos.z) - R; if (gap < 0) { const x = pos.x - LOOKOUT.x; const z = pos.z - LOOKOUT.z; const l = Math.hypot(x, z) || 1; pos.x -= (x / l) * gap; pos.z -= (z / l) * gap; }
    const { wet } = g.city; for (let k = 0; k < 3 && g.player.y < -1 && pos.y < 0.4 && wet.at(pos.x, pos.z) < R; k++) {
      const a = wet.at(pos.x + 0.5, pos.z) - wet.at(pos.x - 0.5, pos.z); const b = wet.at(pos.x, pos.z + 0.5) - wet.at(pos.x, pos.z - 0.5); const l = (R + 0.01 - wet.at(pos.x, pos.z)) / (Math.hypot(a, b) || 1); pos.x += a * l; pos.z += b * l;
    }
  }
  // Where the crosshair points, seen from Sjaan's hands. What stands between the camera and her does not count: the search begins just in front of her.
  aimFor() {
    const g = this.game; const p = g.player; const c = this.cam; const o = c.position; const d = c.getWorldDirection(this._d ??= new THREE.Vector3()); let t = Math.max(2.4, (p.x - o.x) * d.x + (p.y + 1.45 - o.y) * d.y + (p.z - o.z) * d.z + 0.6); const near = this._n ??= [];
    for (; t < 90; t += 0.6) {
      const x = c.position.x + d.x * t; const y = c.position.y + d.y * t; const z = c.position.z + d.z * t;
      if (y < g.city.groundHeight(x, z) || (y > 20 && y < g.city.floorUnder(x, z, y))) break; g.world.query(x, z, 0.3, near); if (near.some((q) => q.top > y && q.kind !== 'edge' && circleVs(x, z, 0.1, q))) break;
      if (g.targets.some((m) => m.hp > 0 && Math.hypot(m.x - x, m.z - z) < 0.9 && y < m.h + 1.2)) break;
      if (g.vehicles.some((v) => Math.abs(v.x - x) < 4 && Math.abs(v.z - z) < 4 && y < v.y + v.spec.h && circleVs(x, z, 0.1, { ...v, r: undefined }))) break;
    }
    const x = c.position.x + d.x * t - p.x; const y = c.position.y + d.y * t - p.y - 1.45; const z = c.position.z + d.z * t - p.z; const l = Math.hypot(x, y, z) || 1;
    return { x: x / l, y: y / l, z: z / l };
  }
  emit() {
    const g = this.game; const P = this.particles; const c = this.cam.position; const R = () => Math.random() - 0.5;
    for (const v of g.vehicles) {
      if (Math.abs(v.x - c.x) > 120 || Math.abs(v.z - c.z) > 120) continue;
      const bx = v.x - v.sin * v.spec.l * 0.42; const bz = v.z - v.cos * v.spec.l * 0.42;
      if (U.wet.value > 0.6 && v.speed > 9 && v.grounded && !v.spec.bike && Math.random() < 0.55) for (const s of [-1, 1]) P.add(bx + v.cos * s * v.hx * 0.8, v.y + 0.25, bz - v.sin * s * v.hx * 0.8, v.vx * 0.35 + R(), 0.8 + v.speed * 0.035, v.vz * 0.35 + R(), 0.5, 0.3, 1.3 + v.speed * 0.03, [0.5, 0.57, 0.6], 0.1, 3);
      if (v.spin > 1) { // burning rubber: thick smoke, from one rear tyre and then the other, or mud where there is nothing to burn it on
        const k = v.spin / SPIN; const mud = v.surf === S.GRASS || v.surf === S.YARD;
        for (this.fume = (this.fume ?? 0) + (mud ? 3 : 0.4) * k; this.fume >= 1; this.fume--) {
          const [x, z] = tyreAt(v, this.left = -(this.left ?? 1)); const back = -1 - Math.random() * 6 * k; const y = v.y + 0.15;
          if (mud) P.add(x, y, z, v.sin * back + R() * 2, 1.5 + Math.random() * 3.5 * k, v.cos * back + R() * 2, 0.7, 0.16 + Math.random() * 0.2, 0.12, [0.16, 0.11, 0.06], 1, 11);
          else P.add(x + R() * 0.3, y + 0.15, z + R() * 0.3, v.sin * back * 0.3 + R(), 1.2 + Math.random() * 0.5, v.cos * back * 0.3 + R(), 1.2 + Math.random() * 0.6, 0.45, 2.2 + Math.random(), [0.6, 0.61, 0.63], (0.3 + 0.2 * k) * (1 - 0.55 * this.rainNow), -0.35, 0.9);
        }
      } else if (v.slip > 2 && !v.spec.bike && v.grounded) P.add(bx + R(), v.y + 0.2, bz + R(), R(), 0.7, R(), 0.9, 0.5, 2.2, [0.5, 0.52, 0.54], 0.16, -0.3);
      const hurt = v.hp / v.spec.hp; if (!v.sunk && !v.spec.bike && (hurt < 0.4 || v.wreck) && Math.random() < (v.wreck ? 0.35 : 0.5 - hurt)) { const f = v.spec.l * 0.36; const x = v.x + v.sin * f; const z = v.z + v.cos * f; const k = v.wreck || hurt < 0.18 ? 0.05 : 0.3; P.add(x, v.y + 1, z, v.vx * 0.5 + R(), 1.6, v.vz * 0.5 + R(), 1.5, 0.4, 2.3, [k, k, k], 0.35, -1); if (hurt < 0.18 && !v.wreck) for (let q = 0; q < 2; q++) P.add(x + R(), v.y + 0.9, z + R(), v.vx * 0.8, 2, v.vz * 0.8, 0.4, 0.6, 0.15, [6, 2, 0.4], 0.7, -2, 1, true); }
      if (v.sunk && v.sunk < 5 && Math.random() < 0.4) P.add(v.x + R() * 3, WATER_Y, v.z + R() * 3, 0, 0.8, 0, 0.7, 0.15, 0.5, [0.6, 0.7, 0.72], 0.4, 1);
      if (v.jet) { const n = 5; for (let k = 0; k < n; k++) { const t = 0.42 + Math.random() * 0.06; const [f, h] = v.spec.jet; P.add(v.x + v.sin * f, v.y + h, v.z + v.cos * f, (v.jet.x - v.x - v.sin * f) / t * 0.9 + R() * 2, (v.jet.y - v.y - h) / t + 5 * t + R(), (v.jet.z - v.z - v.cos * f) / t * 0.9 + R() * 2, t, 0.2, 0.7, [0.62, 0.74, 0.8], 0.55, 10, 0.1); } }
    }
    for (const s of g.shots) if (s.kind === 'pijl') { for (let k = 0; k < 2; k++) P.add(s.x, s.y, s.z, R(), R(), R(), 0.7, 0.2, 0.8, [0.3, 0.3, 0.32], 0.3, -0.4); P.add(s.x, s.y, s.z, R() * 2, R() * 2, R() * 2, 0.3, 0.14, 0.03, [9, 4, 1], 1, 3, 1, true); }
  }
  update(dt, inp) {
    const g = this.game; U.time.value += dt; const T = U.time.value; const me = g.player; U.me.value.set(me.x, me.y, me.z, damp(U.me.value.w, me.vehicle || me.y > -0.05 ? 0 : 0.35 + Math.min(me.gait, 2) * 0.35, 4, dt)); U.lift.value = me.state === 'lift' ? me.y : -1;
    this.daylight(dt); this.follow(dt, inp);
    const c = this.cam; const p = g.player; const f = this.mode === 'title' ? { x: 40, y: 0, z: -40 } : g.cutscene ? { x: g.cutscene.tx, z: g.cutscene.tz } : p;
    // The shadow box follows in whole texels along the rows of its own map, so that edges do not crawl. They are counted from a point near the player, or the turning sun would shift them.
    const texel = NEAR / this.q.shadow; const ahead = this.mode === 'title' ? 0 : 26; const sx = f.x + Math.sin(this.yaw) * ahead; const sz = f.z + Math.cos(this.yaw) * ahead; const gx = Math.round(f.x / 32) * 32; const gz = Math.round(f.z / 32) * 32;
    const sy = f === p && p.y > 6 ? p.y : 0; // whoever is high up has their own shadow there, not one on the street
    const at = this.sun.target.position.set(sx, sy, sz); const X = (this._sx ??= new THREE.Vector3()).set(this.dir.z, 0, -this.dir.x).normalize(); const Y = (this._sy ??= new THREE.Vector3()).crossVectors(this.dir, X);
    for (const a of [X, Y]) { const d = (sx - gx) * a.x + sy * a.y + (sz - gz) * a.z; at.addScaledVector(a, Math.round(d / texel) * texel - d); }
    this.sun.position.copy(at).addScaledVector(this.dir, 400); this.sky.position.copy(c.position);
    this.vehicles.update(g, dt, T, c.position); this.people.update(g, T, this.rainNow > 0.2 ? this.rainNow : 0, c.position, this.vehicles, this.mouth);
    const over = Math.max(0, c.position.y - 30); // from high above, what is straight below is far away as well
    for (const m of this.city.near) { const { ball, near = Infinity, far = -Infinity } = m.userData; const d = (Math.hypot(ball.center.x - c.position.x, Math.max(0, over - Math.max(0, ball.center.y)), ball.center.z - c.position.z) - ball.radius) / this.q.detail; m.visible = d < near && d >= far; }
    this.props.update(g, dt, g.fx);
    for (this.due = Math.min(2, (this.due ?? 0) + dt * 60); this.due >= 1; this.due--) this.emit(); // as much on a fast screen as on a slow one
    this.particles.update(dt, this.pxH); this.markers.update(g, T, c.position, this.night); this.lights.update(g, this.props, this.night, c.position, T, dt, this.pxH, this.particles.flashes, this.vehicles); this.skids.update(g, dt); this.rain.update(c, dt, this.rainNow, this.pxH);
    const v = p.vehicle; this.head.intensity = v?.alive ? (v.spec.bike ? 25 : 65 * [-1, 1].filter((k) => this.vehicles.lamp(v, 'front', k)).length) * Math.max(0, this.night - 0.15) : 0; if (v) { this.head.position.set(v.x + v.sin * v.spec.l * 0.4, v.y + 0.9, v.z + v.cos * v.spec.l * 0.4); this.head.target.position.set(v.x + v.sin * 20, v.y - 0.3, v.z + v.cos * 20); }
    const h = g.police.heli; this.heli.visible = !!h; if (h) { this.heli.position.set(h.x, h.y, h.z); this.heli.rotation.set(0.12, h.yaw, 0, 'YXZ'); this.heli.userData.rotor.rotation.y = T * 34; }
    this.theatre.update(g, c.position, this.night); this.gig.update(g, T, g.kees ? this.mouth?.(g.kees) ?? (g.story.line?.who === 'Kees' ? 0.5 + 0.5 * Math.sin(T * 17) : 0) : 0);
    this.cable.update(g.crane, p.state === 'crane' && !g.cutscene ? this.cam.position : null);
    this.city.ship.position.y = WATER_Y + Math.sin(T * 0.5) * 0.12;
    this.hurt = Math.max(0, this.hurt - dt * 1.4);
    const { glow, lift, hurt, grey, most } = this.post.set; lift.value = lerp(0.84, 1, smooth(0, 0.7, this.night)); hurt.value = this.hurt; grey.value = damp(grey.value, p.out ? 0.85 : 0, 3, dt); glow.value = 0.1 + this.night * 0.12; most.value = lerp(1.9, 1.2, smooth(0, 0.6, this.night));
  }
  reflect() {
    const c = this.cam; const m = this.mirrorCam; const y = 0.06; const d = c.getWorldDirection(this._d ??= new THREE.Vector3());
    m.position.set(c.position.x, 2 * y - c.position.y, c.position.z); const up = this._u ??= new THREE.Vector3(); up.set(0, 1, 0).applyQuaternion(c.quaternion); up.y *= -1; m.up.copy(up);
    m.lookAt(m.position.x + d.x, m.position.y - d.y, m.position.z + d.z); m.projectionMatrix.copy(c.projectionMatrix); m.projectionMatrixInverse.copy(c.projectionMatrixInverse); m.near = c.near; m.far = c.far; m.updateMatrixWorld(); if (c.position.y > 0.4) cutBelow(m, 0); // or the hulls of boats would hide the far bank
    U.mirrorMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    const r = this.r; const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; U.mirrorOn.value = 0; const dots = [this.lights.gm.uniforms.h, this.particles.m.uniforms.h]; for (const h of dots) h.value *= this.q.mirror; r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, m); r.setRenderTarget(null); for (const h of dots) h.value /= this.q.mirror; U.mirrorOn.value = 1; r.shadowMap.autoUpdate = au;
  }
  render() { this.r.info.reset(); if (this.mirror) this.reflect(); this.post.render(this.scene, this.cam); }
}
