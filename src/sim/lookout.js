// Up the Spriet by lift, along its gallery, and down again by lift or over the railing.
import { clamp, dist } from '../core/util.js';
import { cabin, cabinOut, hull, LOOKOUT as L, SCOPES } from '../world/lookout.js';

export const RIDE = 9; // seconds
const NEAR = 1.3; const REACH = 14; // metres: from the door, and from the middle of the tower to where nothing of it is left
const RAIL = L.floor + L.high;

const upThere = (p) => p.y > L.floor - 0.8 && dist(p.x, p.z, L.x, L.z) < L.edge;
export const aloft = (p) => p.state === 'lift' || upThere(p);
// Which way the lift goes from the door she stands at.
export function atDoor(p) {
  if (!p.free || p.vehicle || p.airborne || Math.abs(p.x - L.x) > NEAR) return null;
  if (upThere(p)) return dist(p.x, p.z, L.x, L.z + L.inner + p.r) < NEAR ? 'down' : null;
  return p.y < 2 && dist(p.x, p.z, L.x, L.z + L.hall + p.r) < NEAR ? 'up' : null;
}
export function enter(game, up) {
  const p = game.player; game.lift = { up, t: 0, k: up ? 0 : 1 }; Object.assign(p, { state: 'lift', brolly: false, aiming: false, entering: null, act: 0, vx: 0, vz: 0, vy: 0, gait: 0, yaw: 0 }); game.fx.sound('door'); hang(p, game.lift.k);
}
const hang = (p, k) => { p.y = cabin(k); p.x = L.x; p.z = L.z + cabinOut(p.y); };
export function ride(game, dt) {
  const p = game.player; const l = game.lift; l.t += dt; const u = clamp(l.t / RIDE, 0, 1); l.k = l.up ? u : 1 - u; hang(p, l.k); if (u < 1) return;
  // A few steps out of the door, or the camera would stand in the wall.
  game.lift = null; const z = L.z + (l.up ? 8.7 : 8.4); Object.assign(p, { state: 'foot', x: L.x, z, y: l.up ? L.floor : game.city.footHeight(L.x, z), vy: 0, airborne: false }); game.fx.sound('door');
  if (l.up) game.fx.toast('De Spriet, 90 metres up. View: grey, with rain later');
}
// The top of the railing, if it is less than `far` metres ahead of her.
export function railAhead(p, dx, dz, far) { return upThere(p) && dx * (p.x - L.x) + dz * (p.z - L.z) > 0.35 * dist(p.x, p.z, L.x, L.z) && dist(p.x + dx * far, p.z + dz * far, L.x, L.z) > L.rail - 0.3 ? RAIL : 0; }
// Whether something small that flies there is at the glass of the railing.
export const atGlass = (s) => s.y > L.floor && s.y < RAIL && Math.abs(dist(s.x, s.z, L.x, L.z) - L.rail) < 0.12;
// Whoever waits for her at the foot stands round the door of the lift, each in a place of their own.
export function waitAt(p, n) { p.turn ??= n; const a = ((p.turn * 0.618) % 1 - 0.5) * 2.4; const r = 3 + (p.turn % 3) * 1.1; return { x: L.x + Math.sin(a) * r, z: L.z + L.hall + Math.cos(a) * r }; }
// Out of the tower, however high, and on the gallery on her own side of the railing and not through a telescope.
export function keepOut(p) {
  if (upThere(p)) for (const a of SCOPES) { const x = p.x - L.x - Math.sin(a) * L.scope; const z = p.z - L.z - Math.cos(a) * L.scope; const d = Math.hypot(x, z) || 1e-6; const gap = 0.2 + p.r - d; if (gap > 0 && p.y < L.floor + 1.2) { p.x += (x / d) * gap; p.z += (z / d) * gap; } }
  const dx = p.x - L.x; const dz = p.z - L.z; if (Math.abs(dx) > REACH || Math.abs(dz) > REACH) return; const d = Math.hypot(dx, dz) || 1e-6; const least = hull(p.y) + p.r; let to = Math.max(d, least);
  const over = p.y > RAIL - 0.2 || (p.airborne && RAIL <= p.hop); if (!over && p.y > L.floor - 0.8 && Math.abs(to - L.rail) < p.r) to = to < L.rail ? L.rail - p.r : L.rail + p.r;
  if (to === d) return; const nx = dx / d; const nz = dz / d; p.x = L.x + nx * to; p.z = L.z + nz * to; const v = (p.vx * nx + p.vz * nz) * Math.sign(to - d); if (v < 0) { const s = Math.sign(to - d); p.vx -= v * s * nx; p.vz -= v * s * nz; }
}
