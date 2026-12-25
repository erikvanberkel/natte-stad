// Ears for the audio tests: loudness, spectrum and joins, measured on raw samples.
export const rms = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
export const peak = (x) => { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); return m; };
export const mean = (x) => { let s = 0; for (const v of x) s += v; return s / x.length; };
export const channels = (s) => (Array.isArray(s) ? s : [s]);

// Strength of one frequency over the whole sound.
export function tone(x, f, rate) {
  let a = 0; let b = 0; const w = (2 * Math.PI * f) / rate;
  for (let i = 0; i < x.length; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / x.length); a += x[i] * h * Math.cos(w * i); b += x[i] * h * Math.sin(w * i); }
  return Math.hypot(a, b) / x.length;
}
// Power per bin of a windowed stretch of n samples (a power of two).
export function spectrum(x, n = 8192, from = 0) {
  const re = new Float64Array(n); const im = new Float64Array(n);
  for (let i = 0; i < n; i++) re[i] = (x[(from + i) % x.length] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } }
  for (let len = 2; len <= n; len <<= 1) for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) {
    const a = (-2 * Math.PI * k) / len; const c = Math.cos(a); const s = Math.sin(a); const p = i + k; const q = p + len / 2;
    const r = re[q] * c - im[q] * s; const m = re[q] * s + im[q] * c; re[q] = re[p] - r; im[q] = im[p] - m; re[p] += r; im[p] += m;
  }
  return Float64Array.from({ length: n / 2 }, (_, i) => re[i] ** 2 + im[i] ** 2);
}
// Brightness: the centre of gravity of the spectrum, in Hz.
export function bright(x, rate, n = 8192) { const s = spectrum(x, n); let a = 0; let b = 0; s.forEach((p, i) => { a += p * i; b += p; }); return ((a / b) * rate) / n; }
// Loudness as people hear it: the power per frequency with the A-weighting curve over it.
export function loud(x, rate, n = 8192) {
  const s = spectrum(x, n); let sum = 0;
  s.forEach((p, i) => { const q = ((i * rate) / n) ** 2; sum += p * (((12194 ** 2 * q * q) / ((q + 20.6 ** 2) * Math.sqrt((q + 107.7 ** 2) * (q + 737.9 ** 2)) * (q + 12194 ** 2))) * 1.26) ** 2; });
  return Math.sqrt(sum) / n;
}
// The jump where a loop starts over, compared with the biggest ordinary step between samples.
export function seam(x) { let m = 1e-6; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return Math.abs(x[0] - x[x.length - 1]) / m; }
// Pitch: the delay at which a sound looks most like itself, taking the loudest third of it.
export function pitch(x, rate, lo = 150, hi = 1200) {
  const n = 2048; const votes = [];
  for (let at = 0; at + n + rate / lo < x.length; at += n) {
    const w = x.subarray(at, at + n); let best = 0; let lag = 0; const score = [];
    for (let d = Math.floor(rate / hi); d <= rate / lo; d++) { let s = 0; let e = 0; for (let i = 0; i < n; i += 2) { s += x[at + i] * x[at + i + d]; e += x[at + i + d] ** 2; } score[d] = s / Math.sqrt(e + 1e-9); if (score[d] > best) { best = score[d]; lag = d; } }
    for (let d = Math.floor(rate / hi) + 1; d < lag; d++) if (score[d] > best * 0.88 && score[d] >= score[d - 1] && score[d] >= score[d + 1]) { lag = d; break; }
    if (lag) votes.push([rms(w), rate / lag]);
  }
  const top = votes.sort((a, b) => b[0] - a[0]).slice(0, Math.max(1, Math.ceil(votes.length / 3))).map((v) => v[1]).sort((a, b) => a - b);
  return top[top.length >> 1] ?? 0;
}
