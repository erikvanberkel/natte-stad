// The whole simulation, free of rendering so it also runs in Node tests.
import { buildCity, POI, WATER_Y, CRANE, S } from '../world/layout.js';
import { StaticWorld, circleVs } from './collide.js';
import { Vehicle, stepVehicle, steerInput, collideStatic, collideVehicles, atRest, hush } from './vehicle.js';
import { BOARDING, boardTime, holdDoor, makeRoom, spot, stepDoors } from './doors.js';
import { LaneDriver, Tram, Population } from './traffic.js';
import { Person, movePerson, knock, say, scare, updatePed, updateHunter, populatePeds } from './people.js';
import { Heat, Police } from './police.js';
import { CHAPTERS, Story } from './missions.js';
import { atDoor, atGlass, enter, railAhead, ride } from './lookout.js';
import { shutIn } from './landing.js';
import { DUO, become, swap, whyNot } from './duo.js';
import { endShow, perform, updateShow } from './show.js';
import { remark } from './barend.js';
import { PLACES, earn, leavePlace, newDay, usePlace } from './places.js';
import { apart, clamp, damp, dampAngle, dist } from '../core/util.js';

export const NO_FX = new Proxy({}, { get: () => () => {} });
export const ITEMS = [
  { id: 'fists', name: 'Bare hands' },
  { id: 'brolly', name: 'Umbrella' },
  { id: 'knaller', name: 'Bangers' },
  { id: 'pijl', name: 'Drainpipe rockets' },
  { id: 'mic', name: 'Microphone' }, // for Barend only
];

const RUN = 7; // metres a second

class Player extends Person {
  constructor(x, z, look) {
    super(x, z, 'player');
    this.look = look;
    this.hp = 100; this.maxHp = 100;
    this.state = 'foot';
    this.vehicle = null; this.lastVehicle = null;
    this.money = 20;
    this.item = 0;
    this.ammo = { knaller: 3, pijl: 0 };
    this.brolly = false;
    this.held = 0; this.arrest = 0;
    this.out = null; // {kind, t} while knocked out or arrested
    this.entering = null;
    this.aiming = false; this.aim = { x: 0, y: 0, z: 1 };
    this.safe = 0;
  }
  get free() { return !this.out && this.state !== 'crane' && this.state !== 'lift' && this.state !== 'scene'; }
  hurt(n, game, nx = 0, nz = 0) {
    if (!this.free || this.safe > 0 || game.cutscene) return;
    this.hp -= n; this.sinceHurt = 0;
    game.fx.hurt(n);
    if (nx || nz) { this.vx += nx * 3; this.vz += nz * 3; }
    if (this.hp <= 0) game.knockOut();
  }
}

export class Game {
  constructor({ fx = NO_FX, save = null, seed } = {}) {
    this.town = this.city = buildCity(seed); // inside a place `city` is what stands in for the town there, see places.js
    this.world = new StaticWorld(this.city.colliders);
    this.fx = fx;
    this.time = 0;
    this.clock = save?.clock ?? 17.2;
    this.vehicles = []; this.peds = []; this.shots = []; this.cash = []; this.targets = [];
    this.view = { x: 0, z: 1 };
    this.who = save?.who === 'B' ? 'B' : 'S'; // who you are at the moment, see duo.js
    const [at] = DUO[this.who].places; this.player = new Player(at.x, at.z, DUO[this.who].look);
    this.player.y = 0.12;
    this.heat = new Heat();
    this.population = new Population(this);
    this.population.fresh = true;
    this.police = new Police(this);
    this.trams = [new Tram(this.city, 200, 1), new Tram(this.city, 720, -1), new Tram(this.city, 525, 1)];
    this.found = new Set(save?.found ?? []);
    this.prompt = null; this.cutscene = null; this.timer = null; this.meter = null;
    this.objective = null; this.waypoint = null; this.markers = [];
    this.crane = { x: CRANE.x, z: CRANE.z, hook: 14, sx: 0, sz: 0, svx: 0, svz: 0, vx: 0, vz: 0, load: null };
    this.lift = null; // the ride up or down the lookout tower: { up, t: seconds, k: how far up }
    this.stats = { crashes: 0, jump: 0, distance: 0 };
    this.guardsActive = false; this.peace = false;
    this.show = null; // Barend performing, see show.js
    this.kees = null; // the copy of Kees in the theatre's service, as a screen on a stand: { x, y, z, yaw }
    this.own = {}; for (const id of Object.keys(PLACES)) if (save?.own?.[id]) this.own[id] = { ...PLACES[id].fresh(), ...save.own[id] }; // the places that are yours
    this.inside = null; // the place you are in, and the town that waits outside: { id, town }
    if (save) Object.assign(this.player, { money: save.money, ammo: { ...save.ammo } });
    this.story = new Story(this, save ?? {});
    this.ownCar();
    this.warm = true;
    for (let k = 0; k < 60; k++) populatePeds(this, 44);
    for (let k = 0; k < 60; k++) { this.population.timer = 0; this.population.fresh = true; this.population.update(1); }
    this.warm = false;
  }
  // Begins again from a save in this same object, because the picture and the sound hold on to it. onHit goes on belonging to this one.
  restart(save) {
    leavePlace(this); const next = new Game({ fx: this.fx, save }); const { onHit, clutter } = this; for (const k of Object.keys(this)) delete this[k];
    Object.assign(this, next, { onHit, clutter }); for (const o of [this.population, this.police, this.story]) o.game = this;
  }
  save() {
    const p = this.player;
    return { v: 1, chapter: this.story.chapter, money: p.money, ammo: p.ammo, found: [...this.found], clock: this.clock, who: this.who, met: this.story.met, tour: this.story.tour, own: this.own };
  }
  // Sjaan's yellow Tuffer, whole and where it belongs, in place of the one there was.
  ownCar() {
    if (this.car) { this.car.gone = true; this.vehicles = this.vehicles.filter((v) => !v.gone); }
    const v = this.addVehicle('hatch', -92, 80, Math.PI / 2, 0xf2b632);
    v.own = true; v.keep = true; v.asleep = true;
    this.car = v;
    return v;
  }
  addVehicle(type, x, z, yaw, color) {
    const v = new Vehicle(type, x, z, yaw, color);
    this.vehicles.push(v);
    return v;
  }
  makeDriver(v) { return { look: new Person(0, 0, v.spec.police ? 'officer' : 'ped').look }; }

  // ---------------------------------------------------------------- step
  step(dt, inp) {
    this.time += dt;
    if (!this.cutscene) { this.clock += dt / 55; if (this.clock >= 24) { this.clock %= 24; newDay(this); } earn(this, dt); }
    this.view = { x: Math.sin(inp.yaw), z: Math.cos(inp.yaw) };
    this.prompt = this.ride = null;
    if (inp.swap) { const no = whyNot(this); if (no) this.fx.toast(no); else { endShow(this, 'bow'); swap(this); } }
    this.story.update(dt, inp);
    const p = this.player; const { inside } = this;

    if (this.cutscene) inp = { ...inp, mx: 0, my: 0, attack: false, aim: false, enter: false, use: false, jump: false, hand: true, run: false, brolly: false, frozen: true };
    if (p.out) this.updateOut(dt); else if (p.state === 'crane') this.updateCrane(dt, inp); else if (p.state === 'lift') ride(this, dt); else if (p.vehicle) this.drive(dt, inp); else this.walk(dt, inp);
    if (this.inside !== inside) return; // through a door: what is on the other side goes on from the next step
    p.safe = Math.max(0, p.safe - dt);
    p.held = Math.max(0, p.held - dt);
    p.sinceHurt = (p.sinceHurt ?? 9) + dt;
    if (p.sinceHurt > 8 && p.hp < 55 && !p.out) p.hp = Math.min(55, p.hp + 4 * dt);

    // Arrest: an officer has hold of you and you are not getting away.
    if (p.free && p.held > 0 && this.heat.level > 0) {
      p.arrest += dt * (p.vehicle ? 0.42 : p.gait > 5 ? 0.25 : 0.62);
      if (p.arrest >= 1) this.arrested();
    } else p.arrest = Math.max(0, p.arrest - dt * 0.8);

    for (const t of this.trams) t.update(dt, this);
    for (const v of this.vehicles) {
      v.horn = Math.max(0, v.horn - dt); const heard = stepDoors(v, dt); if (heard) this.fx.sound(heard, v.x, v.z);
      if (v.held) continue;
      if (v.ai && v.driver && v.alive && v !== p.vehicle && v !== p.entering?.v) v.ai.update(dt, this);
      if (v.asleep && !v.driver) { if (v.speed < 0.05 && !v.burn) continue; }
      stepVehicle(v, dt, this.city);
      v.asleep = !v.driver && atRest(v);
      if (v.sunk) { if (v.splash) this.splash(v); continue; }
      collideStatic(v, this.world, this.onHit, v.ai instanceof LaneDriver ? null : this.clutter, this.kees); // who keeps to a lane meets nothing there
      if (v.landed) { if (v.landed > 9) this.damage(v, (v.landed - 8) * 2); this.fx.sound('land', v.x, v.z, clamp(v.landed / 12, 0.55, 1.1)); if (v === p.vehicle) this.fx.shake(0.25); v.landed = 0; }
      if (v.bump) { if (v.bump > 0.25) this.fx.sound('kerb', v.x, v.z, v.bump); if (v === p.vehicle) this.fx.shake(v.bump * 0.16); v.bump = 0; }
      if (v.wreck) v.burn = Math.max(0, v.burn - dt); else if (v.hp < v.spec.hp * 0.18 && !v.spec.bike) { v.burn += dt; if (v.burn > 5) this.blowUp(v); }
    }
    if (p.vehicle) Object.assign(p, { x: p.vehicle.x, y: p.vehicle.y, z: p.vehicle.z, yaw: p.vehicle.yaw });
    const V = this.vehicles;
    for (let i = 0; i < V.length; i++) {
      const a = V[i];
      if (a.sunk || a.held) continue;
      for (let j = i + 1; j < V.length; j++) {
        const b = V[j];
        if (b.sunk || b.held || (a.asleep && b.asleep)) continue;
        collideVehicles(a, b, this.onHit);
      }
      for (const t of this.trams) for (const c of t.cars) if (!c.hidden && Math.abs(c.x - a.x) < 9 && Math.abs(c.z - a.z) < 12) collideVehicles(a, c, this.onHit);
    }
    this.peopleVsVehicles(dt);
    for (const q of this.peds) if (q.role === 'ped') updatePed(q, dt, this); else updateHunter(q, dt, this);
    updateShow(this, dt);
    this.updateShots(dt);
    this.updateCash(dt);
    this.heat.update(dt, this);
    this.police.update(dt);
    if (!this.cutscene) this.population.update(dt);
    if ((this.pedTick = (this.pedTick ?? 0) - dt) < 0) { this.pedTick = 0.2; populatePeds(this, this.heat.level > 3 ? 24 : 42); }
    if (V.some((v) => v.gone)) this.vehicles = V.filter((v) => !v.gone);
    if (this.peds.some((q) => q.gone)) this.peds = this.peds.filter((q) => !q.gone);
    this.collect();
  }

  // ---------------------------------------------------------------- on foot
  walk(dt, inp) {
    const p = this.player;
    if (p.entering) {
      const e = p.entering;
      const { v, side } = e; const { door } = v.spec;
      if (v.gone || !v.alive) { p.entering = null; return; }
      const ground = this.city.footHeight(p.x, p.z); if (!p.swim && Math.abs(ground - p.y) < 1) p.y = damp(p.y, ground, 40, dt);
      v.throttle = 0; v.brake = 1; if (door && !e.t && this.fetch(p, e, dt)) return; e.t += dt; p.gait = p.vx = p.vz = 0;
      // Behind the door while it opens, then into the opening.
      const to = !door ? spot(v, side, 0.2, 0) : e.t < BOARDING.step ? spot(v, side, 0.4, door[1] - 0.15) : spot(v, side, 0.1, door[1] + 0.35);
      const near = Math.min(1 - Math.exp(-9 * dt), (RUN * dt) / Math.max(dist(p.x, p.z, to.x, to.z), 1e-6)); p.x += (to.x - p.x) * near; p.z += (to.z - p.z) * near; // never faster than she runs
      p.yaw = dampAngle(p.yaw, v.yaw, 10, dt);
      if (door && e.t > BOARDING.reach) { makeRoom(v, side, (x, z) => this.empty(v, x, z)); holdDoor(v, side, dt); } // the car may have rolled on, or what stood beside it
      if (v.driver && e.t > BOARDING.out) { this.jack(v, side); v.ai = null; }
      if (e.t > boardTime(v)) this.board(v);
      return;
    }
    const high = p.airborne ? Math.max(p.high ?? p.y, p.y) : p.y; const float = () => { if (p.brolly && p.airborne && p.vy < -2.2) p.vy = -2.2; }; // the umbrella floats you down
    const landed = (vy) => { p.high = high; if (p.airborne && !p.slide) return; if (vy < -13 && !p.swim) this.fall(vy); else if (vy < -9 && !p.swim) remark(this, 'land', 0.6); if (!p.airborne && high > p.y + 5) this.shut = shutIn(this, p.x, p.z); };
    if (p.down > 0) {
      float(); const vy = p.vy; movePerson(p, 0, 0, dt, this);
      if (!p.airborne || p.brolly) p.down -= dt; // under an umbrella there is time to recover
      landed(vy); return;
    }
    const l = Math.min(1, Math.hypot(inp.mx, inp.my));
    const a = inp.yaw + Math.atan2(-inp.mx, inp.my);
    p.aiming = inp.aim && !p.brolly && !this.inside;
    let speed = p.swim ? 2.4 : p.aiming ? 1.7 : inp.run ? RUN : 3.9;
    if (p.brolly) speed *= 0.86;
    if (p.held > 0) speed *= 0.62;
    if (p.act > 0.12) speed *= 0.45;
    const mx = l > 0.05 ? Math.sin(a) * speed * l : 0;
    const mz = l > 0.05 ? Math.cos(a) * speed * l : 0;
    if (inp.jump && !p.airborne && !p.swim) this.jump(p, l > 0.05 ? a : p.yaw, l > 0.05);
    float(); const vy = p.vy;
    movePerson(p, mx, mz, dt, this, p.airborne ? 2.5 : p.swim ? 4 : 13);
    landed(vy);
    p.act = Math.max(0, p.act - dt);
    if (p.aiming || p.act > 0) p.yaw = dampAngle(p.yaw, inp.yaw, 18, dt);
    else if (p.gait > 0.4) p.yaw = dampAngle(p.yaw, Math.atan2(p.vx, p.vz), 12, dt);
    p.aim = inp.aimDir ?? { x: Math.sin(inp.yaw), y: 0, z: Math.cos(inp.yaw) };
    if (p.swim) { p.brolly = false; }

    if (inp.brolly && !p.swim && !this.inside) { p.brolly = !p.brolly; this.fx.sound('brolly'); if (p.brolly) remark(this, 'brolly', 0.35); }
    if (inp.item !== undefined && inp.item !== null) this.selectItem(inp.item);
    if (inp.attack && p.act <= 0 && !p.swim) this.attack();
    // Someone you walk into has something to say about it.
    for (const o of this.peds) {
      if (o.down > 0 || Math.abs(o.x - p.x) > 1 || Math.abs(o.z - p.z) > 1 || Math.abs(o.y - p.y) > 2) continue;
      const d = dist(o.x, o.z, p.x, p.z);
      if (d < 0.64 && d > 0.01) {
        const k = (0.64 - d) / d;
        o.x += (o.x - p.x) * k; o.z += (o.z - p.z) * k;
        if (o.role === 'ped') { if (p.gait > 6 && Math.random() < 0.06) { knock(o, p.vx * 0.7, p.vz * 0.7, 1.5, 1.4, this); } if (!remark(this, 'bump', 0.04)) say(o, 'bump', this, 0.25); }
      }
    }
    if (this.shut && !this.prompt && !p.airborne) {
      if (dist(p.x, p.z, this.shut.x, this.shut.z) < 3) this.shut = null; else { this.prompt = { key: 'E', text: 'Ask to be let out' }; if (inp.use) { this.letOut(); return; } }
    }
    const lift = this.prompt ? null : atDoor(p); // whoever has work for you goes first
    if (lift === 'up' && this.heat.level > 0) this.prompt = { key: '!', text: 'Lose the Stadswacht first' };
    else if (lift) { this.prompt = { key: 'E', text: `Take the lift ${lift}` }; if (inp.use) { this.prompt = null; enter(this, lift === 'up'); return; } }
    if (!this.prompt && usePlace(this, inp.use)) return;
    const v = this.nearestVehicle();
    if (v && !p.airborne) {
      this.ride = v.locked ? null : v; // within reach, whatever the prompt is about
      this.prompt ??= { key: 'F', text: v.locked ? 'Locked' : v.driver ? `Borrow ${v.spec.name}, against advice` : v.own ? 'Your trusty Tuffer' : `Take ${v.spec.name}` };
      if (inp.enter && !v.locked) {
        const left = (p.x - v.x) * v.cos - (p.z - v.z) * v.sin; let side = left < 0 ? -1 : 1; const { door } = v.spec;
        // From in front or behind she takes the other side if there is no room to stand on this one.
        if (door && Math.abs(left) < v.hx) { const room = (s) => [0.1, 0.4, 0.65].every((out) => { const q = spot(v, s, out, door[1] - 0.15); return this.empty(v, q.x, q.z); }); if (!room(side) && room(-side)) side = -side; }
        p.entering = { v, t: 0, side };
        p.brolly = false; p.act = 0; v.jet = null;
        if (!door) { this.fx.sound('door', p.x, p.z); if (v.driver) this.jack(v); }
        v.throttle = 0; v.brake = 1; if (!v.driver) v.ai = null; // or else once the driver is out
      }
    }
  }
  selectItem(i) {
    const p = this.player;
    const n = ITEMS.length;
    if (i === 'next' || i === 'prev') {
      let k = p.item;
      for (let t = 0; t < n; t++) { k = (k + (i === 'next' ? 1 : n - 1)) % n; if (this.has(k)) break; }
      p.item = k;
    } else if (this.has(i)) p.item = i;
  }
  has(i) { const id = ITEMS[i]?.id; if (this.inside) return id === 'fists'; if (id === 'mic') return this.who === 'B'; return !!id && (!(id in this.player.ammo) || this.player.ammo[id] > 0 || this.story.endless); }
  nearestVehicle() {
    const p = this.player;
    let best = null;
    let bd = 2.4;
    for (const v of this.vehicles) {
      if (!v.alive || v.held || v.speed > 7 || Math.abs(v.y - p.y) > 1.6) continue;
      const h = circleVs(p.x, p.z, 2.4, { ...v, r: undefined });
      if (!h) continue;
      const d = 2.4 - h.depth + (v.spec.bike ? 0.3 : 0);
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }
  // Runs to the front door of a car, along its side and not through it. Returns false once she is almost there: she reaches for the handle on the last stretch.
  fetch(p, e, dt) {
    const { v, side } = e; const x = side * ((p.x - v.x) * v.cos - (p.z - v.z) * v.sin); const z = (p.x - v.x) * v.sin + (p.z - v.z) * v.cos; const back = v.spec.door[1] - 0.15; const clear = x > v.hx + 0.2; const end = v.hz + 0.1;
    if (clear && Math.abs(z - back) < 1.7) return false; e.ran = (e.ran ?? 0) + dt; if (e.ran > 4) { p.entering = null; return true; }
    // From in front or behind she first goes round the corner.
    const to = clear ? spot(v, side, Math.max(0.4, x - v.hx - 0.5), back) : spot(v, side, 0.4, Math.abs(z) > end - 0.05 ? Math.sign(z) * end : z); const d = dist(p.x, p.z, to.x, to.z); const go = Math.min(1, (RUN * dt) / Math.max(d, 1e-6));
    p.yaw = dampAngle(p.yaw, Math.atan2(to.x - p.x, to.z - p.z), 14, dt); p.x += (to.x - p.x) * go; p.z += (to.z - p.z) * go; p.vx = p.vz = 0; p.gait = RUN; p.phase += RUN * dt * 1.9; return true;
  }
  // Is there nothing in this place beside v that a door would hit?
  empty(v, x, z) {
    const hits = (w) => w?.query(x, z, 1, []).some((c) => v.y < c.top && !c.of?.hit && circleVs(x, z, 0.1, c));
    return !hits(this.world) && !hits(this.clutter) && !this.vehicles.some((o) => o !== v && Math.abs(o.x - x) < 9 && Math.abs(o.z - z) < 9 && Math.abs(o.y - v.y) < 2 && circleVs(x, z, 0.1, { ...o, r: undefined }));
  }
  // Pulls the driver out, on this side.
  jack(v, side = -1) {
    const { door } = v.spec; const at = door ? spot(v, side, 0.6, (door[0] + door[1]) / 2) : spot(v, side, 1, 0);
    const o = new Person(at.x, at.z, v.spec.police ? 'officer' : 'ped');
    o.look = v.driver.look; o.y = v.y;
    if (v.spec.police) o.car = null;
    this.peds.push(o);
    v.driver = null; v.running = true; hush(v);
    knock(o, v.cos * side * 2.5, -v.sin * side * 2.5, 1.5, 1.6, this);
    o.sayCool = 0;
    say(o, v.spec.bike ? 'bike' : 'jack', this);
    this.heat.crime(v.spec.police ? 1.2 : v.spec.bike ? 0.15 : 0.55, v.x, v.z, this, v.spec.police);
  }
  board(v) {
    const p = this.player;
    p.entering = null;
    p.vehicle = v; p.lastVehicle = v;
    p.state = 'drive';
    v.driver = p; v.ai = null; v.asleep = false; v.siren = false; v.barricade = false;
    if (v.parkedAt) { v.parkedAt.taken = true; this.population.parked.delete(v.parkedAt); v.parkedAt = null; if (!v.own && !v.gift) this.heat.crime(v.spec.bike ? 0 : 0.3, v.x, v.z, this); }
    if (v.spec.bike || !v.running) this.fx.sound(v.spec.bike ? 'bell' : 'start', v.x, v.z);
    v.running = false; if (!v.spec.bike && !v.own) remark(this, 'car', 0.6);
    this.fx.toast(v.spec.name, 'car');
  }
  leave(thrown = null) {
    const p = this.player;
    const v = p.vehicle;
    if (!v) return;
    p.vehicle = null; p.state = 'foot';
    v.driver = null; v.throttle = 0; v.steer = 0; v.hand = false; hush(v);
    const spots = [[1, 0], [-1, 0], [0, -1], [0, 1]]; const { door } = v.spec;
    // Left is the driver's side here, and beside a car she stands just behind the door. Rather not in a hedge, but never in a wall.
    const at = spots.map(([s, f]) => ({ side: s, ...(s ? spot(v, s, 0.55, door ? door[1] - 0.2 : 0) : { x: v.x + v.sin * f * (v.hz + 0.6), z: v.z + v.cos * f * (v.hz + 0.6) }) }));
    const free = (w, { x, z }) => !w?.query(x, z, 1, []).some((c) => v.y < c.top && !c.of?.hit && circleVs(x, z, 0.35, c)); const dry = at.filter((q) => free(this.world, q));
    const put = dry.find((q) => free(this.clutter, q)) ?? dry[0] ?? { x: v.x, z: v.z };
    p.x = put.x; p.z = put.z; p.y = v.sunk ? Math.max(v.y, WATER_Y) : v.y + 0.1;
    p.vx = v.vx * 0.5; p.vz = v.vz * 0.5; p.vy = 0; p.yaw = v.yaw; p.swim = false;
    if (thrown) knock(p, thrown.x, thrown.z, 4, 1.1, this);
    else if (v.speed > 9) { knock(p, v.vx * 0.8, v.vz * 0.8, 1.5, 1.1, this); p.hurt(v.speed * 0.9, this); }
    if (door && put.side && v.alive && !thrown) { makeRoom(v, put.side, (x, z) => this.empty(v, x, z)); holdDoor(v, put.side, 0.45); } else this.fx.sound('door', p.x, p.z);
  }

  // ---------------------------------------------------------------- driving
  drive(dt, inp) {
    const p = this.player;
    const v = p.vehicle;
    if (inp.frozen) { v.throttle = 0; v.brake = 1; v.steer = 0; v.hand = false; } else {
      const f = inp.my;
      v.throttle = f > 0 ? f : 0;
      v.brake = 0;
      if (f < 0) { if (v.vf > 1) v.brake = -f; else v.throttle = f; } else if (f > 0 && v.vf < -1) { v.throttle = 0; v.brake = f; }
      if (v.spec.bike && inp.run && f > 0 && v.vf < v.spec.top * 1.15) { v.vx += v.sin * 2.2 * dt; v.vz += v.cos * 2.2 * dt; }
      steerInput(v, inp.mx, dt);
      v.hand = inp.hand;
      // Held down, the horn keeps going; every so often someone jumps aside.
      if (inp.horn && v.horn < 0.1) { v.horn = 0.45; if (v.spec.bike) this.fx.sound('bell', v.x, v.z); for (const o of this.peds) if (dist(o.x, o.z, v.x, v.z) < 10) scare(o, v.x, v.z, 1.5, this); }
      if (v.spec.police && inp.use) v.siren = !v.siren;
      if (inp.attack && p.act <= 0 && this.has(2) && ITEMS[p.item].id === 'knaller') { p.act = 0.6; this.throwBanger(); }
      if (inp.item !== undefined && inp.item !== null) this.selectItem(inp.item);
    }
    p.act = Math.max(0, p.act - dt);
    p.x = v.x; p.z = v.z; p.y = v.y; p.yaw = v.yaw; p.vx = v.vx; p.vz = v.vz; p.gait = 0;
    p.phase += Math.max(0, v.vf) * dt * 1.6;
    this.stats.distance += v.speed * dt;
    if (!v.grounded && v.speed > 8) this.air = (this.air ?? 0) + dt; else { if (this.air > 0.7 && v.speed > 1) { const m = Math.round(this.air * v.speed); this.fx.toast(`Airborne: ${m} metres`); p.money += m; this.stats.jump = Math.max(this.stats.jump, m); } this.air = 0; }
    if (v.sunk > 0.8) { this.leave(); p.swim = false; return; }
    if (v.wreck) { this.leave(); return; }
    if (inp.enter) this.leave();
  }

  // ---------------------------------------------------------------- fighting, comically
  attack() {
    const p = this.player; if (this.inside) return; // no fighting indoors
    const id = ITEMS[p.item].id;
    if (id === 'knaller') { if (!this.has(2)) { p.item = 0; return; } p.act = 0.5; p.actKind = 'throw'; this.throwBanger(); return; }
    if (id === 'pijl') { if (!this.has(3)) { p.item = 0; return; } p.act = 0.7; p.actKind = 'shoot'; this.fireRocket(); return; }
    if (id === 'mic') { perform(this); return; }
    const long = id === 'brolly';
    if (long) p.brolly = false;
    p.act = long ? 0.5 : 0.36; p.actKind = long ? 'swing' : 'punch';
    this.fx.sound('whoosh', p.x, p.z);
    const reach = long ? 2.2 : 1.55;
    const s = Math.sin(p.yaw);
    const c = Math.cos(p.yaw);
    for (const o of this.peds) {
      if (o.down > 0 || Math.abs(o.y - p.y) > 3) continue;
      const dx = o.x - p.x;
      const dz = o.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d > reach || (dx * s + dz * c) / (d || 1) < 0.35) continue;
      o.hp -= long ? 34 : 22;
      this.fx.sound('hit', o.x, o.z);
      this.fx.burst('stars', o.x, o.y + 1.5, o.z, 1);
      if (o.hp <= 0 || long || Math.random() < 0.35) knock(o, (dx / d) * 4.5, (dz / d) * 4.5, 2.4, o.hp <= 0 ? 9 : 2.2, this);
      else { o.vx += (dx / d) * 4; o.vz += (dz / d) * 4; scare(o, p.x, p.z, 7, this); }
      if (o.role === 'guard') o.alert = 12;
      if (o.role === 'ped') { say(o, 'hit', this, 0.6); if (Math.random() < 0.4) this.dropCash(o.x, o.z); }
      this.heat.crime(o.role === 'officer' ? 1 : o.role === 'guard' ? 0 : 0.3, o.x, o.z, this, o.role === 'officer');
      this.alarm(p.x, p.z, 14);
    }
    for (const v of this.vehicles) if (v.alive && !v.spec.bike && Math.abs(v.y - p.y) < 3 && circleVs(p.x + s, p.z + c, 0.5, { ...v, r: undefined })) { this.damage(v, long ? 5 : 2); this.fx.sound('dent', v.x, v.z); if (v.driver && v.ai) v.ai.panic = 5; break; }
  }
  throwBanger() {
    const p = this.player;
    if (!this.story.endless) p.ammo.knaller--;
    const v = p.vehicle;
    const d = v ? { x: this.view.x, y: 0.15, z: this.view.z } : p.aim;
    this.shots.push({ kind: 'knaller', x: p.x + d.x * (v ? 1.6 : 0.6), y: p.y + 1.5, z: p.z + d.z * (v ? 1.6 : 0.6), vx: d.x * 13 + p.vx * 0.7, vy: 4.4 + d.y * 13, vz: d.z * 13 + p.vz * 0.7, t: 1.7, mine: true });
    this.fx.sound('fuse', p.x, p.z);
  }
  fireRocket() {
    const p = this.player;
    if (!this.story.endless) p.ammo.pijl--;
    const d = p.aim;
    this.shots.push({ kind: 'pijl', x: p.x + d.x * 1.1, y: p.y + 1.45, z: p.z + d.z * 1.1, vx: d.x * 46, vy: d.y * 46 + 1, vz: d.z * 46, t: 2.4, mine: true });
    p.vx -= d.x * 2.5; p.vz -= d.z * 2.5;
    this.fx.sound('rocket', p.x, p.z);
    this.heat.crime(0.4, p.x, p.z, this);
  }
  shootPellet(o, t) {
    const d = dist(o.x, o.z, t.x, t.z);
    const e = 0.05;
    const dx = (t.x - o.x) / d + (Math.random() - 0.5) * e;
    const dz = (t.z - o.z) / d + (Math.random() - 0.5) * e;
    this.shots.push({ kind: 'pellet', x: o.x + dx * 0.7, y: o.y + 1.4, z: o.z + dz * 0.7, vx: dx * 42, vy: 0, vz: dz * 42, t: 0.9 });
    this.fx.sound('pop', o.x, o.z);
  }
  updateShots(dt) {
    const p = this.player;
    for (const s of this.shots) {
      s.t -= dt;
      const n = s.kind === 'knaller' ? 1 : 3;
      for (let k = 0; k < n && !s.done; k++) {
        const h = dt / n;
        if (s.kind === 'knaller') s.vy -= 16 * h; else if (s.kind === 'pijl') { s.vy -= 2 * h; }
        s.x += s.vx * h; s.y += s.vy * h; s.z += s.vz * h;
        const g = this.city.isWater(s.x, s.z) ? WATER_Y : this.city.floorUnder(s.x, s.z, s.y);
        const wall = this.world.query(s.x, s.z, 0.4, []).some((c) => s.y < c.top && c.kind !== 'edge' && circleVs(s.x, s.z, 0.12, c));
        const car = this.vehicles.find((v) => !v.sunk && Math.abs(v.x - s.x) < 5 && Math.abs(v.z - s.z) < 5 && s.y < v.y + v.spec.h && s.y > v.y && circleVs(s.x, s.z, 0.1, { ...v, r: undefined }));
        if (s.kind === 'knaller') {
          if (s.y < g + 0.06) { s.y = g + 0.06; s.vy = Math.abs(s.vy) * 0.35; s.vx *= 0.7; s.vz *= 0.7; if (this.city.isWater(s.x, s.z)) { s.done = true; this.fx.burst('splash', s.x, WATER_Y, s.z, 0.3); } }
          if (wall || atGlass(s)) { s.x -= s.vx * h * 2; s.z -= s.vz * h * 2; s.vx *= -0.35; s.vz *= -0.35; }
        } else if (s.kind === 'pellet') {
          if (wall || (car && car !== p.vehicle)) s.done = true;
          else if (car && car === p.vehicle) { this.damage(car, 1.6); s.done = true; this.fx.burst('spark', s.x, s.y, s.z, 0.3); } else if (!p.vehicle && dist(s.x, s.z, p.x, p.z) < 0.55 && Math.abs(s.y - p.y - 1) < 1) { p.hurt(7, this, s.vx / 42, s.vz / 42); s.done = true; }
        } else {
          const mast = this.targets.find((m) => m.hp > 0 && dist(m.x, m.z, s.x, s.z) < 1.3 && s.y < m.h + 1);
          const o = this.peds.find((q) => q.down <= 0 && dist(q.x, q.z, s.x, s.z) < 0.7 && s.y < q.y + 1.9 && s.y > q.y);
          if (wall || car || mast || o || s.y < g || s.t <= 0) { s.done = true; this.explode(s.x, Math.max(s.y, g), s.z, 1, true, true); }
        }
      }
      if (s.t <= 0 && !s.done) { s.done = true; if (s.kind === 'knaller') this.explode(s.x, s.y, s.z, 0.8, true, false); }
    }
    this.shots = this.shots.filter((s) => !s.done);
  }
  explode(x, y, z, size, mine, colour) {
    const R = 6.5 * size;
    this.fx.burst(colour ? 'firework' : 'explosion', x, y, z, size);
    this.fx.sound('boom', x, z, size, y);
    const p = this.player;
    this.fx.shake(clamp(1.2 - dist(x, z, p.x, p.z) / 40, 0, 0.8) * size);
    for (const o of this.peds) {
      const d = apart(o, { x, y, z });
      if (d < R) { o.hp -= 40; const k = (1 - d / R) * 9 + 3; if (o.down <= 0 || o.airborne) knock(o, ((o.x - x) / (d || 1)) * k, ((o.z - z) / (d || 1)) * k, 4, 6, this); if (o.role === 'officer') this.heat.crime(mine ? 0.8 : 0, x, z, this, mine); } else if (d < 40) scare(o, x, z, 9, this);
    }
    if (!p.vehicle && p.free) { const d = dist(p.x, p.z, x, z); if (d < R && Math.abs(p.y - y) < 5) { p.hurt(38 * (1 - d / R) * size, this); knock(p, ((p.x - x) / (d || 1)) * 6, ((p.z - z) / (d || 1)) * 6, 4, 1.2, this); } }
    for (const v of this.vehicles) {
      const d = Math.max(0, apart(v, { x, y, z }) - v.hx);
      if (d > R || v.sunk || v.held) continue;
      const f = (1 - d / R);
      const l = dist(v.x, v.z, x, z) || 1;
      const push = (f * 9000 * size) / v.mass;
      v.vx += ((v.x - x) / l) * push; v.vz += ((v.z - z) / l) * push; v.w += (Math.random() - 0.5) * push * 0.5; v.vy += push * 0.6; v.asleep = false;
      if (push > 2) { v.y += 0.15; v.grounded = false; }
      this.damage(v, 62 * f * size);
      if (v.spec.bike && v.driver && v.driver !== p) this.unseat(v, v.vx, v.vz);
      if (v.ai) v.ai.panic = 8;
    }
    for (const m of this.targets) if (m.hp > 0 && dist(m.x, m.z, x, z) < R * 0.7) this.breakTarget(m);
    if (mine) this.heat.crime(0.7, x, z, this);
  }
  breakTarget(m, v = null) { m.hp = 0; m.fall = 0; this.fx.bang({ v, c: { of: { kind: 'mast', tall: true } }, power: v ? v.speed : 14, x: m.x, y: 1, z: m.z }); this.fx.burst('spark', m.x, m.h * 0.8, m.z, 2); }
  blowUp(v) {
    if (v.wreck) return;
    v.wreck = true; v.hp = 0; v.burn = 20; v.color = 0x1a1918; hush(v);
    v.vy = 5; v.y += 0.2; v.grounded = false; v.w += (Math.random() - 0.5) * 4;
    const drv = v.driver;
    const p = this.player;
    if (drv === p) { this.leave({ x: -v.cos * 7, z: v.sin * 7 }); p.hurt(35, this); } else if (drv) this.unseat(v, -v.cos * 5, v.sin * 5);
    v.driver = null; v.ai = null;
    this.explode(v.x, v.y + 0.5, v.z, 1.15, false, false);
  }
  unseat(v, vx, vz) {
    const o = new Person(v.x - v.cos * (v.spec.bike ? 0 : v.hx + 0.8), v.z + v.sin * (v.spec.bike ? 0 : v.hx + 0.8), v.spec.police ? 'officer' : 'ped');
    o.look = v.driver.look; o.y = v.y + 0.4;
    v.driver = null; v.ai = null; hush(v);
    this.peds.push(o);
    knock(o, clamp(vx, -12, 12), clamp(vz, -12, 12), 3.2, 3.5, this);
    say(o, 'hit', this, 0.7);
    return o;
  }
  damage(v, n) {
    if (v.immortal) return;
    v.hp = Math.max(0, v.hp - n);
  }
  alarm(x, z, r) { for (const o of this.peds) if (dist(o.x, o.z, x, z) < r) scare(o, x, z, 6, this); }
  splash(v) {
    v.splash = false;
    this.fx.burst('splash', v.x, WATER_Y, v.z, 3); this.fx.sound('splash', v.x, v.z, 2);
    if (v.driver && v.driver !== this.player) { const o = this.unseat(v, 0, 0); o.down = 0; o.y = WATER_Y; }
  }

  onHit = (a, b, power, hit, c) => {
    const p = this.player;
    const me = p.vehicle;
    const mine = !!me && (a === me || b === me);
    if (power > 1.2) this.fx.bang({ v: a, o: b, c, power, x: hit.px, y: a.y + 0.6, z: hit.pz });
    if (power > 2) {
      if (power > 4) this.fx.burst('spark', hit.px, a.y + 0.6, hit.pz, clamp(power / 12, 0.3, 1.5));
      if (mine && power > 4) { this.fx.shake(clamp(power / 30, 0, 0.6)); this.stats.crashes++; this.story.bump(power); }
    }
    for (const [v, o] of [[a, b], [b, a]]) {
      if (!v || v.fixed || !v.spec?.name) continue;
      const share = o ? (2 * o.mass) / (o.mass + v.mass) : 1;
      const n = Math.max(0, power - 5) * clamp(share, 0.2, 1.7) * (v === me ? 0.7 : 1.2);
      if (n > 0) {
        this.damage(v, n);
        if (power > 7 && !v.spec.bike && v.dents.length < 14) {
          const dx = hit.px - v.x; const dz = hit.pz - v.z;
          v.dents.push({ x: -(dx * v.cos - dz * v.sin), z: dx * v.sin + dz * v.cos, p: clamp(power / 26, 0.1, 0.55) });
        }
      }
      if (v.spec.bike && v.driver && power * share > 5.5) {
        const src = o ?? v;
        if (v === me) { this.leave({ x: v.vx * 0.6 + (o ? src.vx * 0.5 : 0), z: v.vz * 0.6 + (o ? src.vz * 0.5 : 0) }); p.hurt(power * 1.1, this); } else { this.unseat(v, v.vx + (o ? src.vx * 0.4 : 0), v.vz + (o ? src.vz * 0.4 : 0)); if (o === me) this.heat.crime(0.45, v.x, v.z, this); }
      } else if (v === me && power > 13) p.hurt((power - 13) * 1.5, this);
      if (v.ai && o === me && power > 3) v.ai.panic = 4;
    }
    const other = a === me ? b : a; const fault = a === me ? hit.ram > 0 : hit.ram < 0; // being rammed is no crime
    if (mine && fault && other?.driver && other.spec?.name && power > 4) this.heat.crime(other.spec.police ? 0.35 : 0.1 + power * 0.008, hit.px, hit.pz, this, other.spec.police && power > 7);
  };

  peopleVsVehicles() {
    const p = this.player;
    const all = p.vehicle || p.out || p.state === 'crane' || p.entering ? this.peds : [...this.peds, p];
    const cars = [...this.vehicles];
    for (const t of this.trams) for (const c of t.cars) if (!c.hidden) cars.push(c);
    for (const v of cars) {
      if (v.sunk || v.held) continue;
      const R = v.hz + 0.6;
      for (const o of all) {
        if (Math.abs(o.x - v.x) > R || Math.abs(o.z - v.z) > R || Math.abs(o.y - v.y) > 1.5 || o.swim) continue;
        if (o === p && p.y > v.y + (v.spec.h ?? 3) - 0.3) continue;
        const h = circleVs(o.x, o.z, o.r, { x: v.x, z: v.z, hx: v.hx, hz: v.hz, sin: v.sin, cos: v.cos });
        if (!h) continue;
        const on = o === p && p.y > v.y + (v.spec.h ?? 3) - 0.6; const out = on ? Math.min(h.depth, 0.1) : h.depth; o.x += h.nx * out; o.z += h.nz * out; if (on) { const n = Math.min(0, p.vx * h.nx + p.vz * h.nz); p.vx -= n * h.nx; p.vz -= n * h.nz; const { vy } = p; p.vy = Math.max(0, vy); if (vy < -13) this.fall(vy); } // whoever lands on it slides off
        // Only the vehicle's own speed counts: walking into a parked car is not an accident.
        const w = v.spin ? v.w : 0; const vx = v.vx + w * (o.z - v.z); const vz = v.vz - w * (o.x - v.x); // the tail of a car that turns on the spot is faster than its middle
        const hit = vx * h.nx + vz * h.nz;
        if (hit < 3.2 || o.down > 0) continue;
        const heavy = v.spec.bike ? 0.5 : 1;
        o.hp -= hit * 4 * heavy;
        knock(o, vx * 0.75 + h.nx * 3, vz * 0.75 + h.nz * 3, 2 + hit * 0.22, o === p ? 1.3 : 3 + hit * 0.3, this);
        this.fx.bang({ v, who: o, power: hit, x: o.x, y: o.y + 1, z: o.z }); this.fx.burst('stars', o.x, o.y + 1.4, o.z, 1);
        if (o === p) { p.hp += hit * 4 * heavy; p.hurt(hit * 2.4 * heavy, this); } else {
          say(o, 'hit', this, 0.4);
          if (v === p.vehicle) { this.heat.crime(o.role === 'officer' ? 1 : v.spec.bike ? 0.12 : 0.5, o.x, o.z, this, o.role === 'officer'); this.alarm(o.x, o.z, 20); if (o.role === 'ped' && Math.random() < 0.3) this.dropCash(o.x, o.z); }
        }
      }
    }
    if (p.vehicle && p.vehicle.speed > 6) for (const m of this.targets) if (m.hp > 0 && circleVs(m.x, m.z, 0.6, { ...p.vehicle, r: undefined })) { this.breakTarget(m, p.vehicle); this.damage(p.vehicle, 12); }
  }

  dropCash(x, z) { this.cash.push({ x: x + Math.random() - 0.5, z: z + Math.random() - 0.5, n: 5 + Math.floor(Math.random() * 30), t: 40 }); }
  updateCash(dt) {
    const p = this.player;
    for (const c of this.cash) {
      c.t -= dt;
      if (!p.vehicle && p.free && dist(c.x, c.z, p.x, p.z) < 1.1 && p.y < this.city.footHeight(c.x, c.z) + 3) { c.t = 0; p.money += c.n; this.fx.sound('coin'); this.fx.toast(`+ €${c.n}`); }
    }
    this.cash = this.cash.filter((c) => c.t > 0);
  }
  // Up, and over whatever stands right in front: a fence, a hedge or a railing of up to two metres. Until she lands, nothing that low stops her.
  jump(p, yaw, on) {
    const [dx, dz] = [Math.sin(yaw), Math.cos(yaw)]; const far = 0.6 + Math.hypot(p.vx, p.vz) * 0.2; p.hop = 0;
    for (let d = 0.45; d < far; d += 0.4) { const [x, z] = [p.x + dx * d, p.z + dz * d]; for (const c of this.clutter?.query(x, z, 0.6, []) ?? []) if (!c.of.hit && c.top > p.hop && c.top < p.y + 2.05 && circleVs(x, z, 0.3, c)) p.hop = c.top; }
    p.hop = Math.max(p.hop, railAhead(p, dx, dz, far));
    p.vy = Math.max(6.6, Math.sqrt(40 * Math.max(0, p.hop - p.y - 0.2))); p.y += 0.36; p.airborne = true; if (p.hop && on) { const v = Math.max(3.4, Math.hypot(p.vx, p.vz)); p.vx = dx * v; p.vz = dz * v; }
  }
  // Down from high up, at so many metres per second.
  fall(vy) { const p = this.player; p.hurt((-vy - 12) * 6, this); remark(this, 'land', 0.8); knock(p, p.vx, p.vz, 1, 1, this); }
  // Through the house of whoever lives round the courtyard, to the street.
  letOut() {
    const { player: p, shut } = this; Object.assign(p, { x: shut.x, z: shut.z, y: this.city.footHeight(shut.x, shut.z), yaw: shut.yaw, vx: 0, vz: 0, vy: 0, brolly: false }); this.shut = this.prompt = null;
    this.fx.sound('door'); this.fx.moved(); this.fx.toast('Out through somebody\'s kitchen. Shoes off, please.');
  }
  collect() {
    const p = this.player;
    if (!p.free) return;
    for (const u of this.city.umbrellas) {
      if (this.found.has(u.id) || dist(u.x, u.z, p.x, p.z) > (p.vehicle ? 2.4 : 1.4) || p.y < -1 || p.y > this.city.footHeight(u.x, u.z) + 3) continue;
      this.found.add(u.id);
      p.money += 50;
      this.fx.sound('collect');
      const n = this.found.size;
      const all = n === this.city.umbrellas.length;
      this.fx.toast(all ? 'All umbrellas found. Fireworks are now on the house.' : `Lost umbrella ${n} of ${this.city.umbrellas.length} · €50`);
      this.fx.save();
    }
  }

  // ---------------------------------------------------------------- going down
  knockOut() { this.goOut('ko'); }
  arrested() { this.goOut('arrest'); }
  goOut(kind) {
    const p = this.player;
    if (p.out) return;
    if (p.vehicle && kind === 'ko') this.leave();
    if (p.vehicle) this.leave();
    p.out = { kind, t: 0 }; p.entering = null; p.act = 0; endShow(this, 'broken');
    p.hp = Math.max(0, p.hp);
    if (kind === 'ko') knock(p, p.vx, p.vz, 1, 99, this);
    this.fx.out(kind);
    this.story.abort(`${DUO[this.who].name} ${kind === 'ko' ? 'needs a lie-down.' : 'is filling in forms.'}`);
  }
  updateOut(dt) {
    const p = this.player;
    p.out.t += dt;
    movePerson(p, 0, 0, dt, this);
    if (p.out.t < 3.6) return;
    const ko = p.out.kind === 'ko';
    const at = ko ? POI.hospital : POI.police;
    const fee = Math.floor(p.money * (ko ? 0.1 : 0.15));
    p.money -= fee;
    if (!ko) p.ammo = { knaller: 0, pijl: 0 };
    p.out = null; p.down = 0; p.hp = 100; p.state = 'foot'; p.arrest = 0; p.held = 0; p.safe = 3; p.swim = false; p.airborne = false;
    p.item = 0; p.brolly = false;
    this.heat.clear(); this.police.heli = null;
    this.teleport(at.x, at.z, at.yaw);
    this.fx.toast(ko ? `Sint-Druppel patched you up. Own risk: €${fee}` : `Released with a stern leaflet. Fine: €${fee}`);
  }
  // The chapter that went wrong, from the top, as whoever it belongs to. Returns whether there was one.
  retry() {
    const { story, player: p } = this; const ch = story.failed?.ch ?? story.active; if (!ch) return false; story.abort('Taking it from the top.');
    const who = ch.side ? this.who : ch.by ?? 'S'; if (who !== this.who) become(this, who); this.heat.clear(); this.police.heli = null; p.out = null; p.down = 0; p.hp = 100; const at = POI[ch.at ?? 'snackbar'];
    this.teleport(at.x + 0.5, at.z, at.yaw); if (ch === CHAPTERS[0]) this.ownCar(); story.start(ch); return true;
  }
  teleport(x, z, yaw = 0) {
    const p = this.player; leavePlace(this);
    if (p.vehicle) this.leave(); endShow(this, 'broken');
    Object.assign(p, { x, z, y: 0.12, vx: 0, vz: 0, vy: 0, yaw, swim: false, down: 0, entering: null, slide: null, high: 0 }); this.shut = null; if (p.state === 'lift') p.state = 'foot'; this.lift = null;
    for (const v of this.vehicles) if (!v.keep) v.gone = true;
    this.vehicles = this.vehicles.filter((v) => !v.gone);
    this.population.parked.clear();
    this.peds = this.peds.filter((q) => q.keep);
    this.warm = true; this.population.fresh = true;
    for (let k = 0; k < 40; k++) populatePeds(this, 36);
    for (let k = 0; k < 40; k++) { this.population.timer = 0; this.population.fresh = true; this.population.update(1); }
    this.warm = false;
    this.fx.moved();
  }

  // ---------------------------------------------------------------- crane 12
  enterCrane() {
    const p = this.player;
    if (p.vehicle) this.leave();
    p.state = 'crane'; p.brolly = false; p.entering = null;
    Object.assign(this.crane, { x: CRANE.x, z: CRANE.z - 8, hook: 14, sx: 0, sz: 0, svx: 0, svz: 0, vx: 0, vz: 0, load: null });
  }
  leaveCrane() {
    const p = this.player;
    p.state = 'foot';
    Object.assign(p, { x: POI.crane.x, z: POI.crane.z, y: 0, vx: 0, vz: 0, vy: 0 });
  }
  updateCrane(dt, inp) {
    const c = this.crane;
    const p = this.player;
    // Forward runs the trolley out over the water, sideways moves the load along the boom's span.
    const ax = clamp(inp.mx * 5 - c.vx * 1.1, -5, 5);
    const az = clamp(-inp.my * 6 - c.vz * 0.9, -6, 6);
    const ox = c.vx; const oz = c.vz;
    c.vx += ax * dt; c.vz += az * dt;
    c.x += c.vx * dt; c.z += c.vz * dt;
    if (Math.abs(c.x - CRANE.x) > 6.5) { c.x = CRANE.x + Math.sign(c.x - CRANE.x) * 6.5; c.vx = 0; }
    if (c.z < CRANE.z + CRANE.reach) { c.z = CRANE.z + CRANE.reach; c.vz = 0; }
    if (c.z > CRANE.back) { c.z = CRANE.back; c.vz = 0; }
    c.moving = Math.hypot(c.vx, c.vz);
    const lift = (inp.hand ? 1 : 0) - (inp.run ? 1 : 0);
    const floor = c.load ? c.load.spec.h + 0.1 : 0.9;
    const over = this.city.isWater(c.x + c.sx, c.z + c.sz);
    c.hook = clamp(c.hook + lift * 5 * dt, over ? WATER_Y + (c.load ? c.load.spec.h - 1 : 1) : floor, 24);
    // The load swings: that is the whole job.
    const L = 30 - c.hook;
    for (const [s, sv, o, v] of [['sx', 'svx', ox, c.vx], ['sz', 'svz', oz, c.vz]]) {
      const acc = (v - o) / Math.max(dt, 1e-4);
      c[sv] += (-(9.8 / L) * c[s] - acc * 0.8 - c[sv] * 0.35) * dt;
      c[s] += c[sv] * dt;
    }
    const hx = c.x + c.sx;
    const hz = c.z + c.sz;
    const v = c.load;
    if (v) {
      v.x = hx; v.z = hz; v.y = c.hook - v.spec.h; v.vx = c.vx + c.svx; v.vz = c.vz + c.svz; v.vy = 0;
      v.yaw = damp(v.yaw, Math.PI / 2, 0.6, dt); v.sin = Math.sin(v.yaw); v.cos = Math.cos(v.yaw);
      this.prompt = { key: 'E', text: this.city.isWater(hx, hz) ? 'Let go. You know you want to.' : 'Release' };
      if (inp.use) { v.held = false; v.asleep = false; v.grounded = false; c.load = null; this.fx.sound('clunk'); }
    } else {
      const t = this.vehicles.find((q) => q.alive && !q.spec.bike && dist(q.x, q.z, hx, hz) < 2 && Math.abs(q.y + q.spec.h - c.hook) < 1.1);
      if (t) {
        this.prompt = { key: 'E', text: `Grab ${t.spec.name}` };
        if (inp.use) { c.load = t; t.held = true; t.asleep = false; this.fx.sound('clunk'); }
      }
    }
    p.x = CRANE.x; p.z = CRANE.z; p.y = 27; p.vx = 0; p.vz = 0; p.gait = 0;
  }
}
export { POI, CRANE, S, LaneDriver };
