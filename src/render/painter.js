// Pictures that a shader paints once. Making a painter hands its shaders to the driver, which translates them side by side while we go on;
// calling it later paints. A shader that is made and used in one go keeps everybody waiting.
import * as THREE from 'three';

const sheet = new THREE.PlaneGeometry(2, 2); const still = new THREE.Camera();
const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export const paint = (fragmentShader, uniforms = {}) => new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader: VERTEX, depthTest: false, depthWrite: false, toneMapped: false });

// jobs: [material, render target, layer]. Returns the function that paints them all, once.
export function painter(renderer, jobs) {
  const all = new THREE.Scene(); for (const [m] of jobs) { const o = new THREE.Mesh(sheet, m); o.frustumCulled = false; all.add(o); }
  const on = (target, layer, work) => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(target, layer); work(); renderer.setRenderTarget(was); };
  on(jobs[0][1], 0, () => renderer.compile(all, still));
  return () => jobs.forEach(([m, target, layer = 0], k) => {
    target.texture.mipmapsAutoUpdate = !jobs.slice(k + 1).some((j) => j[1] === target); on(target, layer, () => renderer.render(all.children[k], still)); m.dispose();
  });
}
