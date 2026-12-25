// What vehicles are made of: one opaque material and one for glass. Vertices say what they are, instances say which vehicle they belong to
// and how it moves, so that a whole car is one draw call: the vertex shader spins its wheels, leans its body and dents its panels.
import * as THREE from 'three';
import { U } from './materials.js';
import { artTexture, grimeTexture } from './carart.js';
import { streetTexture } from './surroundings.js';

// Kinds of surface. TYRE and RIM turn and steer, FORK only steers, CRANK and PEDAL are driven by the rider; uv tells them where (see VERT).
// From HEAD on they shine: headlights, tail and brake lights, brake lights only, police flashers left and right, reversing lights, whatever
// is lit when it gets dark, and signs. BELLOWS do not, they bend. A PANE is a window that is too far away to be glass.
export const K = { PLAIN: 0, PAINT: 1, LIVERY: 2, PLATE: 3, DECAL: 4, TYRE: 5, RIM: 6, FORK: 7, CRANK: 8, PEDAL: 9, HEAD: 10, TAIL: 11, BRAKE: 12, LEFT: 13, RIGHT: 14, BELLOWS: 15, BACK: 16, NIGHT: 17, SIGN: 18, PANE: 19 };
const DENTS = 14; const ROWS = 64;

// iPaint: colour, style (1 stripes, 2 metallic, 3 both; 4 less while its siren is on). iLamp: headlights, tail lights (over 1 when braking), flashers + 4 for reversing, half the track.
// iMove: heave, dive, roll, steering angle. iMore: seed, dirt (2: burnt out), row of dents or 0, wheel spin. Bellows: iLamp stretch and bend over a crest, iMove.w bend in a curve.
// Every number that a vertex hands on to the pixels costs more than working something out, so there are as few as possible.
const PASS = /* glsl */`
  varying vec4 vAt; varying vec3 vPat; // vAt: place on the vehicle, and how far it is dented. vPat: uv, and how much light gets there.
  flat varying uvec4 vWhole; // what is the same for a whole triangle: colour; roughness, metal, paint and kind; seed, dirt, style and direction of the vehicle; how bright it shines`;
const VERT = /* glsl */`
  attribute vec4 aTint, aFin, iPaint, iLamp, iMove, iMore;
  uniform float uNight; uniform sampler2D uDents; vec3 gP;
  vec2 rot(vec2 a, float t) { float c = cos(t), s = sin(t); return vec2(a.x * c - a.y * s, a.x * s + a.y * c); }
  vec3 dent(vec3 p) {
    vec3 o = vec3(0.); float j = .8 + .3 * sin(p.x * 13. + p.y * 9.) * sin(p.z * 11. - p.y * 7.) + .12 * sin(p.z * 31. + p.y * 23. + p.x * 17.);
    for (int i = 0; i < ${DENTS}; i++) { vec4 d = texelFetch(uDents, ivec2(i, int(iMore.z)), 0); if (d.w <= 0.) break; vec3 q = vec3(p.x - d.x, (p.y - .7) * .7, p.z - d.z); float f = max(0., 1. - dot(q, q) / 1.32); f *= f * d.w * j; o -= vec3(normalize(d.xz + 1e-4), .12).xzy * f; }
    return o;
  }
  float shine(float k) {
    float f = mod(iLamp.z, 4.);
    return k < 10.5 ? iLamp.x * 7. : k < 11.5 ? iLamp.y * 1.1 + max(0., iLamp.y - 1.) * 4. : k < 12.5 ? max(0., iLamp.y - 1.) * 6. : k < 13.5 ? 9. * step(.5, f) * step(f, 1.5) : k < 14.5 ? 9. * step(1.5, f) : k < 15.5 ? 0. : k < 16.5 ? step(4., iLamp.z) * 3. : k < 17.5 ? uNight * .8 : .25 + .9 * uNight;
  }`;
const TURN = /* glsl */`
  float kind = floor(aFin.w * 255. + .5); vec3 own = pow(aTint.rgb, vec3(2.2)), tint = own; vPat = vec3(uv, aFin.z); vAt = vec4(position, 0.); gP = position;
  if (kind == ${K.PAINT}. || kind == ${K.DECAL}.) tint = mix(own, iPaint.rgb * (kind == ${K.DECAL}. ? vec3(1.) : own), aTint.a);
  if (kind == ${K.LIVERY}.) tint = aTint.rgb;
  if (kind > 4.5 && kind < 9.5) {
    // uv: z of the axis to steer round, height of the axle, negative when it does not steer. Bicycle wheels stand aTint.a / 2 metres in front of that axis.
    vec3 c = vec3(sign(position.x) * iLamp.w, abs(uv.y), uv.x); float s = iMore.w;
    if (kind < 6.5) {
      c.z += aTint.a * .5; vec3 q = position - c; vAt.xyz = q; s *= .33 / c.y; q.yz = rot(q.yz, s); objectNormal.yz = rot(objectNormal.yz, s); gP = c + q; vAt.w = q.y / c.y;
    } else if (kind == ${K.CRANK}.) { gP.yz = c.yz + rot(position.yz - c.yz, s * .315); objectNormal.yz = rot(objectNormal.yz, s * .315); }
    else if (kind == ${K.PEDAL}.) { vec2 a = vec2(position.x > 0. ? .165 : -.165, 0.); gP.yz += rot(a, s * .315) - a; }
    if (uv.y > 0. && kind < 7.5) { c.z = uv.x; gP.zx = c.zx + rot(gP.zx - c.zx, -iMove.w); objectNormal.zx = rot(objectNormal.zx, -iMove.w); }
  } else if (kind == ${K.BELLOWS}.) { float k = position.z / .3 * .5, a = iMove.w * k; gP.z *= iLamp.x; gP.yz = rot(gP.yz, iLamp.y * k); gP.zx = rot(gP.zx, a); objectNormal.zx = rot(objectNormal.zx, a); }
  else {
    if (iMore.z > .5) { vec3 a = normalize(cross(normal, abs(normal.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), b = cross(normal, a), d = dent(gP); objectNormal = normalize(cross(a * .04 + dent(gP + a * .04) - d, b * .04 + dent(gP + b * .04) - d)); gP += d; vAt.w = length(d); }
    gP.xy = rot(gP.xy, iMove.z); objectNormal.xy = rot(objectNormal.xy, iMove.z); gP.yz = rot(gP.yz, iMove.y); objectNormal.yz = rot(objectNormal.yz, iMove.y); gP.y += iMove.x;
  }
  uvec3 c10 = uvec3(sqrt(min(tint, 1.)) * 1023. + .5); uvec4 f8 = uvec4(vec4(aFin.xy, aTint.a, aFin.w) * 255. + .5);
  vWhole = uvec4(c10.r | c10.g << 10 | c10.b << 20, f8.x | f8.y << 8 | f8.z << 16 | f8.w << 24,
    uint(iMore.x * 255. + .5) | uint(iMore.y * 100. + .5) << 8 | uint(iPaint.w + 4.5) << 16 | uint(fract(atan(instanceMatrix[2].x, instanceMatrix[2].z) * .15915494) * 8191.) << 19, kind > 9.5 && kind < 18.5 ? floatBitsToUint(shine(kind)) : 0u);`;
const UNPACK = /* glsl */`
  {
    uvec4 a = vWhole; vec3 c = vec3(a.x & 1023u, a.x >> 10 & 1023u, a.x >> 20) / 1023.; gTint = vec4(c * c, float(a.y >> 16 & 255u) / 255.); gFin = vec4(vec2(a.y & 255u, a.y >> 8 & 255u) / 255., vPat.z, a.y >> 24);
    gCar = vec4(float(a.z & 255u) / 255., float(a.z >> 8 & 255u) / 100., float(a.z >> 16 & 7u) - 4., float(a.z >> 19) * 7.6708e-4); gGlow = uintBitsToFloat(a.w);
    vec3 n = (vec4(normalize(vNormal), 0.) * viewMatrix).xyz; float k = cos(gCar.w), s = sin(gCar.w); gFace = vec3(n.x * k - n.z * s, n.y, n.x * s + n.z * k);
  }`;
const FRAG = /* glsl */`
  uniform float uNight, uWet, uRain, uTime; uniform sampler2D uArt, uGrime, uStreet;
  // gTint: colour, paint. gFin: roughness, metal, light, kind. gCar: seed, dirt, style, direction. gFace: which way this looks, seen from the vehicle.
  vec4 gTint, gFin, gCar; vec3 gFace; float gGlow;
  // Tilt of raindrops (xy), where they are (z) and cloudy noise (w), laid over the surface along the axis it faces most.
  vec4 grime(vec3 p, float s) { vec3 a = abs(gFace.xyz); return texture2D(uGrime, (a.y > max(a.x, a.z) ? p.xz : a.x > a.z ? p.zy : p.xy) * s); }
  vec3 tilt(vec2 t) { vec3 a = abs(gFace.xyz), o = a.y > max(a.x, a.z) ? vec3(t.x, 0., t.y) : a.x > a.z ? vec3(0., t.y, t.x) : vec3(t, 0.); float c = cos(gCar.w), s = sin(gCar.w); return (viewMatrix * vec4(o.x * c + o.z * s, o.y, o.z * c - o.x * s, 0.)).xyz; }`;
// The houses across the street and the road itself, as far as they hide the sky in direction r. rgb is already weighed by a.
// spread: how many pixels of the strip fall on one of the screen. sky: how much of it this street sees; the less, the higher the houses stand.
// at: where in town. After dark a shop is only seen where light falls out of one, a few metres away in that direction.
const STREET = /* glsl */`
  float shops(vec2 p) { return textureLod(uTownShops, (p - uTown.xy) * uTown.zw, 0.).g * 7.; } // green, or tail lamps would count
  vec4 street(vec3 r, float spread, float rough, float sky, vec2 at) {
    float far = max(length(r.xz), .001), h = r.y / far, up = clamp(abs(h) * mix(.4, 1., sky), .01, .99), lit = uNight * 2.8, lod = min(log2(max(max(spread, rough * 80.), 1.)) + (h < 0. ? 1. : 0.), 5.), soft = .02 + rough * .5;
    vec2 q = vec2(atan(r.x, r.z) * .15915, up * .5), to = r.xz / far; vec3 day = mix(uHorizon, uTop, .3), sun = directionalLights[0].color * .32;
    if (uNight > .01 && up < .24) lit *= mix(clamp(max(shops(at + to * 4.), shops(at + to * 8.)), .06, 1.), 1., smoothstep(.18, .24, up));
    vec4 wall = textureLod(uStreet, q + vec2(0., .5), lod); wall.rgb = wall.rgb * (day + sun * max(-dot(to, uSunAt.xz), 0.)) + textureLod(uStreet, q, lod).rgb * lit;
    vec3 road = (day + sun * max(uSunAt.y, 0.)) * .07 + vec3(.075, .05, .03) * uNight + (wall.rgb + uHorizon * (1. - wall.a) * (.35 + .65 * sky)) * pow(1. - clamp(-r.y, 0., 1.), 4.) * (.12 + .45 * uWet); // the further off, the more a wet road mirrors
    return mix(wall, vec4(road, 1.), smoothstep(soft, -soft, h));
  }
  // The map of light in the streets (see shine.js) does not know who sends it. So a vehicle takes little of it while its own siren is on, and never
  // the red of tail lamps, or every car would paint itself red.
  vec3 shone(vec4 s, float y) { vec3 l = shineAt(s, y); l.r = min(l.r, max(l.g, l.b) * 2.2); return l * ((gCar.z < 0. ? .15 : 1.) / (1. + .15 * max(l.r, max(l.g, l.b)))); }
  #define shineAt shone`;

const dents = new THREE.DataTexture(new Float32Array(DENTS * ROWS * 4), DENTS, ROWS, THREE.RGBAFormat, THREE.FloatType); dents.needsUpdate = true;
const taken = new Set();
// A row in the table of dents for this vehicle, or 0 when all are taken: then it stays smooth.
export function dentRow() { for (let i = 1; i < ROWS; i++) if (!taken.has(i)) { taken.add(i); return i; } return 0; }
export function freeRow(i) { taken.delete(i); }
export function writeDents(row, list) { const a = dents.image.data; a.fill(0, row * DENTS * 4, (row + 1) * DENTS * 4); list.slice(-DENTS).forEach((d, i) => a.set([-d.x, 0, d.z, d.p], (row * DENTS + i) * 4)); dents.needsUpdate = true; }

// Haze (see light.js) and shadow follow from where a pixel is, so vertices need not hand on what three.js lets them.
const HERE = [['fog', 'varying vec3 vAway', 'vec3 vAway'], ['shadowmap', 'varying vec4 vDirectionalShadowCoord', 'uniform mat4 directionalShadowMatrix[NUM_DIR_LIGHT_SHADOWS]; vec4 vDirectionalShadowCoord']];
const PLACED = /* glsl */`
  vec3 away = -(vec4(vViewPosition, 0.) * viewMatrix).xyz;
  #ifdef USE_FOG
    vAway = away;
  #endif
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(cameraPosition + away + (vec4(normalize(vNormal), 0.) * viewMatrix).xyz * directionalLightShadows[0].shadowNormalBias, 1.);
  #endif`;

const extend = (s) => {
  for (const [part, was, now] of HERE) {
    const text = THREE.ShaderChunk[`${part}_pars_fragment`]; if (!text.includes(was)) throw new Error(`paint.js does not fit ${part} in three.js or light.js`);
    s.vertexShader = s.vertexShader.replace(`#include <${part}_pars_vertex>`, '').replace(`#include <${part}_vertex>`, ''); s.fragmentShader = s.fragmentShader.replace(`#include <${part}_pars_fragment>`, text.replace(was, now));
  }
  Object.assign(s.uniforms, { uNight: U.night, uWet: U.wet, uRain: U.rain, uTime: U.time, uDents: { value: dents }, uArt: { value: artTexture() }, uGrime: { value: grimeTexture() }, uStreet: { value: streetTexture() } });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${PASS}${VERT}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${TURN}`).replace('#include <begin_vertex>', 'vec3 transformed = gP;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${PASS}${FRAG}`).replace('#include <lights_pars_begin>', `#include <lights_pars_begin>\nuniform vec3 uTop;${STREET}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${UNPACK}`).replace('#include <lights_fragment_begin>', `${PLACED}\n#include <lights_fragment_begin>`);
};

let solid = null; let glass = null;
export function carMaterial() {
  if (solid) return solid; const m = solid = new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.03 });
  m.onBeforeCompile = (s) => {
    extend(s);
    s.fragmentShader = s.fragmentShader
      .replace('uniform float uNight', `float gRough, gMetal, gCoat, gAo, gSun; vec3 gBead; vec2 gFold;
        // How much of this pixel a gap between two panels covers. d: distance to its middle, w: half its width.
        float gap(float d, float w) { float f = max(fwidth(d), 1e-5); return min(clamp((w - d) / f + .5, 0., 1.), 2. * w / f); }
        float edge(float d) { return clamp(d / max(fwidth(d), 1e-5) + .5, 0., 1.); }
        uniform float uNight`)
      .replace('#include <color_fragment>', `
        int kind = int(gFin.w); if (kind == ${K.PAINT} || kind == ${K.LIVERY} || kind == ${K.DECAL}) gFin.z *= mix(.55, 1., smoothstep(.15, .6, vAt.y)); // darker near the road
        vec3 lamp = vec3(1.); float near = min(vPat.x, vPat.y); vec2 fold = vec2(dFdx(near), dFdy(near)); gFold = vec2(0.); vec3 c = gTint.rgb; gRough = gFin.x; gMetal = gFin.y; gAo = gFin.z; gCoat = 0.; gSun = 1.; gBead = vec3(0.); vec4 fog = grime(vAt.xyz, .55); float up = max(0., gFace.y); bool burnt = gCar.y > 1.5;
        if (kind == ${K.PAINT} || kind == ${K.LIVERY} || kind == ${K.DECAL}) {
          gCoat = 1.; if (mod(gCar.z, 4.) > 1.5 && gTint.a > .5) gMetal = .55; // flakes of metal in the colour show the shape
          if (kind == ${K.LIVERY}) { // blocks in two colours: the tint holds the lower and upper edge and the length of a block
            vec2 g = vec2(vAt.z / gTint.b + .25, (vAt.y - gTint.r * 4.) / (gTint.g - gTint.r) * .5); vec2 w = max(fwidth(g), 1e-4), t = abs(fract(g) - .5); vec2 q = clamp((.5 - t) / w, 0., .5); vec2 s = step(1., mod(g, 2.)); s = mix(1. - s, s, .5 + q);
            c = mix(vec3(.006, .185, .155), vec3(.79, .74, .045), s.x * (1. - s.y) + s.y * (1. - s.x));
          }
          if (kind == ${K.DECAL}) { vec2 q = vPat.xy; if (q.y < .5) { float i = floor(gCar.x * 3.999); q += vec2(mod(i, 2.), -floor(i / 2.) * .5) * .5; } vec4 d = texture2D(uArt, q); c = mix(c, vPat.y < .5 && dot(c, vec3(.3, .6, .1)) > .3 ? vec3(.02, .07, .13) : d.rgb, d.a); } // the lower half of the sheet holds four firms
          if (mod(gCar.z, 2.) > .5) { float x = abs(vAt.x); float band = min(edge(x - .1), edge(.25 - x)) * step(.72, vAt.y) * smoothstep(.25, .3, max(up, abs(gFace.z))); c = mix(c, vec3(.012), band); }
          float g = 0.; if (kind != ${K.DECAL}) { g = max(gap(vPat.x, .0024), gap(vPat.y, .0024)); gFold = fold * smoothstep(.011, .001, near) * clamp(1.7 - length(fold) * 260., 0., 1.); } c *= 1. - .92 * g; gCoat *= 1. - g; gAo *= 1. - .8 * g; gRough = mix(gRough, 1., g);
        } else if (kind == ${K.PLATE}) {
          float i = floor(gCar.x * 15.99); vec2 g = vec2(mod(i, 2.) + 2. * gTint.a, floor(i / 2.) * (1. - gTint.a)); c = texture2D(uArt, vec2((vPat.x + g.x) * .25, 1. - (1. - vPat.y + g.y) * .0546875)).rgb; // sixteen plates, and two for taxis beside them
        } else if (kind == ${K.SIGN}) { vec4 d = texture2D(uArt, vPat.xy); c = d.rgb; totalEmissiveRadiance += d.rgb * gGlow; }
        else if (kind == ${K.TYRE}) {
          float r = length(vAt.yz) / abs(vPat.y), a = atan(vAt.y, vAt.z), side = abs(gFace.x), x = abs(vAt.x);
          float groove = max(gap(abs(x - .022), .004), gap(abs(x - .058), .004)); float t = a * 11.46 + sign(vAt.x) * x * 9.; groove = max(groove, step(.03, x) * .8 * gap(abs(fract(t) - .5) * .087, .003));
          float rib = gap(abs(abs(r - .84) - .075), .006) + .8 * step(abs(r - .84), .045) * step(.35, sin(a * 23.) * sin(a * 9. + 1.)) * step(.5, sin(a * 2.)); c *= side < .55 ? 1. - .8 * groove : .8 + .9 * rib; gAo *= side < .55 ? (1. - .5 * groove) * mix(1., .1, smoothstep(.2, .8, vAt.w)) : 1.; // the top of the tyre is in the dark of the wheel arch
        }
        else if (kind == ${K.TAIL} || kind == ${K.BACK}) { float g = (vAt.x * sign(vAt.x) - vAt.z) * 95., w = fwidth(g); float sharp = clamp(1.6 - w * 4., 0., 1.), ribs = mix(.75, .5 + .5 * abs(fract(g) * 2. - 1.), sharp); c *= kind == ${K.BACK} ? .7 + .3 * ribs : ribs * (.8 + .2 * sharp * sin(vAt.y * 420.)); } // ribs behind the glass
        else if (kind == ${K.HEAD}) { gMetal = .9; gRough = .08; c = vec3(.42, .43, .44); } // a lens in front of a mirror
        else if (kind == ${K.NIGHT} && gTint.a > 0. && gTint.a < .5) { lamp = vec3(1.9, 1.6, 1.15) * (.72 + .5 * gFace.y) * mix(.5, 1.15, smoothstep(.4, 2.3, vAt.y)); gSun = 0.; } // inside a tram: in the shade, below a row of lamps
        else if (kind == ${K.NIGHT} && gTint.a > .5) { // windows of a tram far away: seats below, a row of lamps under the ceiling
          float s = step(.36, abs(fract(vAt.z * 1.18) - .5)); lamp = vec3(mix(.2 + .45 * s * step(.9, vAt.y), .55 + .3 * smoothstep(1.6, 2.4, vAt.y), smoothstep(1.35, 1.6, vAt.y)) + .9 * smoothstep(.05, .0, abs(vAt.y - 2.42))); c = vec3(.17, .18, .18) * mix(.15 + .65 * s * step(.9, vAt.y), 1., smoothstep(1.35, 1.6, vAt.y)); gSun = .5; gCoat = 1.;
        } else if (kind == ${K.PANE}) { // above seats and head rests one looks right through a car
          float x = abs(gFace.x) > .7 ? abs(fract(vAt.z * 1.1 + .1) - .5) * .9 : abs(abs(vAt.x) - .37), seat = mix(.3, .62, smoothstep(.2, .1, x)); c = mix(vec3(.2, .21, .215), c, smoothstep(seat + .06, seat - .06, vPat.x)); gSun = .5; gCoat = 1.;
        }
        // Road dirt: thrown up from below, more behind the wheels and on the tail.
        if (kind < 5 || kind > 6) {
          float dirt = min(gCar.y, 1.) * smoothstep(.3, .75, gFin.z) * smoothstep(.95, .1, vAt.y + (fog.w - .5) * .7 - .18 * max(0., -gFace.z)) * (1. - .8 * up) * (.45 + .55 * fog.w); if (kind == ${K.PLATE}) dirt *= .5;
          c = mix(c, vec3(.062, .052, .041), dirt * .8); gRough = mix(gRough, .85, dirt * .8); gCoat *= 1. - dirt * .85; gMetal *= 1. - dirt;
        } else { c = mix(c, vec3(.05, .043, .036), min(gCar.y, 1.) * .35 * fog.w); }
        float hurt = smoothstep(.04, .2, vAt.w); if (hurt > 0. && gCoat > 0.) { float s = grime(vAt.yzx * vec3(1., .12, 1.), 1.7).w; float bare = hurt * smoothstep(.5, .62, s); c = mix(c, vec3(.21, .2, .19), bare * .7); gMetal = mix(gMetal, .8, bare * .7); gCoat *= 1. - bare * .8; }
        if (burnt) { float n = grime(vAt.xyz, 1.3).w, k = smoothstep(.42, .62, fog.w * .6 + n * .4); c = kind == ${K.TYRE} || kind == ${K.PANE} ? vec3(.012) : mix(vec3(.014, .013, .012), mix(vec3(.105, .042, .018), vec3(.12, .115, .11), smoothstep(.55, .66, n)), k * .85); gRough = .95; gMetal = 0.; gCoat = 0.; }
        // Rain stands in beads on what faces up and runs down the sides.
        if (gCoat > .05 && uRain > .02) { vec4 d = grime(vAt.xyz, 2.3); gBead = tilt(d.xy * 2. - 1.) * uRain * (.06 + .44 * up); }
        diffuseColor.rgb = c;`)
      .replace('vec3 totalEmissiveRadiance = emissive;', '').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec3 totalEmissiveRadiance = vec3(0.);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough * (1. - .25 * uWet * gFin.x);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `if (gFold != vec2(0.)) { // sheet metal bends inwards at a gap, and that edge catches the light
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, normal), b = cross(normal, px); float k = dot(px, a); normal = normalize(abs(k) * normal - sign(k) * (gFold.x * a + gFold.y * b));
        }
        if (burnt) { vec4 d = grime(vAt.xyz, .9); normal = normalize(normal + tilt(d.xy - .5) * .5 + tilt(vec2(d.w, fog.w) - .5) * .5); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normalize(normal + gBead);')
      .replace('#include <emissivemap_fragment>', `if (!burnt && kind != ${K.SIGN}) totalEmissiveRadiance += gTint.rgb * gGlow * lamp;`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = gCoat; material.clearcoatF0 = vec3(.07);\nfloat bare = 1. - .9 * gCoat * (1. - metalnessFactor); material.specularF90 *= bare; material.specularColor *= bare; material.specularColorBlended = mix(material.specularColor, diffuseColor.rgb, metalnessFactor); // under lacquer the colour itself does not shine')
      .replace('#include <lights_fragment_end>', `
        // Drops scatter the picture of the street only a little, or it falls apart into specks.
        float open = .35 + .65 * tSky; vec3 mc = (vec4(reflect(-geometryViewDir, normalize(mix(geometryNormal, geometryClearcoatNormal, .3))), 0.) * viewMatrix).xyz, mb = (vec4(reflect(-geometryViewDir, geometryNormal), 0.) * viewMatrix).xyz; float sc = length(fwidth(mc)) * 163., sb = length(fwidth(mb)) * 163.;
        if (gCoat > .02) { vec4 m = street(mc, sc, .03, tSky, tAt.xz); clearcoatRadiance = clearcoatRadiance * open * (1. - m.a) + m.rgb * envMapIntensity; }
        if (metalnessFactor > .3 && gCoat < .1) { vec4 m = street(mb, sb, material.roughness, tSky, tAt.xz); radiance = radiance * (1. - m.a) + m.rgb * envMapIntensity / open; } // light.js still multiplies this one by how open the street is
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', 'float veil = mix(1., .25, uRain * (1. - uNight)); clearcoatSpecularDirect = min(clearcoatSpecularDirect * veil, vec3(2.5)); reflectedLight.directSpecular = min(reflectedLight.directSpecular * veil, vec3(2.)); // behind rain clouds the sun has no sharp edge\nreflectedLight.indirectDiffuse *= gAo; reflectedLight.indirectSpecular *= gAo * gAo; clearcoatSpecularIndirect *= gAo; reflectedLight.directDiffuse *= gSun * (.4 + .6 * gAo); reflectedLight.directSpecular *= gSun * gAo;');
  };
  return m;
}

// Windows and lamp covers. The tint is what they take away, reflections come on top.
export function glassMaterial() {
  if (glass) return glass; const m = glass = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, roughness: 0.03 });
  m.onBeforeCompile = (s) => {
    extend(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', 'if (gCar.y > 1.5) discard; diffuseColor = vec4(gTint.rgb, gFin.z);') // a burnt-out car has lost its windows
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gFin.x;')
      .replace('#include <normal_fragment_maps>', `
        float wet = 0.; vec3 pane = normal;
        if (uRain > .02) { // beads, and drops that run down in tracks
          vec4 d = grime(vAt.xyz, 2.6); vec3 r = vAt.xyz; r.y += uTime * (.05 + .16 * grime(vec3(vAt.x, 0., vAt.z), 1.9).w); vec4 e = grime(vec3(r.x, r.y * .16, r.z), 3.1); wet = uRain * max(d.z, e.z * .8);
          normal = normalize(normal + (tilt(d.xy * 2. - 1.) + tilt(e.xy * 2. - 1.) * (1. - abs(gFace.y))) * uRain * .8);
        }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gTint.rgb * gGlow;')
      .replace('#include <lights_fragment_end>', `
        vec3 mr = (vec4(reflect(-geometryViewDir, normalize(mix(pane, normal, .3))), 0.) * viewMatrix).xyz;
        vec4 m = street(mr, length(fwidth(mr)) * 163., .03, tSky, tAt.xz); radiance = radiance * (1. - m.a) + m.rgb * envMapIntensity / (.35 + .65 * tSky);
        #include <lights_fragment_end>`)
      .replace('#include <opaque_fragment>', `
        float fres = .04 + .96 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 5.); float a = min(1., diffuseColor.a + wet * .1);
        vec3 shine = min(reflectedLight.directSpecular * mix(1., .2, uRain * (1. - uNight)), vec3(mix(2., .4, uRain * (1. - uNight)))) + reflectedLight.indirectSpecular; diffuseColor.a = 1. - (1. - a) * (1. - fres); outgoingLight = (totalDiffuse * a + shine + totalEmissiveRadiance) / diffuseColor.a;
        #include <opaque_fragment>
        gl_FragColor.rgb *= gl_FragColor.a;`)
      .replace('#include <premultiplied_alpha_fragment>', '');
  };
  return m;
}

// For the shadow map. The simple model that throws the shadow sticks out of the finer ones here and there, so it is made a little slimmer.
export function slimMaterial() { const m = new THREE.MeshDepthMaterial(); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position - normal * .045;'); }; return m; }

// The dark patch that a vehicle leaves on the ground under it. iSize: width, length, darkness.
export function shadeMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: 'attribute vec3 iSize; varying vec2 p; flat varying vec3 s; void main() { s = iSize; p = position.xz * (iSize.xy + 1.); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p.x, .03, p.y, 1.); }',
    fragmentShader: 'varying vec2 p; flat varying vec3 s; void main() { float r = min(.45, s.x * .4); vec2 q = abs(p) - s.xy * .5 + r; float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; gl_FragColor = vec4(0., 0., 0., s.z * smoothstep(.34, -.3, e)); }',
  });
}
