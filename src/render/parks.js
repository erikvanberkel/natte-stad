// What grows in the park, on the round green and round the tower: beds, shrubs, hedges behind the benches and reeds along the pond.
// And the open country beyond the dyke, where nobody can go: rows of poplars and pollard willows along the ditches.
import { clamp, dist, lerp, makeRng } from '../core/util.js';
import { Path, even } from '../world/fields.js';
import { inside } from '../world/shape.js';
import { CURB, S } from '../world/surface.js';
import { FLOWERS, LOOK, bloom, hedge, slab } from './gardens.js';
import { blockAt } from './places.js';

const G = CURB; const TURN = 2 * Math.PI;
// The noise of the shaders. The shore of the pond is drawn with it (see water.js), and reeds should stand right on it.
const fract = (v) => v - Math.floor(v);
const h12 = (x, y) => { let a = fract(x * 0.1031); let b = fract(y * 0.1031); let c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fract((a + b) * c); };
const vnoise = (x, y) => { const i = Math.floor(x); const j = Math.floor(y); let u = x - i; let v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h12(i, j), h12(i + 1, j), u), lerp(h12(i, j + 1), h12(i + 1, j + 1), u), v); };
// Metres from the shore into the water.
const shore = (p, x, z) => (1 - Math.hypot((x - p.x) / p.rx, (z - p.z) / p.rz)) * Math.min(p.rx, p.rz) + (vnoise(x * 0.45, z * 0.45) - 0.62) * 2.6 + (vnoise(x * 2.3, z * 2.3) - 0.5) * 0.5;

export function parks(tools) {
  const { city } = tools; const at = (kind) => city.blocks.filter((b) => b.kind === kind); const benches = city.props.filter((p) => p.kind === 'bench'); const near = (b) => benches.filter((p) => p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 && city.surface(p.x, p.z) === S.GRASS);
  for (const p of city.landmarks) if (p.kind === 'pond') bank(tools, p, benches);
  for (const b of at('park')) { for (const p of near(b)) seat(tools, p, 'privet'); beds(tools, b); clumps(tools, b, 26); feet(tools, b, 0.3); }
  for (const b of at('rondeel')) { for (const p of near(b)) seat(tools, p, 'copper'); ring(tools, b); feet(tools, b, 0.35); }
  for (const b of at('spriet')) { clumps(tools, b, 12); feet(tools, b, 0.3); }
  belt(tools); country(tools);
}

const free = ({ city, claims }, x, z, room = 0) => { if (!claims.free(x, z)) return false; const n = Math.ceil(room * 5); for (let k = 0; k < n; k++) if (!claims.free(x + Math.cos((k / n) * TURN) * room, z + Math.sin((k / n) * TURN) * room)) return false; return !city.trees.some((t) => Math.abs(t.x - x) < room + 0.7 && Math.abs(t.z - z) < room + 0.7); };

// Reeds in the shallow water, with openings where people sit. Every stand gets lower and narrower towards its ends, and loose towards the open water. Irises
// where they are low, and rough grass on the bank.
function bank({ thicket, claims }, p, benches) {
  const rng = makeRng(61); const n = 250; for (let x = -p.rx; x <= p.rx; x += 0.45) for (let z = -p.rz; z <= p.rz; z += 0.45) if (shore(p, p.x + x, p.z + z) > 0) claims.mark(p.x + x, p.z + z, 2);
  const seats = benches.filter((b) => dist(b.x, b.z, p.x, p.z) < 45).map((b) => Math.atan2((b.z - p.z) / p.rz, (b.x - p.x) / p.rx));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TURN; const c = Math.cos(a) * p.rx; const s = Math.sin(a) * p.rz; let r = 1.12; while (r > 0.6 && shore(p, p.x + c * r, p.z + s * r) < 0) r -= 0.006; const per = 1 / Math.hypot(c, s); const at = (deep) => [p.x + c * (r - deep * per), p.z + s * (r - deep * per)];
    for (let d = -0.6; d < 2; d += 0.4) claims.mark(...at(d), 2); const along = Math.hypot(Math.sin(a) * p.rx, Math.cos(a) * p.rz); const open = clamp((4.6 - along * Math.min(...seats.map((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q)))))) / 2.6, 0, 1);
    const put = (kind, deep, size, o) => { const [x, z] = at(deep); thicket.add(kind, x, G - (deep > 0 ? 0.12 : 0.02), z, { size, seed: rng.next(), reach: kind === 'reed' ? 190 : 80, ...o }); };
    const full = clamp((vnoise(i * 0.062 + 3, 14.5) * 0.8 + vnoise(i * 0.33 + 9, 21.5) * 0.2 - open * 0.6 - 0.38) / 0.36, 0, 1); const belt = 0.2 + 2.2 * full; const reed = (deep, size) => put('reed', deep, size, { stage: rng.range(0.4, 0.7) });
    if (full) { for (let deep = rng.range(0, 0.4); deep < belt; deep += rng.range(0.4, 0.7)) if (rng.chance(0.95 - (0.4 * deep) / belt)) reed(deep, lerp(0.27, 0.95, full) * rng.range(0.76, 1.1) * (1 - 0.25 * (deep / belt) ** 2)); if (rng.chance(0.3 * full)) reed(belt + rng.range(0.1, 0.8), rng.range(0.35, 0.6)); }
    if (full < 0.4 && rng.chance(open ? 0.3 : 0.6)) put('iris', rng.range(-0.1, 0.3), rng.range(0.6, 1.1), {});
    if (rng.chance(open ? 0.25 : 0.6)) put('meadow', rng.range(-0.9, -0.2), rng.range(0.6, 1), {});
  }
}

// A bench with gravel under it, up to the path or square in front of it, and a hedge round its back.
function seat(t, p, kind) {
  const rng = makeRng(Math.round(p.x * 7 + p.z * 13)); const f = [Math.sin(p.yaw), Math.cos(p.yaw)]; const at = (u, w) => [p.x + f[1] * u + f[0] * w, p.z - f[0] * u + f[1] * w]; const pts = [[-1.5, 0.35], [-1.5, -0.8], [1.5, -0.8], [1.5, 0.35]].map((q) => at(...q)); if (!pts.every((q) => free(t, ...q))) return;
  const high = rng.range(0.85, 1); hedge(t, pts, high, 0.44, kind, rng); const frame = { at: (u, w) => at(-u, w) }; t.paths ??= t.city.paths.map((q) => [new Path(q.pts), q.w / 2]);
  const paved = (x, z) => t.paths.some(([path, half]) => path.near(x, z).d < half) || t.city.yards.some(({ poly }) => inside(poly, x, z));
  const edge = (u) => { for (let w = -0.3; w < 3.8; w += 0.06) if (paved(...frame.at(u, w))) return w + 0.06; return 1.05; }; slab(t, frame, -1.28, 1.28, -0.6, edge, G + 0.008, LOOK.gravel);
  // Beyond the hedge the grass may hang over the gravel a little.
  t.claims.take({ at }, -1.8, 1.8, -1.1, 0.5); t.claims.take({ at }, -1.1, 1.1, 0.5, Math.max(edge(0), 1.05));
}

// A bed: a patch of earth with a clipped edge of box or none, and plants in drifts, the tall ones in the middle.
function bed(t, mid, ux, uz, long, wide, rng, edged) {
  const at = (u, w) => [mid[0] + ux * u - uz * w, mid[1] + uz * u + ux * w]; const rim = (k) => Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * TURN; return at(Math.cos(a) * long * k, Math.sin(a) * wide * k); }); const edge = rim(1); if (!edge.every(([x, z]) => free(t, x, z, 0.3))) return false;
  for (let i = 0; i < 20; i++) t.yard.face([mid, edge[i], edge[i + 1]].map(([x, z]) => [x, G + 0.02, z]), [mid, edge[i], edge[i + 1]].map(([x, z]) => [x, z]), LOOK.soil, { n: [0, 1, 0], shade: [0.8, 0.95, 0.95] }); t.claims.take({ at }, -long, long, -wide, wide);
  const pal = { tall: rng.pick(['hydrangea', 'plume', 'rose']), low: rng.pick(['aster', 'aster', 'rose', 'hosta']), rim: rng.pick(['aster', 'hosta', 'box']) }; const tint = Object.fromEntries(Object.keys(FLOWERS).map((k) => [k, rng.pick(FLOWERS[k])]));
  if (edged) hedge(t, rim(0.93), 0.32, 0.26, 'privet', rng);
  const set = []; for (let u = -long + 0.3; u < long; u += 0.56) for (let w = -wide + 0.3; w < wide; w += 0.56) { const q = Math.hypot(u / long, w / wide); if (q > (edged ? 0.8 : 0.9)) continue; const kind = q < 0.4 ? pal.tall : q < 0.68 ? pal.low : pal.rim; const own = t.thicket.plants[kind][0].reach; if (set.some(([a, b, c]) => Math.hypot(a - u, b - w) < 0.66 * (own + c))) continue; set.push([u, w, own]); const [x, z] = at(u + rng.range(-0.17, 0.17), w + rng.range(-0.17, 0.17)); t.thicket.add(kind, x, G, z, { size: rng.range(0.75, 1.02), seed: rng.next(), bloom: rng.chance(0.8) ? tint[kind] : bloom(kind, rng), reach: 62 }); }
  return true;
}
// In the park they lie beside the paths, on the round green in a ring round the bandstand.
function beds(t, b) {
  const rng = makeRng(62); for (const q of t.city.paths) { if (q.pts.length < 5 || !(q.pts[0][0] > b.x0 - 9 && q.pts[0][0] < b.x1 + 9 && q.pts[0][1] > b.z0 - 9 && q.pts[0][1] < b.z1 + 9)) continue; const path = new Path(q.pts); const step = q.pts.length > 20 ? 29 : 17; for (let s = step * 0.5; s < path.len - 4; s += step) for (const side of [-1, 1]) { const wide = rng.range(1, 1.5); const p = path.at(s + rng.range(-3, 3), side * (q.w / 2 + wide + 0.5)); if (rng.chance(0.62)) bed(t, [p.x, p.z], p.dx, p.dz, rng.range(2.2, 3.6), wide, rng, rng.chance(0.35)); } }
}
function ring(t, b) {
  const rng = makeRng(63); const paths = [0, 1, 2, 3].map((k) => k * (TURN / 4) + 0.4);
  for (let k = 0; k < 8; k++) {
    const a0 = (k / 8) * TURN + 0.19; const a1 = ((k + 1) / 8) * TURN - 0.19; if (paths.some((a) => a > a0 - 0.2 && a < a1 + 0.2)) continue; const at = (a, r) => [b.x + Math.cos(a) * r, b.z + Math.sin(a) * r]; const N = 7; const arc = (r) => Array.from({ length: N + 1 }, (_, i) => at(lerp(a0, a1, i / N), r)); const [inner, outer] = [arc(9.3), arc(11.9)];
    for (let i = 0; i < N; i++) t.yard.face([inner[i], inner[i + 1], outer[i + 1], outer[i]].map(([x, z]) => [x, G + 0.02, z]), [inner[i], inner[i + 1], outer[i + 1], outer[i]], LOOK.soil, { n: [0, 1, 0] }); for (let r = 9.2; r < 12.1; r += 0.35) for (let a = a0 - 0.03; a < a1 + 0.03; a += 0.03) t.claims.mark(...at(a, r), 2);
    hedge(t, [outer[0], ...inner, outer[N]], 0.34, 0.27, 'privet', rng); hedge(t, outer, 0.8, 0.4, 'copper', rng); const kind = k % 4 < 2 ? 'rose' : 'aster'; const tint = FLOWERS[kind][k % FLOWERS[kind].length];
    for (let i = 0; i < 3; i++) { const own = i === 2 && kind === 'aster' ? 'hydrangea' : kind; const big = own === 'hydrangea'; for (let a = a0 + (big ? 0.1 : 0.05); a < a1 - (big ? 0.07 : 0.03); a += (big ? 1.15 : 0.56) / (9.8 + i * 0.6)) { const [x, z] = at(a + rng.range(-0.012, 0.012), (big ? 9.6 : 9.85) + i * 0.6 + rng.range(-0.1, 0.1)); t.thicket.add(own, x, G, z, { size: rng.range(0.78, big ? 0.9 : 1), seed: rng.next(), bloom: big ? FLOWERS.hydrangea[k % 5] : tint, reach: 62 }); } }
  }
}

// Groups of shrubs on the lawns, a kind or two together, on earth that the grass has given up.
const spread = (n) => 0.78 * Math.sqrt(n); // metres from the middle within which n of them stand
function clump(t, x, z, rng, n, far) {
  const [a, b] = [rng.pick(['shrub', 'shrub', 'laurel']), rng.pick(['laurel', 'hydrangea', 'plume', 'shrub'])]; const r = spread(n); const round = Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * TURN; const k = (r + 0.8) * (0.86 + 0.28 * vnoise(x + Math.cos(q) * 1.4, z + Math.sin(q) * 1.4)); return [x + Math.cos(q) * k, z + Math.sin(q) * k]; }); round[12] = round[0];
  for (let i = 0; i < 12; i++) t.yard.face([[x, z], round[i], round[i + 1]].map((p) => [p[0], G + 0.018, p[1]]), [[x, z], round[i], round[i + 1]], LOOK.soil, { n: [0, 1, 0], shade: [0.6, 0.85, 0.85] }); const full = r + 0.7; t.claims.take({ at: (u, w) => [x + u, z + w] }, -full, full, -full, full);
  for (let i = 0; i < n; i++) { const q = i * 2.39996 + rng.range(-0.3, 0.3); const d = r * Math.sqrt((i + 0.3) / n); const own = rng.chance(0.68) ? a : b; t.thicket.add(own, x + Math.cos(q) * d, G, z + Math.sin(q) * d, { size: rng.range(0.75, 1.05) * (d < r * 0.5 ? 1.1 : 0.9), seed: rng.next(), bloom: bloom(own, rng), stage: own === 'shrub' ? rng.range(0.2, 0.7) : undefined, reach: far }); }
  for (let i = 0; i < n; i++) { const q = rng.range(0, TURN); const d = r + rng.range(0.7, 1.1); t.thicket.add('meadow', x + Math.cos(q) * d, G, z + Math.sin(q) * d, { size: rng.range(0.5, 0.9), seed: rng.next(), reach: 45 }); }
}
function clumps(t, b, many) {
  const rng = makeRng(64 + b.id); let n = 0; for (let k = 0; k < many * 30 && n < many; k++) { const x = rng.range(b.x0, b.x1); const z = rng.range(b.z0, b.z1); const own = rng.int(3, 7); const room = spread(own) + 1.2; if (t.city.front.at(x, z) < room || !free(t, x, z, room)) continue; clump(t, x, z, rng, own, 150); n++; }
}
// Plants that like the shade, round the feet of some of the trees.
function feet(t, b, share) {
  const rng = makeRng(65 + b.id); for (const q of t.city.trees) { if (q.x < b.x0 || q.x > b.x1 || q.z < b.z0 || q.z > b.z1 || t.city.surface(q.x, q.z) !== S.GRASS || !rng.chance(share)) continue; const a = rng.pick(['hosta', 'meadow', 'meadow', 'iris']); const n = rng.int(5, 9); for (let i = 0; i < n; i++) { const w = (i / n) * TURN + rng.range(-0.3, 0.3); const d = rng.range(0.55, 1.1) * (0.6 + 0.5 * q.s); const x = q.x + Math.cos(w) * d; const z = q.z + Math.sin(w) * d; if (t.claims.free(x, z)) t.thicket.add(rng.chance(0.7) ? a : 'meadow', x, G, z, { size: rng.range(0.6, 1), seed: rng.next(), reach: 48 }); } }
}

// Bushes on the open grass between the last houses and the dyke.
function belt(t) {
  const { city } = t; const rng = makeRng(66); const homes = city.buildings.filter((b) => b.style === 'house'); const rims = city.rim.map((l) => new Path(l)); let n = 0;
  for (let k = 0; k < 1600 && n < 90; k++) { const x = rng.range(-490, 490); const z = rng.range(-520, 520); const d = city.front.at(x, z); const own = rng.int(2, 5); if (d < 9 || city.wet.at(x, z) > -8 || blockAt(city, x, z) || !free(t, x, z, spread(own) + 1.2) || homes.some((h) => Math.abs(h.x - x) < 14 && Math.abs(h.z - z) < 14) || rims.some((p) => { const q = p.near(x, z); return q.side > 0 || q.d < 2.5; })) continue; clump(t, x, z, rng, own, 95); n++; }
}

// Beyond the dyke. Its ditches are drawn by the ground shader, 34 metres apart and 210 metres long.
function country(t) {
  const { city, thicket } = t; const rng = makeRng(67); const rims = city.rim.map((l) => new Path(even(l, 8, false))); const outside = (x, z, room) => { const q = rims.map((p) => p.near(x, z)).reduce((a, b) => (b.d < a.d ? b : a)); return q.side > 0 && q.d > room && city.wet.at(x, z) < -30; };
  const tree = (kind, x, z, size) => thicket.add(kind, x, G, z, { size: [size, size * rng.range(0.9, 1.12), size], leaf: size, seed: rng.next(), stage: rng.range(0.12, 0.72) });
  // Rows of poplars right behind the dyke, seen over its top from the last streets.
  for (const p of rims) for (let s = 30; s < p.len - 60;) { const long = rng.range(50, 150); if (rng.chance(0.55)) for (let k = 0; k < long; k += 8.5) { const q = p.at(Math.min(p.len, s + k), 44); if (city.wet.at(q.x, q.z) < -30 && rng.chance(0.94)) tree(rng.chance(0.93) ? 'poplar' : 'alder', q.x, q.z, rng.range(0.85, 1.12)); } s += long + rng.range(20, 90); }
  for (let row = -5; row < 5; row++) for (let k = -32; k <= 32; k++) {
    const kind = rng.next(); if (kind > 0.2) continue; const from = rng.range(4, 90); const to = from + rng.range(50, 110);
    for (let v = from; v < Math.min(to, 206); v += kind < 0.15 ? rng.range(9, 13) : 8) { const y = row * 210 + v; const x = 34 * k + 1.9 - row * 17 - 9 * Math.sin(y * 0.011); const wx = 0.94 * x - 0.34 * y; const wz = 0.34 * x + 0.94 * y; if (Math.abs(wx) > 860 || Math.abs(wz) > 860 || !outside(wx, wz, 52)) continue; tree(kind < 0.15 ? 'knot' : 'alder', wx, wz, rng.range(0.85, 1.15)); }
  }
}
