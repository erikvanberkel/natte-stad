// Barend performs in the street: who comes to listen and where they stand, what goes into the hat, and how it ends.
import { circleVs } from './collide.js';
import { ACT, turns } from './barend.js';
import { spoken } from './scenes.js';
import { S } from '../world/layout.js';
import { dampAngle, dist, wrapAngle } from '../core/util.js';

const HEARD = [40, 60]; // metres: by himself, and once he has his loudspeaker back
const MOST = 15; const BRISK = 2.6; // so many listeners, and how fast they come up
const RINGS = [3.3, 4.4, 5.5]; const APART = 1.15; const FRONT = 1.65; // how far from him they stand, how far from each other, and how far round to either side, in radians
const PAY = [1, 2, 3, 5, 8]; // euros a listener for each line, and double for one that was a gamble
const WARN = [0, 0, 0.5, 0.75, 0]; const TIP = 0.5; // the chance that a line puts them on edge, and that the one after that is too much
const AWAY = 3; const PATIENCE = 20; // metres and seconds after which a show is over by itself
const CLAP = 10; const RAGE = 10; const BORED = 180; // seconds
const HIDES = 5; const NEAR = 12; const DUTY = 6; // so many listeners within so many metres hide him; and how many seconds an officer forgets what he came for
const FLOOR = new Set([S.WALK, S.PLAZA, S.GRASS]);

const loud = ({ story }) => story.tour > 0 || story.loud; // whether he has his loudspeaker
const things = [];
const blocked = (game, x, z, r, y, solid = () => true) => [game.world, game.clutter].some((w) => w?.query(x, z, r + 0.6, things).some((c) => y < c.top - 0.2 && !c.of?.hit && solid(c) && circleVs(x, z, r, c)));
// Can somebody stand here to listen? Not half on the road, and at his height: not at the foot of a wall he stands on.
export function room(game, x, z, y) {
  const { city } = game; for (const [dx, dz] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) if (!FLOOR.has(city.surface(x + dx, z + dz)) || city.isWater(x + dx, z + dz)) return false;
  if ((game.kees && dist(x, z, game.kees.x, game.kees.z) < 1.1) || game.peds.some((o) => o.name && dist(x, z, o.x, o.z) < 0.9)) return false; // taken: by the screen of Kees, or by somebody with a name
  return Math.abs(city.footHeight(x, z) - y) < 0.6 && !blocked(game, x, z, 0.45, y) && !game.vehicles.some((v) => Math.abs(v.x - x) < 9 && Math.abs(v.z - z) < 9 && circleVs(x, z, 0.4, { ...v, r: undefined }));
}
// Is the straight way there free of buildings, water and walls? Trees and lamp posts they walk round.
export function clear(game, a, b) {
  const { city } = game; const d = dist(a.x, a.z, b.x, b.z); const n = Math.ceil(d);
  for (let k = 0; k <= n; k++) { const x = a.x + ((b.x - a.x) * k) / (n || 1); const z = a.z + ((b.z - a.z) * k) / (n || 1); if (city.surface(x, z) === S.BUILDING || city.isWater(x, z) || blocked(game, x, z, 0.32, city.footHeight(x, z), (c) => c.r === undefined || c.r > 0.6)) return false; }
  return true;
}
// The places round him, best first: a half circle in front of him, and where there is no room for that, the rest of the pavement. Turns him to where most of them are.
function places(game, p) {
  const all = []; RINGS.forEach((r, ring) => { const n = Math.floor((6.283 * r) / APART); for (let k = 0; k < n; k++) { const a = ((k + (ring % 2) / 2) / n) * 6.283; const x = p.x + Math.sin(a) * r; const z = p.z + Math.cos(a) * r; if (room(game, x, z, p.y) && clear(game, p, { x, z })) all.push({ x, z, a, ring }); } });
  const first = game.story.toward ?? p.yaw; let yaw = first; let best = -1; for (let k = 0; k < 16; k++) { const a = first + (k / 16) * 6.283; const n = Math.min(MOST, all.filter((q) => Math.abs(wrapAngle(q.a - a)) < FRONT).length) - Math.abs(wrapAngle(a - first)) * 0.8; if (n > best) { best = n; yaw = a; } }
  for (const q of all) { const s = Math.sin(q.a); const c = Math.cos(q.a); const off = Math.abs(wrapAngle(q.a - yaw)); q.rank = q.ring + (off < FRONT ? 0 : 3 + off); q.back = [1.1, 0.6].map((d) => ({ x: q.x + s * d, z: q.z + c * d })).find((b) => room(game, b.x, b.z, p.y)) ?? q; }
  return { yaw: wrapAngle(yaw), seats: all.sort((a, b) => a.rank - b.rank) };
}

const idles = (o) => o.role === 'ped' && !o.name && (!o.keep || o.fan) && o.down <= 0 && !o.swim && (o.state === 'walk' || o.state === 'idle');
// Whoever hears him and can get to him comes along; those who came for him look further for a place. Returns how many do, or minus one if there were people but none of them could.
function gather(game, s) {
  const far = HEARD[loud(game) ? 1 : 0]; let near = 0; let come = 0;
  for (const o of game.peds) {
    if (s.crowd.length >= MOST) break; if (!idles(o) || dist(o.x, o.z, s.x, s.z) > far || Math.abs(o.y - s.y) > 3 || o.bored > game.time) continue; near++; if (o.lost > game.time) continue;
    const free = s.seats.filter((q) => !q.by); const best = free.splice(0, 5).sort((a, b) => dist(a.x, a.z, o.x, o.z) - dist(b.x, b.z, o.x, o.z)); const seat = (o.fan ? [...best, ...free] : best.slice(0, 2)).find((q) => clear(game, o, q)); if (!seat) { o.lost = game.time + 3; continue; }
    seat.by = o; Object.assign(o, { state: 'listen', show: s, seat, there: false, late: game.time + (dist(o.x, o.z, seat.x, seat.z) / BRISK) * 1.6 + 4, sidestep: 0, waiting: null }); s.crowd.push(o); come++;
  }
  return come || !near ? come : -1;
}
// Somebody goes on with their day, or waits for more when they came for him.
function dismiss(game, s, o) { o.seat.by = null; o.bored = o.fan ? 0 : game.time + BORED; if (o.show === s) { o.show = null; if (o.state === 'listen' || o.state === 'angry') Object.assign(o, o.fan ? { state: 'idle', idle: 1e9 } : { state: 'walk', goal: null }); } }
function close(game) { const s = game.show; game.show = null; for (const o of s.crowd) dismiss(game, s, o); }

// Where his loudspeaker goes: at his side, or behind him, wherever there is room for it.
function beside(game, s) { for (const a of [1.8, -1.8, 2.4, -2.4, 3.14]) { const x = s.x + Math.sin(s.yaw + a) * 1.2; const z = s.z + Math.cos(s.yaw + a) * 1.2; if (room(game, x, z, s.y)) return { x, y: game.city.footHeight(x, z), z, yaw: s.yaw }; } return null; }

// Takes his place and has everybody come who can hear him, without a word yet. Returns the show, or null after telling why there is none.
export function open(game, dice = Math.random) {
  const p = game.player; const { story } = game; const old = game.show; const no = (text) => { game.fx.toast(text); return null; };
  if (old?.stage === 'angry') return no('They have stopped listening. Run!');
  if (p.airborne || p.y > game.city.footHeight(p.x, p.z) + 0.6) return no('Up here only the gulls can hear you');
  const { yaw, seats } = places(game, p); if (!seats.length) return no('No room for an audience here');
  const s = { stage: 'act', crowd: [], seats, x: p.x, y: p.y, z: p.z, yaw, line: 0, hat: 0, edge: false, glad: 0, size: 0, speaker: null, saying: null, t: 0, look: 0, job: story.active, dice };
  const come = gather(game, s); if (come < 0) return no('They can hear you, but they cannot get to you'); if (!come) return no(game.peds.some((o) => o.bored > game.time && dist(o.x, o.z, p.x, p.z) < HEARD[0]) ? 'They have heard you here. Try another street' : 'Nobody within earshot. Try a busier street');
  if (old) close(game); game.show = s; if (loud(game)) s.speaker = beside(game, s); return s;
}
// Starts a show, or says the next line. Returns whether he opened his mouth.
export function perform(game, dice = Math.random) {
  const { story } = game; if (story.line || game.show?.saying) return false; const s = game.show?.stage === 'act' ? game.show : open(game, dice); if (!s) return false;
  game.acts ??= ACT.map(turns); s.dice = dice; s.saying = story.line = spoken('B', game.acts[s.line]()); s.line++; s.t = 0; return true;
}
// What they made of the line that was just said.
function heard(game, s) {
  const risk = s.edge; s.saying = null; if (risk && s.dice() < TIP) { endShow(game, 'tip'); return; }
  s.glad = 2; s.hat += s.crowd.filter((o) => o.there).length * PAY[s.line - 1] * (risk ? 2 : 1); s.edge = s.dice() < WARN[s.line - 1]; if (s.line === ACT.length) endShow(game, 'bow');
}
// how: 'bow', and the hat is his; 'tip', and they come after him; 'broken', and everybody goes their way.
export function endShow(game, how) {
  const s = game.show; if (!s) return; s.how ??= how; if (how === 'broken') { if (game.story.line === s.saying) game.story.line = null; close(game); return; } if (s.stage !== 'act') return; s.saying = null; s.edge = false;
  if (how === 'bow') {
    if (s.hat) { game.player.money += s.hat; game.fx.sound('coin'); game.fx.toast(`In the hat: €${s.hat}`); game.fx.save(); }
    for (const o of s.crowd) if (!o.there) dismiss(game, s, o); s.crowd = s.crowd.filter((o) => o.show === s); s.stage = 'clap'; s.t = CLAP; if (!s.crowd.length) close(game); return;
  }
  s.hat = 0; s.stage = 'angry'; s.t = RAGE; const p = game.player; const rank = s.crowd.filter((o) => o.there).sort((a, b) => dist(a.x, a.z, p.x, p.z) - dist(b.x, b.z, p.x, p.z)); const mad = new Set(rank.slice(0, 3));
  for (const o of s.crowd) if (mad.has(o)) { o.state = 'angry'; o.cool = 0.4 + Math.random() * 0.6; } else dismiss(game, s, o); s.crowd = [...mad]; game.fx.toast('That was one line too many. Run!');
}
export function updateShow(game, dt) {
  const s = game.show; if (!s) return; const p = game.player; const { story } = game; s.glad = Math.max(0, s.glad - dt);
  s.crowd = s.crowd.filter((o) => { const stays = o.show === s && !o.gone && (o.state === 'listen' || o.state === 'angry') && (o.there || game.time < o.late); if (!stays) dismiss(game, s, o); return stays; });
  if (s.stage !== 'act') { s.t -= dt; if (s.t <= 0 || !s.crowd.length) close(game); return; }
  if (p.down > 0 || p.swim || p.out || story.active !== s.job) { endShow(game, s.job || !story.active ? 'broken' : 'bow'); return; } // a job of his own that begins is a way of leaving
  if (!s.crowd.length || p.vehicle || p.entering || game.who !== 'B' || p.item !== 4 || dist(p.x, p.z, s.x, s.z) > AWAY) { endShow(game, 'bow'); return; }
  if (s.saying && story.line !== s.saying) { heard(game, s); if (s.stage !== 'act') return; }
  if (!s.saying) { s.t += dt; if (s.t > PATIENCE) { endShow(game, 'bow'); return; } }
  s.size = s.crowd.filter((o) => o.there).length; s.look -= dt; if (s.look <= 0) { s.look = 0.5; gather(game, s); } if (p.gait < 0.4) p.yaw = dampAngle(p.yaw, s.yaw, 6, dt);
}

// Whether there are enough people round him to be one of them. Whoever claps counts too.
export function covered(game) { const s = game.show; const p = game.player; return !!s && s.stage !== 'angry' && !p.vehicle && s.crowd.reduce((n, o) => n + (o.there && dist(o.x, o.z, p.x, p.z) < NEAR ? 1 : 0), 0) >= HIDES; }
// What the two bars say, or null when he is not performing.
export function mood(game) { const s = game.show; return s?.stage === 'act' ? { hat: `€${s.hat}`, full: Math.min(1, s.hat / 200), v: s.edge ? 0.12 : 1 - 0.15 * s.line, says: s.edge ? 'On edge' : ['Curious', 'Charmed', 'Amused', 'Puzzled', 'Uneasy'][s.line - (s.saying ? 1 : 0)] ?? 'Uneasy' } : null; }
// Whether they clap: at the end, and for a moment after a line that went down well.
export const applauds = (s) => s.stage === 'clap' || s.glad > 0;

// ---- those who listen, and those who have heard enough ----
// An officer with one or two stars to chase stops for a good show, once. Returns whether he is listening.
export function listens(o, dt, game) {
  const p = game.player; const { level } = game.heat; o.listening = level > 2 ? 0 : Math.max(0, (o.listening ?? 0) - dt);
  if (!o.listening && !o.heard && (level === 1 || level === 2) && game.show?.stage === 'act' && !p.vehicle && dist(o.x, o.z, p.x, p.z) < NEAR) { o.heard = true; o.listening = DUTY; }
  if (!o.listening) return false; o.yaw = dampAngle(o.yaw, Math.atan2(p.x - o.x, p.z - o.z), 7, dt); return true;
}
const STILL = [0, 0];
const lose = (o) => { o.state = 'walk'; o.goal = null; return STILL; };
// Where a listener wants to go now: to their place, round whoever performs, and a step back from it when it gets uncomfortable.
export function attend(o, dt, game) {
  const s = game.show; if (!s || o.show !== s) return lose(o); const p = game.player; const to = s.edge && o.there ? o.seat.back : o.seat; const dx = to.x - o.x; const dz = to.z - o.z; const d = Math.hypot(dx, dz); if (d < 0.45) o.there = true;
  const at = dist(p.x, p.z, o.x, o.z) < 14 ? p : s; if (o.there) o.yaw = dampAngle(o.yaw, Math.atan2(at.x - o.x, at.z - o.z), 7, dt); if (d < 0.12) return STILL;
  o.sidestep = Math.max(0, o.sidestep - dt); if (!o.there && o.stuck > 0.25 && !o.sidestep) { o.sidestep = 0.7; o.sideDir = Math.random() < 0.5 ? 1 : -1; }
  const v = o.there ? Math.min(0.9, d * 3) : Math.min(BRISK, 0.5 + d * 2.5); const a = Math.atan2(dx, dz) + (o.sidestep > 0 ? o.sideDir * 1.35 : 0); let mx = Math.sin(a) * v; let mz = Math.cos(a) * v;
  const gap = dist(o.x, o.z, s.x, s.z); if (gap < 2.4 && gap > 0.01) { const k = (2.4 - gap) * 2; const ex = (o.x - s.x) / gap; const ez = (o.z - s.z) / gap; const turn = ex * mz - ez * mx > 0 ? 1 : -1; mx += (ex - ez * turn) * k; mz += (ez + ex * turn) * k; }
  return [mx, mz];
}
// Runs after him, and gets a few blows in.
export function rage(o, dt, game) {
  const s = game.show; const p = game.player; if (!s || o.show !== s || !p.free || p.vehicle || p.swim) return lose(o); const dx = p.x - o.x; const dz = p.z - o.z; const d = Math.hypot(dx, dz) || 1; o.cool -= dt;
  if (d < 1.2 && Math.abs(p.y - o.y) < 2) { o.yaw = dampAngle(o.yaw, Math.atan2(dx, dz), 12, dt); if (o.cool <= 0) { o.cool = 1.3; o.act = 0.36; o.actKind = 'punch'; game.fx.sound('hit', p.x, p.z); p.hurt(4, game, dx / d, dz / d); } return STILL; }
  return game.city.isWater(o.x + (dx / d) * 1.5, o.z + (dz / d) * 1.5) ? STILL : [(dx / d) * 5.2, (dz / d) * 5.2];
}
