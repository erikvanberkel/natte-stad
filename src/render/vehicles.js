// Draws every vehicle. All vehicles of a type are one instanced mesh per level of detail; the materials in paint.js do the rest.
import * as THREE from 'three';
import { smooth, wrapAngle } from '../core/util.js';
import { U } from './materials.js';
import { carMaterial, glassMaterial, shadeMaterial, slimMaterial } from './paint.js';
import { crumple, dentRow, freeRow, wheelSize } from './dents.js';
import { angle } from '../sim/doors.js';
import { car } from './cars.js';
import { truck } from './trucks.js';
import { bike } from './bikes.js';
import { bellows, tram } from './tram.js';
import { beamMesh } from './heli.js';
export { heliMesh } from './heli.js';

const M = new THREE.Matrix4(); const Q = new THREE.Quaternion(); const E = new THREE.Euler(0, 0, 0, 'YXZ'); const P = new THREE.Vector3(); const ONE = new THREE.Vector3(1, 1, 1); const C = new THREE.Color(); const SLIM = slimMaterial(); const VIEW = new THREE.Frustum(); const BALL = new THREE.Sphere();
const TYPES = { hatch: car, sedan: car, estate: car, suv: car, sport: car, taxi: car, limo: car, wacht: car, van: car, wachtbus: car, truck, spuit: truck, fiets: bike, bakfiets: bike };
const LIMITS = [100, 32, 12]; const CLEAR = 14; // metres from which on a simpler model will do, and up to where a window is always real glass
const LAMPS = { front: 0, rear: 1, blue: 2 }; // see car() in cars.js
const CAB = { van: 0.2, truck: 1.6, spuit: 1.7 }; // behind this z their sides have no windows
const SHADE = 110; // and how far away a vehicle out of sight can still throw a shadow into view
// What the shaders know of a vehicle: name, how many numbers, and where they start (see paint.js).
const STATE = [['instanceMatrix', 16, 0], ['iPaint', 4, 16], ['iLamp', 4, 20], ['iMove', 4, 24], ['iMore', 4, 28], ['iSize', 4, 32], ['iDoor', 4, 36]]; const WIDE = 40;
const state = (...more) => { const data = new Float32Array(WIDE); const part = (i) => data.subarray(i, i + 4); const matrix = new THREE.Matrix4(); matrix.elements = data.subarray(0, 16); data.set(more, 28); return { data, matrix, d: 0, last: 0, own: false, paint: part(16), lamp: part(20), move: part(24), more: part(28), door: part(36) }; };

// Meshes that share their instances: list[from] up to list[to].
class Level {
  constructor(scene, parts) { this.max = 8; this.meshes = parts.map(([geometry, material, order, layer]) => { const o = new THREE.InstancedMesh(geometry, material, 0); o.frustumCulled = false; o.receiveShadow = true; o.renderOrder = order; o.layers.set(layer); scene.add(o); return o; }); }
  show(list, from, to) { this.list = list; this.from = from; this.n = to - from; for (const o of this.meshes) { o.visible = this.n > 0; o.count = this.n; } }
}
// One shape and everything that has it. The simplest model also stands in for all the others in the shadow map and in the wet street, where nobody can tell.
// Near ones are drawn first, before houses and streets get their colours: what they cover then costs nothing.
class Fleet {
  constructor(view, scene, build, lods) {
    this.list = []; this.far = this.seen = 0; this.limits = LIMITS.slice(4 - lods).map((m, i) => Math.max(m * view.q.detail, i === 1 ? CLEAR : 0)); // levels: the simplest first
    this.levels = Array.from({ length: lods }, (_, i) => { const s = build(lods - 1 - i); this.lamps = s.lamps; this.hinge = s.hinge; const parts = [[s.solid.build(), carMaterial(), -0.3 - i / 100, i ? 1 : 0]]; if (s.glass?.size) parts.push([s.glass.build(), glassMaterial(), 2, 1]); return new Level(scene, parts); });
    const all = this.levels[0].meshes[0]; all.castShadow = true; all.customDepthMaterial = SLIM; all.onBeforeShadow = () => { all.count = this.list.length; };
    all.onBeforeRender = (r, s, camera) => { if (camera.layers.isEnabled(1)) { view.camera = camera; all.count = this.far; } else all.count = this.seen; };
  }
  sort() {
    const { list, limits, levels } = this; const most = limits.length; const ends = Array(most + 1).fill(0); for (const o of list) { // no change of model until one is well past the limit, or it would go to and fro in front of whoever drives behind it
      o.step = o.own ? most : limits.filter((m, i) => o.d < (o.last > i ? m * 1.15 : m)).length; if (o.seen) ends[o.last = o.step]++; else o.step = most + 1;
    }
    list.sort((a, b) => a.step - b.step || (levels[a.step]?.meshes.length > 1 ? b.d - a.d : a.d - b.d)); for (let i = 1; i <= most; i++) ends[i] += ends[i - 1]; // where there is glass the far ones first, so that glass in front covers it; those out of sight last
    [this.far] = ends; this.seen = ends[most]; levels.forEach((l, i) => l.show(list, i ? ends[i - 1] : 0, i ? ends[i] : list.length));
  }
}

// No paint is quite black, and none so white that sunlight on it leaves nothing to see of its shape.
const coat = (hex, out) => { C.set(hex).toArray(out); for (let i = 0; i < 3; i++) out[i] = 0.012 + out[i] * (0.98 - 0.22 * out[i]); };
// Greys, blues and greens have metal in the paint; white, yellow, red and orange do not.
const metallic = (c) => { const { h, s, l } = c.getHSL({}); return l < 0.7 && (s < 0.3 || (h > 0.25 && h < 0.85)); };

// Which indicators a car needs on the way that its driver has in mind: 1 left, 2 right, and both while it stands there with a dent.
function signals({ ai, driver, dents, speed, yaw, spec }) {
  const p = driver && !spec.bike && ai?.pts; if (!p) return 0; if (dents.length && speed < 0.5) return 3; const at = p[ai.i].s; const way = (i) => Math.atan2(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z);
  let k = Math.max(1, ai.i - 12); while (k < p.length - 1 && !(p[k].stop && p[k].s > at - 18)) k++; let e = k; while (e < p.length - 1 && p[e].s < p[k].s + 18) e++; // the crossing, and past the bend that begins there
  const bend = wrapAngle(way(e) - way(k)); return p[k].s > at + 30 || Math.abs(bend) < 0.6 || Math.abs(wrapAngle(way(e) - yaw)) < 0.3 ? 0 : bend > 0 ? 1 : 2;
}

export class VehicleView {
  constructor(scene, q) {
    this.q = q; this.map = new Map(); this.trams = []; this.camera = null; // the one that the last picture was made with
    const fleet = (type, build, lods) => [type, new Fleet(this, scene, build, lods)]; this.fleets = new Map([...Object.entries(TYPES).map(([type, build]) => fleet(type, (lod) => build(type, lod), build === bike ? 3 : 4)), ...['end', 'middle'].map((k) => fleet(k, (lod) => tram(k, lod), 4)), fleet('bellows', bellows, 2)]);
    this.ground = []; this.shade = new Level(scene, [[new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shadeMaterial(), 1, 1]]); // the dark patch under each of them
    this.levels = [...[...this.fleets.values()].flatMap((f) => f.levels), this.shade]; this.data = null; this.beam = beamMesh(); scene.add(this.beam); this.search = { lamp: new THREE.Vector3(), spot: new THREE.Vector3() };
  }
  // Where the body of this vehicle is drawn, leaning and bouncing included. Undefined when nobody can see who is in it: far away windows are only painted.
  frame(v) { const o = this.map.get(v); return o && (v.spec.bike || o.own || (o.seen && o.last > 1)) ? o.body : undefined; }
  // Where the lamp of this name is, on the left (1) or the right (-1): 'front', 'rear' or 'blue'. Undefined when it is broken or there is none. The next answer overwrites this one.
  lamp(v, name, side) {
    const o = this.map.get(v); const p = this.fleets.get(v.type).lamps[LAMPS[name]]; if (!o || !p) return undefined; const i = LAMPS[name] * 2 + (side < 0 ? 1 : 0); if (i < 4 && o.broken >> i & 1) return undefined; // from the fourth bit on they are windows
    const [x, y, z] = o.moved?.[i] ?? [0, 0, 0]; return P.set(p[0] * (side || 1) + x, p[1] + y, p[2] + z).applyMatrix4(o.body);
  }
  // Is an indicator burning on this side?
  blinks(v, side) { const o = this.map.get(v); return !!o && !v.siren && (o.lamp[2] >> (side > 0 ? 0 : 1) & 1) === 1; }
  // Lamps move with the bodywork, and a hard knock breaks them, or a window. shift: see crumple.
  bend(v, o, hits, shift) {
    o.broken = 0; for (const { x, z, p } of hits) { const beside = Math.abs(z) / v.spec.l <= Math.abs(x) / v.spec.w; if (p > 0.3 && !(beside && z < CAB[v.type])) o.broken |= 16 << (beside ? (x < 0 ? 2 : 3) : z > 0 ? 0 : 1); }
    o.moved = shift && this.fleets.get(v.type).lamps.flatMap((p) => [1, -1].map((side) => p && shift([p[0] * side, p[1], p[2]]))); o.moved?.slice(0, 4).forEach((m, i) => { if (m[3] > 0.5) o.broken |= 1 << i; });
  }
  // size: width, length, how dark the ground under it is, and height.
  show(type, o, far, size = [0, 3, 0, 1]) {
    const e = o.matrix.elements; o.seen = !this.camera || VIEW.intersectsSphere(BALL.set(P.set(e[12], e[13] + 1, e[14]), size[1] * 0.5 + 1.6)); if (!o.seen && far > SHADE) return;
    o.d = far; o.data.set(size, 32); o.data[34] *= 1 - smooth(60, SHADE, far / this.q.detail); this.fleets.get(type).list.push(o); if (o.data[34] && o.seen) this.ground.push(o);
  }
  update(game, dt, time, eye) {
    for (const [v, o] of this.map) if (v.gone || !game.vehicles.includes(v)) { if (o.row) freeRow(o.row); this.map.delete(v); }
    if (this.camera) { this.camera.updateMatrixWorld(); VIEW.setFromProjectionMatrix(M.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse)); }
    for (const f of this.fleets.values()) f.list.length = 0; this.ground.length = 0; const flash = Math.floor(time * 7) % 2 ? 1 : 2; const night = U.night.value;
    for (const v of game.vehicles) {
      let o = this.map.get(v); if (!o) { this.map.set(v, o = { ...state((v.id * 0.381966) % 1), body: new THREE.Matrix4(), lift: 0, lean: null, color: null, worn: 0, row: 0, broken: 0, moved: null, tilt: [(v.id * 0.618) % 1 - 0.5, (v.id * 0.283) % 1 - 0.5] }); o.lamp[3] = v.spec.bike ? 0 : v.spec.w / 2 - 0.1; const { hinge } = this.fleets.get(v.type); if (hinge) o.door.set(hinge, 2); }
      const { bike } = v.spec; const gone = v.wreck; const worn = v.dents.length + (gone ? 99 : 0);
      if (o.color !== v.color) { o.color = v.color; coat(v.color, o.paint); o.metal = metallic(C) ? 2 : 0; o.worn = -1; }
      if (o.worn !== worn) { o.worn = worn; const hits = v.dents; const hurt = gone || hits.length > 0; if (hurt && !o.row) o.row = dentRow(); o.more[2] = hurt ? o.row : 0; this.bend(v, o, hits, hurt && o.row ? crumple(o.row, v, hits) : null); }
      const kerb = v.grounded && !v.held && !v.sunk ? game.city.footHeight(v.x, v.z) - game.city.groundHeight(v.x, v.z) : 0; o.lift += (kerb - o.lift) * Math.min(1, 16 * dt);
      const shake = v.driver && !bike ? Math.sin(time * 40 + v.id) * 0.003 : 0; const lean = v.driver || !v.asleep ? v.lean : 0.16; o.lean = o.lean === null || v.driver ? lean : o.lean + (lean - o.lean) * Math.min(1, 8 * dt); // on its stand, not in one go
      // Wheels stand on the ground; the body leans, dives and bounces above them.
      P.set(v.x, v.y + o.lift + shake, v.z); o.matrix.compose(P, Q.setFromEuler(E.set(v.pitch, v.yaw, bike ? o.lean : 0)), ONE); if (bike) o.body.copy(o.matrix);
      else { // a burnt-out one has no tyres left and stands askew
        o.move[0] = v.heave - (gone ? 0.24 * wheelSize(v.spec.h) : 0); o.move[1] = v.dive + (gone ? 0.02 * o.tilt[0] : 0); o.move[2] = v.roll + (gone ? 0.05 * o.tilt[1] : 0); P.y += o.move[0]; o.body.compose(P, Q.setFromEuler(E.set(v.pitch + o.move[1], v.yaw, o.move[2])), ONE);
      }
      const lit = v.driver && v.alive && !v.wreck; const brake = v.driver && (v.brake > 0.05 || v.hand) && !v.wreck; o.paint[3] = o.metal + (v.own ? 1 : 0) - (v.siren ? 4 : 0);
      o.lamp[0] = lit ? 0.25 + 0.75 * night : 0; o.lamp[1] = (lit ? 0.15 + 0.5 * night : 0) + (brake ? 1 : 0); o.lamp[2] = (v.siren && !v.wreck ? flash : lit && (time * 1.4 + o.more[0]) % 1 < 0.55 ? signals(v) : 0) + (lit && v.vf < -0.4 ? 4 : 0) + o.broken * 8; o.own = v === game.player.vehicle;
      o.door[0] = angle(v.openL); o.door[1] = angle(v.openR); o.move[3] = v.steerAngle; o.more[1] = v.wreck ? 2 : v.own ? 0.3 : 0.25 + 0.6 * ((v.id * 0.7548) % 1); o.more[3] = v.wheelSpin;
      this.show(v.type, o, Math.hypot(v.x - eye.x, v.y - eye.y, v.z - eye.z), [bike ? 0.4 : v.spec.w, v.spec.l, v.held || (!v.grounded && v.y > 0.5) ? 0 : bike ? 0.45 : 0.9, v.spec.h]);
    }
    game.trams.forEach((t, n) => this.tram(t, this.trams[n] ??= t.cars.map((_, k) => [state((n * 0.37 + k * 0.29 + 0.1) % 1, 0.25), state(), k]), eye, night));
    // The searchlight: from its lamp to the spot that effects.js paints on the ground.
    const h = game.police.heli; const p = game.player; const { lamp, spot } = this.search; this.beam.visible = !!h?.lit && night > 0.02;
    if (h) { spot.set(p.x + Math.sin(time) * 0.8, Math.max(0, p.y), p.z + Math.sin(time * 0.7) * 0.6); lamp.set(h.x + Math.sin(h.yaw) * 1.68, h.y - 1.49, h.z + Math.cos(h.yaw) * 1.68); this.beam.position.copy(lamp); this.beam.scale.z = lamp.distanceTo(spot); this.beam.lookAt(spot); }
    for (const f of this.fleets.values()) f.sort(); this.shade.show(this.ground, 0, this.ground.length); this.send();
  }
  // Everything goes to the graphics card in one piece, once per frame: a hundred small pieces cost more time there than drawing the vehicles.
  send() {
    const { levels } = this;
    if (!this.data || levels.some((l) => l.n > l.max)) {
      let size = 0; for (const l of levels) { if (l.n > l.max) l.max = l.n * 2; l.start = size; size += l.max; } this.data = new THREE.InstancedInterleavedBuffer(new Float32Array(size * WIDE), WIDE).setUsage(THREE.DynamicDrawUsage);
      for (const l of levels) for (const o of l.meshes) { o.dispatchEvent({ type: 'dispose' }); for (const [name, n, at] of STATE) { const a = new THREE.InterleavedBufferAttribute(this.data, n, l.start * WIDE + at); if (at) o.geometry.setAttribute(name, a); else o.instanceMatrix = a; } }
    }
    for (const l of levels) for (let i = 0; i < l.n; i++) this.data.array.set(l.list[l.from + i].data, (l.start + i) * WIDE); this.data.needsUpdate = true;
  }
  tram(t, parts, eye, night) {
    for (const [o, fold, k] of parts) {
      const c = t.cars[k]; if (c.hidden) continue; const back = k === 2; const next = t.cars[k + 1]; coat(0xe9e4d6, o.paint); o.lamp[0] = back ? 0 : 0.25 + 0.75 * night; o.lamp[1] = back ? 0.4 + 0.4 * night : 0;
      o.matrix.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(back ? -c.pitch : c.pitch, c.yaw + (back ? Math.PI : 0), 0)), ONE); this.show(k === 1 ? 'middle' : 'end', o, Math.max(0, P.distanceTo(eye) - 5), [2.44, 10, 0.95, 3.2]);
      if (!next || next.hidden) continue; const bend = wrapAngle(c.yaw - next.yaw); const end = (q, s) => [q.x + s * Math.sin(q.yaw) * 5, q.y - s * Math.sin(q.pitch) * 5, q.z + s * Math.cos(q.yaw) * 5]; const [a, b] = [end(c, -1), end(next, 1)]; const yaw = next.yaw + bend / 2;
      // The folds stand halfway, share the bend and reach from one end to the other: sections come closer and move apart in curves.
      fold.move[3] = bend; fold.lamp[0] = Math.max(0.05, ((a[0] - b[0]) * Math.sin(yaw) + (a[2] - b[2]) * Math.cos(yaw)) / 2 + 0.02) / 0.3; fold.lamp[1] = c.pitch - next.pitch;
      fold.matrix.compose(P.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), Q.setFromEuler(E.set((c.pitch + next.pitch) / 2, yaw, 0)), ONE); this.show('bellows', fold, P.distanceTo(eye));
    }
  }
}
