// Lane-following drivers for cars and cyclists, the trams, and population control.
import { Vehicle, SPECS } from './vehicle.js';
import { clamp, dist, wrapAngle } from '../core/util.js';

const CAR_COLORS = [0x9aa3a8, 0x2b2f33, 0xe4e2da, 0x7a1f22, 0x1f3d5c, 0x5b6d5a, 0xb58a3a, 0x39474f, 0xc4c8c9, 0x46324a, 0xd2602c];
const MIX = ['hatch', 'hatch', 'sedan', 'sedan', 'estate', 'suv', 'taxi', 'van', 'van', 'truck', 'sport'];
export const colorFor = (type, rnd = Math.random) => ({ taxi: 0x24292c, wacht: 0xf2f4f3, wachtbus: 0xf2f4f3, spuit: 0xf2f4f3 }[type]
  ?? CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)]);

// A driver that keeps to its lane, obeys lights and brakes for whatever is in the way.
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
    this.enter(edge, from, at);
  }
  enter(edge, from, at = 0) {
    const l = this.city.lane(edge, from, this.bike ? edge.bike : edge.lane);
    this.edge = edge; this.from = from; this.lane = l; this.to = l.to;
    const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
    const n = Math.max(2, Math.ceil(len / 6));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      if (t * len < at) continue;
      this.pts.push({ x: l.x0 + (l.x1 - l.x0) * t, z: l.z0 + (l.z1 - l.z0) * t, turn: false });
    }
    this.pts[this.pts.length - 1].stop = l.to;
    const dir = this.city.heading(edge, from);
    const outs = this.city.exits(l.to, dir);
    let sum = 0;
    for (const o of outs) sum += o.w;
    let r = Math.random() * sum;
    this.next = outs[outs.length - 1];
    for (const o of outs) { r -= o.w; if (r <= 0) { this.next = o; break; } }
    const nl = this.city.lane(this.next.e, l.to, this.bike ? this.next.e.bike : this.next.e.lane);
    if (this.next.dir !== dir) {
      const cx = l.dx ? nl.x0 : l.x1;
      const cz = l.dx ? l.z1 : nl.z0;
      for (let k = 1; k < 7; k++) {
        const t = k / 7;
        const u = 1 - t;
        this.pts.push({ x: u * u * l.x1 + 2 * u * t * cx + t * t * nl.x0, z: u * u * l.z1 + 2 * u * t * cz + t * t * nl.z0, turn: true });
      }
    }
    this.axis = edge.axis;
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
    if (this.pts.length - this.i < 9) this.enter(this.next.e, this.to);
    if (this.i > 40) { this.pts.splice(0, 30); this.i -= 30; }

    const look = this.bike ? 2.2 + v.speed * 0.3 : 3.2 + v.speed * 0.42;
    let k = this.i;
    let acc = dist(v.x, v.z, this.pts[k].x, this.pts[k].z);
    while (k < this.pts.length - 1 && acc < look) {
      acc += dist(this.pts[k].x, this.pts[k].z, this.pts[k + 1].x, this.pts[k + 1].z);
      k++;
    }
    const t = this.pts[k];
    const err = wrapAngle(Math.atan2(t.x - v.x, t.z - v.z) - v.yaw);
    v.steer = clamp(-err * 2.4, -1, 1);

    this.think -= dt;
    if (this.think <= 0) { this.think = 0.1; this.limit = this.assess(game); }
    let want = this.panic > 0 ? this.limit * 1.7 : this.limit;
    if (Math.abs(err) > 0.5) want = Math.min(want, 5);
    this.panic = Math.max(0, this.panic - dt);
    const dv = want - v.vf;
    v.throttle = dv > 0.3 ? clamp(dv * 0.35, 0.12, this.bike ? 1 : 0.75) : 0;
    v.brake = dv < -0.6 ? clamp(-dv * 0.22, 0.1, 1) : want < 0.2 ? 0.6 : 0;
    v.hand = false;

    if (v.speed < 0.5 && !this.atLight) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 3);
    // Nudge round a blockage: back up for a moment, then try again.
    if (this.stuck > 6) { this.back = 1.1; this.stuck = 2.5; }
    if (this.back > 0) { this.back -= dt; v.brake = 0; v.throttle = -0.6; v.steer = -v.steer; }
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
      if (p.turn) limit = Math.min(limit, (this.bike ? 3.6 : 5.6) + run * 0.35);
      if (p.stop) {
        const l = this.city.light(p.stop, this.axis, game.time);
        const gap = run - v.hz - 5.2;
        const crossing = this.bike && this.next.dir === 'x';
        if (!crossing && gap > -1.5 && (l === 'r' || (l === 'y' && gap > (v.vf * v.vf) / 11)) && this.panic <= 0) {
          limit = Math.min(limit, gap < 0.6 ? 0 : Math.sqrt(2 * 3.2 * gap));
          if (gap < 3) this.atLight = true;
        }
      }
      if (run < stopDist + 12) probes.push(p, run);
    }
    // Anything standing on the path ahead?
    this.blocked = null;
    const check = (o, r, vel) => {
      const rx = o.x - v.x;
      const rz = o.z - v.z;
      const f = rx * v.sin + rz * v.cos;
      if (f < 0.2 || f > stopDist + 14) return;
      let side = Math.abs(-rx * v.cos + rz * v.sin);
      if (f > 7) for (let q = 0; q < probes.length; q += 2) side = Math.min(side, Math.max(0, dist(o.x, o.z, probes[q].x, probes[q].z) - 3));
      if (side > v.hx + r + 0.25) return;
      const gap = f - v.hz - r - (this.bike ? 0.6 : 1.7);
      const lead = Math.max(0, vel);
      const s = gap < 0.3 ? Math.min(lead, 0) : Math.sqrt(lead * lead + 2 * 3.4 * gap);
      if (s < limit) { limit = s; this.blocked = o; }
    };
    for (const o of game.vehicles) {
      if (o === v || Math.abs(o.x - v.x) > 45 || Math.abs(o.z - v.z) > 45) continue;
      const along = Math.abs(o.sin * v.sin + o.cos * v.cos);
      const r = along * o.hz + (1 - along) * o.hx;
      const lat = along * o.hx + (1 - along) * o.hz;
      const rx = o.x - v.x;
      const rz = o.z - v.z;
      const f = rx * v.sin + rz * v.cos;
      if (f < 0.2 || f > stopDist + 14) continue;
      const side = Math.abs(-rx * v.cos + rz * v.sin);
      if (side > v.hx + lat + 0.3) continue;
      const lead = o.vx * v.sin + o.vz * v.cos;
      const gap = f - v.hz - r - (this.bike ? 0.7 : 1.8);
      const s = gap < 0.3 ? 0 : Math.sqrt(Math.max(0, lead) ** 2 + 2 * 3.4 * gap);
      if (s < limit) { limit = s; this.blocked = o; }
    }
    for (const p of game.peds) if (!p.inVehicle && Math.abs(p.x - v.x) < 26 && Math.abs(p.z - v.z) < 26) check(p, 0.5, 0);
    const pl = game.player;
    if (!pl.vehicle && Math.abs(pl.x - v.x) < 30 && Math.abs(pl.z - v.z) < 30) check(pl, 0.6, 0);
    if (this.panic > 0) limit = Math.max(limit, 7);
    if (this.blocked && v.speed < 1 && !this.bike && Math.random() < 0.012 && !this.atLight) { v.horn = 0.5; }
    return limit;
  }
}

export class Tram {
  constructor(city, z, dir) {
    this.city = city;
    this.line = city.tram;
    this.dir = dir; this.z = z; this.v = 8; this.dwell = 0; this.lastStop = null;
    this.bell = 0;
    this.cars = [0, 1, 2].map(() => ({
      tram: this, x: 0, z: 0, y: 0, hx: 1.25, hz: 5, sin: 0, cos: 1, yaw: 0, pitch: 0,
      vx: 0, vz: 0, w: 0, mass: 60000, inertia: 1e9, fixed: true, spec: { l: 10, w: 2.5 }, speed: 0,
    }));
    this.place();
  }
  place() {
    this.cars.forEach((c, k) => {
      c.x = this.line.x - this.dir * this.line.offset;
      c.z = this.z - this.dir * (5 + k * 10.3);
      c.y = this.city.groundHeight(c.x, c.z);
      c.cos = this.dir; c.sin = 0; c.yaw = this.dir > 0 ? 0 : Math.PI;
      const a = this.city.groundHeight(c.x, c.z + this.dir * 4);
      const b = this.city.groundHeight(c.x, c.z - this.dir * 4);
      c.pitch = -Math.atan2(a - b, 8);
      c.vz = this.v * this.dir; c.speed = this.v; c.vx = 0; c.w = 0;
      c.hidden = c.z < this.line.z0 || c.z > this.line.z1;
    });
  }
  update(dt, game) {
    const { stops, z0, z1 } = this.line;
    let want = 12;
    const ahead = (z) => (z - this.z) * this.dir;
    for (const s of stops) {
      const d = ahead(s);
      if (d > -1 && d < 40 && this.lastStop !== s) {
        want = Math.min(want, Math.sqrt(Math.max(0, 2 * 1.6 * d)));
        if (d < 0.6) { this.lastStop = s; this.dwell = 5; }
      }
    }
    if (this.dwell > 0) { this.dwell -= dt; want = 0; }
    for (const n of this.city.nodes) {
      if (n.x !== this.line.x) continue;
      const d = ahead(n.z) - n.hh - 4;
      if (d > -1 && d < 45 && this.city.light(n, 'z', game.time) !== 'g') want = Math.min(want, Math.sqrt(Math.max(0, 2 * 1.8 * d)));
    }
    const x = this.cars[0].x;
    const block = (o, w) => {
      const d = ahead(o.z);
      if (d > 0 && d < 26 && Math.abs(o.x - x) < 1.4 + w) {
        want = Math.min(want, Math.sqrt(Math.max(0, 2 * 2.4 * (d - 4.5))));
        if (this.bell <= 0) { this.bell = 1.6; game.fx.sound('tram', x, this.z); }
      }
    };
    for (const o of game.vehicles) block(o, o.hx + 0.2);
    if (!game.player.vehicle) block(game.player, 0.5);
    this.bell -= dt;
    this.v += clamp(want - this.v, -2.6 * dt, 1.3 * dt);
    this.z += this.v * this.dir * dt;
    const tail = 32;
    if ((this.dir > 0 && this.z > z1 + tail) || (this.dir < 0 && this.z < z0 - tail)) {
      this.dir *= -1; this.lastStop = null; this.v = 4;
      this.z = this.dir > 0 ? z0 : z1;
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
    if (!g.city.lineOfSight(p.x, p.z, x, z)) return true;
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
      const from = Math.random() < 0.5 ? e.a : e.b;
      const l = g.city.lane(e, from, SPECS[type].bike ? e.bike : e.lane);
      const len = Math.hypot(l.x1 - l.x0, l.z1 - l.z0);
      const at = 6 + Math.random() * Math.max(1, len - 24);
      const x = l.x0 + l.dx * at;
      const z = l.z0 + l.dz * at;
      const d = dist(x, z, p.x, p.z);
      if (d > max || !this.hidden(x, z, min) || !this.clear(x, z, 7)) continue;
      const v = g.addVehicle(type, x, z, Math.atan2(l.dx, l.dz), colorFor(type));
      v.y = g.city.groundHeight(x, z);
      v.driver = g.makeDriver(v);
      v.ai = new LaneDriver(g.city, v, e, from, at + 2);
      v.vx = l.dx * 6; v.vz = l.dz * 6;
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
      const idle = v.wreck || v.sunk > 6 || !v.driver;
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
