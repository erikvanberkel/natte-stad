// The soft dark in corners, under things and where they touch: what stands close keeps out light that comes from all round. It is worked out anew for every
// picture, from how far away everything in it is and at half its size, so whatever moves takes part. Which light it dims is noted in the picture itself, see light.js.
import * as THREE from 'three';

const REACH = 3; // metres
const FAR = [45, 95]; // metres from the camera between which it fades out
const WIDEST = 0.2; // of the height of the picture: how far around a spot it looks at most
const f = (n) => n.toFixed(4);

// In a corner light goes to and fro between the surfaces, the more so the lighter their paint, and takes on its colour. This is what is left of the light when only `v` of it comes straight in
// (after Jimenez and others, "Practical realtime strategies for accurate indirect occlusion"). How light the paint is cannot be seen in the finished picture, so its brightest colour counts for this much.
export const BOUNCE = 0.6; export const bounce = (v, paint) => Math.max(v, ((v * (2.0404 * paint - 0.3324) + (0.6417 - 4.7951 * paint)) * v + 2.7552 * paint + 0.6903) * v);

// Every pixel looks in directions of its own, sixteen kinds in all, and the blur afterwards takes the pattern away again.
export const TURN = 'float(((p.x + p.y & 3) << 2) + (p.x & 3)) / 16.'; export const turn = (x, y) => ((((x + y) & 3) << 2) + (x & 3)) / 16;
export const BLUR = [1, 2, 2, 2, 1].map((w) => w / 8);
// Directions of the taps, each a golden angle further, so that any number of them spreads out evenly.
export const RING = (n) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2.39996323), Math.sin(i * 2.39996323)]);

const FLAT = 'uniform highp sampler2D depth; uniform vec2 range; void main() { float d = texelFetch(depth, min(ivec2(gl_FragCoord.xy) * STEP, textureSize(depth, 0) - 1), 0).r; gl_FragColor = vec4(range.x * range.y / (range.y - d * (range.y - range.x)), 0., 0., 1.); }';
const COARSE = 'uniform highp sampler2D map; void main() { gl_FragColor = texelFetch(map, min(ivec2(gl_FragCoord.xy) * 4 + 1, textureSize(map, 0) - 1), 0); }';
// map: metres straight ahead, coarse: the same at a quarter of the size, for taps further away. lens: how wide and high the picture is at one metre, from its middle.
// A tap counts for how high it stands above the surface here, and for less the further away it is.
export const LOOK = (n) => /* glsl */`
  uniform highp sampler2D map, coarse; uniform vec2 px, lens; const vec2 ring[${n}] = vec2[](${RING(n).map(([x, y]) => `vec2(${f(x)}, ${f(y)})`).join(', ')});
  vec3 spot(vec2 q, float z) { return vec3((q * 2. - 1.) * lens, -1.) * z; }
  float z(ivec2 q) { return texelFetch(map, clamp(q, ivec2(0), textureSize(map, 0) - 1), 0).r; }
  void main() {
    ivec2 p = ivec2(gl_FragCoord.xy); float here = z(p), light = 1.;
    if (here < ${f(FAR[1])}) {
      // Which way the surface faces: from the neighbours that lie on it, which are the ones that differ least.
      float l = z(p - ivec2(1, 0)), r = z(p + ivec2(1, 0)), b = z(p - ivec2(0, 1)), t = z(p + ivec2(0, 1)); vec3 at = spot(u, here);
      vec3 across = abs(r - here) < abs(here - l) ? spot(u + vec2(px.x, 0.), r) - at : at - spot(u - vec2(px.x, 0.), l), up = abs(t - here) < abs(here - b) ? spot(u + vec2(0., px.y), t) - at : at - spot(u - vec2(0., px.y), b), n = normalize(cross(across, up));
      float a = ${TURN} * 6.2832, first = (float(p.y - p.x & 3) + .5) / 4., wide = min(${f(REACH)} / (2. * lens.y * here), ${f(WIDEST)}) / px.y, sum = 0., many = 0.; mat2 turned = mat2(cos(a), sin(a), -sin(a), cos(a));
      for (int i = 0; i < ${n}; i++) {
        float k = (float(i) + first) / ${f(n)}, out_ = max(k * k * wide, 1.); vec2 q = u + turned * ring[i] * out_ * px; if (q != clamp(q, 0., 1.)) continue; many += 1.;
        vec3 to = spot(q, out_ > 14. ? texelFetch(coarse, min(ivec2(q / px) / 4, textureSize(coarse, 0) - 1), 0).r : textureLod(map, q, 0.).r) - at; float d2 = dot(to, to), near = max(1. - d2 / ${f(REACH * REACH)}, 0.);
        sum += max(dot(to, n) * inversesqrt(d2 + 1e-4) - .06 - here * .001, 0.) * near;
      }
      light = mix(pow(clamp(1. - sum / max(many, 1.) * 2.6, 0., 1.), 1.6), 1., smoothstep(${f(FAR[0])}, ${f(FAR[1])}, here));
    }
    gl_FragColor = vec4(light, here, 0., 1.);
  }`;
// Along a flat surface one divided by the distance changes evenly, so what lies on the same surface can be told from what lies in front of it or behind it.
const SOFT = /* glsl */`
  uniform sampler2D map; uniform ivec2 along; vec2 at(int i) { vec2 c = texelFetch(map, clamp(ivec2(gl_FragCoord.xy) + along * i, ivec2(0), textureSize(map, 0) - 1), 0).rg; return vec2(c.r, 1. / c.g); }
  void main() {
    vec2 c = at(0), l = at(-1), r = at(1); float up = r.y - c.y, down = c.y - l.y, lean = abs(up) < abs(down) ? up : down, sum = 0., all = 0.; const float blur[${BLUR.length}] = float[](${BLUR.map(f).join(', ')});
    for (int i = -${(BLUR.length - 1) / 2}; i <= ${(BLUR.length - 1) / 2}; i++) { vec2 k = i == 0 ? c : i == -1 ? l : i == 1 ? r : at(i); float w = blur[i + ${(BLUR.length - 1) / 2}] * max(1. - abs(k.y - c.y - lean * float(i)) / (c.y * .03), i == 0 ? 1. : 0.); sum += k.x * w; all += w; }
    gl_FragColor = vec4(sum / all, 1. / c.y, 0., 1.);
  }`;

// For the last pass: how much light from all round reaches this pixel. Of the four spots around it, those count that are as far away as the pixel itself.
export const REACHED = /* glsl */`
  uniform highp sampler2D depth; uniform sampler2D dark; uniform vec2 range;
  vec3 bounced(float v, vec3 c) { vec3 paint = c / max(max(c.r, c.g), max(c.b, 1e-4)) * ${f(BOUNCE)}; return max(vec3(v), ((v * (2.0404 * paint - .3324) + (.6417 - 4.7951 * paint)) * v + 2.7552 * paint + .6903) * v); }
  float reached() {
    float z = range.x * range.y / (range.y - texelFetch(depth, ivec2(u * vec2(textureSize(depth, 0))), 0).r * (range.y - range.x)); vec2 size = vec2(textureSize(dark, 0)), g = u * size - .5, k = fract(g); ivec2 p = ivec2(floor(g)), last = ivec2(size) - 1; float sum = 0., all = 0.;
    for (int i = 0; i < 4; i++) { ivec2 o = ivec2(i & 1, i >> 1); vec2 c = texelFetch(dark, clamp(p + o, ivec2(0), last), 0).rg, m = mix(1. - k, k, vec2(o)); float w = (m.x * m.y + .01) / (.005 + abs(c.g - z) / z); sum += c.r * w; all += w; }
    return sum / all;
  }`;

export class Corners {
  // pass: makes a pass over the whole picture, see post.js. taps: how many times every pixel looks around.
  constructor(pass, taps) {
    const target = (format, type) => new THREE.WebGLRenderTarget(8, 8, { format, type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
    this.flat = target(THREE.RedFormat, THREE.FloatType); this.coarse = target(THREE.RedFormat, THREE.FloatType); this.dark = [0, 1].map(() => target(THREE.RGFormat, THREE.HalfFloatType)); this.texture = this.dark[0].texture;
    this.range = { value: new THREE.Vector2(0.1, 1000) }; const from = () => ({ map: { value: null }, px: { value: new THREE.Vector2() } });
    this.first = pass(FLAT.replace('STEP', '2'), { depth: { value: null }, range: this.range }); this.second = pass(COARSE, from());
    this.look = pass(LOOK(taps), { ...from(), coarse: { value: this.coarse.texture }, lens: { value: new THREE.Vector2() } }); this.soft = pass(SOFT, { ...from(), along: { value: new THREE.Vector2() } });
  }
  size(w, h) { const a = Math.max(1, Math.ceil(w / 2)); const b = Math.max(1, Math.ceil(h / 2)); for (const t of [this.flat, ...this.dark]) t.setSize(a, b); this.coarse.setSize(Math.max(1, Math.ceil(a / 4)), Math.max(1, Math.ceil(b / 4))); }
  // draw: does one pass, from one picture to another.
  update(depth, camera, draw) {
    const e = camera.projectionMatrix.elements; this.range.value.set(camera.near, camera.far); this.look.uniforms.lens.value.set(1 / e[0], 1 / e[5]); this.first.uniforms.depth.value = depth;
    draw(this.first, null, this.flat); draw(this.second, this.flat, this.coarse); draw(this.look, this.flat, this.dark[0]);
    for (const step of [1, 2]) { this.soft.uniforms.along.value.set(step, 0); draw(this.soft, this.dark[0], this.dark[1]); this.soft.uniforms.along.value.set(0, step); draw(this.soft, this.dark[1], this.dark[0]); } // twice: along a narrow frame there is little to blur with
  }
}
