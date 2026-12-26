// The simulation takes 60 fixed steps a second; screens rarely match that exactly. Between two steps this
// puts everything that moves where it was at that moment, for drawing only, and puts it back afterwards.
import { wrapAngle } from './util.js';

const CAR = ['x', 'z', 'y', 'yaw', 'sin', 'cos', 'pitch', 'roll', 'dive', 'heave', 'lean', 'steerAngle', 'wheelSpin', 'rearSpin', 'openL', 'openR'];
const PERSON = ['x', 'z', 'y', 'yaw', 'phase'];
const TRAM = ['x', 'z', 'y', 'yaw', 'sin', 'cos', 'pitch'];
const SHOT = ['x', 'z', 'y'];
const HELI = ['x', 'z', 'y', 'yaw'];
const CRANE = ['x', 'z', 'hook', 'sx', 'sz'];
const JUMP = 3; // metres in one step: that was a teleport

function each(g, fn) {
  for (const v of g.vehicles) fn(v, CAR);
  for (const p of g.peds) fn(p, PERSON);
  fn(g.player, PERSON);
  for (const t of g.trams) for (const c of t.cars) fn(c, TRAM);
  for (const s of g.shots) fn(s, SHOT);
  if (g.police.heli) fn(g.police.heli, HELI);
  fn(g.crane, CRANE);
}

export class Blend {
  constructor() { this.seen = new WeakMap(); this.moved = []; this.step = 0; }
  // Call right before every simulation step. on: what somebody drives; getting in or out they are elsewhere at once, and the pictures make a movement of it (see Actor).
  capture(g) {
    this.step++;
    each(g, (o, keys) => {
      let m = this.seen.get(o);
      if (!m) this.seen.set(o, m = { o, keys, step: 0, was: new Float64Array(keys.length), now: new Float64Array(keys.length) });
      m.step = this.step; m.on = o.vehicle;
      for (let i = 0; i < keys.length; i++) m.was[i] = o[keys[i]];
    });
  }
  // a runs from 0 (the previous step) to 1 (the latest one).
  apply(g, a) {
    each(g, (o, keys) => {
      const m = this.seen.get(o);
      if (!m || m.step !== this.step || m.on !== o.vehicle || Math.abs(o.x - m.was[0]) > JUMP || Math.abs(o.z - m.was[1]) > JUMP || Math.abs((o.y ?? 0) - m.was[2]) > JUMP && o.y !== undefined) return;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const now = m.now[i] = o[k];
        o[k] = m.was[i] + (k === 'yaw' ? wrapAngle(now - m.was[i]) : now - m.was[i]) * a;
      }
      this.moved.push(m);
    });
  }
  restore() {
    for (const m of this.moved) for (let i = 0; i < m.keys.length; i++) m.o[m.keys[i]] = m.now[i];
    this.moved.length = 0;
  }
}
