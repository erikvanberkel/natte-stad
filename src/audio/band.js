// The band of 1985. Each instrument is recorded at a few pitches; the notes in between are played a little faster or slower.
import { filter, hz, sweep } from './dsp.js';
import { Tape, finish } from './tape.js';

const TAU = Math.PI * 2; const { exp, min, max } = Math;
// wide: recorded twice, once for each ear, and never quite the same. side is -1 on the left, 1 on the right, 0 if there is only one.
const takes = (wide, take) => (wide ? [take(-1), take(1)] : take(0));
// tail: how slowly a note dies away once the key is let go, in seconds.
const pitched = (notes, secs, vol, record, o = {}) => ({ notes, ...o, make(rate, rng, n) { return takes(o.wide, (side) => { const t = new Tape(rate, rng, secs); record(t, hz(n), side); return finish(t.x, rate, vol); }); } });
const drum = (secs, vol, record, o = {}) => ({ ...o, make(rate, rng) { return takes(o.wide, (side) => { const t = new Tape(rate, rng, secs); record(t, side); return finish(t.x, rate, vol); }); } });
// The same wave is the same list, so that its turn is worked out only once.
const drawn = new Map(); const draw = (kind, n, slope, a) => { const key = `${kind} ${n} ${slope}`; if (!drawn.has(key)) drawn.set(key, Array.from({ length: n }, (_, k) => a(k) * (k + 1) ** -slope)); return drawn.get(key); };
const saw = (f, top, slope = 1) => draw('saw', max(1, Math.floor(top / f)), slope, () => 1);
const square = (f, top) => draw('square', max(1, Math.floor(top / f)), 1, (k) => 1 - (k % 2));
// Several players on one note, none of them exactly in tune.
const crowd = (t, f, tones, cents, secs, up, down, bend = () => 0) => { for (const c of cents) t.note(0, secs, tones, (s) => f * 2 ** ((c + bend(s)) / 1200), (s) => min(1, s / up) * min(1, max(0, secs - s) / down)); };
// The sound of the decade: a drum in a stone hall, and somebody who slams the door on it.
const hall = (t, secs, gain, top) => {
  const { rate, rng } = t; const x = new Float32Array(Math.round((secs + 0.012) * rate)); for (let i = 0; i < x.length; i++) x[i] = (rng.next() * 2 - 1) * gain * exp((-0.9 * i) / rate / secs) * min(1, i / (rate * 0.012));
  filter(x, rate, 'high', 260, 0.7); filter(x, rate, 'low', top, 0.7); const shut = rate * 0.012; for (let i = 0; i < x.length; i++) t.x[i] += x[i] * min(1, (x.length - i) / shut);
};
// Six bad oscillators and a filter: the metal in a drum computer.
const metal = (t, secs, dull) => { for (const f of [2053, 3044, 3696, 5227, 5400, 8010]) t.note(0, secs, square(f, 15000), () => f, (s) => 0.2 * exp(-s * dull)); t.puff(0, secs, 0.5, 9000, 9000, 0.8, 'high'); filter(t.x, t.rate, 'high', 6800, 0.8); filter(t.x, t.rate, 'high', 6800, 0.7); };

export const BAND = {
  // Keys. The glass piano is the one of every slow song of the decade.
  tines: pitched([50, 57, 64], 2.6, 0.1, (t, f, side) => {
    t.fm(0, 2.6, f * (1 + side * 0.0011), 1, (s) => 0.2 * exp(-s * 1.5), (s) => exp(-s * 1.6)); t.fm(0, 2.2, f * (1 - side * 0.0017), 1, (s) => 0.1 * exp(-s * 2), (s) => 0.55 * exp(-s * 2.1));
    if (f * 14 < 13000) t.fm(0, 0.8, f, 14, (s) => 0.1 * exp(-s * 9), (s) => 0.4 * exp(-s * 6));
  }, { wide: true, tail: 0.12 }),
  chime: pitched([67, 74, 81, 88], 1.9, 0.09, (t, f, side) => { t.ring(0, [[f * (1 + side * 0.0008), 1.9, 1], [f * 2 * (1 - side * 0.0011), 1, 0.25]]); t.fm(0, 1.2, f * (1 + side * 0.001), 3.5, (s) => 0.2 * exp(-s * 4), (s) => 0.55 * exp(-s * 4.5)); }, { wide: true, tail: 0.25 }),
  pad: pitched([53, 60, 67], 3.9, 0.075, (t, f, side) => { crowd(t, f, saw(f, 4200, 1.25), [-8 + side * 3, 7 + side * 3], 3.9, 0.22, 0.3); crowd(t, f * 2, saw(f * 2, 4200, 1.5), [side * 5], 3.9, 0.5, 0.3); filter(t.x, t.rate, 'high', 230, 0.6); }, { wide: true, tail: 0.22 }),
  horns: pitched([61, 67, 73], 1.3, 0.11, (t, f, side) => { crowd(t, f, saw(f, 11000), [-8 + side * 2, 7 + side * 3], 1.3, 0.008, 0.1, (s) => -40 * exp(-s / 0.03)); sweep(t.x, t.rate, (s) => 900 + f + 5200 * min(1, s / 0.035) * exp(-s * 2.6), 0.9); }, { wide: true, tail: 0.07 }),
  // Tunes
  lead: pitched([62, 69, 76, 83], 1.9, 0.1, (t, f) => { crowd(t, f, saw(f, 9000), [-6, 6], 1.9, 0.006, 0.08, (s) => 11 * Math.sin(TAU * 5.4 * s) * min(1, max(0, s - 0.22) * 4)); crowd(t, f, square(f, 7000), [1], 1.9, 0.006, 0.08); sweep(t.x, t.rate, (s) => 1500 + f * 1.5 + 3200 * exp(-s * 5), 1.1); }, { tail: 0.08 }),
  sax: pitched([58, 63, 68, 73, 78, 83], 2.5, 0.105, (t, f) => {
    // Scoops up into the note, then holds it still for a moment before it starts to shake.
    const reed = Array.from({ length: Math.floor(9500 / f) }, (_, k) => (k + 1) ** -0.75 * (k === 0 ? 0.7 : 1)); t.note(0, 2.5, reed, (s) => f * 2 ** ((-85 * exp(-s / 0.035) + 17 * Math.sin(TAU * 5.1 * s) * min(1, max(0, s - 0.35) * 2.5)) / 1200), (s) => min(1, s / 0.028) * (0.78 + 0.22 * exp(-s * 9) + 0.12 * min(1, s)) * min(1, (2.5 - s) / 0.1));
    t.puff(0, 0.09, 0.5, 2600, 1700, 0.8, 'band', 0.012); t.puff(0, 2.5, 0.09, 3000, 2600, 0.7, 'band', 0.05);
    // The same horn for every note, so its own ring stays where it is while the notes move.
    for (const [at, q, up] of [[560, 1.3, 7], [1350, 1.8, 6], [2900, 1.6, 3]]) filter(t.x, t.rate, 'peak', at, q, false, up); filter(t.x, t.rate, 'high', 170, 0.7); sweep(t.x, t.rate, (s) => 900 + f + 3000 * min(1, s / 0.05) * (0.75 + 0.25 * exp(-s * 6)), 0.75);
  }, { tail: 0.07 }),
  pluck: pitched([57, 64, 71, 78, 85], 0.55, 0.095, (t, f) => { crowd(t, f, saw(f, 10000), [-5, 5], 0.55, 0.003, 0.1); sweep(t.x, t.rate, (s) => 350 + f + 5000 * exp(-s * 16), 1.8); for (let i = 0; i < t.n; i++) t.x[i] *= exp((-4 * i) / t.rate); }, { tail: 0.06 }),
  // Underneath
  bass: pitched([28, 35, 42, 49, 56], 0.6, 0.09, (t, f) => { crowd(t, f, saw(f, 7000), [-5, 4], 0.6, 0.002, 0.06); crowd(t, f, square(f, 5000), [0], 0.6, 0.002, 0.06); sweep(t.x, t.rate, (s) => 170 + f + 3400 * exp(-s * 17), 2.2); }, { tail: 0.025 }),
  deep: pitched([31, 38, 45], 2.4, 0.08, (t, f) => { t.fm(0, 2.4, f, 1, (s) => 0.13 + 0.22 * exp(-s * 5), (s) => exp(-s * 0.9)); t.fm(0, 0.5, f, 3, (s) => 0.12 * exp(-s * 14), (s) => 0.3 * exp(-s * 9)); }, { tail: 0.06 }),
  crunch: pitched([45, 52], 1.3, 0.1, (t, f, side) => {
    // One finger, three strings, and an amplifier that has had enough.
    for (const [k, c, a] of [[1, 3, 1], [1.4983, -4, 0.9], [2, 5, 0.7]]) t.note(0, 1.3, saw(f * k, 5000, 0.8), () => f * k * 2 ** ((c * (side || 1)) / 1200), (s) => a * min(1, s / 0.003) * exp(-s * 1.1));
    const { x, rate } = t; filter(x, rate, 'high', 110, 0.7); for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 3.2); filter(x, rate, 'peak', 2100, 1, false, 4); filter(x, rate, 'low', 4300, 0.8); filter(x, rate, 'low', 5200, 0.7);
  }, { wide: true, loose: true, tail: 0.04 }),
  // A whole orchestra on one key of a sampler that cost as much as a house.
  hit: pitched([52, 59, 64], 0.85, 0.13, (t, f, side) => { for (const [k, a] of [[0.5, 0.8], [1, 1], [1.5, 0.35], [2, 0.8], [4, 0.45]]) for (const c of [-13, 12]) t.note(0, 0.85, saw(f * k, 7000, 0.9), (s) => f * k * 2 ** ((c + side * 4 - 25 * exp(-s / 0.02)) / 1200), (s) => a * min(1, s / 0.006) * exp(-s * 4.2)); t.thump(0, 150, 62, 0.4, 3); t.puff(0, 0.25, 2.2, 5000, 1800, 0.6); sweep(t.x, t.rate, (s) => 700 + 7000 * exp(-s * 4), 0.8); }, { wide: true, loose: true, tail: 0.12 }),
  // Drums, by computer
  kick: drum(0.3, 0.155, (t) => { t.thump(0, 190, 50, 0.27, 1.2); t.puff(0, 0.009, 1.1, 3800, 2200, 0.7); t.puff(0, 0.07, 0.35, 900, 300, 0.7, 'low'); }),
  snare: drum(0.42, 0.15, (t) => { t.thump(0, 330, 178, 0.17, 1.1); t.ring(0, [[286, 0.12, 0.5]]); t.puff(0, 0.15, 1.5, 3200, 2000, 0.6); t.puff(0, 0.07, 0.6, 6500, 6000, 0.7, 'high'); hall(t, 0.26, 1.9, 6000); }, { wide: true }),
  tom: pitched([40, 47, 54], 0.42, 0.15, (t, f) => { t.thump(0, f * 2.1, f, 0.34, 1.5); t.puff(0, 0.03, 0.9, 1800, 900, 0.7); hall(t, 0.33, 2.4, 2600); }, { wide: true, loose: true }),
  clap: drum(0.34, 0.12, (t) => { for (const at of [0, 0.011, 0.022]) t.puff(at, 0.012, 1, 1500, 1200, 1); t.puff(0.032, 0.2, 0.9, 1500, 1100, 0.9); hall(t, 0.18, 0.4, 6500); }, { wide: true }),
  hat: drum(0.07, 0.095, (t) => metal(t, 0.06, 70)),
  open: drum(0.3, 0.09, (t) => metal(t, 0.28, 11)),
  shaker: drum(0.1, 0.06, (t) => t.puff(0, 0.07, 1, 6800, 6400, 1.2, 'band', 0.022)),
  rim: drum(0.08, 0.08, (t) => t.ring(0, [[1700, 0.03, 1], [820, 0.045, 0.7], [2900, 0.02, 0.4]])),
  cowbell: drum(0.32, 0.09, (t) => { for (const f of [540, 800]) t.note(0, 0.32, square(f, 9000), () => f, (s) => 0.35 * exp(-s * 40) + 0.3 * exp(-s * 11)); filter(t.x, t.rate, 'band', 1100, 0.6); }),
  pew: drum(0.4, 0.09, (t) => t.thump(0, 1500, 150, 0.38, 1)), // no disco without it
  cymbal: drum(1.8, 0.09, (t) => { t.puff(0, 1.75, 1, 5600, 5200, 0.6, 'high'); for (let k = 0; k < 9; k++) t.ring(0, [[t.r(2400, 9000), t.r(0.4, 1.4), 0.1]]); }),
  shout: {}, // Rinus, recorded: see voice.js
};

// Which recording to use for note n, and how many semitones to bend it.
export function reach(play, n) {
  const { notes } = BAND[play]; if (!notes) return { key: play, shift: 0 };
  let best = notes[0]; for (const k of notes) if (Math.abs(k - n) < Math.abs(best - n)) best = k;
  return { key: `${play} ${best}`, shift: n - best };
}
