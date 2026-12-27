// Everyone on foot: passers-by, officers, guards. Knocked-out people get up again.
import { circleVs } from './collide.js';
import { aloft, keepOut, waitAt } from './lookout.js';
import { offRoof, topAt } from './landing.js';
import { attend, listens, rage } from './show.js';
import { remark } from './barend.js';
import { apart, damp, dampAngle, dist, wrapAngle } from '../core/util.js';
import { WATER_Y, S } from '../world/layout.js';

const COATS = [0x2f3b46, 0x6b2f33, 0x39543f, 0xb08a3c, 0x7c8388, 0x22262a, 0xa85a3a, 0x3c5f80, 0x59406b, 0xd8d2c4, 0x1f5a56];
const PANTS = [0x22282e, 0x2f3f55, 0x4a4238, 0x1b1d20, 0x585d60];
const SKIN = [0xf0c8a4, 0xd9a47a, 0xb67c50, 0x8a5a38, 0x5f3d28, 0xf5d8bd];
const GREY = 0x8c8c8c; const HAIR = [0x2a1d14, 0x6b4a2a, 0xc49a52, 0x14100e, GREY, 0xa5512a, 0xe2d6bd];
const BROLLY = [0xc8372d, 0x1f6f8b, 0xf2b632, 0x22282e, 0x3f7d4e, 0xe07aa0, 0xeae6da, 0x5a3f7a];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const LINES = {
  bump: ['Oi. Pavement is shared.', 'Do I look like a door?', 'Sorry. No, wait. You are sorry.', 'Personal space. Two metres. Tradition.', 'Lovely. Wet AND shoved.'],
  hit: ['I have a dentist for this!', 'My sandwich!', 'That is going in the neighbourhood app!', 'I only came out for milk!', 'Unbelievable. Truly average violence.'],
  flee: ['Not in this weather!', 'I am going home!', 'Somebody call somebody!', 'I knew I should have stayed in Gouda!', 'Run! But carefully, it is slippery!'],
  jack: ['That is a lease!', 'My child seat is in there!', 'The clutch sticks, just so you know!', 'Take it. The MOT is due.', 'Not again!'],
  bike: ['Hey! That one was already stolen!', 'My bike! Well. A bike.', 'It has no brakes! Enjoy!'],
  idle: ['Nice weather for ducks.', 'It is not rain, it is atmosphere.', 'Just act normal.', 'Eight euros for a coffee.', 'The tram is late. Again.', 'You call this summer?', 'Dry spell at four, they said.', 'They are building another tower.'],
  officer: ['Come along, please!', 'Stop! In a calm manner!', 'That is a fine. That is also a fine!', 'I have a form for this!', 'Halt! I am wearing the wrong shoes!'],
  guard: ['Restricted area!', 'You got a visitor badge?', 'Kees said no humans!'],
};
// Whose voices there are, and what each of them has recorded. Capitals belong to the story.
const STREET = ['bump', 'hit', 'flee', 'jack', 'bike', 'idle']; const FORCE = ['officer', 'hit', 'jack']; const GATE = ['guard', 'hit'];
export const VOICES = {
  student: STREET, nurse: STREET, trader: STREET, granny: STREET, lad: STREET, clerk: STREET, docker: STREET, grandpa: STREET,
  sergeant: FORCE, constable: FORCE, rookie: FORCE, porter: GATE, watch: GATE, R: ['bump', 'hit'], F: ['bump', 'hit'], W: ['bump', 'hit'],
};
const WOMEN = new Set(['student', 'nurse', 'trader', 'granny', 'constable', 'watch', 'F']);
const CASTING = { ped: [['student', 'nurse', 'trader'], ['lad', 'clerk', 'docker']], officer: [['constable'], ['sergeant', 'sergeant', 'rookie']], guard: [['watch'], ['porter']] };
// A voice that goes with the rest of somebody.
function casting(role, hair) { const man = Math.random() < (role === 'ped' ? 0.5 : 0.65); return role === 'ped' && hair === GREY ? (man ? 'grandpa' : 'granny') : pick(CASTING[role][+man]); }
export const isMan = (look) => !WOMEN.has(look.voice);

let nextId = 1;
export class Person {
  constructor(x, z, role = 'ped') {
    this.id = nextId++;
    this.role = role;
    this.x = x; this.z = z; this.y = 0;
    this.vx = 0; this.vz = 0; this.vy = 0;
    this.yaw = Math.random() * 6.28;
    this.r = 0.32;
    this.hp = role === 'ped' ? 45 : 70;
    this.maxHp = this.hp;
    this.state = 'walk';
    this.phase = Math.random() * 6;
    this.gait = 0;
    this.down = 0;
    this.act = 0; this.actKind = null;
    this.pace = 1.15 + Math.random() * 0.6;
    this.look = role === 'officer'
      ? { coat: 0x1c3b52, pants: 0x16222c, skin: pick(SKIN), hair: pick(HAIR), hat: 'cap', hatColor: 0x1c3b52, vest: 0xd7e94a }
      : role === 'guard'
        ? { coat: 0x23292e, pants: 0x23292e, skin: pick(SKIN), hair: pick(HAIR), hat: 'helmet', hatColor: 0x3ce0ff }
        : { coat: pick(COATS), pants: pick(PANTS), skin: pick(SKIN), hair: pick(HAIR), hat: Math.random() < 0.25 ? 'beanie' : null, hatColor: pick(COATS), brolly: Math.random() < 0.55 ? pick(BROLLY) : null, scale: 0.92 + Math.random() * 0.16 };
    if (role in CASTING) this.look.voice = casting(role, this.look.hair);
    this.sayCool = 0;
    this.stuck = 0; this.hop = 0; // hop: how high the thing is that she is jumping over
  }
  get up() { return this.down <= 0; }
}

const near = []; const things = [];
// Shared walking physics. (mx, mz) is the wanted velocity.
export function movePerson(p, mx, mz, dt, game, accel = 12) {
  const { city, world } = game;
  if (p.down > 0) {
    p.vx = damp(p.vx, 0, p.airborne ? 0.2 : 4, dt);
    p.vz = damp(p.vz, 0, p.airborne ? 0.2 : 4, dt);
  } else {
    p.vx = damp(p.vx, mx, accel, dt);
    p.vz = damp(p.vz, mz, accel, dt);
  }
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  world.query(p.x, p.z, 1.2, near);
  // Street furniture only exists where the city is drawn, and only the player minds it: the others keep to where nothing stands.
  if (p === game.player && game.clutter) for (const c of game.clutter.query(p.x, p.z, 1.2, things)) if (!c.of.hit && p.y + 1.5 > c.of.y && !(p.airborne && c.top <= p.hop)) near.push(c); if (game.kees) near.push(game.kees);
  let bumped = false; let room = 0.15; // whoever lands in a hedge or on a bench slides off it
  const flying = p === game.player && p.airborne; if (flying) offRoof(p, near, game);
  for (const c of near) {
    if ((p.y > (flying ? topAt(c, p.x, p.z) : c.top) - 0.2 && c.kind !== 'edge') || (c.kind === 'rail' && p.y < -0.5)) continue; // the edge of the world has no top
    const h = circleVs(p.x, p.z, p.r, c);
    if (!h) continue;
    const slow = c.of || (flying && h.depth > 0.25); const out = slow ? Math.min(h.depth, room) : h.depth; if (slow) room -= out; p.x += h.nx * out; p.z += h.nz * out;
    const vn = p.vx * h.nx + p.vz * h.nz;
    if (vn < 0) { p.vx -= vn * h.nx; p.vz -= vn * h.nz; }
    bumped = true;
  }
  keepOut(p);
  const speed = Math.hypot(p.vx, p.vz);
  p.gait = speed;
  p.phase += speed * dt * (speed > 3 ? 1.9 : 2.5);

  const wet = city.isWater(p.x, p.z) || (p.y < -0.5 && city.wet.at(p.x, p.z) > 0);
  if (wet && p.y < 0.6) {
    if (!p.swim && p.y < WATER_Y + 0.4) { p.swim = true; p.down = 0; game.fx.burst('splash', p.x, WATER_Y, p.z, 1); game.fx.sound('splash', p.x, p.z); }
    p.vy = p.swim ? 0 : p.vy - 18 * dt;
    p.y = p.swim ? damp(p.y, WATER_Y - 1.05, 6, dt) : p.y + p.vy * dt;
    p.airborne = !p.swim;
    return bumped;
  }
  if (p.swim) {
    // Reached a quay: haul out.
    p.swim = false; p.y = 0; p.vy = 0;
  }
  const g = city.floorUnder(p.x, p.z, p.y);
  p.vy -= 20 * dt;
  p.y += p.vy * dt;
  if (p.y <= g) { p.y = p.y < g - 0.3 ? g : damp(p.y, g, 25, dt); p.vy = 0; p.airborne = false; } else if (p.y - g < 0.35 && p.vy <= 0) { p.y = damp(p.y, g, 18, dt); p.airborne = false; p.vy = 0; } else p.airborne = true;
  if (!p.airborne) { p.hop = 0; p.slide = null; }
  return bumped;
}

export function knock(p, vx, vz, up, secs, game) {
  if (p.immune > 0) return;
  p.vx = vx; p.vz = vz; p.vy = up; p.y += 0.1;
  p.airborne = true;
  p.down = Math.max(p.down, secs);
  p.fallYaw = Math.atan2(vx, vz);
  p.state = 'down'; p.act = 0; if (p.entering) p.entering = null; // a fall ends a blow and a step into a car
  game.fx.sound('thud', p.x, p.z, 1, p.y);
}

export function say(p, kind, game, chance = 1) {
  if (p.sayCool > 0 || Math.random() > chance || !VOICES[p.look.voice].includes(kind) || (p.name && game.story.line?.who === p.name)) return;
  p.sayCool = 5 + Math.random() * 5;
  game.fx.say(p, pick(LINES[kind]));
}

export function updatePed(p, dt, game) {
  p.sayCool -= dt;
  p.act = Math.max(0, p.act - dt);
  if (p.down > 0) {
    movePerson(p, 0, 0, dt, game);
    if (!p.airborne) p.down -= dt;
    if (p.down <= 0) { p.hp = p.maxHp; p.state = p.role === 'ped' ? 'flee' : 'walk'; p.fear = 6; p.threat = { x: game.player.x, z: game.player.z }; if (p.role === 'ped') say(p, 'hit', game, 0.7); }
    return;
  }
  if (p.swim) {
    // Swim for the nearest bank.
    const w = game.city.wet; const gx = w.at(p.x - 1, p.z) - w.at(p.x + 1, p.z); const gz = w.at(p.x, p.z - 1) - w.at(p.x, p.z + 1); const l = Math.hypot(gx, gz) || 1;
    movePerson(p, (gx / l) * 1.8, (gz / l) * 1.8, dt, game, 4);
    p.yaw = Math.atan2(gx, gz);
    return;
  }
  let mx = 0;
  let mz = 0;
  if (p.state === 'flee') {
    p.fear -= dt;
    const a = Math.atan2(p.x - p.threat.x, p.z - p.threat.z) + (p.veer ?? 0);
    mx = Math.sin(a) * 5.2; mz = Math.cos(a) * 5.2;
    if (p.fear <= 0) { p.state = 'walk'; p.goal = null; }
  } else if (p.state === 'idle') {
    p.idle -= dt;
    if (p.idle <= 0) p.state = 'walk';
  } else if (p.state === 'listen') { [mx, mz] = attend(p, dt, game);
  } else if (p.state === 'angry') { [mx, mz] = rage(p, dt, game);
  } else {
    if (!p.goal) pickGoal(p, game);
    const g = p.goal;
    const dx = g.x - p.x;
    const dz = g.z - p.z;
    const d = Math.hypot(dx, dz);
    if (p.waiting) {
      if (mayCross(p, dt, game)) p.waiting = null;
    } else if (d < 0.7) { nextGoal(p, game);
    } else { mx = (dx / d) * p.pace; mz = (dz / d) * p.pace; }
  }
  // Step round each other.
  for (const o of game.peds) {
    if (o === p || Math.abs(o.x - p.x) > 1 || Math.abs(o.z - p.z) > 1) continue;
    const d = dist(p.x, p.z, o.x, o.z);
    if (d < 0.8 && d > 0.01) { mx += ((p.x - o.x) / d) * 0.8; mz += ((p.z - o.z) / d) * 0.8; }
  }
  // Jump clear of an oncoming car.
  for (const v of game.vehicles) {
    if (v.speed < 7 || Math.abs(v.x - p.x) > 16 || Math.abs(v.z - p.z) > 16) continue;
    const rx = p.x - v.x;
    const rz = p.z - v.z;
    const ahead = (rx * v.vx + rz * v.vz) / v.speed;
    const side = (rx * v.vz - rz * v.vx) / v.speed;
    if (ahead > 0 && ahead < v.speed * 0.75 && Math.abs(side) < v.hx + 0.9) {
      const s = side > 0 ? 1 : -1;
      if (Math.random() < 0.5) { mx = (v.vz / v.speed) * s * 6; mz = (-v.vx / v.speed) * s * 6; }
      say(p, 'flee', game, 0.05);
    }
  }
  const hit = movePerson(p, mx, mz, dt, game);
  if (p.gait > 0.2) p.yaw = dampAngle(p.yaw, Math.atan2(p.vx, p.vz), 9, dt);
  if (hit && p.gait < 0.4 && (mx || mz)) { p.stuck += dt; if (p.stuck > 1.2) { p.stuck = 0; p.goal = null; p.veer = (Math.random() - 0.5) * 2.5; } } else p.stuck = 0;
}

export function scare(p, x, z, secs, game) {
  if (p.role !== 'ped' || p.down > 0 || p.immune > 0) return;
  if (p.state !== 'flee') say(p, 'flee', game, 0.25);
  p.state = 'flee'; p.fear = secs; p.threat = { x, z }; p.veer = (Math.random() - 0.5) * 0.9;
}

// ---- footpaths ----
// A step along the path is some eight metres, a little to one side so that people do not walk in file.
const place = (w, s, sway = 0.75) => { const p = w.path.at(((s % w.len) + w.len) % w.len, (Math.random() * 2 - 1) * sway); return { x: p.x, z: p.z }; };
function pickGoal(p, game) {
  let best = null;
  for (const w of game.city.walks) { if (p.x < w.x0 - 40 || p.x > w.x1 + 40 || p.z < w.z0 - 40 || p.z > w.z1 + 40) continue; const n = w.path.near(p.x, p.z); if (n.d < (best?.d ?? 200)) best = { w, ...n }; }
  if (!best) { p.state = 'idle'; p.idle = 9; return; }
  p.walk = best.w; p.s = best.s; p.dir = Math.random() < 0.5 ? 1 : -1; p.over = null; p.goal = { x: best.x, z: best.z };
  if (best.d < 1.2) nextGoal(p, game);
}
function nextGoal(p, game) {
  if (p.over) { // at the kerb: wait, then to the other side
    const c = p.over; p.over = null; p.waiting = c; p.waited = 0; p.walk = c.to; p.s = c.ts; p.dir = Math.random() < 0.5 ? 1 : -1; p.goal = place(c.to, c.ts, 0.4); return;
  }
  const { walk: w } = p; const step = 6 + Math.random() * 4; const ahead = (s) => ((((s - p.s) * p.dir) % w.len) + w.len) % w.len;
  const c = Math.random() < 0.35 ? w.cross.find((o) => { const d = ahead(o.s); return d > 0.6 && d < step; }) : null;
  if (c) { p.over = c; p.s = c.s; p.goal = place(w, c.s, 0.3); return; }
  p.s += p.dir * step; p.goal = place(w, p.s);
  // The path round a block by the river runs out where a bridge begins, and the one along the tram at the tunnel.
  if (game.city.isWater(p.goal.x, p.goal.z) || game.city.surface(p.goal.x, p.goal.z) === S.BUILDING) { p.dir *= -1; p.s += p.dir * step; p.goal = place(w, p.s, 0.3); }
  if (Math.random() < 0.012) { p.state = 'idle'; p.idle = 3 + Math.random() * 6; say(p, 'idle', game, 0.6); }
}
// Walk when the cars have red. Without lights: when nothing is coming, or when someone has waited long enough to be brave.
function mayCross(p, dt, game) {
  const { node, edge } = p.waiting; p.waited += dt; if (node.signal) return game.city.light(node, edge, game.time) === 'r' || p.waited > 12;
  return p.waited > 4 || (p.waited > 0.4 && !game.vehicles.some((v) => v.speed > 2 && dist(v.x, v.z, p.x, p.z) < 6 + v.speed * 2.2 && (p.x - v.x) * v.vx + (p.z - v.z) * v.vz > 0));
}

export function populatePeds(game, want) {
  const p = game.player;
  for (const o of game.peds) if (!o.keep && dist(o.x, o.z, p.x, p.z) > (o.car ? 215 : 125)) o.gone = true; // officers stay for as long as their car does
  const n = game.peds.reduce((s, o) => s + (o.role === 'ped' ? 1 : 0), 0);
  if (n >= want) return;
  const close = game.city.walks.filter((w) => p.x > w.x0 - 95 && p.x < w.x1 + 95 && p.z > w.z0 - 95 && p.z < w.z1 + 95);
  if (!close.length) return;
  let total = 0; for (const w of close) total += Math.min(w.len, 700);
  for (let t = 0; t < 12; t++) {
    // Long paths get more people, but only the part nearby counts.
    let r = Math.random() * total; const w = close.find((o) => (r -= Math.min(o.len, 700)) <= 0) ?? close[0]; const at = w.len > 700 ? w.path.near(p.x, p.z).s + (Math.random() - 0.5) * 240 : Math.random() * w.len;
    const { x, z } = place(w, at);
    const d = dist(x, z, p.x, p.z);
    if (d > 110 || !(game.warm ? d > 8 : game.population.hidden(x, z, 38))) continue;
    if (game.city.surface(x, z) !== S.WALK) continue;
    const q = new Person(x, z);
    q.y = 0.12;
    game.peds.push(q);
    return;
  }
}

// ---- officers and guards ----
export function updateHunter(p, dt, game) {
  p.sayCool -= dt;
  p.act = Math.max(0, p.act - dt);
  p.cool = Math.max(0, (p.cool ?? 0) - dt);
  if (p.down > 0 || p.swim) { updatePed(p, dt, game); return; }
  const t = game.player;
  const guard = p.role === 'guard';
  const d = t.state === 'lift' ? 99 : apart(p, t); // through the glass of a lift nobody gets hold of her
  const up = !guard && aloft(t); const hostile = (t.free || up) && (guard ? p.alert > 0 : game.heat.level > 0);
  if (guard) {
    if (t.free && d < (t.brolly ? 7 : 15) && game.city.lineOfSight(p.x, p.z, t.x, t.z) && game.guardsActive) { if (!(p.alert > 0)) say(p, 'guard', game); p.alert = 9; }
    p.alert = Math.max(0, (p.alert ?? 0) - dt);
  }
  if (!guard && listens(p, dt, game)) { movePerson(p, 0, 0, dt, game); return; }
  if (!guard && d < 7) remark(game, 'officer', 0.02);
  let gx = p.post?.x ?? p.x;
  let gz = p.post?.z ?? p.z;
  let speed = 1.6;
  if (hostile) {
    const see = guard || game.heat.known;
    ({ x: gx, z: gz } = up ? waitAt(p, game.queue = (game.queue ?? 0) + 1) : see ? t : game.heat.last);
    speed = guard ? 5.4 : 5.9;
    say(p, guard ? 'guard' : 'officer', game, 0.004);
    if (t.vehicle && t.vehicle.speed > 6 && p.car?.alive && !p.car.barricade && dist(p.x, p.z, p.car.x, p.car.z) < 25) { gx = p.car.x; gz = p.car.z; if (dist(p.x, p.z, gx, gz) < 3.4) { p.gone = true; p.car.crew = (p.car.crew ?? 0) + 1; p.car.driver ??= game.makeDriver(p.car); return; } }
    const reach = t.vehicle ? t.vehicle.hx + 1.5 : 1.25;
    if (d < reach + 0.4 && Math.abs(t.y - p.y) < 2) {
      speed = d < reach * 0.8 ? 0 : speed;
      if (guard || (game.heat.level >= 3 && !t.vehicle)) {
        if (p.cool <= 0 && !t.vehicle) { p.cool = 1.1; p.act = 0.35; p.actKind = 'punch'; t.hurt(guard ? 12 : 9, game, (t.x - p.x) / d, (t.z - p.z) / d); }
      }
      if (!guard && (!t.vehicle || t.vehicle.speed < 2.5)) t.held = Math.max(t.held, 0.2);
    } else if (!guard && game.heat.level >= 3 && d < 24 && d > 3 && p.cool <= 0 && game.city.lineOfSight(p.x, p.z, t.x, t.z)) {
      p.cool = 1.3 + Math.random(); p.act = 0.3; p.actKind = 'shoot';
      game.shootPellet(p, t);
    }
  } else if (p.car && !guard) {
    // Shift over: back to the car, or off home.
    gx = p.car.x; gz = p.car.z;
    if (dist(p.x, p.z, gx, gz) < 3.4) { p.gone = true; p.car.crew = (p.car.crew ?? 0) + 1; p.car.driver ??= game.makeDriver(p.car); return; }
  }
  const dx = gx - p.x;
  const dz = gz - p.z;
  const l = Math.hypot(dx, dz);
  let mx = 0;
  let mz = 0;
  if (l > 0.6 && speed) {
    const a = Math.atan2(dx, dz) + (p.sidestep > 0 ? p.sideDir * 1.35 : 0);
    mx = Math.sin(a) * speed; mz = Math.cos(a) * speed;
  }
  p.sidestep = Math.max(0, (p.sidestep ?? 0) - dt);
  const hit = movePerson(p, mx, mz, dt, game);
  if (hit && p.gait < speed * 0.4 && l > 1.5) { p.sidestep = 0.9; p.sideDir = Math.random() < 0.5 ? 1 : -1; }
  if (p.gait > 0.3) p.yaw = dampAngle(p.yaw, Math.atan2(p.vx, p.vz), 12, dt);
  else if (hostile) p.yaw += wrapAngle(Math.atan2(t.x - p.x, t.z - p.z) - p.yaw) * Math.min(1, 10 * dt);
}
