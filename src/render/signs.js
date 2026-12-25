// Lettering on shops and landmarks.
import * as THREE from 'three';
import { U } from './materials.js';

export function signs(city) {
  const texts = [...new Set(city.signs.map((s) => s.text))];
  const cols = 2; const W = 1024; const H = 112;
  const rows = Math.ceil(texts.length / cols);
  const c = document.createElement('canvas');
  c.width = W * cols; c.height = H * rows;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
  texts.forEach((t, k) => {
    const cx = (k % cols) * W; const cy = Math.floor(k / cols) * H;
    x.font = '700 84px "Bahnschrift", "DIN Condensed", "Arial Narrow", Arial, sans-serif';
    const w = x.measureText(t).width;
    x.save(); x.translate(cx + W / 2, cy + H / 2 + 4); if (w > W - 60) x.scale((W - 60) / w, 1); x.fillText(t, 0, 0); x.restore();
    texts[k] = { t, w: Math.min(w, W - 60) + 60 };
  });
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 8; tex.colorSpace = THREE.SRGBColorSpace;
  const P = []; const UV = []; const C = []; const col = new THREE.Color();
  for (const s of city.signs) {
    const k = texts.findIndex((q) => q.t === s.text); const info = texts[k];
    const h = s.h; const w = Math.min(s.w, (h * info.w) / H * 1.02);
    const cx = Math.cos(s.yaw); const sx = -Math.sin(s.yaw); // right along the facade
    const a = [s.x - cx * w / 2, s.z - sx * w / 2]; const b = [s.x + cx * w / 2, s.z + sx * w / 2];
    const y0 = s.y - h / 2; const y1 = s.y + h / 2;
    const u0 = ((k % cols) * W + (W - info.w) / 2) / c.width; const u1 = u0 + info.w / c.width;
    const v1 = 1 - (Math.floor(k / cols) * H) / c.height; const v0 = v1 - H / c.height;
    const nx = Math.sin(s.yaw) * 0.12; const nz = Math.cos(s.yaw) * 0.12;
    const q = [[a[0] + nx, y0, a[1] + nz, u0, v0], [b[0] + nx, y0, b[1] + nz, u1, v0], [b[0] + nx, y1, b[1] + nz, u1, v1], [a[0] + nx, y1, a[1] + nz, u0, v1]];
    col.setHex(s.color);
    for (const i of [0, 1, 2, 0, 2, 3]) { P.push(q[i][0], q[i][1], q[i][2]); UV.push(q[i][3], q[i][4]); C.push(col.r, col.g, col.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uNight = U.night;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;')
      .replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight * mix(.95, 2.1, uNight) + vec3(.012, .014, .016);\n#include <opaque_fragment>');
  };
  return new THREE.Mesh(g, m);
}
