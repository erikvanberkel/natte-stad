// Shared uniforms and the handful of materials the whole city is drawn with.
import * as THREE from 'three';

export const U = {
  time: { value: 0 },
  hour: { value: 10.13 },
  night: { value: 0 },
  wet: { value: 1 },
  rain: { value: 1 },
  mirror: { value: null },
  me: { value: new THREE.Vector4(0, 0, 0, 0) }, // where the player is, and how much the water moves there
  mirrorMatrix: { value: new THREE.Matrix4() },
  mirrorOn: { value: 1 },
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
