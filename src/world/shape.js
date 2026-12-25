// Outlines on the ground: [[x, z], ...], clockwise on a map with north up.
// Side i runs from corner i to corner i + 1. Seen from inside, its outward normal is (dz, -dx).
import { clamp } from '../core/util.js';

// Same turn as Geo.box: at yaw 0 the width runs along x and the depth along z.
export function rect(x, z, w, d, yaw = 0) {
  const s = Math.sin(yaw); const c = Math.cos(yaw);
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]);
}
// Unit vector along the side a to b, its length and its outward normal.
export function side(a, b) {
  const dx = b[0] - a[0]; const dz = b[1] - a[1]; const len = Math.hypot(dx, dz) || 1e-9;
  return { ux: dx / len, uz: dz / len, len, nx: dz / len, nz: -dx / len };
}
// Positive for an outline that goes the right way round.
export function area(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) { const [ax, az] = poly[i]; const [bx, bz] = poly[(i + 1) % poly.length]; s += ax * bz - bx * az; }
  return s / 2;
}
export function centre(poly) {
  let x = 0; let z = 0;
  for (const p of poly) { x += p[0]; z += p[1]; }
  return [x / poly.length, z / poly.length];
}
export function inside(poly, x, z) {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, az] = poly[i]; const [bx, bz] = poly[j];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
  }
  return odd;
}
// A convex outline with every side moved in by d (or by d[i]), or null when nothing is left of it.
export function inset(poly, d) {
  const n = poly.length; const lines = poly.map((p, i) => { const s = side(p, poly[(i + 1) % n]); const k = Array.isArray(d) ? d[i] : d; return { x: p[0] - s.nx * k, z: p[1] - s.nz * k, ...s }; });
  const out = lines.map((b, i) => {
    const a = lines[(i + n - 1) % n]; const det = a.ux * b.uz - a.uz * b.ux;
    if (Math.abs(det) < 1e-6) return [b.x, b.z];
    const t = ((b.x - a.x) * b.uz - (b.z - a.z) * b.ux) / det;
    return [a.x + a.ux * t, a.z + a.uz * t];
  });
  for (let i = 0; i < n; i++) { const [ax, az] = out[i]; const [bx, bz] = out[(i + 1) % n]; if ((bx - ax) * lines[i].ux + (bz - az) * lines[i].uz < 0.05) return null; }
  return out;
}
// Distance from a point to the segment a to b, and how far along it the nearest point is (0 to 1).
export function toSegment(x, z, ax, az, bx, bz) {
  const dx = bx - ax; const dz = bz - az; const l = dx * dx + dz * dz;
  const t = l > 0 ? clamp(((x - ax) * dx + (z - az) * dz) / l, 0, 1) : 0;
  return { d: Math.hypot(x - ax - dx * t, z - az - dz * t), t };
}
