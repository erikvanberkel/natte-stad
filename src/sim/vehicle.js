// Arcade vehicle dynamics on a two-axle slip model, plus rigid collisions.
import { clamp, lerp } from '../core/util.js';
import { boxVsBox, boxVsPost } from './collide.js';
import { WATER_Y } from '../world/layout.js';

const G = 9.8;

// Invented makes only. w/l/h in metres, acc in m/s2, top in m/s.
export const SPECS = {
  hatch: { name: 'Tuffer Kleintje', w: 1.72, l: 3.7, h: 1.5, mass: 950, acc: 7, top: 36, grip: 1.35, hp: 100 },
  sedan: { name: 'Baron 300', w: 1.84, l: 4.6, h: 1.45, mass: 1350, acc: 7.8, top: 42, grip: 1.4, hp: 120 },
  estate: { name: 'Baron Combi', w: 1.84, l: 4.8, h: 1.5, mass: 1450, acc: 7.2, top: 40, grip: 1.36, hp: 125 },
  suv: { name: 'Dijkgraaf', w: 1.98, l: 4.7, h: 1.85, mass: 1900, acc: 7.2, top: 39, grip: 1.3, hp: 150 },
  sport: { name: 'Zoef R', w: 1.92, l: 4.3, h: 1.2, mass: 1200, acc: 12, top: 56, grip: 1.75, hp: 100 },
  taxi: { name: 'Baron Taxi', w: 1.84, l: 4.6, h: 1.45, mass: 1400, acc: 8, top: 43, grip: 1.42, hp: 120 },
  van: { name: 'Sjouwer', w: 2.0, l: 5.4, h: 2.35, mass: 2200, acc: 6.2, top: 35, grip: 1.22, hp: 160 },
  truck: { name: 'Sjouwer XXL', w: 2.4, l: 7.6, h: 3.1, mass: 5200, acc: 5, top: 30, grip: 1.15, hp: 260 },
  limo: { name: 'Baron Directie', w: 1.9, l: 5.6, h: 1.45, mass: 1900, acc: 7.6, top: 42, grip: 1.36, hp: 160 },
  wacht: { name: 'Stadswacht', w: 1.86, l: 4.7, h: 1.5, mass: 1550, acc: 9.6, top: 48, grip: 1.6, hp: 150, police: true },
  wachtbus: { name: 'Stadswacht bus', w: 2.1, l: 5.6, h: 2.5, mass: 2900, acc: 8, top: 42, grip: 1.4, hp: 260, police: true },
  spuit: { name: 'Waterkanon', w: 2.5, l: 7.8, h: 3.2, mass: 7500, acc: 6, top: 32, grip: 1.25, hp: 420, police: true },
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
    this.vx = 0; this.vz = 0; this.vy = 0;
    this.yaw = yaw; this.w = 0; // yaw rate, positive turns left
    this.sin = Math.sin(yaw); this.cos = Math.cos(yaw);
    this.hx = s.w / 2; this.hz = s.l / 2;
    this.mass = s.mass;
    this.inertia = (s.mass * (s.w * s.w + s.l * s.l)) / 12 * 1.25;
    this.throttle = 0; this.brake = 0; this.steer = 0; this.hand = false;
    this.steerAngle = 0; this.wheelSpin = 0;
    this.pitch = 0; this.roll = 0; this.lean = 0;
    this.hp = s.hp;
    this.grounded = true;
    this.slip = 0; this.speed = 0; this.vf = 0;
    this.driver = null; this.ai = null;
    this.burn = 0; this.wreck = false; this.sunk = 0;
    this.siren = false; this.horn = 0; this.dents = []; this.asleep = false;
    this.locked = false; this.gone = false;
  }
  get alive() { return !this.wreck && !this.sunk; }
}

export function stepVehicle(v, dt, city) {
  const s = v.spec;
  if (v.sunk) {
    v.sunk += dt;
    v.vx *= 1 - 1.5 * dt; v.vz *= 1 - 1.5 * dt;
    v.x += v.vx * dt; v.z += v.vz * dt;
    v.y -= (v.sunk < 2.5 ? 0.35 : 0.9) * dt;
    v.pitch = lerp(v.pitch, 0.35, dt);
    v.throttle = 0;
    return;
  }
  v.sin = Math.sin(v.yaw); v.cos = Math.cos(v.yaw);
  const fx = v.sin; const fz = v.cos;
  const rx = -v.cos; const rz = v.sin;
  let vf = v.vx * fx + v.vz * fz;
  let vr = v.vx * rx + v.vz * rz;
  const speed = Math.hypot(vf, vr);

  if (v.grounded) {
    const powered = v.driver && !v.wreck;
    const th = powered ? v.throttle : 0;
    const mu = s.grip * G;
    // Engine: strong low down, fading towards top speed.
    if (th > 0) vf += th * s.acc * Math.max(0, 1 - (Math.max(vf, 0) / s.top) ** 1.7) * dt;
    if (th < 0) vf += th * s.acc * 0.7 * Math.max(0, 1 - (Math.max(-vf, 0) / (s.top * 0.28)) ** 2) * dt;
    const br = powered ? v.brake * mu * 0.95 : 0;
    const drag = 0.25 + 0.004 * vf * vf * 0.4 + br + (v.hand ? mu * 0.42 : 0) + (powered ? 0 : v.wreck ? 6 : 1.6) + (th === 0 && !br ? 1.1 : 0);
    vf = Math.abs(vf) <= drag * dt ? 0 : vf - Math.sign(vf) * drag * dt;

    // Steering: less lock at speed, and it leans into a slide to help catch it.
    const wb = s.l * 0.6;
    const lock = s.bike ? 0.7 : 0.62;
    const maxSteer = Math.min(lock, Math.atan((wb * mu * 1.05) / Math.max(speed * speed, 1)) + (v.hand ? 0.24 : 0.09));
    const drift = speed > 5 && vf > 0 ? Math.atan2(vr, vf) : 0;
    const target = clamp((powered ? v.steer : 0) * maxSteer + drift * 0.55, -lock, lock);
    v.steerAngle += clamp(target - v.steerAngle, -4.2 * dt, 4.2 * dt);

    const right = -v.w; // turn rate to the right
    const kin = (vf * Math.tan(v.steerAngle)) / wb;
    const blend = clamp((speed - 3) / 5, 0, 1);
    const a = wb / 2;
    const sg = vf >= 0 ? 1 : -1;
    const den = Math.max(Math.abs(vf), 2);
    const sf = Math.atan2(vr + right * a, den) - v.steerAngle * sg;
    const sr = Math.atan2(vr - right * a, den);
    const C = 58 * (s.grip / 1.4);
    const rearMu = v.hand ? mu * 0.4 : mu * (1.06 - 0.1 * Math.max(th, 0));
    const Ff = clamp(-sf * C, -mu, mu) * 0.5;
    const Fr = clamp(-sr * C * (v.hand ? 0.55 : 1.05), -rearMu, rearMu) * 0.5;
    const k2 = (s.w * s.w + s.l * s.l) / 12 * 1.35;
    let r2 = right + ((a * Ff - a * Fr) / k2) * dt;
    r2 *= 1 - 1.6 * dt;
    let vr2 = vr + (Ff + Fr) * dt;
    r2 = lerp(kin, r2, blend);
    vr2 = lerp(vr * Math.max(0, 1 - 14 * dt), vr2, blend);
    v.w = -r2;
    vr = vr2;
    v.slip = blend * Math.max(Math.abs(sr) - 0.1, 0) * speed;
    if (br > 5 && speed > 9 && !s.bike) v.slip = Math.max(v.slip, 1.6);
    v.roll = lerp(v.roll, clamp((Ff + Fr) * 0.006, -0.09, 0.09), 8 * dt);
    v.lean = lerp(v.lean, clamp(vf * right * 0.055, -0.55, 0.55), 7 * dt);
    v.vx = fx * vf + rx * vr;
    v.vz = fz * vf + rz * vr;
  } else {
    v.slip = 0;
    v.w *= 1 - 0.4 * dt;
  }
  v.vf = vf;
  v.speed = speed;
  v.wheelSpin += (vf / 0.33) * dt;

  v.x += v.vx * dt;
  v.z += v.vz * dt;
  v.yaw += v.w * dt;
  v.sin = Math.sin(v.yaw); v.cos = Math.cos(v.yaw);

  // Height: follow the ground, or fly when it drops away faster than gravity.
  const h = city.groundHeight(v.x, v.z);
  v.vy -= G * 1.5 * dt;
  const fall = v.y + v.vy * dt;
  if (v.grounded && h > v.y + 1.2) {
    // Drove into the side of something taller than a wheel; the caller handles the wall.
    v.y = fall < 0 ? 0 : fall;
  } else if (fall <= h + 0.02) {
    const rise = (h - v.y) / dt;
    if (!v.grounded && v.vy < -7) v.landed = -v.vy;
    v.y = h;
    v.vy = clamp(rise, -6, 9);
    v.grounded = true;
  } else {
    v.y = fall;
    v.grounded = fall - h < 0.12;
  }
  if (v.y < WATER_Y + 0.3 && city.isWater(v.x, v.z)) { v.sunk = 0.01; v.splash = true; v.siren = false; }

  const L = s.l * 0.32;
  const hf = city.groundHeight(v.x + v.sin * L, v.z + v.cos * L);
  const hb = city.groundHeight(v.x - v.sin * L, v.z - v.cos * L);
  const want = v.grounded && Math.abs(hf - hb) < 2 ? -Math.atan2(hf - hb, L * 2) : v.pitch + (v.grounded ? 0 : 0.35 * dt);
  v.pitch = lerp(v.pitch, want, v.grounded ? Math.min(1, 14 * dt) : 1);
}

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
      b.asleep = false;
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

const near = [];
export function collideStatic(v, world, onHit) {
  world.query(v.x, v.z, v.hz + 1, near);
  for (const c of near) {
    if (v.y > c.top - 0.35 || (c.kind === 'rail' && v.y < -0.5)) continue;
    const hit = c.r !== undefined ? boxVsPost(v, c) : boxVsBox(v, c);
    if (!hit) continue;
    v.x += hit.nx * hit.depth; v.z += hit.nz * hit.depth;
    const power = impulse(v, null, hit, 0.18, 0.25);
    if (power > 0.5) onHit(v, null, power, hit, c);
  }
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
  const power = impulse(a, b, hit, 0.2, 0.3);
  if (power > 0.5) onHit(a, b, power, hit, null);
}
