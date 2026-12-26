// Revs, gears and load. Pull swells and fades with the revs and drops out for a moment at every shift.
import { damp } from '../core/util.js';

export const IDLE = 0.13; // revs run from here to 1, the red line
export const SPIN = 12; // m/s that the rear tyres slip over the road while they burn rubber, at full throttle
const SHIFT = 0.17;
const count = (s) => s.gears ?? 5;

// Speed at the red line in each gear, in m/s. Drag stops cars at about 0.84 of their nominal top.
export const gearTop = (s, gear) => (gear < 0 ? s.top * 0.3 : s.top * 0.93 * (gear / count(s)) ** 0.92);

// Moves v.gear, v.rpm, v.load and v.shift on by dt and returns how hard the engine pulls, around 1.
export function stepEngine(v, th, dt) {
  const s = v.spec;
  const gas = Math.abs(th);
  const revs = (gear) => IDLE + (1 - IDLE) * (Math.abs(v.vf) / gearTop(s, gear));
  v.shift = Math.max(0, v.shift - dt);
  v.load = damp(v.load, v.shift > 0 ? 0 : gas, 14, dt);

  if (v.vf < -1 || (th < 0 && v.vf < 1)) v.gear = -1; else if (v.gear < 1) v.gear = 1;
  if (v.gear > 0 && !v.shift && v.grounded) {
    const floored = gas > 0.8;
    if (v.gear < count(s) && revs(v.gear) > (floored ? 0.95 : 0.66 + 0.3 * v.load)) { v.gear++; v.shift = SHIFT; } else if (v.gear > 1 && (floored ? revs(v.gear - 1) < 0.88 : revs(v.gear) < 0.34 + 0.1 * v.load)) { v.gear--; v.shift = SHIFT * 0.6; }
  }

  let want = revs(v.gear);
  if (!v.grounded) want = IDLE + gas * 0.9; // nothing to push against
  else {
    if (v.gear < 2) want = Math.max(want, IDLE + gas * 0.35); // the clutch slips while pulling away
    want += v.loose * gas * 0.16; // spinning wheels
    want = Math.max(want, 0.96 * v.spin / SPIN);
  }
  v.rpm = damp(v.rpm, Math.min(1.02, want), v.grounded ? 14 : 6, dt);
  return v.shift > 0 ? 0.3 : 1.13 - 0.9 * (v.rpm - 0.62) ** 2;
}
