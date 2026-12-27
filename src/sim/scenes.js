// Building blocks for chapters: talking, watching, going somewhere, and who plays which part.
import { Person } from './people.js';
import { dist } from '../core/util.js';
import { TAKES } from './takes.js';

export class Failed extends Error {}
const NAMES = { S: 'Sjaan', B: 'Barend', R: 'Rinus', F: 'Fenna', K: 'Kees', W: 'Van Weelde', T: 'Truus', A: 'Estate agent' };
export const VOICE = { T: 'granny', A: 'clerk' }; // who borrows a voice from the street; everybody else has one of their own

export function* wait(s, secs) { let t = 0; while (t < secs) { t += s.dt; yield; } }
// A line stays up until it has been said and has sunk in; one without a recording for as long as it takes to read.
const lasts = (who, text) => TAKES[VOICE[who] ?? who]?.[text] + 0.4 || 1.3 + text.length * 0.052;
export const spoken = (who, text) => ({ who: NAMES[who], text, t: lasts(who, text) });
export function* speak(s, who, text) {
  const line = spoken(who, text);
  s.line = line;
  while (s.line === line) yield;
}
// Chat while playing: lines run on, the player keeps control.
export function chat(s, lines) {
  const it = (function* () { for (const [w, t] of lines) { yield* speak(s, w, t); } })();
  return { tick() { if (!this.done) this.done = it.next().done; } };
}
// cam, and for a line a camera of its own: from look(), or a function that finds one at that moment.
export function* scene(s, cam, lines) {
  const g = s.game;
  const cut = (c) => { g.cutscene = { ...(typeof c === 'function' ? c() : c), t: 0 }; }; cut(cam);
  yield* wait(s, 0.5);
  for (const [who, text, move] of lines) {
    if (move) cut(move);
    yield* speak(s, who, text);
  }
  g.cutscene = null; Object.assign(s.inp, { skip: false, enter: false, use: false, jump: false, attack: false }); // the press that ended it does nothing else
}
export function* reach(s, at, o = {}) {
  const g = s.game;
  const p = g.player;
  const r = o.r ?? 5;
  g.objective = o.text;
  while (true) {
    o.tick?.();
    const lost = o.need && p.vehicle !== o.need;
    const hot = o.calm && g.heat.level > 0;
    const target = lost ? o.need : at;
    g.waypoint = hot && !lost ? null : { x: target.x, z: target.z };
    g.markers = [{ x: target.x, z: target.z, kind: lost ? 'car' : 'goal', r }];
    g.objective = lost ? (o.lost ?? `Get back in the ${o.need.spec.name}`) : hot ? "Get out of the Stadswacht's sight" : o.text;
    if (o.onFoot && p.vehicle && dist(p.x, p.z, at.x, at.z) < r + 9) g.objective = 'Get out of the vehicle and walk to the marker (F)';
    if (o.need && !o.need.alive) throw new Failed(o.broken ?? 'The vehicle is a write-off.');
    if (g.timer && g.timer.t <= 0) throw new Failed(g.timer.why);
    if (g.timer) g.timer.t -= s.dt;
    if (!lost && !hot && p.free && dist(p.x, p.z, at.x, at.z) < r && (!o.onFoot || !p.vehicle) && (!p.vehicle || p.vehicle.speed < (o.speed ?? 6)) && (!o.ok || o.ok())) break;
    yield;
  }
  g.markers = []; g.waypoint = null;
}
export const look = (x, y, z, tx, ty, tz, dx = 0, dy = 0, dz = 0) => ({ x, y, z, tx, ty, tz, dx, dy, dz });
export function cast(s, name, x, z, yaw, lookOver) {
  for (const q of s.game.peds) if (q.name === name) q.gone = true; // whoever played this part before may still stand here
  const o = new Person(x, z);
  o.keep = true; o.yaw = yaw; o.state = 'idle'; o.idle = 1e9; o.name = name; o.immune = 1e9; o.y = 0.12;
  Object.assign(o.look, { brolly: null, scale: 1 }, lookOver);
  s.game.peds.push(o); s.props.push(o);
  return o;
}
export const RINUS = { skin: 0xf0c8a4, coat: 0xe9e4d6, pants: 0x3a4148, hair: 0x9a9a9a, hat: 'cap', hatColor: 0xd9553b, scale: 1.05, voice: 'R' };
export const FENNA = { skin: 0xf5d8bd, coat: 0x3f7d74, pants: 0x22282e, hair: 0xd9553b, hat: null, hatColor: 0x39543f, voice: 'F' };
export const WEELDE = { skin: 0xf0c8a4, coat: 0x1d2430, pants: 0x1d2430, hair: 0xe2d6bd, hat: null, hatColor: 0x39543f, scale: 1.04, voice: 'W' };
