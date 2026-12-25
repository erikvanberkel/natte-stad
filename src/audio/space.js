// Where a sound is and what the way to your ears does to it. Plain numbers, no Web Audio.
import { clamp, smooth } from '../core/util.js';
import { S } from '../world/layout.js';

const SOUND = 340; // m/s

// ear: { x, y, z, yaw, vx, vz }. s: the same without yaw, plus near (m at which it has lost half its strength),
// far (m at which it is gone) and hidden (0 to 1, behind buildings).
export function hear(ear, s) {
  const dx = s.x - ear.x; const dy = (s.y ?? 1) - ear.y; const dz = s.z - ear.z;
  const d = Math.hypot(dx, dy, dz); const near = s.near ?? 14; const far = s.far ?? 120; const hidden = s.hidden ?? 0;
  const sin = Math.sin(ear.yaw); const cos = Math.cos(ear.yaw);
  const right = dz * sin - dx * cos; const behind = Math.max(0, -(dx * sin + dz * cos)) / (d + 4);
  // Moving towards each other raises the pitch. Right beside you there is no direction to move in.
  const ux = dx / (d + 1); const uz = dz / (d + 1);
  const rate = (SOUND + ear.vx * ux + ear.vz * uz) / (SOUND + (s.vx ?? 0) * ux + (s.vz ?? 0) * uz);
  return {
    gain: (1 - smooth(far * 0.65, far, d)) * (1 - 0.55 * hidden) * (1 - 0.2 * behind) / (1 + (d / near) ** 1.5),
    pan: (0.88 * right) / Math.hypot(d, 4),
    cut: (17000 * (1 - 0.82 * hidden) * (1 - 0.35 * behind)) / (1 + d / 30),
    rate: clamp(rate, 0.7, 1.4),
  };
}

const RAYS = Array.from({ length: 12 }, (_, k) => [Math.sin((k * Math.PI) / 6), Math.cos((k * Math.PI) / 6)]);
// How much the walls around you throw sound back: 0 on the river, close to 1 in a narrow street.
export function enclosure(city, x, z) {
  let sum = 0;
  for (const [ax, az] of RAYS) for (let d = 3; d < 36; d += 3) if (city.surface(x + ax * d, z + az * d) === S.BUILDING) { sum += Math.min(1, 1.35 - d / 36); break; }
  return Math.min(1, sum / 8); // even the narrowest street is open at both ends
}
// How much open water there is within earshot, 0 to 1.
export function waterside(city, x, z) {
  let n = 0;
  for (const [ax, az] of RAYS) for (const d of [9, 18, 27]) if (city.isWater(x + ax * d, z + az * d)) n++;
  return n / (RAYS.length * 3);
}
