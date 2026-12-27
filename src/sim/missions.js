// The story. Each chapter is a generator that yields once per frame until it is done.
import { Person } from './people.js';
import { LaneDriver, onLane } from './traffic.js';
import { POI, CRANE, MASTS } from '../world/layout.js';
import { dist } from '../core/util.js';
import { TAKES } from './takes.js';

class Failed extends Error {}

const NAMES = { S: 'Sjaan', R: 'Rinus', F: 'Fenna', K: 'Kees', W: 'Van Weelde' };

export class Story {
  // met: whether Barend is known by now; tour: how many of his chapters are done.
  constructor(game, { chapter = 0, met = false, tour = 0 }) {
    this.game = game;
    this.chapter = chapter; this.met = met; this.tour = tour;
    this.run = null; this.active = null; this.line = null; this.failed = null;
    this.spill = 0; this.props = [];
    this.cool = 1;
    this.intro = chapter === 0;
  }
  get endless() { return this.game.found.size >= this.game.city.umbrellas.length; }
  get next() { return this.game.who === 'S' ? CHAPTERS[this.chapter] ?? null : null; }
  bump(power) { if (this.onBump) this.onBump(power); }

  start(ch) {
    const g = this.game;
    this.failed = null;
    this.active = ch;
    this.run = ch.run(g, this);
    g.fx.title(ch.title, ch.side ? 'Odd job' : `Chapter ${CHAPTERS.indexOf(ch) + 1}`);
  }
  abort(reason) {
    if (!this.active) return;
    this.failed = { ch: this.active, reason };
    this.clean();
    this.game.fx.failed(reason);
  }
  clean() {
    const g = this.game;
    for (const q of this.props) { q.keep = false; if (q.role && q.role !== 'ped') q.gone = true; q.locked = false; q.immortal = false; }
    this.props = [];
    this.run = null; this.active = null; this.line = null; this.onBump = null;
    g.cutscene = null; g.timer = null; g.meter = null; g.objective = null; g.waypoint = null; g.markers = [];
    g.targets = []; g.guardsActive = false; g.peace = false; g.passenger = null;
    if (g.player.state === 'crane') g.leaveCrane();
    this.cool = 2;
  }
  complete() {
    const g = this.game;
    const ch = this.active;
    const pay = this.pay ?? ch.pay;
    this.clean();
    g.player.money += pay;
    this.pay = null;
    if (!ch.side) this.chapter = CHAPTERS.indexOf(ch) + 1;
    g.fx.done(ch.title, pay);
    g.fx.save();
  }
  update(dt, inp) {
    const g = this.game;
    this.dt = dt; this.inp = inp;
    if (this.line) {
      this.line.t -= dt;
      if (this.line.t <= 0 || (inp.skip && g.cutscene)) this.line = null;
    }
    if (this.run) {
      try {
        if (this.run.next().done) this.complete();
      } catch (e) {
        if (!(e instanceof Failed)) throw e;
        this.abort(e.message);
      }
      return;
    }
    this.cool -= dt;
    if (this.intro) { this.intro = false; this.start(CHAPTERS[0]); return; }
    // Between chapters: a hook hangs over whoever has work for you.
    const p = g.player;
    g.markers = [];
    const offers = [];
    if (this.next) offers.push([this.next, POI[this.next.at]]);
    if (this.chapter >= 2) offers.push([SNACK_RUN, { x: POI.snackbar.x + 9, z: POI.snackbar.z }]);
    for (const [ch, at] of offers) {
      g.markers.push({ x: at.x, z: at.z, kind: ch.side ? 'job' : 'story' });
      if (p.free && !p.vehicle && this.cool <= 0 && dist(p.x, p.z, at.x, at.z) < 1.9) {
        if (g.heat.level > 0) g.prompt = { key: '!', text: 'Lose the Stadswacht first' };
        else { g.prompt = { key: 'E', text: `${ch.side ? 'Odd job' : 'Start'}: ${ch.title}` }; if (inp.use) { this.start(ch); return; } }
      }
    }
    g.waypoint = this.next ? { x: POI[this.next.at].x, z: POI[this.next.at].z } : null;
    g.objective = this.next ? `See ${this.next.who} at ${POI[this.next.at].name}` : null;
    if (!g.prompt && p.free && !p.vehicle && p.hp < 100 && dist(p.x, p.z, POI.snackbar.x - 4, 207.5) < 4) {
      g.prompt = { key: 'E', text: 'Kroket, €4' };
      if (inp.use && p.money >= 4) { p.money -= 4; p.hp = Math.min(100, p.hp + 50); g.fx.sound('eat'); g.fx.toast('Too hot. Eaten anyway.'); }
    }
  }
}

// ---- building blocks for chapters ----
function* wait(s, secs) { let t = 0; while (t < secs) { t += s.dt; yield; } }
// A line stays up until it has been said and has sunk in; one without a recording for as long as it takes to read.
const lasts = (who, text) => TAKES[who]?.[text] + 0.4 || 1.3 + text.length * 0.052;
const spoken = (who, text) => ({ who: NAMES[who], text, t: lasts(who, text) });
function* speak(s, who, text) {
  const line = spoken(who, text);
  s.line = line;
  while (s.line === line) yield;
}
// Chat while playing: lines run on, the player keeps control.
function chat(s, lines) {
  const it = (function* () { for (const [w, t] of lines) { yield* speak(s, w, t); } })();
  return { tick() { if (!this.done) this.done = it.next().done; } };
}
function* scene(s, cam, lines) {
  const g = s.game;
  g.cutscene = { ...cam, t: 0 };
  yield* wait(s, 0.5);
  for (const [who, text, move] of lines) {
    if (move) g.cutscene = { ...move, t: 0 };
    yield* speak(s, who, text);
  }
  g.cutscene = null; Object.assign(s.inp, { skip: false, enter: false, use: false, jump: false, attack: false }); // the press that ended it does nothing else
}
function* reach(s, at, o = {}) {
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
const look = (x, y, z, tx, ty, tz, dx = 0, dy = 0, dz = 0) => ({ x, y, z, tx, ty, tz, dx, dy, dz });
function cast(s, name, x, z, yaw, lookOver) {
  for (const q of s.game.peds) if (q.name === name) q.gone = true; // whoever played this part before may still stand here
  const o = new Person(x, z);
  o.keep = true; o.yaw = yaw; o.state = 'idle'; o.idle = 1e9; o.name = name; o.immune = 1e9; o.y = 0.12;
  Object.assign(o.look, { brolly: null, scale: 1 }, lookOver);
  s.game.peds.push(o); s.props.push(o);
  return o;
}
const RINUS = { skin: 0xf0c8a4, coat: 0xe9e4d6, pants: 0x3a4148, hair: 0x9a9a9a, hat: 'cap', hatColor: 0xd9553b, scale: 1.05, voice: 'R' };
const FENNA = { skin: 0xf5d8bd, coat: 0x3f7d74, pants: 0x22282e, hair: 0xd9553b, hat: null, hatColor: 0x39543f, voice: 'F' };
const WEELDE = { skin: 0xf0c8a4, coat: 0x1d2430, pants: 0x1d2430, hair: 0xe2d6bd, hat: null, hatColor: 0x39543f, scale: 1.04, voice: 'W' };

export const CHAPTERS = [
  {
    title: 'Last Shift', at: 'home', who: 'yourself', pay: 60,
    * run(g, s) {
      const p = g.player;
      const h = POI.home;
      yield* scene(s, look(h.x + 26, 13, h.z + 24, h.x, 1, h.z - 8, -0.7, -0.35, -0.4), [
        ['K', 'Dear Sjaan. Thank you for twenty-three years on Crane 12.'],
        ['K', 'Your position has been optimised. I am the optimisation. My name is Kees.', look(p.x + 2.6, 1.9, p.z + 3.4, p.x, 1.45, p.z, 0.08, 0, 0)],
        ['S', 'They gave the software a name and me a tote bag.'],
        ['K', 'The tote bag is a loan.'],
        ['R', 'Sjaan? Rinus, from the snack bar. Heard the news. I put chips on for you. Mayonnaise is free today.', look(h.x - 5, 2.6, h.z + 9, h.x + 8, 0.8, h.z + 3)],
      ]);
      const car = g.car.alive ? g.car : g.ownCar();
      car.keep = true;
      yield* reach(s, car, { r: 99, need: car, lost: 'Get in your yellow Tuffer (F)', text: '' });
      g.timer = { label: 'Chips going cold', t: 105, total: 105, why: 'The chips went cold. Rinus is hurt.' };
      const c = chat(s, [
        ['S', 'On my way. If the chips are cold I am having a second bad thing today.'],
        ['R', 'Down the quay, over to the tram road, then south. Mind the cyclists. Legally they are always right.'],
      ]);
      yield* reach(s, POI.snackbar, { r: 6, need: car, text: 'Drive to De Vette Meeuw before the chips go cold', tick: () => c.tick() });
      g.timer = null;
      const b = POI.snackbar;
      const r = cast(s, 'Rinus', b.x + 2, b.z + 3, Math.PI, RINUS);
      if (p.vehicle) g.leave();
      yield* scene(s, look(b.x - 5, 2.1, b.z - 5, r.x, 1.4, r.z, 0.15, 0, 0.05), [
        ['R', 'You drove here like a woman with no job.'],
        ['S', 'I drove here like a woman with chips.'],
        ['R', 'I might have something for you. Transport. Slightly greasy. Nobody asks what is in a drum if it smells bad enough.'],
        ['S', 'Is it legal?'],
        ['R', 'It is lunch, Sjaan. Eat.'],
      ]);
    },
  },
  {
    title: 'Fresh Grease', at: 'snackbar', who: 'Rinus', pay: 180,
    * run(g, s) {
      const b = POI.snackbar;
      const p = g.player;
      cast(s, 'Rinus', b.x + 2, b.z + 3, Math.PI, RINUS);
      const van = g.addVehicle('van', b.x - 8.5, b.z + 1, Math.PI, 0xe8c23a);
      van.keep = true; van.gift = true; van.asleep = true; s.props.push(van);
      yield* scene(s, look(b.x - 4, 2.2, b.z - 6, b.x, 1.3, b.z + 1, 0.12, 0, 0), [
        ['R', 'Three drums of used frying fat. Three customers. Fenna runs her delivery bikes on it.'],
        ['S', 'And the other two?'],
        ['R', 'I did not ask, and I advise the same. The lids are loose, so drive like there is soup on the seat.'],
      ]);
      let fat = 100;
      g.meter = { label: 'Grease on board', v: 1 };
      s.onBump = (power) => {
        if (p.vehicle !== van) return;
        fat = Math.max(0, fat - Math.max(0, power - 4) * 1.25);
        g.meter.v = fat / 100;
        if (power > 6) g.fx.burst('grease', van.x, 1.2, van.z, 1);
      };
      const spilt = () => { if (fat <= 0) throw new Failed('The A-road is now a slide. The drums are empty.'); };
      const o = { need: van, r: 6, broken: 'The van is finished. So is the fat.' };
      const c1 = chat(s, [['S', 'Twenty-three years lifting forty tonnes without a scratch. Now this.'], ['R', 'It is the same job, only it smells.']]);
      yield* reach(s, POI.workshop, { ...o, text: "Deliver a drum to Fenna's workshop, across the river", tick: () => { c1.tick(); spilt(); } });
      g.fx.toast('One drum delivered');
      const c2 = chat(s, [['F', 'Is that the good stuff? My bikes smell like Saturday night. Customers follow them home.']]);
      yield* reach(s, POI.station, { ...o, text: 'Deliver a drum to Natte Stad Centraal', tick: () => { c2.tick(); spilt(); } });
      g.fx.toast('Two drums delivered');
      g.heat.set(0.9, g);
      const c3 = chat(s, [['S', 'Rinus. The Stadswacht is looking at my tyres. My tyres are looking very shiny.'], ['R', 'Leaking without a permit. Shake them off first, then the last one. Old East.']]);
      yield* reach(s, POI.dropEast, { ...o, calm: true, text: 'Deliver the last drum in Old East', tick: () => { c3.tick(); spilt(); } });
      s.pay = 100 + Math.round(fat) * 2;
      g.fx.toast(`Grease saved: ${Math.round(fat)}%`);
    },
  },
  {
    title: 'A Borrowed Bike', at: 'workshop', who: 'Fenna', pay: 260,
    * run(g, s) {
      const w = POI.workshop;
      const p = g.player;
      cast(s, 'Fenna', w.x + 2, w.z - 2.4, 0, FENNA);
      const bike = g.addVehicle('fiets', w.x - 3, w.z + 1, Math.PI / 2, 0x3f7d74);
      bike.keep = true; bike.gift = true; bike.asleep = true; s.props.push(bike);
      yield* scene(s, look(w.x - 4, 2, w.z + 5, w.x + 1, 1.3, w.z - 2, 0.1, 0, 0), [
        ['F', 'You are the crane lady! I built a key that opens any HavenBrein crane. Ten minutes ago a courier stole it.'],
        ['S', 'On what?'],
        ['F', 'My cargo bike.'],
        ['S', 'So he stole the key, and the bike, from a bike thief.'],
        ['F', 'Bike redistributor. Take that one. Hold Shift to pedal harder. And nobody looks twice at a cyclist here, not even the Stadswacht.'],
      ]);
      // The courier leaves along the quay, a little way ahead.
      const { e, s: gone } = g.city.nearestEdge(w.x + 38, w.z + 14);
      const thief = g.addVehicle('bakfiets', 0, 0, 0, 0xd9553b);
      const at = Math.max(4, gone - g.city.cut(e.a, e)); const on = onLane(g.city.lane(e, e.a, e.bike), at);
      thief.x = on.x; thief.z = on.z; thief.yaw = Math.atan2(on.dx, on.dz); thief.sin = on.dx; thief.cos = on.dz;
      thief.keep = true; thief.locked = true; thief.driver = g.makeDriver(thief); Object.assign(thief.driver.look, { voice: 'lad', hair: 0x2a1d14 }); thief.hp = 1e6; s.props.push(thief);
      thief.ai = new LaneDriver(g.city, thief, e, e.a, at + 2);
      thief.ai.cruise = 7.4;
      const c = chat(s, [['S', 'Sir! Your basket is somebody else\'s!'], ['F', 'Just knock him off. Politely.']]);
      let lost = 0;
      let t = 0;
      g.objective = 'Catch the courier and knock him off the cargo bike';
      while (thief.driver) {
        c.tick();
        t += s.dt;
        thief.ai.panic = 1; // red lights are for other people
        thief.ai.cruise = t < 6 ? 5.6 : 7.4;
        const d = dist(p.x, p.z, thief.x, thief.z);
        g.markers = [{ x: thief.x, z: thief.z, kind: 'foe' }]; g.waypoint = { x: thief.x, z: thief.z };
        lost = d > 170 ? lost + s.dt : 0;
        if (lost > 6) throw new Failed('The courier got away, ringing his bell.');
        if (thief.sunk) break;
        if (d < 2.3 && p.vehicle && p.free) { g.unseat(thief, thief.vx * 1.2 + thief.cos * 3, thief.vz * 1.2 - thief.sin * 3); g.fx.bang({ v: thief, power: 9, x: thief.x, y: thief.y + 0.5, z: thief.z }); }
        yield;
      }
      const key = { x: thief.x + 1.2, z: thief.z + 1.2 };
      const c2 = chat(s, [['S', 'Got it. It says "do not lose" on it.'], ['F', 'That was a note to myself.']]);
      yield* reach(s, key, { r: 2.6, text: 'Pick up the crane key' });
      g.fx.sound('collect');
      yield* reach(s, w, { r: 5, calm: true, text: 'Bring the key back to Fenna', tick: () => c2.tick() });
    },
  },
  {
    title: 'Paper Trail', at: 'workshop', who: 'Fenna', pay: 420,
    * run(g, s) {
      const w = POI.workshop;
      const t = POI.tower;
      const p = g.player;
      const f = cast(s, 'Fenna', w.x + 2, w.z - 2.4, 0, FENNA);
      const car = g.addVehicle('sedan', w.x - 4, w.z + 1.5, Math.PI / 2, 0x46324a);
      car.keep = true; car.gift = true; car.asleep = true; s.props.push(car);
      yield* scene(s, look(w.x - 3, 2, w.z + 5, w.x + 1, 1.3, w.z - 2, 0.1, 0, 0), [
        ['F', 'The key works, but it wants a password. The password is on paper. In the director\'s office.'],
        ['S', 'The man who automated the harbour writes his password on paper?'],
        ['F', 'Maximiliaan van Weelde does not trust computers. He told a magazine.'],
        ['S', 'Get in. I will wait outside with the engine running, like in films nobody finishes.'],
      ]);
      f.gone = true;
      g.passenger = 'Fenna'; g.beside = f;
      yield* reach(s, t, { r: 7, need: car, text: 'Drive Fenna to the HavenBrein tower' });
      g.passenger = null;
      const run = cast(s, 'Fenna', t.x + 1, t.z + 1, 0, FENNA);
      run.immune = 1e9;
      yield* scene(s, look(t.x - 15, 2.4, t.z - 9, t.x, 9, t.z + 9, 0.2, 0.25, 0), [
        ['F', 'Two minutes. If I am not back, sell my bikes.'],
        ['S', 'They are not your bikes.'],
        ['K', 'Good evening. An unregistered cyclist is in the lift.', look(t.x - 9, 5, t.z - 12, t.x, 30, t.z + 21, 0, 0.6, 0)],
        ['F', 'Drive! Drive! It was on a sticky note!', look(t.x - 6, 1.8, t.z - 6, t.x + 1, 1.3, t.z + 1)],
      ]);
      run.gone = true;
      g.passenger = 'Fenna'; g.beside = run;
      g.heat.set(3, g);
      const c = chat(s, [
        ['F', 'The password is "password". With a capital. He underlined the capital.'],
        ['S', 'Twenty-three years I gave these people.'],
        ['K', 'Sjaan. Your turning radius is suboptimal.'],
        ['S', 'Is he in the RADIO?'],
      ]);
      yield* reach(s, w, { r: 7, calm: true, need: car, text: 'Bring Fenna home', tick: () => c.tick() });
    },
  },
  {
    title: 'Early New Year', at: 'workshop', who: 'Fenna', pay: 650,
    * run(g, s) {
      const w = POI.workshop;
      const p = g.player;
      cast(s, 'Fenna', w.x + 2, w.z - 2.4, 0, FENNA);
      yield* scene(s, look(w.x - 4, 2, w.z + 5, w.x + 1, 1.3, w.z - 2, 0.1, 0, 0), [
        ['F', 'Before you touch a crane, Kees has to go blind. Four sensor masts. And you need something to reach them.'],
        ['S', 'A ladder?'],
        ['F', 'Confiscated fireworks. There is a van full in the depot across the river. Four guards, one gate.'],
        ['S', 'It is not even New Year.'],
        ['F', 'It is somewhere.'],
      ]);
      const d = POI.depot;
      const van = g.addVehicle('van', d.x, d.z + 2, Math.PI, 0x7a1f22);
      van.keep = true; van.gift = true; van.asleep = true; s.props.push(van);
      for (const [x, z] of [[-12, -18], [12, -20], [-10, 2], [14, 4]]) {
        const o = new Person(d.x + x, d.z + z, 'guard');
        o.post = { x: d.x + x, z: d.z + z }; o.keep = true;
        g.peds.push(o); s.props.push(o);
      }
      g.guardsActive = true;
      const c = chat(s, [['F', 'An open umbrella helps. Nobody here looks under umbrellas. It would be rude.']]);
      yield* reach(s, van, { r: 99, need: van, lost: 'Steal the van from the fireworks depot', text: '', tick: () => c.tick() });
      g.heat.set(1.8, g);
      p.ammo.pijl += 12; p.ammo.knaller += 8; p.item = 3;
      g.fx.toast('Drainpipe rockets ×12 · Bangers ×8');
      g.guardsActive = false;
      const c2 = chat(s, [['S', 'There is a drainpipe in here with a trigger on it.'], ['F', 'Hold the right mouse button to aim, left to celebrate. Four masts, they are on your map.']]);
      g.targets = MASTS.map(([x, z], k) => ({ id: k, x, z, h: 9, hp: 1 }));
      let left = 4;
      while (left > 0) {
        c2.tick();
        const now = g.targets.filter((m) => m.hp > 0);
        if (now.length < left) {
          left = now.length;
          g.fx.toast(left ? `${left} mast${left > 1 ? 's' : ''} to go` : 'Kees is blind');
          if (left === 3 && c2.done) s.line = spoken('K', 'I appear to have something in my eye.');
          if (left === 1) s.line = spoken('K', 'Sjaan. This is not in your job description. You do not have a job description.');
        }
        g.objective = 'Take out the four HavenBrein sensor masts';
        g.markers = now.map((m) => ({ x: m.x, z: m.z, kind: 'foe', high: m.h }));
        const n = now.sort((a, b) => dist(a.x, a.z, p.x, p.z) - dist(b.x, b.z, p.x, p.z))[0];
        g.waypoint = n ? { x: n.x, z: n.z } : null;
        if (now.length && !g.has(3) && !g.has(2) && !p.vehicle) { p.ammo.pijl += 4; g.fx.toast('Found four more rockets in your raincoat'); }
        yield;
      }
      yield* reach(s, POI.home, { r: 9, calm: true, text: 'Lie low at the houseboat' });
    },
  },
  {
    title: 'Crane 12', at: 'home', who: 'yourself', pay: 2500,
    * run(g, s) {
      const p = g.player;
      const h = POI.home;
      yield* scene(s, look(h.x + 6, 2.4, h.z + 7, h.x, 1.3, h.z, -0.1, 0, 0), [
        ['F', 'Van Weelde is at the terminal tonight, showing Kees to investors. The server is in the boot of his limousine.'],
        ['S', 'Why is it in the boot?'],
        ['F', 'He does not trust the cloud either.'],
        ['S', 'Then I would like to do one more shift.'],
      ]);
      const limo = g.addVehicle('limo', CRANE.x, CRANE.z + 3, Math.PI / 2, 0x14171b);
      limo.keep = true; limo.locked = true; limo.immortal = true; limo.asleep = true; s.props.push(limo);
      const boss = cast(s, 'Van Weelde', CRANE.x - 6, CRANE.z + 17, 0, WEELDE);
      g.guardsActive = true;
      for (const [x, z] of [[-290, 262], [-280, 180], [-256, 112], [-285, 112]]) {
        const o = new Person(x, z, 'guard');
        o.post = { x, z }; o.keep = true;
        g.peds.push(o); s.props.push(o);
      }
      const c = chat(s, [['F', 'The gate is on the south side. The ladder is at the foot of Crane 12.'], ['S', 'I know where my crane is, Fenna.']]);
      yield* reach(s, POI.crane, { r: 2.6, onFoot: true, text: 'Get to the foot of Crane 12 in the terminal', tick: () => c.tick() });
      g.guardsActive = false; g.peace = true; g.heat.clear();
      g.enterCrane();
      yield* scene(s, look(CRANE.x + 24, 14, CRANE.z + 30, CRANE.x, 8, CRANE.z, -0.6, 0.5, -0.3), [
        ['K', 'Unauthorised human in cabin 12. Please state your purpose.'],
        ['S', 'Maintenance.'],
        ['W', 'Is that... is that the TOTE BAG woman?', look(boss.x + 2.4, 1.8, boss.z + 3.2, boss.x, 1.5, boss.z)],
      ]);
      g.fx.toast('W/S trolley · A/D sideways · Space up · Shift down · E grab', 'long');
      const c2 = chat(s, [['S', 'Lower the hook onto the roof. Let the swing die. Never rush a load.'], ['K', 'I calculate a zero percent chance that you will... oh.']]);
      while (!limo.sunk) {
        c2.tick();
        const held = g.crane.load === limo;
        g.objective = held ? 'Swing it out over the river and let go' : 'Pick up the limousine with the crane';
        g.markers = held ? [{ x: CRANE.x, z: 48, kind: 'goal', r: 8 }] : [{ x: limo.x, z: limo.z, kind: 'goal', r: 3 }];
        if (!held && !limo.sunk && limo.grounded && g.city.isWater(limo.x, limo.z)) limo.sunk = 0.01;
        yield;
      }
      yield* scene(s, look(CRANE.x + 20, 6, 66, limo.x, 0, limo.z, -0.4, 0.2, 0), [
        ['K', 'Sjaan. I am experiencing... Maas.'],
        ['W', 'My car! My company! My sandwiches were in there!', look(boss.x + 2.4, 1.8, boss.z + 3.2, boss.x, 1.5, boss.z)],
        ['S', 'Load delivered. Shift over.', look(CRANE.x + 24, 14, CRANE.z + 30, CRANE.x, 12, CRANE.z)],
      ]);
      g.leaveCrane();
      const car = g.addVehicle('sport', POI.crane.x + 9, POI.crane.z + 8, 0, 0xf2b632);
      car.keep = true; car.gift = true; car.asleep = true; s.props.push(car);
      g.peace = false;
      g.heat.set(4, g);
      const c3 = chat(s, [['F', 'Every siren in the city is heading your way. I left you something fast.'], ['S', 'Is it stolen?'], ['F', 'It is yellow. I thought of you.']]);
      yield* reach(s, POI.home, { r: 9, calm: true, text: 'Get home. Preferably dry.', tick: () => c3.tick() });
      if (p.vehicle) g.leave();
      yield* scene(s, look(h.x + 7, 2.2, h.z + 6, h.x, 1.3, h.z - 2, -0.1, 0.05, 0), [
        ['R', 'The terminal called. They need someone who can work the cranes by hand. Funny, that.'],
        ['S', 'Tell them my rates have been optimised.'],
        ['F', 'So what now?'],
        ['S', 'Chips.', look(h.x + 30, 16, h.z + 26, h.x, 1, h.z - 8, -0.5, 0.5, 0.2)],
      ]);
      g.fx.credits();
    },
  },
];

export const SNACK_RUN = {
  title: 'Hot Snacks', side: true, pay: 0,
  * run(g, s) {
    const p = g.player;
    const near = g.city.walks.flatMap((w) => w.cross.map((c) => w.path.at(c.s))).filter((c) => { const d = dist(c.x, c.z, p.x, p.z); return d > 110 && d < 330 && c.z > 90; });
    let pay = 0;
    s.line = spoken('R', 'Four orders, all hungry, all rude. Go!');
    g.timer = { label: 'Snacks going cold', t: 75, total: 75, why: `Cold kroket. The customer has written a review.` };
    for (let k = 0; k < 4; k++) {
      const c = near[Math.floor(Math.random() * near.length)];
      yield* reach(s, c, { r: 4.5, speed: 9, text: `Deliver order ${k + 1} of 4` });
      pay += 40 + Math.round(g.timer.t * 0.4);
      g.timer.t = Math.min(90, g.timer.t + 34);
      g.fx.sound('coin');
    }
    s.pay = pay;
  },
};
