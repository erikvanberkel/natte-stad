// The landmarks of the city. The functions below are called for everything in the city's lists; they stack their parts in a yard, and once the
// ship, the last of them, is there the whole lot is turned into meshes.
import * as THREE from 'three';
import { houseboat } from './boats.js';
import { boog, reiger } from './bridges.js';
import { church } from './church.js';
import { Stacks } from './containers.js';
import { craneRig, quayCrane } from './cranes.js';
import { die, landings } from './dice.js';
import { brein } from './eye.js';
import { Yard } from './stonework.js';
import { gull } from './gull.js';
import { spriet } from './lookout.js';
import { market } from './market.js';
import { moorings, ship } from './ship.js';
import { muziektent, paraplu } from './square.js';
import { floodlight, stadium } from './stadium.js';
import { isStation, station } from './station.js';
import * as works from './works.js';

let yard = null; let ground = null; const open = () => (yard ??= Object.assign(new Yard(), { stacks: new Stacks() }));

export { craneRig };
export function container(g, c) { open().stacks.add({ ...c, y: c.y + 0.1 }); }
export function fence(g, f) { works.fence(open(), f); }
export function ramp(g, r) { works.ramp(open(), r); }
export function turbines() { works.turbines(open()); }
// The buildings that are left to the houses: all but the station, whose front is a landmark.
export const houses = (city) => { const l = city.landmarks.find((q) => q.kind === 'station'); return { ...city, buildings: city.buildings.filter((b) => !isStation(b, l)) }; };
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
// The ship comes last: it lies in a group of its own, which the view lets ride on the water.
export function buildShip(solid, root) {
  const y = open(); yard = null; landings(y); const afloat = new Yard(); afloat.prints = y.prints; const { cargo, ends } = ship(afloat); moorings(y, ends); y.then((f) => y.stacks.meshes(f, y.prints));
  afloat.then((f) => cargo.meshes(f, y.prints));
  const group = new THREE.Group(); afloat.build(root, y.build(root), group); root.add(group); return group;
}
