// Everything that stands about in the street, and what happens when a car drives into it.
import * as THREE from 'three';
import { Stock } from './stock.js';
import { Prints } from './prints.js';
import { finishes } from './finish.js';
import { LAMPS, SIGNALS } from './lamps.js';
import { Room, cornerLamps, doorstep, hallLamps, lampKind, shops, squareLamps } from './places.js';
import { FURNITURE } from './furniture.js';
import { GOODS } from './goods.js';
import { dress } from './dressing.js';
import { TRAM, tramway } from './tramway.js';
import { SIGNS, trafficSigns } from './trafficsigns.js';
import { ODDMENTS } from './oddments.js';
import { circleVs } from '../sim/collide.js';
import { CURB } from '../world/layout.js';

const near = []; const PI = Math.PI; const STATE = { r: 0, y: 1, g: 2 }; const PAVEMENT = { lantern: 0.6 }; // a lantern on the pavement hangs so close to awnings and house fronts that they would burn out at full strength
// Where the light of a street lamp comes from, its colour (the brightest part is 1), its strength (1 is a normal lamp) and how much of it goes sideways and up.
// l: one of the lamps below.
export function lampHead(l) {
  const { up, out, color, power, spill } = LAMPS[l.kind].head;
  return { x: l.x + Math.sin(l.yaw) * out, y: l.y + up, z: l.z + Math.cos(l.yaw) * out, color, power: power * (l.dim ?? 1), spill };
}

// Turns what has hit the ground on to one of its sides: tall things on their flattest, so that the arm of a lamp lies along the street.
function settle(o) {
  const { min, max } = o.set.box; const [a, b] = max.x - min.x < max.z - min.z ? ['roll', 'pitch'] : ['pitch', 'roll']; const q = PI / 2;
  o[a] += ((o.tall ? Math.sign(o[a] || 1) * q : Math.round(o[a] / q) * q) - o[a]) * 0.2; o[b] += (Math.round(o[b] / (o.tall ? PI : q)) * (o.tall ? PI : q) - o[b]) * 0.2;
}

export class PropsView {
  constructor(scene, city, q = { detail: 1 }) {
    const prints = new Prints(city.streets.map((s) => s.name)); this.stock = new Stock({ ...LAMPS, ...SIGNALS, ...FURNITURE, ...GOODS, ...TRAM, ...SIGNS, ...ODDMENTS }, prints, q); this.city = city; this.grid = new Map(); this.flying = [];
    const lamp = (l) => { const kind = l.kind ?? lampKind(city, l); return this.add(kind, l.x, l.fixed ? city.footHeight(l.x, l.z) : CURB, l.z, l.yaw, { loose: !l.fixed, tall: true, dim: PAVEMENT[kind] }); }; this.lamps = city.lamps.map(lamp);
    const room = new Room(city.lamps, city.trees, city.props, city.signals); for (const { kind, x, z, yaw } of city.props) if (kind === 'table') room.take(x, z, 2); else if (kind === 'rack') for (const k of [-1.8, 1.8]) room.take(x + Math.cos(yaw) * k, z - Math.sin(yaw) * k, 0.6); // a table has its parasol, and a row of hoops is long
    const trade = shops(city); for (const q of trade) if (q.door !== null) room.take(...doorstep(q, 0.8), 0.7); // nothing stands before the door of a shop
    this.lamps.push(...cornerLamps(city, room).map(lamp)); for (const l of squareLamps(city, room)) this.lamps.push(this.add(l.kind, l.x, CURB, l.z, l.yaw, { tall: true })); this.lamps.push(...hallLamps(city));
    // A few of the traffic lights are so near the kerb that their foot would stick out over it: these move back a hand's breadth.
    const back = (x, z) => { const d = Math.max(0, 0.2 - city.kerb.at(x, z)); if (!d) return [x, z]; const [a, b] = [city.kerb.at(x + 0.6, z) - city.kerb.at(x - 0.6, z), city.kerb.at(x, z + 0.6) - city.kerb.at(x, z - 0.6)]; const l = Math.hypot(a, b) || 1; return [x + (a / l) * d, z + (b / l) * d]; };
    this.signals = city.signals.map((s) => { const [x, z] = back(s.x, s.z); return this.add(s.e.street.kind === 'tram' ? 'gantry' : 'signal', x, CURB, z, s.yaw, { tall: true, light: s }); });
    const put = (...a) => this.add(...a); const fix = (...a) => this.stock.fix(...a); const { wires, decks } = tramway(city, put, fix, this.lamps, room); this.wires = wires; trafficSigns(city, put, fix, room); dress(city, put, fix, room, trade);
    const skins = finishes(prints.texture); this.stock.build(scene, skins); scene.add(wires); for (const g of decks) { const m = new THREE.Mesh(g, skins.solid); m.receiveShadow = true; m.name = 'platform'; m.layers.set(1); scene.add(m); }
  }
  // Puts a thing in the street. loose: a car can knock it over; size: how far it reaches from its middle; reach: how far it stretches to its left and right.
  add(kind, x, y, z, yaw, { loose = true, reach = 0, ...o } = {}) {
    const p = this.stock.put(kind, x, y, z, yaw, { loose, ...o });
    if (loose) for (const k of reach ? [-1, 0, 1] : [0]) { const at = { o: p, x: x + Math.cos(yaw) * k * reach, z: z - Math.sin(yaw) * k * reach }; const c = `${Math.floor(at.x / 8)},${Math.floor(at.z / 8)}`; if (!this.grid.has(c)) this.grid.set(c, []); this.grid.get(c).push(at); } return p;
  }
  update(game, dt, fx) {
    for (const v of game.vehicles) {
      if (v.speed < 0.5 || v.y > 1 || v.sunk || v.spec.bike) continue;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const { o, x, z } of this.grid.get(`${Math.floor(v.x / 8) + i},${Math.floor(v.z / 8) + j}`) ?? []) {
        if (o.hit) continue;
        const dx = x - v.x; const dz = z - v.z; const l = Math.abs(dx * v.cos - dz * v.sin); const f = Math.abs(dx * v.sin + dz * v.cos); const r = 0.2 + (o.size ?? 0);
        if (l > v.hx + r || f > v.hz + r) continue;
        o.hit = true; o.v = [v.vx * 0.75, o.tall ? 1.5 : 3 + v.speed * 0.12, v.vz * 0.75]; const spin = o.tall ? 0.16 : 0.25; o.w = [v.vz * spin, (Math.random() - 0.5) * 5, -v.vx * spin]; o.t = 5; this.wires.userData.drop(o, this.city.footHeight(o.x, o.z));
        for (const q of [o, ...o.parts]) this.stock.state(q, 10); // its lamps go out
        this.flying.push(o); fx.bang({ v, c: { of: o }, power: 2 + v.speed * 0.6, x: o.x, y: o.y + 0.5, z: o.z }); fx.burst('spark', o.x, 0.7, o.z, 0.4);
        const k = o.tall ? 0.94 : 0.985; v.vx *= k; v.vz *= k; if (v === game.player.vehicle) fx.shake(0.12);
      }
    }
    for (const o of this.flying) {
      o.t -= dt; o.v[1] -= 16 * dt; o.x += o.v[0] * dt; o.y += o.v[1] * dt; o.z += o.v[2] * dt; o.pitch += o.w[0] * dt; o.yaw += o.w[1] * dt; o.roll += o.w[2] * dt;
      for (const w of [game.world, game.clutter]) for (const c of w.query(o.x, o.z, 0.5, near)) {
        if (o.y >= c.top || c.kind === 'ramp' || c.of?.hit || c.of?.loose) continue; const h = circleVs(o.x, o.z, 0.35, c); if (!h) continue;
        o.x += h.nx * h.depth; o.z += h.nz * h.depth; const into = o.v[0] * h.nx + o.v[2] * h.nz; if (into < 0) { o.v[0] -= 1.4 * into * h.nx; o.v[2] -= 1.4 * into * h.nz; }
      }
      const low = this.stock.lowest(o); const floor = this.city.footHeight(o.x, o.z); if (o.y + low < floor) { if (o.t < 4.7 && !o.down) { o.down = true; fx.bang({ c: { of: o }, power: o.tall ? 7 : 3.5, x: o.x, y: o.y, z: o.z }); } o.y = floor - low; o.v[1] *= -0.3; o.v[0] *= 0.8; o.v[2] *= 0.8; for (let k = 0; k < 3; k++) o.w[k] *= 0.72; settle(o); }
      this.stock.place(o);
    }
    this.flying = this.flying.filter((o) => o.t > 0);
    for (const o of this.signals) if (!o.hit) this.stock.state(o, STATE[this.city.light(o.light.n, o.light.e, game.time)]);
  }
}
