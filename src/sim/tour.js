// Barend's story: how you meet him, his three chapters, and what they are made of besides the building blocks everybody uses.
import { POI } from '../world/layout.js';
import { dist } from '../core/util.js';
import { Person } from './people.js';
import { DUO } from './duo.js';
import { clear, endShow, open, room } from './show.js';
import { LaneDriver, onLane } from './traffic.js';
import { Failed, RINUS, cast, chat, look, reach, scene, speak, spoken, wait } from './scenes.js';

const CLOSING = 240; // seconds he has for three shows
const LOADED = { x: 21, z: -190.9, yaw: 1.516 }; // where the van with the scenery stands: on the pavement, sixty metres from the door
const BROKEN = 'The van is finished. So is the forest.';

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
// Somebody who came to see him goes their own way again.
export function home(o) { o.fan = false; o.keep = false; o.idle = 1 + Math.random() * 6; }
// He performs at `at`, before people who were brought along. Ends when the show does: { hat: euros, how: 'bow', 'tip' or 'broken', most: how many were watching }. text: what there is to do, or a function of the show and the most so far.
// silent: now it is the other way round. They are all there, a line ends it as 'spoke', and leaving without one as 'quiet'.
// toward: the way the stage faces, if it matters.
export function* gig(s, { at, toward = null, seats = 12, text, silent = false, tick }) {
  const g = s.game; s.toward = toward; const p = g.player; const fans = audience(s, at, seats); let show = null; let most = 0; let given = false;
  while (true) {
    tick?.(); const d = dist(p.x, p.z, at.x, at.z); const here = d < 5 && !p.vehicle; for (const o of fans) if (o.state === 'walk') Object.assign(o, { state: 'idle', idle: 1e9, bored: 0, lost: 0 });
    if (!show && g.show?.stage === 'clap' && g.show.t < 7) endShow(g, 'broken'); // they have clapped enough for the last one
    if (here && !given && p.free && !g.show) { given = true; p.item = 4; if (silent) open(g); } // so nobody has to look for the microphone
    if (!show && g.show?.stage === 'act' && dist(g.show.x, g.show.z, at.x, at.z) < 12) show = g.show;
    if (show) { most = Math.max(most, show.size); if (silent) { show.t = 0; if (show.saying) { endShow(g, 'broken'); return { hat: 0, how: 'spoke', most }; } } }
    if (show?.how) return { hat: show.hat, how: silent && show.how === 'bow' ? 'quiet' : show.how, most }; if (silent && given && !show && d > 9) return { hat: 0, how: 'quiet', most };
    g.objective = p.vehicle && d < 16 ? 'Get out of the vehicle and walk to the marker (F)' : typeof text === 'function' ? text(show, most) : text; g.markers = here || show ? [] : [{ x: at.x, z: at.z, kind: 'goal', r: 2.5 }]; g.waypoint = here || show ? null : { x: at.x, z: at.z }; yield;
  }
}
// The same again and again, until he bows with enough. enough: a function of the euros in the hat and the most who were watching; short: what is said when it was not.
export function* until(s, { text, enough, short, ...o }) {
  while (true) {
    const r = yield* gig(s, { ...o, text: (show, most) => (show && enough(show.hat, most) ? 'That will do. Walk away, or put the microphone away' : text) });
    if (r.how === 'bow') { if (enough(r.hat, r.most)) return; s.game.fx.toast(short); }
  }
}
// A vehicle that is part of the job, in place of whatever stood there.
function bring(s, type, at, color, more) {
  const g = s.game; for (const v of g.vehicles) if (!v.keep && v !== g.player.vehicle && dist(v.x, v.z, at.x, at.z) < 6) v.gone = true;
  const v = g.addVehicle(type, at.x, at.z, at.yaw, color); Object.assign(v, { keep: true, y: g.city.groundHeight(at.x, at.z) }, more); s.props.push(v); return v;
}
const taken = (g, at) => g.vehicles.some((v) => v.keep && dist(v.x, v.z, at.x, at.z) < 6);
// Kees on his stand, beside whoever performs at `at` and just as solid.
export function stand(g, at) { const x = at.x + 2.5; const z = at.z - 0.3; const y = g.city.footHeight(x, z); return { x, y, z, yaw: 0, r: 0.45, top: y + 2.1, kind: 'mast' }; }

// A picture of somebody's face, from wherever nobody stands in between. tall: how high the face is.
export function face(g, o, tall = 1.6, away = 2.3) {
  let best = null; let least = 99;
  for (const far of [away, away * 0.7]) for (const turn of [0.4, -0.4, 0, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, 3.1]) {
    const a = o.yaw + turn; const ux = Math.sin(a); const uz = Math.cos(a); const x = o.x + ux * far; const z = o.z + uz * far; let n = Math.abs(turn) * 0.3 + (far < away ? 0.3 : 0) + (clear(g, { x, z }, { x: o.x + ux, z: o.z + uz }) ? 0 : 9);
    for (const q of [...g.peds, g.player]) { if (q === o || q.gone) continue; const b = q.show && q.there ? q.seat : q; const f = (x - b.x) * ux + (z - b.z) * uz; if (f > 0 && f < far - 0.4 && Math.abs((b.x - o.x) * uz - (b.z - o.z) * ux) < 0.4 + f * 0.35) n++; } // where they will be in a moment
    if (n < least) { least = n; best = look(x, o.y + tall + 0.15, z, o.x, o.y + tall, o.z, 0.03, 0, 0); }
  }
  return best;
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
const T = POI.theatre; const M = POI.market;
const DOOR = look(T.x - 5, 1.9, T.z + 5.5, T.x + 0.5, 1.9, T.z - 1.5, 0.15, 0, 0); const FACE = look(T.x + 1.5, 1.75, T.z - 0.8, T.x, 1.6, T.z + 0.4, -0.04, 0, 0);
// He stands before the door, and looks at it.
const knock = (g) => Object.assign(g.player, { x: T.x, z: T.z + 0.4, yaw: Math.PI, vx: 0, vz: 0 });
export const TOUR = [
  {
    title: 'Open Mic', at: 'theatre', who: 'the door', by: 'B', pay: 300,
    * run(g, s) {
      const p = knock(g); audience(s, M, 14);
      // The van stands before the door and leaves past it. A little way back there is a car to go after it.
      const { e, s: door } = g.city.nearestEdge(T.x, T.z + 8); let at = door - g.city.cut(e.a, e) + 16; const on = () => { const q = onLane(g.city.lane(e, e.a, e.lane), at); return { x: q.x, z: q.z, yaw: Math.atan2(q.dx, q.dz) }; }; while (taken(g, on())) at += 7;
      const van = bring(s, 'van', on(), 0xd2498c, { locked: true, hp: 1e6 }); van.driver = g.makeDriver(van); van.brake = 1; const spare = { x: T.x + 14.5, z: T.z + 0.9, yaw: Math.PI / 2 }; if (!taken(g, spare)) bring(s, 'hatch', spare, 0x7a4a86, { gift: true, asleep: true });
      yield* scene(s, DOOR, [
        ['K', 'Welcome to Theater De Goot, Barend. You are not on the list.'],
        ['B', 'I wrote the list.'],
        ['K', 'The list has been improved. My jokes are laughed at by 98.4 percent of the audience.'],
        ['B', 'And the rest?'],
        ['K', 'The rest has been replaced.'],
        ['B', 'Where is my loudspeaker? It has my breath in it.', FACE],
        ['K', 'It was sold this morning, to a karaoke van. The van is just leaving. That is called timing, Barend.', look(T.x + 1, 2.2, T.z + 0.6, van.x, 1.1, van.z, 0.05, 0, 0)],
        ['B', 'TIMING WAS MINE! I HAD IT BEFORE YOU WERE PLUGGED IN!', FACE],
      ]);
      const ai = van.ai = new LaneDriver(g.city, van, e, e.a, at + 2);
      // A quiet stretch: no lights, no bend and no bridge just ahead.
      const quiet = () => { if (ai.atLight || ai.blocked || van.speed < 3 || Math.abs(van.z) < 95 || g.city.nodes.some((n) => dist(n.x, n.z, van.x, van.z) < n.r + 12)) return false; const P = ai.pts; for (let k = ai.i; k < P.length && P[k].s - P[ai.i].s < 34; k++) if (P[k].stop || P[k].max < 9) return false; return true; };
      const c = chat(s, [
        ['B', 'There goes my voice. At thirty kilometres an hour, without me in it.'],
        ['S', 'Barend, why are you whispering?'],
        ['B', 'I am following a van, Sjaan. Unseen. LIKE A GHOST IN A HURRY!'],
        ['S', 'A karaoke van? It will stop as soon as somebody wants a chorus.'],
        ['B', 'Somebody always wants a chorus. That is what is wrong with people.'],
      ]);
      let t = 0; let far = 0; let stop = false;
      while (van.ai) {
        c.tick(); t += s.dt; far = dist(p.x, p.z, van.x, van.z) > 150 ? far + s.dt : 0; if (far > 6) throw new Failed('The van is gone. Somewhere a man is singing into your breath.'); if (van.sunk || !van.alive) throw new Failed('The loudspeaker went down with the van.');
        stop ||= (t > 38 && quiet()) || t > 90; ai.cruise = stop ? 0 : t < 8 ? 6 : 9.5; if (stop) { ai.panic = 0; if (van.speed < 0.3) Object.assign(van, { ai: null, throttle: 0, brake: 1 }); }
        g.objective = 'Follow the karaoke van'; g.markers = [{ x: van.x, z: van.z, kind: 'foe' }]; g.waypoint = { x: van.x, z: van.z }; yield;
      }
      const c2 = chat(s, [['B', 'It has stopped. They have reached the chorus. Quietly now.']]); const tail = van.hz + 0.8;
      yield* reach(s, { x: van.x - van.sin * tail, z: van.z - van.cos * tail }, { r: 2.4, onFoot: true, text: 'Walk up to the karaoke van and take the loudspeaker', tick: () => c2.tick() });
      s.loud = true; g.fx.sound('collect'); g.fx.toast('The loudspeaker is yours again'); Object.assign(van, { ai, brake: 0 }); ai.cruise = 11;
      const c3 = chat(s, [['B', 'There you are. You smell of other people.'], ['S', 'And now?'], ['B', 'Now I need ten people, and somewhere to put them.'], ['S', 'Try the market. Nobody there is in a hurry.']]);
      yield* reach(s, M, { r: 12, text: 'Take the loudspeaker to the market', tick: () => c3.tick() });
      g.fx.toast('Left mouse button: the next line. When they go quiet, stop.', 'long');
      yield* until(s, { at: M, toward: 0, seats: 14, text: 'Perform until ten people are watching', enough: (hat, most) => most >= 10, short: 'Ten people, and not one fewer. Again!', tick: () => c3.tick() });
      g.objective = null; yield* wait(s, 1.6);
      const him = () => face(g, p); yield* scene(s, him, [
        ['K', 'Ten people, Barend. That is almost none of the city.', him],
        ['B', 'Yes. But they came on FOOT!', him],
        ['S', 'They were on their way to buy fish.', him],
        ['B', 'And not one of them has fish, Sjaan. NOT ONE.', him],
      ]);
    },
  },
  {
    title: 'On Tour', at: 'theatre', who: 'the door', by: 'B', pay: 450,
    * run(g, s) {
      knock(g); audience(s, POI.station, 9); const at = { ...LOADED }; while (taken(g, at)) at.x -= 7; const van = bring(s, 'van', at, 0x2f6b45, { gift: true, asleep: true });
      yield* scene(s, DOOR, [
        ['K', 'Barend. You are standing at my door again. The average visitor does that zero times.'],
        ['B', 'I have come for my scenery. There is a forest in that van, and I painted it.'],
        ['K', 'The forest is going to the tip. Nobody has ever laughed at it.'],
        ['B', 'IT WAS A SERIOUS FOREST!', FACE],
      ]);
      yield* reach(s, van, { r: 99, need: van, lost: 'Steal the van with the forest, further down the street', text: '', broken: BROKEN });
      const clock = g.timer = { label: 'Closing time', t: CLOSING, total: CLOSING, why: 'Closing time. The city has gone to bed, and the forest with it.' };
      const stages = [
        [POI.station, 20, 'Natte Stad Centraal', [['K', 'Barend. You are sitting in my forest.'], ['B', 'It is an evening forest, Kees. It has to go out in the evening.']]],
        [POI.hospital, 30, 'the Sint-Druppel hospital', [['S', 'Barend, there was a forest at the station. It was on the radio.'], ['B', 'Did they say who painted it?'], ['S', 'They said it was a hazard.']]],
        [POI.dropEast, 40, 'Old East', [['K', 'The hospital reports nine people laughing without a prescription.'], ['B', 'THEN WRITE ONE!']]],
      ];
      for (const [k, [at, want, name, lines]] of stages.entries()) {
        if (k) { for (const o of s.props) if (o.fan) home(o); audience(s, at, 9); } const last = k === 2; let told = false; const c = chat(s, lines);
        yield* reach(s, at, { r: 14, need: van, text: `Drive the forest to ${name}`, broken: BROKEN, tick: () => c.tick() });
        yield* until(s, { at, toward: k ? null : Math.PI, seats: 9, text: `Perform until there is €${want} in the hat`, enough: (hat) => hat >= want, short: 'Not enough for a forest. Again!', tick: () => {
          clock.t -= s.dt; if (clock.t <= 0) throw new Failed(clock.why);
          if (last && !told && g.show?.stage === 'act' && g.show.line > 1 && !s.line) { told = true; g.heat.set(2, g); s.line = spoken('K', 'Somebody has complained about the noise, Barend. It was me. I complained in eleven languages.'); }
        } });
        g.fx.toast(last ? 'That was the last show' : `Show ${k + 1} of 3 done`);
      }
      g.timer = null; const c = chat(s, [['S', 'Barend, I can hear sirens.'], ['B', 'That is applause, Sjaan. On wheels.']]);
      while (g.heat.level > 0) { c.tick(); g.objective = "Get out of the Stadswacht's sight"; g.markers = []; g.waypoint = null; yield; }
      g.objective = null; yield* speak(s, 'K', 'The forest has been reported missing.'); yield* speak(s, 'B', 'It is not missing. IT IS ON TOUR!');
    },
  },
  {
    title: 'Opening Night', at: 'theatre', who: 'the door', by: 'B', pay: 650,
    * run(g, s) {
      const p = knock(g);
      yield* scene(s, DOOR, [
        ['K', 'Barend. Tonight I open on the market. You are invited, as a comparison.'],
        ['B', 'I accept. What do I win?'],
        ['K', 'If there is more in your hat than in mine, the theatre is yours. The chance of that is 0.4 percent.'],
        ['B', 'I have been smaller than that.', FACE],
      ]);
      const k = g.kees = stand(g, M); const r = cast(s, 'Rinus', M.x - 2.9, M.z + 3.4, Math.atan2(2.9, -3.4), RINUS); audience(s, M, 14);
      yield* reach(s, M, { r: 14, text: 'Go to the market' });
      const v = p.vehicle; if (v) { g.leave(); Object.assign(v, { x: M.x + 20, z: M.z + 8, yaw: 1.18, vx: 0, vz: 0, w: 0 }); } // out of the way of the audience
      Object.assign(p, { x: M.x, z: M.z, y: g.city.footHeight(M.x, M.z), yaw: 0, vx: 0, vz: 0 });
      const both = look(M.x - 1.5, 2.7, M.z + 6.6, M.x + 1.1, 1.3, M.z, 0.12, 0, 0); const screen = () => face(g, k, 1.4, 2.7); const rinus = () => face(g, r); const him = () => face(g, p);
      const round = (want) => until(s, { at: M, toward: 0, seats: 14, text: `Get more than €${want} in the hat`, enough: (hat) => hat > want, short: 'Kees is still ahead. Again!' });
      yield* scene(s, both, [
        ['K', 'Good evening. A man walks into a bar. The bar is fully automated. He is served within four seconds.', screen],
        ['R', 'It is a correct joke, Barend. I have checked it.', rinus],
        ['K', 'Forty euros. Thank you. Your turn.', screen],
        ['B', 'I have never had a turn. I have always just started.', him],
      ]);
      yield* round(40);
      g.fx.toast('Round one to Barend'); yield* scene(s, both, [
        ['K', 'Knock knock. Who is there? Nobody. I have a sensor.', screen],
        ['K', 'One hundred and twenty euros. I have improved.'],
        ['R', 'They pay more when they are frightened, Barend. But look at their faces before you go on.', rinus],
        ['B', 'I always look at their faces. THAT IS WHERE THEY KEEP THEM!', him],
      ]);
      yield* round(120);
      g.fx.toast('Round two to Barend'); yield* scene(s, both, [
        ['K', 'I have now told every joke there is, in order of length. Nine thousand nine hundred and ninety-nine euros. There is no room for more.', screen],
        ['K', 'They are waiting for your last line, Barend.', both],
        ['B', 'I have it here. It is the loudest one I own.', him],
        ['R', 'Barend. Forty years of frying, and I have learnt one thing. Sometimes you just put the lid back on.', rinus],
      ]);
      while ((yield* gig(s, { at: M, toward: 0, seats: 14, silent: true, text: 'One last line. All or nothing' })).how !== 'quiet') {
        yield* scene(s, both, [
          ['K', 'That was very loud. It is still nine thousand nine hundred and ninety-nine.', screen],
          ['R', 'The lid, Barend. Put it ON.', rinus],
        ]);
      }
      g.objective = null; yield* wait(s, 2.4);
      yield* scene(s, both, [
        ['R', 'Would you listen to that. He did not say a thing, and nobody wants to go home.', rinus],
        ['K', 'He said nothing. I cannot find nothing in my files. And they are clapping for it.', screen],
        ['K', 'The theatre is yours. The average is now unknown.'],
        ['S', 'Barend? Rinus says you won. What on earth did you say?', him],
        ['B', 'I said nothing, Sjaan. NINETEEN YEARS, AND IT WAS ALL IN THE WAY!'],
      ]);
    },
  },
];
