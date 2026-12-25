// What shiny things mirror besides the sky. light.js knows how much sky every street sees, so houses in the environment map would darken
// the town a second time: that map holds nothing but the sky. Vehicles find the houses across the street in a strip of their own.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';

export function surroundings() { return new THREE.Group(); }

const W = 1024; const H = 128; // units of half a pixel; once round, and up to where a house 18 metres away is 18 metres high
const BRICK = ['#6d4334', '#86735c', '#a19a8c', '#3f3a38', '#744a38', '#5d5a57', '#94836c']; const TILES = ['#4a2f28', '#35383c', '#5a3a2c']; const BOARD = ['#7a1f22', '#1f4a48', '#24324f', '#c9a23a', '#d8d2c2', '#2a2d30']; const LEAF = ['#6b6a2e', '#94792c', '#4d5a2c', '#a0632a'];
const LAMP = ['#ffb468', '#ffc88a', '#dfeaff', '#ffd9a0']; const NEON = ['#ff5a6e', '#4fd8c8', '#ffcf5a', '#7fe08a', '#f4f0e2'];
let strip = null;
// The upper half holds the houses by day, the lower half only their lights, with black for whatever stands before a light.
export function streetTexture() {
  if (strip) return strip; const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 4; const x = c.getContext('2d'); x.scale(2, 2); const { next: R } = makeRng(31); const pick = (a) => a[Math.floor(R() * a.length)];
  const rect = (color, a, up, w, h, low = 0, clear = 1) => { x.globalAlpha = clear; x.fillStyle = color; x.fillRect(a, H * (1 + low) - up - h, w, h); };
  const house = (a, w, h, far) => { // far: at the end of a side street, half lost in the haze
    const wall = pick(BRICK); const k = far ? 0.55 : 1; const frame = R() < 0.7 ? '#ddd8ca' : '#2b3a36'; rect(wall, a, 0, w, h, 0, k); const top = R();
    if (top < 0.35) for (let i = 1; i < 5; i++) rect(wall, a + i * w * 0.1, h, w * (1 - i * 0.2), i * 5, 0, k); // a stepped gable
    else if (top < 0.7) { x.globalAlpha = k; x.fillStyle = pick(TILES); x.beginPath(); x.moveTo(a, H - h); x.lineTo(a + w * 0.12, H - h - 15); x.lineTo(a + w * 0.88, H - h - 15); x.lineTo(a + w, H - h); x.fill(); rect(wall, a + w * 0.7, h + 8, 5, 12, 0, k); } else rect('#cfc8b8', a - 1, h - 3, w + 2, 3, 0, k * 0.8);
    for (let up = 32; up + 15 < h; up += 21) for (let e = a + 5; e + 8 < a + w; e += 14) {
      rect(frame, e - 1, up - 1, 10, 15, 0, k * 0.8); rect('#171d23', e, up, 8, 13, 0, k); rect(frame, e + 3.6, up, 0.8, 13, 0, k * 0.7); rect(frame, e, up + 8.5, 8, 0.8, 0, k * 0.7);
      if (R() < 0.32) { rect(pick(LAMP), e, up, 8, 13, 1, far ? 0.4 : 0.5 + 0.5 * R()); if (R() < 0.5) rect('#000', e + (R() < 0.5 ? 0 : 5.5), up, 2.5, 13, 1, 0.6); rect('#000', e + 3.6, up, 0.8, 13, 1); rect('#000', e, up + 8.5, 8, 0.8, 1); }
    }
    if (far) return; const door = R() < 0.5 ? a + 3 : a + w - 12; const [b, s] = [door > a + 5 ? a + 3 : a + 14, w - 17]; const board = pick(BOARD); const lit = R() < 0.65; const lamp = pick(LAMP); // the shop: a door, a window, a board above
    rect(board, a + 2, 21, w - 4, 5); rect('#12161a', b, 3, s, 17); rect('#1d1613', door, 0, 9, 20); rect('#c8c2b2', a, 26, w, 1, 0, 0.6);
    if (lit) { for (let i = 0; i < 4; i++) rect(lamp, b, 3 + i * 4.25, s, 4.3, 1, 0.45 + i * 0.18); rect(lamp, door + 2, 8, 5, 11, 1, 0.6); rect(pick(NEON), a + 6 + R() * 6, 22.2, w * (0.4 + 0.3 * R()), 2.6, 1); }
    for (let e = b + 1; e + 5 < b + s; e += 3 + R() * 4) { const g = 2 + R() * 6; rect(pick(BOARD), e, 3, 2.6, g, 0, 0.7); rect('#000', e, 3, 2.6, g, 1, 0.65); } for (let e = b; e < b + s + 1; e += 11.5) { rect(board, e - 0.6, 3, 1.2, 17); rect('#000', e - 0.6, 3, 1.2, 17, 1); }
  };
  for (let a = 0, k = 0; a < W; k++) { const far = k % 5 === 3; const w = W - a < 80 ? W - a : 44 + R() * 34; house(a, w, far ? 26 + R() * 14 : 54 + R() * 38, far); a += w; }
  for (let a = 20; a < W - 20; a += 66 + R() * 30) { // what stands in the street
    if (R() < 0.45) { rect('#101416', a, 0, 1.1, 31); rect('#101416', a - 1.6, 31, 4.3, 5); rect('#fff0cf', a - 1.4, 31, 3.9, 4, 1); continue; }
    rect('#2b2520', a - 1, 0, 2.2, 30); for (let i = 0; i < 26; i++) { const t = R() * 6.28; const r = Math.sqrt(R()) * 15; const [p, q, s] = [a + Math.cos(t) * r, 45 + Math.sin(t) * r * 1.1, 3 + R() * 4]; const color = pick(LEAF); for (const [o, f, g] of [[H, color, 0.85], [2 * H, '#000', 0.6]]) { x.globalAlpha = g; x.fillStyle = f; x.beginPath(); x.arc(p, o - q, s, 0, 7); x.fill(); } }
  }
  strip = new THREE.CanvasTexture(c); strip.colorSpace = THREE.SRGBColorSpace; strip.premultiplyAlpha = true; strip.wrapS = THREE.RepeatWrapping; return strip;
}
