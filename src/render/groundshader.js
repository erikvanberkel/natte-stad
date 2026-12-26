// The material of everything that lies on the ground. The base mesh asks the ground map what is where; ribbons and
// patches on top of it (painted lines, rails, car parks, quay walls) bring their own kind of paving along.
import * as THREE from 'three';
import { NOISE, U } from './materials.js';
import { KIND, KIND_COUNT, kindUniforms } from './paving.js';
import { PERIOD } from './groundmap.js';
import { WORLD } from '../world/surface.js';

export const LAND = -2; export const ROAD = -1; // kinds of the base mesh
const PLOTS = 64; const P0 = PERIOD.toFixed(1);
// Added to a kind to say what its courses run along: its street unless told otherwise.
const PLOT_ = 64; const KERB_ = 128; const WATER_ = 256;

// What lies on the pavement and behind the fronts, per kind of block: pavement, [behind the front, from how many metres on, what lies there].
const PLOT = {
  oud: ['geel', 'geel', 12.5, 'grass'], gracht: ['setts', 'setts'], kerk: ['brick', 'setts'], centrum: ['stone', 'lot'], kop: ['stone', 'stone'], markt: ['stone', 'stone'], station: ['stone', 'stone'], ster: ['stone', 'setts'],
  zuid: ['tiles', 'grass'], haven: ['tiles', 'slabs'], depot: ['tiles', 'slabs'], park: ['tiles', 'grass'], spriet: ['tiles', 'grass'], dobbel: ['tiles', 'brick'], teil: ['tiles', 'lot'], rondeel: ['tiles', 'tiles', 2.5, 'grass'],
};
function plots(city) {
  const out = Array.from({ length: PLOTS * 2 }, () => new THREE.Vector4());
  const put = (i, dir, [walk, a, from = 999, b = a], open) => { out[i * 2].set(dir[0], dir[1], KIND[walk], open); out[i * 2 + 1].set(KIND[a], from, KIND[b], 0); };
  for (const b of city.blocks) {
    // Behind the fronts the paving lines up with most of the fronts.
    let best = 0; let dir = [1, 0]; for (let k = 0; k < 18; k++) { const a = (k / 18) * (Math.PI / 2); const c = Math.cos(a); const s = Math.sin(a); let n = 0; for (const [x, z] of b.front.dirs) { const d = Math.abs(x * c + z * s); if (d > 0.995 || d < 0.1) n++; } if (n > best) { best = n; dir = [c, s]; } }
    put(b.id, dir, PLOT[b.kind] ?? PLOT.zuid, 0);
  }
  put(city.blocks.length, [1, 0], ['tiles', 'setts', 999, 'polder'], 1); return out;
}

const HEAD = /* glsl */`
  varying vec3 vW; varying vec4 vMir; flat varying float vKind;
  uniform float uTime, uWet, uRain, uMirrorOn; uniform sampler2D uMirror; uniform highp sampler2DArray uStone; uniform sampler2D uStain;
  uniform vec4 uKind[${KIND_COUNT}]; uniform vec2 uTurn[${KIND_COUNT}]; uniform vec3 uLo[${KIND_COUNT}], uHi[${KIND_COUNT}];
  #ifdef OVER
    varying vec2 vAt; varying vec3 vAlong;
  #else
    uniform sampler2D uField, uStreet, uEdge, uAround; uniform vec4 uPlot[${PLOTS * 2}], uMapAt;
    // Metres along and across, read from the four nearest places so that the courses run on smoothly. Where those do not belong together the nearest one counts.
    vec2 follow(sampler2D map, vec2 g, out vec2 T) {
      vec2 c = clamp(floor(g), vec2(0.), uMapAt.zw - 2.), f = g - c, n = step(.5, f); ivec2 i = ivec2(c); vec4 q[4];
      q[0] = texelFetch(map, i, 0); q[1] = texelFetch(map, i + ivec2(1, 0), 0); q[2] = texelFetch(map, i + ivec2(0, 1), 0); q[3] = texelFetch(map, i + ivec2(1, 1), 0);
      vec4 b = q[int(n.x + n.y * 2. + .5)], k = vec4((1. - f.x) * (1. - f.y), f.x * (1. - f.y), (1. - f.x) * f.y, f.x * f.y); mat2 M = mat2(b.y, -b.z, b.z, b.y); vec2 off = vec2(0.); T = vec2(0.); bool same = true;
      for (int j = 0; j < 4; j++) { vec2 d = q[j].xw - b.xw - M * (vec2(j & 1, j >> 1) - n); d.x -= ${P0} * floor(d.x / ${P0} + .5); if (max(abs(d.x), abs(d.y)) > .35) same = false; off += d * k[j]; T += q[j].yz * k[j]; }
      if (!same) { off = vec2(0.); T = b.yz; } T /= max(length(T), 1e-4); return b.xw + M * (f - n) + off;
    }
  #endif
  ${NOISE}
  float gPud, gRough, gSoak, gMetal, gShade; vec2 gRip, gTilt;
  vec2 ripples(vec2 p) {
    vec2 sum = vec2(0.);
    for (int k = 0; k < 2; k++) {
      vec2 q = p * (1.3 + float(k) * .7) + float(k) * 17.; vec2 i = floor(q), f = fract(q) - .5; float r = h12(i), t = fract(uTime * (1.1 + r * .6) + r * 9.);
      vec2 d = f - (vec2(h12(i + 3.1), h12(i + 7.7)) - .5) * .5; float l = length(d); sum += d / max(l, .01) * sin((l - t * .42) * 48.) * smoothstep(.07, 0., abs(l - t * .42)) * (1. - t);
    }
    return sum;
  }
  struct Stone { vec3 color; vec2 tilt; float rough, soak, metal, gap; };
  // One kind of paving at \`at\` (metres along and across), with its courses running along T. dx, dy: how far the next pixel is.
  Stone lay(int k, vec2 at, vec2 T, vec2 dx, vec2 dy) {
    vec4 K = uKind[k]; float z = 1. / (${P0} * K.y); vec2 N = vec2(-T.y, T.x);
    vec4 d = textureGrad(uStone, vec3(at * z, K.x), vec2(dot(dx, T), dot(dx, N)) * z, vec2(dot(dy, T), dot(dy, N)) * z);
    vec2 q = d.xy * 2. - 1.; Stone s; s.tilt = T * q.x + N * q.y; s.color = mix(uLo[k], uHi[k], d.z) * (1. - .5 * d.w); s.rough = K.z; s.soak = K.w; s.metal = uTurn[k].y; s.gap = d.w; return s;
  }
  float cover(float d) { return clamp(.5 - d / max(fwidth(d), 1e-4), 0., 1.); }`;

const COLOR = /* glsl */`
  vec2 P = vW.xz, dPx = dFdx(P), dPy = dFdy(P); float px = max(length(dPx), length(dPy)); gShade = 1.;
  vec4 st = texture2D(uStain, P / 71.), st2 = texture2D(uStain, P / 17.3 + .31); float low = 0., tracks = 0., leaves = 0.;
  Stone a;
  #ifdef OVER
    int kind = int(mod(vKind + .5, 64.)); bool dry = vKind > 63.5; a = lay(kind, vAt, vec2(1., 0.), dFdx(vAt), dFdy(vAt));
  #else
    bool dry = false; bool road = vKind > -1.5; vec2 g = P - uMapAt.xy;
    vec4 F = texture2D(uField, (g + .5) / uMapAt.zw); float k = road ? min(F.x, -.001) : max(F.x, .001), f = F.y, m = F.z, w = F.w;
    ivec2 t = clamp(ivec2(floor(g + .5)), ivec2(0), ivec2(uMapAt.zw) - 1); vec4 A = texelFetch(uEdge, t, 0); int plot = int(A.w + .5); vec4 p0 = uPlot[plot * 2], p1 = uPlot[plot * 2 + 1];
    vec2 E = A.yz / max(length(A.yz), 1e-4), T; float s = A.x + dot(g - vec2(t), E); vec2 way = follow(uStreet, g, T);
    // At most two kinds meet in a pixel.
    int kA, kB; float mixAB = 1.;
    #define PUT(KIND_, C_) { float c_ = C_; if (c_ > .995) { kA = kB = KIND_; mixAB = 1.; } else if (c_ > .005) { if (mixAB > .5) kA = kB; kB = KIND_; mixAB = c_; } }
    if (road) {
      kA = kB = ${KIND.keper}; PUT(${KIND.asphalt}, cover(m)) PUT(${KIND.cycle}, cover(max(m, -2.1 - m)))
      PUT(${KIND.gutter + KERB_}, cover(-.24 - k))
      low = smoothstep(1.4, .1, -k); tracks = m < 0. ? smoothstep(.5, .12, abs(abs(-m - 4.1) - .78)) : 0.;
    } else {
      kA = kB = int(p0.z + .5); PUT(int(p1.x + .5) + ${PLOT_}, cover(-f)) PUT(int(p1.z + .5) + ${PLOT_}, cover(p0.w > .5 ? -max(f - 17., -w - 26.) : p1.y - f))
      PUT(${KIND.coping + WATER_}, cover(-.6 - w)) PUT(${KIND.kerb + KERB_}, cover(k - .17))
    }
    #define LAY(C_) lay(C_ & 63, uTurn[C_ & 63].x < .5 ? P : (C_ & ${PLOT_}) != 0 ? vec2(dot(P, p0.xy), dot(P, vec2(-p0.y, p0.x))) : (C_ & ${KERB_}) != 0 ? vec2(s, k) : (C_ & ${WATER_}) != 0 ? vec2(s, w) : way, uTurn[C_ & 63].x < .5 ? vec2(1., 0.) : (C_ & ${PLOT_}) != 0 ? p0.xy : C_ > 127 ? E : T, dPx, dPy)
    a = LAY(kB);
    if (mixAB < 1.) { Stone b = LAY(kA); a.color = mix(b.color, a.color, mixAB); a.tilt = mix(b.tilt, a.tilt, mixAB); a.rough = mix(b.rough, a.rough, mixAB); a.soak = mix(b.soak, a.soak, mixAB); a.gap = mix(b.gap, a.gap, mixAB); }
    int kind = kB & 63;
    if (kind == ${KIND.kerb} || kind == ${KIND.coping}) { float j = abs(fract(s / (kind == ${KIND.kerb} ? 1.2 : ${P0})) - .5); a.color *= 1. - .45 * smoothstep(.488 - px, .497, j) * clamp(.03 / px, 0., 1.); }
    vec4 ar = texture2D(uAround, (g + .5) / uMapAt.zw); gShade = 1. - .62 * ar.r; leaves = ar.g;
  #endif
  // Dirt and wear, larger than any stone. Asphalt is worn smooth where the wheels go, joints collect moss.
  float grime = st.x * .55 + st2.y * .45; a.color *= .74 + .5 * grime; a.color *= 1. - .13 * tracks; a.rough -= .1 * tracks;
  bool painted = kind == ${KIND.paint} || kind == ${KIND.yellow};
  if (kind != ${KIND.asphalt} && kind != ${KIND.cycle} && !painted && kind != ${KIND.rail}) a.color = mix(a.color, vec3(.045, .06, .02), a.gap * smoothstep(.45, .75, st2.z) * .55);
  if (kind == ${KIND.grass} || kind == ${KIND.polder}) a.color = mix(a.color, a.color * vec3(1.5, 1.25, .7), smoothstep(.48, .7, st2.x) * .5) * (.75 + .5 * st.z) * (1. + (vnoise(P * .21 + P.yx * vec2(.08, -.08)) * .4 + vnoise(P.yx * .83 + P * .31) * .32 + vnoise(P * 2.7) * .28 - .5) * .42 * smoothstep(8., 15., length(vViewPosition)) * smoothstep(1.2, .5, px)); // light and dark patches beyond the blades near by
  #ifndef OVER
    vec2 span = abs(g / uMapAt.zw - .5);
    if (kind == ${KIND.polder} && !road && w < -30. && (f > 30. || max(span.x, span.y) > .5)) { // beyond the dyke, away from the river
      vec2 q = vec2(P.x * .94 + P.y * .34, P.y * .94 - P.x * .34); q.x += 9. * sin(q.y * .011); float row = floor(q.y / 210.); q.x += row * 17.; vec2 id = vec2(floor(q.x / 34.), row), in_ = vec2(fract(q.x / 34.) * 34., fract(q.y / 210.) * 210.); float r = h12(id + 3.); in_ = min(in_, vec2(34., 210.) - in_);
      vec2 w = max(fwidth(q), vec2(.02)), over = (1. - smoothstep(vec2(1.1, 1.6) - w * .5, vec2(1.1, 1.6) + w * .5, in_)) * min(vec2(2.2, 3.2) / w, 1.); float rows = .5 + .5 * sin(q.x * 5.2 + st2.x * 1.5) * smoothstep(.9, .25, w.x) * (.5 + .5 * st2.y);
      a.color *= mix(.86, 1.16, r); if (r > .72) a.color = mix(vec3(.105, .075, .045), vec3(.17, .13, .08), rows) * (.8 + .4 * st.x); else if (r > .56) a.color = mix(a.color, vec3(.21, .19, .055), .55) * (.85 + .25 * rows);
      float wet_ = max(over.x, over.y); a.color = mix(a.color * mix(1., .72, smoothstep(3.6, 1.2, min(in_.x, in_.y))), vec3(.03, .045, .045), wet_); a.rough = mix(a.rough, .12, wet_); a.tilt *= 1. - wet_;
    }
  #endif
  if (painted) { float worn = smoothstep(.62, .3, st2.w + (a.gap - .15) * .6); a.color = mix(vec3(.1), a.color, .55 + .45 * worn); }
  // Leaves: a few in every handbreadth, wherever trees drop them. Some have lobes, like those of a plane tree, others end in a point.
  #ifndef OVER
  if (leaves > .02) {
    float fade = smoothstep(.09, .03, px); a.color = mix(a.color, vec3(.24, .12, .03), leaves * .1 * (1. - fade));
    if (fade > 0.) for (int q = 0; q < 2; q++) {
      float big = q == 0 ? 4.1 : 5.7; vec2 g = P * big + float(q) * 31.7, i = floor(g), u = fract(g) - .5; if (h12(i) > .62 * textureLod(uAround, ((i + .5 - float(q) * 31.7) / big - uMapAt.xy + .5) / uMapAt.zw, 0.).g) continue;
      float r = h12(i + 41.), r2 = h12(i + 83.), an = r * 6.283, d, rib; vec2 Y = vec2(sin(an), cos(an)), X = vec2(Y.y, -Y.x); u -= (vec2(r2, h12(i + 17.)) - .5) * .13; if (dot(u, u) > .19) continue;
      vec2 v = vec2(dot(u, X), dot(u, Y));
      if (r2 > .45) { v.y += .06; float k = abs(atan(v.x, v.y)), lobe = abs(fract(k / .98 + .5) - .5) * 2.; d = length(v) - mix(.33, .19, pow(lobe, .75)) * mix(1., .5, k / 3.1416) - .011 * sin(k * 23.); rib = lobe * .49 * length(v); }
      else { float t = clamp((v.y + .3) / .62, 0., 1.); d = abs(v.x) - .16 * pow(max(sin(3.1416 * pow(t, .72)), 0.), .9) - .006 * sin(v.y * 95.) + max(v.y - .32, 0.); rib = min(abs(v.x), abs(fract((v.y - abs(v.x) * .9) * 11.) - .5) / 11. + .006); }
      d = min(d, max(abs(v.x + .3 * v.y * v.y) - .011, max(v.y, -.37 - v.y))); float c = clamp(.5 - d / (px * big * 1.5 + .004), 0., 1.) * fade; // with its stalk
      vec3 leaf = r2 * 7. - floor(r2 * 7.) < .5 ? mix(vec3(.42, .26, .04), vec3(.30, .11, .02), r) : mix(vec3(.17, .10, .045), vec3(.24, .2, .04), step(.6, r));
      leaf *= (1. + .45 * smoothstep(.018, .005, rib) * smoothstep(.02, .006, px)) * mix(.62, 1.08, smoothstep(0., -.07, d)) * (.8 + .4 * st2.z); a.color *= 1. - .45 * smoothstep(.05, 0., d) * fade;
      a.color = mix(a.color, leaf, c); a.tilt = mix(a.tilt, X * sign(v.x) * .24 + u * .8, c); a.rough = mix(a.rough, .62, c); a.soak = mix(a.soak, .3, c); a.gap *= 1. - c;
    }
  }
  #endif
  // Water stands in the gutter, in the tracks and wherever the ground has sunk a little.
  float sunk = st.y * .5 + st2.x * .5; gSoak = a.soak * uWet; gPud = dry ? 0. : smoothstep(.6, .7, sunk + low * .13 + tracks * .03) * smoothstep(.3, .75, a.soak) * uWet; gPud = max(gPud, dry ? 0. : a.gap * gSoak * .5 * smoothstep(.5, .7, sunk));
  a.color *= mix(1., .56, gSoak * .85) * mix(1., .8, gPud); gRough = mix(a.rough, mix(.4 + .2 * (a.rough - .8), .05, gPud), gSoak); gMetal = a.metal; gTilt = a.tilt * (1. - gPud);
  diffuseColor.rgb = a.color;`;

export function groundMaterial({ map = null, city = null, pave, over = false }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); if (over) Object.assign(m, { defines: { ...m.defines, OVER: '' }, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const own = { ...kindUniforms(), uStone: { value: pave.stone }, uStain: { value: pave.stain } };
  if (!over) Object.assign(own, { uField: { value: map.field }, uStreet: { value: map.street }, uEdge: { value: map.edge }, uAround: { value: map.around }, uPlot: { value: plots(city) }, uMapAt: { value: new THREE.Vector4(WORLD.minX, WORLD.minZ, map.w, map.h) } });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.time, uWet: U.wet, uRain: U.rain, uMirror: U.mirror, uMM: U.mirrorMatrix, uMirrorOn: U.mirrorOn }, own);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aKind; flat varying float vKind; varying vec3 vW; varying vec4 vMir; uniform mat4 uMM;
        #ifdef OVER
          attribute vec2 aAt; attribute vec3 aAlong; varying vec2 vAt; varying vec3 vAlong;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vKind = aKind; vW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW, 1.);
        #ifdef OVER
          vAt = aAt; vAlong = aAlong;
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <color_fragment>', COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `
        float fade = 1. / (1. + length(vViewPosition) * .05); gRip = gPud > .02 && uRain > .02 ? ripples(P) * uRain * gPud * fade : vec2(0.);
        #ifdef OVER
          vec3 along = normalize(vAlong), across = normalize(cross(along, transformDirectionByInverseViewMatrix(normalize(vNormal), viewMatrix))); vec3 lean = along * gTilt.x + across * gTilt.y;
        #else
          vec3 lean = vec3(gTilt.x, 0., gTilt.y);
        #endif
        normal = normalize(normal + (viewMatrix * vec4(lean * 1.15 + vec3(gRip.x, 0., gRip.y) * .35, 0.)).xyz);`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade; reflectedLight.directDiffuse *= mix(1., gShade, .35);')
      .replace('#include <opaque_fragment>', `
        if (uMirrorOn > .5 && !dry && gSoak > .06) {
          vec3 V = normalize(vViewPosition); float ndv = clamp(dot(normalize(vNormal), V), 0., 1.), fres = .035 + .965 * pow(1. - ndv, 5.), d = 1. - gPud;
          vec2 uvm = vMir.xy / vMir.w, wob = gTilt * .035 + gRip * .012 + (st2.zw - .5) * .012 * d; float sm = mix(.004, .05, d); vec3 r = vec3(0.);
          // Rough wet paving smears lights downwards, puddles stay sharp.
          float blur = log2(max(.25 * sm * float(textureSize(uMirror, 0).y), 1.)); for (int q = -4; q < 5; q++) r += min(textureLod(uMirror, uvm + wob + vec2(0., float(q) * .25 * sm), blur).rgb, vec3(1.6));
          outgoingLight = mix(outgoingLight, r / 9. * mix(1., gShade, .5), clamp(mix(fres * .72 + .035, fres * 1.1 + .13, gPud), 0., .9) * gSoak);
        }
        #include <opaque_fragment>`);
  };
  return m;
}
