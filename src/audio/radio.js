// Three stations that play their own songs, and the music of a chase. It is always 1985. Everything is written out in steps of a sixteenth.
import { BAND, reach } from './band.js';

export const STATIONS = [
  { name: 'Regen FM', line: 'Slow songs for wet windows', bpm: 80, vol: 0.82 },
  { name: 'Havenbonk 132', line: 'Harder. No, harder than that', bpm: 132, vol: 0.84 },
  { name: 'Polderpop', line: 'Cheerful, below sea level', bpm: 118, vol: 0.88 },
  { name: 'Radio off', line: 'Just the wipers' },
];
const CHASE = { bpm: 138, vol: 0.76 };

// Collects what starts on this step. at: a list of steps, or [step, note, length, strength].
const sheet = (s) => {
  const out = [];
  return {
    out,
    beat: (play, steps, v) => { if (steps.includes(s)) out.push({ play, n: null, len: 1, v, part: 'beat' }); },
    line: (play, list, v, part, up = 0) => { for (const [at, n, len, k = 1] of list) if (at === s) out.push({ play, n: n + up, len, v: v * k, part }); },
    chord: (play, list, v, up = 0) => { for (const [at, ns, len, k = 1] of list) if (at === s) for (const n of ns) out.push({ play, n: n + up, len, v: v * k, part: 'chord' }); },
    // A sequencer that runs up and down a chord and never gets tired.
    run: (play, ns, turn, v, up = 0) => { const n = ns[turn[s % turn.length] % ns.length] + 12 * Math.floor(turn[s % turn.length] / ns.length); out.push({ play, n: n + up, len: 1, v: s % 4 ? v * 0.75 : v, part: 'run' }); },
  };
};
const EVEN = [0, 2, 4, 6, 8, 10, 12, 14]; const ALL = Array.from({ length: 16 }, (_, k) => k); const FOUR = [0, 4, 8, 12]; const BETWEEN = [2, 6, 10, 14];
// Down the stairs, as every drummer did before a chorus.
const TOMS = [[8, 54, 2], [10, 54, 1, 0.7], [11, 50, 1, 0.8], [12, 47, 2], [14, 43, 1, 0.9], [15, 40, 1]];
const place = (i) => { const bar = Math.floor(i / 16); return { s: i % 16, bar, part: Math.floor(bar / 8) % 8, b: bar % 8 }; };

// ---------------------------------------------------------------- Regen FM: a slow one, with a saxophone. Written in A minor, played in F minor, where saxophones cry best
const LOW = -4;
const SLOW = {
  Am: [45, [57, 60, 64, 67]], F: [41, [57, 60, 64, 69]], C: [48, [55, 60, 62, 64]], G: [43, [55, 59, 62, 67]], Dm: [38, [57, 60, 62, 65]], Em: [40, [55, 59, 62, 64]], Gs: [43, [55, 60, 62, 67]], E: [40, [56, 59, 62, 64]],
};
const WET = [['Am'], ['F'], ['C'], ['G'], ['Am'], ['F'], ['Dm'], ['Gs', 'G']];
const HOOK = [
  [[0, 76, 3], [3, 79, 1], [4, 76, 2], [6, 74, 2], [8, 72, 7]], [[0, 69, 3], [4, 72, 2], [6, 74, 2], [8, 76, 7]], [[0, 79, 4], [4, 76, 2], [6, 74, 2], [8, 72, 2], [10, 74, 5]], [[0, 74, 3], [3, 71, 1], [4, 67, 9]],
  [[2, 69, 2], [4, 72, 2], [6, 76, 2], [8, 81, 5], [13, 79, 3]], [[0, 79, 2], [2, 76, 2], [4, 72, 4], [10, 74, 2], [12, 76, 4]], [[0, 74, 3], [4, 77, 3], [8, 81, 4], [12, 79, 2], [14, 77, 2]], [[0, 79, 7], [8, 74, 6]],
];
const WINDOW = [
  [[2, 64, 2], [4, 69, 2], [6, 71, 2], [8, 72, 6]], [[2, 72, 2], [4, 71, 2], [6, 69, 2], [8, 67, 2], [10, 69, 5]], [[2, 67, 2], [4, 72, 2], [6, 74, 2], [8, 76, 6]], [[0, 74, 3], [4, 71, 3], [8, 67, 6]],
  [[2, 64, 2], [4, 69, 2], [6, 72, 2], [8, 76, 5], [13, 74, 1], [14, 72, 2]], [[0, 72, 4], [4, 69, 3], [8, 79, 3], [12, 76, 4]], [[0, 74, 3], [4, 72, 2], [6, 74, 2], [8, 77, 6]], [[0, 79, 3], [4, 77, 3], [8, 74, 6]],
];
const TEARS = [['F'], ['G'], ['Em'], ['Am'], ['Dm'], ['G'], ['C'], ['E']];
const CRY = [
  [[0, 81, 3], [3, 79, 3], [6, 76, 2], [8, 72, 7]], [[0, 74, 3], [3, 76, 3], [6, 79, 2], [8, 83, 7]], [[0, 83, 3], [3, 81, 3], [6, 79, 2], [8, 76, 7]], [[0, 76, 2], [2, 79, 2], [4, 81, 10]],
  [[0, 81, 3], [3, 79, 3], [6, 77, 2], [8, 74, 7]], [[0, 74, 3], [3, 76, 3], [6, 79, 2], [8, 81, 3], [12, 83, 4]], [[0, 84, 8], [10, 79, 2], [12, 76, 4]], [[0, 80, 4], [4, 83, 4], [8, 76, 7]],
];
const RISE = [['Dm'], ['Em'], ['F'], ['G'], ['Dm'], ['Em'], ['F', 'G'], ['Gs', 'G']];
const CLIMB = [
  [[0, 77, 6], [6, 76, 2], [8, 74, 8]], [[0, 79, 6], [6, 76, 2], [8, 74, 8]], [[0, 81, 6], [6, 79, 2], [8, 76, 8]], [[0, 83, 6], [6, 81, 2], [8, 79, 8]],
  [[0, 77, 3], [3, 76, 3], [6, 74, 2], [8, 81, 8]], [[0, 79, 3], [3, 76, 3], [6, 79, 2], [8, 83, 8]], [[0, 81, 8], [8, 83, 8]], [[0, 84, 8], [8, 83, 8]],
];
function regen(i) {
  const { s, part, b } = place(i); const p = sheet(s); const what = ['hook', 'verse', 'verse', 'chorus', 'verse', 'chorus', 'bridge', 'chorus'][part]; const chorus = what === 'chorus'; const bridge = what === 'bridge';
  const cells = (chorus ? TEARS : bridge ? RISE : WET)[b];
  cells.forEach((name, k) => {
    const at = k * 8; const [root, voices] = SLOW[name]; const whole = cells.length === 1;
    p.line('deep', whole ? [[0, root, 5], [6, root, 2, 0.7], [8, root, 5, 0.9], [14, root + 7, 2, 0.6]] : [[at, root, 5], [at + 6, root, 2, 0.7]], 1, 'bass', LOW);
    p.chord('tines', whole ? [[0, voices, 7], [6, voices.slice(1), 4, 0.5], [10, voices.slice(2), 6, 0.55]] : [[at, voices, 7]], 0.36, LOW);
    p.chord('pad', [[at, voices, whole ? 15.5 : 7.5]], chorus || bridge ? 0.32 : 0.22, LOW);
    if ((part > 1 && what !== 'hook') && s >= at && (whole || s < at + 8)) p.run('pluck', voices, [0, 2, 4, 5, 3, 4, 2, 1], chorus ? 0.2 : 0.13, LOW + 12);
  });
  if (what === 'hook') p.line('sax', HOOK[b], 0.46, 'tune', LOW);
  if (what === 'verse') { p.line(part === 2 ? 'chime' : 'lead', WINDOW[b], part === 2 ? 0.75 : 0.56, 'tune', LOW); if (part === 4) p.line('chime', WINDOW[b], 0.3, 'tune', LOW); }
  if (chorus) { p.line('sax', CRY[b], 0.46, 'tune', LOW); if (part === 7) p.line('chime', CRY[b], 0.3, 'tune', LOW); }
  if (bridge) { p.line('lead', CLIMB[b], 0.55, 'tune', LOW); p.line('tom', [[0, 43, 2], [6, 47, 2, 0.6], [10, 43, 2, 0.8]], 0.5, 'beat'); }
  p.beat('kick', chorus ? [0, 7, 8, 10] : bridge ? [0, 8] : [0, 7, 10], s === 7 ? 0.65 : 1.1); if (!bridge || b > 3) p.beat('snare', [4, 12], chorus ? 1.1 : 0.95); else p.beat('rim', [4, 12], 0.6);
  p.beat('hat', EVEN, s % 4 === 2 ? 0.42 : 0.26); if (chorus) p.beat('shaker', ALL, s % 4 === 2 ? 0.3 : 0.16); if (b === 7) p.line('tom', TOMS, 0.62, 'beat'); if (b === 0) p.beat('cymbal', [0], 0.5);
  return p.out;
}

// ---------------------------------------------------------------- Havenbonk 132: a bass that gallops, in E minor
const HARD = { E: [40, [64, 67, 71]], C: [36, [64, 67, 72]], G: [43, [62, 67, 71]], D: [38, [62, 66, 69]], B: [35, [63, 66, 71]] };
const DOCK = ['E', 'E', 'C', 'D', 'E', 'E', 'C', 'D']; const LOAD = ['C', 'D', 'E', 'G', 'C', 'D', 'E', 'B'];
const RIFF = [
  [[0, 64, 1], [2, 64, 1], [3, 67, 1], [6, 64, 1], [8, 71, 2], [11, 69, 1], [12, 67, 2], [14, 62, 2]], [[0, 64, 1], [2, 64, 1], [3, 67, 1], [6, 71, 1], [8, 74, 2], [11, 71, 1], [12, 69, 2], [14, 67, 2]],
  [[0, 64, 1], [2, 64, 1], [3, 67, 1], [6, 64, 1], [8, 72, 2], [11, 71, 1], [12, 67, 2], [14, 64, 2]], [[0, 66, 1], [2, 66, 1], [3, 69, 1], [6, 66, 1], [8, 74, 2], [11, 69, 1], [12, 66, 2], [14, 62, 2]],
];
const HARDER = [
  [[0, 79, 3], [3, 76, 3], [6, 79, 2], [8, 84, 4], [12, 83, 4]], [[0, 81, 3], [3, 78, 3], [6, 81, 2], [8, 86, 4], [12, 81, 4]], [[0, 83, 3], [3, 79, 3], [6, 76, 2], [8, 79, 4], [12, 83, 4]], [[0, 86, 6], [6, 83, 2], [8, 81, 4], [12, 79, 4]],
  [[0, 79, 3], [3, 76, 3], [6, 79, 2], [8, 84, 4], [12, 88, 4]], [[0, 86, 3], [3, 84, 3], [6, 81, 2], [8, 78, 4], [12, 81, 4]], [[0, 83, 6], [6, 79, 2], [8, 76, 8]], [[0, 78, 3], [3, 78, 3], [6, 75, 2], [8, 83, 8]],
];
function bonk(i) {
  const { s, part, b } = place(i); const p = sheet(s); const what = ['start', 'riff', 'chorus', 'riff', 'break', 'chorus', 'solo', 'chorus'][part]; const chorus = what === 'chorus'; const calm = what === 'break';
  const [root, triad] = HARD[(chorus || calm ? LOAD : DOCK)[b]];
  if (!calm) {
    p.beat('kick', FOUR, 1.15); p.beat('open', BETWEEN, 0.5); p.beat('hat', ALL, 0.2); p.line('bass', FOUR.flatMap((at) => [[at, root, 1.6], [at + 2, root + 12, 0.9, 0.8], [at + 3, root + 12, 0.9, 0.7]]), 0.72, 'bass');
    if (part) { p.beat('clap', [4, 12], 0.6); p.beat('snare', [4, 12], chorus ? 0.85 : 0.6); } if (part === 0 && b > 3 || what === 'solo' || part === 3) p.beat('cowbell', [0, 3, 6, 8, 11, 14], 0.36);
    if (b === 7) { p.line('tom', TOMS, 0.6, 'beat'); if (!chorus) p.beat('pew', [4, 6], 0.42); }
  }
  if (what === 'riff') { p.line('pluck', RIFF[b % 4 === 3 ? 3 : b % 4 === 2 ? 2 : b % 2], 0.62, 'riff'); p.chord('pad', [[0, triad, 15.5]], 0.11); if (part === 3) p.line('hit', b % 4 === 3 ? [[0, root + 24, 3], [3, root + 24, 3], [6, root + 24, 5]] : b % 2 ? [] : [[0, root + 24, 5]], 0.9, 'riff'); }
  if (chorus) {
    p.line('lead', HARDER[b], 0.5, 'tune'); p.chord('horns', [[0, triad, 2.5], [3, triad, 2.5], [6, triad, 1.5], [10, triad, 1.5], [12, triad, 3]], 0.2); p.chord('pad', [[0, triad, 15.5]], 0.13); if (b % 4 === 0) p.line('hit', [[0, root + 24, 6]], 0.95, 'riff');
    if (part === 7) { p.line('chime', HARDER[b], 0.32, 'tune'); p.run('pluck', triad, [0, 1, 2, 3, 2, 1], 0.2, 12); }
  }
  if (what === 'solo') { p.run('pluck', triad, b % 2 ? [5, 4, 3, 2, 4, 3, 2, 1] : [0, 1, 2, 3, 1, 2, 3, 4], 0.52); p.chord('horns', b % 2 ? [] : [[0, triad, 3], [6, triad, 3]], 0.18); }
  if (calm) {
    p.chord('pad', [[0, triad, 15.5]], 0.32); p.line('chime', HARDER[b], 0.55, 'tune'); p.line('bass', [[0, root, 3], [8, root, 3, 0.7]], 0.6, 'bass'); if (b > 1) p.beat('hat', EVEN, 0.25); if (b > 3 && b < 6) p.beat('kick', FOUR, 0.6);
    // Everybody holds their breath, and then.
    if (b > 5) p.beat('snare', b === 6 ? EVEN : ALL, 0.1 + ((b - 6) * 16 + s) * 0.011); if (b === 7) p.beat('shout', [8], 1.1);
  }
  if (b === 0) p.beat('cymbal', [0], 0.6);
  return p.out;
}

// ---------------------------------------------------------------- Polderpop: synthesizers with shoulder pads, in C
const POP = { C: [36, [60, 64, 67]], G: [43, [59, 62, 67]], Am: [45, [60, 64, 69]], F: [41, [60, 65, 69]], Em: [40, [59, 64, 67]], Dm: [38, [62, 65, 69]], Ab: [44, [60, 63, 68]], Bb: [46, [62, 65, 70]] };
const [cC, cF, cG, cA] = [[67, 72, 76], [65, 69, 72], [67, 71, 74], [64, 69, 72]];
const FANFARE = [[[0, cC, 2.5], [3, cF, 2.5], [6, cG, 4], [12, cC, 3]], [[2, cF, 1.5], [4, cC, 4], [10, cG, 2.5], [13, cF, 2.5]], [[0, cA, 2.5], [3, cF, 2.5], [6, cG, 4], [12, [69, 72, 77], 3]], [[0, cG, 6], [8, [65, 69, 74], 1.5], [10, cG, 5]]];
const DYKE = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'];
const CYCLE = [
  [[0, 76, 2], [2, 76, 2], [4, 74, 2], [6, 72, 3], [10, 67, 2], [12, 72, 3]], [[0, 76, 2], [2, 76, 2], [4, 79, 2], [6, 76, 3], [10, 72, 2], [12, 69, 3]], [[0, 69, 2], [2, 72, 2], [4, 77, 3], [8, 76, 2], [10, 74, 2], [12, 72, 3]], [[0, 74, 3], [4, 71, 2], [6, 74, 2], [8, 79, 6]],
  [[0, 76, 2], [2, 76, 2], [4, 74, 2], [6, 72, 3], [10, 67, 2], [12, 72, 3]], [[0, 76, 2], [2, 79, 2], [4, 81, 3], [8, 79, 2], [10, 76, 2], [12, 72, 3]], [[0, 77, 3], [4, 74, 2], [6, 77, 2], [8, 81, 3], [12, 79, 3]], [[0, 79, 3], [4, 77, 2], [6, 74, 2], [8, 71, 2], [10, 74, 2], [12, 79, 4]],
];
const SUN = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
const SHINE = [
  [[0, 81, 2], [2, 81, 2], [4, 84, 3], [8, 81, 2], [10, 79, 2], [12, 77, 4]], [[0, 79, 2], [2, 79, 2], [4, 83, 3], [8, 79, 2], [10, 77, 2], [12, 74, 4]], [[0, 76, 2], [2, 79, 2], [4, 83, 4], [8, 86, 3], [12, 83, 4]], [[0, 84, 3], [4, 81, 3], [8, 76, 3], [12, 81, 4]],
  [[0, 81, 2], [2, 81, 2], [4, 84, 3], [8, 86, 2], [10, 84, 2], [12, 81, 4]], [[0, 83, 3], [4, 79, 3], [8, 86, 4], [12, 83, 4]], [[0, 84, 6], [8, 79, 2], [10, 76, 2], [12, 79, 4]], [[0, 84, 8]],
];
const CLOUDS = ['Ab', 'Bb', 'C', 'C', 'Ab', 'Bb', 'G', 'G'];
const SOAR = [
  [[0, 84, 3], [4, 80, 3], [8, 87, 6]], [[0, 86, 3], [4, 82, 3], [8, 89, 6]], [[0, 88, 10], [12, 84, 2], [14, 86, 2]], [[0, 79, 8]], [[0, 84, 2], [2, 84, 2], [4, 87, 3], [8, 84, 2], [10, 80, 4]], [[0, 86, 2], [2, 86, 2], [4, 89, 3], [8, 86, 2], [10, 82, 4]], [[0, 79, 3], [4, 83, 3], [8, 86, 8]], [[0, 86, 4], [4, 83, 4], [8, 79, 8]],
];
function polder(i) {
  const { s, part, b } = place(i); const p = sheet(s); const what = ['hook', 'verse', 'chorus', 'hook', 'verse', 'chorus', 'middle', 'chorus'][part]; const chorus = what === 'chorus'; const middle = what === 'middle'; const up = part === 7 ? 2 : 0; // the key change, of course
  const [root, triad] = POP[what === 'hook' ? ['C', 'C', 'Am', 'G'][b % 4] : (chorus ? SUN : middle ? CLOUDS : DYKE)[b]];
  p.line('bass', what === 'verse' ? [[0, root, 1.8], [3, root, 1, 0.8], [4, root + 12, 1.5, 0.8], [6, root, 1.8], [8, root, 1.8], [11, root, 1, 0.8], [12, root + 12, 1.5, 0.8], [14, root + 7, 1.8, 0.9]] : [...EVEN.map((at) => [at, root, 1.7, at % 4 ? 0.85 : 1]), [7, root + 12, 0.9, 0.7], [15, root + 12, 0.9, 0.7]], 0.72, 'bass', up);
  if (what === 'hook') { p.chord('horns', FANFARE[b % 4], 0.38); if (part) p.run('pluck', triad, [0, 1, 2, 3, 2, 1, 0, 2], 0.22, 12); else if (b > 3) p.beat('cowbell', [0, 6, 12], 0.2); }
  if (what === 'verse') { p.line('lead', CYCLE[b], 0.46, 'tune'); p.chord('pluck', BETWEEN.map((at) => [at, triad, 1.2]), 0.24); p.chord('pad', [[0, triad, 15.5]], 0.14); if (part === 4) p.run('chime', triad, [0, 1, 2, 3], 0.13, 12); }
  if (chorus) {
    p.line('lead', SHINE[b], 0.5, 'tune', up); p.line('chime', SHINE[b], 0.4, 'tune', up); p.chord('pad', [[0, triad, 15.5]], 0.22, up); p.run('pluck', triad, [0, 1, 2, 3, 2, 1, 0, 2], 0.2, up + 12);
    if (b === 7) p.chord('horns', [[10, cG, 1.5], [12, cC, 3.5]], 0.4, up);
  }
  if (middle) { p.line('lead', SOAR[b], 0.55, 'tune'); p.chord('horns', [[0, triad, 5], [6, triad, 2], [8, triad, 6]], 0.24); p.chord('pad', [[0, triad, 15.5]], 0.18); }
  p.beat('kick', chorus ? FOUR : [0, 6, 8], s === 6 ? 0.7 : 1.1); p.beat('snare', [4, 12], 1); if (chorus || what === 'hook') p.beat('clap', [4, 12], 0.5); p.beat('hat', what === 'verse' ? EVEN : ALL, s % 4 === 2 ? 0.45 : 0.24); if (chorus) p.beat('open', BETWEEN, 0.3);
  if (b === 7) p.line('tom', TOMS, 0.62, 'beat'); if (b === 0) p.beat('cymbal', [0], 0.55);
  return p.out;
}

export function notes(station, step) { return [regen, bonk, polder][station]?.(step) ?? []; }

// ---------------------------------------------------------------- the chase, in D minor: sneaky at first, a shoot-out on a wet pier at the end
const COP = { Dm: [38, [62, 65, 69]], Bb: [34, [62, 65, 70]], C: [36, [60, 64, 67]], Gm: [43, [62, 67, 70]], A: [33, [61, 64, 69]] };
const RUN = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'Bb', 'A', 'A'];
const short = (...l) => l.map(([at, n]) => [at, n, 1.5]);
const SNEAK = [
  short([0, 62], [3, 65], [6, 69], [8, 67], [11, 65], [14, 64]), short([0, 62], [3, 65], [6, 72], [10, 69]), short([0, 62], [3, 65], [6, 70], [8, 69], [11, 65], [14, 62]), short([0, 64], [3, 67], [6, 72], [10, 67], [14, 60]),
  short([0, 62], [3, 65], [6, 69], [8, 74], [11, 72], [14, 69]), short([0, 67], [3, 65], [6, 62], [10, 57]), short([0, 62], [3, 67], [6, 70], [8, 74], [11, 70], [14, 67]), short([0, 61], [3, 64], [6, 69], [10, 73], [14, 76]),
  short([0, 77], [3, 74], [6, 70], [8, 74], [11, 70], [14, 65]), short([0, 76], [3, 72], [6, 67], [10, 72]), short([0, 74], [3, 69], [6, 65], [8, 69], [11, 65], [14, 62]), short([0, 57], [4, 62], [8, 65], [12, 69]),
  short([0, 70], [3, 67], [6, 62], [8, 67], [11, 62], [14, 58]), short([0, 58], [3, 62], [6, 65], [8, 70], [11, 74], [14, 77]), short([0, 76], [3, 73], [6, 69], [8, 73], [11, 69], [14, 64]), short([0, 61], [2, 64], [4, 69], [6, 73], [8, 76], [10, 73], [12, 69], [14, 64]),
];
const HERO = [
  [[0, 74, 6], [6, 77, 2], [8, 81, 8]], [[0, 79, 3], [3, 77, 3], [6, 76, 2], [8, 74, 8]], [[0, 77, 6], [6, 74, 2], [8, 82, 8]], [[0, 84, 3], [3, 82, 3], [6, 79, 2], [8, 76, 8]], [[0, 74, 6], [6, 77, 2], [8, 81, 8]], [[0, 86, 6], [6, 84, 2], [8, 81, 8]], [[0, 82, 3], [3, 81, 3], [6, 79, 2], [8, 74, 8]], [[0, 76, 6], [6, 73, 2], [8, 81, 8]],
  [[0, 77, 6], [6, 79, 2], [8, 82, 8]], [[0, 79, 6], [6, 76, 2], [8, 84, 8]], [[0, 81, 3], [3, 84, 3], [6, 86, 10]], [[0, 81, 3], [3, 79, 3], [6, 77, 2], [8, 74, 8]], [[0, 74, 3], [3, 79, 3], [6, 82, 2], [8, 86, 8]], [[0, 86, 3], [3, 84, 3], [6, 82, 2], [8, 77, 8]], [[0, 76, 3], [3, 81, 3], [6, 85, 10]], [[0, 88, 8], [8, 85, 4], [12, 81, 4]],
];
export function score(level, seen, i) {
  if (level <= 0) return [];
  const s = i % 16; const bar = Math.floor(i / 16) % 16; const p = sheet(s); const [root, triad] = COP[RUN[bar]]; const hunt = seen ? level : 1;
  const pulse = (steps, v) => p.line('bass', steps.map((at) => [at, root + (at === 14 ? 12 : 0), 0.9]), v, 'bass');
  if (hunt < 3) p.line('pluck', SNEAK[bar], hunt > 1 ? 0.55 : 0.42, 'tune'); else p.run('pluck', triad, [0, 1, 2, 3, 1, 2, 3, 4], 0.3, 12);
  pulse([0, 3, 8, 11], hunt > 1 ? 0.75 : 0.6); p.beat('rim', [4, 12], 0.7);
  if (hunt < 2) return p.out;
  p.beat('kick', [0, 8], 1.1); p.beat('hat', EVEN, s % 4 === 2 ? 0.5 : 0.32); pulse([2, 4, 6, 10, 12, 14], 0.65);
  if (hunt < 3) return p.out;
  p.beat('snare', [4, 12], 0.95); p.beat('kick', [6, 11], 0.8); pulse([1, 5, 7, 9, 13, 15], 0.55); p.chord('pad', [[0, triad, 15.5]], 0.2); if (bar % 4 === 3) p.line('tom', TOMS, 0.75, 'beat');
  if (hunt < 4) return p.out;
  p.chord('horns', bar % 2 ? [[0, triad, 2], [3, triad, 1.5], [6, triad, 3], [12, triad, 2]] : [[0, triad, 3], [10, triad, 1.5]], 0.3); p.line('lead', HERO[bar], 0.48, 'tune'); p.beat('hat', [1, 3, 5, 7, 9, 11, 13, 15], 0.25);
  if (hunt < 5) return p.out;
  p.line('crunch', bar % 2 ? [[0, root + 12, 2.5], [3, root + 12, 2.5], [6, root + 12, 6], [14, root + 12, 1.5]] : [[0, root + 12, 9], [10, root + 12, 5]], 0.42, 'riff'); p.line('hit', bar % 4 ? [] : [[0, root + 24, 4], [3, root + 24, 4]], 0.6, 'riff'); p.line('tom', [[2, 43, 1, 0.7], [7, 47, 1, 0.6], [10, 43, 1, 0.8]], 0.6, 'beat'); p.beat('clap', [4, 12], 0.5); if (bar % 4 === 0) p.beat('cymbal', [0], 0.8);
  return p.out;
}

// ---------------------------------------------------------------- the player
const SIDE = { lead: 0.06, pluck: -0.3, hat: 0.25, open: 0.2, shaker: -0.35, rim: -0.2, cowbell: 0.35, pew: -0.4, sax: -0.05 };
// How much of everything goes into the echo, and how much into the hall.
const SEND = { sax: [0.26, 0.5], lead: [0.26, 0.26], chime: [0.3, 0.4], pluck: [0.34, 0.16], tines: [0, 0.32], pad: [0, 0.3], horns: [0.08, 0.24], hit: [0.12, 0.34], snare: [0, 0.12], tom: [0, 0.2], clap: [0, 0.16], rim: [0.2, 0.2], cowbell: [0, 0.12], pew: [0.4, 0.2], cymbal: [0, 0.16], crunch: [0, 0.16], shout: [0.5, 0.5] };
export class Radio {
  // get(key) gives the recording, or nothing while it is still being made. 'hall' is the hall they play in.
  constructor(ctx, out, get) { this.c = ctx; this.out = out; this.get = get; this.key = null; this.desk = null; this.gone = []; this.on = []; this.step = 0; this.next = 0; }
  // what: a station, { level, seen } for the chase, or null for silence.
  update(what, vol) {
    const c = this.c; const now = c.currentTime; const chase = what !== null && typeof what === 'object'; const key = chase ? 'chase' : what;
    const { bpm, vol: own = 1 } = chase ? CHASE : STATIONS[key ?? 3]; const beat = 15 / (bpm ?? 60);
    if (key !== this.key) {
      if (this.desk) { this.desk.bus.gain.setTargetAtTime(0, now, 0.05); this.gone.push([this.desk.bus, now + 0.5]); } for (const [s] of this.on) s.stop(now + 0.35);
      this.key = key; this.desk = null; this.on = [];
      if (key !== null) { this.desk = this.wire(beat); this.next = now + 0.06; this.step = chase ? 0 : 16 * Math.floor(now / (beat * 16)); } // a station plays on while you are not listening
    }
    this.gone = this.gone.filter(([bus, end]) => { if (end > now) return true; bus.disconnect(); return false; }); // the echoes of the last song go with it
    if (key === null) return;
    this.desk.bus.gain.setTargetAtTime(vol * own, now, 0.12);
    if (this.next < now - 0.25) this.next = now + 0.05; // after a pause, carry on; do not rush to catch up
    for (; this.next < now + 0.2; this.next += beat, this.step++) for (const e of chase ? score(what.level, what.seen, this.step) : notes(key, this.step)) this.sound(e, this.next, beat);
    this.on = this.on.filter(([, end]) => end > now);
  }
  sound(e, at, beat) {
    const c = this.c; const { key, shift } = e.n === null ? { key: e.play, shift: 0 } : reach(e.play, e.n); const b = this.get(key); if (!b) return; const { tail = 0.05 } = BAND[e.play];
    const s = c.createBufferSource(); const g = c.createGain(); s.buffer = b; const rate = 2 ** (shift / 12); s.playbackRate.value = rate; const v = e.v * (0.93 + Math.random() * 0.14); const drum = e.n === null || e.part === 'beat';
    g.gain.setValueAtTime(v, at); let end = at + b.duration / rate;
    if (!drum && at + e.len * beat < end) { g.gain.setTargetAtTime(0, at + e.len * beat, tail); end = Math.min(end, at + e.len * beat + tail * 7); }
    s.connect(g).connect(this.strip(e.play, e.play === 'tom' ? (47 - e.n) / 16 : SIDE[e.play] ?? 0)); s.start(at); s.stop(end); this.on.push([s, end]);
  }
  // A mixing desk for one song, with a hall, and an echo that goes from left to right in time with the beat.
  wire(beat) {
    const { c } = this; const bus = c.createGain(); bus.gain.value = 0; bus.connect(this.out); const hall = c.createConvolver(); hall.buffer = this.get('hall'); hall.connect(bus);
    const echo = c.createGain(); const [l, r] = [-0.7, 0.7].map((side) => { const d = c.createDelay(1); d.delayTime.value = beat * 3; const p = c.createStereoPanner(); p.pan.value = side; d.connect(p).connect(bus); return d; });
    const back = c.createGain(); back.gain.value = 0.36; const dull = c.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 2800; echo.connect(l).connect(r).connect(back).connect(dull).connect(l);
    return { bus, hall, echo, strips: {} };
  }
  strip(play, side) {
    const { c, desk } = this; const key = `${play} ${side}`; if (desk.strips[key]) return desk.strips[key];
    const p = desk.strips[key] = c.createStereoPanner(); p.pan.value = side; p.connect(desk.bus);
    (SEND[play] ?? []).forEach((v, k) => { if (!v) return; const g = c.createGain(); g.gain.value = v; p.connect(g).connect(k ? desk.hall : desk.echo); });
    return p;
  }
}
