// Barend's story: how you meet him, his three chapters, and what they are made of besides the building blocks everybody uses.
import { POI } from '../world/layout.js';
import { dist } from '../core/util.js';
import { Person } from './people.js';
import { DUO } from './duo.js';
import { clear, endShow, room } from './show.js';
import { RINUS, cast, look, scene } from './scenes.js';

// ---- building blocks ----
// People who have come to see him: they stand about near `at` until the job is over, and listen as often as he likes. Asked again, the same ones are called back.
export function audience(s, at, n) {
  const g = s.game; const fans = g.peds.filter((o) => o.fan && !o.gone && o.down <= 0 && dist(o.x, o.z, at.x, at.z) < 45); const y = g.city.footHeight(at.x, at.z); const spots = [];
  for (const r of [6, 7.3, 8.6, 9.9, 11.2, 12.5]) for (let k = 0, m = Math.floor(r * 4); k < m; k++) { const a = ((k + Math.random() * 0.5) / m) * 6.283; const q = { x: at.x + Math.sin(a) * r, z: at.z + Math.cos(a) * r }; if (room(g, q.x, q.z, y) && clear(g, q, at)) spots.push(q); }
  while (fans.length < n && spots.length) {
    const q = spots.splice(Math.floor(Math.random() ** 1.6 * spots.length), 1)[0]; if (g.peds.some((o) => dist(o.x, o.z, q.x, q.z) < 0.9)) continue;
    const o = new Person(q.x, q.z); Object.assign(o, { y: g.city.footHeight(q.x, q.z), keep: true, fan: true, yaw: Math.atan2(at.x - q.x, at.z - q.z) }); g.peds.push(o); s.props.push(o); fans.push(o);
  }
  for (const o of fans) if (!o.show) Object.assign(o, { state: 'idle', idle: 1e9, bored: 0, lost: 0 }); return fans;
}
// He performs at `at`, before people who were brought along. Ends when the show does: { hat: euros, how: 'bow', 'tip' or 'broken', most: how many were watching }.
// silent: now it is the other way round. A line ends it as 'spoke', and leaving without one as 'quiet'.
export function* gig(s, { at, seats = 12, text, silent = false, tick }) {
  const g = s.game; const p = g.player; const fans = audience(s, at, seats); let show = null; let most = 0; let given = false; while (g.show) { tick?.(); yield; }
  while (true) {
    tick?.(); const d = dist(p.x, p.z, at.x, at.z); const here = d < 5 && !p.vehicle; if (here && !given && p.free) { given = true; p.item = 4; } // so nobody has to look for the microphone
    if (!g.show) for (const o of fans) if (o.state === 'walk') Object.assign(o, { state: 'idle', idle: 1e9, bored: 0, lost: 0 });
    if (!show && g.show?.stage === 'act' && dist(g.show.x, g.show.z, at.x, at.z) < 12) show = g.show;
    if (show) most = Math.max(most, show.size); if (show && silent && !show.saying) { const { hat } = show; endShow(g, 'broken'); return { hat, how: 'spoke', most }; }
    if (show?.how) return { hat: show.hat, how: show.how, most }; if (silent && given && !show && d > 9) return { hat: 0, how: 'quiet', most };
    g.objective = p.vehicle && d < 16 ? 'Get out of the vehicle and walk to the marker (F)' : text; g.markers = here || show ? [] : [{ x: at.x, z: at.z, kind: 'goal', r: 2.5 }]; g.waypoint = here || show ? null : { x: at.x, z: at.z }; yield;
  }
}

// ---- how you meet him ----
export const MEETING = {
  title: 'An Anecdote', at: 'snackbar', who: 'who is arguing with Rinus', by: 'S', pay: 0, hint: 'You can be Barend now. Go to him, and back again, whenever you like (T)',
  * run(g, s) {
    const b = POI.snackbar; const r = cast(s, 'Rinus', b.x + 2.2, b.z + 3, Math.PI, RINUS); const o = cast(s, 'Barend', b.x + 1.1, b.z + 1.4, 0.6, { ...DUO.B.look, brolly: null }); const p = g.player; if (p.vehicle) g.leave(); p.yaw = Math.atan2(o.x - p.x, o.z - p.z);
    const all = (dx = 0) => look(b.x + 4.6, 1.9, b.z - 1.6, b.x + 1.2, 1.3, b.z + 1.9, dx, 0, 0); const him = look(o.x - 0.3, 1.75, o.z - 2.3, o.x, 1.6, o.z, 0.03, 0, 0);
    yield* scene(s, all(-0.12), [
      ['R', 'That is nine euros forty, sir. An anecdote is not money.'],
      ['B', 'It is a very good one. It has a horse in it.', look(o.x - 1.5, 1.75, o.z + 2.1, o.x, 1.6, o.z, 0.04, 0, 0)],
      ['R', 'Sjaan, help me. He has had three kroketten and he is still in the first sentence.', all(-0.06)],
    ]);
    o.yaw = Math.atan2(p.x - o.x, p.z - o.z); // now he has seen her
    yield* scene(s, all(), [
      ['S', 'And who are you?'],
      ['B', 'Barend Kwast. Nineteen years in Theater De Goot. Then they replaced me with a screen. It tells jokes. Correct ones.', him],
      ['S', 'Let me guess. Kees.', look(p.x + 2.1, 1.7, p.z + 0.5, p.x, 1.45, p.z, -0.03, 0, 0)],
      ['B', 'That is what it says on the box. I sleep in the box.', him],
      ['S', 'He took my crane.'],
      ['B', 'Then we are family. I will be at your house on Sunday.'],
      ['S', 'No.'],
      ['B', 'Saturday.'],
      ['R', 'He can wash up. He has already apologised to the plates.', all()],
      ['S', 'Put it on my bill, Rinus. I have paid more for worse company.'],
      ['B', 'I never forget a face, Sjaan. I have one of my own at home.'],
    ]);
  },
};

// ---- his three chapters ----
export const TOUR = [
  {
    title: 'Open Mic', at: 'theatre', who: 'the door', by: 'B', pay: 300,
    * run(g, s) {
      const t = POI.theatre;
      yield* scene(s, look(t.x - 5, 1.9, t.z + 5.5, t.x + 0.5, 1.9, t.z - 1.5, 0.15, 0, 0), [
        ['K', 'Welcome to Theater De Goot, Barend. You are not on the list.'],
        ['B', 'I wrote the list.'],
        ['K', 'The list has been improved. My jokes are laughed at by 98.4 percent of the audience.'],
        ['B', 'And the rest?'],
        ['K', 'The rest has been replaced.'],
        ['B', 'Where is my loudspeaker? It has my breath in it.', look(t.x + 1.6, 1.8, t.z + 2.6, t.x, 1.6, t.z, -0.05, 0, 0)],
        ['K', 'It was sold this morning, to a karaoke van. The van is just leaving. That is called timing, Barend.'],
        ['B', 'TIMING WAS MINE! I HAD IT BEFORE YOU WERE PLUGGED IN!'],
      ]);
    },
  },
  {
    title: 'On Tour', at: 'theatre', who: 'the door', by: 'B', pay: 450,
    * run(g, s) {
      const t = POI.theatre;
      yield* scene(s, look(t.x - 5, 1.9, t.z + 5.5, t.x + 0.5, 1.9, t.z - 1.5, 0.15, 0, 0), [
        ['K', 'Barend. You are standing at my door again. The average visitor does that zero times.'],
        ['B', 'I have come for my scenery. There is a forest in that van, and I painted it.'],
        ['K', 'The forest is going to the tip. Nobody has ever laughed at it.'],
        ['B', 'IT WAS A SERIOUS FOREST!', look(t.x + 1.6, 1.8, t.z + 2.6, t.x, 1.6, t.z, -0.05, 0, 0)],
      ]);
    },
  },
  {
    title: 'Opening Night', at: 'theatre', who: 'the door', by: 'B', pay: 650,
    * run(g, s) {
      const t = POI.theatre;
      yield* scene(s, look(t.x - 5, 1.9, t.z + 5.5, t.x + 0.5, 1.9, t.z - 1.5, 0.15, 0, 0), [
        ['K', 'Barend. Tonight I open on the market. You are invited, as a comparison.'],
        ['B', 'I accept. What do I win?'],
        ['K', 'If there is more in your hat than in mine, the theatre is yours. The chance of that is 0.4 percent.'],
        ['B', 'I have been smaller than that.', look(t.x + 1.6, 1.8, t.z + 2.6, t.x, 1.6, t.z, -0.05, 0, 0)],
      ]);
    },
  },
];
