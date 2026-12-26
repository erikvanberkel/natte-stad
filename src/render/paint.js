// What vehicles are made of: one opaque material and one for glass. Vertices say what they are, instances say which vehicle they belong to
// and how it moves, so that a whole car is one draw call: the vertex shader spins its wheels, leans its body and dents its panels.
import * as THREE from 'three';
import { SKYLIGHT, U } from './materials.js';
import { artTexture, grimeTexture } from './carart.js';
import { GRID, dents } from './dents.js';
import { BIKES, GEAR } from './seats.js';
import { streetTexture } from './surroundings.js';

// Kinds of surface. TYRE and RIM turn and steer, FORK only steers, CRANK and PEDAL are driven by the rider; uv tells them where (see VERT). BELLOWS bend.
// From HEAD to ON they shine: headlights, running lights, tail and brake lights, brake lights only, blue lamps of the police, reversing lights, whatever is lit when it
// gets dark, signs, and what always burns (or flashes, with paint). Running and reversing lights are indicators as well. A PANE is a window that is too far away to be glass, with
// somebody at the wheel behind it: uv.y says where (see driver in fittings.js). INSIDE lies behind windows, and so does the CREW, which is not in a cab whose lamps are out.
// A WIPER sweeps over the glass when it rains and somebody drives. The STAND of a bicycle folds up under who rides it.
export const K = { PLAIN: 0, PAINT: 1, LIVERY: 2, PLATE: 3, DECAL: 4, TYRE: 5, RIM: 6, FORK: 7, CRANK: 8, PEDAL: 9, BELLOWS: 10, HEAD: 11, DAY: 12, TAIL: 13, BRAKE: 14, BLUE: 15, BACK: 16, NIGHT: 17, SIGN: 18, ON: 19, PANE: 20, INSIDE: 21, CREW: 22, WIPER: 23, STAND: 24 };
export const DOOR = 32; // added to the kind of whatever is part of a front door
const [NX, NY, NZ] = GRID;

// iPaint: colour, style (1 stripes, 2 metallic, 3 both; 4 less while its siren is on). iLamp: headlights, tail lights (over 1 when braking), how much further than the others the rear wheels have turned (last), and in bits: 1, 2 what flashes left and right (blue lamps while
// its siren is on, or else indicators), 4 reversing, 8 to 64 broken lamps (front left, front right, rear left, rear right), 128 to 1024 broken windows (front, rear, left, right).
// iMove: heave, dive, roll, steering angle. iMore: seed, dirt (2: burnt out), row of dents or 0, wheel spin. iDoor: how far the left and the right front door are open, in radians, and x and z of the hinge on the left. Bellows: iLamp stretch and bend over a crest, iMove.w bend in a curve.
// Every number that a vertex hands on to the pixels costs more than working something out, so there are as few as possible.
const PASS = /* glsl */`
  varying vec4 vAt; varying vec3 vPat; // vAt: place on the vehicle, and how far it is dented. vPat: uv, and how much light gets there.
  flat varying uvec4 vWhole; // what is the same for a whole triangle: colour; roughness, metal, paint and kind; seed, dirt and style of the vehicle, and its direction, or that of a door that stands open, so that scratches stay where they are; how bright it shines, or for what does not: 1 when somebody drives it, 2 on the side of a broken window`;
const VERT = /* glsl */`
  attribute vec4 aTint, aFin, iPaint, iLamp, iMove, iMore, iSize, iDoor;
  uniform float uNight, uTime, uRain; uniform sampler2DArray uDents; vec3 gP;
  vec2 rot(vec2 a, float t) { float c = cos(t), s = sin(t); return vec2(a.x * c - a.y * s, a.x * s + a.y * c); }
  // How far crashes pushed this point out of place, and how scraped it is there (see dents.js). Read a little out of line, or folds would follow the grid.
  vec4 dent(vec3 p) {
    p += .03 * sin(p.yzx * 9. + iMore.x * 40.); vec3 q = clamp(p / iSize.xwy + vec3(.5, 0., .5), 0., 1.) * vec3(${NX - 1}., ${NY - 1}., ${NZ - 1}.); float j = min(floor(q.y), ${NY - 2}.);
    vec2 a = vec2(q.z + .5, q.x + j * ${NX}. + .5) / vec2(${NZ}., ${NX * NY}.); return mix(textureLod(uDents, vec3(a, iMore.z), 0.), textureLod(uDents, vec3(a.x, a.y + ${1 / NY}, iMore.z), 0.), q.y - j);
  }
  bool flashes(vec3 at) { return (int(iLamp.z + .5) >> (at.x > 0. ? 0 : 1) & 1) == 1; }
  bool smashed(vec3 at) { return (int(iLamp.z + .5) >> (at.z > 0. ? 3 : 5) >> (at.x > 0. ? 0 : 1) & 1) == 1; }
  bool blinks(int k, vec3 at) { return (k == ${K.DAY} || k == ${K.BACK}) && iPaint.w > -.5 && flashes(at) && !smashed(at); }
  float shine(int k, vec3 at) {
    int bits = int(iLamp.z + .5); if ((k < ${K.BRAKE} || k == ${K.BACK}) && smashed(at)) return 0.; if (blinks(k, at)) return 7.;
    float on = max(0., iLamp.x - .25) / .75, stop = max(0., iLamp.y - 1.); // by day only the running lights burn, which far lamps (aTint.a) have in them
    return k == ${K.HEAD} ? on * 7. + aTint.a * step(.01, iLamp.x) * 1.2 : k == ${K.DAY} ? step(.01, iLamp.x) * (2.2 + 2. * on) : k == ${K.TAIL} ? iLamp.y * 1.1 + stop * 4. : k == ${K.BRAKE} ? stop * 6. : k == ${K.BLUE} ? (iPaint.w < -.5 && flashes(at) ? 9. : 0.) : k == ${K.BACK} ? float(bits >> 2 & 1) * 3. : k == ${K.NIGHT} ? uNight * .8 : k == ${K.SIGN} ? .25 + .9 * uNight : aTint.a > .5 ? 14. * step(.92, fract(uTime * .8 + at.z * .1)) : 4.;
  }`;
const TURN = /* glsl */`
  float kind = floor(aFin.w * 255. + .5); bool hung = kind > ${DOOR - 1}.5; float swing = 0.; if (hung) { kind -= ${DOOR}.; swing = position.x > 0. ? iDoor.x : -iDoor.y; } vec3 own = pow(aTint.rgb, vec3(2.2)), tint = own; vPat = vec3(uv, aFin.z); vAt = vec4(position, 0.); gP = position;
  if (kind == ${K.PAINT}. || kind == ${K.DECAL}.) tint = mix(own, iPaint.rgb * (kind == ${K.DECAL}. ? vec3(1.) : own), aTint.a);
  if (kind == ${K.LIVERY}.) tint = aTint.rgb; if (blinks(int(kind), position)) tint = vec3(1., .25, .01);
  if (kind > 4.5 && kind < 9.5) {
    // uv: z of the axis to steer round, height of the axle, negative when it does not steer. Bicycle wheels stand aTint.a / 2 metres in front of that axis.
    vec3 c = vec3(sign(position.x) * (iSize.x > 1. ? iSize.x * .5 - .1 : 0.), abs(uv.y), uv.x); float s = iMore.w + (uv.y < 0. ? iLamp.w : 0.), low = iMore.y > 1.5 ? iMove.x : 0.; // burnt tyres are flat, and the body has come down with them
    if (kind < 6.5) {
      c.z += aTint.a * .5; vec3 q = position - c; q.yz *= min(1., (c.y + low) / length(q.yz)); vAt.xyz = q; s *= .33 / c.y; q.yz = rot(q.yz, s); objectNormal.yz = rot(objectNormal.yz, s); gP = c + q; vAt.w = q.y / c.y;
    } else if (kind == ${K.CRANK}.) { gP.yz = c.yz + rot(position.yz - c.yz, s * ${GEAR}); objectNormal.yz = rot(objectNormal.yz, s * ${GEAR}); }
    else if (kind == ${K.PEDAL}.) { vec2 a = vec2(position.x > 0. ? ${BIKES.fiets.arm} : -${BIKES.fiets.arm}, 0.); gP.yz += rot(a, s * ${GEAR}) - a; }
    if (kind < 7.5) gP.y += low;
    if (uv.y > 0. && kind < 7.5) { c.z = uv.x; gP.zx = c.zx + rot(gP.zx - c.zx, -iMove.w); objectNormal.zx = rot(objectNormal.zx, -iMove.w); }
  } else if (kind == ${K.BELLOWS}.) { float k = position.z / .3 * .5, a = iMove.w * k; gP.z *= iLamp.x; gP.yz = rot(gP.yz, iLamp.y * k); gP.zx = rot(gP.zx, a); objectNormal.zx = rot(objectNormal.zx, a); }
  else {
    if (kind == ${K.WIPER}.) { // uv: its axle, x and height, z and how far the glass leans back, negative at the rear; aTint.a: how far the glass bends away towards the sides
      vec2 w = floor(abs(uv)), f = abs(uv) - w, h = vec2(gP.x, w.x * .001 - 2.), l = vec2(sin(f.y * 2.), cos(f.y * 2.)); vec3 axle = vec3(h.y, f.x * 4., w.y * .001 - 4.), q = gP - axle; float d = sign(uv.y), t = uTime / 1.3 + iMore.x, bow = d * 2. * aTint.a;
      float turn = uRain < .04 || iLamp.x == 0. || uRain < .5 && mod(floor(t), 3.) > .5 ? 0. : (.5 - .5 * cos(6.2832 * fract(t))) * (d > 0. ? 1.3 : 2.2); // now and then, or all the time
      h *= h; h *= h; q.z += bow * (h.x - h.y); vec3 up = vec3(0., l.y, -d * l.x), off = vec3(0., l.x, d * l.y); vec2 r = rot(vec2(q.x, dot(q, up)), -d * turn); gP = axle + r.y * up + dot(q, off) * off; gP.x += r.x; h.x = gP.x * gP.x; gP.z -= bow * (h.x * h.x - h.y);
    }
    if (kind == ${K.STAND}. && iLamp.x > 0.) gP.yz = uv.yx + rot(gP.yz - uv.yx, 1.5); // uv: its hinge
    if (iMore.z > .5) { vec3 a = normalize(cross(normal, abs(normal.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), b = cross(normal, a); vec4 d = dent(gP); objectNormal = normalize(cross(a * .05 + dent(gP + a * .05).xyz - d.xyz, b * .05 + dent(gP + b * .05).xyz - d.xyz)); gP += d.xyz; vAt.w = d.w; }
    if (kind == ${K.CREW}. && iLamp.x == 0. || kind == ${K.NIGHT}. && aTint.a > .32 && aTint.a < .5 && fract(sin(aTint.a * 900. + iMore.x * 70.) * 437.58) > .6) gP = vec3(0.); // an empty cab, and seats in a tram that nobody took
    if (hung) { vec2 h = vec2(sign(position.x) * iDoor.z, iDoor.w); gP.xz = h + rot(gP.xz - h, swing); objectNormal.xz = rot(objectNormal.xz, swing); }
    gP.xy = rot(gP.xy, iMove.z); objectNormal.xy = rot(objectNormal.xy, iMove.z); gP.yz = rot(gP.yz, iMove.y); objectNormal.yz = rot(objectNormal.yz, iMove.y); gP.y += iMove.x;
  }
  uvec3 c10 = uvec3(sqrt(min(tint, 1.)) * 1023. + .5); uvec4 f8 = uvec4(vec4(aFin.xy, aTint.a, kind / 255.) * 255. + .5);
  vWhole = uvec4(c10.r | c10.g << 10 | c10.b << 20, f8.x | f8.y << 8 | f8.z << 16 | f8.w << 24,
    uint(iMore.x * 255. + .5) | uint(iMore.y * 100. + .5) << 8 | uint(iPaint.w + 4.5) << 16 | uint(fract((atan(instanceMatrix[2].x, instanceMatrix[2].z) - swing) * .15915494) * 8191.) << 19, kind > ${K.BELLOWS}.5 && kind < ${K.ON}.5 ? floatBitsToUint(shine(int(kind), position)) :
    uint(iLamp.x > 0.) | uint(int(iLamp.z + .5) >> (abs(normal.x) > abs(normal.z) * 1.6 ? position.x > 0. ? 9 : 10 : normal.z > 0. ? 7 : 8) & 1) << 1);`;
const UNPACK = /* glsl */`
  {
    uvec4 a = vWhole; vec3 c = vec3(a.x & 1023u, a.x >> 10 & 1023u, a.x >> 20) / 1023.; gTint = vec4(c * c, float(a.y >> 16 & 255u) / 255.); gFin = vec4(vec2(a.y & 255u, a.y >> 8 & 255u) / 255., vPat.z, a.y >> 24);
    gCar = vec4(float(a.z & 255u) / 255., float(a.z >> 8 & 255u) / 100., float(a.z >> 16 & 7u) - 4., float(a.z >> 19) * 7.6708e-4); gGlow = uintBitsToFloat(a.w); gPixel = length(fwidth(vAt.xyz));
    vec3 n = (vec4(normalize(vNormal), 0.) * viewMatrix).xyz; float k = cos(gCar.w), s = sin(gCar.w); gFace = vec3(n.x * k - n.z * s, n.y, n.x * s + n.z * k);
  }`;
const FRAG = /* glsl */`
  uniform float uNight, uWet, uRain, uTime; uniform sampler2D uArt, uGrime, uStreet;
  // gTint: colour, paint. gFin: roughness, metal, light, kind. gCar: seed, dirt, style, direction. gFace: which way this looks, seen from the vehicle.
  // gGlow: how bright it shines. gPixel: metres from one pixel to the next.
  vec4 gTint, gFin, gCar; vec3 gFace; float gGlow, gPixel;
  // Tilt of raindrops (xy), where they are (z) and cloudy noise (w), laid over the surface along the axis it faces most.
  vec2 flat2(vec3 p) { vec3 a = abs(gFace); return a.y > max(a.x, a.z) ? p.xz : a.x > a.z ? p.zy : p.xy; }
  vec4 grime(vec3 p, float s) { return texture2D(uGrime, flat2(p) * s); }
  vec4 speck(vec3 p, float s) { return textureLod(uGrime, flat2(p) * s, log2(max(1., gPixel * s * 256.))); } // the same behind an if, where the card cannot tell how far apart pixels are
  vec3 tilt(vec2 t) { vec3 a = abs(gFace.xyz), o = a.y > max(a.x, a.z) ? vec3(t.x, 0., t.y) : a.x > a.z ? vec3(0., t.y, t.x) : vec3(t, 0.); float c = cos(gCar.w), s = sin(gCar.w); return (viewMatrix * vec4(o.x * c + o.z * s, o.y, o.z * c - o.x * s, 0.)).xyz; }`;
// The houses across the street and the road itself, as far as they hide the sky in direction r. rgb is already weighed by a.
// spread: how many pixels of the strip fall on one of the screen. sky: how much of it this street sees; the less, the higher the houses stand.
// at: where in town. After dark a shop is only seen where light falls out of one, a few metres away in that direction.
const STREET = /* glsl */`
  float shops(vec2 p) { return textureLod(uTownShops, (p - uTown.xy) * uTown.zw, 0.).g * 7.; } // green, or tail lamps would count
  vec4 street(vec3 r, float spread, float rough, float sky, vec2 at) {
    float far = max(length(r.xz), .001), h = r.y / far, up = clamp(abs(h) * (mix(.4, 1., sky) + 2. * smoothstep(.75, 1., sky)), .01, .99), lit = uNight * 2.8, lod = min(log2(max(max(spread, rough * 80.), 1.)) + (h < 0. ? 1. : 0.), 5.), soft = .02 + rough * .5;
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
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${PASS}${VERT}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${TURN}`).replace('#include <begin_vertex>', 'vec3 transformed = gP;')
    .replace('#include <project_vertex>', `#include <project_vertex>
      if (iMore.z > .5 && kind == ${K.DECAL}.) { vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1. - .03 / length(mvPosition.xyz)), 1.); gl_Position.z = q.z / q.w * gl_Position.w; } // on a dented panel lettering counts as three centimetres nearer, or the panel would come through`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>${PASS}${FRAG}`).replace('#include <lights_pars_begin>', `#include <lights_pars_begin>\nuniform vec3 uTop;${STREET}`).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>${UNPACK}`).replace('#include <lights_fragment_begin>', `${PLACED}\n#include <lights_fragment_begin>`);
};

let solid = null; let glass = null;
export function carMaterial() {
  if (solid) return solid; const m = solid = new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.03 });
  m.onBeforeCompile = (s) => {
    extend(s);
    s.fragmentShader = s.fragmentShader
      .replace('uniform float uNight', `float gRough, gMetal, gCoat, gAo, gSun; vec3 gBead, gDent; vec2 gFold;
        // How much of this pixel a gap between two panels covers. d: distance to its middle, w: half its width.
        float gap(float d, float w) { float f = max(fwidth(d), 1e-5); return min(clamp((w - d) / f + .5, 0., 1.), 2. * w / f); }
        float edge(float d) { return clamp(d / max(fwidth(d), 1e-5) + .5, 0., 1.); }
        uniform float uNight`)
      .replace('#include <color_fragment>', `
        int kind = int(gFin.w); float form = kind == ${K.PAINT} || kind == ${K.LIVERY} || kind == ${K.DECAL} ? mix(.5, 1., smoothstep(.1, .9, vAt.y)) * (.82 + .18 * smoothstep(-.3, .4, gFace.y)) : 1.; // a road gives less light than the sky, which shows the shape of light paint
        vec3 lamp = vec3(1.); float near = min(vPat.x, vPat.y); vec2 fold = vec2(dFdx(near), dFdy(near)); gFold = vec2(0.); vec3 c = gTint.rgb; gRough = gFin.x; gMetal = gFin.y; gAo = gFin.z * form; gCoat = 0.; gSun = 1.; gBead = gDent = vec3(0.); vec4 fog = grime(vAt.xyz, .55); float up = max(0., gFace.y); bool burnt = gCar.y > 1.5;
        if (kind == ${K.PAINT} || kind == ${K.LIVERY} || kind == ${K.DECAL}) {
          gCoat = 1.; if (mod(gCar.z, 4.) > 1.5 && gTint.a > .5) gMetal = .55; // flakes of metal in the colour show the shape
          if (kind == ${K.LIVERY}) { // blocks in two colours: the tint holds the lower and upper edge and the length of a block
            vec2 g = vec2(vAt.z / gTint.b + .25, (vAt.y - gTint.r * 4.) / (gTint.g - gTint.r) * .5); vec2 w = max(fwidth(g), 1e-4), t = abs(fract(g) - .5); vec2 q = clamp((.5 - t) / w, 0., .5); vec2 s = step(1., mod(g, 2.)); s = mix(1. - s, s, .5 + q);
            c = mix(vec3(.006, .185, .155), vec3(.79, .74, .045), s.x * (1. - s.y) + s.y * (1. - s.x));
          }
          if (kind == ${K.DECAL}) { vec2 q = vPat.xy; if (q.y < .5) { float i = floor(gCar.x * 3.999); q += vec2(mod(i, 2.), -floor(i / 2.) * .5) * .5; } vec4 d = texture2D(uArt, q); c = mix(c, dot(c, vec3(.3, .6, .1)) > (vPat.y < .5 ? .3 : abs(vPat.y - .68) < .065 ? .36 : 9.) ? vec3(.02, .07, .13) : d.rgb, d.a); } // the lower half of the sheet holds four firms; those and the names of cars are dark on light paint
          if (mod(gCar.z, 2.) > .5) { float x = abs(vAt.x); float band = min(edge(x - .1), edge(.25 - x)) * step(.72, vAt.y) * smoothstep(.25, .3, max(up, abs(gFace.z))); c = mix(c, vec3(.012), band); }
          float g = 0.; if (kind != ${K.DECAL}) { g = max(gap(vPat.x, .0024), gap(vPat.y, .0024)); gFold = fold * smoothstep(.011, .001, near) * clamp(1.7 - length(fold) * 260., 0., 1.); } c *= 1. - .92 * g; gCoat *= 1. - g; gAo *= 1. - .8 * g; gRough = mix(gRough, 1., g);
        } else if (kind == ${K.PLATE}) {
          c = textureLod(uArt, vec2((vPat.x + gTint.a) * .25, 1. - (1. - vPat.y) * .0546875), max(0., log2(gPixel / .0032))).rgb; // an empty plate, yellow or for taxis blue
          bool own = mod(gCar.z, 2.) > .5; uint types = own || fract(gCar.x * 7.3) < .5 ? 0x6025u : 0x0958u; float x = vPat.x - .135; int i = 0; // two bits for each place: 0 a figure, 1 a letter, 2 a dash
          uint type = types & 3u; for (; i < 7; i++) { float w = type == 2u ? .065 : .115; if (x < w) break; x -= w; type = types >> (2 * i + 2) & 3u; }
          vec2 q = vec2(x / (type == 2u ? .065 : .115), (vPat.y - .1) / .8);
          if (x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { // the car of the heroine always has the same number
            int n = own ? int[8](11, 5, 26, 20, 20, 20, 26, 8)[i] : type == 2u ? 26 : int(fract(sin((gCar.x * 255. + 1.) * float(i + 1) * 12.9898) * 43758.5453) * (type == 1u ? 16. : 10.)) + (type == 1u ? 0 : 16);
            c = mix(c, vec3(.008, .007, .005), textureLod(uArt, vec2((float(n % 12) + q.x) * .0390625, 1. - (64. + (float(n / 12) + 1. - q.y) * 64.) / 1024.), max(0., log2(gPixel / .0025))).a);
          }
        } else if (kind == ${K.SIGN}) { vec4 d = texture2D(uArt, vPat.xy); c = d.rgb; if (!burnt) totalEmissiveRadiance += d.rgb * gGlow; }
        else if (kind == ${K.TYRE}) {
          float r = length(vAt.yz) / abs(vPat.y), a = atan(vAt.y, vAt.z), side = abs(gFace.x), x = abs(vAt.x);
          float groove = max(gap(abs(x - .022), .004), gap(abs(x - .058), .004)); float t = a * 11.46 + sign(vAt.x) * x * 9.; groove = max(groove, step(.03, x) * .8 * gap(abs(fract(t) - .5) * .087, .003));
          float rib = gap(abs(abs(r - .84) - .075), .006) + .8 * step(abs(r - .84), .045) * step(.35, sin(a * 23.) * sin(a * 9. + 1.)) * step(.5, sin(a * 2.)); c *= side < .55 ? 1. - .8 * groove : .8 + .9 * rib; gAo *= side < .55 ? (1. - .5 * groove) * mix(1., .1, smoothstep(.2, .8, vAt.w)) : 1.; // the top of the tyre is in the dark of the wheel arch
        }
        else if ((kind == ${K.TAIL} || kind == ${K.BACK}) && gTint.a < .5) { // ribs behind the glass, and the bowls of the bulbs
          float run = vAt.x * sign(vAt.x) - vAt.z, g = run * 95., sharp = clamp(1.6 - fwidth(g) * 4., 0., 1.), ribs = mix(.75, .5 + .5 * abs(fract(g) * 2. - 1.), sharp), bowl = mix(.5, smoothstep(.65, .1, length(vec2(fract(run * 7.) - .5, fract(vAt.y * 10.5) - .5))), smoothstep(.06, .02, gPixel));
          c *= ribs * (.35 + bowl) * (.8 + .2 * sharp * sin(vAt.y * 420.)); lamp = vec3(.5 + .75 * bowl);
        }
        else if (kind == ${K.DAY}) c = vec3(.75);
        else if (kind == ${K.HEAD}) { gMetal = .9; gRough = .08; c = vec3(.42, .43, .44); } // a lens in front of a mirror
        else if (kind == ${K.NIGHT} && gTint.a > 0. && gTint.a < .5) { lamp = vec3(1.9, 1.6, 1.15) * (.72 + .5 * gFace.y) * mix(.5, 1.15, smoothstep(.4, 2.3, vAt.y)); gSun = 0.; } // inside a tram: in the shade, below a row of lamps
        else if (kind == ${K.NIGHT} && gTint.a > .5) { // windows of a tram far away: seats below, a row of lamps under the ceiling
          float s = step(.36, abs(fract(vAt.z * 1.18) - .5)); lamp = vec3(mix(.2 + .45 * s * step(.9, vAt.y), .55 + .3 * smoothstep(1.6, 2.4, vAt.y), smoothstep(1.35, 1.6, vAt.y)) + .9 * smoothstep(.05, .0, abs(vAt.y - 2.42))); c = vec3(.17, .18, .18) * mix(.15 + .65 * s * step(.9, vAt.y), 1., smoothstep(1.35, 1.6, vAt.y)); gSun = .5; gCoat = 1.;
        } else if (kind == ${K.PANE}) { // above seats and head rests one looks right through a car
          bool side = abs(gFace.x) > .7; float x = side ? abs(fract(vAt.z * 1.1 + .1) - .5) * .9 : abs(abs(vAt.x) - .37), seat = mix(.3, .62, smoothstep(.2, .1, x)); c = mix(vec3(.2, .21, .215), c, smoothstep(seat + .06, seat - .06, vPat.x)); gSun = .5; gCoat = 1.;
          if ((vWhole.w & 1u) > 0u) { // whoever drives it: a head above shoulders
            float a = floor(vPat.y * .001), b = vPat.y - a * 1000.; vec2 d = vec2(side ? vAt.z - floor(b) * .01 + 4. : vAt.x - a * .01, vAt.y - fract(b) * 4.); float head = length(d * vec2(1., .78)) - .095, body = max(length(vec2(d.x * .8, d.y + .46)) - .28, d.y + .1), w = max(fwidth(vAt.y), .01);
            c = mix(c, vec3(.035, .04, .05), smoothstep(w, -w, body)); c = mix(c, mix(vec3(.05, .035, .025), vec3(.3, .17, .11), smoothstep(.06, .02, d.y) * step(.0, gFace.z + .3)), smoothstep(w, -w, head));
          }
        }
        // Road dirt: thrown up from below, more behind the wheels and on the tail.
        if (kind == ${K.INSIDE} || kind == ${K.CREW}) gSun = 0.; // in the shadow map windows are closed, and what falls past them has ragged edges
        else if (kind < 5 || kind > 6) {
          float dirt = min(gCar.y, 1.) * smoothstep(.3, .75, gFin.z) * smoothstep(.95, .1, vAt.y + (fog.w - .5) * .7 - .18 * max(0., -gFace.z)) * (1. - .8 * up) * (.45 + .55 * fog.w); if (kind == ${K.PLATE}) dirt *= .5;
          c = mix(c, vec3(.062, .052, .041), dirt * .8); gRough = mix(gRough, .85, dirt * .8); gCoat *= 1. - dirt * .85; gMetal *= 1. - dirt;
        } else { c = mix(c, vec3(.05, .043, .036), min(gCar.y, 1.) * .35 * fog.w); }
        if (vAt.w > .03) { // bent metal is creased all over. Where something scraped along it there are scratches, and flakes of paint have come off the creases
          vec3 at = vAt.xyz + gCar.x * 7.; vec2 q = flat2(at); float far = max(2.6, log2(max(1., gPixel * 256.))), n = textureLod(uGrime, q, far).w - .5, a = textureLod(uGrime, q + vec2(.02, 0.), far).w - .5, b = textureLod(uGrime, q + vec2(0., .02), far).w - .5; gDent = tilt(vec2(abs(n) - abs(a), abs(n) - abs(b))) * 5. * vAt.w;
          if (gCoat > 0. && !burnt) {
            float m = speck(at.zxy, 1.7).w, s = speck(at * vec3(.05, 1., .05), 3.3).w, deep = vAt.w * vAt.w; float bare = max(smoothstep(.72, .75, s + deep * .19 - .2 * (1. - m)), smoothstep(.1, .04, abs(n) + .16 * (1. - deep)) * smoothstep(.56, .6, m)) * smoothstep(.1, .35, vAt.w);
            c = mix(c * (1. - .4 * deep * smoothstep(.45, .7, m)), mix(vec3(.36, .35, .33), vec3(.42, .42, .43), step(.5, s)), bare * .9); gMetal = mix(gMetal, .75 * step(.5, s), bare); gCoat *= (1. - .5 * vAt.w) * (1. - bare); gRough = mix(gRough, .45, bare);
          }
        }
        if (burnt) { float n = speck(vAt.xyz, 1.3).w, k = smoothstep(.42, .62, fog.w * .6 + n * .4); c = kind == ${K.TYRE} || kind == ${K.PANE} ? vec3(.012) : mix(vec3(.014, .013, .012), mix(vec3(.105, .042, .018), vec3(.12, .115, .11), smoothstep(.55, .66, n)), k * .85); gRough = .95; gMetal = 0.; gCoat = 0.; }
        // Rain stands in beads on what faces up and runs down the sides. Smaller than a pixel they would only be noise.
        if (gCoat > .05 && uRain > .02) { vec4 d = grime(vAt.xyz, 2.3); gBead = tilt(d.xy * 2. - 1.) * uRain * smoothstep(.009, .0025, gPixel) * (.06 + .44 * up); }
        diffuseColor.rgb = c;`)
      .replace('vec3 totalEmissiveRadiance = emissive;', '').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nvec3 totalEmissiveRadiance = vec3(0.);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough * (1. - .25 * uWet * gFin.x);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
      .replace('#include <normal_fragment_maps>', `if (gFold != vec2(0.)) { // sheet metal bends inwards at a gap, and that edge catches the light
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, normal), b = cross(normal, px); float k = dot(px, a); normal = normalize(abs(k) * normal - sign(k) * (gFold.x * a + gFold.y * b));
        }
        if (vAt.w > .03) normal = normalize(normal + gDent);
        if (burnt) { vec4 d = speck(vAt.xyz, .9); normal = normalize(normal + tilt(d.xy - .5) * .5 + tilt(vec2(d.w, fog.w) - .5) * .5); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normalize(normal + gBead);')
      .replace('#include <emissivemap_fragment>', `if (!burnt && kind != ${K.SIGN}) totalEmissiveRadiance += gTint.rgb * gGlow * lamp;`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = gCoat; material.clearcoatF0 = vec3(.07);\nfloat bare = 1. - .9 * gCoat * (1. - metalnessFactor); material.specularF90 *= bare; material.specularColor *= bare; material.specularColorBlended = mix(material.specularColor, diffuseColor.rgb, metalnessFactor); // under lacquer the colour itself does not shine')
      .replace('#include <lights_fragment_end>', `
        // Drops scatter the picture of the street only a little, or it falls apart into specks.
        float open = .35 + .65 * tSky; vec3 mc = (vec4(reflect(-geometryViewDir, normalize(mix(geometryNormal, geometryClearcoatNormal, .3))), 0.) * viewMatrix).xyz, mb = (vec4(reflect(-geometryViewDir, geometryNormal), 0.) * viewMatrix).xyz; float sc = length(fwidth(mc)) * 163., sb = length(fwidth(mb)) * 163.;
        if (gCoat > .02) { vec4 m = street(mc, sc, mix(.03, .2, uRain * max(0., gFace.y)), tSky, tAt.xz); clearcoatRadiance = clearcoatRadiance * open * (1. - m.a) + m.rgb * ${SKYLIGHT}; }
        if (metalnessFactor > .3 && gCoat < .1) { vec4 m = street(mb, sb, material.roughness, tSky, tAt.xz); radiance = radiance * (1. - m.a) + m.rgb * ${SKYLIGHT} / open; } // light.js still multiplies this one by how open the street is
        #include <lights_fragment_end>`)
      .replace('#include <aomap_fragment>', 'float veil = mix(1., .25, uRain * (1. - uNight)); clearcoatSpecularDirect = min(clearcoatSpecularDirect * veil, vec3(2.5)); reflectedLight.directSpecular = min(reflectedLight.directSpecular * veil, vec3(2.)); // behind rain clouds the sun has no sharp edge\nreflectedLight.indirectDiffuse *= gAo; reflectedLight.indirectSpecular *= gAo * gAo; clearcoatSpecularIndirect *= gAo; reflectedLight.directDiffuse *= gSun * (.4 + .6 * gAo); reflectedLight.directSpecular *= gSun * gAo;\n{ vec3 d = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular; float most = max(d.r, max(d.g, d.b)); if (most > .22 && metalnessFactor < .7) { float k = mix(1., (.22 + .36 * (1. - exp((.22 - most) * 1.8))) / most, uNight); reflectedLight.directDiffuse *= k; reflectedLight.indirectDiffuse *= k; reflectedLight.directSpecular *= k; } } // or white paint would burn out in front of one\'s own headlights');
  };
  return m;
}

// Windows and lamp covers. The tint is what they take away, reflections come on top.
export function glassMaterial() {
  if (glass) return glass; const m = glass = new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, roughness: 0.03 });
  m.onBeforeCompile = (s) => {
    extend(s);
    s.fragmentShader = s.fragmentShader
      .replace('#include <color_fragment>', `
        if (gCar.y > 1.5) discard; diffuseColor = vec4(gTint.rgb, gFin.z); vec2 facet = vec2(0.); // a burnt-out car has lost its windows
        if (vPat.x < 2. && (vWhole.w & 2u) > 0u) {
          if (gFace.z < 0. || abs(gFace.x) > gFace.z * 1.6) { if (vPat.x > .04 + .5 * abs(speck(vAt.xyz + gCar.x * 9., 1.9).w - .5)) discard; diffuseColor = mix(diffuseColor, vec4(.6, .66, .64, .7), .6); } // hardened glass falls out, all but a ragged edge
          else { // a windscreen holds together, with a star of cracks where something hit it
            vec2 p = vec2(vAt.x - (gCar.x - .5) * .7, (vPat.x - .5) * .8); float r = length(p), a = atan(p.y, p.x) * 2.7056, w = gPixel + .001;
            float i = floor(a + .5), k = fract(sin(mod(i, 17.) * 12.9898 + gCar.x * 50.) * 43758.55), ray = abs(a - i - (k - .5) * .5 - .1 * sin(r * (9. + 8. * k) + k * 40.)) * r * .3696; // one of 17 cracks outwards
            float j = floor(a), q = fract(sin(mod(j, 17.) * 78.233 + gCar.x * 50.) * 43758.55), c = r * cos((a - j - .5) * .3696), e = log2(c * 40.) * 2.2 + q, h = fract(q * 7. + floor(e + .5) * .37); // and straight ones across, further apart to the outside
            float line = max(smoothstep(w, w * .3, ray) * step(r, .12 + .55 * k), smoothstep(w, w * .3, abs(fract(e + .5) - .5) * c * .315) * step(.035, r) * step(.2 + r * 2.2, h)); line = max(line * min(1., .002 / w + .15) * (.55 + .45 * h), smoothstep(.04, .012, r) * .8);
            diffuseColor = mix(diffuseColor, vec4(.72, .77, .76, .85), line); facet = (fract(vec2(q, q * 5.) * 9. + floor(e) * .43) - .5) * .16 * smoothstep(.4, .1, r);
          }
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gFin.x;')
      .replace('#include <normal_fragment_maps>', `
        float wet = 0., drops = uRain * smoothstep(.007, .002, gPixel); if (facet != vec2(0.)) normal = normalize(normal + tilt(facet)); vec3 pane = normal;
        if (gTint.a > 0. && (vWhole.w & 1u) > 0u) { // where the wipers have been. gTint.a: height of their axles, vPat.y: how far the blades reach, and in front also how far one is from the other
          vec2 q = vec2(vAt.x, (vAt.y - gTint.a * 4.) / sqrt(max(.05, 1. - gFace.y * gFace.y))); float r = length(q); if (gFace.z > 0.) r = min(r, length(q - vec2(vPat.y, 0.))); drops *= 1. - .85 * smoothstep(1., .96, r / vPat.y) * step(.0, q.y);
        }
        if (uRain > .02) { // beads, and drops that run down in tracks
          vec4 d = grime(vAt.xyz, 2.6); vec3 r = vAt.xyz; r.y += uTime * (.05 + .16 * grime(vec3(vAt.x, 0., vAt.z), 1.9).w); vec4 e = grime(vec3(r.x, r.y * .16, r.z), 3.1); wet = drops * max(d.z, e.z * .8);
          normal = normalize(normal + (tilt(d.xy * 2. - 1.) + tilt(e.xy * 2. - 1.) * (1. - abs(gFace.y))) * drops * .8);
        }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gTint.rgb * gGlow;')
      .replace('#include <lights_fragment_end>', `
        vec3 mr = (vec4(reflect(-geometryViewDir, normalize(mix(pane, normal, .3))), 0.) * viewMatrix).xyz;
        vec4 m = street(mr, length(fwidth(mr)) * 163., .03, tSky, tAt.xz); radiance = radiance * (1. - m.a) + m.rgb * ${SKYLIGHT} / (.35 + .65 * tSky);
        #include <lights_fragment_end>`)
      .replace('#include <opaque_fragment>', `
        float gloss = step(gFin.x, .8), fres = gloss * (.04 + .96 * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 5.)); float a = min(1., diffuseColor.a + wet * .1);
        vec3 shine = min(reflectedLight.directSpecular * mix(1., .2, uRain * (1. - uNight)), vec3(mix(1.4, .4, uRain * (1. - uNight)))) + reflectedLight.indirectSpecular; diffuseColor.a = max(1e-4, 1. - (1. - a) * (1. - fres)); outgoingLight = (totalDiffuse * a + shine * gloss + totalEmissiveRadiance) / diffuseColor.a; // the blur of a rotor does not mirror anything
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
    vertexShader: 'attribute vec3 iSize; varying vec2 p; flat varying vec3 s; void main() { s = iSize; p = position.xz * (iSize.xy + 1.); vec3 a = normalize(instanceMatrix[2].xyz); gl_Position = projectionMatrix * modelViewMatrix * vec4(instanceMatrix[3].xyz + vec3(0., .03, 0.) + normalize(vec3(a.z, 0., -a.x)) * p.x + a * p.y, 1.); }', // flat, however far a bicycle leans
    fragmentShader: 'varying vec2 p; flat varying vec3 s; void main() { float r = min(.45, s.x * .4); vec2 q = abs(p) - s.xy * .5 + r; float e = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; gl_FragColor = vec4(0., 0., 0., s.z * smoothstep(.34, -.3, e)); }',
  });
}
