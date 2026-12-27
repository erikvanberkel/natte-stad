// The material of everything that lies on the ground. The base mesh asks the ground map what is where; ribbons and
// patches on top of it (painted lines, rails, car parks, quay walls) bring their own kind of paving along.
import * as THREE from 'three';
import { NOISE, U } from './materials.js';
import { KIND, KIND_COUNT, LAYER, kindUniforms } from './paving.js';
import { PERIOD } from './groundmap.js';
import { WORLD } from '../world/surface.js';

export const LAND = -2; export const ROAD = -1; // kinds of the base mesh
const P0 = PERIOD.toFixed(1);
// Added to a kind to say what its courses run along: its street unless told otherwise.
const PLOT_ = 64; const KERB_ = 128; const WATER_ = 256;

// What lies on the pavement and behind the fronts, per kind of block: pavement, [behind the front, from how many metres on, what lies there].
const PLOT = {
  oud: ['geel', 'geel', 12.5, 'grass'], gracht: ['setts', 'setts'], kerk: ['brick', 'setts'], centrum: ['stone', 'lot'], kop: ['stone', 'stone'], markt: ['stone', 'stone'], station: ['stone', 'stone'], ster: ['stone', 'setts'],
  zuid: ['tiles', 'grass'], haven: ['tiles', 'slabs'], depot: ['tiles', 'slabs'], park: ['tiles', 'grass'], spriet: ['tiles', 'grass'], dobbel: ['tiles', 'brick'], teil: ['tiles', 'lot'], rondeel: ['tiles', 'tiles', 2.5, 'grass'],
};
// One row for each block and one for the land outside: a phone has room for few of them, and then the whole ground would be missing. The way the paving runs, the three kinds in one number, and from how many metres on: below zero is open land.
function plots(city) {
  const out = Array.from({ length: city.blocks.length + 1 }, () => new THREE.Vector4());
  const put = (i, dir, [walk, a, from = 999, b = a], open) => out[i].set(dir[0], dir[1], KIND[walk] + KIND[a] * 32 + KIND[b] * 1024, open ? -from : from);
  for (const b of city.blocks) {
    // Behind the fronts the paving lines up with most of the fronts.
    let best = 0; let dir = [1, 0]; for (let k = 0; k < 18; k++) { const a = (k / 18) * (Math.PI / 2); const c = Math.cos(a); const s = Math.sin(a); let n = 0; for (const [x, z] of b.front.dirs) { const d = Math.abs(x * c + z * s); if (d > 0.995 || d < 0.1) n++; } if (n > best) { best = n; dir = [c, s]; } }
    put(b.id, dir, PLOT[b.kind] ?? PLOT.zuid, 0);
  }
  put(city.blocks.length, [1, 0], ['tiles', 'setts', 999, 'polder'], 1); return out;
}

const HEAD = (rows) => /* glsl */`
  varying vec3 vW; varying vec4 vMir; flat varying float vKind;
  uniform float uTime, uWet, uRain, uMirrorOn; uniform sampler2D uMirror; uniform highp sampler2DArray uStone; uniform mediump sampler2DArray uYears; // slow noise, scars, slopes, edges of scars
  uniform vec4 uKind[${KIND_COUNT}], uLo[${KIND_COUNT}], uHi[${KIND_COUNT}]; // see kindUniforms
  uniform sampler2D uAround; uniform vec4 uMapAt;
  #ifdef OVER
    varying vec2 vAt; varying vec3 vAlong;
  #else
    uniform sampler2D uField, uStreet, uEdge; uniform vec4 uPlot[${rows}];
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
  float gPud, gRough, gSoak, gMetal, gShade, gDull = 0.; vec2 gRip, gTilt, gLie = vec2(0.), gCut = vec2(0.); // which way the ground leans: grain and joints, over metres, at cracks and edges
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
    vec2 q = d.xy * 2. - 1.; Stone s; s.tilt = T * q.x + N * q.y; s.color = mix(uLo[k].rgb, uHi[k].rgb, d.z) * (1. - .5 * d.w); s.rough = K.z; s.soak = K.w; s.metal = uHi[k].a; s.gap = d.w; return s;
  }
  float cover(float d) { return clamp(.5 - d / max(fwidth(d), 1e-4), 0., 1.); }
  // A line w metres wide at d metres from its middle. Thinner than a pixel it grows fainter instead of thinner, so that it does not shimmer.
  float line(float d, float w, float px) { float s = max(px, .004); return clamp(.5 - (d - w * .5) / s, 0., 1.) * min(1., w / s); }
  #ifdef FINE
    float h1(vec2 p, vec2 n) { p = mod(p, n); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973) + .17); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    // From \`at\` to the middle of the stone it lies in, for the patterns of paving.js where that is easily told.
    vec2 middle(int layer, vec2 at) {
      if (layer == ${LAYER.TILES}) { vec2 g = at / .3; g.x += .5 * mod(floor(g.y), 2.); return (.5 - fract(g)) * .3; }
      if (layer == ${LAYER.BRICK}) { vec2 g = at / vec2(.2, .1); g.x += .5 * mod(floor(g.y), 2.); return (.5 - fract(g)) * vec2(.2, .1); }
      if (layer == ${LAYER.KEPER}) { vec2 g = at / .1, c = floor(g), q = fract(g), s = vec2(1., 2.); float k = mod(c.x - c.y, 4.); if (k < .5) s = vec2(2., 1.); else if (k < 1.5) { s = vec2(2., 1.); q.x += 1.; } else if (k < 2.5) q.y += 1.; return (s * .5 - q) * .1; }
      if (layer == ${LAYER.STONE}) {
        float y = at.y / .4, j = mod(floor(y), 6.), x = at.x / .8 + h1(vec2(j, 5.), vec2(6., 99.)), i = floor(x), f = x - i; vec2 n = vec2(3., 6.);
        float a = .34 * (h1(vec2(i, j), n) - .5), b = 1. + .34 * (h1(vec2(i + 1., j), n) - .5); if (f < a) { i -= 1.; b = 1. + a; a = .34 * (h1(vec2(i, j), n) - .5); f += 1.; } else if (f > b) { i += 1.; f -= 1.; a = b - 1.; b = 1. + .34 * (h1(vec2(i + 1., j), n) - .5); }
        return vec2(((a + b) * .5 - f) * .8, (.5 - fract(y)) * .4);
      }
      return vec2(0.);
    }
  #endif`;

const COLOR = /* glsl */`
  vec2 P = vW.xz, dPx = dFdx(P), dPy = dFdy(P); float px = max(length(dPx), length(dPy)); gShade = 1.;
  vec4 st = texture(uYears, vec3(P / 71., 0.)), st2 = texture(uYears, vec3(P / 17.3 + .31, 0.)); float low = 0., tracks = 0., leaves = 0., mid = 9.; vec2 toKerb = vec2(0.); // mid: metres from the middle of the lane, towards the kerb if above zero, and which way that is
  vec4 sc = texture(uYears, vec3(P / 12., 1.));
  Stone a;
  #ifdef OVER
    int kind = int(mod(vKind + .5, 64.)); bool dry = vKind > 63.5; a = lay(kind, vAt, vec2(1., 0.), dFdx(vAt), dFdy(vAt));
    // Asphalt on a bridge and repairs know how far from the kerb they lie, so that tracks and puddles run on over them.
    if ((kind == ${KIND.asphalt} || kind == ${KIND.fresh} || kind == ${KIND.aged}) && vAt.y < 0.) { mid = vAt.y + 4.1; toKerb = vec2(-vAlong.z, vAlong.x); } if (kind >= ${KIND.fresh} && kind <= ${KIND.redfresh}) low = smoothstep(1.4, .1, -vAt.y);
    if (!dry && vW.y < .06) leaves = texture2D(uAround, (P - uMapAt.xy + .5) / uMapAt.zw).g;
  #else
    bool dry = false; bool road = vKind > -1.5; vec2 g = P - uMapAt.xy;
    vec4 F = texture2D(uField, (g + .5) / uMapAt.zw); float k = road ? min(F.x, -.001) : max(F.x, .001), f = F.y, m = F.z, w = F.w;
    ivec2 t = clamp(ivec2(floor(g + .5)), ivec2(0), ivec2(uMapAt.zw) - 1); vec4 A = texelFetch(uEdge, t, 0); int plot = int(A.w + .5); vec4 p0 = uPlot[plot]; int laid = int(p0.z + .5); bool open = p0.w < 0.;
    vec2 E = A.yz / max(length(A.yz), 1e-4), T; float s = A.x + dot(g - vec2(t), E); vec2 way = follow(uStreet, g, T);
    // At most two kinds meet in a pixel.
    int kA, kB; float mixAB = 1.;
    #define PUT(KIND_, C_) { float c_ = C_; if (c_ > .995) { kA = kB = KIND_; mixAB = 1.; } else if (c_ > .005) { if (mixAB > .5) kA = kB; kB = KIND_; mixAB = c_; } }
    if (road) {
      kA = kB = ${KIND.keper}; PUT(${KIND.asphalt}, cover(m)) PUT(${KIND.cycle}, cover(max(m, -2.1 - m)))
      PUT(${KIND.gutter + KERB_}, cover(-.24 - k))
      low = smoothstep(1.4, .1, -k); mid = m < 0. ? m + 4.1 : k + 3.05; toKerb = vec2(-T.y, T.x) * sign(way.y);
    } else {
      kA = kB = laid & 31; PUT(((laid >> 5) & 31) + ${PLOT_}, cover(-f)) PUT((laid >> 10) + ${PLOT_}, cover(open ? -max(f - 17., -w - 26.) : p0.w - f))
      PUT(${KIND.coping + WATER_}, cover(-.6 - w)) PUT(${KIND.kerb + KERB_}, cover(k - .17))
    }
    #define AT(C_) (uLo[C_ & 63].a < .5 ? P : (C_ & ${PLOT_}) != 0 ? vec2(dot(P, p0.xy), dot(P, vec2(-p0.y, p0.x))) : (C_ & ${KERB_}) != 0 ? vec2(s, k) : (C_ & ${WATER_}) != 0 ? vec2(s, w) : way)
    #define RUN(C_) (uLo[C_ & 63].a < .5 ? vec2(1., 0.) : (C_ & ${PLOT_}) != 0 ? p0.xy : C_ > 127 ? E : T)
    #define LAY(C_) lay(C_ & 63, AT(C_), RUN(C_), dPx, dPy)
    a = LAY(kB);
    if (mixAB < 1.) { Stone b = LAY(kA); a.color = mix(b.color, a.color, mixAB); a.tilt = mix(b.tilt, a.tilt, mixAB); a.rough = mix(b.rough, a.rough, mixAB); a.soak = mix(b.soak, a.soak, mixAB); a.gap = mix(b.gap, a.gap, mixAB); }
    int kind = kB & 63;
    if (kind == ${KIND.kerb} || kind == ${KIND.coping}) { float j = abs(fract(s / (kind == ${KIND.kerb} ? 1.2 : ${P0})) - .5); a.color *= 1. - .45 * smoothstep(.488 - px, .497, j) * clamp(.03 / px, 0., 1.); }
    vec4 ar = texture2D(uAround, (g + .5) / uMapAt.zw); gShade = 1. - .62 * ar.r; leaves = ar.g;
  #endif
  // Dirt and wear, larger than any stone. Asphalt is worn smooth where the wheels go, joints collect moss.
  float grime = st.x * .55 + st2.y * .45; a.color *= .74 + .5 * grime;
  bool painted = kind == ${KIND.paint} || kind == ${KIND.yellow}, black = kind == ${KIND.asphalt} || kind == ${KIND.aged}, red = kind == ${KIND.cycle};
  float blot = sc.a - .5, busy = .5 + .5 * smoothstep(.34, .6, st.z + blot * .3); tracks = smoothstep(.46, .08, abs(abs(mid) - .78 + blot * .16)) * busy;
  // Stones that were taken up and put back, stones of another batch, stones that have sunk. Each is one thing or the other, never half.
  #if defined(FINE) && !defined(OVER)
    int layer = int(uKind[kind].x + .5); vec2 to = vec2(0.); if (layer > 0 && px < .16) to = middle(layer, AT(kB)) * smoothstep(.16, .07, px);
    if (layer == ${LAYER.TILES} || layer == ${LAYER.BRICK} || layer == ${LAYER.KEPER} || layer == ${LAYER.STONE}) {
      vec2 R = RUN(kB), C = P + R * to.x + vec2(-R.y, R.x) * to.y, i = floor(C / 7.); float near = smoothstep(.12, .04, px), h = h12(i + 5.), h2 = h12(i + 23.); vec4 own = textureLod(uYears, vec3(C / 9.1, 0.), 0.);
      vec2 d = C - (i + .32 + .36 * vec2(h12(i + 41.), h12(i + 67.))) * 7., q = abs(vec2(dot(d, R), dot(d, vec2(-R.y, R.x)))); float w_ = max(px * .5, .004), again = h < .5 ? (1. - smoothstep(-w_, w_, max(q.x - mix(.5, 2., h2), q.y - mix(.45, 1.1, fract(h2 * 7.))))) * smoothstep(.6, .2, px) : 0.;
      a.color *= 1. + (own.w - .5) * .75 * near; a.color *= mix(vec3(1.), mix(vec3(.62, .68, .74), vec3(1.42, 1.3, 1.14), step(.5, fract(h * 19.))), again * .85); a.color = mix(a.color, vec3(.2, .17, .12), a.gap * again * .55);
      if (layer == ${LAYER.TILES} || layer == ${LAYER.STONE}) { float loose = smoothstep(.66, .7, own.w) * near; a.tilt += (own.yz - .5) * .9 * loose; float split = smoothstep(.27, .25, own.w) * line(sc.r * .25 + .0, .006, px); a.color *= 1. - .7 * split * near; }
    }
  #endif
  // Asphalt: worn pale where the wheels go, dark with oil between them, cracked, and here and there a crack filled with tar.
  float crack = 0., tar = 0.;
  #ifdef RELIEF
    vec4 cut = px < .06 && (black || red || painted) ? textureGrad(uYears, vec3(P / 12., 3.), dPx / 12., dPy / 12.) * 2. - 1. : vec4(0.); // away from the nearest cracks
  #endif
  if (black || red || (painted && vW.y < .06)) {
    float weak = st.z * .55 + st2.y * .45; float open_ = smoothstep(.455, .52, weak + tracks * .02); crack = step(.02, open_) * line(sc.r * .25, (.016 + .014 * blot) * open_, px); // they end in a point
    #ifdef RELIEF
      // The edges of a crack have crumbled: they slope down to it over a finger's breadth.
      { float d = sc.r * .25, w = (.008 + .007 * blot) * open_; gCut -= cut.xy * .75 * smoothstep(w + .022, w, d) * smoothstep(.02, .3, open_) * smoothstep(.03, .012, px); }
    #endif
    if (black) {
      float full = smoothstep(.47, .5, st.y) * smoothstep(.43, .48, weak), w = (.07 + .06 * blot) * full; tar = step(.05, full) * line(sc.r * .25, w, px); crack *= 1. - tar;
      #ifdef RELIEF
        gCut = mix(gCut, cut.xy * .55 * min(sc.r * .5 / max(w, .01), 1.) * smoothstep(.05, .02, px), tar); // tar lies on it like a bead
      #endif
    }
    #ifdef FINE
      { float net = smoothstep(.5, .6, st2.x * .6 + st.w * .1 + st2.z * .3 + (tracks + low) * .06); crack = max(crack, step(.02, net) * line(sc.g * .06, .006 * net, px));
        #ifdef RELIEF
          gCut -= cut.zw * .4 * net * smoothstep(.009, .002, sc.g * .06) * smoothstep(.01, .004, px) * (1. - tar);
        #endif
      }
    #endif
  }
  if (black || red) {
    a.color *= 1. + blot * .5 + (st.x - .5) * .7 + (st.w - .5) * .22; float oil = smoothstep(.6, .05, abs(mid) + blot * .3) * (.45 + .55 * smoothstep(.4, .6, st2.y));
    if (red) { float faded = smoothstep(.36, .64, st.x * .5 + st.w * .3 + st2.w * .2 + blot * .3); a.color = mix(a.color, vec3(.2, .11, .088), faded * .5); }
    a.color = mix(a.color, a.color * 1.24 + .008, tracks); a.rough -= .16 * tracks; a.color *= 1. - .36 * oil; a.color *= 1. - .6 * sc.b * max(oil, .12); a.rough -= .15 * sc.b * oil;
  } else if (kind == ${KIND.keper}) { a.color *= 1. + blot * .35 + (st.x - .5) * .5; a.color *= 1. - .3 * tracks; a.color *= 1. - .12 * smoothstep(.5, .1, abs(mid)) * busy; a.rough -= .14 * tracks; a.color = mix(a.color, vec3(.2, .165, .115), a.gap * smoothstep(.4, .6, st.y) * (1. - tracks) * .6); }
  // Tar stays black, however low the sun.
  a.color = mix(a.color * (1. - .8 * crack), vec3(.014, .014, .015), tar); a.rough = mix(a.rough, .62, tar); gDull = kind == ${KIND.tar} ? 1. : tar; a.soak = mix(a.soak, .35, tar); a.tilt *= 1. - .8 * tar; a.gap = max(a.gap * (1. - tar), crack);
  if (kind == ${KIND.lid} || kind == ${KIND.grate}) a.color = mix(a.color, vec3(.13, .06, .03), smoothstep(.45, .7, st2.w + blot * .5) * .18);
  // Sand and soot along the kerb, moss where nobody walks: in the joints, up against the fronts and behind the kerb stones.
  #ifndef OVER
    float still_ = 0.; if (road) { float dirt = smoothstep(.75, .02, -k) * clamp(.35 + blot * 1.6, 0., 1.); a.color = mix(a.color, vec3(.062, .052, .04), dirt * .62); still_ = smoothstep(.55, .1, -k); }
    else if (!open && kind != ${KIND.grass} && kind != ${KIND.gravel}) {
      still_ = max(smoothstep(-.42, -.03, f) * smoothstep(.5, .1, f) * smoothstep(.5, .7, ar.r), smoothstep(.15, .2, k) * smoothstep(.42, .2, k) * .7); float spill = smoothstep(.52, .68, st2.z * .5 + st.y * .5 + blot * .25); a.color *= 1. - .3 * spill; a.color *= 1. - .24 * sc.b * smoothstep(.48, .62, st2.y);
      a.color = mix(a.color, a.color * vec3(.62, .6, .5), still_ * .7);
      #ifdef FINE
        if (px < .02 && kind != ${KIND.kerb}) { // chewing gum
          vec2 q = P * 2.7, i = floor(q); float r = h12(i + 9.); if (r < .3) { float g_ = length(fract(q) - .25 - .5 * vec2(h12(i + 51.), h12(i + 77.))) / 2.7 - .011 - .03 * r; a.color = mix(a.color, r < .17 ? vec3(.06, .058, .055) : vec3(.36, .35, .32), clamp(.5 - g_ / max(px, .003), 0., 1.) * .7 * smoothstep(.02, .008, px)); }
        }
      #endif
    }
    if (still_ > .01) { vec4 fine_ = textureGrad(uYears, vec3(P / 1.7, 0.), dPx / 1.7, dPy / 1.7); float weed = smoothstep(.515, .555 + px * 3., (fine_.z * .4 + fine_.w * .25 + st2.z * .2 + st.w * .15 + a.gap * .1) - (1. - still_) * .16); a.color = mix(a.color, vec3(.04, .055, .018) * (.4 + fine_.w * 1.3), weed * .8); a.rough = mix(a.rough, .95, weed); a.gap *= 1. - weed; }
  #endif
  // The ground is nowhere quite level.
  vec4 lie = texture(uYears, vec3(P / 17.3 + .31, 2.)) - .5; float lump = 0.; gLie = lie.xy * (kind == ${KIND.grass} || kind == ${KIND.polder} || kind == ${KIND.rail} ? 0. : uKind[kind].x < .5 ? .16 : .26);
  #ifdef RELIEF
    {
      gLie *= 1.7; bool paved = kind != ${KIND.grass} && kind != ${KIND.polder} && kind != ${KIND.gravel} && kind != ${KIND.rail} && kind < ${KIND.tar};
      // Hollows are darker: not on lines, and not on walls, where the pattern would run down in stripes.
      float hollow = paved && kind != ${KIND.paint} && kind != ${KIND.yellow} ? .15 * smoothstep(.5, .66, st2.x) : 0.;
      #ifdef OVER
        hollow *= step(.7, dot(normalize(vNormal), viewMatrix[1].xyz));
      #endif
      a.color *= 1. - hollow;
      // Uneven over a foot or two, so that light finds something to fall on between the grain and the dips.
      if (paved) lump = (kind == ${KIND.keper} || black || red ? .55 : int(uKind[kind].x + .5) == ${LAYER.SETTS} ? .6 : .4) * (1. - tar); gCut -= lie.zw * lump * (1. - .6 * a.soak * uWet); // a film of water levels it, though what it mirrors still tells
      // Wheels have pressed two tracks into every lane.
      float o = abs(mid) - .78 + blot * .16, q = clamp((.46 - abs(o)) / .38, 0., 1.); gLie -= toKerb * (sign(o) * sign(mid) * 6. * q * (1. - q) / .38 * (kind == ${KIND.keper} ? .07 : .045) * busy * smoothstep(.3, .12, px));
    }
  #endif
  if (uKind[kind].x > .5 && uKind[kind].x < ${LAYER.LID}. - .5) a.color = mix(a.color, vec3(.045, .06, .02), a.gap * smoothstep(.45, .75, st2.z) * .55);
  if (kind == ${KIND.grass} || kind == ${KIND.polder}) a.color = mix(a.color, a.color * vec3(1.5, 1.25, .7), smoothstep(.48, .7, st2.x) * .5) * (.75 + .5 * st.z) * (1. + (vnoise(P * .21 + P.yx * vec2(.08, -.08)) * .4 + vnoise(P.yx * .83 + P * .31) * .32 + vnoise(P * 2.7) * .28 - .5) * .42 * smoothstep(8., 15., length(vViewPosition)) * smoothstep(1.2, .5, px)); // light and dark patches beyond the blades near by
  #ifndef OVER
    vec2 span = abs(g / uMapAt.zw - .5);
    if (kind == ${KIND.polder} && !road && w < -30. && (f > 30. || span.y > .5)) { // beyond the dyke, away from the river
      vec2 q = vec2(P.x * .94 + P.y * .34, P.y * .94 - P.x * .34); q.x += 9. * sin(q.y * .011); float row = floor(q.y / 210.); q.x += row * 17.; vec2 id = vec2(floor(q.x / 34.), row), in_ = vec2(fract(q.x / 34.) * 34., fract(q.y / 210.) * 210.); float r = h12(id + 3.); in_ = min(in_, vec2(34., 210.) - in_);
      vec2 w = max(fwidth(q), vec2(.02)), over = (1. - smoothstep(vec2(1.1, 1.6) - w * .5, vec2(1.1, 1.6) + w * .5, in_)) * min(vec2(2.2, 3.2) / w, 1.); float rows = .5 + .5 * sin(q.x * 5.2 + st2.x * 1.5) * smoothstep(.9, .25, w.x) * (.5 + .5 * st2.y);
      a.color *= mix(.86, 1.16, r); if (r > .72) a.color = mix(vec3(.105, .075, .045), vec3(.17, .13, .08), rows) * (.8 + .4 * st.x); else if (r > .56) a.color = mix(a.color, vec3(.21, .19, .055), .55) * (.85 + .25 * rows);
      float wet_ = max(over.x, over.y); a.color = mix(a.color * mix(1., .72, smoothstep(3.6, 1.2, min(in_.x, in_.y))), vec3(.03, .045, .045), wet_); a.rough = mix(a.rough, .12, wet_); a.tilt *= 1. - wet_;
    }
  #endif
  if (painted) { float worn = smoothstep(.62, .3, st2.w + (a.gap - .15) * .6); a.color = mix(vec3(.1), a.color, .55 + .45 * worn); }
  // Leaves: a few in every handbreadth, wherever trees drop them. Some have lobes, like those of a plane tree, others end in a point.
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
  // Water stands in the gutter, in the tracks and wherever the ground has sunk a little.
  float sunk = st.y * .5 + st2.x * .5; gSoak = a.soak * uWet; gPud = dry ? 0. : smoothstep(.6, .7, sunk + low * .13 + tracks * .06 - tar * .1) * smoothstep(.3, .75, a.soak) * uWet; gPud = max(gPud, dry ? 0. : a.gap * gSoak * .5 * smoothstep(.5, .7, sunk));
  a.color *= mix(1., .56, gSoak * .85) * mix(1., .8, gPud); gRough = mix(a.rough, mix(.4 + .2 * (a.rough - .8), .05, gPud), gSoak); gMetal = a.metal; gTilt = a.tilt * (1. - gPud); gLie *= 1. - gPud; gCut *= 1. - gPud;
  diffuseColor.rgb = a.color;`;

export function groundMaterial({ map, city = null, pave, over = false }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 }); if (over) Object.assign(m, { defines: { ...m.defines, OVER: '' }, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const own = { ...kindUniforms(), uStone: { value: pave.stone }, uYears: { value: pave.years } };
  if (pave.fine) m.defines = { ...m.defines, FINE: '' }; if (pave.relief) m.defines = { ...m.defines, RELIEF: '' };
  Object.assign(own, { uAround: { value: map.around }, uMapAt: { value: new THREE.Vector4(WORLD.minX, WORLD.minZ, map.w, map.h) } }); if (!over) Object.assign(own, { uField: { value: map.field }, uStreet: { value: map.street }, uEdge: { value: map.edge }, uPlot: { value: plots(city) } });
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
      .replace('#include <common>', `#include <common>\n${HEAD(own.uPlot?.value.length ?? 1)}`)
      .replace('#include <color_fragment>', COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `
        float fade = 1. / (1. + length(vViewPosition) * .05); gRip = gPud > .02 && uRain > .02 ? ripples(P) * uRain * gPud * fade : vec2(0.); vec3 level = normalize(vNormal);
        #ifdef OVER
          vec3 up = transformDirectionByInverseViewMatrix(normalize(vNormal), viewMatrix);
          // Beads of tar and collars lie on level ground, whatever way their corners face. From afar, that is all one sees of them.
          if (kind >= ${KIND.fresh} || (kind == ${KIND.gutter} && !dry)) {
            #ifdef RELIEF
              gCut += up.xz / max(up.y, .5) * smoothstep(.05, .02, px) * (1. - gPud);
            #endif
            up = vec3(0., 1., 0.); normal = level = normalize((viewMatrix * vec4(up, 0.)).xyz);
          }
          vec3 along = normalize(vAlong), across = normalize(cross(along, up)); vec3 lean = along * gTilt.x + across * gTilt.y; gLie *= step(.7, up.y); gCut *= step(.7, up.y); // walls stand straight
        #else
          vec3 lean = vec3(gTilt.x, 0., gTilt.y);
        #endif
        lean += vec3(gLie.x + gCut.x, 0., gLie.y + gCut.y); normal = normalize(normal + (viewMatrix * vec4(lean * 1.15 + vec3(gRip.x, 0., gRip.y) * .35, 0.)).xyz);`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade; reflectedLight.directDiffuse *= mix(1., gShade, .35); reflectedLight.directSpecular *= 1. - .8 * gDull;')
      .replace('#include <opaque_fragment>', `
        if (uMirrorOn > .5 && !dry && gSoak > .06) {
          vec3 V = normalize(vViewPosition); float ndv = clamp(dot(level, V), 0., 1.), fres = .035 + .965 * pow(1. - ndv, 5.), d = 1. - gPud;
          // Ground that leans to you or away from you moves what it mirrors up or down. To the side it does much less, the more so the flatter you look at it.
          // The picture in the mirror is upside down and back to front, hence the minus.
          vec2 side_ = normalize(vec2(viewMatrix[0][0], viewMatrix[2][0])), off = (lean.xz - gLie - lie.zw * lump * .6 * gSoak * (1. - gPud)) * .035 + gLie * .13 + gRip * .012;
          vec2 uvm = vMir.xy / vMir.w, wob = -vec2(dot(off, side_) * ndv * .6, dot(off, vec2(-side_.y, side_.x))) + (st2.zw - .5) * vec2(.003, .012) * d; float sm = mix(.004, .05, d); vec3 r = vec3(0.);
          // Rough wet paving smears lights downwards, puddles stay sharp.
          float blur = log2(max(.25 * sm * float(textureSize(uMirror, 0).y), 1.)); for (int q = -4; q < 5; q++) r += min(textureLod(uMirror, uvm + wob + vec2(0., float(q) * .25 * sm), blur).rgb, vec3(1.6));
          float much = clamp(mix(fres * .72 + .035, fres * 1.1 + .13, gPud), 0., .9) * gSoak; outgoingLight = mix(outgoingLight, r / 9. * mix(1., gShade, .5), much);
          #ifdef CORNERS
            tKept *= 1. - much;
          #endif
        }
        #include <opaque_fragment>`);
  };
  return m;
}
