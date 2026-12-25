// Brick, plaster, roof tiles and the like. The graphics card paints them once into a stack of pictures that repeat;
// walls and roofs only look them up, so they stay calm at a distance.
// In every picture: red is how light it is (half is average), green and blue are the slope of the surface, alpha marks joints and dirt.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { NOISE } from './materials.js';

const LIST = [ // name, metres across, metres up
  ['PLAIN', 2, 2], ['PLASTER', 3, 3], ['BRICK', 2.64, 2.5], ['OLD', 2.64, 2.48], ['CONCRETE', 3, 3], ['STONE', 2.4, 2.4], ['STEEL', 2, 4], ['TILES', 2.2, 2.04],
  ['SLATE', 2, 1.96], ['WOOD', 1.2, 2.4], ['BOARDS', 2.4, 2.16], ['GRAVEL', 1.6, 1.6], ['ZINC', 2.4, 2.4], ['FELT', 3, 3], ['WEATHER', 13, 9],
];
// PAINTED is brick under a coat of paint, STRIPES is awning cloth.
export const CLOTH = { ...Object.fromEntries(LIST.map(([k], i) => [k, i])), PAINTED: LIST.length, STRIPES: LIST.length + 1 };
export const SPANS = `const vec2 SPAN[${LIST.length}] = vec2[](${LIST.map((l) => `vec2(${l[1].toFixed(2)}, ${l[2].toFixed(2)})`)});`;

// Each paints brightness, height in metres and joints. r(i): a random number per tile, pn and fb: noise that repeats after n cells.
const BRICKS = (old) => `
  vec2 n = vec2(12., 40.); p += (vec2(pn(p, vec2(90.)), pn(p + .5, vec2(70.))) - .5) * ${old ? '.003' : '.0012'};
  vec2 g = fract(p) * n; float row = floor(g.y), wide = 1.; ${old ? 'if (mod(row, 2.) > .5) { g.x = g.x * 2. + .5; wide = 2.; } else g.x += step(1.5, mod(row, 4.)) * .5;' : 'g.x += mod(row, 2.) * .5;'}
  vec2 id = vec2(mod(floor(g.x), n.x * wide), row), f = fract(g), e = min(f, 1. - f) * s / n / vec2(wide, 1.);
  float edge = smoothstep(.0028, ${old ? '.0088' : '.0068'}, min(e.x, e.y)), grain = fb(p, vec2(60.)) - .5, b = r(id + 17.);
  light = mix(.5 + grain * .3, .5 + (r(id + 3.) - .5) * ${old ? '.3' : '.2'} - step(.9, b) * ${old ? '.16' : '.1'} + step(.94, r(id + 31.)) * .1 + grain * .22, edge);
  high = edge * (.005 + b * .0022) + grain * .0024; mark = 1. - edge;`;
const PAINT = {
  PLAIN: 'light += (fb(p, vec2(7.)) - .5) * .07;',
  PLASTER: `float a = fb(p, vec2(5.)), b = fb(p + .3, vec2(60.)); light += (a - .5) * .1 + (b - .5) * .11; high = b * .0046;
    mark = smoothstep(.0035, .0, abs(fb(p + .2, vec2(3.)) - .5)) * smoothstep(.55, .75, a + .1); light -= mark * .12;`,
  BRICK: BRICKS(false), OLD: BRICKS(true),
  CONCRETE: `float b = fb(p, vec2(40.)), h = r(floor(q * 46.) + 5.); mark = smoothstep(.16, .06, length(fract(q * 46.) - .3 - .4 * vec2(h, fract(h * 7.)))) * step(.6, fract(h * 13.));
    light += (fb(p, vec2(3.)) - .5) * .16 + (b - .5) * .12 - mark * .1; high = b * .0016 - mark * .003;`,
  STONE: `vec2 n = vec2(3., 6.), g = q * n; g.x += mod(floor(g.y), 2.) * .5; vec2 id = vec2(mod(floor(g.x), n.x), floor(g.y)), f = fract(g), e = min(f, 1. - f) * s / n;
    float j = smoothstep(.002, .011, min(e.x, e.y)), a = fb(p, vec2(11., 17.)); light += (r(id + 4.) - .5) * .13 + (a - .5) * .2; high = j * .009 + a * .003; mark = 1. - j; light -= mark * .14;`,
  STEEL: `float f = q.x * 10., rib = smoothstep(.36, .62, abs(fract(f) - .5) * 2.), a = fb(p, vec2(5., 3.)); high = rib * .034; vec2 d = vec2((fract(f) - .5) * .2, fract(q.y * 4.) - .5);
    light += (rib - .5) * .07 + (a - .5) * .12 - smoothstep(.013, .008, length(d)) * .2 - smoothstep(.006, .0, abs(q.y - .5) * s.y) * .16; mark = smoothstep(.55, .8, a) * .5;`,
  // Dutch pantiles: a wide hollow, a narrow roll, and every row lying over the one below.
  TILES: `vec2 n = vec2(10., 6.), g = q * n, id = floor(g), f = fract(g); float roll = f.x < .34 ? sin(f.x / .34 * 3.14159) * .5 : -sin((f.x - .34) / .66 * 3.14159) * .55; high = roll * .034 + (1. - f.y) * .026;
    float b = fb(p, vec2(12.)); light += (r(id + 1.) - .5) * .2 + (b - .5) * .2; light *= mix(.45, 1., smoothstep(.0, .16, 1. - f.y)) * mix(.62, 1.06, smoothstep(-.55, .2, roll)); mark = smoothstep(.58, .8, b) * .7;`,
  SLATE: `vec2 n = vec2(10., 14.), g = q * n; float row = floor(g.y); g.x += mod(row, 2.) * .5; vec2 id = vec2(mod(floor(g.x), n.x), row), f = fract(g); float a = r(id + 1.), e = min(f.x, 1. - f.x) * .2, b = fb(p, vec2(14.));
    high = (1. - f.y) * (.008 + a * .004) + smoothstep(.0, .004, e) * .004 + b * .0016; light += (a - .5) * .24 + (b - .5) * .14; light *= mix(.55, 1., smoothstep(.0, .12, 1. - f.y)) * mix(.6, 1., smoothstep(.0, .005, e)); mark = smoothstep(.62, .85, b) * .5;`,
  WOOD: `float g = q.x * 10., i = floor(g), f = fract(g), e = min(f, 1. - f) * .12, a = pn(vec2(p.x, p.y + r(vec2(i, 2.))), vec2(200., 6.));
    high = smoothstep(.001, .006, e) * .005 + a * .0009; light += (r(vec2(i, 1.)) - .5) * .1 + (a - .5) * .17; mark = 1. - smoothstep(.001, .005, e); light -= mark * .2;`,
  BOARDS: `float g = q.y * 12., i = floor(g), f = fract(g), a = pn(vec2(p.x + r(vec2(i, 2.)), p.y), vec2(5., 200.)); high = (1. - f) * .02 + a * .0008; light += (r(vec2(i, 1.)) - .5) * .05 + (a - .5) * .08; light *= mix(.5, 1., smoothstep(.0, .14, 1. - f));`,
  GRAVEL: `vec2 g = q * 46., i = floor(g); float best = 9., id = 0.;
    for (int k = 0; k < 9; k++) { vec2 c = i + vec2(k % 3 - 1, k / 3 - 1), w = mod(c, 46.); float h = r(w + 1.), d = length(g - c - .2 - .6 * vec2(h, fract(h * 17.))); if (d < best) { best = d; id = fract(h * 31.); } }
    high = sqrt(max(0., .4 - best * best * .6)) * .022; light += (id - .5) * .4 - smoothstep(.45, .8, best) * .22 + (pn(p, vec2(5.)) - .5) * .14;`,
  ZINC: `float f = abs(fract(q.x * 4. + .5) - .5) * .6, a = fb(p, vec2(4., 7.)); high = smoothstep(.016, .008, f) * .02; light += (a - .5) * .24 - smoothstep(.03, .014, f) * .06; mark = smoothstep(.6, .8, a) * .4;`,
  FELT: `float f = abs(fract(q.x * 3. + .5) - .5), a = fb(p, vec2(4.)), c = pn(p, vec2(380.)); high = smoothstep(.02, .0, f) * .003 + a * .01; light += (a - .5) * .3 + (c - .5) * .12 - smoothstep(.012, .004, f) * .12; mark = smoothstep(.5, .75, a);`,
  // Patches, streaks that rain leaves on a wall and blotches of dirt.
  WEATHER: `light = clamp((fb(p, vec2(5., 4.)) - .5) * 1.7 + .5, 0., 1.); high = clamp((pn(p, vec2(150., 3.)) * .6 + pn(p + .4, vec2(60., 5.)) * .4 - .5) * 1.8 + .5, 0., 1.); mark = clamp((fb(p + .6, vec2(17., 12.)) - .5) * 2. + .5, 0., 1.);`,
};

const VERTEX = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export const flat = (fragmentShader, uniforms = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms, vertexShader: VERTEX, fragmentShader });
const painter = ([name, w, h]) => flat(`varying vec2 u; ${NOISE}
  float r(vec2 i) { return h12(i); }
  float pn(vec2 p, vec2 n) { p = fract(p) * n; vec2 i = floor(p), f = p - i; f = f*f*(3.-2.*f); vec4 a = vec4(i, mod(i + 1., n)) + n.xyxy; return mix(mix(h12(a.xy), h12(a.zy), f.x), mix(h12(a.xw), h12(a.zw), f.x), f.y); }
  float fb(vec2 p, vec2 n) { float s = 0., k = .52; for (int i = 0; i < 4; i++) { s += pn(p, n) * k; p += .37; n *= 2.; k *= .52; } return s; }
  void main() { const vec2 s = vec2(${w.toFixed(2)}, ${h.toFixed(2)}); vec2 p = u, q = u; float light = .5, high = 0., mark = 0.; ${PAINT[name]} gl_FragColor = vec4(light, high, mark, 1.); }`);
// Turns heights into slopes. The weather has none and is copied.
const develop = () => flat(`varying vec2 u; uniform sampler2D raw; uniform vec2 span; void main() { ivec2 n = textureSize(raw, 0), i = ivec2(u * vec2(n)); vec4 a = texelFetch(raw, i, 0);
  if (span.x < 0.) { gl_FragColor = a; return; }
  vec2 d = -vec2(texelFetch(raw, ivec2((i.x + 1) % n.x, i.y), 0).g - a.g, texelFetch(raw, ivec2(i.x, (i.y + 1) % n.y), 0).g - a.g) / (span / vec2(n)); d /= sqrt(1. + dot(d, d));
  gl_FragColor = vec4(clamp(a.r, 0., 1.), (d * 127. + 128.) / 255., clamp(a.b, 0., 1.)); }`, { raw: { value: null }, span: { value: new THREE.Vector2() } });

// A stack of pictures the graphics card can paint on.
export function stack(w, h, layers, anisotropy = 1, wrap = THREE.ClampToEdgeWrapping) {
  const t = new THREE.WebGLArrayRenderTarget(w, h, layers, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy });
  t.texture.mipmapsAutoUpdate = false; return t;
}

// Starts compiling programs without waiting for one of them, so that they are made side by side: [material, geometry].
export function together(renderer, list, camera, scene) { const all = new THREE.Group(); for (const [m, g] of list) all.add(new THREE.Mesh(g, m)); renderer.compile(all, camera, scene); }

export class Fabrics {
  constructor(size) { this.size = size; this.target = stack(size, size, LIST.length, 8, THREE.RepeatWrapping); this.texture = this.target.texture; }
  paint(renderer) {
    const raw = new THREE.WebGLRenderTarget(this.size, this.size, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const quad = new FullScreenQuad(); const painters = LIST.map(painter); const last = develop(); last.uniforms.raw.value = raw.texture;
    // A program also depends on which attributes there are: a plane without normals is what the quad draws with.
    renderer.setRenderTarget(raw); const like = new THREE.PlaneGeometry().deleteAttribute('normal'); together(renderer, [...painters, last].map((m) => [m, like]), new THREE.Camera());
    LIST.forEach(([name, w, h], k) => {
      quad.material = painters[k]; renderer.setRenderTarget(raw); quad.render(renderer);
      last.uniforms.span.value.set(name === 'WEATHER' ? -1 : w, h); quad.material = last; this.texture.mipmapsAutoUpdate = k === LIST.length - 1; renderer.setRenderTarget(this.target, k); quad.render(renderer);
    });
    for (const m of [...painters, last, quad, raw]) m.dispose();
  }
}
