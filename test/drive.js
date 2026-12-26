// A flat test track and a driver at the keyboard, shared by the driving tests.
import { Vehicle, stepVehicle, steerInput } from '../src/sim/vehicle.js';
import { S } from '../src/world/layout.js';

export const DT = 1 / 60;
export const DEG = 180 / Math.PI;
export const track = (surface = S.ROAD) => ({ groundHeight: () => 0, footHeight: () => 0, floorUnder: () => 0, isWater: () => false, surface: () => surface });

export function car(type, speed = 0) {
  const v = new Vehicle(type, 0, 0, 0);
  v.driver = {};
  v.vz = speed; v.vf = speed; v.speed = Math.abs(speed);
  return v;
}
// Angle between where the car points and where it goes. Negative: tail out in a right-hand turn.
export const slide = (v) => Math.atan2(v.vx * -v.cos + v.vz * v.sin, Math.abs(v.vx * v.sin + v.vz * v.cos) || 1e-6) * DEG;
// Degrees turned to the right since the start.
export const turned = (v) => -v.yaw * DEG;

// keys(t, v) returns what is held: { steer: -1..1, gas: 0..1, brake: 0..1, hand, keep: m/s to hold }.
export function drive(v, secs, keys, city = track(), each) {
  const n = Math.round(secs / DT);
  for (let i = 0; i < n; i++) {
    const k = keys(i * DT, v) ?? {};
    v.throttle = k.keep !== undefined ? (v.vf < k.keep ? 0.5 : 0) : k.gas ?? 0;
    v.brake = k.brake ?? 0; v.hand = !!k.hand;
    steerInput(v, k.steer ?? 0, DT);
    stepVehicle(v, DT, city);
    each?.(v, (i + 1) * DT);
  }
  return v;
}
