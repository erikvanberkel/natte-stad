// The two people you can be: who they are, where they turn up, and going from one to the other.
import { CRANE, POI } from '../world/layout.js';
import { dist } from '../core/util.js';
import { TAKES } from './takes.js';

const FAR = 60; // metres: the other one is always somewhere else in town

export const DUO = {
  S: {
    name: 'Sjaan', look: { coat: 0xf2b632, pants: 0x22303c, skin: 0xe8bd98, hair: 0x8f9296, hat: 'hood', brolly: 0xe5532d },
    places: [
      { x: POI.home.x + 3, z: POI.home.z + 1, yaw: 0, line: 'A whole river next to the bed, and it still comes in through the roof.' },
      { x: POI.crane.x, z: POI.crane.z + 2, yaw: Math.atan2(CRANE.x - POI.crane.x, CRANE.z - POI.crane.z), line: 'I was not looking at it. I was standing near it with my eyes open.' },
      { x: POI.snackbar.x - 6, z: POI.snackbar.z - 1, yaw: Math.PI, line: 'This is not dinner. Dinner has a fork.' },
    ],
  },
  B: {
    name: 'Barend', look: { coat: 0x4b2a48, pants: 0x3f243d, skin: 0xf0c8a4, hair: 0xb0562c, hat: null, brolly: 0xc4962c, scale: 1, voice: 'B' },
    places: [
      { x: POI.theatre.x, z: POI.theatre.z + 1, yaw: 0, line: 'I was not shouting at the door. The door started it.' },
      { x: POI.market.x, z: POI.market.z, yaw: 0, line: 'I asked which of the fish was in charge. Nobody wanted to say.' },
      { x: POI.station.x + 8, z: POI.station.z + 2, yaw: 0, line: 'Everybody here is leaving. I try not to take it personally.' },
    ],
  },
};
const other = (who) => (who === 'S' ? 'B' : 'S');

// Why you cannot go to the other one now, or null if you can.
export function whyNot(game) {
  const { player: p, story } = game;
  if (!story.met) return 'There is nobody else to be yet';
  if (p.out) return 'Not from down here';
  if (story.active || game.cutscene || p.state === 'crane') return 'Finish the job first';
  if (p.state === 'lift') return 'Wait for the lift';
  if (game.heat.level > 0) return 'Lose the Stadswacht first';
  if (p.vehicle || p.entering) return 'Get out first';
  if (p.swim) return 'Get out of the water first';
  return p.airborne || p.down > 0 ? 'Land first' : null;
}
export function become(game, who) {
  const p = game.player; game.who = who; p.look = DUO[who].look; Object.assign(p, { item: 0, brolly: false, aiming: false, act: 0 });
}
// A line in the picture, for as long as it takes to say it, or to read it if nobody has recorded it yet.
export const saying = (who, text) => ({ who: DUO[who].name, text, t: TAKES[who]?.[text] + 0.4 || 1.3 + text.length * 0.052 });
// To the other one, who turns out to be busy with something.
export function swap(game) {
  const p = game.player; const who = other(game.who); const { places } = DUO[who]; const free = places.filter((q) => dist(q.x, q.z, p.x, p.z) >= FAR); const at = free[Math.floor(Math.random() * free.length)];
  become(game, who); game.teleport(at.x, at.z, at.yaw); p.y = game.city.footHeight(at.x, at.z);
  game.story.line = saying(who, at.line);
}
