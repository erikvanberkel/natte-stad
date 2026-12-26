// What the game is played on, and which picture suits it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { deviceOf, firstQuality } from '../src/device.js';

const on = (o) => deviceOf({ coarse: false, touches: 0, apple: false, width: 1920, height: 1080, ...o });
test('a computer stays a computer, also with a touch screen or a small window', () => {
  assert.equal(on({}), 'computer'); assert.equal(on({ touches: 10 }), 'computer', 'a laptop with a touch screen'); assert.equal(on({ width: 1366, height: 768, touches: 10 }), 'computer'); assert.equal(on({ width: 500, height: 400 }), 'computer'); assert.equal(on({ apple: true, width: 1512, height: 982 }), 'computer', 'a Mac');
});
test('a phone is a phone whichever way it is held', () => {
  for (const [width, height] of [[390, 844], [844, 390], [360, 800], [932, 430], [667, 375]]) assert.equal(on({ coarse: true, touches: 5, width, height }), 'phone', `${width} by ${height}`);
});
test('a tablet is a tablet, also an iPad that calls itself a Mac and has a trackpad', () => {
  for (const [width, height] of [[820, 1180], [1024, 768], [1366, 1024], [800, 1280], [1280, 800]]) assert.equal(on({ coarse: true, touches: 5, width, height }), 'tablet', `${width} by ${height}`);
  assert.equal(on({ apple: true, touches: 5, width: 820, height: 1180 }), 'tablet');
});
test('each starts with a picture that suits it', () => { assert.deepEqual(['computer', 'tablet', 'phone'].map(firstQuality), ['high', 'medium', 'low']); });
