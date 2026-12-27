// Places you can own: the door, the town that waits outside, and the till. What is special about one of them it brings along itself, as dweil.js does.
import { POI, S } from '../world/layout.js';
import { dist } from '../core/util.js';
import { StaticWorld, circleVs } from './collide.js';
import { DWEIL } from './dweil.js';
import { endShow } from './show.js';

export const PLACES = { dweil: DWEIL };
const DAY = 24 * 55; // seconds to a day of the clock
const DOOR = 1.9; const REACH = 1.2; // metres: how near you have to be to the door in the street, and to anything inside
const TOWN = ['city', 'world', 'clutter', 'vehicles', 'peds', 'trams', 'shots', 'cash', 'population', 'police']; // all that waits outside
const PAVED = new Set([S.WALK, S.PLAZA]);

export const euro = (n) => `€${n.toLocaleString('en')}`;

// Why the door stays shut for you now, or null if it does not.
export function whyShut(game, id = 'dweil') {
  const { active } = game.story; const { sale, shut } = PLACES[id]; if (!game.own[id]) return shut; if (game.heat.level > 0) return 'Lose the Stadswacht first';
  return active && (active === sale || active.at !== id) ? 'Finish the job first' : null; // a job of the place itself is no reason
}

const put = (game, at) => { const p = game.player; Object.assign(p, at, { y: game.city.footHeight(at.x, at.z), vx: 0, vz: 0, vy: 0, airborne: false, swim: false, slide: null, high: 0, entering: null }); game.prompt = game.ride = null; game.fx.moved(); };

// Puts the town aside as it is, and the room in its place.
export function enterPlace(game, id) {
  const { room, indoors } = PLACES[id]; const { x, z, yaw } = room.door; if (game.inside) return; endShow(game, 'bow'); endShow(game, 'broken');
  const nobody = { update() {}, heli: null, parked: new Map() }; game.inside = { id, town: Object.fromEntries(TOWN.map((k) => [k, game[k]])) };
  Object.assign(game, { ...indoors(), clutter: new StaticWorld([]), vehicles: [], peds: [], trams: [], shots: [], cash: [], population: nobody, police: nobody, shut: null }); if (!game.story.active) Object.assign(game, { markers: [], waypoint: null, objective: null });
  Object.assign(game.player, { item: 0, brolly: false, aiming: false, act: 0, down: 0 }); put(game, { x: x + Math.sin(yaw) * 2.2, z: z + Math.cos(yaw) * 2.2, yaw });
}
// Back to the town, that has not moved, and onto the pavement with the door behind you.
export function leavePlace(game) {
  if (!game.inside) return; const { id, town } = game.inside; Object.assign(game, town, { inside: null }); put(game, { ...clear(game, POI[id]), yaw: POI[id].yaw });
}
// The nearest place to `at` where you can stand and walk on: a car may be parked against the door, or somebody may wait there.
function clear(game, at) {
  const { city, vehicles, peds } = game; const R = 0.4; const solid = (w, x, z) => w?.query(x, z, 1, []).some((c) => !c.of?.hit && circleVs(x, z, R, c));
  const free = (x, z) => [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R]].every(([a, b]) => PAVED.has(city.surface(x + a, z + b))) && ![game.world, game.clutter].some((w) => solid(w, x, z)) && !peds.some((o) => dist(o.x, o.z, x, z) < 0.8) && !vehicles.some((v) => circleVs(x, z, R, { ...v, r: undefined }));
  for (let r = 0; r < 40; r += 0.4) for (let k = 0; k < (r ? 16 : 1); k++) { const x = at.x + Math.sin(k * 0.3927) * r; const z = at.z + Math.cos(k * 0.3927) * r; if (free(x, z)) return { x, z }; }
  return { x: at.x, z: at.z };
}

// What E does where you stand, each with its place: a door in the street, or whatever there is inside. Without `act` the text only tells you something.
function uses(game) {
  const { inside } = game; if (!inside) return Object.keys(PLACES).map((id) => { const why = whyShut(game, id); return { at: POI[id], r: DOOR, text: why ?? `Go into ${POI[id].name}`, act: why ? null : () => { game.fx.sound('door'); enterPlace(game, id); } }; });
  const { door, till } = PLACES[inside.id].room; const n = full(game.own[inside.id]);
  return [{ at: door, r: REACH, text: 'Go outside', act: () => { leavePlace(game); game.fx.sound('door'); } }, { at: till, r: REACH, text: n ? `Empty the till: ${euro(n)}` : 'Nothing in the till yet', act: n ? () => emptyTill(game) : null }];
}
// Offers the nearest of them, and does it when asked. Returns whether it did.
export function usePlace(game, use) {
  const p = game.player; const far = (q) => dist(p.x, p.z, q.at.x, q.at.z); const [best] = uses(game).filter((q) => far(q) < q.r).sort((a, b) => far(a) - far(b)); if (!best) return false;
  game.prompt = { key: best.act ? 'E' : '!', text: best.text }; if (!use || !best.act) return false; game.prompt = null; best.act(); return true;
}

// Whole euros in the till; what is left over stays in it.
const full = (own) => Math.floor((own?.till ?? 0) + 1e-6);
export function earn(game, dt) {
  for (const [id, own] of Object.entries(game.own)) { const { rate, holds } = PLACES[id]; const day = rate[own.jobs]; if (own.till < day * holds) own.till = Math.min(day * holds, own.till + (day * dt) / DAY); }
}
// Returns how much there was in it.
export function emptyTill(game) {
  const own = game.own[game.inside?.id]; const n = full(own); if (!n) return 0;
  own.till = Math.max(0, own.till - n); game.player.money += n; game.fx.sound('coin'); game.fx.toast(`From the till: ${euro(n)}`); game.fx.save(); return n;
}
export function newDay(game) { for (const [id, own] of Object.entries(game.own)) PLACES[id].day(own); }
// Where you are on the map of the town: inside, that is at the door.
export const onMap = ({ inside, player }) => (inside ? POI[inside.id] : player);
