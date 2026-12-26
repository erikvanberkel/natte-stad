// What street furniture is made of: painted and cast iron, zinc, wood, cloth, wicker, stone, prints, lamps and glass.
// Every surface has a small picture that repeats: red and green are its slope, blue is how light it is, alpha marks chips, stains and gaps.
import * as THREE from 'three';
import { U } from './materials.js';
import { makeRng } from '../core/util.js';
import { spend } from './thrift.js';

// Kinds of surface. STRIPES, PRINT and what follows borrow the picture of another one; INK is a print that takes the colour of the corner, on black; GILT is gold leaf and signwriter's paint, which do not rust; PANE is glass seen from afar, a mere veil.
// OWN: coloured per thing, SHIFT: the print differs per thing, LIFT: lies on something, as prints do.
export const K = { PAINT: 0, CAST: 1, ZINC: 2, WOOD: 3, CLOTH: 4, WICKER: 5, STONE: 6, PLASTIC: 7, BOARDS: 8, RUST: 9, ROPE: 10, STRIPES: 11, PRINT: 12, LENS: 13, LEAF: 14, SIGN: 15, INK: 16, TILES: 17, GILT: 18, PANE: 19, OWN: 32, SHIFT: 64, LIFT: 128 };
const LAYER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 4, 0, 0, 0, 0, 0, 11, 0, 7];
export const LAY = 0.11; // what counts as once round a rope, whatever its thickness
const SPAN = [[0.5, 0.5], [0.3, 0.3], [0.35, 0.35], [1.6, 0.28], [0.2, 0.2], [0.16, 0.16], [0.8, 0.8], [0.25, 0.25], [2.4, 0.96], [0.5, 0.5], [0.12, LAY], [1.2, 1.2]]; // metres that a picture covers, along and across

const SIZE = 256; const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Smooth noise on nx by ny cells that repeats: first along every row of cells, then from row to row.
function noise(nx, ny, seed) {
  const rng = makeRng(seed); const g = new Float32Array(nx * ny); for (let i = 0; i < g.length; i++) g[i] = rng.next(); const rows = new Float32Array(ny * SIZE); const out = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < SIZE; i++) { const x = (i / SIZE) * nx; const a = Math.floor(x); const b = (a + 1) % nx; const f = step(0, 1, x - a); for (let r = 0; r < ny; r++) { const u = g[r * nx + a]; rows[r * SIZE + i] = u + (g[r * nx + b] - u) * f; } }
  for (let j = 0; j < SIZE; j++) { const y = (j / SIZE) * ny; const a = Math.floor(y); const p = a * SIZE; const q = ((a + 1) % ny) * SIZE; const f = step(0, 1, y - a); const o = j * SIZE; for (let i = 0; i < SIZE; i++) { const u = rows[p + i]; out[o + i] = u + (rows[q + i] - u) * f; } }
  return out;
}
const layers = (nx, ny, seed) => { const [a, b, c] = [0, 1, 2].map((k) => noise(nx << k, ny << k, seed + k)); for (let i = 0; i < a.length; i++) a[i] = (a[i] * 4 + b[i] * 2 + c[i]) / 7; return a; };

// Each puts down height in metres, lightness (half is average) and marks for the point i, at u, v from 0 to 1.
const DOT = new Float32Array(3); const put = (height, light, marks) => { DOT[0] = height; DOT[1] = light; DOT[2] = marks; };
const PICTURES = [
  () => { const a = noise(70, 70, 1); const b = layers(5, 5, 2); const c = layers(18, 18, 5); return (i) => put(a[i] * 0.00016, 0.5 + (b[i] - 0.5) * 0.12, step(0.66, 0.72, c[i])); },
  () => { const a = layers(28, 28, 11); const b = layers(7, 7, 14); const c = layers(12, 12, 17); return (i) => put(a[i] * 0.0011, 0.5 + (b[i] - 0.5) * 0.3, step(0.56, 0.72, c[i])); },
  () => { // zinc sets in flakes, hardly to be seen once the weather has dulled it, and rain draws faint streaks down it
    const n = 24; const rng = makeRng(21); const P = Array.from({ length: n * n }, () => [rng.next(), rng.next(), rng.next()]); const b = layers(4, 9, 22); const c = noise(34, 2, 25);
    return (i, u, v) => { const x = u * n; const y = v * n; const X = Math.floor(x); const Y = Math.floor(y); let best = 9; let id = 0; for (let k = 0; k < 9; k++) { const gx = X + (k % 3) - 1; const gy = Y + Math.floor(k / 3) - 1; const p = P[((gy + n) % n) * n + ((gx + n) % n)]; const d = (gx + p[0] - x) ** 2 + (gy + p[1] - y) ** 2; if (d < best) { best = d; id = p[2]; } } put(id * 0.00002, 0.5 + (id - 0.5) * 0.08 + (b[i] - 0.5) * 0.05 + (c[i] - 0.5) * 0.09, 0); };
  },
  () => { const a = noise(3, 90, 31); const b = noise(7, 190, 32); const c = layers(3, 7, 33); const d = noise(5, 60, 36); return (i) => { const g = a[i] * 0.6 + b[i] * 0.4; put(g * 0.0011, 0.5 + (g - 0.5) * 0.62 + (c[i] - 0.5) * 0.34, step(0.86, 0.95, d[i])); }; },
  () => { const a = layers(3, 3, 41); const n = 40 * Math.PI; return (i, u, v) => { const w = Math.sin(u * n * 2) * Math.sin(v * n * 2); put(w * 0.0002, 0.5 + w * 0.05 + (a[i] - 0.5) * 0.08, step(0.62, 0.85, a[i])); }; },
  () => { // strands over and under each other
    const n = 12; const a = noise(40, 40, 51); return (i, u, v) => { const x = u * n; const y = v * n; const across = (Math.floor(x) + Math.floor(y)) % 2 === 0; const p = across ? y % 1 : x % 1; const q = across ? x % 1 : y % 1; const r = Math.sqrt(Math.max(0, 1 - (p * 2 - 1) ** 2)); const h = r * (0.55 + 0.45 * Math.sin(q * Math.PI)); put(h * 0.0035, 0.18 + h * 0.46 + (a[i] - 0.5) * 0.12, 1 - step(0.1, 0.42, h)); };
  },
  () => { const a = layers(40, 40, 61); const b = layers(5, 5, 64); return (i) => put(a[i] * 0.0012, 0.5 + (a[i] - 0.5) * 0.24 + (b[i] - 0.5) * 0.18, step(0.62, 0.8, b[i])); },
  () => { const a = noise(90, 90, 71); const b = layers(6, 6, 72); return (i) => put(a[i] * 0.0003, 0.5 + (b[i] - 0.5) * 0.18, step(0.66, 0.8, b[i])); },
  () => { // planks, each with its own shade
    const n = 8; const rng = makeRng(81); const tone = Array.from({ length: n }, () => rng.next()); const a = noise(4, 120, 82); const b = layers(5, 10, 83); return (i, u, v) => { const y = v * n; const k = Math.floor(y); const e = Math.min(y % 1, 1 - (y % 1)) * 0.12; const j = step(0.001, 0.007, e); put(j * 0.006 + a[i] * 0.0008, (0.5 + (tone[k] - 0.5) * 0.24 + (a[i] - 0.5) * 0.3 + (b[i] - 0.5) * 0.2) * (0.35 + 0.65 * j), 1 - j); };
  },
  () => { const a = layers(9, 9, 91); const b = layers(34, 34, 94); return (i) => put(b[i] * 0.0014, 0.5 + (a[i] - 0.5) * 0.7 + (b[i] - 0.5) * 0.4, step(0.45, 0.65, a[i])); },
  () => { const a = noise(70, 24, 121); return (i, u, v) => { const h = Math.abs(Math.sin((u + v) * 3 * Math.PI)) ** 0.7; put(h * 0.006 + a[i] * 0.0006, 0.2 + h * 0.3 + (a[i] - 0.5) * 0.24, 1 - step(0.1, 0.5, h)); }; }, // three strands laid round each other
  () => { // paving tiles of 30 by 30, every other row half a tile along
    const n = 4; const rng = makeRng(131); const tone = Array.from({ length: n * n }, () => rng.next()); const a = layers(44, 44, 132); const b = layers(5, 5, 135); return (i, u, v) => {
      const y = v * n; const Y = Math.floor(y); const x = u * n + (Y % 2) * 0.5; const X = Math.floor(x) % n; const e = Math.min(x % 1, 1 - (x % 1), y % 1, 1 - (y % 1)) * 0.3; const j = step(0.0015, 0.007, e);
      put(j * 0.004 + a[i] * 0.0008, (0.5 + (tone[Y * n + X] - 0.5) * 0.2 + (a[i] - 0.5) * 0.2 + (b[i] - 0.5) * 0.16) * (0.42 + 0.58 * j), 1 - j); };
  },
];
function pictures() {
  const n = SIZE * SIZE; const data = new Uint8Array(n * 4 * (PICTURES.length + 1)); const H = new Float32Array(n);
  PICTURES.forEach((make, k) => {
    const f = make(); const o = k * n * 4; for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) { const e = j * SIZE + i; f(e, i / SIZE, j / SIZE); H[e] = DOT[0]; data[o + e * 4 + 2] = Math.max(0, Math.min(255, DOT[1] * 255)); data[o + e * 4 + 3] = DOT[2] * 255; }
    const [sx, sy] = [(SPAN[k][0] / SIZE), (SPAN[k][1] / SIZE)]; const byte = (d) => 128 + 127 * Math.max(-1, Math.min(1, d));
    for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) { const e = j * SIZE + i; data[o + e * 4] = byte((H[e] - H[j * SIZE + ((i + 1) % SIZE)]) / sx); data[o + e * 4 + 1] = byte((H[e] - H[((j + 1) % SIZE) * SIZE + i]) / sy); }
  });
  // Dirt: blotches, streaks that run down, splashes and specks.
  const G = [layers(4, 4, 101), layers(42, 3, 104), layers(13, 13, 107), noise(80, 80, 110)]; const o = PICTURES.length * n * 4; for (let e = 0; e < n; e++) for (let c = 0; c < 4; c++) data[o + e * 4 + c] = G[c][e] * 255;
  const t = spend(new THREE.DataArrayTexture(data, SIZE, SIZE, PICTURES.length + 1)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const DISSOLVE = 0.08; // the last part of its reach in which a thing dissolves
const LINEAR = 'vec3 linear(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }';
const VERTEX_HEAD = `attribute vec2 put; attribute vec4 tint, finish, look; attribute float reach; varying vec2 vPut, vDirt; varying vec3 vTint; varying float vShade, vFoot, vUpward; flat varying vec4 vFinish; flat varying float vState, vThere; ${LINEAR}`;
// look, per thing: where its print is moved to, its colour as one number, and the state of its lamps plus a random fraction. reach: how far off this version of a thing is to be seen; it dissolves over the last bit of that, so that nothing pops up or changes at a stroke.
const VERTEX_BODY = `
  float flags = floor(finish.x / 32. + .01), self = mod(flags, 2.); vec3 paint = vec3(floor(look.z / 65536.), mod(floor(look.z / 256.), 256.), mod(look.z, 256.)) / 255.;
  vTint = linear(tint.rgb) * mix(vec3(1.), linear(paint), self); vShade = tint.a; vFinish = vec4(mod(finish.x, 32.), finish.yzw); vState = floor(look.w); vPut = put + step(1.5, mod(flags, 4.)) * look.xy;
  vec3 out_ = normal; vThere = 1.;
  #ifdef USE_INSTANCING
    out_ = mat3(instanceMatrix) * out_; vThere = clamp((1. - distance(cameraPosition, instanceMatrix[3].xyz) / reach) * ${(1 / DISSOLVE).toFixed(1)}, 0., 1.);
  #endif
  vUpward = out_.y; vFoot = max(position.y, 0.); vDirt = (abs(normal.y) > .7 ? position.xz : vec2(position.x + position.z, position.y)) + fract(look.w) * 7.;`;
const HEAD = `uniform highp sampler2DArray uGrain; uniform sampler2D uPrints; uniform float uNight, uWet; varying vec2 vPut, vDirt; varying vec3 vTint; varying float vShade, vFoot, vUpward; flat varying vec4 vFinish; flat varying float vState, vThere;
  const vec2 SPAN[${SPAN.length}] = vec2[](${SPAN.map((s) => `vec2(${s[0].toFixed(2)}, ${s[1].toFixed(2)})`)}); const int LAYER[${LAYER.length}] = int[](${LAYER}); float gRough, gMetal, gThin, gRetro; vec2 gLean; vec3 gLit;`;
const LOOK = `
  int kind = int(vFinish.x + .5), layer = LAYER[kind]; vec4 t = texture(uGrain, vec3((kind > 11 && kind < 17 ? vDirt : vPut) / SPAN[layer], float(layer))), dirt = texture(uGrain, vec3(vDirt / 1.7, ${PICTURES.length}.)); vec3 c = vTint; gLean = (t.rg * 255. - 128.) / 127.; gMetal = vFinish.z / 255.; gRough = vFinish.y / 255.; gThin = gRetro = 0.; gLit = vec3(0.);
  float glow = vFinish.w, foot = exp(-vFoot * 5.), level = smoothstep(.75, 1., vUpward), soak = kind == 3 || kind == 4 || kind == 6 || kind == 8 || kind == 10 || kind == 11 || kind == 17 ? 1. : .25;
  if (kind == 11) c = mix(c, vec3(.74, .69, .58), clamp((abs(fract(vPut.x / .5) - .5) * .5 - .125) / max(fwidth(vPut.x), 1e-4) + .5, 0., 1.));
  if (kind == 12 || kind == 15) { vec4 p = texture(uPrints, vPut); c = c * (1. - p.a) + p.rgb; gRetro = kind == 15 ? 1.4 : 0.; gLean *= .4; }
  if (kind == 16) c = mix(vec3(.006), c, texture(uPrints, vPut).a);
  // A lamp of a traffic light: the print is the shape of its lit part. It burns in its own state, or in all others when 4 is added.
  if (kind == 13) { float p = texture(uPrints, vPut).a, id = mod(glow, 4.), on = 1. - step(.5, abs(vState - id)); if (glow > 3.5) on = 1. - on; on *= step(vState, 8.5); gLit = c * p * on * 4.2; c = mix(c * .02 + .008, c * .06 + .006, p); glow = 0.; }
  c *= 1. + (t.b - .5) * 2.;
  if (kind < 2) { vec3 rust = vec3(.105, .04, .018); float chip = t.a * smoothstep(.45, .8, dirt.b + foot * .35) * (kind == 0 ? .75 : .4); c = mix(c, rust, chip); gRough = mix(gRough, .85, chip); gMetal *= 1. - chip; }
  else if (kind == 5 || kind == 10) c *= 1. - .7 * t.a; else if (kind == 3 || kind == 8 || kind == 6 || kind == 17) c *= 1. - (kind == 6 ? .12 : .3) * t.a;
  if (kind == 4 || kind == 11) gThin = .34; if (kind == 14) { gThin = .5; gLean = vec2(0.); c *= .8 + .5 * dirt.b; if (vPut.x > 1.) c *= .5 + .5 * vPut.x + .4 * smoothstep(.2, .02, abs(vPut.y)); } // a leaf is lighter towards its tip and along its rib
  // Dirt settles in patches, runs down in streaks and splashes up from the ground.
  c *= (.86 + .28 * dirt.r) * (1. - (kind == 4 || kind == 11 ? .08 : .22) * smoothstep(.55, .8, dirt.g) * (1. - level)); c = mix(c, vec3(.05, .045, .036), min(.75, foot * (.25 + dirt.b * .7)) * (kind == 14 ? 0. : 1.)); gRough = mix(gRough, .9, foot * .4);
  float wet = uWet * (1. - .5 * foot); c *= 1. - .34 * wet * soak; gRough = mix(gRough, mix(min(gRough, .5), .16, level), wet * .8);
  vec3 glare = c * (glow < .5 ? 0. : glow < 127.5 ? glow / 16. * mix(.4, 1., uNight) : (glow - 128.) / 16. * uNight) * (glow > 128.5 && glow < 137.5 ? vec3(1.25, .82, .46) : vec3(1.)); gLit += glare * step(vState, 9.5); // state 10: knocked over. Faint light at night is that of a bulb on whatever hangs below it
  diffuseColor = vec4(c, kind == 19 ? vThere * .25 : vThere);`;

const onto = (m, print, grain) => { const own = { uGrain: { value: grain }, uPrints: { value: print } }; m.userData.hook = (s) => {
  Object.assign(s.uniforms, own, { uNight: U.night, uWet: U.wet });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX_HEAD}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${VERTEX_BODY}`)
    .replace('#include <project_vertex>', '#include <project_vertex>\n  if (flags > 3.5 || vFinish.x > 11.5 && vFinish.x < 16.5 && vFinish.x != 14.) gl_Position.z -= 8e-7 * gl_Position.w;'); // what lies on something comes a hair nearer, or the two flicker in the distance
  s.fragmentShader = s.fragmentShader
    .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${HEAD}
      // Cloth and leaves let light through; road signs throw headlights back at whoever drives behind them.
      void RE_Direct_Street(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cn, const in PhysicalMaterial m, inout ReflectedLight r) {
        RE_Direct_Physical(l, p, n, v, cn, m, r); r.directDiffuse += l.color * m.diffuseContribution * RECIPROCAL_PI * (gThin * saturate(-dot(n, l.direction)) + gRetro * pow(saturate(dot(v, l.direction)), 60.));
      }
      #undef RE_Direct
      #define RE_Direct RE_Direct_Street`)
    .replace('#include <color_fragment>', LOOK)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
    .replace('#include <normal_fragment_maps>', `{ vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition); vec2 p = dFdx(vPut), q = dFdy(vPut); vec3 e = cross(b, normal), f = cross(normal, a), T = e * p.x + f * q.x, S = e * p.y + f * q.y; float k = max(dot(T, T), dot(S, S)); if (k > 0. && (kind < 12 || kind > 16)) normal = normalize(normal + (T * gLean.x + S * gLean.y) * inversesqrt(k)); }`)
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gLit;')
    .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vShade; reflectedLight.indirectSpecular *= vShade; reflectedLight.directDiffuse *= .4 + .6 * vShade;');
}; return m; };

// The two materials: one for everything solid and one for panes of glass. prints: the sheet with everything that is printed or painted.
let grain = null; // made once, for whoever asks first
export function finishes(prints) {
  grain ??= pictures(); const solid = onto(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, alphaToCoverage: true }), prints, grain); solid.onBeforeCompile = (s) => solid.userData.hook(s); solid.customProgramCacheKey = () => 'street';
  const glass = onto(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, transparent: true, depthWrite: false }), prints, grain);
  // Glass is clear straight on and a mirror at a slant; the shade of a corner says how thick it looks.
  glass.onBeforeCompile = (s) => { glass.userData.hook(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float e = 1. - saturate(dot(normal, normalize(vViewPosition))), f = .06 + .94 * e * e * e * e * e, a = mix(vShade * (kind == 4 ? .74 : .5), 1., kind == 12 ? texture(uPrints, vPut).a * .8 : 0.); outgoingLight = totalDiffuse * a + totalSpecular + totalEmissiveRadiance; diffuseColor.a = clamp(a + f, 0., 1.); outgoingLight /= max(diffuseColor.a, .02); diffuseColor.a *= vThere; }\n#include <opaque_fragment>`); }; glass.customProgramCacheKey = () => 'street-glass';
  return { solid, glass };
}
