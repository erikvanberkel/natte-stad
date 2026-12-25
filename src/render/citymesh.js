// Turns the layout data into meshes.
import * as THREE from 'three';
import { Chunks } from './geo.js';
import { waterMaterial } from './materials.js';
import { building } from './buildings.js';
import { buildGround, buildMarks, quays } from './ground.js';
import { LANDMARK, buildShip, container, dyke, fence, ramp } from './landmarks.js';
import { tree } from './nature.js';
import { signs } from './signs.js';
import { RIVER, WATER_Y, CURB } from '../world/layout.js';
import { makeRng } from '../core/util.js';

export function buildCityMeshes(city, solid) {
  const root = new THREE.Group();
  const rng = makeRng(77);
  const ch = new Chunks();

  root.add(buildGround(city));
  buildMarks(city, root);
  for (const b of city.buildings) building(ch.at(b.x, b.z), b, rng);
  for (const t of city.trees) tree(ch.at(t.x, t.z), t);
  for (const c of city.containers) container(ch.at(c.x, c.z), c);
  for (const f of city.fences) fence(ch.at((f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2), f);
  for (const r of city.ramps) ramp(ch.at(r.x, r.z), r);
  const spin = [];
  for (const l of city.landmarks) (LANDMARK[l.kind] ?? (() => {}))(ch.at(l.x, l.z ?? 0), l, rng, ch, spin);
  const low = new Chunks();
  quays(low, city);
  // Quay walls sit below street level, so the street mirror must not see them.
  for (const m of low.meshes(solid)) { m.receiveShadow = true; m.layers.set(1); root.add(m); }
  dyke(ch);
  for (const m of ch.meshes(solid)) { m.castShadow = true; m.receiveShadow = true; root.add(m); }

  const water = new THREE.Mesh(new THREE.PlaneGeometry(2600, RIVER * 2).rotateX(-Math.PI / 2), waterMaterial());
  water.position.y = WATER_Y;
  water.layers.set(1);
  root.add(water);
  const ponds = city.landmarks.filter((l) => l.kind === 'pond');
  for (const p of ponds) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), water.material);
    m.scale.set(p.rx, 1, p.rz); m.position.set(p.x, CURB + 0.03, p.z); m.layers.set(1);
    root.add(m);
  }
  root.add(signs(city));
  return { root, water, ship: buildShip(solid, root, rng) };
}
