// A stand-in for the browser's Web Audio, which Node lacks: it makes no sound, but keeps track of what is connected,
// what is playing and where every knob is heading.
import { seconds } from '../voices/pack.mjs';

class Knob {
  constructor(v = 0) { this.value = v; this.log = 0; }
  setTargetAtTime(v, t, k) { if (!Number.isFinite(v) || !Number.isFinite(t) || !(k > 0)) throw new TypeError(`bad knob: ${v}, ${t}, ${k}`); this.value = v; this.log++; return this; }
  setValueAtTime(v, t) { return this.setTargetAtTime(v, t, 1); }
  linearRampToValueAtTime(v, t) { return this.setTargetAtTime(v, t, 1); }
  exponentialRampToValueAtTime(v, t) { if (!(v > 0)) throw new RangeError('exponential ramps cannot reach 0'); return this.setTargetAtTime(v, t, 1); }
  cancelScheduledValues() { return this; }
}
class Node {
  constructor(ctx, kind, knobs = {}) { this.ctx = ctx; this.kind = kind; this.out = new Set(); for (const k of Object.keys(knobs)) this[k] = new Knob(knobs[k]); }
  connect(to) { if (!to) throw new TypeError('connect to nothing'); this.out.add(to); return to; }
  disconnect() { this.out.clear(); }
}
class Source extends Node {
  start(t = 0, from = 0) { if (this.started !== undefined) throw new Error('started twice'); if (this.kind === 'buffer' && !this.buffer) throw new Error('nothing to play'); this.started = t; this.ends = this.kind === 'buffer' && !this.loop ? t + (this.buffer.duration - from) / Math.max(0.1, this.playbackRate.value) : Infinity; this.ctx.sources.add(this); }
  stop(t = 0) { if (this.started === undefined) throw new Error('stopped before it started'); this.ends = Math.min(this.ends, Math.max(t, this.ctx.currentTime)); }
}
// What a wave shaper does to a quiet sound.
const slope = (curve) => { const m = curve.length >> 1; return ((curve[m + 1] - curve[m]) * (curve.length - 1)) / 2; };
export class DeafContext {
  constructor() { this.currentTime = 0; this.sampleRate = 48000; this.state = 'running'; this.sources = new Set(); this.destination = new Node(this, 'out'); this.made = 0; this.unpacking = []; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  suspend() { this.state = 'suspended'; return Promise.resolve(); }
  node(kind, knobs, C = Node) { this.made++; return new C(this, kind, knobs); }
  createGain() { return this.node('gain', { gain: 1 }); }
  createBiquadFilter() { return this.node('filter', { frequency: 350, Q: 1, gain: 0 }); }
  createStereoPanner() { return this.node('pan', { pan: 0 }); }
  createDynamicsCompressor() { return this.node('press', { threshold: -24, ratio: 12, knee: 30, attack: 0.003, release: 0.25 }); }
  createConvolver() { return this.node('echo'); }
  createDelay() { return this.node('delay', { delayTime: 0 }); }
  createWaveShaper() { return this.node('shape'); }
  createBufferSource() { return this.node('buffer', { playbackRate: 1 }, Source); }
  createOscillator() { return this.node('osc', { frequency: 440, detune: 0 }, Source); }
  createConstantSource() { return this.node('steady', { offset: 1 }, Source); }
  createBuffer(channels, length, sampleRate) { const d = Array.from({ length: channels }, () => new Float32Array(length)); return { length, sampleRate, numberOfChannels: channels, duration: length / sampleRate, copyToChannel: (x, c) => d[c].set(x), getChannelData: (c) => d[c] }; }
  // A recording is ready a moment later: at the next tick. Its sound is left out, but it is as long as the real one.
  decodeAudioData(data) { return { then: (done, failed) => { this.unpacking.push(() => { let b; try { b = this.createBuffer(1, Math.round(seconds(Buffer.from(data)) * this.sampleRate), this.sampleRate); b.getChannelData(0).fill(0.1); } catch (e) { failed(e); return; } done(b); }); } }; }
  // Time passes; whatever has ended is let go, as a browser would.
  tick(dt) { this.currentTime += dt; for (const go of this.unpacking.splice(0)) go(); for (const s of this.sources) if (s.ends <= this.currentTime) { this.sources.delete(s); s.onended?.(); } }
  // The strongest path from a source to the speakers.
  level(src) { const walk = (n, g, depth) => { if (n === this.destination) return g; if (depth > 12 || n instanceof Knob) return 0; let best = 0; for (const o of n.out) { if (o instanceof Knob) continue; best = Math.max(best, walk(o, o.kind === 'gain' ? g * o.gain.value : o.kind === 'shape' ? g * slope(o.curve) : g, depth + 1)); } return best; }; return walk(src, 1, 0); }
  // Where a knob really stands: its own setting plus whatever other nodes feed into it.
  at(knob) { const walk = (n, v) => [...n.out].reduce((sum, o) => sum + (o === knob ? v : o.kind === 'gain' ? walk(o, v * o.gain.value) : 0), 0); let sum = knob.value; for (const s of this.sources) if (s.kind === 'steady' && s.started <= this.currentTime) sum += walk(s, s.offset.value); return sum; }
  // Everything that can be heard right now, loops only.
  loops() { return [...this.sources].filter((s) => s.kind === 'buffer' && s.loop && s.started <= this.currentTime && this.level(s) > 1e-3); }
}
