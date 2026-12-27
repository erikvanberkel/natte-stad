// What the effects and the band are recorded on: struck metal, falling notes, breaths of noise.
import { filter } from './dsp.js';

const TAU = Math.PI * 2;
// One turn of a wave with these harmonics, looked up instead of worked out again for every sample.
const TURN = 2048; const SINE = [1];
const known = new WeakMap(); const ROUND = Float64Array.from({ length: TURN }, (_, i) => Math.sin((TAU * i) / TURN));
export const wave = (tones) => { if (known.has(tones)) return known.get(tones); const w = new Float32Array(TURN + 1); known.set(tones, w); tones.forEach((a, k) => { if (a) for (let i = 0, j = 0; i <= TURN; i++, j = (j + k + 1) % TURN) w[i] += a * ROUND[j]; }); return w; };
export const read = (w, turn) => { const p = (turn - Math.floor(turn)) * TURN; const i = p | 0; return w[i] + (w[i + 1] - w[i]) * (p - i); };

// A strip of tape to record on. Times in seconds. On a loop, whatever runs off the end comes in at the start.
export class Tape {
  constructor(rate, rng, secs, loop = false) { this.rate = rate; this.rng = rng; this.loop = loop; this.x = new Float32Array(Math.round(secs * rate)); this.n = this.x.length; }
  r(a, b) { return this.rng.range(a, b); }
  // Struck metal, glass, wood: [pitch in Hz, seconds until it is gone, strength] for each tone in it.
  ring(at, tones, gain = 1) {
    const { x, n, rate } = this; const s = Math.round(at * rate);
    for (const [f, secs, a] of tones) {
      if (f > rate * 0.46) continue;
      const len = Math.round(secs * rate); const q = Math.exp(-6.9 / len); const w = (TAU * f) / rate;
      const k = 2 * q * Math.cos(w); let p = 0; let y = a * gain * q * Math.sin(w);
      for (let i = 1; i < len; i++) { const j = s + i; if (j < n) x[j] += y; else if (this.loop) x[j % n] += y; else break; const z = k * y - q * q * p; p = y; y = z; }
    }
  }
  // A note that drops from f0 to f1: drums, doors, bodies.
  thump(at, f0, f1, secs, gain = 1) {
    const { x, n, rate } = this; const s = Math.round(at * rate); const len = Math.round(secs * rate); let p = 0;
    for (let i = 0; i < len; i++) { const t = i / len; p += (TAU * (f1 + (f0 - f1) * Math.exp(-t * 7))) / rate; const y = Math.sin(p) * Math.exp(-5 * t) * Math.min(1, (len - i) / 200) * gain; const j = s + i; if (j < n) x[j] += y; else if (this.loop) x[j % n] += y; else break; }
  }
  // A breath of noise through a filter that moves from f0 to f1.
  puff(at, secs, gain, f0, f1 = f0, q = 1, type = 'band', rise = 0.0015) {
    const { x, n, rate, rng } = this; const s = Math.round(at * rate); const len = Math.round(secs * rate); const up = Math.max(1, rise * rate); let a = 0; let b = 0; let g; let c1; let c2; let c3; const k = 1 / q;
    for (let i = 0; i < len; i++) {
      if (i % 24 === 0) { g = Math.tan((Math.PI * Math.min(rate * 0.45, f0 * (f1 / f0) ** (i / len))) / rate); c1 = 1 / (1 + g * (g + k)); c2 = g * c1; c3 = g * c2; }
      const v = rng.next() * 2 - 1; const d = v - b; const band = c1 * a + c2 * d; const low = b + c2 * a + c3 * d; a = 2 * band - a; b = 2 * low - b;
      const y = (type === 'low' ? low : type === 'high' ? v - k * band - low : band * k) * gain * (i < up ? i / up : Math.exp((-6 * (i - up)) / len));
      const j = s + i; if (j < n) x[j] += y; else if (this.loop) x[j % n] += y; else break;
    }
  }
  // A steady note. pitch(t) in Hz and loud(t) follow t in seconds; tones holds the strength of each harmonic.
  note(at, secs, tones, pitch, loud) {
    const { x, n, rate } = this; const s = Math.round(at * rate); const len = Math.round(secs * rate); const w = wave(tones); let p = 0;
    let a = loud(0); let da = 0; let step = 0;
    for (let i = 0; i < len && s + i < n; i++) { if (i % 32 === 0) { step = pitch(i / rate) / rate; da = (loud(Math.min(i + 32, len) / rate) - a) / 32; } p += step; a += da; x[s + i] += read(w, p) * a; }
  }
  // One sine shaking the pitch of another, as in the digital keyboards of 1983. ratio: how many times faster the second one is; deep(t): how hard it shakes, in turns.
  fm(at, secs, f, ratio, deep, loud) {
    const { x, n, rate } = this; const s = Math.round(at * rate); const len = Math.round(secs * rate); const w = wave(SINE); const step = f / rate; let p = 0; let a = loud(0); let da = 0; let d = deep(0); let dd = 0;
    for (let i = 0; i < len && s + i < n; i++) { if (i % 32 === 0) { const t = Math.min(i + 32, len) / rate; da = (loud(t) - a) / 32; dd = (deep(t) - d) / 32; } p += step; a += da; d += dd; x[s + i] += read(w, p + d * read(w, p * ratio)) * a; }
  }
  // Something happening at random moments, so many times a second. e runs 0 to 1, mostly small.
  scatter(perSec, fn, from = 0, to = this.n / this.rate) { const k = Math.round(perSec * (to - from)); for (let i = 0; i < k; i++) { const e = -Math.log(1 - this.r(0, 0.98)) / 3.9; fn(this.r(from, to), e); } }
}

// Takes out the lowest rumble, sets the level by the loudest 40 ms, and closes both ends.
export function finish(x, rate, vol) {
  filter(x, rate, 'high', 26, 0.7);
  const w = Math.round(rate * 0.04); let best = 1e-9; const k = 1 - Math.exp((-TAU * 170) / rate); let low = 0; let s = 0;
  for (let i = 0; i < x.length; i++) { low += k * (x[i] - low); s += (x[i] - low) ** 2; if (i % w === w - 1 || i === x.length - 1) { best = Math.max(best, s / w); s = 0; } }
  const g = vol / Math.sqrt(best); const a = Math.round(rate * 0.0006); const z = Math.round(rate * 0.02);
  for (let i = 0; i < x.length; i++) { const v = x[i] * g; const m = Math.abs(v); x[i] = (m < 0.6 ? v : Math.sign(v) * (0.6 + 0.36 * Math.tanh((m - 0.6) / 0.36))) * Math.min(1, i / a) * Math.min(1, (x.length - 1 - i) / z); }
  let c = 0; for (const v of x) c += v; c /= x.length; for (let i = 0; i < x.length; i++) x[i] -= c * Math.min(1, i / a) * Math.min(1, (x.length - 1 - i) / z);
  return x;
}
