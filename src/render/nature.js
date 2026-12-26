// Everything that grows: which plant stands where. How they look is up to grow.js, how they are drawn to thicket.js.
import * as THREE from 'three';
import { S } from '../world/surface.js';
import { clamp, lerp } from '../core/util.js';
import { Claims, Yard, gardens } from './gardens.js';
import { Skins } from './bark.js';
import { grow, SPECIES } from './grow.js';
import { lawn } from './lawn.js';
import { Foliage } from './leaves.js';
import { parks } from './parks.js';
import { blockAt } from './places.js';
import { Thicket } from './thicket.js';
import { rich } from './thrift.js';

// The pictures of leaves and bark: stacks of textures that are empty until the first plant is about to be drawn. Given a renderer, the driver gets what
// paints them right away and translates it while the city is drawn up.
export function pictures(q, renderer) {
  const size = rich(q) ? 512 : 256; const foliage = new Foliage(size); const skins = new Skins(size);
  if (renderer) {
    const flat = new THREE.PlaneGeometry().deleteAttribute('normal'); const all = new THREE.Group(); for (const m of [...foliage.painters, ...skins.painters]) all.add(new THREE.Mesh(flat, m));
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(foliage.leafTarget, 0); renderer.compile(all, new THREE.Camera()); renderer.setRenderTarget(was); flat.dispose();
  }
  let done = false; return { foliage, skins, paint: (r) => { if (done) return; done = true; foliage.paint(r); skins.paint(r); } };
}

// stain: the slow noise that colours the ground, so that the blades of grass on it can follow; without it the lawn has one colour.
export function treeMeshes(city, q, { green = pictures(q), stain } = {}) {
  const { foliage, skins, paint } = green; const thicket = new Thicket(grow(), foliage, skins, q);
  for (const t of city.trees) plantTree(city, thicket, t);
  const tools = { city, thicket, yard: new Yard(skins), claims: new Claims(city) }; gardens(tools); parks(tools); const built = tools.yard.meshes(q.detail); thicket.settle();
  for (const m of [...thicket.group.children, ...built]) m.onBeforeRender = paint;
  const out = [thicket.group, ...built]; if (q.detail > 0.5) out.push(lawn(city, tools.claims, foliage, thicket.sun, stain, q)); out.solid = tools.yard.solid; return out;
}

// A number between 0 and 1 for a place, that changes gradually: trees of a kind stand together.
const patch = (x, z, size, k) => 0.5 + 0.25 * (Math.sin(x / size + k * 7.1 + 1.3 * Math.sin(z / size + k * 3.3)) + Math.sin(z / size * 1.27 + k * 5.7 + 1.1 * Math.sin(x / size * 0.83 + k)));
const pick = (list, r) => { let sum = 0; for (const v of Object.values(list)) sum += v; r *= sum; for (const [k, v] of Object.entries(list)) if ((r -= v) < 0) return k; return Object.keys(list)[0]; };

// The species of a tree goes with its place: one kind per street, planes on squares, willows and alders at the water, the big ones in the park.
function species(city, t, block, ground) {
  const r = (t.seed * 9973) % 1; const kind = block?.kind; const shore = -city.wet.at(t.x, t.z); const by = (list, size = 26) => pick(list, clamp(patch(t.x, t.z, size, 1) * 0.6 + r * 0.4, 0, 0.999));
  if (ground === S.WALK) { const { e } = city.nearestEdge(t.x, t.z); const s = e.street; if (shore < 5) return r < 0.88 ? 'elm' : 'lime'; if (s.kind === 'tram') return 'plane'; const k = city.streets.indexOf(s); return (s.kind === 'main' ? ['lime', 'elm', 'plane', 'lime'] : ['elm', 'lime', 'maple', 'elm', 'birch'])[(k * 7 + 3) % (s.kind === 'main' ? 4 : 5)]; }
  const pond = city.landmarks.find((l) => l.kind === 'pond'); const bank = pond ? Math.hypot((t.x - pond.x) / pond.rx, (t.z - pond.z) / pond.rz) : 9;
  if (kind === 'park') return bank < 1.55 ? pick({ willow: 0.6, alder: 0.3, birch: 0.1 }, r) : by({ chestnut: 0.24, oak: 0.28, beech: 0.26, birch: 0.1, lime: 0.12 }, 21);
  if (kind === 'rondeel') return by({ chestnut: 0.4, lime: 0.35, beech: 0.25 }, 17);
  if (kind === 'zuid') return pick({ birch: 0.3, cherry: 0.38, maple: 0.32 }, r);
  if (kind === 'spriet') return by({ birch: 0.4, maple: 0.3, oak: 0.3 }, 14);
  if (kind === 'oud') return t.s > 1 ? by({ lime: 0.4, chestnut: 0.25, maple: 0.35 }, 15) : pick({ birch: 0.3, cherry: 0.3, maple: 0.25, lime: 0.15 }, r);
  if (kind === 'gracht' || kind === 'kerk') return shore < 5 ? (r < 0.9 ? 'elm' : 'willow') : by({ lime: 0.6, chestnut: 0.4 }, 12);
  if (kind === 'teil') return pick({ alder: 0.6, maple: 0.4 }, r);
  if (!block) return ground === S.GRASS ? pick({ alder: 0.45, poplar: 0.35, willow: 0.2 }, r) : 'elm';
  return kind === 'kop' ? by({ plane: 0.6, lime: 0.4 }, 40) : 'plane';
}

// How close the nearest wall is, and in which direction.
function nearestWall(city, x, z, reach) {
  let best = [0, 0, reach]; for (let k = 0; k < 20; k++) { const a = (k / 20) * 2 * Math.PI; const dx = Math.sin(a); const dz = Math.cos(a); for (let d = 0.5; d < best[2]; d += 0.5) if (city.surface(x + dx * d, z + dz * d) === S.BUILDING) { best = [dx, dz, d]; break; } } return best;
}

// Metres above the ground below which nothing hangs, where a crown of this size reaches over places where people walk and ride.
const OVER = { [S.WALK]: 3.4, [S.ROAD]: 3.4, [S.BIKE]: 3.4, [S.PARKING]: 3.4, [S.PLAZA]: 2.7 };
function clearance(city, x, z, reach) {
  let most = 0; for (let k = 0; k < 24; k++) for (const d of [0.35, 0.7, 1]) most = Math.max(most, OVER[city.surface(x + Math.sin(k * 0.2618) * reach * d, z + Math.cos(k * 0.2618) * reach * d)] ?? 0); return most;
}
// Draws a crown in until it no longer reaches into a house, for trees in a corner or between two of them.
function prune(city, t) {
  const c = Math.cos(t.yaw); const s = Math.sin(t.yaw); const [wx, wz, share] = t.wall;
  const into = () => t.P.sprays.some((q) => { const x = c * q.c[0] * t.sx + s * q.c[2] * t.sz; const z = c * q.c[2] * t.sz - s * q.c[0] * t.sx; const back = Math.max(0, x * wx + z * wz) * (1 - share); return city.surface(t.x + x - wx * back, t.z + z - wz * back) === S.BUILDING; });
  for (let k = 0; k < 8 && into(); k++) { t.sx *= 0.94; t.sz *= 0.94; t.k *= 0.97; }
}

function plantTree(city, thicket, t) {
  const block = blockAt(city, t.x, t.z); const ground = city.surface(t.x, t.z); let kind = species(city, t, block, ground); if (ground !== S.GRASS && SPECIES[kind].clear < 2.7) kind = 'lime'; const s = SPECIES[kind]; const r = (k) => (t.seed * 7717 * k + k * 0.317) % 1;
  const wide = 2 + 1.55 * t.s; const size = clamp(wide / s.wide, 0.62, 1.3) * lerp(0.93, 1.07, r(1.3)); // Over paving the lowest twigs stay clear of heads and vans.
  const tall = Math.max(size * lerp(0.92, 1.1, r(2.7)), ground === S.GRASS ? 0 : 3.55 / s.clear); const [dx, dz, room] = nearestWall(city, t.x, t.z, 8);
  // Some are ahead of the others, and a few have lost half their leaves.
  const stage = clamp(s.turn[1] + (r(3.1) - 0.5) * 0.56 + (patch(t.x, t.z, 60, 4) - 0.5) * 0.24, 0.05, 0.92); const bare = r(5.3) < 0.14 ? lerp(0.3, 0.6, r(6.7)) : 1;
  const tree = thicket.add(kind, t.x, ground === S.ROAD || ground === S.PARKING ? 0 : 0.12, t.z, { size: [size, tall, size], leaf: size, yaw: r(4.9) * 6.283, seed: r(1.9), stage: bare < 1 ? Math.min(0.95, stage + 0.2) : stage, full: bare, wall: [dx, dz, clamp((room - 0.6) / (s.wide * size + 0.35), 0.34, 1)], lift: clearance(city, t.x, t.z, s.wide * size * 1.1) }); if (room < tree.P.reach * size + 0.5) prune(city, tree);
}
