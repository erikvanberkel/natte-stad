// Streets, pavements, painted lines, rails and quays.
import * as THREE from 'three';
import { Geo } from './geo.js';
import { groundMaterial } from './materials.js';
import { S, RIVER, CURB, WORLD, bridgeHeight } from '../world/layout.js';

const GROUND = {
  [S.ROAD]: [0x3b3e42, 0], [S.BIKE]: [0x8c4238, 1], [S.WALK]: [0x8f8f8a, 2], [S.PLAZA]: [0x8d7f72, 5],
  [S.GRASS]: [0x4c6137, 3], [S.YARD]: [0x7d7d78, 4], [S.BUILDING]: [0x6a6a66, 4], [S.TRAM]: [0x55585a, 0], [S.PARKING]: [0x44474b, 0],
};
const HIGH = new Set([S.WALK, S.PLAZA, S.GRASS, S.YARD, S.BUILDING, S.PARKING]);

// ---- ground: greedy rectangles over the raster ----
export function buildGround(city) {
  const { W, H, raster } = city;
  const used = new Uint8Array(W * H);
  const P = []; const N = []; const C = []; const K = []; const I = [];
  const col = new THREE.Color();
  const quad = (pts, color, kind, n = [0, 1, 0]) => {
    const b = P.length / 3;
    col.setHex(color);
    for (const p of pts) { P.push(...p); N.push(...n); C.push(col.r, col.g, col.b); K.push(kind); }
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const groups = [];
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      const k = j * W + i;
      const code = raster[k];
      if (used[k] || code === S.WATER || code === S.BRIDGE) continue;
      // Grow right then down, capped so culling and precision stay sane.
      let w = 1;
      while (w < 100 && i + w < W && !used[k + w] && raster[k + w] === code) w++;
      let h = 1;
      grow: while (h < 100 && j + h < H) {
        for (let a = 0; a < w; a++) { const q = k + h * W + a; if (used[q] || raster[q] !== code) break grow; }
        h++;
      }
      for (let b = 0; b < h; b++) used.fill(1, k + b * W, k + b * W + w);
      const x0 = WORLD.minX + i; const z0 = WORLD.minZ + j; const x1 = x0 + w; const z1 = z0 + h;
      const y = HIGH.has(code) ? CURB : 0;
      const [color, kind] = GROUND[code];
      quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], color, kind);
      if (y) {
        // Kerbs wherever the raised surface meets the road.
        const edge = (a, b, nx, nz) => {
          let run = null;
          const len = nx ? h : w;
          for (let t = 0; t <= len; t++) {
            const ci = nx ? i + (nx > 0 ? w : -1) : i + t;
            const cj = nx ? j + t : j + (nz > 0 ? h : -1);
            const inside = t < len && ci >= 0 && cj >= 0 && ci < W && cj < H;
            const low = inside && !HIGH.has(raster[cj * W + ci]) && raster[cj * W + ci] !== S.WATER;
            if (low && run === null) run = t;
            if (!low && run !== null) {
              const p0 = nx ? [nx > 0 ? x1 : x0, z0 + run] : [x0 + run, nz > 0 ? z1 : z0];
              const p1 = nx ? [p0[0], z0 + t] : [x0 + t, p0[1]];
              const flip = nx > 0 || nz < 0;
              const [q0, q1] = flip ? [p1, p0] : [p0, p1];
              quad([[q0[0], 0, q0[1]], [q1[0], 0, q1[1]], [q1[0], y, q1[1]], [q0[0], y, q0[1]]], 0xa9a9a2, 4, [nx, 0, nz]);
              run = null;
            }
          }
        };
        edge(0, 0, 1, 0); edge(0, 0, -1, 0); edge(0, 0, 0, 1); edge(0, 0, 0, -1);
      }
    }
  }
  // Green belt beyond the raster so the horizon is never empty.
  for (const s of [-1, 1]) {
    const za = s < 0 ? -1500 : RIVER; const zb = s < 0 ? -RIVER : 1500;
    for (const q of [-1, 1]) { const xa = q < 0 ? -1500 : WORLD.maxX; const xb = q < 0 ? WORLD.minX : 1500; quad([[xa, CURB, zb], [xb, CURB, zb], [xb, CURB, za], [xa, CURB, za]], 0x46593a, 3); }
    const z0 = s < 0 ? -1500 : WORLD.maxZ; const z1 = s < 0 ? WORLD.minZ : 1500;
    quad([[WORLD.minX, CURB, z1], [WORLD.maxX, CURB, z1], [WORLD.maxX, CURB, z0], [WORLD.minX, CURB, z0]], 0x46593a, 3);
  }
  // Bridge decks follow their hump.
  for (const l of city.landmarks) {
    if (l.kind !== 'cableBridge' && l.kind !== 'archBridge') continue;
    const strips = l.kind === 'cableBridge'
      ? [[-9.6, -7.5, 0x8c4238], [-7.5, -3.4, 0x3b3e42], [-3.4, 3.4, 0x55585a], [3.4, 7.5, 0x3b3e42], [7.5, 9.6, 0x8c4238]]
      : [[-6.2, -4.1, 0x8c4238], [-4.1, 4.1, 0x3b3e42], [4.1, 6.2, 0x8c4238]];
    for (let z = -74; z < 74; z += 4) {
      const za = z; const zb = z + 4;
      const ya = bridgeHeight(za) + 0.005; const yb = bridgeHeight(zb) + 0.005;
      const n = new THREE.Vector3(0, 4, ya - yb).normalize();
      for (const [a, b, c] of strips) quad([[l.x + a, yb, zb], [l.x + b, yb, zb], [l.x + b, ya, za], [l.x + a, ya, za]], c, 6, [n.x, n.y, n.z]);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(K, 1));
  g.setIndex(I);
  const m = new THREE.Mesh(g, groundMaterial());
  m.receiveShadow = true;
  m.layers.set(1);
  m.frustumCulled = false;
  return m;
}

// ---- painted lines, tram rails, light pools ----
export function buildMarks(city, root) {
  const g = new Geo();
  const o = { color: 0xd9d8cf, rough: 0.7 };
  const rail = { color: 0x9aa0a4, rough: 0.25, metal: 0.9 };
  const flat = (x, z, w, d, q = o, y = 0.012) => g.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], q);
  const strip = (x, za, zb, w, q) => { // follows bridges
    for (let z = za; z < zb; z += 4) {
      const z1 = Math.min(z + 4, zb);
      g.quad([x - w / 2, bridgeHeight(z1) + 0.02, z1], [x + w / 2, bridgeHeight(z1) + 0.02, z1], [x + w / 2, bridgeHeight(z) + 0.02, z], [x - w / 2, bridgeHeight(z) + 0.02, z], q);
    }
  };
  for (const e of city.edges) {
    const v = e.axis === 'z';
    const a = v ? e.a.z + e.a.hh : e.a.x + e.a.hv;
    const b = v ? e.b.z - e.b.hh : e.b.x - e.b.hv;
    const c = v ? e.a.x : e.a.z;
    const dash = (off, from, to, on, gap, w) => {
      for (let t = from; t + on <= to; t += on + gap) {
        if (e.bridge) strip(c + off, t, t + on, w, o); else if (v) flat(c + off, t + on / 2, w, on); else flat(t + on / 2, c + off, on, w);
      }
    };
    if (!e.tram) dash(0, a + 6, b - 6, 3, 4.5, 0.14);
    for (const s of [-1, 1]) dash(s * (e.half - 2.1), a + 6, b - 6, 1.2, 1.2, 0.12);
    if (e.bridge) continue;
    // Zebra crossings and stop lines at signalled junctions.
    for (const [n, at, dir] of [[e.a, a, 1], [e.b, b, -1]]) {
      if (!n.signal) continue;
      const half = e.half - 2.2;
      for (let q = -half + 0.4; q < half; q += 1.05) if (!(e.tram && Math.abs(q) < 3.4)) { if (v) flat(c + q, at + dir * 2.6, 0.5, 2.8); else flat(at + dir * 2.6, c + q, 2.8, 0.5); }
      const side = v ? -dir : dir; // the lane that arrives here
      const from = e.tram ? 3.5 : 0.15;
      const mid = side * -1 * ((from + half) / 2) * -1;
      if (v) flat(c + mid * (dir > 0 ? 1 : 1), at + dir * 4.9, half - from, 0.35); else flat(at + dir * 4.9, c + mid, 0.35, half - from);
    }
  }
  const T = city.tram;
  for (const s of [-1, 1]) for (const r of [-0.72, 0.72]) strip(T.x + s * T.offset + r, T.z0 - 6, T.z1 + 6, 0.09, rail);
  for (const s of T.stops) for (const q of [-1, 1]) flat(T.x + q * 3.2, s - q * 14, 0.25, 26, { color: 0xf2f2ee });
  for (const m of city.markings) flat(m.x, m.z, m.w, m.d, o, CURB + 0.012);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(g.build(), mat);
  mesh.receiveShadow = true;
  mesh.layers.set(1);
  root.add(mesh);
}

export function quays(ch, city) {
  for (let x = WORLD.minX; x < WORLD.maxX; x += 10) {
    for (const s of [-1, 1]) {
      const g = ch.at(x, s * RIVER);
      const z = s * RIVER;
      const q = [[x, -5, z], [x + 10, -5, z], [x + 10, CURB, z], [x, CURB, z]];
      const o = { color: 0x55524b, rough: 0.8 };
      if (s < 0) g.quad(q[0], q[1], q[2], q[3], o); else g.quad(q[1], q[0], q[3], q[2], o);
      g.box(x + 5, CURB, z + s * 0.25, 10, 0.1, 0.5, { color: 0x8d8a80 });
      if (x % 40 === 0) g.box(x + 2, -2.6, z - s * 0.2, 0.5, 2.6, 0.4, { color: 0x1b1c1d });
    }
  }
}
