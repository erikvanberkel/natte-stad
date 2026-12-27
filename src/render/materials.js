// Shared uniforms and the handful of materials the whole city is drawn with.
import * as THREE from 'three';

export const SKYLIGHT = 0.68; // how strongly the sky lights things up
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
  lift: { value: -1 }, // how high the lift of the lookout tower is while Sjaan rides in it, or -1
};

// Adds light to what is behind it, and leaves alone what that noted in alpha about its own light, see light.js.
// Paint, or the dark under something, that lies on what is behind it: that goes on being as deep in a corner as it was.
export const OVER = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
export const GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };

export const NOISE = /* glsl */`
  float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;

// The boxes of geo.js, each with its own colour, roughness and shine of metal.
export function solidMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uWet = U.wet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 finish; flat varying vec2 vFinish;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = finish;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nflat varying vec2 vFinish; uniform float uWet;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(1., .82, uWet * (1. - vFinish.y));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.x * mix(1., .72, uWet * step(.3, vFinish.x));')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.y;');
  };
  return m;
}
