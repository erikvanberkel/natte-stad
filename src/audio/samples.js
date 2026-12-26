// Every effect and every bit of weather, made from noise bursts, struck metal and falling notes.
// SOUNDS play once; LOOPS go round for ever. make(rate, rng) gives samples, or [left, right].
import { hz, comb, filter, level, noise } from './dsp.js';
import { Tape, finish, read, wave } from './tape.js';

const TAU = Math.PI * 2;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const PANEL = [[170, 0.2, 1], [265, 0.16, 0.85], [410, 0.14, 0.7], [655, 0.11, 0.6], [980, 0.09, 0.45], [1490, 0.07, 0.35], [2300, 0.05, 0.25]]; // a car door
const bent = (t, tones, by = 0.12) => { const k = 1 + t.r(-by, by); return tones.map(([f, s, a]) => [f * k * (1 + t.r(-0.05, 0.05)), s, a * t.r(0.6, 1.2)]); };
const mallet = (t, at, n, gain = 1, long = 1) => { const f = hz(n); t.ring(at, [[f, 0.55 * long, 1], [f * 2, 0.3 * long, 0.12], [f * 3.98, 0.14, 0.3], [f * 9.1, 0.04, 0.12]], gain); };
// Brass: harmonics that open up as the note gets going.
export const brass = (t, at, n, secs, gain, o = {}) => {
  const f = hz(n); const count = Math.min(16, Math.floor(6500 / f));
  for (const cents of [-5, 6]) for (const [from, to, late] of [[1, 5, 0.012], [6, count, 0.05]]) t.note(at, secs, Array.from({ length: to }, (_, k) => (k + 1 >= from ? (k + 1) ** -0.85 * (1 + 0.8 * Math.exp(-((((k + 1) * f - 1100) / 500) ** 2))) : 0)), (s) => f * 2 ** ((cents + (o.bend?.(s) ?? 0) - 45 * Math.exp(-s / 0.025)) / 1200), (s) => gain * 0.16 * Math.min(1, s / late) * Math.min(1, (secs - s) / 0.06) * (from > 1 ? (o.open?.(s) ?? 0.75) : 1));
};

// n: how many takes. vol: loudness of the loudest moment.
const one = (secs, vol, n, record, after) => ({ n, vol, make(rate, rng) { const t = new Tape(rate, rng, secs); record(t); const x = after ? after(t.x, rate) : t.x; return finish(x, rate, vol); } });
const drive = (by) => (x) => { let p = 1e-9; for (const v of x) p = Math.max(p, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = Math.tanh((x[i] / p) * by); return x; };

export const SOUNDS = {
  // Bodies and fists
  thud: one(0.45, 0.17, 3, (t) => { t.thump(0, t.r(110, 135), 48, 0.2); t.puff(0, 0.09, 1, 700, 300, 0.7, 'low'); const b = t.r(0.12, 0.17); t.thump(b, 95, 46, 0.12, 0.4); t.puff(b, 0.07, 0.45, 900, 400, 0.7, 'low'); }),
  hit: one(0.22, 0.24, 3, (t) => { t.puff(0, 0.055, 1.6, t.r(1300, 1900), 850, 0.9); t.puff(0, 0.014, 1, 4400, 3000, 0.7); t.thump(0.002, t.r(190, 230), 74, 0.15); }),
  whoosh: one(0.32, 0.11, 2, (t) => t.puff(0, 0.32, 1, 520, t.r(2000, 2600), 1.5, 'band', 0.1)),
  // Cars
  dent: one(0.35, 0.2, 4, (t) => { t.puff(0, 0.02, 1, 2300, 1200, 0.7); t.ring(0, bent(t, PANEL, 0.2), 0.8); t.thump(0, 150, 80, 0.09, 0.5); }),
  crash: one(1.5, 0.42, 3, (t) => {
    t.thump(0, 105, 34, 0.35, 1.5); t.puff(0, 0.3, 1.6, 1500, 300, 0.6, 'low');
    for (let k = 0; k < 24; k++) { const f = t.r(500, 2700); t.puff(t.r(0, 1) ** 1.6 * 0.32, t.r(0.012, 0.055), t.r(0.3, 1), f, f * 0.7, 1.5); }
    for (const at of [0, 0.05, 0.12]) t.ring(at + t.r(0, 0.02), bent(t, PANEL, 0.25), 0.7);
    t.scatter(60, (at, e) => { const u = (at / 1.1) ** 1.7 * 1.1; t.ring(0.03 + u, [[t.r(3000, 9000), t.r(0.02, 0.08), 1], [t.r(4500, 12000), t.r(0.01, 0.04), 0.6]], (0.05 + e * 0.5) * (1.1 - u)); }, 0, 1.1);
    // Once in a while a hubcap goes for a spin of its own.
    if (t.rng.chance(0.4)) for (let at = 0.45, gap = 0.13, a = 0.5; gap > 0.018; at += gap, gap *= 0.84, a *= 0.88) t.ring(at, [[740, 0.09, 1], [1130, 0.07, 0.7], [1910, 0.05, 0.5]], a);
  }),
  kerb: one(0.28, 0.18, 4, (t) => { t.thump(0, t.r(108, 165), t.r(52, 70), t.r(0.1, 0.15), 1.2); t.puff(0, t.r(0.035, 0.07), 1, t.r(700, 1300), 400, 0.7, 'low'); t.ring(0.008, [[t.r(470, 640), 0.07, 0.6], [t.r(900, 1350), 0.05, 0.35]], 0.35); }),
  land: one(0.6, 0.32, 2, (t) => { t.thump(0, 98, 35, 0.32, 1.5); t.puff(0, 0.13, 1, 550, 200, 0.7, 'low'); t.ring(0, bent(t, PANEL), 0.4); for (let k = 0; k < 8; k++) t.ring(t.r(0.03, 0.3), [[t.r(700, 2500), 0.05, 1]], t.r(0.08, 0.25)); }),
  latch: one(0.25, 0.08, 2, (t) => { t.ring(0, [[2350, 0.02, 1], [3600, 0.013, 0.6]], 0.5); t.puff(0.004, 0.012, 0.7, 2600, 1700, 0.8); t.thump(0.03, 180, 95, 0.05, 0.6); t.ring(0.034, [[640, 0.035, 0.6], [1480, 0.02, 0.5]], 0.45); t.puff(0.05, 0.16, 0.22, 900, 1500, 1.2, 'band', 0.05); }), // the lock lets go, and the rubber
  door: one(0.38, 0.17, 2, (t) => { t.ring(0, [[1900, 0.025, 1], [2950, 0.018, 0.7]], 0.4); t.thump(0.02, 138, 62, 0.14, 1.1); t.puff(0.02, 0.05, 0.8, 700, 350, 0.7, 'low'); t.ring(0.022, [[242, 0.11, 0.7], [391, 0.08, 0.45]], 0.4); }),
  start: one(0.7, 0.16, 2, (t) => { const f = t.r(78, 90); const lug = (s) => 0.5 + 0.5 * Math.sin(TAU * 8.6 * s); const env = (s) => Math.min(1, s / 0.02) * Math.min(1, (0.62 - s) / 0.03); t.note(0, 0.62, [1, 0.7, 0.6, 0.45, 0.4, 0.3, 0.2, 0.2], (s) => f * (1.22 - 0.3 * lug(s)), (s) => env(s) * (0.3 + 0.35 * lug(s))); t.note(0, 0.62, [1, 0, 0.3], (s) => f * 12.6 * (1.22 - 0.3 * lug(s)), (s) => env(s) * 0.16); for (let k = 0; k < 6; k++) t.puff(k / 8.6 + 0.02, 0.06, 0.5, 1300, 500, 0.8); t.ring(0, [[1500, 0.03, 1]], 0.4); }),
  backfire: one(0.3, 0.22, 4, (t) => { const pop = (at, a) => { t.thump(at, t.r(170, 220), 68, 0.08, a); t.puff(at, 0.04, 2.2 * a, t.r(1500, 2400), 600, 0.6, 'low', 0.0004); }; pop(0, 1); if (t.rng.chance(0.6)) pop(t.r(0.05, 0.11), t.r(0.4, 0.8)); }, (x, rate) => comb(drive(2.4)(x), rate, 0.0072, -0.45, 1500)),
  wiper: one(0.7, 0.05, 2, (t) => { t.puff(0, 0.62, 1, 620, 1150, 1.3, 'band', 0.1); const f = t.r(640, 760); t.note(0.06, 0.42, [1, 0.5, 0.2], (s) => f * (1 - s * 0.25 + 0.02 * Math.sin(s * 190)), (s) => 0.12 * Math.sin((Math.PI * s) / 0.42) ** 2); t.thump(0.5, 170, 85, 0.07, 0.8); t.puff(0.5, 0.03, 0.5, 900, 500, 0.8); }),
  bell: one(0.95, 0.13, 2, (t) => { for (const g of [0, 0.23]) for (let k = 0; k < 5; k++) t.ring(g + k * 0.027, [[2390, 0.55, 1], [2417, 0.5, 0.6], [4180, 0.3, 0.45], [6690, 0.16, 0.3], [8900, 0.08, 0.15]], t.r(0.18, 0.3)); }),
  tram: one(1.3, 0.24, 2, (t) => { for (const k of [0, 1, 2]) { t.ring(k * 0.2, [[1046, 0.95, 1], [1053, 0.85, 0.5], [2104, 0.6, 0.5], [2830, 0.5, 0.6], [4210, 0.3, 0.35], [5610, 0.2, 0.2]], 0.5); t.puff(k * 0.2, 0.008, 0.6, 4000, 2500, 0.7); } }),
  clunk: one(0.8, 0.26, 2, (t) => { t.thump(0, 180, 70, 0.17, 0.9); t.ring(0, bent(t, [[212, 0.6, 1], [337, 0.5, 0.8], [541, 0.55, 0.7], [883, 0.45, 0.5], [1397, 0.35, 0.35], [2210, 0.22, 0.2]], 0.05), 0.8); t.puff(0, 0.015, 1, 3000, 1500, 0.7); }),
  // Things that go off
  boom: one(2.6, 0.55, 2, (t) => { t.puff(0, 0.035, 2, 6000, 2500, 0.5, 'low', 0.0004); t.puff(0, 1.2, 3.2, 2300, 85, 0.6, 'low', 0.004); t.thump(0, 125, 27, 0.95, 1.7); t.puff(0.12, 2.3, 1.5, 420, 55, 0.7, 'low', 0.2); t.scatter(22, (at, e) => t.puff(at, t.r(0.01, 0.05), 0.08 + e * 0.5, t.r(1200, 5200), 900, 2), 0.25, 1.7); }, drive(2.6)),
  rocket: one(1, 0.26, 2, (t) => { t.puff(0, 0.95, 1.6, 700, 3600, 1.1, 'band', 0.03); t.note(0.02, 0.8, [1, 0.3], (s) => 1100 + 2100 * s + 60 * Math.sin(s * 150), (s) => 0.16 * Math.min(1, s / 0.05) * Math.exp(-s * 3)); t.thump(0, 200, 70, 0.1, 0.8); }),
  fuse: one(1.3, 0.05, 1, (t) => { t.puff(0, 1.3, 0.6, 6500, 5200, 0.8, 'band', 0.02); t.scatter(70, (at, e) => t.puff(at, 0.006, e * 2.2, t.r(3000, 9000), 5000, 1)); }),
  pop: one(0.2, 0.15, 3, (t) => { t.thump(0, t.r(560, 680), 130, 0.08); t.puff(0, 0.05, 1.3, 1500, 700, 0.9); t.puff(0.02, 0.13, 0.3, 3200, 1500, 0.7); }),
  splash: one(1.7, 0.3, 2, (t) => { t.puff(0, 0.55, 2, 2700, 420, 0.6, 'low', 0.01); t.thump(0, 92, 40, 0.26, 0.8); t.puff(0.08, 1.3, 0.7, 5200, 2500, 0.6, 'band', 0.08); t.scatter(34, (at, e) => { const f = t.r(340, 1100); const s = t.r(0.02, 0.06); t.note(at, s, [1], (u) => f * (1 + (0.9 * u) / s), (u) => (0.02 + e * 0.13) * Math.sin((Math.PI * u) / s)); }, 0.12, 1.5); }),
  // On foot
  step: one(0.13, 0.055, 6, (t) => { t.puff(0, 0.035, 1, t.r(1900, 2700), 1300, 0.8); t.puff(t.r(0.028, 0.045), 0.05, 0.6, t.r(3200, 4400), 2300, 0.7); t.thump(0, 150, 88, 0.045, 0.45); }),
  grass: one(0.16, 0.04, 4, (t) => { for (let k = 0; k < 6; k++) t.puff(t.r(0, 0.08), t.r(0.02, 0.05), t.r(0.3, 1), t.r(900, 3200), 800, 0.9); t.thump(0, 110, 70, 0.05, 0.4); }),
  gravel: one(0.17, 0.05, 4, (t) => { for (let k = 0; k < 12; k++) t.puff(t.r(0, 0.1), t.r(0.005, 0.018), t.r(0.3, 1.2), t.r(1900, 6500), 2500, 1.4); }),
  deck: one(0.24, 0.06, 4, (t) => { t.puff(0, 0.03, 0.9, 1900, 1100, 0.8); t.ring(0, [[t.r(170, 195), 0.13, 1], [t.r(300, 345), 0.1, 0.7], [610, 0.06, 0.3]], 0.5); }),
  brolly: one(0.26, 0.13, 2, (t) => { t.puff(0, 0.16, 1, 340, 1700, 0.9, 'band', 0.06); t.puff(0.12, 0.05, 1.7, 1200, 480, 0.8); t.ring(0.12, [[620, 0.05, 1], [1900, 0.03, 0.5]], 0.3); }),
  eat: one(0.75, 0.13, 1, (t) => { for (let k = 0; k < 4; k++) { t.thump(k * 0.17, 130, 80, 0.05, 0.4); for (let j = 0; j < 8; j++) t.puff(k * 0.17 + t.r(0, 0.055), t.r(0.004, 0.014), t.r(0.3, 1) * (1 - k * 0.17), t.r(1500, 4500), 1500, 1.5); } }),
  // Signals
  ui: one(0.09, 0.05, 1, (t) => t.ring(0, [[784, 0.08, 1], [1568, 0.04, 0.35]])),
  coin: one(0.5, 0.08, 1, (t) => { t.ring(0, [[2093, 0.25, 1], [4186, 0.12, 0.3], [5650, 0.08, 0.35]], 0.6); t.ring(0.075, [[2637, 0.42, 1], [5274, 0.2, 0.3], [7100, 0.1, 0.3]], 0.8); }),
  collect: one(1.1, 0.13, 1, (t) => [72, 76, 79, 84, 88].forEach((n, k) => { mallet(t, k * 0.075, n, 0.8, 1.5); mallet(t, k * 0.075 + 0.22, n, 0.18, 1.5); })),
  clear: one(1.2, 0.1, 1, (t) => [79, 76, 72].forEach((n, k) => mallet(t, k * 0.16, n, 0.8, 1.8))),
  heat: one(0.55, 0.12, 1, (t) => { t.puff(0, 0.07, 1, 2300, 2300, 1.1); for (const [at, f] of [[0.08, 988], [0.2, 1319]]) t.note(at, 0.095, [1, 0, 0.3, 0, 0.12], () => f, (s) => 0.5 * Math.min(1, s / 0.004, (0.095 - s) / 0.01)); t.puff(0.32, 0.12, 1, 2100, 1500, 1.1); }),
  win: one(2.2, 0.2, 1, (t) => { for (const [at, secs, notes] of [[0, 0.11, [65, 69, 72]], [0.14, 0.11, [65, 69, 72]], [0.28, 0.11, [67, 70, 74]], [0.42, 1.3, [65, 69, 72, 77]]]) notes.forEach((n) => brass(t, at, n, secs, 0.75, { open: (s) => 0.55 + 0.45 * Math.exp(-s * 2) })); t.thump(0.42, 130, 62, 0.5, 0.9); t.puff(0.42, 1.6, 0.35, 7500, 6000, 0.7, 'high'); }),
  lose: one(2.7, 0.17, 1, (t) => { [58, 57, 56].forEach((n, k) => brass(t, k * 0.36, n, 0.3, 0.9, { open: (s) => 0.15 + 0.7 * Math.sin(Math.min(1, s / 0.3) * Math.PI) })); brass(t, 1.08, 55, 1.5, 1, { bend: (s) => 38 * Math.sin(TAU * 5.2 * s) * Math.min(1, s * 2) - 70 * Math.max(0, s - 0.8) ** 2, open: (s) => 0.4 + 0.4 * Math.sin(TAU * 5.2 * s) }); }),
  // The harbour
  gull: one(1.9, 0.05, 3, (t) => { const calls = t.rng.int(3, 6); for (let k = 0, at = 0; k < calls; k++) { const secs = t.r(0.17, 0.3); const f = t.r(880, 1050) * (1 - k * 0.02); t.note(at, secs, [0.5, 1, 0.9, 0.5, 0.3, 0.15], (s) => f * (0.72 + 0.62 * Math.sin(Math.PI * Math.min(1, (s / secs) * 1.15) ** 0.6)), (s) => (1 - k * 0.12) * Math.max(0, Math.sin((Math.PI * s) / secs)) ** 0.7 * (0.75 + 0.25 * Math.sin(TAU * 71 * s))); at += secs + t.r(0.04, 0.1); } }),
  ship: one(5, 0.12, 1, (t) => { for (const f of [87.3, 110.3]) t.note(0, 3.6, Array.from({ length: 14 }, (_, k) => (k + 1) ** -1.1), () => f, (s) => 0.3 * Math.min(1, s / 0.35) * Math.min(1, (3.6 - s) / 0.25)); }, (x, rate) => comb(filter(x, rate, 'low', 700, 0.6), rate, 0.41, 0.42, 420)),
};

// ---------------------------------------------------------------- loops
const loop = (secs, vol, record) => ({ vol, make(rate, rng) { const t = new Tape(rate, rng, secs, true); const x = record(t, rate) ?? t.x; return level(filter(x, rate, 'high', 28, 0.7, true), rate, vol); } });
const wide = (secs, vol, record) => ({ vol, make: (rate, rng) => [0, 1].map(() => loop(secs, vol, record).make(rate, rng)) });
const hiss = (t, rate, ...stages) => { const x = noise(t.n, t.rng.next); for (const [type, f, q = 0.71, gain] of stages) filter(x, rate, type, f, q, true, gain); return x; };
const add = (to, x, gain = 1) => { for (let i = 0; i < to.length; i++) to[i] += x[i] * gain; return to; };
// Swells at so many slow, unrelated beats per loop: always in step with the loop itself.
const swell = (x, rng, depth, beats) => { const w = beats.map((b) => [(TAU * b) / x.length, rng.range(0, TAU)]); for (let i = 0; i < x.length; i++) x[i] *= 1 + depth * (sum(w.map(([f, p]) => Math.sin(f * i + p))) / beats.length); return x; };
// Harmonics on a whole number of turns per loop, with a wobble that closes on itself.
const drone = (t, turns, tones, gain, wobble = []) => { const { x, n } = t; const w = wobble.map(([b, d]) => [(TAU * b) / n, d / TAU, t.r(0, TAU)]); const one = wave(tones); for (let i = 0; i < n; i++) { let p = (turns * i) / n; for (const [f, d, a] of w) p += d * Math.sin(f * i + a); x[i] += read(one, p) * gain; } };
// A horn is loud around 1.5 to 3 kHz, whatever its note.
const blare = (f, count = 14, at = 2100) => Array.from({ length: count }, (_, k) => (k + 1) ** -0.75 * (0.45 + 1.3 * Math.exp(-((((k + 1) * f - at) / 1000) ** 2))));

export const LOOPS = {
  // Weather
  rain: wide(5, 0.1, (t, rate) => { t.scatter(230, (at, e) => t.puff(at, t.r(0.004, 0.012), 0.15 + e * 1.4, t.r(1400, 6500), 1500, 1)); t.scatter(22, (at, e) => t.ring(at, [[t.r(900, 2600), 0.02, 1]], e * 0.55)); t.scatter(5, (at, e) => { const f = t.r(1100, 2700); t.note(Math.min(at, 4.9), 0.03, [1], (s) => f * (1 + 9 * s), (s) => e * 0.5 * Math.sin((Math.PI * s) / 0.03)); }); add(t.x, hiss(t, rate, ['high', 900], ['low', 5200, 0.6], ['low', 8200]), 0.16); }),
  roof: loop(3, 0.1, (t, rate) => { t.scatter(80, (at, e) => { t.ring(at, [[t.r(380, 900), 0.045, 1], [t.r(1100, 2600), 0.02, 0.5]], 0.1 + e); t.puff(at, 0.004, 0.2 + e * 0.6, 3000, 2000, 1); }); add(t.x, hiss(t, rate, ['band', 700, 0.6]), 0.06); }),
  canopy: loop(3, 0.09, (t) => { t.scatter(48, (at, e) => { t.ring(at, [[t.r(230, 420), 0.06, 1], [t.r(500, 900), 0.035, 0.4]], 0.12 + e); t.puff(at, 0.007, 0.25 + e * 0.7, t.r(1400, 2600), 1200, 1); }); }),
  wind: wide(5, 0.1, (t, rate) => swell(add(hiss(t, rate, ['low', 420], ['low', 900]), hiss(t, rate, ['band', 310, 2.5]), 0.7), t.rng, 0.5, [2, 3, 5])),
  // The city beyond the next corner
  city: wide(6, 0.05, (t, rate) => swell(add(hiss(t, rate, ['low', 170, 0.6]), hiss(t, rate, ['band', 420, 0.8]), 0.35), t.rng, 0.45, [1, 2, 3])),
  quay: wide(5, 0.06, (t, rate) => { add(t.x, swell(hiss(t, rate, ['band', 520, 0.7], ['low', 1800]), t.rng, 0.9, [5, 7]), 0.8); t.scatter(9, (at, e) => { const f = t.r(320, 900); t.note(Math.min(at, 4.9), 0.05, [1], (s) => f * (1 + 11 * s), (s) => e * 0.5 * Math.sin((Math.PI * s) / 0.05)); }); }),
  // Tyres and bodywork
  spray: loop(2.4, 0.1, (t, rate) => swell(hiss(t, rate, ['high', 750], ['low', 5200, 0.6], ['peak', 1500, 0.8, 5], ['low', 7500]), t.rng, 0.25, [3, 7, 11])),
  road: loop(2.4, 0.1, (t, rate) => swell(add(hiss(t, rate, ['low', 210]), hiss(t, rate, ['band', 480, 1.2]), 0.8), t.rng, 0.2, [3, 5])),
  skid: loop(2, 0.13, (t, rate) => { drone(t, 1580, [1, 0.45, 0.35, 0.16, 0.08], 0.3, [[3, 9], [7, 5], [17, 1.6], [43, 0.5]]); drone(t, 2090, [0.6, 0.3, 0.14], 0.2, [[2, 11], [9, 5], [23, 1.4]]); swell(t.x, t.rng, 0.45, [5, 13, 21, 34]); add(t.x, hiss(t, rate, ['band', 1900, 0.8], ['low', 5200]), 0.55); }),
  dirt: loop(2, 0.11, (t, rate) => { t.scatter(150, (at, e) => t.puff(at, t.r(0.006, 0.025), 0.2 + e * 1.3, t.r(500, 2600), 500, 1)); add(t.x, hiss(t, rate, ['band', 620, 0.6], ['low', 2600]), 0.5); }),
  scrape: loop(1.6, 0.14, (t, rate) => { const x = hiss(t, rate, ['high', 500]); const grab = new Float32Array(t.n); t.scatter(48, (at, e) => { const s = Math.round(at * rate); for (let i = 0; i < rate * 0.03; i++) grab[(s + i) % t.n] += (0.3 + e) * Math.exp(-i / (rate * 0.007)); }); for (let i = 0; i < t.n; i++) x[i] *= 0.12 + grab[i]; for (const [f, a] of [[870, 1], [1650, 0.9], [2720, 0.8], [4300, 0.5]]) add(t.x, filter(x.slice(), rate, 'band', f, 9, true), a * 2); add(t.x, x, 0.25); }),
  // Vehicles
  siren: loop(1.24, 0.17, (t, rate) => { const half = t.n / 2; for (const [k, f] of [[0, 440], [1, 577]]) { const turns = Math.round((f * half) / rate); const h = wave(blare(f, 12, 1700)); for (let i = 0; i < half; i++) t.x[k * half + i] += read(h, (turns * i) / half) * Math.min(1, i / rate / 0.012, (half - i) / rate / 0.018); } }),
  horn: loop(1, 0.17, (t) => { drone(t, 415, blare(415), 0.3, [[31, 0.05]]); drone(t, 523, blare(523, 11), 0.28, [[37, 0.05]]); }),
  hornlow: loop(1, 0.19, (t) => { for (const f of [185, 233, 277]) drone(t, f, blare(f, 22, 1200), 0.25, [[29, 0.06]]); }),
  rotor: loop(1, 0.15, (t, rate) => { for (let k = 0; k < 14; k++) { const a = k % 2 ? 0.8 : 1; t.thump(k / 14, 118, 58, 0.06, a * 1.6); t.puff(k / 14, 0.05, a * 1.8, 850, 300, 0.7, 'low', 0.006); } const w = hiss(t, rate, ['band', 1500, 0.6]); for (let i = 0; i < t.n; i++) w[i] *= 0.5 + 0.5 * Math.cos((TAU * 14 * i) / t.n); add(t.x, w, 0.3); drone(t, 870, [1, 0.3], 0.04); drone(t, 2480, [1, 0.4], 0.035, [[3, 0.6]]); }),
  jet: loop(2, 0.13, (t, rate) => { add(t.x, swell(hiss(t, rate, ['high', 700], ['low', 4800, 0.6]), t.rng, 0.4, [23, 37, 41]), 1); t.scatter(110, (at, e) => t.puff(at, t.r(0.005, 0.02), e * 1.8, t.r(900, 3600), 900, 1)); }),
  tram: loop(2, 0.12, (t, rate) => { drone(t, 262, [1, 0.6, 0.3, 0.25, 0.1, 0.12], 0.16, [[5, 0.5]]); drone(t, 2090, [1, 0.2], 0.05, [[3, 1.5]]); add(t.x, hiss(t, rate, ['band', 460, 0.7], ['low', 1500]), 0.8); for (const at of [0.2, 0.33, 1.2, 1.33]) { t.thump(at, 150, 78, 0.07, 0.7); t.ring(at, [[620, 0.05, 1], [1450, 0.03, 0.5]], 0.18); } }),
  winch: loop(2, 0.07, (t, rate) => { drone(t, 194, [1, 0.5, 0.4, 0.3, 0.15, 0.2, 0.1], 0.4, [[6, 0.3]]); drone(t, 1466, [0.6, 0.2], 0.12, [[10, 0.4]]); add(t.x, hiss(t, rate, ['band', 420, 0.6]), 0.5); for (let k = 0; k < 14; k++) t.ring(k / 7, [[t.r(900, 1500), 0.03, 1], [2300, 0.015, 0.5]], 0.1); }),
  ticks: loop(1, 0.05, (t) => { for (let k = 0; k < 22; k++) t.ring(k / 22, [[t.r(3300, 3900), 0.014, 1], [5700, 0.009, 0.6], [1500, 0.012, 0.4]], t.r(0.6, 1)); }),
  gears: loop(1, 0.05, (t) => { drone(t, 640, [1, 0.35, 0.3, 0.1], 0.5, [[8, 0.35], [16, 0.2]]); drone(t, 1010, [0.5, 0.2], 0.4, [[8, 0.3]]); }),
  fire: loop(2.5, 0.13, (t, rate) => { add(t.x, swell(hiss(t, rate, ['low', 380], ['low', 700]), t.rng, 0.6, [7, 11, 17]), 1); t.scatter(34, (at, e) => t.puff(at, t.r(0.003, 0.018), e * 2.6, t.r(1200, 5200), 1500, 1.2)); }),
};
