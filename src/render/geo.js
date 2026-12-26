// Plain boxes with a colour and a finish, for the few things that need no more than that.
import * as THREE from 'three';

const col = new THREE.Color();

class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; }
  tri(a, b, c, { color, rough = 0.85, metal = 0 }) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; col.setHex(color);
    for (const q of [a, b, c]) { this.p.push(...q); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(col.r, col.g, col.b); this.m.push(rough, metal); }
  }
  // Box resting on y, centred on x and z, open below.
  box(x, y, z, w, h, d, o, yaw = 0) {
    const s = Math.sin(yaw); const c = Math.cos(yaw); const P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c]; const X = w / 2; const Z = d / 2;
    const quad = (a, b, e, f) => { this.tri(a, b, e, o); this.tri(a, e, f, o); }; const side = (a, b) => quad(P(a[0], 0, a[1]), P(b[0], 0, b[1]), P(b[0], h, b[1]), P(a[0], h, a[1]));
    side([-X, Z], [X, Z]); side([X, -Z], [-X, -Z]); side([X, Z], [X, -Z]); side([-X, -Z], [-X, Z]); quad(P(-X, h, Z), P(X, h, Z), P(X, h, -Z), P(-X, h, -Z));
  }
  build() {
    const g = new THREE.BufferGeometry(); for (const [name, list, n] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['finish', this.m, 2]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
    g.computeBoundingSphere(); return g;
  }
}

// Splits static geometry into squares so the camera only draws what it can see.
export class Chunks {
  constructor(size = 150) { this.size = size; this.map = new Map(); }
  at(x, z) {
    const k = `${Math.floor(x / this.size)},${Math.floor(z / this.size)}`;
    if (!this.map.has(k)) this.map.set(k, new Geo());
    return this.map.get(k);
  }
  meshes(material) { return [...this.map.values()].map((g) => new THREE.Mesh(g.build(), material)); }
}
