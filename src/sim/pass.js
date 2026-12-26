// Going round what stands in the way. The driver tries out in thought what happens when the car keeps so many metres beside its lane, and takes a way on which it touches nothing, stays on the road and gets back into the lane.
import { clamp, dist, wrapAngle } from '../core/util.js';
import { S } from '../world/surface.js';
import { boxVsBox } from './collide.js';

const ROAD = new Set([S.ROAD, S.BIKE, S.BRIDGE, S.TRAM]);
const SIDES = [2.3, 2.7, 3.2, 3.8, 4.4].flatMap((d) => [-d, d]); // metres beside the lane, to the right when positive
const BACK = [2.5, 5, 7.5, 3.3, 4.2]; // and how far to back up first, when there is no room to turn out; the last ones only fit in a tight place
const STEP = 0.1; const AHEAD = 2.5; const LEAST = 12; // seconds: one step, and how far ahead the lane has to be free; and that at least for so many metres
const LOCK = 0.62; // how far the front wheels turn

// Where something is after each second look around: straight on, or along its lane when somebody keeps to one.
function course(o, far) {
  const out = []; const { ai } = o; const lane = ai?.pts && o.speed > 1; const [sin, cos] = [o.sin ?? 0, o.cos ?? 1]; let k = ai?.i; let dx = 0; let dz = 0; let run = 0;
  for (let t = 0; t <= far + STEP; t += 2 * STEP) {
    if (!lane) { out.push({ x: o.x + o.vx * t, z: o.z + o.vz * t, sin, cos }); continue; }
    const P = ai.pts; if (!t) { const [a, b] = [P[k], P[k + 1]]; run = ((o.x - a.x) * (b.x - a.x) + (o.z - a.z) * (b.z - a.z)) / (b.s - a.s || 1); }
    while (k < P.length - 2 && run > P[k + 1].s - P[k].s) { run -= P[k + 1].s - P[k].s; k++; } const [a, b] = [P[k], P[k + 1]]; const d = b.s - a.s || 1; const [s, c] = [(b.x - a.x) / d, (b.z - a.z) / d]; const x = a.x + s * run; const z = a.z + c * run;
    if (!t) { dx = o.x - x; dz = o.z - z; } const f = Math.max(0, 1 - t / 1.5); out.push({ x: x + dx * f, z: z + dz * f, sin: t ? s : sin, cos: t ? c : cos }); run += o.speed * 2 * STEP; // whoever is beside the lane comes back to it
  }
  return out;
}
// Everything within reach that one can run into, and where it is going.
function around(ai, game, far) {
  const { v } = ai; const near = (o, r) => Math.abs(o.x - v.x) < r && Math.abs(o.z - v.z) < r && Math.abs(o.y - v.y) < 3; const out = [];
  const box = (o) => out.push({ o, ahead: (o.x - v.x) * v.sin + (o.z - v.z) * v.cos > 0, way: course(o, far), hx: o.hx ?? 0.35, hz: o.hz ?? 0.35, behind: (o.x - v.x) * v.sin + (o.z - v.z) * v.cos < -v.hz && !o.spec?.bike && (o.sin ?? 0) * v.sin + (o.cos ?? 0) * v.cos > 0 });
  for (const o of game.vehicles) if (o !== v && !o.sunk && !(o.spec.bike && !o.driver) && near(o, 90)) box(o);
  for (const t of game.trams) for (const c of t.cars) if (!c.hidden && near(c, 90)) box(c);
  for (const p of game.peds) if (near(p, 40)) box(p);
  if (!game.player.vehicle && near(game.player, 40)) box(game.player); return out;
}

// Drives on in thought, `side` metres beside the lane, after backing up `back` metres. ok: it went well; t: until when; who: whom it would have hit.
function tryOut(ai, game, others, pace, far, side, back = 0) {
  const { v, pts } = ai; const { city } = game; const wb = v.spec.l * 0.6; const mu = v.spec.grip * 9.8; const [gx, gz] = side && side === ai.side && !back ? [0.1, 0.15] : [0.25, 0.3]; // how much room it wants: under way less than for a start
  const me = { x: v.x, z: v.z, hx: v.hx + gx, hz: v.hz + gz, sin: v.sin, cos: v.cos }; const lane = { hx: v.hx + 0.3, hz: v.hz + 1.2 };
  let { yaw, vf } = v; let { i } = ai; let left = back; let onRoad = false; let passed = false; let free = 0; let end = side ? far : AHEAD; let gone = 0; const trial = !side; const close = new Set();
  const at = (o, n, b) => { const p = o.way[n / 2]; const r = o.hx + o.hz + b.hx + b.hz; return Math.abs(p.x - b.x) < r && Math.abs(p.z - b.z) < r && boxVsBox(b, { ...p, hx: o.hx, hz: o.hz }); };
  for (let n = 0, t = 0; t <= end || (trial && gone < LEAST && t < far); n++, t += STEP) {
    // Twice as often as it looks around it turns the wheel.
    if (n % 2 === 0) {
      for (const o of others) { if (o.behind && !back) continue; if (at(o, n, me)) { if (!n && !(trial && ai.side)) close.add(o); else if (!close.has(o) || at(o, n, { ...me, hx: v.hx, hz: v.hz })) return { ok: false, t, who: o.o }; } else close.delete(o); } // what it nearly touches already it may leave, but not to cut in before it
      if (side) {
        const on = [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => { const x = me.x + me.sin * b * v.hz + me.cos * a * v.hx; const z = me.z + me.cos * b * v.hz - me.sin * a * v.hx; const s = city.surface(x, z); return ROAD.has(s) && (s !== S.TRAM || city.footHeight(x, z) - city.groundHeight(x, z) < 0.06); });
        if (onRoad && !on) return { ok: false, t, who: null }; onRoad = on;
        // Is its own place in the lane free again, after something ahead of it stood there?
        const p = pts[Math.min(i, pts.length - 2)]; const q = pts[Math.min(i, pts.length - 2) + 1]; const d = dist(p.x, p.z, q.x, q.z) || 1; const u = ((me.x - p.x) * (q.x - p.x) + (me.z - p.z) * (q.z - p.z)) / d;
        const mine = { ...lane, x: p.x + ((q.x - p.x) * u) / d, z: p.z + ((q.z - p.z) * u) / d, sin: (q.x - p.x) / d, cos: (q.z - p.z) / d };
        const full = others.filter((o) => (!o.behind || back) && at(o, n, mine)); if (full.length) { free = 0; if (vf > 0 && !left && full.some((o) => o.ahead)) passed = true; } else if (passed) { free += 2 * STEP; if (free > 0.5) { side = 0; end = Math.min(far, t + 1.4); passed = false; } }
      }
    }
    while (i < pts.length - 2 && (me.x - pts[i].x) * (pts[i + 1].x - pts[i].x) + (me.z - pts[i].z) * (pts[i + 1].z - pts[i].z) > 0) i++;
    const to = ai.aim(me, i, Math.abs(vf), left > 0 ? 0 : side); // straight back, then out
    const err = wrapAngle(Math.atan2(to.x - me.x, to.z - me.z) - yaw); const turn = clamp(err * 2.4, -1, 1); let push;
    if (left > 0) { push = vf > 0 ? -8 : -3.1; left += Math.min(0, vf) * STEP; if (left <= 0) left = 0; } else { const dv = Math.min(pace(i), Math.abs(err) > 0.5 ? 5 : 99) - vf; push = dv > 0.3 ? clamp(dv * 0.35, 0.12, 0.75) * v.spec.acc : dv < -0.6 ? -clamp(-dv * 0.22, 0.1, 1) * mu : 0; }
    vf += push * STEP; const bend = (vf * Math.tan(turn * (vf < 0 ? -LOCK : LOCK))) / wb; const most = (0.8 * mu * Math.abs(turn)) / Math.max(Math.abs(vf), 1); yaw += clamp(bend, -most, most) * STEP;
    me.sin = Math.sin(yaw); me.cos = Math.cos(yaw); me.x += me.sin * vf * STEP; me.z += me.cos * vf * STEP; gone += vf * STEP;
  }
  return { ok: side === 0, t: end, who: null };
}

// The best way round for this driver: { side, back }. side is 0 when the lane itself is free, and null when there is no way; wait then tells that something in the way moves, so that one may still open up. pace: how fast it goes at each point of its path; far: how many seconds ahead it looks.
export function wayRound(ai, game, pace, far) {
  const others = around(ai, game, far); const { v } = ai; if (tryOut(ai, game, others, pace, far, 0).ok) return { side: 0, back: 0 }; let wait = false;
  for (const back of [0, ...(v.speed < 1 ? BACK : [])]) {
    let best = null;
    for (const side of SIDES) { const r = tryOut(ai, game, others, pace, far, side, back); if (r.who && Math.hypot(r.who.vx, r.who.vz) > 1) wait = true; if (!r.ok) continue; const cost = r.t + Math.abs(side) * 0.15 + (side > 0 ? 0.8 : 0) - (side === ai.side ? 0.6 : 0); if (!best || cost < best.cost) best = { side, back, cost }; }
    if (best) return best;
  }
  return { side: null, wait };
}
