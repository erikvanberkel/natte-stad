// What swings behind the body: a coat or skirt round the hips, and a braid down the back.
import { clamp, lerp } from '../core/util.js';
import { BRAID, BRAID_Y, CHEST, FOOT, HEM, HIPS, LEGS, NECK, PANELS, PANEL_Y, PLAITS, REST, SHIN, SKIRT, smooth, THIGH } from './bones.js';
import { frameOf, middle, point, turned } from './pose.js';

const { sin, cos, sqrt, max, min, hypot, PI } = Math; const V = [0, 0, 0]; const W = [0, 0, 0]; const Q = new Float64Array(12);

// ---- coats and skirts ----
// Eight strips of cloth, sewn together: two rows of knots, half-way and at the hem, below a row that is fixed to the hips.
// Its cut pulls the cloth into shape, the wind and the legs inside push it out, and along the cloth the knots keep their distance: a knee that goes ahead draws in the sides.
const KNOTS = PANELS * 2; const DIR = Array.from({ length: PANELS }, (_, k) => { const a = (k / PANELS) * PI * 2; return [sin(a), cos(a)]; });
const CUT = new Float64Array(KNOTS * 3); const LONG = new Float64Array(KNOTS); const ROUND = new Float64Array(KNOTS); // where the knots are at rest, seen from the hips; how far they are from the one above, and from the next one round
for (let k = 0; k < PANELS; k++) {
  const [x, z] = DIR[k]; const s = (SKIRT + k) * 3; const h = (HEM + k) * 3; const out = 0.05 * x * x + 0.028 * z * z; const hem = [REST[h] + x * out, PANEL_Y[2], REST[h + 2] + z * out]; const upper = hem.map((_, i) => REST[h + i] - REST[s + i]); const lower = hem.map((c, i) => c - REST[h + i]);
  for (let i = 0; i < 3; i++) { CUT[k * 3 + i] = REST[h + i] - REST[i]; CUT[(PANELS + k) * 3 + i] = hem[i] - REST[i]; } LONG[k] = hypot(...upper); LONG[PANELS + k] = hypot(...lower); frameOf(SKIRT + k, upper, [z, 0, -x]); frameOf(HEM + k, lower, [z, 0, -x]);
}
const next = (i) => (i % PANELS === PANELS - 1 ? i + 1 - PANELS : i + 1); const before = (i) => (i % PANELS ? i - 1 : i - 1 + PANELS); for (let i = 0; i < KNOTS; i++) { const a = i * 3; const b = next(i) * 3; ROUND[i] = hypot(CUT[a] - CUT[b], CUT[a + 1] - CUT[b + 1], CUT[a + 2] - CUT[b + 2]); }
const OPEN = Float64Array.from({ length: KNOTS }, (_, i) => (ROUND[before(i)] + ROUND[i]) * 0.66); // how close the neighbours of a knot may come to each other: cloth does not fold up like paper
// Hip, knee and ankle of the left leg, of the right one, and in between, where cloth stretches from one to the other. THICK: a leg with cloth on it at those three.
const SPOTS = 27; const THICK = [0.108, 0.094, 0.08]; const JOINT = [THIGH, SHIN, FOOT]; const leg = new Float64Array(SPOTS); const now = new Float64Array(SPOTS); const ahead = new Float64Array(36); const push = new Float64Array(KNOTS * 3); const goal = new Float64Array(KNOTS * 3); const old = new Float64Array(KNOTS * 3); const way = new Float64Array(PANELS * 6); const down = [0, -1, 0]; let highest = 0; const bent = [0, 0];
const UPRIGHT = Float64Array.from({ length: SPOTS }, (_, i) => REST[JOINT[((i / 3) | 0) % 3] * 3 + (i % 3)] * (i % 3 || i < 9 ? 1 : i < 18 ? -1 : 0));
// On which side of each of the three every strip belongs.
const BESIDE = new Float64Array(PANELS * 6); for (let l = 0; l < 3; l++) for (let k = 0; k < PANELS; k++) { const x = CUT[k * 3] - UPRIGHT[l * 9]; const z = CUT[k * 3 + 2] + REST[2] - UPRIGHT[l * 9 + 2]; const d = hypot(x, z); BESIDE[(l * PANELS + k) * 2] = x / d; BESIDE[(l * PANELS + k) * 2 + 1] = z / d; }
// Pulls two knots together until the cloth between them is `long` again. fixed: the first one does not give way.
function tie(x, i, y, j, long, share) {
  const dx = y[j] - x[i]; const dy = y[j + 1] - x[i + 1]; const dz = y[j + 2] - x[i + 2]; const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const k = (d - long) / d; const a = k * share; const b = k - a;
  x[i] += dx * a; x[i + 1] += dy * a; x[i + 2] += dz * a; y[j] -= dx * b; y[j + 1] -= dy * b; y[j + 2] -= dz * b;
}
// Strip k, hanging from V, swings out and in, but only a little to the side. Its lower half may hang down from the upper one, as over a knee, but not stand up from it.
// way: per strip the way out from the hips and the way round them; down: along the hips.
function hang(x, k) {
  const w = k * 6; const wx = way[w]; const wy = way[w + 1]; const wz = way[w + 2]; const tx = way[w + 3]; const ty = way[w + 4]; const tz = way[w + 5]; const m = k * 3; const j = m + PANELS * 3; const wide = LONG[k] * 0.3;
  let dx = x[m] - V[0]; let dy = x[m + 1] - V[1]; let dz = x[m + 2] - V[2]; const side = dx * tx + dy * ty + dz * tz; const over = side - clamp(side, -wide, wide); if (over) { dx -= tx * over; dy -= ty * over; dz -= tz * over; x[m] -= tx * over; x[m + 1] -= ty * over; x[m + 2] -= tz * over; }
  let out = dx * wx + dy * wy + dz * wz; let low = dx * down[0] + dy * down[1] + dz * down[2]; const lean = Math.atan2(out, low); const most = clamp(lean, -0.7, highest); if (most !== lean) { const r = sqrt(out * out + low * low); const u = r * sin(most) - out; const v = r * cos(most) - low; for (let i = 0; i < 3; i++) x[m + i] += way[w + i] * u + down[i] * v; out += u; low += v; dx = x[m] - V[0]; dy = x[m + 1] - V[1]; dz = x[m + 2] - V[2]; }
  const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; dx /= d; dy /= d; dz /= d; out /= d; low /= d; const nx = wx * low - down[0] * out; const ny = wy * low - down[1] * out; const nz = wz * low - down[2] * out; // n: the outer side of the upper half
  const ex = x[j] - x[m]; const ey = x[j + 1] - x[m + 1]; const ez = x[j + 2] - x[m + 2]; const slip = ex * tx + ey * ty + ez * tz - side + over; const more = slip - clamp(slip, -wide, wide); if (more) { x[j] -= tx * more; x[j + 1] -= ty * more; x[j + 2] -= tz * more; }
  const c = ex * dx + ey * dy + ez * dz; const f = ex * nx + ey * ny + ez * nz; const bend = Math.atan2(f, c); const may = clamp(bend, -1.3, 0.12); if (may === bend) return;
  const r = sqrt(c * c + f * f); const u = r * cos(may) - c; const h = r * sin(may) - f; x[j] += dx * u + nx * h; x[j + 1] += dy * u + ny * h; x[j + 2] += dz * u + nz * h;
}
// Keeps knot i outside of a part of the legs: 0 and 1 are the thigh and the shin of the left one, then the right one, then in between. A knot that got through is brought back to the side where its strip belongs.
function clear(x, i, part) {
  const low = part & 1; const a = (part >> 1) * 9 + low * 3; const j = i * 3; const ux = leg[a + 3] - leg[a]; const uy = leg[a + 4] - leg[a + 1]; const uz = leg[a + 5] - leg[a + 2]; const wx = x[j] - leg[a]; const wy = x[j + 1] - leg[a + 1]; const wz = x[j + 2] - leg[a + 2];
  const t = clamp((wx * ux + wy * uy + wz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1); let cx = wx - ux * t; let cy = wy - uy * t; let cz = wz - uz * t; const d = cx * cx + cy * cy + cz * cz; const r = THICK[low] + (THICK[low + 1] - THICK[low]) * t; if (d > 2.5 * r * r) return;
  const w = ((part >> 1) * PANELS + (i % PANELS)) * 2; const sx = BESIDE[w]; const sz = BESIDE[w + 1]; const o = part * 6; const ox = ahead[o] * sx + ahead[o + 3] * sz; const oy = ahead[o + 1] * sx + ahead[o + 4] * sz; const oz = ahead[o + 2] * sx + ahead[o + 5] * sz; const side = cx * ox + cy * oy + cz * oz; if (d > r * r && (side > r * 0.5 || t === 0 || t === 1)) return;
  const m = max(0, r * 0.5 - side); cx += ox * m; cy += oy * m; cz += oz * m; const k = max(1, r / (sqrt(cx * cx + cy * cy + cz * cz) || 1e-6)); x[j] = leg[a] + ux * t + cx * k; x[j + 1] = leg[a + 1] + uy * t + cy * k; x[j + 2] = leg[a + 2] + uz * t + cz * k;
}
// Knot i and the next one may hang down on both sides of the raised thigh of leg l, but the cloth between them lies across it and does not sink through.
function over(x, i, l) {
  const a = i * 3; const b = next(i) * 3; const h = l * 9; const o = l * 12 + 3; let along = 0; let long = 0; let up = 0; let far = 0; for (let k = 0; k < 3; k++) { const u = leg[h + 3 + k] - leg[h + k]; const w = (x[a + k] + x[b + k]) / 2 - leg[h + k]; along += w * u; long += u * u; up += w * ahead[o + k]; far += w * w; }
  if (up < -0.04 && up > -0.3 && along > 0 && along < long && far - (along * along) / long - up * up < THICK[0] ** 2) for (let k = 0; k < 3; k++) { const lift = ahead[o + k] * (-0.04 - up); x[a + k] += lift; x[b + k] += lift; }
}

export class Skirt {
  constructor() { this.x = new Float64Array(KNOTS * 3); this.v = new Float64Array(KNOTS * 3); this.was = new Float64Array(SPOTS); this.top = new Float64Array(PANELS * 3); this.fresh = true; }
  reset() { this.fresh = true; }
  // air: { vx, vz, vy, ax, az }: speed and acceleration of the body, x to the left, z ahead, y up; turn: how fast it turns; time; floor: how high the ground is; wet: the surface of the water for somebody who swims, or 0; rate: steps per second.
  update(q, p, dt, air) {
    const { x, v, was, top } = this; const h = HIPS * 4; const upright = air.wet ? 0 : smooth(0.35, 0.8, 1 - 2 * (q[h] ** 2 + q[h + 2] ** 2)); const { vx, vz, time } = air; const speed = min(8, sqrt(vx * vx + vz * vz)); const fall = min(30, min(0, air.vy) ** 2);
    // The cut stands upright round the hips, whichever way those tilt. Round somebody who lies down it goes along with them.
    const l = sqrt(q[h + 1] ** 2 + q[h + 3] ** 2) || 1; Q[0] = 0; Q[1] = q[h + 1] / l; Q[2] = 0; Q[3] = q[h + 3] / l; middle(Q, 0, q, h, Q, 0, upright); turned(down, q, h, 0, -1, 0); highest = lerp(1.45, 2, upright); // sitting on the ground the lap is higher than the hips, but nobody's coat falls over their chest
    for (let s = 0; s < 2; s++) for (let i = 0; i < 3; i++) { const a = (JOINT[i] + s * LEGS) * 3; const o = (s * 3 + i) * 3; now[o] = p[a]; now[o + 1] = p[a + 1]; now[o + 2] = p[a + 2]; }
    for (let i = 0; i < 9; i++) now[18 + i] = (now[i] + now[9 + i]) / 2;
    for (let s = 0; s < 2; s++) for (let i = 0; i < 2; i++) { const o = (s * 2 + i) * 6; const b = (JOINT[i] + s * LEGS) * 4; turned(V, q, b, 1, 0, 0); turned(W, q, b, 0, 0, 1); for (let j = 0; j < 3; j++) { ahead[o + j] = V[j]; ahead[o + 3 + j] = W[j]; } }
    for (let i = 0; i < 12; i++) ahead[24 + i] = (ahead[i] + ahead[12 + i]) / 2;
    const hangs = upright * smooth(0.3, 0.75, p[1] - air.floor); const stiff = air.wet ? 20 : lerp(9, 60, hangs); const slow = air.wet ? 8 : 6.5; const heavy = air.wet ? -5 : 9.8 * (1 - hangs); const roof = air.wet ? air.wet - 0.02 : 9; // near the ground its weight rules, and not its cut; in the water it floats up
    for (let k = 0; k < PANELS; k++) {
      const dx = DIR[k][0]; const dz = DIR[k][1]; const t = (SKIRT + k) * 3; turned(V, q, h, REST[t] - REST[0], REST[t + 1] - REST[1], REST[t + 2] - REST[2]); p[t] = p[0] + V[0]; p[t + 1] = p[1] + V[1]; p[t + 2] = p[2] + V[2];
      // The wind of running presses the front against the legs, draws out the back and makes it flap.
      turned(V, q, h, dx, 0, dz); turned(W, q, h, dz, 0, -dx); for (let j = 0; j < 3; j++) { way[k * 6 + j] = V[j]; way[k * 6 + 3 + j] = W[j]; } turned(W, Q, 0, dx, 0, dz); const face = vx * W[0] + vz * W[2]; const out = (face > 0 ? -0.8 * face : -face * (0.22 + 0.1 * sin(time * 15 + k * 2.4))) * speed + 0.25 * air.turn * air.turn + 0.35 * fall + 0.15 * sin(time * 2.1 + k * 1.9);
      const ex = W[0] * out - vx * 0.15 * speed - air.ax * 0.45; const ey = fall - heavy; const ez = W[2] * out - vz * 0.15 * speed - air.az * 0.45;
      for (let r = 0; r < 2; r++) { const j = (r * PANELS + k) * 3; const w = r ? 1 : 0.6; push[j] = ex * w; push[j + 1] = ey; push[j + 2] = ez * w; turned(V, Q, 0, CUT[j], CUT[j + 1], CUT[j + 2]); goal[j] = p[0] + V[0]; goal[j + 1] = p[1] + V[1]; goal[j + 2] = p[2] + V[2]; }
    }
    let steps = max(1, min(5, Math.ceil(dt * air.rate - 0.2))); if (this.fresh) { this.fresh = false; steps = 12; dt = 0.1; x.set(goal); v.fill(0); was.set(UPRIGHT); for (let i = 0; i < PANELS * 3; i++) top[i] = p[SKIRT * 3 + i]; }
    const e = min(dt, 0.1) / steps; const keep = e / (1 + slow * e); if (e > 0) for (let s = 1; s <= steps; s++) {
      const at = s / steps; for (let i = 0; i < SPOTS; i++) leg[i] = was[i] + (now[i] - was[i]) * at;
      for (let i = 0; i < KNOTS * 3; i++) { old[i] = x[i]; x[i] += (v[i] + (stiff * (goal[i] - x[i]) + push[i]) * e) * keep; }
      for (let k = 0; k < PANELS; k++) { const t = (SKIRT + k) * 3; for (let j = 0; j < 3; j++) V[j] = top[k * 3 + j] + (p[t + j] - top[k * 3 + j]) * at; hang(x, k); tie(V, 0, x, k * 3, LONG[k], 0); tie(x, k * 3, x, (PANELS + k) * 3, LONG[PANELS + k], 0.35); }
      for (let i = 0; i < KNOTS; i++) { const a = i * 3; const b = next(i) * 3; if ((x[a] - x[b]) ** 2 + (x[a + 1] - x[b + 1]) ** 2 + (x[a + 2] - x[b + 2]) ** 2 > ROUND[i] ** 2) tie(x, a, x, b, ROUND[i], 0.5); }
      for (let i = 0; i < KNOTS; i++) { const a = before(i) * 3; const b = next(i) * 3; const wide = OPEN[i]; if ((x[a] - x[b]) ** 2 + (x[a + 1] - x[b + 1]) ** 2 + (x[a + 2] - x[b + 2]) ** 2 < wide * wide) tie(x, a, x, b, wide, 0.5); }
      over(x, 0, 0); over(x, PANELS - 1, 1);
      for (let i = 0; i < KNOTS; i++) { for (let part = 0; part < 6; part++) clear(x, i, part); const j = i * 3 + 1; if (x[j] < air.floor + 0.012) x[j] = air.floor + 0.012; else if (x[j] > roof) x[j] = roof; }
      for (let i = 0; i < KNOTS * 3; i++) v[i] = clamp((x[i] - old[i]) / e, -7, 7);
    }
    was.set(now); for (let i = 0; i < PANELS * 3; i++) top[i] = p[SKIRT * 3 + i];
    // Each half strip points from knot to knot and faces the way its neighbours do.
    for (let i = 0; i < KNOTS; i++) {
      const b = (SKIRT + i) * 3; const j = i * 3; const n1 = next(i) * 3; const n0 = before(i) * 3; const y = i < PANELS ? p : x; const o = (i < PANELS ? SKIRT : -PANELS) * 3;
      let dx = x[j] - p[b]; let dy = x[j + 1] - p[b + 1]; let dz = x[j + 2] - p[b + 2]; const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; dx /= d; dy /= d; dz /= d;
      let ax = x[n1] - x[n0] + y[o + n1] - y[o + n0]; let ay = x[n1 + 1] - x[n0 + 1] + y[o + n1 + 1] - y[o + n0 + 1]; let az = x[n1 + 2] - x[n0 + 2] + y[o + n1 + 2] - y[o + n0 + 2]; const c = ax * dx + ay * dy + az * dz; ax -= c * dx; ay -= c * dy; az -= c * dz; const m = sqrt(ax * ax + ay * ay + az * az) || 1e-6;
      point(q, SKIRT + i, dx, dy, dz, ax / m, ay / m, az / m); if (i < PANELS) { const u = b + PANELS * 3; const f = LONG[i]; p[u] = p[b] + dx * f; p[u + 1] = p[b + 1] + dy * f; p[u + 2] = p[b + 2] + dz * f; }
    }
  }
  // How far both thighs are drawn up to the body, as in a crouch: 0 to 1.
  folded(q) { let least = 1; turned(W, q, HIPS * 4, 0, 1, 0); const x = W[0]; const y = W[1]; const z = W[2]; for (let l = 0; l < 2; l++) { turned(V, q, (THIGH + l * LEGS) * 4, 0, 1, 0); least = min(least, 1 - V[0] * x - V[1] * y - V[2] * z); } return smooth(0.3, 0.85, least); }
  // Lets the knots go on from where the cloth lies now.
  settle(q, p) { const { x } = this; for (let i = 0; i < PANELS; i++) { const m = i * 3; const e = m + PANELS * 3; const b = (HEM + i) * 3; turned(V, q, (HEM + i) * 4, CUT[e] - CUT[m], CUT[e + 1] - CUT[m + 1], CUT[e + 2] - CUT[m + 2]); for (let j = 0; j < 3; j++) { x[m + j] = p[b + j]; x[e + j] = p[b + j] + V[j]; } } }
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
}

// A rope of five points in the world, pushed out by the back.
const G = 9.8; const LINK = BRAID_Y[0] - BRAID_Y[1]; const NODES = PLAITS + 1;
export class Braid {
  // rest(): { back(y), y, z }: how far behind the middle the clothes lie at that height, and where the top end is moved to. It changes with the hood.
  constructor(rest) { this.rest = rest; this.n = new Float64Array(NODES * 3); this.old = new Float64Array(NODES * 3); this.root = [0, 0, 0]; this.fresh = true; }
  reset() { this.fresh = true; }
  // root: { x, y, z, q, s }, where the person stands in the world. floor: how high the ground is there. calm: more than 1 for somebody who lies or gets up slowly.
  update(q, p, dt, root, floor, calm = 1) {
    const { n, old, fresh } = this; const a = BRAID * 3; const rest = this.rest();
    const world = (x, y, z) => { turned(W, root.q, 0, x * root.s, y * root.s, z * root.s); W[0] += root.x; W[1] += root.y; W[2] += root.z; };
    turned(V, q, NECK * 4, REST[a] - REST[NECK * 3], REST[a + 1] - REST[NECK * 3 + 1] + rest.y, REST[a + 2] - REST[NECK * 3 + 2] + rest.z); world(p[NECK * 3] + V[0], p[NECK * 3 + 1] + V[1], p[NECK * 3 + 2] + V[2]);
    const hx = W[0]; const hy = W[1]; const hz = W[2]; const link = LINK * root.s;
    let steps = min(5, Math.ceil(dt * 90)); let e = min(dt, 0.05) / max(1, steps);
    // Who has only just appeared has had it hanging down their back for a while.
    if (fresh) { this.fresh = false; this.root = [root.x, root.y, root.z]; calm = 6; steps = 60; e = 1 / 90; for (let i = 0; i < NODES; i++) { n[i * 3] = old[i * 3] = hx; n[i * 3 + 1] = old[i * 3 + 1] = hy - i * link; n[i * 3 + 2] = old[i * 3 + 2] = hz; } }
    const keep = Math.exp(-7 * calm * e); const c = CHEST * 4;
    // It swings against the back, which moves along: the air only takes a small part of the speed out of it.
    const drift = [root.x, root.y, root.z].map((v, k) => ((v - this.root[k]) / max(1, steps)) * (1 - keep) * 0.88); this.root = [root.x, root.y, root.z]; const cx = p[CHEST * 3]; const cy = p[CHEST * 3 + 1]; const cz = p[CHEST * 3 + 2];
    Q[0] = -root.q[0]; Q[1] = -root.q[1]; Q[2] = -root.q[2]; Q[3] = root.q[3]; Q[4] = -q[c]; Q[5] = -q[c + 1]; Q[6] = -q[c + 2]; Q[7] = q[c + 3];
    const px = n[0]; const py = n[1]; const pz = n[2];
    for (let s = 1; s <= steps; s++) {
      n[0] = px + ((hx - px) * s) / steps; n[1] = py + ((hy - py) * s) / steps; n[2] = pz + ((hz - pz) * s) / steps;
      for (let i = 3; i < NODES * 3; i += 3) for (let k = 0; k < 3; k++) { const x = n[i + k]; n[i + k] += (x - old[i + k]) * keep + drift[k] - (k === 1 ? G * calm * e * e : 0); old[i + k] = x; }
      for (let r = 0; r < 3; r++) for (let i = 1; i < NODES; i++) {
        const j = i * 3; const dx = n[j] - n[j - 3]; const dy = n[j + 1] - n[j - 2]; const dz = n[j + 2] - n[j - 1]; const d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const k = (d - link) / d; const w = i === 1 ? 1 : 0.5;
        n[j] -= dx * k * w; n[j + 1] -= dy * k * w; n[j + 2] -= dz * k * w; if (i > 1) { n[j - 3] += dx * k * 0.5; n[j - 2] += dy * k * 0.5; n[j - 1] += dz * k * 0.5; }
        // Plaited hair hardly bends: the knot before the last one keeps its distance as well.
        if (i > 1) { const bx = n[j] - n[j - 6]; const by = n[j + 1] - n[j - 5]; const bz = n[j + 2] - n[j - 4]; const l = sqrt(bx * bx + by * by + bz * bz) || 1e-6; const f = l < link * 1.94 ? ((l - link * 1.94) / l) * 0.8 : 0; const o = i === 2 ? 1 : 0.5; n[j] -= bx * f * o; n[j + 1] -= by * f * o; n[j + 2] -= bz * f * o; if (i > 2) { n[j - 6] += bx * f * 0.5; n[j - 5] += by * f * 0.5; n[j - 4] += bz * f * 0.5; } }
        // Into the space of the standing body, out of the back, and out into the world again.
        turned(V, Q, 0, n[j] - root.x, n[j + 1] - root.y, n[j + 2] - root.z); turned(V, Q, 4, V[0] / root.s - cx, V[1] / root.s - cy, V[2] / root.s - cz);
        const y = V[1] + REST[CHEST * 3 + 1]; const z = V[2] + REST[CHEST * 3 + 2]; const far = -rest.back(y) - 0.011; const side = clamp(V[0], -0.09, 0.09); const top = REST[a + 1] + rest.y - 0.45 * i * LINK;
        if (z > far || y > top || side !== V[0]) { turned(V, q, c, side, min(y, top) - REST[CHEST * 3 + 1], min(z, far) - REST[CHEST * 3 + 2]); world(V[0] + cx, V[1] + cy, V[2] + cz); for (let k2 = 0; k2 < 3; k2++) { old[j + k2] += (W[k2] - n[j + k2]) * 0.92; n[j + k2] = W[k2]; } }
        if (n[j + 1] < floor + 0.02) n[j + 1] = floor + 0.02;
      }
    }
    if (fresh) old.set(n);
    for (let i = 0; i < NODES * 3; i += 3) { turned(V, Q, 0, n[i] - root.x, n[i + 1] - root.y, n[i + 2] - root.z); this.at ??= new Float64Array(NODES * 3); this.at[i] = V[0] / root.s; this.at[i + 1] = V[1] / root.s; this.at[i + 2] = V[2] / root.s; }
    turned(W, q, c, 1, 0, 0);
    for (let i = 0; i < PLAITS; i++) {
      const j = i * 3; const b = (BRAID + i) * 3; let dx = this.at[j + 3] - this.at[j]; let dy = this.at[j + 4] - this.at[j + 1]; let dz = this.at[j + 5] - this.at[j + 2]; const l = sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= l; dy /= l; dz /= l;
      const k = W[0] * dx + W[1] * dy + W[2] * dz; let ax = W[0] - k * dx; let ay = W[1] - k * dy; let az = W[2] - k * dz; const m = sqrt(ax * ax + ay * ay + az * az) || 1; ax /= m; ay /= m; az /= m;
      point(q, BRAID + i, dx, dy, dz, ax, ay, az); p[b] = this.at[j]; p[b + 1] = this.at[j + 1]; p[b + 2] = this.at[j + 2];
    }
  }
}
