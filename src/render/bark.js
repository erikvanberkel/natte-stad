// Surfaces of trunks and of what is built in gardens, painted once by the graphics card as a stack of repeating pictures.
// Red is brightness (half is average), green how much of the second colour shows, blue and alpha the slope of the relief.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { NOISE, U } from './materials.js';
import { makeRng } from '../core/util.js';

export const SKIN = { FURROW: 0, SMOOTH: 1, PLATES: 2, BIRCH: 3, BRICK: 4, TILES: 5, GRAVEL: 6, SOIL: 7, BOARDS: 8, HEDGE: 9, PLAIN: 10, GRILLE: 11 };
// Metres across and up after which every picture repeats.
export const SPAN = [[0.62, 1.5], [0.7, 0.9], [1.1, 1.6], [0.62, 1.1], [1.76, 1], [1.2, 1.2], [0.7, 0.7], [1, 1], [0.96, 1.9], [0.8, 0.8], [1.4, 1.4], [1.32, 1.32]];

// Compiling is what takes time here, so chance comes from a small picture of random numbers and clouds from a picture that is made first; one program
// paints all surfaces, and the number of steps of its loops is a uniform, which keeps the compiler from writing them out.
const HEAD = 'uniform sampler2D uChance, uCloud; uniform int uLayer, uNine; uniform vec4 uGrid, uMore; varying vec2 vUv; vec4 cell(vec2 i, vec2 per, float s) { return texelFetch(uChance, (ivec2(mod(i, per)) + ivec2(int(s) * 7, int(s) * 13)) & 63, 0); }';
const CLOUD = `${HEAD}
  void main() { vec4 v = vec4(0.); float a = 8., per = 4.; for (int k = 0; k < uNine - 4; k++) { vec2 p = vUv * per, i = floor(p), f = p - i; f = f * f * (3. - 2. * f); float s = float(k); v += a * mix(mix(cell(i, vec2(per), s), cell(i + vec2(1., 0.), vec2(per), s), f.x), mix(cell(i + vec2(0., 1.), vec2(per), s), cell(i + 1., vec2(per), s), f.x), f.y); a *= .5; per *= 2.; } gl_FragColor = v / 15.5; }`;
const PAINT = `${HEAD}
  // Soft noise that repeats: per is a multiple of four, s picks one of four kinds.
  float cloud(vec2 u, vec2 per, int s) { return texture(uCloud, u * per * .25 + float(s) * .17)[s]; }
  float joint(float x, float w) { return smoothstep(0., w, min(fract(x), 1. - fract(x))); }
  // Written: brightness, share of the second colour, height.
  void main() {
    vec2 u = vUv; float fine = cloud(u, vec2(12.), 0), soft = cloud(u, vec2(4.), 1), h = .5, b = .5, two = 0.;
    // Points strewn over a grid: distance to the nearest and the second nearest, and a number that tells the cells apart. Twice, for surfaces with two layers.
    vec3 near[2]; vec2 bent = u + (vec2(cloud(u, vec2(4., 8.), 2), cloud(u, vec2(4.), 3)) - .5) * uMore.xy;
    for (int n = 0; n < 2; n++) { vec2 per = n == 0 ? uGrid.xy : uGrid.zw, p = (bent + float(n) * .31) * per, i = floor(p); vec3 r = vec3(9.); for (int k = 0; k < uNine; k++) { vec2 c = i + vec2(k % 3 - 1, k / 3 - 1); vec4 q = cell(c, per, float(n + 1)); float d = length(c + .5 + (q.xy - .5) * .95 - p); if (d < r.x) r = vec3(d, r.x, q.z); else if (d < r.y) r.y = d; } near[n] = r; }
    // Small leaves or chips lying about in three layers: height, and a number that tells them apart.
    vec2 heap = vec2(0.), lie = vec2(0.); float at = 0.;
    for (int n = 0; n < 3; n++) { vec2 per = uGrid.xy + float(n) * uMore.w, p = (u + float(n) * .37) * per, i = floor(p), best = vec2(0.), on = vec2(0.); for (int j = 0; j < uNine; j++) { vec2 c = i + vec2(j % 3 - 1, j / 3 - 1); vec4 r = cell(c, per, float(n)); float a = r.w * 6.283; vec2 d = c + .5 + (r.xy - .5) * .9 - p; d = vec2(d.x * cos(a) + d.y * sin(a), (d.y * cos(a) - d.x * sin(a)) / uMore.z) / (.46 + .33 * r.z); float q = uLayer == ${SKIN.HEDGE} ? 1. - d.x * d.x - abs(d.y) : 1. - dot(d, d); if (q > 0. && r.z + .1 > best.y) { best = vec2(.35 + .65 * sqrt(q) * (.6 + .4 * r.z), r.z + .1); on = d; } } if (best.x > 0.) { heap = best; lie = on; at = float(n + 1); } }
    vec3 c = near[0], n = near[1];
    if (uLayer == ${SKIN.FURROW}) { float gap = smoothstep(.02, .5, c.y - c.x), split = smoothstep(.52, .3, cloud(u, vec2(28., 4.), 1)), flake = cloud(u, vec2(20., 12.), 2); h = gap * (.6 + .4 * c.z) - .2 * split + .22 * flake; b = .36 + .27 * gap * (.7 + .6 * c.z) + .34 * (flake - .5) + .22 * (fine - .5) - .12 * split; two = .55 * smoothstep(.52, .8, soft); }
    // Smooth bark is a tight skin: fine folds that run round the trunk, short raised pores in rows, crusts of lichen with sharp edges, and algae where the rain runs down.
    else if (uLayer == ${SKIN.SMOOTH}) { float fold = 1. - abs(2. * cloud(bent, vec2(8., 60.), 2) - 1.), tight = smoothstep(.72, .97, fold) * smoothstep(.38, .6, cloud(u, vec2(8., 4.), 1)), pore = smoothstep(.34, .2, c.x) * step(.62, c.z), crust = smoothstep(.555, .6, cloud(u, vec2(8.), 3) + .3 * (cloud(u, vec2(28.), 0) - .5)), grit = cloud(u, vec2(28.), 1) - .5, wet = smoothstep(.46, .72, cloud(u, vec2(12., 4.), 1));
      h = .5 - .07 * tight + .1 * pore + .07 * crust * (.6 + grit) + .06 * grit + .03 * fine; b = .5 + .14 * (soft - .5) + .12 * (fine - .5) + .13 * grit - .055 * tight - .06 * pore + .07 * crust * (.8 + .9 * grit); two = .75 * wet * (1. - .7 * crust) + .15 * tight; }
    else if (uLayer == ${SKIN.PLATES}) { float old = smoothstep(.47, .52, cloud(u, vec2(12., 8.), 2)), bare = smoothstep(.55, .6, cloud(u, vec2(8., 8.), 3)) * (1. - .6 * old), split = smoothstep(.42, .32, cloud(u, vec2(36., 4.), 1)); h = .45 + .2 * old - .14 * bare - .12 * split + .08 * fine; b = .5 + .2 * (fine - .5) + .05 * bare - .06 * old - .08 * split; two = .42 - .28 * old + .4 * bare; }
    else if (uLayer == ${SKIN.BIRCH}) { float line = smoothstep(.62, .74, cloud(u, vec2(4., 40.), 2)) * smoothstep(.4, .62, cloud(u, vec2(8.), 3)), scar = smoothstep(.36, .1, c.x * 1.3 + abs(cloud(u, vec2(8.), 1) - .5) * .5) * step(.45, c.z); h = .55 - .3 * scar - .1 * line + .05 * fine; b = .5 + .16 * (soft - .5) + .1 * (fine - .5); two = scar * 1.1 + line * .75; }
    else if (uLayer == ${SKIN.BRICK}) { vec2 p = u * vec2(8., 16.); p.x += .5 * mod(floor(p.y), 2.); float j = joint(p.x, .055) * joint(p.y, .2); h = .75 * j + .12 * fine; b = .5 + (.36 * (cell(floor(p), vec2(8., 16.), 3.).r - .5) + .2 * (fine - .5)) * j; two = (1. - j) * .9 + .1 * smoothstep(.6, .8, soft); }
    else if (uLayer == ${SKIN.TILES}) { vec2 p = u * 4., q = min(fract(p), 1. - fract(p)); float j = joint(p.x, .022) * joint(p.y, .022); h = .8 * j + .06 * fine; b = .5 + (.12 * (cell(floor(p), vec2(4.), 3.).r - .5) + .16 * (fine - .5) + .18 * (soft - .5)) * j - .22 * (1. - j); two = max((1. - j) * .85, .55 * smoothstep(.56, .8, soft) * smoothstep(.2, .02, min(q.x, q.y))); }
    else if (uLayer == ${SKIN.GRAVEL}) { float r = sqrt(clamp((c.y - c.x) * 1.9, 0., 1.)); h = r * (.6 + .4 * c.z); b = .22 + .42 * r + .34 * (c.z - .5); two = step(.72, fract(c.z * 7.7)) * .8; }
    else if (uLayer == ${SKIN.SOIL}) { float k = heap.x * (.4 + .2 * at); h = k * .7 + .3 * fine; b = .24 + .3 * fine + .3 * k * (.4 + heap.y); two = at > 2.5 ? step(.8, fract(heap.y * 9.)) * .8 : .1; }
    else if (uLayer == ${SKIN.BOARDS}) { vec2 p = u * vec2(8., 1.); float k = cell(vec2(floor(p.x), 0.), vec2(8., 1.), 3.).r, j = joint(p.x, .05), g = cloud(u + vec2(k * .3, 0.), vec2(36., 4.), 2), knot = smoothstep(.09, .02, length((vec2(fract(p.x) - .3 - .4 * k, fract(u.y * 2. + k * 5.) - .5) * vec2(.12, .95)))) * step(.4, k); h = .8 * j + .16 * g; b = .5 + (.26 * (k - .5) + .5 * (g - .5) - .16 * knot) * j - .3 * (1. - j); two = .7 * smoothstep(.45, .8, soft); }
    else if (uLayer == ${SKIN.HEDGE}) { h = at * .16 + .1 * abs(lie.y) + .22 * dot(lie, vec2(cos(heap.y * 40.), sin(heap.y * 40.))); b = at < .5 ? .15 : (.2 + .07 * at) * (.72 + .56 * fract(heap.y * 7.3)) + .05 * smoothstep(.16, .04, abs(lie.y)); two = heap.y * .8 + 1.3 * (soft - .5) + .1; }
    else if (uLayer == ${SKIN.GRILLE}) { vec2 p = (u - .5) * 1.32, q = abs(p); float side = max(q.x, q.y), across = min(q.x, q.y), frame = step(.6, side), slot = smoothstep(.3, .36, abs(fract(side / .062) - .5)), spoke = smoothstep(.016, .011, abs(q.x - q.y) * .7) + smoothstep(.016, .011, across), bar_ = side < .19 ? 0. : clamp(max(max(frame, slot), spoke), 0., 1.); h = bar_ * .8 + .05 * fine; b = .5 + .3 * (fine - .5); two = 1. - bar_; }
    else { h = .5 + .3 * fine + .1 * soft; b = .5 + .26 * (fine - .5) + .24 * (soft - .5); two = .6 * smoothstep(.5, .8, soft); }
    gl_FragColor = vec4(b, clamp(two, 0., 1.), h, 1.);
  }`;
// The grids of points (cells across and up, twice), how far the first is bent out of shape, how slim the chips are and how much smaller they get per layer.
const GRID = { [SKIN.FURROW]: [11, 5, 11, 5, 0.3, 0.12], [SKIN.SMOOTH]: [13, 38, 13, 38, 0.05, 0.035], [SKIN.BIRCH]: [3, 4, 3, 4, 0.05, 0.05], [SKIN.GRAVEL]: [34, 34, 34, 34, 0, 0], [SKIN.SOIL]: [24, 24, 24, 24, 0, 0, 0.36, -4], [SKIN.HEDGE]: [23, 23, 23, 23, 0, 0, 0.56, -1] };
const RELIEF = `uniform sampler2D uLook; uniform float uDeep; varying vec2 vUv; void main() { ivec2 p = ivec2(gl_FragCoord.xy), n = textureSize(uLook, 0); vec3 c = texelFetch(uLook, p, 0).rgb; vec2 s = vec2(texelFetch(uLook, ivec2((p.x + 1) % n.x, p.y), 0).b, texelFetch(uLook, ivec2(p.x, (p.y + 1) % n.y), 0).b) - c.b; gl_FragColor = vec4(c.rg, clamp(.5 - s * uDeep, 0., 1.)); }`;
const DEEP = [2.5, 1.6, 2, 1.6, 2.4, 2.6, 3, 2.2, 2, 2.2, 1.6, 2];

export class Skins {
  constructor(size, anisotropy = 8) {
    const pass = (fragmentShader) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(['uChance', 'uCloud', 'uNine', 'uLayer', 'uGrid', 'uMore', 'uLook', 'uDeep'].map((k) => [k, { value: null }])), vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
    this.painters = [CLOUD, PAINT, RELIEF].map(pass); this.target = new THREE.WebGLArrayRenderTarget(size, size, SPAN.length, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy });
    this.map = this.target.texture; this.size = size;
  }
  paint(renderer) {
    const rng = makeRng(4712); const chance = new THREE.DataTexture(Uint8Array.from({ length: 64 * 64 * 4 }, () => rng.int(0, 255)), 64, 64); chance.needsUpdate = true;
    const look = new THREE.WebGLRenderTarget(this.size, this.size, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const sky = new THREE.WebGLRenderTarget(this.size, this.size, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    const [cloud, draw, relief] = this.painters; const u = draw.uniforms; for (const m of [cloud, draw]) { m.uniforms.uChance.value = chance; m.uniforms.uNine.value = 9; } u.uCloud.value = sky.texture; u.uGrid.value = new THREE.Vector4(); u.uMore.value = new THREE.Vector4(); relief.uniforms.uLook.value = look.texture;
    const quad = new FullScreenQuad(); const was = renderer.getRenderTarget(); const put = (m, ...target) => { quad.material = m; renderer.setRenderTarget(...target); quad.render(renderer); }; put(cloud, sky);
    for (let k = 0; k < SPAN.length; k++) {
      const [a, b, c, d, bx = 0, by = 0, slim = 1, finer = 0] = GRID[k] ?? [4, 4, 4, 4]; u.uLayer.value = k; u.uGrid.value.set(a, b, c, d); u.uMore.value.set(bx, by, slim, finer); put(draw, look);
      relief.uniforms.uDeep.value = DEEP[k]; this.map.mipmapsAutoUpdate = k === SPAN.length - 1; put(relief, this.target, k);
    }
    renderer.setRenderTarget(was); for (const o of [quad, look, sky, chance, ...this.painters]) o.dispose(); this.painters = null;
  }
}

// What the fragment shader of every surface has in common. It wants vSkin (metres across and up), vTintA (first colour, picture), vTintB (second colour, roughness when dry)
// and vPlace (share of the sky it sees, how much it faces up, share of the sunlight that leaves keep out).
const SKIN_HEAD = `uniform highp sampler2DArray uSkins; uniform float uWet; varying vec2 vSkin; varying vec4 vTintA, vTintB; varying vec3 vPlace; ${NOISE}
  const vec2 SPAN[${SPAN.length}] = vec2[](${SPAN.map((s) => `vec2(${s.map((v) => v.toFixed(2)).join(', ')})`).join(', ')});`;
const LOOK = `int layer = int(vTintA.a + .5); vec4 skin = texture(uSkins, vec3(vSkin / SPAN[layer], float(layer))); float damp = uWet * (.55 + .45 * smoothstep(-.3, .6, vPlace.y));
  vec3 tint = mix(vTintA.rgb, vTintB.rgb, skin.g) * max(.06, skin.r * 2.); diffuseColor.rgb = tint * mix(1., layer == ${SKIN.HEDGE} ? .82 : .62, damp);`;
export function skinShader(s, uniforms) {
  Object.assign(s.uniforms, { uWet: U.wet }, uniforms);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${SKIN_HEAD}`).replace('#include <color_fragment>', LOOK)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vTintB.a, vTintB.a * .55, damp * (.6 + .8 * skin.r));')
    .replace('#include <normal_fragment_maps>', `vec2 slope = (skin.ba * 2. - 1.) * 1.3; vec3 px = dFdx(vViewPosition), py = dFdy(vViewPosition); vec2 ux = dFdx(vSkin), uy = dFdy(vSkin); vec3 T = cross(py, normal) * ux.x + cross(normal, px) * uy.x, B = cross(py, normal) * ux.y + cross(normal, px) * uy.y; float len = max(dot(T, T), dot(B, B));
      if (len > 0.) { len = inversesqrt(len) * (gl_FrontFacing ? -1. : 1.); normal = normalize(normal + (T * slope.x + B * slope.y) * len); }`)
    .replace('#include <aomap_fragment>', 'float shade = vPlace.x * mix(1., min(1., .35 + skin.r * 1.4), .7); reflectedLight.indirectDiffuse *= shade; reflectedLight.indirectSpecular *= shade; reflectedLight.directDiffuse *= mix(1., shade, .35) * (1. - vPlace.z);');
}
