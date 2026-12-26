// Engines, in two parts. The bangs in the cylinders are a set of short loops at a few engine speeds, pulling and coasting, that the mixer
// speeds up and fades between. The car around them, from the exhaust to the bodywork, is a filter that stays the same at any speed.
import { clamp, makeRng } from '../core/util.js';
import { IDLE } from '../sim/engine.js';
import { add, comb, filter, level, loudness, noise, radiate } from './dsp.js';

// idle and red in rpm. pipe: exhaust length in m, which sets its hollow note. rough: how unequal the cylinders and their pipes are,
// bank: the same between left and right halves. sharp: how hard each pulse cracks. open: how little the silencer hides, in Hz.
// boom: where the body hums, in Hz. air: intake roar. knock: diesel clatter. tick: valve gear. whine: turbo or gears. pop: how it spits when you lift.
export const ENGINES = {
  three: { cylinders: 3, idle: 880, red: 6000, pipe: 2.3, rough: 0.3, bank: 0, sharp: 0.9, open: 1500, boom: 88, air: 0.5, knock: 0, tick: 0.5, whine: 0, pop: 0.3 },
  four: { cylinders: 4, idle: 800, red: 5800, pipe: 2.9, rough: 0.26, bank: 0.1, sharp: 0.85, open: 1300, boom: 76, air: 0.45, knock: 0, tick: 0.35, whine: 0, pop: 0.2 },
  five: { cylinders: 5, idle: 820, red: 6300, pipe: 2.6, rough: 0.3, bank: 0, sharp: 1.05, open: 1900, boom: 86, air: 0.6, knock: 0, tick: 0.3, whine: 0.5, pop: 0.7 },
  six: { cylinders: 6, idle: 700, red: 5600, pipe: 3.3, rough: 0.2, bank: 0.07, sharp: 0.8, open: 1300, boom: 70, air: 0.5, knock: 0, tick: 0.2, whine: 0, pop: 0.2 },
  sport: { cylinders: 8, idle: 900, red: 7200, pipe: 2.2, rough: 0.3, bank: 0.2, sharp: 1.2, open: 2400, boom: 90, air: 0.8, knock: 0, tick: 0.3, whine: 0.15, pop: 1 },
  diesel: { cylinders: 4, idle: 820, red: 4300, pipe: 3.1, rough: 0.24, bank: 0.08, sharp: 0.75, open: 1300, boom: 76, air: 0.4, knock: 1, tick: 0.3, whine: 0.5, pop: 0 },
  truck: { cylinders: 6, idle: 580, red: 2500, pipe: 4.2, rough: 0.2, bank: 0.14, sharp: 0.9, open: 1100, boom: 58, air: 0.5, knock: 1.2, tick: 0.25, whine: 0.8, pop: 0 },
};
export const REVS = [IDLE, 0.3, 0.5, 0.74, 1];
export const TURNS = [16, 24, 32, 40, 48]; // whole turns of the engine in each loop, so that all of them stay in step

export const rpmAt = (kind, rev) => { const e = ENGINES[kind]; return e.idle + ((rev - IDLE) / (1 - IDLE)) * (e.red - e.idle); };

// Browsers round the speed a recording is played at, Firefox to whole samples per second. Loops with speeds of their own would each be
// rounded differently and drift apart. So all loops of an engine play at one speed, and their sample rates make up for the difference.
// Prime numbers, because places in a recording are rounded too, and most where the rates have much in common.
const prime = (n) => { for (let q = 2; q * q <= n; q++) if (n % q === 0) return prime(n + 1); return n; };
const turn = (kind, i, rate) => prime(Math.round((120 * rate) / rpmAt(kind, REVS[i]))); // samples in one turn of loop i
const beat = (kind, rate) => [23, 19, 17, 13].find((q) => q * turn(kind, 0, rate) <= 96000); // turns per second at speed 1; more is not safe in every browser
export const engineRate = (kind, i, rate) => beat(kind, rate) * turn(kind, i, rate); // the sample rate to give loop i
export const engineSpeed = (kind, rate) => 1 / 120 / beat(kind, rate); // how fast to play them all, for each rpm

// What the bangs have to get through: exhaust pipe, manifold, silencer and bodywork. In place.
// It is as long and as stiff at any speed, so its own notes stay where they are while the revs go up and down.
export function engineBody(kind, x, rate) {
  const e = ENGINES[kind]; const rng = makeRng(e.cylinders * 131 + e.boom);
  comb(x, rate, (2 * e.pipe) / 490, -0.42, 900);
  comb(x, rate, (0.55 * e.pipe) / 490, -0.35, 2400);
  const raw = Float32Array.from(x); add(filter(x, rate, 'low', e.open * 0.35, 0.7), raw, 0.24); // some of it gets past the silencer
  radiate(x, rate, 240);
  filter(x, rate, 'peak', e.boom, 1.2, false, 4);
  for (let k = 0; k < 9; k++) filter(x, rate, 'peak', 170 * 2 ** (k * 0.5 + rng.next() * 0.45), 2 + rng.next() * 2.5, false, (k % 2 ? -1 : 1) * (2.5 + rng.next() * 2.5)); // panels that hum along, and gaps between them
  filter(x, rate, 'low', 3000 + e.open, 0.6);
  return filter(x, rate, 'high', 40, 0.7);
}

const BANKS = [1, -1, 1, 1, -1, 1, -1, -1]; // the two halves of a V8 do not take turns, and that is its burble
export function engineLoop(kind, i, load, rate) {
  const e = ENGINES[kind]; const rev = REVS[i]; const turns = TURNS[i]; const { cylinders } = e;
  const per = turn(kind, i, rate); const n = turns * per;
  const fixed = makeRng(cylinders * 977 + e.red); // the same cylinders in every loop
  const strong = Array.from({ length: cylinders }, (_, k) => 1 + (fixed.next() * 2 - 1) * e.rough + (cylinders === 8 ? BANKS[k] : k % 2 ? -1 : 1) * e.bank);
  const late = strong.map(() => (fixed.next() * 2 - 1) * e.rough * 0.1);
  const run = strong.map(() => fixed.next() * (e.rough / cylinders) * 0.013 * rate); // each has a pipe of its own length: a delay in time, whatever the revs
  const rng = makeRng(e.red + i * 31 + load); const about = () => rng.next() + rng.next() + rng.next() - 1.5; // around 0, up to 1.5 either way
  const loose = load ? 0.18 : 0.4 - rev * 0.1; const shaky = (load ? 0.024 : 0.06) * (1 - rev * 0.6); // no two bangs are the same, least of all at idle

  const bang = new Float32Array(n); const gas = new Float32Array(n); const metal = new Float32Array(n);
  const hiss = noise(n, rng.next); let mood = 1; // drifts from bang to bang
  const width = ((load ? 0.0003 : 0.0005) + (load ? 0.007 : 0.006) * (per / rate)) * rate / e.sharp; const push = Math.floor(per / 4);
  for (let c = 0; c < turns; c++) for (let k = 0; k < cylinders; k++) {
    mood += (1 - mood) * 0.2 + about() * loose * 0.35;
    const at = (c + (k + late[k] + about() * shaky) / cylinders) * per + per + run[k]; const start = Math.ceil(at);
    const spit = !load && rev > 0.35 && rng.next() < 0.05 * e.pop ? 2.6 : 1; const a = Math.max(0.05, strong[k] * mood * (1 + about() * loose * 1.6) * spit);
    // The burnt gas leaves in a puff: steep at first, then trailing off, with a rush of air. The piston pushes out the rest.
    let u = (start - at) / width; const du = 1 / width; let fall = Math.exp(1 - u); const q = Math.exp(-du); let rush = a; const qr = Math.exp(-du * 0.24);
    for (let t = start; u < 16; t++, u += du) { const j = t % n; bang[j] += a * u * fall; gas[j] += rush * hiss[j]; fall *= q; rush *= qr; }
    for (let t = 0; t < push; t++) bang[(start + t) % n] += a * 0.16 * Math.sin((Math.PI * t) / push);
    // Diesels rattle on every stroke, whatever the pedal does; petrol engines just tick.
    for (const [h, g, d] of [[0, e.knock * 1.5, 0.0022], [0.45, e.tick * 0.28, 0.0008], [0.8, e.tick * 0.2, 0.0008]]) {
      if (!g) continue;
      let v = g * (0.6 + rng.next() * 0.8); const s = Math.round(at + (h * per) / cylinders); const qd = Math.exp(-1 / (d * rate));
      for (let t = s; v > 0.004; t++) { metal[t % n] += v * hiss[(t * 7) % n]; v *= qd; }
    }
  }
  filter(gas, rate, 'band', load ? 700 : 360, 0.45, true);
  add(level(bang, rate, 0.24, 2), level(gas, rate, 0.24, 2), (load ? 0.62 : 0.5) * (0.7 + rev * 0.5));
  if (load) for (let j = 0; j < n; j++) bang[j] = Math.tanh(bang[j] * (1.3 + e.sharp + rev)) * 0.5 + bang[j] * 0.4;
  // Air being drawn in: a throaty roar in time with the firing.
  const roar = noise(n, rng.next);
  for (let j = 0; j < n; j++) roar[j] *= (0.35 + 0.65 * Math.max(0, Math.sin((2 * Math.PI * cylinders * j) / per))) ** 1.5;
  add(bang, filter(roar, rate, 'band', 240 + rev * 380, 0.8, true), e.air * (load ? 1 : 0.2) * (0.3 + rev));
  add(bang, filter(metal, rate, 'band', e.knock ? 1900 : 3000, 0.8, true), load ? 1.6 : 1.1);
  if (e.whine) { const m = Math.round(cylinders * 17 + 8); for (let j = 0; j < n; j++) { const p = (2 * Math.PI * m * j) / per; bang[j] += Math.sin(p + 0.6 * Math.sin(p / m)) * e.whine * 0.02 * rev * (load ? 1 : 0.35); } }
  // Centred, or it would thump at every fade, and as loud as it should be once it has come through the car.
  let middle = 0; for (const v of bang) middle += v / n; for (let j = 0; j < n; j++) bang[j] -= middle;
  const skip = Math.round(rate * 0.1); const heard = loudness(engineBody(kind, bang.slice(0, skip * 6), rate).subarray(skip), rate); const g = (load ? 0.075 + rev * 0.075 : 0.038 + rev * 0.045) / heard;
  for (let j = 0; j < n; j++) bang[j] *= g;
  return bang;
}

// How loud each loop plays at these revs. Two neighbours at a time.
export function engineMix(rev) {
  const at = clamp(rev, REVS[0], 1); const j = Math.max(0, REVS.findIndex((r) => at <= r) - 1);
  const f = (at - REVS[j]) / (REVS[j + 1] - REVS[j]);
  return REVS.map((_, i) => (i === j ? (1 - f) ** 0.72 : i === j + 1 ? f ** 0.72 : 0));
}
