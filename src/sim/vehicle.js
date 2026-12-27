// Arcade vehicle dynamics on a two-axle slip model, plus rigid collisions.
import { clamp, damp, lerp, smooth } from '../core/util.js';
import { boxVsBox, boxVsPoly, boxVsPost } from './collide.js';
import { IDLE, SPIN, stepEngine } from './engine.js';
import { S, WATER_Y } from '../world/layout.js';

export { SPIN };

const G = 9.8;
// What the ground does to tyres: [grip, rolling drag in m/s2]. Anything else is road.
const GROUND = { [S.GRASS]: [0.72, 1.9], [S.YARD]: [0.92, 0.35], [S.WALK]: [0.97, 0.1], [S.PLAZA]: [0.97, 0.1] };
const ROAD = [1, 0];

// Invented makes only. w/l/h in metres, acc in m/s2, top in m/s.
// drive: front, rear or all wheels. turn: how hard the car is to swing round. gears: 5 unless given.
// door: how far ahead of the middle the front doors begin and end. soft: how far the body leans on its springs. engine: which one you hear, see audio/engines.js.
export const SPECS = {
  hatch: { name: 'Tuffer Kleintje', w: 1.72, l: 3.7, h: 1.5, door: [0.64, -0.57], mass: 950, acc: 7, top: 36, grip: 1.35, drive: 'f', turn: 0.9, soft: 1.2, engine: 'three', hp: 100 },
  sedan: { name: 'Baron 300', w: 1.84, l: 4.6, h: 1.45, door: [0.74, -0.3], mass: 1350, acc: 7.8, top: 42, grip: 1.4, drive: 'r', turn: 0.82, engine: 'four', hp: 120 },
  estate: { name: 'Baron Combi', w: 1.84, l: 4.8, h: 1.5, door: [0.8, -0.25], mass: 1450, acc: 7.2, top: 40, grip: 1.36, drive: 'f', turn: 0.95, soft: 1.1, engine: 'four', hp: 125 },
  suv: { name: 'Dijkgraaf', w: 1.98, l: 4.7, h: 1.85, door: [0.74, -0.3], mass: 1900, acc: 7.2, top: 39, grip: 1.3, drive: 'a', soft: 1.35, engine: 'six', hp: 150 },
  sport: { name: 'Zoef R', w: 1.92, l: 4.3, h: 1.2, door: [0.56, -0.72], mass: 1200, acc: 12, top: 56, grip: 1.75, drive: 'r', turn: 0.9, gears: 6, soft: 0.55, engine: 'sport', hp: 100 },
  taxi: { name: 'Baron Taxi', w: 1.84, l: 4.6, h: 1.45, door: [0.74, -0.3], mass: 1400, acc: 8, top: 43, grip: 1.42, drive: 'r', turn: 0.82, engine: 'diesel', hp: 120 },
  van: { name: 'Sjouwer', w: 2.0, l: 5.4, h: 2.35, door: [1.52, 0.62], mass: 2200, acc: 6.2, top: 35, grip: 1.22, drive: 'r', turn: 1.15, soft: 1.5, engine: 'diesel', hp: 160 },
  truck: { name: 'Sjouwer XXL', w: 2.4, l: 7.6, h: 3.1, door: [3.12, 2.0], mass: 5200, acc: 5, top: 30, grip: 1.15, drive: 'r', turn: 1.25, gears: 6, soft: 1.3, engine: 'truck', hp: 260 },
  limo: { name: 'Baron Directie', w: 1.9, l: 5.6, h: 1.45, door: [1.24, 0.21], mass: 1900, acc: 7.6, top: 42, grip: 1.36, drive: 'r', turn: 1.05, gears: 6, soft: 1.45, engine: 'six', hp: 160 },
  wacht: { name: 'Stadswacht', w: 1.86, l: 4.7, h: 1.5, door: [0.8, -0.25], mass: 1550, acc: 9.6, top: 48, grip: 1.6, drive: 'a', turn: 0.9, gears: 6, soft: 0.8, engine: 'five', hp: 150, police: true },
  wachtbus: { name: 'Stadswacht bus', w: 2.1, l: 5.6, h: 2.5, door: [1.57, 0.66], mass: 2900, acc: 8, top: 42, grip: 1.4, drive: 'a', turn: 1.1, soft: 1.35, engine: 'diesel', hp: 260, police: true },
  spuit: { name: 'Waterkanon', w: 2.5, l: 7.8, h: 3.2, door: [3.22, 2.1], mass: 7500, acc: 6, top: 32, grip: 1.25, drive: 'a', turn: 1.3, gears: 6, soft: 1.2, engine: 'truck', hp: 420, police: true, jet: [2.6, 3.1] }, // jet: how far in front of its middle the water leaves, and how high
  fiets: { name: 'Fiets', w: 0.5, l: 1.8, h: 1.1, mass: 95, acc: 5.5, top: 11.5, grip: 1.7, hp: 40, bike: true },
  bakfiets: { name: 'Bakfiets', w: 0.85, l: 2.4, h: 1.1, mass: 140, acc: 4.6, top: 10, grip: 1.6, hp: 60, bike: true },
};

let nextId = 1;

export class Vehicle {
  constructor(type, x, z, yaw = 0, color = 0x888888) {
    const s = SPECS[type];
    this.id = nextId++;
    this.type = type;
    this.spec = s;
    this.color = color;
    this.x = x; this.z = z; this.y = 0;
    this.floor = 0; this.climb = 0; // the ground below a step ago, and how much it rose in that step
    this.over = false; // touching the wall of a ramp that it came across from above
    this.vx = 0; this.vz = 0; this.vy = 0;
    this.yaw = yaw; this.w = 0; // yaw rate, positive turns left
    this.sin = Math.sin(yaw); this.cos = Math.cos(yaw);
    this.hx = s.w / 2; this.hz = s.l / 2;
    this.mass = s.mass;
    this.inertia = (s.mass * (s.w * s.w + s.l * s.l)) / 12 * 1.25;
    this.throttle = 0; this.brake = 0; this.steer = 0; this.hand = false;
    this.steerAngle = 0; this.wheelSpin = 0;
    this.spin = 0; this.rearSpin = 0; // burning rubber: how fast the rear tyres slip over the road, and how much further than the others they have turned
    this.pitch = 0; this.lean = 0; // of the ground, and of a bicycle
    this.roll = 0; this.dive = 0; this.heave = 0; this.rollV = 0; this.diveV = 0; this.heaveV = 0; // of the body on its springs
    this.surf = S.ROAD; this.kerbs = [false, false]; this.bump = 0; this.scrape = 0;
    this.hp = s.hp;
    this.grounded = true;
    this.slip = 0; this.speed = 0; this.vf = 0;
    this.gear = 1; this.rpm = IDLE; this.load = 0; this.shift = 0;
    this.loose = 0; this.ax = 0; this.ay = 0; // how far the tail has let go, and the forces on board
    this.driver = null; this.ai = null;
    this.running = false; // engine still on after its driver was pulled out
    this.burn = 0; this.wreck = false; this.sunk = 0;
    this.siren = false; this.jet = null; this.horn = 0; this.dents = []; this.asleep = false;
    this.locked = false; this.gone = false;
    this.openL = 0; this.openR = 0; this.hold = [0, 0]; this.room = [1, 1]; // the front doors, see doors.js
  }
  get alive() { return !this.wreck && !this.sunk; }
}

// Sideways grip at slip angle a: builds quickly, peaks, then lets go a little as the tyre slides.
function tyre(a, peak, slide) {
  const x = Math.abs(a) / peak;
  const f = x < 1 ? x * (1.5 - 0.5 * x * x) : Math.max(slide, 1 - (x - 1) * 0.08);
  return a < 0 ? -f : f;
}

// Turns a key or stick into wheel movement.
export function steerInput(v, want, dt) {
  // Quicker back to straight, and quicker still to the other side; calmer at speed.
  const back = Math.abs(want) < Math.abs(v.steer) || want * v.steer < 0;
  const rate = back ? 12 : lerp(12, 8, clamp(v.speed / 30, 0, 1));
  v.steer += clamp(want - v.steer, -rate * dt, rate * dt);
}

export function stepVehicle(v, dt, city) {
  const s = v.spec;
  if (v.sunk) {
    v.sunk += dt;
    v.vx *= 1 - 1.5 * dt; v.vz *= 1 - 1.5 * dt;
    // It drifts on until its nose meets the quay, or a bridge too low to pass under.
    const k = s.l / 2 / (Math.hypot(v.vx, v.vz) || 1); const nx = v.x + v.vx * k; const nz = v.z + v.vz * k;
    if (city.isWater(nx, nz) || (city.wet.at(nx, nz) > 0 && city.groundHeight(nx, nz) > v.y + s.h + 1)) { v.x += v.vx * dt; v.z += v.vz * dt; } else v.vx = v.vz = 0;
    v.speed = Math.hypot(v.vx, v.vz);
    v.y -= (v.sunk < 2.5 ? 0.35 : 0.9) * dt;
    v.pitch = lerp(v.pitch, 0.35, dt);
    v.throttle = 0; v.spin = v.slip = 0;
    return;
  }
  v.sin = Math.sin(v.yaw); v.cos = Math.cos(v.yaw);
  const fx = v.sin; const fz = v.cos;
  const rx = -v.cos; const rz = v.sin;
  let vf = v.vx * fx + v.vz * fz;
  let vr = v.vx * rx + v.vz * rz;
  const speed = Math.hypot(vf, vr);

  const powered = v.driver && !v.wreck;
  const th = powered ? v.throttle : 0;
  const torque = s.bike ? 1 : stepEngine(v, th, dt);
  v.scrape = Math.max(0, v.scrape - 4 * dt);
  if (v.grounded) {
    const br = powered ? v.brake : 0;
    v.surf = city.surface(v.x, v.z);
    const [grip, soil] = GROUND[v.surf] ?? ROAD;
    const mu = s.grip * grip * G;
    // Engine: strong low down, fading towards top speed.
    let push = 0;
    // Handbrake and accelerator together, nearly standing still: the rear wheels spin and the car is held where it is (1: entirely).
    // What counts is the speed of the front axle, because that is what the car then swings round.
    const a = s.l * 0.3; // from the middle to either axle
    const held = s.drive === 'r' && v.hand && th > 0 ? smooth(0.1, 0.4, th) * smooth(6.5, 4, Math.hypot(vf, vr - v.w * a)) : 0;
    const slips = held * SPIN * (0.5 + 0.5 * th);
    v.spin = damp(v.spin, slips, slips > v.spin ? 5 : th > 0 && !v.hand ? 2.5 : 12, dt); // pulling away they find their grip bit by bit
    if (!held && v.spin < 0.05) v.spin = 0;
    if (th > 0) push = torque * th * s.acc * Math.max(0, 1 - (Math.max(vf, 0) / s.top) ** 1.7);
    // At speed, with the wheel turned, the handbrake swings the car round. Straight on it holds the driven wheels, and is stronger than the engine.
    const swings = Math.abs(v.steer) * clamp((speed - 3) / 3, 0, 1);
    push *= s.drive === 'r' && v.hand ? swings * (1 - held) : 1;
    if (th < 0) push = th * s.acc * 0.7 * Math.max(0, 1 - (Math.max(-vf, 0) / (s.top * 0.28)) ** 2);
    const was = vf;
    vf += push * dt;
    // On its own the handbrake brakes. At speed, with the wheel turned, it swings the car round instead and the speed is kept.
    const drags = v.hand ? mu * lerp(lerp(0.42, 0.06, swings), 1, held) : 0;
    const drag = 0.25 + soil + 0.0016 * vf * vf + br * mu * 0.95 + drags + (powered ? 0 : v.wreck ? 6 : 1.6) + (th === 0 && !br ? 1.1 : 0);
    vf = Math.abs(vf) <= drag * dt ? 0 : vf - Math.sign(vf) * drag * dt;
    v.ax = damp(v.ax, (vf - was) / dt, 10, dt);

    // Weight moves back under power and forward under braking; pulling costs the driven wheels sideways grip.
    const lift = clamp(v.ax * 0.012, -0.15, 0.1);
    const rear = s.drive === 'r' ? 1 : s.drive === 'a' ? 0.55 : 0;
    const pull = s.bike ? 0 : Math.max(0, push);
    const useF = Math.min(0.6, (pull * (1 - rear)) / (mu * (0.5 - lift)));
    const useR = Math.min(0.8, (pull * rear) / (mu * (0.5 + lift)));
    const out = speed > 4 && vf > 0 ? Math.atan2(vr, vf) : 0; // the slide, seen from the driver's seat
    const sliding = s.bike ? 0 : smooth(0.09, 0.22, Math.abs(out));

    // The handbrake breaks the tail loose. Power on the rear wheels keeps it out, lifting off brings it back.
    if (v.hand && speed > 4) v.loose = 1;
    else if (rear && th > 0.5 && speed > 4 && (sliding > 0.2 || (useR > 0.5 && Math.abs(v.steer) > 0.5))) v.loose = damp(v.loose, rear * 0.75, 3, dt);
    else v.loose = Math.max(held, v.loose - 2.2 * dt);

    const wb = a * 2;
    const peak = s.bike ? 0.14 : 0.11;
    const lock = s.bike ? 0.7 : 0.62;
    const gf = mu * (0.5 - lift) * Math.sqrt(1 - useF * useF) * (1 - 0.15 * br) * (v.hand ? 1.15 / s.grip : 0.96);
    const gr = mu * (0.5 + lift) * Math.sqrt(1 - useR * useR) * (1 - 0.25 * br) * (v.hand ? 0.45 / s.grip : 1 - 0.45 * v.loose);
    const k2 = ((s.w * s.w + s.l * s.l) / 12) * (s.turn ?? 1);
    const spin = (mu * a) / k2; // how fast the tyres can change the turn rate at most
    // Slowly, the wheels simply roll where they point. Slip takes over around the speed where full lock asks more than the tyres hold.
    const limit = Math.sqrt((mu * wb) / Math.tan(lock));
    const [lo, hi] = s.bike ? [3, 8] : v.loose > 0.3 ? [0.5, 2] : [limit * 0.6, limit * 1.3];
    // So they do in reverse, as far as the tyres can hold it, unless the car is sliding or the handbrake is on.
    const dir = vf < 0 ? -1 : 1;
    const skids = dir > 0 || v.hand ? 1 : smooth(0.25, 0.6, Math.abs(Math.atan2(vr, -vf)));
    const blend = clamp((speed - lo) / (hi - lo), 0, 1) * skids * (1 - held);
    const reach = dir > 0 ? lock : Math.min(lock, Math.atan((0.75 * mu * wb) / (vf * vf)));
    // The key asks for sideways force. Into a slide it asks for less the further round the car is,
    // so holding it settles at an angle instead of spinning.
    const hold = v.steer * out < 0 && !v.hand ? 1 - smooth(0.24, 0.72, Math.abs(out)) : 1;
    // Hands off in a slide, forwards or backwards: the nose stays put and both ends pull the car round to where it points.
    const skew = s.bike ? 0 : smooth(1, 3, speed) * smooth(0.09, 0.22, Math.abs(Math.atan2(vr, Math.abs(vf))));
    const settle = v.hand ? 0 : skew * (1 - Math.min(1, Math.abs(v.steer) * 2));
    const ask = (v.steer * (0.55 + 0.45 * Math.abs(v.steer)) * hold - dir * Math.sign(vr) * settle * 0.55) * peak;
    // Spinning wheels push the tail aside as fast as the engine can, but no faster than the front wheels can hold on to the car.
    const swing = v.steer * (v.spin / SPIN) ** 2 * Math.min((1.25 * s.acc) / (s.l * (s.turn ?? 1)), Math.sqrt((0.85 * mu) / a));
    let right = -v.w; // turn rate to the right
    let sr = 0;
    let scrub = 0;
    const h = dt / 2;
    for (let k = 0; k < 2; k++) {
      // The front wheels follow the way the nose is really going, and the key adds slip to that.
      const follow = dir * Math.atan2(vr + right * a, Math.max(Math.abs(vf), 1));
      const want = clamp(lerp(v.steer * reach, follow + ask, blend), -lock - sliding * 0.2, lock + sliding * 0.2);
      v.steerAngle += clamp(want - v.steerAngle, -8 * h, 8 * h);

      const den = Math.max(Math.abs(vf), 2);
      const sf = Math.atan2(vr + right * a, den) - v.steerAngle * dir;
      sr = Math.atan2(vr - right * a, den);
      const Ff = -tyre(sf, peak, 0.9) * gf;
      const Fr = -tyre(sr, v.hand ? 0.45 : peak * 0.92, 0.85) * gr;
      let turn = right + ((a * (Ff - Fr)) / k2) * h;
      scrub += Math.max(0, dir * Ff * Math.sin(v.steerAngle)) * h;
      // Calm the nose down to the rate the path itself bends at. In a slide the engine bends it too.
      const b = Math.atan2(vr, Math.max(Math.abs(vf), 1));
      const path = (dir * (Ff + Fr) * Math.cos(b) - v.ax * Math.sin(b)) / Math.max(speed, 4);
      turn = lerp(turn, path * (1 - settle), 1 - Math.exp(-h * lerp(6 + speed * 0.4, v.hand ? 0.9 : 4, v.loose)));
      // With grip the back wheels do not slide, so the car swings round its rear axle. Ending a slide or a spin takes no more than the tyres can give.
      const roll = lerp(((vf * Math.tan(v.steerAngle)) / wb) * (1 - settle), swing, held);
      right = lerp(right + clamp(roll - right, -spin * h, spin * h), turn, blend);
      vr += lerp(clamp((lerp(roll, -right, smooth(0, 0.2, held)) * a - vr) * Math.min(1, lerp(14, 60, held) * h), -mu * h, mu * h), (Ff + Fr) * h, blend);
      v.ay = blend * (Ff + Fr) + (1 - blend) * vf * right;
    }
    // A turned front wheel also pushes back a little. Leave that out, and a car held in a circle never stops.
    vf -= blend * dir * scrub + (1 - blend) * right * vr * dt;
    v.w = -right;
    v.slip = blend * Math.max(Math.abs(sr) - peak * 1.1, 0) * speed;
    if (br > 0.4 && speed > 9 && !s.bike) v.slip = Math.max(v.slip, 1.6);
    v.slip = Math.max(v.slip, 0.45 * v.spin);
    v.lean = lerp(v.lean, clamp(vf * right * 0.055, -0.55, 0.55), 7 * dt);
    v.vx = fx * vf + rx * vr;
    v.vz = fz * vf + rz * vr;
  } else {
    v.slip = 0; v.ax = 0; v.ay = 0; v.spin = 0;
    v.w *= 1 - 0.4 * dt;
  }
  if (!s.bike) sway(v, dt);
  v.vf = vf;
  v.speed = speed;
  v.wheelSpin += (vf / 0.33) * dt;
  v.rearSpin += v.spin * 2.4 * dt; // a little slower than they really turn, or in 60 pictures a second the spokes would seem to stand still

  v.x += v.vx * dt;
  v.z += v.vz * dt;
  v.yaw += v.w * dt;
  v.sin = Math.sin(v.yaw); v.cos = Math.cos(v.yaw);

  // Height: follow the ground, or fly when it drops away faster than gravity.
  const h = city.groundHeight(v.x, v.z);
  // A slope lasts longer than one step. A rise that does not is an edge, like the side of a ramp: the car climbs it and is not thrown up.
  const step = h - v.floor;
  const slope = step * v.climb > 0 ? Math.sign(step) * Math.min(Math.abs(step), Math.abs(v.climb)) / dt : 0;
  v.vy -= G * 1.5 * dt;
  const fall = v.y + v.vy * dt;
  if (v.grounded && h > v.y + 1.2) {
    // Drove into the side of something taller than a wheel; the caller handles the wall.
    v.y = fall < 0 ? 0 : fall;
  } else if (fall <= h + 0.02) {
    // Wheels and ground meet: after a jump, or where a ramp begins.
    const hit = slope - v.vy;
    if (hit > 1.5) { v.heaveV -= Math.min(hit, 10) * 0.16; if (hit > 7 && v.y - v.floor > 0.02) v.landed = hit; else v.bump = Math.max(v.bump, Math.min(1, hit / 8)); }
    v.bump = Math.max(v.bump, Math.min(1, (Math.min(step, h - v.y) - slope * dt - 0.05) * 4)); // against an edge
    v.y = Math.min(h, v.y + (5 + Math.max(0, slope)) * dt);
    v.vy = clamp(slope, -6, 9);
    v.grounded = true;
  } else {
    v.y = fall;
    v.grounded = fall - h < 0.12;
  }
  v.floor = h; v.climb = step;
  if (v.y < WATER_Y + 0.3 && city.isWater(v.x, v.z)) { v.sunk = 0.01; v.splash = true; v.siren = false; }

  const L = s.l * 0.32;
  const hf = city.groundHeight(v.x + v.sin * L, v.z + v.cos * L);
  const hb = city.groundHeight(v.x - v.sin * L, v.z - v.cos * L);
  const edge = Math.max(Math.abs(hf - h), Math.abs(hb - h)) > L * 0.3; // no road is that steep: one end sticks out over the end of a ramp or the quay
  if (!edge) {
    kerb(v, 0, city.footHeight(v.x + v.sin * L, v.z + v.cos * L) - hf > 0.06);
    kerb(v, 1, city.footHeight(v.x - v.sin * L, v.z - v.cos * L) - hb > 0.06);
  }
  const want = v.grounded && !edge ? -Math.atan2(hf - hb, L * 2) : v.pitch + (v.grounded ? 0 : 0.35 * dt);
  v.pitch = lerp(v.pitch, want, v.grounded ? Math.min(1, 14 * dt) : 1);
}

// An axle climbs or drops off a kerb.
function kerb(v, axle, up) {
  if (v.kerbs[axle] === up) return;
  v.kerbs[axle] = up;
  if (!v.grounded || v.speed < 1.5) return;
  const k = clamp(v.speed / 16, 0.15, 1);
  v.bump = Math.max(v.bump, k);
  v.heaveV += (up ? 0.4 : -0.25) * k;
  v.diveV += (axle ? 0.5 : -0.5) * (up ? 1 : -0.6) * k;
}

// The body rides on springs: it leans, dives, squats and bounces, then settles.
function sway(v, dt) {
  const soft = v.spec.soft ?? 1;
  const k = 95 / soft;
  const c = 8 / Math.sqrt(soft);
  v.rollV += ((-v.ay * 0.0052 * soft - v.roll) * k - v.rollV * c) * dt;
  v.diveV += ((-v.ax * 0.0038 * soft - v.dive) * k - v.diveV * c) * dt;
  v.heaveV += (-v.heave * k * 1.4 - v.heaveV * c) * dt;
  v.roll = clamp(v.roll + v.rollV * dt, -0.14, 0.14);
  v.dive = clamp(v.dive + v.diveV * dt, -0.1, 0.1);
  v.heave = clamp(v.heave + v.heaveV * dt, -0.14, 0.12);
}

// Standing still, with the body level on its springs. Bicycles have none.
const level = (v) => v.spec.bike || (Math.abs(v.roll) + Math.abs(v.dive) + Math.abs(v.heave) < 0.002 && Math.abs(v.rollV) + Math.abs(v.diveV) + Math.abs(v.heaveV) < 0.01);
export const atRest = (v) => !v.spin && v.speed < 0.04 && Math.abs(v.w) < 0.02 && v.grounded && !v.sunk && level(v);

// Nobody left to run the siren and the water cannon, or no more reason to.
export const hush = (v) => { v.siren = false; v.jet = null; };

// Impulse at a contact. b may be null for the static world. Returns closing speed.
function impulse(a, b, hit, bounce, rub) {
  const ax = hit.px - a.x; const az = hit.pz - a.z;
  const bx = b ? hit.px - b.x : 0; const bz = b ? hit.pz - b.z : 0;
  const vel = () => [
    a.vx + a.w * az - (b ? b.vx + b.w * bz : 0),
    a.vz - a.w * ax - (b ? b.vz - b.w * bx : 0),
  ];
  const apply = (nx, nz, j) => {
    a.vx += (nx * j) / a.mass; a.vz += (nz * j) / a.mass;
    a.w += ((az * nx - ax * nz) * j) / a.inertia;
    if (b) {
      b.vx -= (nx * j) / b.mass; b.vz -= (nz * j) / b.mass;
      b.w -= ((bz * nx - bx * nz) * j) / b.inertia;
      a.asleep = b.asleep = false;
    }
  };
  const eff = (nx, nz) => {
    const ta = az * nx - ax * nz;
    let k = 1 / a.mass + (ta * ta) / a.inertia;
    if (b) { const tb = bz * nx - bx * nz; k += 1 / b.mass + (tb * tb) / b.inertia; }
    return 1 / k;
  };
  let [rvx, rvz] = vel();
  const vn = rvx * hit.nx + rvz * hit.nz;
  if (vn >= 0) return 0;
  const j = -(1 + bounce) * vn * eff(hit.nx, hit.nz);
  apply(hit.nx, hit.nz, j);
  [rvx, rvz] = vel();
  const tx = -hit.nz; const tz = hit.nx;
  const vt = rvx * tx + rvz * tz;
  apply(tx, tz, clamp(-vt * eff(tx, tz), -j * rub, j * rub));
  a.w = clamp(a.w, -5, 5);
  if (b) b.w = clamp(b.w, -5, 5);
  return -vn;
}

const grind = (v, vx, vz, hit) => { v.scrape = Math.max(v.scrape, Math.min(1, Math.max(0, Math.abs(vz * hit.nx - vx * hit.nz) - 1.5) / 15)); };

const near = []; const things = [];
// extra: one more solid thing, or null. clutter: what stands about in the street. A bicycle minds all of it but the hoops of a rack, and a car whatever it cannot knock over, but not the sand round a hole in the pavement.
export function collideStatic(v, world, onHit, clutter = null, extra = null) {
  world.query(v.x, v.z, v.hz + 1, near); if (extra) near.push(extra);
  if (clutter) for (const c of clutter.query(v.x, v.z, v.hz + 1, things)) if (!c.of.hit && (v.spec.bike ? c.of.kind !== 'hoops' : !c.of.loose && c.of.kind !== 'dig') && v.y + 1.5 > c.of.y) near.push(c);
  let over = false;
  for (const c of near) {
    // Coming up a ramp the front is higher than the middle, just high enough to clear the wall at the end.
    const ramp = c.kind === 'ramp';
    const above = v.y + (ramp ? Math.abs(v.pitch) * v.hz : 0) > c.top - 0.35;
    if ((above && !ramp) || (c.kind === 'rail' && v.y < -0.5)) continue;
    const hit = c.poly ? boxVsPoly(v, c) : c.r !== undefined ? boxVsPost(v, c) : boxVsBox(v, c);
    if (!hit) continue;
    // Coming down behind it, the tail still hangs over that wall. It may leave, not go back, and is not pushed out in one go.
    if (ramp && (above || v.over)) { over = true; if (above) continue; hit.depth = 0; }
    v.x += hit.nx * hit.depth; v.z += hit.nz * hit.depth;
    grind(v, v.vx, v.vz, hit);
    const power = impulse(v, null, hit, 0.18, 0.25);
    if (power > 0.5) onHit(v, null, power, hit, c);
  }
  v.over = over;
}

export function collideVehicles(a, b, onHit) {
  const dx = a.x - b.x; const dz = a.z - b.z;
  const reach = a.hz + b.hz + 0.5;
  if (dx * dx + dz * dz > reach * reach || Math.abs(a.y - b.y) > 1.6) return;
  const hit = boxVsBox(a, b);
  if (!hit) return;
  const total = 1 / a.mass + 1 / b.mass;
  const sa = b.fixed ? 1 : a.fixed ? 0 : 1 / a.mass / total;
  a.x += hit.nx * hit.depth * sa; a.z += hit.nz * hit.depth * sa;
  b.x -= hit.nx * hit.depth * (1 - sa); b.z -= hit.nz * hit.depth * (1 - sa);
  for (const v of [a, b]) if (v.scrape !== undefined) grind(v, a.vx - b.vx, a.vz - b.vz, hit); // a tram does not mind
  hit.ram = -(a.vx + b.vx) * hit.nx - (a.vz + b.vz) * hit.nz; // above 0: a drove into b more than b into a
  const power = impulse(a, b, hit, 0.2, 0.3);
  if (power > 0.5) onHit(a, b, power, hit, null);
}
