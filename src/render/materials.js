// Shared uniforms and the handful of materials the whole city is drawn with.
import * as THREE from 'three';

export const U = {
  time: { value: 0 },
  night: { value: 0 },
  wet: { value: 1 },
  rain: { value: 1 },
  mirror: { value: null },
  mirrorMatrix: { value: new THREE.Matrix4() },
  mirrorOn: { value: 1 },
  sky: { value: new THREE.Color() },
};

export const NOISE = /* glsl */`
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;

// Everything solid: walls with windows, props, vehicles.
export function solidMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uNight: U.night, uWet: U.wet });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aFac; attribute vec4 aMisc; flat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFac = aFac; vMisc = aMisc; vWall = uv;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nflat varying vec4 vFac; flat varying vec4 vMisc; varying vec2 vWall; uniform float uNight; uniform float uWet;${NOISE}\nfloat gWin; vec3 gLit;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        gWin = 0.; gLit = vec3(0.);
        if (vFac.x > 0.) {
          vec2 g = vWall / vFac.xy;
          vec2 id = floor(g), f = fract(g), w = max(fwidth(g), vec2(1e-4));
          vec2 lo = .5 - .5 * vFac.zw, hi = .5 + .5 * vFac.zw;
          vec2 e = clamp((f - lo) / w + .5, 0., 1.) * clamp((hi - f) / w + .5, 0., 1.);
          float blur = clamp(max(w.x, w.y) * 1.6 - .35, 0., 1.);
          gWin = mix(e.x * e.y, vFac.z * vFac.w, blur);
          float r = h12(id + vMisc.x * 7.13), r2 = h12(id * 1.7 + vMisc.x);
          bool shop = vMisc.x < 0.;
          float on = shop ? 1. : step(r, mix(.03, .46, uNight));
          on = mix(on, shop ? 1. : mix(.03, .42, uNight), blur);
          vec3 warm = mix(vec3(1., .62, .27), vec3(.75, .88, 1.), step(.78, r2));
          if (shop) {
            // Each shop has its own light, with shelves and customers in silhouette.
            float t = h12(vec2(vMisc.x, 3.));
            warm = t < .4 ? vec3(1., .7, .38) : t < .6 ? vec3(.72, .92, 1.) : t < .8 ? vec3(1., .5, .42) : vec3(.95, .9, .6);
            float shelf = step(.12, abs(fract(vWall.y * 1.9) - .5)) ;
            float stuff = step(.42, vnoise(vec2(vWall.x * 2.6 + vMisc.x * 9., floor(vWall.y * 1.9) * 5.)));
            float low = smoothstep(2.1, 1.7, vWall.y);
            warm *= mix(1., mix(.35, .75, stuff * shelf), low * (1. - blur)) * (.6 + .4 * smoothstep(.2, 3., vWall.y));
          }
          // A darker lower half reads as curtains or furniture.
          float depth = .55 + .45 * smoothstep(lo.y, hi.y, f.y);
          gLit = warm * on * gWin * depth * (shop ? mix(.35, 1.25, uNight) : mix(.25, 1.15, uNight) * (.45 + r2 * .7));
          // Frames and floor lines give the wall some relief.
          float ledge = (1. - smoothstep(.0, .05 + w.y, abs(f.y - .03))) * (1. - blur);
          diffuseColor.rgb *= 1. - ledge * .28;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.035, .05, .065), gWin);
        }
        diffuseColor.rgb *= mix(1., .82, uWet * (1. - vMisc.w));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vMisc.z, .12, gWin) * mix(1., .72, uWet * step(.3, vMisc.z));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(vMisc.w, .55, gWin);')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += gLit;
        float gl = vMisc.y; // negative values only shine after dark
        totalEmissiveRadiance += vColor.rgb * (gl >= 0. ? gl : -gl * uNight);`);
  };
  return m;
}

export function waterMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x12262b, roughness: 0.16, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uTime: U.time, uRain: U.rain, uMirror: U.mirror, uMM: U.mirrorMatrix, uMirrorOn: U.mirrorOn });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec4 vMir; uniform mat4 uMM;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz; vMir = uMM * vec4(vW.x, 0., vW.z, 1.);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec4 vMir; uniform float uTime, uRain, uMirrorOn; uniform sampler2D uMirror;${NOISE}
        float wave(vec2 p){ return vnoise(p * .22 + vec2(uTime * .35, uTime * .1)) * 1.5 + vnoise(p * .7 - vec2(uTime * .5, -uTime * .3)) * .6 + vnoise(p * 2.3 + uTime * .9) * .22; }
        vec2 gW;`)
      .replace('#include <normal_fragment_maps>', `
        vec2 P = vW.xz; float e = .35; float w0 = wave(P);
        gW = vec2(w0 - wave(P + vec2(e, 0.)), w0 - wave(P + vec2(0., e))) / e;
        gW *= 1. / (1. + length(vViewPosition) * .012);
        normal = normalize(normal + (viewMatrix * vec4(gW.x * .32, 0., gW.y * .32, 0.)).xyz);`)
      .replace('#include <opaque_fragment>', `
        if (uMirrorOn > .5) {
          float ndv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
          float fres = .03 + .97 * pow(1. - ndv, 5.);
          vec2 uvm = vMir.xy / vMir.w;
          vec3 r = vec3(0.);
          for (int k = 0; k < 5; k++) r += min(texture2D(uMirror, uvm + gW * vec2(.03, .05) + vec2(0., (float(k) - 2.) * .012)).rgb, vec3(1.8));
          outgoingLight = mix(outgoingLight, r / 5., clamp(fres * .95 + .1, 0., .88));
        }
        #include <opaque_fragment>`);
  };
  return m;
}

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sun: { value: new THREE.Vector3(0, 0.2, 1) }, uTime: U.time, cover: { value: 0.8 } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top, horizon, glow, sun; uniform float uTime, cover; ${NOISE}
      float fbm(vec2 p){ return vnoise(p) * .5 + vnoise(p * 2.1 + 3.) * .27 + vnoise(p * 4.3 + 7.) * .15 + vnoise(p * 9. + 1.) * .08; }
      void main(){
        vec3 n = normalize(d); float h = max(n.y, 0.);
        vec3 c = mix(horizon, top, pow(h, .55));
        float s = max(dot(n, normalize(sun)), 0.);
        c += glow * (pow(s, 5.) * .55 + pow(s, 60.) * .9) * (1. - h * .7);
        vec2 p = n.xz / (n.y + .16) * 1.5 + uTime * .006;
        float cl = smoothstep(1. - cover, 1.15 - cover * .4, fbm(p) + .22);
        float under = fbm(p * 1.9 + 4.);
        vec3 cc = mix(horizon * .82, top * .7 + horizon * .25, under) + glow * .22 * under * (1. - h);
        c = mix(c, cc, cl * smoothstep(0., .14, n.y) * .85);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
}
