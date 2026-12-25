// Light that moves: headlamps, sirens, trams, explosions. Every frame it is painted over the light of the shop windows, on one map of the
// whole town, so it falls on streets, walls and people alike. A texel is a metre wide, which is enough: nothing here has a sharp edge.
import * as THREE from 'three';
import { WORLD } from '../world/surface.js';

const MOST = 400; const REACH = 150; // how many at once, and how far from the camera they matter
// The shapes. A pool is round, a beam is what two headlamps throw forward, a rim is what falls out of the windows of something long, a spot has an edge.
export const POOL = 0; export const BEAM = 1; export const RIM = 2; export const SPOT = 3;
const W = WORLD.maxX - WORLD.minX; const H = WORLD.maxZ - WORLD.minZ;
const VERTEX = /* glsl */`
  attribute vec4 at, how; attribute vec3 tint; varying vec2 q; varying vec4 vHow; varying vec3 vTint;
  void main() {
    vHow = how; vTint = tint; q = position.xy * (how.z == ${BEAM}. ? vec2(how.x, how.y * .5) : how.z == ${RIM}. ? how.xy + 6. : how.xx); if (how.z == ${BEAM}.) q.y += how.y * .5;
    vec2 p = at.xy + vec2(q.y * at.z + q.x * at.w, q.y * at.w - q.x * at.z); gl_Position = vec4((p - vec2(${WORLD.minX}., ${WORLD.minZ}.)) / vec2(${W}., ${H}.) * 2. - 1., 0., 1.);
  }`;
// a: how high above sea level the light is, counted by how bright it is, so that a car on a bridge lights the bridge and not the water.
const FRAGMENT = /* glsl */`
  varying vec2 q; varying vec4 vHow; varying vec3 vTint;
  void main() {
    float f;
    if (vHow.z == ${BEAM}.) { vec2 a = vec2(q.x - .62, q.x + .62) / (q.y + .4); f = dot(exp(-a * a * 8.), vec2(.55)) * q.y / (q.y + 1.5) / (1. + q.y * q.y / 95.) * smoothstep(vHow.y, vHow.y * .55, q.y); }
    else if (vHow.z == ${RIM}.) { vec2 d = abs(q) - vHow.xy; f = d.x < 0. && d.y < 0. ? .2 : exp(-.75 * length(max(d, 0.))) * smoothstep(6., 3., max(d.x, d.y)); }
    else { float r = length(q) / vHow.x; f = vHow.z == ${SPOT}. ? smoothstep(1., .7, r) : max(1. - r * r, 0.) / (1. + r * r * 7.); }
    vec3 c = vTint * f; gl_FragColor = vec4(c, vHow.w * dot(c, vec3(.3333)));
  }`;

export class Shine {
  // still: the light that stays where it is.
  constructor(renderer, still) {
    this.r = renderer; this.n = 0; this.was = null; this.camera = new THREE.Camera(); this.scene = new THREE.Scene();
    this.map = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: false, depthBuffer: false }); this.map.scissorTest = true;
    const flat = { depthTest: false, depthWrite: false, toneMapped: false }; const sheet = new THREE.PlaneGeometry(2, 2);
    const under = new THREE.Mesh(sheet, new THREE.ShaderMaterial({ ...flat, uniforms: { still: { value: still } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D still; varying vec2 u; void main() { gl_FragColor = vec4(texture2D(still, u).rgb, 0.); }' }));
    const g = this.g = new THREE.InstancedBufferGeometry(); g.index = sheet.index; g.setAttribute('position', sheet.attributes.position); this.parts = { at: 4, how: 4, tint: 3 };
    for (const [k, size] of Object.entries(this.parts)) { this[k] = new Float32Array(MOST * size); g.setAttribute(k, new THREE.InstancedBufferAttribute(this[k], size).setUsage(THREE.DynamicDrawUsage)); }
    const over = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...flat, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    over.renderOrder = 1; for (const m of [under, over]) { m.frustumCulled = false; this.scene.add(m); }
  }
  // (sin, cos) is where it points. wide and long are in metres, the first from the middle; y is how high the ground is there.
  add(shape, x, z, sin, cos, wide, long, y, r, g, b) {
    const i = this.n; if (i >= MOST || (r + g + b) < 0.01) return; this.n++;
    this.at.set([x, z, sin, cos], i * 4); this.how.set([wide, long, shape, y], i * 4); this.tint.set([r, g, b], i * 3);
  }
  // Only the surroundings of the camera are painted, and whatever was painted last time.
  paint(x, z) {
    for (const [k, size] of Object.entries(this.parts)) { const a = this.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, this.n * size); a.needsUpdate = true; } this.g.instanceCount = this.n; this.n = 0;
    const now = [Math.max(0, Math.floor(x - WORLD.minX - REACH)), Math.max(0, Math.floor(z - WORLD.minZ - REACH)), Math.min(W, Math.ceil(x - WORLD.minX + REACH)), Math.min(H, Math.ceil(z - WORLD.minZ + REACH))]; const old = this.was ?? [0, 0, W, H]; this.was = now;
    const x0 = Math.min(now[0], old[0]); const z0 = Math.min(now[1], old[1]); this.map.scissor.set(x0, z0, Math.max(1, Math.max(now[2], old[2]) - x0), Math.max(1, Math.max(now[3], old[3]) - z0));
    const { r } = this; const target = r.getRenderTarget(); const auto = r.autoClear; r.autoClear = false; r.setRenderTarget(this.map); r.render(this.scene, this.camera); r.setRenderTarget(target); r.autoClear = auto;
  }
}
