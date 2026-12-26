// Where the streets have been opened up and closed again, and the iron that lies in them. Wear that has no place of its own, such as tracks and cracks, is up to the ground shader.
import { makeRng } from '../core/util.js';

const CLEAR = 6; // metres from a crossing, where the lines and the teeth are
const CYCLE = 2.1; const GUTTER = 0.26; const EDGE = 0.04; // widths of the cycle path, the gutter and the tar round a repair
const DRAIN = 0.19; // from the kerb to the middle of a drain
const STEP = 0.15; // slope from the road to a repair
export const LID = 0.335; export const GRATE = { long: 0.215, wide: 0.15 }; // radius of a lid, half the size of a drain

// bands: { path, half, from, to, a, b, kind, lean }, between a and b metres right of the path, half: from there to the kerb, lean: how far the tar round a repair slopes, to its right or its far end if above zero.
// irons: { x, z, yaw, kind, s, o, half, paved }, s along the street, o metres right of its middle, paved: in asphalt. In the order in which they lie on each other.
export function wear(city) {
  const rng = makeRng(8128); const bands = []; const irons = [];
  const ramped = (p) => city.ramps.some((r) => Math.hypot(p.x - r.x, p.z - r.z) < 15);
  for (const e of city.edges) {
    if (e.bridge || e.oneway) continue; const { path, half } = e; const s0 = e.cut[0] + CLEAR; const s1 = e.len - e.cut[1] - CLEAR; if (s1 - s0 < 8) continue;
    const paved = half > 5.5; const inner = e.tram ? 4.05 : 0.14; const outer = half - CYCLE - 0.1; // of a lane of asphalt
    // o: metres right of the middle, on either side
    const band = (from, to, o, w, side, kind, lean) => { const [a, b] = side > 0 ? [o, o + w] : [-o - w, -o]; bands.push({ path, half, from, to, a, b, kind, ...(lean && { lean }) }); };
    const free = (from, to, side) => { for (let s = from; s <= to; s += 2) if (ramped(path.at(s, side * half))) return false; return true; };
    // open: the side where it goes on, 1 towards the kerb and -1 towards the middle.
    const sealed = (from, to, o, w, side, kind, open = 0) => {
      const rise = kind === 'aged' ? -STEP : STEP; // a fresh one lies on the road, an old one has sunk into it
      band(from, to, o, w, side, kind); for (const [q, e] of [[o, -1], [o + w - EDGE, 1]]) if (e !== open) band(from, to, q, EDGE, side, 'tar', e * side * rise); for (const [s, e] of [[from, -1], [to - EDGE, 1]]) band(s, s + EDGE, o, w, side, 'tar', e * rise);
    };
    if (paved) for (const side of [-1, 1]) {
      // The seam where one lane was laid against the other, sealed here and there.
      if (side > 0 && !e.tram) for (let s = s0; s < s1;) { const to = Math.min(s1, s + rng.range(5, 26)); if (free(s, to, side)) band(s, to, 0.3 + rng.range(0, 0.05), 0.045, side, 'tar'); s = to + rng.range(3, 22); }
      for (let s = s0 + rng.range(0, 40); s < s1 - 3; s += rng.range(25, 70)) {
        const kind = rng.chance(0.55) ? 'fresh' : 'aged';
        if (rng.chance(0.3)) { // a trench for a cable, right across
          const to = s + rng.range(0.5, 0.9); if (!free(s, to, side)) continue; sealed(s, to, inner, half - CYCLE - inner, side, kind, 1); sealed(s, to, half - CYCLE, CYCLE - GUTTER, side, 'redfresh', -1);
        } else if (rng.chance(0.22)) { // the cycle path alone
          const to = Math.min(s1, s + rng.range(2, 9)); if (free(s, to, side)) sealed(s, to, half - CYCLE + 0.1, CYCLE - 0.1 - GUTTER, side, 'redfresh');
        } else {
          const wide = Math.min(outer - inner, rng.pick([1.1, 1.6, 2.4, 9])); const o = inner + rng.range(0, 1) * (outer - inner - wide); const to = Math.min(s1, s + (wide > 2 ? rng.range(5, 14) : rng.range(2, 8))); if (free(s, to, side)) sealed(s, to, o, wide, side, kind);
        }
      }
    }
    for (const side of [-1, 1]) {
      const put = (s, o, kind) => { const p = path.at(s, side * o); if (ramped(p)) return; const k = city.kerb.at(p.x, p.z); if (kind === 'grate' && (k > -0.12 || k < -0.32)) return; irons.push({ x: p.x, z: p.z, yaw: Math.atan2(p.dx, p.dz), kind, s, o: side * o, half, paved }); };
      for (let s = s0 + rng.range(0, 45); s < s1; s += rng.range(35, 70)) put(s, e.lane + rng.range(-0.25, 0.25), 'lid');
      for (let s = s0 + rng.range(1, 12); s < s1; s += rng.range(16, 24)) put(s, half - DRAIN, 'grate');
    }
  }
  // Two lids side by side would be one too many.
  const kept = []; for (const i of irons) if (i.kind !== 'lid' || !kept.some((o) => o.kind === 'lid' && Math.hypot(o.x - i.x, o.z - i.z) < 6)) kept.push(i);
  return { bands, irons: kept };
}
