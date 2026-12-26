// What crashes do to bodywork. A damaged vehicle has a grid of points round its body that were pushed out of place, and the vertex shader moves
// everything between them along (see VERT in paint.js): panels, glass, lamps and plates bend together and stay in front of each other.
// A crash is worked out once; drawing costs as much after fourteen as after one.
import * as THREE from 'three';
import { clamp, lerp, makeRng, smooth } from '../core/util.js';

export const GRID = [12, 8, 32]; const [NX, NY, NZ] = GRID; const N = NX * NY * NZ; const ROWS = 48; // points across, up and along, and vehicles that can be damaged at a time
// Height of the belt line, where the windscreen stands on the bonnet, where the tail begins to give way, and whether that is a boot with a lid.
const CABIN = {
  hatch: [0.96, 0.95, -1.3], sedan: [0.97, 1.03, -1.65, true], estate: [0.97, 1.1, -1.75], suv: [1.18, 1.12, -1.7], sport: [0.82, 1.02, -1.5, true], taxi: [0.97, 1.03, -1.65, true], limo: [0.97, 1.53, -2.15, true],
  wacht: [0.97, 1.08, -1.7], van: [1.28, 2.03, -2.1], wachtbus: [1.31, 2.1, -2.2], truck: [1.7, 3.3, -3.45], spuit: [1.7, 3.4, -3.55],
};
export const wheelSize = (height) => (height > 3 ? 0.495 : height > 1.8 ? 0.38 : 0.33); // radius
export const dents = new THREE.DataArrayTexture(new Uint16Array(N * 4 * ROWS), NZ, NX * NY, ROWS); Object.assign(dents, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });

const taken = new Set();
// A row for this vehicle, or 0 when all are taken: then it stays smooth.
export function dentRow() { for (let i = 1; i < ROWS; i++) if (!taken.has(i)) { taken.add(i); return i; } return 0; }
export function freeRow(i) { taken.delete(i); }

// Every point of the grid of a type: x, y, z, and how far it gives way lengthwise and sideways. The bonnet folds, doors hardly do, and next to a wheel
// nothing moves, or that would stand loose.
const plans = new Map();
function plan(type, { w, h, l }) {
  if (plans.has(type)) return plans.get(type); const [W, L] = [w / 2, l / 2]; const [belt, foot, boot] = CABIN[type]; const r = wheelSize(h) + 0.06; const [fore, aft] = [0.31 * l + r, 0.3 * l + r]; const tall = h > 3 ? 1.6 : 1; const points = new Float32Array(N * 5);
  for (let n = 0; n < N; n++) {
    const x = ((Math.floor(n / NZ) % NX) / (NX - 1) - 0.5) * w; const y = (Math.floor(n / NZ / NX) / (NY - 1)) * h; const z = ((n % NZ) / (NZ - 1) - 0.5) * l; const side = smooth(W - 0.5, W - 0.3, Math.abs(x));
    const along = clamp(z > 0 ? lerp((z - foot) * 0.5, (z - fore) * 0.7, side) : lerp((boot - z) * 0.5, (-aft - z) * 0.7, side), 0, 0.42) * (1 - 0.8 * smooth(belt, belt + 0.5, y));
    const panel = z > fore ? 0.14 * smooth(fore, fore + 0.25, z) : z < -aft ? 0.12 * smooth(-aft, -aft - 0.25, z) : 0.18 * smooth(fore - 2 * r, fore - 2 * r - 0.4, z) * smooth(-aft + 2 * r, -aft + 2 * r + 0.4, z);
    points.set([x, y, z, along, panel * (Math.abs(x) / W) * smooth(0.12, 0.42 * tall, y) * (1 - 0.8 * smooth(belt - 0.12, belt + 0.08, y))], n * 5);
  }
  plans.set(type, points); return points;
}

const D = new Float32Array(N * 4); // how far each point has moved, and how scraped it is
const wave = (q) => 1 - Math.abs((q - Math.floor(q)) * 4 - 2); // a zigzag between -1 and 1
// Works out the shape of a vehicle after these hits, as the game counts them: { x: to the right, z: forward, p: how hard, up to about 0.55 }.
// Returns a function that tells how far a point of it has moved, and how scraped it is there. That holds until the next vehicle.
export function crumple(row, { id, type, spec, wreck }, hits) {
  const P = plan(type, spec); const [W, H, L] = [spec.w / 2, spec.h, spec.l / 2]; const [belt, foot, boot, lid] = CABIN[type]; const { next: R } = makeRng(id * 7919 + 1); const heavy = H > 3; const tall = heavy ? 1.6 : 1; D.fill(0);
  for (const hit of hits) {
    const cx = clamp(-hit.x, -W, W); const cz = clamp(hit.z, -L, L); const [a, b] = [W - Math.abs(cx), L - Math.abs(cz)].map((d) => Math.exp(-d / 0.12)); const [shove, push] = [a / Math.max(a, b), b / Math.max(a, b)]; // from which side: at a corner from both
    const s = Math.sign(cz); const q = Math.sign(cx); const cy = (0.45 + 0.2 * R()) * tall; const wide = (0.6 + 0.4 * R()) * (heavy ? 1.3 : 1); const post = R(); const skew = (R() - 0.5) * 0.5; const hard = 2.4 * hit.p;
    const deep = (d, up) => { const t = Math.abs(d + skew * up) / wide; return t < 1 ? lerp(1 - smooth(0.35, 1, t), (1 - t) ** 1.2, post) * (1 - smooth(0.35, 0.8, Math.abs(up))) : 0; }; // a post leaves a sharp dent, a wall a wide one
    for (let n = 0, i = 0; n < N * 5; n += 5, i += 4) {
      const up = (P[n + 1] - cy) / tall; if (up > 0.8) break; const x = P[n]; const z = P[n + 2]; const f = z * s > 0 ? deep(x - cx, up) * push : 0; const g = x * q > 0 ? deep(z - cz, up) * shove : 0; if (!f && !g) continue;
      D[i + 2] += (-s * P[n + 3] - D[i + 2]) * (1 - Math.exp(-hard * f)); D[i] += (-q * P[n + 4] - D[i]) * (1 - Math.exp(-hard * g));
      D[i + 3] += (1 - D[i + 3]) * Math.min(1, Math.max(f * smooth(L - 0.7, L - 0.1, z * s), g * smooth(W - 0.5, W - 0.05, x * q)) * hit.p * 1.9);
    }
  }
  // Sheet metal does not get shorter, it folds: the bonnet and the lid of the boot rise in a ridge and everything else goes into creases, on each car in another way.
  const ridge = [0.42 + 0.2 * R(), 0.45 + 0.2 * R()]; const turn = (R() - 0.5) * 0.3; const phase = [R(), R()]; const ends = (k) => Array.from({ length: NX }, (_, i) => Math.abs(D[((3 * NX + i) * NZ + k) * 4 + 2])); const squash = [ends(NZ - 1), ends(0)];
  for (let n = 0, i = 0; n < N * 5; n += 5, i += 4) {
    const [x, y, z] = [P[n], P[n + 1], P[n + 2]]; const e = z > 0 ? 0 : 1; const from = e ? boot : foot + 0.05; const t = (z - from) / ((e ? -L : L) - from); const at = ridge[e] + turn * x; const bent = Math.hypot(D[i], D[i + 2]);
    if (t > 0 && t < 1 && !heavy && (lid || !e)) D[i + 1] += (squash[e][Math.floor(n / 5 / NZ) % NX] * 0.5 + (wreck ? 0.12 : 0)) * smooth(belt - 0.35, belt - 0.12, y) * (1 - smooth(W - 0.3, W - 0.1, Math.abs(x))) * (t < at ? t / at : (1 - t) / (1 - at));
    if (wreck) { // fire takes the strength out of the roof, and the bang blew the doors out
      const roof = smooth(belt + 0.05, H * 0.95, y); D[i + 1] -= roof * (1 - (x / W) ** 2) * (1 - (z / L) ** 2) ** 2 * (heavy ? 0.1 : 0.13); D[i] += Math.sign(x) * (0.35 * P[n + 4] - 0.03 * roof) + (R() - 0.5) * 0.02 * roof;
    }
    const crease = 0.045 * Math.min(1, bent / 0.12 + (wreck ? 0.3 : 0)) * Math.min(1, Math.max(P[n + 3], P[n + 4]) * 10); if (!crease) continue;
    D[i] += crease * (wave(z * 2.3 + y * 0.9 + phase[0]) * clamp(x, -1, 1) + R() - 0.5); D[i + 1] += crease * (wave(z * 2.9 + x * 1.3 + phase[1]) * smooth(0.3, 0.7, y) + R() - 0.5); D[i + 2] += crease * (R() - 0.5);
  }
  const half = THREE.DataUtils.toHalfFloat; for (let i = 0; i < N * 4; i++) dents.image.data[row * N * 4 + i] = half(D[i]); dents.addLayerUpdate(row); dents.needsUpdate = true;
  return ([x, y, z]) => { const i = [x / spec.w + 0.5, y / spec.h, z / spec.l + 0.5].map((q, k) => Math.round(clamp(q, 0, 1) * (GRID[k] - 1))); const n = ((i[1] * NX + i[0]) * NZ + i[2]) * 4; return [D[n], D[n + 1], D[n + 2], D[n + 3]]; };
}
