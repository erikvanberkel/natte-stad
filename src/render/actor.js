// One person on the screen: which posture they are in, how the last one runs over into it, what swings behind them,
// and the row of numbers from which the graphics card draws them.
import { clamp, wrapAngle } from '../core/util.js';
import { ARMS, BONES, BRAID, FOOT, HAND, HEAD, LEGS, NECK, PROP, REST, SHIN, SKIRT, smooth, THIGH } from './bones.js';
import { HAND_AXES } from './cut.js';
import { boarding, inAir, inCar, inWater, onBike, onFoot, onGround } from './moves.js';
import { joints, middle, mul, NW, SIZE, solve, strideOf, turned } from './pose.js';
import { ROW, WIDTH } from './skin.js';
import { Skirt } from './swing.js';

const V = [0, 0, 0]; const Q = new Float64Array(8); const LAST = { punch: 0.36, swing: 0.5, throw: 0.5, shoot: 0.7 };
// Where a hand holds things, in the standing body: in the palm, below the knuckles.
const H = HAND * 3; const PALM = [0, 1, 2].map((i) => REST[H + i] + HAND_AXES.down[i] * 0.078 + HAND_AXES.across[i] * 0.004 - HAND_AXES.back[i] * 0.03);
// Seconds that one posture takes to run over into the next.
const FADE = { punch: 0.07, swing: 0.08, throw: 0.08, shoot: 0.08, air: 0.14, down: 0.16, swim: 0.3, board: 0.2 };

export class Actor {
  // style: how somebody carries themselves. build: how wide the body is for its height. room: see solve().
  constructor(style, { build = 1, skirt = false, room = 0 } = {}) {
    this.style = style; this.seed = style.seed; this.build = build; this.room = room;
    this.want = new Float64Array(SIZE); this.from = new Float64Array(SIZE); this.now = new Float64Array(SIZE); this.q = new Float64Array(BONES * 4); this.p = new Float64Array(BONES * 3); for (let i = 0; i < BONES; i++) this.q[i * 4 + 3] = 1;
    this.root = { x: 0, y: 0, z: 0, q: new Float64Array([0, 0, 0, 1]), s: 1 }; this.shaft = [0, 1, 0]; this.up = [0, 1, 0]; this.rest = null; this.prop = new Float64Array([0, 0, 0, 1]);
    this.skirt = skirt ? new Skirt() : null; this.braid = null; this.key = null; this.mix = 1; this.fade = 0.25; this.since = 0;
    this.cycle = style.seed; this.speed = 0; this.ahead = 0; this.turn = 0; this.aside = 0; this.squash = 0; this.fall = 0; this.stroke = 0; this.heading = 0; this.fallBack = true; this.last = -9; this.glance = 0; this.eyes = 0; this.seat = 0;
  }
  jump(p) { this.x = p.x; this.y = this.ground = p.y; this.z = p.z; this.vx = this.vz = this.vy = 0; this.yaw = p.yaw; this.phase = p.phase; this.speed = p.gait ?? 0; this.ahead = this.turn = 0; this.mix = 1; this.key = null; this.skirt?.reset(); this.braid?.reset(); }
  // c: { time, umbrella, item, talk, vehicle, frame, glance }, glance being how far to the left something is that catches the eye.
  update(p, c) {
    // Tall people are drawn a little smaller in a low car, or they would go through its roof.
    const dt = c.dt = clamp(c.time - this.last, 0, 0.1); const s = p.look.scale ?? 1; const low = c.vehicle && !c.vehicle.spec.bike; this.root.s = Math.min(s * this.style.tall, low ? 1.02 + (c.vehicle.spec.h - 1.2) * 0.4 : 9); const far = !(Math.abs(p.x - this.x) + Math.abs(p.z - this.z) < 3); if (c.time - this.last > 0.6 || far) this.jump(p); this.last = c.time; this.since += dt;
    const e = Math.max(dt, 1 / 240); const vx = (p.x - this.x) / e; const vy = (p.y - this.y) / e; const vz = (p.z - this.z) / e; const damp = 1 - Math.exp(-14 * dt);
    const turn = wrapAngle(p.yaw - this.yaw) / e; this.turn += (clamp(turn, -7, 7) - this.turn) * (1 - Math.exp(-9 * dt)); this.x = p.x; this.y = p.y; this.z = p.z; this.yaw = p.yaw;
    const sn = Math.sin(p.yaw); const cs = Math.cos(p.yaw); const lx = vx * cs - vz * sn; const lz = vx * sn + vz * cs; const ox = this.vx * cs - this.vz * sn; const oz = this.vx * sn + this.vz * cs;
    if (dt > 0) { this.vx += (vx - this.vx) * damp; this.vz += (vz - this.vz) * damp; this.vy += (vy - this.vy) * damp; } const ax = clamp((lx - ox) * 9, -30, 30); const az = clamp((lz - oz) * 9, -30, 30);
    const gait = p.gait ?? 0; this.speed += (gait - this.speed) * (1 - Math.exp(-11 * dt)); this.ahead += (clamp((gait - this.speed) * 9, -9, 9) - this.ahead) * (1 - Math.exp(-8 * dt));
    if (!p.airborne) this.ground = p.y; this.steps(p, gait, dt); const key = this.state(p, c); if (key !== this.key) this.change(key, p, c);
    this.rest = null; const t = this.want; const v = c.vehicle; const k = v ? 1 / this.root.s : 1; const kind = this.kind; const up = p.down < 20 ? smooth(0.95, 0.05, p.down) : 0; // how far somebody who fell has got up again
    if (kind === 'ride') onBike(t, this, v, k, c); else if (kind === 'drive') inCar(t, this, v, k, c); else if (kind === 'swim') inWater(t, this, p, c); else if (kind === 'down') onGround(t, this, p, c, up); else if (kind === 'air') inAir(t, this, p, c); else if (kind === 'board') boarding(t, this, p, c, clamp(p.entering.t / (p.entering.v.spec.bike ? 0.25 : 0.5), 0, 1)); else onFoot(t, this, p, c);
    // The eyes go first, the head follows part of the way.
    this.glance += ((c.glance ?? 0) - this.glance) * (1 - Math.exp(-5 * dt)); if (kind === 'foot') { t[NW] += this.glance * 0.7; this.eyes = clamp((c.glance ?? 0) - this.glance * 0.7, -0.6, 0.6) * 1.3; } else this.eyes = 0;
    this.mix = Math.min(1, this.mix + dt / this.fade); const m = this.mix; const w = m * m * (3 - 2 * m); const o = this.now; for (let i = 0; i < SIZE; i++) o[i] = this.from[i] + (t[i] - this.from[i]) * w;
    solve(o, this.q, this.p, kind === 'foot' || kind === 'air' || kind === 'board' ? this.room : 0); this.place(p, c, dt); this.squash *= Math.exp(-7 * dt);
    this.hold(c, w); const seat = kind === 'drive' ? 1 : kind === 'ride' ? 0.55 : kind === 'down' && this.skirt ? (this.fallBack ? 1 : this.skirt.folded(this.q)) * (1 - smooth(0.45, 0.95, up)) : 0; this.seat = v ? seat : this.seat + (seat - this.seat) * (1 - Math.exp(-9 * dt)); // how far a coat lies round the thighs instead of hanging
    if (this.skirt) { if (kind !== 'drive') this.skirt.update(this.q, this.p, dt, kind === 'down' ? 0 : lx, kind === 'down' ? 0 : lz, ax, az, kind === 'ride' ? 0 : this.vy, c.time, kind === 'swim' ? 0.4 : 1); if (this.seat > 0.01) this.skirt.sit(this.q, this.p, this.seat, kind === 'ride' ? 0.04 : 0); }
    this.braid?.update(this.q, this.p, dt, this.root); joints(this.q, this.p);
  }
  // Feet go round at the pace of the ground: a cycle is two steps, and its length follows from the speed.
  steps(p, gait, dt) {
    let d = p.phase - this.phase; this.phase = p.phase; if (d < 0 || d > 3) d = 0; const run = gait > 3 ? 1.9 : 2.5; let way = 1; const was = this.aside;
    if (gait > 0.3 && p.vx !== undefined) { let a = wrapAngle(Math.atan2(p.vx, p.vz) - p.yaw); if (Math.abs(a) > 1.9) { a = wrapAngle(a + Math.PI); way = -1; } if (Math.abs(a) < 0.5) a = 0; this.aside = was + wrapAngle(a - was) * (1 - Math.exp(-10 * dt)); }
    this.cycle = (this.cycle + (way * d) / run / strideOf(Math.max(0.35, this.speed)) + 1) % 1;
  }
  state(p, c) {
    if (c.vehicle) { this.kind = c.vehicle.spec.bike ? 'ride' : 'drive'; return this.kind + (c.umbrella ? 1 : 0); }
    if (p.swim) return (this.kind = 'swim'); if (p.entering) return (this.kind = 'board');
    if (p.down > 0) return (this.kind = 'down');
    // Small steps down a kerb are not a jump.
    this.fall = p.airborne ? this.fall + c.dt : 0; if (p.airborne && (p.vy > 1.5 || this.fall > 0.16)) return (this.kind = 'air');
    this.kind = 'foot'; if (p.act > 0 && p.actKind) return p.actKind; return `${c.umbrella ? 'u' : c.item ?? ''}${p.aiming && c.item === 'pijl' ? 'a' : ''}${c.talk ? 't' : ''}`;
  }
  change(key, p, c) {
    const first = this.key === null; const was = this.was; this.was = this.kind; this.key = key; this.since = 0; this.from.set(this.now); this.mix = first || (was !== this.kind && (this.kind === 'ride' || this.kind === 'drive')) ? 1 : 0; this.fade = FADE[key] ?? FADE[this.kind] ?? (was === 'down' ? 0.4 : was === 'air' ? 0.12 : 0.24);
    if (was === 'air' && this.kind === 'foot') this.squash = clamp(-this.vy * 0.028, 0.03, 0.2); if (this.kind === 'down') { this.fallBack = Math.cos(wrapAngle((p.fallYaw ?? p.yaw) - p.yaw)) < 0.25; }
    if (was === 'drive' || was === 'ride') { this.mix = 1; this.squash = 0.14; }
    this.long = p.actKind === 'shoot' && p.act < 0.31 ? 0.3 : LAST[p.actKind];
  }
  place(p, c, dt) {
    const r = this.root; if (c.frame) { const e = c.frame.elements; r.x = e[12]; r.y = e[13]; r.z = e[14]; fromMatrix(r.q, e); return; }
    // Somebody who is knocked over turns so as to fall the way they were hit.
    const want = this.kind === 'down' ? wrapAngle((p.fallYaw ?? p.yaw) + (this.fallBack ? Math.PI : 0) - p.yaw) : 0; this.spin = (this.spin ?? 0) + wrapAngle(want - (this.spin ?? 0)) * (1 - Math.exp(-(this.kind === 'down' ? 12 : 7) * dt)); const y = p.yaw + this.spin;
    r.x = p.x; r.y = p.y; r.z = p.z; r.q[0] = 0; r.q[1] = Math.sin(y / 2); r.q[2] = 0; r.q[3] = Math.cos(y / 2);
  }
  // Turns what is held so that its shaft runs along `shaft`; w: how far the new grip has taken over.
  hold(c, w) {
    const { q, p, prop } = this; const h = (HAND + ARMS) * 4; const i = PROP * 3; const s = this.shaft; const l = Math.hypot(s[0], s[1], s[2]) || 1;
    // The shortest turn from upright, so that nothing spins about its own shaft.
    const x = s[0] / l; const y = s[1] / l; const z = s[2] / l; if (y < -0.999) { Q[0] = 1; Q[1] = Q[2] = Q[3] = 0; } else { const k = Math.sqrt((1 + y) * 2); Q[0] = z / k; Q[1] = 0; Q[2] = -x / k; Q[3] = k / 2; }
    middle(prop, 0, prop, 0, Q, 0, c.dt ? 1 - Math.exp(-(16 + 30 * w) * c.dt) : 1); for (let k = 0; k < 4; k++) q[PROP * 4 + k] = prop[k];
    turned(V, q, h, -PALM[0] + REST[H], PALM[1] - REST[H + 1], PALM[2] - REST[H + 2]); const o = (HAND + ARMS) * 3; for (let k = 0; k < 3; k++) p[i + k] = p[o + k] + V[k];
    if (this.rest) for (let k = 0; k < 3; k++) p[i + k] += (this.rest[k] - p[i + k]) * w;
  }
  // Fills this person's row: for every bone where it takes the points of the standing body.
  write(data, row) {
    const { q, p, root } = this; const r = root.q; const s = root.s; const g = this.build * s; const o0 = row * WIDTH * 4; const cloth = !!this.skirt; const rope = !!this.braid;
    for (let b = 0; b < BONES; b++) {
      if (b >= BRAID ? !rope : b >= SKIRT ? !cloth : false) continue;
      mul(Q, 0, r, 0, q, b * 4); const x = Q[0]; const y = Q[1]; const z = Q[2]; const w = Q[3]; const wide = b === HEAD ? s * this.style.head : b === NECK || b === PROP ? s : g; const high = b === HEAD ? wide : s; const o = o0 + b * 12;
      const m00 = (1 - 2 * (y * y + z * z)) * wide; const m01 = 2 * (x * y - w * z) * high; const m02 = 2 * (x * z + w * y) * wide; const m10 = 2 * (x * y + w * z) * wide; const m11 = (1 - 2 * (x * x + z * z)) * high; const m12 = 2 * (y * z - w * x) * wide; const m20 = 2 * (x * z - w * y) * wide; const m21 = 2 * (y * z + w * x) * high; const m22 = (1 - 2 * (x * x + y * y)) * wide;
      const i = b * 3; const a = REST[i]; const d = REST[i + 1]; const f = REST[i + 2]; turned(V, r, 0, p[i] * s, p[i + 1] * s, p[i + 2] * s);
      data[o] = m00; data[o + 1] = m01; data[o + 2] = m02; data[o + 3] = V[0] + root.x - m00 * a - m01 * d - m02 * f; data[o + 4] = m10; data[o + 5] = m11; data[o + 6] = m12; data[o + 7] = V[1] + root.y - m10 * a - m11 * d - m12 * f; data[o + 8] = m20; data[o + 9] = m21; data[o + 10] = m22; data[o + 11] = V[2] + root.z - m20 * a - m21 * d - m22 * f;
    }
    this.legs(data, row);
  }
  // What a coat or skirt has to lie over: hip, knee and ankle of both legs, with how thick the leg is there.
  legs(data, row) {
    const { p, root } = this; let o = row * WIDTH * 4 + ROW.joints;
    for (let s = 0; s < 2; s++) for (const [b, r, back] of LEG) { const i = (b + s * LEGS) * 3; const k = (SHIN + s * LEGS) * 3; turned(V, root.q, 0, (p[i] + (p[k] - p[i]) * back) * root.s, (p[i + 1] + (p[k + 1] - p[i + 1]) * back) * root.s, (p[i + 2] + (p[k + 2] - p[i + 2]) * back) * root.s); data[o++] = V[0] + root.x; data[o++] = V[1] + root.y; data[o++] = V[2] + root.z; data[o++] = r * this.build * root.s; }
  }
}
// The last one lies a little above the ankle, or the hem would catch on a heel that swings up behind.
const LEG = [[THIGH, 0.09, 0], [SHIN, 0.074, 0], [FOOT, 0.064, 0.1]];
function fromMatrix(q, e) {
  const t = e[0] + e[5] + e[10]; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q[3] = s / 4; q[0] = (e[6] - e[9]) / s; q[1] = (e[8] - e[2]) / s; q[2] = (e[1] - e[4]) / s; } else if (e[0] > e[5] && e[0] > e[10]) { const s = Math.sqrt(1 + e[0] - e[5] - e[10]) * 2; q[3] = (e[6] - e[9]) / s; q[0] = s / 4; q[1] = (e[4] + e[1]) / s; q[2] = (e[8] + e[2]) / s; } else if (e[5] > e[10]) { const s = Math.sqrt(1 + e[5] - e[0] - e[10]) * 2; q[3] = (e[8] - e[2]) / s; q[0] = (e[4] + e[1]) / s; q[1] = s / 4; q[2] = (e[9] + e[6]) / s; } else { const s = Math.sqrt(1 + e[10] - e[0] - e[5]) * 2; q[3] = (e[1] - e[4]) / s; q[0] = (e[8] + e[2]) / s; q[1] = (e[9] + e[6]) / s; q[2] = s / 4; }
}
