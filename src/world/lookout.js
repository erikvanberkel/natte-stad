// The measures of the Spriet, the lookout tower, for whoever draws it, climbs it or falls off it.
import { clamp, dist, lerp } from '../core/util.js';

export const NEST = 84; // where the crow's nest begins
// hall: how far out one is stopped at the foot; floor: of the gallery; inner: the wall behind it; rail: the middle of the railing, high above that floor; edge: where the floor ends. The lift is on the south side.
export const LOOKOUT = { x: -388, z: -228, hall: 6, floor: 89.5, inner: 6.5, rail: 11.95, high: 1.6, edge: 12.35, scope: 10.9 }; // scope: how far out the telescopes stand
export const SCOPES = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * Math.PI * 2); // in which directions, none of them in front of the lift
export const shaft = (y) => 3.5 + 1.9 * Math.exp(-y / 11) + 0.35 * Math.max(0, (y - 70) / 14);
// How high the floor of the cabin is, k: how far up, from 0 to 1. It stands still for a moment at both ends, and stops right under the crow's nest. And how far it then hangs from the middle of the tower.
export const cabin = (k) => { const e = clamp((k - 0.06) / 0.88, 0, 1); return 5 + (NEST - 12.5) * e * e * (3 - 2 * e); };
export const cabinOut = (y) => Math.min(shaft(y), shaft(y + 2.7)) * 0.9 + 0.02;

// How far out the tower is solid, as [height, how far]: the lid of the hall, off which one slides, the crow's nest, the wall of the gallery, the roof and the mast.
const OUT = [[4.34, 6], [4.35, 7.6], [5.1, 7.6], [8.5, 6], [81.9, 6], [83.6, 8.6], [84.7, 11.3], [85.1, 11.9], [88.9, 12], [89, 12.35], [89.55, 12.35], [89.56, 6.5], [92.15, 6.5], [92.2, 9.8], [93, 9.8], [93.75, 6.5], [95.45, 3.3], [98, 2.5], [150, 0.6]];
const at = (y) => { if (y <= OUT[0][0]) return OUT[0][1]; for (let i = 1; i < OUT.length; i++) if (y <= OUT[i][0]) { const [a, b] = [OUT[i - 1], OUT[i]]; return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])); } return 0; };
// How far a point at height y is from what is solid; less than nothing: it is in it. For the camera.
export const clearOf = (x, y, z) => { const d = dist(x, z, LOOKOUT.x, LOOKOUT.z); return d > 20 ? d : d - at(y); };
// How far the tower reaches at the height of somebody with their feet at y.
export function hull(y) {
  if (y > LOOKOUT.floor - 0.5) return LOOKOUT.inner;
  const top = y + 1.75; let far = Math.max(at(y), at(top)); for (const [h, r] of OUT) if (h > y && h < top) far = Math.max(far, r); return far;
}
