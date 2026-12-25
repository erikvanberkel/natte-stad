// What shiny things mirror besides the sky. light.js knows how much sky every street sees, so houses in the environment map would darken
// the town a second time: that map holds nothing but the sky. Vehicles find the houses across the street in a strip of their own.
import * as THREE from 'three';
import { makeRng } from '../core/util.js';

export function surroundings() { return new THREE.Group(); }

const W = 1024; const H = 128; // pixels; once round, and up to where a house 18 metres away is 18 metres high
const BRICK = ['#6d4334', '#86735c', '#a19a8c', '#3f3a38', '#744a38', '#5d5a57', '#94836c']; const LAMP = ['#ffb468', '#ffc88a', '#dfeaff', '#ff9a62'];
let strip = null;
// The upper half holds the houses by day, the lower half only their lights.
export function streetTexture() {
  if (strip) return strip; const c = document.createElement('canvas'); c.width = W; c.height = H * 2; const x = c.getContext('2d'); const { next: R } = makeRng(31); const pick = (a) => a[Math.floor(R() * a.length)];
  const rect = (color, a, up, w, h, low = 0) => { x.fillStyle = color; x.fillRect(a, H * (1 + low) - up - h, w, h); };
  for (let a = 0, k = 0; a < W; k++) {
    const far = k % 5 === 3; const w = Math.min(W - a, 46 + R() * 44); const h = far ? 26 + R() * 14 : 52 + R() * 50; // here and there one looks into a side street
    x.globalAlpha = far ? 0.6 : 1; rect(pick(BRICK), a, 0, w, h); x.globalAlpha = far ? 0.3 : 0.75; rect('#15191d', a + 3, 4, w - 6, 16);
    const lit = R() < 0.65; if (lit && !far) rect(pick(LAMP), a + 4, 5, w - 8, 14, 1);
    for (let up = 30; up + 14 < h; up += 21) for (let e = a + 5; e + 8 < a + w; e += 14) { rect('#20272d', e, up, 8, 13); x.globalAlpha = far ? 0.2 : 0.6; rect('#c9c4b8', e - 1, up - 1, 10, 1.2); if (R() < 0.35) rect(pick(LAMP), e, up, 8, 13, 1); x.globalAlpha = far ? 0.3 : 0.75; }
    a += w;
  }
  strip = new THREE.CanvasTexture(c); strip.colorSpace = THREE.SRGBColorSpace; strip.premultiplyAlpha = true; strip.wrapS = THREE.RepeatWrapping; return strip;
}
