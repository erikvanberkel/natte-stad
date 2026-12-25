// The band. Each instrument is recorded at a few pitches; the notes in between are played a little faster or slower.
import { filter, hz } from './dsp.js';
import { brass } from './samples.js';
import { Tape, finish } from './tape.js';
import { CAST, speech } from './voice.js';

const TAU = Math.PI * 2;
const pitched = (notes, secs, vol, record, o = {}) => ({ notes, ...o, make(rate, rng, n) { const t = new Tape(rate, rng, secs); record(t, hz(n), n); return finish(t.x, rate, vol); } });
const drum = (secs, vol, record, after = (x) => x) => ({ make(rate, rng) { const t = new Tape(rate, rng, secs); record(t); return finish(after(t.x, rate), rate, vol); } });
const saw = (f, top, slope = 1) => Array.from({ length: Math.max(1, Math.floor(top / f)) }, (_, k) => (k + 1) ** -slope);
// Several players on one note, none of them exactly in tune.
const crowd = (t, f, tones, cents, secs, up, down, bend = () => 0) => { for (const c of cents) t.note(0, secs, tones, (s) => f * 2 ** ((c + bend(s)) / 1200), (s) => Math.min(1, s / up) * Math.min(1, Math.max(0, secs - s) / down)); };

export const BAND = {
  // Warm and wet
  rhodes: pitched([48, 55, 62, 69, 76], 2.6, 0.1, (t, f) => t.ring(0, [[f, 2.6, 1], [f * 1.0025, 2.2, 0.4], [f * 2, 1.3, 0.2], [f * 3, 0.8, 0.08], [f * 7.02, 0.16, 0.1], [f * 13.9, 0.07, 0.06]])),
  upright: pitched([33, 40, 47], 1.4, 0.075, (t, f) => { t.ring(0, [[f, 1.4, 1], [f * 2, 0.9, 0.55], [f * 3, 0.55, 0.35], [f * 4, 0.4, 0.2], [f * 5, 0.3, 0.12], [f * 6, 0.2, 0.08]]); t.puff(0, 0.025, 0.5, 1100, 500, 0.7, 'low'); }),
  vibes: pitched([64, 71, 78], 2.4, 0.1, (t, f) => t.ring(0, [[f, 2.4, 1], [f * 1.0015, 2.2, 0.35], [f * 4, 0.6, 0.2], [f * 9.9, 0.1, 0.06]])),
  // Cheerful, below sea level
  accordion: pitched([55, 62, 69, 76, 83], 1.3, 0.09, (t, f) => crowd(t, f, [1, 0.85, 0.9, 0.6, 0.55, 0.5, 0.3, 0.3, 0.25, 0.2, 0.15, 0.12].slice(0, Math.floor(9000 / f)), [-9, 0, 8], 1.3, 0.03, 0.05)),
  whistle: pitched([67, 74, 81], 1.3, 0.09, (t, f) => { t.note(0, 1.3, [1, 0.07, 0.03], (s) => f * (1 - 0.05 * Math.exp(-s / 0.025)) * (1 + 0.009 * Math.sin(TAU * 5.6 * s) * Math.min(1, Math.max(0, s - 0.15) * 5)), (s) => Math.min(1, s / 0.03) * Math.min(1, Math.max(0, 1.3 - s) / 0.08)); t.puff(0, 1.2, 0.1, f, f, 7, 'band', 0.03); }),
  glock: pitched([72, 79, 84], 1.1, 0.08, (t, f) => t.ring(0, [[f, 1.1, 1], [f * 2.76, 0.4, 0.4], [f * 5.4, 0.15, 0.2]])),
  // Harder
  lead: pitched([64, 70, 76, 82], 0.9, 0.1, (t, f) => crowd(t, f, saw(f, 8500), [-16, -7, 0, 6, 15], 0.9, 0.004, 0.05)),
  hoover: pitched([40, 47, 54, 60], 0.5, 0.11, (t, f) => { crowd(t, f, saw(f, 6500, 0.9), [-22, 0, 19], 0.5, 0.005, 0.05, (s) => -700 * Math.exp(-s / 0.022)); crowd(t, f / 2, saw(f / 2, 2500), [4], 0.5, 0.005, 0.05, (s) => -700 * Math.exp(-s / 0.022)); }, { loose: true }),
  // Trouble
  drive: pitched([28, 35, 42], 0.45, 0.085, (t, f) => { crowd(t, f, saw(f, 900), [-6, 5], 0.45, 0.004, 0.08); t.puff(0, 0.02, 0.6, 900, 400, 0.7, 'low'); }),
  pizz: pitched([50, 57, 64, 71], 0.45, 0.1, (t, f) => { t.ring(0, [[f, 0.42, 1], [f * 2, 0.26, 0.5], [f * 3, 0.18, 0.3], [f * 4, 0.12, 0.18], [f * 5, 0.09, 0.1]]); t.puff(0, 0.012, 0.5, 2500, 1200, 0.8); }),
  strings: pitched([57, 64, 71, 78], 1.6, 0.08, (t, f) => crowd(t, f, saw(f, 5200, 1.1), [-11, 0, 9], 1.6, 0.035, 0.12)),
  stab: pitched([60, 65, 70, 75], 0.5, 0.11, (t, f, n) => brass(t, 0, n, 0.47, 0.8, { open: (s) => 0.35 + 0.65 * Math.exp(-s * 7) })),
  // Drums
  kick: drum(0.3, 0.1, (t) => { t.thump(0, 135, 46, 0.28, 1.2); t.puff(0, 0.008, 1, 3500, 2000, 0.7); }),
  gabber: drum(0.34, 0.2, (t) => { t.thump(0, 290, 41, 0.33, 1); t.puff(0, 0.01, 0.5, 5000, 2500, 0.7); }, (x, rate) => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] = Math.tanh((x[i] / p) * 8 + 0.15) * Math.min(1, (x.length - i) / 900); return filter(x, rate, 'low', 4200, 0.7); }),
  snare: drum(0.22, 0.13, (t) => { t.ring(0, [[188, 0.14, 1], [331, 0.1, 0.6]], 0.6); t.puff(0, 0.18, 1.6, 2400, 1700, 0.6); t.puff(0, 0.1, 0.5, 6500, 6000, 0.7, 'high'); }),
  brush: drum(0.2, 0.08, (t) => t.puff(0, 0.18, 1, 3200, 2500, 0.5, 'band', 0.012)),
  rim: drum(0.08, 0.08, (t) => t.ring(0, [[1700, 0.03, 1], [820, 0.045, 0.7], [2900, 0.02, 0.4]])),
  clap: drum(0.26, 0.12, (t) => { for (const at of [0, 0.011, 0.023]) t.puff(at, 0.012, 1, 1500, 1200, 1); t.puff(0.033, 0.2, 1, 1500, 1100, 0.9); }),
  hat: drum(0.07, 0.07, (t) => t.puff(0, 0.05, 1, 8500, 8500, 0.8, 'high')),
  open: drum(0.3, 0.07, (t) => t.puff(0, 0.28, 1, 7800, 7600, 0.8, 'high')),
  shaker: drum(0.1, 0.06, (t) => t.puff(0, 0.07, 1, 6800, 6400, 1.2, 'band', 0.022)),
  tick: drum(0.05, 0.05, (t) => t.ring(0, [[3200, 0.025, 1], [5100, 0.014, 0.6]])),
  cymbal: drum(1.8, 0.09, (t) => { t.puff(0, 1.75, 1, 5600, 5200, 0.6, 'high'); for (let k = 0; k < 9; k++) t.ring(0, [[t.r(2400, 9000), t.r(0.4, 1.4), 0.1]]); }),
  taiko: drum(0.7, 0.16, (t) => { t.thump(0, 104, 50, 0.62, 1.3); t.puff(0, 0.05, 1.4, 500, 250, 0.7, 'low'); t.ring(0, [[156, 0.25, 0.4], [231, 0.16, 0.25]]); }),
  dust: drum(0.6, 0.03, (t) => t.scatter(26, (at, e) => t.puff(Math.min(at, 0.55), 0.003, e, t.r(1500, 6000), 2500, 1), 0, 0.55)),
  shout: { make: (rate) => speech('Harder!', { ...CAST.R, pitch: 150, range: 2.2 }, rate) },
};

// Which recording to use for note n, and how many semitones to bend it.
export function reach(play, n) {
  const { notes } = BAND[play]; if (!notes) return { key: play, shift: 0 };
  let best = notes[0]; for (const k of notes) if (Math.abs(k - n) < Math.abs(best - n)) best = k;
  return { key: `${play} ${best}`, shift: n - best };
}
