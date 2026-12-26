// Smooth, indexed meshes for vehicles: grids stretched over a shape and cut along curves, tubes, turned parts, rounded boxes.
import * as THREE from 'three';
import { DOOR } from './paint.js';

const V = new THREE.Vector3(); const N3 = new THREE.Matrix3();
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const long = (x, y = 0, z = 0) => Math.sqrt(x * x + y * y + z * z); // Math.hypot takes ten times as long, and this is asked for millions of times
export const unit = (a) => { const l = long(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

// A smooth line through values ys at places xs. flat: level at both ends, where the other half of the car mirrors it.
export function curve(xs, ys, flat = true) {
  const n = xs.length; const m = xs.map((_, i) => {
    if (i === 0 || i === n - 1) return flat ? 0 : i ? (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]) : (ys[1] - ys[0]) / (xs[1] - xs[0]);
    const a = xs[i] - xs[i - 1]; const b = xs[i + 1] - xs[i]; return ((ys[i] - ys[i - 1]) / a * b + (ys[i + 1] - ys[i]) / b * a) / (a + b);
  });
  return (x) => {
    let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i]; const t = Math.min(1, Math.max(0, (x - xs[i]) / h)); const s = 1 - t;
    return ys[i] * s * s * (1 + 2 * t) + ys[i + 1] * t * t * (3 - 2 * t) + h * t * s * (m[i] * s - m[i + 1] * t);
  };
}
// The larger of two, with the bend between them rounded over about k.
export const smax = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)); return Math.max(a, b) + (h * h) / (4 * k); };
// Signed distance to a convex outline [[a, b], ...], negative inside, its corners rounded by about k.
export function outline(pts, k = 0.03) {
  let area = 0; pts.forEach(([a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; area += a * d - c * b; });
  const e = pts.map(([a, b], i) => { const [c, d] = pts[(i + 1) % pts.length]; const l = Math.hypot(c - a, d - b) * Math.sign(area); const x = (d - b) / l; const y = (a - c) / l; return [x, y, a * x + b * y]; });
  return (a, b) => { let m = -1e9; for (const [x, y, d] of e) m = smax(m, a * x + b * y - d, k); return m; };
}

// Finish of a surface: color, rough, metal, kind (see paint.js), paint (1: takes the colour of the vehicle), ao (0 to 1).
export class Skin {
  constructor() { this.size = 0; this.i = []; this.m = null; this.hung = 0; this.room(512); }
  room(n) { this.max = n; for (const [k, w, A] of [['p', 3, Float32Array], ['n', 3, Float32Array], ['u', 2, Float32Array], ['c', 4, Uint8Array], ['f', 4, Uint8Array]]) { const a = new A(n * w); if (this[k]) a.set(this[k]); this[k] = a; } }
  // Everything added inside fn is moved by this matrix.
  door(fn) { this.hung = DOOR; fn(this); this.hung = 0; return this; } // and this belongs to a front door
  place(m, fn) { const was = this.m; this.m = was ? was.clone().multiply(m) : m; fn(this); this.m = was; return this; }
  // u, v: texture coordinates, or on paint the distance to the nearest shut lines.
  vert(p, n, o, u = 9, v = 9) {
    const c = o.color ?? 0xffffff;
    if (this.m) { V.set(p[0], p[1], p[2]).applyMatrix4(this.m); p = [V.x, V.y, V.z]; V.set(n[0], n[1], n[2]).applyMatrix3(N3.getNormalMatrix(this.m)); n = [V.x, V.y, V.z]; }
    const i = this.size++; if (i >= this.max) this.room(this.max * 2); const a = i * 3; const b = i * 4; const l = 1 / (Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1);
    this.p[a] = p[0]; this.p[a + 1] = p[1]; this.p[a + 2] = p[2]; this.n[a] = n[0] * l; this.n[a + 1] = n[1] * l; this.n[a + 2] = n[2] * l; this.u[i * 2] = u; this.u[i * 2 + 1] = v;
    this.c[b] = c >> 16 & 255; this.c[b + 1] = c >> 8 & 255; this.c[b + 2] = c & 255; this.c[b + 3] = (o.paint ?? 0) * 255; this.f[b] = (o.rough ?? 0.7) * 255; this.f[b + 1] = (o.metal ?? 0) * 255; this.f[b + 2] = (o.ao ?? 1) * 255; this.f[b + 3] = (o.kind ?? 0) + this.hung;
    return i;
  }
  tri(a, b, c) { if (a !== b && b !== c && a !== c) this.i.push(a, b, c); }
  // Flat four-sided face, seen from the side where its corners run anticlockwise.
  quad(a, b, c, d, o, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const n = cross(sub(b, a), sub(d, a)); const k = [a, b, c, d].map((p, i) => this.vert(p, n, o, uv[i][0], uv[i][1])); this.tri(k[0], k[1], k[2]); this.tri(k[0], k[2], k[3]);
  }
  // Smooth sheet over at(u, v). It is seen from the side where v points up and u to the right.
  sheet(at, us, vs, o, uv = () => []) {
    const base = this.size; const e = 1e-3; const n = vs.length; const U = [us[0], us[us.length - 1]]; const W = [vs[0], vs[n - 1]]; const side = (U[1] - U[0]) * (W[1] - W[0]) < 0 ? -1 : 1; const hold = (x, [a, b]) => Math.min(Math.max(x, Math.min(a, b)), Math.max(a, b));
    for (const u of us) for (const v of vs) {
      const q = (a, b) => at(hold(u + a, U), hold(v + b, W)); let t = cross(sub(q(e, 0), q(-e, 0)), sub(q(0, e), q(0, -e)));
      if (long(t[0], t[1], t[2]) < 1e-10) { const w = v + (hold(v + 0.02, W) === v ? -0.02 : 0.02); t = cross(sub(at(hold(u + e, U), w), at(hold(u - e, U), w)), sub(at(u, w + e), at(u, w - e))); }
      this.vert(at(u, v), t.map((c) => c * side), typeof o === 'function' ? o(u, v) : o, ...uv(u, v)); // counting down turns it round
    }
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = base + i * n + j; this.tri(a, a + n, a + n + 1); this.tri(a, a + n + 1, a + 1); }
  }
  // Box round (x, y, z) with its edges rounded off by r, or sharp when r is 0.
  box(x, y, z, w, h, d, r, o, yaw = 0, pitch = 0, roll = 0) {
    const s = [w / 2, h / 2, d / 2]; r = Math.min(r, ...s); const id = {};
    this.place(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')).setPosition(x, y, z), () => {
      for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) for (const a of [0, 1, 2]) { const q = [i, j, k]; id[`${i}${j}${k}${a}`] = this.vert(q.map((c, b) => c * (b === a ? s[b] : s[b] - r)), q.map((c, b) => (b === a ? c : 0)), o); }
      const g = (q, a) => id[`${q[0]}${q[1]}${q[2]}${a}`]; const face = (...k) => { this.tri(k[0], k[1], k[2]); if (k[3] !== undefined) this.tri(k[0], k[2], k[3]); };
      const put = (a, b, c, i, j, k) => { const q = []; q[a] = i; q[b] = j; q[c] = k; return q; };
      for (let a = 0; a < 3; a++) { const b = (a + 1) % 3; const c = (a + 2) % 3; for (const i of [-1, 1]) {
        const at = (j, k, f) => g(put(a, b, c, i, j, k), f); const f = [at(-1, -1, a), at(1, -1, a), at(1, 1, a), at(-1, 1, a)]; face(...(i > 0 ? f : f.reverse()));
        if (r) for (const j of [-1, 1]) { const e = [at(j, -1, a), at(j, -1, b), at(j, 1, b), at(j, 1, a)]; face(...(i * j > 0 ? e : e.reverse())); }
      } }
      if (r) for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const e = [0, 1, 2].map((a) => g([i, j, k], a)); face(...(i * j * k > 0 ? e : e.reverse())); }
    });
  }
  // Cushion round (x, y, z): an ellipsoid blown up towards a box. e: 1 round, 0.2 nearly square.
  pillow(x, y, z, w, h, d, o, { e = 0.45, yaw = 0, pitch = 0, roll = 0, fine = 1 } = {}) {
    const f = (c, k) => Math.sign(c) * Math.abs(c) ** k; const nu = Math.round(16 * fine); const nv = Math.max(4, Math.round(8 * fine)); const id = [];
    this.place(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')).setPosition(x, y, z), () => {
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = (i / nu) * 2 * Math.PI; const b = (j / nv - 0.5) * Math.PI; const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; const g = (k) => [f(cb, k) * f(sa, k), f(sb, k), f(cb, k) * f(ca, k)]; const p = g(e); const n = g(2 - e); id.push(this.vert([p[0] * w / 2, p[1] * h / 2, p[2] * d / 2], [n[0] / w, n[1] / h + (cb < 1e-6 ? sb : 0), n[2] / d], o)); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = id[i * (nv + 1) + j]; const b = id[(i + 1) * (nv + 1) + j]; if (j) this.tri(a, b, b + 1); if (j < nv - 1) this.tri(a, b + 1, a + 1); }
    });
  }
  // Gives everything added since `from` these texture coordinates, and this last tint channel.
  tag(from, u, v, a = 0) { for (let i = from; i < this.size; i++) { this.u[i * 2] = u; this.u[i * 2 + 1] = v; this.c[i * 4 + 3] = a * 255; } }
  // Round bar along points. r: one radius, or one per point. Ends are closed unless open.
  tube(pts, r, o, seg = 8, open = false) {
    const n = pts.length; const R = (i) => (typeof r === 'number' ? r : r[i]); const dir = pts.map((_, i) => unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
    let s = unit(cross(dir[0], Math.abs(dir[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const rings = []; const at = [];
    pts.forEach((p, i) => {
      s = unit(sub(s, dir[i].map((c) => c * dot(s, dir[i])))); const t = cross(dir[i], s);
      rings.push(steps(0, 1, seg).map((a) => { const c = Math.cos(a * 2 * Math.PI); const q = Math.sin(a * 2 * Math.PI); const k = [0, 1, 2].map((j) => s[j] * c + t[j] * q); const e = p.map((v, j) => v + k[j] * R(i)); if (i === 0 || i === n - 1) at.push(e); return this.vert(e, k, o); }));
    });
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const [a, b, c, d] = [rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]]; this.tri(a, b, c); this.tri(a, c, d); }
    if (!open) for (const [i, f] of [[0, -1], [n - 1, 1]]) { const m = dir[i].map((c) => c * f); const k = at.slice(i ? -seg - 1 : 0, i ? undefined : seg + 1).map((q) => this.vert(q, m, o)); for (let j = 1; j < seg - 1; j++) if (f > 0) this.tri(k[0], k[j], k[j + 1]); else this.tri(k[0], k[j + 1], k[j]); }
  }
  // Turned part round the x axis: profile [[x, radius, finish?], ...], going out from the axis, over the rim and back. Bends over 40 degrees stay sharp.
  turn(profile, o, seg = 24, from = 0, to = 1) {
    const d = profile.slice(1).map((q, i) => { const p = profile[i]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, (p[0] - q[0]) / l]; });
    const soft = (i, j) => d[j] && d[i][0] * d[j][0] + d[i][1] * d[j][1] > 0.76; let last = null; let was;
    profile.slice(1).forEach((q, i) => {
      const f = q[2] ?? o; const ring = ([x, r], j) => { const n = soft(i, j) ? [d[i][0] + d[j][0], d[i][1] + d[j][1]] : d[i]; return steps(from, to, seg).map((t) => { const a = t * 2 * Math.PI; const c = Math.cos(a); const s = Math.sin(a); return this.vert([x, c * r, s * r], [n[0], c * n[1], s * n[1]], f); }); };
      const a = last && was === f && soft(i, i - 1) ? last : ring(profile[i], i - 1); const b = ring(q, i + 1); last = b; was = f;
      for (let k = 0; k < seg; k++) { if (q[1] > 1e-5) this.tri(a[k], b[k], b[k + 1]); if (profile[i][1] > 1e-5) this.tri(a[k], b[k + 1], a[k + 1]); }
    });
  }
  // The same again on the other side.
  mirror(from = 0, start = 0) {
    const n = this.size; const k = this.i.length; const m = n * 2 - from; while (m > this.max) this.room(this.max * 2);
    for (const [a, w] of [[this.p, 3], [this.n, 3], [this.u, 2], [this.c, 4], [this.f, 4]]) { a.copyWithin(n * w, from * w, n * w); if (w === 3) for (let i = n * 3; i < m * 3; i += 3) a[i] = -a[i]; } this.size = m;
    for (let i = start; i < k; i += 3) this.i.push(this.i[i] + n - from, this.i[i + 2] + n - from, this.i[i + 1] + n - from);
  }
  build() {
    const g = new THREE.BufferGeometry(); for (const [name, a, w] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['aTint', this.c, 4], ['aFin', this.f, 4]]) g.setAttribute(name, new THREE.BufferAttribute(a.slice(0, this.size * w), w, w === 4)); g.setIndex(this.i); g.computeBoundingSphere();
    return g;
  }
}

// What is known about the edges between points: every point has a list of the others it goes to. A Map would take a third of all building time.
const MOST = 1 << 18; const D = new Float64Array(MOST); const FLAG = new Uint8Array(MOST); // most points or edges of one patch, and scratch space for as many
const edges = {
  n: 0, head: new Int32Array(MOST).fill(-1), from: new Int32Array(MOST), to: new Int32Array(MOST), next: new Int32Array(MOST), val: new Int32Array(MOST),
  clear() { for (let i = 0; i < this.n; i++) this.head[this.from[i]] = -1; this.n = 0; },
  find(a, b) { let i = this.head[a]; while (i >= 0 && this.to[i] !== b) i = this.next[i]; return i; },
  add(a, b, v) { const i = this.n++; this.from[i] = a; this.to[i] = b; this.val[i] = v; this.next[i] = this.head[a]; this.head[a] = i; return v; },
};

// A grid over at(u, v) that can be cut along curves; the pieces then go to different skins with different finishes.
// Outward is where v points up and u to the right. Everything is made for one half of the vehicle and mirrored.
const ALL = [-1e9, 1e9, -1e9, 1e9];
export class Patch {
  // rows(u): heights of the grid at this u, always equally many. Equal neighbours fall together into one point. fine: how far an edge may be off its curve.
  constructor(at, us, rows, fine = 0.0012) {
    const grid = us.map((u) => rows(u)); const n = grid[0].length; Object.assign(this, { at, U: [], V: [], P: [], N: [], fixed: [], T: [], n: 0, fine, lines: [[], []], lim: [us[0], us[us.length - 1], grid[0][0], grid[0][n - 1]] });
    const id = grid.map((vs, i) => vs.reduce((o, v, j) => { o.push(j && v === vs[j - 1] ? o[j - 1] : this.add(us[i], v, i === 0 || j === 0 || i === us.length - 1 || j === n - 1)); return o; }, []));
    const put = (a, b, c) => { if (a !== b && b !== c && a !== c) this.T.push([a, b, c, 0]); };
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < n - 1; j++) { const [a, d] = [id[i][j], id[i][j + 1]]; const [b, c] = [id[i + 1][j], id[i + 1][j + 1]]; if (this.gap(a, c) <= this.gap(b, d)) { put(a, b, c); put(a, c, d); } else { put(a, b, d); put(b, c, d); } }
  }
  gap(a, b) { const p = this.P[a]; const q = this.P[b]; return long(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
  add(u, v, fixed, p = this.at(u, v)) { this.U.push(u); this.V.push(v); this.P.push(p); this.fixed.push(fixed); return this.P.length - 1; }
  // On a coarse grid a new point between a and b is lit like the grid round it, or it would show as a bump.
  blend(i, a, b, t) { if (this.fine > 0.004) { const [p, q] = [this.normal(a), this.normal(b)]; this.N[i] = unit(p.map((c, k) => c + (q[k] - c) * t)); } return i; }
  // Splits edges of these triangles at the point that make(a, b) gives, or not when it gives -1. Edges remembers them, so neighbours share their points.
  split(T, make) {
    const point = (a, b) => { if (a > b) { const c = a; a = b; b = c; } const i = edges.find(a, b); return i < 0 ? edges.add(a, b, make(a, b)) : edges.val[i]; };
    const out = [];
    for (const t of T) {
      let [a, b, c, m] = t; let x = point(a, b); let y = point(b, c); let z = point(c, a); const n = (x >= 0) + (y >= 0) + (z >= 0); if (!n) { out.push(t); continue; }
      if (n === 3) { out.push([a, x, z, m], [x, b, y, m], [y, c, z, m], [x, y, z, m]); continue; }
      while (n === 1 ? x < 0 : x < 0 || z < 0) { [a, b, c] = [b, c, a]; [x, y, z] = [y, z, x]; }
      if (n === 1) out.push([a, x, c, m], [x, b, c, m]); else { out.push([a, x, z, m]); if (this.gap(x, c) < this.gap(b, z)) out.push([x, b, c, m], [x, c, z, m]); else out.push([x, b, z, m], [b, c, z, m]); }
    }
    return out;
  }
  // Triangles that were left alone get the points that their neighbours put on a common edge, or cracks would open there.
  follow(T, here = []) { // here: points that none of these triangles has
    const { n, from, to, val } = edges; let any = false; for (let i = 0; i < n; i++) if (val[i] >= 0 && !here[from[i]] && !here[to[i]]) { FLAG[from[i]] = FLAG[to[i]] = 1; any = true; } if (!any) return T;
    const out = []; let hit = []; for (const t of T) (FLAG[t[0]] + FLAG[t[1]] + FLAG[t[2]] > 1 ? hit : out).push(t);
    for (let k = 0; k !== hit.length;) { k = hit.length; hit = this.split(hit, () => -1); }
    for (let i = 0; i < n; i++) FLAG[from[i]] = FLAG[to[i]] = 0; return out.concat(hit);
  }
  // Makes the zero line of f(point, u, v), a distance in metres, an edge of the mesh. Where it bends the grid is refined first.
  // Only looks at u0 to u1 and v0 to v1. Returns the bit that pieces with f < 0 carry from now on.
  cut(f, [u0, u1, v0, v1] = ALL) {
    const { U, V, P, fixed, fine } = this; const d = D; const at = (i) => { if (d[i] !== d[i]) { const q = f(P[i], U[i], V[i]); if (Math.abs(q) < 2e-4) { d[i] = 0; fixed[i] = true; } else d[i] = q; } return Math.abs(d[i]); }; // a point that lies on the line already stays there
    const size = P.length; const here = new Uint8Array(size); for (let i = 0; i < size; i++) { d[i] = NaN; const u = U[i]; const v = V[i]; if (u > u0 && u < u1 && v > v0 && v < v1) here[i] = 1; }
    const close = (a, b) => at(a) + at(b) < this.gap(a, b) * 1.1; const meets = (a, b) => d[a] * d[b] < 0;
    let T = []; let rest = []; let far = [];
    for (const t of this.T) { const a = t[0]; const b = t[1]; const c = t[2]; if (!here[a] && !here[b] && !here[c]) far.push(t); else { const m = Math.min(at(a), at(b), at(c)); (meets(a, b) || meets(b, c) || meets(c, a) || (m < 0.2 && (close(a, b) || close(b, c) || close(c, a))) ? T : rest).push(t); } }
    const half = (a, b) => {
      if (!close(a, b)) return -1; const u = (U[a] + U[b]) / 2; const v = (V[a] + V[b]) / 2; const p = this.at(u, v); const q = f(p, u, v); if (Math.abs(q - (d[a] + d[b]) / 2) < fine) return -1;
      const i = this.add(u, v, fixed[a] && fixed[b], p); d[i] = q; return this.blend(i, a, b, 0.5);
    };
    for (let k = 0, n = 0; k < 6 && n !== T.length; k++) { n = T.length; T = this.split(T, half); }
    rest = this.follow(rest); far = this.follow(far, here); edges.clear();
    const meet = (a, b) => { // where the line crosses from a to b
      let t0 = 0; let t1 = 1; let d0 = d[a]; let d1 = d[b]; let t = 0; let u; let v; let p;
      for (let k = 0; k < 3; k++) { t = t0 + ((t1 - t0) * d0) / (d0 - d1); u = U[a] + (U[b] - U[a]) * t; v = V[a] + (V[b] - V[a]) * t; p = this.at(u, v); const q = f(p, u, v); if (Math.abs(q) < 1e-4) break; if (q < 0 === d0 < 0) { t0 = t; d0 = q; } else { t1 = t; d1 = q; } }
      return { t, u, v, p };
    };
    // Grid points close to the line move onto it where that turns nothing over, which keeps the triangles well shaped. One inside something narrow
    // stays, or an edge from there to the far side would pass over it unseen.
    const move = new Map(); for (const t of T) for (let e = 0; e < 3; e++) { const a = t[e]; const b = t[(e + 1) % 3]; if (!meets(a, b)) continue; const r = d[a] / (d[a] - d[b]); const i = r < 0.3 ? a : r > 0.7 ? b : -1; if (i >= 0 && !fixed[i] && !move.has(i)) move.set(i, [i === a ? b : a]); }
    const all = [...move.keys()].every((i) => here[i]) ? [T, rest] : [T, rest, far]; for (const i of move.keys()) FLAG[i] = 1; for (const list of all) for (const t of list) for (let e = 0; e < 3; e++) if (FLAG[t[e]]) move.get(t[e]).push(t); for (const i of move.keys()) FLAG[i] = 0;
    const face = ([a, b, c]) => cross(sub(P[b], P[a]), sub(P[c], P[a]));
    for (const [i, [to, ...fan]] of move) { if (!meets(i, to)) continue; const was = fan.map(face); const p = P[i]; const m = meet(i, to); P[i] = m.p; const over = (j) => { if (j === i || d[j] <= 0) return false; const k = Math.min(0.5, 0.015 / this.gap(i, j)); const u = m.u + (U[j] - m.u) * k; const v = m.v + (V[j] - m.v) * k; return f(this.at(u, v), u, v) < -0.002; };
      if (fan.some((t, k) => dot(face(t), was[k]) < 0.2 * dot(was[k], was[k]) || (d[i] < 0 && (over(t[0]) || over(t[1]) || over(t[2]))))) { P[i] = p; continue; } this.blend(i, i, to, m.t); U[i] = m.u; V[i] = m.v; d[i] = 0; fixed[i] = true; }
    T = rest.concat(this.split(T, (a, b) => { if (!meets(a, b)) return -1; const m = meet(a, b); const i = this.add(m.u, m.v, true, m.p); d[i] = 0; return this.blend(i, a, b, m.t); }));
    this.T = this.follow(far, here).concat(T); edges.clear(); return this.mark((t) => { const s = d[t[0]] + d[t[1]] + d[t[2]]; if (s) return s; const u = (U[t[0]] + U[t[1]] + U[t[2]]) / 3; const v = (V[t[0]] + V[t[1]] + V[t[2]]) / 3; return f(this.at(u, v), u, v); }, T);
  }
  mark(f, T = this.T) { const bit = 1 << this.n++; for (const t of T) if (f(t) < 0) t[3] |= bit; return bit; }
  // A band of half width w round the line f = 0, however narrow.
  band(f, w, near) { const a = this.cut((p, u, v) => f(p, u, v) - w, near); const b = this.cut((p, u, v) => -f(p, u, v) - w, near); return this.mark((t) => (t[3] & a && t[3] & b ? -1 : 1)); }
  // A shut line: cut here too, and every point remembers how far away the nearest one is. Lines that meet go on different channels. Returns what cut() does.
  line(f, channel = 0, near = ALL) { this.lines[channel].push([f, near]); return this.cut(f, near); }
  // The way the skin faces at u, v.
  facing(u, v) {
    const [u0, u1, v0, v1] = this.lim; const e = 0.005; const { at } = this; const a = Math.max(u0, u - e); const b = Math.min(u1, u + e); const n = cross(sub(at(b, v), at(a, v)), sub(at(u, Math.min(v1, v + e)), at(u, Math.max(v0, v - e))));
    return long(n[0], n[1], n[2]) < 3e-7 ? cross(sub(at(b, v - 0.05), at(a, v - 0.05)), sub(at(u, v), at(u, v - 0.05))) : n;
  }
  // hold: glass has no part in the bends along its edges, so it takes its direction from between these two lines. It hands on how far up from one to the other a point is, and o.reach.
  normal(i, hold) {
    if (this.N[i] && !hold) return this.N[i]; const v = this.V[i]; let n = this.facing(this.U[i], hold ? Math.min(hold[1], Math.max(hold[0], v)) : v);
    if (Math.abs(this.P[i][0]) < 1e-5) n[0] = 0; n = unit(n); return hold ? n : this.N[i] = n; // no crease where the two halves meet
  }
  // Turns edges between alike pieces round where that gets rid of slivers and folds, but not from along a bend to straight across it.
  tidy(rounds) {
    const { P, T, U, V, fixed } = this; const flat = (a, b) => { const m = this.normal(a); return dot(unit(this.facing((U[a] + U[b]) / 2, (V[a] + V[b]) / 2)), unit(this.normal(b).map((c, k) => c + m[k]))); }; const good = (a, b, c) => { const n = cross(sub(P[b], P[a]), sub(P[c], P[a])); const m = this.normal(a); const l = Math.sqrt(dot(n, n)); return (l && dot(n, m) > 0.3 * l ? l : -l - 1e-9) / (this.gap(a, b) ** 2 + this.gap(b, c) ** 2 + this.gap(c, a) ** 2); };
    for (let k = 0; k < rounds; k++) {
      const done = new Uint8Array(T.length); T.forEach((t, i) => { for (let e = 0; e < 3; e++) edges.add(t[e], t[(e + 1) % 3], i * 4 + e); });
      T.forEach((t, i) => { if (done[i] || !(fixed[t[0]] || fixed[t[1]] || fixed[t[2]]) || good(t[0], t[1], t[2]) > 0.12) return; for (let e = 0; e < 3; e++) {
        const [a, b, c] = [t[e], t[(e + 1) % 3], t[(e + 2) % 3]]; const q = edges.find(b, a); if (q < 0) continue; const o = edges.val[q]; const j = o >> 2; const s = T[j]; if (done[j] || s[3] !== t[3]) continue;
        const d = s[((o & 3) + 2) % 3]; if (d === c || edges.find(c, d) >= 0 || edges.find(d, c) >= 0 || Math.min(good(a, d, c), good(d, b, c)) <= Math.min(good(a, b, c), good(b, a, d)) + 0.01 || flat(c, d) < flat(a, b) - 0.01) continue; T[i] = [a, d, c, t[3]]; T[j] = [d, b, c, t[3]]; done[i] = done[j] = 1; return;
      } });
      edges.clear();
    }
  }
  // The triangles whose bits pass. Call it only when all cuts are made.
  pieces(pass) { if (!this.by) { this.by = new Map(); for (const t of this.T) { const l = this.by.get(t[3]); if (l) l.push(t); else this.by.set(t[3], [t]); } } return [...this.by].filter(([m]) => pass(m)).flatMap(([, l]) => l); }
  // Adds the pieces whose bits pass, and the same mirrored unless single. move shifts a point (it also gets the normal), flip turns the surface inside out.
  emit(skin, pass, o, { move, flip = false, single = false, hold } = {}) {
    const from = skin.size; const start = skin.i.length; const k = new Int32Array(this.P.length).fill(-1);
    const far = (l, i) => { let m = 9; const u = this.U[i]; const v = this.V[i]; for (const [g, [u0, u1, v0, v1]] of l) if (u > u0 && u < u1 && v > v0 && v < v1) m = Math.min(m, Math.abs(g(this.P[i], u, v))); return m; };
    const seams = o.paint !== undefined && !hold; const get = (i) => { if (k[i] < 0) { const n = this.normal(i, hold); const p = move ? move(this.P[i], n) : this.P[i]; k[i] = skin.vert(p, flip ? [-n[0], -n[1], -n[2]] : n, o, hold ? (this.V[i] - hold[0]) / (hold[1] - hold[0]) : seams ? far(this.lines[0], i) : 9, seams ? far(this.lines[1], i) : o.reach ?? 9); } return k[i]; };
    for (const t of this.pieces(pass)) if (flip) skin.tri(get(t[0]), get(t[2]), get(t[1])); else skin.tri(get(t[0]), get(t[1]), get(t[2]));
    if (!single) skin.mirror(from, start);
  }
  // Walls that run inward from the edge of the pieces that pass: panel thickness, lamp pockets, wheel wells. move: where the edge ends up. thick: which pieces have such a wall at all.
  wall(skin, pass, move, o, single = false, thick = () => true) {
    const from = skin.size; const start = skin.i.length; const [u0, u1, v0, v1] = this.lim; const { U, V, P } = this; const T = this.pieces(pass); for (const t of T) for (let e = 0; e < 3; e++) edges.add(t[e], t[(e + 1) % 3], 0);
    const open = []; for (const t of T) if (thick(t[3])) for (let e = 0; e < 3; e++) { const a = t[e]; const b = t[(e + 1) % 3]; if (edges.find(b, a) < 0) open.push([a, b]); } edges.clear();
    const rim = (i, w, x) => Math.abs(w[i] - x) < 1e-9; const rims = open.filter(([a, b]) => ![[U, u0], [U, u1], [V, v0], [V, v1]].some(([w, x]) => rim(a, w, x) && rim(b, w, x)));
    const to = new Map(); const end = (i) => { if (!to.has(i)) to.set(i, move(P[i], this.normal(i))); return to.get(i); };
    const face = rims.map(([a, b]) => unit(cross(sub(P[b], P[a]), sub(end(a), P[a])))); const by = new Map(); rims.forEach((e, k) => { for (const i of e) by.set(i, [...(by.get(i) ?? []), k]); });
    const soft = (i, k) => unit(by.get(i).filter((j) => dot(face[j], face[k]) > 0.6).reduce((s, j) => s.map((c, q) => c + face[j][q]), [0, 0, 0]));
    const made = new Map(); const pair = (i, k) => { const n = soft(i, k); if (!made.has(i)) made.set(i, []); const l = made.get(i); let e = l.find((q) => dot(q[0], n) > 0.9999); if (!e) l.push(e = [n, skin.vert(P[i], n, o), skin.vert(end(i), n, o)]); return e; };
    rims.forEach(([a, b], k) => { const [, a0, a1] = pair(a, k); const [, b0, b1] = pair(b, k); skin.tri(a0, b0, b1); skin.tri(a0, b1, a1); });
    if (!single) skin.mirror(from, start);
  }
}
