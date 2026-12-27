// The river, the canals and the pond. Canals lie nearly still, the river is choppier the farther you get from the quay.
import * as THREE from 'three';
import { hullOf } from './boats.js';
import { NOISE, U } from './materials.js';
import { paint, painter } from './painter.js';
import { SHIP as BERTH } from '../world/plan.js';
import { CURB, WATER_Y, WORLD } from '../world/surface.js';

const TOP = (CURB - WATER_Y).toFixed(2); // from the water to the top of the quay

// What lies or stands in the river, as boxes: the middle, the way it lies, half its length and width, the height of its top and of the edge between
// the colours of its foot and its side, and how round its ends are (1.45: not at all). The street mirror shows nothing below the street, so the water paints that part of them itself.
const PIER = { yaw: 0, foot: 0x3c4234, side: 0x9a978c, edge: 0.5, round: 1.2 };
const SHIP = { z: BERTH.z, yaw: 0, wide: BERTH.wide / 2, top: 22, edge: 0.7, foot: 0x7c2a22, side: 0x1c3148 };
const hulls = (city) => [
  ...city.landmarks.filter((l) => l.kind === 'houseboat').map(hullOf), { ...SHIP, x: BERTH.x - 13, long: 39, round: 1.25 }, { ...SHIP, x: BERTH.x + 24, long: 24.6, round: 1 }, // the stern and the bow
  { ...PIER, x: 40, z: -38, long: 19, wide: 3.2, top: 2.35 }, { ...PIER, x: -430, z: -77, long: 15, wide: 2.7, top: 1.2 }, { ...PIER, x: -430, z: 55, long: 15, wide: 2.7, top: 1.2 }, // under the bridges
];

// Slopes of small waves in all sorts of sizes, mostly running with the wind. Repeats without a seam. Returns the function that paints them.
export function waves(renderer, size = 512) {
  const m = paint(/* glsl */`
      precision highp float; varying vec2 vUv; float h(float n) { return fract(sin(n * 91.7 + 3.1) * 43758.547); }
      void main() {
        vec2 s = vec2(0.); float high = 0.;
        for (int i = 0; i < 72; i++) { float n = float(i), k = 3. * pow(22., h(n)), a = .5 + (h(n + .3) + h(n + .7) - 1.) * 2.; vec2 d = floor(vec2(cos(a), sin(a)) * k + .5); if (dot(d, d) < 1.) d.x = 3.; float l = length(d), p = 6.2831853 * (dot(d, vUv) + h(n + .5)), c = cos(p); s += d / l * c * (c > 0. ? 1.25 : .8) * pow(l, -.5); high += sin(p) / l; }
        gl_FragColor = vec4(s * .335, high, 1.);
      }`);
  const t = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, anisotropy: 4 });
  const work = painter(renderer, [[m, t]]); return () => { work(); return t.texture; };
}

const HEAD = /* glsl */`
  varying vec3 vW; uniform float uTime, uRain, uMirrorOn; uniform vec4 uMe; uniform sampler2D uMirror, uWaves, uField; uniform mat4 uMM; uniform vec4 uMapAt; ${NOISE}
  vec2 gSlope; float gWide, gWeed, gFar, gFine;
  #ifdef POND
    uniform vec4 uPond;
  #endif
  #ifdef RIVER
    uniform vec4 uHullAt[HULLS], uHull[HULLS], uFoot[HULLS]; uniform vec3 uSide[HULLS];
    // Where a ray over the water from p towards r meets the first hull, as a distance, and the colour it has there below the street.
    // out_: the way its side faces there.
    float hullAt(vec2 p, vec3 r, out vec3 paint, out vec2 out_) {
      float hit = 1e4; paint = vec3(0.); out_ = vec2(0.);
      for (int i = 0; i < HULLS; i++) {
        vec4 a = uHullAt[i], b = uHull[i]; vec2 d = p - a.xy; if (dot(d, d) > (b.x + 70.) * (b.x + 70.)) continue;
        vec2 o = vec2(d.x * a.z - d.y * a.w, d.x * a.w + d.y * a.z), v = vec2(r.x * a.z - r.z * a.w, r.x * a.w + r.z * a.z); v += step(abs(v), vec2(1e-4)) * 1e-4;
        vec2 t1 = (-b.xy - o) / v, t2 = (b.xy - o) / v, n = min(t1, t2), f = max(t1, t2), k = b.xy * uFoot[i].a, q = o / k, w = v / k; // a box, cut off by an ellipse
        float A = dot(w, w), B = dot(q, w), D = B * B - A * (dot(q, q) - 1.); if (D < 0.) continue; D = sqrt(D); float e = (-B - D) / A, near = max(max(n.x, n.y), e), t = max(near, 0.), up = t * r.y; // where the real hull is narrower than this shape, a ray may start inside it
        if (t < min(min(f.x, f.y), (D - B) / A) && t < hit && up < b.z) {
          hit = t; float soft = .06 + 1.6 * t * sqrt(gFine); paint = mix(uFoot[i].rgb, uSide[i], clamp((up - b.w) / soft * .5 + .5, 0., 1.)); // waves too small for a pixel blend the two
          vec2 m = e >= near ? normalize((o + v * t) / (k * k)) : n.x > n.y ? vec2(-sign(v.x), 0.) : vec2(0., -sign(v.y)); out_ = vec2(m.x * a.z + m.y * a.w, m.y * a.z - m.x * a.w);
        }
      }
      return hit;
    }
  #endif
  // Rings where drops fall.
  vec2 rings(vec2 p) {
    vec2 sum = vec2(0.);
    for (int k = 0; k < 2; k++) { vec2 q = p * (1.5 + float(k) * .8) + float(k) * 17., i = floor(q), f = fract(q) - .5; float r = h12(i), t = fract(uTime * (1. + r * .6) + r * 9.); vec2 d = f - (vec2(h12(i + 3.1), h12(i + 7.7)) - .5) * .5; float l = length(d); sum += d / max(l, .01) * sin((l - t * .42) * 48.) * smoothstep(.07, 0., abs(l - t * .42)) * (1. - t); }
    return sum;
  }
  float depthAt(vec2 p) { return texture2D(uField, (p - uMapAt.xy + .5) / uMapAt.zw).w; }`;
const LOOK = /* glsl */`
  vec2 P = vW.xz; gFar = length(vViewPosition); float rough = 0.; // 0: still, 1: the middle of the river
  #ifdef POND
    vec2 fromMid = (P - uPond.xy) / uPond.zw; gWide = (1. - length(fromMid)) * min(uPond.z, uPond.w) + (vnoise(P * .45) - .62) * 2.6 + (vnoise(P * 2.3) - .5) * .5; if (gWide < 0.) discard;
  #else
    gWide = max(depthAt(P), 0.);
  #endif
  #ifdef RIVER
    rough = .4 + .6 * smoothstep(0., 26., gWide);
  #endif
  vec2 s1 = texture2D(uWaves, P / 31. + uTime * vec2(.010, .004)).xy, s2 = texture2D(uWaves, mat2(.8, .6, -.6, .8) * P / 9.7 - uTime * vec2(.017, -.011)).xy, s3 = texture2D(uWaves, mat2(.3, -.95, .95, .3) * P / 3.1 + uTime * vec2(.031, .022)).xy;
  gSlope = s1 * mix(.012, .13, rough) + s2 * mix(.045, .1, rough) + s3 * mix(.03, .044, rough) * (.6 + .8 * vnoise(P * .07 + uTime * .05));
  if (uRain > .02 && gFar < 60.) gSlope += rings(P) * uRain * .16 / (1. + gFar * .06);
  vec2 me = uMe.xz - P; float off = length(me); if (uMe.w > .01 && off < 6.) gSlope += me / max(off, .05) * cos(off * 13. - uTime * 7.) * exp(-off * .9) * smoothstep(0., .3, off) * .1 * uMe.w; // rings around somebody who wades or swims
  vec2 ax = dFdx(gSlope), ay = dFdy(gSlope); gFine = min(dot(ax, ax) + dot(ay, ay), .1); // waves too small for a pixel do not sparkle: they widen the shine and smear what is mirrored
  vec3 body = mix(vec3(.036, .046, .026), vec3(.022, .036, .038), rough); gWeed = 0.;
  #ifndef RIVER
    // Duckweed and fallen leaves gather along the banks of still water.
    float where = vnoise(P * .16 + 7.) * .6 + vnoise(P * .9) * .28 + vnoise(P * 4.) * .12 + .34 * smoothstep(2.6, 0., gWide);
    gWeed = smoothstep(.79, .84, where) * mix(1., .55 + .45 * step(.34, vnoise(P * 26.)), smoothstep(30., 8., gFar)); body = mix(body, vec3(.10, .17, .025) * (.75 + .5 * vnoise(P * 13.)), gWeed);
    vec2 q = P * 3.3 + vec2(sin(uTime * .1), cos(uTime * .13)) * .3, i = floor(q), u = fract(q) - .5; float r = h12(i);
    if (r < .3 * smoothstep(2.2, .1, gWide) && gFar < 40.) { float a = r * 60., cs = cos(a), sn = sin(a); u += (vec2(h12(i + 5.), h12(i + 9.)) - .5) * .5; u = vec2(u.x * cs + u.y * sn, u.y * cs - u.x * sn); float leaf = smoothstep(.6, .5, length(u * vec2(3., 5.)) + abs(u.x) * .6); body = mix(body, mix(vec3(.3, .13, .02), vec3(.4, .27, .05), h12(i + 3.)), leaf); gWeed = max(gWeed, leaf); }
  #endif
  #ifdef POND
    body = mix(vec3(.075, .058, .036), body, smoothstep(.0, .9, gWide)); gWeed = max(gWeed, smoothstep(.45, .1, gWide)); // a muddy shore
  #endif
  diffuseColor.rgb = body;`;

// kind: RIVER, CANAL or POND, the last with its landmark. wave: what waves() painted.
export function waterMaterial(wave, map, kind, pond, city) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 0 }); const own = { uWaves: { value: wave }, uField: { value: map.field }, uMapAt: { value: new THREE.Vector4(WORLD.minX, WORLD.minZ, map.w, map.h) } };
  if (kind === 'RIVER') {
    const all = hulls(city); m.defines.HULLS = all.length; const c = new THREE.Color();
    Object.assign(own, { uHullAt: { value: all.map((o) => new THREE.Vector4(o.x, o.z, Math.cos(o.yaw), Math.sin(o.yaw))) }, uHull: { value: all.map((o) => new THREE.Vector4(o.long, o.wide, o.top, o.edge)) }, uFoot: { value: all.map((o) => { c.set(o.foot); return new THREE.Vector4(c.r, c.g, c.b, o.round); }) }, uSide: { value: all.map((o) => new THREE.Color(o.side)) } });
  }
  m.defines = { ...m.defines, [kind]: '' }; if (pond) own.uPond = { value: new THREE.Vector4(pond.x, pond.z, pond.rx, pond.rz) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.time, uRain: U.rain, uMirror: U.mirror, uMM: U.mirrorMatrix, uMirrorOn: U.mirrorOn, uMe: U.me }, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>${HEAD}`)
      .replace('#include <color_fragment>', LOOK)
      // Far away the waves are too small to see and only make the shine wider.
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.07, .3, smoothstep(10., 260., gFar)), .85, gWeed); roughnessFactor = pow(pow(roughnessFactor, 4.) + min(.32 * gFine, .18), .25);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(-gSlope.x * (1. - gWeed), 1., -gSlope.y * (1. - gWeed), 0.)).xyz);')
      .replace('#include <aomap_fragment>', 'if (uMirrorOn > .5) reflectedLight.indirectSpecular = vec3(0.);')
      .replace('#include <opaque_fragment>', `
        if (uMirrorOn > .5) {
          // Follow the reflected ray: it ends on the wall of the quay, or on whatever the street mirror saw above it.
          vec3 to = (vW - cameraPosition) / gFar, n = normalize(vec3(-gSlope.x, 1., -gSlope.y)), r = reflect(to, n); float low = min(mix(.04, .1, rough), -.9 * to.y); r.y = max(sqrt(r.y * r.y + low * low), .008); // a wave that would mirror the horizon or less mostly shows the wave behind it, which mirrors what is higher up
          float run = max(clamp(gWide * 2. + 14., 14., 80.), min((${TOP} + 1.5) / r.y, 600.));
          #ifdef POND
            float ground = max(length(r.xz), .01), there = dot(me, r.xz) / ground, aside = abs(me.x * r.z - me.y * r.x) / ground; // the player is much nearer than the trees
            run = mix(run, there / ground, smoothstep(.46, .34, aside) * smoothstep(.02, .27, there) * smoothstep(uMe.y + 2.1, uMe.y + 1.6, vW.y + r.y * there / ground));
          #endif
          #ifdef RIVER
            vec3 paint; vec2 out_; float hull = hullAt(P, r, paint, out_); if (hull < 1e3) run = hull;
          #endif
          // The light on something upright, going by the light on the water. d: the way it faces.
          #define UPRIGHT(d) ((reflectedLight.directDiffuse * clamp(dot(d, uSunAt.xz) / max(uSunAt.y, .1), .3, 2.) + reflectedLight.indirectDiffuse * .6) / max(diffuseColor.rgb, vec3(.01)))
          vec4 seen = uMM * vec4(vW + r * run, 1.); vec2 at = seen.xy / seen.w; float smear = .003 + .012 * smoothstep(20., 300., gFar) + min(.4 * sqrt(gFine) * run / (gFar + run), .03); vec3 sky = vec3(0.);
          float blur = log2(max(smear * float(textureSize(uMirror, 0).y), 1.)); for (int k = 0; k < 5; k++) sky += min(textureLod(uMirror, at + vec2(0., (float(k) - 2.) * smear), blur).rgb, vec3(4.)); sky *= .2;
          vec2 rim = abs(at - .5); sky = mix(sky, radiance, smoothstep(.4, .5, max(rim.x, rim.y))); // what the mirror does not show is mostly sky
          #ifndef POND
            if (gWide < 16.) {
              vec2 in_ = vec2(depthAt(P + vec2(1.5, 0.)), depthAt(P + vec2(0., 1.5))) - depthAt(P); float bank = -dot(r.xz, in_) / max(length(in_), 1e-4);
              if (bank > .01) { float top = gWide / bank * r.y; vec3 wall = mix(vec3(.045, .055, .03), vec3(.17, .1, .075) * (.8 + .4 * vnoise(vec2(dot(P, vec2(in_.y, -in_.x)) * 3., top * 9.))), smoothstep(.1, .9, top)) * UPRIGHT(in_ / max(length(in_), 1e-4)); sky = mix(wall, sky, max(smoothstep(${TOP} - .12, ${TOP} + .06, top), smoothstep(10., 16., gWide))); }
            }
          #endif
          #ifdef RIVER
            if (hull < 1e3) sky = mix(paint * UPRIGHT(out_), sky, smoothstep(${TOP} - .16, ${TOP} + .02, hull * r.y));
          #endif
          float face = clamp(dot(-to, n), .06, 1.); float much = (.045 + .955 * pow(1. - face, 4.2)) * (1. - gWeed); outgoingLight = mix(outgoingLight, sky, much);
          #ifdef CORNERS
            tKept *= 1. - much;
          #endif
        }
        #include <opaque_fragment>`);
  };
  return m;
}
