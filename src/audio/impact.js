// What a collision sounds like: which recordings of samples.js, how loud and how fast. Plain numbers, no Web Audio.
import { clamp, smooth } from '../core/util.js';

// What everything in town is made of. Whatever is not in here is stone, or steel when it is a bare post.
export const MADE = {
  stone: ['building', 'edge', 'slab', 'trough', 'tub', 'column', 'dig'],
  wood: ['tree', 'stall', 'ramp', 'dolphin', 'bench', 'table', 'chair', 'pallets', 'stack', 'chalk', 'barrier', 'shed', 'lean', 'cheese', 'fish', 'flowers', 'fruit', 'bread', 'dinghy', 'cover'],
  mesh: ['fence', 'scaffold'],
  hollow: ['container', 'boat', 'bin', 'cabinet', 'bank', 'drums', 'buoy'],
  steel: ['rail', 'leg', 'mast', 'lantern', 'harbour', 'double', 'gantry', 'signal', 'pylon', 'flag', 'shelter', 'pole', 'high', 'town', 'steel', 'iron', 'hoops', 'mooring', 'post', 'hydrant', 'meter', 'panel'],
  plastic: ['cone', 'pillar', 'crates', 'parasol'],
};
const STUFF = new Map(Object.entries(MADE).flatMap(([stuff, kinds]) => kinds.map((k) => [k, stuff]))); const GLAZED = new Set(['shelter', 'panel']);
const kindOf = (c) => c.of?.kind ?? c.kind;
export const stuffOf = (c) => c.stuff ?? STUFF.get(kindOf(c)) ?? (c.r !== undefined ? 'steel' : 'stone');

// The heavier, the deeper.
const deep = (mass) => clamp((1300 / mass) ** 0.13, 0.78, 1.12);

// v: what drives into it, or null when something comes down by itself. Then what is hit, one of these: o: a vehicle or a tram, c: something that stands there, who: a person.
// power: how fast they meet, in m/s. Gives a list of [recording, strength, speed]. The parts of a crash take over from each other: first a tap, then sheet metal that gives, then all of it. Were they all to sound at once, their first blows would pile up into one distorted bang.
export function impact({ v = null, o = null, c = null, who = null, power: p }) {
  const list = []; const add = (name, vol, rate = 1) => { if (vol > 0.02) list.push([name, Math.min(1.3, vol), rate]); }; const hard = clamp(p / 13, 0.05, 1) ** 1.25;
  const bike = v?.spec.bike || o?.spec?.bike; const cars = [v, o].filter((q) => q && !q.tram && !q.spec.bike); const loose = !!c?.of?.loose; const soft = !!who || !!bike || loose; const wreck = soft || !cars.length ? 0 : smooth(6, 14, p);
  // Bodywork. Two cars crumple together; for a person, a bicycle or a thing that falls over, it hardly gives.
  if (cars.length) {
    const rate = deep(cars.reduce((s, q) => s + q.mass, 0) / cars.length); const both = cars.length > 1 ? 1.1 : 1;
    add('tap', clamp(p / 8, 0.12, 0.7) * (soft ? 0.8 : 1 - wreck), rate); add('dent', clamp(p / 11, 0, 1) * smooth(1.5, 5, p) * (soft ? 0.35 : 1 - 0.9 * wreck) * both, rate);
    if (!soft) { add('crash', smooth(4.5, 13, p) * clamp(p / 14, 0, 1.05) * both, rate); add('glass', smooth(9, 17, p)); add('bits', smooth(8, 16, p) * 0.9); if (cars.some((q) => q.spec.h > 2.2)) add('hollow', smooth(3, 14, p) * 0.3, 1.35); } // the empty box of a van
  }
  if (bike) add('bike', clamp(p / 8, 0.15, 1.1));
  if (who) { if (v) add('bonnet', clamp(p / 9, 0.3, 1.2) * (bike ? 0.5 : 1), v.tram ? 0.9 : 1); if (cars.length) add('glass', smooth(12, 18, p) * 0.6); return list; }
  if (o?.tram) add('hollow', hard * (1 - 0.5 * wreck), 0.92);
  if (c) {
    const stuff = stuffOf(c); const small = loose && !c.of.tall; const often = { hollow: 1.7, steel: 1.35 }[stuff]; add(stuff, hard * (bike ? 0.45 : loose ? 0.75 : 1 - 0.6 * wreck) * (small ? 0.8 : 1), small ? often ?? 1.1 : 1);
    if (kindOf(c) === 'tree' && stuff === 'wood') add('hedge', smooth(2, 9, p) * 0.8); if (GLAZED.has(kindOf(c))) add('glass', smooth(1.5, 6, p) * 0.8);
  }
  return list;
}
