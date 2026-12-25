// People mumble. Text is turned into rough speech sounds and spoken by a small model of a throat:
// a buzz or a hiss, shaped by resonances that slide from sound to sound. You will nearly understand them.
import { comb, level, radiate } from './dsp.js';
import { makeRng } from '../core/util.js';

// pitch in Hz. tract: size of the head, above 1 is smaller. range: how much the voice sings. rough: how much it creaks.
export const CAST = {
  S: { pitch: 205, tract: 1.07, range: 0.9, speed: 1, breath: 0.14, rough: 0.05 },
  R: { pitch: 112, tract: 0.94, range: 1.1, speed: 1, breath: 0.1, rough: 0.04 },
  F: { pitch: 238, tract: 1.15, range: 1.4, speed: 1.1, breath: 0.12, rough: 0.01 },
  K: { pitch: 165, tract: 1, range: 0, speed: 0.98, breath: 0.02, rough: 0, robot: true },
  W: { pitch: 96, tract: 0.9, range: 0.7, speed: 0.94, breath: 0.08, rough: 0.02 },
};
// A stranger in the street always keeps the same voice.
export function stranger(id) {
  const r = makeRng(id * 7919 + 13); const high = r.chance(0.5);
  return { pitch: high ? r.range(175, 255) : r.range(88, 140), tract: high ? r.range(1.04, 1.18) : r.range(0.88, 1), range: r.range(0.8, 1.6), speed: r.range(0.95, 1.2), breath: r.range(0.06, 0.2), rough: r.range(0, 0.05) };
}

// The first three resonances of each vowel. Two letters in a row can slide from one to the other.
const V = { a: [740, 1250, 2550], e: [540, 1830, 2500], i: [390, 2050, 2650], o: [560, 900, 2450], u: [610, 1180, 2420], I: [290, 2260, 2950], U: [330, 900, 2280], O: [450, 780, 2450] };
const PAIRS = { ee: 'I', ea: 'I', ie: 'I', ei: 'aI', oo: 'U', ou: 'aU', ow: 'aU', ai: 'eI', ay: 'eI', oa: 'O', oi: 'oI', oy: 'oI', au: 'O', aw: 'O', ue: 'U', ew: 'IU', ey: 'I' };
// Voiced sounds that are not vowels: resonances and strength.
const HUM = { m: [260, 1000, 2200, 0.4], n: [270, 1450, 2350, 0.4], l: [360, 1150, 2650, 0.6], r: [340, 1150, 1600, 0.6], w: [310, 680, 2250, 0.55], y: [290, 2150, 2850, 0.55], v: [280, 1150, 2350, 0.35], z: [280, 1500, 2500, 0.3], j: [290, 1900, 2600, 0.3] };
// Hisses and puffs of air: pitch of the noise, strength, seconds.
const AIR = { s: [5600, 0.5, 0.085], z: [5400, 0.25, 0.06], f: [4300, 0.2, 0.075], v: [4000, 0.08, 0.05], x: [5400, 0.4, 0.08], h: [1500, 0.16, 0.05], S: [2700, 0.5, 0.085], T: [5200, 0.14, 0.06], j: [2700, 0.3, 0.05] };
const STOP = { p: [900, 0.35], b: [700, 0.2], t: [4300, 0.45], d: [3600, 0.25], k: [1900, 0.45], c: [1900, 0.45], q: [1700, 0.4], g: [1600, 0.25], C: [2800, 0.5] };

// [seconds, buzz, hiss, pitch of the hiss, three resonances, tune]
function sounds(text, c, rnd) {
  const out = []; let f = V.u;
  const put = (secs, buzz, air, at, form, tune = 0) => { out.push([secs / c.speed, buzz, air, at, form, tune]); };
  const words = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[0-9]/g, ' ten ').split(/\s+/).filter(Boolean);
  words.forEach((raw, k) => {
    const word = raw.replace(/[^a-z]/g, '').replace(/([^aeiou])e$/, (m, p) => (raw.length > 3 ? p : m)).replace(/sh/g, 'S').replace(/tch|ch/g, 'C').replace(/th/g, 'T').replace(/ck/g, 'k').replace(/ph/g, 'f').replace(/wh/g, 'w').replace(/kn/g, 'n').replace(/igh/g, 'ai').replace(/(.)\1(?<![eo])/g, '$1');
    const last = k === words.length - 1; const end = /[.!?]["')]*$/.exec(raw)?.[0][0]; let first = word.length > 3 || end;
    for (let i = 0; i < word.length; i++) {
      const pair = PAIRS[word.slice(i, i + 2)]; const ch = word[i];
      if (pair || (V[ch] && ch !== 'y')) {
        if (pair) i++;
        const tail = end && !/[aeiou]/.test(word.slice(i + 1));
        const tune = (first ? 0.16 : 0) + (rnd.next() - 0.5) * 0.12 + (tail ? (end === '?' ? 0.42 : end === '!' ? 0.1 : -0.2) : 0);
        const long = (first ? 0.1 : 0.072) * (tail ? 1.45 : 1); const seq = pair ?? ch;
        for (const q of seq) { f = V[q]; put((long * (pair ? 1.25 : 1)) / seq.length, first ? 1 : 0.8, 0, 0, f, tune); }
        first = false;
      } else if (STOP[ch]) { const soft = 'bdg'.includes(ch); put(0.034, soft ? 0.14 : 0, 0, 0, [220, f[1], f[2]]); put(ch === 'C' ? 0.05 : 0.016, soft ? 0.3 : 0, STOP[ch][1], STOP[ch][0], f); } else if (HUM[ch] && !AIR[ch]) put(0.056, HUM[ch][3], 0, 0, f = HUM[ch]);
      else if (AIR[ch]) put(AIR[ch][2], HUM[ch]?.[3] ?? 0, AIR[ch][1], AIR[ch][0], HUM[ch] ?? f);
    }
    if (last || end) put(end && !last ? 0.24 : 0.05, 0, 0, 0, f); else if (/[,:;]$/.test(raw)) put(0.15, 0, 0, 0, f); else put(0.012, 0.1, 0, 0, f);
  });
  return out;
}

// Works out a line one sound at a time, so that it can be spread over many frames. Says how many samples are done, and returns them all at the end.
export function* utter(text, who, rate) {
  const c = typeof who === 'string' ? CAST[who] ?? CAST.S : who;
  let seed = 7; for (const ch of text) seed = (seed * 31 + ch.codePointAt(0)) >>> 0;
  const rnd = makeRng(seed); const list = sounds(text, c, rnd);
  const total = list.reduce((a, s) => a + s[0], 0) + 0.04; const x = new Float32Array(Math.ceil(total * rate));
  const form = [500, 1500, 2500, 3550 * c.tract]; const wide = [80, 100, 150, 280]; const A = [0, 0, 0, 0]; const B = [0, 0, 0, 0]; const C = [0, 0, 0, 0]; const y1 = [0, 0, 0, 0]; const y2 = [0, 0, 0, 0];
  const quick = 1 - Math.exp(-1 / (0.005 * rate)); const glide = 1 - Math.exp(-16 / (0.017 * rate)); const tuneK = 1 - Math.exp(-16 / (0.035 * rate));
  let buzz = 0; let air = 0; let tune = 0; let phase = 0; let creak = 1; let was = 0; let n1 = 0; let n2 = 0; let na = 0; let nb = 0; let nc = 0; let o = 0; let f0 = c.pitch;
  const sentence = text.length > 1 ? x.length : 1;
  for (const [secs, wantBuzz, wantAir, at, want, wantTune] of list) {
    if (at) { const w = (2 * Math.PI * Math.min(at * c.tract, rate * 0.42)) / rate; const q = Math.exp(-w / 5); nb = 2 * q * Math.cos(w); nc = -q * q; na = (1 - q) * 1.6; }
    for (let i = Math.round(secs * rate); i > 0 && o < x.length; i--, o++) {
      if (o % 16 === 0) {
        tune += (wantTune - tune) * tuneK;
        f0 = c.robot ? c.pitch * (1 + 0.06 * Math.sign(Math.round(wantTune * 6))) : c.pitch * (1 + c.range * (tune + 0.09 - (0.2 * o) / sentence + 0.012 * Math.sin(o / rate * 33)));
        for (let k = 0; k < 4; k++) { if (k < 3) form[k] += (want[k] * c.tract - form[k]) * glide; const r = Math.exp((-Math.PI * wide[k]) / rate); C[k] = -r * r; B[k] = 2 * r * Math.cos((2 * Math.PI * Math.min(form[k], rate * 0.45)) / rate); A[k] = 1 - B[k] - C[k]; }
      }
      buzz += (wantBuzz - buzz) * quick; air += (wantAir - air) * quick;
      phase += (f0 * creak) / rate; if (phase >= 1) { phase -= 1; creak = 1 + (rnd.next() - 0.5) * (c.rough + 0.012); }
      // The vocal cords open slowly and clap shut.
      const flow = phase < 0.42 ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.42) : phase < 0.58 ? Math.cos((Math.PI * (phase - 0.42)) / 0.32) : 0;
      const h = rnd.next() * 2 - 1; let v = (flow - was) * 9 * buzz + h * (c.breath * 0.35 * flow * buzz + (at < 2000 ? air * 0.5 : 0)); was = flow;
      for (let k = 0; k < 4; k++) { v = A[k] * v + B[k] * y1[k] + C[k] * y2[k]; y2[k] = y1[k]; y1[k] = v; }
      const z = na * h * air + nb * n1 + nc * n2; n2 = n1; n1 = z;
      x[o] = v + z * 0.55;
    }
    yield o;
  }
  if (c.robot) { comb(x, rate, 1 / c.pitch, 0.6, 5000); yield o; } // an organ pipe that has learned to talk
  radiate(x, rate, 1300); yield o; level(x, rate, 0.13); yield o;
  const up = Math.round(rate * 0.008); for (let i = 0; i < up && i < x.length; i++) { x[i] *= i / up; x[x.length - 1 - i] *= i / up; }
  return x;
}

// The same in one go.
export function speech(text, who, rate) { const work = utter(text, who, rate); let r; do r = work.next(); while (!r.done); return r.value; }
