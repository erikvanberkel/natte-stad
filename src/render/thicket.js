// Draws thousands of plants as copies of the examples from grow.js. All sprays of leaves together are a few draw calls, and so is all wood: the shapes
// lie in textures, and every copy tells the vertex shader which example it is, where it stands and how many of its sprays it shows. Farther away a plant
// has fewer and larger sprays; they shrink and grow so gradually that no step shows.
import * as THREE from 'three';
import { U } from './materials.js';
import { skinShader, SPAN } from './bark.js';
import { KINDS, LOOKS } from './grow.js';
import { LEAF } from './leaves.js';
import { CORNER_LIGHT } from './cornerlight.js';

const CUTS = [1200, 600, 288, 128, 60, 28, 12]; // sprays per plant in the draw calls
const WAYS = 8; // sprays are sorted front to back for this many directions of view
const STRIDE = 20;
// Metres, for a plant of its normal size: within HUG cards follow the outline of the picture, within FULL a tree has all its leaves, within TWIGS all its twigs.
const HUG = [15, 40]; const FULL = 26; const TWIGS = 17; // low plants, trees
// Pieces of wood and the sides they have, thickest first: a level for every distance, and one for the shadows. The first number covers a whole trunk: where the sides change, their edges do not meet.
export const WOOD = [[[13, 24], [40, 12], [45, 6], [500, 3]], [[13, 14], [12, 9], [49, 5], [160, 3]], [[12, 8], [80, 3]], [[9, 5], [13, 3]]]; const WOOD_SHADE = [[10, 5], [16, 3]]; const pieces = (level) => level.reduce((n, [count]) => n + count, 0);
const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const vec = (list) => list.map((v) => new THREE.Vector4(...v));

// Numbers four by four in a picture 1024 wide.
function table(data) { const h = Math.max(1, Math.ceil(data.length / 4096)); const a = new Float32Array(h * 4096); a.set(data); const t = new THREE.DataTexture(a, 1024, h, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t; }

const COMMON = `uniform highp sampler2D uCards, uWood; uniform highp usampler2D uOrder; uniform vec4 uCrown[${KINDS.length}]; uniform float uTime, uRain; uniform vec3 uSun;
  attribute vec4 iPlace, iSize, iWhat, iRoom, iMore; int kind; float seed, stage; vec4 crownSize; // attributes: see put()
  vec4 row(highp sampler2D t, int i) { return texelFetch(t, ivec2(i & 1023, i >> 10), 0); }
  void begin() { kind = int(iWhat.w); seed = fract(iWhat.w); stage = iWhat.z; crownSize = uCrown[kind]; }
  vec3 turned(vec3 v) { float c = cos(iPlace.w), s = sin(iPlace.w); return vec3(c * v.x + s * v.z, v.y, c * v.z - s * v.x); }
  // Gusts travel over the city; rain comes with more wind.
  float gust(vec2 p) { return .5 + .5 * sin(dot(p, vec2(.041, .023)) - uTime * .8 + 1.8 * sin(dot(p, vec2(-.019, .047)) - uTime * .47)); }
  // Where a point of the plant ends up: stretched to size, kept off the wall next to it, turned, and moved by the wind.
  vec3 place(vec3 p, float flex, float limb, out float wind) {
    p = turned(p * iSize.xyz); float near = dot(p.xz, iRoom.xy); if (near > 0.) p.xz -= iRoom.xy * near * (1. - iRoom.z);
    wind = mix(.3, 1., uRain) * (.3 + .7 * gust(iPlace.xz)); float h = clamp(p.y / (crownSize.w * iSize.y), 0., 1.2), a = limb * 1.7 + seed * 40.;
    p.xz += vec2(.86, .51) * wind * h * h * crownSize.w * iSize.y * (.011 + .005 * sin(uTime * 1.6 + seed * 20.));
    p += vec3(sin(uTime * 1.27 + a), .6 * sin(uTime * 1.9 + a * 1.3), cos(uTime * 1.13 + a)) * wind * flex * flex * min(.14, .05 * crownSize.y); return p + iPlace.xyz;
  }`;

const LEAF_VERTEX = (deep, hulls) => `${COMMON} uniform vec4 uHull[${hulls}]; uniform vec2 uCard[${hulls / 6}]; varying vec2 vLeaf; varying vec4 vKind; ${deep ? '' : `uniform float uSharp; varying vec4 vFront, vGlint, vLook; varying vec3 vSoft, vHaze; ${CORNER_LIGHT}`}
  void grown(out vec3 at, out vec3 normalAt) {
    begin(); int row_ = int(iRoom.w) + int(position.z), id = int(texelFetch(uOrder, ivec2(row_ & 1023, row_ >> 10), 0).r); at = vec3(0., -900., 0.); normalAt = vec3(0., 1., 0.);
    float shown = iWhat.y, grow = smoothstep(0., 1., (shown - float(id)) / (shown * .16 + 1.)); if (id > 60000 || grow <= 0.) return;
    int from = (int(iWhat.x) + id) * 4; vec4 A = row(uCards, from), B = row(uCards, from + 1), C = row(uCards, from + 2), D = row(uCards, from + 3); int leaf = int(B.w); float open = fract(B.w), limb = floor(C.w * .5), flex = C.w - limb * 2., more = iMore.x, size = A.w * iSize.w, chance = fract(float(id) * .618);
    // Trees that lean over a path have been cleared of what hangs too low.
    if (A.y * iSize.y + min(0., B.y) * size * 1.8 < iMore.z) return;
    ${deep ? '' : `// Half of what grows on the far side of a tree does not show, and from farther away or in a reflection none of it, unless the tree has lost leaves.
    if (crownSize.w > 4.) { vec3 m = vec3(0., crownSize.x, 0.), to = cameraPosition - iPlace.xyz - m * iSize.xyz; float behind = -dot(turned((A.xyz - m) / crownSize.yzy), normalize(to)); grow *= 1. - smoothstep(.2, .6, behind) * (uSharp < .5 ? 1. : max(step(.5, chance), step(1., iMore.w) * smoothstep(18., 32., length(to)))); if (grow <= 0.) return; }`}
    // What is drawn larger than it grows shows its picture two or three times side by side: leaves keep their size.
    float many = min(3., floor(more + chance)); int corner = many > 1. && position.x < 7.5 ? 8 + int(position.x) / 2 : int(position.x); vec4 pair = uHull[leaf * 6 + corner / 2]; vec2 h = (corner & 1) == 0 ? pair.xy : pair.zw, card = uCard[leaf]; vec3 middle = vec3(0., crownSize.x, 0.);
    // Larger sprays move inwards, so that the outline stays where it was.
    vec3 p = A.xyz; p.xz *= 1. - min(.5, (more - 1.) * .55 * A.w / crownSize.y); p.y -= max(0., p.y - crownSize.x) * min(.4, (more - 1.) * .45 * A.w / crownSize.z);
    float wind; vec3 foot = place(p, flex, limb, wind), d = turned(B.xyz), n = turned(C.xyz); float low = leaf == ${LEAF.hedge} || leaf == ${LEAF.clover} || leaf == ${LEAF.spring} ? 0. : card.y, big = size * more * grow, up = h.y * .5 + .5;
    // A spray that points at the viewer bends aside, or it would look squashed. Seen from the side it would be a streak: it turns round its twig, and what is still edge-on is left out.
    vec3 eye = ${deep ? 'uSun' : 'normalize(cameraPosition - foot)'}; float at_ = dot(d, eye), to = abs(at_); if (to > .4 && leaf != ${LEAF.hedge}) { float k = to * .55 + .18; d = (d - eye * at_) * sqrt((1. - k * k) / max(1. - to * to, 1e-4)) + eye * (at_ < 0. ? -k : k); d = normalize(d); } eye = normalize(eye - d * dot(eye, d)); float c = dot(n, eye), e = 1. - abs(c), t = leaf == ${LEAF.hedge} ? c : sign(c) * (1. - e * e * e * e * e); vec3 w = n - eye * c; if (e > .001) n = eye * t + w * inversesqrt(max(dot(w, w), 1e-6)) * sqrt(max(0., 1. - t * t)); vec3 s = cross(d, n);
    at = foot + d * (low * size + h.y * card.y * big) + s * h.x * card.x * big - n * size * (.16 * h.x * h.x + .2 * up * up); at += n * wind * size * .07 * up * sin(uTime * 5.3 + float(id) * 2.4 + h.x * 1.5); vLeaf = (h * .5 + .5) * many;
    vKind = vec4(float(leaf), stage + D.w * .3 + .1 * (p.y / crownSize.w - .5), (float(kind) + .5) / ${KINDS.length + 1}., smoothstep(.36, .6, abs(t)));
    ${deep ? '' : `vec3 wide = vec3(crownSize.y, crownSize.z, crownSize.y) * iSize.xyz, q = (at - iPlace.xyz - middle * iSize.xyz) / wide, l = uSun / wide, away = at - cameraPosition, E = normalize(away), H = normalize(uSun - E); float side = c < 0. ? -1. : 1.; normalAt = normalize(turned(D.xyz) + (d * h.y + s * h.x) * .34);
    // How far the sunlight has come through this crown. The shadow map is asked just outside of it.
    float a = dot(l, l), b = dot(q, l), through = max(0., (sqrt(max(0., b * b - a * (dot(q, q) - 1.))) - b) / a), sun = mix(.1, 1., exp(-1.7 * through / wide.x)) * sunAt(at + uSun * (through + .12 * wide.x), normalAt), clear = leaf == ${LEAF.hedge} ? .55 : 1.; vec4 air = airAt(away);
    // How the leaves face the sun, and how they face the way it glints in. First for the middle of the spray, then what a leaf that leans to its side or its tip adds.
    vFront = vec4(dot(normalAt, uSun), vec2(dot(s, uSun), dot(d, uSun)) * side * .55, clear * pow(clamp(dot(E, uSun), 0., 1.), 5.) * .9); vec3 f = n * side + normalAt * .5; float k = inversesqrt(dot(f, f)); f *= k; vGlint = vec4(dot(f, H), vec2(dot(s, H), dot(d, H)) * side * k * .9, 1. - clamp(-dot(f, E), 0., 1.));
    float sky; vSoft = softAt(at, normalAt, mix(.32, 1., open * open), sky) * air.a; vHaze = air.rgb; vLook = vec4(sun * air.a, clear, iMore.y, sky);`}
  }`;

const LEAF_FRAGMENT = `uniform highp sampler2DArray uLeaf; varying vec2 vLeaf; varying vec4 vKind; float fine;
  // The outline, sharpened to less than a pixel. Smaller versions of the picture get some extra weight, or crowns would thin out in the distance.
  vec4 leafAt(bool hard) {
    vec2 dx = dFdx(vLeaf) * ${'${SIZE}'}., dy = dFdy(vLeaf) * ${'${SIZE}'}.; fine = max(0., .25 * log2(max(dot(dx, dx) * dot(dy, dy), 1e-8))); vec4 t = textureLod(uLeaf, vec3(vLeaf, floor(vKind.x + .5)), fine - .3); float a = t.a * (1. + fine * .24) * vKind.w;
    if (hard) { if (a < .5) discard; } else { a = clamp((a - .45) / max(fwidth(a) * .75, .02) + .5, 0., 1.); if (a < .15) discard; } t.a = a; return t;
  }`;

const LEAF_LOOK = `vec4 leaf = leafAt(uSharp < .5); diffuseColor.a = leaf.a;
  float bloom = smoothstep(.66, .88, leaf.b), stalk = 1. - smoothstep(.14, .36, leaf.b); vec3 skin = textureLod(uTurn, vec2(clamp(vKind.y + (leaf.g - .5) * .55, .01, .99), vKind.z), 0.).rgb * (.12 + .92 * leaf.r); skin = mix(skin, vLook.z > 0. ? skin * .8 : vec3(.07, .055, .04), stalk);
  if (bloom > 0.) skin = mix(skin, textureLod(uTurn, vec2(vLook.z, 1.), 0.).rgb * (.45 + .75 * leaf.r) * (1. + (leaf.g - .5) * vec3(.5, -.2, .3)), bloom); skin *= mix(1., .72, uWet);`;
// The light on leaves: wrapped round the crown, shining through against the sun, and a sheen of the sky when they are wet. In a reflection the light on the whole spray will do.
const LEAF_LIGHT = `float d = vFront.x, glint = 0., sheen = .1; vec3 glow = skin * vec3(1.25, 1.2, .55) * ((1. - stalk) * vLook.y);
  if (uSharp > .5) { vec2 lean = textureLod(uSlope, vec3(vLeaf, floor(vKind.x + .5)), fine - 1.).rg * 2. - 1.; float h = dot(vGlint.yz, lean), f = clamp(vGlint.w - h * .7, 0., 1.); d += dot(vFront.yz, lean); glint = pow(clamp((vGlint.x + h) * inversesqrt(1. + .5 * dot(lean, lean)), 0., 1.), mix(14., 70., uWet)) * mix(.012, .1, uWet); sheen = (.04 + .5 * f * f * f) * mix(.06, .2, uWet); }
  float front = clamp(d * .72 + .28, 0., 1.); reflectedLight.directDiffuse = directionalLights[0].color * vLook.x * (RECIPROCAL_PI * (skin * front + glow * (clamp(.3 - d * .5, 0., 1.) * .55 + vFront.w)) + glint * front) + vSoft * ((.5 + .5 * leaf.r) * (skin + glow * .16) + sheen * vLook.w) + vHaze;`;

const WOOD_VERTEX = (deep) => `${COMMON} uniform vec4 uBark[${KINDS.length * 2}]; ${deep ? '' : `uniform float uBarkSpan[${KINDS.length}]; varying vec2 vSkin; varying vec4 vTintA, vTintB; varying vec3 vPlace;`}
  void grown(out vec3 at, out vec3 normalAt) {
    begin(); int id = int(position.z); float shown = iWhat.y, slim = shown < iMore.x ? clamp((shown - float(id)) / (shown * .2 + 1.), 0., 1.) : 1.; at = vec3(0., -900., 0.); normalAt = vec3(0., 1., 0.); if (slim <= 0. || float(id) >= iMore.x) return;
    int k = (int(iWhat.x) + id) * 5; vec4 A = row(uWood, k), B = row(uWood, k + 1), C = row(uWood, k + 2), D = row(uWood, k + 3), E = row(uWood, k + 4); bool end = position.x > .5; vec3 p = end ? B.xyz : A.xyz, d = end ? D.xyz : C.xyz; float r = (end ? B.w : A.w) * slim * iSize.w, v = end ? D.w : C.w, a = position.y * 6.28318, trunk = step(E.w, .5);
    if (E.w > 1.5 && max(A.y, B.y) * iSize.y < iMore.z) return;
    // A frame round the branch that turns along with it.
    float g = C.y + D.y >= 0. ? 1. : -1., q = -1. / (g + d.y), c = d.x * d.z * q; vec3 s = vec3(1. + g * d.x * d.x * q, -g * d.x, g * c), t = vec3(c, -d.z, g + d.z * d.z * q), round = s * cos(a) + t * sin(a);
    // The foot spreads into the roots; higher up the trunk is a little fluted.
    float turn = a * 5. + seed * 40. + .8 * sin(a * 2.), lobe = .5 + .5 * cos(turn), low = max(p.y, 0.), root = trunk * exp(-low / .16), spread = trunk * exp(-low / .7), wide = 1. + root * (.1 + .46 * lobe * lobe) + spread * .2 * (.3 + lobe) + trunk * .05 * cos(a * 3. + p.y * .7 + seed * 20.);
    float ridge = sin(turn) * (5. + 1.6 * cos(a * 2.)) * (root * .46 * lobe + spread * .1), wind; at = place(p, end ? E.y : E.x, E.z, wind) + turned(round) * r * wide;
    normalAt = turned(normalize(round + (t * cos(a) - s * sin(a)) * ridge / wide + vec3(0., 1., 0.) * r * (root * (.1 + .46 * lobe * lobe) / .16 + spread * .2 * (.3 + lobe) / .7)));
    ${deep ? '' : `vec4 first = uBark[kind * 2], second = uBark[kind * 2 + 1]; vSkin = vec2(position.y * mix(1., second.w, trunk) * uBarkSpan[kind], v * mix(2.4, 1., trunk) + E.z * .37);
    // Moss at the foot; young wood is dark and smooth.
    float young = smoothstep(.03, .01, r); const vec3 bud = vec3(.058, .04, .03); vTintA = vec4(mix(mix(first.rgb, vec3(.075, .085, .035), .3 * trunk * exp(-low / .5)) * (.86 + .28 * fract(seed * 7.)), bud, young), first.w); vTintB = vec4(mix(second.rgb, bud, young), .93);
    // Leaves all around keep out the light of the sky and of the sun. iRoom.w: the share of its leaves the tree still has.
    vec3 wood = crownSize.yzy * iSize.xyz, h = (at - iPlace.xyz - vec3(0., crownSize.x * iSize.y, 0.)) / wood, l = uSun / wood; float deep_ = max(0., 1. - dot(h, h)), k_ = dot(l, l), b_ = dot(h, l), through = deep_ > 0. ? (sqrt(b_ * b_ + k_ * deep_) - b_) / k_ : 0., thick = iRoom.w * step(4., crownSize.w);
    vPlace = vec3(mix(.92, .36, min(1., deep_ * 1.4) * thick) * mix(1., .6, trunk * exp(-low / .12)), normalAt.y * .6 - .1, .88 * thick * (1. - exp(-1.7 * through / wood.x)));`}
  }`;

// Puts a vertex shader from above into a material of Three.js.
const hook = (s, uniforms, head, deep) => {
  Object.assign(s.uniforms, uniforms); s.vertexShader = s.vertexShader.replace('void main() {', `${head}\nvoid main() {`)
    .replace('#include <begin_vertex>', deep ? 'vec3 transformed, n_; grown(transformed, n_);' : 'vec3 transformed = grownAt;').replace('#include <beginnormal_vertex>', 'vec3 grownAt, objectNormal; grown(grownAt, objectNormal);');
};

// Sprays as polygons: x is the number of the corner in uHull, z the number of the spray. With `hug` the outline of the picture is followed, which leaves less empty card to draw.
function sprayGeometry(count, hug) {
  const n = hug ? 8 : 4; const p = new Float32Array(count * n * 3); const index = [];
  for (let k = 0; k < count; k++) { for (let i = 0; i < n; i++) { p[(k * n + i) * 3] = hug ? i : 8 + i; p[(k * n + i) * 3 + 2] = k; } for (let i = 2; i < n; i++) index.push(k * n, k * n + i - 1, k * n + i); }
  return { p, index };
}
// Pieces of wood as tubes: x is the end, y how far round, z the number of the piece.
function tubeGeometry(level) {
  const p = []; const index = []; let k = 0; for (const [count, n] of level) for (let j = 0; j < count; j++, k++) { const o = p.length / 3; for (let i = 0; i <= n; i++) p.push(0, i / n, k, 1, i / n, k); for (let i = 0; i < n; i++) { const a = o + i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } return { p: new Float32Array(p), index };
}

export class Thicket {
  // plants: from grow(); foliage and skins: the painted pictures.
  constructor(plants, foliage, skins, q) {
    this.q = q; this.items = []; this.group = new THREE.Object3D(); this.plants = plants; this.found = []; this.eye = new THREE.Vector3(); this.across = new THREE.Vector3(); this.up = new THREE.Vector3(); this.frustum = new THREE.Frustum(); this.ball = new THREE.Sphere(); this.matrix = new THREE.Matrix4(); this.flowers = new Map(); const cards = []; const wood = []; const order = []; const all = Object.values(plants).flat();
    for (const P of all) {
      const S = P.sprays; P.cardBase = cards.length / 16; P.woodBase = wood.length / 20;
      for (const s of S) cards.push(...s.p, s.size, ...s.d, s.leaf + Math.min(0.99, s.open), ...s.n, s.flex + s.limb * 2, ...s.out, s.hue);
      for (const w of P.wood) wood.push(...w.a, w.r0, ...w.b, w.r1, ...w.d, w.v0, ...w.e, w.v1, w.f0, w.f1, w.limb, w.order);
      const front = Array.from({ length: WAYS }, (_, k) => { const a = (k / WAYS) * 2 * Math.PI; const c = Math.sin(a); const d = Math.cos(a); const far = S.map((s) => s.c[0] * c + s.c[2] * d); return S.map((_, i) => i).sort((i, j) => far[j] - far[i]); });
      P.orders = CUTS.map((cut) => { if (cut > S.length * 2.2 && cut > 12) return null; return front.map((list) => { const at = order.length; let n = 0; for (const i of list) if (i < cut) { order.push(i); n++; } for (; n < cut; n++) order.push(65535); return at; }); });
      P.cut = Math.max(0, P.orders.findIndex((o) => o)); P.radius = Math.hypot(P.wide, P.high * 0.5) * 1.12;
    }
    const h = Math.ceil(order.length / 1024); const ranks = new Uint16Array(h * 1024); ranks.set(order); const sorted = new THREE.DataTexture(ranks, 1024, h, THREE.RedIntegerFormat, THREE.UnsignedShortType); sorted.internalFormat = 'R16UI'; sorted.needsUpdate = true;
    const calm = 0.86; const ramp = this.ramp = new THREE.DataTexture(new Uint8Array(64 * 4 * (KINDS.length + 1)), 64, KINDS.length + 1); ramp.image.data.set(KINDS.flatMap((k) => { const C = LOOKS[k].turn[0].map((c) => { const v = [c >> 16, (c >> 8) & 255, c & 255]; const l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11; return v.map((e) => l + (e - l) * calm); }); return Array.from({ length: 64 }, (_, i) => { const t = (i / 63) * 3; const j = Math.min(2, Math.floor(t)); return [0, 1, 2].map((e) => C[j][e] + (C[j + 1][e] - C[j][e]) * (t - j)).concat(255); }).flat(); })); ramp.colorSpace = THREE.SRGBColorSpace; ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;
    const hull = foliage.cards.flatMap((c) => { const P = [...c.hull, [-1, -1], [1, -1], [1, 1], [-1, 1]]; return Array.from({ length: 6 }, (_, i) => new THREE.Vector4(...P[i * 2], ...P[i * 2 + 1])); }); const size = foliage.leaf.image.width;
    this.sharp = { value: 1 }; // 0 in a reflection
    this.sun = new THREE.Vector3(0.4, 0.8, 0.45); const crowns = KINDS.map((k) => plants[k][0]).map((P) => [P.middle[1], P.wide, P.deep, P.high]);
    const shared = { uCards: { value: table(cards) }, uWood: { value: table(wood) }, uOrder: { value: sorted }, uCrown: { value: vec(crowns) }, uTime: U.time, uRain: U.rain, uWet: U.wet, uSharp: this.sharp, uSun: { value: this.sun }, uHull: { value: hull }, uCard: { value: foliage.cards.map((c) => new THREE.Vector2(c.wide, c.tall)) }, uLeaf: { value: foliage.leaf }, uSlope: { value: foliage.slope }, uTurn: { value: ramp } };
    const barks = KINDS.flatMap((k) => { const s = LOOKS[k]; const skin = s.skin ?? 0; const [a, b] = s.bark ?? [0x5a5044, 0x59603f]; return [[...rgb(a), skin], [...rgb(b), Math.max(1, Math.round((6.283 * (s.girth ?? 0.03) * 1.1) / SPAN[skin][0]))]]; });
    const timber = { ...shared, uSkins: { value: skins.map }, uBark: { value: vec(barks) }, uBarkSpan: { value: KINDS.map((k) => SPAN[LOOKS[k].skin ?? 0][0]) } }; const leafHead = LEAF_FRAGMENT.replaceAll('${SIZE}', size);
    const standard = (o, compile) => { const m = new THREE.MeshStandardMaterial(o); m.onBeforeCompile = compile; return m; };
    this.leaves = standard({ side: THREE.DoubleSide, fog: false, alphaToCoverage: q.samples > 0 }, (s) => {
      hook(s, shared, LEAF_VERTEX(false, hull.length)); s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform highp sampler2DArray uSlope; uniform sampler2D uTurn; uniform float uWet, uSharp; varying vec4 vFront, vGlint, vLook; varying vec3 vSoft, vHaze;\n${leafHead}\nvoid main() {`)
        .replace('#include <color_fragment>', LEAF_LOOK).replace(/#include <normal_fragment_begin>[^]*#include <lights_fragment_end>/, LEAF_LIGHT);
    });
    // Wood is too rough to mirror anything.
    this.timber = standard({ roughness: 1 }, (s) => { hook(s, timber, WOOD_VERTEX(false)); skinShader(s, timber); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>\n#undef RE_IndirectSpecular'); });
    const depth = (compile) => { const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = compile; return m; };
    const leafDepth = depth((s) => { hook(s, shared, LEAF_VERTEX(true, hull.length), true); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${leafHead}`).replace('#include <alphatest_fragment>', 'leafAt(true);'); }); const woodDepth = depth((s) => hook(s, timber, WOOD_VERTEX(true), true));

    // Draw calls: sprays that hug their outline, plain cards, wood, and the same again for the shadows.
    this.spare = new THREE.MeshBasicMaterial(); const mesh = ({ p, index }, room, material, shade) => {
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(index); const data = new THREE.InstancedInterleavedBuffer(new Float32Array(room * STRIDE), STRIDE); data.setUsage(THREE.DynamicDrawUsage); ['iPlace', 'iSize', 'iWhat', 'iRoom', 'iMore'].forEach((name, i) => g.setAttribute(name, new THREE.InterleavedBufferAttribute(data, 4, i * 4)));
      const m = new THREE.Mesh(g, material); m.renderOrder = -0.5; m.userData = { data, room, n: 0, tris: index.length / 3 }; m.matrixAutoUpdate = false;
      if (shade) { m.castShadow = true; m.customDepthMaterial = shade; m.intersectsFrustum = () => this.shading && m.userData.n > 0; } else { m.frustumCulled = false; m.receiveShadow = true; } this.group.add(m); return m;
    };
    this.hug = CUTS.map((c, i) => mesh(sprayGeometry(c, true), [24, 160, 200, 256, 640, 400, 900][i], this.leaves)); this.flat = CUTS.map((c, i) => (c > 300 ? null : mesh(sprayGeometry(c, false), [0, 0, 500, 1400, 1800, 2200, 1200][i], this.leaves)));
    this.tubes = WOOD.map((w, i) => { const m = mesh(tubeGeometry(w), [20, 60, 260, 1600][i], this.timber); m.userData.pieces = pieces(w); return m; }); this.shadeLeaves = mesh(sprayGeometry(CUTS[3], false), 700, this.spare, leafDepth); this.shadeWood = mesh(tubeGeometry(WOOD_SHADE), 400, this.spare, woodDepth); this.shadeWood.userData.pieces = pieces(WOOD_SHADE); this.drawn = [...this.hug, ...this.flat, ...this.tubes].filter(Boolean);
    // Three.js calls update() on this group once per picture, before it looks at the children; the last child marks the start of the shadows.
    this.group.isLOD = true; this.group.autoUpdate = true; this.group.update = (camera) => this.select(camera); const last = new THREE.Object3D(); last.isLOD = true; last.autoUpdate = true; last.update = () => { this.shading = true; }; this.group.add(last); this.shading = false;
  }

  // o: yaw, size (or [across, up, deep]), leaf (size of the sprays), stage (how far into autumn, 0 to 1), full (share of the leaves that is left), seed, which
  // (a certain example), wall [x, z, share]: direction of a wall and how much of the crown fits on that side; lift: metres below which nothing hangs; bloom:
  // colour of the flowers; reach: metres from where it is seen, less on lower quality, where a hedge soon makes do with the picture on its skin.
  add(kind, x, y, z, o = {}) {
    const list = this.plants[kind]; const seed = o.seed ?? 0; const P = list[o.which ?? Math.floor(seed * 7919) % list.length]; const s = o.size ?? 1; const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
    const t = { P, x, y, z, yaw: o.yaw ?? seed * 6.283, sx, sy, sz, k: o.leaf ?? (sx + sy + sz) / 3, stage: o.stage ?? LOOKS[kind].turn[1], lift: o.lift ?? -9, full: o.full ?? 1, seed: (seed * 13.7) % 1, wall: o.wall ?? [0, 0, 1], bloom: this.flower(o.bloom ?? LOOKS[kind].bloom), reach: P.tree ? 1e9 : (o.reach ?? 60) * (P.look.hedge ? this.q.detail : 0.5 + 0.5 * this.q.detail), kind: P.kind }; this.items.push(t); return t;
  }
  // Colours of flowers lie in the last row of the ramp; returns where.
  flower(hex) {
    if (hex === undefined) return 0; if (!this.flowers.has(hex)) { const i = this.flowers.size % 64; this.ramp.image.data.set([hex >> 16, (hex >> 8) & 255, hex & 255, 255], (KINDS.length * 64 + i) * 4); this.flowers.set(hex, (i + 0.5) / 64); } return this.flowers.get(hex);
  }
  // Sorts everything into squares of 32 m and works out what never changes.
  settle() {
    const cells = new Map();
    this.items.forEach((t) => {
      t.r = P_RADIUS(t); t.cy = t.y + t.P.high * t.sy * 0.5; t.n = Math.max(1, t.P.sprays.length * t.full);
      const k = `${Math.floor(t.x / 32)},${Math.floor(t.z / 32)},${t.reach > 1e8 ? 1 : 0}`; if (!cells.has(k)) cells.set(k, { list: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, top: 0, reach: 0 }); const c = cells.get(k); c.list.push(t); c.x0 = Math.min(c.x0, t.x - t.r); c.x1 = Math.max(c.x1, t.x + t.r); c.z0 = Math.min(c.z0, t.z - t.r); c.z1 = Math.max(c.z1, t.z + t.r); c.top = Math.max(c.top, t.y + t.P.high * t.sy * 1.05); c.reach = Math.max(c.reach, t.reach);
    });
    this.cells = [...cells.values()]; for (const c of this.cells) c.ball = new THREE.Sphere(new THREE.Vector3((c.x0 + c.x1) / 2, c.top / 2, (c.z0 + c.z1) / 2), Math.hypot(c.x1 - c.x0, c.top, c.z1 - c.z0) / 2); this.keys = new Float64Array(this.items.length);
  }
  // What stands within `limit` metres of the eye and passes the test, nearest first, as numbers: distance times 32 in the high bits, place in this.found in the low ones.
  gather(limit, trees, test) {
    const { found, keys, eye, ball } = this; let n = 0;
    for (const c of this.cells) {
      const dx = Math.max(c.x0 - eye.x, 0, eye.x - c.x1); const dz = Math.max(c.z0 - eye.z, 0, eye.z - c.z1); const d = Math.sqrt(dx * dx + dz * dz); if (d > limit || d > c.reach || (trees && c.reach < 1e8) || !test(c.ball)) continue;
      for (const t of c.list) { ball.center.set(t.x, t.cy, t.z); const far = ball.center.distanceTo(eye); if (far > t.reach || far > limit + t.r) continue; ball.radius = t.r; if (!test(ball)) continue; found[n] = t; keys[n] = Math.floor(far * 32) * 65536 + n; n++; }
    }
    return keys.subarray(0, n).sort();
  }
  // One more copy in a draw call. base: where the plant starts in its table, shown: how many sprays or pieces. For leaves, order: where their order starts, and more:
  // how much larger they are; for wood, order: the share of the leaves round it, and more: how many pieces there are.
  put(m, t, base, shown, order, more) {
    const u = m.userData; if (u.n >= u.room) return false; const a = u.data.array; let i = u.n++ * STRIDE; const { wall } = t; a[i++] = t.x; a[i++] = t.y; a[i++] = t.z; a[i++] = t.yaw; a[i++] = t.sx; a[i++] = t.sy; a[i++] = t.sz; a[i++] = t.k * t.fade;
    a[i++] = base; a[i++] = shown; a[i++] = t.stage; a[i++] = t.kind + t.seed * 0.999; a[i++] = wall[0]; a[i++] = wall[1]; a[i++] = wall[2]; a[i++] = order; a[i++] = more; a[i++] = t.bloom; a[i++] = t.lift; a[i] = t.full; return true;
  }
  // The leaves go into the smallest draw call with enough sprays, sorted for the side they are seen from.
  putLeaves(t, count, hug, main) {
    const { P } = t; const way = (Math.round(((Math.atan2(this.eye.x - t.x, this.eye.z - t.z) - t.yaw) / (2 * Math.PI)) * WAYS) + WAYS * 4) % WAYS; const more = main ? Math.min(3.4, (t.n / count) ** 0.46) : Math.min(2.6, (t.n / count) ** 0.36); let i = CUTS.length - 1; while (i > P.cut && CUTS[i] < count) i--;
    for (; i < CUTS.length; i++) if (P.orders[i] && this.put(hug ? this.hug[i] : this.flat[i] ?? this.hug[i], t, P.cardBase, Math.min(count, CUTS[i]), P.orders[i][way], more)) return;
  }
  putWood(t, count) { const { tubes } = this; let i = tubes.length - 1; while (i > 0 && tubes[i].userData.pieces < count) i--; for (; i < tubes.length; i++) if (this.put(tubes[i], t, t.P.woodBase, Math.min(count, tubes[i].userData.pieces), t.full, t.P.wood.length)) return; }
  // Chooses what the next picture shows, and with how many sprays.
  select(camera) {
    const { eye, frustum, q, sun, drawn } = this; const main = camera.layers.isEnabled(1); this.sharp.value = main ? 1 : 0; this.shading = false; eye.setFromMatrixPosition(camera.matrixWorld); frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    if (!this.light) this.group.parent.parent.traverse((o) => { if (o.isDirectionalLight) this.light ??= o; }); const aim = this.light.target.position; sun.copy(this.light.position).sub(aim).normalize();
    for (const m of drawn) m.userData.n = 0;
    // A reflection makes do with much less.
    const sharp = q.detail * camera.projectionMatrix.elements[5] * 0.58 * (main ? 1 : 0.32); const most = main ? 1e4 : 160;
    for (const key of this.gather(main ? 1e9 : 120, !main, (o) => frustum.intersectsSphere(o))) {
      const t = this.found[key % 65536]; const far = Math.floor(key / 65536) / 32; const { P } = t; const own = (P.tree ? FULL * Math.max(0.8, t.sx) : P.look.hedge ? 15 : 5 + 7 * P.high * t.sy) * sharp; t.fade = Math.min(1, (t.reach - far) / (t.reach * 0.2));
      // On a hedge and in a thin crown every spray is seen by itself: they may not grow so much, and more of them stay.
      const grown = main && (P.look.hedge || t.full < 1) ? Math.max(1.3, P.tree ? far / 60 / sharp : 0) : 0; const least = grown ? t.n / grown ** 2.17 : P.tree ? 24 : 5;
      const count = Math.min(t.n, most, Math.max(least, t.n * (own / Math.max(own, far - t.r * 0.5)) ** 1.1)); this.putLeaves(t, count, main && far < HUG[+P.tree], main); const w = P.tree || far < 25 ? P.wood.length : 0; if (w) this.putWood(t, Math.min(w, most / 8, Math.max(P.tree ? 12 : 4, w * Math.min(1, ((t.full < 1 ? 2 : 1) * own * TWIGS) / FULL / far) ** 1.4)));
    }
    for (const m of drawn) { this.send(m); m.visible = m.userData.n > 0; }
    if (!main) return;
    // Shadows: whatever can throw one into the box round the sun's view.
    const across = this.across.set(sun.z, 0, -sun.x).normalize(); const up = this.up.crossVectors(sun, across); const half = this.light.shadow.camera.right; const inBox = ({ center: c, radius: r }) => Math.abs(across.dot(c) - across.dot(aim)) < half + r && Math.abs(up.dot(c) - up.dot(aim)) < half + r;
    const { shadeLeaves: A, shadeWood: B } = this; A.userData.n = B.userData.n = 0;
    for (const key of this.gather(40 + 70 * q.detail, false, inBox)) {
      const t = this.found[key % 65536]; const far = Math.floor(key / 65536) / 32; const { P } = t; if (!P.tree && (far > 30 || P.high * t.sy < 0.5)) continue; const cut = P.orders[3] ? 3 : 4; if (!P.orders[cut]) continue; const count = Math.min(t.n, CUTS[cut], P.tree ? Math.max(30, 108 * Math.min(1, 34 / far)) : 20);
      t.fade = 1; this.put(A, t, P.cardBase, count, P.orders[cut][0], Math.min(3, (t.n / count) ** 0.46)); if (P.tree) this.put(B, t, P.woodBase, B.userData.pieces, 0, P.wood.length);
    }
    this.send(A); this.send(B);
  }
  send(m) { const { data, n } = m.userData; m.geometry.instanceCount = n; if (n) { data.clearUpdateRanges(); data.addUpdateRange(0, n * STRIDE); data.needsUpdate = true; } }
}
const P_RADIUS = (t) => t.P.radius * Math.max(t.sx, t.sy, t.sz);
