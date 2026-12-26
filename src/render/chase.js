// The driving camera as plain numbers, so it can be tested without a browser.
import { clamp, damp, smooth, wrapAngle } from '../core/util.js';

const WIDE = 16 / 9;
// Vertical field of view for this screen shape. Beyond 16:9 it narrows, or the edges smear.
export function fovFor(deg, aspect) {
  if (aspect <= WIDE + 0.01) return deg;
  const t = Math.min(Math.tan(deg * Math.PI / 360) * (WIDE / aspect) ** 0.42, 1.85 / aspect);
  return Math.atan(t) * 360 / Math.PI;
}

export class Chase {
  constructor() { this.spin = 0; this.grip = 0; this.push = 0; this.goal = null; this.whirl = false; }
  // yaw and pitch: where the camera looks now. idle: seconds since the mouse last moved it.
  update(dt, v, yaw, pitch, idle) {
    const s = v.spec;
    const whirl = this.whirl = v.hand && (v.spin > 2 || (this.whirl && v.speed < 6.5)); // turning on the spot, until it stands still: whoever chased that would get dizzy
    const follow = idle > 1 && v.speed > 2.5 && !whirl;
    if (!follow) { this.spin = idle > 1 && whirl ? this.spin * Math.exp(-7 * dt) : 0; yaw += this.spin * dt; this.grip = 0; this.goal = null; }
    // Small slices keep the motion the same whatever the frame rate.
    const n = Math.max(1, Math.ceil(dt * 120));
    const h = dt / n;
    if (follow) {
      const back = v.vf < -2;
      const travel = back ? v.yaw : Math.atan2(v.vx, v.vz);
      // Mostly down the road, a little towards the nose, and slightly ahead into the bend.
      const goal = travel + wrapAngle(v.yaw - travel) * 0.3 + clamp((back ? v.ay : -v.ay) / Math.max(v.speed, 6), -0.9, 0.9) * 0.2;
      const was = this.goal ?? goal; const turn = wrapAngle(goal - was); this.goal = goal;
      for (let i = 0; i < n; i++) {
        this.grip = Math.min(1, this.grip + h / 0.7);
        const w = (3 + Math.min(3.2, v.speed * 0.15)) * smooth(0, 1, this.grip);
        // A critically damped spring: quick, and it never swings past.
        const x = wrapAngle(yaw - was - turn * ((i + 0.5) / n));
        const q = (this.spin + w * x) * h;
        const e = Math.exp(-w * h);
        this.spin = (this.spin - w * q) * e;
        yaw += (x + q) * e - x;
      }
      pitch = damp(pitch, 0.17 - Math.min(0.04, v.speed * 0.001), 1.6, dt);
    }
    this.push = damp(this.push, clamp(v.ax * 0.06, -0.55, 0.75), 3.5, dt);
    return {
      yaw: wrapAngle(yaw), pitch,
      dist: s.bike ? 4.6 : 4.6 + s.l * 0.55 + v.speed * 0.03 + this.push,
      high: s.bike ? 1.5 : s.h * 0.72 + 0.55 - Math.min(0.2, v.speed * 0.005),
      fov: 62 + Math.min(16, v.speed * 0.4),
    };
  }
}
