// Places in the city, found by what they are like, so that the plan of the town can change without breaking a test.
import { S } from '../src/world/layout.js';
import { circleVs } from '../src/sim/collide.js';

// A place with a direction. at(f, r): f metres ahead of it and r metres to the right. go(v, speed) sets a vehicle moving that way.
export function spot(x, z, yaw) {
  const s = Math.sin(yaw); const c = Math.cos(yaw);
  return { x, z, yaw, s, c, at: (f, r = 0) => ({ x: x + s * f - c * r, z: z + c * f + s * r }), go(v, speed) { v.yaw = yaw; v.sin = s; v.cos = c; v.vx = s * speed; v.vz = c * speed; v.vf = v.speed = speed; return v; } };
}
const found = new Map();
// The start of the straightest `len` metres of a wide street, on the right-hand lane. Nothing stands within `room` metres either side.
export function straight(city, len = 110, room = 5) {
  const key = `${len},${room}`; if (found.has(key)) return found.get(key); let best = null;
  for (const st of city.streets) {
    if (st.kind === 'small' || st.kind === 'track') continue;
    for (let s = 0; s + len < st.path.len; s += 6) for (const way of [1, -1]) {
      const a = st.path.at(way > 0 ? s : s + len, way * st.lane); const b = st.path.at(way > 0 ? s + len : s, way * st.lane); const p = spot(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)); let off = 0;
      for (let k = 0; k <= len; k += 5) { const q = st.path.at(way > 0 ? s + k : s + len - k, way * st.lane); off = Math.max(off, Math.abs(-(q.x - a.x) * p.c + (q.z - a.z) * p.s)); }
      if (off > (best?.off ?? 3)) continue; let clear = true;
      for (let f = -14; f <= len && clear; f += 3) for (const r of [-room, 0, room * 0.6]) { const q = p.at(f, r); if (city.groundHeight(q.x, q.z) !== 0 || [S.BUILDING, S.WATER].includes(city.surface(q.x, q.z)) || city.colliders.some((c) => c.kind !== 'tree' && Math.abs(c.x - q.x) < 60 && Math.abs(c.z - q.z) < 60 && circleVs(q.x, q.z, 1.2, c))) { clear = false; break; } }
      if (clear) best = { ...p, off, street: st.name };
    }
  }
  found.set(key, best); return best;
}
// The kerb of the busiest junction near a place: a corner where main streets with traffic lights meet.
export function corner(city, x = 45, z = -235) {
  let best = null; for (const w of city.walks) for (const c of w.cross) if (c.node.signal) { const p = w.path.at(c.s); const d = Math.hypot(p.x - x, p.z - z); if (!best || d < best.d) best = { x: p.x, z: p.z, d }; }
  return best;
}
// Facing open water from the pavement, `far` metres back from the edge, with nothing in between.
export function quay(city, far = 14) {
  for (let x = -200; x < 260; x += 5) for (const [z0, z1, yaw] of [[60, 100, Math.PI], [-60, -100, 0]]) for (let z = z0; z !== z1; z += Math.sign(z1 - z0)) {
    const p = spot(x, z, yaw); if (city.isWater(x, z) || !city.isWater(p.at(far).x, p.at(far).z) || city.isWater(p.at(far - 2).x, p.at(far - 2).z)) continue;
    let clear = true; for (let f = -4; f < far + 12 && clear; f += 1.5) { const q = p.at(f); clear = city.groundHeight(q.x, q.z) <= 0 && !city.colliders.some((c) => Math.abs(c.x - q.x) < 60 && Math.abs(c.z - q.z) < 60 && circleVs(q.x, q.z, 1.8, c)); }
    if (clear) return p;
  }
  return null;
}
// Places `far` metres in front of the middle of a long house wall, facing it, with clear ground in between.
export function walls(city, far, long = 8) {
  const out = [];
  for (const b of city.buildings) if (b.solid && b.h > 3) for (let k = 0; k < b.poly.length; k++) {
    const [ax, az] = b.poly[k]; const [bx, bz] = b.poly[(k + 1) % b.poly.length]; const l = Math.hypot(bx - ax, bz - az); if (l < long || b.walls[k] === 'party') continue;
    // Outlines run clockwise on the map, so the outside is on the left.
    const nx = (bz - az) / l; const nz = -(bx - ax) / l; const p = spot((ax + bx) / 2 + nx * far, (az + bz) / 2 + nz * far, Math.atan2(-nx, -nz)); let clear = true;
    for (let f = -4; f < far - 2 && clear; f += 1.5) { const q = p.at(f); clear = !city.isWater(q.x, q.z) && city.groundHeight(q.x, q.z) === 0 && !city.colliders.some((c) => Math.abs(c.x - q.x) < 60 && Math.abs(c.z - q.z) < 60 && circleVs(q.x, q.z, 1.7, c)); }
    if (clear) out.push(p);
  }
  return out;
}
