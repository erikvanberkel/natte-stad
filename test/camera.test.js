import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { Chase, fovFor } from '../src/render/chase.js';
import { QUALITY, View } from '../src/render/view.js';
import { circleVs } from '../src/sim/collide.js';
import { Game } from '../src/sim/game.js';
import { stick } from '../src/input.js';
import { SPECS } from '../src/sim/vehicle.js';
import { wrapAngle } from '../src/core/util.js';
import { straight } from './places.js';
import { LOOKOUT, clearOf, hull } from '../src/world/lookout.js';

const DEG = 180 / Math.PI;
// A car that has turned by yaw(t) while driving at 15 m/s, as the camera sees it.
const at = (yaw, t, o = {}) => { const speed = o.speed ?? 15; const w = (yaw(t + 0.001) - yaw(t - 0.001)) / 0.002; return { spec: SPECS.sedan, yaw: yaw(t), w, vx: Math.sin(yaw(t)) * speed, vz: Math.cos(yaw(t)) * speed, vf: speed, speed, ax: 0, ay: -w * speed, grounded: true, ...o }; };
const corner = (t) => { const k = Math.min(1, Math.max(0, (t - 0.5) / 1.6)); return (Math.PI / 2) * k * k * (3 - 2 * k); }; // a 90 degree left turn
function film(fps, secs, car, idle = () => 9) {
  const c = new Chase(); let yaw = 0; const out = [];
  for (let i = 1; i <= Math.round(secs * fps); i++) { const t = i / fps; const s = c.update(1 / fps, car(t), yaw, 0.17, idle(t)); yaw = s.yaw; out.push({ t, ...s }); }
  return out;
}

test('the driving camera moves the same at any frame rate', () => {
  const see = (fps) => { const f = film(fps, 4, (t) => at(corner, t)); return [0.8, 1.2, 1.6, 2, 2.5, 3.5].map((t) => f.find((s) => s.t >= t - 1e-6).yaw * DEG); };
  const ref = see(240);
  for (const fps of [20, 30, 60, 144]) see(fps).forEach((y, i) => assert.ok(Math.abs(y - ref[i]) < (fps < 30 ? 2 : 1), `${fps} fps is ${Math.abs(y - ref[i]).toFixed(1)} deg off`));
});

test('it follows through a corner and settles behind the car without swinging past', () => {
  const f = film(60, 5, (t) => at(corner, t));
  const lag = Math.max(...f.map((s) => corner(s.t) - s.yaw)) * DEG;
  assert.ok(lag > 3 && lag < 25, `trails by ${lag.toFixed(0)} deg`);
  assert.ok(Math.max(...f.map((s) => s.yaw)) * DEG < 93, 'swings past');
  assert.ok(Math.abs(f.find((s) => s.t > 3.3).yaw * DEG - 90) < 2, 'still catching up a second later');
});

test('your mouse always wins, and the camera eases back in afterwards', () => {
  assert.ok(film(60, 2, (t) => at(corner, t), () => 0.3).every((s) => s.yaw === 0));
  // Looking 90 degrees sideways, then letting go of the mouse.
  const c = new Chase(); let yaw = 1.57; const seen = [];
  for (let i = 0; i < 180; i++) { yaw = c.update(1 / 60, at(() => 0, 0), yaw, 0.17, 1 + i / 60).yaw; seen.push(yaw); }
  assert.ok(Math.abs(seen[9] - 1.57) * DEG < 3, 'snaps back');
  assert.ok(Math.abs(yaw) * DEG < 4, `still ${(yaw * DEG).toFixed(0)} deg off after three seconds`);
});

test('in a slide it looks where the car is going, not where it points', () => {
  const sideways = () => at(() => 0.5, 0, { vx: 0, vz: 15 });
  const end = film(60, 3, sideways).at(-1).yaw;
  assert.ok(end < 0.25 && end > -0.05, `looks ${(end * DEG).toFixed(0)} deg off the road`);
});

test('it holds still for a parked car and does not flip round when reversing', () => {
  assert.ok(film(60, 2, () => at(() => 1, 0, { speed: 0.5, vf: 0.5 })).every((s) => s.yaw === 0));
  const back = film(60, 3, () => at(() => 0, 0, { vx: 0, vz: -5, vf: -5, speed: 5 })).at(-1).yaw;
  assert.ok(Math.abs(wrapAngle(back)) < 0.05, `turned ${(back * DEG).toFixed(0)} deg`);
});

test('reversing round a bend it keeps up as well as going forwards', () => {
  const trails = (dir) => { const yaw = (t) => 1.5 * t; const f = film(60, 4, (t) => at(yaw, t, { speed: 5, vf: 5 * dir, vx: Math.sin(yaw(t)) * 5 * dir, vz: Math.cos(yaw(t)) * 5 * dir, ay: -1.5 * 5 * dir })); return wrapAngle(yaw(4) - f.at(-1).yaw) * DEG; };
  assert.ok(trails(1) > 10 && trails(1) < 40, `forwards it trails by ${trails(1).toFixed(0)} deg`); assert.ok(Math.abs(trails(-1) - trails(1)) < 2, `${trails(1).toFixed(0)} deg forwards, ${trails(-1).toFixed(0)} in reverse`);
});

test('it drops back under power and closes in under braking', () => {
  const dist = (ax) => film(60, 1.5, () => at(() => 0, 0, { ax })).at(-1).dist;
  assert.ok(dist(8) > dist(0) + 0.2 && dist(-12) < dist(0) - 0.2, `${dist(-12).toFixed(2)} / ${dist(0).toFixed(2)} / ${dist(8).toFixed(2)}`);
});

test('very wide screens do not stretch the edges, ordinary ones are left alone', () => {
  const wide = (deg, aspect) => 2 * Math.atan(Math.tan(fovFor(deg, aspect) / 2 / DEG) * aspect) * DEG;
  for (const deg of [50, 62, 78]) for (const aspect of [4 / 3, 16 / 10, 16 / 9]) assert.equal(fovFor(deg, aspect), deg);
  for (const deg of [50, 62, 70, 78]) { assert.ok(wide(deg, 32 / 9) < 125, `${deg} deg shows ${wide(deg, 32 / 9).toFixed(0)}`); assert.ok(wide(deg, 32 / 9) > wide(deg, 16 / 9) + 10, 'a wide screen should still show more'); }
});

// The camera of the game itself, without a screen.
function eye(aspect = 16 / 9) {
  const game = new Game({}); game.story.intro = false; game.story.chapter = 99; game.population.update = () => {}; game.vehicles = []; game.peds = [];
  const view = Object.assign(Object.create(View.prototype), { game, q: QUALITY.high, cam: new THREE.PerspectiveCamera(62, aspect, 0.12, 2200), mirrorCam: new THREE.PerspectiveCamera(), chase: new Chase(), yaw: 0, pitch: 0.16, idle: 9, shake: 0, fov: 62, t: 0, mode: 'play', cut: true });
  return { game, view, look(yaw, pitch) { view.cut = true; game.player.yaw = yaw; for (let i = 0; i < 40; i++) { view.follow(1 / 60, {}); view.yaw = yaw; view.pitch = pitch; } view.follow(1 / 60, {}); return view.cam.position; } };
}

test('a shot from the hip goes where you look, also with a van right behind her', () => {
  const { game, view, look } = eye(); const at = straight(game.city, 80, 6); const p = game.player;
  for (const type of ['van', 'truck', 'suv', 'sedan']) for (const pitch of [0.05, 0.16, 0.3]) for (const turn of [0, 0.5, -0.5]) {
    game.vehicles = []; const v = game.addVehicle(type, at.x, at.z, at.yaw); v.keep = v.asleep = true; game.board(v); game.leave(); const yaw = Math.atan2(p.x - v.x, p.z - v.z) + turn; look(yaw, pitch);
    const d = view.aimFor(); const off = Math.abs(wrapAngle(Math.atan2(d.x, d.z) - view.facing)) * DEG; assert.ok(off < 12, `beside the ${type} a shot goes ${off.toFixed(0)} deg off`);
  }
});

test('the camera glides along when she gets into a truck and out of it', () => {
  for (const type of ['truck', 'van', 'hatch', 'fiets']) {
    const { game, view, look } = eye(); game.police.update = () => {}; game.trams = []; const at = straight(game.city, 80, 6); const p = game.player; const v = game.addVehicle(type, at.x, at.z, at.yaw); v.keep = true; const z = (v.spec.door?.[1] ?? 0) - 0.1; const x = v.hx + 0.5; Object.assign(p, { x: v.x + v.cos * x + v.sin * z, z: v.z - v.sin * x + v.cos * z, y: 0.12 }); look(at.yaw, 0.16);
    const c = view.cam.position; let last = c.clone(); let most = 0; const go = (secs, keys = {}) => { for (let i = 0; i < secs * 60; i++) { game.step(1 / 60, { mx: 0, my: 0, yaw: view.yaw, ...(i ? {} : keys) }); view.follow(1 / 60, {}); most = Math.max(most, c.distanceTo(last)); last.copy(c); } };
    go(2, { enter: true }); assert.equal(p.vehicle, v, type); go(1.5, { enter: true }); assert.equal(p.vehicle, null, type); assert.ok(most < 0.5, `${type}: the camera jumps ${most.toFixed(2)} m`);
  }
});

test('with a house or a quay right behind her the camera does not stand in it', () => {
  const { game, look } = eye(32 / 9); const { city, world, player: p } = game; let s = 11; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647); const near = []; let walls = 0; let quays = 0;
  for (let i = 0; i < 200000 && walls + quays < 600; i++) {
    const swim = walls >= 400; const x = -460 + R() * 920; const z = swim ? -100 + R() * 200 : -490 + R() * 980; const wet = city.wet.at(x, z); if (swim ? wet < 0.1 || wet > 0.8 : city.isWater(x, z)) continue;
    world.query(x, z, 1.2, near); const house = (c, r) => (c.kind ?? 'building') === 'building' && circleVs(x, z, r, c); if (near.some((c) => c.kind !== 'edge' && circleVs(x, z, 0.36, c)) || (!swim && !near.some((c) => house(c, 0.7)))) continue;
    Object.assign(p, { x, z, y: swim ? -2.6 : city.footHeight(x, z), swim, vx: 0, vz: 0 }); const c = look(R() * 6.283, 0.05 + R() * 0.25); if (swim) quays++; else walls++;
    if (swim) assert.ok(c.y > 0 || city.wet.at(c.x, c.z) > 0, `in the quay at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`); else { world.query(c.x, c.z, 0.5, near); assert.ok(!near.some((o) => (o.kind ?? 'building') === 'building' && o.top > c.y && circleVs(c.x, c.z, 0.05, o)), `in a house at ${c.x.toFixed(1)}, ${c.z.toFixed(1)}`); }
  }
  assert.ok(walls > 300 && quays > 100, `${walls} walls and ${quays} quays`);
});

test('up the lookout tower the camera stays out of the wall, the floor and the roof, and so it does beside someone who falls', () => {
  for (const aspect of [16 / 9, 32 / 9]) {
    const { game, look } = eye(aspect); const p = game.player; let s = 5; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647);
    for (let i = 0; i < 3000; i++) {
      const falls = i % 3 === 0; const a = R() * 6.283; const y = falls ? 3 + R() * 85 : LOOKOUT.floor; const r = falls ? hull(y) + p.r + R() * 4 : LOOKOUT.inner + p.r + R() * (LOOKOUT.rail - LOOKOUT.inner - 2 * p.r); Object.assign(p, { x: LOOKOUT.x + Math.sin(a) * r, z: LOOKOUT.z + Math.cos(a) * r, y, airborne: falls, vx: 0, vz: 0 });
      const [yaw, pitch] = [R() * 6.283, -0.75 + R() * 1.95]; const c = look(yaw, pitch); const where = `she at ${r.toFixed(1)} m out and ${y.toFixed(1)} up, looks ${(yaw - a).toFixed(1)}, ${pitch.toFixed(1)}: camera at ${Math.hypot(c.x - LOOKOUT.x, c.z - LOOKOUT.z).toFixed(2)} out and ${c.y.toFixed(2)} up`;
      assert.ok(clearOf(c.x, c.y, c.z) > 0.1, where); if (!falls) assert.ok(c.y > LOOKOUT.floor + 0.3, where);
    }
  }
});

test('a rocket goes off against a tower, however high it hits', () => {
  const { game } = eye(); const { city, world, player: p } = game; game.vehicles = []; game.peds = []; const high = city.buildings.filter((b) => b.poly && b.y > 1 && b.y < 10 && b.h > 12); let shots = 0; let booms = []; game.explode = (...at) => booms.push(at);
  for (const b of high) b.poly.forEach((a, i) => {
    const c = b.poly[(i + 1) % b.poly.length]; const l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 6) return; const [mx, mz] = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]; const out = Math.sign((mx - b.x) * (c[1] - a[1]) - (mz - b.z) * (c[0] - a[0])); const [nx, nz] = [((c[1] - a[1]) / l) * out, ((a[0] - c[0]) / l) * out];
    const y = Math.min(b.y + b.h / 2, 24); const from = [mx + nx * 16, 1.45, mz + nz * 16]; const d = [mx - from[0], y - from[1], mz - from[2]]; const far = Math.hypot(...d); const near = [];
    const clear = Array.from({ length: 46 }, (_, k) => 0.02 + k * 0.02).every((t) => { const [x, h, z] = from.map((v, k) => v + d[k] * t); world.query(x, z, 0.4, near); return !near.some((o) => h < o.top + 1.5 && circleVs(x, z, 0.4, o)); }); if (!clear || city.isWater(from[0], from[2])) return;
    Object.assign(p, { x: from[0], y: 0, z: from[2] }); p.ammo.pijl = 9; p.aim = { x: d[0] / far, y: d[1] / far, z: d[2] / far }; game.shots = []; booms = []; game.fireRocket(); for (let k = 0; k < 200 && !booms.length; k++) game.updateShots(1 / 60);
    shots++; assert.ok(booms.length && Math.hypot(booms[0][0] - mx, booms[0][2] - mz) < 2.5, `a rocket flies into the tower at ${b.x.toFixed()}, ${b.z.toFixed()}`);
  });
  assert.ok(shots > 20, `only ${shots} shots`);
});

test('a gamepad stick starts from zero at the edge of its dead zone', () => {
  assert.equal(stick(0.15), 0, 'a worn stick that does not quite come back would take over from the keyboard'); assert.equal(stick(-0.15), 0);
  assert.ok(stick(0.18) > 0 && stick(0.18) < 0.05, `jumps to ${stick(0.18)}`);
  assert.equal(stick(1), 1); assert.equal(stick(-1), -1);
  assert.ok(stick(0.5) > 0.35 && stick(0.5) < 0.5);
});
