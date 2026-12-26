// What the landmarks are made of, and the yard where their parts are gathered until the whole city is put together. Masonry, slate and
// concrete come from the same painted cloths as those of the houses, and so do the windows with rooms behind them.
import * as THREE from 'three';
import { Glow } from './buildings.js';
import { NOISE, U } from './materials.js';
import { CLOTH, SPANS } from './fabrics.js';
import { Iron, Solid, Walls, skin } from './mason.js';
import { Craft, Heap, Twin, circle } from './craft.js';

// Surfaces the houses do not have. PANEL is cladding in sheets of 1.25 m, metal 1 for sheets of twice that size. For painted steel (COAT to STENCIL) the metal
// value says how rusty it is; FLUTED has upright folds, STENCIL is lettering sprayed on it, light or dark by its glow. What follows is no cloth at all: PRINT is a
// full-colour picture of the sheet; LEADED and PANE are church and modern glass, their glow is the light behind it; SEATS is a row of folding seats, with the number
// of the row as its height. (Numbers up to 17 are left to the cloths; the shader counts on this order.)
export const OWN = { PANEL: 18, CANVAS: 19, GRASS: 20, COAT: 21, RIVETS: 22, HULL: 23, FLUTED: 24, STENCIL: 25, PRINT: 26, MURAL: 27, LEADED: 28, PANE: 29, ROPE: 30, SEATS: 31 };
const K = { ...CLOTH, ...OWN };
export const coat = (color, rust = 0.2, rough = 0.5, glow = 0) => skin(color, K.COAT, rough, rust, glow);
export const cloth = (color, name, rough = 0.85, metal = 0, glow = 0) => skin(color, K[name], rough, metal, glow);
export const print = (glow = 0, rough = 0.45) => skin(0xffffff, K.PRINT, rough, 0, glow);

// Floodlight for Craft.lit(): a near the lamps at height y0, fading over some d metres to b.
export const uplight = (a, d, b = 0.08, y0 = 0) => (y) => b + a * Math.exp(-Math.max(0, y - y0) / d);

// Direct3D works out what is in a small if anyway and then throws it away. A loop of one round at most it really skips, as long as everything in it hangs on
// the number of the round: nil, which is 0, is there to be added to what the code starts from. (It must not look like a whole number, or fract() goes outside.)
const when = (test, code) => `for (int go = ${test} ? 0 : 1; go < 1; go++) { float nil = float(go) * .37; ${code} }`;

// What is the same all over a face is worked out per vertex. vSkin: kind, roughness, metal or rust, light; vLay: repeats of the cloth per metre, which cloth, floodlight;
// vLie: how level it lies, how steep it stands, whether it faces east or west, dots of the cloth per metre (their logarithm). None is declared flat: Direct3D would add a
// step to every triangle for that.
const VERTEX = `attribute vec4 tint, skin; varying vec3 vW; varying vec2 vRun; varying vec4 vTint, vSkin, vLay, vLie; uniform float uNight, uFine; ${SPANS}
  vec3 linear(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }`;
const PLACE = `mat4 whole = modelMatrix;
  #ifdef USE_INSTANCING
    whole = whole * instanceMatrix;
  #endif
  vW = (whole * vec4(position, 1.)).xyz; vec3 out_ = normalize(mat3(whole) * normal); vRun = uv; vTint = vec4(linear(tint.rgb), tint.a);
  vec4 made = skin * 255.; int code = int(made.x + .5), k = code & 31, layer = k < 18 ? (k == ${K.PAINTED} ? ${K.OLD} : k == ${K.STRIPES} ? ${K.PLAIN} : k) : k == ${K.CANVAS} ? ${K.FELT} : ${K.PLASTER};
  vSkin = vec4(k, skin.yz, k == ${K.STENCIL} ? skin.w : made.w < 127.5 ? made.w / 32. : (made.w - 128.) / 32. * uNight); vLay = vec4(1. / SPAN[layer], layer, float(code >> 5) / 7. * uNight);
  vLie = vec4(smoothstep(.86, 1., out_.y), 1. - smoothstep(.55, .9, abs(out_.y)), step(abs(out_.z) + .001, abs(out_.x)), uFine + .5 * log2(vLay.x * vLay.y));`;
const HEAD = `uniform mat4 modelMatrix; uniform highp sampler2DArray uCloth; uniform sampler2D uPrint, uMural; uniform float uNight, uWet, uTime, uFine, uGlimpse;
  varying vec3 vW; varying vec2 vRun; varying vec4 vTint, vSkin, vLay, vLie; ${NOISE} ${SPANS}
  float gRough = .9, gMetal = 0., gShade = 1., gPane = 0.; bool gInside = false; vec3 gN = vec3(0., 0., 1.), gGlow = vec3(0.), gE, gF; vec2 gX, gY;
  vec3 h32(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .103, .0973)); q += dot(q, q.yxz + 33.33); return fract((q.xxy + q.yzz) * q.zyx); }
  // Which way vnoise goes up.
  vec2 uphill(vec2 p) {
    vec2 i = floor(p), f = p - i, u = f * f * (3. - 2. * f); float a = h12(i), b = h12(i + vec2(1., 0.)), c = h12(i + vec2(0., 1.)), d = h12(i + 1.);
    return vec2(mix(b - a, d - c, u.y), mix(c - a, d - b, u.x)) * 6. * f * (1. - f);
  }
  // How much of a pixel w wide lies nearer than r to a line at distance d.
  float line(float d, float r, float w) { return clamp((r - d) / max(w, 1e-5) + .5, 0., 1.); }
  // Streaks of dirt on what stands, and paler and darker places.
  float worn(vec4 W, float steep, float much) { return (.88 + .24 * W.r) * (1. - much * smoothstep(.55, 1., W.g) * steep); }`;
// How the place on a surface and the surface itself change from pixel to pixel.
const WAYS = 'gX = dFdx(vRun); gY = dFdy(vRun); gE = -dFdx(vViewPosition); gF = -dFdy(vViewPosition); vec2 px = abs(gX) + abs(gY); float own = vSkin.y; vec3 c = vTint.rgb;';
const LOOK = `${WAYS} int k = int(vSkin.x + .5); float extra = vSkin.z, light = vSkin.w, level = vLie.x, steep = vLie.y;
  // In the mirror of a wet street nobody sees how a surface is made: there it has one colour.
  bool steel = k >= ${K.COAT} && k <= ${K.STENCIL}, even = k >= ${K.PRINT}, glimpse = uGlimpse > .5 && k < ${K.STENCIL};
  // Weather runs down steel whichever way it faces, and lies on what is level.
  vec2 at = vRun, drip = vRun; if (steel) { vec3 here = vW - modelMatrix[3].xyz; drip = vLie.z > .5 ? here.zx : here.xz; if (steep > .606) drip = vec2(drip.x * .8, here.y); if (k == ${K.STENCIL}) at = drip; }
  // Masonry and wood are read with all the care that a slanting view takes, up to sixteen samples. For stains and for the grain of paint one will do, which is as sharp as
  // the size of a pixel out there allows: the logarithm of its metres, the average of both directions.
  float size = .25 * log2(max(dot(gE, gE) * dot(gF, gF), 1e-24)); vec4 t = vec4(.5), W = vec4(.5, .4, .5, 0.);
  if (glimpse) even = true; else if (k < 18) t = textureGrad(uCloth, vec3(at * vLay.xy, vLay.z), gX * vLay.xy, gY * vLay.xy); else if (!even) t = textureLod(uCloth, vec3(at * vLay.xy, vLay.z), size + vLie.w);
  if (!even) W = textureLod(uCloth, vec3(drip / SPAN[${K.WEATHER}] + own * 7.9, ${K.WEATHER}.), size + uFine - .5 * log2(SPAN[${K.WEATHER}].x * SPAN[${K.WEATHER}].y));/*paint*/
  float v = t.r - .5, wet = uWet * (1. - .65 * (1. - W.b) * (1. - level)), foot = exp(-max(vW.y - .1, 0.) * 1.3), glaze = 0., f = 1.; gN.xy = t.gb * 2.0079 - 1.0079; gRough = own; if (k < 18) gMetal = extra;
  if (glimpse) f = .86;
  else if (k < 18) {
    gN.xy *= clamp(-3.3 - size, 0., 1.); // nobody sees the relief of a cloth of which a pixel covers a brick
    if (k == ${K.PAINTED}) f = (1. + v * .5) * (1. - t.a * .2);
    else if (k == ${K.BRICK} || k == ${K.OLD}) c = mix(max(c * (1. + v * vec3(1.7, 2.1, 2.2)), 0.), vec3(.27, .25, .215), t.a * .85);
    else f = max(1. + v * 2., 0.) * (1. - t.a * .22);
    // Concrete shows the seams of its formwork, and the holes of the ties that held it together.
    ${when(`k == ${K.CONCRETE}`, `vec2 g = at / vec2(2.5, 1.25) + nil, d = .5 - abs(fract(g) - .5), h = (fract(g * vec2(2., 1.)) - .5) * 1.25;
      f *= (.95 + .1 * h12(floor(g))) * (1. - .3 * max(line(d.x, .0025, px.x / 2.5), line(d.y, .005, px.y / 1.25))) * (1. - .45 * line(length(h), .022, px.x));`)}
    // Rain runs down masonry in dark streaks, soot stays under ledges, and moss grows near the ground and on what lies level.
    if (k == ${K.OLD} || k == ${K.BRICK} || k == ${K.STONE} || k == ${K.CONCRETE}) {
      f *= 1. - (k == ${K.CONCRETE} ? .05 : .24) * smoothstep(.42, .95, W.g) * steep;
      c = mix(c, c * vec3(.5, .62, .3) + vec3(.004, .008, .002), clamp(foot * (.15 + W.b) * .62 + level * smoothstep(.45, .8, W.r) * .5, 0., .6));
    }
    if (gMetal < .9) f *= worn(W, steep, k == ${K.CONCRETE} ? .07 : .16);
  } else if (steel) {
    // Paint that is no longer new: rust comes through where water stays, and runs down from there.
    if (k == ${K.STENCIL}) { float m = textureGrad(uPrint, vRun, gX, gY).g; c = mix(c, vec3(vSkin.w), smoothstep(.3, .7, m) * (.96 - .8 * smoothstep(.62, .8, W.r * .6 + t.r * .4))); light = 0.; }
    float q = W.r * .5 + W.g * .62 + v * 1.1 + (t.g + t.b - 1.) * .3, bare = smoothstep(1.2 - extra * .75, 1.27 - extra * .75, q) * step(.01, extra), run = smoothstep(.75 - extra * .5, 1.35 - extra * .6, W.g + W.r * .3) * extra;
    gN.xy *= (.22 + bare * .6) * clamp(-5.7 - size, 0., 1.);
    if (k == ${K.HULL}) {
      gN.xy -= uphill(vRun * vec2(.75, .5)) * .066; vec2 s = vec2(vRun.x / 7.5 + floor(vRun.y / 2.05) * .37, vRun.y / 2.05), d = abs(fract(s) - .5);
      float seam = max(line(.5 - d.x, .0022, px.x / 7.5), line(.5 - d.y, .007, px.y / 2.05)); c *= 1. - .3 * seam; bare = max(bare, seam * step(.72, W.g + W.b * .5) * extra);
    }
    ${when(`k == ${K.RIVETS}`, `vec2 p = vRun + nil; float w = px.x + nil, clear = 1. - smoothstep(.25, .7, w / .12); p.x = (fract(p.x / .12) - .5) * .12; float d = length(p) / .021;
      if (d < 1.) gN.xy += p / .021 * 1.1 * clear; c *= 1. - .3 * line(abs(d - 1.1), .16, w / .021) * clear;`)}
    ${when(`k == ${K.FLUTED}`, `float w = px.x / .278 + nil, x = fract(vRun.x / .278 + nil) - .5, g = abs(x) * 2., fade = 1. - smoothstep(.25, .9, w);
      gN.x += smoothstep(.26, .32, g) * smoothstep(.78, .72, g) * sign(x) * 1.1 * fade; c *= mix(.82, mix(.68, 1., smoothstep(.76, .26, g)), fade);`)}
    c *= (1. + v * .3) * (1. - run * vec3(.285, .45, .5625)); c = mix(c, mix(vec3(.075, .03, .014), vec3(.21, .085, .032), t.r), bare); gRough = mix(own, .88, max(bare, run * .5));
  } else if (k == ${K.PANEL}) {
    vec2 g = vRun / 1.25, i = floor(g), d = .5 - abs(fract(g) - .5); vec3 h = h32(i); float joint = max(line(d.x, .011, px.x / 1.25), line(d.y, .011, px.y / 1.25));
    f = (.94 + .12 * h.x) * (1. + v * .16) * (1. - .55 * joint) * worn(W, steep, .16); gN.xy = gN.xy * .12 + (h.yz - .5) * (.022 + .022 * extra);
  } else if (k == ${K.MURAL}) {
    // Tiles of about two metres, none of which hangs quite straight.
    vec2 g = vRun * 38., d = abs(fract(g) - .5), w = px * 38.; gInside = true; c = textureGrad(uMural, vRun, gX, gY).rgb; f = 1. - .45 * max(line(.5 - d.x, .008, w.x), line(.5 - d.y, .008, w.y)); gN.xy = (h32(floor(g)).xy - .5) * 2.2;
  } else if (k == ${K.PRINT}) { c = textureGrad(uPrint, vRun, gX, gY).rgb; gN.xy = vec2(0.); }
  else if (k == ${K.PANE}) {
    glaze = 1.; float room = .55 + .45 * h12(floor(vRun / vec2(1.3, 2.6)));
    // In a tilted cube (metal above 0) you see homes behind the glass: level floors, a globe lamp, cupboards along the walls.
    if (extra > 0.) {
      vec3 N = inverseTransformDirection(normalize(vNormal), viewMatrix), V = normalize(vW - cameraPosition); float l = length(N.xz); vec3 I = vec3(-N.x, 0., -N.z) / l; vec2 g = vec2(dot(vW, vec3(I.z, 0., -I.x)) / 3.6, (vW.y - .6) / 2.9), id = floor(g), half_ = vec2(1.8, 1.45);
      vec3 r = vec3(dot(V, vec3(I.z, 0., -I.x)), V.y, dot(V, I)), p = vec3((g - id - .5) * half_ * 2., 0.); p.z = p.y * N.y / l; vec2 s = (sign(r.xy) * half_ - p.xy) / (r.xy + step(abs(r.xy), vec2(1e-4)) * 1e-3); float back = r.z > .01 ? (3. - p.z) / r.z : 99., e = min(back, min(s.x, s.y));
      vec3 q = p + r * e, bulb = vec3(0., .7, 1.4), m = bulb - p; float h = h12(id + 7.), w = floor((e == back ? q.x : q.z) / .62 + h * 9.); room = .22 + 1.15 / (1. + dot(q - bulb, q - bulb) * .7);
      if (e == s.y) room *= r.y < 0. ? .5 : 1.; else if (q.y < -.75 + 1.25 * step(.62, h12(vec2(w, h * 31.)))) room *= .3 + .3 * h12(vec2(w, h)); else if (h12(vec2(w + 4., h)) > .7 && abs(q.y - .1) < .32) room *= .55; room += 2.2 * smoothstep(.19, .14, length(m - r * dot(m, r))) * step(0., dot(m, r));
    }
    // By day too some light falls into the room behind it.
    gGlow = (c * light + vec3(.036, .034, .031) * (1. - uNight)) * room; light = 0.; c *= .05; gN.xy = (vec2(vnoise(vRun * .8), vnoise(vRun * .8 + 9.)) - .5) * .02;
  } else if (k == ${K.LEADED}) {
    // Little panes in lead, each a bit crooked, so that they catch the sky one by one.
    vec2 g = vec2(vRun.x + vRun.y * .62, vRun.x - vRun.y * .62) / .13, i = floor(g), j = .5 - abs(fract(g) - .5); float w = max(fwidth(g.x), fwidth(g.y)), blur = smoothstep(.5, 1.5, w), lead = mix(max(line(j.x, .045, w), line(j.y, .045, w)), .18, blur); vec3 h = h32(i);
    vec3 pane = h.x < .62 ? vec3(.92, .8, .5) : h.x < .74 ? vec3(.8, .1, .05) : h.x < .86 ? vec3(.09, .22, .75) : h.x < .94 ? vec3(.95, .5, .06) : vec3(.12, .5, .22); pane = mix(pane, vec3(.8, .6, .36), .25 + .65 * blur) * c * 1.6;
    glaze = 1. - lead; gGlow = pane * light * glaze * (.55 + .45 * h.y) * (.7 + .5 * vnoise(vRun * .7)); c = mix(pane * .022, vec3(.04, .042, .045), lead); light = 0.; gN.xy = (h.xy - .5) * .26 * (1. - blur); gRough = mix(.5, .08 + .2 * blur, glaze);
  } else if (k == ${K.SEATS}) {
    float n = vRun.x / .5, q = fract(n) - .5, y = fract(vRun.y), row = floor(vRun.y), w = px.x / .5, near_ = 1. - smoothstep(.4, 1.2, w), seat = line(abs(q), .4 - .12 * smoothstep(.7, 1., y), w); c = mix(c, vec3(.78, .8, .78), step(.6, vnoise(vec2(floor(n) * .11, row * .42)))) * (.8 + .35 * h12(vec2(floor(n), row)));
    c = mix(c, vec3(.06), (1. - seat) * near_ + .16 * (1. - near_)) * (.45 + .55 * y); gN.xy = vec2(q * 1.1 * near_, 0.);
  } else if (k == ${K.CANVAS}) { f = (1. + v * .3) * worn(W, steep, .16); gN.xy *= .3; }
  else if (k == ${K.ROPE}) { float a = vRun.y * 70. + vRun.x * 90., fade = 1. - smoothstep(.6, 2., fwidth(a)); gN.xy = vec2(cos(a) * .7 * fade, 0.); f = 1. - .35 * fade * (.5 - .5 * sin(a)); }
  else {
    // A pitch of 82 by 46 metres round the origin: mown in stripes, worn before the goals, with chalk lines.
    vec2 q = abs(vRun); float m = sin(vRun.x * .5712), in_ = step(max(q.x - 42.5, q.y - 24.5), 0.), box = 27.5 - q.x, bald = exp(-dot((q - vec2(39.5, 0.)) * vec2(.4, .22), (q - vec2(39.5, 0.)) * vec2(.4, .22))) + .5 * exp(-dot(vRun, vRun) * .06);
    c *= (1. + .16 * in_ * clamp(m / max(fwidth(m), .04), -1., 1.)) * (.72 + .3 * vnoise(vRun * .23) + .35 * vnoise(vRun * 2.1)) * (1. + v * .9) * mix(1., .7 + .6 * vnoise(mat2(.8, .6, -.6, .8) * vRun * 34.), clamp(-3.2 - size, 0., 1.)); c = mix(c, vec3(.17, .13, .07), clamp(bald * (.3 + vnoise(vRun * .9)), 0., .7)); gN.xy *= .8;
    float d = min(abs(max(q.x - 41., q.y - 23.)), abs(length(vRun) - 7.6)); d = min(d, max(length(vRun) - .1, 0.)); d = min(d, max(length(q - vec2(31.5, 0.)) - .1, 0.));
    if (max(q.x - 41., q.y - 23.) < 0.) { d = min(d, vRun.x * sign(vRun.x)); d = min(d, abs(max(box, q.y - 16.5))); d = min(d, abs(max(36.6 - q.x, q.y - 7.6))); d = min(d, abs(length(q - vec2(41., 23.)) - 1.)); if (box > 0.) d = min(d, abs(length(q - vec2(31.5, 0.)) - 7.6)); }
    c = mix(c, vec3(.72, .74, .7), line(d, .06, max(px.x, px.y) * .7) * .9);
  }
  c *= f * (1. - .3 * wet * (1. - glaze)); if (glaze < .5) gRough = mix(gRough, min(gRough, mix(.56, .28, level)), wet * .75);
  gPane = glaze; gShade = vTint.a * (1. - .25 * foot); gGlow += c * light; diffuseColor.rgb = c;`;
// Glass, water and pictures that move do without all that: they only need to know where they are.
const BARE = `${WAYS} gShade = vTint.a;`;
// The relief: gN leans over in the directions in which the place on the surface, in metres, goes up. (Where that cannot be told, the surface stays as it is.)
const RELIEF = when('uGlimpse < .5 && (gN.x != 0. || gN.y != 0.)', `vec3 e = gE + nil, across = cross(gF + nil, normal), along = cross(normal, e);
  normal = normalize(normal * (max(abs(dot(e, across)), 1e-14) * gN.z) + across * dot(gX, gN.xy) + along * dot(gY, gN.xy));`);
// Floodlight comes from below, and so does a little of what the street throws back. Metal shows the lamps themselves, where it mirrors what lies at its foot.
const NIGHT = `float up = dot(normal, viewMatrix[1].xyz), spot = vLay.w * vTint.a * min(1.1, .1 + .85 * max(.62 - up, 0.)); if (gMetal > .5) spot *= .25 + 2.6 * pow(max(-dot(reflect(-normalize(vViewPosition), normal), viewMatrix[1].xyz), 0.), 3.);
  totalEmissiveRadiance += gGlow + diffuseColor.rgb * (vec3(1., .66, .38) * spot + hemisphereLights[0].skyColor * (.18 * max(-up, 0.) * vTint.a * (1. - gPane)));`;
// Sun and lamps are worked out for every pixel, but many lie in the shade, face the other way or are out of reach: those skip it. The picture stays the same.
// (Read when a shader is made, because light.js adds its own lamps to this block.)
const lights = () => {
  const falls = 'directLight.visible && directLight.color.g > 0. && dot(geometryNormal, directLight.direction) > 0.';
  return THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( ?directLight,/g, `if (${falls}) $&`).replace(/directLight\.visible && receiveShadow/g, `${falls} && receiveShadow`);
};

// The painted vault hangs indoors and fills half the picture. Neither sun nor street lamps get there, and no sky is mirrored in it: it has the grey light of the day and its own.
const INSIDE = `if (gInside) {
    vec3 day = getHemisphereLightIrradiance(hemisphereLights[0], normal);
    #ifdef USE_ENVMAP
      day += getIBLIrradiance(normal);
    #endif
    reflectedLight.indirectDiffuse = day * RECIPROCAL_PI * diffuseColor.rgb * gShade;
  } else {
    #include <lights_physical_fragment>`;

// The materials for what a yard builds. Cloths, walls, railings and lanterns are those of the houses in the same scene, told apart by what their shapes carry.
export function finishes(root, { prints, mural }) {
  const found = (test) => root.children.find((o) => o.isMesh && o.material.isMeshStandardMaterial && test(o.geometry.attributes)); const walls = found((a) => a.cell);
  const probe = { uniforms: {}, vertexShader: '', fragmentShader: '' }; walls.material.onBeforeCompile(probe); const { uCloth } = probe.uniforms;
  const uniforms = { uCloth, uPrint: { value: prints.texture() }, uMural: { value: mural }, uNight: U.night, uWet: U.wet, uTime: U.time, uGlimpse: { value: 0 }, uFine: { value: Math.log2(uCloth.value.image.width) } };
  const make = (o = {}, more = {}) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, shadowSide: THREE.DoubleSide, ...o });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, more.uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}\n${more.vertexHead ?? ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${PLACE}\n${more.vertex ?? ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${HEAD}\n${more.head ?? ''}`).replace('#include <color_fragment>', more.look ? `${BARE}\n${more.look}` : LOOK.replace('/*paint*/', more.paint ?? ''))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;').replace('#include <normal_fragment_maps>', RELIEF).replace('#include <emissivemap_fragment>', NIGHT)
        .replace('#include <lights_fragment_begin>', lights()).replace('#include <lights_physical_fragment>', `${INSIDE}\nfloat gleam = .05 * gPane; material.specularColor += gleam; material.specularColorBlended += gleam;`)
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse *= gShade; float sees = gShade;
          ${when('gMetal > 0.', 'sees *= mix(1., mix(.3, 1., smoothstep(-.3, .1, dot(reflect(-geometryViewDir + nil, geometryNormal), viewMatrix[1].xyz))), gMetal * (1. - gRough));')} reflectedLight.indirectSpecular *= sees; }`); // polished metal mirrors the dark town below the skyline
      if (more.end) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', more.end);
    };
    m.customProgramCacheKey = () => `landmark ${more.key ?? ''}`; return m;
  };
  return {
    make, uniforms, wall: walls.material, depth: root.children.find((o) => o.geometry === walls.geometry && o !== walls)?.material, iron: found((a) => a.run)?.material,
    glow: root.children.find((o) => o.material?.isShaderMaterial && o.geometry.attributes.run)?.material, part: found((a) => a.tint && !a.run && !a.uv)?.material, solid: make(),
    // Goes before everything that is drawn with these: tells the mirror of the street, which does not see layer 1, from the picture itself.
    pass: (r, scene, camera) => { uniforms.uGlimpse.value = camera.layers.isEnabled(1) ? 0 : 1; },
    // Floors and rails lie on paving that is itself pulled forward a little.
    floor: make({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 }),
    sheet: make({ side: THREE.DoubleSide }),
    // Hands of a clock: every corner lies at the middle of the dial, and its place on the hand (across and along) is turned to where the time of the game puts it.
    hands: make({}, {
      key: 'hands', uniforms: { uHour: U.hour ?? { value: 10.13 } }, vertexHead: 'uniform float uHour;',
      vertex: 'float turn = 6.2831853 * (tint.a > .95 ? fract(uHour) : uHour / 12.); transformed += normalize(vec3(normal.z, 0., -normal.x)) * (uv.x * cos(turn) + uv.y * sin(turn)); transformed.y += uv.y * cos(turn) - uv.x * sin(turn);',
    }),
    // By day the light fans and the pools of light fold up into one point, so that they cost nothing.
    light: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, uniforms: { uNight: U.night },
      vertexShader: 'attribute vec4 tint, skin; uniform float uNight; varying vec2 r; varying vec3 c; void main() { r = uv; c = tint.rgb * tint.rgb * skin.w * 3.984; gl_Position = uNight < .02 ? vec4(2.) : projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uNight; varying vec2 r; varying vec3 c; void main() { float k = abs(r.x) / (.16 + .84 * sqrt(max(r.y, 0.))), a = smoothstep(1., 0., k) * (1. - r.y) * (1. - r.y) / (.5 + r.y * 2.) * smoothstep(0., .05, r.y); gl_FragColor = vec4(c * a * uNight * .32, 1.); }',
    }),
    // Floodlight on the ground makes what lies there brighter, so that its joints and puddles stay visible. At dusk that takes much less than at night.
    pool: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8, uniforms: { uNight: U.night },
      vertexShader: 'attribute vec4 tint, skin; uniform float uNight; varying vec2 r; varying vec3 c; void main() { r = uv; c = tint.rgb * tint.rgb * skin.w * 31.875; gl_Position = uNight < .1 ? vec4(2.) : projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uNight; varying vec2 r; varying vec3 c; void main() { float a = max(0., 1. - dot(r, r)); gl_FragColor = vec4(c * a * a * a * uNight * uNight * uNight, 0.); }',
    }),
    // Clear glass adds what it mirrors to what is behind it, less and less through the haze. metal value: how much it hides.
    glass: make({ side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, { key: 'glass', look: 'diffuseColor.rgb = c; gGlow = c * vSkin.w; gPane = 1.; gN = vec3((vec2(h12(floor(vRun / 1.4)), h12(floor(vRun / 1.4) + 7.)) - .5) * .018, 1.); gRough = own;', end: 'float veil = vSkin.z; gl_FragColor = vec4((totalDiffuse * veil + min(totalSpecular * 1.6, vec3(mix(3., .07, uNight))) + totalEmissiveRadiance) * exp(-.0012 * length(vViewPosition)), veil + .5 * pow(max(1. - abs(dot(normal, normalize(vViewPosition))), 0.), 4.));' }),
  };
}

// Lamps as soft points of light. kind: 0 burns at night, 1 to 2 blinks like an obstruction light (the fraction is its phase), 3 burns always.
function lampPoints(list) {
  const g = new THREE.BufferGeometry(); const set = (k, n, f) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(list.flatMap(f)), n)); const c = new THREE.Color();
  set('position', 3, (l) => l.at); set('tone', 4, (l) => { c.setHex(l.color); return [c.r * l.power, c.g * l.power, c.b * l.power, l.kind]; }); set('size', 1, (l) => [l.size]);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.night, uTime: U.time, uHigh: { value: 900 } },
    vertexShader: `attribute vec4 tone; attribute float size; varying vec3 c; uniform float uNight, uTime, uHigh; void main() { vec4 p = modelViewMatrix * vec4(position, 1.); float d = max(-p.z, .1), on = tone.a < .5 ? smoothstep(.15, .7, uNight) : tone.a < 2.5 ? smoothstep(.0, .12, fract(uTime / 2.6 + tone.a)) * smoothstep(.55, .4, fract(uTime / 2.6 + tone.a)) * (.35 + .65 * uNight) : 1.;
      c = tone.rgb * on * exp(-d * .0016); p.xyz *= 1. - min(.5, .45 / d); gl_Position = projectionMatrix * p; float s = size * uHigh * projectionMatrix[1][1] * .5 / d; c *= min(1., s / 3.); gl_PointSize = on < .004 ? 0. : clamp(s, 3., 90.); }`,
    fragmentShader: 'varying vec3 c; void main() { float r = length(gl_PointCoord - .5) * 2., a = max(0., 1. - r); gl_FragColor = vec4(c * (a * a * .3 + smoothstep(.3, .1, r)), 1.); }',
  });
  const o = new THREE.Points(g, m); o.layers.set(1); o.frustumCulled = false; const v = new THREE.Vector2();
  o.onBeforeRender = (r) => { const t = r.getRenderTarget(); m.uniforms.uHigh.value = t ? t.height : r.getDrawingBufferSize(v).y; }; return o;
}

// A sheet on which signs, dials and lettering are drawn one beside the other.
export class Prints {
  constructor(w = 2048, h = 4096) {
    this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h; this.pen = this.canvas.getContext('2d'); this.pen.fillStyle = '#000'; this.pen.fillRect(0, 0, w, h);
    this.free = [{ x: 0, y: 0, w, h }]; this.done = new Map();
  }
  // A picture w by h pixels, drawn once: gives its corners on the sheet, anticlockwise from bottom left.
  cell(key, w, h, draw) {
    let c = this.done.get(key); if (c) return c; const { free, pen } = this; const { width: W, height: H } = this.canvas; const spare = (r) => (r.w < w || r.h < h ? Infinity : Math.min(r.w - w, r.h - h));
    // It goes where it fits best; what is left beside and below it stays free.
    const r = free.reduce((a, b) => (spare(b) < spare(a) ? b : a)); if (spare(r) === Infinity) throw new Error(`No room left on the sheet for ${key}`); const { x, y } = r; const wide = r.w - w > r.h - h;
    free.splice(free.indexOf(r), 1, { x: x + w, y, w: r.w - w, h: wide ? r.h : h }, { x, y: y + h, w: wide ? w : r.w, h: r.h - h });
    pen.save(); pen.beginPath(); pen.rect(x, y, w, h); pen.clip(); pen.translate(x, y); draw(pen, w, h); pen.restore();
    const e = 0.75; const [a, b, c1, d] = [(x + e) / W, (x + w - e) / W, 1 - (y + h - e) / H, 1 - (y + e) / H]; c = [[a, c1], [b, c1], [b, d], [a, d]]; this.done.set(key, c); return c;
  }
  // Lettering: white on black for a stencil, or in the given colours.
  text(words, { w = 512, h = 96, ink = '#fff', paper = '#000', font = '700 {h}px "Bahnschrift", "DIN Condensed", "Arial Narrow", Arial, sans-serif', size = 0.78, extra = null, pad = 0.06 } = {}) {
    return this.cell(`${words}|${ink}|${paper}|${w}|${h}|${font}`, w, h, (p) => {
      p.fillStyle = paper; p.fillRect(0, 0, w, h); extra?.(p, w, h); p.fillStyle = ink; p.textAlign = 'center'; p.textBaseline = 'middle'; const lines = words.split('\n'); const q = h / lines.length;
      p.font = font.replace('{h}', Math.round(q * size));
      lines.forEach((l, i) => {
        p.save(); p.translate(w / 2, q * (i + 0.54)); const m = p.measureText(l).width; const room = w * (1 - pad * 2); if (m > room) p.scale(room / m, 1); p.fillText(l, 0, 0); p.restore();
      });
    });
  }
  texture() { const t = new THREE.CanvasTexture(this.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
}

// Gives a shape the bounding sphere of its twin for good: they are measured from the same middle, or there would be a distance from which both are seen, or neither.
const measure = (g, twin) => { twin.computeBoundingSphere(); g.boundingSphere = twin.boundingSphere; g.computeBoundingSphere = () => {}; };

// The yard: every landmark asks for piles here and stacks its parts on them; build() turns the piles into meshes.
export class Yard {
  constructor(prints = new Prints()) { this.piles = new Map(); this.fronts = new Map(); this.irons = []; this.lamps = []; this.last = []; this.prints = prints; this.mural = new THREE.Texture(); }
  // A pile for parts around x, z. near: drawn only from within that many metres (and then not in the mirror of the street); far: only from farther away;
  // rough: from that distance on a simpler version of the same shapes takes its place.
  pile(x, z, o = {}) {
    if (o.rough) {
      // Both cast a shadow: on low quality they change places well inside the reach of the sun's sharp shadows.
      const part = (more) => this.pile(x, z, { shadow: true, mirror: true, ...o, rough: 0, ...more }); const [a, b] = [part({ near: o.rough }), part({ far: o.rough })]; b.heap.twin = a.heap; return new Twin(a, b);
    }
    const { near = 0, far = 0, cell = near ? 60 : 400, kind = 'solid', shadow = !near && !far, mirror = !near, key = '' } = o;
    const id = `${Math.floor(x / cell)},${Math.floor(z / cell)},${near},${far},${kind},${shadow},${mirror},${cell},${key}`; let p = this.piles.get(id);
    if (!p) this.piles.set(id, p = { heap: new Heap(far * 0.0018), near, far, kind, shadow, mirror }); return new Craft(p.heap);
  }
  // Walls with windows and rooms, drawn like those of the houses.
  front(x, z) {
    const id = `${Math.floor(x / 400)},${Math.floor(z / 400)}`; let c = this.fronts.get(id);
    if (!c) this.fronts.set(id, c = { walls: new Walls(), big: new Solid(), small: new Solid(), iron: new Iron(), paint: new Iron(), glow: new Glow() }); return c;
  }
  // Railings and plants that are only drawn for whoever stands at a place p for which seen(p) is true. Sheets with holes cost their full price, even where a wall hides them.
  railings(seen) { const iron = new Iron(); this.irons.push([iron, seen]); return iron; }
  lamp(at, size = 1, color = 0xffc98a, kind = 0, power = 1.4) { this.lamps.push({ at, size, color, kind, power }); }
  // The light of a spot at the foot of a wall: a fan h high that is laid over whatever is there. x, y, z: its foot, just in front of the wall, which faces yaw.
  beam(x, y, z, yaw, w, h, strength = 1, color = 0xffb878) {
    const f = this.pile(x, z, { near: 260, cell: 400, kind: 'light', key: 'light' }).at(x, y, z, yaw); const s = skin(color, 0, 0, 0, strength * 2);
    f.flat([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]], s, 1, [[-1, 0], [1, 0], [1, 1], [-1, 1]]);
  }
  // Light that falls on the ground (y: how high that is) from above, in an oval of w by d metres. Its eight sides leave out what stays dark, because such a layer costs a lot.
  pool(x, z, w, d, strength = 4, color = 0xffd9a8, y = 0.15) {
    const P = circle(0, 0, 1.05, 8, Math.PI / 8); const f = this.pile(x, z, { near: 420, cell: 400, kind: 'pool' }).at(x, y, z);
    f.flat(P.map(([u, v]) => [(u * w) / 2, 0, (-v * d) / 2]), skin(color, 0, 0, 0, strength / 4), 1, P);
  }
  // Two hands on a dial that faces the z axis of f, whose origin is its middle; r: length of the long one.
  hands(f, r, s) {
    const p = this.pile(f.m[9], f.m[11], { near: 500, cell: 1000, kind: 'hands' }); const g = new Craft(p.heap, f.m);
    for (const [l, w, z, shade] of [[r * 0.66, r * 0.12, 0, 0.9], [r, r * 0.085, 0.03, 1]]) {
      const P = [[-w * 0.5, -r * 0.25], [w * 0.5, -r * 0.25], [w * 0.4, 0], [w, l * 0.62], [0, l], [-w, l * 0.62], [-w * 0.4, 0]]; const n = g.heap; n.room(7, 15); for (const [a, b] of P) g.put(0, 0, z, 0, 0, 1, a, b, s, shade);
      const o = n.n - 7; for (const [a, b, c] of [[0, 1, 2], [0, 2, 6], [6, 2, 3], [6, 3, 5], [5, 3, 4]]) g.tri(o + a, o + b, o + c);
    }
  }
  // For what is more than a pile of triangles: called with the materials when everything else is there.
  then(f) { this.last.push(f); }
  // Makes everything out of the materials f: a group for the scene.
  build(f) {
    const out = [];
    const add = (o, near, far, shadow, mirror) => {
      if (near) o.userData.near = near; if (far) o.userData.far = far; if (!mirror) o.layers.set(1); o.castShadow = shadow; o.receiveShadow = true; o.onBeforeRender = f.pass; out.push(o); return o;
    };
    // Whatever stands large in view is first drawn as depth alone, so that neither it nor the city behind it is painted in vain.
    const veil = (o) => { add(new THREE.Mesh(o.geometry, f.depth), Math.min(o.userData.near ?? 120, 120), 0, false, false).renderOrder = -1; };
    for (const p of this.piles.values()) {
      if (!p.heap.n) continue; const see = !/glass|light|pool|floor|hands/.test(p.kind); const g = p.heap.shape = p.heap.geometry(); if (p.heap.twin) measure(g, p.heap.twin.shape);
      const o = add(new THREE.Mesh(g, f[p.kind]), p.near, p.far, p.shadow && see, p.mirror && !/glass|floor/.test(p.kind));
      if (p.kind === 'floor') o.renderOrder = 2; if (p.kind === 'solid' && p.shadow && p.mirror && !p.far) veil(o);
    }
    for (const c of this.fronts.values()) {
      if (c.walls.n) veil(add(c.walls.mesh(f.wall), 0, 0, true, true));
      if (c.big.n) add(c.big.mesh(f.part), 0, 0, true, true); if (c.small.n) add(c.small.mesh(f.part), 120, 0, false, false); if (c.iron.n) add(c.iron.mesh(f.iron), 200, 0, false, false);
      if (c.paint.n) add(c.paint.mesh(f.iron), 450, 0, false, true); if (c.glow.n) add(c.glow.mesh(f.glow), 140, 0, false, false);
    }
    for (const [iron, seen] of this.irons) {
      const o = add(iron.mesh(f.iron), 200, 0, false, false); o.onBeforeRender = (r, scene, camera) => { o.geometry.setDrawRange(0, seen(camera.position) ? Infinity : 0); };
    }
    if (this.lamps.length) out.push(lampPoints(this.lamps)); for (const g of this.last) { const o = g(f); if (o) out.push(...[o].flat()); }
    return new THREE.Group().add(...out);
  }
}
