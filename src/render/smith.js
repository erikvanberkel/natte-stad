// Makes street furniture from the parts a smith or a joiner would use: boards with worn edges, turned posts, bent pipes, castings,
// sheets of cloth and printed plates. Round things get smooth normals, and an edge gets a small bevel that catches the light.
import * as THREE from 'three';
import { K, LAY } from './finish.js';

const TAU = Math.PI * 2; const SMOOTH = Math.cos(0.75); // corners sharper than this stay sharp
const V = new THREE.Vector3(); const N = new THREE.Vector3();
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// What a part is made of: { color, kind (see K in finish.js), rough, metal, glow (negative: after dark only) }. own: takes the colour of the instance. lift: is thin and lies on something else.
export const made = (color, kind = K.PAINT, rough = 0.5, metal = 0, glow = 0) => ({ color, kind, rough, metal, glow });
export const own = (s) => ({ ...s, kind: s.kind + K.OWN });
export const lift = (s) => ({ ...s, kind: s.kind + K.LIFT });
// Galvanised steel as it looks after some winters: dull and grey, hardly a mirror any more.
export const ZINC = made(0xa2a3a0, K.ZINC, 0.56, 0.35);

// A line with its corners rounded off, each over r metres.
export function bend(pts, r, n = 4) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, p, b] = [pts[i - 1], pts[i], pts[i + 1]]; const u = sub(a, p); const v = sub(b, p); const lu = Math.hypot(...u); const lv = Math.hypot(...v); const c = Math.min(r, lu * 0.49, lv * 0.49);
    for (let k = 0; k <= n; k++) { const t = k / n; const s = (1 - t) ** 2 * (c / lu); const q = t * t * (c / lv); out.push([0, 1, 2].map((j) => p[j] + u[j] * s + v[j] * q)); }
  }
  out.push(pts[pts.length - 1]); return out;
}
// The outline of a rectangle with round corners, anticlockwise, middle at x, y.
export function rounded(w, h, r, n = 4, x = 0, y = 0) {
  const out = []; for (const [sx, sy, a] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let k = 0; k <= n; k++) { const t = (a + k / n) * Math.PI / 2; out.push([x + sx * (w / 2 - r) + Math.cos(t) * r, y + sy * (h / 2 - r) + Math.sin(t) * r]); } return out;
}
// Any outline with its corners rounded off.
export const soften = (pts, r, n = 4) => pts.flatMap((p, i) => {
  const a = pts[(i + pts.length - 1) % pts.length]; const b = pts[(i + 1) % pts.length]; const to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * r) / l, p[1] + ((q[1] - p[1]) * r) / l]; };
  const [c, d] = [to(a), to(b)]; return Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [0, 1].map((j) => c[j] * (1 - t) ** 2 + 2 * p[j] * t * (1 - t) + d[j] * t * t); });
});
export const disc = (r, n = 24, x = 0, y = 0) => Array.from({ length: n }, (_, k) => [x + Math.cos((k / n) * TAU) * r, y + Math.sin((k / n) * TAU) * r]);

const triangles = (outline, holes = []) => THREE.ShapeUtils.triangulateShape(outline.map((p) => new THREE.Vector2(...p)), holes.map((h) => h.map((p) => new THREE.Vector2(...p))));

// A line without the points that lie within t of where it would run anyway.
const beside = (p, a, b) => { let l = 0; let m = 0; for (let k = 0; k < p.length; k++) { const d = b[k] - a[k]; l += d * d; m += (p[k] - a[k]) * d; } const u = l ? Math.max(0, Math.min(1, m / l)) : 0; return Math.hypot(...p.map((c, k) => c - a[k] - (b[k] - a[k]) * u)); };
function thin(pts, t) {
  const z = pts[pts.length - 1]; let most = t; let at = 0; for (let i = 1; i < pts.length - 1; i++) { const d = beside(pts[i], pts[0], z); if (d > most) { most = d; at = i; } }
  return at ? [...thin(pts.slice(0, at + 1), t).slice(0, -1), ...thin(pts.slice(at), t)] : [pts[0], z];
}
const FINE = 0; const CRUDE = 2; const ROUGH = 0.03; const TINY = 0.02; // the crude version leaves out bends of less than three centimetres and parts smaller than so many square metres

// The corners of what is being made lie on a bench that is doubled when it is full, and used again for the next thing.
const bench = (n) => ({ n, p: new Float32Array(n * 3), q: new Int8Array(n * 4), u: new Float32Array(n * 2), c: new Uint8Array(n * 4), f: new Uint8Array(n * 4) }); const EMPTY = bench(0); const spare = [];

export class Smith {
  // level: 0 for close by, 1 for the plain version with fewer sides and no bevels, 2 for a crude one that is only seen from afar. glass: takes the panes, which are drawn apart.
  // lit: how strongly a bulb near by lights what is made next, after dark.
  constructor(level = FINE, glass = null) { this.fine = level === FINE; this.crude = level === CRUDE; this.glass = glass ?? this; this.lit = 0; this.size = 0; this.b = EMPTY; this.i = []; this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); this.moved = false; }
  // Everything fn makes is turned and moved to x, y, z.
  at(x, y, z, fn, yaw = 0, pitch = 0, roll = 0, scale = 1) {
    const was = [this.m, this.nm, this.moved]; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')); if (scale !== 1) m.scale(typeof scale === 'number' ? V.setScalar(scale) : V.set(...scale)); m.setPosition(x, y, z);
    const set = (a, b, c) => { for (const q of [this, this.glass]) { q.m = a; q.nm = b; q.moved = c; } }; const now = this.m.clone().multiply(m); set(now, new THREE.Matrix3().getNormalMatrix(now), true); fn(); set(...was); return this;
  }
  // One corner. ao: how much daylight reaches it.
  v(x, y, z, nx, ny, nz, u, v, s, ao = 1) {
    const k = this.size++; if (k === this.b.n) this.widen(); const b = this.b; const e = k * 4;
    if (this.moved) { V.set(x, y, z).applyMatrix4(this.m); N.set(nx, ny, nz).applyMatrix3(this.nm).normalize(); x = V.x; y = V.y; z = V.z; nx = N.x; ny = N.y; nz = N.z; }
    b.p[k * 3] = x; b.p[k * 3 + 1] = y; b.p[k * 3 + 2] = z; b.q[e] = nx * 127; b.q[e + 1] = ny * 127; b.q[e + 2] = nz * 127; b.u[k * 2] = u; b.u[k * 2 + 1] = v; b.c[e] = s.color >> 16; b.c[e + 1] = s.color >> 8; b.c[e + 2] = s.color; b.c[e + 3] = 255 * ao * (s.ao ?? 1);
    const g = s.glow || -this.lit; b.f[e] = s.kind; b.f[e + 1] = s.rough * 255; b.f[e + 2] = s.metal * 255; b.f[e + 3] = g === 0 ? 0 : g > 0 ? Math.min(127, g * 16) : 128 + Math.min(127, -g * 16); return k;
  }
  widen() { const old = this.b; this.b = old.n ? bench(old.n * 2) : spare.pop() ?? bench(4096); if (old.n) for (const k of ['p', 'q', 'u', 'c', 'f']) this.b[k].set(old[k]); }
  tri(a, b, c) { this.i.push(a, b, c); }
  // A flat convex shape, anticlockwise as seen from outside. uv: places on the pattern or the print, in metres along the first side unless given.
  poly(pts, s, uv = null, ao = 1) {
    let n = [0, 0, 0]; for (let k = 2; k < pts.length; k++) { const q = cross(sub(pts[k - 1], pts[0]), sub(pts[k], pts[0])); n = [n[0] + q[0], n[1] + q[1], n[2] + q[2]]; } if (this.crude && Math.hypot(...n) < 2 * TINY) return; n = unit(n); const t = unit(sub(pts[1], pts[0])); const b = cross(n, t);
    const at = pts.map((p, k) => { const d = sub(p, pts[0]); const [u, v] = uv ? uv[k] : [d[0] * t[0] + d[1] * t[1] + d[2] * t[2], d[0] * b[0] + d[1] * b[1] + d[2] * b[2]]; return this.v(...p, ...n, u, v, s, Array.isArray(ao) ? ao[k] : ao); });
    for (let k = 2; k < at.length; k++) this.tri(at[0], at[k - 1], at[k]);
  }
  // A board or a box: middle at x and z, resting on y. e: width of the bevel. The pattern runs along its longest side.
  board(x, y, z, w, h, d, s, e = 0.004, ao = 1) {
    if (this.crude && w * h * d < TINY * Math.min(w, h, d)) return; const H = [w / 2, h / 2, d / 2]; const O = [x, y + h / 2, z]; const L = w >= h && w >= d ? 0 : h >= d ? 1 : 2; if (!this.fine) e = 0; e = Math.min(e, H[0] * 0.8, H[1] * 0.8, H[2] * 0.8); const F = []; const id = (a, q, i, j) => F[a * 2 + (q > 0 ? 1 : 0)] + (j < 0 ? (i < 0 ? 0 : 1) : i < 0 ? 3 : 2); const low = Array.isArray(ao) ? ao[0] : ao; const high = Array.isArray(ao) ? ao[1] : ao;
    for (let a = 0; a < 3; a++) for (const q of [-1, 1]) {
      const b = (a + 1) % 3; const c = (a + 2) % 3; const n = [0, 0, 0]; n[a] = q; F.push(this.size); if (this.crude && H[b] * H[c] < TINY / 8) continue;
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const P = [0, 0, 0]; P[a] = q * H[a]; P[b] = i * (H[b] - e); P[c] = j * (H[c] - e); const [u, v] = a === L ? [P[b], P[c]] : [P[L], P[3 - a - L]]; this.v(O[0] + P[0], O[1] + P[1], O[2] + P[2], ...n, u + O[L], v + a * 0.31, s, P[1] > 0 ? high : low); }
      const r = [id(a, q, -1, -1), id(a, q, 1, -1), id(a, q, 1, 1), id(a, q, -1, 1)]; if (q < 0) r.reverse(); this.tri(r[0], r[1], r[2]); this.tri(r[0], r[2], r[3]);
    }
    if (!e) return;
    for (let a = 0; a < 3; a++) { const b = (a + 1) % 3; for (const q of [-1, 1]) for (const i of [-1, 1]) { const r = [id(a, q, i, -1), id(b, i, -1, q), id(b, i, 1, q), id(a, q, i, 1)]; if (q * i < 0) r.reverse(); this.tri(r[0], r[1], r[2]); this.tri(r[0], r[2], r[3]); } }
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) { const r = [id(0, i, j, k), id(1, j, k, i), id(2, k, i, j)]; if (i * j * k < 0) r.reverse(); this.tri(...r); }
  }
  // Something turned on a lathe: profile [radius, height] from the foot up, standing at x, z. flutes: [number, depth, from, to]; flat: sides like a cut stone.
  turn(x, y, z, profile, s, { seg = 16, flutes = null, flat = false, arc = [0, TAU], ao = 1, cap = true, twist = 0, sx = 1, sz = 1 } = {}) {
    if (this.crude) { const r = Math.max(...profile.map((p) => p[0])); if (r * (profile[profile.length - 1][1] - profile[0][1] + r * 0.5) < TINY / 2) return; profile = thin(profile, ROUGH); seg = Math.max(4, Math.min(flat ? seg : 8, Math.round(r * 16))); flutes = null; }
    else if (!this.fine) { seg = flat ? seg : Math.max(5, Math.ceil(seg * 0.4)); flutes = null; } const n = profile.length; const full = arc[1] - arc[0] > TAU - 0.01; const mean = profile.reduce((m, p) => m + p[0], 0) / n; const grain = s.kind % 32 === K.WOOD; // wood runs up a post, not round it
    const dir = []; for (let i = 0; i < n - 1; i++) { const dr = profile[i + 1][0] - profile[i][0]; const dy = profile[i + 1][1] - profile[i][1]; const l = Math.hypot(dr, dy) || 1; dir.push([dy / l, -dr / l, l]); }
    const soft = (i) => i > 0 && i < n - 1 && dir[i - 1][0] * dir[i][0] + dir[i - 1][1] * dir[i][1] > SMOOTH; const mid = (i) => { const a = dir[i - 1]; const b = dir[i]; const l = Math.hypot(a[0] + b[0], a[1] + b[1]); return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
    const step = (arc[1] - arc[0]) / seg; const m = flat ? seg * 2 : seg + 1; const round = []; for (let k = 0; k < m; k++) { const t = arc[0] + twist + (flat ? (k + 1) >> 1 : k) * step; const a = flat ? arc[0] + twist + ((k >> 1) + 0.5) * step : t; round.push([t, Math.sin(t), Math.cos(t), Math.sin(a), Math.cos(a)]); } // where each corner is and which way it looks
    const ring = (i, nr, along) => {
      const [r, h] = profile[i]; const first = this.size; const deep = flutes && h >= flutes[2] && h <= flutes[3] ? flutes[1] : 0;
      for (const [t, sin, cos, c, d] of round) {
        let R = r; let side = 0;
        if (deep) { const q = Math.cos(t * flutes[0]); R = r - deep * Math.max(0, q) ** 0.6; side = q > 0.02 ? 0.6 * deep * Math.max(q, 0.05) ** -0.4 * Math.sin(t * flutes[0]) * flutes[0] / R : 0; side = Math.max(-1.6, Math.min(1.6, side)); }
        const l = side ? Math.hypot(1, side) : 1; this.v(x + sin * R * sx, y + h, z + cos * R * sz, ((c - side * d) / l) * nr[0], nr[1], ((d + side * c) / l) * nr[0], grain ? along : t * mean, grain ? t * mean : along, s, typeof ao === 'function' ? ao(h) : ao);
      }
      return first;
    };
    let along = 0; let last = -1;
    for (let i = 0; i < n - 1; i++) {
      if (dir[i][2] < 1e-6) { last = -1; continue; } const a = last >= 0 ? last : ring(i, soft(i) ? mid(i) : dir[i], along); along += dir[i][2]; const keep = soft(i + 1); const b = ring(i + 1, keep ? mid(i + 1) : dir[i], along); last = keep ? b : -1;
      for (let k = 0; k < m - 1; k += flat ? 2 : 1) { this.tri(a + k, a + k + 1, b + k + 1); this.tri(a + k, b + k + 1, b + k); }
    }
    const [r, h] = profile[n - 1]; if (cap && full && r > 0.002) this.poly(Array.from({ length: seg }, (_, k) => { const t = twist + (k / seg) * TAU; return [x + Math.sin(t) * r * sx, y + h, z + Math.cos(t) * r * sz]; }), s, null, typeof ao === 'function' ? ao(h) : ao);
  }
  // A round bar or pipe along a line. radius: a number, or one per point.
  pipe(pts, radius, s, { seg = 8, caps = true, ao = 1 } = {}) {
    if (this.crude) { if (Array.isArray(radius)) radius = Math.max(...radius); pts = thin(pts, ROUGH); seg = 3; caps = false; if (radius * pts.reduce((l, p, k) => l + (k ? Math.hypot(...sub(p, pts[k - 1])) : 0), 0) < TINY / 2) return; }
    else if (!this.fine) seg = Math.max(3, Math.min(5, Math.ceil(seg * 0.5))); const n = pts.length; const R = (k) => (Array.isArray(radius) ? radius[k] : radius); const round = s.kind % 32 === K.ROPE ? () => LAY / TAU : R; let along = 0; let first = -1; let X = null;
    for (let k = 0; k < n; k++) {
      const T = unit(sub(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)])); if (!X) X = unit(cross(Math.abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], T)); else { const d = X[0] * T[0] + X[1] * T[1] + X[2] * T[2]; X = unit([X[0] - T[0] * d, X[1] - T[1] * d, X[2] - T[2] * d]); }
      const Y = cross(T, X); if (k) along += Math.hypot(...sub(pts[k], pts[k - 1])); const row = this.size; const r = R(k);
      for (let j = 0; j <= seg; j++) { const a = (j / seg) * TAU; const c = Math.cos(a); const q = Math.sin(a); const m = [X[0] * c + Y[0] * q, X[1] * c + Y[1] * q, X[2] * c + Y[2] * q]; this.v(pts[k][0] + m[0] * r, pts[k][1] + m[1] * r, pts[k][2] + m[2] * r, ...m, along, a * round(k), s, ao); }
      if (first >= 0) for (let j = 0; j < seg; j++) { this.tri(first + j, first + j + 1, row + j + 1); this.tri(first + j, row + j + 1, row + j); }
      if (caps && (k === 0 || k === n - 1) && r > 0.003) { const ends = Array.from({ length: seg }, (_, j) => { const a = ((k ? j : seg - j) / seg) * TAU; const c = Math.cos(a) * r; const q = Math.sin(a) * r; return [0, 1, 2].map((e) => pts[k][e] + X[e] * c + Y[e] * q); }); this.poly(ends, s, null, ao); }
      first = row;
    }
  }
  // A plate cut to an outline [[x, y], ...] (anticlockwise from the front) between z0 and z1. face: what its front is made of; back: null leaves the back out; uv(x, y): the place on the print; holes run clockwise.
  plate(outline, z0, z1, s, { face = s, back = s, uv = (x, y) => [x, y], e = 0, holes = [] } = {}) {
    if (this.crude) { const far = outline.reduce((m, p, k) => (Math.hypot(p[0] - outline[0][0], p[1] - outline[0][1]) > Math.hypot(outline[m][0] - outline[0][0], outline[m][1] - outline[0][1]) ? k : m), 0); outline = [...thin(outline.slice(0, far + 1), ROUGH).slice(0, -1), ...thin([...outline.slice(far), outline[0]], ROUGH).slice(0, -1)]; holes = []; if (outline.length < 3) return; }
    if (!this.fine) e = 0;
    // For every line round it: which way its sides face, how that blends where it bends softly, and the same line moved in by the width of the bevel.
    const rims = [outline, ...holes].map((pts) => {
      const n = pts.length; const len = []; const D = pts.map((p, i) => { const q = pts[(i + 1) % n]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); len.push(l); return [(q[1] - p[1]) / (l || 1), -(q[0] - p[0]) / (l || 1)]; });
      const soft = []; const inner = D.map((d, i) => { const c = D[(i + n - 1) % n]; const k = 1 + c[0] * d[0] + c[1] * d[1]; const [x, y] = [c[0] + d[0], c[1] + d[1]]; const l = Math.sqrt(2 * k); soft.push(k - 1 > SMOOTH ? [x / l, y / l] : null); const m = e / Math.max(0.5, k); return [pts[i][0] - x * m, pts[i][1] - y * m]; });
      return { pts, len, D, soft, inner };
    });
    const flat = triangles(rims[0].inner, rims.slice(1).map((r) => r.inner)); const all = rims.flatMap((r) => r.inner);
    for (const [z, k, q] of [[z1, 1, face], [z0, -1, back]]) { if (!q) continue; const at = all.map(([x, y]) => this.v(x, y, z, 0, 0, k, ...uv(x, y), q)); for (const [a, b, c] of flat) { const turn = (all[b][0] - all[a][0]) * (all[c][1] - all[a][1]) - (all[c][0] - all[a][0]) * (all[b][1] - all[a][1]) > 0; if (turn === k > 0) this.tri(at[a], at[b], at[c]); else this.tri(at[a], at[c], at[b]); } }
    // The sides and their bevels. Two sides share their corners where the line bends softly.
    for (const { pts, len, D, soft, inner } of rims) {
      const n = pts.length; let along = 0; let last = null; let lip = null;
      const side = (i, d) => { const [x, y] = pts[i]; return [this.v(x, y, z0 + e, d[0], d[1], 0, along, z0, s), this.v(x, y, z1 - e, d[0], d[1], 0, along, z1, s)]; };
      const edge = (i) => { const [x, y] = inner[i]; return [this.v(x, y, z0, 0, 0, -1, along, z0, s), this.v(x, y, z1, 0, 0, 1, along, z1, s)]; };
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n; const a = last ?? side(i, soft[i] ?? D[i]); const g = e ? lip ?? edge(i) : null; along += len[i]; const b = side(j, soft[j] ?? D[i]); last = soft[j] ? b : null;
        this.tri(a[0], b[0], b[1]); this.tri(a[0], b[1], a[1]); if (!g) continue; const h = lip = edge(j); this.tri(a[1], b[1], h[1]); this.tri(a[1], h[1], g[1]); this.tri(g[0], h[0], b[0]); this.tri(g[0], b[0], a[0]);
      }
    }
  }
  // A sheet through f(u, v), u and v from 0 to 1, with its front on the side of du x dv. thick: also a back, that much behind the front.
  sheet(f, nu, nv, s, { thick = 0, back = s, uv = null, ao = 1 } = {}) {
    if (!this.fine) { const k = this.crude ? 0.14 : 0.35; nu = Math.max(1, Math.ceil(nu * k)); nv = Math.max(1, Math.ceil(nv * k)); } const P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const at = (i, j) => P[j * (nu + 1) + i]; const M = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) M.push(unit(cross(sub(at(Math.min(nu, i + 1), j), at(Math.max(0, i - 1), j)), sub(at(i, Math.min(nv, j + 1)), at(i, Math.max(0, j - 1))))));
    for (const k of thick ? [1, -1] : [1]) { const b = this.size; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const q = j * (nu + 1) + i; const p = P[q]; const n = M[q]; const t = k < 0 ? thick : 0; const [u, v] = uv ? uv(i / nu, j / nv) : [i / nu, j / nv];
      this.v(p[0] - n[0] * t, p[1] - n[1] * t, p[2] - n[2] * t, n[0] * k, n[1] * k, n[2] * k, u, v, k > 0 ? s : back, typeof ao === 'function' ? ao(i / nu, j / nv) : ao); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i; const c = a + nu + 1; if (k > 0) { this.tri(a, a + 1, c + 1); this.tri(a, c + 1, c); } else { this.tri(a, c + 1, a + 1); this.tri(a, c, c + 1); } } }
    if (thick < 0.01 || !this.fine) return; const w = nu + 1; const under = (q) => P[q].map((c, k) => c - M[q][k] * thick); const edge = (a, b) => this.poly([under(a), under(b), P[b], P[a]], back); // or one looks in between the two sides
    for (let i = 0; i < nu; i++) { edge(i, i + 1); edge(nv * w + i + 1, nv * w + i); } for (let j = 0; j < nv; j++) { edge((j + 1) * w, j * w); edge(j * w + nu, (j + 1) * w + nu); }
  }
  ball(x, y, z, r, s, { seg = 12, rows = 6, sy = 1, from = -1, to = 1, ao = 1 } = {}) { if (!this.fine) rows = this.crude ? 3 : Math.max(2, rows >> 1); this.turn(x, y, z, Array.from({ length: rows + 1 }, (_, k) => { const a = (from + ((to - from) * k) / rows) * Math.PI / 2; return [Math.max(0.0005, Math.cos(a) * r), Math.sin(a) * r * sy]; }), s, { seg, cap: false, ao }); }
  // A picture from the sheet of prints on a flat place facing +z, middle at x, y.
  print(x, y, z, w, h, q, s) { this.poly([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], s, [[q.u0, q.v0], [q.u1, q.v0], [q.u1, q.v1], [q.u0, q.v1]]); }
  // The same, wrapped round a post of radius r between two heights; a: its middle, wide: its width in metres.
  wrap(x, z, r, y0, y1, a, wide, q, s) {
    if (this.crude) return; const t = wide / r / 2; const n = Math.max(1, Math.ceil(t * (this.fine ? 16 : 5))); if (!this.fine) r *= 1.035; const b = this.size;
    for (let k = 0; k <= n; k++) { const e = a - t + (2 * t * k) / n; const c = Math.sin(e); const d = Math.cos(e); for (const [y, v] of [[y0, q.v0], [y1, q.v1]]) this.v(x + c * r, y, z + d * r, c, 0, d, q.u0 + ((q.u1 - q.u0) * k) / n, v, s); } for (let k = 0; k < n; k++) { const i = b + k * 2; this.tri(i, i + 2, i + 3); this.tri(i, i + 3, i + 1); }
  }
  // One leaf from P in the direction d, l long and folded along its rib; w: to its side, up: which way it looks. both: seen from below as well.
  leaf(P, d, w, up, l, s, ao, both = false) {
    const wide = l * 0.24; const at = (u, v, sink, n) => this.v(P[0] + d[0] * u * l + w[0] * v * wide - up[0] * sink * l, P[1] + d[1] * u * l + w[1] * v * wide - up[1] * sink * l, P[2] + d[2] * u * l + w[2] * v * wide - up[2] * sink * l, ...n, 1 + u, v, s, ao * (0.7 + 0.3 * u));
    if (!this.fine) { const q = [at(0, 0, 0, up), at(0.5, 1.15, 0, up), at(1, 0, 0.12, up), at(0.5, -1.15, 0, up)]; this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); if (both) this.i.push(q[0], q[2], q[1], q[0], q[3], q[2]); return; }
    for (const k of [1, -1]) { const n = unit([0, 1, 2].map((j) => up[j] - w[j] * k * 0.45)); const q = [at(0, 0, 0, n), at(0.3, k, -0.05, n), at(0.68, k * 0.9, 0, n), at(1, 0, 0.14, n)]; if (k < 0) q.reverse(); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]); if (both) this.i.push(q[0], q[2], q[1], q[0], q[3], q[2]); }
  }
  // Leaves spread over an egg-shaped bush; rng gives the same bush every time.
  leaves(x, y, z, rx, ry, rz, n, size, colors, rng) {
    if (this.crude) { n = Math.ceil(n * 0.08); size *= 3; } else if (!this.fine) { n = Math.ceil(n * 0.45); size *= 1.4; }
    for (let k = 0; k < n; k++) {
      const a = rng.range(0, TAU); const h = rng.range(-0.25, 1); const q = Math.sqrt(Math.max(0, 1 - h * h * 0.96)) * rng.range(0.72, 1); const o = [Math.cos(a) * q, h, Math.sin(a) * q]; const P = [x + o[0] * rx, y + o[1] * ry, z + o[2] * rz];
      const d = unit([o[0] + rng.range(-0.6, 0.6), o[1] + rng.range(-0.1, 0.9), o[2] + rng.range(-0.6, 0.6)]); const w = unit(cross(d, unit([rng.range(-1, 1), rng.range(0.2, 1), rng.range(-1, 1)]))); const up = unit([o[0] * 0.6, 0.7 + o[1] * 0.4, o[2] * 0.6]);
      this.leaf(P, d, w, up, size * rng.range(0.7, 1.3), made(rng.pick(colors), K.LEAF, 0.5), 0.45 + 0.55 * Math.max(0, h), true);
    }
  }
  // A bush clipped to a ball: its leaves lie over each other like scales and show their outside only.
  clipped(x, y, z, r, n, size, colors, rng) {
    if (this.crude) { n = Math.ceil(n * 0.05); size *= 3.6; } else if (!this.fine) { n = Math.ceil(n * 0.5); size *= 1.35; } const any = () => [rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1)];
    for (let k = 0; k < n; k++) {
      const a = rng.range(0, TAU); const h = rng.range(-1, 1); const q = Math.sqrt(1 - h * h); const o = [Math.cos(a) * q, h, Math.sin(a) * q]; const t = any(); const e = t[0] * o[0] + t[1] * o[1] + t[2] * o[2]; const d = unit(t.map((c, i) => c + o[i] * (0.45 - e))); const w = unit(cross(d, unit(o.map((c, i) => c + any()[i] * 0.35))));
      const deep = rng.range(0, 1); const f = r * (1 - 0.16 * deep); const up = unit(o.map((c, i) => c + any()[i] * 0.45)); // what lies deeper is darker
      this.leaf([x + o[0] * f, y + o[1] * f, z + o[2] * f], d, w, up, size * rng.range(0.7, 1.3), made(rng.pick(colors), K.LEAF, 0.42), (0.72 + 0.28 * h) * (1 - 0.5 * deep));
    }
  }
  build() {
    const n = this.size; const b = this.b; const g = new THREE.BufferGeometry(); const put = (name, a, k, part = false) => g.setAttribute(name, new THREE.BufferAttribute(a.slice(0, n * k), k, part)); if (n) spare.push(b);
    put('position', b.p, 3); put('normal', b.q, 4, true); put('put', b.u, 2); put('tint', b.c, 4, true); put('finish', b.f, 4); g.setIndex(n < 65536 ? new THREE.Uint16BufferAttribute(this.i, 1) : new THREE.Uint32BufferAttribute(this.i, 1)); return g;
  }
}
