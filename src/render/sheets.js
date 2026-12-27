// Smooth skinned surfaces out of grids. A grid is worked out once, at its finest; coarser levels of detail skip lines.
import * as THREE from 'three';
import { Weights } from './bones.js';

// ---- soft shapes: distances to rounded cones and ellipsoids that flow into each other ----
export class Field {
  constructor() { this.a = []; } // twelve numbers for every bar or ball, all in one list: that is read much faster than a list of lists
  // k: how wide the seam with everything before it is smoothed. Cuts take away instead of adding.
  cone(ax, ay, az, ra, bx, by, bz, rb, k = 0.02, cut = false) { const dx = bx - ax; const dy = by - ay; const dz = bz - az; this.a.push(0, cut ? 1 : 0, k, ax, ay, az, dx, dy, dz, ra, rb - ra, 1 / (dx * dx + dy * dy + dz * dz || 1)); return this; }
  ball(x, y, z, rx, ry = rx, rz = rx, k = 0.02, cut = false) { this.a.push(1, cut ? 1 : 0, k, x, y, z, 1 / rx, 1 / ry, 1 / rz, 0, 0, 0); return this; }
  // The same on both sides.
  cones(ax, ay, az, ra, bx, by, bz, rb, k, cut) { return this.cone(ax, ay, az, ra, bx, by, bz, rb, k, cut).cone(-ax, ay, az, ra, -bx, by, bz, rb, k, cut); }
  balls(x, y, z, rx, ry, rz, k, cut) { return this.ball(x, y, z, rx, ry, rz, k, cut).ball(-x, y, z, rx, ry, rz, k, cut); }
  at(x, y, z) {
    const { a } = this; let d = 1e3;
    for (let i = 0; i < a.length; i += 12) {
      let e; const px = x - a[i + 3]; const py = y - a[i + 4]; const pz = z - a[i + 5]; const bx = a[i + 6]; const by = a[i + 7]; const bz = a[i + 8];
      if (a[i] === 0) {
        let t = (px * bx + py * by + pz * bz) * a[i + 11]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = px - bx * t; const qy = py - by * t; const qz = pz - bz * t;
        e = Math.sqrt(qx * qx + qy * qy + qz * qz) - a[i + 9] - a[i + 10] * t;
      } else {
        const qx = px * bx; const qy = py * by; const qz = pz * bz; const l = Math.sqrt(qx * qx + qy * qy + qz * qz);
        const gx = qx * bx; const gy = qy * by; const gz = qz * bz; e = l < 1e-6 ? -0.01 : (l * (l - 1)) / Math.sqrt(gx * gx + gy * gy + gz * gz);
      }
      const k = a[i + 2]; const cut = a[i + 1] === 1; if (cut) e = -e; const h = k - Math.abs(d - e); const soft = h > 0 ? (h * h) / (4 * k) : 0; d = cut ? Math.max(d, e) + soft : Math.min(d, e) - soft;
    }
    return d;
  }
}
// How far along a ray from inside the shape its outside is, looking back from `far`.
export function reach(f, x, y, z, dx, dy, dz, far = 0.4) {
  let t = far; let was = 0; let step = 0;
  // Distances are estimates, so a step can go too deep: then the next one comes back out. Close to the skin the last two tell how squarely the ray meets it, and so how far there is to go.
  for (let i = 0; i < 40; i++) {
    const d = f(x + dx * t, y + dy * t, z + dz * t); if (d < 3e-5 && d > -3e-5) break;
    const slope = step && d < 0.05 && d > -0.05 ? Math.max(0.5, Math.min(1.2, (was - d) / step)) : 1.1; was = d; step = d / slope; t -= step; if (t < 0) return 0;
  }
  return t;
}

function joined(lists, Type) { const all = new Type(lists.reduce((n, l) => n + l.length, 0)); let at = 0; for (const l of lists) { all.set(l, at); at += l.length; } return all; }
// Weights as whole numbers that add up exactly: bones hold places in the whole city, where a rounding error becomes millimetres.
function whole(share) {
  const s = new Uint16Array(share.length); for (let i = 0; i < s.length; i += 4) { let rest = 65535; for (let k = 3; k > 0; k--) { s[i + k] = Math.round(share[i + k] * 65535); rest -= s[i + k]; } s[i] = rest; }
  return s;
}

// ---- grids ----
// Faces are a part of their own, as they are drawn with another material.
export const FACE = [0, 1];
const w = new Weights(); const out = { x: 0, y: 0, z: 0, u: 0, v: 0, ao: 1, slot: 0, layer: 0, fold: 0, own: 1, lean: 0, slope: [0, 0, 0], seam: false };
export class Sheets {
  constructor() { this.count = 0; this.made = []; this.index = [0, 1, 2, 3].map(() => new Map()); } // made: the points of every sheet; index: per level of detail, the triangles of each part
  // One kind of number of all points together.
  all(kind, Type = Float32Array) { return joined(this.made.map((m) => m[kind]), Type); }
  // nu, nv: cells round and along. at(u, v, o): the point, with o.x, o.y, o.z, o.u, o.v and o.ao to fill in, o.slot and o.layer to change, and o.own to hand on to weigh(). o.lean: how much of o.slope, facing outwards, it takes instead of the slope of the grid. o.seam: whether it lies on a seam with another sheet.
  // tag: { group, option, slot, layer, over }, which optional part this is, its colour and its cloth, and whether it lies over the legs.
  // steps: how many lines to skip close by, a little further on and in the simplest figure, as one number or as two, for round and along; 0 leaves the sheet out. rough: the same for the level before that last one, which does without the last `hem` lines.
  // mirror: also the other way round, for the right-hand side.
  // uneven: its lines lie at very different distances from each other; the slope then follows the nearest ones.
  add(nu, nv, at, weigh, tag, { closed = true, steps = [1, 2, 4], rough = steps[1] * 2, hem = 0, mirror = false, flip = false, uneven = false, against = false } = {}) {
    const row = nu + 1; const n = row * (nv + 1); const P = new Float32Array(n * 3); const N = new Float32Array(n * 3); const F = new Float32Array(n * 3); const T = new Float32Array(n * 6); const lean = new Map(); const seam = new Uint8Array(n);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * row + i; out.u = i / nu; out.v = j / nv; out.ao = out.own = 1; out.lean = 0; out.seam = false; out.slot = tag.slot; out.layer = tag.layer;
      at(i / nu, j / nv, out); T.set([out.u, out.v, out.ao, out.slot, out.own, out.layer], k * 6); if (out.lean) lean.set(k, [out.lean, ...out.slope]); if (out.seam) seam[k] = 1;
      if (closed && i === nu) P.copyWithin(k * 3, (k - nu) * 3, (k - nu + 1) * 3); else { P[k * 3] = out.x; P[k * 3 + 1] = out.y; P[k * 3 + 2] = out.z; }
    }
    const d = (a, b, c) => P[b * 3 + c] - P[a * 3 + c]; const at0 = (q) => (closed ? (q + nu) % nu : Math.max(0, Math.min(nu, q)));
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      let nx = 0; let ny = 0; let nz = 0;
      // Where a row shrinks to a point, borrow from the row next to it.
      for (let t = 0; t < 3 && nx * nx + ny * ny + nz * nz < 1e-13; t++) {
        const jj = Math.max(0, Math.min(nv, j < nv / 2 ? j + t : j - t)); const r = jj * row;
        for (let q = t ? 0 : i; q <= (t ? nu - 1 : i); q++) {
          const a = r + at0(q - 1); const b = r + at0(q + 1); const c = Math.max(0, jj - 1) * row + at0(q); const e = Math.min(nv, jj + 1) * row + at0(q);
          const ux = d(a, b, 0); const uy = d(a, b, 1); const uz = d(a, b, 2); let vx = d(c, e, 0); let vy = d(c, e, 1); let vz = d(c, e, 2);
          if (uneven) { const m = r + at0(q); const l0 = Math.hypot(d(c, m, 0), d(c, m, 1), d(c, m, 2)); const l1 = Math.hypot(d(m, e, 0), d(m, e, 1), d(m, e, 2)); if (l0 > 1e-6 && l1 > 1e-6) { const p = l1 / l0; vx = d(c, m, 0) * p + d(m, e, 0) / p; vy = d(c, m, 1) * p + d(m, e, 1) / p; vz = d(c, m, 2) * p + d(m, e, 2) / p; } }
          nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx;
        }
      }
      const k = (j * row + i) * 3; let l = (flip ? -1 : 1) * (Math.hypot(nx, ny, nz) || 1); nx /= l; ny /= l; nz /= l; const to = lean.get(j * row + i); if (to) { nx += (to[1] - nx) * to[0]; ny += (to[2] - ny) * to[0]; nz += (to[3] - nz) * to[0]; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; } N[k] = nx; N[k + 1] = ny; N[k + 2] = nz;
      // The way the strands of hair run: along the line on which u stays the same, towards a higher v.
      const q = j * row; const a = q + Math.max(0, i - 1); const b = q + Math.min(nu, i + 1); const c = Math.max(0, j - 1) * row + i; const e = Math.min(nv, j + 1) * row + i; const g = T[b * 6] - T[a * 6]; const h = T[c * 6] - T[e * 6]; const way = g * (T[e * 6 + 1] - T[c * 6 + 1]) + h * (T[b * 6 + 1] - T[a * 6 + 1]) < 0 !== against ? -1 : 1;
      const fx = d(c, e, 0) * g + d(a, b, 0) * h; const fy = d(c, e, 1) * g + d(a, b, 1) * h; const fz = d(c, e, 2) * g + d(a, b, 2) * h; const f = (127 * way) / (Math.hypot(fx, fy, fz) || 1); F[k] = fx * f; F[k + 1] = fy * f; F[k + 2] = fz * f;
    }
    for (const s of mirror ? [1, -1] : [1]) {
      const base = this.count; const m = { pos: new Float32Array(n * 3), nor: new Float32Array(n * 4), flow: new Int8Array(n * 4), uv: new Float32Array(n * 2), bone: new Uint8Array(n * 4), share: new Float32Array(n * 4), tag: new Uint8Array(n * 4) }; this.made.push(m); this.count += n;
      for (let k = 0; k < n; k++) {
        const x = P[k * 3] * s; const y = P[k * 3 + 1]; const z = P[k * 3 + 2]; const q = k * 4;
        weigh(w, x, y, z, T[k * 6 + 1], T[k * 6 + 4]).pack();
        m.pos[k * 3] = x; m.pos[k * 3 + 1] = y; m.pos[k * 3 + 2] = z; m.nor[q] = N[k * 3] * s; m.nor[q + 1] = N[k * 3 + 1]; m.nor[q + 2] = N[k * 3 + 2]; m.flow[q] = F[k * 3] * s; m.flow[q + 1] = F[k * 3 + 1]; m.flow[q + 2] = F[k * 3 + 2]; m.uv[k * 2] = T[k * 6]; m.uv[k * 2 + 1] = T[k * 6 + 1];
        for (let c = 0; c < 4; c++) { m.bone[q + c] = w.bone[c]; m.share[q + c] = w.share[c]; }
        m.tag[q] = tag.group * 16 + tag.option; m.tag[q + 1] = T[k * 6 + 3] + (tag.over ?? 0) * 64; m.tag[q + 2] = T[k * 6 + 5]; m.tag[q + 3] = Math.round(255 * Math.max(0, Math.min(1, T[k * 6 + 2])));
      }
      const turn = (s < 0) !== flip;
      [steps[0], steps[1], rough, steps[2]].forEach((step, level) => {
        if (!step) return; const [across, down] = step.length ? step : [step, step]; const part = tag.group * 16 + tag.option; if (!this.index[level].has(part)) this.index[level].set(part, []);
        const end = level === 2 ? nv - hem : nv; const L = new Uint32Array(Math.ceil(end / down) * Math.ceil(nu / across) * 6); this.index[level].get(part).push(L); let l = 0;
        for (let j = 0; j < end; j += down) for (let i = 0; i < nu; i += across) {
          const a = base + j * row + i; const b = base + j * row + Math.min(nu, i + across); const e = base + Math.min(end, j + down) * row; const c = e + i; const f = e + Math.min(nu, i + across);
          const along = seam[a - base] && seam[f - base]; const [p, q, r, t] = along ? [c, a, f, b] : [a, b, c, f]; // triangles meet along the seam, not across it
          L[l++] = p; L[l++] = turn ? r : q; L[l++] = turn ? q : r; L[l++] = q; L[l++] = turn ? r : t; L[l++] = turn ? t : r;
        }
      });
    }
    return this;
  }
  // kits: per geometry { level, parts }, parts is a list of [group, option] or nothing for everything but the face. All of them use the same points.
  build(kits) {
    const slopes = this.all('nor'); for (let i = 0; i < slopes.length; i++) slopes[i] = Math.round(slopes[i] * 32767);
    const g = { position: new THREE.BufferAttribute(this.all('pos'), 3), normal: new THREE.BufferAttribute(new Int16Array(slopes), 4, true), aFlow: new THREE.BufferAttribute(this.all('flow', Int8Array), 4, true), aUv: new THREE.BufferAttribute(this.all('uv'), 2), aBone: new THREE.BufferAttribute(this.all('bone', Uint8Array), 4), aShare: new THREE.BufferAttribute(whole(this.all('share')), 4, true), aTag: new THREE.BufferAttribute(this.all('tag', Uint8Array), 4) };
    return kits.map(({ level, parts }) => {
      const map = this.index[level]; const all = joined(parts ? parts.flatMap(([p, o]) => map.get(p * 16 + o) ?? []) : [...map].filter(([part]) => part !== FACE[1]).flatMap(([, list]) => list), Uint32Array);
      const o = new THREE.InstancedBufferGeometry(); for (const k in g) o.setAttribute(k, g[k]); o.setIndex(new THREE.BufferAttribute(all, 1)); o.instanceCount = 0; return o;
    });
  }
}
