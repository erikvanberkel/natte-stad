// The sky: clouds on the wind with the sun or the moon behind them, and the haze in which everything far away dissolves.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { NOISE, U } from './materials.js';

// Colours are for dry weather; view.js turns them grey when it rains. at: towards the sun or the moon.
export const AIR = {
  uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uGlow: { value: new THREE.Color() }, uLit: { value: new THREE.Color() }, uBase: { value: new THREE.Color() },
  uSunAt: { value: new THREE.Vector3(0, 0.2, 1) }, uCover: { value: 0.6 }, uClouds: { value: null }, uDrift: { value: new THREE.Vector4() },
  uThick: { value: new THREE.Vector2(0.001, 90) }, // haze per metre, and the height at which little of it is left
};

// The colour of the air far away in direction d. The sky starts with it at the horizon.
export const HAZE = /* glsl */`
  uniform vec3 uHorizon, uGlow, uSunAt; uniform vec2 uThick;
  vec3 haze(vec3 d) { float s = max(dot(d.xz / max(length(d.xz), 1e-4), uSunAt.xz), 0.); return uHorizon + uGlow * (pow(s, 5.) * .5 + pow(s, 30.) * .4); }
  // Whatever dissolves in it is a little darker than the sky above, and land seen from high up darker still.
  vec3 dim(vec3 d) { return haze(d) * mix(vec3(.8, .87, .95), vec3(.56, .68, .68), smoothstep(0., .07, -d.y / max(length(d), 1e-4))); }`;

export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...AIR, uNight: U.night },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .9999999; }', // behind everything, wherever the near plane is
    fragmentShader: /* glsl */`
      varying vec3 d; uniform vec3 uTop, uLit, uBase; uniform vec4 uDrift; uniform float uCover, uNight; uniform sampler2D uClouds; ${HAZE} ${NOISE}
      // Heaps of cloud seen from below. They hang down where they are thick, their rims catch the light and their bellies are in the shade.
      float cut;
      float mass(vec2 p, vec2 dx, vec2 dy) { vec4 k = textureGrad(uClouds, p, dx, dy); return k.r * .78 + textureGrad(uClouds, p * 4.3 + uDrift.zw, dx * 4.3, dy * 4.3).g * .22 + (k.a - .5) * .3 - cut; }
      vec4 clouds(vec3 n) {
        vec2 q = n.xz * .13 / (n.y + .075 * exp(-n.y * 7.)), dx = dFdx(q), dy = dFdy(q), p = q; cut = mix(.68, .24, uCover); float m = mass(q, dx, dy);
        for (int i = 0; i < 2; i++) { p = q * (1. - .09 * smoothstep(0., .4, m)); m = mass(p, dx, dy); } if (m <= 0.) return vec4(0.);
        float shade = max(mass(p + uSunAt.xz * .03 / (abs(uSunAt.y) + .35), dx, dy), 0.), light = exp(-shade * 4.5) * .75 + exp(-m * 9.) * .45;
        return vec4(mix(uBase, uLit, min(light, 1.1)), smoothstep(0., .15, m));
      }
      void main() {
        vec3 n = normalize(d); float h = max(n.y, 0.), s = max(dot(n, uSunAt), 0.); vec3 far = haze(n), c = mix(far, uTop, 1. - exp(-h * 3.4));
        c += uGlow * (pow(s, 10.) * .3 + pow(s, 160.) * .8) * (1. - uNight * .6);
        if (uNight > .5) { vec2 g = n.xz / (n.y + .4) * 90., i = floor(g); float r = h12(i); c += vec3(.8, .9, 1.) * step(.986, r) * smoothstep(.32, .05, length(fract(g) - .5 + (vec2(h12(i + 9.), h12(i + 5.)) - .5) * .5)) * smoothstep(.08, .4, n.y) * (uNight - .5) * r; }
        c += (uGlow * 3. + uLit * uNight * 1.4) * smoothstep(mix(.99968, .99982, uNight), .99990, s);
        // Thin veils high up, then the deck.
        vec2 v = n.xz / (n.y + .25) * .21; float veil = texture2D(uClouds, v * vec2(1., .6) + uDrift.xy * .4).b; c = mix(c, mix(uTop, uLit, .75), smoothstep(.45, .95, veil) * .4 * smoothstep(.02, .3, n.y));
        vec4 k = clouds(vec3(n.x, h, n.z)); c = mix(c, k.rgb, k.a * smoothstep(.0, .16, n.y));
        // The land beyond the fields: rows of trees, a farm, a village church.
        float a = atan(n.x, n.z) * 57.3, high = n.y * 1600. + cameraPosition.y, ridge = 5. + 8. * vnoise(vec2(a * 1.1, 3.)) + 6. * vnoise(vec2(a * 9., 7.)) * vnoise(vec2(a * .7, 9.)), spire = (fract(a / 41. + .3) - .5) * 41.;
        ridge += 26. * step(abs(spire), .3 * smoothstep(38., 9., high)); float w = max(fwidth(high), 1e-3); c = mix(c, mix(dim(n), uTop * .3, .3 * smoothstep(-60., 4., high)), clamp((ridge - high) / w + .5, 0., 1.));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

// Noise for the clouds, drawn once and repeating. r: heaps, g: their ragged edges, b: veils drawn out by the wind, a: fair and foul parts.
export function cloudTexture(renderer, size = 1024) {
  const m = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: /* glsl */`
      precision highp float; varying vec2 vUv;
      float h1(vec2 p, float n){ p = mod(p, n); vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973) + .23); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float value(vec2 u, float n){ vec2 p = u * n, i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i, n), h1(i + vec2(1, 0), n), f.x), mix(h1(i + vec2(0, 1), n), h1(i + vec2(1, 1), n), f.x), f.y); }
      float fbm(vec2 u, float n){ float s = 0., a = .5; for (int k = 0; k < 6; k++) { s += a * value(u + float(k) * .137, n); n *= 2.; a *= .5; } return s / .984; }
      float puffs(vec2 u, float n){ vec2 p = u * n, i = floor(p), f = fract(p); float d = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = g + vec2(h1(i + g, n), h1(i + g + 41., n)) - f; d = min(d, dot(c, c)); } return 1. - min(sqrt(d), 1.); }
      void main(){
        vec2 u = vUv, w = u + .03 * vec2(fbm(u + .3, 5.), fbm(u + .7, 5.)); float heap = puffs(w, 7.) * .55 + puffs(w + .1, 15.) * .28 + puffs(w + .2, 31.) * .17, soft = fbm(w, 5.);
        float r = clamp((heap * .55 + soft * .6 - .22) * 1.35, 0., 1.), g = puffs(w, 24.) * .45 + puffs(w + .4, 53.) * .3 + fbm(u, 48.) * .25;
        vec2 q = u + vec2(.06 * fbm(u, 4.), .11 * fbm(u + .5, 3.)); float b = fbm(vec2(q.x, q.y * 1.), 4.) * .5 + fbm(vec2(q.x * 1., q.y * 5.), 6.) * .5;
        gl_FragColor = vec4(r, g, b, value(u, 3.) * .6 + value(u + .2, 6.) * .4);
      }`,
  });
  const t = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false });
  const quad = new FullScreenQuad(m); const was = renderer.getRenderTarget(); renderer.setRenderTarget(t); quad.render(renderer); renderer.setRenderTarget(was); quad.dispose(); m.dispose(); return t.texture;
}
