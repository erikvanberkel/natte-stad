// The front doors of cars: how far they are open, where Sjaan stands to use them, and how long getting in takes.
// side: 1 is the left, where the driver sits, -1 the right. A door is 0 when shut and 1 when wide open.

// Seconds until she drives off; and in a car, when she has the handle, when the door is open wide enough for a driver to come out, and when she steps in.
export const BOARDING = { car: 0.9, bike: 0.25, reach: 0.15, out: 0.4, step: 0.5 };
export const boardTime = (v) => (v.spec.bike ? BOARDING.bike : BOARDING.car);
export const WIDE = 1.1; // radians
export const angle = (open) => WIDE * open * open * (3 - 2 * open); // it starts and stops gently
const OPENS = 0.3; const SHUTS = 0.35; // seconds
const NAMES = ['openL', 'openR']; const at = (side) => (side > 0 ? 0 : 1);

// A place beside a vehicle: so far from its flank, and so far ahead of its middle.
export function spot(v, side, out, z) { const x = side * (v.hx + out); return { x: v.x + v.cos * x + v.sin * z, z: v.z - v.sin * x + v.cos * z }; }
// Keeps a door open, or opens it. It shuts by itself when nobody has held it for so many seconds.
export function holdDoor(v, side, secs) { v.hold[at(side)] = Math.max(v.hold[at(side)], secs); }
// How far a door can open here before it meets something. free(x, z): is this place empty?
export function makeRoom(v, side, free) {
  const [front, back] = v.spec.door; const clear = (share) => [0.4, 0.7, 1].every((k) => { const a = angle(share); const l = (front - back) * k; const p = spot(v, side, l * Math.sin(a), front - l * Math.cos(a)); return free(p.x, p.z); });
  let room = 0.25; for (const share of [0.35, 0.45, 0.55, 0.65, 0.8, 1]) { if (!clear(share)) break; room = share; } v.room[at(side)] = room;
}
// Moves the doors on. Returns what is heard of it, if anything.
export function stepDoors(v, dt) {
  let heard = null; if (!v.openL && !v.openR && !v.hold[0] && !v.hold[1]) return heard; if (!v.alive) { v.openL = v.openR = 0; v.hold.fill(0); return heard; }
  NAMES.forEach((name, i) => {
    const was = v[name]; const to = v.hold[i] > 0 ? v.room[i] : 0; v.hold[i] = Math.max(0, v.hold[i] - dt);
    v[name] = to > was ? Math.min(to, was + dt / OPENS) : Math.max(to, was - dt / SHUTS); if (!was && v[name]) heard = 'latch'; else if (was && !v[name]) heard = 'door';
  });
  return heard;
}
