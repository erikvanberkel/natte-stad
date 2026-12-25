// What the landmarks are made of, and the yard where their parts are gathered until the whole city is put together. Masonry, slate and
// concrete come from the same painted cloths as those of the houses, and so do the windows with rooms behind them.
import * as THREE from 'three';
import { Glow } from './buildings.js';
import { NOISE, U } from './materials.js';
import { CLOTH, SPANS } from './fabrics.js';
import { Iron, Solid, Walls, skin } from './mason.js';
import { Craft, Heap, Twin, circle } from './craft.js';

// Surfaces the houses do not have. For painted steel (COAT, RIVETS, HULL) the metal value says how rusty it is; STENCIL is lettering sprayed on such
// steel, light or dark by its glow; PRINT is a full-colour picture of the sheet; LEADED and PANE are church and modern glass, their glow is the light behind it.
// SEATS is a row of folding seats, with the number of the row as its height; PANEL is cladding in sheets of 1.25 m, FLUTED painted steel in upright folds. (Numbers up to 17 are left to the cloths.)
export const OWN = { SEATS: 18, PANEL: 19, COAT: 20, RIVETS: 21, HULL: 22, STENCIL: 23, PRINT: 24, MURAL: 25, LEADED: 26, PANE: 27, ROPE: 28, GRASS: 29, CANVAS: 30, FLUTED: 31 };
const K = { ...CLOTH, ...OWN };
export const coat = (color, rust = 0.2, rough = 0.5, glow = 0) => skin(color, K.COAT, rough, rust, glow);
export const cloth = (color, name, rough = 0.85, metal = 0, glow = 0) => skin(color, K[name], rough, metal, glow);

// Floodlight for Craft.lit(): a near the lamps at height y0, fading over some d metres to b.
export const uplight = (a, d, b = 0.08, y0 = 0) => (y) => b + a * Math.exp(-Math.max(0, y - y0) / d);

// What is the same all over a face is worked out per vertex. vSkin: kind, roughness, metal or rust, light; vLay: repeats of the cloth per metre, which
// cloth, floodlight; vLie: how level it lies, how steep it stands, whether it faces east or west. None is declared flat: Direct3D would add a step to every triangle for that.
const VERTEX = `attribute vec4 tint, skin; varying vec3 vW, vLie; varying vec2 vRun; varying vec4 vTint, vSkin, vLay; uniform float uNight; ${SPANS}
  vec3 linear(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }`;
const PLACE = `mat4 whole = modelMatrix;
  #ifdef USE_INSTANCING
    whole = whole * instanceMatrix;
  #endif
  vW = (whole * vec4(position, 1.)).xyz; vec3 out_ = normalize(mat3(whole) * normal); vRun = uv; vTint = vec4(linear(tint.rgb), tint.a);
  int code = int(skin.x + .5), k = code & 31, layer = k < 18 ? (k == ${K.PAINTED} ? ${K.OLD} : k == ${K.STRIPES} ? ${K.PLAIN} : k) : k == ${K.CANVAS} ? ${K.FELT} : ${K.PLASTER};
  vSkin = vec4(k, skin.yz / 255., k == ${K.STENCIL} ? skin.w / 255. : skin.w < 127.5 ? skin.w / 32. : (skin.w - 128.) / 32. * uNight); vLay = vec4(1. / SPAN[layer], layer, float(code >> 5) / 7. * uNight);
  vLie = vec3(smoothstep(.86, 1., out_.y), 1. - smoothstep(.55, .9, abs(out_.y)), step(abs(out_.z) + .001, abs(out_.x)));`;
const HEAD = `uniform mat4 modelMatrix; uniform highp sampler2DArray uCloth; uniform sampler2D uPrint, uMural; uniform float uNight, uWet, uTime;
  varying vec3 vW, vLie; varying vec2 vRun; varying vec4 vTint, vSkin, vLay; ${NOISE} ${SPANS}
  float gRough = .9, gMetal = 0., gShade = 1., gPane = 0.; bool gInside = false; vec3 gN = vec3(0., 0., 1.), gGlow = vec3(0.); vec2 gX, gY;
  // How much of a pixel w wide lies nearer than r to a line at distance d.
  float line(float d, float r, float w) { return clamp((r - d) / max(w, 1e-5) + .5, 0., 1.); }
  // A cloth with one sample, as sharp as the average of both directions allows.
  vec4 stain(vec2 at, vec2 a, vec2 b, float layer) { float s = float(textureSize(uCloth, 0).x); a *= s; b *= s; return textureLod(uCloth, vec3(at, layer), .25 * log2(max(dot(a, a) * dot(b, b), 1e-12))); }`;
const LOOK = `
  int k = int(vSkin.x + .5); float own = vSkin.y, extra = vSkin.z, light = vSkin.w, level = vLie.x, steep = vLie.y; gX = dFdx(vRun); gY = dFdy(vRun); vec2 px = abs(gX) + abs(gY);
  // Weather runs down whatever stands, whichever way it faces, and lies on what is level.
  bool smooth_ = k == ${K.SEATS} || k >= ${K.PRINT} && k <= ${K.ROPE}, steel = k >= ${K.COAT} && k <= ${K.STENCIL} || k == ${K.FLUTED}; vec3 here = vW - modelMatrix[3].xyz; vec2 rain = vLie.z > .5 ? here.zx : here.xz; if (steep > .606) rain = vec2(rain.x * .8, here.y); vec2 at = k == ${K.STENCIL} ? rain : vRun;
  // Masonry and wood are read with all the care that a slanting view takes, up to sixteen samples. For stains and for the grain of paint one will do; pictures, glass, rope and seats have neither.
  vec2 weave = at * vLay.xy, drip = (steel ? rain : at) / SPAN[${K.WEATHER}] + own * 7.9, aX = dFdx(weave), aY = dFdy(weave), bX = dFdx(drip), bY = dFdy(drip); vec4 t = vec4(.5), W = vec4(.5, .4, .5, 0.); vec3 c = vTint.rgb;
  if (k < 18) t = textureGrad(uCloth, vec3(weave, vLay.z), aX, aY); else if (!smooth_) t = stain(weave, aX, aY, vLay.z);
  if (!smooth_) W = stain(drip, bX, bY, ${K.WEATHER}.);/*paint*/ float v = t.r - .5; gN = vec3((t.gb * 255. - 128.) / 127., 1.); gRough = own; gMetal = k < 18 ? extra : 0.; gGlow = vec3(0.);
  float wet = uWet * mix(mix(.35, 1., W.b), 1., level), foot = exp(-max(vW.y - .1, 0.) * 1.3), glaze = 0.;
  if (k < 18) {
    bool masonry = k == ${K.OLD} || k == ${K.BRICK} || k == ${K.STONE} || k == ${K.CONCRETE};
    if (k == ${K.PAINTED}) c = c * (1. + v * .5) * (1. - t.a * .2);
    else if (k == ${K.BRICK} || k == ${K.OLD}) c = mix(max(c * (1. + v * vec3(1.7, 2.1, 2.2)), 0.), vec3(.27, .25, .215), t.a * .85);
    else c = max(c * (1. + v * 2.), 0.) * (1. - t.a * .22);
    // Concrete shows the seams of its formwork, and the holes of the ties that held it together.
    if (k == ${K.CONCRETE}) { vec2 g = at / vec2(2.5, 1.25), d = .5 - abs(fract(g) - .5), h = (fract(g * vec2(2., 1.)) - .5) * 1.25; c *= (.95 + .1 * h12(floor(g))) * (1. - .3 * max(line(d.x, .0025, px.x / 2.5), line(d.y, .005, px.y / 1.25))) * (1. - .45 * line(length(h), .022, px.x)); }
    // Rain runs down in dark streaks, soot stays under ledges, and moss grows near the ground and on what lies level.
    if (masonry) { c *= 1. - (k == ${K.CONCRETE} ? .05 : .24) * smoothstep(.42, .95, W.g) * steep; c = mix(c, c * vec3(.5, .62, .3) + vec3(.004, .008, .002), clamp(foot * (.15 + W.b) * .62 + level * smoothstep(.45, .8, W.r) * .5, 0., .6)); }
  } else if (steel) {
    // Paint that is no longer new: rust comes through where water stays, and runs down from there.
    if (k == ${K.STENCIL}) { float m = textureGrad(uPrint, vRun, gX, gY).g; c = mix(c, vec3(vSkin.w), smoothstep(.3, .7, m) * (.96 - .8 * smoothstep(.62, .8, W.r * .6 + t.r * .4))); light = 0.; }
    float q = W.r * .5 + W.g * .62 + v * 1.1 + (t.g + t.b - 1.) * .3, bare = smoothstep(1.2 - extra * .75, 1.27 - extra * .75, q) * step(.01, extra), run = smoothstep(.75 - extra * .5, 1.35 - extra * .6, W.g + W.r * .3) * extra;
    gN.xy *= .22 + bare * .6;
    if (k == ${K.HULL}) { vec2 g = vRun * vec2(.75, .5), e = vec2(.12, 0.); float a = vnoise(g); gN.xy += vec2(a - vnoise(g + e), a - vnoise(g + e.yx)) * .55; vec2 s = vec2(vRun.x / 7.5 + floor(vRun.y / 2.05) * .37, vRun.y / 2.05), d = abs(fract(s) - .5); float seam = max(line(.5 - d.x, .0022, px.x / 7.5), line(.5 - d.y, .007, px.y / 2.05)); c *= 1. - .3 * seam; bare = max(bare, seam * step(.72, W.g + W.b * .5) * extra); }
    if (k == ${K.RIVETS}) { vec2 r = vec2((fract(vRun.x / .12) - .5) * .12, vRun.y); float d = length(r) / .021, clear = 1. - smoothstep(.25, .7, px.x / .12); if (d < 1.) gN.xy += r / .021 * 1.1 * clear; c *= 1. - .3 * line(abs(d - 1.1), .16, px.x / .021) * clear; }
    if (k == ${K.FLUTED}) { float w = px.x / .278, g = abs(fract(vRun.x / .278) - .5) * 2., fade = 1. - smoothstep(.25, .9, w), slope = smoothstep(.26, .32, g) * smoothstep(.78, .72, g); gN.x += slope * sign(fract(vRun.x / .278) - .5) * 1.1 * fade; c *= mix(.82, mix(.68, 1., smoothstep(.76, .26, g)), fade); }
    c *= 1. + v * .3; c = mix(c, c * vec3(.62, .4, .25), run * .75); c = mix(c, mix(vec3(.075, .03, .014), vec3(.21, .085, .032), t.r), bare); gRough = mix(own, .88, max(bare, run * .5));
  } else if (k == ${K.PRINT}) { c = textureGrad(uPrint, vRun, gX, gY).rgb * (.92 + .16 * W.r); gN = vec3(0., 0., 1.); }
  else if (k == ${K.MURAL}) { vec2 g = vRun * 38., d = abs(fract(g) - .5), w = (abs(gX) + abs(gY)) * 38.; gInside = true; c = textureGrad(uMural, vRun, gX, gY).rgb; float joint = max(line(.5 - d.x, .008, w.x), line(.5 - d.y, .008, w.y)); c *= 1. - .45 * joint; gN = vec3((vec2(h12(floor(g)), h12(floor(g) + 3.7)) - .5) * .03, 1.); }
  else if (k == ${K.LEADED}) {
    // Little panes in lead, each a bit crooked, so that they catch the sky one by one.
    vec2 g = vec2(vRun.x + vRun.y * .62, vRun.x - vRun.y * .62) / .13, i = floor(g), f = .5 - abs(fract(g) - .5); float w = max(fwidth(g.x), fwidth(g.y)), blur = smoothstep(.5, 1.5, w), h = h12(i), h2 = h12(i + 5.3), lead = mix(max(line(f.x, .045, w), line(f.y, .045, w)), .18, blur);
    vec3 pane = h < .62 ? vec3(.92, .8, .5) : h < .74 ? vec3(.8, .1, .05) : h < .86 ? vec3(.09, .22, .75) : h < .94 ? vec3(.95, .5, .06) : vec3(.12, .5, .22); pane = mix(pane, vec3(.8, .6, .36), .25 + .65 * blur) * c * 1.6;
    glaze = 1. - lead; gGlow = pane * light * glaze * (.55 + .45 * h2) * (.7 + .5 * vnoise(vRun * .7)); c = mix(pane * .022, vec3(.04, .042, .045), lead); light = 0.; gN = vec3((vec2(h, h2) - .5) * .26 * (1. - blur), 1.); gRough = mix(.5, .08 + .2 * blur, glaze);
  } else if (k == ${K.PANE}) {
    glaze = 1.; float room = .55 + .45 * h12(floor(vRun / vec2(1.3, 2.6)));
    // In a tilted cube (metal above 0) you see homes behind the glass: level floors, a globe lamp, cupboards along the walls.
    if (extra > 0.) {
      vec3 N = inverseTransformDirection(normalize(vNormal), viewMatrix), V = normalize(vW - cameraPosition); float l = length(N.xz); vec3 I = vec3(-N.x, 0., -N.z) / l; vec2 g = vec2(dot(vW, vec3(I.z, 0., -I.x)) / 3.6, (vW.y - .6) / 2.9), id = floor(g), half_ = vec2(1.8, 1.45);
      vec3 r = vec3(dot(V, vec3(I.z, 0., -I.x)), V.y, dot(V, I)), p = vec3((g - id - .5) * half_ * 2., 0.); p.z = p.y * N.y / l; vec2 s = (sign(r.xy) * half_ - p.xy) / (r.xy + step(abs(r.xy), vec2(1e-4)) * 1e-3); float back = r.z > .01 ? (3. - p.z) / r.z : 99., e = min(back, min(s.x, s.y));
      vec3 q = p + r * e, bulb = vec3(0., .7, 1.4), m = bulb - p; float h = h12(id + 7.), w = floor((e == back ? q.x : q.z) / .62 + h * 9.); room = .22 + 1.15 / (1. + dot(q - bulb, q - bulb) * .7);
      if (e == s.y) room *= r.y < 0. ? .5 : 1.; else if (q.y < -.75 + 1.25 * step(.62, h12(vec2(w, h * 31.)))) room *= .3 + .3 * h12(vec2(w, h)); else if (h12(vec2(w + 4., h)) > .7 && abs(q.y - .1) < .32) room *= .55; room += 2.2 * smoothstep(.19, .14, length(m - r * dot(m, r))) * step(0., dot(m, r));
    }
    gGlow = c * light * room; light = 0.; c *= .05; gN = vec3((vec2(vnoise(vRun * .8), vnoise(vRun * .8 + 9.)) - .5) * .02, 1.); }
  else if (k == ${K.ROPE}) { float a = vRun.y * 70. + vRun.x * 90., fade = 1. - smoothstep(.6, 2., fwidth(a)); gN = vec3(cos(a) * .7 * fade, 0., 1.); c *= 1. - .35 * fade * (.5 - .5 * sin(a)); }
  else if (k == ${K.GRASS}) {
    // A pitch of 82 by 46 metres round the origin: mown in stripes, worn before the goals, with chalk lines.
    vec2 q = abs(vRun); float m = sin(vRun.x * .5712), in_ = step(max(q.x - 42.5, q.y - 24.5), 0.), box = 27.5 - q.x, bald = exp(-dot((q - vec2(39.5, 0.)) * vec2(.4, .22), (q - vec2(39.5, 0.)) * vec2(.4, .22))) + .5 * exp(-dot(vRun, vRun) * .06);
    c *= (1. + .16 * in_ * clamp(m / max(fwidth(m), .04), -1., 1.)) * (.72 + .3 * vnoise(vRun * .23) + .35 * vnoise(vRun * 2.1)) * (1. + v * .9); c = mix(c, vec3(.17, .13, .07), clamp(bald * (.3 + vnoise(vRun * .9)), 0., .7)); gN.xy *= .8;
    float d = min(abs(max(q.x - 41., q.y - 23.)), abs(length(vRun) - 7.6)); d = min(d, max(length(vRun) - .1, 0.)); d = min(d, max(length(q - vec2(31.5, 0.)) - .1, 0.));
    if (max(q.x - 41., q.y - 23.) < 0.) { d = min(d, vRun.x * sign(vRun.x)); d = min(d, abs(max(box, q.y - 16.5))); d = min(d, abs(max(36.6 - q.x, q.y - 7.6))); d = min(d, abs(length(q - vec2(41., 23.)) - 1.)); if (box > 0.) d = min(d, abs(length(q - vec2(31.5, 0.)) - 7.6)); }
    c = mix(c, vec3(.72, .74, .7), line(d, .06, max(px.x, px.y) * .7) * .9);
  }
  else if (k == ${K.CANVAS}) { c *= 1. + v * .3; gN.xy *= .3; }
  else if (k == ${K.PANEL}) { vec2 g = vRun / 1.25, i = floor(g), d = .5 - abs(fract(g) - .5); float joint = max(line(d.x, .011, px.x / 1.25), line(d.y, .011, px.y / 1.25)); c *= (.94 + .12 * h12(i)) * (1. + v * .16) * (1. - .55 * joint); gN = vec3(gN.xy * .12 + (vec2(h12(i + 3.), h12(i + 8.)) - .5) * .022, 1.); }
  else if (k == ${K.SEATS}) { float n = vRun.x / .5, q = fract(n) - .5, y = fract(vRun.y), row = floor(vRun.y), w = px.x / .5, near_ = 1. - smoothstep(.4, 1.2, w), seat = line(abs(q), .4 - .12 * smoothstep(.7, 1., y), w); c = mix(c, vec3(.78, .8, .78), step(.6, vnoise(vec2(floor(n) * .11, row * .42)))) * (.8 + .35 * h12(vec2(floor(n), row))); c = mix(c, vec3(.06), (1. - seat) * near_ + .16 * (1. - near_)) * (.45 + .55 * y); gN = vec3(q * 1.1 * near_, 0., 1.); }
  if ((k <= ${K.PANEL} || k == ${K.CANVAS}) && gMetal < .9) { c *= (.88 + .24 * W.r) * (1. - (k == ${K.CONCRETE} ? .07 : .16) * smoothstep(.55, 1., W.g) * steep); }
  c *= 1. - .3 * wet * (1. - glaze); if (glaze < .5) gRough = mix(gRough, min(gRough, mix(.56, .28, level)), wet * .75);
  gPane = glaze; gShade = vTint.a * (1. - .25 * foot); gGlow += c * light; diffuseColor.rgb = c;`;
// Glass, water and pictures that move do without all that: they only need to know where they are.
const BARE = `gX = dFdx(vRun); gY = dFdy(vRun); vec2 px = abs(gX) + abs(gY); float own = vSkin.y; vec3 c = vTint.rgb; gShade = vTint.a;`;
// The relief needs to know which way the surface runs, which the shader reads from how the place on it changes from pixel to pixel.
const RELIEF = `{ vec3 e1 = -dFdx(vViewPosition), e2 = -dFdy(vViewPosition), p1 = cross(e2, normal), p2 = cross(normal, e1), T = p1 * gX.x + p2 * gY.x, B = p1 * gX.y + p2 * gY.y; float s = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-24)); normal = normalize((T * gN.x + B * gN.y) * s + normal * gN.z); }`;
// Floodlight comes from below, and so does a little of what the street throws back.
const NIGHT = `float up = dot(normal, viewMatrix[1].xyz); if (vLay.w > 0.) gGlow += diffuseColor.rgb * vec3(1., .66, .38) * vLay.w * vTint.a * min(1.1, .1 + .85 * max(.62 - up, 0.));
  totalEmissiveRadiance += gGlow + diffuseColor.rgb * hemisphereLights[0].skyColor * (.18 * max(-up, 0.) * vTint.a * (1. - gPane));`;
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

// The materials take the cloths, the lamp map and the walls themselves from the houses that stand in the same scene.
function finishes(root, print, mural) {
  const found = (test) => root.children.find((o) => o.isMesh && o.material.isMeshStandardMaterial && test(o.geometry.attributes)); const walls = found((a) => a.cell);
  const probe = { uniforms: {}, vertexShader: '', fragmentShader: '' }; walls.material.onBeforeCompile(probe); const { uCloth } = probe.uniforms;
  const uniforms = { uCloth, uPrint: { value: print }, uMural: { value: mural }, uNight: U.night, uWet: U.wet, uTime: U.time };
  const make = (o = {}, more = {}) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, ...o });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, more.uniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}\n${more.vertexHead ?? ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${PLACE}\n${more.vertex ?? ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${HEAD}\n${more.head ?? ''}`).replace('#include <color_fragment>', more.look ? `${BARE}\n${more.look}` : LOOK.replace('/*paint*/', more.paint ?? ''))
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;').replace('#include <normal_fragment_maps>', RELIEF).replace('#include <emissivemap_fragment>', NIGHT)
        .replace('#include <lights_fragment_begin>', lights()).replace('#include <lights_physical_fragment>', `${INSIDE}\nmaterial.specularColor = mix(material.specularColor, vec3(.09), gPane); material.specularColorBlended = mix(material.specularColorBlended, vec3(.09), gPane);`)
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade * mix(1., mix(.3, 1., smoothstep(-.3, .1, dot(reflect(-geometryViewDir, geometryNormal), viewMatrix[1].xyz))), gMetal * (1. - gRough)); }'); // polished metal mirrors the dark town below the skyline
      if (more.end) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', more.end);
    };
    m.customProgramCacheKey = () => `landmark ${more.key ?? ''}`; return m;
  };
  return {
    make, uniforms, wall: walls.material, depth: root.children.find((o) => o.geometry === walls.geometry && o !== walls)?.material, iron: found((a) => a.run)?.material,
    glow: root.children.find((o) => o.material?.isShaderMaterial && o.geometry.attributes.run)?.material, part: found((a) => a.tint && !a.run && !a.uv)?.material, develop: walls.onBeforeRender, solid: make(),
    // Floors and rails lie on paving that is itself pulled forward a little.
    floor: make({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 }),
    sheet: make({ side: THREE.DoubleSide }),
    light: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6, uniforms: { uNight: U.night },
      vertexShader: 'attribute vec4 tint, skin; varying vec2 r; varying vec3 c; void main() { r = uv; c = tint.rgb * tint.rgb * skin.w / 64.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uNight; varying vec2 r; varying vec3 c; void main() { float k = abs(r.x) / (.16 + .84 * sqrt(r.y)), a = smoothstep(1., 0., k) * (1. - r.y) * (1. - r.y) / (.5 + r.y * 2.) * smoothstep(0., .05, r.y); gl_FragColor = vec4(c * a * uNight * .32, 1.); }',
    }),
    // Floodlight on the ground makes what lies there brighter, so that its joints and puddles stay visible.
    pool: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8, uniforms: { uNight: U.night },
      vertexShader: 'attribute vec4 tint, skin; varying vec2 r; varying vec3 c; void main() { r = uv; c = tint.rgb * tint.rgb * skin.w / 8.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uNight; varying vec2 r; varying vec3 c; void main() { float a = max(0., 1. - dot(r, r)); gl_FragColor = vec4(c * a * a * uNight, 0.); }',
    }),
    // Clear glass adds what it mirrors to what is behind it, less and less through the haze. metal value: how much it hides.
    glass: make({ side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }, { key: 'glass', look: 'diffuseColor.rgb = c; gGlow = c * vSkin.w; gPane = 1.; gN = vec3((vec2(h12(floor(vRun / 1.4)), h12(floor(vRun / 1.4) + 7.)) - .5) * .018, 1.); gRough = own;', end: 'float veil = vSkin.z; gl_FragColor = vec4((totalDiffuse * veil + totalSpecular * 1.6 + totalEmissiveRadiance) * exp(-.0012 * length(vViewPosition)), veil + .5 * pow(1. - abs(dot(normal, normalize(vViewPosition))), 4.));' }),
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

// The yard: every landmark asks for piles here and stacks its parts on them; build() turns the piles into meshes.
export class Yard {
  constructor(prints = new Prints()) { this.piles = new Map(); this.fronts = new Map(); this.lamps = []; this.last = []; this.prints = prints; this.mural = null; }
  // A pile for parts around x, z. near: drawn only from within that many metres (and then not in the mirror of the street); far: only from farther away;
  // rough: from that distance on a simpler version of the same shapes takes its place.
  pile(x, z, o = {}) {
    if (o.rough) {
      const part = (more) => this.pile(x, z, { shadow: true, mirror: true, ...o, rough: 0, ...more }); const [a, b] = [part({ near: o.rough }), part({ far: o.rough, shadow: false })];
      b.heap.twin = a.heap; return new Twin(a, b);
    }
    const { near = 0, far = 0, cell = near ? 60 : 400, kind = 'solid', shadow = !near && !far, mirror = !near, key = '' } = o;
    const id = [Math.floor(x / cell), Math.floor(z / cell), near, far, kind, shadow, mirror, cell, key].join(); let p = this.piles.get(id);
    if (!p) this.piles.set(id, p = { heap: new Heap(far * 0.0018), near, far, kind, shadow, mirror }); return new Craft(p.heap);
  }
  // Walls with windows and rooms, drawn like those of the houses.
  front(x, z) {
    const id = `${Math.floor(x / 400)},${Math.floor(z / 400)}`; let c = this.fronts.get(id);
    if (!c) this.fronts.set(id, c = { walls: new Walls(), big: new Solid(), small: new Solid(), iron: new Iron(), paint: new Iron(), glow: new Glow() }); return c;
  }
  lamp(at, size = 1, color = 0xffc98a, kind = 0, power = 1.4) { this.lamps.push({ at, size, color, kind, power }); }
  // The light of a spot at the foot of a wall: a fan h high that is laid over whatever is there. x, y, z: its foot, just in front of the wall, which faces yaw.
  beam(x, y, z, yaw, w, h, strength = 1, color = 0xffb878) {
    const f = this.pile(x, z, { near: 260, cell: 400, kind: 'light', key: 'light' }).at(x, y, z, yaw); const s = skin(color, 0, 0, 0, strength * 2);
    f.flat([[-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0]], s, 1, [[-1, 0], [1, 0], [1, 1], [-1, 1]]);
  }
  // Light that falls on the ground from high above, in an oval of w by d metres. Its eight sides leave out what stays dark, because such a layer costs a lot.
  pool(x, z, w, d, strength = 4, color = 0xffd9a8) {
    const P = circle(0, 0, 1.05, 8, Math.PI / 8); const f = this.pile(x, z, { near: 420, cell: 400, kind: 'pool' }).at(x, 0.15, z);
    f.flat(P.map(([u, v]) => [(u * w) / 2, 0, (-v * d) / 2]), skin(color, 0, 0, 0, strength / 4), 1, P);
  }
  // For what is more than a pile of triangles: called with the materials when everything else is there.
  then(f) { this.last.push(f); }
  // Puts everything in the scene, or in a part of it that moves; f: the materials of a yard that was built before.
  build(root, f = finishes(root, this.prints.texture(), this.mural ?? new THREE.Texture()), into = root) {
    const out = [];
    const add = (o, near, far, shadow, mirror) => {
      if (near) o.userData.near = near; if (far) o.userData.far = far; if (!mirror) o.layers.set(1); o.castShadow = shadow; o.receiveShadow = true; o.onBeforeRender = f.develop; out.push(o); return o;
    };
    // Whatever stands large in view is first drawn as depth alone, so that neither it nor the city behind it is painted in vain.
    const veil = (o) => { add(new THREE.Mesh(o.geometry, f.depth), Math.min(o.userData.near ?? 120, 120), 0, false, false).renderOrder = -1; };
    for (const p of this.piles.values()) {
      if (!p.heap.n) continue; const see = !/glass|light|pool|floor/.test(p.kind); const g = p.heap.shape = p.heap.geometry(); const { twin } = p.heap;
      // Twins are measured from the same middle, or there would be a distance from which both are seen, or neither.
      if (twin) g.computeBoundingSphere = () => { if (!twin.shape.boundingSphere) twin.shape.computeBoundingSphere(); g.boundingSphere = twin.shape.boundingSphere; };
      const o = add(new THREE.Mesh(g, f[p.kind]), p.near, p.far, p.shadow && see, p.mirror && !/glass|floor/.test(p.kind));
      if (p.kind === 'floor') o.renderOrder = 2; if (p.kind === 'solid' && p.shadow && p.mirror) veil(o);
    }
    for (const c of this.fronts.values()) {
      if (c.walls.n) veil(add(c.walls.mesh(f.wall), 0, 0, true, true));
      if (c.big.n) add(c.big.mesh(f.part), 0, 0, true, true); if (c.small.n) add(c.small.mesh(f.part), 120, 0, false, false); if (c.iron.n) add(c.iron.mesh(f.iron), 200, 0, false, false);
      if (c.paint.n) add(c.paint.mesh(f.iron), 450, 0, false, true); if (c.glow.n) add(c.glow.mesh(f.glow), 140, 0, false, false);
    }
    if (this.lamps.length) out.push(lampPoints(this.lamps)); for (const g of this.last) { const o = g(f); if (o) out.push(...[o].flat()); }
    into.add(...out); return f;
  }
}
