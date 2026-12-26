// Roofs, and what stands on them.
import { BACK, BOTTOM, Face, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { centre, inset, inside, side } from '../world/shape.js';
import { IRON, LEAD, STEEL, chimney, stone, wood } from './parts.js';
import { smoke } from './living.js';

const { CONCRETE, GRAVEL, OLD, PLAIN, SLATE, STEEL: RIBBED, TILES } = CLOTH;
export const TILE = [0x8e5340, 0x7e4a3a, 0x9a6048, 0x3c3f44, 0x4a4540, 0x70443a].map((c) => skin(c, TILES, 0.8));
export const SLATES = [0x4a5058, 0x3f454c, 0x565a5e].map((c) => skin(c, SLATE, 0.6));
const RED = skin(0xff3a2a, PLAIN, 0.4, 0, -5);
const at = ([x, z], y) => [x, y, z];

// Moves the sides in like inset(), but lets a cut-off corner disappear on the way.
export function shrink(poly, d) {
  const q = inset(poly, d); const n = poly.length; if (q || n < 5) return q; const S = poly.map((p, i) => side(p, poly[(i + 1) % n])); const k = S.reduce((m, s, i) => (s.len < S[m].len ? i : m), 0);
  const a = S[(k + n - 1) % n]; const b = S[(k + 1) % n]; const det = a.ux * b.uz - a.uz * b.ux; if (Math.abs(det) < 0.1) return null;
  const [p, e] = [poly[k], poly[(k + 1) % n]]; const t = ((e[0] - p[0]) * b.uz - (e[1] - p[1]) * b.ux) / det; return shrink([[p[0] + a.ux * t, p[1] + a.uz * t], ...Array.from({ length: n - 2 }, (_, i) => poly[(k + 2 + i) % n])], d);
}

// Slopes that rise from every side of an outline until they meet, or until they have risen by most.
export function hip(o, poly, y, pitch, s, most = Infinity) {
  let P = poly; let v = y;
  for (let guard = 0; P && P.length > 2 && guard < 9; guard++) {
    const n = P.length; const S = P.map((p, i) => side(p, P[(i + 1) % n])); const speed = P.map((_, i) => { const a = S[(i + n - 1) % n]; const b = S[i]; const k = 1 + a.nx * b.nx + a.nz * b.nz; return [-(a.nx + b.nx) / k, -(a.nz + b.nz) / k]; });
    let t = (most - (v - y)) / pitch; S.forEach((q, i) => { const a = speed[i]; const b = speed[(i + 1) % n]; const r = (b[0] - a[0]) * q.ux + (b[1] - a[1]) * q.uz; if (r < -1e-6) t = Math.min(t, -q.len / r); });
    const Q = P.map((p, i) => [p[0] + speed[i][0] * t, p[1] + speed[i][1] * t]); const w = v + t * pitch;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; o.poly([at(P[j], v), at(P[i], v), at(Q[i], w), at(Q[j], w)], s); }
    P = Q.filter((p, i) => Math.hypot(p[0] - Q[(i + 1) % n][0], p[1] - Q[(i + 1) % n][1]) > 0.02); v = w; if (v - y > most - 0.01) return { poly: P, y: v };
  }
  return { poly: null, y: v };
}

// Two slopes with a ridge from the middle of one side to the middle of the one opposite. first: a side the ridge does not touch.
export function ridge(c, b, first, pitch, s, o = {}) {
  const P = b.poly; const y = b.y + b.h; const S = [0, 1, 2, 3].map((k) => side(P[(first + k) % 4], P[(first + k + 1) % 4])); const p = (k) => P[(first + k) % 4]; const mid = (k) => [(p(k)[0] + p(k + 1)[0]) / 2, (p(k)[1] + p(k + 1)[1]) / 2];
  const rise = ((S[1].len + S[3].len) / 4) * pitch; const M = [mid(1), mid(3)]; const over = o.over ?? 0.3; const party = (k) => b.walls[(first + k) % 4] === 'party';
  for (const k of [0, 2]) {
    const q = S[k]; const e = party(k) ? 0 : over; const down = e * pitch; const right = [p(k)[0] + q.nx * e, p(k)[1] + q.nz * e]; const left = [p(k + 1)[0] + q.nx * e, p(k + 1)[1] + q.nz * e]; const [near, far] = k ? [M[0], M[1]] : [M[1], M[0]];
    c.big.poly([at(left, y - down), at(right, y - down), at(near, y + rise), at(far, y + rise)], s); if (e) c.big.poly([at(right, y - down - 0.02), at(left, y - down - 0.02), at(p(k + 1), y - 0.02), at(p(k), y - 0.02)], wood(0xd8d2c4), 0.5);
  }
  const dx = M[1][0] - M[0][0]; const dz = M[1][1] - M[0][1]; const l = Math.hypot(dx, dz);
  const end = (m, d) => at([m[0] + (dx / l) * d, m[1] + (dz / l) * d], y + rise + 0.02); c.big.bar(end(M[0], party(1) ? 0 : -0.02), end(M[1], party(3) ? 0 : 0.02), 0.26, s, 0.16); // its ends stick out of the wall, not into the neighbour
  return { rise, pitch: rise / ((S[1].len + S[3].len) / 4), M, ux: dx / l, uz: dz / l, len: l, y: y + rise };
}
// The wall under the end of such a roof, with a small window when somebody can see it, and one more above that when there is room.
export function endWall(f, rise, look, window) {
  const a = f.len / 2; const plain = { ...look, w: 0, eaves: 0 }; const one = { ...look, w: 0.8, h: 1.1, across: 2, up: 1, transom: 0.62, above: 2, lift: 0, eaves: 0, single: true }; const y = f.h;
  const cut = window && rise > 4 ? 2.5 : rise; const s = (a * cut) / rise; const lower = cut < rise ? [[f.len - s, y + cut], [s, y + cut]] : [[a, y + rise]];
  f.shape([[0, y], [f.len, y], ...lower], window ? one : plain, a - 1.2, y + 0.3, a + 1.2, y + Math.min(rise * 0.75, 2.4)); if (cut < rise) f.shape([[s, y + cut], [f.len - s, y + cut], [a, y + rise]], { ...one, w: 0.55, h: 0.72, transom: 0 }, a - 0.8, y + cut, a + 0.8, y + cut + 1.1);
}

// A steep lower part all round except against neighbours, and a nearly flat top.
export function mansard(c, b, slate, h = 2.7, look) {
  const y = b.y + b.h; const d = b.walls.map((w) => (w === 'party' ? 0 : 0.85)); const top = inset(b.poly, d) ?? b.poly; const n = b.poly.length;
  b.poly.forEach((p, i) => {
    const j = (i + 1) % n; if (b.walls[i] !== 'party') { c.big.poly([at(b.poly[j], y), at(p, y), at(top[i], y + h), at(top[j], y + h)], slate); const f = new Face(c, top[i], top[j], y + h, 0); f.box(c.big, -0.05, -0.06, -0.1, f.len + 0.05, 0.14, 0.12, LEAD, BACK, 0.8); return; }
    // Fire wall between neighbours.
    const f = new Face(c, p, b.poly[j], y, h + 0.35); const a = b.walls[(i + n - 1) % n] === 'party' ? 0 : 0.7; const e = b.walls[j] === 'party' ? 0 : 0.7; f.shape([[0, 0], [f.len, 0], [f.len - a, f.h], [e, f.h]], { ...look, w: 0, eaves: 0 }, 0, 0, f.len, f.h); f.box(c.big, e, f.h - 0.02, -0.26, f.len - a, f.h + 0.08, 0.02, stone(0x9a9488), 0, 0.8); f.box(c.big, e, 0, -0.24, f.len - a, f.h, -0.23, skin(look.color, OLD), 63 - BACK);
  });
  hip(c.big, top, y + h, 0.1, LEAD); return { top, y: y + h, pitch: h / 0.85 };
}

export function flat(c, b, look, o = {}) {
  const y = b.y + b.h; const low = o.low ?? 0.5; const inner = inset(b.poly, 0.3); if (!inner) return null; const n = b.poly.length; const s = skin(look.color, look.cloth === CLOTH.PAINTED ? PLAIN : look.cloth, 0.9); const cap = o.cap ?? stone(0x9d978a);
  c.big.poly([...inner].reverse().map((p) => at(p, y - low)), o.floor ?? skin(0x6b6a66, GRAVEL, 0.95));
  b.poly.forEach((p, i) => { const j = (i + 1) % n; const q = side(p, b.poly[j]); const e = 0.05; const P = [p[0] + (q.nx - q.ux) * e, p[1] + (q.nz - q.uz) * e]; const Q = [b.poly[j][0] + (q.nx + q.ux) * e, b.poly[j][1] + (q.nz + q.uz) * e]; const [A, B] = [inner[i], inner[j]]; c.big.quad(...at(A, y - low), ...at(B, y - low), ...at(B, y + 0.02), ...at(A, y + 0.02), -q.nx, 0, -q.nz, s, 0.55, 1); c.big.poly([at(Q, y + 0.07), at(P, y + 0.07), at(A, y + 0.07), at(B, y + 0.07)], cap); c.big.quad(...at(Q, y - 0.03), ...at(P, y - 0.03), ...at(P, y + 0.07), ...at(Q, y + 0.07), q.nx, 0, q.nz, cap, 0.8); c.big.quad(...at(A, y + 0.02), ...at(B, y + 0.02), ...at(B, y + 0.07), ...at(A, y + 0.07), -q.nx, 0, -q.nz, cap); c.big.poly([at(P, y - 0.03), at(Q, y - 0.03), at(b.poly[j], y - 0.03), at(p, y - 0.03)], cap, 0.6); });
  return { poly: inner, y: y - low };
}

// Lift housing, machinery, vents, skylights and aerials on a flat roof.
export function clutter(c, b, roof, rng, { lift = false, machines = 0, chimneys = 0, rail = false, solar = false } = {}) {
  const { poly, y } = roof; const zone = shrink(poly, 1.3); if (!zone) return; const q = b.poly.map((p, i) => side(p, b.poly[(i + 1) % b.poly.length])).sort((a, d) => d.len - a.len)[0]; const { ux, uz } = q; const [mx, mz] = centre(poly); const used = [];
  const place = (r) => { for (let k = 0; k < 14; k++) { const s = rng.range(-0.5, 0.5) * q.len; const t = rng.range(-9, 9); const x = mx + ux * s - uz * t; const z = mz + uz * s + ux * t; if (inside(zone, x, z) && used.every(([a, d, e]) => Math.hypot(a - x, d - z) > e + r)) { used.push([x, z, r]); return Face.stand(c, x, z, y, ux, uz); } } return null; };
  const o = c.big; const paint = skin(0x8f9492, PLAIN, 0.7); let g;
  if (lift) { used.push([mx, mz, 2.6]); g = Face.stand(c, mx, mz, y, ux, uz); const s = skin(rng.pick([0x8a8d8a, 0x9c968a, 0x6f7476]), CONCRETE, 0.9); g.box(o, -2, 0, -1.6, 2, 2.9, 1.6, s, BOTTOM, 0.7); g.box(o, -2.15, 2.9, -1.75, 2.15, 3.06, 1.75, stone(0x7c7f7e), 0, 0.8); g.box(o, -1.4, 0.05, 1.6, -0.5, 2.05, 1.63, wood(0x4a5a5e)); for (let i = 0; i < 6; i++) g.box(c.small, 0.3, 0.9 + i * 0.2, 1.6, 1.6, 1.02 + i * 0.2, 1.68, paint); mast(g, 1.4, 3.06, 1, rng.range(2.5, 5), rng); }
  for (let i = 0; i < machines; i++) if ((g = place(1.3))) { const w = rng.range(0.9, 1.7); const h = rng.range(0.8, 1.3); for (const k of [-1, 1]) g.box(o, k * w * 0.7 - 0.06, 0, -0.5, k * w * 0.7 + 0.06, 0.2, 0.5, IRON, BOTTOM); g.box(o, -w, 0.2, -0.6, w, 0.2 + h, 0.6, paint, 0, 0.7); for (const k of w > 1.2 ? [-0.5, 0.5] : [0]) { g.post(o, k * w, 0.2 + h, 0, 0.4, 0.4, 0.1, 10, skin(0x3a3e40, PLAIN, 0.6)); } g.box(c.small, -w * 0.9, 0.35, 0.6, w * 0.9, 0.1 + h, 0.62, skin(0x4a4f52, RIBBED, 0.6, 0.4)); g.box(o, w, 0.35, -0.22, w + 1.2, 0.75, 0.22, STEEL, 0, 0.8); }
  for (let i = 0; i < chimneys; i++) if ((g = place(0.8))) smoke(c, chimney(c, g.ox, g.oz, y - 0.1, rng.range(1.3, 2), ux, uz, skin(0x6e4438, OLD), rng.range(0.8, 1.5)));
  for (let i = 0; i < 2 + Math.floor(q.len / 9); i++) if ((g = place(0.5))) { if (rng.chance(0.5)) { g.post(o, 0, 0, 0, 0.09, 0.09, 0.6, 7, STEEL); g.post(o, 0, 0.6, 0, 0.19, 0.05, 0.16, 7, STEEL); } else { g.box(o, -0.55, 0, -0.55, 0.55, 0.28, 0.55, stone(0xb8b6b0), BOTTOM, 0.7); g.box(o, -0.45, 0.28, -0.45, 0.45, 0.42, 0.45, skin(0xa8bcc4, PLAIN, 0.12, 0.2, -0.35), BOTTOM); } }
  if (solar) for (let i = 0; i < 5; i++) if ((g = place(1.1))) { g.poly(o, [[-0.85, 0.15, 0.5], [0.85, 0.15, 0.5], [0.85, 0.65, -0.5], [-0.85, 0.65, -0.5]], skin(0x14202e, PLAIN, 0.15, 0.4)); g.poly(o, [[0.85, 0.1, -0.52], [-0.85, 0.1, -0.52], [-0.85, 0.65, -0.52], [0.85, 0.65, -0.52]], paint, 0.7); }
  if (!lift && rng.chance(0.6) && (g = place(0.4))) mast(g, 0, 0, 0, rng.range(2, 3.4), rng);
  if (rail) poly.forEach((p, i) => { const n = poly[(i + 1) % poly.length]; c.iron.sheet(p[0], y + 0.5, p[1], n[0], y + 0.5, n[1], 0.95, STEEL, 3); });
}
// An aerial with its little cross bars.
function mast(g, u, v, w, h, rng) { const o = g.c.big; g.post(o, u, v, w, 0.025, 0.018, h, 4, STEEL, false); for (let i = 0; i < 4; i++) { const k = h * (0.62 + i * 0.1); const l = 0.55 - i * 0.09; g.box(o, u - l, v + k, w - 0.01, u + l, v + k + 0.02, w + 0.01, STEEL, 0); } if (rng.chance(0.4)) { g.post(g.c.small, u + 0.05, v + h * 0.4, w + 0.12, 0.32, 0.05, 0.12, 9, skin(0xd8dad8, PLAIN, 0.5)); } }
export function beacon(g, v, h) { const o = g.c.big; g.post(o, 0, v, 0, 0.16, 0.05, h, 6, STEEL); g.box(o, -0.12, v + h, -0.12, 0.12, v + h + 0.24, 0.12, RED, 0); g.box(o, -0.1, v + h * 0.55, -0.1, 0.1, v + h * 0.55 + 0.18, 0.1, RED, 0); }

// Strips with a steep glazed side and a sloping one.
export function saw(c, b, metal) {
  const y = b.y + b.h; const q = side(b.poly[b.front], b.poly[(b.front + 1) % b.poly.length]); const [mx, mz] = centre(b.poly); const T = b.poly.map(([x, z]) => (x - mx) * q.ux + (z - mz) * q.uz); const lo = Math.min(...T); const hi = Math.max(...T); const n = Math.max(1, Math.round((hi - lo) / 6)); const step = (hi - lo) / n; const rise = Math.min(2.2, step * 0.36);
  const cut = (poly, t, keep) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i]; const d = poly[(i + 1) % poly.length]; const s = ((a[0] - mx) * q.ux + (a[1] - mz) * q.uz - t) * keep; const e = ((d[0] - mx) * q.ux + (d[1] - mz) * q.uz - t) * keep; if (s >= 0) out.push(a); if ((s > 0) !== (e > 0) && s !== e) out.push([a[0] + ((d[0] - a[0]) * s) / (s - e), a[1] + ((d[1] - a[1]) * s) / (s - e)]); } return out; };
  const pane = skin(0x9fb4bc, PLAIN, 0.15, 0.2, -0.5); const frame = skin(0x4a5254, PLAIN, 0.5); const wall = skin(b.color, RIBBED, 0.6, 0.3);
  for (let i = 0; i < n; i++) {
    const t0 = lo + i * step; const strip = cut(cut(b.poly, t0, 1), t0 + step, -1); if (strip.length < 3) continue; const hgt = ([x, z]) => y + 0.12 + rise * Math.min(1, Math.max(0, ((x - mx) * q.ux + (z - mz) * q.uz - t0) / (step * 0.94)));
    c.big.poly([...strip].reverse().map((p) => at(p, hgt(p))), metal);
    // The glazed side stands at the high end; the ends of a strip are closed with steel.
    strip.forEach((p, k) => { const d = strip[(k + 1) % strip.length]; const a = hgt(p); const e = hgt(d); if (a - y < 0.13 && e - y < 0.13) return; const s = side(p, d); const glazed = Math.min(a, e) - y > rise * 0.9 && s.len > 2; const top = y + rise + 0.1; c.big.poly([at(d, y), at(p, y), at(p, glazed ? top : a), at(d, glazed ? top : e)], glazed ? pane : wall); if (glazed) { const f = new Face(c, p, d, y, 0); for (let u = 0; u <= f.len + 0.01; u += f.len / Math.round(f.len / 1.3)) f.box(c.big, u - 0.04, 0.1, 0, u + 0.04, rise + 0.1, 0.06, frame, BACK | TOP | BOTTOM); f.box(c.big, 0, rise + 0.02, -0.1, f.len, rise + 0.2, 0.14, frame, BACK, 0.7); f.box(c.big, 0, 0, 0, f.len, 0.2, 0.1, frame, BACK); } });
  }
}
