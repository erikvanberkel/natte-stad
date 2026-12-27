// One person on the screen: which posture they are in, how the last one runs over into it, what swings behind them,
// and the row of numbers from which the graphics card draws them.
import { clamp, wrapAngle } from '../core/util.js';
import { ARMS, BONES, BRAID, FOOT, HAND, HEAD, LEGS, NECK, PROP, REST, SHIN, SKIRT, smooth, SPINE, THIGH } from './bones.js';
import { HAND_AXES } from './hand.js';
import { boardTime } from '../sim/doors.js';
import { boarding, duck, grounded, inAir, inCar, inWater, onBike, onFoot, onGround, SURFACE } from './moves.js';
import { arm, blend, HX, HY, HZ, joints, leg, LP, LX, LY, LZ, middle, mul, NW, SIZE, solve, strideOf, turned, TX, TZ } from './pose.js';
import { ROW, WIDTH } from './skin.js';
import { Skirt } from './swing.js';

const V = [0, 0, 0]; const Q = new Float64Array(8); const LAST = { punch: 0.36, swing: 0.5, throw: 0.5, shoot: 0.7 };
// Where a hand holds things, in the standing body: in the palm, below the knuckles.
const H = HAND * 3; const PALM = [0, 1, 2].map((i) => REST[H + i] + HAND_AXES.down[i] * 0.078 + HAND_AXES.across[i] * 0.004 - HAND_AXES.back[i] * 0.03);
// Seconds that one posture takes to run over into the next.
const FADE = { punch: 0.07, swing: 0.08, throw: 0.08, shoot: 0.08, air: 0.14, flung: 0.1, down: 0.22, swim: 0.3, board: 0.2 };

export class Actor {
  // style: how somebody carries themselves. build: how wide the body is for its height. room: see solve().
  constructor(style, { build = 1, skirt = false, room = 0 } = {}) {
    this.style = style; this.seed = style.seed; this.build = build; this.room = room;
    this.want = new Float64Array(SIZE); this.from = new Float64Array(SIZE); this.now = new Float64Array(SIZE); this.q = new Float64Array(BONES * 4); this.p = new Float64Array(BONES * 3); for (let i = 0; i < BONES; i++) this.q[i * 4 + 3] = 1;
    this.root = { x: 0, y: 0, z: 0, q: new Float64Array([0, 0, 0, 1]), s: 1 }; this.shaft = [0, 1, 0]; this.rest = null; this.prop = new Float64Array([0, 0, 0, 1]);
    this.skirt = skirt ? new Skirt() : null; this.air = { vx: 0, vz: 0, vy: 0, ax: 0, az: 0, turn: 0, time: 0, floor: 0, wet: 0, rate: 120 }; this.braid = null; this.key = null; this.mix = 1; this.fade = 0.25; this.since = 0;
    this.cycle = style.seed; this.speed = 0; this.slope = this.gx = this.gz = 0; this.ahead = 0; this.turn = 0; this.aside = 0; this.squash = 0; this.fall = 0; this.stroke = 0; this.fallBack = true; this.last = -9; this.glance = 0; this.eyes = 0;
    this.rise = this.tilt = this.out = 0; this.level = null; this.open = 0; this.hood = 0; this.brolly = false; // how far the umbrella is open and the hood is up, and whether the umbrella is in the hand at all
    this.over = 0; this.away = null; // the leg that goes over the saddle, and where the body still was before it
    this.car = null; this.side = this.seat = this.lag = this.rolls = 0; // the car somebody sits in or gets into, through which front door (1 left, -1 right, 0 none), and whether they are now on their way in (1) or out (-1)
  }
  jump(p) { this.x = p.x; this.y = this.stood = this.ground = p.y; this.z = p.z; this.vx = this.vz = this.vy = 0; this.yaw = p.yaw; this.phase = p.phase; this.speed = p.gait ?? 0; this.ahead = this.turn = 0; this.mix = 1; this.spin = this.key = this.level = null; this.skirt?.reset(); this.braid?.reset(); }
  // c: { time, umbrella, hood, item, talk, clap, vehicle, frame, glance }: umbrella and hood are what somebody would like over their head, glance is how far to the left something is that catches the eye.
  update(p, c) {
    // Tall people are drawn a little smaller in a low car, or they would go through its roof.
    const dt = c.dt = clamp(c.time - this.last, 0, 0.1); const s = p.look.scale ?? 1; const low = c.vehicle && !c.vehicle.spec.bike; this.root.s = Math.min(s * this.style.tall, low ? 1.02 + (c.vehicle.spec.h - 1.2) * 0.4 : 9); const moved = this.car && !!c.vehicle !== (this.kind === 'drive') && (c.vehicle ? this.kind === 'board' : true); const cut = !(Math.abs(p.x - this.x) + Math.abs(p.z - this.z) < (moved ? 6 : 3) && Math.abs(wrapAngle(p.yaw - this.yaw)) < 1.5); if (c.time - this.last > 0.6 || cut) this.jump(p); else if (moved) { this.x = p.x; this.y = p.y; this.z = p.z; } this.last = c.time; this.since += dt;
    const e = Math.max(dt, 1 / 240); const vx = (p.x - this.x) / e; const vy = (p.y - this.y) / e; const vz = (p.z - this.z) / e; const damp = 1 - Math.exp(-14 * dt);
    const turn = wrapAngle(p.yaw - this.yaw) / e; this.turn += (clamp(turn, -7, 7) - this.turn) * (1 - Math.exp(-9 * dt)); this.x = p.x; this.y = p.y; this.z = p.z; this.yaw = p.yaw;
    const sn = Math.sin(p.yaw); const cs = Math.cos(p.yaw); const lx = vx * cs - vz * sn; const lz = vx * sn + vz * cs; const ox = this.vx * cs - this.vz * sn; const oz = this.vx * sn + this.vz * cs;
    if (dt > 0) { this.vx += (vx - this.vx) * damp; this.vz += (vz - this.vz) * damp; this.vy += (vy - this.vy) * damp; } const ax = clamp((lx - ox) * 9, -30, 30); const az = clamp((lz - oz) * 9, -30, 30);
    const gait = p.gait ?? 0; this.speed += (gait - this.speed) * (1 - Math.exp(-11 * dt)); this.ahead += (clamp((gait - this.speed) * 9, -9, 9) - this.ahead) * (1 - Math.exp(-8 * dt));
    const first = this.key === null; const want = !!c.umbrella; c.umbrella = want || this.open > 0.15; // the arm only comes down when the umbrella is closed
    if (!p.airborne) this.stood = p.y; this.ground = Math.min(this.stood, p.y); this.steps(p, gait, dt); const key = this.state(p, c); if (key !== this.key || (p.act > this.acted && p.actKind && key.endsWith(p.actKind))) this.change(key, p, c); this.acted = p.act;
    this.rest = null; const t = this.want; const v = c.vehicle; const k = v ? 1 / this.root.s : 1; const kind = this.kind; const up = p.down < 20 ? smooth(0.95, 0.05, p.down) : 0; // how far somebody who fell has got up again
    if (kind === 'ride') onBike(t, this, v, k, c); else if (kind === 'drive') inCar(t, this, v, k, c); else if (kind === 'swim') inWater(t, this, p, c); else if (kind === 'down') onGround(t, this, p, c, up); else if (kind === 'air') inAir(t, this, p, c); else if (kind === 'board') boarding(t, this, p, c, clamp(p.entering.t / boardTime(p.entering.v), 0, 1)); else onFoot(t, this, p, c);
    // On a slope the feet follow the ground: one higher, the other lower. gx and gz: how much it goes up per metre to the east and to the south.
    this.gx = steep(c.city, p, 0.4, 0); this.gz = steep(c.city, p, 0, 0.4); this.slope += ((kind === 'foot' ? this.gx * sn + this.gz * cs : 0) - this.slope) * (1 - Math.exp(-12 * dt));
    if (kind === 'foot') for (let i = 0; i < 2; i++) { const l = leg(i, 0); t[l + LY] += this.slope * t[l + LZ]; t[l + LP] -= this.slope; }
    // The eyes go first, the head follows part of the way.
    this.glance += ((c.glance ?? 0) - this.glance) * (1 - Math.exp(-5 * dt)); if (kind === 'foot') { t[NW] += this.glance * 0.7; this.eyes = clamp((c.glance ?? 0) - this.glance * 0.7, -0.6, 0.6) * 1.3; } else this.eyes = 0;
    this.mix = Math.min(1, this.mix + dt / this.fade); const m = this.mix; const w = m * m * (3 - 2 * m); const o = this.now; blend(o, this.from, t, w);
    if (this.away && this.seat && m < 1) this.through(o, p, c, m, w); else if (this.away && m < 1) { const [x, , z, s, d] = this.away; if (kind !== 'ride') this.over = (p.x - x) * d - (p.z - z) * s < -0.1 ? 0 : 1; const l = leg(this.over, 0); const arc = Math.sin(Math.PI * w); o[l + LY] += this.lift * arc; o[l + LZ] -= 0.56 * this.lift * arc; } else { this.away = null; this.seat = 0; } if (kind === 'down' && !p.airborne) grounded(o); this.shelter(want, !!c.hood, dt, first);
    solve(o, this.q, this.p, kind === 'foot' || kind === 'air' || kind === 'board' ? this.room : 0); this.place(p, c, dt); this.squash *= Math.exp(-7 * dt);
    this.hold(c, w); if (this.skirt) this.cloth(c, dt, kind, lx, lz, ax, az);
    this.braid?.update(this.q, this.p, dt, this.root, c.frame || this.away ? -99 : this.ground, kind === 'down' ? 2.5 : 1); joints(this.q, this.p);
  }
  // Through the front door of a car, from the street to the seat or the other way round. m: how much of the time is over, w: how far the posture is.
  through(o, p, c, m, w) {
    const { car: v, side, away, root } = this; const f = c.frame?.elements; const along = f ? 1 : smooth(0.85, 0.6, m); away[0] += (v.x - this.fx) * along; away[2] += (v.z - this.fz) * along; this.fx = v.x; this.fz = v.z; // the car may be rolling, and takes her with it as long as she is in it
    const s = Math.sin(p.yaw); const d = Math.cos(p.yaw); const dx = away[0] - (f ? f[12] : p.x); const dy = away[1] - (f ? f[13] : p.y); const dz = away[2] - (f ? f[14] : p.z); const k = 1 / root.s; const aside = (dx * d - dz * s) * k; const ahead = (dx * s + dz * d) * k; const arc = Math.sin(Math.PI * w); const first = side > 0 ? 0 : 1; // the leg on the side of the street
    this.lag = f ? 0 : (w - smooth(0.36 + this.rolls, 1, m)) * ((away[0] - p.x) * v.sin + (away[2] - p.z) * v.cos); const lx = this.lag * (v.sin * d - v.cos * s) * k; const lz = this.lag * (v.sin * s + v.cos * d) * k; // out of a car: first sideways, then back behind the door, whichever way she turns, and later out of one that rolls
    // One foot is out before the other, or in after it, and both go over the sill.
    for (let i = 0; i < 2; i++) { const l = leg(i, 0); const lead = (i === first) === !f; const u = lead ? smooth(0, 0.75, m) : smooth(0.25, 1, m); for (let j = LX; j <= LZ; j++) o[l + j] = this.from[l + j] + (this.want[l + j] - this.from[l + j]) * u; o[l + LX] += aside * (w - u) - lx; o[l + LY] += dy * k * (w - u) + 0.16 * Math.sin(Math.PI * u); o[l + LZ] += ahead * (w - u) - lz; }
    if (!f) o[HY] -= Math.max(0, 1.7 - v.spec.h) * 0.5 * arc; const x = (o[HX] + aside * (1 - w)) * root.s + (f ? 0 : (p.x - v.x) * v.cos - (p.z - v.z) * v.sin); duck(o, (v.y + v.spec.h - 0.12 - ((f ? f[13] : p.y) + dy * (1 - w))) * k, smooth(v.hx + 0.35, v.hx + 0.05, Math.abs(x)) * smooth(0, 0.2, f ? 1 - m : m));
  }
  // An umbrella opens once it is held up. A hood is drawn over the head, or thrown back, in the blink of an eye.
  shelter(want, hood, dt, first) {
    const { kind } = this; const free = kind !== 'swim' && kind !== 'drive'; if (first || !free) { this.open = want && free ? 1 : 0; this.brolly = this.open > 0; } else { this.open = clamp(this.open + (!want ? -dt / 0.17 : this.mix > 0.7 ? dt / 0.24 : 0), 0, 1); this.brolly = want || this.open > 0 || (this.brolly && this.mix < 0.8); }
    this.hood = first ? +hood : clamp(this.hood + (hood ? dt : -dt) / 0.32, 0, 1);
  }
  // On a seat a coat lies round the thighs instead of hanging. Whoever drives sits in it, and it stays as it is.
  cloth(c, dt, kind, vx, vz, ax, az) {
    const { q, p, air, skirt } = this; const lies = kind === 'down'; if (kind === 'drive' && !this.away) { skirt.sit(q, p); skirt.reset(); return; }
    const still = lies || kind === 'drive'; air.vx = still ? 0 : vx; air.vz = still ? 0 : vz; air.ax = ax; air.az = az; air.vy = kind === 'ride' ? 0 : this.vy; air.turn = this.turn; air.time = c.time; air.wet = kind === 'swim' ? SURFACE / this.root.s : 0; air.floor = c.frame || air.wet ? -9 : (this.ground - this.y) / this.root.s; air.rate = c.rate ?? 120;
    skirt.update(q, p, dt, air); if (kind === 'ride') skirt.sit(q, p, 0.55, 0.04); else if (kind === 'drive') skirt.sit(q, p, smooth(0, 1, this.mix)); else if (kind !== 'swim') { const how = skirt.folded(q); if (how > 0.01) { skirt.sit(q, p, how); skirt.settle(q, p); } }
  }
  // Feet go round at the pace of the ground: a cycle is two steps, and its length follows from the speed.
  steps(p, gait, dt) {
    let d = p.phase - this.phase; this.phase = p.phase; if (d < 0 || d > 3) d = 0; const run = gait > 3 ? 1.9 : 2.5; let way = 1; const was = this.aside;
    if (gait > 0.3 && p.vx !== undefined) { let a = wrapAngle(Math.atan2(p.vx, p.vz) - p.yaw); if (Math.abs(a) > 1.9) { a = wrapAngle(a + Math.PI); way = -1; } if (Math.abs(a) < 0.5) a = 0; this.aside = was + wrapAngle(a - was) * (1 - Math.exp(-10 * dt)); }
    this.cycle = (this.cycle + (way * d) / run / strideOf(Math.max(0.35, this.speed)) + 1) % 1;
  }
  state(p, c) {
    if (c.vehicle) return (this.kind = c.vehicle.spec.bike ? 'ride' : 'drive');
    if (p.swim) return (this.kind = 'swim'); if (p.entering && (p.entering.t || p.entering.v.spec.bike)) return (this.kind = 'board');
    if (p.down > 0) { this.kind = 'down'; return p.airborne ? 'flung' : 'down'; }
    // Small steps down a kerb are not a jump.
    this.fall = p.airborne ? this.fall + c.dt : 0; if (p.airborne && (p.vy > 1.5 || this.fall > 0.16)) { this.kind = 'air'; return (c.umbrella ? 'u' : '') + (p.act > 0 && p.actKind ? 'air' + p.actKind : 'air'); }
    this.kind = 'foot'; if (p.act > 0 && p.actKind) return p.actKind; return `${c.umbrella ? 'u' : c.item ?? ''}${p.aiming && c.item === 'pijl' ? 'a' : ''}${c.talk ? 't' : ''}${c.clap ? 'c' : ''}`;
  }
  change(key, p, c) {
    const first = this.key === null; const was = this.was; const flung = this.key === 'flung'; const saddle = (was === 'board' && this.kind === 'ride') || (was === 'ride' && this.kind === 'foot'); const climb = was === 'swim' && this.kind === 'foot'; const seat = first || !this.car ? 0 : was === 'board' && this.kind === 'drive' ? 1 : was === 'drive' && this.kind === 'foot' && (this.side = this.car.hold[0] > 0 ? 1 : this.car.hold[1] > 0 ? -1 : 0) ? -1 : 0; this.was = this.kind; this.key = key; this.since = 0; this.from.set(this.now);
    this.mix = first || (was !== this.kind && !saddle && !seat && (this.kind === 'ride' || this.kind === 'drive')) ? 1 : 0; this.fade = seat ? (seat > 0 ? 0.35 : 0.45) + (this.side > 0 ? 0 : 0.15) : saddle ? 0.36 : climb ? 0.4 : FADE[key] ?? FADE[this.kind] ?? (was === 'down' ? 0.4 : was === 'air' ? 0.12 : 0.24);
    if (was === 'air' && this.kind === 'foot') this.squash = clamp(-this.vy * 0.028, 0.03, 0.2); if (this.kind === 'down' && !flung) this.fallBack = Math.cos(wrapAngle((p.fallYaw ?? p.yaw) - p.yaw)) < 0.25;
    if (this.kind === 'board') { this.side = p.entering.side; this.over = this.side > 0 ? 1 : 0; this.car = p.entering.v.spec.bike ? null : p.entering.v; } else if (this.kind === 'drive') this.car = c.vehicle; if (seat > 0) { this.fx = this.car.x; this.fz = this.car.z; } this.seat = seat; if ((saddle || seat || climb || this.away) && !first) { const { x, y, z } = this.root; this.away = [x, y, z, Math.sin(p.yaw), Math.cos(p.yaw)]; this.lift = saddle ? 0.5 : 0; this.out = climb ? 0.6 : 0; } if (was === 'drive' && !seat) { this.mix = 1; this.squash = 0.14; }
    // A driver's posture counts from the middle of the vehicle. Out of it she turns round herself, so from here on it counts from below her hips.
    if (seat < 0) { this.rolls = Math.min(0.32, this.car.speed * 0.07); const o = this.from; const { cos, sin } = this.car; const x = o[HX]; const z = o[HZ]; this.away[0] += (cos * x + sin * z) * this.root.s; this.away[2] += (cos * z - sin * x) * this.root.s; o[HX] = o[HZ] = 0; for (let i = 0; i < 2; i++) { o[leg(i, LX)] -= x; o[leg(i, LZ)] -= z; o[arm(i, TX)] -= x; o[arm(i, TZ)] -= z; } }
    this.long = p.actKind === 'shoot' && p.act < 0.31 ? 0.3 : LAST[p.actKind];
  }
  place(p, c, dt) {
    const r = this.root; if (this.kind === 'drive') { this.fx = this.car.x; this.fz = this.car.z; } if (c.frame) { const e = c.frame.elements; r.x = e[12]; r.y = e[13]; r.z = e[14]; fromMatrix(r.q, e); this.spin = 0; } else {
      // Somebody who is knocked over turns so as to fall the way they were hit.
      const want = this.kind === 'down' ? wrapAngle((p.fallYaw ?? p.yaw) + (this.fallBack ? Math.PI : 0) - p.yaw) : 0; this.spin ??= want; this.spin += wrapAngle(want - this.spin) * (1 - Math.exp(-(this.kind === 'down' ? 12 : 7) * dt)); const y = p.yaw + this.spin;
      const lies = this.kind === 'down' && !p.airborne; const k = lies ? 1 - (p.down < 20 ? smooth(0.95, 0.05, p.down) : 0) : 0; if (k > 0 && c.city) bed(c.city, p, Math.sin(y), Math.cos(y)); else BED.fill(0); const soft = this.level === null ? 1 : 1 - Math.exp(-12 * dt); this.level += (BED[0] * k - this.level) * soft; this.rise += (BED[1] * k - this.rise) * soft; this.tilt += (BED[2] * k - this.tilt) * soft;
      const a = Math.atan(this.rise) / -2; const sa = Math.sin(a); const ca = Math.cos(a); const sy = Math.sin(y / 2); const cy = Math.cos(y / 2); r.x = p.x; r.y = p.y + this.level; r.z = p.z; const b = Math.atan(this.tilt) / 2; const sb = Math.sin(b); const cb = Math.cos(b);
      r.q[0] = cy * sa * cb + sy * ca * sb; r.q[1] = sy * ca * cb - cy * sa * sb; r.q[2] = cy * ca * sb - sy * sa * cb; r.q[3] = cy * ca * cb + sy * sa * sb;
    }
    // Getting on a bicycle, or off it: the body goes over from the one place to the other. Out of the water it goes up in front of the wall first (out: how far) and then over the edge.
    if (this.away) { const m = this.mix; const [x, y, z, s, d] = this.away; const k = (1 - m) ** 2 * (1 + 2 * m); if (this.seat) { r.x += (x - r.x) * k + this.lag * this.car.sin; r.y += (y - r.y) * k; r.z += (z - r.z) * k + this.lag * this.car.cos; return; } const j = this.out ? 1 - smooth(0.5, 1, m) : k; const out = this.out * Math.sin(Math.PI * Math.min(1, m * 1.1)); r.x += (x - r.x) * j - s * out; r.y += (y - r.y) * k; r.z += (z - r.z) * j - d * out; }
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
      mul(Q, 0, r, 0, q, b * 4); const x = Q[0]; const y = Q[1]; const z = Q[2]; const w = Q[3]; const wide = b === HEAD ? s * this.style.head : b === NECK || b === PROP ? s : b === SPINE ? g * this.style.waist : g; const high = b === HEAD ? wide : s; const o = o0 + b * 12;
      const m00 = (1 - 2 * (y * y + z * z)) * wide; const m01 = 2 * (x * y - w * z) * high; const m02 = 2 * (x * z + w * y) * wide; const m10 = 2 * (x * y + w * z) * wide; const m11 = (1 - 2 * (x * x + z * z)) * high; const m12 = 2 * (y * z - w * x) * wide; const m20 = 2 * (x * z - w * y) * wide; const m21 = 2 * (y * z + w * x) * high; const m22 = (1 - 2 * (x * x + y * y)) * wide;
      const i = b * 3; const a = REST[i]; const d = REST[i + 1]; const f = REST[i + 2]; turned(V, r, 0, p[i] * s, p[i + 1] * s, p[i + 2] * s);
      data[o] = m00; data[o + 1] = m01; data[o + 2] = m02; data[o + 3] = V[0] + root.x - m00 * a - m01 * d - m02 * f; data[o + 4] = m10; data[o + 5] = m11; data[o + 6] = m12; data[o + 7] = V[1] + root.y - m10 * a - m11 * d - m12 * f; data[o + 8] = m20; data[o + 9] = m21; data[o + 10] = m22; data[o + 11] = V[2] + root.z - m20 * a - m21 * d - m22 * f;
    }
    this.legs(data, row);
  }
  // What a coat or skirt has to lie over: hip, knee and ankle of both legs, with how thick the leg is there.
  legs(data, row) {
    const { p, root } = this; let o = row * WIDTH * 4 + ROW.joints;
    for (let s = 0; s < 2; s++) for (let j = 0; j < 9; j += 3) { const back = LEG[j + 2]; const i = (LEG[j] + s * LEGS) * 3; const k = (SHIN + s * LEGS) * 3; turned(V, root.q, 0, (p[i] + (p[k] - p[i]) * back) * root.s, (p[i + 1] + (p[k + 1] - p[i + 1]) * back) * root.s, (p[i + 2] + (p[k + 2] - p[i + 2]) * back) * root.s); data[o++] = V[0] + root.x; data[o++] = V[1] + root.y; data[o++] = V[2] + root.z; data[o++] = LEG[j + 1] * this.build * root.s; }
  }
}
function steep(city, p, x, z) { const h = city ? city.groundHeight(p.x + x, p.z + z) - city.groundHeight(p.x - x, p.z - z) : 0; return Math.abs(h) < 0.25 ? h / (x + z) / 2 : 0; } // but not over an edge
// How the ground carries somebody who lies stretched out along (s, c): how far above p.y, how steep lengthwise, and how much the left side is up. They lie on what sticks up most; where the ground drops they stick out over it. What is higher than STEP is a ramp beside them.
const BED = [0, 0, 0]; const ENDS = [0.4, 0.75, 1.1]; const SIDE = 0.3; const STEP = 0.35;
function bed(city, p, s, c) {
  const high = (along, left) => city.floorUnder(p.x + s * along + c * left, p.z + c * along - s * left, p.y) - p.y; let top = -0.01; BED[1] = BED[2] = 0;
  for (const b of ENDS) { const l = high(-b, 0); if (l < STEP) for (const f of ENDS) { const h = high(f, 0); const y = (l * f + h * b) / (f + b); if (h < STEP && y > top) { top = y; BED[1] = (h - l) / (f + b); } } }
  const l = high(0, SIDE); const r = high(0, -SIDE); const y = (l + r) / 2; if (y > -0.01 && l < STEP && r < STEP) { top = Math.max(top, y); BED[2] = (l - r) / SIDE / 2; } BED[0] = Math.max(0, top);
}
// The last one lies a little above the ankle, or the hem would catch on a heel that swings up behind.
const LEG = [THIGH, 0.09, 0, SHIN, 0.074, 0, FOOT, 0.064, 0.1];
function fromMatrix(q, e) {
  const t = e[0] + e[5] + e[10]; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q[3] = s / 4; q[0] = (e[6] - e[9]) / s; q[1] = (e[8] - e[2]) / s; q[2] = (e[1] - e[4]) / s; } else if (e[0] > e[5] && e[0] > e[10]) { const s = Math.sqrt(1 + e[0] - e[5] - e[10]) * 2; q[3] = (e[6] - e[9]) / s; q[0] = s / 4; q[1] = (e[4] + e[1]) / s; q[2] = (e[8] + e[2]) / s; } else if (e[5] > e[10]) { const s = Math.sqrt(1 + e[5] - e[0] - e[10]) * 2; q[3] = (e[8] - e[2]) / s; q[0] = (e[4] + e[1]) / s; q[1] = s / 4; q[2] = (e[9] + e[6]) / s; } else { const s = Math.sqrt(1 + e[10] - e[0] - e[5]) * 2; q[3] = (e[1] - e[4]) / s; q[0] = (e[8] + e[2]) / s; q[1] = (e[9] + e[6]) / s; q[2] = s / 4; }
}
