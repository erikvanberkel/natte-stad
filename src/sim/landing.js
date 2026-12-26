// Where a flight under the umbrella ends: off the roof she comes down on, and out of a courtyard without a gate.
import { circleVs } from './collide.js';
import { S } from '../world/layout.js';
import { roofTop } from '../world/roofline.js';

const SLIDE = 4.5; // metres per second
const at = [];
const solid = (world, x, z, r, y) => world.query(x, z, r, at).some((c) => c.top > y && c.kind !== 'rail' && circleVs(x, z, r, c));
const around = function* (x, z, step, far) { for (let r = step; r < far; r += step) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; yield { r, dx: Math.sin(a), dz: Math.cos(a), x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; } };

// The nearest side of the roof with nothing higher in between.
function wayOff(p, { world }) {
  for (const q of around(p.x, p.z, 0.6, 45)) {
    if (solid(world, q.x, q.z, p.r, 2)) continue; let clear = true;
    for (let s = 0.6; s < q.r && clear; s += 0.6) clear = !solid(world, p.x + q.dx * s, p.z + q.dz * s, p.r, p.y + 1);
    if (clear) return { x: q.dx, z: q.dz };
  }
  return null;
}
// How high what stands there is at that place: a house with a sloping roof is higher than its walls.
export const topAt = (c, x, z) => (c.house ? roofTop(c.house, x, z) : c.top);
// For whoever is in the air: comes down on a roof, slides to the edge, and falls on from there.
export function offRoof(p, near, game) {
  const deep = p.slide ? 1.4 : Math.max(0.6, -p.vy * 0.04); let top = -Infinity;
  for (const c of near) { if (c.of || c.r !== undefined || c.kind === 'edge' || c.top < 2.5) continue; const h = circleVs(p.x, p.z, p.r, c); if (!h || (!p.slide && h.depth < 0.25)) continue; const t = topAt(c, p.x, p.z); if (p.y <= t - 0.2 && p.y >= t - 0.2 - deep) top = Math.max(top, t); }
  if (top === -Infinity) { if (p.slide && !near.some((c) => !c.of && c.top > 2.5 && Math.abs(topAt(c, p.x, p.z) - p.y) < 1.4 && circleVs(p.x, p.z, p.r, c))) p.slide = null; return; }
  p.y = top - 0.19; p.vy = 0; p.slide ??= wayOff(p, game); if (p.slide) { p.vx = p.slide.x * SLIDE; p.vz = p.slide.z * SLIDE; }
}

// Whether there is no way out of there on foot: none of the ground that can be walked to is a street. If so, the nearest pavement, else null.
const STREET = new Set([S.WALK, S.ROAD, S.BIKE, S.TRAM]);
export function shutIn({ city, world }, x0, z0) {
  const seen = new Set(); const todo = [[Math.round(x0), Math.round(z0)]];
  while (todo.length) {
    const [x, z] = todo.pop(); const k = x * 4096 + z; if (seen.has(k)) continue; seen.add(k);
    if (seen.size > 1 && solid(world, x, z, 0.3, 1.6)) continue; if (city.isWater(x, z) || STREET.has(city.surface(x, z))) return null;
    todo.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]); if (seen.size > 20000) return null;
  }
  for (const q of around(x0, z0, 1, 120)) if (city.surface(q.x, q.z) === S.WALK && !solid(world, q.x, q.z, 0.6, 0.3)) return { x: q.x, z: q.z, yaw: Math.atan2(q.dx, q.dz) };
  return null;
}
