// What people are drawn with. Bones, colours and choices of clothes come from one row per person in a texture;
// cloth, skin and hair are all one material, faces have another.
import * as THREE from 'three';
import { BONES } from './bones.js';
import { NOISE, U } from './materials.js';
import { HAIR_TAIL } from './head.js';
import { G, HAT } from './wardrobe.js';

// ---- the row of one person ----
export const WIDTH = 208; const TEXEL = 4;
const PICK = BONES * 3; const PAINT = PICK + 4; const STATE = PAINT + 22; const WEAR = STATE + 5; const SHAPE = WEAR + 1; const JOINTS = SHAPE + 1; const LINES = JOINTS + 6;
// Places in the array, in floats: chosen parts, colours, the state of the face, kinds of cloth, shape of the face, legs, eyes and mouth.
export const ROW = { pick: PICK * TEXEL, paint: PAINT * TEXEL, state: STATE * TEXEL, wear: WEAR * TEXEL, shape: SHAPE * TEXEL, joints: JOINTS * TEXEL, lines: LINES * TEXEL };
// Layers of cloth that every wardrobe has; its own textures follow.
export const PLAIN = 0; export const SKIN = 1; export const HAIR = 2; export const RUBBER = 3; export const METAL = 4; export const FIRST = 5;

export class Rows {
  constructor(n) {
    this.data = new Float32Array(WIDTH * n * TEXEL); this.map = new THREE.DataTexture(this.data, WIDTH, n, THREE.RGBAFormat, THREE.FloatType); this.map.needsUpdate = true;
  }
  sent() { this.map.needsUpdate = true; }
}

const VERTEX_HEAD = /* glsl */`
  attribute vec4 aBone, aShare, aTag; attribute vec2 aUv; attribute float aRow; uniform highp sampler2D uPeople;
  varying vec2 vCloth; varying vec4 vSpot; flat varying vec3 vPaint, vPaint2; flat varying vec2 vKind;
  vec4 look(int i) { return texelFetch(uPeople, ivec2(i, int(aRow + .5)), 0); }`;
// Points of the head move to make this person's own face: faces is { map, from, n }.
const MORPH = (f) => /* glsl */`
  int face = gl_VertexID - ${f.from}; if (face >= 0 && face < ${f.n}) { vec4 shape = look(${SHAPE}); for (int k = 0; k < 4; k++) if (shape[k] != 0.) { spot += shape[k] * texelFetch(uFaces, ivec2(face, k * 2), 0).xyz; turn += shape[k] * texelFetch(uFaces, ivec2(face, k * 2 + 1), 0).xyz; } }`;
// A hood that is up presses the hair flat, except along its edge above the forehead.
const PRESS = `if (int(aTag.z + .5) == ${HAIR}) spot = mix(spot, vec3(0., 1.6, -.02), .1 * look(${STATE}).y * smoothstep(1.6, 1.68, spot.y) * smoothstep(.04, .22, aUv.y));`;
// A hat goes over hair that hangs down: it comes out from under the rim, a pony tail at the nape. Ears lie flat under such hair.
const TUCK = /* glsl */`
  if (part == 0 && aTag.z == ${SKIN}. && position.y > 1.55) { if (abs(look(${PICK + (G.tail >> 2)})[${G.tail & 3}] - 1.5) < .6) spot = mix(spot, vec3(0., 1.62, -.02), .2); }
  else if (part == ${G.tail} && look(${PICK + (G.hat >> 2)})[${G.hat & 3}] > ${HAT.hoodDown}.5) { if (choice == ${HAIR_TAIL.pony}.) spot.y -= .105 * smoothstep(1.47, 1.66, spot.y); spot = mix(spot, vec3(0., 1.6, -.02), .08 * smoothstep(1.575, 1.612, spot.y)); }`;
// Optional parts that this person does not wear shrink to nothing.
const POSE = /* glsl */`
  vec3 spot = position, turn = normal;
  int tag = int(aTag.x + .5); int part = tag >> 4; float choice = float(tag & 15), pick = look(${PICK} + (part >> 2))[part & 3]; bool worn = part == 0 || (choice < 7.5 ? abs(pick - choice) < .5 : pick > choice - 7.5);
  vec4 m0 = vec4(0.), m1 = vec4(0.), m2 = vec4(0.);
  if (worn) for (int k = 0; k < 4; k++) { float w = aShare[k]; if (w <= 0.) break; int b = int(aBone[k] + .5) * 3; m0 += w * look(b); m1 += w * look(b + 1); m2 += w * look(b + 2); }`;
const PLACE = 'vec3 transformed = vec3(dot(m0, vec4(spot, 1.)), dot(m1, vec4(spot, 1.)), dot(m2, vec4(spot, 1.)));';
// Skirts and coats lie over the legs: a point of the cloth with a leg further out in front of it moves out until it lies on that leg.
// Around the hips cloth rides up as well: a short jacket would go along to the knee otherwise. The colour slots of coats count from 64, those of jackets from 128.
const CLOTH = /* glsl */`
  float outside(vec3 o, vec3 n, float thick) {
    float far = 0.;
    for (int i = 0; i < 6; i++) { // thigh and shin of the left leg, of the right one, and of the cloth that stretches between them
      int k = i & 1, s0 = i >> 1; vec4 a = look(${JOINTS} + k + (s0 == 1 ? 3 : 0)), b = look(${JOINTS} + k + 1 + (s0 == 1 ? 3 : 0)); if (s0 == 2) { a = mix(a, look(${JOINTS} + 3 + k), .5); b = mix(b, look(${JOINTS} + 4 + k), .5); }
      vec3 u = b.xyz - a.xyz, w = a.xyz - o; float uu = dot(u, u), un = dot(u, n), wn = dot(w, n), wu = dot(w, u);
      float s = clamp((un * wn - wu) / max(uu - un * un, 1e-5), 0., 1.); float t = wn + s * un; float r = mix(a.w, b.w, s) + thick, d = length(w + u * s - n * t); // d: how far the leg lies beside the way out; far ahead, as from the crease of the hip along the thigh, it does not count
      float near = (1. - smoothstep(r * .9, r * 2.4, d)) * (1. - smoothstep(.1, .2, t)); if (near > 0.) far = max(far, near * (t + sqrt(max(r * r - d * d, 0.))));
    }
    return clamp(far, 0., .32);
  }`;

export function depthMaterial(rows) {
  const m = new THREE.MeshDepthMaterial();
  m.onBeforeCompile = (s) => { s.uniforms.uPeople = { value: rows.map }; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${VERTEX_HEAD}`).replace('#include <begin_vertex>', `${POSE}\n${PLACE}`); };
  return m;
}

// With `faces` it is the material of faces and of nothing else, without it that of all the rest: one shader for both would keep the player waiting twice as long at the start.
// cloth: a texture with one layer per kind. stuff: per layer [roughness, fuzz, how much water it soaks up, number of its texture or -1].
// Water soaks into cloth and makes it dark; below zero it stays on top and makes it shine. size: per layer the metres that its texture covers.
// fine: a clear wet film on top and an inside to the cloth, for Sjaan. faces: see MORPH. glow: layers whose second colour throws light back.
export function peopleMaterial(rows, { cloth, stuff = [], size = [], fine = false, faces = null, glow = [] }) {
  const m = fine ? new THREE.MeshPhysicalMaterial({ roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.2, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uPeople: { value: rows.map }, ...(faces ? { uFaces: { value: faces.map } } : { uCloth: { value: cloth }, uStuff: { value: stuff.map((q) => new THREE.Vector4(...q)) }, uSize: { value: size.map((q) => new THREE.Vector2(...q)) } }), uTime: U.time, uWet: U.wet, uRain: U.rain, uNight: U.night });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>${VERTEX_HEAD}${faces ? 'uniform highp sampler2D uFaces;' : CLOTH}`)
      .replace('#include <beginnormal_vertex>', `${POSE}${faces ? MORPH(faces) : fine ? PRESS : TUCK}
        ${PLACE} vec3 objectNormal = normalize(vec3(dot(cross(m1.xyz, m2.xyz), turn), dot(cross(m2.xyz, m0.xyz), turn), dot(cross(m0.xyz, m1.xyz), turn)));
        ${faces ? '' : `float loose = worn && aTag.y > 63.5 ? smoothstep(1.12, .9, position.y) : 0.;
        if (loose > 0.) {
          vec3 away = vec3(position.x, 0., position.z + .015); away.y = (aTag.y > 127.5 ? .8 : .15) * smoothstep(.8, .92, position.y) * length(away); away = normalize(away); vec3 n = normalize(vec3(dot(m0.xyz, away), dot(m1.xyz, away), dot(m2.xyz, away))); float side = dot(objectNormal, n) < 0. ? -1. : 1., thick = ${fine ? '.016' : `(part == ${G.skirt} ? .011 : .018)`} + .005 * side;
          vec3 e = normalize(abs(n.y) < .9 ? cross(vec3(0., 1., 0.), n) : vec3(1., 0., 0.)), f = cross(n, e); float d0 = outside(transformed, n, thick) * loose;
          if (d0 > 0.) { float d1 = outside(transformed + e * .02, n, thick) * loose, d2 = outside(transformed + f * .02, n, thick) * loose; objectNormal = normalize(objectNormal - side * (e * clamp((d1 - d0) / .02, -1.1, 1.1) + f * clamp((d2 - d0) / .02, -1.1, 1.1))); transformed += n * d0; }
        }`}
        int slot = ${PAINT} + (int(aTag.y + .5) & 63); vPaint = look(slot).rgb; vPaint2 = look(slot + 1).rgb; int layer = int(aTag.z + .5); vKind = vec2(layer > 63 ? look(${WEAR})[layer - 64] : aTag.z, aRow); vCloth = aUv; vSpot = vec4(position, aTag.w / 255.);`)
      .replace('#include <begin_vertex>', '')
      // Under a hanging arm, trunk and sleeve lie in each other at a slant, and the line between them would fray: the trunk goes first there, and with it the straps on it. So does a coat before the legs in it.
      .replace('#include <project_vertex>', faces ? '#include <project_vertex>' : `#include <project_vertex>
        float seam = (abs(position.x) - .15) * .965 + (position.y - 1.452) * .261; // how far a point lies beyond the edge of the arm hole
        float pit = ${fine ? `layer == ${FIRST}` : `(part == ${G.top} || part == ${G.bag})`} ? smoothstep(-.1, -.03, seam) * smoothstep(0., -.02, seam) * smoothstep(1.16, 1.24, position.y) * smoothstep(1.41, 1.36, position.y) : 0.; pit = max(pit, loose);
        if (pit > 0.) { vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1. + .02 * pit / mvPosition.z), 1.); gl_Position.z = q.z / q.w * gl_Position.w; }`)
      // Look up shadows a step towards the sun: houses and trees shade people, their own sleeves do not.
      .replace('#include <shadowmap_vertex>', `#include <shadowmap_vertex>
        #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
          vec3 away = normalize(vec3(directionalShadowMatrix[0][0][2], directionalShadowMatrix[0][1][2], directionalShadowMatrix[0][2][2]));
          vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(worldPosition.xyz - away * .45, 1.);
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vCloth; varying vec4 vSpot; flat varying vec3 vPaint, vPaint2; flat varying vec2 vKind; uniform highp sampler2D uPeople;
        ${faces ? '' : `uniform mediump sampler2DArray uCloth; uniform vec4 uStuff[${stuff.length}]; uniform vec2 uSize[${stuff.length}];`} uniform float uTime, uWet, uRain, uNight; ${NOISE}
        vec4 look(int i) { return texelFetch(uPeople, ivec2(i, int(vKind.y + .5)), 0); }
        vec3 gN; float gAo, gRough; ${faces ? 'const bool gSkin = true;' : 'vec3 gStrand; float gInk, gGloss, gGlow, gMetal; vec2 gDrop; int gLayer; bool gSkin;'}
        float line(float d, float w) { float a = fwidth(d) + 1e-5; return 1. - smoothstep(w - a, w + a, abs(d)); }
        ${faces ? FACES : DROPS}`)
      .replace('#include <color_fragment>', faces ? 'vec3 paint = vPaint; gN = vec3(0., 0., 1.); gAo = clamp(vSpot.w, 0., 1.); face(paint); diffuseColor.rgb = paint;' : /* glsl */`
        gLayer = int(vKind.x + .5); vec4 stuff = uStuff[gLayer]; vec3 paint = vPaint; vec2 metres = vCloth * uSize[gLayer];${fine ? ` metres *= gLayer == ${FIRST + 1} && vCloth.x > .5 ? vec2(1.9, .77) : gLayer == ${FIRST} && vCloth.y < .048 ? vec2(.45, 1.) : vec2(1.); // hood and collar` : ''}
        gN = vec3(0., 0., 1.); gAo = clamp(vSpot.w, 0., 1.); gRough = stuff.x; gInk = 0.; gGloss = 0.; gGlow = 0.; gMetal = 0.; gDrop = vec2(0.); gSkin = gLayer == ${SKIN};
        vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; float top = dot(normalize(vNormal), up);
        if (stuff.w >= 0.) {
          vec4 t = texture(uCloth, vec3(vCloth, stuff.w)); gN.xy = (t.xy * 255. - 128.) / 127.; gN.z = sqrt(max(.04, 1. - dot(gN.xy, gN.xy)));
          gInk = t.w; gAo *= mix(.55, 1., t.z); paint = mix(paint, vPaint2, gInk) * mix(.75, 1., t.z);
        } else if (gLayer == ${HAIR}) {
          float a = vCloth.x * 260.; float strand = vnoise(vec2(a, vCloth.y * 5.)) * .6 + vnoise(vec2(a * 2.3 + 9., vCloth.y * 9.)) * .4; float far = clamp(fwidth(a) * .7, 0., 1.);
          float lock = vnoise(vec2(a * .16, vCloth.y * 2.3)) * .6 + vnoise(vec2(a * .37 + 5., vCloth.y * 3.1)) * .4; // whole locks stay visible from further away
          // Hair grows out of the skin, strand by strand.
          float root = smoothstep(.035, .1, vCloth.y + (mix(strand, .5, far) - .5) * .075); strand = mix(strand, .5, far) * .5 + lock * .5; paint = mix(look(${PAINT}).rgb, paint * (.3 + 1.38 * strand), root); gAo = mix(1., gAo, root); gN = normalize(vec3((strand - .5) * -1.7 * root, 0., 1.)); gRough = mix(.75, mix(.4, .56, strand), root);
        } else if (gSkin) { float n = vnoise(vSpot.zy * 160.) * .5 + vnoise(vSpot.xy * 90.) * .5; paint *= .9 + .2 * n; paint = mix(paint, paint * vec3(1.12, .82, .78), .35 * smoothstep(1.2, 1.1, vSpot.y)); gRough = .5; } else if (gLayer == ${METAL}) gMetal = 1.;
        // Cloth that is out in the rain turns darker from the top down; rubber gets drops instead.
        float soaked = uWet * uRain * smoothstep(-.5, .5, top) * look(${STATE}).x;
        paint *= 1. - .42 * max(0., stuff.z) * soaked; gRough = mix(gRough, gRough * .6, abs(stuff.z) * soaked);
        ${fine ? `if (gLayer == ${FIRST} || gLayer == ${FIRST + 1} || gLayer == ${RUBBER}) { gGloss = gInk > .5 ? .25 : 1.; float seen = look(${STATE}).x; if (seen > .02 && uRain > .02) drops(metres, top, uRain * seen); }
        ` : ''}
        ${glow.length ? `if (${glow.map((l) => `gLayer == ${l}`).join(' || ')}) gGlow = step(.5, gInk);` : ''}
        ${fine ? `if (!gl_FrontFacing && gLayer == ${HAIR}) { paint *= .4; gAo = .5; } else if (!gl_FrontFacing && !gSkin) { gN = vec3(0., 0., 1.); gDrop = vec2(0.); gGloss = gGlow = 0.; gRough = .85; float seam = max(step(.1, abs(vSpot.x)) * step(1.15, vSpot.y), smoothstep(.58, .7, vSpot.y) * step(vSpot.y, 1.15)); paint = mix(look(${PAINT + 12}).rgb, vPaint * .7, seam); gAo = mix(.75 - .55 * smoothstep(0., .16, vSpot.y < 1. ? vSpot.y - .47 : vSpot.z < .02 ? .12 : .06), .7, seam); } // in a fold or a slit at the arm hole one sees cloth, not a hole` : ''}
        diffuseColor.rgb = paint;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, .05, 1.);')
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = ${faces ? '0.' : 'gMetal'};`)
      .replace('#include <normal_fragment_maps>', /* glsl */`${fine ? 'if (gSkin && !gl_FrontFacing) normal = -normal;' : ''} // skin has no inside
        vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), qx = cross(py, normal), qy = cross(normal, px); ${faces ? 'float h = gN.x; vec3 g = (qx * dFdx(h) + qy * dFdy(h)) / max(dot(px, qx), 1e-12); normal = normalize(normal - clamp(g, -.6, .6) * smoothstep(.25, .6, dot(normal, normalize(vViewPosition))));' : `
        vec2 sx = dFdx(vCloth), sy = dFdy(vCloth); vec3 T = qx * sx.x + qy * sy.x, B = qx * sx.y + qy * sy.y; T *= inversesqrt(max(dot(T, T), 1e-20)); B *= inversesqrt(max(dot(B, B), 1e-20));
        gStrand = normalize(B - normal * .12); if (!gSkin) normal = normalize(T * gN.x + B * gN.y + normal * gN.z);`}`)
      .replace('#include <emissivemap_fragment>', faces ? '' : `totalEmissiveRadiance += gGlow * vPaint2 * (.04 + .3 * uNight) * (.35 + .65 * pow(clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.));`)
      .replace('#include <clearcoat_normal_fragment_maps>', fine ? 'clearcoatNormal = normalize(mix(nonPerturbedNormal, normal, .75) + T * gDrop.x + B * gDrop.y);' : '')
      // What skin and hair do with every light, on top of what all materials do.
      .replace('#include <lights_physical_pars_fragment>', /* glsl */`#include <lights_physical_pars_fragment>
        void RE_Direct_People(const in IncidentLight light, const in vec3 at, const in vec3 n, const in vec3 eye, const in vec3 coat, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
          RE_Direct_Physical(light, at, n, eye, coat, material, reflectedLight); float nl = dot(n, light.direction);
          if (gSkin) reflectedLight.directDiffuse += (max(0., (nl + .35) / 1.35) - max(0., nl)) * light.color * material.diffuseColor * vec3(.17, .065, .035); // light that went into the skin comes out red, a little past the edge of the shade
          ${faces ? '' : `else if (gLayer == ${HAIR}) { float s = dot(gStrand, normalize(light.direction + eye)); reflectedLight.directSpecular += pow(max(0., 1. - s * s), 48.) * max(0., nl * .7 + .3) * light.color * (material.diffuseColor * .2 + .004); } // a band across the strands
          else { float slant = 1. - clamp(dot(n, eye), 0., 1.); reflectedLight.directSpecular += slant * slant * slant * clamp(.5 - .6 * dot(light.direction, eye), 0., 1.) * clamp(nl + .4, 0., 1.) * light.color * (.05 + .17 * uWet); } // a light behind somebody draws their outline`}
        }
        #undef RE_Direct
        #define RE_Direct RE_Direct_People`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        ${fine ? 'material.clearcoat = gGloss * mix(.55, 1., uWet); material.clearcoatRoughness = mix(.34, .17, uWet); material.clearcoatF90 = .4;' : ''}`)
      .replace('#include <aomap_fragment>', /* glsl */`
        // Light from shop windows and headlamps comes from where the map of it is brightest: that gives a body a bright and a dark side. Right in front of a window there is less of it than on the ground, or a yellow coat burns out.
        if (uTownLit > .01) {
          vec2 k = .7 * uTown.zw; vec3 w = texture2D(uTownShops, tUv - vec2(k.x, 0.)).rgb, e = texture2D(uTownShops, tUv + vec2(k.x, 0.)).rgb, a = texture2D(uTownShops, tUv - vec2(0., k.y)).rgb, s = texture2D(uTownShops, tUv + vec2(0., k.y)).rgb;
          vec2 slope = vec2(dot(e - w, vec3(1.)), dot(s - a, vec3(1.))) / (dot(w + e + a + s, vec3(.5)) + 1e-4); float far = length(slope), one = min(1., far * 1.6); vec3 from = vec3(slope.x, 0., slope.y) / (far + 1e-4), all = uTownLit * RECIPROCAL_PI * shineAt(texture2D(uTownShops, tUv + tN.xz * .9 * uTown.zw), tAt.y), out0 = normalize(tAt - cameraPosition);
          vec3 less = all / (1. + 1.3 * max(all.r, max(all.g, all.b))); reflectedLight.indirectDiffuse += diffuseColor.rgb * (less * (1. + one * (1.15 * smoothstep(-.4, 1., dot(tN, from)) - .75)) - all);
          reflectedLight.directSpecular += less * one * smoothstep(.5, .97, dot(reflect(out0, tN), from)) * ${fine ? 'max(gGloss, 1. - gRough)' : '(1. - gRough)'} * (.05 + .5 * pow(1. - clamp(-dot(out0, tN), 0., 1.), 4.));
        }
        float rim = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
        vec3 deep = mix(vec3(gAo), max(vec3(gAo), ((gAo * (2.04 * paint - .332) + (.642 - 4.795 * paint)) * gAo + 2.755 * paint + .69) * gAo), gSkin ? .3 : .7); // light that comes back out of a fold carries the colour of the cloth
        reflectedLight.indirectDiffuse *= deep${faces ? '' : ' * (1. + stuff.y * rim * 1.6)'}; reflectedLight.indirectSpecular *= gAo * gAo * (1. - .7 * rim); reflectedLight.directDiffuse *= mix(1., gAo, .6); reflectedLight.directSpecular *= gAo * smoothstep(0., .3, dot(nonPerturbedNormal, geometryViewDir)); // on the outline itself a pixel can lie just beside the cloth, and would glitter
        ${fine ? 'clearcoatSpecularIndirect *= gAo * gAo * (1. - .7 * rim); clearcoatSpecularDirect *= gAo;' : ''}
        reflectedLight.indirectDiffuse += uNight * vec3(.05, .04, .029) * diffuseColor.rgb * gAo; // what a lit town throws back into the dark
        if (gSkin) reflectedLight.indirectDiffuse *= mix(vec3(1.), mix(vec3(1.13, .98, .88), vec3(1.2, .95, .84), 1. - gAo), mix(.3, 1., smoothstep(.08, .45, diffuseColor.r))); // light shines red through skin, less so through dark skin
        ${faces ? '' : `else if (gLayer == ${HAIR}) { float s = dot(gStrand, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz + normalize(vViewPosition))); reflectedLight.indirectSpecular += pow(max(0., 1. - s * s), 48.) * gAo * irradiance * (diffuseColor.rgb * .26 + .005); }`}`)
      // Right under a lamp or in front of a shop a yellow coat would burn out: the brightest light is held back.
      .replace('#include <opaque_fragment>', `float knee = .75 - .2 * uNight, peak = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) - knee; if (peak > 0.) outgoingLight *= (knee + peak / (1. + 2.4 * peak)) / (peak + knee);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `people-${faces ? 'face' : fine}-${stuff.length}`;
  return m;
}

// Eyes, brows, lips and what weather and years do to a face, in metres from the point between the eyes.
const FACES = /* glsl */`
  void face(inout vec3 c) {
    vec3 p = vSpot.xyz - vec3(0., 1.64, .008); vec4 state = look(${STATE}), gaze = look(${STATE + 1}), iris = look(${STATE + 2}), brow = look(${STATE + 3}), skin = look(${STATE + 4}), own = look(${LINES}); vec3 hair = look(${PAINT + 1}).rgb;
    float m = p.x < 0. ? -1. : 1.; vec2 q = vec2(abs(p.x), p.y); float front = smoothstep(.02, .05, p.z);
    float pore = mix(vnoise(p.xy * 700.) * .5 + vnoise(p.zy * 520. + 7.) * .5, .5, clamp(length(fwidth(p)) * 900., 0., 1.)); float blot = vnoise(p.xy * 95. + 3.) * .5 + vnoise(p.zy * 60.) * .5;
    vec3 base = c; c *= .9 + .13 * blot + .07 * pore; gRough = .52 - .1 * smoothstep(.03, 0., q.x) * smoothstep(-.06, -.02, p.y) + .08 * pore; float h = pore * .00002;
    // Cold cheeks, a red nose and ears.
    float red = .55 * exp(-dot((q - vec2(.044, -.03)) / vec2(.02, .015), (q - vec2(.044, -.03)) / vec2(.02, .015))) + .8 * exp(-dot((p - vec3(0., -.04, .112)) / .014, (p - vec3(0., -.04, .112)) / .014)) + .1 * smoothstep(-.085, -.1, p.y) * front;
    c = mix(c, base * vec3(1.08, .7, .64), red * (.3 + .4 * skin.x) * front); c *= 1. - .22 * smoothstep(.0095, .004, length((q - vec2(.0285, -.0125)) * vec2(.55, 1.))) * front;
    // Years: lines from the corners of the eyes, on the forehead and beside the mouth.
    if (skin.z > .02 && front > 0.) {
      vec2 w = q - vec2(.0465, -.001); float fan = atan(w.y, w.x) + .5 * vnoise(w * 260.); float feet = pow(.5 + .5 * cos(fan * 8.), 4.) * smoothstep(.002, .007, length(w)) * smoothstep(.0165, .008, length(w)) * step(0., w.x);
      float at = (p.y + .0028 * vnoise(p.xx * 55.)) * 121.; float rows = pow(.5 + .5 * cos(at * 6.283), 6.) * smoothstep(.034, .042, p.y) * smoothstep(.066, .058, p.y) * smoothstep(.046, .02, q.x + .02 * vnoise(vec2(floor(at + .5) * 3.7, p.x * 40.)));
      float under = line(p.y + .0145 + (q.x - .031) * (q.x - .031) * -14., .0006) * smoothstep(.0125, .004, abs(q.x - .03)); float frown = line(q.x - .0065 - (p.y - .015) * .12, .0005) * smoothstep(.012, .017, p.y) * smoothstep(.028, .02, p.y);
      float f = (feet * .5 + rows * .55 + under * .5 + frown * .45) * skin.z; c *= 1. - .26 * f; h -= f * .0003;
    }
    if (skin.y > .02) { float beard = smoothstep(.05, .07, q.x + max(0., -p.y - .045) * 2.4) + smoothstep(-.036, -.062, p.y); beard = clamp(beard, 0., 1.) * smoothstep(.012, -.03, p.y) * smoothstep(-.128, -.108, p.y) * smoothstep(-.035, .005, p.z); c = mix(c, mix(c * .55, hair * .6, .5), beard * skin.y * (.55 + .23 * (vnoise(p.xy * 1500.) + vnoise(p.zy * 1500. + 5.)))); }
    // Brows: short hairs along an arch.
    float bx = (q.x - .0115) / .0375; float by = q.y - (.0165 + brow.x + .0085 * sin(clamp(bx, 0., 1.) * 2.5) - .0015 * bx + brow.z * (bx - .4)); float bt = mix(.0036, .0011, bx * bx) * brow.y;
    float hairs = .55 + .45 * vnoise(vec2((q.x * .8 + by * 1.6) * 1300., by * 260.)); float brows = smoothstep(bt * 1.25, bt * .45, abs(by)) * smoothstep(-.04, .05, bx) * smoothstep(1.05, .85, bx) * hairs * front; c = mix(c, hair * brow.w, .86 * brows); gRough = mix(gRough, .7, brows); h += brows * .0002;
    // Lips. When somebody talks they part.
    vec2 l = vec2(p.x, p.y + .0688 - gaze.w * p.x * p.x * 7.); float lx = l.x / (.0245 * own.w); float bow = max(0., 1. - lx * lx); float gap = gaze.z * .0055 * pow(bow, .6);
    float upper = .0072 * own.z * bow * (1. - .22 * exp(-l.x * l.x / (.0032 * .0032))); float lower = -.0082 * own.z * pow(bow, .8) - gap; float lips = smoothstep(-.0007, .0009, min(upper - l.y, l.y - lower)) * smoothstep(1.08, .96, abs(lx)) * step(.05, p.z);
    c = mix(c, base * mix(vec3(.93, .7, .67), vec3(.86, .4, .4), skin.x), lips * .8); gRough = mix(gRough, .36, lips); h += lips * .00009 * vnoise(vec2(l.x * 1500., l.y * 130.));
    float mouth = smoothstep(.0011, .0003, abs(l.y + gap * .5) - gap * .5) * smoothstep(1.12, .95, abs(lx)) * step(.05, p.z); c = mix(c, vec3(.055, .015, .012), mouth * .82); if (gap > .001) c = mix(c, vec3(.55, .5, .43), smoothstep(.0002, .0009, -l.y) * smoothstep(gap * .45, gap * .3, -l.y) * smoothstep(.7, .5, abs(lx)));
    vec3 n = vec3(q.x - .0063, p.y + .0492, (p.z - .101) * .55); c *= 1. - .8 * smoothstep(.0042, .0022, length(n));
    // Eyes: a ball seen through the slit between the lids.
    vec2 e = q - vec2(.031, 0.); float t = e.x / .0145; float arc = max(0., 1. - t * t); float hi = .0052 * own.x * pow(arc, .7) * (1. - .16 * t) * (1. - .17 * skin.z) + own.y * t; /* lids grow heavy with the years */ float lo = -.0043 * pow(arc, .8) + own.y * t; hi = mix(hi, lo + .0002, state.z);
    float slit = min(hi - e.y, e.y - lo); float a = fwidth(e.y) + 1e-5; float open = smoothstep(-a, a, slit) * step(abs(t), 1.) * front;
    float lash = line(e.y - hi - .0003, .0008 + .2 * a) * smoothstep(1.18, .98, t) * smoothstep(-1.05, -.8, t) * front; float fold = smoothstep(.0011, .0003, abs(e.y - .0058 * pow(max(0., 1. - t * t * .72), .7) - .0034)) * smoothstep(1.15, .7, abs(t)) * front;
    c *= 1. - .4 * fold; h -= fold * .0002; c = mix(c, c * .55, smoothstep(.0011, .0002, abs(e.y - lo)) * step(abs(t), 1.) * front * .6);
    if (open > 0.) {
      vec2 i = e - vec2(gaze.x * m, gaze.y) * .0052; float r = length(i); float disc = smoothstep(a, -a, r - .0059); float ang = atan(i.y, i.x); float rays = .75 + .5 * vnoise(vec2(ang * 9., r * 900.));
      vec3 ball = vec3(.47, .435, .4) * (.5 + .5 * smoothstep(.02, .3, base.g)) * (1. - .28 * smoothstep(.008, .0145, abs(e.x))); /* skin all round lights it up */ ball = mix(ball, iris.rgb * rays * mix(1.25, .5, smoothstep(.0042, .0059, r)), disc); ball = mix(ball, vec3(.008), smoothstep(a, -a, r - .0024));
      ball *= mix(.3, 1., smoothstep(0., .0058, hi - e.y)); ball += .55 * (1. - .65 * uNight) * smoothstep(.0011 + a, .0011 - a, length(i - vec2(-.0018 * m, .0021))) * disc * min(1., 2e-6 / (a * a));
      c = mix(c, ball, open); gRough = mix(gRough, .08, open); h = mix(h, 0., open);
    }
    c = mix(c, hair * .22, lash * (.75 + .2 * iris.w)); gAo *= 1. - .2 * front * exp(-dot((q - vec2(.03, .005)) / vec2(.021, .0095), (q - vec2(.03, .005)) / vec2(.021, .0095)));
    // In a hood the face lies in the shade.
    gAo *= 1. - state.y * (.3 * smoothstep(-.02, .07, p.y) + .34 * smoothstep(.035, .07, q.x) + .3 * smoothstep(-.09, -.12, p.y)); gN.x = h;
  }`;

// Beads that sit on wet rubber, and now and then one that runs down and leaves a trail. p in metres, y down the cloth.
const DROPS = /* glsl */`
  void bead(vec2 p, float cell, float share, inout vec2 n, inout float body) {
    vec2 g = p / cell, i = floor(g), f = fract(g) - .5; float r = h12(i + 3.7); if (r > share) return;
    vec2 o = (vec2(h12(i + 11.3), h12(i + 27.1)) - .5) * .5; float s = .14 + .2 * h12(i + 5.9); vec2 d = f - o; float l = length(d) / s; if (l > 1.) return;
    float k = clamp(2.2 - fwidth(g.x) * 5., 0., 1.); n += d / s * l * 1.1 * k; body = max(body, k * (1. - l * l));
  }
  void drops(vec2 p, float top, float rain) {
    vec2 n = vec2(0.); float body = 0.;
    bead(p, .0065, .5 * rain, n, body); bead(p + 3.1, .011, .4 * rain, n, body);
    float lane = p.x / .034; float i = floor(lane), r = h12(vec2(i, 4.)); float pace = .045 + .07 * r; float y = p.y / .42 - uTime * pace / .42 + r * 9.; float j = floor(y); float f = fract(y); // f runs to 1 at the drop itself
    if (h12(vec2(i, j)) < .75 * rain) {
      float x = (fract(lane) - .5) * .034 - .008 * sin(p.y * 31. + r * 40.) * .5; float w = f > .97 ? .0024 : max(.0014 * smoothstep(.35, .97, f), 1e-4); float d = abs(x) / w;
      float k = clamp(2. - fwidth(p.x) / .0022, 0., 1.); if (d < 1.) { n.x += x / w * .8 * k; body = max(body, (f > .97 ? 1. : .5) * k * (1. - d * d)); if (f > .97) n.y += (f - .985) * 60. * k; }
    }
    n *= .9 * smoothstep(-.75, -.2, top + 1.); gDrop = n; gN.xy += n * .5; gN = normalize(gN); gRough = mix(gRough, .12, body * .6);
  }`;
