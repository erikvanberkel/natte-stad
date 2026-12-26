// What the ground shader wants to know about every metre of the city, as textures: how far it is to the kerb, to the fronts, to the
// edge of the main streets and to the water, which way the paving runs, and what lies around it.
import * as THREE from 'three';
import { contours, streetFields } from '../world/fields.js';
import { S, WORLD } from '../world/surface.js';
import { spend } from './thrift.js';

export const PERIOD = 2.4; // metres after which the paving patterns repeat
const half = typeof Float16Array === 'function' ? (a) => new Uint16Array(new Float16Array(a).buffer) : (a) => Uint16Array.from(a, THREE.DataUtils.toHalfFloat);

export function dataTexture(data, w, h, filter) {
  const wide = data instanceof Float32Array; const t = spend(new THREE.DataTexture(wide ? half(data) : data, w, h, THREE.RGBAFormat, wide ? THREE.HalfFloatType : THREE.UnsignedByteType));
  t.minFilter = t.magFilter = filter; t.generateMipmaps = false; t.needsUpdate = true; return t;
}
const wrap = (s) => s - Math.floor(s / PERIOD) * PERIOD;

// Measures along a line and beside it, for every grid point within reach: put(k, along, right, ux, uz) for the nearest piece so far.
// rank: what counts as near, from the distance to the line.
function measure(grid, pts, closed, reach, best, put, rank = (d) => d) {
  const { w, h, x0, z0 } = grid; const n = pts.length; const m = closed ? n : n - 1; const at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]; const L = [0];
  for (let i = 0; i < m; i++) { const a = at(i); const b = at(i + 1); L.push(L[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const D = Array.from({ length: m + 1 }, (_, i) => { const a = at(i - 1); const b = at(i + 1); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }); // the direction turns smoothly from bend to bend
  const fit = closed ? (Math.max(1, Math.round(L[m] / PERIOD)) * PERIOD) / L[m] : 1; // so that the pattern closes round a block
  for (let i = 0; i < m; i++) {
    const [ax, az] = at(i); const [bx, bz] = at(i + 1); const l = L[i + 1] - L[i]; if (l < 1e-4) continue; const vx = bx - ax; const vz = bz - az; const [p, q] = [D[i], D[i + 1]];
    const i0 = Math.max(0, Math.ceil(Math.min(ax, bx) - reach - x0)); const i1 = Math.min(w - 1, Math.floor(Math.max(ax, bx) + reach - x0)); const j0 = Math.max(0, Math.ceil(Math.min(az, bz) - reach - z0)); const j1 = Math.min(h - 1, Math.floor(Math.max(az, bz) + reach - z0));
    for (let j = j0; j <= j1; j++) for (let e = i0; e <= i1; e++) {
      const px = e + x0 - ax; const pz = j + z0 - az; let t = (px * vx + pz * vz) / (l * l); if (t < -0.5 || t > 1.5) { if (closed || (i > 0 && i < m - 1)) continue; }
      t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(px - vx * t, pz - vz * t); if (d > reach) continue; const k = j * w + e; const r = rank(d); if (r >= best[k]) continue; best[k] = r;
      let ux = p[0]; let uz = p[1]; for (let o = 0; o < 2; o++) { ux = p[0] + (q[0] - p[0]) * t; uz = p[1] + (q[1] - p[1]) * t; t = (px * ux + pz * uz) / (vx * ux + vz * uz || 1e-9); t = t < -0.2 ? -0.2 : t > 1.2 ? 1.2 : t; }
      const c = Math.hypot(ux, uz) || 1; ux /= c; uz /= c; const gx = px - vx * t; const gz = pz - vz * t; put(k, (L[i] + l * t + gx * ux + gz * uz) * fit, gz * ux - gx * uz, ux, uz);
    }
  }
}

export function groundMap(city) {
  const { kerb, front, wet, plot, W, H, raster } = city; const { w, h, x0, z0 } = kerb; const n = w * h;
  // Cycle paths and pavements run on past the mouth of a side street, so the main streets need a kerb of their own.
  const main = streetFields(WORLD, city.streets.filter((s) => s.kind !== 'small')).kerb;
  const field = new Float32Array(n * 4); for (let k = 0; k < n; k++) { field[k * 4] = kerb.v[k]; field[k * 4 + 1] = front.v[k]; field[k * 4 + 2] = main.v[k]; field[k * 4 + 3] = wet.v[k]; }

  // Clinkers and tiles are laid along the middle of their street: metres along, direction, metres to the right.
  const street = new Float32Array(n * 4); let best = new Float32Array(n).fill(1e9); for (let k = 0; k < n; k++) street[k * 4 + 1] = 1;
  for (const s of city.streets) measure(kerb, s.path.pts, !!s.closed, s.half + s.walk + 3, best, (k, along, right, ux, uz) => { const o = k * 4; street[o] = wrap(along); street[o + 1] = ux; street[o + 2] = uz; street[o + 3] = right; }, (d) => d - s.half);
  // Kerb and coping stones follow the edge itself. The last number is the block a place belongs to.
  const edge = new Float32Array(n * 4); best = new Float32Array(n).fill(1e9); const none = city.blocks.length; const plotAt = (i, j) => (i >= 0 && j >= 0 && i < W && j < H ? plot[j * W + i] : 0);
  for (let k = 0; k < n; k++) { const id = plotAt(k % w, Math.floor(k / w)); edge[k * 4 + 1] = 1; edge[k * 4 + 3] = id ? id - 1 : none; }
  for (const l of contours(kerb)) {
    // The land lies to the right of the line. A step into it tells whose pavement this is.
    let owner = none; for (let t = 0; t < 6 && owner === none; t++) { const i = Math.floor((l.pts.length * t) / 6); const a = l.pts[i]; const b = l.pts[(i + 1) % l.pts.length]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const m of [4, 5.5, 7]) { const id = plotAt(Math.floor(a[0] - ((b[1] - a[1]) / d) * m - x0), Math.floor(a[1] + ((b[0] - a[0]) / d) * m - z0)); if (id) { owner = id - 1; break; } } }
    measure(kerb, l.pts, l.closed, 8, best, (k, along, right, ux, uz) => { const o = k * 4; edge[o] = wrap(along); edge[o + 1] = ux; edge[o + 2] = uz; edge[o + 3] = owner; });
  }
  const own = (k) => edge[k * 4 + 3]; const water = new Float32Array(n).fill(1.8);
  for (const l of contours(wet)) measure(kerb, l.pts, l.closed, 1.8, water, (k, along, right, ux, uz) => { if (kerb.v[k] < 1.5) return; const o = k * 4; const id = own(k); edge[o] = wrap(along); edge[o + 1] = ux; edge[o + 2] = uz; edge[o + 3] = id; });

  // Shade under walls, and fallen leaves round the trees.
  const wall = new Float32Array(n).fill(9);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (raster[j * W + i] === S.BUILDING) { const k = j * w + i; wall[k] = wall[k + 1] = wall[k + w] = wall[k + w + 1] = 0; }
  const D = Math.SQRT2; for (let j = 1; j < h; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; wall[k] = Math.min(wall[k], wall[k - 1] + 1, wall[k - w] + 1, wall[k - w - 1] + D, wall[k - w + 1] + D); }
  for (let j = h - 2; j >= 0; j--) for (let i = w - 2; i > 0; i--) { const k = j * w + i; wall[k] = Math.min(wall[k], wall[k + 1] + 1, wall[k + w] + 1, wall[k + w + 1] + D, wall[k + w - 1] + D); }
  const around = new Uint8Array(n * 4); for (let k = 0; k < n; k++) around[k * 4] = 255 * Math.exp(-wall[k] / 1.7);
  for (const t of city.trees) { const R = 2.6 + 1.6 * t.s; const cx = t.x - x0; const cz = t.z - z0; for (let j = Math.max(0, Math.ceil(cz - R)); j <= Math.min(h - 1, cz + R); j++) for (let i = Math.max(0, Math.ceil(cx - R)); i <= Math.min(w - 1, cx + R); i++) { const d = Math.hypot(i - cx, j - cz) / R; if (d < 1) { const o = (j * w + i) * 4 + 1; around[o] = Math.min(255, around[o] + 210 * (1 - d) ** 1.3); } } }
  return { field: dataTexture(field, w, h, THREE.LinearFilter), street: dataTexture(street, w, h, THREE.NearestFilter), edge: dataTexture(edge, w, h, THREE.NearestFilter), around: dataTexture(around, w, h, THREE.LinearFilter), way: (x, z) => { const o = (Math.round(z - z0) * w + Math.round(x - x0)) * 4; const l = Math.hypot(street[o + 1], street[o + 2]) || 1; return [street[o + 1] / l, street[o + 2] / l]; }, w, h };
}
