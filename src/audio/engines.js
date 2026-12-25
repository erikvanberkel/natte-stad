// Engines, built from their firing pulses. Each is a set of short loops at a few engine speeds,
// pulling and coasting, that the mixer speeds up and fades between.
import { clamp, makeRng } from '../core/util.js';
import { IDLE } from '../sim/engine.js';
import { add, comb, filter, level, noise, radiate } from './dsp.js';

// idle and red in rpm. pipe: exhaust length in m, which sets its hollow note. rough: how unequal the cylinders are,
// bank: the same between left and right halves. sharp: how hard each pulse cracks. open: how little the silencer hides, in Hz.
// boom: where the body hums, in Hz. air: intake roar. knock: diesel clatter. tick: valve gear. whine: turbo or gears.
export const ENGINES = {
  three: { cylinders: 3, idle: 880, red: 6200, pipe: 2.3, rough: 0.2, bank: 0, sharp: 0.9, open: 1900, boom: 105, air: 0.5, knock: 0, tick: 0.5, whine: 0 },
  four: { cylinders: 4, idle: 800, red: 6100, pipe: 2.9, rough: 0.14, bank: 0.05, sharp: 0.85, open: 1700, boom: 92, air: 0.45, knock: 0, tick: 0.35, whine: 0 },
  five: { cylinders: 5, idle: 820, red: 6900, pipe: 2.6, rough: 0.3, bank: 0, sharp: 1.1, open: 2500, boom: 98, air: 0.6, knock: 0, tick: 0.3, whine: 0.5 },
  six: { cylinders: 6, idle: 700, red: 6000, pipe: 3.3, rough: 0.1, bank: 0.12, sharp: 0.8, open: 1500, boom: 80, air: 0.5, knock: 0, tick: 0.2, whine: 0 },
  sport: { cylinders: 8, idle: 1000, red: 8400, pipe: 1.7, rough: 0.12, bank: 0.3, sharp: 1.2, open: 2300, boom: 125, air: 0.8, knock: 0, tick: 0.3, whine: 0.25 },
  diesel: { cylinders: 4, idle: 820, red: 4300, pipe: 3.1, rough: 0.2, bank: 0.06, sharp: 0.75, open: 1500, boom: 85, air: 0.4, knock: 1, tick: 0.3, whine: 0.6 },
  truck: { cylinders: 6, idle: 580, red: 2500, pipe: 4.2, rough: 0.16, bank: 0.1, sharp: 0.9, open: 1300, boom: 62, air: 0.5, knock: 1.2, tick: 0.25, whine: 1 },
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

export function engineLoop(kind, i, load, rate) {
  const e = ENGINES[kind]; const rev = REVS[i]; const turns = TURNS[i];
  const per = turn(kind, i, rate); const n = turns * per;
  const fixed = makeRng(e.cylinders * 977 + e.red); // the same cylinders in every loop
  const strong = Array.from({ length: e.cylinders }, (_, k) => 1 + (fixed.next() * 2 - 1) * e.rough + (k % 2 ? -e.bank : e.bank));
  const late = strong.map(() => (fixed.next() * 2 - 1) * e.rough * 0.12);
  const rng = makeRng(e.red + i * 31 + load);
  const loose = (load ? 0.1 : 0.2) * (1 - rev * 0.75); // no two bangs are the same, least of all at idle

  const bang = new Float32Array(n); const gas = new Float32Array(n); const metal = new Float32Array(n);
  const hiss = noise(n, rng.next);
  const width = ((load ? 0.00022 : 0.0005) + (load ? 0.0085 : 0.013) * (per / rate)) * rate / e.sharp;
  for (let c = 0; c < turns; c++) for (let k = 0; k < e.cylinders; k++) {
    const at = (c + (k + late[k]) / e.cylinders) * per + per; const start = Math.ceil(at);
    const a = strong[k] * (1 + (rng.next() * 2 - 1) * loose);
    // The burnt gas leaves in a puff: steep at first, then trailing off, with a rush of air.
    let u = (start - at) / width; const du = 1 / width; let fall = Math.exp(1 - u); const q = Math.exp(-du); let rush = a; const qr = Math.exp(-du * 0.32);
    for (let t = start; u < 12; t++, u += du) { const j = t % n; bang[j] += a * u * fall; gas[j] += rush * hiss[j]; fall *= q; rush *= qr; }
    // Diesels rattle on every stroke, whatever the pedal does; petrol engines just tick.
    for (const [h, g, d] of [[0, e.knock * 1.5, 0.0022], [0.45, e.tick * 0.28, 0.0008], [0.8, e.tick * 0.2, 0.0008]]) {
      if (!g) continue;
      let v = g * (0.7 + rng.next() * 0.6); const s = Math.round(at + (h * per) / e.cylinders); const qd = Math.exp(-1 / (d * rate));
      for (let t = s; v > 0.004; t++) { metal[t % n] += v * hiss[(t * 7) % n]; v *= qd; }
    }
  }
  filter(gas, rate, 'band', load ? 900 : 600, 0.6, true);
  add(bang, gas, (load ? 0.5 : 0.22) * (0.6 + rev * 0.6));
  // Through the exhaust pipe, the manifold and the silencer.
  comb(bang, rate, (2 * e.pipe) / 490, -0.5, load ? 1400 : 800, true);
  comb(bang, rate, (0.55 * e.pipe) / 490, -0.3, 2600, true);
  filter(bang, rate, 'low', e.open * (load ? 1 + rev * 0.5 : 0.42), 0.8, true);
  radiate(bang, rate, 210, true);
  filter(bang, rate, 'peak', e.boom, 1.1, true, 5);
  filter(bang, rate, 'high', 38, 0.7, true);
  level(bang, rate, 0.24, 2);
  if (load) for (let j = 0; j < n; j++) bang[j] = Math.tanh(bang[j] * (1.6 + e.sharp + rev)) * 0.5 + bang[j] * 0.4;
  filter(bang, rate, 'low', 3600 + e.open, 0.6, true);
  // Air being drawn in: a throaty roar in time with the firing.
  const roar = noise(n, rng.next);
  for (let j = 0; j < n; j++) roar[j] *= (0.35 + 0.65 * Math.max(0, Math.sin((2 * Math.PI * e.cylinders * j) / per))) ** 1.5;
  filter(roar, rate, 'band', 260 + rev * 520, 0.9, true);
  add(bang, roar, e.air * (load ? 0.9 : 0.1) * (0.3 + rev));
  filter(metal, rate, 'band', e.knock ? 1900 : 3400, 0.8, true);
  add(bang, metal, load ? 1 : 0.55);
  if (e.whine) { const m = Math.round(e.cylinders * 17 + 8); for (let j = 0; j < n; j++) { const p = (2 * Math.PI * m * j) / per; bang[j] += Math.sin(p + 0.6 * Math.sin(p / m)) * e.whine * 0.022 * rev * (load ? 1 : 0.35); } }
  return level(bang, rate, load ? 0.075 + rev * 0.075 : 0.036 + rev * 0.03);
}

// How loud each loop plays at these revs. Two neighbours at a time.
export function engineMix(rev) {
  const at = clamp(rev, REVS[0], 1); const j = Math.max(0, REVS.findIndex((r) => at <= r) - 1);
  const f = (at - REVS[j]) / (REVS[j + 1] - REVS[j]);
  return REVS.map((_, i) => (i === j ? (1 - f) ** 0.72 : i === j + 1 ? f ** 0.72 : 0));
}
