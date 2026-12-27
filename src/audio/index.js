// The mixer: watches the game and turns it into sound. Everything has a place, and only what you can hear is played.
import { clamp, damp, makeRng, smooth } from '../core/util.js';
import { IDLE } from '../sim/engine.js';
import { S } from '../world/layout.js';
import { BAND } from './band.js';
import { filter, sweep } from './dsp.js';
import { ENGINES, REVS, engineBody, engineLoop, engineMix, engineRate, engineSpeed, rpmAt } from './engines.js';
import { Radio, STATIONS } from './radio.js';
import { impact } from './impact.js';
import { LOOPS, SOUNDS } from './samples.js';
import { enclosure, hear, waterside } from './space.js';
import { FRAMES, lips, unpack } from './voice.js';

export { STATIONS };
const RATE = 32000;
const WHO = { Sjaan: 'S', Barend: 'B', Rinus: 'R', Fenna: 'F', Kees: 'K', 'Van Weelde': 'W', Truus: 'granny', 'Estate agent': 'clerk' };
const FRONT = new Set(['ui', 'coin', 'collect', 'clear', 'heat', 'win', 'lose']); // for you, not from the street
// How far things carry: metres at half strength, metres until gone.
const CARRY = { boom: [45, 500], crash: [20, 200], tram: [20, 160], splash: [16, 140], rocket: [22, 220], pop: [18, 130], gull: [30, 300], ship: [260, 2500], bell: [14, 90], kerb: [9, 60], step: [5, 24], grass: [5, 20], gravel: [5, 24], deck: [5, 24], clunk: [60, 300], glass: [14, 110], bits: [14, 110], stone: [17, 150], wood: [15, 130], mesh: [15, 120], hollow: [24, 230], steel: [18, 160] };
const OPEN = 17000; const SHUT = 2400; // Hz: how much gets past an open and a closed window
const HERE = { pan: 0, cut: OPEN };
const CROWD = { siren: 1.1 }; // how loud several of a kind get together, compared with one right beside you; 1.4 for the rest
const AUDIENCE = { mutter: {}, applause: {}, boo: {} }; // each a sound of its own, see others()
// The desk: how loud each thing may get. The recordings are all about equally loud, so this is the balance of the whole game.
const DESK = {
  rain: 0.25, roof: 0.29, canopy: 0.41, city: 0.2, quay: 0.25, wind: 0.5, // the weather and the town
  own: 1.15, spray: 0.44, road: 0.41, skid: 0.59, dirt: 0.49, scrape: 0.6, gears: 0.66, ticks: 0.38, winch: 0.6, // your own vehicle, and your own crane
  engine: 1.35, tyres: 0.94, siren: 0.56, horn: 0.8, tram: 0.75, heli: 0.8, jet: 0.75, fire: 0.77, audience: 0.8, line: 1, call: 0.62, // everybody else
  step: 0.62, grass: 0.62, gravel: 0.62, deck: 0.62, ui: 1.2, coin: 0.77, collect: 0.65, clear: 0.76, heat: 0.79, win: 0.79, lose: 0.79, start: 0.53, wiper: 0.78, door: 0.9, // one at a time; 1 if not here
  hit: 1.3, kerb: 1.2, tap: 1.2, dent: 1.3, crash: 1.35, glass: 1.4, bits: 1.1, stone: 1.3, wood: 1.35, hedge: 1.1, mesh: 1.2, hollow: 1.35, steel: 1.2, plastic: 1.1, bike: 1.2, bonnet: 1.35, boom: 2.4, rocket: 1.3, splash: 0.9, bell: 0.79, gull: 3, ship: 0.8,
};
// Loud moments are held back a little. Browsers then turn everything up to make up for it, by BOOST; that is undone, or the rain would be as loud as the cars.
const PRESS = { threshold: -9, knee: 8, ratio: 3, attack: 0.015, release: 0.25 }; const BOOST = 1.277;
// Rounds off what is still too loud, instead of chopping off the tops.
const ROOM = 4; const SOFT = Float32Array.from({ length: 4097 }, (_, i) => { const x = (i / 2048 - 1) * ROOM; const a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.37 * Math.tanh((a - 0.6) / 0.37)); });

// All sounds, worked out a few at a time: first the few that take long, which fit behind the loading screen, then the ones you are likely to hear first.
const SLOW = ['city', 'wind', 'quay', 'skid', 'rain'];
function makeKit() {
  const raw = new Map(); const todo = []; const seed = (key) => { let h = 5; for (const ch of key) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return makeRng(h); };
  const want = (key, make) => todo.push([key, () => make(seed(key))]);
  const effect = (n) => { for (let k = 0; k < SOUNDS[n].n; k++) want(`${n} ${k}`, (r) => SOUNDS[n].make(RATE, r)); };
  const engine = (kind) => { for (const load of [0, 1]) REVS.forEach((_, i) => want(`engine ${kind} ${load} ${i}`, () => engineLoop(kind, i, load, RATE))); };
  const player = (n) => { if (BAND[n].make) for (const k of BAND[n].notes ?? [null]) want(k === null ? n : `${n} ${k}`, (r) => BAND[n].make(RATE, r, k)); };
  const rest = (all, first) => [...first, ...all.filter((n) => !first.includes(n))];
  const [first, ...bands] = [['sax', 'tines', 'deep', 'kick', 'snare', 'hat', 'pad', 'tom'], ...rest(Object.keys(BAND), [])]; const [own, ...engines] = rest(Object.keys(ENGINES), ['three']);
  const loop = (n) => want(n, (r) => LOOPS[n].make(RATE, r));
  SLOW.forEach(loop); effect('ui'); first.forEach(player); engine(own); rest(Object.keys(SOUNDS), ['ui', 'step', 'door', 'start']).slice(1).forEach(effect);
  Object.keys(LOOPS).filter((n) => !SLOW.includes(n)).forEach(loop); engines.forEach(engine); bands.filter((n) => !first.includes(n)).forEach(player);
  return { raw, todo };
}

// A knob that is only turned when it has somewhere to go.
class Knob {
  constructor(c, param) { this.c = c; this.p = param; this.v = param.value; }
  to(v, k = 0.05) { if (Math.abs(v - this.v) <= 0.004 * Math.abs(this.v) + 1e-5) return; this.v = v; this.p.setTargetAtTime(v, this.c.currentTime, k); }
}
// The way from a spot in the world to your ears: muffled, then to one side.
class Place {
  constructor(c, out) { const low = this.in = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 17000; low.Q.value = 0.4; const pan = c.createStereoPanner(); low.connect(pan).connect(out); this.f = new Knob(c, low.frequency); this.p = new Knob(c, pan.pan); }
  aim(h, k) { this.f.to(h.cut, k); this.p.to(h.pan, k); }
}
class Loop {
  constructor(a, key, out) {
    const { c } = a; const s = this.s = c.createBufferSource(); s.buffer = a.buf(key); s.loop = true; s.name = key; s.voice = this; const g = c.createGain(); g.gain.value = 0; this.c = c; this.gain = new Knob(c, g.gain); this.rate = new Knob(c, s.playbackRate);
    if (s.buffer.numberOfChannels > 1) s.connect(g).connect(out); else { this.place = new Place(c, out); s.connect(g).connect(this.place.in); }
    s.start(c.currentTime, Math.random() * s.buffer.duration);
  }
  set(gain, h = HERE, rate = 1, k = 0.05) { this.gain.to(gain, k); this.rate.to(rate, k); this.place?.aim(h, k); }
  stop() { this.gain.to(0, 0.05); this.s.stop(this.c.currentTime + 0.35); }
}
// Ten loops that turn at the same speed, heard through the car around them. One knob drives them all, so they stay in step to the sample.
class Engine {
  constructor(a, kind, out) {
    const { c } = a; const t = c.currentTime + 0.01; this.c = c; this.kind = kind; this.per = engineSpeed(kind, RATE); this.place = new Place(c, out);
    this.revs = c.createConstantSource(); this.revs.offset.value = rpmAt(kind, IDLE) * this.per; this.revs.start(); this.speed = new Knob(c, this.revs.offset); // running before the loops start
    this.body = c.createConvolver(); this.body.normalize = false; this.body.buffer = a.body(kind); this.body.connect(this.place.in);
    this.drift = c.createBufferSource(); this.drift.buffer = a.drift(); this.drift.loop = true; const g = c.createGain(); g.gain.value = 0; this.drift.connect(g).connect(this.revs.offset); this.drift.start(0, Math.random() * this.drift.buffer.duration); this.sway = new Knob(c, g.gain); // no engine turns perfectly evenly
    this.parts = [0, 1].flatMap((load) => REVS.map((_, i) => {
      const s = c.createBufferSource(); s.buffer = a.buf(`engine ${kind} ${load} ${i}`, engineRate(kind, i, RATE)); s.loop = true; s.name = `engine ${kind}`; s.voice = this; s.playbackRate.value = 0;
      this.revs.connect(s.playbackRate); const g = c.createGain(); g.gain.value = 0; s.connect(g).connect(this.body); s.start(t);
      return { s, load, i, gain: new Knob(c, g.gain) };
    }));
  }
  // An idling engine only mutters: half as loud as one at the top of its revs.
  set(rev, load, gain, h) {
    const gains = engineMix(rev); const on = [(1 - load) ** 0.8, load ** 0.8].map((k) => k * (0.5 + 0.5 * rev)); const speed = rpmAt(this.kind, rev) * this.per * (h.rate ?? 1); this.speed.to(speed, 0.03); this.sway.to(speed * (0.012 - 0.008 * rev), 0.03);
    for (const p of this.parts) p.gain.to(gains[p.i] * on[p.load] * gain, 0.03);
    this.place.aim(h);
  }
  stop() { const end = this.c.currentTime + 0.4; for (const p of this.parts) { p.gain.to(0, 0.06); p.s.stop(end); } this.revs.stop(end); this.drift.stop(end); }
}

// Someone talking. The recording is unpacked first, which takes a moment, but not of the picture's time.
class Voice {
  constructor(a, who, text, gain, h, out, body) { Object.assign(this, { a, gain, h, out, body, b: null, s: null, said: 0, from: 0, mute: false }); unpack(a.c, who, text, (b) => { this.b = b; this.mute = !b; }); }
  get time() { return this.said + (this.s ? Math.max(0, this.a.c.currentTime - this.from) : 0); }
  get over() { return this.mute || (!!this.b && this.time >= this.b.duration); }
  // How far the mouth is open, 0 to 1.
  get mouth() { if (!this.s) return 0; this.lips ??= lips(this.b.getChannelData(0), this.b.sampleRate); const at = this.time * FRAMES; const i = Math.floor(at); const [a = 0, b = 0] = [this.lips[i], this.lips[i + 1]]; return a + (b - a) * (at - i); }
  // Starts, or carries on where it was interrupted.
  talk() {
    if (this.s || !this.b || this.over) return; const from = this.from = this.a.c.currentTime + 0.02; const s = this.s = this.a.once(this.b, this.gain, this.h, this.out, from, 1, this.said); s.name = 'speech';
    if (this.said) { s.gain.gain.setValueAtTime(0, from); s.gain.gain.setTargetAtTime(this.gain, from, 0.01); }
  }
  hush() { const { s, a: { c } } = this; if (!s) return; this.said = this.time; this.s = null; s.gain.gain.setTargetAtTime(0, c.currentTime, 0.015); s.stop(c.currentTime + 0.08); }
}

export class Audio {
  constructor(kit = makeKit()) {
    this.kit = kit; this.Context = globalThis.AudioContext ?? globalThis.webkitAudioContext; this.c = null; this.station = 0; this.vol = { master: 0.8, music: 0.6 };
    this.ear = { x: 0, y: 1.6, z: 0, yaw: 0, vx: 0, vz: 0 }; this.last = {}; this.bufs = new Map(); this.beds = {}; this.pools = {}; this.walls = new WeakMap(); this.feet = new WeakMap(); this.wait = {}; this.bangs = new WeakMap(); this.line = null; this.voice = null; this.own = null; this.crank = 0; this.soot = 0; this.around = 0; this.water = 0; this.voices = [];
  }
  // Works out more sounds for so many milliseconds. True while there is more to do.
  prepare(ms) { const { raw, todo } = this.kit; const end = performance.now() + ms; while (todo.length && performance.now() < end) { const [key, make] = todo.shift(); raw.set(key, make()); } return todo.length > 0; }
  ready(name) { return this.kit.raw.has(name); }
  // Browsers only allow sound after a click. ctx: somewhere else to play to.
  start(ctx) {
    if (!this.c) { try { this.c = ctx ?? new this.Context(); this.wire(); } catch { this.c = null; return; } } // no sound card: play on in silence
    if (this.c.state === 'suspended' || this.c.state === 'interrupted') this.c.resume?.()?.catch?.(() => {});
  }
  // For a tab that nobody is looking at.
  sleep() { if (!this.c) return; const now = this.c.currentTime; for (const k of [this.knobs.world, this.knobs.talk]) { k.p.cancelScheduledValues(now); k.p.setValueAtTime(0, now); k.v = 0; } this.c.suspend?.()?.catch?.(() => {}); }
  wake() { if (this.c) this.start(); }
  get live() { return !!this.c && (this.c.state === 'running' || !!this.c.startRendering); }
  wire() {
    const { c } = this; const bus = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.master = bus(this.vol.master, c.destination); const soft = c.createWaveShaper(); soft.curve = SOFT; soft.oversample = '2x'; soft.connect(this.master);
    const press = c.createDynamicsCompressor(); for (const k of Object.keys(PRESS)) press[k].value = PRESS[k]; press.connect(bus(1 / BOOST / ROOM, soft));
    this.mix = bus(1, press); this.world = bus(0, this.mix); this.pane = c.createBiquadFilter(); this.pane.type = 'lowpass'; this.pane.frequency.value = OPEN; this.pane.Q.value = 0.3; this.pane.connect(this.mix); this.air = bus(1, this.pane); // the weather, through the window when there is one
    this.front = bus(1, this.mix); this.talk = bus(1, this.mix); this.music = bus(1, this.mix);
    const echo = c.createConvolver(); echo.buffer = this.street(); this.send = c.createGain(); this.send.gain.value = 0; this.world.connect(this.send).connect(echo).connect(this.mix);
    this.knobs = { master: new Knob(c, this.master.gain), world: new Knob(c, this.world.gain), air: new Knob(c, this.air.gain), pane: new Knob(c, this.pane.frequency), send: new Knob(c, this.send.gain), talk: new Knob(c, this.talk.gain) };
    this.radio = new Radio(c, this.music, (key) => (key === 'shout' ? this.shout() : key === 'hall' ? this.hall() : this.buf(key))); this.shout(); this.hall();
    for (const kind of Object.keys(ENGINES)) this.body(kind); this.drift(); // now, and not while you drive
  }
  // The answer of a street to a clap: first the houses across the road, then all the others at once.
  street() {
    const { c } = this; const rate = c.sampleRate; const n = Math.round(rate * 1.2); const b = c.createBuffer(2, n, rate);
    for (const side of [0, 1]) {
      const r = makeRng(71 + side); const x = new Float32Array(n);
      for (let i = 0; i < n; i++) x[i] = (r.next() * 2 - 1) * 0.15 * Math.exp(-i / (rate * 0.19)) * Math.min(1, i / (rate * 0.04));
      for (let k = 0; k < 12; k++) { const at = Math.round(rate * (0.02 + r.next() ** 1.5 * 0.15)); const a = (0.75 - k * 0.05) * (r.chance(0.5) ? 1 : -1); for (let j = 0; j < 60; j++) x[at + j] += a * (r.next() * 0.6 + 0.4) * Math.exp(-j / 14); }
      filter(x, rate, 'low', 3400, 0.6); filter(x, rate, 'high', 130, 0.7); b.copyToChannel(x, side);
    }
    return b;
  }
  // The hall every song on the radio was recorded in: bright at first, then darker.
  hall() {
    let b = this.bufs.get('hall'); if (b) return b; const { c } = this; const rate = c.sampleRate; const n = Math.round(rate * 1.7); b = c.createBuffer(2, n, rate);
    for (const side of [0, 1]) {
      const r = makeRng(85 + side); const x = new Float32Array(n); const from = Math.round(rate * 0.022); for (let i = from; i < n; i++) x[i] = (r.next() * 2 - 1) * Math.exp((from - i) / (rate * 0.3)) * Math.min(1, (n - i) / (rate * 0.1));
      sweep(x, rate, (t) => 900 + 7500 * Math.exp(-t * 2.2), 0.6); filter(x, rate, 'high', 220, 0.7); b.copyToChannel(x, side);
    }
    this.bufs.set('hall', b); return b;
  }
  // The car around an engine, as its answer to a single tick.
  body(kind) {
    const key = `body ${kind}`; let b = this.bufs.get(key); if (b) return b; const { c } = this; const x = new Float32Array(Math.round(c.sampleRate * 0.25)); x[0] = 1; engineBody(kind, x, c.sampleRate);
    for (let i = 0, n = x.length >> 2; i < n; i++) x[x.length - 1 - i] *= i / n; b = c.createBuffer(1, x.length, c.sampleRate); b.copyToChannel(x, 0); this.bufs.set(key, b); return b;
  }
  // Ten seconds of wandering a little up and down, never more than 1 either way.
  drift() {
    let b = this.bufs.get('drift'); if (b) return b; const rate = 8000; const n = rate * 10; const r = makeRng(29); const at = Array.from({ length: 60 }, () => r.next() * 2 - 1); const x = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = (i / n) * at.length; const k = Math.floor(p); const f = smooth(0, 1, p - k); x[i] = at[k] * (1 - f) + at[(k + 1) % at.length] * f; }
    b = this.c.createBuffer(1, n, rate); b.copyToChannel(x, 0); this.bufs.set('drift', b); return b;
  }
  buf(key, rate = RATE) {
    let b = this.bufs.get(key); if (b) return b; const x = this.kit.raw.get(key); if (!x) return null;
    const all = Array.isArray(x) ? x : [x]; b = this.c.createBuffer(all.length, all[0].length, rate); all.forEach((d, i) => b.copyToChannel(d, i)); this.bufs.set(key, b); return b;
  }
  // Rinus, for the loudest of the songs. Asked again later if the recordings are not in yet.
  shout() { const { bufs } = this; if (!bufs.has('shout')) { bufs.set('shout', null); unpack(this.c, 'R', 'Harder!', (b) => { if (b) bufs.set('shout', b); else bufs.delete('shout'); }); } return bufs.get('shout'); }
  setVolume(master, music) { this.vol = { master, music }; if (this.c) this.knobs.master.to(master); }

  // One sound, now. at: { x, z } in the world, or null for right here.
  play(name, at = null, vol = 1, rate = 1) {
    const s = SOUNDS[name]; if (!s || !this.live) return; const now = this.c.currentTime; const was = this.last[name];
    const b = this.buf(`${name} ${Math.floor(Math.random() * s.n)}`); if (!b) return; const [near, far] = CARRY[name] ?? [13, 110];
    const h = at ? hear(this.ear, { ...at, y: this.ear.y < 20 ? this.ear.y : at.y ?? (Math.hypot(at.x - this.ear.x, at.z - this.ear.z) > 3 ? 1 : this.ear.y), near, far, hidden: this.shut(at.x, at.z) ? 1 : 0 }) : { ...HERE, gain: 1, rate: 1 }; const loud = vol * h.gain * (DESK[name] ?? 1); if (loud < 0.008 || (was && now - was.at < 0.045 && loud < was.loud * 1.5)) return; // the same twice at once is one, unless the second is clearly louder
    this.last[name] = { at: now, loud }; if (name === 'start') this.crank = now + 0.55;
    const d = at ? Math.hypot(at.x - this.ear.x, at.z - this.ear.z) : 0; // a far bang arrives after its flash
    this.once(b, loud, h, FRONT.has(name) ? this.front : this.world, now + (d > 25 ? Math.min(1.5, d / 340) : 0), rate * h.rate * (FRONT.has(name) ? 1 : 0.95 + Math.random() * 0.1)).name = name;
  }
  // Something hits something, see impact.js. What stays pressed against a wall hits it many times a second: between the same two, only what is clearly harder than the echo of the last blow counts, and a push keeps that echo alive.
  // Between one of them and something else the echo masks far less. What falls over by itself always sounds.
  bang(hit) {
    if (!this.live) return; const { v, o, c, power } = hit;
    if (v) {
      const now = this.c.currentTime; const of = (q) => { let m = this.bangs.get(q); if (!m) this.bangs.set(q, m = { at: 0, power: 0, met: new WeakMap() }); return m; }; const left = (b) => b.power * Math.exp((b.at - now) / 0.3);
      const it = hit.who ?? o ?? (c?.of?.kind ? c.of : c) ?? v; let pair = of(v).met.get(it); if (!pair) { pair = { at: 0, power: 0, heard: 0 }; of(v).met.set(it, pair); if (o) of(o).met.set(v, pair); }
      const echo = left(pair); const heard = power > echo * 1.25 && (o ? [v, o] : [v]).some((q) => power > left(of(q)) * 0.3); if (heard) pair.heard = power; pair.power = Math.max(echo, Math.min(power, pair.heard)); pair.at = now;
      if (!heard) return; for (const q of o ? [v, o] : [v]) { const m = of(q); m.power = Math.max(power, left(m)); m.at = now; }
    }
    for (const [name, vol, rate] of impact(hit)) this.play(name, hit, vol, rate);
  }
  once(buffer, gain, h, out, at, rate = 1, skip = 0) {
    const { c } = this; const s = c.createBufferSource(); s.buffer = buffer; s.playbackRate.value = rate; const g = c.createGain(); g.gain.value = gain; s.connect(g); s.gain = g;
    if (h.pan || h.cut < 15000) { const p = new Place(c, out); p.in.frequency.value = h.cut; p.p.p.value = h.pan; g.connect(p.in); } else g.connect(out);
    s.start(at, skip); return s;
  }
  shut(x, z) { const { ear, game } = this; return !!game && Math.hypot(x - ear.x, z - ear.z) > 8 && !game.city.lineOfSight(ear.x, ear.z, x, z); }

  // What someone in the street calls out, from where they are.
  mumble(person, text) {
    if (!this.live) return; const officer = person.role === 'officer' || person.role === 'guard';
    const h = hear(this.ear, { x: person.x, y: person.y + 1.6, z: person.z, near: officer ? 12 : 8, far: 45, hidden: this.shut(person.x, person.z) ? 1 : 0 }); if (h.gain < 0.03 || this.voices.filter((v) => v !== this.voice).length > 1) return;
    this.say(person.look.voice, text, DESK.call * h.gain, h, this.world, person);
  }
  say(who, text, gain, h, out, body) { const v = new Voice(this, who, text, gain, h, out, body); this.voices.push(v); return v; }
  // How far somebody's mouth is open, 0 to 1; null for whoever is not saying anything.
  mouth(p) { const v = this.voice?.body === p ? this.voice : this.voices.find((o) => o.body === p); return !v || v.mute ? null : v.mouth; }
  // You are suddenly somewhere else. Only the story comes along.
  moved() { for (const v of this.voices) if (v !== this.voice) v.hush(); this.voices = this.voices.filter((v) => v === this.voice); }
  // While the game is paused everybody holds their tongue, and afterwards they finish their sentence.
  talking(playing) {
    for (const v of this.voices) if (playing) v.talk(); else v.hush();
    this.voices = this.voices.filter((v) => !v.over);
  }
  // The line on screen. Whoever is not standing there is on the phone.
  read(line) {
    const { c } = this; if (this.voice) { this.voice.hush(); this.voices = this.voices.filter((v) => v !== this.voice); this.voice = null; }
    this.line = line; if (!line) return; const key = WHO[line.who]; if (!key) return;
    const p = this.game.player; const body = key === this.game.who ? p : (key === 'K' && this.game.kees) || this.game.peds.find((o) => o.name === line.who && Math.hypot(o.x - p.x, o.z - p.z) < 25);
    const h = body ? { ...HERE, pan: hear(this.ear, { ...body, y: 1.6 }).pan * 0.5 } : HERE; let out = this.talk;
    if (!body && key !== 'K' && line.who !== this.game.passenger) { out = c.createBiquadFilter(); out.type = 'highpass'; out.frequency.value = 480; const top = c.createBiquadFilter(); top.type = 'lowpass'; top.frequency.value = 2900; out.connect(top).connect(this.talk); }
    this.voice = this.say(key, line.text, DESK.line, h, out, body);
  }

  // ---------------------------------------------------------------- things that go on
  // A sound without a place of its own: weather, tyres, wind. amount: 0 to about 1.
  bed(name, amount, rate = 1, out = this.world) { let b = this.beds[name]; if (!b) { if (amount < 0.01 || !this.buf(name)) return; b = this.beds[name] = new Loop(this, name, out); } b.set(amount * DESK[name], HERE, rate); }
  // The loudest few of a kind, each from its own place. wanted: { who, at, amount, rate, loop }.
  pool(kind, max, wanted, make = (w) => (this.buf(w.loop) ? new Loop(this, w.loop, this.world) : null), turn = (v, w, k) => v.set(w.amount * w.h.gain * DESK[kind] * k, w.h, (w.rate ?? 1) * w.h.rate)) {
    const on = this.pools[kind] ??= new Map();
    for (const w of wanted) { w.at.hidden = this.wall(w.who, w.at); w.h = hear(this.ear, w.at); w.loud = w.amount * w.h.gain * (on.has(w.who) ? 1.3 : 1); }
    const best = wanted.filter((w) => w.loud > 0.006).sort((a, b) => b.loud - a.loud).slice(0, max);
    for (const [who, v] of on) if (!best.some((w) => w.who === who)) { v.stop(); on.delete(who); }
    const k = Math.min(1, (CROWD[kind] ?? 1.4) / Math.hypot(...best.map((w) => w.amount * w.h.gain), 0.001));
    for (const w of best) { let v = on.get(w.who); if (!v) { v = make(w); if (!v) continue; on.set(w.who, v); } turn(v, w, k); }
  }
  // Buildings in between, looked up a few times a second and faded, so that nothing pops at a corner.
  wall(who, at) {
    let w = this.walls.get(who); if (!w) this.walls.set(who, w = { v: this.shut(at.x, at.z) ? 1 : 0, to: 0, t: 0 }); w.t -= this.dt;
    if (w.t < 0) { w.t = 0.15 + Math.random() * 0.1; w.to = this.shut(at.x, at.z) ? 1 : 0; } w.v = damp(w.v, w.to, 7, this.dt); return w.v;
  }
  // True once every so many seconds.
  every(what, from, to) { const w = this.wait; w[what] = (w[what] ?? from * Math.random()) - this.dt; if (w[what] > 0) return false; w[what] = from + (to - from) * Math.random(); return true; }

  update(game, view, playing, dt) {
    if (this.kit.todo.length) this.prepare(playing ? 3 : 7);
    this.game = game; this.dt = dt; if (!this.live) return;
    const { ear, knobs } = this; const p = game.player; const v = p.vehicle; const cam = view.cam.position; const rain = view.rainNow; const car = v && !v.spec.bike && v.alive ? v : null;
    // You hear from just behind whoever you are; in a scene, from where the camera stands.
    const lean = game.cutscene ? 1 : 0.25; ear.x = p.x + (cam.x - p.x) * lean; ear.z = p.z + (cam.z - p.z) * lean; ear.y = p.y + 1.6; ear.yaw = view.facing ?? view.yaw; const src = v ?? p; ear.vx = game.cutscene ? 0 : src.vx; ear.vz = game.cutscene ? 0 : src.vz;
    if (this.every('place', 0.25, 0.3)) { this.around = enclosure(game.city, ear.x, ear.z); this.water = waterside(game.city, ear.x, ear.z); }
    const line = playing ? game.story?.line ?? null : this.line; if (line !== this.line) this.read(line); this.talking(playing);
    // While somebody has something to say, the rest of the city keeps it down.
    const loud = playing ? (line ? 0.5 : 1) : 0; knobs.world.to(loud, loud && knobs.world.v ? 0.2 : 0.05); knobs.talk.to(playing ? 1 : 0, 0.03); knobs.air.to(playing && !line ? 1 : 0.7, 0.2); knobs.pane.to(car && playing ? SHUT : OPEN, 0.09); knobs.send.to(0.04 + this.around * 0.3, 0.3);

    this.weather(game, p, car, rain, playing);
    if (playing) { this.driving(game, v, car, rain); this.crane(game.crane, p.state === 'crane', game.lift); this.others(game, p, v, rain); this.walking(game, p); }

    // The radio plays in cars, the title screen gets the slow station, and trouble brings its own band.
    const title = view.mode === 'title'; const station = title ? 0 : this.station; const { level, seen, unseen } = game.heat;
    const tune = (title || car) && STATIONS[station].bpm ? station : playing && level > 0 && !p.out ? { level, seen: seen || unseen < 1.5 } : null;
    this.radio.update(tune, this.vol.music * (line ? 0.24 : 1) * (title ? 1.4 : playing ? 1 : 0.35));
  }
  weather(game, p, car, rain, playing) {
    const open = p.brolly && !car && playing; const day = smooth(5, 8, game.clock) * (1 - smooth(20, 23.5, game.clock)); const high = playing ? smooth(10, 80, p.y) : 0; // up the lookout tower there is more wind and less town
    this.bed('rain', rain * (car && playing ? 0.45 : open ? 0.7 : 1), 1, this.air); this.bed('roof', car && playing ? rain : 0); this.bed('canopy', open ? rain : 0);
    this.bed('city', (0.45 + 0.55 * day) * (1 - this.water * 0.6) * (1 - high * 0.5), 1, this.air); this.bed('quay', this.water * (1 - high), 1, this.air);
    this.bed('wind', 0.12 + this.water * 0.2 + high * 0.4 + (playing && p.vehicle ? clamp(p.vehicle.speed / 45, 0, 1) ** 2 * 1.1 : 0), 1, this.air);
    if (day > 0.3 && this.every('gull', 9, 26) && Math.abs(p.z) < 230) { const a = Math.random() * 6.3; const d = 14 + Math.random() * 40; this.play('gull', { x: this.ear.x + Math.sin(a) * d, z: this.ear.z + Math.cos(a) * d, y: Math.max(20, this.ear.y + 5) }); }
    if (this.every('ship', 60, 150)) this.play('ship', { x: this.ear.x + (Math.random() < 0.5 ? -1 : 1) * 260, z: 0 }, 1, 0.9 + Math.random() * 0.25);
  }
  // Your own vehicle: engine, tyres, bodywork.
  driving(game, v, car, rain) {
    const now = this.c.currentTime; const speed = v?.speed ?? 0; const wet = 0.55 + rain * 0.45; const ground = v?.grounded && v.alive ? v.surf : null; const rough = ground === S.GRASS || ground === S.YARD;
    if (this.own && this.own.car !== car) { this.own.stop(); this.own = null; }
    if (car) {
      const kind = car.spec.engine; if (!this.own && this.ready(`engine ${kind} 1 ${REVS.length - 1}`)) { this.own = new Engine(this, kind, this.world); this.own.car = car; }
      const h = hear(this.ear, { x: car.x - car.sin * car.hz, z: car.z - car.cos * car.hz }); const caught = now - this.crank; // after the starter motor the engine catches, and blips
      this.own?.set(Math.min(1.02, car.rpm + (caught > 0 ? 0.3 * Math.exp(-caught * 3.5) : 0)), car.load, caught > 0 ? DESK.own : 0, { pan: h.pan * 0.6, cut: h.cut });
      // Unburnt fuel collects while you are flat out, and goes off in the exhaust when you lift.
      const lively = { sport: 1, five: 0.7, three: 0.3 }[kind] ?? 0; this.soot = clamp(this.soot + (car.load > 0.7 && car.rpm > 0.6 ? 0.8 : -0.5) * this.dt, 0, 1);
      if (lively && car.load < 0.35 && car.rpm > 0.42 && Math.random() < this.soot * lively * this.dt * 12) { this.play('backfire', null, 0.25 + this.soot * 0.5, 0.85 + Math.random() * 0.35); this.soot -= 0.2; }
      // With the radio off you hear the wipers. That is what the radio is for.
      if (!STATIONS[this.station].bpm && rain > 0.12 && this.every('wiper', 1.05, 1.1)) { this.play('wiper', null, 1, (this.swipe = !this.swipe) ? 1 : 0.88); }
    }
    const slip = ground === null ? 0 : v.slip; const roll = ground === null ? 0 : speed; const slide = clamp(slip * 0.16, 0, 1); const thin = v?.spec.bike ? 0.4 : 1;
    this.bed('spray', rough ? 0 : wet * clamp(roll / 26, 0, 1.3) * thin, 0.75 + speed / 70); this.bed('road', clamp(roll / 30, 0, 1.2) * thin, 0.7 + speed / 60);
    this.bed('skid', rough ? 0 : slide, 0.82 + Math.min(0.3, speed / 110 + (v?.spin ?? 0) * 0.012)); this.bed('dirt', rough ? Math.max(slide, clamp(roll / 16, 0, 1) * 0.6) : 0, 0.8 + speed / 70);
    this.bed('scrape', v?.alive ? v.scrape : 0, 0.8 + speed / 60); this.bed('gears', car && car.gear < 0 ? clamp(speed / 6, 0, 1) : 0, 0.4 + speed / 7); this.bed('ticks', v?.spec.bike && v.throttle < 0.1 && speed > 1 ? 1 : 0, 0.3 + speed / 6);
  }
  // Crane 12: the trolley running out, the hook going up and down. And the lift of the lookout tower, fastest halfway.
  crane(c, on, lift) {
    const run = on ? clamp((c.moving - 0.15) / 5, 0, 1) : 0; const hoist = clamp(Math.abs(c.hook - (this.hook ?? c.hook)) / Math.max(this.dt, 1e-3) / 5, 0, 1); this.hook = c.hook;
    const fast = lift ? Math.sin(Math.PI * lift.k) : 0;
    this.bed('winch', on ? Math.max(run, hoist * 0.8) : fast * 0.6, 0.75 + run * 0.4 + fast * 0.5);
  }
  // Everybody else.
  others(game, p, mine, rain) {
    const engines = []; const tyres = []; const sirens = []; const horns = []; const skids = []; const jets = []; const fires = []; const wet = 0.55 + rain * 0.45; const { ear } = this;
    for (const v of game.vehicles) {
      const dx = Math.abs(v.x - ear.x); const dz = Math.abs(v.z - ear.z); if (dx > 340 || dz > 340) continue;
      const spot = (near, far) => ({ x: v.x, y: v.y + 0.6, z: v.z, vx: v.vx, vz: v.vz, near, far }); const heavy = v.spec.mass > 2500; const tune = 0.9 + ((v.id * 37) % 23) / 100;
      if (v.horn > 0 && !v.spec.bike) horns.push({ who: v, at: spot(24, 180), amount: 1, loop: heavy ? 'hornlow' : 'horn', rate: tune });
      if (v.burn > 0 && !v.sunk) fires.push({ who: v, at: spot(9, 70), amount: v.wreck ? Math.min(1, v.burn / 12) : 1, loop: 'fire' });
      if (v.siren && v.alive) sirens.push({ who: v, at: spot(32, 340), amount: v === mine ? 0.45 : 1, loop: 'siren', rate: 0.985 + ((v.id * 13) % 7) * 0.005 });
      if (v.jet) jets.push({ who: v, at: spot(12, 90), amount: 1, loop: 'jet' });
      if (v === mine || dx > 80 || dz > 80 || !v.alive) continue;
      if (v.speed > 1 && v.grounded) tyres.push({ who: v, at: spot(10, 78), amount: wet * clamp(v.speed / 18, 0, 1.4) ** 1.3 * (v.spec.bike ? 0.28 : heavy ? 1.4 : 1), loop: 'spray', rate: 0.75 + v.speed / 60 });
      if (v.slip > 1 && !v.spec.bike) skids.push({ who: v, at: spot(14, 78), amount: clamp(v.slip * 0.16, 0, 1), loop: 'skid', rate: 0.85 });
      if ((v.driver || v.running) && v.spec.engine) engines.push({ who: v, at: spot(9, 78), amount: heavy ? 1.4 : 1 });
    }
    this.pool('engine', mine ? 4 : 5, engines, (w) => (this.ready(`engine ${w.who.spec.engine} 1 ${REVS.length - 1}`) ? new Engine(this, w.who.spec.engine, this.world) : null), (e, w, k) => e.set(w.who.rpm, w.who.load, w.amount * w.h.gain * DESK.engine * k, w.h));
    this.pool('tyres', 5, tyres); this.pool('siren', 4, sirens); this.pool('horn', 3, horns); this.pool('skid', 2, skids); this.pool('jet', 1, jets); this.pool('fire', 2, fires);
    // The people round Barend: uneasy, pleased or furious, and the more of them the louder.
    const s = game.show; const many = s ? clamp(s.size / 8, 0.35, 1.2) : 0; const at = () => ({ x: s.x, y: s.y + 1.5, z: s.z, near: 14, far: 90 }); const says = !s ? {} : { mutter: s.edge ? 0.8 : 0, applause: s.stage === 'clap' ? Math.min(1, s.t / 3) : 0.5 * Math.min(1, s.glad), boo: s.stage === 'angry' ? clamp((s.t - 3) / 2, 0, 1) : 0 };
    this.pool('audience', 3, Object.keys(says).filter((k) => says[k] > 0).map((k) => ({ who: AUDIENCE[k], at: at(), amount: says[k] * many, loop: k })));
    // A tram is long: you hear whichever part is closest.
    const part = (c) => { const u = clamp((ear.x - c.x) * c.sin + (ear.z - c.z) * c.cos, -c.hz, c.hz); return { x: c.x + c.sin * u, y: c.y + 1, z: c.z + c.cos * u, vx: c.vx, vz: c.vz, near: 13, far: 130 }; }; const off = (q) => Math.hypot(q.x - ear.x, q.z - ear.z);
    this.pool('tram', 2, game.trams.map((t) => ({ who: t, at: t.cars.map(part).reduce((a, b) => (off(b) < off(a) ? b : a)), amount: 0.12 + 0.9 * clamp(t.v / 11, 0, 1), loop: 'tram', rate: 0.5 + t.v / 20 })));
    const h = game.police.heli; this.pool('heli', 1, h ? [{ who: h, at: { x: h.x, y: h.y, z: h.z, vx: h.vx, vz: h.vz, near: 50, far: 380 }, amount: 1, loop: 'rotor' }] : []);
  }
  // Footsteps, yours and those of anyone close enough to matter.
  walking(game, p) {
    let near = 0; const tread = (o, vol) => {
      if (o.airborne || o.swim || o.down > 0 || o.gait < 1) return; const left = (this.feet.get(o) ?? 0) - o.gait * this.dt; if (left > 0) { this.feet.set(o, left); return; } this.feet.set(o, 0.72 + o.gait * 0.13);
      const on = game.city.surface(o.x, o.z); this.play(on === S.GRASS ? 'grass' : on === S.YARD ? 'gravel' : on === S.BRIDGE ? 'deck' : 'step', o === p ? null : { x: o.x, y: o.y, z: o.z }, vol * (0.6 + o.gait * 0.09));
    };
    if (!p.vehicle && !p.out) tread(p, 1);
    for (const o of game.peds) if (near < 4 && Math.abs(o.x - this.ear.x) < 14 && Math.abs(o.z - this.ear.z) < 14) { near++; tread(o, o.role === 'ped' ? 0.7 : 1.1); }
  }
}
