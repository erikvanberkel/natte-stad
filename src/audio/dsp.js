// A small sound kit. Every sound in the game starts as a plain array of samples,
// so it can be made and measured anywhere, also without a browser.

export const hz = (note) => 440 * 2 ** ((note - 69) / 12);

export function noise(n, rnd) {
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = rnd() * 2 - 1;
  return x;
}

// Second-order filter over x, in place. gain (dB) is for 'peak' only.
// A loop goes round once first, so that its end flows into its start.
export function filter(x, rate, type, f, q = 0.71, loop = false, gain = 0) {
  const w = (2 * Math.PI * Math.min(f, rate * 0.47)) / rate;
  const c = Math.cos(w); const al = Math.sin(w) / (2 * q); const A = 10 ** (gain / 40);
  let b0; let b1; let b2; let a0 = 1 + al; let a2 = 1 - al;
  if (type === 'low') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (type === 'high') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; } else if (type === 'band') { b0 = al; b1 = 0; b2 = -al; } else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  b0 /= a0; b1 /= a0; b2 /= a0; a2 /= a0; const a1 = (-2 * c) / a0;
  let s = 0; let t = 0;
  for (let pass = loop ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < x.length; i++) { const v = x[i]; const y = b0 * v + s; s = b1 * v - a1 * y + t; t = b2 * v - a2 * y; if (pass) x[i] = y; }
  }
  return x;
}

// The filter of a synthesizer: takes away everything above cut(t) in Hz, t in seconds. The higher q, the more it whistles at its edge.
export function sweep(x, rate, cut, q = 0.71) {
  let a = 0; let b = 0; let g; let c1; let c2; let c3; const k = 1 / q;
  for (let i = 0; i < x.length; i++) {
    if (i % 24 === 0) { g = Math.tan((Math.PI * Math.min(rate * 0.45, cut(i / rate))) / rate); c1 = 1 / (1 + g * (g + k)); c2 = g * c1; c3 = g * c2; }
    const d = x[i] - b; const band = c1 * a + c2 * d; const low = b + c2 * a + c3 * d; a = 2 * band - a; b = 2 * low - b; x[i] = low;
  }
  return x;
}

// An echo fed back on itself: a pipe, a barrel, a car body. Negative back is a pipe closed at one end.
export function comb(x, rate, secs, back, dull, loop = false) {
  const d = Math.max(1, secs * rate); const n = Math.floor(d); const f = d - n;
  const line = new Float32Array(n + 2); const k = 1 - Math.exp((-2 * Math.PI * dull) / rate);
  let p = 0; let low = 0;
  for (let pass = loop ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < x.length; i++) {
      const a = p - n < 0 ? p + 2 : p - n; const b = a ? a - 1 : n + 1;
      low += k * (line[a] * (1 - f) + line[b] * f - low);
      const y = line[p] = x[i] + back * low;
      if (++p === n + 2) p = 0;
      if (pass) x[i] = y;
    }
  }
  return x;
}

export function add(to, from, gain = 1, at = 0) {
  const n = Math.min(from.length, to.length - at);
  for (let i = 0; i < n; i++) to[at + i] += from[i] * gain;
  return to;
}

// Lifts everything above f by 6 dB per octave: how a pipe mouth or a panel radiates.
export function radiate(x, rate, f, loop = false) {
  const k = rate / (2 * Math.PI * f); let was = loop ? x[x.length - 1] : 0;
  for (let i = 0; i < x.length; i++) { const v = x[i]; x[i] = v + (v - was) * k; was = v; }
  return x;
}

// How loud x sounds: ears hardly notice the deepest notes. As an average, so a loop and its repeat agree.
export function loudness(x, rate) {
  const k = 1 - Math.exp((-2 * Math.PI * 190) / rate); let low = 0; let s = 0;
  for (const v of x) { low += k * (v - low); s += (v - low) ** 2; }
  return Math.sqrt(s / x.length);
}

// Centres x, brings it to the wanted loudness and rounds off whatever would still stick out.
export function level(x, rate, want, top = 0.95) {
  let m = 0; for (const v of x) m += v; m /= x.length;
  for (let i = 0; i < x.length; i++) x[i] -= m;
  const g = want / (loudness(x, rate) || 1); const knee = top * 0.6;
  for (let i = 0; i < x.length; i++) { const v = x[i] * g; const a = Math.abs(v); x[i] = a < knee ? v : Math.sign(v) * (knee + (top - knee) * Math.tanh((a - knee) / (top - knee))); }
  return x;
}
