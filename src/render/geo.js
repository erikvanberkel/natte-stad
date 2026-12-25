// Collects flat-shaded triangles with per-vertex colour, window layout and surface finish.
import * as THREE from 'three';

const col = new THREE.Color();
const v = new THREE.Vector3();
const NOWIN = [0, 0, 0, 0];

export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.f = []; this.m = []; this.mat = null; }
  // o: {color, fac:[bay, floor, winW, winH], seed, glow, rough, metal}
  tri(a, b, c, o, ua = [0, 0], ub = [0, 0], uc = [0, 0], normal = null) {
    let pts = [a, b, c];
    if (this.mat) pts = pts.map((q) => { v.set(q[0], q[1], q[2]).applyMatrix4(this.mat); return [v.x, v.y, v.z]; });
    const [A, B, C] = pts;
    const ux = B[0] - A[0]; const uy = B[1] - A[1]; const uz = B[2] - A[2];
    const wx = C[0] - A[0]; const wy = C[1] - A[1]; const wz = C[2] - A[2];
    let nx = uy * wz - uz * wy; let ny = uz * wx - ux * wz; let nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    col.setHex(o.color ?? 0xffffff);
    const k = o.shade ?? 1;
    const fac = o.fac ?? NOWIN;
    const uv = [ua, ub, uc];
    for (let i = 0; i < 3; i++) {
      this.p.push(pts[i][0], pts[i][1], pts[i][2]);
      if (normal) this.n.push(...normal[i]); else this.n.push(nx, ny, nz);
      this.c.push(col.r * k, col.g * k, col.b * k);
      this.u.push(uv[i][0], uv[i][1]);
      this.f.push(fac[0], fac[1], fac[2], fac[3]);
      this.m.push(o.seed ?? 0, o.glow ?? 0, o.rough ?? 0.85, o.metal ?? 0);
    }
  }
  quad(a, b, c, d, o, uv) {
    const [ua, ub, uc, ud] = uv ?? [[0, 0], [1, 0], [1, 1], [0, 1]];
    this.tri(a, b, c, o, ua, ub, uc);
    this.tri(a, c, d, o, ua, uc, ud);
  }
  // Box resting on y, centred on x and z. o.top sets the roof colour.
  box(x, y, z, w, h, d, o = {}, yaw = 0) {
    const s = Math.sin(yaw); const c = Math.cos(yaw);
    const P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c];
    const X = w / 2; const Z = d / 2;
    const v0 = o.v0 ?? 0;
    const side = (a, b, len) => this.quad([...P(a[0], 0, a[1])], [...P(b[0], 0, b[1])], [...P(b[0], h, b[1])], [...P(a[0], h, a[1])], o, [[0, v0], [len, v0], [len, v0 + h], [0, v0 + h]]);
    side([-X, Z], [X, Z], w); side([X, -Z], [-X, -Z], w);
    side([X, Z], [X, -Z], d); side([-X, -Z], [-X, Z], d);
    const t = { ...o, fac: undefined, color: o.top ?? o.color };
    this.quad(P(-X, h, Z), P(X, h, Z), P(X, h, -Z), P(-X, h, -Z), t);
    if (o.under) this.quad(P(-X, 0, -Z), P(X, 0, -Z), P(X, 0, Z), P(-X, 0, Z), t);
  }
  cyl(x, y, z, r0, r1, h, seg, o = {}, smooth = true) {
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI * 2; const b = ((k + 1) / seg) * Math.PI * 2;
      const A = [Math.sin(a), Math.cos(a)]; const B = [Math.sin(b), Math.cos(b)];
      const p0 = [x + A[0] * r0, y, z + A[1] * r0]; const p1 = [x + B[0] * r0, y, z + B[1] * r0];
      const p2 = [x + B[0] * r1, y + h, z + B[1] * r1]; const p3 = [x + A[0] * r1, y + h, z + A[1] * r1];
      const L = (r0 * Math.PI * 2) / seg;
      const uv = [[k * L, 0], [(k + 1) * L, 0], [(k + 1) * L, h], [k * L, h]];
      if (smooth && !this.mat) {
        const na = [A[0], 0, A[1]]; const nb = [B[0], 0, B[1]];
        this.tri(p0, p1, p2, o, uv[0], uv[1], uv[2], [na, nb, nb]);
        this.tri(p0, p2, p3, o, uv[0], uv[2], uv[3], [na, nb, na]);
      } else this.quad(p0, p1, p2, p3, o, uv);
      const t = { ...o, fac: undefined, color: o.top ?? o.color };
      if (r1 > 0.01) this.tri([x, y + h, z], p3, p2, t);
      if (o.under && r0 > 0.01) this.tri([x, y, z], p1, p0, t);
    }
  }
  // Square beam between two points.
  beam(a, b, t, o = {}, t2 = t) {
    const A = new THREE.Vector3(...a); const B = new THREE.Vector3(...b);
    const d = B.clone().sub(A).normalize();
    const up = Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const s = new THREE.Vector3().crossVectors(d, up).normalize().multiplyScalar(t / 2);
    const u = new THREE.Vector3().crossVectors(s, d).normalize().multiplyScalar(t2 / 2);
    const q = (o2, i, j) => [o2.x + s.x * i + u.x * j, o2.y + s.y * i + u.y * j, o2.z + s.z * i + u.z * j];
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let k = 0; k < 4; k++) {
      const [i, j] = ring[k]; const [m, n] = ring[(k + 1) % 4];
      this.quad(q(A, m, n), q(A, i, j), q(B, i, j), q(B, m, n), o);
    }
    this.quad(q(A, -1, -1), q(A, 1, -1), q(A, 1, 1), q(A, -1, 1), o);
    this.quad(q(B, -1, 1), q(B, 1, 1), q(B, 1, -1), q(B, -1, -1), o);
  }
  // Pitched roof over a w x d footprint, ridge along 'x' or 'z'.
  gable(x, y, z, w, d, h, ridge, o = {}, wall = o) {
    const X = w / 2 + (ridge === 'x' ? 0 : 0.35); const Z = d / 2 + (ridge === 'x' ? 0.35 : 0);
    if (ridge === 'x') {
      const a = [x - X, y + h, z]; const b = [x + X, y + h, z];
      this.quad([x - X, y, z + Z], [x + X, y, z + Z], b, a, o);
      this.quad([x + X, y, z - Z], [x - X, y, z - Z], a, b, o);
      this.tri([x + X, y, z + Z], [x + X, y, z - Z], b, wall);
      this.tri([x - X, y, z - Z], [x - X, y, z + Z], a, wall);
    } else {
      const a = [x, y + h, z - Z]; const b = [x, y + h, z + Z];
      this.quad([x + X, y, z + Z], [x + X, y, z - Z], a, b, o);
      this.quad([x - X, y, z - Z], [x - X, y, z + Z], b, a, o);
      this.tri([x - X, y, z + Z], [x + X, y, z + Z], b, wall);
      this.tri([x + X, y, z - Z], [x - X, y, z - Z], a, wall);
    }
  }
  ball(x, y, z, r, o = {}, sy = 1, detail = 1) {
    const g = new THREE.IcosahedronGeometry(r, detail);
    const P = g.attributes.position;
    for (let i = 0; i < P.count; i += 3) {
      const q = [0, 1, 2].map((k) => [x + P.getX(i + k), y + P.getY(i + k) * sy, z + P.getZ(i + k)]);
      this.tri(q[0], q[1], q[2], o);
    }
  }
  // Skin a list of cross sections along z. Each section is [z, [[x, y], ...]] with equal counts.
  loft(sections, o, caps = true, pick = null) {
    for (let k = 0; k < sections.length - 1; k++) {
      const [za, a] = sections[k]; const [zb, b] = sections[k + 1];
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length;
        const q = pick?.(k, i) ?? o;
        this.quad([a[i][0], a[i][1], za], [b[i][0], b[i][1], zb], [b[j][0], b[j][1], zb], [a[j][0], a[j][1], za], q);
      }
    }
    if (!caps) return;
    const [z0, s0] = sections[0]; const [z1, s1] = sections[sections.length - 1];
    for (let i = 1; i < s0.length - 1; i++) {
      this.tri([...s0[0], z0], [...s0[i], z0], [...s0[i + 1], z0], o);
      this.tri([...s1[0], z1], [...s1[i + 1], z1], [...s1[i], z1], o);
    }
  }
  get empty() { return this.p.length === 0; }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('aFac', new THREE.Float32BufferAttribute(this.f, 4));
    g.setAttribute('aMisc', new THREE.Float32BufferAttribute(this.m, 4));
    g.computeBoundingSphere();
    return g;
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
  meshes(material) {
    return [...this.map.values()].filter((g) => !g.empty).map((g) => new THREE.Mesh(g.build(), material));
  }
}
