// Lots along the street: a row follows the building line round a block, neighbours share a wall, and at a corner one lot turns with the street.
import { Path, even } from './fields.js';
import { area } from './shape.js';

const meet = (px, pz, ux, uz, qx, qz, vx, vz) => { const det = ux * vz - uz * vx; if (Math.abs(det) < 1e-6) return null; const t = ((qx - px) * vz - (qz - pz) * vx) / det; return [px + ux * t, pz + uz * t]; };
export function convex(poly) {
  for (let i = 0; i < poly.length; i++) { const [a, b, c] = [poly[i], poly[(i + 1) % poly.length], poly[(i + 2) % poly.length]]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < -1e-6) return false; }
  return true;
}

// The building line round one block. Walking along it, the block is on the right.
export class Front {
  constructor(outline) {
    this.path = new Path(even(outline, 1)); this.len = this.path.len; const P = this.path.pts; const n = P.length - 1; const p = (i) => P[((i % n) + n) % n];
    const dir = (i, j) => { const a = p(i); const b = p(j); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    this.dirs = Array.from({ length: n }, (_, i) => dir(i - 2, i + 2)); this.step = this.len / n;
    // Corners: where the line turns more than 15 degrees within some ten metres. turn is positive when the block's own corner sticks out.
    const turn = Array.from({ length: n }, (_, i) => { const u = dir(i - 5, i); const v = dir(i, i + 5); return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]); });
    this.corners = [];
    for (let i = 0; i < n; i++) {
      const t = Math.abs(turn[i]); if (t < 0.26) continue; let top = true; for (let k = -7; k <= 7 && top; k++) if (k) { const o = Math.abs(turn[(i + k + n) % n]); if (o > t || (o === t && k < 0)) top = false; }
      if (!top) continue;
      const u = dir(i - 9, i - 4); const v = dir(i + 4, i + 9); const a = p(i - 5); const b = p(i + 5); const angle = Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);
      this.corners.push({ s: i * this.step, turn: angle, tip: Math.abs(angle) > 0.2 ? meet(a[0], a[1], u[0], u[1], b[0], b[1], v[0], v[1]) ?? p(i) : p(i), u, v });
    }
  }
  // Point on the line, the direction of the line there (ux, uz) and the direction into the block (nx, nz).
  at(s) {
    const n = this.dirs.length; const k = ((s / this.step) % n + n) % n; const i = Math.floor(k); const f = k - i; const a = this.path.pts[i]; const b = this.path.pts[i + 1]; const d = this.dirs[i]; const e = this.dirs[(i + 1) % n];
    let ux = d[0] + (e[0] - d[0]) * f; let uz = d[1] + (e[1] - d[1]) * f; const l = Math.hypot(ux, uz) || 1e-9; ux /= l; uz /= l;
    return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, ux, uz, nx: -uz, nz: ux };
  }
  // Nearest place on the line, as a distance along it.
  near(x, z) { let best = 0; let bd = Infinity; const P = this.path.pts; for (let i = 0; i < P.length - 1; i++) { const d = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (d < bd) { bd = d; best = i; } } return best * this.step; }
}

// Divides the line into lots. o: width [min, max] or a function of the distance along the line, depth, back (front garden), low (least useful depth), gap [lots, metres] for an opening after so many lots,
// open (chance of leaving a lot open), corner (false: no corner buildings), room(place, max): how far into the block is free from there, and built(x, z): whether something stands there.
export function lots(front, o, rng) {
  const { width, depth, back = 0, low = 6, gap = null, open = 0, corner = true, room, built } = o; const L = front.len; const C = front.corners; const list = []; const D = depth + back; const wide = typeof width === 'function' ? width : () => width;
  // Corner buildings first; they decide where the rows between them begin and end.
  const arms = C.map((c, i) => {
    const before = C.length > 1 ? (c.s - C[(i + C.length - 1) % C.length].s + L) % L : L; const after = C.length > 1 ? (C[(i + 1) % C.length].s - c.s + L) % L : L;
    if (!corner || c.turn < 0.6) return 0;
    return Math.min(D * Math.tan(c.turn / 2), 24, before * 0.48, after * 0.48);
  });
  const fill = (a, b) => {
    const len = b - a; if (len < wide(a)[0] * 0.75) { if (len > 0.5) list.push({ s0: a, s1: b, none: true }); return; }
    const cuts = []; let t = 0; let run = 0; let until = gap ? rng.int(...gap[0]) : Infinity;
    while (t < len) { if (run === until) { cuts.push([gap[1], true]); t += gap[1]; run = 0; until = rng.int(...gap[0]); continue; } const w = rng.range(...wide(a + t)); cuts.push([w, false]); t += w; run++; }
    if (cuts.length > 1 && t - len > cuts[cuts.length - 1][0] * 0.5) t -= cuts.pop()[0];
    if (cuts[cuts.length - 1][1]) t -= cuts.pop()[0];
    const k = len / t; let s = a; for (const [w, none] of cuts) { list.push({ s0: s, s1: s + w * k, none: none || rng.chance(open) }); s += w * k; }
  };
  if (!C.length) fill(0, L);
  C.forEach((c, i) => {
    if (arms[i]) list.push({ s0: c.s - arms[i], s1: c.s + arms[i], c });
    const n = C[(i + 1) % C.length]; const end = i === C.length - 1 ? n.s + L : n.s; fill(c.s + arms[i], end - arms[(i + 1) % C.length]);
  });
  const free = (s, d) => room(front.at(s), d);
  for (const q of list) {
    if (q.none) continue; const a = front.at(q.s0); const b = front.at(q.s1); const w = q.s1 - q.s0;
    if (q.c) {
      const { tip, u, v } = q.c; const inner = meet(a.x, a.z, a.nx, a.nz, b.x, b.z, b.nx, b.nz); if (!inner) continue;
      // Both street sides moved back by the front garden meet in a new tip, which is cut off for a door.
      const A = [a.x + a.nx * back, a.z + a.nz * back]; const B = [b.x + b.nx * back, b.z + b.nz * back]; const T = back ? meet(A[0], A[1], u[0], u[1], B[0], B[1], v[0], v[1]) : tip; if (!T) continue;
      const t = Math.min(1.8, (w / 2) * 0.25); const poly = [A, [T[0] - u[0] * t, T[1] - u[1] * t], [T[0] + v[0] * t, T[1] + v[1] * t], B, inner];
      const deep = Math.min(free(q.s0 + 0.3, D), free(q.s1 - 0.3, D)); let clear = true; for (let k = 1; k < 8; k++) if (built(T[0] + ((inner[0] - T[0]) * k) / 8, T[1] + ((inner[1] - T[1]) * k) / 8)) clear = false;
      if (deep < low + back || !clear || !convex(poly) || area(poly) < 30) continue;
      Object.assign(q, { poly, walls: ['street', 'street', 'street', 'side', 'side'], ok: true, deep: deep - back }); continue;
    }
    let deep = D; const m = Math.max(2, Math.ceil(w / 3)); for (let k = 0; k <= m; k++) deep = Math.min(deep, free(q.s0 + 0.2 + ((w - 0.4) * k) / m, D)); if (deep < low + back) continue;
    const poly = [[a.x + a.nx * back, a.z + a.nz * back], [b.x + b.nx * back, b.z + b.nz * back], [b.x + b.nx * deep, b.z + b.nz * deep], [a.x + a.nx * deep, a.z + a.nz * deep]];
    if (!convex(poly) || area(poly) < 15) continue; Object.assign(q, { poly, walls: ['street', 'side', 'back', 'side'], ok: true, deep: deep - back });
  }
  // Neighbours that touch share a wall.
  list.forEach((q, i) => { const n = list[(i + 1) % list.length]; if (list.length > 1 && q.ok && n.ok) { q.walls[q.c ? 3 : 1] = 'party'; n.walls[n.c ? 4 : 3] = 'party'; } });
  for (const q of list) if (q.ok) { q.mid = front.at((q.s0 + q.s1) / 2); q.front = q.c && Math.hypot(q.poly[3][0] - q.poly[2][0], q.poly[3][1] - q.poly[2][1]) > Math.hypot(q.poly[1][0] - q.poly[0][0], q.poly[1][1] - q.poly[0][1]) ? 2 : 0; }
  return list.filter((q) => q.ok);
}
