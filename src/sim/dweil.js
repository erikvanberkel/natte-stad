// Disco De Dweil: what it costs and earns, and how you come by it. places.js does what goes for any place you can own.
import { POI } from '../world/layout.js';
import { ROOM, indoors } from '../world/disco.js';
import { Failed, cast, look, scene } from './scenes.js';

const AGENT = { skin: 0xf0c8a4, coat: 0x5b6b52, pants: 0x2f3338, hair: 0x6b4a2a, hat: null, hatColor: 0x39543f, brolly: 0x1f6f8b, scale: 1.02, voice: 'clerk' };

// The sale: nothing is paid until the agent has finished, and then all at once.
export const BUY = {
  title: 'Sold As Seen', at: 'dweil', who: 'the estate agent', side: true, kind: 'sale', price: 1000, pay: 0,
  * run(g, s) {
    const d = POI.dweil; const p = g.player; if (p.money < this.price) throw new Failed('The agent has counted it twice. It is not enough.');
    const o = cast(s, 'Estate agent', d.x + 1, d.z + 0.1, -Math.PI / 2, AGENT); Object.assign(p, { x: d.x - 0.7, z: d.z + 0.1, yaw: Math.PI / 2, vx: 0, vz: 0, brolly: false });
    const both = (dx = 0) => look(d.x - 3.6, 1.9, d.z + 1.9, d.x + 0.6, 1.3, d.z, dx, 0, 0); const him = look(d.x - 0.9, 1.75, d.z + 1.5, o.x, 1.55, o.z, 0.03, 0, 0); const front = look(d.x - 5, 2.7, d.z + 2.1, d.x + 0.4, 2.2, d.z - 1, 0.08, 0.04, 0);
    yield* scene(s, both(0.08), g.who === 'S' ? [
      ['A', 'You brought a raincoat. Good. The viewing includes the dance floor.'],
      ['S', 'Is it raining in there?'],
      ['A', 'It has character. The character is damp.', him],
      ['S', 'I did want something with a roof.'],
      ['A', 'It has most of a roof. One thousand euros, sold as seen. Please do not look up.', front],
      ['S', 'Here. Count it indoors, if you can find a dry spot.', both(0.04)],
    ] : [
      ['A', 'You have the look of a man who buys things without a survey.'],
      ['B', 'I can hear clapping in there. Slow clapping.'],
      ['A', 'That is the bucket.', him],
      ['B', 'I have had worse nights. What is wrong with the place?'],
      ['A', 'It has character. The character is damp.', front],
      ['B', 'So is mine. A thousand euros, and the bucket stays.', both(0.04)],
    ]);
    p.money -= this.price; g.own.dweil = DWEIL.fresh(); o.idle = 1; g.fx.toast('Disco De Dweil is yours. The till is in the office.', 'long');
  },
};

export const DWEIL = {
  price: BUY.price, rate: [100, 175, 250, 325], holds: 3, // euros a day, for each number of jobs that are done, and how many days the till has room for
  sale: BUY, shut: 'Boarded up. It drips behind the boards', room: ROOM, indoors,
  // What there is to remember about it: jobs done, what is in the till, which station plays, what dancing has paid today, and whether the stage has.
  fresh: () => ({ jobs: 0, till: 0, song: 2, danced: 0, played: false }),
  day(own) { own.danced = 0; own.played = false; },
};
