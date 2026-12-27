// Heat (how badly the Stadswacht wants you) and the units that respond to it.
import { hush } from './vehicle.js';
import { Person } from './people.js';
import { LaneDriver, colorFor } from './traffic.js';
import { aloft } from './lookout.js';
import { covered } from './show.js';
import { apart, clamp, damp, dist, wrapAngle } from '../core/util.js';
import { S } from '../world/layout.js';

export class Heat {
  constructor() { this.points = 0; this.unseen = 0; this.last = { x: 0, z: 0 }; this.seen = false; }
  get level() { return Math.min(5, Math.ceil(this.points)); }
  get need() { return 8 + this.level * 5; }
  get known() { return this.unseen < 1.5; } // whether they know where you are
  crime(amount, x, z, game, force = false) {
    if (game.peace) return;
    if (!force) {
      // Nobody saw it, nothing happened.
      const seen = game.peds.some((p) => p.down <= 0 && dist(p.x, p.z, x, z) < (p.role === 'officer' ? 70 : 38)) || game.vehicles.some((v) => v.driver && v !== game.player.vehicle && dist(v.x, v.z, x, z) < 45);
      if (!seen) return;
    }
    const before = this.level;
    const cap = amount >= 1 ? 5 : this.points < 1 ? 1 : 4.4;
    this.points = clamp(Math.max(this.points + amount * (this.points > 2 ? 0.55 : 1), this.points < 0.01 && amount > 0.3 ? 0.6 : 0), 0, Math.max(cap, this.points));
    this.unseen = Math.min(this.unseen, 1);
    this.last = { x, z };
    if (this.level > before) game.fx.sound('heat');
  }
  set(level, game) { this.points = level; this.unseen = 0; this.last = { x: game.player.x, z: game.player.z }; }
  clear() { this.points = 0; this.unseen = 0; }
  update(dt, game) {
    if (this.points <= 0) { this.seen = false; return; }
    if (this.points < 0.5) { this.points = Math.max(0, this.points - dt * 0.03); }
    const p = game.player;
    const bike = p.vehicle?.spec.bike;
    // Cyclists and people under umbrellas are practically invisible in this town, and so is whoever stands in a crowd.
    const hidden = p.brolly || covered(game); const range = p.vehicle ? (bike ? 24 : 75) : hidden ? 17 : 48;
    this.seen = aloft(p); // there is one way down from the lookout tower, and they wait there
    const look = (o, r) => { if (!this.seen && apart(o, p) < r && game.city.lineOfSight(o.x, o.z, p.x, p.z)) this.seen = true; };
    for (const v of game.vehicles) if (v !== p.vehicle && v.spec.police && v.alive && v.driver) look(v, range);
    for (const o of game.peds) if (o.role === 'officer' && o.down <= 0 && !(o.listening > 0)) look(o, range);
    const h = game.police.heli;
    if (h && h.time > 0 && dist(h.x, h.z, p.x, p.z) < (hidden || bike ? 12 : 45) && p.y > -0.5) this.seen = true;
    if (this.seen) { this.unseen = 0; this.last = { x: p.x, z: p.z }; } else {
      this.unseen += dt * (bike ? 2.4 : 1) * (hidden ? 1.6 : 1);
      if (this.unseen > this.need) { this.clear(); game.fx.toast('Lost them. Just another wet face in the crowd.'); game.fx.sound('clear'); }
    }
  }
}

// Can you drive straight from a to b without getting wet?
function dryWay(city, a, b) { const n = Math.ceil(dist(a.x, a.z, b.x, b.z) / 3); for (let k = 0; k <= n; k++) if (city.isWater(a.x + ((b.x - a.x) * k) / (n || 1), a.z + ((b.z - a.z) * k) / (n || 1))) return false; return true; }

// How fast they go after you, by the number of stars. With one or two you can outrun them, even in a van; from three on they mean it.
const PACE = [45, 15, 18, 45, 45, 45];

export class PoliceDriver {
  constructor(v) { this.v = v; this.route = null; this.timer = 0; this.stuck = 0; this.back = 0; }
  update(dt, game) {
    const v = this.v;
    const p = game.player;
    const { city, heat } = game;
    v.siren = true;
    const t = p.vehicle ?? p;
    const d = dist(v.x, v.z, t.x, t.z);
    const { known } = heat; const pace = PACE[heat.level];
    let gx = known ? t.x + t.vx * clamp(d / 30, 0, 1.1) : heat.last.x;
    let gz = known ? t.z + t.vz * clamp(d / 30, 0, 1.1) : heat.last.z;
    this.timer -= dt;
    const direct = known && d < 60 && dryWay(city, v, t) && city.lineOfSight(v.x, v.z, t.x, t.z);
    let want = pace;
    if (!direct) {
      if (this.timer <= 0 || !this.route) {
        this.timer = 1.2 + Math.random() * 0.6;
        if (!known && dist(v.x, v.z, heat.last.x, heat.last.z) < 30) {
          // Lost sight: comb the streets nearby.
          if (!this.search || dist(v.x, v.z, this.search.x, this.search.z) < 14) {
            const c = city.nodes.filter((n) => dist(n.x, n.z, heat.last.x, heat.last.z) < 190);
            this.search = c[Math.floor(Math.random() * c.length)] ?? city.nodes[0];
          }
        } else if (known) this.search = null;
        const q = this.search ?? { x: gx, z: gz };
        this.route = city.routePoints(v.x, v.z, q.x, q.z);
        this.k = 0;
      }
      while (this.k < this.route.length - 1 && dist(v.x, v.z, this.route[this.k].x, this.route[this.k].z) < 11 + v.speed * 0.25) this.k++;
      const w = this.route[this.k];
      const wd = dist(v.x, v.z, w.x, w.z);
      gx = w.x; gz = w.z;
      const a = Math.atan2(gx - v.x, gz - v.z);
      gx += -Math.cos(a) * (w.side ?? 0); gz += Math.sin(a) * (w.side ?? 0);
      // Brake in time for the bends ahead.
      let run = wd; for (let j = this.k; j < this.route.length - 1 && run < 90; j++) {
        const p0 = j > this.k ? this.route[j - 1] : v; const p1 = this.route[j]; const p2 = this.route[j + 1];
        const turn = Math.abs(wrapAngle(Math.atan2(p2.x - p1.x, p2.z - p1.z) - Math.atan2(p1.x - p0.x, p1.z - p0.z)));
        if (turn > 0.22) want = Math.min(want, Math.max(9, 24 - turn * 15) + Math.max(0, run - 8) * 0.55);
        run += dist(p1.x, p1.z, p2.x, p2.z);
      }
      if (this.search) want = Math.min(want, 15);
    } else {
      this.route = null; this.search = null;
      if (!p.vehicle || p.vehicle.speed < 4) want = clamp((d - (p.vehicle ? 5 : 8)) * 1.1, 0, Math.min(30, pace));
      else if (heat.level < 3) want = Math.min(want, Math.max(0, t.speed + (d - 12) * 0.4)); // follow, do not ram yet
    }
    // Coming towards you they ease off until you close at 26 m/s, or they are down to 8 themselves; with one or two stars at 16 and 3. They steer too well to miss, and head-on at full speed costs a third of your car or more.
    const nearing = (t.vx * (v.x - t.x) + t.vz * (v.z - t.z)) / Math.max(d, 1);
    if (known && nearing > 4) want = Math.min(want, heat.level < 3 ? Math.max(3, 16 - nearing) : Math.max(8, 26 - nearing));
    let err = wrapAngle(Math.atan2(gx - v.x, gz - v.z) - v.yaw);
    // Feel ahead for walls and water.
    const probe = (ang, len) => {
      const x = v.x + Math.sin(v.yaw + ang) * len;
      const z = v.z + Math.cos(v.yaw + ang) * len;
      const c = city.surface(x, z);
      return c === S.WATER || c === S.BUILDING;
    };
    const L = 7 + v.speed * 0.55;
    if (v.y < 0.5 && v.speed > 3) {
      const left = probe(0.35, L * 0.8);
      const right = probe(-0.35, L * 0.8);
      if (left && !right) err = Math.min(err, -0.35); else if (right && !left) err = Math.max(err, 0.35);
      if (probe(0, L)) want = Math.min(want, 8);
    }
    v.steer = clamp(-err * 2.2, -1, 1);
    if (Math.abs(err) > 0.7) want = Math.min(want, 10);
    const dv = want - v.vf;
    v.throttle = dv > 0 ? clamp(dv * 0.4, 0, 1) : 0;
    v.brake = dv < -1 ? clamp(-dv * 0.2, 0, 1) : want < 0.5 ? 1 : 0;
    v.hand = Math.abs(err) > 1.1 && v.speed > 9;
    if (v.speed < 1 && want > 2) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2);
    if (this.stuck > 1.3) { this.back = 1.3; this.stuck = 0; }
    if (this.back > 0) { this.back -= dt; v.throttle = -1; v.brake = 0; v.steer = -Math.sign(err || 1); }

    // Get out and grab.
    const slow = !p.vehicle || p.vehicle.speed < 2.5;
    if (known && slow && d < 17 && v.speed < 6 && v.crew > 0 && p.free) {
      v.throttle = 0; v.brake = 1;
      if (v.speed < 1.5) {
        for (; v.crew > 0; v.crew--) {
          const s = v.crew % 2 ? 1 : -1;
          const o = new Person(v.x - v.cos * s * (v.hx + 0.7), v.z + v.sin * s * (v.hx + 0.7), 'officer');
          o.car = v; o.y = v.y;
          game.peds.push(o);
        }
      }
    }
    if (v.crew <= 0) { v.throttle = 0; v.brake = 1; }
    if (v.type === 'spuit') this.spray(dt, game, d, known);
  }
  spray(dt, game, d, known) {
    const v = this.v;
    const p = game.player;
    const t = p.vehicle ?? p;
    const [tip] = v.spec.jet; const reach = v.jet ? 0.6 : 0.35; v.jet = null; // its barrel points straight ahead, and once it sprays it does not stop at every swerve
    if (!known || d > 30 || apart(v, t) > 30 || !p.free || Math.abs(wrapAngle(Math.atan2(t.x - v.x - v.sin * tip, t.z - v.z - v.cos * tip) - v.yaw)) > reach || !game.city.lineOfSight(v.x, v.z, t.x, t.z)) return;
    v.jet = { x: t.x, y: t.y + 0.8, z: t.z };
    const nx = (t.x - v.x) / d;
    const nz = (t.z - v.z) / d;
    if (p.vehicle) { t.vx += nx * 7 * dt; t.vz += nz * 7 * dt; t.w += (Math.random() - 0.5) * 3 * dt; } else { p.vx += nx * 34 * dt; p.vz += nz * 34 * dt; p.hurt(5 * dt, game); }
  }
}

// The middle of the street `far` metres on, for someone who keeps following it; the direction is the one they come from. Never in the middle of a crossing.
export function streetAhead(city, v, far) {
  const n = city.nearestEdge(v.x, v.z); if (n.d > n.e.half + 3) return null;
  let { e } = n; const p = e.path.at(n.s); let from = v.vx * p.dx + v.vz * p.dz < 0 ? e.b : e.a; let s = from === e.a ? n.s : e.len - n.s;
  for (let k = 0; k < 9; k++) {
    const to = city.other(e, from); const last = e.len - city.cut(to, e) - 7;
    if (s + far < last) { const at = Math.max(s + far, city.cut(from, e) + 7); const q = from === e.a ? e.path.at(at) : e.path.at(e.len - at); const f = from === e.a ? 1 : -1; return { x: q.x, z: q.z, dx: q.dx * f, dz: q.dz * f, e }; }
    far -= e.len - s; s = 0; from = to; e = city.exits(to, e).reduce((m, o) => (Math.abs(o.turn) < Math.abs(m.turn) ? o : m)).e;
  }
  return null;
}

export class Police {
  constructor(game) {
    this.game = game; this.timer = 0; this.heli = null; this.block = 20; const { buildings, colliders } = game.city;
    // What the helicopter has to keep clear of, with its height: houses, towers, cranes and the pylon of the cable bridge.
    this.tall = [...buildings.map((b) => [b.x, b.z, (b.y ?? 0) + b.h]), ...colliders.filter((c) => c.kind !== 'edge' && c.kind !== 'rail').map((c) => [c.x, c.z, c.top]), [40, -36, 84]].filter((q) => q[2] > 34);
  }
  spawnUnit(type, patrol = false) {
    const g = this.game;
    const v = g.population.spawnOnLane(type, patrol ? 90 : 75, patrol ? 200 : 190);
    if (!v) return null;
    v.color = colorFor(type);
    v.crew = type === 'wachtbus' ? 4 : 2;
    if (!patrol) v.ai = new PoliceDriver(v);
    return v;
  }
  update(dt) {
    const g = this.game;
    const lvl = g.heat.level;
    this.timer -= dt;
    for (const v of g.vehicles) {
      if (!v.spec.police || v === g.player.vehicle) continue;
      if (lvl === 0) hush(v); // the chase is over, for the cars of a roadblock too
      if (!v.driver) continue;
      if (lvl > 0 && !(v.ai instanceof PoliceDriver)) { if (dist(v.x, v.z, g.player.x, g.player.z) < 140) v.ai = new PoliceDriver(v); }
      if (lvl === 0 && (v.barricade || v.ai instanceof PoliceDriver)) {
        v.hand = v.barricade = false;
        const { e, s } = g.city.nearestEdge(v.x, v.z); const p = e.path.at(s); const back = !e.oneway && v.sin * p.dx + v.cos * p.dz < 0;
        const from = back ? e.b : e.a; const at = (back ? e.len - s : s) - g.city.cut(from, e);
        v.ai = new LaneDriver(g.city, v, e, from, Math.max(0, at + 4));
      }
    }
    if (this.timer <= 0) {
      this.timer = lvl ? 1.4 : 3;
      const units = g.vehicles.filter((v) => v.spec.police && v.alive && v.driver && v !== g.player.vehicle);
      // More of them come only while they see you. Lost, one car still goes to have a look where you were last, but nobody turns up where you really are.
      const near = dist(g.heat.last.x, g.heat.last.z, g.player.x, g.player.z) < 90;
      const want = !lvl || g.heat.known ? [1, 2, 3, 4, 6, 7][lvl] : near ? 1 : 0;
      if (units.length < want) {
        let type = 'wacht';
        if (lvl >= 4 && !units.some((v) => v.type === 'spuit')) type = 'spuit';
        else if (lvl >= 3 && Math.random() < 0.3) type = 'wachtbus';
        this.spawnUnit(type, lvl === 0);
      }
    }
    // Roadblocks ahead of a fast car, as long as they see it coming.
    const car = g.player.vehicle;
    this.block -= dt;
    if (lvl >= 3 && g.heat.known && car && car.speed > 14 && this.block <= 0) {
      this.block = 16;
      const at = streetAhead(g.city, car, 105 + Math.random() * 45);
      if (at && dist(at.x, at.z, car.x, car.z) > 70) {
        const yaw = Math.atan2(at.dx, at.dz) + Math.PI / 2;
        for (const s of [-1, 1]) {
          const x = at.x - at.dz * s * 2.9;
          const z = at.z + at.dx * s * 2.9;
          if (!g.population.clear(x, z, 3)) continue;
          const v = g.addVehicle('wacht', x, z, yaw, colorFor('wacht'));
          v.siren = true; v.barricade = true; v.y = g.city.groundHeight(x, z);
          const o = new Person(x + at.dx * 3, z + at.dz * 3, 'officer');
          o.car = v; o.y = v.y;
          g.peds.push(o);
        }
      }
    }
    this.updateHeli(dt, lvl);
  }
  updateHeli(dt, lvl) {
    const g = this.game;
    const p = g.player;
    if (lvl >= 5 && !this.heli) this.heli = { x: p.x + 160, z: p.z - 160, y: 130, vx: 0, vz: 0, yaw: 0, time: 45, lit: false };
    const h = this.heli;
    if (!h) return;
    h.time -= dt;
    if (h.time < -35) h.time = 45; // refuelled
    const leave = h.time <= 0 || lvl < 4;
    const gx = leave ? h.x + 200 : p.x + Math.sin(g.time * 0.3) * 16;
    const gz = leave ? h.z - 200 : p.z + Math.cos(g.time * 0.3) * 16;
    h.vx = damp(h.vx, clamp((gx - h.x) * 0.8, -34, 34), 1.2, dt);
    h.vz = damp(h.vz, clamp((gz - h.z) * 0.8, -34, 34), 1.2, dt);
    h.x += h.vx * dt; h.z += h.vz * dt;
    h.lit = !leave && dist(h.x, h.z, p.x, p.z) < 90; // its searchlight
    const roof = this.tall.reduce((m, [x, z, top]) => (top > m && dist(x, z, h.x, h.z) < 45 ? top : m), 34); const high = h.lit ? (roof > 34 ? roof + 20 : 42) : 130; // high above what is tall: on top of a roof there may be a mast, on a crane its jib
    h.y = damp(h.y, high, high > h.y ? 1.8 : 1, dt);
    h.yaw += wrapAngle(Math.atan2(p.x - h.x, p.z - h.z) - h.yaw) * Math.min(1, 1.5 * dt);
    if (lvl < 4 && dist(h.x, h.z, p.x, p.z) > 260) this.heli = null;
  }
}
