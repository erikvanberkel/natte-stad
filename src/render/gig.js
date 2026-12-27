// What stands on the pavement at a show: Barend's loudspeaker, and Kees, who has no legs but does have a stand on wheels.
import * as THREE from 'three';
import { box, merged, rod, round } from './markers.js';
import { POOL } from './shine.js';

const TAU = Math.PI * 2; const BLACK = 0x17181a; const STEEL = 0x8b9296; const TAPE = 0x5c2f52; const MOUTHS = 4; // from shut to wide open
const facing = (g) => g.rotateX(Math.PI / 2); // a round thing that lies down now looks ahead

// On a tripod, and mended with tape the colour of his suit.
function speaker() {
  const legs = [0, 1, 2].map((k) => { const a = (k / 3) * TAU + Math.PI; const [x, z] = [Math.sin(a), Math.cos(a)]; return [[rod((t) => [x * (0.03 + 0.42 * t), 0.62 - 0.605 * t, z * (0.03 + 0.42 * t)], () => 0.013, 1, 7, [z, 0, -x]), BLACK], [round(0.022, 0.026, 0.03, x * 0.45, 0.015, z * 0.45, 8), 0x2c2e30]]; }).flat();
  const cone = (r, y) => [[facing(new THREE.TorusGeometry(r, 0.014, 8, 28).rotateX(Math.PI / 2)).translate(0, y, 0.176), STEEL], [facing(new THREE.CylinderGeometry(r, r * 0.3, 0.07, 28, 1, true).scale(-1, 1, 1)).translate(0, y, 0.142), 0x2a2c2e], [new THREE.SphereGeometry(r * 0.32, 14, 8).scale(1, 1, 0.5).translate(0, y, 0.112), 0x3c3f42]];
  return merged([...legs, [round(0.02, 0.02, 0.75, 0, 0.88, 0, 10), STEEL], [round(0.036, 0.036, 0.08, 0, 0.62, 0, 10), BLACK], [round(0.036, 0.036, 0.06, 0, 1.13, 0, 10), BLACK],
    // The box is open in front, where the cones sit.
    [box(0.44, 0.7, 0.02, 0, 1.5, -0.17), BLACK], [box(0.02, 0.7, 0.36, -0.21, 1.5, 0), BLACK], [box(0.02, 0.7, 0.36, 0.21, 1.5, 0), BLACK], [box(0.44, 0.02, 0.36, 0, 1.16, 0), BLACK], [box(0.44, 0.02, 0.36, 0, 1.84, 0), BLACK], [box(0.4, 0.66, 0.02, 0, 1.5, 0.095), 0x0f1011],
    ...cone(0.15, 1.36), ...cone(0.075, 1.68), [box(0.446, 0.05, 0.366, 0, 1.76, 0), TAPE], [box(0.05, 0.3, 0.366, 0.198, 1.33, 0), TAPE], [box(0.07, 0.022, 0.004, -0.14, 1.79, 0.184), 0xd8a93a]]);
}
// A screen as tall as a person, its loudspeaker underneath, on a foot with four wheels.
function stand() {
  const wheels = [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([x, z]) => [round(0.045, 0.045, 0.03, 0, 0, 0, 14).rotateZ(Math.PI / 2).translate(x * 0.33, 0.045, z * 0.24), 0x202224]);
  return merged([...wheels, [box(0.76, 0.05, 0.58, 0, 0.115, 0), 0xdfe4e4], [box(0.16, 0.5, 0.09, 0, 0.36, -0.06), 0xc9d0d1], [box(0.78, 0.17, 0.12, 0, 0.62, 0), 0x22282b], ...Array.from({ length: 9 }, (_, k) => [box(0.052, 0.1, 0.006, -0.3 + k * 0.075, 0.62, 0.062), 0x0c0e0f]),
    [box(0.82, 1.34, 0.055, 0, 1.4, 0), 0xe6eaea], [box(0.76, 1.28, 0.006, 0, 1.4, 0.029), 0x07090a], [round(0.012, 0.012, 0.012, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(0, 2.055, 0.03), 0x111111]]);
}
// His face, once for every width of the mouth: two eyes and a smile that has been tested.
function faces() {
  const W = 256; const H = 448; const c = document.createElement('canvas'); c.width = W * MOUTHS; c.height = H; const x = c.getContext('2d');
  for (let k = 0; k < MOUTHS; k++) {
    const m = k * W + W / 2; x.fillStyle = '#0c5f6a'; x.fillRect(k * W, 0, W, H); x.fillStyle = '#eafcff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(m + s * 46, 158, 15, 25, 0, 0, TAU); x.fill(); }
    x.strokeStyle = '#eafcff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); if (k) { x.ellipse(m, 232, 48, 9 + k * 11, 0, 0, Math.PI); x.closePath(); x.fill(); } else x.arc(m, 188, 62, Math.PI * 0.22, Math.PI * 0.78); x.stroke();
    x.textAlign = 'center'; x.font = 'bold 34px sans-serif'; x.fillText('KEES', m, 372); x.font = '17px sans-serif'; x.fillText('98.4% funny', m, 402);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 1 / MOUTHS; return t;
}

export class Gig {
  constructor(scene, shine) {
    this.shine = shine; const painted = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }); const thing = (g) => { const m = new THREE.Mesh(g, painted); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; };
    this.speaker = thing(speaker()); this.kees = thing(stand()); this.face = faces();
    this.kees.add(new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.24).translate(0, 1.4, 0.034), new THREE.MeshStandardMaterial({ color: 0x101010, roughness: 0.25, emissive: 0xffffff, emissiveMap: this.face, emissiveIntensity: 1.1 })));
  }
  // mouth: how far his is open, 0 to 1.
  update(game, time, mouth) {
    const put = (o, at) => { o.visible = !!at; if (at) { o.position.set(at.x, at.y, at.z); o.rotation.y = at.yaw; } }; const { kees } = game; put(this.speaker, game.show?.speaker); put(this.kees, kees); if (!kees) return;
    this.face.offset.x = Math.min(MOUTHS - 1, Math.round(mouth * (MOUTHS - 1) * 1.3)) / MOUTHS; this.shine.add(POOL, kees.x + Math.sin(kees.yaw) * 0.9, kees.z + Math.cos(kees.yaw) * 0.9, 0, 1, 4, 0, kees.y, 0.1, 0.42, 0.46);
  }
}
