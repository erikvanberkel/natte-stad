// Paving patterns, drawn once by the graphics card: relief, brightness per stone and joints, for a square of 2.4 metres that repeats, and what wears them down.
import * as THREE from 'three';
import { paint, painter } from './painter.js';

// Layers of the pattern texture.
const ASPHALT = 0; const TILES = 1; const KEPER = 2; const BRICK = 3; const SETTS = 4; const SLABS = 5; const GRASS = 6; const GRAVEL = 7; const STONE = 8; const LID = 9; const GRATE = 10; const LAYERS = 11;
export const LAYER = { TILES, KEPER, BRICK, SETTS, STONE, LID };
// What can lie on the ground. scale: how much larger than life the pattern is; lo, hi: colours of the darkest and the lightest stone;
// rough: when dry; soak: how much rain it holds; turn: whether the pattern follows the kerb.
const KINDS = {
  asphalt: { layer: ASPHALT, lo: 0x26282b, hi: 0x55575a, rough: 0.86, soak: 1 },
  cycle: { layer: ASPHALT, lo: 0x5e2620, hi: 0xa04c3c, rough: 0.86, soak: 1 },
  tiles: { layer: TILES, lo: 0x6f6e69, hi: 0x9b9a93, rough: 0.84, soak: 0.8, turn: 1 },
  keper: { layer: KEPER, lo: 0x47322d, hi: 0x8a6152, rough: 0.82, soak: 0.85, turn: 1 },
  brick: { layer: BRICK, lo: 0x4e362f, hi: 0x976b59, rough: 0.84, soak: 0.75, turn: 1 },
  geel: { layer: BRICK, lo: 0x5f584a, hi: 0x9c917a, rough: 0.84, soak: 0.75, turn: 1 },
  setts: { layer: SETTS, lo: 0x4b4a47, hi: 0x85817a, rough: 0.72, soak: 0.8, turn: 1 },
  slabs: { layer: SLABS, scale: 2, lo: 0x64635f, hi: 0x918f88, rough: 0.88, soak: 0.95 },
  grass: { layer: GRASS, lo: 0x20290f, hi: 0x7d8a4c, rough: 0.96, soak: 0 },
  gravel: { layer: GRAVEL, lo: 0x6d6250, hi: 0xb3a689, rough: 0.95, soak: 0.35 },
  stone: { layer: STONE, lo: 0x807a70, hi: 0xb0aaa0, rough: 0.7, soak: 0.75, turn: 1 },
  kerb: { layer: ASPHALT, lo: 0x767570, hi: 0x9a9993, rough: 0.78, soak: 0.5, turn: 1 },
  gutter: { layer: BRICK, lo: 0x33302f, hi: 0x5d5552, rough: 0.7, soak: 1, turn: 1 },
  coping: { layer: STONE, lo: 0x6f6d68, hi: 0x9b988f, rough: 0.72, soak: 0.7, turn: 1 },
  paint: { layer: ASPHALT, lo: 0xb9b8b1, hi: 0xe4e2da, rough: 0.6, soak: 0.9 },
  yellow: { layer: ASPHALT, lo: 0xb5861d, hi: 0xdcae35, rough: 0.62, soak: 0.9 },
  rail: { layer: ASPHALT, lo: 0x8d9195, hi: 0xb4b8bb, rough: 0.24, soak: 0.6, metal: 0.9 },
  soil: { layer: GRAVEL, lo: 0x241d17, hi: 0x4d3f31, rough: 0.96, soak: 0.1 },
  polder: { layer: GRASS, scale: 3, lo: 0x2c3617, hi: 0x7f8c4b, rough: 0.97, soak: 0 },
  lot: { layer: BRICK, lo: 0x3b3a3a, hi: 0x5f5d5b, rough: 0.82, soak: 0.95 },
  // Repairs and iron, see wear.js. The numbers of the kinds above are in use elsewhere: more go below.
  fresh: { layer: ASPHALT, lo: 0x17181a, hi: 0x3a3b3d, rough: 0.8, soak: 0.95 },
  aged: { layer: ASPHALT, lo: 0x2f3133, hi: 0x626466, rough: 0.9, soak: 1 },
  redfresh: { layer: ASPHALT, lo: 0x521a14, hi: 0x9c382a, rough: 0.82, soak: 0.95 },
  tar: { layer: ASPHALT, lo: 0x0d0d0e, hi: 0x1f1f20, rough: 0.5, soak: 0.35 },
  lid: { layer: LID, scale: 1 / 3, lo: 0x1c1c1c, hi: 0x565553, rough: 0.5, soak: 0.55, metal: 0.55 },
  grate: { layer: GRATE, scale: 1 / 3, lo: 0x181818, hi: 0x504f4d, rough: 0.55, soak: 0.5, metal: 0.55 },
};
export const KIND = Object.fromEntries(Object.keys(KINDS).map((k, i) => [k, i]));
export const KIND_COUNT = Object.keys(KINDS).length;
const tone = (hex, more = 0) => { const c = new THREE.Color(hex); return new THREE.Vector4(c.r, c.g, c.b, more); };
// The colour of a kind of paving from far away.
export const toneOf = (kind) => { const { lo, hi } = Object.values(KINDS)[kind]; const [a, b] = [tone(lo), tone(hi)]; return [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]; };
export function kindUniforms() {
  const v = Object.values(KINDS);
  return {
    // Phones have little room for tables: whether the courses turn with the street goes with the dark colour, and how much metal it is with the light one.
    uKind: { value: v.map((k) => new THREE.Vector4(k.layer, k.scale ?? 1, k.rough, k.soak)) }, uLo: { value: v.map((k) => tone(k.lo, k.turn)) }, uHi: { value: v.map((k) => tone(k.hi, k.metal)) },
  };
}

const NOISE = /* glsl */`
  precision highp float; varying vec2 vUv; uniform int uOne; uniform float uSize;
  // uOne is 1. Loops that count to it stay loops; the compiler would write out any other turn by turn, which takes it many seconds.
  // Everything repeats: grid points are numbered modulo n.
  float h1(vec2 p, vec2 n){ p = mod(p, n); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973) + .17); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h2(vec2 p, vec2 n){ return vec2(h1(p, n), h1(p + 57.3, n + 0.)); }
  float noise(vec2 u, vec2 n){ vec2 p = u * n, i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i, n), h1(i + vec2(1, 0), n), f.x), mix(h1(i + vec2(0, 1), n), h1(i + vec2(1, 1), n), f.x), f.y); }
  float fbm(vec2 u, vec2 n){ return noise(u, n) * .5 + noise(u + .37, n * 2.) * .27 + noise(u + .11, n * 4.) * .15 + noise(u + .73, n * 8.) * .08; }
  // Pebbles: distance to the nearest centre, to the edge between two of them, and a number for the stone.
  vec3 pebbles(vec2 u, vec2 n, float jitter){ vec2 p = u * n, i = floor(p), f = fract(p); float a = 9., b = 9., id = 0.; for (int y = -uOne; y <= uOne; y++) for (int x = -uOne; x <= uOne; x++) { vec2 g = vec2(x, y); vec2 c = g + .5 + (h2(i + g, n) - .5) * jitter - f; float d = dot(c, c); if (d < a) { b = a; a = d; id = h1(i + g + 11., n); } else if (d < b) b = d; } return vec3(sqrt(a), sqrt(b) - sqrt(a), id); }
  // A stone of size s with a joint and worn edges: q runs from 0 to s. Returns height and joint.
  vec2 block(vec2 q, vec2 s, float joint, float wear, float seed){ vec2 e = min(q, s - q); float r = min(min(s.x, s.y) * .12, .02); vec2 c = max(r - e, 0.); float d = min(min(e.x, e.y), r - length(c) + 0.); d += (seed - .5) * joint * .5; return vec2(smoothstep(joint * .4, joint * .4 + wear, d), 1. - smoothstep(joint * .35, joint * .75, d)); }`;
// What each layer looks like at u. o: height (metres), brightness of the stone, joint.
const PATTERN = {
  [ASPHALT]: /* glsl */`vec3 p = pebbles(u, vec2(250.), .9); vec3 q = pebbles(u + .31, vec2(120.), .9); float s = smoothstep(.55, .1, p.x) * step(.25, p.z), t = smoothstep(.5, .15, q.x) * step(.55, q.z); float b = fbm(u, vec2(5.)); vec3 c = pebbles(u + .17, vec2(74.), .95); float l = smoothstep(.42, .16, c.x) * step(.7, c.z); o = vec3((s * .5 + t * .9 + l * 1.1) * .0026 + b * .001, .24 + .26 * b + s * (p.z - .35) * .6 + t * (q.z - .45) * .75 + l * (c.z - .72) * 1.1, (1. - max(max(s, t), l)) * .5);`,
  [TILES]: /* glsl */`vec2 g = u * 8.; g.x += .5 * mod(floor(g.y), 2.); vec2 i = floor(g), n = vec2(8.); float r = h1(i, n), r2 = h1(i + 31., n); vec2 b = block(fract(g) * .3, vec2(.3), .006, .006, speck); vec2 l = fract(g) - .5; float worn = fbm(u, vec2(7.)); o = vec3(b.x * .004 + (r - .5) * l.x * .004 + (r2 - .5) * l.y * .004 + speck * .0007, .45 + (r - .5) * .55 + (speck - .5) * .4 + (worn - .5) * .5, b.y);`,
  [KEPER]: /* glsl */`
      vec2 g = u * 24., c = floor(g), f = fract(g); float k = mod(c.x - c.y, 4.); vec2 i = c, s = vec2(1, 2), q = f;
      if (k < .5) s = vec2(2, 1); else if (k < 1.5) { i.x -= 1.; s = vec2(2, 1); q.x += 1.; } else if (k < 2.5) { i.y -= 1.; q.y += 1.; }
      vec2 n = vec2(24.); float r = h1(i, n), r2 = h1(i + 7., n), r3 = h1(i + 13., n); vec2 b = block(q * .1, s * .1, .007, .012, speck); vec2 l = q / s - .5;
      o = vec3(b.x * .0065 + (r2 - .5) * l.x * .006 + (r3 - .5) * l.y * .005 + speck * .001, .1 + r * .7 + (speck - .5) * .35 + (r2 > .93 ? .25 : 0.), b.y);`,
  [BRICK]: /* glsl */`vec2 g = u * vec2(12., 24.); g.x += .5 * mod(floor(g.y), 2.); vec2 i = floor(g), n = vec2(12., 24.); float r = h1(i, n), r2 = h1(i + 5., n), r3 = h1(i + 9., n); vec2 s = vec2(.2, .1); vec2 b = block(fract(g) * s, s, .007, .011, speck); vec2 l = fract(g) - .5; o = vec3(b.x * .006 + (r2 - .5) * l.x * .005 + (r3 - .5) * l.y * .004 + speck * .001, .1 + r * .72 + (speck - .5) * .35, b.y);`,
  [SETTS]: /* glsl */`
      float rows = 16., y = u.y * rows, j = floor(y), fy = fract(y), N = 11., x = u.x * N + h1(vec2(j, 3.), vec2(16., 99.)) , i = floor(x), fx = fract(x); vec2 n = vec2(N, 16.);
      float a = .22 * (h1(vec2(i, j), n) - .5), b0 = 1. + .22 * (h1(vec2(i + 1., j), n) - .5); if (fx < a) { i -= 1.; b0 = 1. + a; a = .22 * (h1(vec2(i, j), n) - .5); fx += 1.; } else if (fx > b0) { i += 1.; fx -= 1.; a = b0 - 1.; b0 = 1. + .22 * (h1(vec2(i + 1., j), n) - .5); }
      vec2 s = vec2((b0 - a) * uSize / N, uSize / rows), q = vec2((fx - a) * uSize / N, fy * s.y); float r = h1(vec2(i, j) + 21., n); vec2 b = block(q, s, .016, .04, noise(u, vec2(90.))); vec2 l = q / s - .5; o = vec3(b.x * .014 * (1. - dot(l, l) * .9) + noise(u, vec2(130.)) * .002 + (r - .5) * l.x * .01, .15 + r * .62 + (speck - .5) * .3, b.y);`,
  [SLABS]: /* glsl */`vec2 g = u * vec2(2., 2.); vec2 i = floor(g); float r = h1(i, vec2(2.)); vec2 b = block(fract(g) * 2.4, vec2(2.4), .022, .012, speck); vec3 c = pebbles(u + .03 * fbm(u, vec2(9.)), vec2(3.), 1.); float crack = smoothstep(.005, .001, c.y) * step(.72, c.z); float worn = fbm(u + .2, vec2(6.)); o = vec3(b.x * .006 - crack * .002 + speck * .0012, .5 + (r - .5) * .35 + (speck - .5) * .3 + (worn - .5) * .7 - crack * .3, max(b.y, crack * .5));`,
  [GRASS]: /* glsl */`// blades strewn in all directions, one over the other
      vec2 n = vec2(60.), p = u * n, c = floor(p); float z = 0., tone = .12, tuft = fbm(u, vec2(9.));
      for (int y = -2 * uOne; y <= 2 * uOne; y++) for (int x = -2 * uOne; x <= 2 * uOne; x++) for (int k = 0; k < 5 * uOne; k++) {
        vec2 g = c + vec2(x, y), r = h2(g + float(k) * 13.7, n), w = h2(g + float(k) * 7.3 + 29., n); float a = w.x * 6.283, len = mix(.8, 1.8, w.y); vec2 d = vec2(cos(a), sin(a)), q = p - g - r;
        float t = clamp(dot(q, d) / len, 0., 1.), side = dot(q, vec2(-d.y, d.x)) - (r.x - .5) * .9 * t * t, end = dot(q, d); float h = fract(r.y * 7.1 + w.x * 3.) * .7 + t * .3;
        if (end > 0. && end < len && abs(side) < mix(.075, .02, t) && h > z) { z = h; tone = .3 + .42 * fract(w.y * 9.7 + r.x) + .24 * t - .12 * abs(side) / .06; }
      }
      o = vec3(z * .016 + tuft * .008, tone + (tuft - .5) * .5, .55 * (1. - z));`,
  [GRAVEL]: /* glsl */`vec3 p = pebbles(u, vec2(110.), .85), q = pebbles(u + .41, vec2(46.), .9); float s = smoothstep(.62, .1, p.x), t = smoothstep(.42, .1, q.x) * step(.8, q.z); o = vec3(s * .004 + t * .008, .25 + p.z * .5 * s + t * .2 + (fbm(u, vec2(6.)) - .5) * .5, (1. - s) * .6 * (1. - t));`,
  // Natural stone.
  [STONE]: /* glsl */`
    float rows = 6., y = u.y * rows, j = floor(y), N = 3., x = u.x * N + h1(vec2(j, 5.), vec2(6., 99.)), i = floor(x), fx = fract(x); vec2 n = vec2(N, 6.);
    float a = .34 * (h1(vec2(i, j), n) - .5), b0 = 1. + .34 * (h1(vec2(i + 1., j), n) - .5); if (fx < a) { i -= 1.; b0 = 1. + a; a = .34 * (h1(vec2(i, j), n) - .5); fx += 1.; } else if (fx > b0) { i += 1.; fx -= 1.; a = b0 - 1.; b0 = 1. + .34 * (h1(vec2(i + 1., j), n) - .5); }
    vec2 s = vec2((b0 - a) * uSize / N, uSize / rows), q = vec2((fx - a) * uSize / N, fract(y) * s.y); float r = h1(vec2(i, j) + 3., n), r2 = h1(vec2(i, j) + 8., n); vec2 b = block(q, s, .007, .007, speck); vec2 l = q / s - .5; float vein = fbm(u + r, vec2(5., 11.));
    o = vec3(b.x * .004 + (r2 - .5) * l.x * .004 + speck * .0008, .45 + (r - .5) * .7 + (vein - .5) * .5 + (speck - .5) * .22, b.y);`,
  // Ironwork, in the middle of its square: a round lid in its frame, with studs that feet and tyres keep bright, and a drain with its bars across the street.
  [LID]: /* glsl */`
    vec2 c = (u - .5) * uSize; float r = length(c); vec2 g = abs(fract(c / .046) - .5); float stud = smoothstep(.36, .27, max(g.x, g.y)) * step(r, .222), rim = smoothstep(.236, .241, r) * smoothstep(.268, .263, r), frame = smoothstep(.279, .284, r) * smoothstep(.322, .317, r);
    float hole = smoothstep(.004, 0., max(abs(abs(c.x) - .19) - .012, abs(c.y) - .026)), up = max(max(stud, rim), frame) * (1. - hole), rust = fbm(u, vec2(9.));
    o = vec3(up * .004 + speck * .0006, .12 + up * (.3 + .35 * speck) + (rust - .5) * .5, max(1. - up, hole) * mix(.55, 1., max(hole, max(smoothstep(.005, .002, abs(r - .2735)), smoothstep(.322, .33, r)))));`,
  [GRATE]: /* glsl */`
    vec2 c = (u - .5) * uSize, q = abs(c); float slot = max(q.y - .108, abs(fract(c.x / .062) - .5) * .062 - .0155), hole = smoothstep(.003, -.001, slot) * step(q.x, .186), seam = smoothstep(.004, .001, abs(max(q.x - .19, q.y - .124))), rust = fbm(u, vec2(11.));
    float up = (1. - hole) * (1. - seam); o = vec3(up * .008 + speck * .0006, (.16 + up * (.18 + .35 * speck) + (rust - .5) * .5) * (1. - hole), max(hole, seam));`,
};
const stoneShader = (k) => /* glsl */`${NOISE}
  vec3 pattern(vec2 u){ vec3 o = vec3(0.); float speck = noise(u, vec2(420.)) * .6 + noise(u + .3, vec2(210.)) * .4; ${PATTERN[k]}
    return o; }
  void main(){
    float e = 1. / 1024.; vec3 c = vec3(0.); vec2 n = vec2(0.); for (int k = 0; k < 3 * uOne; k++) { vec3 o = pattern(vUv + e * vec2(k == 1, k == 2)); if (k == 0) c = o; else if (k == 1) n.x = c.x - o.x; else n.y = c.x - o.x; } n /= e * uSize; n /= sqrt(1. + dot(n, n));
    gl_FragColor = vec4(n * .5 + .5, clamp(c.y, 0., 1.), clamp(c.z, 0., 1.));
  }`;

const STAIN = /* glsl */`${NOISE}
  void main(){ vec2 p = vUv; gl_FragColor = vec4(fbm(p, vec2(4.)), fbm(p + .5, vec2(9.)), fbm(p + .21, vec2(23.)), noise(p, vec2(61.)) * .6 + noise(p + .4, vec2(127.)) * .4); }`;

// What time does to a street, for a square of 12 metres that repeats. r: how far the nearest long crack is, up to 25 cm; g: the nearest hair crack, up to 6 cm; b: drips and spots; a: light and dark.
// A distance stays sharp however large it is drawn, and far away it blurs into no crack at all.
const WEB = /* glsl */`${NOISE}
  // Distance to the edges of irregular cells, of which only some have cracked.
  float web(vec2 u, vec2 n, float some){
    vec2 p = u * n, i = floor(p), f = fract(p), mg = vec2(0.), mr = vec2(0.); float a = 9., d = 9.;
    for (int y = -uOne; y <= uOne; y++) for (int x = -uOne; x <= uOne; x++) { vec2 g = vec2(x, y), r = g + h2(i + g, n) - f; float q = dot(r, r); if (q < a) { a = q; mr = r; mg = g; } }
    for (int y = -2 * uOne; y <= 2 * uOne; y++) for (int x = -2 * uOne; x <= 2 * uOne; x++) { vec2 g = mg + vec2(x, y), r = g + h2(i + g, n) - f; if (dot(mr - r, mr - r) < 1e-5) continue; vec2 e = mod(i + mg, n) + mod(i + g, n); if (h1(e, vec2(997.)) < some) d = min(d, dot(.5 * (mr + r), normalize(r - mr))); }
    return d / n.x * 12.;
  }
  vec2 warp(vec2 u){ return u + (vec2(noise(u, vec2(17.)), noise(u + .3, vec2(17.))) - .5) * .034 + (vec2(noise(u + .6, vec2(75.)), noise(u + .1, vec2(75.))) - .5) * .0062 + (vec2(noise(u + .8, vec2(260.)), noise(u + .2, vec2(260.))) - .5) * .0016; }`;
const SCARS = /* glsl */`${WEB}
  void main(){
    vec2 u = vUv, w = warp(u); vec3 p = pebbles(u, vec2(44.), 1.), q = pebbles(u + .4, vec2(120.), 1.); float spots = max(smoothstep(.34, .2, p.x / (.4 + p.z)) * step(.72, p.z), smoothstep(.4, .2, q.x) * step(.86, q.z) * .8);
    gl_FragColor = vec4(web(w, vec2(4.), .55) / .25, web(w, vec2(46.), .8) / .06, spots, fbm(u, vec2(22.)));
  }`;
// Which way it is to the nearest long crack and to the nearest hair crack, away from them. In the crack itself both sides meet and cancel out, and so does all of it from afar.
const EDGES = /* glsl */`${WEB}
  void main(){
    vec4 o = vec4(0.); for (int k = 0; k < 4 * uOne; k++) { float s = k % 2 == 0 ? .5 : -.5; vec2 w = warp(vUv + (k < 2 ? vec2(s, 0.) : vec2(0., s)) / 1024.); vec2 d = vec2(web(w, vec2(4.), .55), web(w, vec2(46.), .8)) * 2. * s; if (k < 2) o.xz += d; else o.yw += d; }
    o *= 1024. / 12.; o.xy /= max(length(o.xy), 1.); o.zw /= max(length(o.zw), 1.); gl_FragColor = o * .5 + .5;
  }`;
// How the ground slopes where the first picture of STAIN, laid over 17.3 metres, says it has sunk, and how uneven it is over a foot or two.
const SLOPE = /* glsl */`${NOISE}
  void main(){
    float e = 1. / 256., f = 1. / 1024., h = fbm(vUv, vec2(4.)), j = fbm(vUv, vec2(37.));
    gl_FragColor = vec4(vec2(fbm(vUv + vec2(e, 0.), vec2(4.)) - h, fbm(vUv + vec2(0., e), vec2(4.)) - h) / e / 12., vec2(fbm(vUv + vec2(f, 0.), vec2(37.)) - j, fbm(vUv + vec2(0., f), vec2(37.)) - j) / f / 110.) + .5;
  }`;

// Returns the function that paints them and gives { stone: the patterns, stain: slow noise for dirt, wear and puddles, years: that same noise, cracks and spots, which way the ground leans, and which way it is to a crack }. fine: whether there is time for every single stone, relief: for cracks, tracks and repairs that have height.
export function paving(renderer, size = 1024, fine = true, relief = true) {
  const o = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) };
  const stone = new THREE.WebGLArrayRenderTarget(size, size, LAYERS, o); const stain = new THREE.WebGLRenderTarget(512, 512, { ...o, anisotropy: 1 });
  const years = new THREE.WebGLArrayRenderTarget(size, size, 4, { ...o, anisotropy: Math.min(4, o.anisotropy) }); // together, because a shader can look at sixteen pictures and no more
  const own = (k) => ({ uOne: { value: 1 }, uSize: { value: k === LID || k === GRATE ? 0.8 : 2.4 } }); // one small shader per pattern
  const work = painter(renderer, [...Array.from({ length: LAYERS }, (_, k) => [paint(stoneShader(k), own(k)), stone, k]), [paint(STAIN, own()), stain], ...[STAIN, SCARS, SLOPE, EDGES].map((p, k) => [paint(p, own()), years, k])]);
  return () => { work(); return { stone: stone.texture, stain: stain.texture, years: years.texture, fine, relief }; };
}
