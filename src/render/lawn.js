// Grass round the camera. Mown lawns are drawn blade by blade, on every half metre in view as many as its distance asks for. Where no mower comes, along
// edges and round trees, there are longer tufts, and here and there a patch of clover: pictures on small cards. Chance goes with the place, so all of it
// stays where it is while the camera moves on.
import * as THREE from 'three';
import { CORNER_LIGHT } from './cornerlight.js';
import { rural } from './gardens.js';
import { LEAF } from './leaves.js';
import { NOISE, U } from './materials.js';
import { KIND, kindUniforms } from './paving.js';
import { clamp } from '../core/util.js';
import { GROUND } from '../world/districts.js';
import { CURB, S, WORLD } from '../world/surface.js';
import { inside, toSegment } from '../world/shape.js';

const CELL = 0.5; const EACH = 8; // metres between tufts, cards per tuft
const BUNCH = 50; const MOST = 4; const ROOM = 4000; // blades that are drawn at a time, bunches on half a metre close by, and bunches in all

// Where grass grows, on the half metres of the claims: 255 is lawn, less is rougher, and below half there is none. Next to an edge it is the distance to
// it, so that the values blended in between give a straight line at any angle.
// And how thick it stands, per metre: next to a pavement on which nothing may grow, the blades get fewer and fewer.
const rim = (d) => clamp(0.5 + d / 0.8, 0, 1);
function grassMaps(city, claims) {
  const { w, h, v } = claims; const { W, H, raster, plot, front, kerb, wet } = city; const out = new Uint8Array(w * h); const thin = new Uint8Array(W * H).fill(255);
  // Metres behind the line where the grass of a block starts.
  const start = [0, ...city.blocks.map((b) => GROUND[b.kind]?.find((g) => g[1] === S.GRASS)?.[0] ?? 0)]; const within = (x, z, id) => rim(front.at(x, z) - start[id] - 0.1);
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const o = j * W + i; const own = raster[o] === S.GRASS; const mx = WORLD.minX + i + 0.5; const mz = WORLD.minZ + j + 0.5;
    // Along the open country what counts as pavement is drawn as grass up to the kerb. It is mown like a lawn.
    if (raster[o] === S.WALK && rural(city, mx, mz)) { for (let k = 0; k < 4; k++) out[(j * 2 + (k >> 1)) * w + i * 2 + (k & 1)] = 255 * rim(kerb.at(mx - 0.25 + (k & 1) / 2, mz - 0.25 + (k >> 1) / 2) - 0.3); continue; }
    const n = (raster[o - 1] === S.GRASS) + (raster[o + 1] === S.GRASS) + (raster[o - W] === S.GRASS) + (raster[o + W] === S.GRASS); if (!own && (!n || (raster[o] !== S.WALK && raster[o] !== S.PLAZA))) continue;
    const id = own ? plot[o] : Math.max(...[o - 1, o + 1, o - W, o + W].map((q) => (raster[q] === S.GRASS ? plot[q] : 0))); // the block this grass belongs to, if any
    let mown = 1; if (own && !id) {
      const d = front.v[j * front.w + i]; mown -= 0.3 * clamp((d - 3) / 5, 0, 1); const bare = d < 3.5 && !rural(city, mx, mz); if (bare) thin[o] = 255 * clamp((d - 0.9) / 2.6, 0, 1); // short along the road, rough behind it
      if (bare && n < 4 && [o - 1, o + 1, o - W, o + W].some((q) => raster[q] === S.WALK)) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (raster[o + b * W + a] !== S.GRASS) thin[o + b * W + a] = 0;
    }
    for (let k = 0; k < 4; k++) { const a = i * 2 + (k & 1); const b = j * 2 + (k >> 1); if (v[b * w + a] > 1) continue; let share = 1; if (n < 4) { const x = WORLD.minX + (a + 0.5) / 2; const z = WORLD.minZ + (b + 0.5) / 2; if (id) { share = within(x, z, id); if (!own && share === 1) continue; } else if (raster[o] === S.PLAZA) continue; share = Math.min(share, rim(-0.8 - wet.at(x, z))); } out[b * w + a] = 255 * mown * share; }
  }
  // Paths and round pavements are known to a metre only. Grass grows right up to them.
  const slot = (e, m) => Math.floor((e - m) * 2); const around = (P, R, put) => { const [x0, z0, x1, z1] = [0, 1].map((k) => Math.min(...P.map((p) => p[k])) - R).concat([0, 1].map((k) => Math.max(...P.map((p) => p[k])) + R)); for (let b = slot(z0, WORLD.minZ); b <= slot(z1, WORLD.minZ); b++) for (let a = slot(x0, WORLD.minX); a <= slot(x1, WORLD.minX); a++) put(b * w + a, WORLD.minX + (a + 0.5) / 2, WORLD.minZ + (b + 0.5) / 2, (b >> 1) * W + (a >> 1)); };
  const off = (x, z, p, q) => toSegment(x, z, ...p, ...q).d; const pieces = city.paths.flatMap((q) => q.pts.slice(1).map((p, i) => [q.pts[i], p, q.w / 2]));
  for (const [p, q, half] of pieces) around([p, q], half + 1.3, (k, x, z, o) => { if (raster[o] === S.PLAZA && v[k] < 2 && off(x, z, p, q) < half + 1.3) out[k] = Math.max(out[k], 255 * within(x, z, plot[o])); });
  for (const [p, q, half] of pieces) around([p, q], half + 0.6, (k, x, z) => { out[k] = Math.min(out[k], 255 * rim(off(x, z, p, q) - half - 0.1)); });
  for (const { kind, poly } of city.yards) if (kind === 'plaza') around(poly, 0.6, (k, x, z) => { if (out[k]) out[k] = Math.min(out[k], 255 * rim(Math.min(...poly.map((p, i) => off(x, z, p, poly[(i + 1) % poly.length]))) * (inside(poly, x, z) ? -1 : 1) - 0.05)); });
  for (const t of city.trees) around([[t.x, t.z]], 0.5, (k) => { if (out[k] > 130) out[k] = 130; });
  return [gridTexture(out, w, h), gridTexture(thin, W, H)];
}

// Numbers between 0 and 1 on a grid over the whole city, blended in between.
function gridTexture(data, w, h) { const t = new THREE.DataTexture(data, w, h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }

const FIELD = `uniform sampler2D uGrass, uThin, uStain; uniform vec4 uField; uniform vec3 uLo, uHi, uSun; uniform float uTime, uRain; varying vec3 vGlow, vHaze; ${NOISE} ${CORNER_LIGHT}
  struct DirectionalLight { vec3 direction; vec3 color; }; uniform DirectionalLight directionalLights[1];
  vec4 chance(ivec4 at) { uvec4 v = uvec4(at) * 1664525u + 1013904223u; v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; v ^= v >> 16u; v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z; return vec4(v >> 8u) / 16777216.; }
  // some: a number that is different for every plant.
  float lushAt(vec2 p, float some) { vec2 at = (p - uField.xy) * uField.zw; return some < textureLod(uThin, at, 0.).r ? textureLod(uGrass, at, 0.).r : 0.; }
  float heightAt(vec2 p) { return vnoise(p * .8) * .6 + vnoise(p * .23 + 9.) * .4; }
  vec3 gustAt(vec2 p) { return vec3(.86, 0., .51) * sin(dot(p, vec2(.9, .5)) + uTime * 2.1 + 1.7 * sin(uTime * .37 + p.x * .13)) * mix(.05, .16, uRain); }
  // The colour of the ground below, as groundshader.js works it out. own: what sets this blade apart from others, half is average.
  vec3 groundAt(vec2 p, float own) { vec4 a = textureLod(uStain, p / 71., 1.), b = textureLod(uStain, p / 17.3 + .31, 1.); vec3 c = mix(uLo, uHi, own) * (.74 + .5 * (a.x * .55 + b.y * .45)); return mix(c, c * vec3(1.5, 1.25, .7), smoothstep(.48, .7, b.x) * .5) * (.63 + .41 * a.z); }
  // Grass is lit from above like the ground it stands on, and lets some light through when the sun is behind it.
  void light(vec3 at, vec3 n, vec3 tint, float tip) {
    vec3 away = at - cameraPosition; vec4 air = airAt(away); vec2 p = at.xz; float sky, through = pow(max(dot(normalize(away), uSun), 0.), 4.) * .5 * tip;
    vGlow = (directionalLights[0].color * ((max(dot(n, uSun), 0.) + through) * RECIPROCAL_PI * sunAt(vec3(p.x, .22, p.y), n)) + softAt(at, vec3(0., 1., 0.), 1., sky)) * (tint + .02 + tip * uRain * .02) * air.a; vHaze = air.rgb;
  }`;

// One blade: a triangle. position: the corner and the number of the blade; iCell: corner of the half metre, blades it shows, number of the first one.
const BLADES = `attribute vec4 iCell; ${FIELD}
  void grown(out vec3 at, out vec3 normalAt) {
    at = vec3(0., -900., 0.); normalAt = vec3(0., 1., 0.); float k = position.y + iCell.w, grow = clamp((iCell.z - k) / (iCell.z * .25 + 1.), 0., 1.); if (grow <= 0.) return;
    vec4 r = chance(ivec4(ivec2(round(iCell.xy / ${CELL})) + 4096, int(k), 5)); vec2 p = iCell.xy + r.xy * ${CELL.toFixed(2)}; float lush = lushAt(p, fract(r.w * 7.)); if (lush < .5) return; float wild = smoothstep(.95, .6, lush), tall = heightAt(p), a = r.z * 6.283, own = fract(r.w * 17.), tip = step(1.5, position.x);
    vec3 foot = vec3(p.x, ${CURB.toFixed(2)}, p.y), away = foot - cameraPosition, bend = vec3(sin(a), 0., cos(a)); float far = length(away), crisp = 1. - smoothstep(4., 13., far), high = grow * mix(.03 + .05 * tall, .07 + .1 * tall, wild) * (.5 + .9 * own); vec3 up = normalize(vec3(0., 1., 0.) + bend * (.2 + .9 * r.w) + gustAt(p));
    at = foot + (tip > .5 ? up * high : normalize(cross(up, away)) * (position.x * 2. - 1.) * (.0035 + .0035 * fract(r.z * 23.)) * (1. + .14 * far));
    light(at, normalize(vec3(0., 1., 0.) + bend * .35 * crisp), groundAt(p, .47 + (r.w - .5) * mix(.1, .4, crisp)) * mix(1., mix(.6, 1.5, tip), .35 + .65 * crisp) * (fract(r.w * 41.) > .94 ? vec3(1.25, 1.08, .8) : vec3(1.)), tip);
  }`;

const CARDS = (side, reach) => `${FIELD} uniform vec2 uAhead; varying vec2 vLeaf, vCard; varying float vLayer;
  void grown(out vec3 at, out vec3 normalAt) {
    at = vec3(0., -900., 0.); normalAt = vec3(0., 1., 0.); float card = floor(position.y); vec2 cell = floor((cameraPosition.xz + uAhead) / ${CELL}) + vec2(gl_InstanceID % ${side}, gl_InstanceID / ${side}) - ${side / 2}.; vec4 r = chance(ivec4(ivec2(cell) + 4096, int(card), 9));
    vec2 p = (cell + r.xy) * ${CELL.toFixed(2)}; vec3 foot = vec3(p.x, ${CURB.toFixed(2)}, p.y), away = foot - cameraPosition; float far = length(away), room = 1. - smoothstep(${(reach * 0.3).toFixed(1)}, ${reach.toFixed(1)}, far), grow = clamp((room - (card + r.z) / ${EACH}.) * 6., 0., 1.); if (grow <= 0.) return;
    float lush = lushAt(p, fract(r.z * 7.)), wild = smoothstep(.95, .6, lush), tall = heightAt(p), clover = step(card, 2.) * step(.36 + .5 * r.w, smoothstep(.42, .72, vnoise(p * .061 + 31.)) * (.45 * vnoise(p * .43 + p.yx * vec2(.17, -.17)) + .33 * vnoise(p.yx * 1.13 + p * .3) + .22 * vnoise(p * 3.1))) * (1. - wild); if (lush < .5 || (clover < .5 && wild < .3)) return;
    vec3 E = away / far, eye = normalize(vec3(-E.x, 0., -E.z)); float a = r.w * 6.283, c, e; vec3 n = vec3(sin(a), 0., cos(a)); c = dot(n, eye); e = 1. - abs(c); n = normalize(n - eye * c + eye * (c < 0. ? -1. : 1.) * max(abs(c), .3 + .2 * e)); vec3 s = vec3(n.z, 0., -n.x); vec2 h = vec2(mod(position.x, 2.) * 2. - 1., step(1.5, position.x));
    // With a lean away from the eye, which shows more of a blade to somebody who looks down on it.
    float high = grow * (.14 + .2 * tall) * (.5 + .5 * wild) * (.7 + .6 * r.z), wide = (.14 + .09 * r.x) * (1. + .05 * far); vec3 up = normalize(vec3(0., 1., 0.) - eye * .35 + vec3(r.x - .5, 0., r.y - .5) * 1.2 + gustAt(p));
    at = foot + s * h.x * wide + up * h.y * high; if (clover > .5) at = foot + vec3(h.x, .12 + .2 * r.z + .15 * h.x * (r.x - .5), h.y * 2. - 1.) * (.12 + .06 * r.x) * grow; vCard = clover > .5 ? vec2(0., 1.) : h; vLeaf = vec2(clover > .5 ? h.x * .5 + .5 : h.x * (r.w < .5 ? .21 : -.21) + .5 + (r.y - .5) * .5, h.y); vLayer = clover > .5 ? ${LEAF.clover}. : r.w > .8 ? ${LEAF.meadow}. : ${LEAF.lawn}.;
    light(at, normalize(vec3(0., 1., 0.) + n * .25), groundAt(p, .36 + .22 * r.z) * (clover > .5 ? vec3(.8, .89, .74) : vec3(mix(.66, 1.28, h.y))), clover > .5 ? 0. : h.y);
  }`;
const CARD_LOOK = (size) => `vec2 dx = dFdx(vLeaf) * ${size}., dy = dFdy(vLeaf) * ${size}.; vec4 leaf = texture(uLeaf, vec3(vLeaf, floor(vLayer + .5)), -.5); float lod = max(0., .25 * log2(max(dot(dx, dx) * dot(dy, dy), 1e-8))), a = leaf.a * (1. + lod * .3) * (1. - .7 * smoothstep(.55, 1., abs(vCard.x))) * mix(.45, 1., smoothstep(0., .4, vCard.y)); a = clamp((a - .45) / max(fwidth(a) * .75, .02) + .5, 0., 1.); if (a < .15) discard; diffuseColor.a = a;`;

// foliage: the painted pictures; sun: a vector that somebody keeps pointing at the sun; stain: the picture the ground takes its patches from.
export function lawn(city, claims, foliage, sun, stain, q) {
  const reach = 16 * Math.min(1, q.detail * 1.1); const side = Math.ceil((reach * 1.75) / CELL / 2) * 2; const [map, thin] = grassMaps(city, claims); const kinds = kindUniforms(); const plain = new THREE.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1); plain.needsUpdate = true;
  const uniforms = { uGrass: { value: map }, uThin: { value: thin }, uStain: { value: stain ?? plain }, uField: { value: new THREE.Vector4(WORLD.minX, WORLD.minZ, 1 / city.W, 1 / city.H) }, uLo: { value: kinds.uLo.value[KIND.grass] }, uHi: { value: kinds.uHi.value[KIND.grass] }, uSun: { value: sun }, uAhead: { value: new THREE.Vector2() }, uTime: U.time, uRain: U.rain, uLeaf: { value: foliage.leaf } };
  const mesh = (g, vertex, head, look, glow, extra) => {
    const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, fog: false, ...extra }); m.customProgramCacheKey = () => vertex; m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace('void main() {', `${vertex}\nvoid main() {`).replace('#include <beginnormal_vertex>', 'vec3 grownAt, objectNormal; grown(grownAt, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = grownAt;');
      s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vGlow, vHaze; ${head}\nvoid main() {`).replace('#include <color_fragment>', look).replace(/#include <normal_fragment_begin>[^]*#include <lights_fragment_end>/, `reflectedLight.directDiffuse = ${glow} + vHaze;`);
    };
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = -0.4; o.layers.set(1); return o;
  };
  const p = new Float32Array(EACH * 12); const index = []; for (let k = 0; k < EACH; k++) { for (let i = 0; i < 4; i++) p.set([i, k + 0.1, 0], (k * 4 + i) * 3); index.push(k * 4, k * 4 + 1, k * 4 + 3, k * 4, k * 4 + 3, k * 4 + 2); }
  const tufts = new THREE.InstancedBufferGeometry(); tufts.setAttribute('position', new THREE.BufferAttribute(p, 3)); tufts.setIndex(index); tufts.instanceCount = side * side;
  const bunch = new THREE.InstancedBufferGeometry(); bunch.setAttribute('position', new THREE.BufferAttribute(Float32Array.from({ length: BUNCH * 9 }, (_, i) => (i % 3 === 0 ? (i / 3) % 3 : i % 3 === 1 ? Math.floor(i / 9) : 0)), 3)); const cells = new THREE.InstancedBufferAttribute(new Float32Array(ROOM * 4), 4).setUsage(THREE.DynamicDrawUsage); bunch.setAttribute('iCell', cells);
  const cards = mesh(tufts, CARDS(side, reach), 'uniform highp sampler2DArray uLeaf; varying vec2 vLeaf, vCard; varying float vLayer;', CARD_LOOK(foliage.leaf.image.width), `vGlow * mix(vec3(.35 + 1.1 * leaf.r) * (1. + (leaf.g - .5) * vec3(.9, .2, -.4)), vLayer > ${LEAF.clover}. - .5 ? vec3(3.2, 3., 2.8) : vec3(2.2, 1.5, 1.4) * leaf.r, smoothstep(.62, .85, leaf.b) * (1. - smoothstep(2.5, 4.5, lod)))`, { alphaToCoverage: q.samples > 0 }); const blades = mesh(bunch, BLADES, '', '', 'vGlow');
  // three.js calls update() once per picture, before it looks at the grass itself.
  const field = new THREE.Object3D(); field.isLOD = field.autoUpdate = true; field.add(cards, blades); const to = new THREE.Vector3(); const { width, height, data } = map.image; const list = cells.array;
  field.update = (camera) => {
    if (!camera.layers.isEnabled(1)) return; const [x, y, z] = [camera.matrixWorld.elements[12], camera.matrixWorld.elements[13], camera.matrixWorld.elements[14]]; camera.getWorldDirection(to).setY(0).normalize(); uniforms.uAhead.value.set(to.x, to.z).multiplyScalar(reach * 0.72); let n = 0;
    // The half metres in view that have grass on them, with fewer blades the farther off they are. (Math.hypot would leave garbage behind for every one.)
    if (y < reach * 0.8) {
      const cone = 1 / Math.hypot(1, 1 / camera.projectionMatrix.elements[0]); const R = Math.ceil(reach / CELL); const a0 = Math.floor(x / CELL); const b0 = Math.floor(z / CELL);
      for (let b = b0 - R; b <= b0 + R; b++) for (let a = a0 - R; a <= a0 + R; a++) {
        const i = a - WORLD.minX / CELL; const j = b - WORLD.minZ / CELL; if (i < 0 || j < 0 || i >= width || j >= height || !data[j * width + i]) continue; const dx = (a + 0.5) * CELL - x; const dz = (b + 0.5) * CELL - z; const flat = Math.sqrt(dx * dx + dz * dz); if (flat > 3 && dx * to.x + dz * to.z < flat * cone - 0.7) continue;
        const d = Math.sqrt(flat * flat + y * y); const shown = BUNCH * MOST * Math.min(1, 3.6 / d) ** 1.25 * Math.min(1, (reach - d) / (reach * 0.38)); for (let k = 0; k < shown && n < ROOM; k += BUNCH) { const at = n++ * 4; list[at] = a * CELL; list[at + 1] = b * CELL; list[at + 2] = shown; list[at + 3] = k; }
      }
    }
    cards.visible = blades.visible = n > 0; bunch.instanceCount = n; if (n) { cells.clearUpdateRanges(); cells.addUpdateRange(0, n * 4); cells.needsUpdate = true; }
  };
  return field;
}
