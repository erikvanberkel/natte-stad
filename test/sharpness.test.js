// A picture that gets less sharp when the card cannot keep up, and only then.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sharpness, ratioFor } from '../src/render/sharpness.js';
import { View } from '../src/render/view.js';

// Runs for so many seconds on a device that needs cost(k) milliseconds for a picture at sharpness k and never shows them faster than its screen. Gives every sharpness it asked for.
function run(s, secs, cost, screen = 16.7) { const out = []; for (let t = 0; t < secs;) { const ms = Math.max(screen, cost(s.k)); const k = s.k; s.see(ms / 1000); t += ms / 1000; if (s.k !== k) out.push(s.k); } return out; }

test('a device that keeps up keeps its sharp picture', () => { const s = new Sharpness(); assert.deepEqual(run(s, 60, () => 12), []); assert.equal(s.k, 1); });
test('one that cannot gets a less sharp picture, just as far as needed', () => {
  const s = new Sharpness(); const cost = (k) => 6 + 24 * k * k; const steps = run(s, 60, cost); assert.ok(steps.length >= 1 && steps.length <= 3, `${steps}`); assert.ok(cost(s.k) < 23, `${cost(s.k)} ms at ${s.k}`); assert.ok(s.k >= 0.55);
});
test('it never gets worse than the last step, and it does not keep changing', () => { const s = new Sharpness(); const a = run(s, 60, (k) => 20 + 60 * k * k); assert.ok(s.k >= 0.55 && s.k < 0.65, `${s.k}`); assert.deepEqual(run(s, 120, (k) => 20 + 60 * k * k), []); assert.ok(a.length <= 4); });
test('where sharpness is not what costs the time, it goes back, and hardly ever tries again', () => {
  const s = new Sharpness(); run(s, 60, () => 33.3); assert.equal(s.k, 1, 'a phone that saves its battery shows 30 pictures a second'); let less = 0; for (let t = 0; t < 1800; t += 0.0333) { s.see(0.0333); if (s.k < 1) less += 0.0333; } assert.ok(less > 0 && less < 60, `less sharp for ${less.toFixed(0)} s of half an hour`);
});
test('a pause does not make it try again sooner', () => { const s = new Sharpness(); run(s, 30, () => 33.3); s.rest(); assert.deepEqual(run(s, 30, () => 33.3), []); });
test('it tries every step before it says that none helps', () => {
  for (const [a, b] of [[6, 24], [8, 20], [8, 24], [10, 18]]) { const s = new Sharpness(); run(s, 60, (k) => Math.ceil((a + b * k * k) / 16.7) * 16.7); assert.ok(a + b * s.k * s.k <= 16.7, `${a} + ${b} kk: ${s.k}`); }
});
test('one slow spell does not switch it off', () => { const s = new Sharpness(); run(s, 9, () => 34); assert.ok(s.k < 1); run(s, 300, () => 12); assert.equal(s.k, 1, 'sharp again'); run(s, 12, () => 34); run(s, 300, () => 12); assert.equal(s.k, 1); run(s, 60, (k) => 10 + 40 * k * k); assert.ok(s.k < 0.6, `${s.k}`); });
test('a screen that shows a picture twice as soon as it is a little late does not fool it', () => { const s = new Sharpness(); run(s, 60, (k) => Math.ceil((4 + 22 * k * k) / 16.7) * 16.7); assert.ok(s.k > 0.6 && s.k < 0.8, `${s.k}`); });
test('one hiccup changes nothing, nor does a while in the menu', () => { const s = new Sharpness(); run(s, 5, () => 12); s.see(0.1); s.see(0.1); run(s, 5, () => 12); assert.equal(s.k, 1); for (let i = 0; i < 40; i++) { run(s, 0.9, () => 30); s.rest(); } assert.equal(s.k, 1); });
test('the start, when much is still being loaded, does not count', () => { const s = new Sharpness(); run(s, 2.5, () => 60); run(s, 30, () => 12); assert.equal(s.k, 1); });
test('less sharp means a smaller 3D picture on a canvas that stays as it is', () => {
  const was = globalThis.window; globalThis.window = { innerWidth: 1000, innerHeight: 500, devicePixelRatio: 2 }; const seen = [];
  try { const v = Object.assign(Object.create(View.prototype), { sharp: 1, q: { mirror: 0.5 }, r: { getPixelRatio: () => 1, setSize: () => assert.fail('the canvas is left alone') }, post: { size: (w, h) => seen.push(w, h) }, mirror: { setSize: (w, h) => seen.push(w, h) } }); v.sharpen(0.7); assert.deepEqual(seen, [700, 350, 350, 175]); assert.equal(v.pxH, 350, 'dots and drops are as large as they were'); } finally { globalThis.window = was; }
});
test('a small screen with fine dots gets as many as suit the picture level, and never more than it has', () => {
  const dots = (level, w, h, dpr) => { const k = ratioFor(level, w, h, dpr); assert.ok(k <= dpr); return w * k * h * k; };
  assert.ok(Math.abs(dots('low', 844, 390, 3) - 7.5e5) < 1e3); assert.ok(Math.abs(dots('low', 1180, 820, 2) - 7.5e5) < 1e3, 'a tablet as many as a phone'); assert.ok(dots('medium', 1180, 820, 2) > dots('low', 1180, 820, 2)); assert.ok(dots('high', 1180, 820, 2) > dots('medium', 1180, 820, 2)); assert.equal(ratioFor('low', 640, 360, 1), 1); assert.equal(ratioFor('nonsense', 640, 360, 1), 1);
});
test('a device that needs less stays there, and seldom tries whether it can do with more', () => {
  const s = new Sharpness(); const cost = (k) => 4 + 24 * k * k; let late = 0; let changes = 0; for (let t = 0; t < 1800;) { const ms = Math.ceil(cost(s.k) / 16.7) * 16.7; if (ms > 17) late += ms / 1000; if (s.see(ms / 1000)) changes++; t += ms / 1000; } assert.ok(cost(s.k) <= 16.7, `${s.k}`); assert.ok(late < 40, `late for ${late.toFixed(0)} s of half an hour`); assert.ok(changes > 2 && changes < 14, `${changes}`);
});
