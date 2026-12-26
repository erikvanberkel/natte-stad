// Lane-following drivers for cars and cyclists, the trams, and population control.
import { SPECS } from './vehicle.js';
import { wayRound } from './pass.js';
import { boxVsBox } from './collide.js';
import { TUNNEL } from '../world/plan.js';
import { clamp, dist, wrapAngle } from '../core/util.js';

const CAREFUL = 6.5; // m/s, for going round something at ease
const PATIENCE = 1.5; // seconds, before somebody who takes fright and finds no way out starts to push
const RUSH = 1.7; // how much faster than usual somebody drives who takes fright
const CAR_COLORS = [0x9aa3a8, 0x2b2f33, 0xe4e2da, 0x7a1f22, 0x1f3d5c, 0x5b6d5a, 0xb58a3a, 0x39474f, 0xc4c8c9, 0x46324a, 0xd2602c];
const MIX = ['hatch', 'hatch', 'sedan', 'sedan', 'estate', 'suv', 'taxi', 'van', 'van', 'truck', 'sport'];
export const colorFor = (type, rnd = Math.random) => ({ taxi: 0x24292c, wacht: 0xf2f4f3, wachtbus: 0xf2f4f3, spuit: 0xf2f4f3 }[type]
  ?? CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)]);

// Place and direction `at` metres along a lane.
export function onLane(l, at) {
  const P = l.pts; let k = 0; for (; k < P.length - 2; k++) { const d = dist(P[k].x, P[k].z, P[k + 1].x, P[k + 1].z); if (at < d) break; at -= d; }
  const dx = P[k + 1].x - P[k].x; const dz = P[k + 1].z - P[k].z; const d = Math.hypot(dx, dz) || 1; return { x: P[k].x + (dx / d) * at, z: P[k].z + (dz / d) * at, dx: dx / d, dz: dz / d };
}
// A smooth bend from the end of one lane to the start of the next, without the two ends themselves.
function bend(l, m) {
  const a = l.pts[l.pts.length - 1]; const b = m.pts[0]; const d = dist(a.x, a.z, b.x, b.z); const k = d * 0.39; const n = Math.max(2, Math.ceil(d / 2.4)); const out = [];
  const c = [a.x + l.d1.x * k, a.z + l.d1.z * k]; const e = [b.x - m.d0.x * k, b.z - m.d0.z * k];
  for (let i = 1; i < n; i++) { const t = i / n; const u = 1 - t; const p = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; out.push({ x: p[0] * a.x + p[1] * c[0] + p[2] * e[0] + p[3] * b.x, z: p[0] * a.z + p[1] * c[1] + p[2] * e[1] + p[3] * b.z }); }
  return out;
}
// Speed at which a bend through three points still feels calm.
function calm(a, b, c, bike) {
  const area = Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) / 2; if (area < 0.02) return 99;
  const R = (dist(a.x, a.z, b.x, b.z) * dist(b.x, b.z, c.x, c.z) * dist(c.x, c.z, a.x, a.z)) / (4 * area); return Math.max(bike ? 3.2 : 4.4, Math.sqrt((bike ? 2.6 : 3.2) * R));
}

// A driver that keeps to its lane, obeys lights, gives way and brakes for whatever is in the way.
export class LaneDriver {
  constructor(city, v, edge, from, at = 0) {
    this.city = city;
    this.v = v;
    this.bike = !!v.spec.bike;
    this.pts = [];
    this.i = 0;
    this.cruise = this.bike ? 4.6 + Math.random() * 1.6 : 10 + Math.random() * 3.5;
    this.stuck = 0;
    this.wait = 0;
    this.blocked = null;
    this.think = Math.random() * 0.1;
    this.limit = this.cruise;
    this.panic = 0;
    // Taxi drivers go round what stands in the way: so many metres beside the lane, to the right when positive, after backing up so far. held: how long they have stood behind something, shut: how long there has been no way out, ram: how long the push goes on before they back up for the next.
    this.nimble = v.type === 'taxi'; this.side = 0; this.room = 0; this.held = 0; this.shut = 0; this.ram = 0; this.clear = false;
    this.enter(edge, from, at);
  }
  // Adds a street and the bend after it to the path. Points know the street's end (stop) and how fast a car may pass them (max).
  enter(edge, from, at = 0) {
    const off = this.bike ? 'bike' : 'lane'; const l = this.city.lane(edge, from, edge[off]); const first = this.pts.length;
    this.edge = edge; this.from = from; this.lane = l; this.to = l.to;
    let run = 0; l.pts.forEach((p, k) => { if (k) run += dist(p.x, p.z, l.pts[k - 1].x, l.pts[k - 1].z); if (run >= at || k > l.pts.length - 3) this.pts.push({ x: p.x, z: p.z }); });
    const outs = this.city.exits(l.to, edge); let r = Math.random() * outs.reduce((s, o) => s + o.w, 0); this.next = outs[outs.length - 1]; for (const o of outs) { r -= o.w; if (r <= 0) { this.next = o; break; } }
    this.pts[this.pts.length - 1].stop = { n: l.to, e: edge, right: this.next.turn > 0.6 };
    this.pts.push(...bend(l, this.city.lane(this.next.e, l.to, this.next.e[off])));
    const P = this.pts; for (let k = Math.max(0, first - 1); k < P.length; k++) { P[k].max = k && k < P.length - 1 ? calm(P[k - 1], P[k], P[k + 1], this.bike) : 99; P[k].s = k ? P[k - 1].s + dist(P[k].x, P[k].z, P[k - 1].x, P[k - 1].z) : 0; }
  }
  // Point k of the path, or a place `side` metres to the right of it.
  place(k, side) {
    const P = this.pts; if (!side) return P[k]; const a = P[Math.max(0, k - 1)]; const b = P[Math.max(1, k)]; const d = dist(a.x, a.z, b.x, b.z) || 1; return { x: P[k].x - ((b.z - a.z) / d) * side, z: P[k].z + ((b.x - a.x) / d) * side };
  }
  // Where to steer for from a place near point i of the path, `side` metres beside it.
  aim(v, i, speed, side) {
    const look = this.bike ? 2.2 + speed * 0.3 : 3.2 + speed * 0.42; const P = this.pts; let k = i; let acc = dist(v.x, v.z, P[k].x, P[k].z);
    while (k < P.length - 1 && acc < look) { acc += dist(P[k].x, P[k].z, P[k + 1].x, P[k + 1].z); k++; }
    return this.place(k, side);
  }
  // Does what stands in front stay there? Not if the first of the queue waits its turn: for the lights, for whoever has right of way, for a tram or for somebody who crosses.
  stays(o) {
    const still = (q) => q?.spec && !q.tram && !q.barricade && Math.hypot(q.vx, q.vz) < 0.3;
    for (let k = 0; k < 12 && still(o); k++) { if (!(o.ai instanceof LaneDriver)) return true; if (o.ai.atLight || !o.ai.blocked) return false; o = o.ai.blocked; } return false;
  }
  // Is there a way round whatever is in the way, and is it needed?
  dodge(game) {
    const { v, pts } = this; const scared = this.panic > 0; this.clear = false; if (this.room > 0) return; if (!scared) this.shut = 0;
    // Without a fright only round what stays there, and not while the lights ahead are red.
    const left = this.stays(this.blocked); this.held = left && v.speed < 0.5 && !this.atLight ? this.held + 0.1 : v.speed > 3 || !left ? 0 : this.held;
    if (!scared && !this.side) { if (this.held < 2) return; for (let k = this.i, run = 0; k < pts.length && run < 35; k++) { if (k > this.i) run = pts[k].s - pts[this.i].s; const q = pts[k].stop; if (q && this.city.light(q.n, q.e, game.time) !== 'g') return; } }
    // How fast it can go at each point, with the bends that follow.
    const pace = []; for (let k = pts.length - 1; k >= this.i; k--) pace[k] = Math.min(pts[k].max, k < pts.length - 1 ? Math.sqrt(pace[k + 1] ** 2 + 4.4 * (pts[k + 1].s - pts[k].s)) : 99);
    const way = wayRound(this, game, (k) => (scared ? RUSH * Math.min(this.cruise, pace[k]) : Math.min(CAREFUL, pace[k])), scared ? 6.5 : 11);
    // No way out: how long already? After a while it pushes, and backs up for the next push when it gets no further.
    if (way.side === null) {
      if (!scared) return; if (this.shut < PATIENCE) { this.shut = way.wait || v.speed > 1 ? 0 : this.shut + 0.1; this.ram = 1; } else if (v.vf > 5) this.shut = 0; else { this.ram -= 0.1; if (this.ram < 0 && v.speed < 0.5) { this.back = 1; this.ram = 2; } }
      return;
    }
    this.side = way.side; this.room = way.back; this.shut = 0; this.clear = this.side !== 0;
  }
  update(dt, game) {
    const v = this.v;
    // Advance along the path and always keep the next street loaded.
    while (this.i < this.pts.length - 2) {
      const p = this.pts[this.i];
      const q = this.pts[this.i + 1];
      if ((v.x - p.x) * (q.x - p.x) + (v.z - p.z) * (q.z - p.z) < 0 && dist(v.x, v.z, p.x, p.z) > 1.5) break;
      if (dist(v.x, v.z, p.x, p.z) > 14 && (v.x - p.x) * (q.x - p.x) + (v.z - p.z) * (q.z - p.z) < 0) break;
      this.i++;
    }
    if (this.pts[this.pts.length - 1].s - this.pts[this.i].s < 60) this.enter(this.next.e, this.to);
    if (this.i > 40) { this.pts.splice(0, 30); this.i -= 30; }

    const t = this.aim(v, this.i, v.speed, this.room > 0 ? 0 : this.side);
    const err = wrapAngle(Math.atan2(t.x - v.x, t.z - v.z) - v.yaw);
    v.steer = clamp(-err * 2.4, -1, 1);

    this.think -= dt;
    if (this.think <= 0) { this.think = 0.1; this.limit = this.assess(game); }
    let want = this.panic > 0 ? this.limit * RUSH : this.limit;
    if (Math.abs(err) > 0.5) want = Math.min(want, 5);
    this.panic = Math.max(0, this.panic - (this.shut > 0 ? dt / 12 : dt)); // hardly anybody calms down while closed in
    const dv = want - v.vf;
    v.throttle = dv > 0.3 ? clamp(dv * 0.35, 0.12, this.bike ? 1 : 0.75) : 0;
    v.brake = dv < -0.6 ? clamp(-dv * 0.22, 0.1, 1) : want < 0.2 ? 0.6 : 0;
    v.hand = false;

    if (v.speed > 3) this.wait = 0;
    if (v.speed < 0.5 && !this.atLight) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 3);
    // Nudge round a blockage: back up for a moment, then try again. Not into somebody, unless closed in.
    if (this.stuck > 6) { this.back = 1.1; this.stuck = 2.5; }
    if (this.back > 0 && !this.shut && !this.behind(game)) this.back = 0;
    if (this.back > 0) { this.back -= dt; v.brake = 0; v.throttle = -0.6; v.steer = -v.steer; }
    else if (this.nimble && v.vf < 0) v.steer = -v.steer; // the nose turns the right way while it still rolls back
    if (this.room > 0) { this.room -= Math.max(0, -v.vf) * dt; v.brake = 0; v.throttle = -0.6; }
  }
  // Is there room to back up a little?
  behind(game) {
    const { v } = this; const d = v.hz + 1.5; const room = { x: v.x - v.sin * d, z: v.z - v.cos * d, hx: v.hx + 0.4, hz: 1.5, sin: v.sin, cos: v.cos }; const full = (o) => o !== v && !o.hidden && Math.abs(o.x - v.x) < 12 && Math.abs(o.z - v.z) < 12 && !!boxVsBox(room, o);
    return !game.vehicles.some(full) && !game.trams.some((t) => t.cars.some(full));
  }
  // Is anyone coming that has right of way at n, seen from street e?
  crossing(n, e, game) {
    const mine = n === e.a ? e.dir[0] : e.dir[1]; const coming = (o) => {
      const x = n.x - o.x; const z = n.z - o.z; const d = Math.hypot(x, z); if (d > 30 || o === this.v) return false;
      if (d > n.r + 2 && (-x * mine.x - z * mine.z) / d > 0.8) return false; // on my own street
      const speed = Math.hypot(o.vx, o.vz); return speed > 1.5 && (o.vx * x + o.vz * z > 0 ? d / speed < 3.4 : d < n.r + 1);
    };
    return game.vehicles.some((o) => o.driver && coming(o)) || game.trams.some((q) => q.cars.some((c) => !c.hidden && coming(c)));
  }
  // Is there a cyclist on my right, next to me or coming up from behind, whom I would cut off?
  beside(game) {
    const v = this.v; return game.vehicles.some((o) => {
      if (!o.spec.bike || !o.driver || o.sin * v.sin + o.cos * v.cos < 0.5) return false; const x = o.x - v.x; const z = o.z - v.z; const f = x * v.sin + z * v.cos; const r = z * v.sin - x * v.cos;
      return r > 0.5 && r < 6 && f < v.hz + 5 && f > -v.hz - 2 - o.speed * 1.8;
    });
  }
  // Highest sensible speed right now.
  assess(game) {
    const v = this.v;
    let limit = this.cruise;
    this.atLight = false;
    const stopDist = 5 + (v.vf * v.vf) / 9;
    let run = dist(v.x, v.z, this.pts[this.i].x, this.pts[this.i].z);
    let prev = this.pts[this.i];
    const probes = [];
    for (let k = this.i; k < this.pts.length && run < stopDist + 16; k++) {
      const p = this.pts[k];
      if (k > this.i) run += dist(p.x, p.z, prev.x, prev.z);
      prev = p;
      if (p.max < 20) limit = Math.min(limit, Math.sqrt(p.max * p.max + 4.4 * run));
      if (p.stop) {
        const { n, e, right } = p.stop; const gap = run - v.hz - 5.2; const calmly = gap < 0.6 ? 0 : Math.sqrt(2 * 3.2 * gap); const l = this.city.light(n, e, game.time);
        // Cyclists may turn right on red; a car that turns right lets the cyclists beside it go first.
        if (!(right && this.bike) && gap > -1.5 && (l === 'r' || (l === 'y' && gap > (v.vf * v.vf) / 11)) && this.panic <= 0) { limit = Math.min(limit, calmly); if (gap < 3) this.atLight = true; }
        if (right && !this.bike && gap > -3.5 && gap < 12 && this.panic <= 0 && this.wait < 6 && this.beside(game)) { limit = Math.min(limit, calmly); if (gap < 3) { this.atLight = true; this.wait += 0.1; } }
        if (this.city.gives(n, e) && gap > -1.5 && this.panic <= 0) {
          limit = Math.min(limit, Math.sqrt(30 + 5 * Math.max(0, gap)));
          if (gap < 26 && this.wait < 6 && this.crossing(n, e, game)) { limit = Math.min(limit, calmly); if (gap < 3) { this.atLight = true; this.wait += 0.1; } }
        }
      }
      if (run < stopDist + 12) probes.push(this.place(k, this.side), run);
    }
    // Anything standing on the path ahead?
    this.blocked = null;
    const check = (o, r, vel) => {
      const rx = o.x - v.x;
      const rz = o.z - v.z;
      const f = rx * v.sin + rz * v.cos;
      if (f < 0.2 || f > stopDist + 14) return;
      let side = Math.abs(-rx * v.cos + rz * v.sin);
      for (let q = 0; q < probes.length; q += 2) side = Math.min(side, Math.max(0, dist(o.x, o.z, probes[q].x, probes[q].z) - (f > 7 ? 3 : 0)));
      if (side > v.hx + r + 0.25) return;
      const gap = f - v.hz - r - (this.bike ? 0.6 : 1.7);
      const lead = Math.max(0, vel);
      const s = gap < 0.3 ? Math.min(lead, 0) : Math.sqrt(lead * lead + 2 * 3.4 * gap);
      if (s < limit) { limit = s; this.blocked = o; }
    };
    const look = (o) => {
      if (o === v || o.hidden || (o.spec.bike && !o.driver) || Math.abs(o.x - v.x) > 45 || Math.abs(o.z - v.z) > 45) return;
      const along = Math.abs(o.sin * v.sin + o.cos * v.cos);
      const r = along * o.hz + (1 - along) * o.hx;
      const lat = along * o.hx + (1 - along) * o.hz;
      const rx = o.x - v.x;
      const rz = o.z - v.z;
      const f = rx * v.sin + rz * v.cos;
      if (f < 0.2 || f > stopDist + 14) return;
      const side = Math.abs(-rx * v.cos + rz * v.sin);
      if (side > v.hx + lat + 0.3) return;
      const lead = o.vx * v.sin + o.vz * v.cos;
      const gap = f - v.hz - r - (this.bike ? 0.7 : 1.8);
      const s = gap < 0.3 ? 0 : Math.sqrt(Math.max(0, lead) ** 2 + 2 * 3.4 * gap);
      if (s < limit) { limit = s; this.blocked = o; }
    };
    const free = limit; for (const o of game.vehicles) look(o); for (const t of game.trams) t.cars.forEach(look);
    const cars = limit; if (this.nimble) { this.dodge(game); if (this.clear) { limit = this.panic > 0 ? free : Math.min(free, CAREFUL); this.blocked = null; } }
    for (const p of game.peds) if (this.stuck < 4 && Math.abs(p.x - v.x) < 26 && Math.abs(p.z - v.z) < 26) check(p, 0.5, 0);
    const pl = game.player;
    if (!pl.vehicle && Math.abs(pl.y - v.y) < 4 && Math.abs(pl.x - v.x) < 30 && Math.abs(pl.z - v.z) < 30) check(pl, 0.6, 0);
    // Whoever takes fright pushes on through; a taxi driver only when there has been no other way out for a while.
    if (this.panic > 0) { limit = Math.max(limit, 7); if (this.nimble && !this.clear && this.shut < PATIENCE) limit = Math.min(limit, cars / RUSH); }
    if (this.blocked && v.speed < 1 && !this.bike && Math.random() < 0.012 && !this.atLight) { v.horn = 0.5; }
    return limit;
  }
}

export class Tram {
  // s: how far along the line the front is; dir: 1 to the south, -1 to the north.
  constructor(city, s, dir) {
    this.city = city;
    this.line = city.tram;
    this.dir = dir; this.s = s; this.v = 8; this.dwell = 0; this.lastStop = null;
    this.bell = 0;
    this.cars = [0, 1, 2].map(() => ({
      tram: this, x: 0, z: 0, y: 0, hx: 1.25, hz: 5, sin: 0, cos: 1, yaw: 0, pitch: 0,
      vx: 0, vz: 0, w: 0, mass: 60000, inertia: 1e9, fixed: true, spec: { l: 10, w: 2.5 }, speed: 0,
    }));
    this.place();
  }
  place() {
    const { path, offset, s0, s1 } = this.line; const { dir } = this;
    this.cars.forEach((c, k) => {
      // Each car stands on two bogies, seven metres apart.
      const s = this.s - dir * (5 + k * 10.3); const a = path.at(s + dir * 3.5, dir * offset); const b = path.at(s - dir * 3.5, dir * offset); const l = Math.hypot(a.x - b.x, a.z - b.z) || 1;
      c.x = (a.x + b.x) / 2; c.z = (a.z + b.z) / 2; c.sin = (a.x - b.x) / l; c.cos = (a.z - b.z) / l; c.yaw = Math.atan2(c.sin, c.cos);
      const ya = this.city.groundHeight(a.x, a.z); const yb = this.city.groundHeight(b.x, b.z); c.y = (ya + yb) / 2; c.pitch = -Math.atan2(ya - yb, 7);
      c.vx = this.v * c.sin; c.vz = this.v * c.cos; c.speed = this.v; c.w = 0;
      c.hidden = s < s0 - TUNNEL.seen - 4.9 || s > s1 + TUNNEL.seen + 4.9; // wholly behind the end of the tunnel that one sees
    });
  }
  update(dt, game) {
    const { path, offset, stops, nodes, s0, s1 } = this.line; const { dir } = this;
    let want = 12;
    const ahead = (s) => (s - this.s) * dir;
    for (const s of stops) {
      const d = ahead(s);
      if (d > -1 && d < 40 && this.lastStop !== s) {
        want = Math.min(want, Math.sqrt(Math.max(0, 2 * 1.6 * d)));
        if (d < 0.6) { this.lastStop = s; this.dwell = 5; }
      }
    }
    if (this.dwell > 0) { this.dwell -= dt; want = 0; }
    for (const { n, s, e } of nodes) {
      const d = ahead(s) - n.r - 4;
      if (d > -1 && d < 45 && this.city.light(n, e, game.time) !== 'g') want = Math.min(want, Math.sqrt(Math.max(0, 2 * 1.8 * d)));
    }
    const front = path.at(this.s, dir * offset);
    const block = (o, w) => {
      if (Math.abs(o.x - front.x) > 30 || Math.abs(o.z - front.z) > 30) return;
      const p = path.near(o.x, o.z, this.s - 30, this.s + 30); const d = ahead(p.s);
      if (d > 0 && d < 26 && Math.abs(p.side - dir * offset) < 1.4 + w) {
        want = Math.min(want, Math.sqrt(Math.max(0, 2 * 2.4 * (d - 4.5))));
        if (this.bell <= 0) { this.bell = 1.6; game.fx.sound('tram', front.x, front.z); }
      }
    };
    for (const o of game.vehicles) if (!o.spec.bike || o.driver) block(o, o.hx + 0.2);
    if (!game.player.vehicle && game.player.y < game.city.groundHeight(game.player.x, game.player.z) + 4) block(game.player, 0.5);
    // And for the tram in front, which is 31 metres long.
    for (const q of game.trams) if (q !== this && q.dir === dir && ahead(q.s) > 0) want = Math.min(want, Math.sqrt(Math.max(0, 2 * 2.4 * (ahead(q.s) - 36))));
    this.bell -= dt;
    this.v += clamp(want - this.v, -2.6 * dt, 1.3 * dt);
    this.s += this.v * dir * dt;
    const tail = TUNNEL.seen + 31; // the whole tram
    if ((dir > 0 && this.s > s1 + tail) || (dir < 0 && this.s < s0 - tail)) {
      this.dir *= -1; this.lastStop = null; this.v = 4;
      this.s = this.dir > 0 ? s0 - 8 : s1 + 8;
    }
    this.place();
  }
}

// Keeps a believable number of cars, cyclists and parked vehicles around the player.
export class Population {
  constructor(game) {
    this.game = game;
    this.timer = 0;
    this.parked = new Map();
    this.cars = 26;
    this.bikes = 12;
  }
  hidden(x, z, min) {
    const g = this.game;
    const p = g.player;
    const d = dist(x, z, p.x, p.z);
    if (d < min) return false;
    if (d > 165) return true;
    if (p.y < 20 && !g.city.lineOfSight(p.x, p.z, x, z)) return true; // from high up you look over the houses
    // Behind the camera is fine as well.
    return d > 60 && (x - p.x) * g.view.x + (z - p.z) * g.view.z < -0.2 * d;
  }
  clear(x, z, r) {
    return !this.game.vehicles.some((v) => dist(v.x, v.z, x, z) < r + v.hz);
  }
  spawnOnLane(type, min, max) {
    const g = this.game;
    const p = g.player;
    for (let tries = 0; tries < 14; tries++) {
      const e = g.city.edges[Math.floor(Math.random() * g.city.edges.length)];
      const from = e.oneway || Math.random() < 0.5 ? e.a : e.b;
      const l = g.city.lane(e, from, SPECS[type].bike ? e.bike : e.lane);
      if (l.len < 20) continue;
      const at = 4 + Math.random() * (l.len - 18);
      const { x, z, dx, dz } = onLane(l, at);
      const d = dist(x, z, p.x, p.z);
      if (d > max || !this.hidden(x, z, min) || !this.clear(x, z, 7)) continue;
      const v = g.addVehicle(type, x, z, Math.atan2(dx, dz), colorFor(type));
      v.y = g.city.groundHeight(x, z);
      v.driver = g.makeDriver(v);
      v.ai = new LaneDriver(g.city, v, e, from, at + 2);
      v.vx = dx * 6; v.vz = dz * 6;
      if (v.spec.bike) { v.vx *= 0.6; v.vz *= 0.6; }
      return v;
    }
    return null;
  }
  update(dt) {
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = 0.25;
    const g = this.game;
    const p = g.player;
    let cars = 0;
    let bikes = 0;
    for (const v of g.vehicles) {
      if (v.keep || v === p.vehicle || v === p.lastVehicle) continue;
      const d = dist(v.x, v.z, p.x, p.z);
      const idle = v.wreck || v.sunk > 6 || (!v.driver && !v.parkedAt); // what stands parked is looked after below
      if (d > 215 || (d > 120 && (idle || v.ai?.stuck > 5) && this.hidden(v.x, v.z, 90)) || v.sunk > 9) { v.gone = true; continue; }
      if (v.ai instanceof LaneDriver) { if (v.spec.bike) bikes++; else cars++; }
    }
    const heat = g.heat.level;
    if (cars < this.cars - heat * 2) this.spawnOnLane(MIX[Math.floor(Math.random() * MIX.length)], 70, 200);
    if (bikes < this.bikes) this.spawnOnLane(Math.random() < 0.12 ? 'bakfiets' : 'fiets', 45, 140);

    for (const [slots, bike] of [[g.city.parking, false], [g.city.bikeRacks, true]]) {
      for (const s of slots) {
        if (!bike && !s.used) continue;
        const d = Math.max(Math.abs(s.x - p.x), Math.abs(s.z - p.z));
        const range = bike ? 80 : 130;
        const have = this.parked.get(s);
        if (!have && d < range && !s.taken && (d > 45 || this.fresh)) {
          if (!this.clear(s.x, s.z, 1.2)) continue;
          const type = bike ? 'fiets' : MIX[Math.floor((((s.x * 13 + s.z * 7) % 11) + 11) % 11)];
          const v = g.addVehicle(type === 'truck' ? 'van' : type, s.x, s.z, s.yaw, colorFor(type));
          v.asleep = true; v.parkedAt = s;
          this.parked.set(s, v);
        } else if (have && (d > range + 45 || have.gone)) {
          const moved = dist(have.x, have.z, s.x, s.z) > 6;
          if (moved && !have.gone) have.parkedAt = null; else have.gone = true;
          this.parked.delete(s);
        }
      }
    }
    this.fresh = false;
  }
}
