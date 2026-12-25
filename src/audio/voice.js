// Everything that is said in the city was recorded beforehand, see voices/. The recordings come in a script of their own,
// dist/voices.js, because a page that is opened from disk may load scripts but no other files.
const tape = (who, text) => globalThis.VOICES?.[who]?.[text];
export const recorded = (who, text) => !!tape(who, text);

// Unpacks one line, in the background; then calls done with the sound, or with null if there is none.
export function unpack(c, who, text, done) {
  const t = tape(who, text); if (!t) { done(null); return; }
  c.decodeAudioData(Uint8Array.from(atob(t), (ch) => ch.charCodeAt(0)).buffer).then(done, () => done(null));
}

// How far somebody's mouth is open, so many times a second: it follows how loud they are.
export const FRAMES = 50;
export function lips(x, rate) {
  const n = Math.max(1, Math.floor((x.length / rate) * FRAMES)); const each = rate / FRAMES; const out = new Float32Array(n); let top = 1e-6;
  for (let i = 0; i < n; i++) { let e = 0; const from = Math.floor(i * each); const to = Math.min(x.length, Math.floor(from + each)); for (let k = from; k < to; k += 3) e += x[k] * x[k]; out[i] = Math.sqrt((e * 3) / each); top = Math.max(top, out[i]); }
  for (let i = 0; i < n; i++) out[i] = Math.min(1, (out[i] / top) * 1.5);
  return out;
}
