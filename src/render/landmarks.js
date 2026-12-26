// The landmarks of the city. The functions below are called for everything in the city's lists; they stack their parts in a yard, and once the
// ship, the last of them, is there the whole lot is turned into meshes. (What they get first, a heap for simple boxes, they do not need.)
import * as THREE from 'three';
import { houseboat } from './boats.js';
import { boog, reiger } from './bridges.js';
import { church } from './church.js';
import { Stacks, terminal } from './containers.js';
import { craneRig, quayCrane } from './cranes.js';
import { die, landings } from './dice.js';
import { brein } from './eye.js';
import { Yard, finishes } from './stonework.js';
import { gull } from './gull.js';
import { spriet } from './lookout.js';
import { market } from './market.js';
import { moorings, ship } from './ship.js';
import { muziektent, paraplu } from './square.js';
import { floodlight, stadium } from './stadium.js';
import { isStation, station } from './station.js';
import * as works from './works.js';

let yard = null; let ground = null; const open = () => (yard ??= Object.assign(new Yard(), { stacks: new Stacks() }));
// How far out on the water a place lies, and where at x the quay on the south side of the river begins: at z = 70, more or less.
let wet = { at: (x, z) => 70 - z }; const edge = (x) => { let z = 60; while (z < 75 && wet.at(x, z) > 0) z += 0.05; return z; };

export { craneRig };
export function container(g, c) { open().stacks.add({ ...c, y: c.y + 0.1 }); }
export function fence(g, f) { works.fence(open(), f); }
export function ramp(g, r) { works.ramp(open(), r); }
export function turbines() { works.turbines(open()); }
// The buildings that are left to the houses: all but the station, whose front is a landmark. (Asked for before anything else, so this is where we get to know the city.)
export const houses = (city) => { wet = city.wet; const l = city.landmarks.find((q) => q.kind === 'station'); return { ...city, buildings: city.buildings.filter((b) => !isStation(b, l)) }; };
export const LANDMARK = {
  kerk: (g, l) => church(open(), l),
  markt: (g, l) => market(open(), l),
  station: (g, l) => station(open(), l),
  die: (g, l) => die(open(), l),
  spriet: (g, l) => spriet(open(), l),
  teil: (g, l) => { stadium(open(), l); ground = l; },
  quayCrane: (g, l) => quayCrane(open(), l),
  cableBridge: (g, l) => reiger(open(), l),
  archBridge: (g, l) => boog(open(), l),
  houseboat: (g, l) => houseboat(open(), l),
  gull: (g, l) => gull(open(), l),
  brein: (g, l) => brein(open(), l),
  paraplu: (g, l) => paraplu(open(), l),
  muziektent: (g, l) => muziektent(open(), l),
  portal: (g, l) => works.portal(open(), l),
  floodlight: (g, l) => floodlight(open(), l, ground),
};
// The ship comes last: it lies in a group of its own, which the view lets ride on the water. hand: called for what is ready, so that its shaders can be translated while the rest is built.
export function buildShip(solid, root, rng, hand = () => {}) {
  const y = open(); yard = null; landings(y); const afloat = new Yard(y.prints); const { cargo, ends } = ship(afloat); moorings(y, ends, edge); terminal(y, y.stacks.list); y.then((f) => y.stacks.meshes(f, y.prints));
  afloat.then((f) => cargo.meshes(f, y.prints)); const f = finishes(root, y); const [town, group] = [y.build(f), afloat.build(f)]; for (const o of [town, group]) { root.add(o); hand(o); } return group;
}
