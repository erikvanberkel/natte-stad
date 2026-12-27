// What people do, as postures: walking under an umbrella, falling, swimming, fighting, talking, cycling, driving.
// Places are in metres from the feet, for somebody of 1.75 m: x to the left, y up, z ahead.
import { clamp, lerp } from '../core/util.js';
import { angle, BOARDING } from '../sim/doors.js';
import { smooth } from './bones.js';
import { ankle, arm, BEND, CP, CR, CURL, CW, DX, FLEX, HOLD, HP, HR, HW, HX, HY, HZ, IK, LB, leg, LK, LP, LS, LW, LX, LY, LZ, NP, NR, NW, PINCH, SHRUG, SP, SR, stand, SW, TX, walk, WIDE } from './pose.js';
import { BIKES, GEAR, grip, pedal, SEATS } from './seats.js';

const { sin, cos, max, min, PI } = Math; const LEFT = 0; const RIGHT = 1; const TAU = PI * 2;
const mix = (t, i, v, k) => { t[i] += (v - t[i]) * k; };
// Sends a hand to a place. Sideways counts outwards, so one set of numbers serves both hands.
// dir: along the fingers, thumb: towards the index finger. pole: where the elbow points. k: how much of it counts, against how the arm was hanging or where it was sent before.
function hand(t, side, k, x, y, z, dir, thumb, curl = 0.3, pinch = 0.2, pole = POLE) {
  const m = side ? -1 : 1; const at = arm(side, 0); const f = t[at + IK] ? k : 1; const h = t[at + HOLD] ? k : 1; mix(t, at + TX, m * x, f); mix(t, at + TX + 1, y, f); mix(t, at + TX + 2, z, f); for (let i = 0; i < 3; i++) mix(t, at + TX + 3 + i, i ? pole[i] : m * pole[i], f);
  t[at + IK] = max(t[at + IK], k); mix(t, at + CURL, curl, k); mix(t, at + PINCH, pinch, k); if (!dir) return;
  for (let i = 0; i < 3; i++) { mix(t, at + DX + i, i ? dir[i] : m * dir[i], h); mix(t, at + DX + 3 + i, i ? thumb[i] : m * thumb[i], h); } t[at + HOLD] = max(t[at + HOLD], k);
}
// Closes a hand round a bar, r thick, that goes through a place. bar: how it runs, towards the index finger; dir: about where the fingers would point if they were not bent.
const D = [0, 0, 0];
function grasp(t, side, k, x, y, z, bar, dir, r, pole = POLE, curl = 0.92, pinch = 0.8) {
  const l = 1 / Math.hypot(bar[0], bar[1], bar[2]); const ax = bar[0] * l; const ay = bar[1] * l; const az = bar[2] * l; const q = dir[0] * ax + dir[1] * ay + dir[2] * az; let dx = dir[0] - q * ax; let dy = dir[1] - q * ay; let dz = dir[2] - q * az; const n = 1 / Math.hypot(dx, dy, dz); dx *= n; dy *= n; dz *= n;
  const off = 0.0125 + r; D[0] = dx; D[1] = dy; D[2] = dz; hand(t, side, k, x - dx * 0.08 + (ay * dz - az * dy) * off, y - dy * 0.08 + (az * dx - ax * dz) * off, z - dz * 0.08 + (ax * dy - ay * dx) * off, D, bar, curl, pinch, pole);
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
  if (c.umbrella) umbrella(t, a, c); else if (c.item === 'pijl') launcher(t, a, p, c); else if (c.item === 'brolly' && p.actKind !== 'swing') rolled(t, a); else if (c.item === 'mic') microphone(t, a, c); else if (c.clap) applaud(t, a, c); else if (!c.talk) habit(t, a, k);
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
// At the chest, and up in front of the mouth to speak into it.
function microphone(t, a, c) {
  const up = c.talk ? 1 : 0; const sway = 0.004 * sin(c.time * 1.7 + a.seed); hand(t, RIGHT, 1, lerp(0.13, 0.035, up) - t[HX], lerp(1.14, 1.452, up) + t[HY] * 0.7 + sway, lerp(0.27, 0.262, up) + t[HZ] * 0.5, [-0.6, 0.2, 0.75], [0, 0.9, -0.35], 0.95, 0.85, LOW);
  a.shaft[0] = lerp(0.12, 0.2, up); a.shaft[1] = 1; a.shaft[2] = lerp(0.35, -0.75, up);
}
// Everybody claps at a pace of their own, and lets the right hand do most of the work.
function applaud(t, a, c) {
  const beat = (c.time * (2.9 + 1.3 * a.seed) + a.seed * 7) % 1; const open = sin(Math.PI * beat) ** 0.8; const y = 1.17 + 0.09 * ((a.seed * 5) % 1) + t[HY] * 0.7; const z = 0.27 + t[HZ] * 0.5;
  hand(t, LEFT, 1, 0.045 + 0.035 * open - t[HX], y - 0.01 * open, z, [-0.25, 0.62, 0.74], [-0.1, 0.77, -0.63], 0.16, 0.1, LOW); hand(t, RIGHT, 1, 0.045 + 0.11 * open + t[HX], y + 0.03 * open, z, [-0.25, 0.62, 0.74], [-0.1, 0.77, -0.63], 0.2, 0.1, LOW); t[NP] += 0.03 * sin(c.time * 2.1 + a.seed * 9);
}
// A drainpipe on the shoulder: at ease with one hand on its grip, or aimed with the other one under it.
function launcher(t, a, p, c) {
  const shot = p.act > 0 && p.actKind === 'shoot'; const aims = p.aiming || shot; const kick = shot ? Math.exp(-(a.long - p.act) * 9) : 0; const up = aims ? Math.asin(clamp(p.aim?.y ?? 0, -0.85, 0.85)) : 0; const e = aims ? up + kick * 0.16 : 0.24; const su = sin(e); const cu = cos(e);
  if (aims) {
    t[HP] += 0.05 - up * 0.12 - kick * 0.12; t[SP] += 0.04 - up * 0.25; t[CP] += 0.05 - up * 0.3; t[HY] -= 0.03; t[CW] -= 0.16; t[SW] -= 0.12; t[HW] -= 0.12; look(t, 0.03 - up * 0.8, 0, -0.1);
    if (a.speed < 0.3) { foot(t, LEFT, 0.12, 0.085, 0.2, 0, 0.08); foot(t, RIGHT, 0.12, 0.085, -0.2, 0, 0.5); t[HY] -= 0.03; }
  }
  // Its middle lies on the shoulder.
  const x = aims ? 0.187 : 0.2 - t[HX]; const y = (aims ? 1.512 - up * 0.02 : 1.53) + t[HY]; const z = (aims ? 0.02 - kick * 0.09 : 0.03 + t[SP] * 0.4 + t[HP] * 0.5) + t[HZ]; a.rest = REST_AT; REST_AT[0] = -x; REST_AT[1] = y; REST_AT[2] = z; a.shaft[0] = 0; a.shaft[1] = su; a.shaft[2] = cu;
  BAR[0] = 0; BAR[1] = 0.035 * su + 0.128 * cu; BAR[2] = 0.035 * cu - 0.128 * su; AHEAD[0] = -0.2; AHEAD[1] = su; AHEAD[2] = cu; grasp(t, RIGHT, 1, x, y + 0.117 * su - 0.118 * cu, z + 0.117 * cu + 0.118 * su, BAR, AHEAD, 0.018, LOW);
  if (aims) { AHEAD[0] = 0; grasp(t, LEFT, 1, -x, y + 0.38 * su, z + 0.38 * cu, AHEAD, UNDER, 0.057, LOW, 0.32, 0.25); }
}
const REST_AT = [0, 0, 0]; const BAR = [0, 0, 0]; const AHEAD = [0, 0, 0]; const UNDER = [-1, -0.35, 0];
// Small habits keep a crowd from marching in step: hands in pockets, a telephone, folded arms.
function habit(t, a, k) {
  const h = a.style.habit; const still = 1 - k; if (a.speed > 2.2) return; const calm = 1 - smooth(1.6, 2.2, a.speed);
  if (h === 1 || h === 2) for (let i = 0; i < 2; i++) { if (h === 2 && i) continue; const m = i ? -1 : 1; const x = m * t[HX] * 0.8; const out = [0.6, -0.3, -1]; // wrists at the pockets, hands inside the coat; those of a short jacket sit higher and run to the front
    if (a.style.short) hand(t, i, calm, 0.165 * a.build + x, 1.045 + t[HY], 0.066 * a.build + t[HZ], [-0.82, -0.5, -0.2], [-0.4, 0.85, 0.3], 0.75, 0.4, out); else hand(t, i, calm, 0.15 * a.build + x, 0.965 + t[HY], 0.06 * a.build + t[HZ], [-0.3, -0.87, -0.4], [0.45, -0.05, 0.9], 0.75, 0.4, out); }
  else if (h === 3) { hand(t, RIGHT, calm, 0.1, 1.16 + t[HY] * 0.6, 0.25, [-0.5, 0.62, 0.6], [0.8, 0.44, 0.33], 0.62, 0.75, LOW); t[NP] = lerp(t[NP], 0.42, calm); t[NW] = lerp(t[NW], -0.12, calm); a.shaft[0] = 0.15; a.shaft[1] = 0.8; a.shaft[2] = 0.6; } else if (h === 4 && still > 0) {
    hand(t, LEFT, still, -0.1, 1.16 + t[HY], 0.17, [-0.93, 0.18, -0.1], [0.2, 1, 0.1], 0.35, 0.1, [0.9, -0.9, 0.35]); hand(t, RIGHT, still, -0.09, 1.21 + t[HY], 0.195, [-0.95, 0.05, -0.12], [0, 1, 0.15], 0.4, 0.1, [0.9, -0.9, 0.35]);
  } else if (h === 5 && still > 0) { // one hand folded over the other, low in front
    hand(t, LEFT, still, 0.07, 0.945 + t[HY], 0.18, [-0.74, -0.66, 0.08], [-0.6, 0.7, 0.2], 0.3, 0.25, [1, -0.35, -0.5]); hand(t, RIGHT, still, 0.055, 0.96 + t[HY], 0.222, [-0.78, -0.62, -0.02], [-0.6, 0.7, 0.2], 0.16, 0.3, [1, -0.35, -0.5]);
  } else if (h === 6) { // the same behind the back, also on a stroll
    const z = -0.2 * a.build + t[HZ]; hand(t, LEFT, calm, 0.05, 0.93 + t[HY], z, [-0.85, -0.5, -0.1], [-0.4, 0.75, -0.3], 0.4, 0.3, [1, -0.2, -0.7]); hand(t, RIGHT, calm, 0.06, 0.95 + t[HY], z - 0.035, [-0.85, -0.5, 0.05], [-0.45, 0.8, -0.2], 0.5, 0.3, [1, -0.2, -0.7]);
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
  const u = clamp(1 - p.act / a.long, 0, 1); const still = a.speed < 1 && a.kind !== 'air'; // then the feet take a stand
  if (p.actKind === 'punch') {
    const out = phaseOf(u, 0, 0, 0.1, -0.25, 0.42, 1, 0.55, 0.95, 1, 0); t[HW] += 0.25 * out; t[SW] += 0.22 * out; t[CW] += 0.4 * out; t[HP] += 0.1 * out; t[HZ] += 0.05 * out; t[HY] -= 0.035;
    if (still) { foot(t, LEFT, 0.11, 0.085, 0.16, 0, 0.1); foot(t, RIGHT, 0.12, 0.085 + 0.03 * max(0, out), -0.2, 0.35 * max(0, out), 0.4, 0.35 * max(0, out)); }
    hand(t, RIGHT, 1, lerp(0.17, 0.0, max(0, out)), lerp(1.28, 1.37, max(0, out)), 0.17 + 0.47 * out, [-0.1, 0.05, 1], [-0.8, 0.6, 0], 1, 0.9, [1, -0.5, -0.4]); hand(t, LEFT, 1, 0.13, 1.33, 0.2, [-0.4, 0.75, 0.5], [-0.75, 0.2, -0.6], 1, 0.9, LOW);
  } else if (p.actKind === 'swing') {
    const d = phaseOf(u, 0, 0, 0.3, -0.35, 0.62, 1, 1, 0.85); const f = max(0, d); t[CW] += -0.3 + 0.75 * f; t[SW] += -0.15 + 0.35 * f; t[SP] += 0.22 * f; t[HP] += 0.1 * f; t[HY] -= 0.04 * f;
    if (still) { foot(t, LEFT, 0.12, 0.085, 0.18, 0, 0.1); foot(t, RIGHT, 0.12, 0.085, -0.18, 0.3 * f, 0.45, 0.3 * f); }
    hand(t, RIGHT, 1, lerp(0.27, 0.02, f), lerp(1.66, 1.02, f), lerp(-0.06, 0.5, f), [lerp(0.2, -0.3, f), lerp(0.55, -0.45, f), lerp(-0.5, 0.8, f)], [lerp(-0.1, -0.2, f), lerp(0.75, 0.5, f), lerp(0.55, 0.6, f)], 1, 0.9, [1, 0.15, -0.1]);
    a.shaft[0] = lerp(-0.05, 0.25, f); a.shaft[1] = lerp(0.85, -0.12, f); a.shaft[2] = lerp(-0.5, 1, f);
  } else if (p.actKind === 'throw') {
    const f = phaseOf(u, 0, 0, 0.22, -0.2, 0.55, 1, 1, 1.25); const g = clamp(f, 0, 1); t[CW] += -0.35 + 0.7 * g; t[SW] += -0.2 + 0.4 * g; t[SP] += -0.08 + 0.25 * g;
    if (still) { foot(t, LEFT, 0.12, 0.085, 0.2, 0, 0.05); foot(t, RIGHT, 0.12, 0.085, -0.2, 0.4 * g, 0.45, 0.4 * g); }
    hand(t, RIGHT, 1, lerp(0.33, 0.06, g), f > 1 ? 1.62 - (f - 1) * 2.4 : 1.5 + 0.22 * sin(g * PI * 0.7), lerp(-0.2, 0.46, g), [0, lerp(0.9, 0.1, g), lerp(-0.3, 1, g)], [-0.7, 0.2, 0.3], lerp(0.8, 0.15, g), 0.4, [1, 0.2, -0.3]);
  } else if (p.actKind === 'shoot' && c.item !== 'pijl') {
    const kick = Math.exp(-u * 7); a.shaft[0] = 0; a.shaft[1] = 0.03 + 0.2 * kick; a.shaft[2] = 1; t[SP] += 0.05; t[HY] -= 0.03; if (still) { foot(t, LEFT, 0.14, 0.085, 0.12, 0, 0.1); foot(t, RIGHT, 0.14, 0.085, -0.12, 0, 0.35); }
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
  if (p.act > 0 && p.actKind === 'shoot' && c.item === 'pijl') launcher(t, a, p, c); else if (p.act > 0 && p.actKind) fight(t, a, p, c);
}
// Whoever lies there or gets up keeps their feet above the ground, also on the way from one posture to the next.
export function grounded(t) { for (let i = 0; i < 2; i++) { const l = leg(i, 0); t[l + LY] = max(t[l + LY], ankle(t[l + LP], t[l + LB])); } }
// Lying down: on the back or on the front. up: how far they have got up again, 0 to 1. Feet are lifted off the ground as far as their angle asks, see grounded().
export function onGround(t, a, p, c, up) {
  stand(t, c.time, a.style); const s = a.seed; const back = a.fallBack; const breath = sin(c.time * 2.2 + s * 9) * 0.012; a.shaft[0] = -0.3; a.shaft[1] = 0.04; a.shaft[2] = 1; // what is in the hand lies on the street and does not stand in it
  if (p.airborne) {
    // Flung over: the feet go from under the body, which turns level and comes down that way, arms and legs flying; hands reach out ahead to break a fall forwards.
    const w = a.since * 8 + s * 7; const k = smooth(0, 0.34, a.since); const drop = lerp(0, -0.72, k); trunk(t, 0, drop, 0, (back ? -1.35 : 1.35) * k, 0, 0.1 * sin(w), back ? 0.2 : -0.1, back ? 0.2 : -0.15); look(t, t[HP] + (back ? 0.55 : -0.5) * k, 0.2 * sin(w));
    for (let i = 0; i < 2; i++) {
      const at = arm(i, 0); t[at + FLEX] = lerp(0.3, back ? 0.9 : 2.5, k) + 0.4 * sin(w + i * 2.4); t[at + WIDE] = 0.8 + 0.25 * cos(w * 0.9 + i); t[at + BEND] = 0.5 + 0.25 * sin(w * 1.1 + i); t[at + CURL] = 0.12;
      foot(t, i, 0.15, lerp(0.12, 0.42 + 0.14 * sin(w * 0.8 + i * 2.6), k), (back ? 0.72 : -0.72) * k + 0.1 * sin(w * 0.9 + i * 2), (back ? -1.1 : 1.35) * k, 0.2);
    }
    return;
  }
  const flat = 1 - smooth(0.02, 0.45, up); const rise = smooth(0.45, 1, up);
  if (back) {
    trunk(t, 0, lerp(lerp(-0.83, -0.8, 1 - flat), -0.45, rise), lerp(0, -0.12, 1 - flat), lerp(lerp(-1.5, -0.35, 1 - flat), 0.75, rise), 0.1 * sin(s * 5) * flat, 0.05 * flat, lerp(0.02 - breath, 0.5, 1 - flat), lerp(0.03 + breath, 0.25, 1 - flat)); look(t, lerp(lerp(-1.9, 0.1, 1 - flat), 0.3, rise), flat * (0.35 * sin(s * 13) + 0.12 * sin(c.time * 1.3)));
    const one = s > 0.5 ? 1 : 0; foot(t, one, 0.17, 0, lerp(0.8, lerp(0.45, 0.1, rise), 1 - flat), -1.25 * flat, 0.55); foot(t, 1 - one, 0.2, 0, lerp(0.42, lerp(0.38, -0.12, rise), 1 - flat), -0.1 * flat + 0.5 * rise, 0.35, 0.5 * rise, 0.5 * flat);
    if (flat > 0) { hand(t, one, 1, 0.52, 0.06, -0.42, [0.5, 0, -0.85], [-0.5, -0.1, -0.3], 0.35, 0.2, [0.6, 0.2, 0.4]); hand(t, 1 - one, 1, 0.42, 0.07, 0.02, [0.45, -0.05, 0.9], [0.8, 0, -0.3], 0.35, 0.2, [1, 0.3, 0]); }
    if (up > 0.02) for (let i = 0; i < 2; i++) hand(t, i, 1 - flat, lerp(0.34, 0.2, rise), lerp(0.13, 0.5, rise), lerp(-0.32, 0.25, rise), [0.3, -0.5, lerp(-0.7, 0.7, rise)], [0.8, 0, 0.4], 0.15, 0.1);
  } else {
    // The legs lie stretched out with the insteps on the ground. Getting up, the hips go first and the feet follow, so that there is room for the knees.
    const push = smooth(0.02, 0.28, up); const draw = smooth(0.14, 0.45, up);
    trunk(t, 0, lerp(lerp(-0.81, -0.46, push), -0.42, rise), lerp(0, -0.25, push) + 0.2 * rise, lerp(lerp(1.5, 1.2, push), 0.7, rise), 0, 0.06 * flat, lerp(0.0 - breath, 0.1, 1 - flat), lerp(-0.05 + breath, 0.05, 1 - flat)); look(t, lerp(1.75, 0.3, 1 - flat), 0.9 * flat * (s > 0.5 ? 1 : -1));
    foot(t, LEFT, 0.12, 0, lerp(-0.95, lerp(-0.5, 0.05, rise), draw), lerp(2.6, 0.5, rise), 0.2, 0.5 * rise); foot(t, RIGHT, 0.2, 0, lerp(-0.93, lerp(-0.45, -0.2, rise), draw), lerp(2.5, 0.7, rise), 0.35, 0.7 * rise);
    for (let i = 0; i < 2; i++) hand(t, i, 1, lerp(i ? 0.4 : 0.3, 0.22, 1 - flat), lerp(0.05, lerp(0.09, 0.55, rise), 1 - flat), lerp(i ? 0.72 : 0.25, lerp(0.42, 0.3, rise), 1 - flat), [i ? -0.2 : 0.3, 0, 1], [-1, 0, 0], 0.15, 0.1, [1, 0.5, 0]);
  }
}
export const SURFACE = 1.05; // of the water, above the feet, in metres
// Keeping afloat with head and shoulders out of the water; to get anywhere, a crawl with the face up, as people swim who have their clothes on.
export function inWater(t, a, p, c) {
  const WATER = SURFACE / a.root.s;
  stand(t, c.time, a.style); const go = smooth(0.4, 1.5, a.speed); a.stroke += c.dt * lerp(0.5, 0.78, go); const u = a.stroke * TAU; const bob = (0.025 * sin(u) + 0.012 * sin(c.time * 1.7)) * (1 - go) + 0.015 * sin(u * 2) * go;
  const lie = lerp(0.2, 1.28, go); trunk(t, 0.02 * sin(c.time) * (1 - go), lerp(WATER - 0.48, WATER - 0.13, go) - 0.95 + bob, lerp(0, -0.35, go), lie, 0.05 * sin(u) * go, 0.03 * sin(c.time * 1.3), 0.04, -0.04 - 0.14 * go); t[SW] = t[CW] = -0.24 * sin(u + 0.3) * go; look(t, lerp(0.02, -0.1, go), 0.12 * sin(u) * go, 0.1 * sin(u) * go);
  for (let i = 0; i < 2; i++) {
    const m = i ? -1 : 1; const w = u + i * PI; const up = sin(w); const out = max(0, up); const ahead = -cos(w); // forwards over the water, back through it
    const k = 1 - go; const scull = c.time * 3.1 + i * 0.4; const deep = max(0, -up);
    hand(t, i, 1, lerp(0.19 + 0.13 * out + 0.03 * deep, 0.46 + 0.07 * sin(scull), k), WATER + lerp(up > 0 ? 0.2 * out - 0.03 : -0.4 * deep - 0.03, -0.05 + 0.03 * cos(scull), k), lerp(0.2 + 0.44 * ahead, 0.2 + 0.1 * cos(scull), k), [lerp(-0.1, 0.55, k), lerp(up > 0 ? -0.45 * out - 0.1 : -0.9 * deep, 0, k), lerp(up > 0 ? 0.9 : ahead * 0.8 + 0.25, 1, k)], [lerp(-0.5, -1, k), lerp(-0.3, 0, k), 0.3], 0.08, 0.05, [1, lerp(1.4 * out - 0.2, -0.7, k), -0.3]);
    const tread = c.time * 3.6 + i * PI; const kick = sin(u * 3 + i * PI); foot(t, i, lerp(0.1, 0.17 + 0.05 * sin(tread), k), lerp(WATER - 0.24 + 0.1 * kick, WATER - 1.12 + 0.09 * cos(tread), k), lerp(-1.2 + 0.03 * kick, 0.16 * sin(tread), k), lerp(1.5, 0.6, k), 0.25, 0, 0.1 * go + 0.4 * k);
  }
}

// ---- on and in vehicles: everything measured in the frame of the vehicle, k makes up for the size of the person ----
const OVER = [-0.8, 0.1, 0.6]; const OUTWARDS = [0.6, -0.3, 0.8]; const RIDING = [1, -0.75, -0.3]; // the grips point back at the rider: hands lie across them, fingers over the outside
export function onBike(t, a, v, k, c) {
  stand(t, c.time, a.style); const b = BIKES[v.type]; const go = smooth(0.25, 1.4, v.speed); const spin = v.wheelSpin; const effort = smooth(1, 7, v.speed); const turn = spin * GEAR;
  const short = max(0, k - 1.02); const y = b.saddle[1] * k + 0.09 - 0.95 - short * 0.6; const z = b.saddle[2] * k - 0.02 + short * 0.4; const sway = 0.02 * sin(turn) * go;
  // The shoulders turn with the handlebar. Short riders bend further and sit on the tip of the saddle. Slowing down to nothing, one foot goes to the ground and the hips leave the saddle.
  const steer = clamp(v.steerAngle ?? 0, -0.6, 0.6); const bow = Math.abs(steer) * 0.35 + max(0, k - 1) * 0.8 + (b.grip[2] - b.saddle[2] - 0.44) * 1.3;
  trunk(t, lerp(0.07, sway, go), lerp(0.9 - 0.95 - 0.02, y, go), lerp(z + 0.2, z, go), lerp(0.06, 0.16 + 0.12 * effort, go) + a.style.stoop * 0.6 + bow, -0.04 * sin(turn) * go - steer * 0.25, 0.03 * sin(turn) * go - (1 - go) * 0.05, 0.1 + 0.06 * effort, 0.06, 0.04 * sin(turn) * go - steer * 0.9, 0); look(t, 0.06, clamp(steer * -0.5, -0.4, 0.4) + t[NW] * 0.3);
  for (let i = 0; i < 2; i++) {
    const side = i ? -1 : 1; const g = grip(v.type, v.steerAngle ?? 0, side); grasp(t, i, 1, side * g[0] * k, g[1] * k, g[2] * k, OVER, OUTWARDS, 0.017 * k, RIDING, 0.78, 0.6);
    const q = pedal(v.type, spin, side); const w = turn + (i ? PI : 0); const pitch = 0.18 - 0.22 * cos(w) + 0.12 * sin(w); const px = q[0] * k; const py = q[1] * k + 0.02 + 0.125 * sin(pitch) + 0.085 * cos(pitch); const pz = q[2] * k - 0.11 * cos(pitch) + 0.085 * sin(pitch) - 0.01;
    foot(t, i, side * px, py, pz, pitch, 0.05); if (go < 1 && i === LEFT) { const l = leg(0, 0); mix(t, l + LX, 0.27, 1 - go); mix(t, l + LY, 0.085, 1 - go); mix(t, l + LZ, -0.02, 1 - go); mix(t, l + LP, 0, 1 - go); mix(t, l + LW, 0.2, 1 - go); }
  }
}
// Hips, waist and chest of somebody at the wheel: n is 0 leaning back and 1 sitting up on the edge of the seat. How far the shoulders are then from hands at ten to two.
const sit = (n, lean) => [-lean * lerp(0.92, 0.35, n), lerp(0.06, 0.16, n), lerp(0.08, 0.2, n)]; const SLIDE = 0.05;
function toWheel(s, k, n) {
  const [h, w, b] = sit(n, s.recline); const z = s.z * k + SLIDE * n + 0.11 * sin(h) + 0.16 * sin(h + w) + 0.19 * sin(h + w + b); const y = s.y * k + 0.11 * cos(h) + 0.16 * cos(h + w) + 0.19 * cos(h + w + b);
  return Math.hypot((s.wheel[2] + 0.5 * s.rim * sin(s.tilt)) * k - 0.08 - z, (s.wheel[1] + 0.5 * s.rim * cos(s.tilt)) * k - 0.035 - y);
}
const LAP = [-0.45, -0.25, 0.85]; const INWARDS = [-0.8, 0.35, -0.3]; const RIM = [0, 0, 0]; const AWAY = [0, 0, 0]; const DRIVING = [0.9, -0.9, -0.1];
export function inCar(t, a, v, k, c) {
  stand(t, c.time, a.style); const s = SEATS[v.type]; const steer = clamp((v.steerAngle ?? 0) * 2.4, -1.5, 1.5); const jolt = 0.006 * sin(c.time * 7.3 + a.seed * 9) * min(1, (v.speed ?? 0) / 8);
  const side = clamp((v.steerAngle ?? 0) * (v.speed ?? 0) * 0.012, -0.12, 0.12); // thrown to the outside of the bend
  // People come forward until they hold the wheel with bent arms: short ones further than tall ones.
  if (a.seated !== v.type) { a.seated = v.type; const back = toWheel(s, k, 0); a.near = clamp((back - 0.495) / (back - toWheel(s, k, 1)), 0, 1); }
  if (c.beside) { // the seat next to the driver: leaning back, hands in the lap
    const x = -s.x * k; const y = s.y * k; const z = s.z * k; const [h, w, b] = sit(0, s.recline); trunk(t, x, y - 0.95 + jolt, z + 0.01, h, 0, side * 0.5, w, b, 0, side); look(t, 0.02, clamp(-steer * 0.2, -0.3, 0.3) + t[NW] * 0.35, side * -0.6);
    for (let i = 0; i < 2; i++) { const m = i ? -1 : 1; hand(t, i, 1, m * x + 0.05, y + 0.12, z + 0.25, LAP, INWARDS, 0.35, 0.25); foot(t, i, m * x + 0.1, y - lerp(0.2, 0.44, smooth(0.6, 1.3, s.y)), z + lerp(0.76, 0.52, smooth(0.6, 1.3, s.y)), -0.55, 0.12, 0, 0.12); }
    return;
  }
  const hips = [s.x * k, s.y * k, s.z * k]; const [pelvis, waist, chest] = sit(a.near, s.recline); trunk(t, hips[0], hips[1] - 0.95 + jolt, hips[2] + 0.01 + SLIDE * a.near, pelvis, 0, side * 0.5, waist + 0.05 * Math.abs(steer), chest + 0.06 * Math.abs(steer), -steer * 0.2, side); look(t, 0.02, clamp(-steer * 0.2, -0.3, 0.3) + t[NW] * 0.35, side * -0.6);
  const [wx, wy, wz] = s.wheel; const cu = cos(s.tilt); const su = sin(s.tilt);
  for (let i = 0; i < 2; i++) {
    // Hands at ten to two, going round with the wheel as far as arms allow. The palm lies on the side of the driver, the fingers go round the far side.
    const m = i ? -1 : 1; const o = steer * 0.75 - m * 1.05; const so = m * sin(o); const co = cos(o); RIM[0] = -co; RIM[1] = -so * cu; RIM[2] = -so * su; AWAY[0] = -0.45 * so; AWAY[1] = 0.45 * co * cu - 0.9 * su; AWAY[2] = 0.45 * co * su + 0.9 * cu;
    grasp(t, i, 1, (m * wx - s.rim * so) * k, (wy + s.rim * co * cu) * k, (wz + s.rim * co * su) * k, RIM, AWAY, 0.014 * k, DRIVING);
    const deep = lerp(0.2, 0.44, smooth(0.6, 1.3, s.y)); const far = lerp(0.76, 0.52, smooth(0.6, 1.3, s.y)); const gas = i ? clamp(v.throttle ?? 0, 0, 1) * 0.1 : 0;
    foot(t, i, m * hips[0] + 0.1 + (i ? -0.02 : 0.05), hips[1] - deep, hips[2] + far, -0.55 + gas, 0.12, 0, 0.12);
  }
}
// A place on a vehicle, as somebody beside it has it: x to their left, y above their feet, z ahead; and with far = 0 a direction. k: metres to the measures of their body.
const PLACE = [0, 0, 0]; const EDGE = [0, 0, 0]; const REACH = [0, 0, 0];
function beside(o, p, v, x, y, z, k, far = 1) { const s = sin(p.yaw); const c = cos(p.yaw); const wx = v.cos * x + v.sin * z + (v.x - p.x) * far; const wz = v.cos * z - v.sin * x + (v.z - p.z) * far; o[0] = (wx * c - wz * s) * k; o[1] = (y + (v.y - p.y) * far) * k; o[2] = (wx * s + wz * c) * k; return o; }
// Takes hold of a front door l metres behind its hinge. m: 1 for the left hand, -1 for the right one.
function holdOf(t, i, w, p, v, side, l, y, k, r) {
  if (w <= 0.001) return; const m = i ? -1 : 1; const a = angle(side > 0 ? v.openL : v.openR); const s = sin(a); const c = cos(a); const q = beside(PLACE, p, v, side * (v.hx + l * s), y, v.spec.door[0] - l * c, k); const bar = beside(EDGE, p, v, -side * s, 0, c, 1, 0); const dir = beside(REACH, p, v, -side * c, -0.45, -s, 1, 0);
  bar[0] *= m; dir[0] *= m; grasp(t, i, w, m * q[0], q[1], q[2], bar, dir, r, LOW, 0.8, 0.6);
}
// Bends somebody so that their head stays below `high` (above their feet). w: how much of that.
const FOLD = [[HP, 0.45], [SP, 0.32], [CP, 0.23]]; const TALL = 0.9; // from the hips up, with some air
export function duck(t, high, w) { const room = (high - 0.95 - t[HY]) / TALL; if (room >= 1) return; const lean = Math.acos(max(0.25, room)); const more = (lean - t[HP] - t[SP] - t[CP]) * w; if (more > 0) for (const [i, part] of FOLD) t[i] += more * part; if (more > 0) t[NP] += more * 0.45; }
// Under the feet of whoever drives this.
const floorOf = (s) => s.y - lerp(0.2, 0.44, smooth(0.6, 1.3, s.y)) - 0.03;
// Getting into a car: a hand on the handle that goes along with the door, the other one on its edge; then one foot in, head down, and towards the seat. Whoever is still running up reaches out once the door is near. The rest is up to the actor, once she drives.
function intoCar(t, a, p, v, side, time) {
  const k = 1 / a.root.s; const s = SEATS[v.type]; const inner = side > 0 ? RIGHT : LEFT; const outer = 1 - inner; const m = inner ? -1 : 1; const reach = smooth(0, BOARDING.reach, time) * smooth(1.1, 0.6, Math.abs((p.x - v.x) * v.sin + (p.z - v.z) * v.cos - v.spec.door[1])); const go = smooth(BOARDING.step - 0.05, BOARDING.car, time); const [front, back] = v.spec.door; const high = s.handle[1];
  const turn = (1 - go) * reach; const low = clamp(1 - high, 0, 0.35); trunk(t, m * 0.08 * turn, -(0.02 + 0.2 * low) * turn, 0.05 * turn, (0.1 + 0.7 * low) * turn, m * 0.3 * turn, -m * (0.1 + 0.4 * low) * turn, (0.12 + 0.4 * low) * turn, 0.1 * turn, m * 0.2 * turn); look(t, 0.3 * reach, m * 0.7 * turn);
  if (go > 0) { const [x, y, z] = beside(PLACE, p, v, side * s.x, s.y, s.z, k); t[HX] += (x * 0.6 - t[HX]) * go; t[HY] += (lerp(0, y + 0.07 - 0.95, 0.85) - t[HY]) * smooth(0, 0.62, go); t[HZ] += (z * (s.step ? 0.2 : 0.6) + (s.step ? 0.2 : 0) - t[HZ]) * go; t[HR] += m * 0.35 * sin(PI * go); duck(t, (v.y + v.spec.h - 0.12 - p.y) * k, smooth(0, 0.3, go)); } // the hips first, the head after them
  holdOf(t, inner, reach * (1 - smooth(0.26, 0.38, time)), p, v, side, front - s.handle[0], high, k, 0.02); holdOf(t, outer, smooth(0.3, 0.46, time), p, v, side, (front - back) * 0.8, high + 0.12, k, 0.03);
  // Up a step first, where there is one; then the other foot over the sill.
  const down = s.step ? smooth(BOARDING.out - 0.05, BOARDING.step + 0.15, time) : 0; if (down > 0) { const [x, y, z] = beside(PLACE, p, v, side * (v.hx - 0.02), s.step[1], s.step[0] - 0.08, k); const l = leg(outer, 0); mix(t, l + LX, x, down); mix(t, l + LY, y + 0.11 + 0.1 * sin(PI * down), down); mix(t, l + LZ, z, down); }
  if (go > 0) { const [x, y, z] = beside(PLACE, p, v, side * (s.x + 0.06), floorOf(s), s.z + 0.42, k); const l = leg(inner, 0); const f = smooth(0, 0.8, go); mix(t, l + LX, x, f); mix(t, l + LY, y + 0.085, f); t[l + LY] += 0.2 * sin(PI * f); mix(t, l + LZ, z, f); }
}
// Reaching for the door handle, ducking in; or taking hold of handlebar and saddle, and lifting a leg. u: 0 to 1.
export function boarding(t, a, p, c, u) {
  stand(t, c.time, a.style); const e = p.entering; const inside = e.side > 0 ? 1 : 0; const m = inside ? -1 : 1; const v = e.v; if (!v.spec.bike) { intoCar(t, a, p, v, e.side, e.t); return; }
  const b = BIKES[v.type]; const far = v.hx + 0.2; const up = smooth(0.2, 1, u); trunk(t, m * 0.1 * up, -0.05, 0.02, 0.22, m * 0.25, -m * 0.12 * up, 0.16, 0.08); look(t, 0.3, m * 0.4);
  hand(t, 1 - inside, 1, b.grip[0] - far, b.grip[1] + 0.04, b.grip[2] - 0.05, [m * 0.5, -0.4, 0.75], [-0.6, 0.2, 0.7], 0.8, 0.6, RIDING); hand(t, inside, 1, far - 0.05, b.saddle[1] + 0.05, b.saddle[2] + 0.02, [0.9, -0.3, 0.2], [-0.2, 0.1, 1], 0.45, 0.3, RIDING);
  foot(t, 1 - inside, 0.02, 0.085, 0, 0, 0.1); foot(t, inside, 0.16 + 0.12 * up, 0.085 + 0.3 * up, -0.12 - 0.3 * up, 0.7 * up, 0.1, 0, 0.2);
}
