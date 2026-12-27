// The dark that gathers on the ground where somebody stands or lies. The shadow map is far too coarse for it.
import * as THREE from 'three';
import { CHEST, FOOT, HEAD, HIPS, LEGS, rest, SHIN } from './bones.js';
import { OVER } from './materials.js';
import { ROW } from './skin.js';

const at = (bone, [x, y, z]) => `place(${bone}, vec3(${x.toFixed(4)}, ${y.toFixed(4)}, ${z.toFixed(4)}))`; const beside = ([x, y, z], dx, dy, dz) => [x + dx, y + dy, z + dz];
// What stands in the way of the light: both feet and shins as rounded bars, then hips, chest and head as balls, each with its radius.
const BARS = []; for (const m of [1, -1]) { const f = FOOT + (m < 0 ? LEGS : 0); const s = SHIN + (m < 0 ? LEGS : 0); BARS.push([at(f, [m * 0.093, 0.035, -0.06]), at(f, [m * 0.098, 0.03, 0.125]), 0.052], [at(f, [m * 0.093, 0.1, -0.02]), at(s, [m * 0.093, 0.45, 0]), 0.06]); }
const BALLS = [[HIPS, beside(rest(HIPS), 0, -0.02, 0), 0.17], [CHEST, beside(rest(CHEST), 0, 0.08, 0), 0.18], [HEAD, beside(rest(HEAD), 0, 0.1, 0), 0.11]]; const N = BARS.length; const M = BALLS.length;

// Notes in somebody's row at which height the ground is: gx and gz are how much it goes up per metre to the east and to the south.
export function slope(data, at, p, a) { const o = at + ROW.paint + 3; data[o] = a.gx; data[o + 4] = a.gz; data[o + 8] = -a.gx * p.x - a.gz * p.z; }
export class Shade {
  constructor(scene, rows, room) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aRow', this.list = new THREE.InstancedBufferAttribute(new Float32Array(room), 1)); this.list.setUsage(THREE.DynamicDrawUsage); this.g = g;
    const material = new THREE.ShaderMaterial({
      ...OVER, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uPeople: { value: rows.map } },
      vertexShader: /* glsl */`
        attribute float aRow; uniform highp sampler2D uPeople; varying vec3 vSpot; flat varying vec4 vFrom[${N}]; flat varying vec3 vAlong[${N}]; flat varying vec4 vBall[${M}];
        vec4 look(int i) { return texelFetch(uPeople, ivec2(i, int(aRow + .5)), 0); }
        vec3 place(int b, vec3 p) { vec4 q = vec4(p, 1.); return vec3(dot(look(b * 3), q), dot(look(b * 3 + 1), q), dot(look(b * 3 + 2), q)); }
        void main() {
          ${BARS.map(([a, b, r], i) => `vFrom[${i}] = vec4(${a}, ${r}); vAlong[${i}] = ${b} - vFrom[${i}].xyz;`).join('\n')}
          ${BALLS.map(([b, p, r], i) => `vBall[${i}] = vec4(${at(b, p)}, ${r});`).join('\n')}
          vec3 low = min(min(vBall[0].xyz, vBall[2].xyz), min(vFrom[0].xyz, vFrom[2].xyz)), high = max(max(vBall[0].xyz, vBall[2].xyz), max(vFrom[0].xyz, vFrom[2].xyz)); // hips, head and feet
          vSpot.xz = mix(low.xz, high.xz, .5) + position.xz * ((high.xz - low.xz) * .5 + .5); vSpot.y = look(${ROW.state / 4 + 4}).w + look(${ROW.paint / 4}).w * vSpot.x + look(${ROW.paint / 4 + 1}).w * vSpot.z + look(${ROW.paint / 4 + 2}).w + .012; gl_Position = projectionMatrix * viewMatrix * vec4(vSpot, 1.);
        }`,
      // Of a ball with radius r at a distance d, the ground sees r^2 / d^2, less when it stands low on the horizon.
      fragmentShader: /* glsl */`
        varying vec3 vSpot; flat varying vec4 vFrom[${N}]; flat varying vec3 vAlong[${N}]; flat varying vec4 vBall[${M}];
        float dark(vec3 to, float r) { float h = max(to.y, r * .6), d = dot(to.xz, to.xz) + h * h; return min(.92, r * r * h / (d * sqrt(d))); }
        void main() {
          float light = 1.;
          ${BARS.map((b, i) => `{ vec3 a = vFrom[${i}].xyz - vSpot; light *= 1. - dark(a + vAlong[${i}] * clamp(-dot(a, vAlong[${i}]) / dot(vAlong[${i}], vAlong[${i}]), 0., 1.), vFrom[${i}].w)${i % 2 ? ' * .6' : ''}; }`).join('\n')}
          ${BALLS.map((b, i) => `light *= 1. - dark(vBall[${i}].xyz - vSpot, vBall[${i}].w);`).join(' ')}
          gl_FragColor = vec4(.004, .006, .01, .92 * smoothstep(.012, .72, 1. - light));
        }`,
    });
    const m = this.mesh = new THREE.Mesh(g, material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.layers.set(1); scene.add(m); this.n = 0;
  }
  begin() { this.n = 0; }
  add(row) { const a = this.list; if (a.array[this.n] !== row) { a.array[this.n] = row; a.needsUpdate = true; } this.n++; }
  end() { this.g.instanceCount = this.n; }
}
