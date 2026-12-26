// Somebody who flees from the police at the wheel, without any help: over the streets and away from the patrol cars, as fast as the bends allow.
import { dist, wrapAngle, clamp } from '../src/core/util.js';

export const DT = 1 / 60;
const ahead = (v, o) => (o.x - v.x) * v.sin + (o.z - v.z) * v.cos; const aside = (v, o) => (o.z - v.z) * v.sin - (o.x - v.x) * v.cos;

export function fleer(g) {
  let route = null; let target = null; let k = 0; let timer = 0; let stuck = 0; let back = 0; let way = 1;
  return (inp) => {
    const v = g.player.vehicle; if (!v) return; const { city } = g; timer -= DT;
    // Where to: a crossing some way off, ahead rather than behind, and far from every patrol car.
    if (!target || dist(v.x, v.z, target.x, target.z) < 25) {
      const police = g.vehicles.filter((c) => c !== v && c.spec.police && c.driver && c.alive); let most = -1e9; route = null;
      for (const n of city.nodes) { const d = dist(n.x, n.z, v.x, v.z); if (d < 120 || d > 420) continue; const w = Math.min(400, ...police.map((c) => dist(c.x, c.z, n.x, n.z))) + (ahead(v, n) / d) * 90 + Math.random() * 60; if (w > most) { most = w; target = n; } }
    }
    if (timer <= 0 || !route) { timer = 1.5; route = city.routePoints(v.x, v.z, target.x, target.z); k = 0; }
    while (k < route.length - 1 && dist(v.x, v.z, route[k].x, route[k].z) < 11 + v.speed * 0.25) k++;
    const to = Math.atan2(route[k].x - v.x, route[k].z - v.z); const off = route[k].side ?? 0; const w = { x: route[k].x - Math.cos(to) * off, z: route[k].z + Math.sin(to) * off };
    // No faster than the bends in the next 90 metres allow.
    let want = 30; let run = dist(v.x, v.z, w.x, w.z);
    for (let j = k; j < route.length - 1 && run < 90; j++) {
      const [a, b, c] = [j > k ? route[j - 1] : v, route[j], route[j + 1]]; const turn = Math.abs(wrapAngle(Math.atan2(c.x - b.x, c.z - b.z) - Math.atan2(b.x - a.x, b.z - a.z)));
      if (turn > 0.22) want = Math.min(want, Math.max(9, 24 - turn * 15) + Math.max(0, run - 8) * 0.55); run += dist(b.x, b.z, c.x, c.z);
    }
    const err = wrapAngle(Math.atan2(w.x - v.x, w.z - v.z) - v.yaw); if (Math.abs(err) > 0.7) want = Math.min(want, 8); inp.mx = clamp(-err * 2, -1, 1);
    // Past whoever is in the way, and not into the water.
    for (const o of g.vehicles) { const f = ahead(v, o) - v.hz - o.hz; const s = aside(v, o); if (o !== v && f > -1 && f < 6 + v.speed * 0.9 && Math.abs(s) < v.hx + o.hx + 0.3 && o.vx * v.sin + o.vz * v.cos < v.vf - 1) inp.mx = clamp(inp.mx + (s > 0 ? -0.35 : 0.35), -1, 1); }
    const wet = (turn, far) => { for (let q = 4; q <= far; q += 3) if (city.isWater(v.x + Math.sin(v.yaw + turn) * q, v.z + Math.cos(v.yaw + turn) * q)) return true; return false; }; const far = 6 + v.speed * 0.9;
    if (v.y < 0.5) { const left = wet(0.35, far * 0.7); const right = wet(-0.35, far * 0.7); if (wet(0, far)) want = Math.min(want, 7); if (left && !right) inp.mx = Math.max(inp.mx, 0.35); else if (right && !left) inp.mx = Math.min(inp.mx, -0.35); }
    inp.my = v.vf < want ? 1 : v.vf > want + 2 ? -0.8 : 0;
    if (v.speed < 0.7) stuck += DT; else stuck = 0; if (stuck > 1.2) { back = 1.2; stuck = 0; way = -way; } if (back > 0) { back -= DT; inp.my = -1; inp.mx = way; }
  };
}
