// Smooth skinned surfaces out of grids. A grid is worked out once, at its finest; coarser levels of detail skip lines.
import * as THREE from 'three';
import { Weights } from './bones.js';

// ---- soft shapes: distances to rounded cones and ellipsoids that flow into each other ----
export class Field {
  constructor() { this.n = 0; this.a = []; }
  // k: how wide the seam with everything before it is smoothed. Cuts take away instead of adding.
  cone(ax, ay, az, ra, bx, by, bz, rb, k = 0.02, cut = false) { const dx = bx - ax; const dy = by - ay; const dz = bz - az; this.a.push([0, cut, k, ax, ay, az, dx, dy, dz, ra, rb - ra, 1 / (dx * dx + dy * dy + dz * dz || 1)]); return this; }
  ball(x, y, z, rx, ry = rx, rz = rx, k = 0.02, cut = false) { this.a.push([1, cut, k, x, y, z, 1 / rx, 1 / ry, 1 / rz]); return this; }
  // The same on both sides.
  cones(ax, ay, az, ra, bx, by, bz, rb, k, cut) { return this.cone(ax, ay, az, ra, bx, by, bz, rb, k, cut).cone(-ax, ay, az, ra, -bx, by, bz, rb, k, cut); }
  balls(x, y, z, rx, ry, rz, k, cut) { return this.ball(x, y, z, rx, ry, rz, k, cut).ball(-x, y, z, rx, ry, rz, k, cut); }
  at(x, y, z) {
    let d = 1e3;
    for (const p of this.a) {
      let e; const px = x - p[3]; const py = y - p[4]; const pz = z - p[5];
      if (p[0] === 0) {
        let t = (px * p[6] + py * p[7] + pz * p[8]) * p[11]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = px - p[6] * t; const qy = py - p[7] * t; const qz = pz - p[8] * t;
        e = Math.sqrt(qx * qx + qy * qy + qz * qz) - p[9] - p[10] * t;
      } else {
        const qx = px * p[6]; const qy = py * p[7]; const qz = pz * p[8]; const l = Math.sqrt(qx * qx + qy * qy + qz * qz);
        const gx = qx * p[6]; const gy = qy * p[7]; const gz = qz * p[8]; e = l < 1e-6 ? -0.01 : (l * (l - 1)) / Math.sqrt(gx * gx + gy * gy + gz * gz);
      }
      const k = p[2];
      if (p[1]) { e = -e; const h = k - Math.abs(d - e); d = Math.max(d, e) + (h > 0 ? (h * h) / (4 * k) : 0); } else { const h = k - Math.abs(d - e); d = Math.min(d, e) - (h > 0 ? (h * h) / (4 * k) : 0); }
    }
    return d;
  }
}
// How far along a ray from inside the shape its outside is, looking back from `far`.
export function reach(f, x, y, z, dx, dy, dz, far = 0.4) {
  let t = far;
  // Distances are estimates, so a step can go too deep: then the next one comes back out.
  for (let i = 0; i < 60; i++) { const d = f(x + dx * t, y + dy * t, z + dz * t); if (d < 3e-5 && d > -3e-5) break; t -= d * 0.9; if (t < 0) return 0; }
  return t;
}

// Weights as whole numbers that add up exactly: bones hold places in the whole city, where a rounding error becomes millimetres.
function whole(share) {
  const s = new Uint16Array(share.length); for (let i = 0; i < s.length; i += 4) { let rest = 65535; for (let k = 3; k > 0; k--) { s[i + k] = Math.round(share[i + k] * 65535); rest -= s[i + k]; } s[i] = rest; }
  return s;
}

// ---- grids ----
const w = new Weights(); const out = { x: 0, y: 0, z: 0, u: 0, v: 0, ao: 1, slot: 0, layer: 0, fold: 0, own: 1 };
export class Sheets {
  constructor() { this.pos = []; this.nor = []; this.uv = []; this.bone = []; this.share = []; this.tag = []; this.index = [0, 1, 2, 3].map(() => new Map()); } // index: per level of detail, the triangles of each part
  get count() { return this.pos.length / 3; }
  // nu, nv: cells round and along. at(u, v, o): the point, with o.x, o.y, o.z, o.u, o.v and o.ao to fill in, o.slot and o.layer to change, and o.own to hand on to weigh().
  // tag: { group, option, slot, layer, over }, which optional part this is, its colour and its cloth, and whether it lies over the legs.
  // steps: how many lines to skip close by, a little further on and in the simplest figure; 0 leaves the sheet out. rough: the same for the level before that last one, which does without the last `hem` lines.
  // mirror: also the other way round, for the right-hand side.
  // uneven: its lines lie at very different distances from each other; the slope then follows the nearest ones.
  add(nu, nv, at, weigh, tag, { closed = true, steps = [1, 2, 4], rough = steps[1] * 2, hem = 0, mirror = false, flip = false, uneven = false } = {}) {
    const row = nu + 1; const n = row * (nv + 1); const P = new Float32Array(n * 3); const N = new Float32Array(n * 3); const T = new Float32Array(n * 6);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * row + i; out.u = i / nu; out.v = j / nv; out.ao = out.own = 1; out.slot = tag.slot; out.layer = tag.layer;
      at(i / nu, j / nv, out); T.set([out.u, out.v, out.ao, out.slot, out.own, out.layer], k * 6);
      if (closed && i === nu) P.copyWithin(k * 3, (k - nu) * 3, (k - nu + 1) * 3); else { P[k * 3] = out.x; P[k * 3 + 1] = out.y; P[k * 3 + 2] = out.z; }
    }
    const d = (a, b, c) => P[b * 3 + c] - P[a * 3 + c];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const at0 = (q) => (closed ? (q + nu) % nu : Math.max(0, Math.min(nu, q)));
      let nx = 0; let ny = 0; let nz = 0;
      // Where a row shrinks to a point, borrow from the row next to it.
      for (let t = 0; t < 3 && nx * nx + ny * ny + nz * nz < 1e-18; t++) {
        const jj = Math.max(0, Math.min(nv, j < nv / 2 ? j + t : j - t)); const r = jj * row;
        for (let q = t ? 0 : i; q <= (t ? nu - 1 : i); q++) {
          const a = r + at0(q - 1); const b = r + at0(q + 1); const c = Math.max(0, jj - 1) * row + at0(q); const e = Math.min(nv, jj + 1) * row + at0(q);
          const ux = d(a, b, 0); const uy = d(a, b, 1); const uz = d(a, b, 2); let vx = d(c, e, 0); let vy = d(c, e, 1); let vz = d(c, e, 2);
          if (uneven) { const m = r + at0(q); const l0 = Math.hypot(d(c, m, 0), d(c, m, 1), d(c, m, 2)); const l1 = Math.hypot(d(m, e, 0), d(m, e, 1), d(m, e, 2)); if (l0 > 1e-6 && l1 > 1e-6) { const p = l1 / l0; vx = d(c, m, 0) * p + d(m, e, 0) / p; vy = d(c, m, 1) * p + d(m, e, 1) / p; vz = d(c, m, 2) * p + d(m, e, 2) / p; } }
          nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx;
        }
      }
      const l = (flip ? -1 : 1) * (Math.hypot(nx, ny, nz) || 1); const k = (j * row + i) * 3; N[k] = nx / l; N[k + 1] = ny / l; N[k + 2] = nz / l;
    }
    for (const s of mirror ? [1, -1] : [1]) {
      const base = this.count;
      for (let k = 0; k < n; k++) {
        const x = P[k * 3] * s; const y = P[k * 3 + 1]; const z = P[k * 3 + 2];
        weigh(w, x, y, z, T[k * 6 + 1], T[k * 6 + 4]).pack();
        this.pos.push(x, y, z); this.nor.push(N[k * 3] * s, N[k * 3 + 1], N[k * 3 + 2], 0); this.uv.push(T[k * 6], T[k * 6 + 1]);
        this.bone.push(w.bone[0], w.bone[1], w.bone[2], w.bone[3]); this.share.push(w.share[0], w.share[1], w.share[2], w.share[3]);
        this.tag.push(tag.group * 16 + tag.option, T[k * 6 + 3] + (tag.over ? 64 : 0), T[k * 6 + 5], Math.round(255 * Math.max(0, Math.min(1, T[k * 6 + 2]))));
      }
      const turn = (s < 0) !== flip;
      [steps[0], steps[1], rough, steps[2]].forEach((step, level) => {
        if (!step) return; const part = tag.group * 16 + tag.option; if (!this.index[level].has(part)) this.index[level].set(part, []); const L = this.index[level].get(part);
        const end = level === 2 ? nv - hem : nv;
        for (let j = 0; j < end; j += step) for (let i = 0; i < nu; i += step) {
          const a = base + j * row + i; const b = base + j * row + Math.min(nu, i + step); const e = base + Math.min(end, j + step) * row; const c = e + i; const f = e + Math.min(nu, i + step);
          if (turn) L.push(a, c, b, b, c, f); else L.push(a, b, c, b, f, c);
        }
      });
    }
    return this;
  }
  // kits: per geometry { level, parts }, parts is a list of [group, option] or nothing for everything. All of them use the same points.
  build(kits) {
    const g = { position: new THREE.BufferAttribute(new Float32Array(this.pos), 3), normal: new THREE.BufferAttribute(new Int16Array(this.nor.map((v) => Math.round(v * 32767))), 4, true), aUv: new THREE.BufferAttribute(new Float32Array(this.uv), 2), aBone: new THREE.BufferAttribute(new Uint8Array(this.bone), 4), aShare: new THREE.BufferAttribute(whole(this.share), 4, true), aTag: new THREE.BufferAttribute(new Uint8Array(this.tag), 4) };
    return kits.map(({ level, parts }) => {
      const map = this.index[level]; const lists = parts ? parts.map(([p, o]) => map.get(p * 16 + o) ?? []) : [...map.values()]; const all = new Uint32Array(lists.reduce((n, l) => n + l.length, 0)); let at = 0; for (const l of lists) { all.set(l, at); at += l.length; }
      const o = new THREE.InstancedBufferGeometry(); for (const k in g) o.setAttribute(k, g[k]); o.setIndex(new THREE.BufferAttribute(all, 1)); o.instanceCount = 0; return o;
    });
  }
}
