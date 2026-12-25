// The eye of HavenBrein: a screen of lamps on the north and the south side of the tower. It looks at whoever looks at it, and it hardly ever blinks.
import * as THREE from 'three';
import { Craft, mix } from './craft.js';
import { cloth, coat } from './stonework.js';

const { PI, max } = Math; const W = 7.1; const H = 3.75; const X = 83; const Z = 122; // the upper half of the tower stands a little to the east of its foot
const lidAt = (x) => { const R = (W * W + H * H) / (2 * H); return Math.sqrt(max(0, R * R - x * x)) - R + H; }; const DARK = coat(0x23292c, 0.1, 0.45); const STEEL = cloth(0x7d868a, 'PLAIN', 0.45, 0.6);

const GAZE = { head: 'varying vec2 vGaze;', body: 'vec3 way = transpose(mat3(modelMatrix)) * (cameraPosition - modelMatrix[3].xyz); vGaze = way.xy / length(way) * vec2(3.3, 1.5);' };
const PICTURE = `{
  const float PITCH = .165; vec2 g = vRun / PITCH; float blur = smoothstep(.45, 1.2, max(fwidth(g.x), fwidth(g.y))); vec2 p = mix((floor(g) + .5) * PITCH, vRun, blur);
  // Every seven seconds or so the lids come down, now and then twice.
  float beat = uTime / 7., turn = fract(beat), shut = smoothstep(.0, .012, turn) * smoothstep(.045, .02, turn), twice = step(.7, h12(vec2(floor(beat), 3.))); shut = max(shut, twice * smoothstep(.05, .062, turn) * smoothstep(.095, .07, turn));
  float R = ${((W * W + H * H) / (2 * H)).toFixed(3)}, lid = (sqrt(max(R * R - p.x * p.x, 0.)) - R + ${H.toFixed(2)}) * (1. - .97 * shut), rim = lid - abs(p.y); vec2 q = p - vGaze * (1. - shut); float r = length(q), a = atan(q.y, q.x);
  float fibre = vnoise(vec2(a * 9., r * .9)) * .6 + vnoise(vec2(a * 23., r * 2.2 + 7.)) * .4, pulse = .5 + .5 * sin(uTime * .9), pupil = .82 + .1 * pulse;
  vec3 e = vec3(.012, .06, .085) * (.7 + .3 * sin(p.y * 9. - uTime * 2.)); vec2 cell = floor(p / vec2(.66, .33)); e += vec3(.02, .3, .38) * step(.86, h12(cell + floor(uTime * .7 + h12(cell) * 9.))) * smoothstep(2.4, 3.4, r);
  vec3 iris = mix(vec3(1., .1, .015), vec3(1., .55, .08), fibre * smoothstep(2.35, .9, r) + .12) * (.35 + 1.1 * fibre) * smoothstep(pupil, pupil + .22, r); iris = mix(iris, vec3(.25, .02, .01), smoothstep(2., 2.3, r)); e = mix(e, iris, smoothstep(2.42, 2.3, r)); e = mix(e, vec3(.9, .95, 1.), smoothstep(.3, .2, length(q - vec2(-.75, .8))));
  e *= smoothstep(0., .25, rim); e += vec3(.12, .75, 1.) * smoothstep(.0, .06, rim) * smoothstep(.5, .3, rim); if (rim < 0.) e = vec3(0.);
  float lamp = mix(smoothstep(.44, .3, length(fract(g) - .5)) * 1.7, .72, blur); diffuseColor.rgb = mix(vec3(.012), vec3(.03), lamp); gN = vec3(0., 0., 1.); gRough = .5; gGlow = e * lamp * mix(.6, 3.4, uNight); }`;

export function brein(yard, l) {
  const y = l.y - 8;
  for (const s of [-1, 1]) {
    const f = yard.pile(X, Z, { cell: 400, key: 'eye' }).at(X, y, Z + s * 11.2, s > 0 ? 0 : PI); const edge = Array.from({ length: 25 }, (_, i) => mix(-W, W, i / 24));
    const ring = [...edge.map((x) => [x, -lidAt(x), 0]), ...edge.slice(1, -1).reverse().map((x) => [x, lidAt(x), 0])];
    f.tube(ring, 0.17, DARK, 8, true); f.plate(ring.map((p) => [p[0], p[1]]), -0.22, -0.12, DARK, { back: true, front: false, soft: true });
    for (const x of [-5.6, -3.4, -1.1, 1.1, 3.4, 5.6]) for (const k of [-1, 1]) {
      const h = lidAt(x) - 0.1; f.pipe([x, k * h, -0.1], [x, k * h, -1.25], 0.07, STEEL, 6); f.pipe([x, k * h, -0.1], [x, k * h - k * 1.05, -1.25], 0.045, STEEL, 5);
    }
    f.box(-4.2, -H - 0.62, -1.2, 4.2, -H - 0.55, 0.1, STEEL, ''); f.railing([[-4.2, -H - 0.55, 0.05], [4.2, -H - 0.55, 0.05]], 1.05, DARK, { every: 1.4 });
    for (const x of [-4, 0, 4]) f.beam([x, -H - 0.6, 0], [x, -H - 1.5, -1.2], 0.08, 0.1, DARK);
  }
  yard.then((f) => {
    const screen = f.make({}, { key: 'eye', vertexHead: GAZE.head, vertex: GAZE.body, head: GAZE.head, look: PICTURE }); const edge = Array.from({ length: 33 }, (_, i) => mix(-W, W, i / 32));
    const g = new Craft(); g.plate([...edge.map((x) => [x, -lidAt(x)]), ...edge.slice(1, -1).reverse().map((x) => [x, lidAt(x)])], 0, 0, DARK, { sides: false }); const shape = g.heap.geometry();
    return [-1, 1].map((s) => { const o = new THREE.Mesh(shape, screen); o.position.set(X, y, Z + s * 11.2); o.rotation.y = s > 0 ? 0 : PI; o.onBeforeRender = f.develop; return o; });
  });
}
