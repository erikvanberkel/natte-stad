import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, REVS, TURNS, engineBody, engineLoop, engineMix, engineRate, engineSpeed, rpmAt } from '../src/audio/engines.js';
import { readFileSync, readdirSync } from 'node:fs';
import { SOUNDS, LOOPS } from '../src/audio/samples.js';
import { FRAMES, lips } from '../src/audio/voice.js';
import '../dist/voices.js';
import { script } from '../voices/lines.mjs';
import { pack } from '../voices/pack.mjs';
import { TAKES } from '../src/sim/takes.js';
import { isMan, LINES, Person, VOICES } from '../src/sim/people.js';
import { hear, enclosure, waterside } from '../src/audio/space.js';
import { BAND, reach } from '../src/audio/band.js';
import { Radio, STATIONS, notes, score } from '../src/audio/radio.js';
import { Audio } from '../src/audio/index.js';
import { Game } from '../src/sim/game.js';
import { DeafContext } from './deaf.js';
import { SPECS } from '../src/sim/vehicle.js';
import { POI, buildCity } from '../src/world/layout.js';
import { PLACES, enterPlace, leavePlace } from '../src/sim/places.js';
import { corner, straight } from './places.js';
import { makeRng } from '../src/core/util.js';
import { rms, peak, mean, tone, bright, loud, seam, channels, pitch } from './listen.js';

const RATE = 32000;
const KINDS = Object.keys(ENGINES);
const loops = Object.fromEntries(KINDS.map((k) => [k, [0, 1].map((load) => REVS.map((_, i) => engineLoop(k, i, load, RATE)))]));
// What comes out of the car: a loop of bangs, played so many times faster than recorded, through pipe, silencer and bodywork.
const outside = (k, x, fast = 1) => engineBody(k, Float32Array.from(x), RATE * fast);
const each = (fn) => { for (const k of KINDS) for (const load of [0, 1]) REVS.forEach((r, i) => fn(loops[k][load][i], `${k} at revs ${r}, load ${load}`, k, r, load)); };

test('every motor vehicle has an engine sound of its own class', () => {
  for (const [type, s] of Object.entries(SPECS)) assert.ok(s.bike ? !s.engine : s.engine in ENGINES, `${type}: ${s.engine}`);
});

test('engine loops are clean: in range, centred and without a click where they join', () => {
  each((x, name) => {
    assert.ok(x.every(Number.isFinite), name);
    assert.ok(peak(x) <= 1 && rms(x) > 0.03, `${name}: peak ${peak(x).toFixed(2)}, level ${rms(x).toFixed(3)}`);
    assert.ok(Math.abs(mean(x)) < 0.01, `${name}: off centre by ${mean(x).toFixed(3)}`);
    assert.ok(seam(x) < 1, `${name}: the join is a click`);
  });
});

test('an engine sounds at its firing frequency', () => {
  each((x, name, k, r) => {
    const wanted = (rpmAt(k, r) / 120) * ENGINES[k].cylinders; // each cylinder fires once every two turns of the crank
    const i = REVS.indexOf(r); const firing = (RATE * TURNS[i] * ENGINES[k].cylinders) / x.length; assert.ok(Math.abs(firing / wanted - 1) < 0.03, `${name}: recorded at ${firing.toFixed(1)} Hz instead of ${wanted.toFixed(1)}`);
    // Halfway between two firing harmonics there should be far less than on them.
    const y = outside(k, x); const on = Math.max(...[1, 2, 3, 4].map((n) => tone(y, firing * n, RATE)));
    const off = Math.max(...[1, 2, 3].map((n) => tone(y, firing * (n + 0.5) + 3, RATE)));
    assert.ok(on > off * 3, `${name}: ${firing.toFixed(0)} Hz does not stand out (${(on / off).toFixed(1)}x)`);
  });
});

test('an engine is a rough bundle of notes and no organ: no two cylinders alike, and no two bangs', () => {
  each((x, name, k, r) => {
    const y = outside(k, x); const { cylinders } = ENGINES[k]; const turns = TURNS[REVS.indexOf(r)]; const per = y.length / turns; let on = 0; let between = 0;
    for (let n = 1; n <= cylinders * 4; n++) { const p = tone(y, (n * RATE) / per, RATE) ** 2; if (n % cylinders) between += p; else on += p; }
    assert.ok(between < on * 2, `${name}: ${(between / on).toFixed(1)} times as much between the firing notes as on them; it seems to turn at half its speed`);
    let same = 0; let all = 0; for (let i = per; i < y.length; i++) { same += y[i] * y[i - per]; all += y[i] ** 2; } same /= all;
    assert.ok(same > 0.15 && same < 0.95, `${name}: one round is ${(same * 100).toFixed(0)}% the same as the next`);
  });
});

test('pressing the pedal makes an engine louder and brighter', () => {
  for (const k of KINDS) REVS.forEach((r, i) => {
    const [off, on] = [outside(k, loops[k][0][i]), outside(k, loops[k][1][i])];
    assert.ok(loud(on, RATE) > loud(off, RATE) * 1.3, `${k} at ${r}: ${(loud(on, RATE) / loud(off, RATE)).toFixed(2)}x as loud`);
    assert.ok(bright(on, RATE) > bright(off, RATE) * 1.1, `${k} at ${r}: ${bright(off, RATE).toFixed(0)} to ${bright(on, RATE).toFixed(0)} Hz`);
  });
});

// How many times faster than recorded a loop plays at these revs.
const stretch = (k, j, rev) => (engineRate(k, j, RATE) * engineSpeed(k, RATE) * rpmAt(k, rev)) / RATE;

test('revving through the loops never dips or jumps in level', () => {
  // Plays the loops the way the mixer does: each at its own rate, faded into the next.
  const play = (k, rev) => { const n = 32768; const out = new Float32Array(n); engineMix(rev).forEach((g, j) => { if (!g) return; const x = loops[k][1][j]; for (let i = 0; i < n; i++) { const p = i * stretch(k, j, rev); const a = Math.floor(p); const f = p - a; out[i] += g * (x[a % x.length] * (1 - f) + x[(a + 1) % x.length] * f); } }); return loud(outside(k, out), RATE, n); };
  for (const k of KINDS) {
    let was = play(k, REVS[0]);
    for (let rev = REVS[0] + 0.03; rev <= 1; rev += 0.03) { const now = play(k, rev); assert.ok(now / was > 0.78 && now / was < 1.28, `${k}: level goes ${was.toFixed(3)} to ${now.toFixed(3)} at revs ${rev.toFixed(2)}`); was = now; }
    assert.ok(play(k, 1) > play(k, REVS[0]), `${k} should be louder at the red line than at idle`);
  }
});

test('the revs you hear are the revs the engine makes', () => {
  for (const k of KINDS) for (const rev of [0.13, 0.4, 0.62, 0.9]) {
    engineMix(rev).forEach((g, i) => {
      const fast = stretch(k, i, rev); const turns = (fast * RATE * TURNS[i]) / loops[k][1][i].length;
      assert.ok(Math.abs((turns * 120) / rpmAt(k, rev) - 1) < 1e-9, `${k} at ${rev}: loop ${i} turns at ${(turns * 120).toFixed(1)} rpm, not ${rpmAt(k, rev).toFixed(1)}`);
      assert.ok(!g || (fast > 0.45 && fast < 2.2), `${k} at ${rev}: loop ${i} plays at ${fast.toFixed(2)}x`);
    });
  }
});

// Firefox plays a sound at a whole number of samples per second, and keeps its place in fractions of a sample, rounded down whenever the speed changes.
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
class Firefox {
  constructor(rate) { this.rate = rate; this.out = this.part = this.at = 0; this.of = 1; }
  play(speed, n) {
    const out = Math.trunc(48000 / speed); if (out !== this.out) { const of = out / gcd(this.rate, out); this.part = Math.min(of - 1, Math.floor((this.part * of) / this.of)); this.of = of; this.out = out; }
    this.part += (n * this.rate * this.of) / out; this.at += Math.floor(this.part / this.of); this.part %= this.of;
  }
}
test('the loops of an engine stay together for a whole drive, also in Firefox', () => {
  for (const k of KINDS) {
    const tapes = REVS.map((_, i) => new Firefox(engineRate(k, i, RATE))); const rng = makeRng(5); let rev = 0.13; let to = 1;
    for (let b = 0; b < 300 * 375; b++) { if (b % 500 === 0) to = rng.range(0.13, 1); rev += (to - rev) * 0.004; const speed = Math.fround(rpmAt(k, rev) * engineSpeed(k, RATE)); for (const t of tapes) t.play(speed, 128); }
    const bangs = tapes.map((t, i) => ((t.at + t.part / t.of) / (loops[k][1][i].length / TURNS[i])) * ENGINES[k].cylinders); const apart = Math.max(...bangs) - Math.min(...bangs);
    assert.ok(apart < 0.15, `${k}: after five minutes the loops are ${apart.toFixed(2)} of a bang apart`);
  }
});

test('engine recordings use sample rates that every browser takes', () => {
  for (const k of KINDS) REVS.forEach((_, i) => { const r = engineRate(k, i, RATE); assert.ok(Number.isInteger(r) && r >= 8000 && r <= 96000, `${k} ${i}: ${r} Hz`); });
});

// ---------------------------------------------------------------- effects
const shot = (name, seed = 1) => SOUNDS[name].make(RATE, makeRng(seed));
const part = (x, from, to) => x.subarray(Math.round(from * RATE), Math.round(to * RATE));

test('the game never asks for a sound that does not exist', () => {
  const files = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((f) => f.endsWith('.js'));
  const asked = new Set();
  for (const f of files) for (const m of readFileSync(new URL(`../src/${f.replaceAll('\\', '/')}`, import.meta.url), 'utf8').matchAll(/(?:fx\.sound|audio\.play|this\.play)\(([^,;]*)/g)) for (const q of m[1].matchAll(/'(\w+)'/g)) asked.add(q[1]);
  assert.ok(asked.size > 20, `only found ${[...asked]}`);
  assert.deepEqual([...asked].filter((n) => !(n in SOUNDS)), []);
});

test('effects start and end in silence, stay in range and carry no thump of their own', () => {
  for (const [name, s] of Object.entries(SOUNDS)) for (let k = 0; k < (s.n ?? 1); k++) {
    const x = shot(name, k + 1); const what = `${name} ${k}`;
    assert.ok(x.every(Number.isFinite), what);
    assert.ok(peak(x) <= 1 && peak(x) > 0.02, `${what}: peak ${peak(x).toFixed(2)}`);
    assert.ok(Math.abs(x[0]) < 0.02 * peak(x) && rms(x.subarray(-32)) < 0.01 * peak(x), `${what} starts at ${x[0].toFixed(3)}, ends at ${rms(x.subarray(-32)).toFixed(3)}`);
    assert.ok(Math.abs(mean(x)) < 0.004, `${what}: off centre by ${mean(x).toFixed(4)}`);
  }
});

test('sounds you hear a lot come in several takes', () => {
  for (const name of ['step', 'dent', 'crash', 'kerb', 'thud', 'hit', 'backfire']) {
    assert.ok(SOUNDS[name].n >= 3, name);
    const [a, b] = [shot(name, 1), shot(name, 2)]; let d = 0; const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) d += (a[i] - b[i]) ** 2;
    assert.ok(Math.sqrt(d / n) > 0.3 * rms(a), `${name}: the takes are the same`);
  }
});

test('ambience loops are clean and join without a click', () => {
  for (const [name, l] of Object.entries(LOOPS)) channels(l.make(RATE, makeRng(5))).forEach((x, c) => {
    const what = `${name}, channel ${c}`;
    assert.ok(x.every(Number.isFinite), what);
    assert.ok(peak(x) <= 1 && rms(x) > 0.01, `${what}: peak ${peak(x).toFixed(2)}, level ${rms(x).toFixed(3)}`);
    assert.ok(Math.abs(mean(x)) < 0.01, `${what}: off centre by ${mean(x).toFixed(3)}`);
    assert.ok(seam(x) < 1, `${what}: the join is a click`);
  });
});

test('rain, wind and the city hum are wide, not mono', () => {
  for (const name of ['rain', 'wind', 'city']) {
    const [l, r] = LOOPS[name].make(RATE, makeRng(5)); let s = 0; for (let i = 0; i < l.length; i++) s += l[i] * r[i];
    assert.ok(Math.abs(s / l.length / (rms(l) * rms(r))) < 0.4, name);
  }
});

test('the siren goes up and down between two clear notes', () => {
  const x = LOOPS.siren.make(RATE, makeRng(5)); const t = x.length / RATE;
  const [a, b] = [pitch(part(x, t * 0.12, t * 0.4), RATE), pitch(part(x, t * 0.62, t * 0.9), RATE)];
  const step = 12 * Math.log2(Math.max(a, b) / Math.min(a, b));
  assert.ok(step > 3.5 && step < 5.6, `${a.toFixed(0)} and ${b.toFixed(0)} Hz are ${step.toFixed(1)} semitones apart`);
});

// ---------------------------------------------------------------- voices
// Lines that the tests let people say.
const RINUS = { who: 'Rinus', text: 'I might have something for you. Transport. Slightly greasy. Nobody asks what is in a drum if it smells bad enough.' };
const line = (o = {}) => ({ ...RINUS, t: 9, ...o }); const shouting = (o = {}) => ({ id: 1, y: 0, role: 'officer', look: { voice: 'sergeant' }, ...o });

test('every line in the game has been recorded, and the game has the newest recordings', () => {
  const { sound, takes, missing } = pack(); assert.deepEqual(missing, []); assert.deepEqual(TAKES, takes, 'run npm run build'); assert.deepEqual(globalThis.VOICES, sound, 'run npm run build');
  assert.ok(script().length > 400, `${script().length} lines`); // or the list itself has gone blind
});

test('the page to listen to the voices introduces everybody, with a line that they really say', () => {
  const page = readFileSync(new URL('../voices/listen.html', import.meta.url), 'utf8'); const cast = Object.values(new Function(`return ${page.match(/const CAST = (\{[\s\S]*?\n\});/)[1]}`)()).flat();
  assert.deepEqual(cast.map(([who]) => who).sort(), [...new Set(script().map((l) => l.who))].sort()); for (const [who, , , text] of cast) assert.ok(TAKES[who][text], `${who}: ${text}`);
});

test('nobody drawls and nobody gabbles', () => {
  for (const { who, text } of script()) { const t = TAKES[who][text]; assert.ok(t > 0.3 && t < 1.3 + text.length * 0.115 && t > text.length * 0.034, `${who} takes ${t} s to say "${text}"`); }
});

test('people have a voice that suits them, and only say what it has recorded', () => {
  const met = new Set(); for (let k = 0; k < 600; k++) for (const role of ['ped', 'officer', 'guard']) { const { look } = new Person(0, 0, role); met.add(look.voice); if (role === 'ped') assert.equal(look.hair === 0x8c8c8c, ['granny', 'grandpa'].includes(look.voice)); assert.equal(typeof isMan(look), 'boolean'); }
  assert.deepEqual([...met].sort(), Object.keys(VOICES).filter((v) => v.length > 1).sort());
  for (const [who, kinds] of Object.entries(VOICES)) for (const kind of kinds) for (const text of LINES[kind]) assert.ok(TAKES[who]?.[text], `${who}: ${text}`);
});

test('a mouth opens for loud sounds and closes in between', () => {
  const x = new Float32Array(48000); for (let i = 12000; i < 24000; i++) x[i] = Math.sin(i * 0.05) * 0.4; const m = lips(x, 48000);
  assert.equal(m.length, FRAMES); assert.ok(m[5] < 0.01 && m[18] > 0.9 && m[40] < 0.01, `${m[5]}, ${m[18]}, ${m[40]}`);
});

// ---------------------------------------------------------------- hearing
const ear = (yaw = 0, o = {}) => ({ x: 100, y: 1.5, z: -50, vx: 0, vz: 0, yaw, ...o });
// A source at so many metres in front and to the right of someone looking along yaw.
const from = (e, ahead, right, o = {}) => ({ x: e.x + Math.sin(e.yaw) * ahead - Math.cos(e.yaw) * right, y: 1.5, z: e.z + Math.cos(e.yaw) * ahead + Math.sin(e.yaw) * right, vx: 0, vz: 0, ...o });

test('right is right, whichever way the camera looks', () => {
  for (const yaw of [0, 0.7, 1.57, 2.9, -2.2]) {
    const e = ear(yaw);
    assert.ok(hear(e, from(e, 0, 12)).pan > 0.6, `yaw ${yaw}`);
    assert.ok(hear(e, from(e, 0, -12)).pan < -0.6, `yaw ${yaw}`);
    assert.ok(Math.abs(hear(e, from(e, 12, 0)).pan) < 0.01, `yaw ${yaw}`);
  }
});

test('distance makes a sound quieter and duller, until it is gone', () => {
  const e = ear(); let was = hear(e, from(e, 2, 0));
  for (const d of [5, 10, 20, 40, 80, 119]) { const h = hear(e, from(e, d, 0)); assert.ok(h.gain < was.gain && h.cut < was.cut, `${d} m`); was = h; }
  assert.equal(hear(e, from(e, 121, 0)).gain, 0);
  assert.ok(hear(e, from(e, 121, 0, { far: 300 })).gain > 0.01);
  assert.ok(hear(e, from(e, -15, 0)).cut < hear(e, from(e, 15, 0)).cut, 'behind you is duller than in front');
});

test('a passing car drops in pitch, a car beside you does not', () => {
  const e = ear(0, { vz: 10 });
  assert.ok(hear(e, from(e, 40, 0, { vz: -20 })).rate > 1.07);
  assert.ok(hear(e, from(e, -40, 0, { vz: -20 })).rate < 0.93);
  assert.ok(Math.abs(hear(e, from(e, 5, 3, { vz: 10 })).rate - 1) < 1e-9);
});

test('a sound right on top of you is centred and steady', () => {
  const h = hear(ear(), { ...ear(), vx: 60, vz: 60 });
  assert.ok(Object.values(h).every(Number.isFinite), JSON.stringify(h));
  assert.ok(Math.abs(h.pan) < 1e-6 && Math.abs(h.rate - 1) < 0.01 && h.gain <= 1);
});

test('a building in the way muffles', () => {
  const e = ear(); const [open, shut] = [0, 1].map((hidden) => hear(e, from(e, 30, 0, { hidden })));
  assert.ok(shut.gain < open.gain * 0.7 && shut.cut < open.cut * 0.4);
});

test('streets echo, the riverside does not, and only the riverside laps', () => {
  const city = buildCity(); const avg = (f, list) => list.reduce((a, [x, z]) => a + f(city, x, z), 0) / list.length;
  // Along the high street, and on the bridge in the middle of the river.
  const street = [15, 45, 75, 105, 135].map((f) => { const p = lane.at(f); return [p.x, p.z]; }); const bridge = [[40, -20], [40, 0], [40, 20]]; const quay = [[-20, -76], [-20, 76], [100, 76]];
  assert.ok(avg(enclosure, street) > 0.5, `street ${avg(enclosure, street).toFixed(2)}`);
  assert.ok(avg(enclosure, bridge) < 0.05, `bridge ${avg(enclosure, bridge).toFixed(2)}`);
  assert.ok(avg(enclosure, quay) < avg(enclosure, street) * 0.7, `quay ${avg(enclosure, quay).toFixed(2)}`);
  assert.ok(avg(waterside, bridge) > 0.4 && avg(waterside, quay) > 0.2 && avg(waterside, street) === 0);
  const canal = city.edges.filter((e) => /gracht/.test(e.street.name)).map((e) => { const p = e.path.at(e.len / 2); return [p.x, p.z]; }); assert.ok(avg(waterside, canal) > 0.1, 'silent canals');
});

// ---------------------------------------------------------------- music
const ON = STATIONS.map((s, k) => k).filter((k) => STATIONS[k].bpm);
const bar = (f, b) => Array.from({ length: 16 }, (_, k) => f(b * 16 + k).map((e) => ({ ...e, step: b * 16 + k }))).flat();
const DRUMS = new Set(Object.keys(BAND).filter((n) => !BAND[n].notes));
// Notes that rub: a melody one semitone above a chord note that is sounding, unless the chord has it as well.
function clashes(f, bars) {
  const all = []; for (let b = 0; b < bars; b++) all.push(...bar(f, b)); const chords = all.filter((e) => e.part === 'chord');
  return all.filter((e) => e.part === 'tune').filter((t) => { const now = chords.filter((c) => c.step < t.step + t.len && c.step + c.len > t.step).map((c) => c.n % 12); return !now.includes(t.n % 12) && now.some((n) => (n + 1) % 12 === t.n % 12); });
}

test('every station has something to play in every bar, on instruments that exist', () => {
  for (const st of ON) for (let b = 0; b < 64; b++) {
    const all = bar((i) => notes(st, i), b);
    assert.ok(all.length >= 3, `${STATIONS[st].name}, bar ${b}: ${all.length} notes`);
    for (const e of all) { assert.ok(e.play in BAND, e.play); assert.ok(e.v > 0 && e.v <= 1.2 && (DRUMS.has(e.play) || (e.n >= 24 && e.n <= 96 && e.len > 0)), JSON.stringify(e)); }
  }
});

test('the tunes never rub against their own chords', () => {
  for (const st of ON) assert.deepEqual(clashes((i) => notes(st, i), 64).map((e) => `bar ${Math.floor(e.step / 16)} step ${e.step % 16}: ${e.n}`), [], STATIONS[st].name);
  for (const level of [1, 3, 5]) assert.deepEqual(clashes((i) => score(level, true, i), 16).map((e) => `bar ${Math.floor(e.step / 16)}: ${e.n}`), [], `chase at ${level}`);
});

test('songs have parts: not every eight bars are the same', () => {
  for (const st of ON) { const parts = new Set(Array.from({ length: 4 }, (_, k) => JSON.stringify(Array.from({ length: 128 }, (_, i) => notes(st, k * 128 + i).map((e) => [e.play, e.n]))))); assert.ok(parts.size >= 3, `${STATIONS[st].name}: ${parts.size}`); }
});

test('the chase music grows with the heat and goes quiet when nobody sees you', () => {
  const count = (level, seen) => { let n = 0; for (let b = 0; b < 8; b++) n += bar((i) => score(level, seen, i), b).length; return n; };
  assert.equal(count(0, true), 0);
  for (let l = 1; l < 5; l++) assert.ok(count(l + 1, true) > count(l, true), `level ${l + 1}`);
  for (let l = 2; l <= 5; l++) assert.ok(count(l, false) < count(l, true) * 0.7 && count(l, false) > 0, `level ${l}, unseen`);
});

test('every note of the band is clean and in tune', () => {
  for (const [name, i] of Object.entries(BAND)) if (i.make) for (const n of i.notes ?? [null]) {
    for (const x of channels(i.make(RATE, makeRng(3), n))) {
      const what = `${name} ${n ?? ''}`;
      assert.ok(x.every(Number.isFinite) && peak(x) <= 1 && peak(x) > 0.02 && Math.abs(x[0]) < 0.02 && rms(x.subarray(-32)) < 0.01, what);
      if (n === null || i.loose) continue;
      const want = 440 * 2 ** ((n - 69) / 12); const got = pitch(part(x, 0.02, 0.5), RATE, want * 0.7, want * 1.45);
      assert.ok(Math.abs(12 * Math.log2(got / want)) < 0.35, `${what}: ${got.toFixed(1)} Hz instead of ${want.toFixed(1)}`);
    }
  }
  // No note is stretched so far from its recording that it sounds like a toy.
  for (const st of ON) for (let i = 0; i < 1024; i++) for (const e of notes(st, i)) if (e.n) assert.ok(Math.abs(reach(e.play, e.n).shift) <= 7, `${e.play} ${e.n}`);
});

// What makes it the eighties.
const tape = (name, n = BAND[name].notes?.[1] ?? null) => channels(BAND[name].make(RATE, makeRng(3), n));
test('big drums fill a hall that shuts at once', () => {
  for (const name of ['snare', 'tom']) {
    const [x] = tape(name); const at = (s) => rms(part(x, s, s + 0.03)); let shut = 0; for (let s = 0.12; s < x.length / RATE - 0.06; s += 0.005) if (at(s) > 0.22 * at(0)) shut = s;
    assert.ok(shut > 0.18, `${name}: the hall is gone after ${shut.toFixed(2)} s`); assert.ok(at(shut + 0.05) < 0.12 * at(shut - 0.03), `${name}: the hall fades instead of shutting`);
  }
});
test('keys, pads, brass and big drums are wide; the bass and the kick stay in the middle', () => {
  const same = ([l, r]) => { let a = 0; let b = 0; let c = 0; for (let i = 0; i < l.length; i++) { a += l[i] * r[i]; b += l[i] ** 2; c += r[i] ** 2; } return a / Math.sqrt(b * c); };
  for (const name of ['tines', 'pad', 'horns', 'chime', 'snare', 'clap']) { const x = tape(name); assert.equal(x.length, 2, name); assert.ok(same(x) < 0.97 && same(x) > -0.3, `${name}: left and right are ${same(x).toFixed(2)} alike`); }
  for (const name of ['bass', 'deep', 'kick']) assert.equal(tape(name).length, 1, name);
});
test('a synth bass opens bright and closes at once', () => {
  const [x] = tape('bass'); const early = bright(part(x, 0.005, 0.07), RATE, 2048); const late = bright(part(x, 0.25, 0.32), RATE, 2048);
  assert.ok(early > late * 1.6, `${early.toFixed(0)} Hz, then ${late.toFixed(0)}`);
});
const TUNES = [...ON.map((st) => [STATIONS[st].name, (i) => notes(st, i), STATIONS[st].bpm]), ...[1, 2, 3, 4, 5].map((l) => [`chase at ${l}`, (i) => score(l, true, i), 138])];
test('no recording runs out before its note does', () => {
  for (const [name, f, bpm] of TUNES) for (let i = 0; i < 1024; i++) for (const e of f(i)) if (e.part === 'chord') {
    const { key, shift } = reach(e.play, e.n); const secs = kit.kit.raw.get(key); const long = channels(secs)[0].length / RATE / 2 ** (shift / 12); assert.ok(long >= (e.len * 15) / bpm, `${name}: ${e.play} ${e.n} lasts ${long.toFixed(1)} s of ${((e.len * 15) / bpm).toFixed(1)}`);
  }
});
test('a song takes its time: it does not start over within a minute and a half', () => {
  for (const st of ON) {
    const bars = Math.floor((90 * STATIONS[st].bpm) / 240); const as = (b) => JSON.stringify(bar((i) => notes(st, i), b).map((e) => [e.play, e.n, e.step % 16])); const start = [0, 1, 2, 3].map(as).join();
    for (let b = 4; b < bars; b++) assert.notEqual([0, 1, 2, 3].map((k) => as(b + k)).join(), start, `${STATIONS[st].name} starts over at bar ${b}`);
  }
});
test('the band has nobody who never plays', () => {
  const heard = new Set(TUNES.flatMap(([, f]) => Array.from({ length: 1024 }, (_, i) => f(i).map((e) => e.play)).flat()));
  assert.deepEqual(Object.keys(BAND).filter((n) => !heard.has(n)), []);
});

const listen = () => { const ctx = new DeafContext(); const out = ctx.createGain(); out.connect(ctx.destination); const radio = new Radio(ctx, out, (key) => { const b = ctx.createBuffer(1, 16000, 32000); b.key = key; return b; }); return { ctx, radio, playing: () => [...ctx.sources] }; };
test('the radio keeps time', () => {
  const { ctx, radio, playing } = listen(); const at = new Set(); const st = STATIONS.findIndex((s) => /^Havenbonk/.test(s.name)); const { bpm } = STATIONS[st];
  for (let k = 0; k < 600; k++) { radio.update(st, 0.5); for (const s of playing()) if (s.buffer.key === 'kick') at.add(s.started.toFixed(4)); ctx.tick(STEP * (k % 9 === 0 ? 2 : 0.9)); }
  const t = [...at].map(Number).sort((a, b) => a - b); assert.ok(t.length > 20, `${t.length} beats`);
  for (let i = 1; i < t.length; i++) assert.ok(Math.abs(t[i] - t[i - 1] - 60 / bpm) < 0.001, `beat ${i} comes after ${(t[i] - t[i - 1]).toFixed(3)} s`);
});

test('switching stations or turning it off cuts the old song', () => {
  const { ctx, radio, playing } = listen(); const run = (st, secs) => { for (let t = 0; t < secs; t += STEP) { radio.update(st, 0.5); ctx.tick(STEP); } };
  run(0, 4); const old = playing(); assert.ok(old.length > 0);
  run(2, 0.5); assert.ok(old.every((s) => ctx.level(s) < 1e-3), 'the old song plays on'); assert.ok(playing().some((s) => ctx.level(s) > 0.01));
  run(null, 0.5); assert.ok(playing().every((s) => ctx.level(s) < 1e-3)); run(null, 5); assert.equal(playing().length, 0);
});

test('echoes fall on the beat, in a hall, and go when the song goes', () => {
  const { ctx, radio } = listen(); const made = { createDelay: [], createConvolver: [] }; for (const k of Object.keys(made)) { const make = ctx[k].bind(ctx); ctx[k] = (...a) => { const n = make(...a); made[k].push(n); return n; }; }
  const run = (what, secs) => { for (let t = 0; t < secs; t += STEP) { radio.update(what, 0.5); ctx.tick(STEP); } };
  for (const st of ON) {
    made.createDelay.length = made.createConvolver.length = 0; run(st, 2); const { delayTime } = made.createDelay[0]; const step = 15 / STATIONS[st].bpm;
    assert.ok(Math.abs(delayTime.value / step - 3) < 1e-6, `${STATIONS[st].name}: an echo after ${(delayTime.value / step).toFixed(2)} steps`); assert.ok(made.createConvolver[0].buffer, 'no hall');
  }
  run(null, 1); const out = [...made.createDelay, ...made.createConvolver]; const reaches = (n, seen = new Set()) => { if (n === ctx.destination) return true; if (!n.out || seen.has(n)) return false; seen.add(n); return [...n.out].some((o) => reaches(o, seen)); };
  assert.ok(out.length && out.every((n) => !reaches(n)), 'the hall of the old song still hangs on the speakers');
});

// ---------------------------------------------------------------- the mixer, driven by the real game
const STEP = 1 / 60;
const kit = new Audio(); while (kit.prepare(1e9)); // made once, shared by the tests below
function city(setup) {
  const ctx = new DeafContext(); const audio = new Audio(kit.kit); audio.start(ctx);
  const game = new Game({ fx: new Proxy({}, { get: (_, k) => (k === 'sound' ? (n, x, z, v) => audio.play(n, x === undefined ? null : { x, z }, v) : k === 'bang' ? (hit) => audio.bang(hit) : k === 'say' ? (p, t) => audio.mumble(p, t) : k === 'moved' ? () => audio.moved() : () => {}) }) });
  game.story.intro = false; game.story.chapter = 99; game.peace = true;
  const view = { yaw: 0, rainNow: 0.8, cam: { position: { x: 0, y: 2, z: 0 } } };
  const follow = () => { const p = game.player; Object.assign(view.cam.position, { x: p.x - Math.sin(view.yaw) * 5, y: p.y + 2, z: p.z - Math.cos(view.yaw) * 5 }); };
  const run = (secs, keys = {}, playing = true) => { for (let t = 0; t < secs - 1e-9; t += STEP) { if (playing) game.step(STEP, { mx: 0, my: 0, yaw: view.yaw, ...(typeof keys === 'function' ? keys(t) : keys) }); follow(); audio.update(game, view, playing, STEP); ctx.tick(STEP); } };
  setup?.(game);
  const heard = (name) => ctx.loops().filter((s) => s.name === name);
  return { ctx, audio, game, view, run, heard, engines: () => ctx.loops().filter((s) => /^engine/.test(s.name)) };
}
// A straight street in the old town. Places in it are metres ahead of its start and metres to the right of the lane.
const lane = straight(buildCity(), 150, 4); const stand = (g, f, r = 0) => { const p = lane.at(f, r); g.teleport(p.x, p.z, lane.yaw); }; const park = (g, type, f, r = 0) => { const p = lane.at(f, r); const v = g.addVehicle(type, p.x, p.z, lane.yaw); v.keep = true; return v; };
const inCar = (type = 'sedan', speed = 12) => (g) => { stand(g, 28); const v = park(g, type, 28); v.immortal = true; g.board(v); lane.go(v, speed); };
const alone = (g) => { g.vehicles = g.vehicles.filter((v) => v === g.player.vehicle); g.population.update = () => {}; g.police.update = () => {}; g.peds = []; g.trams = []; }; // and nobody who switches a siren off

test('without a sound card, or with sound blocked, the game plays on in silence', () => {
  const view = { yaw: 0, rainNow: 1, cam: { position: { x: 0, y: 2, z: 0 } } }; const game = new Game();
  for (const Broken of [undefined, class { constructor() { throw new Error('no device'); } }, class extends DeafContext { constructor() { super(); this.state = 'suspended'; } resume() { return Promise.reject(new Error('not allowed')); } }]) {
    const a = new Audio(kit.kit); a.Context = Broken;
    a.start(); a.start(); a.play('boom', { x: 1, z: 1 }); a.play('nonsense'); a.setVolume(0.5, 0.5); a.mumble(game.player, 'Hello'); a.update(game, view, true, STEP); a.update(game, view, false, STEP);
  }
});

test('pausing silences the city and carrying on brings it back', () => {
  const c = city(inCar()); c.run(2, { my: 1 });
  assert.ok(c.engines().length > 0 && c.heard('spray').length > 0);
  c.run(0.5, {}, false);
  assert.deepEqual(c.engines().map((s) => s.name), []); assert.deepEqual(c.heard('spray'), []);
  c.run(0.5, { my: 1 });
  assert.ok(c.engines().length > 0);
});

test('a tab you cannot see makes no sound, and wakes up again', () => {
  const c = city(inCar()); c.run(1, { my: 1 });
  c.audio.sleep(); assert.equal(c.ctx.state, 'suspended'); assert.deepEqual(c.engines(), [], 'the engine would come back with a jolt');
  c.audio.wake(); assert.equal(c.ctx.state, 'running');
  // Before the first click there is nothing to stop, and browsers do not allow anything to start.
  let made = 0; const never = new Audio(kit.kit); never.Context = class extends DeafContext { constructor() { super(); made++; } }; never.sleep(); never.wake(); assert.equal(made, 0, 'sound without a click'); never.start(); assert.equal(made, 1);
});

// How loud the sources with these names are at your ears together, in dB: each recording times every knob on its way.
const strength = new WeakMap();
function dB(c, names) {
  // As loud as it is at the speed it is played at. An engine is heard through the car around it.
  const force = (s) => { const step = Math.round(Math.log2(s.buffer.sampleRate * c.ctx.at(s.playbackRate)) * 12); const known = strength.get(s.buffer) ?? strength.set(s.buffer, {}).get(s.buffer); const x = s.buffer.getChannelData(0); const fast = 2 ** (step / 12); return known[step] ??= loud(s.name.startsWith('engine') ? outside(s.voice.kind, x, fast / RATE) : x, fast); };
  let sum = 0; for (const s of c.ctx.sources) if (names.test(s.name)) sum += (c.ctx.level(s) * force(s)) ** 2;
  return 10 * Math.log10(sum + 1e-12);
}
test('the weather stays behind the things that happen in it', () => {
  const street = (g) => { stand(g, 40, 4.5); alone(g); g.clock = 14; }; const weather = /^(rain|roof|canopy|city|quay|wind)$/;
  const calm = city(street); calm.run(1); const outside = dB(calm, weather);
  // A car going by at 50 km/h, 4.5 metres away.
  const by = city(street); const v = park(by.game, 'sedan', 0); v.driver = by.game.makeDriver(v); let loudest = -99;
  for (let k = 0; k < 60; k++) { by.run(0.1, () => { Object.assign(v, lane.at((v.x - lane.x) * lane.s + (v.z - lane.z) * lane.c)); lane.go(v, 14); v.throttle = 0.4; return {}; }); loudest = Math.max(loudest, dB(by, /^(engine|spray)/)); }
  assert.ok(loudest > outside + 5, `a passing car ${loudest.toFixed(1)}, the weather ${outside.toFixed(1)}`);
  const car = city((g) => { inCar('sedan', 14)(g); alone(g); g.clock = 14; }); car.run(1.5, { my: 0.35 }); const inside = dB(car, weather); const cruise = dB(car, /^engine/);
  assert.ok(cruise > inside + 2, /* and the closed window takes off more */ `your engine ${cruise.toFixed(1)}, the weather ${inside.toFixed(1)}`);
  car.run(2, { my: 1 }); const flat = dB(car, /^engine/); assert.ok(flat > cruise + 3, `flat out ${flat.toFixed(1)}, cruising ${cruise.toFixed(1)}`);
  const bang = city(street); bang.run(0.5); bang.audio.play('boom', lane.at(46, -3.5)); const boom = dB(bang, /^boom$/);
  assert.ok(boom > flat + 6, `an explosion at 10 metres ${boom.toFixed(1)}, your engine flat out ${flat.toFixed(1)}`);
});

test('a car taken from its driver is still running, a parked one has to be started', () => {
  const heardAfter = (taken) => {
    const c = city((g) => { stand(g, 28, 2); alone(g); const v = park(g, 'sedan', 28); if (taken) v.driver = g.makeDriver(v); });
    c.run(0.2); const v = c.game.vehicles[0]; const gaps = []; let started = false;
    c.run(0.05, { enter: true }); assert.ok(c.game.player.entering, 'not getting in');
    for (let k = 0; k < 90; k++) { c.run(STEP); if (c.game.player.vehicle === v) { gaps.push(c.engines().length === 0); started ||= [...c.ctx.sources].some((s) => s.name === 'start'); } }
    assert.ok(gaps.length > 10, 'never got in'); return { silent: gaps.filter(Boolean).length * STEP, started };
  };
  const parked = heardAfter(false); assert.ok(parked.started && parked.silent > 0.3, JSON.stringify(parked));
  const taken = heardAfter(true); assert.ok(!taken.started && taken.silent < 0.1, JSON.stringify(taken));
});

test('the crane hums while it works', () => {
  const c = city((g) => { alone(g); g.enterCrane(); }); c.run(1); assert.equal(c.heard('winch').length, 0);
  c.run(1.5, { my: 1 }); assert.equal(c.heard('winch').length, 1, 'trolley'); c.run(6); assert.equal(c.heard('winch').length, 0, 'at rest');
  c.run(0.6, { run: true }); assert.equal(c.heard('winch').length, 1, 'hoist'); c.game.leaveCrane(); c.run(0.6); assert.equal(c.heard('winch').length, 0, 'on the ground');
});

test('in a car the weather is outside: duller, and drumming on the roof', () => {
  const c = city((g) => { inCar('sedan', 0)(g); alone(g); }); c.run(1);
  assert.equal(c.heard('roof').length, 1); assert.ok(c.audio.pane.frequency.value < 5000, `${c.audio.pane.frequency.value} Hz inside`);
  c.game.leave(); c.run(1);
  assert.equal(c.heard('roof').length, 0); assert.ok(c.audio.pane.frequency.value > 14000, `${c.audio.pane.frequency.value} Hz outside`);
  // A bicycle has no windows.
  const b = city((g) => { inCar('fiets', 4)(g); alone(g); }); b.run(1);
  assert.equal(b.heard('roof').length, 0); assert.ok(b.audio.pane.frequency.value > 14000);
});

test('a ring of police cars does not drown out everything else', () => {
  const ring = (n) => { const c = city((g) => { stand(g, 60); alone(g); for (let k = 0; k < n; k++) park(g, 'wacht', 68 - Math.floor(k / 2) * 16, 5 - (k % 2) * 10).siren = true; }); c.run(0.5); return dB(c, /^siren$/); };
  const one = ring(1); const four = ring(4); assert.ok(four > one && four < one + 3, `one siren ${one.toFixed(1)}, four ${four.toFixed(1)}`);
});

test('people do not all talk at once', () => {
  const c = city((g) => { stand(g, 60); alone(g); }); c.run(0.2);
  for (let k = 0; k < 6; k++) { c.audio.mumble(shouting({ id: k, ...lane.at(62, -2 - k) }), LINES.officer[k % 5]); c.run(0.1); }
  const talking = [...c.ctx.sources].filter((s) => s.name === 'speech').length; assert.ok(talking > 0 && talking <= 2, `${talking} voices`);
});

test('getting out, sinking, blowing up or being arrested stops the engine', () => {
  for (const [how, act] of [['getting out', (g) => g.leave()], ['arrest', (g) => g.arrested()], ['blowing up', (g) => { g.player.vehicle.immortal = false; g.blowUp(g.player.vehicle); }], ['sinking', (g) => { const v = g.player.vehicle; v.x = -60; v.z = 0; v.y = 0.2; v.grounded = false; }]]) {
    const c = city((g) => { inCar()(g); alone(g); }); c.run(2, { my: 1 });
    assert.ok(c.engines().length > 0, how);
    act(c.game); alone(c.game); c.run(how === 'sinking' ? 5 : 1);
    assert.deepEqual(c.engines().map((s) => s.name), [], how);
  }
});

test('one speed drives all loops of an engine, from the first moment', () => {
  const c = city((g) => { inCar('sport', 0)(g); alone(g); });
  for (const secs of [STEP, 3, 0.5]) { // three seconds in, the blip after starting is over
    c.run(secs, { my: 1 }); const { parts } = c.audio.own; const speeds = new Set(parts.map((p) => c.ctx.at(p.s.playbackRate)));
    assert.equal(speeds.size, 1, `different speeds: ${[...speeds]}`); assert.ok([...speeds][0] > 0, 'standing still');
    for (const { s, i } of parts) assert.equal(s.buffer.sampleRate, engineRate('sport', i, RATE));
    const turns = [...speeds][0] * (parts[0].s.buffer.sampleRate / (parts[0].s.buffer.length / TURNS[0])); const rpm = rpmAt('sport', Math.min(1.02, c.game.player.vehicle.rpm));
    if (secs > STEP) assert.ok(Math.abs((turns * 120) / rpm - 1) < 0.01, `${(turns * 120).toFixed(0)} heard, ${rpm.toFixed(0)} on the dial`);
  }
});

test('an engine is heard through the car around it, and never turns perfectly evenly', () => {
  const c = city((g) => { inCar('van', 14)(g); alone(g); }); c.run(3, { my: 0.6 }); const { parts, body, drift, sway, revs, speed } = c.audio.own;
  for (const { s } of parts) for (const g of s.out) assert.deepEqual([...g.out], [body], 'some of it goes past the car');
  assert.equal(body.normalize, false); assert.equal(body.buffer.sampleRate, c.ctx.sampleRate, 'browsers refuse any other'); const x = body.buffer.getChannelData(0); assert.ok(x.every(Number.isFinite) && peak(x) > 0.01 && Math.abs(x.at(-1)) < 1e-4, 'the answer of the car is cut off');
  const way = drift.buffer.getChannelData(0); assert.ok(peak(way) <= 1 && peak(way) > 0.8 && seam(way) < 2); assert.ok([...drift.out].some((g) => g.out.has(revs.offset)), 'it drifts without the revs'); assert.ok(sway.v / speed.v > 0.002 && sway.v / speed.v < 0.015, `${((sway.v / speed.v) * 100).toFixed(1)}% up and down`);
});

test('burning rubber screeches as long as it lasts', () => {
  const c = city((g) => { stand(g, 28); const v = park(g, 'sedan', 28); g.board(v); alone(g); }); c.run(1, {}); const level = () => c.heard('skid').reduce((s, q) => Math.max(s, c.ctx.level(q)), 0); assert.ok(level() < 0.01, 'a parked car screeches');
  c.run(1.5, { my: 1, hand: true }); const loud = level(); assert.ok(loud > 0.2, `only ${loud.toFixed(2)}`); assert.ok(c.game.player.vehicle.speed < 0.2); c.run(0.8, { hand: true }); assert.ok(level() < loud * 0.05, 'it goes on');
});

test('switching cars switches engines', () => {
  const c = city((g) => { inCar('sport', 0)(g); alone(g); }); c.run(2, { my: 1 });
  const g = c.game; g.leave(); const v = g.addVehicle('truck', g.player.x, g.player.z, 0); v.keep = true; g.board(v); alone(g); c.run(2, { my: 1 });
  assert.deepEqual([...new Set(c.engines().map((s) => s.name))], ['engine truck']);
});

test('a new game leaves nothing of the old one sounding', () => {
  const c = city((g) => { inCar('sport', 0)(g); alone(g); });
  const cop = c.game.addVehicle('wacht', c.game.player.x + 6, c.game.player.z, 0); cop.siren = true; cop.driver = c.game.makeDriver(cop); cop.horn = 9;
  c.game.story.line = line();
  c.run(2, { my: 1 }); const before = c.ctx.loops().map((s) => s.name); for (const name of ['engine sport', 'engine five', 'siren', 'horn']) assert.ok(before.includes(name), `${name} not heard before`);
  c.game.restart(null); c.game.story.intro = false; c.game.peace = true; alone(c.game);
  c.run(1, {}); const after = c.ctx.loops().map((s) => s.name).filter((n) => /^(engine|siren|horn|skid|road|spray|roof)/.test(n) && c.ctx.loops().some((s) => s.name === n && c.ctx.level(s) > 0.001));
  assert.deepEqual([...new Set(after)], []); assert.ok(![...c.ctx.sources].some((s) => s.name === 'speech'), 'still talking');
});

test('inside the disco nothing of the traffic outside is heard, and back on the pavement it is', () => {
  const D = POI.dweil; const c = city((g) => { g.own.dweil = PLACES.dweil.fresh(); g.teleport(D.x, D.z, Math.PI); alone(g); const cop = g.addVehicle('wacht', D.x - 8, D.z + 6, 1.5); cop.siren = true; cop.driver = g.makeDriver(cop); }); const sirens = () => c.heard('siren').length;
  c.run(1); assert.ok(sirens(), 'not heard in the street'); enterPlace(c.game, 'dweil'); c.run(2, (t) => ({ my: 1, yaw: t * 3 })); assert.equal(sirens(), 0); assert.ok(c.engines().length === 0); assert.ok(c.game.inside); leavePlace(c.game); c.run(1); assert.ok(sirens(), 'gone for good');
});

test('the engine you hear is the one you drive, and follows its revs', () => {
  const c = city((g) => { inCar('sport', 0)(g); alone(g); }); c.run(1.5);
  const revs = () => c.audio.own.revs.offset.value; const idle = revs();
  assert.ok(c.engines().every((s) => s.name.startsWith('engine sport')), String(c.engines().map((s) => s.name)));
  c.run(1.5, { my: 1 });
  assert.ok(revs() > idle * 3, `${idle.toFixed(0)} to ${revs().toFixed(0)} rpm`);
});

test('traffic has engines too, but no more than a handful at a time', () => {
  const engines = (c) => new Set(c.engines().map((s) => s.voice)).size;
  const jam = city((g) => { stand(g, 40, 4.5); alone(g); for (let k = 0; k < 9; k++) { const v = park(g, 'sedan', 12 + k * 7); v.driver = g.makeDriver(v); } });
  jam.run(1); assert.equal(engines(jam), 5, 'nine cars around you');
  const c = city((g) => { const p = corner(g.city); g.teleport(p.x, p.z); });
  for (let k = 0; k < 40; k++) {
    c.run(0.5); const { ear } = c.audio; assert.ok(engines(c) <= 5, `${engines(c)} at once`);
    const near = c.game.vehicles.find((v) => v.driver && v.spec.engine && v.alive && Math.hypot(v.x - ear.x, v.z - ear.z) < 45); assert.ok(!near || engines(c), `a ${near?.type} drives by in silence`);
  }
});

test('a siren sounds from every police car near you, and only while it is on', () => {
  const c = city((g) => { stand(g, 60); alone(g); for (const r of [0, -9]) park(g, 'wacht', 28, r).siren = true; });
  c.run(0.5); assert.equal(c.heard('siren').length, 2);
  c.game.vehicles[0].siren = false; c.run(0.7); assert.equal(c.heard('siren').length, 1);
});

test('a tram is heard from where it is, over its whole length', () => {
  const c = city((g) => { g.peds = []; g.vehicles = []; g.population.update = () => {}; g.police.update = () => {}; }); const g = c.game; const [t] = g.trams; g.trams = [t]; t.update = () => {}; t.s = 500; t.v = 10; t.place();
  const { path } = g.city.tram; const trams = (s) => { const p = path.at(s, 9); g.teleport(p.x, p.z); c.run(0.7); return c.heard('tram').length; }; // from the pavement beside the line
  for (const d of [-300, -170, 170, 300]) assert.equal(trams(500 + d), 0, `heard ${Math.abs(d)} m away`);
  t.cars.forEach((o, k) => assert.equal(trams(path.near(o.x, o.z).s), 1, `car ${k + 1} passes in silence`));
});

test('the horn sounds as long as you lean on it', () => {
  const c = city((g) => { inCar()(g); alone(g); }); c.run(0.5); assert.equal(c.heard('horn').length, 0);
  for (let k = 0; k < 6; k++) { c.run(0.25, { horn: true }); assert.equal(c.heard('horn').length, 1, `after ${(k + 1) / 4} s`); }
  c.run(1); assert.equal(c.heard('horn').length, 0);
});

test('nothing piles up during a long drive', () => {
  const c = city(inCar('sedan', 10)); c.game.peace = false; c.game.heat.set(5, c.game);
  const count = []; for (let k = 0; k < 24; k++) { c.game.heat.points = 5; c.game.heat.unseen = 0; c.game.player.hp = 100; c.game.player.arrest = 0; if (!c.game.player.vehicle && !c.game.player.out) inCar('sedan', 10)(c.game); c.run(2.5, (t) => ({ my: 1, mx: Math.sin(t * 2 + k), horn: k % 5 === 0 })); count.push(c.ctx.sources.size); }
  assert.ok(Math.max(...count) < 190, `up to ${Math.max(...count)} sources playing`);
  assert.ok(Math.max(...count.slice(-6)) < Math.max(...count.slice(0, 12)) * 1.6 + 20, `grows: ${count}`);
});

test('a pause in the middle of a sentence does not swallow the rest of it', () => {
  const c = city((g) => alone(g)); c.game.story.line = line();
  const left = () => Math.max(0, ...[...c.ctx.sources].filter((s) => s.name === 'speech' && c.ctx.level(s) > 0.01).map((s) => s.ends - c.ctx.currentTime));
  c.run(1); const rest = left(); assert.ok(rest > 1, `only ${rest.toFixed(1)} s to go`);
  for (const secs of [0.3, 6]) { c.run(secs, {}, false); assert.equal(left(), 0, 'talks during the pause'); c.run(0.2); } // twice, once for longer than the sentence lasts
  assert.ok(Math.abs(rest - 0.4 - left()) < 0.15, `${left().toFixed(1)} s left instead of ${(rest - 0.4).toFixed(1)}`);
  c.run(rest); assert.equal(left(), 0); c.run(0.5, {}, false); c.run(0.5); assert.equal(left(), 0, 'says it again');
});

test('whoever shouts at you does not finish the sentence somewhere else', () => {
  const c = city((g) => { stand(g, 60); alone(g); }); c.run(0.2); const talking = () => [...c.ctx.sources].some((s) => s.name === 'speech' && c.ctx.level(s) > 0.001);
  c.audio.mumble(shouting(lane.at(62, -3)), 'That is a fine. That is also a fine!'); c.run(0.7); assert.ok(talking(), 'nobody shouts');
  c.game.story.line = line(); c.run(0.3); c.run(0.5, {}, false);
  c.game.teleport(-88, 80); alone(c.game); c.run(0.3); assert.ok(talking(), 'the story stops too'); c.game.story.line = null; c.run(0.5); assert.ok(!talking(), 'still shouting');
});

test('a wreck crackles for a while after the bang, and no longer', () => {
  const c = city((g) => { stand(g, 60); alone(g); g.player.safe = 1e9; park(g, 'sedan', 85); });
  c.run(0.5); assert.equal(c.heard('fire').length, 0); c.game.blowUp(c.game.vehicles[0]); c.run(2); assert.equal(c.heard('fire').length, 1, 'burns in silence'); c.run(25); assert.equal(c.heard('fire').length, 0, 'never goes out');
});

test('a line starts at once, and one that was never recorded does no harm', () => {
  const c = city((g) => alone(g)); const talks = () => [...c.ctx.sources].some((s) => s.name === 'speech'); c.run(0.1); c.game.story.line = line(); c.run(0.05); assert.ok(talks(), 'waits');
  c.game.story.line = line({ text: 'Nobody ever said this.' }); c.run(0.5); assert.ok(!talks()); assert.equal(c.audio.voices.length, 0);
  const tapes = globalThis.VOICES; try { globalThis.VOICES = undefined; c.game.story.line = line(); c.run(0.5); assert.ok(!talks()); globalThis.VOICES = { R: { [RINUS.text]: 'bm90IHNvdW5k' } }; c.game.story.line = line(); c.run(0.5); assert.ok(!talks()); } finally { globalThis.VOICES = tapes; }
});

test('every line on screen is spoken, and skipping it stops the voice', () => {
  const c = city((g) => alone(g)); const voices = () => [...c.ctx.sources].filter((s) => s.name === 'speech' && s.ends > c.ctx.currentTime + 0.1).length;
  c.game.story.line = { who: 'Kees', text: 'I appear to have something in my eye.', t: 4 }; c.run(0.3); assert.equal(voices(), 1);
  c.game.story.line = null; c.run(0.1); assert.equal(voices(), 0);
});

test('who sits beside you is not on the phone', () => {
  const c = city((g) => alone(g)); const direct = (passenger) => { c.game.passenger = passenger; c.game.story.line = line(); c.run(0.1); return c.audio.voice.out === c.audio.talk; };
  assert.ok(!direct(null), 'nobody there, and yet no phone'); assert.ok(direct(RINUS.who), 'phones from the next seat');
});

test('as Barend his lines come from himself, Sjaan is on the phone, and Kees on his stand is not', () => {
  const c = city((g) => alone(g)); const from = (who, kees = null) => { c.game.who = 'B'; c.game.kees = kees; c.game.story.line = { who, text: 'Hello.', t: 9 }; c.run(0.1); const { body, out } = c.audio.voice; return { body, near: out === c.audio.talk }; }; const me = c.game.player; const stand = { x: me.x + 2, y: 0, z: me.z, yaw: 0 };
  assert.deepEqual(from('Barend'), { body: me, near: true }); assert.deepEqual(from('Sjaan'), { body: undefined, near: false }); assert.equal(from('Kees', stand).body, stand); c.game.who = 'S'; c.game.story.line = { who: 'Sjaan', text: 'Hi.', t: 9 }; c.run(0.1); assert.equal(c.audio.voice.body, me);
});

test('an iPhone that was called, or locked, gets its sound back when you play on', () => {
  let asked = 0; class Phone extends DeafContext { resume() { asked++; this.state = 'running'; return Promise.resolve(); } }
  const a = new Audio(kit.kit); a.Context = Phone; a.start(); assert.equal(asked, 0); a.c.state = 'interrupted'; a.start(); assert.equal(asked, 1); assert.equal(a.c.state, 'running');
});
