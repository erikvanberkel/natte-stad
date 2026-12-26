// Brick, plaster, roof tiles and the like. The graphics card paints them once into a stack of pictures that repeat;
// walls and roofs only look them up, so they stay calm at a distance.
// In every picture: red is how light it is (half is average), green and blue are the slope of the surface, alpha marks joints and dirt.
import * as THREE from 'three';
import { NOISE } from './materials.js';
import { paint, painter } from './painter.js';

const LIST = [ // name, metres across, metres up
  ['PLAIN', 2, 2], ['PLASTER', 3, 3], ['BRICK', 2.64, 2.5], ['OLD', 2.64, 2.48], ['CONCRETE', 3, 3], ['STONE', 2.4, 2.4], ['STEEL', 2, 4], ['TILES', 2.2, 2.04],
  ['SLATE', 2, 1.96], ['WOOD', 1.2, 2.4], ['BOARDS', 2.4, 2.16], ['GRAVEL', 1.6, 1.6], ['ZINC', 2.4, 2.4], ['FELT', 3, 3], ['WEATHER', 13, 9],
];
// PAINTED is brick under a coat of paint, STRIPES is awning cloth.
export const CLOTH = { ...Object.fromEntries(LIST.map(([k], i) => [k, i])), PAINTED: LIST.length, STRIPES: LIST.length + 1 };
export const SPAN = LIST.flatMap(([, w, h]) => [w, h]);
export const SPANS = `const vec2 SPAN[${LIST.length}] = vec2[](${LIST.map((l) => `vec2(${l[1].toFixed(2)}, ${l[2].toFixed(2)})`)});`;

// How many bricks one picture holds, across and up, and which brick a place lies in. The walls colour every brick once more, so that no dark one comes back in the next picture: both have to agree on where it is.
// g: the place, counted in bricks; f: where in the brick, from 0 to 1. Gives its number, across and up, and how many go where otherwise one goes: old walls have a row of heads between two rows of long sides.
export const COURSES = [12, 40];
export const BOND = `vec3 brick(vec2 g, bool old, out vec2 f) { float row = floor(g.y), odd = mod(row, 2.), wide = 1.; if (!old) g.x += odd * .5; else if (odd > .5) { g.x = g.x * 2. + .5; wide = 2.; } else g.x += step(1.5, mod(row, 4.)) * .5; f = fract(g); return vec3(floor(g.x), row, wide); }`;
export const GRID = `vec2(${COURSES.map((n) => n.toFixed(1)).join(', ')})`;
// How the kiln coloured them: which share of the bricks, and what that does to the paint. On average nothing, or a street would change colour in the distance.
const KILN = [[0.07, [0.5, 0.45, 0.52]], [0.14, [0.76, 0.7, 0.7]], [0.16, [1.12, 1, 0.88]], [0.12, [1.22, 1.24, 1.2]], [0.51, [1, 1, 1]]];
export const TONES = KILN.map(([share, tint]) => [share, tint.map((v, k) => v / KILN.reduce((n, [part, t]) => n + part * t[k], 0))]);

// Each paints brightness, height in metres and joints. r(i): a random number per tile, pn and fb: noise that repeats after n cells.
// Bricks are never quite straight, lose their corners and have darker and paler parts from the fire; the mortar between them is sandy, and gone here and there.
const BRICKS = (old) => `
  vec2 u = p, f; p += (vec2(pn(p, vec2(90.)), pn(p + .5, vec2(70.))) - .5) * ${old ? '.0018' : '.0011'}; const vec2 n = ${GRID};
  vec3 k = brick(p * n, ${old}, f); vec2 id = vec2(mod(k.x, n.x * k.z), k.y), e = min(f, 1. - f) * s / n / vec2(k.z, 1.); float a = r(id + 3.), b = r(id + 17.), c = r(id + 31.);
  float grain = fb(u, vec2(60.)) - .5, sand = pn(u, vec2(430., 410.)) - .5, bite = smoothstep(.5, .8, fb(u + .2, vec2(75., 71.))), round_ = ${old ? '.012' : '.008'};
  float d = min(min(e.x, e.y), round_ - length(max(round_ - e, 0.))) - bite * ${old ? '.0042' : '.0026'} * (.4 + c), edge = smoothstep(.0028, .0072, d);
  float fire = smoothstep(.46, .74, fb(u + vec2(b, a), vec2(13., 34.))) * step(.35, c), pit = smoothstep(.62, .78, pn(u + .3, vec2(250., 236.)) * .6 + pn(u + .1, vec2(390., 370.)) * .4), fold = ${old ? 'smoothstep(.6, .8, pn(u + b, vec2(46., 330.))) * step(.5, a)' : '0.'}, worn = smoothstep(.4, .75, fb(u + .6, vec2(9., 11.)));
  float body = ${old ? '.516' : '.488'} + (a - .5) * .16 + grain * .34 + sand * .16 - fire * .15 - pit * .16 - fold * .08 + .07 * smoothstep(.013, .007, d), lime = .5 + (fb(u + .7, vec2(120.)) - .5) * .5 + sand * .24 - worn * .1;
  light = mix(lime, body, edge); high = edge * (.0062 + b * .0026 + dot(f - .5, vec2(a, c) - .5) * .0042) + (grain * .0034 + sand * .0012) * mix(.7, 1., edge) - (pit * .0022 + fold * .0014) * edge - worn * .0022 * (1. - edge); mark = 1. - edge;`;
const PAINT = {
  PLAIN: 'light += (fb(p, vec2(7.)) - .5) * .07;',
  PLASTER: `float a = fb(p, vec2(5.)), b = fb(p + .3, vec2(60.)); light += (a - .5) * .1 + (b - .5) * .11; high = b * .0046;
    mark = smoothstep(.0013, .0, abs(q.x - .3 - (fb(vec2(q.y, .2), vec2(3., 1.)) - .5) * .5)) * smoothstep(.5, .7, pn(vec2(q.y, .6), vec2(4., 1.))); light -= mark * .12;`,
  BRICK: BRICKS(false), OLD: BRICKS(true),
  // Cast in layers of a metre and a half, against boards held together by rods: four plugged holes, a seam between two pours, a few clusters of air bubbles under each seam, and now and then a hairline crack.
  CONCRETE: `float a = fb(p, vec2(3., 4.)), b = fb(p, vec2(44.)), c = fb(p + .6, vec2(15., 7.)), sand = pn(p, vec2(400.)) - .5; vec2 g = q * 2., t = (fract(g) - .5) * 1.5; float far = length(t) + (b - .5) * .003, hole = smoothstep(.0155, .0115, far), rim = smoothstep(.03, .019, far) - hole;
    float y = fract(g.y), seam = (min(y, 1. - y) * 1.5) + (pn(vec2(q.x, .3), vec2(46., 1.)) - .5) * .008, line = smoothstep(.007, .002, seam), board = pn(vec2(p.x, .5), vec2(23., 1.)) * .6 + pn(vec2(p.x, .1), vec2(180., 1.)) * .4 - .5;
    vec2 h = q * 64., i = floor(h); float k = r(i + 5.), wide = .1 + .3 * fract(k * 7.) * fract(k * 7.), bubble = smoothstep(wide, wide * .6, length(fract(h) - .5 + (vec2(fract(k * 13.), fract(k * 31.)) - .5) * .3)) * step(1.02 - .34 * smoothstep(.5, .75, c) - .1 * smoothstep(.55, 1., y), fract(k * 57.));
    float crack = smoothstep(.0028, .0006, abs(q.x - .62 - (fb(vec2(q.y, .4), vec2(5., 1.)) - .5) * .34) * s.x) * smoothstep(.55, .75, pn(vec2(q.y, .8), vec2(4., 1.)));
    light += (a - .5) * .15 + (c - .5) * .16 + (b - .5) * .12 + sand * .08 + board * .07 + (r(floor(vec2(0., g.y)) + 9.) - .5) * .06 + .05 * smoothstep(.12, .0, seam) - hole * .2 + rim * .05 - line * .14 - bubble * .2 - crack * .12;
    high = b * .0017 + sand * .0006 + board * .0012 - hole * .009 - bubble * .004 + smoothstep(.013, .004, seam) * .0022 - line * .002 - crack * .002; mark = clamp(hole * .7 + bubble + crack + line * .6, 0., 1.);`,
  STONE: `vec2 n = vec2(3., 6.), g = q * n; g.x += mod(floor(g.y), 2.) * .5; vec2 id = vec2(mod(floor(g.x), n.x), floor(g.y)), f = fract(g), e = min(f, 1. - f) * s / n;
    float j = smoothstep(.002, .011, min(e.x, e.y)), a = fb(p, vec2(11., 17.)); light += (r(id + 4.) - .5) * .13 + (a - .5) * .2; high = j * .009 + a * .003; mark = 1. - j; light -= mark * .14;`,
  // Sheets of a metre wide that lap over each other, dented, with a bolt in every hollow. The mark is where rust begins: round the bolts and in runs below them, and along the seam.
  STEEL: `float g = q.x * 10., rib = smoothstep(.36, .62, abs(fract(g) - .5) * 2.), a = fb(p, vec2(5., 3.)), b = fb(p + .4, vec2(50., 70.)), k = r(vec2(floor(g), floor(q.y * 4.)) + 3.), dent = smoothstep(.55, .8, fb(p + .7, vec2(6., 8.)));
    vec2 d = vec2((fract(g) - .5) * .2, fract(q.y * 4.) - .5); float far = length(d), bolt = smoothstep(.0125, .009, far), lap = abs(fract(q.x * 2. + .53) - .5) * 1., seam = abs(q.y - .5) * s.y;
    high = rib * .034 + bolt * .005 + a * .012 - dent * .012 + smoothstep(.0, .004, lap) * .003 + smoothstep(.0, .004, q.y - .5) * .003 + b * .0006; float run = abs(d.x + (pn(vec2(p.y, .5), vec2(70., 1.)) - .5) * .012);
    light += (rib - .5) * .06 + (a - .5) * .14 + (b - .5) * .1 - smoothstep(.02, .012, far) * .16 + bolt * .1 - smoothstep(.006, .001, lap) * .2 - smoothstep(.006, .001, seam) * .22;
    mark = max(max(smoothstep(.04, .012, far + (b - .5) * .03) * (.15 + .85 * k * k), smoothstep(.02, .004, run) * step(d.y, 0.) * exp(d.y * mix(12., 3.5, k)) * smoothstep(.45, .95, k) * .8), smoothstep(.05, .0, seam + (b - .5) * .06) * smoothstep(.4, .62, a) * .8);`,
  // Dutch pantiles: a wide hollow, a narrow roll, and every row lying over the one below.
  TILES: `vec2 n = vec2(10., 6.), g = q * n; float x = fract(g.x), roll = x < .34 ? sin(x / .34 * 3.14159) * .5 : -sin((x - .34) / .66 * 3.14159) * .55; g.y -= roll * .13; vec2 id = mod(floor(g), n), f = fract(g); high = roll * .025 + (1. - f.y) * .022;
    float b = fb(p, vec2(12.)), a = r(id + 1.); light += (a - .5) * .26 + step(.93, a) * .12 - step(.9, r(id + 7.)) * .16 + (b - .5) * .2; light *= mix(.3, 1., smoothstep(.02, .2, 1. - f.y)) * mix(.62, 1.06, smoothstep(-.55, .2, roll)); light += .1 * smoothstep(.07, .02, f.y); mark = smoothstep(.58, .8, b) * .7;`,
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

const sized = (name) => LIST.find(([k]) => k === name).slice(1);
export const pattern = (name) => `varying vec2 vUv; ${NOISE} ${BOND}
  float r(vec2 i) { return h12(i); }
  float pn(vec2 p, vec2 n) { p = fract(p) * n; vec2 i = floor(p), f = p - i; f = f*f*(3.-2.*f); vec4 a = vec4(i, mod(i + 1., n)) + n.xyxy; return mix(mix(h12(a.xy), h12(a.zy), f.x), mix(h12(a.xw), h12(a.zw), f.x), f.y); }
  float fb(vec2 p, vec2 n) { float s = 0., k = .52; for (int i = 0; i < 4; i++) { s += pn(p, n) * k; p += .37; n *= 2.; k *= .52; } return s; }
  void main() { const vec2 s = vec2(${sized(name).map((n) => n.toFixed(2)).join(', ')}); vec2 p = vUv, q = vUv; float light = .5, high = 0., mark = 0.; ${PAINT[name]} gl_FragColor = vec4(light, high, mark, 1.); }`;
// Turns heights into slopes. The weather has none and is copied.
const SLOPES = `varying vec2 vUv; uniform sampler2D raw; uniform vec2 span; void main() { ivec2 n = textureSize(raw, 0), i = ivec2(vUv * vec2(n)); vec4 a = texelFetch(raw, i, 0);
  if (span.x < 0.) { gl_FragColor = a; return; }
  vec2 d = -vec2(texelFetch(raw, ivec2((i.x + 1) % n.x, i.y), 0).g - a.g, texelFetch(raw, ivec2(i.x, (i.y + 1) % n.y), 0).g - a.g) / (span / vec2(n)); d /= sqrt(1. + dot(d, d));
  gl_FragColor = vec4(clamp(a.r, 0., 1.), (d * 127. + 128.) / 255., clamp(a.b, 0., 1.)); }`;

// A stack of pictures the graphics card can paint on.
export function stack(w, h, layers, anisotropy = 1, wrap = THREE.ClampToEdgeWrapping) {
  const t = new THREE.WebGLArrayRenderTarget(w, h, layers, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: wrap, wrapT: wrap, anisotropy });
  t.texture.mipmapsAutoUpdate = false; return t;
}

// Returns the function that paints them, size pixels each, and gives the stack. First the heights, then their slopes.
export function fabrics(renderer, size) {
  const all = stack(size, size, LIST.length, 8, THREE.RepeatWrapping); const raw = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const work = painter(renderer, LIST.flatMap(([name, w, h], k) => [[paint(pattern(name)), raw], [paint(SLOPES, { raw: { value: raw.texture }, span: { value: new THREE.Vector2(name === 'WEATHER' ? -1 : w, h) } }), all, k]]));
  return () => { work(); raw.dispose(); return all.texture; };
}
