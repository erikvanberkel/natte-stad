// Light that goes on from wall to wall. A grid of points through the whole town knows what light arrives there from six sides: how much of the sky is left between
// the houses, and what streets, walls and roofs in the sun throw back in their own colour. The graphics card works it out from the maps of light.js, a bit of the
// grid every frame, and looks into the round before for what the light did after that; so every round adds one more time that it goes to and fro.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { inside } from '../world/shape.js';
import { S, WORLD } from '../world/surface.js';
import { dataTexture } from './groundmap.js';
import { KIND, toneOf } from './paving.js';

export const GRID = 4; // metres from one point to the next
const LOW = 1; const STEP = 2.5; const LAYERS = 6; export const HIGH = Array.from({ length: LAYERS }, (_, i) => LOW + STEP * (2 ** i - 1)); // metres above the street, closer together near the ground
export const layerAt = (y) => Math.min(LAYERS - 1, Math.log2(Math.max((y - LOW) / STEP + 1, 1)));
// A surface that looks the first way asks for the first six slices of the grid, one for each height, and so on.
export const WAYS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; export const SLICES = LAYERS * WAYS.length;
const RAYS = 32; const FULL = 3; // rays for every point and side; and rounds until nothing changes any more that one can see
export const PARTS = 4; // a slice goes in so many parts, one a frame, because not every graphics card is a fast one
const FADE = 4; const TURNS = PARTS * FADE; // slices that go over into the last round every frame, and how often each of them gets its turn before the next round is ready
const COLOUR = 0.7; // how much of their colour things give to the light: with all of it, faces above a brick street turn orange
const LIGHTER = 2; // things are painted about half as light as real brick and paving, for the picture; what they throw back should not suffer from that. Pale things are light enough as they are
const f = (n) => (Number.isInteger(n) ? `${n}.` : String(n));

// rgb: what is thrown back to a surface at p that faces n, for a sun of strength 1. a: how much is left of the light of the sky. It asks two metres in front of a wall: the points behind it look out of the house at either side.
export const ROUND = /* glsl */`
  float storeyAt(float y) { return clamp(log2(max((y - ${f(LOW)}) / ${f(STEP)} + 1., 1.)), 0., ${f(LAYERS - 1)}) + .5; }
  // How much sky is left over a place, whichever way a surface there faces.
  float skyOver(highp sampler3D grid, vec4 town, vec3 p) { return min(textureLod(grid, vec3((p.xz - town.xy) * town.zw, (storeyAt(p.y) + ${f(LAYERS * 2)}) / ${f(SLICES)}), 0.).a, 1.); }
  vec4 roundAt(highp sampler3D grid, vec4 town, vec3 p, vec3 n) {
    vec2 at = (p.xz + n.xz * 2. - town.xy) * town.zw; float k = storeyAt(p.y + n.y); vec3 w = n * n, z = (k + ${f(LAYERS)} * (vec3(0., 2., 4.) + vec3(lessThan(n, vec3(0.))))) / ${f(SLICES)};
    return w.x * textureLod(grid, vec3(at, z.x), 0.) + w.y * textureLod(grid, vec3(at, z.y), 0.) + w.z * textureLod(grid, vec3(at, z.z), 0.);
  }`;

// Directions over half a sphere, closer together the more they count for a surface that faces that way, so that each counts for the same.
export function rays(way, n = RAYS) {
  const up = new THREE.Vector3(...WAYS[way]); const a = new THREE.Vector3(up.y, up.z, up.x); const b = new THREE.Vector3().crossVectors(up, a);
  return Array.from({ length: n }, (_, i) => { const r = Math.sqrt((i + 0.5) / n); const t = i * 2.39996323; return new THREE.Vector3().addScaledVector(a, r * Math.cos(t)).addScaledVector(b, r * Math.sin(t)).addScaledVector(up, Math.sqrt(1 - r * r)); });
}

// What a point sees along its rays. uH: how high houses are, uS: how high the shadow of the town reaches, uPaint: the colours of walls and ground.
export const TRACE = /* glsl */`
  uniform highp sampler2D uH, uS; uniform sampler2D uPaint; uniform highp sampler3D uWas; uniform vec4 uTown; uniform vec3 uSun, uRay[${RAYS}]; uniform float uHigh, uNext; ${ROUND}
  const float GROUND = .2, WALL = .55; // what plain ground throws back, and how much sky a wall sees when nothing is in the way, with what the ground adds
  float H(vec2 p) { return textureLod(uH, (p - uTown.xy) * uTown.zw, 0.).r; }
  vec3 paintAt(vec2 p) { vec3 c = textureLod(uPaint, (p - uTown.xy) * uTown.zw, 0.).rgb; return c * c; }
  void main() {
    vec2 p = uTown.xy + vUv / uTown.zw; vec3 at = vec3(p.x, uHigh, p.y); float roof = H(p);
    // Inside a house it looks from the nearest place outside, because the walls ask it. What looks up is asked by the roof, if that is below the next layer: then it looks from above the tiles.
    if (roof > uHigh - .4) {
      bool out_ = false; if (roof > uNext) for (int i = 1; i < 11 && !out_; i++) for (int k = 0; k < 12; k++) { float a = float(k) * .5236; vec2 d = vec2(cos(a), sin(a)), q = p + d * 1.2 * float(i); if (H(q) < uHigh - .4) { at.xz = H(q + d * .6) < uHigh - .4 ? q + d * .6 : q; out_ = true; break; } }
      if (!out_) at.y = roof + .8;
    }
    vec3 light = vec3(0.); float sky = 0., whole = 0.;
    for (int i = 0; i < ${RAYS}; i++) {
      vec3 d = uRay[i]; float t = .5, was = 0., s = 0., end = d.y < -.01 ? at.y / -d.y : 1e4; bool wall = false, ground = false; whole += d.y > 0. ? 1. : GROUND;
      for (int k = 0; k < 17; k++) { s = min(t, end); vec3 q = at + d * s; if (H(q.xz) > q.y + .01) { wall = true; break; } if (s == end) { ground = true; break; } if (q.y > 130.) break; was = s; t = t * 1.28 + .8; }
      if (!wall && !ground) { if (d.y > 0.) sky += 1.; else { sky += GROUND; light += GROUND * uSun.y; } continue; }
      vec3 n = vec3(0., 1., 0.), a = at + d * s, paint;
      if (wall) {
        for (int k = 0; k < 4; k++) { float m = .5 * (was + s); vec3 q = at + d * m; if (H(q.xz) > q.y + .01) s = m; else was = m; }
        a = at + d * was; vec3 b = at + d * s; float top = H(b.xz);
        if (abs(top - H(a.xz)) < 1.5) paint = vec3(.21, .18, .16); // onto the roof
        else { vec2 e = vec2(1.5, 0.), g = vec2(H(b.xz - e) - H(b.xz + e), H(b.xz - e.yx) - H(b.xz + e.yx)); n.xz = dot(g, d.xz) < -.1 ? normalize(g) : -normalize(d.xz + 1e-4); n.y = 0.; paint = paintAt(b.xz - n.xz * .8); }
      } else paint = paintAt(a.xz);
      vec4 round_ = roundAt(uWas, uTown, a, n); float sun = max(dot(n, uSun), 0.) * smoothstep(-1.1, .7, a.y - textureLod(uS, (a.xz + n.xz * 1.2 - uTown.xy) * uTown.zw, 0.).g);
      light += paint * (sun + round_.rgb); sky += dot(paint, vec3(.3, .59, .11)) * round_.a * mix(WALL, 1., n.y);
    }
    gl_FragColor = vec4(light / ${f(RAYS)}, sky / whole);
  }`;

// The colours of the town from above, one spot for every metre: of the walls where a house stands, else of the ground. As square roots, because that is where the eye tells dark colours apart.
export function paintMap(city) {
  const { W, H, raster, own, streets, kerb } = city; const out = new Uint8Array(W * H * 4); const x0 = WORLD.minX; const z0 = WORLD.minZ; const c = new THREE.Color();
  const put = (k, [r, g, b], much = 1) => { const grey = (r * 0.3 + g * 0.59 + b * 0.11) * (1 - COLOUR); const more = (LIGHTER * much) / (1 + (LIGHTER - 1) * much * Math.max(r, g, b)); [r, g, b].forEach((v, i) => { out[k * 4 + i] = Math.round(255 * Math.sqrt(Math.min(1, (v * COLOUR + grey) * more))); }); out[k * 4 + 3] = 255; };
  const of = (kind) => toneOf(KIND[kind]); const lands = { [S.ROAD]: of('asphalt'), [S.BIKE]: of('cycle'), [S.WALK]: of('tiles'), [S.PLAZA]: of('setts'), [S.GRASS]: of('grass'), [S.YARD]: of('brick'), [S.BRIDGE]: of('asphalt'), [S.TRAM]: of('asphalt'), [S.PARKING]: of('lot'), [S.WATER]: [0.01, 0.015, 0.016], [S.BUILDING]: [0.29, 0.28, 0.27] }; const small = of('keper');
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; const s = raster[k]; put(k, (s === S.ROAD || s === S.BIKE) && streets[own[j * kerb.w + i] - 1]?.kind === 'small' ? small : lands[s]); }
  // Windows take away a fifth. What stands on top of something else comes later in the list, and so decides.
  for (const b of city.buildings) {
    const xs = b.poly.map((p) => p[0]); const zs = b.poly.map((p) => p[1]); c.setHex(b.color); const paint = [c.r, c.g, c.b];
    for (let j = Math.max(0, Math.floor(Math.min(...zs) - z0)); j < Math.min(H, Math.max(...zs) - z0); j++) for (let i = Math.max(0, Math.floor(Math.min(...xs) - x0)); i < Math.min(W, Math.max(...xs) - x0); i++) if (inside(b.poly, x0 + i + 0.5, z0 + j + 0.5)) put(j * W + i, paint, 0.8);
  }
  return { data: out, w: W, h: H, at: (x, z) => { const k = (Math.floor(z - z0) * W + Math.floor(x - x0)) * 4; return [0, 1, 2].map((i) => (out[k + i] / 255) ** 2); } };
}

export class Bounce {
  // heights: the map of how high everything is, see light.js.
  constructor(city, renderer, heights) {
    const W = WORLD.maxX - WORLD.minX; const H = WORLD.maxZ - WORLD.minZ; const grid = () => new THREE.WebGL3DRenderTarget(W / GRID, H / GRID, SLICES, { format: THREE.RGBAFormat, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false });
    this.r = renderer; this.now = grid(); this.next = grid(); this.shown = grid(); // the last round, the one being worked out, and what materials look at
    this.rays = WAYS.map((_, k) => rays(k)); this.at = 0; this.left = 0; this.cold = SLICES * FULL; this.hurry = false; this.faded = SLICES * TURNS; const { data, w, h } = paintMap(city);
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; precision highp int; varying vec2 vUv; ${TRACE}`,
      uniforms: { uH: { value: heights }, uS: { value: null }, uPaint: { value: dataTexture(data, w, h, THREE.LinearFilter) }, uWas: { value: null }, uTown: { value: new THREE.Vector4(WORLD.minX, WORLD.minZ, 1 / W, 1 / H) }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uRay: { value: this.rays[0] }, uHigh: { value: 0 }, uNext: { value: 0 } } });
    this.blend = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform highp sampler3D uFrom; uniform int uSlice; void main() { gl_FragColor = texelFetch(uFrom, ivec3(ivec2(gl_FragCoord.xy), uSlice), 0); }', uniforms: { uFrom: { value: null }, uSlice: { value: 0 } } });
    this.quad = new FullScreenQuad(this.m);
  }
  get texture() { return this.shown.texture; }
  // The sun stands somewhere else. shade: the map of the shadow it casts now. jump: it was not there a moment ago, so what is half done is of no use, and the next round goes faster.
  turn(sun, shade, jump = false) { this.m.uniforms.uSun.value.copy(sun).normalize(); this.m.uniforms.uS.value = shade; this.left = FULL + 1; if (jump) { this.at = 0; this.hurry = true; if (this.cold) this.cold = SLICES * FULL; } }
  put(m, to, slice) { const { r } = this; const was = r.getRenderTarget(); const auto = r.autoClear; r.autoClear = false; this.quad.material = m; r.setRenderTarget(to, slice); this.quad.render(r); r.setRenderTarget(was); r.autoClear = auto; }
  // The next n parts of a slice.
  draw(n) {
    const u = this.m.uniforms; const slice = Math.floor(this.at / PARTS); const part = this.at % PARTS; const layer = slice % LAYERS; const way = Math.floor(slice / LAYERS); const to = this.next; const row = (k) => Math.floor((k * to.height) / PARTS);
    u.uWas.value = this.now.texture; u.uHigh.value = HIGH[layer]; u.uRay.value = this.rays[way]; u.uNext.value = WAYS[way][1] > 0 ? HIGH[layer + 1] ?? 1e3 : 0;
    to.scissorTest = true; to.scissor.set(0, row(part), to.width, row(part + n) - row(part)); this.put(this.m, to, slice); this.at += n;
    if (this.at === SLICES * PARTS) { this.at = 0; this.left = Math.max(0, this.left - 1); [this.now, this.next] = [this.next, this.now]; this.faded = 0; if (this.hurry) { this.hurry = false; this.fade(SLICES, true); } }
  }
  // What is shown goes over into the last round bit by bit, n slices at a time, and gets there when the next one is ready: a wall that comes into the sun would light up the one opposite with a jerk. at once: for what jumps anyway.
  fade(n, atOnce = false) {
    const u = this.blend.uniforms; u.uFrom.value = this.now.texture;
    for (; n > 0 && this.faded < SLICES * TURNS; n--) { u.uSlice.value = this.faded % SLICES; this.blend.blendAlpha = atOnce ? 1 : 1 / (TURNS - Math.floor(this.faded / SLICES)); this.put(this.blend, this.shown, u.uSlice.value); this.faded++; } if (atOnce) this.faded = SLICES * TURNS;
  }
  // A little, every frame.
  step() { if (this.cold) return; this.fade(FADE); if (this.left) this.draw(this.hurry ? PARTS : 1); }
  // At the start all of it has to be there. The loading screen does n slices at a time until nothing is cold any more, or a slow card would be busy for seconds on end.
  warm(n = this.cold) { for (; n > 0 && this.cold; n--) { this.hurry = this.cold === 1; this.draw(PARTS); this.cold--; } }
}
