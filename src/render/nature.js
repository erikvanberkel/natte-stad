// Trees.
import { Chunks } from './geo.js';

export function treeMeshes(city, solid) {
  const ch = new Chunks();
  for (const t of city.trees) tree(ch.at(t.x, t.z), t);
  return ch.meshes(solid).map((m) => { m.castShadow = true; m.receiveShadow = true; return m; });
}

const LEAVES = [0x4f6b34, 0x6b7a35, 0xa8752c, 0x8c4f28, 0x3f5c38, 0xb08a34];
function tree(g, t) {
  const s = t.s; const k = Math.floor(t.seed * 997);
  const c = LEAVES[k % LEAVES.length];
  g.cyl(t.x, 0, t.z, 0.2 * s + 0.06, 0.12 * s, 3 * s, 5, { color: 0x3f342b });
  g.ball(t.x, 4.3 * s, t.z, 1.75 * s, { color: c }, 1.05, 1);
  g.ball(t.x + Math.sin(k) * 0.9 * s, 5.5 * s, t.z + Math.cos(k) * 0.9 * s, 1.15 * s, { color: c, shade: 1.16 }, 1, 0);
  g.ball(t.x - Math.sin(k) * 1 * s, 3.9 * s, t.z - Math.cos(k) * 0.8 * s, 1.05 * s, { color: c, shade: 0.84 }, 1, 0);
}
