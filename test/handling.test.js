import test from 'node:test';
import assert from 'node:assert/strict';
import { car, drive, slide, turned, track, DT, DEG } from './drive.js';
import { SPECS, atRest, collideStatic, collideVehicles } from '../src/sim/vehicle.js';
import { StaticWorld } from '../src/sim/collide.js';
import { S, bridgeHeight } from '../src/world/layout.js';
import { makeRng } from '../src/core/util.js';

const CARS = ['hatch', 'sedan', 'suv', 'sport', 'wacht'];
const mean = (a) => a.reduce((s, q) => s + q, 0) / a.length;

// Hold the right arrow at a steady speed and watch the turn build up.
function keyTurn(type, speed) {
  const rate = [];
  drive(car(type, speed), 2, () => ({ steer: 1, keep: speed }), undefined, (v) => rate.push(-v.w * DEG));
  const end = mean(rate.slice(-20));
  return { end, ms: (rate.findIndex((r) => r > end * 0.9) + 1) * DT * 1000, over: (Math.max(...rate) / end - 1) * 100 };
}

test('a held key turns the car at once, at every speed', () => {
  for (const [speed, ms] of [[8, 300], [15, 250], [25, 230]]) {
    const r = keyTurn('sedan', speed);
    assert.ok(r.ms <= ms, `${speed} m/s: ${r.ms.toFixed(0)} ms, wanted ${ms}`);
    assert.ok(r.end > 15, `${speed} m/s: only ${r.end.toFixed(0)} deg/s`);
  }
});

test('cars settle into a corner without swinging past it', () => {
  for (const type of CARS) for (const speed of [15, 25]) {
    const r = keyTurn(type, speed);
    assert.ok(r.over <= 12, `${type} at ${speed} m/s overshoots by ${r.over.toFixed(0)}%`);
  }
});

test('letting go of the key straightens the car', () => {
  for (const type of CARS) {
    const v = car(type, 20);
    drive(v, 1.2, () => ({ steer: 1, keep: 20 }));
    const rate = Math.abs(v.w);
    drive(v, 0.35, () => ({ keep: 20 }));
    assert.ok(Math.abs(v.w) < rate * 0.15, `${type} still turns at ${(Math.abs(v.w) / rate * 100).toFixed(0)}% after 350 ms`);
  }
});

test('a tap on the key is a nudge, not a swerve', () => {
  for (const type of CARS) {
    const v = drive(car(type, 25), 1.2, (t) => ({ steer: t < 0.06 ? 1 : 0, keep: 25 }));
    assert.ok(turned(v) > 0.2 && turned(v) < 4, `${type}: ${turned(v).toFixed(2)} deg`);
  }
});

test('half a stick gives about half the corner', () => {
  const g = (steer) => { const a = []; drive(car('sedan', 15), 2, () => ({ steer, keep: 15 }), undefined, (v) => a.push(v.speed * -v.w)); return mean(a.slice(-20)); };
  const share = g(0.5) / g(1);
  assert.ok(share > 0.35 && share < 0.7, `half stick gives ${(share * 100).toFixed(0)}%`);
});

test('the handbrake swings the car round and keeps its momentum', () => {
  for (const type of ['hatch', 'sedan', 'sport']) {
    const v = drive(car(type, 15), 1, () => ({ steer: 1, hand: true }));
    assert.ok(turned(v) >= 75 && turned(v) < 150, `${type} turned ${turned(v).toFixed(0)} deg`);
    assert.ok(v.speed * 3.6 >= 34, `${type} has ${(v.speed * 3.6).toFixed(0)} km/h left of 54`);
  }
});

test('the handbrake is a brake as long as you steer straight', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van']) {
    const v = car(type, 50 / 3.6); let metres = 0; drive(v, 6, () => ({ hand: true }), undefined, (c) => { metres = c.z; });
    assert.ok(v.speed < 0.1 && metres < 17, `${type} takes ${metres.toFixed(0)} m to stop from 50 km/h, still doing ${(v.speed * 3.6).toFixed(0)}`);
  }
  for (const type of ['hatch', 'sedan', 'van']) { const v = drive(car(type), 3, () => ({ hand: true, gas: 1 })); assert.ok(v.speed * 3.6 < 30, `${type} pulls away to ${(v.speed * 3.6).toFixed(0)} km/h with the handbrake on`); }
});

test('at walking pace the handbrake just holds the car, also with the wheel turned', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van', 'truck', 'fiets']) {
    let metres = 0; const v = drive(car(type, 4), 3, () => ({ steer: 1, hand: true }), undefined, (c) => { metres += c.speed * DT; });
    assert.ok(v.speed < 0.1 && metres < 2, `${type} takes ${metres.toFixed(1)} m to stop from 14 km/h`);
    const w = drive(car(type), 2, () => ({ steer: 1, hand: true, gas: -1 })); assert.ok(w.speed * 3.6 < 10, `${type} reverses at ${(w.speed * 3.6).toFixed(0)} km/h with the handbrake on`);
  }
});

test('a handbrake turn points the car back the way it came', () => {
  for (const [type, secs] of [['hatch', 4], ['sedan', 4], ['sport', 3.5], ['van', 4.5]]) {
    const v = car(type, 15); let far = 0; let done = 0; let round = false;
    drive(v, 6, () => { round ||= turned(v) > 150; return round ? { steer: Math.max(-1, Math.min(1, (180 - turned(v)) / 20)), gas: 1 } : { steer: 1, hand: true }; }, undefined, (c, t) => { far = Math.max(far, c.z); if (!done && c.vz < -8) done = t; });
    assert.ok(done > 0 && done < secs && far < 22, `${type}: heading back after ${done.toFixed(1)} s and ${far.toFixed(0)} m`);
  }
});

// Every way out of a handbrake turn: how long it was held, at what speed, and what the driver does next.
function letGo(next, each) {
  for (const type of [...CARS, 'van', 'truck']) for (let speed = 7; speed <= 20; speed += 1) for (const hold of [0.3, 0.6, 0.9, 1.2]) {
    const v = drive(car(type, speed), hold, () => ({ steer: 1, hand: true }));
    each(v, next, `${type} at ${speed} m/s, handbrake for ${hold} s, then ${JSON.stringify(next)}`);
  }
}

test('letting go of the handbrake does not jerk the car round', () => {
  // The original never changed its turn rate by more than 21 deg/s from one step to the next.
  for (const next of [{}, { gas: 1 }, { gas: 1, steer: 1 }, { gas: 1, steer: -1 }, { steer: 1 }, { steer: -1 }, { brake: 1 }]) letGo(next, (v, keys, name) => {
    let was = v.w; drive(v, 2.5, () => keys, undefined, (c, t) => { const jump = Math.abs(c.w - was) * DEG; assert.ok(jump < 25, `${name}: ${(-was * DEG).toFixed(0)} to ${(-c.w * DEG).toFixed(0)} deg/s in one step, ${t.toFixed(2)} s after`); was = c.w; });
  });
});

test('hands off after a handbrake turn, the nose stays where it points', () => {
  letGo({}, (v, keys, name) => { let far = turned(v); let back = 0; drive(v, 2.5, () => keys, undefined, (c) => { far = Math.max(far, turned(c)); back = Math.max(back, far - turned(c)); }); assert.ok(back < 4, `${name}: the nose swings back ${back.toFixed(0)} deg`); });
});

test('reversing with the wheel turned swings the car round', () => {
  // Wheels to the right, tail to the right, so the nose goes left. The original managed a quarter more than this.
  for (const [type, least] of [['hatch', 105], ['sedan', 94], ['sport', 120], ['suv', 87], ['van', 69], ['truck', 41], ['wacht', 105]]) {
    const v = drive(car(type), 2, () => ({ steer: 1, gas: -1 })); assert.ok(-turned(v) > least && -turned(v) < 200, `${type} turned ${-turned(v).toFixed(0)} deg in two seconds, wanted ${least}`);
    const fast = drive(car(type, -8), 1, () => ({ steer: 1, gas: -1 })); assert.ok(-turned(fast) > least * 0.4, `${type} turned ${-turned(fast).toFixed(0)} deg in a second at speed`);
    assert.ok(fast.speed * -fast.w < 11 * SPECS[type].grip, `${type} corners at ${(fast.speed * -fast.w / 9.8).toFixed(1)} g backwards`);
  }
});

test('reversing stays straight once you let go of the key', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van', 'truck']) {
    const v = drive(car(type, -8), 2, (t) => ({ steer: t < 0.2 ? 1 : 0, gas: -1 }));
    assert.ok(-turned(v) > 5 && -turned(v) < 30, `${type}: a tap turns it ${-turned(v).toFixed(1)} deg`); assert.ok(Math.abs(v.w * DEG) < 0.2 && Math.abs(slide(v)) < 0.5, `${type} still turns at ${(v.w * DEG).toFixed(1)} deg/s`);
  }
});

test('a car sliding backwards catches itself without a jolt', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van', 'truck']) for (const angle of [15, 25, 40]) {
    const v = car(type, -10); v.vx = -10 * Math.tan(angle / DEG); let most = 0; let was = [v.vx, v.vz];
    drive(v, 2, () => ({}), undefined, (c) => { most = Math.max(most, Math.hypot(c.vx - was[0], c.vz - was[1]) / DT / 9.8); was = [c.vx, c.vz]; });
    assert.ok(most < SPECS[type].grip * 1.3, `${type}, ${angle} deg round: ${most.toFixed(1)} g on tyres that hold ${SPECS[type].grip}`);
    assert.ok(Math.abs(slide(v)) < 3 && Math.abs(v.w * DEG) < 3, `${type}, ${angle} deg round: still at ${slide(v).toFixed(0)} deg, turning ${(v.w * DEG).toFixed(0)} deg/s`);
  }
});

test('at low speed a car goes round as tightly as its wheels point, not tighter', () => {
  for (const type of Object.keys(SPECS)) for (const share of [0.3, 0.6, 0.9]) {
    // How sharply full lock bends the path, and a share of the speed at which the tyres can only just hold that.
    const s = SPECS[type]; const bend = Math.tan(s.bike ? 0.7 : 0.62) / (s.l * 0.6); const speed = share * Math.sqrt((s.grip * 9.8) / bend);
    const v = car(type, speed); const path = []; drive(v, 2.5, () => ({ steer: 1, gas: v.vf < speed ? (s.bike ? 1 : 0.5) : 0 }), undefined, (c) => path.push(-c.w / Math.max(c.vf, 0.5) / bend));
    const late = path.slice(30); assert.ok(Math.min(...late) > 0.9 && Math.max(...late) < 1.1, `${type} at ${speed.toFixed(1)} m/s: ${(Math.min(...late) * 100).toFixed(0)} to ${(Math.max(...late) * 100).toFixed(0)}% of what its wheels point to`);
  }
});

test('without gas every vehicle rolls to a stop, also with the wheel held over', () => {
  const secs = (v, steer) => { let t = 0; let top = 0; drive(v, 30, () => ({ steer }), undefined, (c, now) => { top = Math.max(top, c.speed); if (c.speed > 0.2) t = now; }); return [t, top]; };
  for (const type of Object.keys(SPECS)) for (const speed of [3, 5, 8, 12, 20, -3, -5, -8]) {
    const [straight] = secs(car(type, speed), 0); const [turning, top] = secs(car(type, speed), 1);
    assert.ok(turning < straight * 1.15 + 0.2, `${type} from ${speed} m/s: ${straight.toFixed(1)} s straight on, ${turning.toFixed(1)} s in a circle`); assert.ok(top < Math.abs(speed) * 1.05, `${type} from ${speed} m/s speeds up to ${top.toFixed(1)}`);
  }
});

test('steering, braking and the handbrake never add speed', () => {
  // Bar a little: a car that stops swinging round gives what was in the swing back as speed, up to about half a metre per second.
  for (const type of Object.keys(SPECS)) {
    const r = makeRng(type.length * 31 + type.charCodeAt(0)); const v = car(type); let k = {}; let until = 0; const past = [];
    drive(v, 90, (t) => { if (t >= until) { until = t + r.range(0.1, 1.5); k = { steer: r.pick([-1, 1, 0, 0.4, -0.4]), hand: r.chance(0.2), brake: r.chance(0.15) ? 1 : 0 }; if (v.speed < 1) { const s = r.range(3, 30) * (r.chance(0.25) ? -0.3 : 1); v.vx = v.sin * s; v.vz = v.cos * s; past.length = 0; } } return k; }, undefined, (c) => {
      past.push(c.speed); if (past.length > 30) past.shift(); assert.ok(c.speed < Math.min(...past) + 0.4, `${type} gains ${(c.speed - Math.min(...past)).toFixed(2)} m/s in half a second at ${c.speed.toFixed(1)} m/s, steering ${k.steer}${k.hand ? ' with the handbrake' : ''}`);
    });
  }
});

test('a slide can be held on the throttle and caught by letting go', () => {
  for (const type of ['sedan', 'sport', 'taxi']) {
    const v = car(type, 17);
    drive(v, 0.45, () => ({ steer: 1, hand: true }));
    const held = [];
    drive(v, 1.6, () => ({ steer: 1, gas: 1 }), undefined, (c) => held.push(-slide(c)));
    const late = held.slice(20);
    assert.ok(Math.min(...late) > 12, `${type} slide fizzled out at ${Math.min(...late).toFixed(0)} deg`);
    assert.ok(Math.max(...late) < 50, `${type} spun to ${Math.max(...late).toFixed(0)} deg`);
    drive(v, 1.2, () => ({ gas: 0.4 }));
    assert.ok(Math.abs(slide(v)) < 5 && Math.abs(v.w) < 0.2, `${type} still sliding: ${slide(v).toFixed(0)} deg, turning ${(v.w * DEG).toFixed(0)} deg/s`);
  }
});

test('flooring it in a corner: rear-wheel drive steps out, front-wheel drive does not', () => {
  const most = (type) => { const v = car(type, 11); drive(v, 1, () => ({ steer: 1, keep: 11 })); let m = 0; drive(v, 1.5, () => ({ steer: 1, gas: 1 }), undefined, (c) => { m = Math.max(m, -slide(c)); }); return m; };
  for (const type of ['sedan', 'sport']) { const m = most(type); assert.ok(m >= 8 && m < 45, `${type}: ${m.toFixed(0)} deg`); }
  assert.ok(most('hatch') < 8, `hatch: ${most('hatch').toFixed(0)} deg`);
});

test('a quick left-right at speed does not end in a spin', () => {
  for (const type of [...CARS, 'van', 'truck']) {
    const v = car(type, 24); let worst = 0;
    drive(v, 3, (t) => ({ steer: t < 0.5 ? 1 : t < 1 ? -1 : 0, keep: 24 }), undefined, (c) => { worst = Math.max(worst, Math.abs(slide(c))); });
    assert.ok(worst < 20, `${type} slid to ${worst.toFixed(0)} deg`);
    assert.ok(Math.abs(v.w) < 0.05, `${type} still weaving`);
  }
});

// ---- gearbox
const gears = (v, secs, keys) => { const seen = [v.gear]; drive(v, secs, keys, undefined, () => { if (v.gear !== seen.at(-1)) seen.push(v.gear); }); return seen; };

test('flat out from rest, every gear is used once and in order', () => {
  assert.deepEqual(gears(car('sedan'), 40, () => ({ gas: 1 })), [1, 2, 3, 4, 5]);
  assert.deepEqual(gears(car('sport'), 40, () => ({ gas: 1 })), [1, 2, 3, 4, 5, 6]);
});

test('the revs climb in each gear and drop at each shift', () => {
  const v = car('sedan'); let last = 1; let peak = 0; let drops = 0;
  drive(v, 12, () => ({ gas: 1 }), undefined, () => {
    if (v.gear === last) { peak = Math.max(peak, v.rpm); return; }
    assert.ok(peak > 0.85, `left gear ${last} at ${peak.toFixed(2)}`);
    last = v.gear; peak = 0;
    const before = v.rpm; const w = car('sedan', v.vf); Object.assign(w, { gear: v.gear, rpm: v.rpm, shift: v.shift });
    drive(w, 0.3, () => ({ gas: 1 })); if (w.rpm < before - 0.08) drops++;
  });
  assert.ok(last >= 4 && drops === last - 1, `${drops} drops in ${last} gears`);
});

test('stopping ends in first gear at idle', () => {
  const v = drive(car('sedan'), 8, () => ({ gas: 1 }));
  assert.ok(v.gear > 2);
  drive(v, 6, () => ({ brake: 1 }));
  assert.equal(v.gear, 1);
  assert.ok(Math.abs(v.rpm - 0.13) < 0.03, `idles at ${v.rpm.toFixed(2)}`);
});

test('a steady speed does not hunt between gears', () => {
  for (const type of ['hatch', 'sedan', 'sport', 'van', 'truck']) for (const share of [0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.9]) {
    const v = car(type, SPECS[type].top * share);
    drive(v, 3, () => ({ keep: SPECS[type].top * share }));
    const n = gears(v, 10, () => ({ keep: SPECS[type].top * share })).length - 1;
    assert.ok(n <= 1, `${type} at ${(share * 100).toFixed(0)}% of top speed shifts ${n} times in 10 s`);
  }
});

test('pressing the pedal while coasting drops a gear', () => {
  const v = drive(car('sedan', 16), 3, () => ({ keep: 16 })); const cruising = v.gear;
  drive(v, 0.4, () => ({ gas: 1 }));
  assert.ok(v.gear < cruising, `stays in ${cruising}`);
});

test('with the wheels in the air the engine races', () => {
  const v = car('hatch', 12); v.y = 40; v.grounded = false;
  drive(v, 0.7, () => ({ gas: 1 }));
  assert.ok(!v.grounded && v.rpm > 0.9, `revs ${v.rpm.toFixed(2)}`);
});

test('gears do not make any car slower than it was', () => {
  // Seconds to 100 km/h before there were gears; the truck to 50.
  for (const [type, secs, kmh] of [['hatch', 7.47, 100], ['sedan', 5.35, 100], ['suv', 6.35, 100], ['sport', 2.85, 100], ['van', 9.68, 100], ['wacht', 3.87, 100], ['truck', 3.4, 50]]) {
    let t = 0; const v = car(type); while (v.vf < kmh / 3.6 && t < 30) { drive(v, DT, () => ({ gas: 1 })); t += DT; }
    assert.ok(Math.abs(t / secs - 1) < 0.1, `${type}: ${t.toFixed(2)} s, was ${secs}`);
  }
});

// ---- weight and surfaces. Roll below zero: the left side is down. Dive above zero: the nose is down.
test('the body leans out of a corner, dives under braking and squats under power', () => {
  assert.ok(drive(car('sedan', 15), 1, () => ({ steer: 1, keep: 15 })).roll < -0.03, 'should lean left in a right-hand turn');
  assert.ok(drive(car('sedan', 15), 1, () => ({ steer: -1, keep: 15 })).roll > 0.03, 'should lean right in a left-hand turn');
  assert.ok(drive(car('sedan', 25), 0.5, () => ({ brake: 1 })).dive > 0.02, 'should dive under braking');
  assert.ok(drive(car('sedan'), 0.5, () => ({ gas: 1 })).dive < -0.01, 'should squat under power');
});

test('the body comes to rest again', () => {
  const v = drive(car('van', 20), 2, (t) => ({ steer: t < 1 ? 1 : -1, brake: t > 1.5 ? 1 : 0 }));
  drive(v, 4, () => ({ brake: 1 }));
  for (const k of ['roll', 'dive', 'heave']) assert.ok(Math.abs(v[k]) < 0.003, `${k} still ${v[k].toFixed(4)}`);
});

test('a van leans further than a sports car in the same corner', () => {
  const lean = (type) => Math.abs(drive(car(type, 12), 1.5, () => ({ steer: 0.6, keep: 12 })).roll);
  assert.ok(lean('van') > lean('sport') * 1.4, `${lean('van').toFixed(3)} against ${lean('sport').toFixed(3)}`);
});

test('grass slows a car down and lets it slide', () => {
  const lost = (city) => 20 - drive(car('sedan', 20), 2, () => ({}), city).speed;
  assert.ok(lost(track(S.GRASS)) > lost(track(S.ROAD)) * 1.8, 'should roll out much sooner');
  const grip = (city) => { const a = []; drive(car('sedan', 14), 1.5, () => ({ steer: 1, keep: 14 }), city, (v) => a.push(v.speed * -v.w)); return mean(a.slice(-20)); };
  assert.ok(grip(track(S.GRASS)) < grip(track(S.ROAD)) * 0.82, 'should corner slower');
});

test('every landing counts, from a hop to a long drop', () => {
  const drop = (h) => { const v = car('sedan', 12); v.y = h; v.grounded = false; let dip = 0; let thump = 0; let bump = 0; drive(v, 2, () => ({}), undefined, (c) => { dip = Math.min(dip, c.heave); thump = Math.max(thump, c.landed ?? 0); bump = Math.max(bump, c.bump); c.landed = c.bump = 0; }); return { dip, thump, bump }; };
  for (let h = 0.25; h < 6; h += 0.037) {
    const speed = Math.sqrt(2 * 9.8 * 1.5 * h); const r = drop(h); const at = `from ${h.toFixed(2)} m, ${speed.toFixed(1)} m/s`;
    assert.ok(r.dip < -0.015, `${at}: the springs give ${(-r.dip * 100).toFixed(1)} cm`);
    if (speed > 7.3) assert.ok(Math.abs(r.thump - speed) < 0.6, `${at}: thump ${r.thump.toFixed(1)}`); else if (speed < 6.7) assert.ok(!r.thump && r.bump > 0.2, `${at}: thump ${r.thump}, bump ${r.bump.toFixed(2)}`);
  }
  assert.ok(drop(3).dip < drop(0.5).dip * 1.5, 'a long drop should go deeper');
});

test('a jump off a ramp ends in a thump, a smooth bridge does not', () => {
  const felt = (ground, speed, secs) => { const v = car('sport', speed); v.y = v.floor = ground(0); const out = { thump: 0, bump: 0, dip: 0, air: 0 }; drive(v, secs, () => ({ keep: speed }), { ...track(), groundHeight: (x, z) => ground(z) }, (c) => { out.thump = Math.max(out.thump, c.landed ?? 0); out.bump = Math.max(out.bump, c.bump); out.dip = Math.min(out.dip, c.heave); out.air = Math.max(out.air, c.y - ground(c.z)); c.landed = c.bump = 0; }); return out; };
  const ramp = (z) => (z > 30 && z < 42 ? (z - 30) * 0.2 : 0);
  for (let speed = 12; speed < 30; speed += 0.7) { const r = felt(ramp, speed, 100 / speed); assert.ok(r.air > 1 && r.thump > 7, `${speed.toFixed(1)} m/s: ${r.air.toFixed(1)} m up, thump ${r.thump.toFixed(1)}`); }
  for (const speed of [10, 20, 30, 40]) { const r = felt((z) => bridgeHeight(z - 100), speed, 200 / speed); assert.ok(!r.thump && !r.bump && r.dip > -0.01, `${speed} m/s over the bridge: ${JSON.stringify(r)}`); }
});

test('a car that appears on a bridge does not bump', () => {
  const bridge = { ...track(), groundHeight: () => 5 }; const v = car('sedan', 12); v.y = 5; let bump = 0;
  drive(v, 0.5, () => ({ keep: 12 }), bridge, (c) => { bump = Math.max(bump, c.bump, c.landed ?? 0, Math.abs(c.heave) * 10); }); assert.ok(bump < 0.01 && v.y === 5, `bump ${bump.toFixed(2)} at height ${v.y}`);
});

test('the edge of a ramp bumps once', () => {
  const edge = { ...track(), groundHeight: (x, z) => (z > 5 ? 0.6 : 0) }; const v = car('sedan', 12); let bumps = 0; drive(v, 1, () => ({ keep: 12 }), edge, (c) => { if (c.bump > 0.25) bumps++; c.bump = 0; }); assert.ok(v.y === 0.6, `at height ${v.y}`); assert.equal(bumps, 1);
});

test('a bicycle that has been over a kerb still comes to rest', () => {
  const kerb = { ...track(), surface: (x, z) => (z < 10 ? S.ROAD : S.WALK), footHeight: (x, z) => (z < 10 ? 0 : 0.12) };
  const v = drive(car('fiets', 5), 6, (t) => (t < 2.5 ? { keep: 5 } : { brake: 1 }), kerb); assert.ok(v.z > 11, 'never got there'); assert.ok(atRest(v), `springs ${v.heaveV.toFixed(2)}`);
});

test('scraping along another car is felt by both', () => {
  const moving = car('sedan', 15); const parked = car('sedan'); parked.x = moving.hx + parked.hx - 0.05;
  for (const pair of [[moving, parked], [parked, moving]]) { moving.scrape = parked.scrape = 0; moving.vz = 15; parked.vz = 0; parked.x = moving.x + moving.hx + parked.hx - 0.05; collideVehicles(...pair, () => {}); assert.ok(moving.scrape > 0.4 && parked.scrape > 0.4, `${moving.scrape.toFixed(2)} and ${parked.scrape.toFixed(2)}`); }
});

test('mounting a kerb bumps each axle once, harder at speed', () => {
  const kerb = { ...track(), surface: (x, z) => (z < 20 ? S.ROAD : S.WALK), footHeight: (x, z) => (z < 20 ? 0 : 0.12) };
  const hits = (speed) => { const out = []; drive(car('sedan', speed), 40 / speed, () => ({ keep: speed }), kerb, (v) => { if (v.bump) { out.push(v.bump); v.bump = 0; } }); return out; };
  assert.equal(hits(14).length, 2);
  assert.ok(Math.max(...hits(14)) > Math.max(...hits(4)) * 1.5);
});

test('grinding along a wall is heard for as long as it lasts', () => {
  const wall = new StaticWorld([{ x: 3, z: 40, hx: 1, hz: 30, top: 9 }]);
  const v = car('sedan', 18); let most = 0;
  drive(v, 1.6, () => ({ steer: -0.5, keep: 18 }), undefined, (c) => { collideStatic(c, wall, () => {}); most = Math.max(most, c.scrape); });
  assert.ok(most > 0.4, `scrape ${most.toFixed(2)}`);
  drive(v, 0.6, () => ({ keep: 18 }));
  assert.equal(v.scrape, 0);
});
