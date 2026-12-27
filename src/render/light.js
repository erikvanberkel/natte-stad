// What a town does to light. three.js knows a sun and a sky that reach everywhere. Here houses keep the sun out however far away they
// are, narrow streets see little sky, lamps and shop windows light whatever is near them, and air takes the colour of the sky behind it.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { makeRng } from '../core/util.js';
import { side } from '../world/shape.js';
import { WORLD } from '../world/surface.js';
import { dataTexture } from './groundmap.js';
import { AIR, HAZE } from './sky.js';
import { Shine } from './shine.js';
import { lampHead } from './props.js';
import { rich, spend } from './thrift.js';

// Maps of the town from above. Heights are in metres.
const TOWN = {
  uTown: { value: new THREE.Vector4() }, // west and north edge, 1 / width, 1 / height
  uTownOpen: { value: null }, // how much sky a spot on the ground sees, and how high whatever hides the rest is
  uTownShade: { value: null }, uTownShadeAt: { value: 0 }, // how high the shadow of the town reaches: before and now, how much sun its surroundings throw back: before and now, and how far on the way
  uTownLampMap: { value: null }, uTownLamps: { value: null }, // which lamps are near, and what they are like
  uTownMost: { value: 6 }, // how many of them are worked out, seven at the most
  uTownShops: { value: null }, uTownLit: { value: 0 }, // light from shop windows, and how far all lights are on
  uTownPatches: { value: 0 }, // how dark the shadow of a cloud is
};
const REACH = 24; // metres a street lamp shines
const BACK = 0.26; // how much of the sun that falls on streets and walls comes back from them; more shows better on walls, but flattens faces
// For shaders that do their own light as well. lampFall: how much of a lamp is left at that distance, squared; a lantern is no point, so what
// stands right beside it does not burn out. shineAt: what the map of shop windows and headlamps gives at a height of y.
// lampsAt: the eight nearest lamps, of which lampNo gives one. If more are about than are worked out, the last of those fade before others take their
// place: lampRoom is how far off the first one is that is left out, lampShare what that leaves of a lamp.
export const FALLOFF = /* glsl */`
  ivec4 lampsAt(highp sampler2D map, vec4 town, vec2 p) { return ivec4(texelFetch(map, ivec2(clamp(p - town.xy + .5, vec2(0.), 1. / town.zw)), 0) + .5); }
  int lampNo(ivec4 near, int q) { return q < 4 ? near[q] & 4095 : near[q - 4] >> 12; }
  float lampRoom(highp sampler2D lamps, ivec4 near, int most, vec2 p) { int k = lampNo(near, most); return k == 0 ? 1e3 : distance(texelFetch(lamps, ivec2(k - 1, 0), 0).xz, p); }
  float lampShare(float room, vec2 to) { return 1. - smoothstep(room - 4., room - .8, length(to)); }
  float lampFall(float d2) { float fade = max(1. - d2 / ${REACH * REACH}., 0.); return fade * fade / (d2 + 12.); }
  vec3 shineAt(vec4 s, float y) { return s.rgb * (5. * exp(-.4 * max(abs(y - .3 - s.a / max(dot(s.rgb, vec3(.3333)), 1e-3)) - .9, 0.))); }`;

const HEAD = /* glsl */`
  uniform vec4 uTown, uDrift; uniform sampler2D uTownOpen, uTownShade, uTownShops, uClouds; uniform highp sampler2D uTownLampMap, uTownLamps; uniform float uTownLit, uTownShadeAt, uTownPatches, uCover; uniform int uTownMost;${FALLOFF}`;
// Where this is in the town, how much sun gets there and how much sky it sees.
const PLACE = /* glsl */`
  vec3 tAt = cameraPosition - (vec4(vViewPosition, 0.) * viewMatrix).xyz, tN = (vec4(normal, 0.) * viewMatrix).xyz; vec2 tUv = (tAt.xz - uTown.xy) * uTown.zw; float tSun = 1., tFar = 1.;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vec2 tEdge = abs(vDirectionalShadowCoord[0].xy - .5); tFar = smoothstep(.43, .49, max(tEdge.x, tEdge.y));
  #endif
  if (tFar > 0.) { vec2 s = texture2D(uTownShade, tUv + tN.xz * 1.2 * uTown.zw).rg; tSun = mix(1., smoothstep(-1.1, .7, tAt.y - mix(s.x, s.y, uTownShadeAt)), tFar); }
  if (uTownPatches > 0.) { vec4 k = texture2D(uClouds, tAt.xz * .000217 + uSunAt.xz * .13 / (max(uSunAt.y, 0.) + .1) + uDrift.xy); tSun *= 1. - uTownPatches * smoothstep(.03, .16, k.r * .78 + .1 + (k.a - .5) * .3 - mix(.68, .24, uCover)); }
  vec2 tOpen = texture2D(uTownOpen, tUv + tN.xz * 1.6 * uTown.zw).rg; float tSky = mix(mix(tOpen.x, 1., .4 * uTownLit), 1., smoothstep(0., 1., tAt.y / max(tOpen.y, 1.)));`; // after dark a bit of everything reaches the alleys
const LAMPS = /* glsl */`
  #ifdef RE_Direct
    #ifdef CORNERS
      tLamps = reflectedLight.directDiffuse;
    #endif
    if (uTownLit > .01) {
      ivec4 near = lampsAt(uTownLampMap, uTown, tAt.xz); float room = lampRoom(uTownLamps, near, uTownMost, tAt.xz);
      for (int q = 0; q < uTownMost; q++) {
        int k = lampNo(near, q); if (k == 0) break; vec4 head = texelFetch(uTownLamps, ivec2(k - 1, 0), 0), tint = texelFetch(uTownLamps, ivec2(k - 1, 1), 0);
        vec3 to = head.xyz - tAt; float d2 = dot(to, to), power = head.w * lampFall(d2) * lampShare(room, to.xz); to /= sqrt(d2);
        directLight.direction = (viewMatrix * vec4(to, 0.)).xyz; directLight.visible = true;
        directLight.color = tint.rgb * (uTownLit * power * mix(tint.w, 1., smoothstep(.05, .45, to.y)));
        RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
      }
    }
    #ifdef CORNERS
      tLamps = reflectedLight.directDiffuse - tLamps;
    #endif
  #endif`;
const AMBIENT = /* glsl */`
  reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(4.)); // a glint, not a second sun
  #ifdef RE_IndirectDiffuse
    irradiance *= tSky;
    #if defined(CORNERS) && NUM_DIR_LIGHTS > 0
      // Streets and walls in the sun light up whatever faces them, the more so the lower it is. Stone and brick keep some of the blue.
      { vec2 back = texture2D(uTownShade, tUv + tN.xz * 3.5 * uTown.zw).ba; irradiance += directionalLights[0].color * vec3(1., .94, .86) * (mix(back.x, back.y, uTownShadeAt) * (.6 - .2 * tN.y) * exp(-max(tAt.y, 0.) / 14.) * ${BACK}); }
    #endif
    if (uTownLit > .01) irradiance += uTownLit * shineAt(texture2D(uTownShops, tUv + tN.xz * .9 * uTown.zw), tAt.y);
  #endif
  #ifdef RE_IndirectSpecular
    radiance *= .35 + .65 * tSky;
  #endif`;
// Solid things note in alpha how much of their light comes from all round: 1 for nothing, 2 for all of it. corners.js takes from that alone. Lamps
// cast no shadows and count for most of what they give. A material that mixes something else into its light afterwards, such as what a puddle mirrors, says in tKept how much of its own it kept. Whatever is in front, such as smoke, glass or haze, brings it back towards 1 by itself. Alpha below 1 is a soft edge.
const NOTE = /* glsl */`
  #if defined(CORNERS) && defined(RE_IndirectDiffuse) && (defined(OPAQUE) || defined(ALPHA_TO_COVERAGE))
    vec3 aSoft = reflectedLight.indirectDiffuse + reflectedLight.indirectSpecular * .6 + tLamps * .8;
    if (gl_FragColor.a > .99) gl_FragColor.a = 1. + clamp(tKept * dot(aSoft, vec3(.3, .59, .11)) / max(dot(outgoingLight, vec3(.3, .59, .11)), 1e-4), 0., 1.);
  #endif`;
// Haze lies low: from a tower you look over it. Things that only add light fade to nothing instead (uSolid 0).
const AIRY = /* glsl */`
  #ifdef USE_FOG
    float aFar = length(vAway), aRise = vAway.y / uThick.y, aColumn = exp(-max(cameraPosition.y, 0.) / uThick.y) * (abs(aRise) > 1e-3 ? (1. - exp(-aRise)) / aRise : 1.);
    float aHaze = max(1. - exp(-uThick.x * max(aFar - 20., 0.) * aColumn), smoothstep(700., 1500., aFar)); gl_FragColor.rgb = mix(gl_FragColor.rgb, dim(vAway) * uSolid, aHaze);
    #ifdef CORNERS
      if (gl_FragColor.a > 1.) gl_FragColor.a = mix(gl_FragColor.a, 1., aHaze);
    #endif
  #endif`;

// All of this goes into the building blocks that three.js makes its shaders from, so every built-in material takes part by itself.
const C = THREE.ShaderChunk; const sunny = 'getDirectionalLightInfo( directionalLight, directLight );'; const first = 'IncidentLight directLight;';
if (!C.lights_fragment_begin.includes(sunny) || !C.lights_fragment_begin.includes(first)) throw new Error('light.js does not fit this version of three.js');
const lines = (...parts) => `${parts.join('\n')}\n`; const inHaze = (text) => lines('#ifdef USE_FOG', text, '#endif');
C.fog_pars_vertex = inHaze('varying vec3 vAway;'); C.fog_vertex = inHaze('vAway = (vec4(mvPosition.xyz, 0.) * viewMatrix).xyz;');
C.fog_pars_fragment = inHaze(`varying vec3 vAway; uniform float uSolid;${HAZE}`); C.fog_fragment = '';
// At the edge of a thin shape the graphics card also works out points that lie just outside it, and there a colour can run below zero.
C.opaque_fragment = lines('outgoingLight = max(outgoingLight, vec3(0.));', C.opaque_fragment, NOTE, AIRY);
C.lights_pars_begin = lines(C.lights_pars_begin, HEAD); C.lights_fragment_begin = lines(C.lights_fragment_begin.replace(first, lines(first, PLACE)).replace(sunny, lines(sunny, 'directLight.color *= tSun;')), LAMPS); C.lights_fragment_end = lines(AMBIENT, C.lights_fragment_end);
// Whether solid things keep that note, for all shaders made from here on. (What lamps give and what is kept are declared up here, because landmarks work out their light in a block of its own.)
const COMMON = C.common; export function corners(on) { C.common = on ? lines('#define CORNERS', 'vec3 tLamps = vec3(0.);', 'float tKept = 1.;', COMMON) : COMMON; }
// The maps and colours must be the very same for all of them, and onBeforeCompile is where a material can be handed those. It is wrapped
// here, whatever a material does with it, instead of asking each of them to join.
const own = new WeakMap(); const proto = THREE.Material.prototype;
Object.defineProperty(proto, 'onBeforeCompile', { configurable: true, set(f) { own.set(this, f); }, get() { return (s, r) => { Object.assign(s.uniforms, AIR, TOWN, { uSolid: { value: this.blendDst === THREE.OneFactor ? 0 : 1 } }); own.get(this)?.call(this, s, r); }; } });
proto.customProgramCacheKey = function () { return String(own.get(this) ?? ''); };

// ---- maps drawn by the graphics card ----
const pass = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ uniforms, fragmentShader: `precision highp float; varying vec2 vUv; ${fragmentShader}`, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const target = (w, h, format = THREE.RGFormat) => new THREE.WebGLRenderTarget(w, h, { format, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false });

// How much sun lands on the street here, and on a wall that rises behind it. Both count for the spot in front of the wall, and nothing does inside a house: the shaded side
// of a house has no part in what its sunny side gets. g: whether this is out of doors.
const LIT = /* glsl */`
  uniform sampler2D uH, uS; uniform vec2 uPx; uniform vec3 uSun;
  void main() {
    if (texture2D(uH, vUv).r > 2.) { gl_FragColor = vec4(0.); return; }
    float shade = texture2D(uS, vUv).r, light = smoothstep(.7, -1.1, shade) * uSun.y; vec2 on = uSun.xz / max(length(uSun.xz), 1e-3) * uPx;
    for (int i = 1; i < 5; i++) { float wall = texture2D(uH, vUv - on * float(i) * 1.5).r; if (wall > 2.) { light += clamp((wall - max(shade, 0.)) / 8., 0., 1.) * length(uSun.xz) * 1.4; break; } }
    gl_FragColor = vec4(light, 1., 0., 1.);
  }`;
const SPREAD = 'uniform sampler2D uS; uniform vec2 uStep; void main() { vec2 sum = vec2(0.); for (int i = -5; i < 6; i++) sum += texture2D(uS, vUv + uStep * float(i)).rg * exp(-float(i * i) / 9.); gl_FragColor = vec4(sum / 5.3, 0., 1.); }';

export class TownLight {
  constructor(city, renderer, q, posts) {
    const W = WORLD.maxX - WORLD.minX; const H = WORLD.maxZ - WORLD.minZ; TOWN.uTown.value.set(WORLD.minX, WORLD.minZ, 1 / W, 1 / H);
    this.r = renderer; this.posts = posts; TOWN.uTownMost.value = q.lamps; const fine = rich(q) ? 2 : 1;
    this.heights = this.survey(city, W * fine, H * fine); this.open = target(W, H); this.draw(this.open, OPEN(), { uH: { value: this.heights.texture }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) } });
    TOWN.uTownOpen.value = this.open.texture; this.shine = new Shine(renderer, shopLight(city)); TOWN.uTownShops.value = this.shine.map.texture;
    // Shadows of the town: two maps to work with, and two to show, one of them being made.
    this.work = [target(W * fine, H * fine), target(W * fine, H * fine)]; this.shown = [0, 1].map(() => target(W * fine, H * fine, rich(q) ? THREE.RGBAFormat : THREE.RGFormat)); this.from = new THREE.Vector3(); TOWN.uTownShade.value = this.shown[0].texture; TOWN.uTownShadeAt.value = 1;
    this.reach = pass('uniform sampler2D uS; uniform vec3 uStep; void main(){ gl_FragColor = vec4(max(texture2D(uS, vUv).r, texture2D(uS, vUv + uStep.xy).r - uStep.z), 0., 0., 1.); }', { uS: { value: null }, uStep: { value: new THREE.Vector3() } });
    this.first = pass('uniform sampler2D uS; uniform vec3 uStep; void main(){ gl_FragColor = vec4(texture2D(uS, vUv + uStep.xy).g - uStep.z, 0., 0., 1.); }', { uS: { value: this.heights.texture }, uStep: { value: new THREE.Vector3() } });
    this.last = pass('uniform sampler2D uS, uWas, uBack; uniform float uAt; void main(){ vec4 w = texture2D(uWas, vUv); vec2 b = texture2D(uBack, vUv).rg; gl_FragColor = vec4(mix(w.x, w.y, uAt), texture2D(uS, vUv).r, mix(w.z, w.w, uAt), b.x / max(b.y, .05)); }', { uS: { value: null }, uWas: { value: null }, uAt: { value: 1 }, uBack: { value: null } });
    if (rich(q)) { this.back = [0, 1].map(() => target(W / 2, H / 2)); this.lit = pass(LIT, { uH: { value: this.heights.texture }, uS: { value: null }, uPx: { value: new THREE.Vector2(1 / W, 1 / H) }, uSun: { value: new THREE.Vector3() } }); this.spread = pass(SPREAD, { uS: { value: null }, uStep: { value: new THREE.Vector2() } }); }
    // Street lamps: place and power, then colour and how much light goes sideways.
    this.data = new Float32Array(posts.length * 8); posts.forEach((l, i) => { const h = lampHead(l); this.data.set([h.x, h.y, h.z, 460 * (h.power ?? 1)], i * 4); this.data.set([...(h.color ?? [1, 0.64, 0.33]), h.spill ?? 0.22], (posts.length + i) * 4); });
    const t = TOWN.uTownLamps.value = new THREE.DataTexture(this.data, posts.length, 2, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; TOWN.uTownLampMap.value = lampMap(city, posts.map((l) => lampHead(l)));
  }
  draw(to, m, uniforms) {
    if (uniforms) Object.assign(m.uniforms, uniforms); this.quad ??= new FullScreenQuad(); this.quad.material = m; const was = this.r.getRenderTarget(); this.r.setRenderTarget(to); this.quad.render(this.r); this.r.setRenderTarget(was);
  }
  // Everything tall, seen from above. r: houses. g: trees as well, which are mostly holes and count for less than their height.
  survey(city, w, h) {
    const p = []; const v = []; const { x: x0, y: z0, z: kx, w: kz } = TOWN.uTown.value;
    const put = (poly, top, tree) => { for (let i = 1; i < poly.length - 1; i++) for (const [x, z] of [poly[0], poly[i], poly[i + 1]]) { p.push((x - x0) * kx * 2 - 1, (z - z0) * kz * 2 - 1, 0); v.push(tree ? 0 : top, top); } };
    const round = (o, r) => Array.from({ length: 12 }, (_, i) => [o.x + Math.cos(i / 1.9099) * r, o.z + Math.sin(i / 1.9099) * r]);
    for (const b of city.buildings) put(b.poly, b.y + b.h, false);
    for (const o of city.colliders) if (o.kind === 'building' || o.kind === 'container') put(o.poly ?? (o.r ? round(o, o.r) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + a * o.hx * o.cos + b * o.hz * o.sin, o.z - a * o.hx * o.sin + b * o.hz * o.cos])), o.top, false);
    for (const t of city.trees) for (let k = 0; k < 6; k++) { const r = 1.4 + 1.5 * t.s; const a = k * 2.4 + t.seed * 40; const d = k ? r * 0.66 : 0; put(round({ x: t.x + Math.cos(a) * d, z: t.z + Math.sin(a) * d }, r * (k ? 0.34 : 0.42)), (8.75 + 1.75 * t.s) * (k ? 0.85 : 1), true); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('high', new THREE.Float32BufferAttribute(v, 2));
    const m = new THREE.ShaderMaterial({ vertexShader: 'attribute vec2 high; varying vec2 v; void main(){ v = high; gl_Position = vec4(position, 1.); }', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor = vec4(v, 0., 1.); }', side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; const t = target(w, h); const was = this.r.getRenderTarget(); const c = this.r.getClearColor(new THREE.Color()); const a = this.r.getClearAlpha();
    this.r.setRenderTarget(t); this.r.setClearColor(0x000000, 0); this.r.clear(); this.r.render(mesh, new THREE.Camera()); this.r.setRenderTarget(was); this.r.setClearColor(c, a); g.dispose(); m.dispose(); return t;
  }
  // The shadow of the town for a sun in direction d. Each pass looks twice as far as the one before.
  cast(d) {
    const l = Math.hypot(d.x, d.z) || 1e-3; const slope = Math.max(d.y, 0.03) / l; const { z: kx, w: kz } = TOWN.uTown.value; const step = (m, far) => m.uniforms.uStep.value.set((d.x / l) * far * kx, (d.z / l) * far * kz, far * slope);
    let [a, b] = this.work; step(this.first, 1.5); this.draw(a, this.first);
    for (let far = 1.5; far < 260; far *= 2) { this.reach.uniforms.uS.value = a.texture; step(this.reach, far); this.draw(b, this.reach); [a, b] = [b, a]; }
    if (this.back) {
      const [p, q] = this.back; const { uStep, uS } = this.spread.uniforms; this.lit.uniforms.uS.value = a.texture; this.lit.uniforms.uSun.value.copy(d).normalize(); this.draw(p, this.lit);
      uS.value = p.texture; uStep.value.set(2 * kx, 0); this.draw(q, this.spread); uS.value = q.texture; uStep.value.set(0, 2 * kz); this.draw(p, this.spread); this.last.uniforms.uBack.value = p.texture;
    }
    this.last.uniforms.uS.value = a.texture; this.last.uniforms.uWas.value = this.shown[0].texture; this.last.uniforms.uAt.value = TOWN.uTownShadeAt.value; this.draw(this.shown[1], this.last); this.shown.reverse(); TOWN.uTownShade.value = this.shown[0].texture;
  }
  // sun: direction to the light that casts shadows. on: how far the lamps are on.
  update(dt, sun, on, patches) {
    const at = TOWN.uTownShadeAt; at.value = Math.min(1, at.value + dt / 1.5); TOWN.uTownLit.value = on; TOWN.uTownPatches.value = patches;
    if (at.value === 1 && this.from.distanceToSquared(sun) > 3e-5) { const jump = this.from.distanceToSquared(sun) > 0.02; this.from.copy(sun); this.cast(sun); at.value = jump ? 1 : 0; }
    let out = 0; for (const l of this.posts) if (l.hit) out++;
    if (out !== this.out) { this.out = out; this.posts.forEach((l, i) => { if (l.hit) this.data[i * 4 + 3] = 0; }); TOWN.uTownLamps.value.needsUpdate = true; }
  }
}

// How much of the sky a spot on the street sees between the houses. Inside a house the nearest spot outside counts, because its walls ask.
const OPEN = () => pass(/* glsl */`
  uniform sampler2D uH; uniform vec2 uPx; float H(vec2 p){ return texture2D(uH, p).r; }
  void main(){
    vec2 c = vUv; if (H(c) > 2.) for (int i = 1; i < 8; i++) { bool found = false; for (int k = 0; k < 16; k++) { float a = float(k) * .3927; vec2 q = vUv + vec2(cos(a), sin(a)) * uPx * float(i); if (H(q) < 2.) { c = q; found = true; break; } } if (found) break; }
    float open = 0., high = 0., sum = 0.;
    for (int k = 0; k < 16; k++) { float a = (float(k) + .5) * .3927, top = 0., at = 0., r = 1.2; vec2 d = vec2(cos(a), sin(a)); for (int i = 0; i < 11; i++) { float h = H(c + d * uPx * r), t = h / (r + .5); if (t > top) { top = t; at = h; } r *= 1.42; } open += 1. / (1. + top * top); high += at * top; sum += top; }
    gl_FragColor = vec4(open / 16., sum > .01 ? high / sum : 1., 0., 1.);
  }`, {});

// ---- maps worked out here ----
const CLOSED = new Set(['oud', 'zuid', 'gracht']); // kinds of block with courtyards that no street lamp reaches
// The eight nearest lamps of every spot, by number, counted from one. The last four are in the upper bits of the first four.
function lampMap(city, heads) {
  const { front, plot, W, H } = city; const { w, h, x0, z0 } = city.kerb; const near = new Uint16Array(w * h * 8); const far = new Float32Array(w * h * 8).fill(REACH);
  const yard = (i, j) => { if (i >= W || j >= H || front.v[j * w + i] < 5) return false; const id = plot[j * W + i]; return id > 0 && CLOSED.has(city.blocks[id - 1].kind); };
  heads.forEach((l, n) => {
    const cx = l.x - x0; const cz = l.z - z0;
    for (let j = Math.max(0, Math.ceil(cz - REACH)); j <= Math.min(h - 1, cz + REACH); j++) for (let i = Math.max(0, Math.ceil(cx - REACH)); i <= Math.min(w - 1, cx + REACH); i++) {
      const o = (j * w + i) * 8; const d = Math.hypot(i - cx, j - cz); if (d >= far[o + 7] || yard(i, j)) continue;
      let q = 7; while (q > 0 && far[o + q - 1] > d) { far[o + q] = far[o + q - 1]; near[o + q] = near[o + q - 1]; q--; } far[o + q] = d; near[o + q] = n + 1;
    }
  });
  const out = new Float32Array(w * h * 4); for (let k = 0; k < out.length; k++) { const o = (k >> 2) * 8 + (k & 3); out[k] = near[o] + near[o + 4] * 4096; }
  const t = spend(new THREE.DataTexture(out, w, h, THREE.RGBAFormat, THREE.FloatType)); t.needsUpdate = true; return t; // half precision would not do for these
}
// What falls out of shop windows onto the pavement and whoever passes by.
function shopLight(city) {
  // Which walls have shops: those on the street, and round the corner those of towers, blocks and podiums as well, see blocks.js.
  const opens = (wall, style) => wall === 'street' || (wall === 'side' && style === 'plinth') || (wall !== 'party' && (style === 'glass' || style === 'concrete'));
  const { w, h, x0, z0 } = city.kerb; const sum = new Float32Array(w * h * 3); const R = 11;
  for (const b of city.buildings) {
    if (!b.shop || b.y > 1) continue; const rng = makeRng(b.seed + 5); const tint = rng.pick([[1, 0.72, 0.42], [1, 0.8, 0.56], [1, 0.76, 0.48], [0.82, 0.92, 1], [1, 0.62, 0.45]]);
    b.poly.forEach((p, i) => {
      if (!opens(b.walls[i], b.style)) return; const s = side(p, b.poly[(i + 1) % b.poly.length]); const n = Math.max(1, Math.round(s.len / 1.6));
      for (let k = 0; k < n; k++) {
        const x = p[0] + (s.ux * s.len * (k + 0.5)) / n - x0; const z = p[1] + (s.uz * s.len * (k + 0.5)) / n - z0;
        for (let j = Math.max(0, Math.ceil(z - R)); j <= Math.min(h - 1, z + R); j++) for (let e = Math.max(0, Math.ceil(x - R)); e <= Math.min(w - 1, x + R); e++) {
          const dx = e - x; const dz = j - z; const out = dx * s.nx + dz * s.nz; if (out < -0.8) continue; const d = Math.hypot(dx, dz); if (d > R) continue;
          const a = ((0.35 + Math.max(0, out)) / (d + 0.5) / (1 + (d * d) / 7)) * (1 - d / R) * 0.3; const o = (j * w + e) * 3; sum[o] += a * tint[0]; sum[o + 1] += a * tint[1]; sum[o + 2] += a * tint[2];
        }
      }
    });
  }
  const out = new Uint8Array(w * h * 4); for (let k = 0; k < w * h; k++) for (let c = 0; c < 3; c++) out[k * 4 + c] = Math.min(255, sum[k * 3 + c] * 255); return dataTexture(out, w, h, THREE.LinearFilter);
}
