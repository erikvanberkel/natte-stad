// Turns the layout data into meshes.
import * as THREE from 'three';
import { Chunks } from './geo.js';
import { waterMaterial } from './water.js';
import { buildingMeshes } from './buildings.js';
import { buildGround, quays } from './ground.js';
import { LANDMARK, buildShip, container, fence, houses, ramp, turbines } from './landmarks.js';
import { treeMeshes } from './nature.js';
import { signs } from './signs.js';
import { WATER_Y, CURB } from '../world/layout.js';
import { makeRng } from '../core/util.js';

// The part of town with canals.
function reach(city) { const g = city.blocks.filter((b) => b.kind === 'gracht'); return [Math.min(...g.map((b) => b.x0)), Math.min(...g.map((b) => b.z0)), Math.max(...g.map((b) => b.x1)), Math.min(-140, Math.max(...g.map((b) => b.z1)))]; }
// Meshes with userData.near are only drawn when the camera is that close to them, those with userData.far when it is farther away than that.
// art: the painters of the paving, the houses, the trees and the waves. hand: called for everything that is ready, so that its shaders can be translated while the rest is
// being built. Goes in steps: each yields how far the start is and what comes next.
export function* buildCityMeshes(city, solid, q, art, hand) {
  const root = new THREE.Group(); const add = (...list) => { for (const o of list) { root.add(o); hand(o); } };
  const rng = makeRng(77);
  const ch = new Chunks(); const solids = []; const build = (list) => { solids.push(...list.solid); add(...list); }; // solid: what the player bumps into

  yield [0.2, 'Laying the streets, brick by brick']; const pave = art.paving(); const ground = buildGround(city, pave); add(ground);
  yield [0.28, 'Leaning the houses against each other']; build(buildingMeshes(houses(city), solid, q, art.houses()));
  yield [0.34, 'Watering the trees']; build(treeMeshes(city, solid, q, { green: art.green, stain: pave.stain }));
  yield [0.39, 'Mooring the boats'];
  for (const c of city.containers) container(ch.at(c.x, c.z), c);
  for (const f of city.fences) fence(ch.at((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2), f);
  for (const r of city.ramps) ramp(ch.at(r.x, r.z), r);
  const spin = [];
  for (const l of city.landmarks) (LANDMARK[l.kind] ?? (() => {}))(ch.at(l.x, l.z ?? 0), l, rng, ch, spin);
  const low = new Chunks();
  quays(low, city);
  // Quay walls sit below street level, so the street mirror must not see them.
  for (const m of low.meshes(solid)) { m.receiveShadow = true; m.layers.set(1); add(m); }
  turbines(ch);
  for (const m of ch.meshes(solid)) { m.castShadow = true; m.receiveShadow = true; add(m); }

  // One sheet for the river and one for the canals, drawn after the ground so that only what shows is worked out.
  const flat = (x0, z0, x1, z1) => new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const wave = art.waves(); const make = (kind, ...more) => waterMaterial(wave, ground.userData.map, kind, ...more);
  const water = new THREE.Mesh(flat(-1600, -140, 1600, 140), make('RIVER', null, city)); const canals = new THREE.Mesh(flat(...reach(city)), make('CANAL'));
  for (const w of [water, canals]) { w.position.y = WATER_Y; w.layers.set(1); w.renderOrder = 2; add(w); }
  const ponds = city.landmarks.filter((l) => l.kind === 'pond');
  for (const p of ponds) {
    // The shore is worked out in the shader, somewhere inside this disc.
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), make('POND', p)); m.scale.set(p.rx, 1, p.rz); m.position.set(p.x, CURB + 0.03, p.z); m.layers.set(1); add(m);
  }
  add(signs(city));
  const ship = buildShip(solid, root, rng, hand);
  const near = [];
  root.traverse((m) => { const u = m.userData; if (!u.near && !u.far) return; const o = m.isInstancedMesh ? m : m.geometry; o.computeBoundingSphere(); u.ball = o.boundingSphere; near.push(m); });
  return { root, water, ship, near, solids };
}
