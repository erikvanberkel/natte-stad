// All sound is synthesised: engines, sirens, rain and three radio stations that compose themselves.
import { clamp } from './core/util.js';

export const STATIONS = [
  { name: 'Regen FM', line: 'Slow songs for wet windows', bpm: 74 },
  { name: 'Havenbonk 170', line: 'Harder. No, harder than that', bpm: 170 },
  { name: 'Polderpop', line: 'Cheerful, below sea level', bpm: 114 },
  { name: 'Radio off', line: 'Just the wipers' },
];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

export class Audio {
  constructor() { this.station = 0; this.vol = { master: 0.8, music: 0.6 }; this.last = {}; }
  start() {
    if (this.c) { this.c.resume(); return; }
    const c = this.c = new (window.AudioContext || window.webkitAudioContext)();
    this.out = c.createDynamicsCompressor(); this.out.threshold.value = -14; this.master = c.createGain(); this.master.gain.value = this.vol.master; this.out.connect(this.master).connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.out); this.music = c.createGain(); this.music.gain.value = 0; this.music.connect(this.out);
    const n = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.shape = c.createWaveShaper(); const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) cv[i] = Math.tanh(((i / 512) - 1) * 7); this.shape.curve = cv; this.shape.connect(this.music);
    this.rain = this.loop(900, 0.5, 'bandpass'); this.rain2 = this.loop(5200, 0.4, 'highpass'); this.skid = this.loop(1500, 5, 'bandpass'); this.wind = this.loop(420, 0.7, 'lowpass'); this.jet = this.loop(2400, 0.6, 'bandpass');
    this.eng = this.voice('sawtooth', 'square', 520); this.siren = this.voice('triangle', 'square', 1900); this.rotor = this.voice('sawtooth', 'triangle', 160);
    this.next = c.currentTime + 0.1; this.step = 0;
  }
  loop(f, q, type) { const c = this.c; const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(this.sfx); s.start(Math.random()); return { g: g.gain, f: b.frequency }; }
  voice(a, b, cut) { const c = this.c; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; const g = c.createGain(); g.gain.value = 0; const o = [a, b].map((t, i) => { const x = c.createOscillator(); x.type = t; const k = c.createGain(); k.gain.value = i ? 0.35 : 0.6; x.connect(k).connect(f); x.start(); return x.frequency; }); f.connect(g).connect(this.sfx); return { o, g: g.gain, f: f.frequency }; }
  tone(type, f0, f1, t, vol, at = 0, dest = this.sfx) { const c = this.c; const s = c.currentTime + at; const o = c.createOscillator(); const g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + t); g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0008, s + t); o.connect(g).connect(dest); o.start(s); o.stop(s + t + 0.02); }
  hiss(f, q, t, vol, at = 0, type = 'bandpass', dest = this.sfx, f1 = f) { const c = this.c; const s = c.currentTime + at; const n = c.createBufferSource(); n.buffer = this.noise; const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(f1, s + t); b.Q.value = q; const g = c.createGain(); g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.0008, s + t); n.connect(b).connect(g).connect(dest); n.start(s, Math.random()); n.stop(s + t + 0.02); }
  play(name, dist = 0, vol = 1) {
    if (!this.c || this.c.state !== 'running') return;
    const now = this.c.currentTime; const v = vol / (1 + dist * dist * 0.0035); if (v < 0.015 || now - (this.last[name] ?? 0) < 0.045) return; this.last[name] = now;
    const T = (...a) => { a[4] *= v; this.tone(...a); }; const H = (...a) => { a[3] *= v; this.hiss(...a); };
    ({
      thud: () => { T('sine', 130, 50, 0.16, 0.5); H(500, 1, 0.1, 0.25); }, hit: () => { H(1100, 1.2, 0.09, 0.7); T('triangle', 190, 70, 0.11, 0.5); }, whoosh: () => H(900, 1, 0.16, 0.25, 0, 'bandpass', this.sfx, 2600),
      dent: () => { H(700, 2, 0.12, 0.5); T('square', 150, 70, 0.09, 0.16); }, crash: () => { H(420, 0.6, 0.5, 1); H(3600, 0.8, 0.45, 0.5, 0.02); T('square', 110, 35, 0.3, 0.4); }, clunk: () => { T('square', 210, 85, 0.13, 0.35); T('triangle', 640, 300, 0.22, 0.25); }, land: () => { T('sine', 95, 38, 0.24, 0.8); H(300, 1, 0.16, 0.4); },
      boom: () => { T('sine', 125, 24, 1, 1.2); H(260, 0.5, 1.2, 1.3, 0, 'lowpass', this.sfx, 60); H(2600, 0.6, 0.6, 0.35, 0.08); for (let k = 0; k < 6; k++) H(3800, 3, 0.05, 0.25, 0.25 + Math.random() * 0.7); }, rocket: () => H(700, 1.5, 0.7, 0.7, 0, 'bandpass', this.sfx, 4200), fuse: () => H(6200, 2, 0.9, 0.14), pop: () => { H(1700, 1, 0.09, 0.5); T('sine', 420, 120, 0.07, 0.3); },
      splash: () => { H(900, 0.5, 0.9, 0.9, 0, 'lowpass', this.sfx, 250); H(3000, 0.7, 0.6, 0.3, 0.1); }, door: () => { T('square', 120, 60, 0.07, 0.25); H(900, 2, 0.06, 0.3, 0.04); }, start: () => { for (let k = 0; k < 4; k++) T('sawtooth', 70 + k * 9, 55, 0.09, 0.16, k * 0.09); }, horn: () => { T('sawtooth', 392, 390, 0.32, 0.22); T('sawtooth', 494, 492, 0.32, 0.18); }, bell: () => { for (const k of [0, 0.13]) { T('sine', 2350, 2320, 0.35, 0.22, k); T('sine', 3710, 3690, 0.25, 0.1, k); } }, tram: () => { for (const k of [0, 0.17, 0.34]) { T('sine', 1180, 1170, 0.5, 0.35, k); T('sine', 2740, 2730, 0.3, 0.15, k); } },
      brolly: () => H(500, 1, 0.16, 0.4, 0, 'bandpass', this.sfx, 1500), coin: () => { T('square', 880, 880, 0.07, 0.1); T('square', 1320, 1320, 0.14, 0.1, 0.07); }, collect: () => [0, 4, 7, 12].forEach((n, k) => T('triangle', hz(72 + n), hz(72 + n), 0.3, 0.22, k * 0.07)), clear: () => [12, 7, 3].forEach((n, k) => T('triangle', hz(60 + n), hz(60 + n), 0.4, 0.2, k * 0.12)), heat: () => { T('triangle', 620, 620, 0.16, 0.25); T('triangle', 466, 466, 0.22, 0.25, 0.17); }, eat: () => { for (let k = 0; k < 4; k++) H(1600, 2, 0.06, 0.4, k * 0.16); }, ui: () => T('triangle', 520, 700, 0.06, 0.12),
      win: () => [0, 3, 7, 10, 12, 15, 19].forEach((n, k) => { T('triangle', hz(62 + n), hz(62 + n), 0.55, 0.2, k * 0.1); T('square', hz(50 + n), hz(50 + n), 0.3, 0.05, k * 0.1); }), lose: () => [7, 6, 5, 0].forEach((n, k) => T('sawtooth', hz(45 + n), hz(44 + n), 0.5, 0.16, k * 0.28)), step: () => H(1300, 1, 0.045, 0.1), gull: () => { for (let k = 0; k < 3; k++) T('sawtooth', 1500 - k * 90, 950, 0.17, 0.035, k * 0.22); },
    })[name]?.();
  }
  // Little speech blips, pitched per character.
  talk(who, text) { if (!this.c) return; const p = { S: 205, R: 118, F: 262, K: 320, W: 150 }[who] ?? 180; const n = Math.min(26, Math.ceil(text.length / 4)); for (let k = 0; k < n; k++) { const f = p * (0.9 + ((text.charCodeAt((k * 3) % text.length) * 7) % 10) / 40); this.tone(who === 'K' ? 'square' : 'triangle', f, f * 0.9, 0.055, who === 'K' ? 0.05 : 0.12, 0.05 + k * 0.074); } }
  setVolume(m, mu) { this.vol = { master: m, music: mu }; if (this.c) this.master.gain.setTargetAtTime(m, this.c.currentTime, 0.05); }
  update(game, view, playing, dt) {
    if (!this.c || this.c.state !== 'running') return;
    const c = this.c; const t = c.currentTime; const set = (g, v, k = 0.07) => g.setTargetAtTime(v, t, k); const p = game.player; const v = p.vehicle; const q = playing ? 1 : 0;
    set(this.rain.g, view.rainNow * 0.1); set(this.rain2.g, view.rainNow * (v && !v.spec.bike ? 0.012 : 0.03) + (p.brolly ? view.rainNow * 0.03 : 0)); set(this.wind.g, 0.03 + (v ? clamp(v.speed / 60, 0, 1) * 0.16 : 0));
    if (v && !v.spec.bike && v.alive) { const gear = 1 + Math.floor(Math.min(4, v.speed / 9.5)); const r = 0.28 + (v.speed - (gear - 1) * 9.5) / 12 + Math.abs(v.throttle) * 0.16; const f = 34 + r * (v.type === 'sport' ? 92 : v.spec.mass > 2000 ? 42 : 66); set(this.eng.o[0], f); set(this.eng.o[1], f * 0.502); set(this.eng.f, 260 + r * 760 + Math.abs(v.throttle) * 700); set(this.eng.g, q * (0.07 + Math.abs(v.throttle) * 0.09)); set(this.skid.g, q * clamp(v.slip * 0.022, 0, 0.13), 0.04); } else { set(this.eng.g, 0); set(this.skid.g, 0); }
    let s = 1e9; let jet = 1e9; for (const o of game.vehicles) { if (!o.siren && !o.jet) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (o.siren) s = Math.min(s, d); if (o.jet) jet = Math.min(jet, d); }
    const f = t % 1.1 < 0.55 ? 452 : 602; set(this.siren.o[0], f, 0.012); set(this.siren.o[1], f, 0.012); set(this.siren.g, q * 0.085 / (1 + s * s * 0.0009)); set(this.jet.g, q * 0.3 / (1 + jet * jet * 0.004));
    const h = game.police.heli; if (h) { const d = Math.hypot(h.x - p.x, h.y, h.z - p.z); set(this.rotor.o[0], 24); set(this.rotor.o[1], 48); set(this.rotor.g, q * 0.5 / (1 + d * d * 0.0004)); } else set(this.rotor.g, 0);
    if (!v && playing && p.gait > 1 && !p.airborne && !p.swim) { this.foot = (this.foot ?? 0) - p.gait * dt; if (this.foot < 0) { this.foot = 1.05 + p.gait * 0.1; this.play('step'); } }
    if (Math.random() < dt * 0.05 && Math.abs(p.z) < 190) this.play('gull', 10 + Math.random() * 25);
    // The radio plays in cars; the title screen gets the slow station.
    const on = !playing || (v && !v.spec.bike && v.alive); const st = playing ? this.station : 0; const S = STATIONS[st];
    this.music.gain.setTargetAtTime(on && S.bpm ? this.vol.music * (game.story?.line ? 0.16 : 0.34) : 0, t, 0.25);
    if (!S.bpm) { this.next = t + 0.1; return; }
    if (this.next < t - 0.3) this.next = t + 0.05;
    while (this.next < t + 0.14) { if (on) this.compose(st, this.step, this.next - t); this.next += 60 / S.bpm / 4 * (st === 0 && this.step % 2 === 0 ? 1.14 : st === 0 ? 0.86 : 1); this.step++; }
  }
  compose(st, i, at) {
    const M = this.music; const s = i % 16; const bar = Math.floor(i / 16); const part = Math.floor(bar / 8); const R = (n) => { const x = Math.sin((n + part * 57) * 127.1) * 43758.5; return x - Math.floor(x); }; const o = Math.max(0, at);
    if (st === 0) {
      const ch = [[50, 57, 60, 65], [46, 53, 57, 62], [53, 57, 60, 67], [48, 55, 58, 64]][bar % 4]; if (s === 0) ch.forEach((n, k) => { this.tone('sine', hz(n + 12), hz(n + 12), 3, 0.16, o + k * 0.02, M); this.tone('triangle', hz(n), hz(n), 2.4, 0.07, o + k * 0.02, M); });
      if (s === 0 || s === 10) this.tone('sine', 95, 42, 0.22, 0.7, o, M); if (s === 4 || s === 12) this.hiss(1800, 0.8, 0.13, 0.28, o, 'bandpass', M); if (s % 2 === 0) this.hiss(8000, 1, 0.035, 0.07, o, 'highpass', M);
      if (R(i % 64) < 0.24) { const n = [62, 65, 67, 69, 72, 74][Math.floor(R(i % 64 + 9) * 6)]; this.tone('triangle', hz(n + 12), hz(n + 12), 0.8, 0.12, o, M); } if (s % 8 === 0) this.tone('sine', hz(ch[0] - 12), hz(ch[0] - 12), 0.9, 0.35, o, M);
    } else if (st === 1) {
      const brk = bar % 16 > 13; if (s % 4 === 0 && !brk) { this.tone('sine', 230, 46, 0.24, 1.1, o, this.shape); this.hiss(2200, 1, 0.02, 0.4, o, 'bandpass', M); } if (s % 4 === 2) this.hiss(9000, 1, 0.06, 0.32, o, 'highpass', M);
      const rf = [0, 0, 3, 0, 5, 3, 0, -2, 0, 0, 7, 0, 6, 3, 1, -2]; if (part % 2 === 1 || brk) { const n = 52 + rf[(s + (part % 3) * 3) % 16]; if (R(s + 40) < 0.7) for (const d of [-0.09, 0, 0.11]) this.tone('sawtooth', hz(n + d), hz(n + d - 0.4), 0.13, 0.11, o, M); } else if (s % 4 === 2) this.tone('square', hz(40 + (bar % 4 === 3 ? 3 : 0)), hz(40), 0.1, 0.22, o, M);
    } else {
      const rt = [48, 55, 57, 53][bar % 4]; const min = bar % 4 === 2; if (s % 4 === 0) this.tone('sine', 140, 46, 0.18, 0.8, o, M); if (s % 8 === 4) { this.hiss(1700, 0.7, 0.16, 0.45, o, 'bandpass', M); } if (s % 2 === 0) this.hiss(9500, 1, 0.04, 0.12, o, 'highpass', M); if (s % 2 === 0) this.tone('sawtooth', hz(rt - 12 + (s % 8 === 6 ? 12 : 0)), hz(rt - 12), 0.15, 0.17, o, M);
      const ar = [0, min ? 3 : 4, 7, 12, 7, min ? 3 : 4, 14, 12]; if (part % 2 === 0 || s % 4 !== 1) this.tone('square', hz(rt + 12 + ar[(s + bar) % 8]), hz(rt + 12 + ar[(s + bar) % 8]), 0.12, 0.05, o, M);
      const mel = [76, 74, 72, 74, 79, 76, 72, 69]; if (s % 4 === 0 && R(bar % 4 * 4 + s / 4) < 0.75) { const n = mel[Math.floor(R(bar % 4 * 7 + s) * 8)]; this.tone('triangle', hz(n), hz(n), 0.34, 0.2, o, M); }
    }
  }
}
