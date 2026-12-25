// Paving patterns, drawn once by the graphics card: relief, brightness per stone and joints, for a square of 2.4 metres that repeats.
import * as THREE from 'three';

// Layers of the pattern texture.
const ASPHALT = 0; const TILES = 1; const KEPER = 2; const BRICK = 3; const SETTS = 4; const SLABS = 5; const GRASS = 6; const GRAVEL = 7; const STONE = 8; const LAYERS = 9;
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
};
export const KIND = Object.fromEntries(Object.keys(KINDS).map((k, i) => [k, i]));
export const KIND_COUNT = Object.keys(KINDS).length;
export function kindUniforms() {
  const v = Object.values(KINDS);
  return {
    uKind: { value: v.map((k) => new THREE.Vector4(k.layer, k.scale ?? 1, k.rough, k.soak)) }, uTurn: { value: v.map((k) => new THREE.Vector2(k.turn ?? 0, k.metal ?? 0)) },
    uLo: { value: v.map((k) => new THREE.Color(k.lo)) }, uHi: { value: v.map((k) => new THREE.Color(k.hi)) },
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
  [ASPHALT]: /* glsl */`vec3 p = pebbles(u, vec2(250.), .9); vec3 q = pebbles(u + .31, vec2(120.), .9); float s = smoothstep(.55, .1, p.x) * step(.25, p.z), t = smoothstep(.5, .15, q.x) * step(.55, q.z); float b = fbm(u, vec2(5.)); o = vec3((s * .5 + t * .8) * .0022 + b * .001, .28 + .2 * b + s * (p.z - .35) * .55 + t * (q.z - .5) * .5, (1. - max(s, t)) * .35);`,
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

// Returns { stone: the patterns, stain: slow noise for dirt, wear and puddles }.
export function paving(renderer, size = 1024) {
  const paint = (fragmentShader) => new THREE.ShaderMaterial({ uniforms: { uOne: { value: 1 }, uSize: { value: 2.4 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
  const o = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) };
  const was = renderer.getRenderTarget(); const stone = new THREE.WebGLArrayRenderTarget(size, size, LAYERS, o); const stain = new THREE.WebGLRenderTarget(512, 512, { ...o, anisotropy: 1 });
  // One small shader per pattern, all handed over at once: the driver translates them side by side.
  const sheet = new THREE.PlaneGeometry(2, 2); const camera = new THREE.Camera(); const all = new THREE.Scene(); for (const f of [...Array.from({ length: LAYERS }, (_, k) => stoneShader(k)), STAIN]) all.add(new THREE.Mesh(sheet, paint(f)));
  renderer.setRenderTarget(stone, 0); renderer.compile(all, camera);
  all.children.forEach((o, k) => { o.frustumCulled = false; stone.texture.mipmapsAutoUpdate = k === LAYERS - 1; renderer.setRenderTarget(...(k < LAYERS ? [stone, k] : [stain])); renderer.render(o, camera); });
  renderer.setRenderTarget(was); sheet.dispose(); for (const o of all.children) o.material.dispose();
  return { stone: stone.texture, stain: stain.texture };
}
