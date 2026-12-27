// From what the camera saw to what the screen shows: light that spills around bright things, then exposure and colour, all in one go.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Corners, REACHED } from './corners.js';
import { U } from './materials.js';

const half = { type: THREE.HalfFloatType };
// Light below zero, or no number at all, counts as none: a single pixel of it would spread through the glow, and blind the eyes for good.
const SANE = 'vec3 sane(vec3 c, float most) { return mix(vec3(0.), min(c, vec3(most)), greaterThan(c, vec3(0.))); }';
const pass = (fragmentShader, uniforms, extra) => new THREE.ShaderMaterial({ vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 u; ${SANE} ${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, ...extra });

export class Post {
  // samples: for smooth edges. levels: how far light spills, 0 for not at all. taps: how closely corners are looked at, 0 for no soft dark in them.
  constructor(renderer, samples, levels, taps = 0) {
    this.r = renderer; this.quad = new FullScreenQuad(); this.scene = new THREE.WebGLRenderTarget(8, 8, { ...half, samples, depthTexture: taps ? new THREE.DepthTexture(8, 8) : null }); this.corners = taps ? new Corners(pass, taps) : null;
    this.glow = Array.from({ length: levels }, () => new THREE.WebGLRenderTarget(8, 8, { ...half, depthBuffer: false })); // each half the size of the one before
    const from = () => ({ map: { value: null }, px: { value: new THREE.Vector2() } });
    // A quarter of the size, and only what is brighter than white. A single very bright pixel counts for less, or it would flicker.
    this.bright = pass(`uniform sampler2D map; uniform vec2 px;
      vec4 f(vec2 d) { vec3 c = sane(texture2D(map, u + d * px).rgb, 30.); float l = max(c.r, max(c.g, c.b)), s = clamp(l - .6, 0., .8); s = max(s * s / 1.6, l - 1.); return vec4(c * s / max(l, 1e-3), 1.) / (1. + s); }
      void main() { vec4 s = f(vec2(-1.)) + f(vec2(1., -1.)) + f(vec2(-1., 1.)) + f(vec2(1.)); gl_FragColor = vec4(s.rgb / s.a, 1.); }`, from());
    this.down = pass(`uniform sampler2D map; uniform vec2 px; vec3 f(float x, float y) { return texture2D(map, u + vec2(x, y) * px).rgb; }
      void main() { vec3 near = f(-1., -1.) + f(1., -1.) + f(-1., 1.) + f(1., 1.), mid = f(-2., 0.) + f(2., 0.) + f(0., -2.) + f(0., 2.), far = f(-2., -2.) + f(2., -2.) + f(-2., 2.) + f(2., 2.);
        gl_FragColor = vec4(near * .125 + f(0., 0.) * .125 + mid * .0625 + far * .03125, 1.); }`, from());
    this.up = pass(`uniform sampler2D map; uniform vec2 px; vec3 f(float x, float y) { return texture2D(map, u + vec2(x, y) * px).rgb; }
      void main() { gl_FragColor = vec4((f(0., 0.) * 4. + (f(-1., 0.) + f(1., 0.) + f(0., -1.) + f(0., 1.)) * 2. + f(-1., -1.) + f(1., -1.) + f(-1., 1.) + f(1., 1.)) / 16. * .85, 1.); }`, from(), { blending: THREE.AdditiveBlending, transparent: true });
    // Eyes get used to the light: one pixel holds how bright the picture is (as a logarithm, the sky counting for less) and follows it.
    this.eyes = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { ...half, depthBuffer: false })); this.seen = new THREE.Vector3(1e6); this.at = 0;
    this.look = pass(`uniform sampler2D map, was; uniform float follow, time;
      void main() { float sum = 0., n = 0.; for (int k = 0; k < 96; k++) { vec2 p = fract(float(k) * vec2(.7549, .5698) + time * vec2(7.31, 3.77)); float w = 1.5 - p.y; sum += w * log(dot(sane(texture2D(map, p).rgb, 4.), vec3(.3, .59, .11)) + .004); n += w; }
        gl_FragColor = vec4(mix(texture2D(was, vec2(.5)).r, sum / n, follow)); }`, { map: { value: null }, px: { value: new THREE.Vector2() }, was: { value: null }, follow: { value: 1 }, time: U.time });
    // lift: below 1 it brings out what is in the shade, as eyes do by day. most: how far eyes can open. hurt: red at the edges. grey: how far you are gone.
    this.last = pass(`uniform sampler2D map, spill; uniform vec2 px; uniform float time, glow, hurt, grey, lift; varying float vEye; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); } ${taps ? REACHED : ''}
      void main() {
        vec4 seen = texture2D(map, u); vec3 c = sane(seen.rgb, 6e4); ${taps ? 'float share = clamp(seen.a - 1., 0., 1.); if (share > .004) c *= 1. - share * (1. - bounced(reached(), c));' : ''} if (px.x > 0.) c += (texture2D(spill, u + px * vec2(.5, .5)).rgb + texture2D(spill, u + px * vec2(-.5, .5)).rgb + texture2D(spill, u + px * vec2(.5, -.5)).rgb + texture2D(spill, u - px * .5).rgb) * .25 * glow; gl_FragColor = vec4(c * vEye, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        c = pow(gl_FragColor.rgb, vec3(lift)); float l = dot(c, vec3(.3, .59, .11)); vec2 q = u - .5; c = mix(vec3(l), c, 1.16); c = mix(c, c * c * (3. - 2. * c), .3); c = mix(c, c * vec3(.94, 1., 1.06), smoothstep(.5, 0., l) * .7); c = mix(c, c * vec3(1.04, 1., .95), smoothstep(.4, .9, l));
        c *= 1. - dot(q, q) * dot(q, q) * 1.1; c += (h(u * 900. + fract(time)) - .5) * .02; c = mix(c, vec3(.55, .08, .05), hurt * smoothstep(.18, .75, length(q)) * .7); c = mix(c, vec3(l) * vec3(.8, .92, 1.), grey); gl_FragColor = vec4(c, 1.);
      }`, { map: { value: this.scene.texture }, spill: { value: this.glow[0]?.texture ?? null }, px: { value: new THREE.Vector2() }, time: U.time, glow: { value: 0.1 }, lift: { value: 1 }, hurt: { value: 0 }, grey: { value: 0 }, eye: { value: null }, most: { value: 1 }, ...(taps ? { depth: { value: this.scene.depthTexture }, dark: { value: this.corners.texture }, range: this.corners.range } : {}) },
    { vertexShader: `varying vec2 u; varying float vEye; uniform sampler2D eye; uniform float most; void main() { u = uv; vEye = clamp(exp((-2.0 - texture2D(eye, vec2(.5)).r) * .5), .86, most); gl_Position = vec4(position.xy, 0., 1.); }` });
    this.set = Object.fromEntries(['glow', 'lift', 'hurt', 'grey', 'most'].map((k) => [k, this.last.uniforms[k]]));
  }
  size(w, h) { this.scene.setSize(w, h); this.corners?.size(w, h); this.glow.forEach((t, i) => t.setSize(Math.max(1, Math.round(w / (4 << i))), Math.max(1, Math.round(h / (4 << i))))); }
  draw(m, from, to) { if (from) { m.uniforms.map.value = from.texture; m.uniforms.px.value.set(1 / from.width, 1 / from.height); } this.quad.material = m; this.r.setRenderTarget(to); this.quad.render(this.r); }
  render(scene, camera) {
    const { r, glow } = this; r.setRenderTarget(this.scene); r.render(scene, camera); const auto = r.autoClear; r.autoClear = false; this.corners?.update(this.scene.depthTexture, camera, (m, from, to) => this.draw(m, from, to));
    if (glow.length) { this.draw(this.bright, this.scene, glow[0]); for (let i = 1; i < glow.length; i++) this.draw(this.down, glow[i - 1], glow[i]); for (let i = glow.length - 1; i > 0; i--) this.draw(this.up, glow[i], glow[i - 1]); this.last.uniforms.px.value.set(1 / glow[0].width, 1 / glow[0].height); }
    const look = this.look.uniforms, now = this.eyes.reverse()[0]; look.was.value = this.eyes[1].texture; look.follow.value = this.seen.distanceTo(camera.position) > 5 ? 1 : 1 - Math.exp(2 * (this.at - U.time.value)); // at once when the camera jumps
    this.seen.copy(camera.position); this.at = U.time.value; this.draw(this.look, this.scene, now); this.last.uniforms.eye.value = now.texture;
    this.draw(this.last, null, null); r.autoClear = auto;
  }
}
