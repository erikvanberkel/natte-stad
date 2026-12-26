// The front doors in the model of a car: where they are cut out of the body, the sides from within, and what one steps over to get in.
// What belongs to a door is added inside Skin.door(); the vertex shader swings it (see DOOR in paint.js), as far as sim/doors.js says.
import { Patch, outline, steps } from './carskin.js';
import { K } from './paint.js';

const TOP = { color: 0x1b1d20, rough: 0.8, ao: 0.7, kind: K.INSIDE }; const CLOTH = { rough: 0.95, ao: 0.6, color: 0x24272b, kind: K.INSIDE }; const STEP = { color: 0x101112, rough: 0.8, ao: 0.5, kind: K.INSIDE };

// d(z, y): how far a place on the side lies outside the front door, negative within it. span(y): where the door begins and ends at this height, front first. low: its foot.
export function frontDoor(t) {
  const [poly, k] = t.parts.doors[0]; const d = outline(poly, k); const zs = poly.map((p) => p[0]); const [back, front] = [Math.min(...zs), Math.max(...zs)];
  const edge = (y, from, to) => { let a = from; let b = to; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (d(m, y) < 0) a = m; else b = m; } return a; };
  return { d, front, back, low: Math.min(...poly.map((p) => p[1])), span(y) { const m = steps(back, front, 24).reduce((a, b) => (d(b, y) < d(a, y) ? b : a)); return [edge(y, m, front + 0.1), edge(y, m, back - 0.1)]; } };
}
// The axis that the left door turns round: on the outside, where the door begins, so that nothing of it swings into the wing.
export function hinge(t, s) { const { front, low } = frontDoor(t); const u = s.uz(front); return [Math.max(...steps(0, 6, 60).map((v) => s.at(u, v)).filter((p) => p[1] > low).map((p) => p[0])), front]; }
// How deep doors and sides are: from a point on the skin to the same place on the lining. Above the belt there is only a thin frame round the window.
export function lined(s) { const belt = s.at(1.44, 6)[1]; return (p, n) => (p[1] > belt - 0.004 ? [p[0] - n[0] * 0.022, p[1] - n[1] * 0.022, p[2] - n[2] * 0.022] : [p[0] - 0.035 - 0.03 * Math.min(1, (belt - p[1]) * 25), p[1], p[2]]); }

// Everything on the left between the skin and the seats, and the same on the right. u0, u1: from where to where along the body. floor: how far out and how high it lies.
export function sides(solid, t, s, lod, { u0, u1, floor: [x, y], cloth = {} }) {
  const door = frontDoor(t); const belt = s.at(1.44, 6)[1]; const inner = lined(s); const from = solid.size; const start = solid.i.length; const arches = s.arches.slice(t.cabover ? 0 : 1); // the lining passes over the wheels
  const over = (z, room) => arches.reduce((h, [az, ay, r]) => { const d = Math.abs(z - az) / (r + room); return d < 1 ? Math.max(h, ay + (r + room) * Math.sqrt(1 - d * d)) : h; }, 0); const ground = t.lines[0][3][3] + 0.08;
  const foot = (u) => { let a = 0; let b = 6; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; const p = s.at(u, m); if (p[1] < Math.max(ground, over(p[2], 0.05))) a = m; else b = m; } return a; };
  const l = new Patch(s.at, steps(u0, u1, lod ? 5 : 14), (u) => { const f = foot(u); return (lod ? [0, 0.7, 1] : [0, 0.3, 0.6, 0.72, 0.8, 0.92, 1]).map((v) => f + (6 - f) * v); }, lod ? 0.03 : 0.006);
  const hung = l.cut((p) => door.d(p[2], p[1])); const edge = l.cut((p) => belt - 0.04 - p[1]); l.tidy(1);
  for (const [o, top] of [[{ ...CLOTH, ...cloth }, 0], [TOP, edge]]) { const put = (part) => l.emit(solid, (m) => (m & hung) === part && (m & edge) === top, o, { flip: true, move: inner, single: true }); put(0); solid.door(() => put(hung)); }
  t.parts.doors.forEach(([poly], i) => { const z = (Math.max(...poly.map((p) => p[0])) + Math.min(...poly.map((p) => p[0]))) / 2 - 0.05; if (s.uz(z) > u1) return; const arm = () => solid.pillow(s.spot(s.uz(z), belt - 0.27).elements[12] - 0.09, belt - 0.27, z, 0.08, 0.055, 0.5, TOP, { e: 0.5, fine: 0.5 }); if (i) arm(); else solid.door(arm); });
  // The step: from the foot of the opening in to the floor.
  const out = (z, h) => s.spot(s.uz(z), h).elements[12] - 0.06; solid.sheet((q, v) => { const z = door.front + (door.back - door.front) * q; const h = Math.max(door.low - 0.004, over(z, 0.004)); const a = out(z, h); return [a + (x - 0.02 - a) * v, h + (Math.max(y, h) - h) * v, z]; }, steps(0, 1, t.cabover ? 12 : 2), [0, 1], STEP);
  solid.mirror(from, start);
  const z = s.at(u0, 3)[2]; const half = (h) => s.spot(u0, h).elements[12] - 0.03; solid.sheet((u, h) => [-u * half(h), h, z], [-1, 0, 1], steps(Math.min(y, s.at(u0, 0.5)[1] + 0.05), belt - 0.06, 3), STEP); // and what the feet stand against
}
