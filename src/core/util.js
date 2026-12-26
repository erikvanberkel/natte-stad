// Small maths helpers shared by the simulation and the renderer.
// Conventions: x = east, z = south, y = up. yaw 0 looks along +z,
// forward = (sin yaw, cos yaw) and right = (-cos yaw, sin yaw) in (x, z).

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
// Seconds from one frame to the next, times in ms. A frame can carry a time from before the click that started the game; that counts as no time at all.
export const elapsed = (now, last) => clamp((now - last) / 1000, 0, 0.1);
export const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
// How far two things that also have a height are apart. The city is flat, so height only counts from 4 metres on: at the top of a tower, not on a kerb or a bridge.
export const apart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, Math.max(0, Math.abs(a.y - b.y) - 4));
export const wrapAngle = (a) => {
  a = (a + Math.PI) % TAU;
  return a < 0 ? a + Math.PI : a - Math.PI;
};
export const dampAngle = (a, b, rate, dt) => a + wrapAngle(b - a) * (1 - Math.exp(-rate * dt));

// mulberry32: tiny seeded generator, so the city is the same on every load.
export function makeRng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (a, b) => a + (b - a) * next(),
    int: (a, b) => Math.floor(a + (b - a + 1) * next()),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}
