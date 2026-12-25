// Wheels, standing where they belong on the vehicle. The shader spins and steers them, so uv holds their axle (see VERT in paint.js).
import * as THREE from 'three';
import { K } from './paint.js';
import { Patch, outline, steps } from './carskin.js';

const both = (p) => [...p, ...p.slice().reverse().filter(([a]) => a).map(([a, b]) => [-a, b])];
// n: spokes. holes: outlines across and out from the hub, in parts of the rim, with the angle they stand at and how round they are.
const RIMS = {
  five: { n: 5, holes: [[both([[0.075, 0.3], [0.42, 0.76], [0.36, 0.87], [0, 0.925]]), 0, 0.1]], dish: 0.03 },
  seven: { n: 7, holes: [[both([[0.05, 0.36], [0.3, 0.8], [0.24, 0.88], [0, 0.915]]), 0, 0.08]], dish: 0.022 },
  ten: { n: 10, holes: [[both([[0.03, 0.34], [0.2, 0.84], [0.15, 0.895], [0, 0.92]]), 0, 0.05]], dish: 0.03 },
  twin: { n: 5, holes: [[both([[0.055, 0.29], [0.325, 0.8], [0.27, 0.89], [0, 0.93]]), 0, 0.07], [both([[0.015, 0.36], [0.075, 0.85], [0, 0.88]]), 0.5, 0.03]], dish: 0.045 },
  fan: { n: 16, holes: [[both([[0.018, 0.4], [0.115, 0.85], [0, 0.9]]), 0, 0.03]], dish: 0.02 },
  steel: { n: 9, holes: [[both([[0.055, 0.62], [0.085, 0.7], [0.05, 0.78], [0, 0.79]]).concat([[0, 0.6]]), 0, 0.06]], dish: 0.05, cap: 0.42 },
  truck: { n: 8, holes: [[both([[0.06, 0.6], [0.1, 0.7], [0.06, 0.8], [0, 0.82]]).concat([[0, 0.58]]), 0, 0.08]], dish: 0.06, nuts: 0.36 },
};
const RUBBER = { color: 0x242527, rough: 0.85, kind: K.TYRE }; const BARREL = { color: 0x2a2c2e, rough: 0.6, metal: 0.5, kind: K.RIM, ao: 0.3 }; const DARK = { color: 0x08090a, rough: 1, kind: K.RIM, ao: 0.15 }; const CAP = { color: 0xb9bec1, rough: 0.25, metal: 0.9, kind: K.RIM };

// Far away a wheel is two discs with eight corners, and of the tread between them only the lower half.
function plainWheel(skin, x, y, z, w, r, R, tyre, metal) {
  const ring = (d, q, n, o) => steps(0, 1, 8).map((t) => { const [c, s] = [Math.cos(t * 2 * Math.PI), Math.sin(t * 2 * Math.PI)]; return skin.vert([x + d, y + c * q, z + s * q], n ? [n, 0, 0] : [0, c, s], o); });
  const [a, b, c, e, f, g] = [ring(0, r, 1, tyre), ring(0, R, 1, tyre), ring(0, R, 1, metal), ring(-w, r, -1, tyre), ring(0, r, 0, tyre), ring(-w, r, 0, tyre)]; const hub = skin.vert([x, y, z], [1, 0, 0], metal);
  for (let k = 0; k < 8; k++) { skin.tri(a[k], a[k + 1], b[k + 1]); skin.tri(a[k], b[k + 1], b[k]); skin.tri(hub, c[k], c[k + 1]); if (k > 1 && k < 6) { skin.tri(g[k], g[k + 1], f[k + 1]); skin.tri(g[k], f[k + 1], f[k]); } if (k && k < 7) skin.tri(e[0], e[k + 1], e[k]); }
}

// One wheel on the left and, unless single, its twin on the right. x: middle of the tyre, r: radius, w: width, rim: radius of the rim in parts of r.
export function wheel(skin, { x, z, r = 0.33, w = 0.2, rim = 0.64, look = 'five', color = 0xa9aeb2, rough = 0.28, metal = 0.85, steer = false, disc = true, brake = 0x2c2e30, pivot = z, single = false }, lod = 0) {
  const from = skin.size; const start = skin.i.length; const R = r * rim; const h = w / 2; const d = RIMS[look]; const seg = [44, 20, 12][lod]; const metalwork = { color, rough, metal, kind: K.RIM };
  if (lod > 2) { plainWheel(skin, x + h + 0.015, r, z, w, r, R, { ...RUBBER, kind: K.PLAIN }, { color: color >> 1 & 0x7f7f7f, rough: 0.5, metal: 0.3 }); skin.mirror(from, start); return; } // half of a rim is holes
  skin.place(new THREE.Matrix4().makeTranslation(x, r, z), () => {
    const side = lod ? [[h, (R + r) / 2], [h - 0.02, r - 0.004]] : [[h - 0.002, R + 0.018], [h + 0.002, (R + r) / 2], [h - 0.004, r - 0.024], [h - 0.02, r - 0.005]];
    if (lod < 2) skin.turn(lod ? [[-h * 0.5, R - 0.02], [h - 0.006, R - 0.015], [h - 0.004, R + 0.002, metalwork]] : [[-h * 0.6, R - 0.02], [h - 0.03, R - 0.02], [h - 0.006, R - 0.012, metalwork], [h - 0.004, R + 0.002, metalwork]], BARREL, seg);
    skin.turn([[h - 0.012, R], ...side, [h * 0.6, r], [-h * 0.6, r], ...(lod ? [[-h, r - 0.05], [-h + 0.03, 0.001]] : [[-h, r - 0.03], [-h, R]])], RUBBER, seg); // nobody looks at the inner side
    skin.turn([[-h * 0.55, 0.001], [-h * 0.55, R]], DARK, seg >> 1);
    if (lod === 2) { // spokes as light and dark wedges, less far apart than they are close by
      const n = Math.min(10, d.n) * 2; const pale = { ...metalwork, ao: 0.85 }; const deep = d.cap || d.nuts ? pale : { ...DARK, color: 0x1a1c1e, ao: 0.5 }; const c = skin.vert([h - 0.03, 0, 0], [1, 0, 0], pale); for (let k = 0; k < n; k++) { const f = k % 2 ? deep : pale; const e = [k, k + 1].map((q) => { const a = (q / n) * 2 * Math.PI; return skin.vert([h - 0.015, Math.cos(a) * R, Math.sin(a) * R], [1, 0, 0], f); }); skin.tri(k % 2 ? skin.vert([h - 0.03, 0, 0], [1, 0, 0], f) : c, e[0], e[1]); }
      if (d.cap) skin.turn([[h - 0.01, 0.001], [h - 0.02, d.cap * R]], CAP, 8);
      return;
    }
    // One spoke with half a hole on either side, repeated round the hub.
    const part = Math.PI * 2 / d.n; const face = (v) => h - 0.008 - d.dish * (1 - Math.min(1, Math.max(0, (v - 0.2) / 0.72)) ** 1.7) + (v < 0.17 ? 0.012 * (1 - (v / 0.17) ** 4) : 0);
    const c = new Patch((u, v) => [face(v), Math.cos(u) * v * R, -Math.sin(u) * v * R], steps(-part / 2, part / 2, lod ? 2 : 6), () => (lod ? [0.02, 0.17, 0.35, 0.7, 0.97] : [0.02, 0.1, 0.16, 0.2, 0.32, 0.45, 0.6, 0.75, 0.88, 0.97]), lod ? 0.006 : 0.0012);
    const holes = d.holes.reduce((m, [poly, turn, k]) => { const f = outline(poly, k); for (const s of turn ? [-turn, turn] : [0]) m |= c.cut((p, u, v) => { const a = u + s * part; return f(Math.sin(a) * v, Math.cos(a) * v) * R; }); return m; }, 0);
    const spoke = { p: [], n: [], i: [] }; const add = { i: spoke.i, get size() { return spoke.p.length; }, vert(p, n) { spoke.p.push(p); spoke.n.push(n); return spoke.p.length - 1; }, tri(a, b, e) { if (a !== b && b !== e && a !== e) spoke.i.push(a, b, e); } };
    c.emit(add, (m) => !(m & holes), metalwork, { single: true }); const wallAt = spoke.p.length; if (!lod) c.wall(add, (m) => m & holes, (p) => [p[0] - 0.022, p[1], p[2]], metalwork, true);
    for (let k = 0; k < d.n; k++) { const a = k * part; const cs = Math.cos(a); const sn = Math.sin(a); const base = skin.size; const t = ([X, Y, Z]) => [X, Y * cs - Z * sn, Y * sn + Z * cs]; spoke.p.forEach((p, i) => skin.vert(t(p), t(spoke.n[i]), i < wallAt ? metalwork : { ...metalwork, ao: 0.45 })); for (let i = 0; i < spoke.i.length; i += 3) skin.tri(base + spoke.i[i], base + spoke.i[i + 1], base + spoke.i[i + 2]); }
    if (d.cap) skin.turn([[h - 0.012, 0.001], [h - 0.014, d.cap * R * 0.7], [h - 0.03, d.cap * R], [h - 0.06, d.cap * R]], CAP, lod ? 12 : 24);
    if (lod) return;
    const ring = d.nuts ?? 0.27; const count = d.nuts ? 10 : 5; for (let k = 0; k < count; k++) { const a = (k / count) * 2 * Math.PI; const y = Math.cos(a) * ring * R; const q = Math.sin(a) * ring * R; const f = face(ring) + (d.nuts ? 0.012 : 0.002); skin.place(new THREE.Matrix4().makeTranslation(0, y, q), () => skin.turn([[f, 0.001], [f, d.nuts ? 0.014 : 0.009], [f - 0.02, d.nuts ? 0.014 : 0.009]], { color: d.nuts ? 0x8d9194 : 0x3b3e41, rough: 0.4, metal: 0.8, kind: K.RIM }, 6)); }
    if (disc) {
      skin.turn([[h - 0.085, 0.001], [h - 0.085, R * 0.8], [h - 0.105, R * 0.8]], { color: 0x8b8f92, rough: 0.3, metal: 0.9, kind: K.RIM, ao: 0.6 }, 28);
      skin.box(h - 0.09, R * 0.42, -R * 0.5, 0.06, R * 0.7, R * 0.34, 0.012, { color: brake, rough: 0.5, kind: K.FORK, ao: 0.6 }, 0, 0.8, 0);
    }
  });
  skin.tag(from, pivot, steer ? r : -r, (z - pivot) * 2); if (!single) skin.mirror(from, start);
}
