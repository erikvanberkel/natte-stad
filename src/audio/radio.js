// Three stations that play their own songs, and the music of a chase. Everything is written out in steps of a sixteenth.
import { reach } from './band.js';

export const STATIONS = [
  { name: 'Regen FM', line: 'Slow songs for wet windows', bpm: 74, swing: 0.14, vol: 1.86 },
  { name: 'Havenbonk 170', line: 'Harder. No, harder than that', bpm: 170, vol: 0.82 },
  { name: 'Polderpop', line: 'Cheerful, below sea level', bpm: 114, vol: 1.36 },
  { name: 'Radio off', line: 'Just the wipers' },
];
const CHASE = { bpm: 138, vol: 0.88 };
// The same dice for the same bar, so a song is a song and not a shuffle.
const dice = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// Collects what starts on this step. at: a list of steps, or [step, note, length, strength].
const sheet = (s) => {
  const out = [];
  return {
    out,
    beat: (play, steps, v) => { if (steps.includes(s)) out.push({ play, n: null, len: 1, v, part: 'beat' }); },
    line: (play, list, v, part, up = 0) => { for (const [at, n, len, k = 1] of list) if (at === s) out.push({ play, n: n + up, len, v: v * k, part }); },
    chord: (play, list, v, up = 0) => { for (const [at, ns, len, k = 1] of list) if (at === s) for (const n of ns) out.push({ play, n: n + up, len, v: v * k, part: 'chord' }); },
  };
};
const EVEN = [0, 2, 4, 6, 8, 10, 12, 14]; const ALL = Array.from({ length: 16 }, (_, k) => k);

// ---------------------------------------------------------------- Regen FM: root, voicing, fifth
const JAZZ = {
  Dm: [38, [53, 57, 60, 64]], G: [43, [53, 57, 59, 64]], C: [36, [52, 55, 59, 62]], F: [41, [57, 60, 64, 67]], Bb: [34, [50, 53, 57, 60]], Em: [40, [50, 55, 58, 64], 6], A: [33, [49, 55, 58, 65]], Gm: [43, [53, 58, 62, 69]], C7: [36, [52, 58, 62, 69]],
};
const RAIN = [['Dm'], ['G'], ['C'], ['F'], ['Bb'], ['Em', 'A'], ['Dm'], ['Dm', 'A']];
const RAIN_TUNE = [
  [[4, 69, 3], [7, 72, 1], [8, 76, 6]], [[0, 74, 3], [4, 71, 3], [8, 69, 2], [10, 67, 5]], [[2, 71, 2], [4, 74, 2], [8, 67, 6]], [[0, 69, 8], [10, 72, 2], [12, 76, 4]],
  [[0, 77, 3], [4, 74, 2], [6, 72, 6]], [[0, 74, 3], [4, 70, 3], [8, 73, 3], [12, 70, 2]], [[0, 69, 10]], [[2, 65, 2], [4, 69, 3], [8, 67, 3], [12, 64, 4]],
];
const CLOUD = [['Gm'], ['C7'], ['F'], ['Dm'], ['Gm'], ['C7'], ['F'], ['A']];
const CLOUD_TUNE = [
  [[0, 77, 4], [5, 74, 2], [8, 70, 6]], [[0, 72, 3], [4, 76, 3], [8, 74, 6]], [[2, 72, 2], [4, 76, 2], [8, 79, 7]], [[0, 77, 3], [4, 76, 3], [8, 72, 6]],
  [[0, 70, 3], [4, 74, 3], [8, 77, 6]], [[0, 76, 3], [4, 74, 3], [8, 69, 6]], [[2, 69, 2], [4, 72, 2], [8, 76, 7]], [[0, 73, 4], [6, 76, 2], [8, 70, 3], [12, 67, 3]],
];
function regen(i) {
  const s = i % 16; const bar = Math.floor(i / 16); const part = Math.floor(bar / 8) % 4; const b = bar % 8; const p = sheet(s); const cloud = part === 2;
  const cells = (cloud ? CLOUD : RAIN)[b];
  cells.forEach((name, k) => {
    const at = k * 8; const [root, voices, fifth = 7] = JAZZ[name]; const whole = cells.length === 1;
    p.line('upright', whole ? [[0, root, 6], [7, root + fifth, 2, 0.7], [10, root, 5, 0.9]] : [[at, root, 5], [at + 6, root + fifth, 2, 0.7]], 0.9, 'bass');
    p.chord('rhodes', whole ? [[0, voices, 9], [10, voices, 5, 0.6]] : [[at, voices, 7]], 0.34);
    if (cloud || part === 3) p.chord('strings', [[at, voices.slice(1), whole ? 15 : 7]], 0.11);
    // While the vibraphone rests, the piano answers with notes from its own chord.
    if (part === 1 && s >= at + 2 && s < at + (whole ? 16 : 8) && s % 2 === 0 && dice(bar * 16 + s) < 0.4) p.line('rhodes', [[s, voices[Math.floor(dice(i + 7) * voices.length)] + 12, 3]], 0.42, 'tune');
  });
  if (part !== 1) p.line('vibes', (cloud ? CLOUD_TUNE : RAIN_TUNE)[b], part === 3 ? 0.55 : 0.72, 'tune');
  p.beat('kick', [0, 10], 0.75); p.beat('kick', [7], 0.35); p.beat('brush', [4, 12], 0.8); p.beat('hat', EVEN, s % 4 === 0 ? 0.3 : 0.2); p.beat('dust', [0, 9], 0.7);
  if (b % 2) p.beat('rim', [15], 0.25); if (b === 7) p.beat('brush', [13, 14, 15], 0.45);
  return p.out;
}

// ---------------------------------------------------------------- Havenbonk 170
const HARD = [[40, [64, 67, 71]], [36, [60, 64, 67]], [43, [62, 67, 71]], [38, [62, 66, 69]]]; // E minor, C, G, D
const HARD_TUNE = [
  [[0, 76, 3], [3, 76, 3], [6, 76, 2], [8, 79, 2], [10, 78, 2], [12, 76, 2], [14, 71, 2]], [[0, 72, 3], [3, 76, 3], [6, 79, 2], [8, 76, 2], [10, 74, 2], [12, 72, 2], [14, 71, 2]],
  [[0, 74, 3], [3, 74, 3], [6, 71, 2], [8, 79, 2], [10, 78, 2], [12, 74, 2], [14, 71, 2]], [[0, 69, 3], [3, 74, 3], [6, 78, 2], [8, 81, 2], [10, 78, 2], [12, 76, 2], [14, 74, 2]],
];
const RIFF = [[[0, 52, 2], [3, 52, 2], [6, 55, 1], [8, 52, 2], [10, 57, 1], [12, 55, 2], [14, 50, 1]], [[0, 52, 2], [2, 55, 1], [4, 57, 2], [6, 59, 2], [8, 57, 2], [10, 55, 1], [12, 50, 2], [14, 50, 1]]];
function bonk(i) {
  const s = i % 16; const bar = Math.floor(i / 16); const part = Math.floor(bar / 8) % 4; const b = bar % 8; const p = sheet(s); const [root, triad] = HARD[bar % 4]; const rest = part === 2;
  if (!rest) {
    p.beat('gabber', [0, 4, 8, 12], 1); p.beat('open', [2, 6, 10, 14], 0.6); p.beat('hat', ALL, 0.18); p.line('drive', [2, 6, 10, 14].map((at) => [at, (part === 3 ? root : 40) - 12, 1.6]), 0.8, 'bass');
    if (part) p.beat('clap', [4, 12], 0.5); if (b === 7) p.beat('snare', [8, 10, 12, 13, 14, 15], 0.5);
  }
  if (part === 1 || (part === 0 && b > 3)) p.line('hoover', RIFF[b % 4 === 3 ? 1 : 0], 0.55, 'riff');
  if (rest) {
    p.chord('strings', [[0, triad, 16]], 0.24); p.line('lead', HARD_TUNE[bar % 4], 0.4, 'tune');
    // Everybody holds their breath, and then.
    if (b > 5) p.beat('snare', b === 6 ? EVEN : ALL, 0.2 + ((b - 6) * 16 + s) * 0.014); if (b === 7) p.beat('shout', [8], 1.1);
  }
  if (part === 3) { p.line('lead', HARD_TUNE[bar % 4], 0.5, 'tune'); p.chord('strings', [[0, triad, 8], [8, triad, 8]], 0.14); }
  if (b === 0) p.beat('cymbal', [0], 0.7);
  return p.out;
}

// ---------------------------------------------------------------- Polderpop
const POP = { C: [48, [60, 64, 67]], G: [43, [59, 62, 67]], Am: [45, [60, 64, 69]], F: [41, [60, 65, 69]] };
const VERSE = [['C'], ['G'], ['Am'], ['F'], ['C'], ['G'], ['F'], ['G', 'C']];
const VERSE_TUNE = [
  [[0, 67, 2], [2, 72, 2], [4, 76, 3], [8, 74, 2], [10, 72, 2], [12, 74, 3]], [[0, 74, 2], [2, 71, 2], [4, 67, 4], [8, 71, 2], [10, 74, 2], [12, 79, 4]], [[0, 76, 3], [4, 72, 2], [6, 69, 2], [8, 72, 2], [10, 76, 2], [12, 81, 4]], [[0, 77, 3], [4, 76, 2], [6, 72, 2], [8, 69, 6]],
  [[0, 67, 2], [2, 72, 2], [4, 76, 3], [8, 79, 4], [12, 76, 3]], [[0, 74, 3], [4, 79, 3], [8, 83, 4], [12, 79, 3]], [[0, 81, 3], [4, 77, 3], [8, 84, 2], [10, 81, 2], [12, 79, 2], [14, 77, 2]], [[0, 74, 2], [2, 76, 2], [4, 77, 2], [6, 74, 2], [8, 72, 7]],
];
const CHORUS = [['F'], ['G'], ['C'], ['Am'], ['F'], ['G'], ['C'], ['C']];
const CHORUS_TUNE = [
  [[0, 81, 3], [3, 79, 1], [4, 77, 3], [8, 81, 3], [12, 84, 4]], [[0, 83, 3], [4, 79, 3], [8, 74, 3], [12, 79, 4]], [[0, 79, 3], [4, 76, 2], [6, 79, 2], [8, 84, 6]], [[0, 84, 2], [4, 81, 3], [8, 76, 3], [12, 72, 3]],
  [[0, 77, 2], [2, 79, 2], [4, 81, 3], [8, 84, 3], [12, 81, 3]], [[0, 83, 3], [4, 86, 3], [8, 83, 3], [12, 79, 3]], [[0, 84, 4], [4, 79, 3], [8, 76, 3], [12, 79, 3]], [[0, 84, 8]],
];
function polder(i) {
  const s = i % 16; const bar = Math.floor(i / 16); const part = Math.floor(bar / 8) % 4; const b = bar % 8; const p = sheet(s); const sing = part > 1; const up = part === 3 ? 2 : 0; // the key change, of course
  const cells = (sing ? CHORUS : VERSE)[b];
  cells.forEach((name, k) => {
    const [root, triad] = POP[name]; const mine = (at) => cells.length === 1 || Math.floor(at / 8) === k;
    p.line('upright', [[0, root, 3], [4, root - 5, 3, 0.8], [8, root, 3], [12, root - 5, 3, 0.8]].filter(([at]) => mine(at)), 0.95, 'bass', up);
    p.chord('accordion', [2, 6, 10, 14].filter(mine).map((at) => [at, triad, 1.3]), 0.2, up);
  });
  const tune = (sing ? CHORUS_TUNE : VERSE_TUNE)[b];
  if (sing) { p.line('accordion', tune, 0.5, 'tune', up); p.line('glock', tune, 0.35, 'tune', up); } else p.line(part ? 'accordion' : 'whistle', tune, part ? 0.42 : 0.6, 'tune', up);
  p.beat('kick', [0, 8], 0.9); p.beat('kick', [4, 12], 0.5); p.beat('clap', sing ? [4, 12] : [12], 0.6); p.beat('hat', [2, 6, 10, 14], 0.5); p.beat('shaker', ALL, s % 4 === 2 ? 0.4 : 0.22);
  if (b === 7) p.beat('snare', [12, 13, 14, 15], 0.4); if (b === 0 && sing) p.beat('cymbal', [0], 0.6);
  return p.out;
}

export function notes(station, step) { return [regen, bonk, polder][station]?.(step) ?? []; }

// ---------------------------------------------------------------- the chase, in D minor: sneaky at first, a riot at the end
const RUN = [[38, [62, 65, 69]], [38, [62, 65, 69]], [43, [62, 67, 70]], [38, [62, 65, 69]], [34, [62, 65, 70]], [43, [62, 67, 70]], [33, [61, 64, 69]], [33, [61, 64, 69]]];
const SNEAK = [[[0, 62, 1], [3, 65, 1], [6, 64, 1], [8, 57, 1], [11, 62, 1], [14, 69, 1]], [[0, 65, 1], [3, 64, 1], [6, 62, 1], [10, 57, 1], [12, 60, 1]], [[0, 62, 1], [3, 67, 1], [6, 65, 1], [8, 58, 1], [11, 62, 1], [14, 70, 1]], [[0, 69, 1], [3, 65, 1], [6, 62, 1], [10, 57, 1]], [[0, 62, 1], [3, 65, 1], [6, 70, 1], [8, 65, 1], [11, 62, 1]], [[0, 67, 1], [3, 70, 1], [6, 67, 1], [8, 62, 1], [11, 58, 1]], [[0, 61, 1], [3, 64, 1], [6, 69, 1], [8, 67, 1], [11, 64, 1], [14, 61, 1]], [[0, 57, 1], [4, 61, 1], [8, 64, 1], [12, 69, 1]]];
export function score(level, seen, i) {
  if (level <= 0) return [];
  const s = i % 16; const bar = Math.floor(i / 16) % 8; const p = sheet(s); const [root, triad] = RUN[bar]; const hunt = seen ? level : 1;
  p.line('pizz', SNEAK[bar], hunt > 3 ? 0.4 : 0.7, 'tune'); p.line('upright', [[0, root, 3], [8, root + (bar % 2 ? 0 : 7), 3, 0.8]], 0.85, 'bass'); p.beat('tick', [4, 12], 0.8);
  if (hunt < 2) return p.out;
  p.beat('kick', [0, 8], 0.75); p.beat('rim', [4, 12], 0.7); p.beat('shaker', EVEN, 0.45); p.line('upright', [[4, root, 3, 0.7], [12, root, 3, 0.7]], 0.85, 'bass');
  if (hunt < 3) return p.out;
  p.beat('snare', [4, 12], 0.65); p.beat('kick', [6, 11], 0.55); p.line('drive', EVEN.map((at) => [at, root + (at === 14 ? 12 : 0), 1.6]), 0.55, 'bass'); p.chord('strings', ALL.filter((at) => at % 3 === 0 && at < 15).map((at) => [at, [triad[(at / 3) % 3]], 1.4]), 0.45);
  if (hunt < 4) return p.out;
  p.chord('stab', bar % 2 ? [[0, triad, 2], [3, triad, 1.5], [6, triad, 3], [12, triad, 2]] : [[0, triad, 3], [10, triad, 1.5]], 0.36); p.beat('hat', ALL, s % 4 === 2 ? 0.6 : 0.35); if (bar === 7) p.beat('snare', [8, 10, 13, 14, 15], 0.5);
  if (hunt < 5) return p.out;
  p.beat('taiko', bar % 2 ? [0, 3, 6, 10, 12, 14] : [0, 6, 8], 0.8); p.chord('strings', [[0, triad.map((n) => n + 12), 15]], 0.3); if (bar % 4 === 0) p.beat('cymbal', [0], 0.8);
  return p.out;
}

// ---------------------------------------------------------------- the player
const SIDE = { rhodes: -0.3, vibes: 0.3, hat: 0.25, shaker: -0.35, glock: 0.35, strings: -0.2, pizz: 0.25, rim: -0.2, open: 0.2, clap: 0.1, dust: -0.1, accordion: -0.12 };
export class Radio {
  // get(key) gives the recording, or nothing while it is still being made.
  constructor(ctx, out, get) { this.c = ctx; this.out = out; this.get = get; this.key = null; this.bus = null; this.on = []; this.step = 0; this.next = 0; }
  // what: a station, { level, seen } for the chase, or null for silence.
  update(what, vol) {
    const c = this.c; const now = c.currentTime; const chase = what !== null && typeof what === 'object'; const key = chase ? 'chase' : what;
    const { bpm, swing = 0, vol: own = 1 } = chase ? CHASE : STATIONS[key ?? 3]; const beat = 15 / (bpm ?? 60);
    if (key !== this.key) {
      this.bus?.gain.setTargetAtTime(0, now, 0.05); for (const [s] of this.on) s.stop(now + 0.35);
      this.key = key; this.bus = null; this.on = []; this.lanes = {};
      if (key !== null) { this.bus = c.createGain(); this.bus.gain.value = 0; this.bus.connect(this.out); this.next = now + 0.06; this.step = chase ? 0 : 16 * Math.floor(now / (beat * 16)); } // a station plays on while you are not listening
    }
    if (key === null) return;
    this.bus.gain.setTargetAtTime(vol * own, now, 0.12);
    if (this.next < now - 0.25) this.next = now + 0.05; // after a pause, carry on; do not rush to catch up
    for (; this.next < now + 0.2; this.next += beat * (1 + (this.step % 2 ? -swing : swing)), this.step++) for (const e of chase ? score(what.level, what.seen, this.step) : notes(key, this.step)) this.sound(e, this.next, beat);
    this.on = this.on.filter(([, end]) => end > now);
  }
  sound(e, at, beat) {
    const c = this.c; const { key, shift } = e.n === null ? { key: e.play, shift: 0 } : reach(e.play, e.n); const b = this.get(key); if (!b) return;
    const s = c.createBufferSource(); const g = c.createGain(); s.buffer = b; const rate = 2 ** (shift / 12); s.playbackRate.value = rate; const v = e.v * (0.93 + Math.random() * 0.14);
    g.gain.setValueAtTime(v, at); let end = at + b.duration / rate;
    if (e.n !== null && at + e.len * beat < end) { g.gain.setTargetAtTime(0, at + e.len * beat, 0.05); end = Math.min(end, at + e.len * beat + 0.4); }
    s.connect(g).connect(this.lane(SIDE[e.play] ?? 0)); s.start(at); s.stop(end); this.on.push([s, end]);
  }
  lane(side) { if (!side) return this.bus; if (!this.lanes[side]) { const p = this.lanes[side] = this.c.createStereoPanner(); p.pan.value = side; p.connect(this.bus); } return this.lanes[side]; }
}
