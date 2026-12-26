// What swings behind the body: eight strips of coat or skirt around the hips, and a braid down the back.
import { clamp } from '../core/util.js';
import { BRAID, BRAID_Y, CHEST, FOOT, HEM, HIPS, LEGS, NECK, PANELS, PANEL_Y, PLAITS, REST, SHIN, SKIRT, smooth, THIGH } from './bones.js';
import { middle, mul, point, turned } from './pose.js';

const { sin, cos, sqrt, max, min, abs, atan2, asin } = Math;
const UP = PANEL_Y[0] - PANEL_Y[1]; const LOW = PANEL_Y[1] - PANEL_Y[2]; const V = [0, 0, 0]; const W = [0, 0, 0]; const Q = new Float64Array(12);
const DIR = Array.from({ length: PANELS }, (_, k) => { const a = (k / PANELS) * Math.PI * 2; return [sin(a), cos(a)]; });
// How far each strip leans out when nothing happens.
const FLARE = DIR.map(([x, z], k) => { const s = (SKIRT + k) * 3; const h = (HEM + k) * 3; return [atan2((REST[h] - REST[s]) * x + (REST[h + 2] - REST[s + 2]) * z, UP), atan2(0.05 * x * x + 0.028 * z * z, LOW)]; });
const LEG = [[0.55, 0.085], [1, 0.072], [1.35, 0.062]]; // places down the leg, 1 is the knee, and how thick it is there
const legs = new Float64Array(LEG.length * 2 * 3); const bent = [0, 0];

export class Skirt {
  constructor() { this.a = Float64Array.from({ length: PANELS * 2 }, (_, i) => FLARE[i >> 1][i & 1]); this.v = new Float64Array(PANELS * 2); this.free = new Float64Array(PANELS * 2); }
  reset() { for (let i = 0; i < PANELS * 2; i++) { this.a[i] = FLARE[i >> 1][i & 1]; this.v[i] = 0; } }
  // How far the thighs are drawn up to the body, as on hands and knees: 0 to 1.
  folded(q) { let least = 1; turned(W, q, HIPS * 4, 0, 1, 0); const x = W[0]; const y = W[1]; const z = W[2]; for (let l = 0; l < 2; l++) { turned(V, q, (THIGH + l * LEGS) * 4, 0, 1, 0); least = min(least, 1 - V[0] * x - V[1] * y - V[2] * z); } return smooth(0.1, 0.7, least); }
  // On a seat the cloth lies round the thighs, over and under them. how: how much of that, on top of how it hangs.
  // Pulled over a bent hip it lies closer to the leg, and what one sits on stays behind.
  // back: how far the tail of the coat comes over the edge of what one sits on.
  sit(q, p, how = 1, back = 0) {
    const h = HIPS * 4; turned(W, q, h, 0, 1, 0); const hx = W[0]; const hy = W[1]; const hz = W[2]; for (let l = 0; l < 2; l++) { turned(V, q, (THIGH + l * LEGS) * 4, 0, 1, 0); bent[l] = clamp(1 - V[0] * hx - V[1] * hy - V[2] * hz, 0, 1); }
    for (let k = 0; k < PANELS; k++) {
      const lie = back ? how + (1 - how) * smooth(0, 0.7, DIR[k][1]) : how; const left = clamp(0.5 + DIR[k][0] * 0.8, 0, 1); const b0 = bent[0] * left + bent[1] * (1 - left); const along = 1 - 0.45 * b0 * max(0, -DIR[k][1]); middle(Q, 8, q, (THIGH + LEGS) * 4, q, THIGH * 4, left); middle(Q, 8, q, h, Q, 8, along);
      for (let b = SKIRT + k; b <= HEM + k; b += HEM - SKIRT) {
        const i = b * 3; turned(W, q, h, REST[i] - REST[0], REST[i + 1] - REST[1], REST[i + 2] - REST[2]); for (let j = 0; j < 3; j++) W[j] = (p[j] + W[j]) * (1 - along);
        for (let l = 0; l < 2; l++) { const t = THIGH + l * LEGS; const o = t * 3; const share = (l ? 1 - left : left) * along; turned(V, q, t * 4, (REST[i] - REST[o]) * (1 - 0.2 * b0), REST[i + 1] - REST[o + 1], (REST[i + 2] - REST[o + 2]) * (1 - 0.45 * b0)); for (let j = 0; j < 3; j++) W[j] += (p[o + j] + V[j]) * share; }
        for (let j = 0; j < 3; j++) p[i + j] += (W[j] - p[i + j]) * lie; middle(q, b * 4, q, b * 4, Q, 8, lie); p[i + 2] += back * min(0, DIR[k][1]);
      }
    }
  }
  // Local speed and acceleration of the body: x to the left, z ahead, vy up.
  update(q, p, dt, vx, vz, ax, az, vy, time, loose = 1) {
    // The strips hang straight down from the hips, whichever way those tilt. Of somebody who lies down they follow the hips.
    const h = HIPS * 4; const up = 1 - 2 * (q[h] ** 2 + q[h + 2] ** 2); let l = sqrt(q[h + 1] ** 2 + q[h + 3] ** 2) || 1; Q[0] = 0; Q[1] = q[h + 1] / l; Q[2] = 0; Q[3] = q[h + 3] / l; middle(Q, 0, q, h, Q, 0, smooth(0.35, 0.8, up));
    Q[4] = -Q[0]; Q[5] = -Q[1]; Q[6] = -Q[2]; Q[7] = Q[3];
    for (let s = 0; s < 2; s++) for (let i = 0; i < LEG.length; i++) {
      const t = LEG[i][0]; const a = (t <= 1 ? THIGH : SHIN) * 3 + s * LEGS * 3; const b = (t <= 1 ? SHIN : FOOT) * 3 + s * LEGS * 3; const k = t <= 1 ? t : t - 1; const o = (s * LEG.length + i) * 3;
      turned(V, Q, 4, p[a] + (p[b] - p[a]) * k - p[0], p[a + 1] + (p[b + 1] - p[a + 1]) * k - p[1], p[a + 2] + (p[b + 2] - p[a + 2]) * k - p[2]); legs[o] = V[0]; legs[o + 1] = V[1]; legs[o + 2] = V[2];
    }
    const steps = max(1, min(4, Math.ceil(dt * 75))); const e = min(dt, 0.05) / steps;
    for (let k = 0; k < PANELS; k++) {
      const [dx, dz] = DIR[k]; const s = (SKIRT + k) * 3; const u = k * 2;
      turned(V, q, h, REST[s] - REST[0], REST[s + 1] - REST[1], REST[s + 2] - REST[2]); turned(W, Q, 4, V[0], V[1], V[2]); const jx = W[0]; const jy = W[1]; const jz = W[2];
      p[s] = p[0] + V[0]; p[s + 1] = p[1] + V[1]; p[s + 2] = p[2] + V[2];
      const push = clamp(-(ax * dx + az * dz) * 0.04 - (vx * dx + vz * dz) * 0.036 - min(0, vy) * 0.05, -0.3, 0.7) * loose + 0.014 * sin(time * 2.1 + k * 1.9) * (1 + abs(vz) * 0.35);
      const low = bound(jx, jy, jz, dx, dz, UP);
      for (let i = 0; i < steps; i++) { this.v[u] += (62 * (FLARE[k][0] + push * 0.75 - this.a[u]) - 6.5 * this.v[u]) * e; this.a[u] += this.v[u] * e; if (this.a[u] < low) { this.v[u] = min(5, max(this.v[u], (low - this.a[u]) * 8)); this.a[u] = low; } }
      this.a[u] = clamp(this.a[u], -0.7, 2.3);
      const ex = jx + dx * sin(this.a[u]) * UP; const ey = jy - cos(this.a[u]) * UP; const ez = jz + dz * sin(this.a[u]) * UP; const hem = bound(ex, ey, ez, dx, dz, LOW); const want = FLARE[k][1] + (this.a[u] - FLARE[k][0]) * 0.55 + push * 0.8;
      for (let i = 0; i < steps; i++) { this.v[u + 1] += (80 * (want - this.a[u + 1]) - 6 * this.v[u + 1]) * e; this.a[u + 1] += this.v[u + 1] * e; if (this.a[u + 1] < hem) { this.v[u + 1] = min(6, max(this.v[u + 1], (hem - this.a[u + 1]) * 8)); this.a[u + 1] = hem; } }
      this.a[u + 1] = clamp(this.a[u + 1], -0.8, 2.4);
    }
    for (let k = 0; k < PANELS; k++) {
      const [dx, dz] = DIR[k]; const n = (k + 1) % PANELS; const m = (k + PANELS - 1) % PANELS; const s = SKIRT + k; const b = HEM + k;
      for (let j = 0; j < 2; j++) {
        // Neighbours pull each other along a little.
        const i = k * 2 + j; const own = this.a[i] - FLARE[k][j]; const a = own * 0.72 + (this.a[n * 2 + j] - FLARE[n][j] + this.a[m * 2 + j] - FLARE[m][j]) * 0.14; const c = sin(a / 2); Q[8] = -dz * c; Q[9] = 0; Q[10] = dx * c; Q[11] = cos(a / 2); mul(q, (j ? b : s) * 4, Q, 0, Q, 8);
      }
      const i = b * 3; const o = s * 3; turned(V, q, s * 4, REST[i] - REST[o], REST[i + 1] - REST[o + 1], REST[i + 2] - REST[o + 2]); p[i] = p[o] + V[0]; p[i + 1] = p[o + 1] + V[1]; p[i + 2] = p[o + 2] + V[2];
    }
  }
}
// How far a strip that hangs from (x, y, z) must at least lean out to lie on the legs.
function bound(x, y, z, dx, dz, long) {
  let best = -0.7;
  for (let i = 0; i < legs.length; i += 3) {
    const rx = legs[i] - x; const ry = legs[i + 1] - y; const rz = legs[i + 2] - z; const out = rx * dx + rz * dz; const r = LEG[(i / 3) % LEG.length][1] + 0.012; const far = sqrt(out * out + ry * ry); if (far > long * 1.45) continue;
    best = max(best, min(2.2, atan2(out, -ry) + asin(min(1, r / max(far, r)))) * (0.45 + 0.55 * min(1, far / long)));
  }
  return best;
}

// A rope of five points in the world, pushed out by the back.
const G = 9.8; const LINK = BRAID_Y[0] - BRAID_Y[1]; const NODES = PLAITS + 1;
export class Braid {
  // rest: { back(y), y, z }: how far behind the middle the clothes lie at that height, and where the top end is moved to. It may change.
  constructor(rest) { this.rest = rest; this.n = new Float64Array(NODES * 3); this.old = new Float64Array(NODES * 3); this.root = [0, 0, 0]; this.fresh = true; }
  reset() { this.fresh = true; }
  // root: { x, y, z, q, s }, where the person stands in the world.
  update(q, p, dt, root) {
    const { n, old } = this; const a = BRAID * 3;
    const world = (x, y, z) => { turned(W, root.q, 0, x * root.s, y * root.s, z * root.s); W[0] += root.x; W[1] += root.y; W[2] += root.z; };
    turned(V, q, NECK * 4, REST[a] - REST[NECK * 3], REST[a + 1] - REST[NECK * 3 + 1] + this.rest.y, REST[a + 2] - REST[NECK * 3 + 2] + this.rest.z); world(p[NECK * 3] + V[0], p[NECK * 3 + 1] + V[1], p[NECK * 3 + 2] + V[2]);
    const hx = W[0]; const hy = W[1]; const hz = W[2]; const link = LINK * root.s;
    if (this.fresh) { this.fresh = false; this.root = [root.x, root.y, root.z]; for (let i = 0; i < NODES; i++) { n[i * 3] = old[i * 3] = hx; n[i * 3 + 1] = old[i * 3 + 1] = hy - i * link; n[i * 3 + 2] = old[i * 3 + 2] = hz; } }
    const steps = max(1, min(5, Math.ceil(dt * 90))); const e = min(dt, 0.05) / steps; const keep = Math.exp(-7 * e); const c = CHEST * 4;
    // It swings against the back, which moves along: the air only takes a small part of the speed out of it.
    const drift = [root.x, root.y, root.z].map((v, k) => ((v - this.root[k]) / steps) * (1 - keep) * 0.88); this.root = [root.x, root.y, root.z]; const cx = p[CHEST * 3]; const cy = p[CHEST * 3 + 1]; const cz = p[CHEST * 3 + 2];
    Q[0] = -root.q[0]; Q[1] = -root.q[1]; Q[2] = -root.q[2]; Q[3] = root.q[3]; Q[4] = -q[c]; Q[5] = -q[c + 1]; Q[6] = -q[c + 2]; Q[7] = q[c + 3];
    const px = n[0]; const py = n[1]; const pz = n[2];
    for (let s = 1; s <= steps; s++) {
      n[0] = px + ((hx - px) * s) / steps; n[1] = py + ((hy - py) * s) / steps; n[2] = pz + ((hz - pz) * s) / steps;
      for (let i = 3; i < NODES * 3; i += 3) for (let k = 0; k < 3; k++) { const x = n[i + k]; n[i + k] += (x - old[i + k]) * keep + drift[k] - (k === 1 ? G * e * e : 0); old[i + k] = x; }
      for (let r = 0; r < 3; r++) for (let i = 1; i < NODES; i++) {
        const j = i * 3; const dx = n[j] - n[j - 3]; const dy = n[j + 1] - n[j - 2]; const dz = n[j + 2] - n[j - 1]; const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const k = (d - link) / d; const w = i === 1 ? 1 : 0.5;
        n[j] -= dx * k * w; n[j + 1] -= dy * k * w; n[j + 2] -= dz * k * w; if (i > 1) { n[j - 3] += dx * k * 0.5; n[j - 2] += dy * k * 0.5; n[j - 1] += dz * k * 0.5; }
        // Plaited hair hardly bends: the knot before the last one keeps its distance as well.
        if (i > 1) { const bx = n[j] - n[j - 6]; const by = n[j + 1] - n[j - 5]; const bz = n[j + 2] - n[j - 4]; const l = sqrt(bx * bx + by * by + bz * bz) || 1e-6; const f = l < link * 1.94 ? ((l - link * 1.94) / l) * 0.8 : 0; const o = i === 2 ? 1 : 0.5; n[j] -= bx * f * o; n[j + 1] -= by * f * o; n[j + 2] -= bz * f * o; if (i > 2) { n[j - 6] += bx * f * 0.5; n[j - 5] += by * f * 0.5; n[j - 4] += bz * f * 0.5; } }
        // Into the space of the standing body, out of the back, and out into the world again.
        turned(V, Q, 0, n[j] - root.x, n[j + 1] - root.y, n[j + 2] - root.z); turned(V, Q, 4, V[0] / root.s - cx, V[1] / root.s - cy, V[2] / root.s - cz);
        const y = V[1] + REST[CHEST * 3 + 1]; const z = V[2] + REST[CHEST * 3 + 2]; const far = -this.rest.back(y) - 0.011; const side = clamp(V[0], -0.09, 0.09); const top = REST[a + 1] + this.rest.y - 0.45 * i * LINK;
        if (z > far || y > top || side !== V[0]) { turned(V, q, c, side, min(y, top) - REST[CHEST * 3 + 1], min(z, far) - REST[CHEST * 3 + 2]); world(V[0] + cx, V[1] + cy, V[2] + cz); for (let k2 = 0; k2 < 3; k2++) { old[j + k2] += (W[k2] - n[j + k2]) * 0.92; n[j + k2] = W[k2]; } }
      }
    }
    for (let i = 0; i < NODES * 3; i += 3) { turned(V, Q, 0, n[i] - root.x, n[i + 1] - root.y, n[i + 2] - root.z); this.at ??= new Float64Array(NODES * 3); this.at[i] = V[0] / root.s; this.at[i + 1] = V[1] / root.s; this.at[i + 2] = V[2] / root.s; }
    turned(W, q, c, 1, 0, 0);
    for (let i = 0; i < PLAITS; i++) {
      const j = i * 3; const b = (BRAID + i) * 3; let dx = this.at[j + 3] - this.at[j]; let dy = this.at[j + 4] - this.at[j + 1]; let dz = this.at[j + 5] - this.at[j + 2]; const l = sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= l; dy /= l; dz /= l;
      const k = W[0] * dx + W[1] * dy + W[2] * dz; let ax = W[0] - k * dx; let ay = W[1] - k * dy; let az = W[2] - k * dz; const m = sqrt(ax * ax + ay * ay + az * az) || 1; ax /= m; ay /= m; az /= m;
      point(q, BRAID + i, dx, dy, dz, ax, ay, az); p[b] = this.at[j]; p[b + 1] = this.at[j + 1]; p[b + 2] = this.at[j + 2];
    }
  }
}
