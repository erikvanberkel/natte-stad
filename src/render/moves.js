// What people do, as postures: walking under an umbrella, falling, swimming, fighting, talking, cycling, driving.
// Places are in metres from the feet, for somebody of 1.75 m: x to the left, y up, z ahead.
import { clamp, lerp } from '../core/util.js';
import { smooth } from './bones.js';
import { arm, BEND, CP, CR, CURL, CW, DX, FLEX, HOLD, HP, HR, HW, HX, HY, HZ, IK, LB, leg, LK, LP, LS, LW, LX, LY, LZ, NP, NR, NW, PINCH, SHRUG, SP, SR, stand, SW, TX, walk, WIDE } from './pose.js';
import { BIKES, grip, pedal, SEATS } from './seats.js';

const { sin, cos, max, min, PI } = Math; const LEFT = 0; const RIGHT = 1; const TAU = PI * 2;
const mix = (t, i, v, k) => { t[i] += (v - t[i]) * k; };
// Sends a hand to a place. Sideways counts outwards, so one set of numbers serves both hands.
// dir: along the fingers, thumb: towards the index finger. pole: where the elbow points.
function hand(t, side, k, x, y, z, dir, thumb, curl = 0.3, pinch = 0.2, pole = POLE) {
  const m = side ? -1 : 1; const at = arm(side, 0); const v = [m * x, y, z, m * pole[0], pole[1], pole[2]]; for (let i = 0; i < 6; i++) mix(t, at + TX + i, v[i], k);
  t[at + IK] = max(t[at + IK], k); mix(t, at + CURL, curl, k); mix(t, at + PINCH, pinch, k); if (!dir) return;
  const h = [m * dir[0], dir[1], dir[2], m * thumb[0], thumb[1], thumb[2]]; for (let i = 0; i < 6; i++) mix(t, at + DX + i, h[i], k); t[at + HOLD] = max(t[at + HOLD], k);
}
const POLE = [0.75, -0.8, -0.45]; const LOW = [0.45, -1, -0.2];
function foot(t, side, x, y, z, pitch = 0, out = 0.12, toes = 0, knee = 0) { const m = side ? -1 : 1; const l = leg(side, 0); t[l + LX] = m * x; t[l + LY] = y; t[l + LZ] = z; t[l + LP] = pitch; t[l + LW] = out; t[l + LB] = toes; t[l + LK] = knee; t[l + LS] = 0; }
function trunk(t, hx, hy, hz, hp, hw, hr, sp, cp, cw = 0, cr = 0) { t[HX] = hx; t[HY] = hy; t[HZ] = hz; t[HP] = hp; t[HW] = hw; t[HR] = hr; t[SP] = sp; t[SW] = cw * 0.5; t[SR] = cr * 0.5; t[CP] = cp; t[CW] = cw * 0.5; t[CR] = cr * 0.5; }
const look = (t, pitch, yaw = 0, roll = 0) => { t[NP] = pitch; t[NW] = yaw; t[NR] = roll; };
const wave = (time, seed) => sin(time * 1.7 + seed) * 0.6 + sin(time * 2.9 + seed * 2.3) * 0.4;

// ---- on foot ----
export function onFoot(t, a, p, c) {
  const s = a.style; stand(t, c.time, s); const k = smooth(0.08, 0.5, a.speed); if (k > 0) walk(t, a.speed, a.cycle, k, s);
  // Sideways and backwards the feet follow the way the body goes, not the way it looks.
  if (a.aside && k > 0) for (let q = 0; q < 2; q++) { const l = leg(q, 0); const z = t[l + LZ]; const m = q ? -1 : 1; t[l + LX] = lerp(t[l + LX], m * max(0.05, m * (t[l + LX] + sin(a.aside) * z)), k); t[l + LZ] = lerp(z, z * cos(a.aside), k); }
  // Lean into a turn and into speeding up.
  const lean = clamp(a.ahead * 0.022, -0.13, 0.16); t[HP] += lean * 0.7; t[SP] += lean * 0.5; t[HZ] -= lean * 0.25; const roll = clamp(a.turn * a.speed * 0.02, -0.2, 0.2); t[HR] -= roll; t[HX] += roll * 0.55; t[NR] -= roll * 0.4; t[NW] += clamp(a.turn * 0.09, -0.35, 0.35);
  if (a.squash > 0.002) { const q = a.squash; t[HY] -= q; t[HP] += q * 1.6; t[SP] += q; t[HZ] -= q * 0.35; for (let i = 0; i < 2; i++) { t[arm(i, FLEX)] -= q; t[arm(i, WIDE)] += q * 1.3; t[arm(i, BEND)] += q * 2; } }
  if (s.bag) straps(t, a, c);
  if (c.umbrella) umbrella(t, a, c); else if (c.item === 'pijl' && !p.swim) launcher(t, a, p, c); else if (c.item === 'brolly' && p.actKind !== 'swing') rolled(t, a); else if (!c.talk) habit(t, a, k);
  if (c.talk) talk(t, a, c);
  if (p.act > 0 && p.actKind) fight(t, a, p, c);
  if (p.held > 0 && p.act <= 0) { t[HP] -= 0.08; for (let i = 0; i < 2; i++) { t[arm(i, WIDE)] += 0.1; t[arm(i, BEND)] += 0.5; } }
}
// A shoulder bag hangs between the arm and the body: the elbow lies over it and the hand holds on to its handles. Hands also like the straps of a backpack.
function straps(t, a, c) {
  if (a.style.bag === 1) { hand(t, LEFT, 1, ...worn(t, 0.29 * a.build, 1.065, 0.135, 0.3), [-0.75, -0.15, -0.5], [0, 1, -0.1], 0.75, 0.4, [0.5, -0.5, -1]); return; }
  for (let i = 0; i < (c.umbrella || c.item ? 1 : 2); i++) { const at = worn(t, (i ? -0.19 : 0.19) * a.build, 1.2, 0.168 * a.build, 1); hand(t, i, 1, i ? -at[0] : at[0], at[1], at[2], [-0.8, 0.5, -0.3], [0.4, 0.85, 0.1], 0.8, 0.5, [0.6, -1, -0.2]); }
}
// Where a place on the clothes is now; k: how much of the bend of the back it goes along with.
function worn(t, x, y, z, k) {
  const pitch = t[HP] + k * t[SP]; const yaw = t[HW] + k * (t[SW] + t[CW]); const roll = t[HR] + k * t[SR]; const h = y - 0.95 - k * 0.05;
  return [x + t[HX] + yaw * z - roll * h, y + t[HY] + roll * x - pitch * z, z + t[HZ] + pitch * h - yaw * x];
}
// Held in front of the shoulder, so that the shaft goes up beside the face and not across it.
function umbrella(t, a, c) {
  const w = a.cycle * TAU; const y = 1.23 + t[HY] * 0.7 + 0.004 * sin(c.time * 1.6); hand(t, RIGHT, 1, 0.22 - t[HX], y, 0.195 + t[HZ] * 0.5, [-0.42, 0.18, 0.9], [-0.1, 1, -0.1], 0.94, 0.8, LOW);
  t[arm(RIGHT, SHRUG)] = 0.05; a.shaft[0] = 0.05 + 0.02 * sin(w); a.shaft[1] = 1; a.shaft[2] = 0.06 + min(0.32, a.speed * 0.05) + 0.02 * sin(c.time * 1.1 + a.seed);
}
function rolled(t, a) { const r = arm(RIGHT, 0); t[r + CURL] = 0.95; t[r + PINCH] = 0.8; t[r + BEND] += 0.1; t[r + WIDE] += 0.05; a.shaft[0] = -0.1; a.shaft[1] = -0.78; a.shaft[2] = 0.55 + t[r + FLEX] * 0.9; }
// A drainpipe on the shoulder, or carried by its handle like a suitcase.
function launcher(t, a, p, c) {
  if (!p.aiming && !(p.act > 0 && p.actKind === 'shoot')) {
    // At ease: it lies on the shoulder, held by its grip with one hand.
    const x = -0.19 + t[HX]; const y = 1.5 + t[HY]; const z = 0.03 + t[HZ] + t[SP] * 0.4 + t[HP] * 0.5; a.rest = [x, y, z]; a.shaft[0] = -0.06; a.shaft[1] = 0.34; a.shaft[2] = 0.94; hand(t, RIGHT, 1, 0.2 - t[HX], y - 0.125, z + 0.105, [-0.1, 0.72, 0.66], [0, -0.66, 0.75], 0.95, 0.75, [0.5, -1, 0.1]); return;
  }
  const up = Math.asin(clamp(p.aim?.y ?? 0, -0.85, 0.85)); const kick = p.act > 0 && p.actKind === 'shoot' ? Math.exp(-(a.long - p.act) * 9) : 0; const u = [0, sin(up + kick * 0.16), cos(up + kick * 0.16)];
  t[HP] += 0.05 - up * 0.12 - kick * 0.12; t[SP] += 0.04 - up * 0.25; t[CP] += 0.05 - up * 0.3; t[HY] -= 0.03; t[CW] -= 0.16; t[SW] -= 0.12; t[HW] -= 0.12; t[NP] = 0.03 - up * 0.8; t[NW] = 0; t[NR] = -0.1;
  if (a.speed < 0.3) { foot(t, LEFT, 0.12, 0.085, 0.2, 0, 0.08); foot(t, RIGHT, 0.12, 0.085, -0.2, 0, 0.5); t[HY] -= 0.03; }
  // Middle of the pipe, on the shoulder.
  const x = -0.185; const y = 1.505 + t[HY] - up * 0.02; const z = 0.02 - kick * 0.09 + t[HZ]; const at = (d, low) => [x, y + u[1] * d - u[2] * low, z + u[2] * d + u[1] * low]; a.rest = [x, y, z]; a.shaft[0] = 0; a.shaft[1] = u[1]; a.shaft[2] = u[2];
  const g = at(0.13, 0.115); hand(t, RIGHT, 1, -g[0] + 0.012, g[1] - 0.065, g[2] - 0.045, [-0.12, 0.75, 0.62], [0, -0.62, 0.78], 0.95, 0.75, LOW); const f = at(0.4, 0.06); hand(t, LEFT, 1, f[0] + 0.055, f[1] - 0.05, f[2] - 0.05, [-0.6, 0.45, 0.7], [0.3, -0.7, 0.62], 0.62, 0.3, LOW);
}
// Small habits keep a crowd from marching in step: hands in pockets, a telephone, folded arms.
function habit(t, a, k) {
  const h = a.style.habit; const still = 1 - k; if (a.speed > 2.2) return; const calm = 1 - smooth(1.6, 2.2, a.speed);
  if (h === 1 || h === 2) for (let i = 0; i < 2; i++) { if (h === 2 && i) continue; const m = i ? -1 : 1; const x = m * t[HX] * 0.8; const out = [1, -0.25, -0.75]; // wrists at the pockets, hands inside the coat; those of a short jacket sit higher and run to the front
    if (a.style.short) hand(t, i, calm, 0.165 * a.build + x, 1.045 + t[HY], 0.066 * a.build + t[HZ], [-0.82, -0.5, -0.2], [-0.4, 0.85, 0.3], 0.75, 0.4, out); else hand(t, i, calm, 0.148 * a.build + x, 0.985 + t[HY], 0.064 * a.build + t[HZ], [-0.3, -0.87, -0.4], [0.45, -0.05, 0.9], 0.75, 0.4, out); }
  else if (h === 3) { hand(t, RIGHT, calm, 0.1, 1.16 + t[HY] * 0.6, 0.25, [-0.5, 0.62, 0.6], [0.8, 0.44, 0.33], 0.62, 0.75, LOW); t[NP] = lerp(t[NP], 0.42, calm); t[NW] = lerp(t[NW], -0.12, calm); a.shaft[0] = 0.15; a.shaft[1] = 0.8; a.shaft[2] = 0.6; } else if (h === 4 && still > 0) {
    hand(t, LEFT, still, -0.1, 1.16 + t[HY], 0.17, [-0.93, 0.18, -0.1], [0.2, 1, 0.1], 0.35, 0.1, [0.9, -0.9, 0.35]); hand(t, RIGHT, still, -0.09, 1.21 + t[HY], 0.195, [-0.95, 0.05, -0.12], [0, 1, 0.15], 0.4, 0.1, [0.9, -0.9, 0.35]);
  } else if (h === 5 && still > 0) { // one hand folded over the other, low in front
    hand(t, LEFT, still, 0.07, 0.945 + t[HY], 0.18, [-0.74, -0.66, 0.08], [-0.6, 0.7, 0.2], 0.3, 0.25, [1, -0.35, -0.5]); hand(t, RIGHT, still, 0.055, 0.96 + t[HY], 0.222, [-0.78, -0.62, -0.02], [-0.6, 0.7, 0.2], 0.16, 0.3, [1, -0.35, -0.5]);
  }
}
function talk(t, a, c) {
  const n = c.time; const s = a.seed * 9; const a1 = wave(n, s); const a2 = wave(n * 1.13, s + 4); const loud = smooth(-0.5, 0.4, sin(n * 0.9 + s) + 0.4);
  t[NP] += 0.05 * a1 * loud; t[NW] += 0.09 * a2; t[NR] += 0.05 * wave(n * 0.7, s + 8); t[CW] += 0.05 * a2; t[CP] += 0.02 * a1;
  if (!c.umbrella && !c.item) raise(t, a, RIGHT, loud, 0.2 + 0.05 * a2, 1.03 + 0.09 * a1 * loud, 0.27 + 0.05 * a2, 0.3 + 0.25 * a1, 0.25 + 0.15 * a2);
  if (a.style.lively > 0.4) raise(t, a, LEFT, smooth(-0.3, 0.7, sin(n * 0.9 + s - 0.5) + 0.3), 0.21 - 0.04 * a1, 1.0 + 0.07 * a2 * loud, 0.25 + 0.05 * a1, 0.25 + 0.2 * a2, 0.25);
}
// Lifts a hand from beside the coat to a place in front of it. It goes forwards before it goes inwards, and so stays out of the cloth.
function raise(t, a, side, u, x, y, z, tip, curl) {
  hand(t, side, 1, lerp(max(0.24, a.room * 1.06 + 0.035), x, u * u), lerp(0.875 + t[HY], y, u), lerp(0.05 + t[HZ], z, u * (2 - u)), [-0.35 * u, lerp(-1, tip, u), lerp(0.2, 0.86, u)], [-0.2 * u, lerp(0.2, 0.75, u), lerp(1, -0.3, u)], lerp(0.3, curl, u), 0.15);
}
const phaseOf = (u, ...k) => { let i = 0; while (i < k.length - 4 && u > k[i + 2]) i += 2; const f = clamp((u - k[i]) / (k[i + 2] - k[i]), 0, 1); return k[i + 1] + (k[i + 3] - k[i + 1]) * f * f * (3 - 2 * f); };
function fight(t, a, p, c) {
  const u = clamp(1 - p.act / a.long, 0, 1);
  if (p.actKind === 'punch') {
    const out = phaseOf(u, 0, 0, 0.1, -0.25, 0.42, 1, 0.55, 0.95, 1, 0); t[HW] += 0.25 * out; t[SW] += 0.22 * out; t[CW] += 0.4 * out; t[HP] += 0.1 * out; t[HZ] += 0.05 * out; t[HY] -= 0.035;
    if (a.speed < 1) { foot(t, LEFT, 0.11, 0.085, 0.16, 0, 0.1); foot(t, RIGHT, 0.12, 0.085 + 0.03 * max(0, out), -0.2, 0.35 * max(0, out), 0.4, 0.35 * max(0, out)); }
    hand(t, RIGHT, 1, lerp(0.17, 0.0, max(0, out)), lerp(1.28, 1.37, max(0, out)), 0.17 + 0.47 * out, [-0.1, 0.05, 1], [-0.8, 0.6, 0], 1, 0.9, [1, -0.5, -0.4]); hand(t, LEFT, 1, 0.13, 1.33, 0.2, [-0.4, 0.75, 0.5], [-0.75, 0.2, -0.6], 1, 0.9, LOW);
  } else if (p.actKind === 'swing') {
    const d = phaseOf(u, 0, 0, 0.3, -0.35, 0.62, 1, 1, 0.85); const f = max(0, d); t[CW] += -0.3 + 0.75 * f; t[SW] += -0.15 + 0.35 * f; t[SP] += 0.22 * f; t[HP] += 0.1 * f; t[HY] -= 0.04 * f;
    if (a.speed < 1) { foot(t, LEFT, 0.12, 0.085, 0.18, 0, 0.1); foot(t, RIGHT, 0.12, 0.085, -0.18, 0.3 * f, 0.45, 0.3 * f); }
    hand(t, RIGHT, 1, lerp(0.27, 0.02, f), lerp(1.66, 1.02, f), lerp(-0.06, 0.5, f), [lerp(0.2, -0.3, f), lerp(0.55, -0.45, f), lerp(-0.5, 0.8, f)], [lerp(-0.1, -0.2, f), lerp(0.75, 0.5, f), lerp(0.55, 0.6, f)], 1, 0.9, [1, 0.15, -0.1]);
    a.shaft[0] = lerp(-0.05, 0.25, f); a.shaft[1] = lerp(0.85, -0.12, f); a.shaft[2] = lerp(-0.5, 1, f);
  } else if (p.actKind === 'throw') {
    const f = phaseOf(u, 0, 0, 0.22, -0.2, 0.55, 1, 1, 1.25); const g = clamp(f, 0, 1); t[CW] += -0.35 + 0.7 * g; t[SW] += -0.2 + 0.4 * g; t[SP] += -0.08 + 0.25 * g;
    if (a.speed < 1) { foot(t, LEFT, 0.12, 0.085, 0.2, 0, 0.05); foot(t, RIGHT, 0.12, 0.085, -0.2, 0.4 * g, 0.45, 0.4 * g); }
    hand(t, RIGHT, 1, lerp(0.33, 0.06, g), f > 1 ? 1.62 - (f - 1) * 2.4 : 1.5 + 0.22 * sin(g * PI * 0.7), lerp(-0.2, 0.46, g), [0, lerp(0.9, 0.1, g), lerp(-0.3, 1, g)], [-0.7, 0.2, 0.3], lerp(0.8, 0.15, g), 0.4, [1, 0.2, -0.3]);
  } else if (p.actKind === 'shoot' && c.item !== 'pijl') {
    const kick = Math.exp(-u * 7); a.shaft[0] = 0; a.shaft[1] = 0.03 + 0.2 * kick; a.shaft[2] = 1; t[SP] += 0.05; t[HY] -= 0.03; if (a.speed < 1) { foot(t, LEFT, 0.14, 0.085, 0.12, 0, 0.1); foot(t, RIGHT, 0.14, 0.085, -0.12, 0, 0.35); }
    hand(t, RIGHT, 1, 0.03, 1.36 + 0.03 * kick, 0.43 - 0.05 * kick, [-0.1, 0.1, 1], [0, 1, 0], 0.85, 0.5, LOW); hand(t, LEFT, 1, 0.01, 1.32 + 0.03 * kick, 0.41 - 0.05 * kick, [-0.55, 0.1, 0.83], [0.1, 0.95, 0], 0.7, 0.4, LOW);
  }
}

// ---- off the ground, on the ground, in the water ----
export function inAir(t, a, p, c) {
  stand(t, c.time, a.style); const f = smooth(3, -5, p.vy ?? 0); const run = smooth(1.5, 5, a.speed);
  trunk(t, 0, -0.02, 0, lerp(0.2, 0.05, f) + 0.1 * run, 0, 0, lerp(0.12, 0.02, f), 0.05); look(t, lerp(-0.05, 0.3, f));
  foot(t, LEFT, 0.11, lerp(0.42, 0.24, f), lerp(0.28, 0.2, f) + 0.12 * run, lerp(0.1, -0.05, f), 0.12, 0, 0.1); foot(t, RIGHT, 0.12, lerp(0.22, 0.14, f), lerp(-0.22, -0.04, f) - 0.25 * run * (1 - f), lerp(0.95, 0.35, f), 0.16, 0.2, 0.1);
  if (c.umbrella) { umbrella(t, a, c); hand(t, RIGHT, 1, 0.21, 1.5, 0.2, [-0.35, 0.5, 0.75], [-0.1, 0.9, -0.3], 0.95, 0.8, LOW); a.shaft[2] = 0.05; } else for (let i = 0; i < 2; i++) { const at = arm(i, 0); const m = i ? -1 : 1; t[at + FLEX] = lerp(0.5, 0.15, f) + m * 0.35 * (1 - f); t[at + WIDE] = lerp(0.5, 1.05, f) + 0.06 * sin(c.time * 13 + i); t[at + BEND] = lerp(1.0, 0.55, f); t[at + CURL] = 0.15; }
  if (c.umbrella) { const at = arm(LEFT, 0); t[at + WIDE] = 0.9; t[at + BEND] = 0.5; }
}
// Lying down: on the back or on the front. up: how far they have got up again, 0 to 1.
export function onGround(t, a, p, c, up) {
  stand(t, c.time, a.style); const s = a.seed; const back = a.fallBack; const breath = sin(c.time * 2.2 + s * 9) * 0.012;
  if (p.airborne) {
    // Tumbling: everything flies.
    const w = c.time * 9 + s * 7; const k = min(1, a.since / 0.32); trunk(t, 0, lerp(0, -0.35, k), 0, lerp(0, back ? -1.25 : 1.2, k), 0, 0.15 * sin(w * 0.7), back ? 0.25 : -0.1, back ? 0.25 : -0.15); look(t, t[HP] + (back ? 0.5 : -0.5), 0.2 * sin(w));
    for (let i = 0; i < 2; i++) { const at = arm(i, 0); t[at + FLEX] = 1.2 + 0.7 * sin(w + i * 2.4); t[at + WIDE] = 0.9 + 0.3 * cos(w * 0.9 + i); t[at + BEND] = 0.6 + 0.3 * sin(w * 1.1 + i); t[at + CURL] = 0.1; const z = back ? 0.62 : -0.62; foot(t, i, 0.15, 0.45 + 0.1 * sin(w + i * 3), (z + 0.12 * sin(w * 0.9 + i * 2)) * k, back ? -1.0 * k : 1.3 * k, 0.2); }
    return;
  }
  const flat = 1 - smooth(0.02, 0.45, up); const rise = smooth(0.45, 1, up);
  if (back) {
    trunk(t, 0, lerp(lerp(-0.83, -0.8, 1 - flat), -0.45, rise), lerp(0, -0.12, 1 - flat), lerp(lerp(-1.5, -0.35, 1 - flat), 0.75, rise), 0.1 * sin(s * 5) * flat, 0.05 * flat, lerp(0.02 - breath, 0.5, 1 - flat), lerp(0.03 + breath, 0.25, 1 - flat)); look(t, lerp(lerp(-1.35, 0.1, 1 - flat), 0.3, rise), flat * (0.35 * sin(s * 13) + 0.12 * sin(c.time * 1.3)));
    const one = s > 0.5 ? 1 : 0; foot(t, one, 0.17, 0.1, lerp(0.8, lerp(0.45, 0.1, rise), 1 - flat), -1.25 * flat, 0.55); foot(t, 1 - one, 0.2, 0.09, lerp(0.42, lerp(0.38, -0.12, rise), 1 - flat), -0.1 * flat + 0.5 * rise, 0.35, 0.5 * rise, 0.5 * flat);
    if (flat > 0) { hand(t, one, flat, 0.52, 0.06, -0.42, [0.5, 0, -0.85], [-0.5, -0.1, -0.3], 0.35, 0.2, [0.6, 0.2, 0.4]); hand(t, 1 - one, flat, 0.42, 0.07, 0.02, [0.45, -0.05, 0.9], [0.8, 0, -0.3], 0.35, 0.2, [1, 0.3, 0]); }
    if (up > 0.02) for (let i = 0; i < 2; i++) hand(t, i, 1 - flat, lerp(0.34, 0.2, rise), lerp(0.13, 0.5, rise), lerp(-0.32, 0.25, rise), [0.3, -0.5, lerp(-0.7, 0.7, rise)], [0.8, 0, 0.4], 0.15, 0.1);
  } else {
    trunk(t, 0, lerp(lerp(-0.81, -0.5, 1 - flat), -0.42, rise), lerp(0, -0.25, 1 - flat) + 0.2 * rise, lerp(lerp(1.5, 1.2, 1 - flat), 0.7, rise), 0, 0.06 * flat, lerp(0.0 - breath, 0.1, 1 - flat), lerp(-0.05 + breath, 0.05, 1 - flat)); look(t, lerp(1.3, 0.3, 1 - flat), 0.9 * flat * (s > 0.5 ? 1 : -1));
    foot(t, LEFT, 0.12, 0.11, lerp(-0.84, lerp(-0.5, 0.05, rise), 1 - flat), lerp(1.45, 0.5, rise), 0.2, lerp(0.1, 0.5, rise)); foot(t, RIGHT, 0.18, 0.11, lerp(-0.72, lerp(-0.45, -0.2, rise), 1 - flat), lerp(1.45, 0.7, rise), 0.3, lerp(0.1, 0.7, rise), 0.35 * flat);
    for (let i = 0; i < 2; i++) hand(t, i, 1, lerp(i ? 0.4 : 0.3, 0.22, 1 - flat), lerp(0.05, lerp(0.09, 0.55, rise), 1 - flat), lerp(i ? 0.72 : 0.25, lerp(0.42, 0.3, rise), 1 - flat), [i ? -0.2 : 0.3, 0, 1], [-1, 0, 0], 0.15, 0.1, [1, 0.5, 0]);
  }
}
const WATER = 1.05; // the surface, above the feet
export function inWater(t, a, p, c) {
  stand(t, c.time, a.style); const go = smooth(0.4, 1.6, a.speed); a.stroke = (a.stroke ?? 0) + c.dt * lerp(0.55, 0.85, go); const u = a.stroke % 1; const bob = 0.03 * sin(u * TAU) + 0.015 * sin(c.time * 1.7);
  const lie = lerp(0.25, 1.12, go); const hip = WATER - 0.12 - 0.5 * cos(lie) - 0.95; trunk(t, 0.02 * sin(c.time), hip + bob, lerp(0, -0.35, go), lie, 0, 0.03 * sin(c.time * 1.3), 0.05, -0.05 - 0.1 * go); look(t, lerp(0.02, -0.08, go) + 0.06 * sin(u * TAU));
  // Breast stroke: reach, sweep, tuck. Standing still, the hands scull.
  const reach = phaseOf(u, 0, 1, 0.25, 1, 0.62, 0, 0.75, 0.05, 1, 1); const wide = phaseOf(u, 0, 0, 0.25, 0.1, 0.5, 1, 0.75, 0.1, 1, 0);
  for (let i = 0; i < 2; i++) {
    hand(t, i, 1, lerp(0.38 + 0.08 * sin(c.time * 3.3), 0.08 + 0.42 * wide, go), lerp(WATER - 0.16, WATER - 0.1 - 0.12 * wide, go) + bob, lerp(0.28 + 0.1 * cos(c.time * 3.3), -0.02 + 0.62 * reach + 0.12, go), [lerp(0.4, 0.55 * wide, go), 0, 1], [-1, 0, 0.3], 0.08, 0.05, [1, 0.1, -0.3]);
    const kick = phaseOf(u, 0, 0, 0.45, 0, 0.7, 1, 0.88, 0.2, 1, 0); const y = t[HY] + 0.95; const tread = c.time * 3.1 + i * PI;
    foot(t, i, lerp(0.16 + 0.05 * sin(tread), 0.1 + 0.26 * kick, go), lerp(y - 0.72 + 0.08 * cos(tread), y - 0.36 + 0.12 * kick, go), lerp(0.12 * sin(tread), -1.05 + 0.36 * kick, go), lerp(0.6, 1.5 - 0.5 * kick, go), 0.3 + 0.5 * kick * go, 0, 0.5 * kick * go);
  }
}

// ---- on and in vehicles: everything measured in the frame of the vehicle, k makes up for the size of the person ----
export function onBike(t, a, v, k, c) {
  stand(t, c.time, a.style); const b = BIKES[v.type]; const go = smooth(0.25, 1.4, v.speed); const spin = v.wheelSpin; const effort = smooth(1, 7, v.speed); const turn = spin * 0.315;
  const short = max(0, k - 1.02); const y = b.saddle[1] * k + 0.09 - 0.95 - short * 0.6; const z = b.saddle[2] * k - 0.02 + short * 0.4; const sway = 0.02 * sin(turn) * go;
  // The shoulders turn with the handlebar. Short riders bend further and sit on the tip of the saddle. Slowing down to nothing, one foot goes to the ground and the hips leave the saddle.
  const steer = clamp(v.steerAngle ?? 0, -0.6, 0.6); const bow = Math.abs(steer) * 0.35 + max(0, k - 1) * 0.8 + (b.grip[2] - b.saddle[2] - 0.44) * 1.3;
  trunk(t, lerp(0.07, sway, go), lerp(0.9 - 0.95 - 0.02, y, go), lerp(z + 0.2, z, go), lerp(0.06, 0.16 + 0.12 * effort, go) + a.style.stoop * 0.6 + bow, -0.04 * sin(turn) * go - steer * 0.25, 0.03 * sin(turn) * go - (1 - go) * 0.05, 0.1 + 0.06 * effort, 0.06, 0.04 * sin(turn) * go - steer * 0.9, 0); look(t, 0.06, clamp(steer * -0.5, -0.4, 0.4) + t[NW] * 0.3);
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1; const g = grip(v.type, v.steerAngle ?? 0, side); hand(t, i, 1, side * g[0] * k + 0.01, g[1] * k + 0.032, g[2] * k - 0.082, [-0.12, -0.25, 1], [-1, 0.1, 0.1], 0.78, 0.55, [1, -0.75, -0.3]); t[arm(i, HOLD)] = 0.9;
    const q = pedal(v.type, spin, side); const w = turn + (i ? PI : 0); const pitch = 0.18 - 0.22 * cos(w) + 0.12 * sin(w); const px = q[0] * k; const py = q[1] * k + 0.02 + 0.125 * sin(pitch) + 0.085 * cos(pitch); const pz = q[2] * k - 0.11 * cos(pitch) + 0.085 * sin(pitch) - 0.01;
    foot(t, i, side * px, py, pz, pitch, 0.05); if (go < 1 && i === LEFT) { const l = leg(0, 0); mix(t, l + LX, 0.27, 1 - go); mix(t, l + LY, 0.085, 1 - go); mix(t, l + LZ, -0.02, 1 - go); mix(t, l + LP, 0, 1 - go); mix(t, l + LW, 0.2, 1 - go); }
  }
  if (c.umbrella) { hand(t, RIGHT, 1, 0.22, 1.52, z + 0.3, [-0.42, 0.18, 0.9], [-0.1, 1, -0.1], 0.94, 0.8, LOW); a.shaft[0] = 0.05; a.shaft[1] = 1; a.shaft[2] = 0.3; }
}
// Hips, waist and chest of somebody at the wheel: n is 0 leaning back and 1 sitting up on the edge of the seat. How far the shoulders are then from hands at ten to two.
const sit = (n, lean) => [-lean * lerp(0.92, 0.35, n), lerp(0.06, 0.16, n), lerp(0.08, 0.2, n)]; const SLIDE = 0.09;
function toWheel(s, k, n) {
  const [h, w, b] = sit(n, s.recline); const z = s.z * k + SLIDE * n + 0.11 * sin(h) + 0.16 * sin(h + w) + 0.19 * sin(h + w + b); const y = s.y * k + 0.11 * cos(h) + 0.16 * cos(h + w) + 0.19 * cos(h + w + b);
  return Math.hypot((s.wheel[2] + 0.5 * s.rim * sin(s.tilt)) * k - 0.08 - z, (s.wheel[1] + 0.5 * s.rim * cos(s.tilt)) * k - 0.035 - y);
}
export function inCar(t, a, v, k, c) {
  stand(t, c.time, a.style); const s = SEATS[v.type]; const steer = clamp((v.steerAngle ?? 0) * 2.4, -1.5, 1.5); const jolt = 0.006 * sin(c.time * 7.3 + a.seed * 9) * min(1, (v.speed ?? 0) / 8);
  const side = clamp((v.steerAngle ?? 0) * (v.speed ?? 0) * 0.012, -0.12, 0.12); // thrown to the outside of the bend
  // People come forward until they hold the wheel with bent arms: short ones further than tall ones.
  if (a.seated !== v.type) { a.seated = v.type; const back = toWheel(s, k, 0); a.near = clamp((back - 0.475) / (back - toWheel(s, k, 1)), 0, 1); }
  const hips = [s.x * k, s.y * k, s.z * k]; const [pelvis, waist, chest] = sit(a.near, s.recline); trunk(t, hips[0], hips[1] - 0.95 + jolt, hips[2] + 0.01 + SLIDE * a.near, pelvis, 0, side * 0.5, waist, chest, -steer * 0.05, side); look(t, 0.02, clamp(-steer * 0.35, -0.45, 0.45) + t[NW] * 0.35, side * -0.6);
  const [wx, wy, wz] = s.wheel; const cu = cos(s.tilt); const su = sin(s.tilt);
  for (let i = 0; i < 2; i++) {
    // Hands at ten to two, going round with the wheel as far as arms allow.
    const o = (i ? 1.05 : -1.05) + steer * 0.75; const x = wx - s.rim * sin(o); const y = wy + s.rim * cos(o) * cu; const z = wz + s.rim * cos(o) * su; const m = i ? -1 : 1;
    hand(t, i, 1, m * x * k + 0.02, y * k - 0.035, z * k - 0.085, [-0.25 * sin(o) - 0.25, 0.35, 0.9], [-0.45, 0.85, 0.25], 0.8, 0.55, [0.9, -0.9, -0.1]);
    const deep = lerp(0.2, 0.44, smooth(0.6, 1.3, s.y)); const far = lerp(0.76, 0.52, smooth(0.6, 1.3, s.y)); const gas = i ? clamp(v.throttle ?? 0, 0, 1) * 0.1 : 0;
    foot(t, i, m * hips[0] + 0.1 + (i ? -0.02 : 0.05), hips[1] - deep, hips[2] + far, -0.55 + gas, 0.12, 0, 0.12);
  }
}
// Reaching for the door handle, ducking in. u: 0 to 1.
export function boarding(t, a, p, c, u) {
  stand(t, c.time, a.style); const e = p.entering; const inside = e.side > 0 ? 1 : 0; const d = smooth(0.35, 1, u); const m = inside ? -1 : 1; const v = e.v; const low = v.spec.h < 1.7 ? 0.26 : -0.12;
  trunk(t, 0, -low * d, 0.03 * d, 0.35 * d, -m * 0.5 * d, m * 0.1 * d, 0.25 * d, 0.1 * d); look(t, 0.2 * d, -m * 0.6 * (1 - d * 0.5));
  hand(t, inside, 1 - d * 0.4, 0.42, 0.98 + d * 0.25, 0.12 + 0.1 * d, [0.8, -0.1, 0.5], [0, 0.9, 0.2], 0.7, 0.4); foot(t, inside, 0.12 + 0.3 * d, 0.085 + 0.24 * sin(d * PI * 0.8), 0.05 * d, 0, 0.1);
}
