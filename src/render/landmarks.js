// Bridges, cranes, the stadium and the other things you find your way by.
import * as THREE from 'three';
import { Geo } from './geo.js';
import { RIVER, WATER_Y, WORLD, bridgeHeight, CRANE } from '../world/layout.js';

export function container(g, c) {
  const yaw = c.yaw; const o = { color: c.color, rough: 0.55, metal: 0.25 };
  g.box(c.x, c.y + 0.06, c.z, 2.44, 2.5, 12.1, { ...o, top: c.color, under: false }, yaw);
  const s = Math.sin(yaw); const q = Math.cos(yaw);
  for (let k = -5; k <= 5; k += 1.25) for (const e of [-1, 1]) g.box(c.x + e * 1.23 * q + k * s, c.y + 0.2, c.z - e * 1.23 * s + k * q, 0.07, 2.2, 0.5, { ...o, shade: 0.78 }, yaw);
  for (const e of [-1, 1]) g.box(c.x + e * 6.08 * s, c.y + 0.25, c.z + e * 6.08 * q, 0.08, 2.1, 0.06, { color: 0xd0d0c8, metal: 0.6, rough: 0.4 }, yaw);
}
export function fence(g, f) {
  const L = Math.hypot(f.x1 - f.x0, f.z1 - f.z0); const n = Math.max(1, Math.round(L / 3));
  const o = { color: 0x6f7a7c, metal: 0.6, rough: 0.5 };
  for (let k = 0; k <= n; k++) { const t = k / n; g.box(f.x0 + (f.x1 - f.x0) * t, 0, f.z0 + (f.z1 - f.z0) * t, 0.09, 2.6, 0.09, o); }
  for (const y of [0.35, 0.9, 1.45, 2.0, 2.5]) g.beam([f.x0, y, f.z0], [f.x1, y, f.z1], 0.045, o);
}
export function ramp(g, r) {
  g.mat = new THREE.Matrix4().makeRotationY(r.yaw).setPosition(r.x, 0, r.z);
  const X = r.wid / 2; const Z = r.len / 2; const o = { color: 0xb98a4e, rough: 0.8 }; const d = { color: 0x5b4a36 };
  g.quad([X, 0.02, -Z], [-X, 0.02, -Z], [-X, r.h, Z], [X, r.h, Z], o);
  g.quad([-X, 0, Z], [X, 0, Z], [X, r.h, Z], [-X, r.h, Z], d);
  g.tri([X, 0, Z], [X, 0, -Z], [X, r.h, Z], d); g.tri([-X, 0, -Z], [-X, 0, Z], [-X, r.h, Z], d);
  for (const k of [0.25, 0.5, 0.75]) { const z = -Z + r.len * k; const y = r.h * k + 0.03; g.quad([X * 0.7, y - 0.05, z - 0.3], [-X * 0.7, y - 0.05, z - 0.3], [-X * 0.7, y + 0.1, z + 0.3], [X * 0.7, y + 0.1, z + 0.3], { color: 0xf2f2ee }); }
  g.mat = null;
}

// The town ends at a dyke, with wind turbines turning up in the haze behind it.
export function dyke(ch) {
  const grass = { color: 0x4c6137, rough: 0.95 }; const path = { color: 0x8c8a80 };
  const run = (x0, z0, x1, z1, nx, nz) => {
    const L = Math.hypot(x1 - x0, z1 - z0); const n = Math.ceil(L / 40); const dx = (x1 - x0) / n; const dz = (z1 - z0) / n;
    for (let k = 0; k < n; k++) {
      const a = [x0 + dx * k, z0 + dz * k]; const b = [a[0] + dx, a[1] + dz]; const g = ch.at(a[0], a[1]);
      const P = (q, out, y) => [q[0] + nx * out, y, q[1] + nz * out];
      g.quad(P(a, 0, 0), P(b, 0, 0), P(b, 13, 5.5), P(a, 13, 5.5), { ...grass, shade: 0.9 + (k % 3) * 0.05 });
      g.quad(P(a, 13, 5.5), P(b, 13, 5.5), P(b, 17, 5.5), P(a, 17, 5.5), path);
    }
  };
  const { minX, maxX, minZ, maxZ } = WORLD; const m = 7;
  run(minX - 17, minZ + m, maxX + 17, minZ + m, 0, -1); run(maxX + 17, maxZ - m, minX - 17, maxZ - m, 0, 1);
  for (const s of [-1, 1]) {
    const za = s < 0 ? minZ - 11 : RIVER; const zb = s < 0 ? -RIVER : maxZ + 11;
    run(minX + m, zb, minX + m, za, -1, 0); run(maxX - m, za, maxX - m, zb, 1, 0);
  }
  const white = { color: 0xdfe3e2, rough: 0.5 };
  [[-420, -640], [-180, -690], [120, -650], [380, -700], [-640, -300], [-660, 330], [650, -240], [670, 260], [-300, 680], [60, 700], [400, 660]].forEach(([x, z], k) => {
    const g = ch.at(x, z); g.cyl(x, 0, z, 2, 1, 74, 8, white); const f = Math.atan2(-x, -z); const hx = x + Math.sin(f) * 3; const hz = z + Math.cos(f) * 3;
    g.ball(hx, 74, hz, 1.6, white); g.ball(x, 76.4, z, 0.5, { color: 0xff2a1a, glow: -5 }, 1, 0);
    for (let b = 0; b < 3; b++) { const a = k * 0.7 + (b * Math.PI * 2) / 3; const r = Math.cos(a) * 34; g.beam([hx, 74, hz], [hx + Math.cos(f) * r, 74 + Math.sin(a) * 34, hz - Math.sin(f) * r], 1.1, white, 0.3); }
  });
}

// ---- landmarks ----
const cable = (g, a, b, o = { color: 0xe9ebe6, rough: 0.4 }) => g.beam(a, b, 0.14, o);
function deckEdge(ch, x, half, color) {
  for (let z = -74; z < 74; z += 4) {
    const g = ch.at(x, z);
    const ya = bridgeHeight(z); const yb = bridgeHeight(z + 4);
    for (const s of [-1, 1]) {
      g.beam([x + s * (half + 0.3), ya - 0.4, z], [x + s * (half + 0.3), yb - 0.4, z + 4], 0.6, { color }, 1.3);
      g.beam([x + s * (half + 0.35), ya + 1.1, z], [x + s * (half + 0.35), yb + 1.1, z + 4], 0.09, { color: 0xd5d8d4, metal: 0.5, rough: 0.4 });
      g.beam([x + s * (half + 0.35), ya, z], [x + s * (half + 0.35), ya + 1.1, z], 0.08, { color: 0xd5d8d4 });
      if (Math.abs(z + 2) < 60) g.box(x + s * (half + 0.62), (ya + yb) / 2 - 0.25, z + 2, 0.06, 0.12, 2.6, { color: 0xffb45e, glow: -2.2 });
    }
    g.quad([x - half, ya - 1, z], [x + half, ya - 1, z], [x + half, yb - 1, z + 4], [x - half, yb - 1, z + 4], { color: 0x33373a });
  }
}
export const LANDMARK = {
  // "De Reiger": two coral legs leaning over the river, folded like a wading heron.
  cableBridge(_, l, rng, ch) {
    const x = l.x; const h = l.half; const g = ch.at(x, -36);
    deckEdge(ch, x, h, 0x5a6166);
    const o = { color: 0xe2574a, rough: 0.45 };
    const zb = -38; const yb = bridgeHeight(zb) - 1;
    const knee = [0, 40, zb - 13]; const tip = [0, 76, zb + 9];
    for (const s of [-1, 1]) {
      g.beam([x + s * (h + 2.4), -4, zb], [x + s * 4.2, knee[1], knee[2]], 2.3, o, 3.2);
      g.beam([x + s * 4.2, knee[1], knee[2]], [x + s * 0.9, tip[1], tip[2]], 1.7, o, 2.4);
      g.box(x + s * (h + 2.4), -5, zb, 5, 4.4, 9, { color: 0x77787a });
      for (let k = 1; k <= 9; k++) {
        const t = k / 9; const z = zb + 12 + t * 94; const f = 0.25 + 0.75 * t;
        const py = knee[1] + (tip[1] - knee[1]) * f; const pz = knee[2] + (tip[2] - knee[2]) * f; const px = 4.2 + (0.9 - 4.2) * f;
        cable(g, [x + s * (h + 0.4), bridgeHeight(z) + 0.2, z], [x + s * px, py, pz]);
      }
      for (let k = 0; k < 3; k++) cable(g, [x + s * (h + 0.4), 0.3, -70 - k * 3], [x + s * (1.4 + k), 72 - k * 9, tip[2] - k * 5]);
    }
    g.beam([x - 4.6, knee[1], knee[2]], [x + 4.6, knee[1], knee[2]], 1.5, o, 2);
    g.beam([x - 8, 22, zb - 6.4], [x + 8, 22, zb - 6.4], 1.2, o, 1.6);
    g.ball(x, tip[1] + 1.2, tip[2], 0.6, { color: 0xff2a1a, glow: -5 }, 1, 0);
    void yb;
  },
  archBridge(_, l, rng, ch) {
    deckEdge(ch, l.x, l.half, 0x2f5d50);
    const o = { color: 0x3a7a68, rough: 0.5 };
    const Y = (z) => 24 * Math.max(0, 1 - (z / 66) ** 2) - 2;
    for (const s of [-1, 1]) {
      const x = l.x + s * (l.half + 0.9);
      for (let z = -66; z < 66; z += 6) {
        const g = ch.at(l.x, z);
        g.beam([x, Y(z), z], [x, Y(z + 6), z + 6], 1, o, 1.5);
        if (Y(z) > bridgeHeight(z) + 2) g.beam([x, bridgeHeight(z), z], [x, Y(z), z], 0.22, o);
        if (Y(z) > bridgeHeight(z) + 7 && s > 0) g.beam([x, Y(z), z], [l.x - (l.half + 0.9), Y(z), z], 0.5, o);
      }
    }
  },
  spriet(g, l) {
    const { x, z } = l; const c = { color: 0xcfccc2, rough: 0.7 };
    g.cyl(x, 0, z, 6, 4.2, 88, 16, c);
    g.cyl(x, 84, z, 4.2, 12, 5, 20, { color: 0x3c4a50, under: true });
    g.cyl(x, 89, z, 12, 11, 5, 24, { color: 0x3c4a50, fac: [1.8, 5, 0.9, 0.7], seed: -3, rough: 0.4 });
    g.cyl(x, 94, z, 11.6, 4, 2.6, 20, { color: 0xe2574a });
    g.cyl(x, 96, z, 2.4, 1.6, 34, 10, c);
    g.cyl(x, 130, z, 0.7, 0.15, 22, 6, { color: 0xe2574a });
    g.ball(x, 152, z, 0.6, { color: 0xff2a1a, glow: -6 }, 1, 0);
    for (let y = 12; y < 84; y += 12) g.cyl(x, y, z, 6.1 - y * 0.02, 6.1 - y * 0.02, 0.5, 16, { color: 0xffc27a, glow: -1.2 });
  },
  // A home shaped like a rolled die; the pips are its round windows.
  die(g, l) {
    const { x, z } = l;
    g.cyl(x, 0, z, 1.9, 1.5, 8, 6, { color: 0x6d6a64 });
    const e = new THREE.Euler(0.42 + Math.sin(l.yaw) * 0.2, l.yaw, 0.38);
    g.mat = new THREE.Matrix4().makeRotationFromEuler(e).setPosition(x, 13, z);
    const H = 5;
    g.box(0, -H, 0, H * 2, H * 2, H * 2, { color: l.color, rough: 0.6, under: true, top: l.color });
    const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
    const faces = [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];
    faces.forEach(([n, u, w], f) => {
      PIPS[f].forEach(([a, b], k) => {
        const lit = (f * 7 + k * 3 + Math.floor(l.yaw * 10)) % 3 === 0;
        const ring = (r, d, o) => {
          const c = [0, 1, 2].map((q) => n[q] * (H + d) + u[q] * a * 2.7 + w[q] * b * 2.7);
          const P = (t) => [0, 1, 2].map((q) => c[q] + (u[q] * Math.cos(t) + w[q] * Math.sin(t)) * r);
          for (let s = 0; s < 12; s++) g.tri(c, P((s / 12) * 6.2832), P(((s + 1) / 12) * 6.2832), o);
        };
        ring(1.12, 0.04, { color: 0x2b2f31 });
        ring(0.92, 0.08, lit ? { color: 0xffc27a, glow: -1.4, rough: 0.2 } : { color: 0x1c2b33, rough: 0.12, metal: 0.5 });
      });
    });
    g.mat = null;
  },
  markt(g, l) {
    const { x, z, w, d, h } = l; const n = 18; const t = 7;
    const P = (k, r) => { const a = Math.PI * (k / n); return [x - Math.cos(a) * (w / 2 - r), Math.max(0, Math.sin(a)) ** 0.72 * (h - r)]; };
    for (let k = 0; k < n; k++) {
      const a = P(k, 0); const b = P(k + 1, 0); const c = P(k, t); const e = P(k + 1, t);
      const o = { color: k % 2 ? 0xd8d2c4 : 0x9fa8a3, rough: 0.7 };
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      g.quad([a[0], a[1], z - d / 2], [a[0], a[1], z + d / 2], [b[0], b[1], z + d / 2], [b[0], b[1], z - d / 2], { ...o, fac: [3, Math.max(2.5, L / 2), 0.55, 0.5], seed: 20 + k }, [[0, 0], [d, 0], [d, L], [0, L]]);
      g.quad([c[0], c[1], z + d / 2], [c[0], c[1], z - d / 2], [e[0], e[1], z - d / 2], [e[0], e[1], z + d / 2], { color: [0xe2574a, 0xf2b632, 0x3f7d74, 0xe07aa0][k % 4], glow: -0.22, rough: 0.8 });
      for (const s of [-1, 1]) { const q = z + (s * d) / 2; const v = [[a[0], a[1], q], [b[0], b[1], q], [e[0], e[1], q], [c[0], c[1], q]]; if (s < 0) g.quad(...v, { color: 0x8c8f8c }); else g.quad(v[1], v[0], v[3], v[2], { color: 0x8c8f8c }); }
    }
    for (let k = -2; k <= 2; k++) { g.beam([x - 13, 15, z + k * 11], [x + 13, 15, z + k * 11], 0.12, { color: 0x333333 }); for (let q = -3; q <= 3; q++) g.ball(x + q * 4, 14.6, z + k * 11, 0.3, { color: 0xffd08a, glow: 2.4 }, 1, 0); }
  },
  station(g, l) {
    const { x, z, w, d } = l; const n = 5; const s = w / n;
    for (let k = 0; k < n; k++) {
      const x0 = x - w / 2 + k * s; const peak = 14 + (k % 2 ? 5 : 11); const zf = z + d / 2 + 13; const zb = z - d / 2;
      const o = { color: k % 2 ? 0xc3c7c6 : 0xaeb4b4, rough: 0.28, metal: 0.6 };
      const A = [x0, 10.8, zf]; const B = [x0 + s, 10.8, zf]; const T = [x0 + s / 2, peak, zf - 3]; const C = [x0, 10.8, zb]; const D = [x0 + s, 10.8, zb]; const E = [x0 + s / 2, peak * 0.8, zb];
      g.quad(C, A, T, E, o); g.quad(B, D, E, T, o); g.tri(A, B, T, { color: 0xffffff, fac: [2.2, 2.2, 0.9, 0.9], seed: -9 }, [0, 0], [s, 0], [s / 2, peak - 11]);
      g.quad(A, C, D, B, { color: 0x8a7a66, glow: -0.12 });
      g.beam([x0 + 0.4, 0, zf - 0.6], [x0 + 0.4, 10.8, zf - 0.6], 0.5, { color: 0xd8dad6 });
    }
  },
  // "De Teil": an enamel bathtub for forty thousand people, taps included.
  teil(g, l) {
    const { x, z, rx, rz } = l; const n = 44;
    const P = (k, r, y) => { const a = (k / n) * Math.PI * 2; return [x + Math.cos(a) * (rx + r), y, z + Math.sin(a) * (rz + r)]; };
    const enamel = { color: 0xe9ebe6, rough: 0.22, metal: 0.05 };
    const ring = (r0, y0, r1, y1, o) => { for (let k = 0; k < n; k++) { const q = typeof o === 'function' ? o(k) : o; g.quad(P(k + 1, r0, y0), P(k, r0, y0), P(k, r1, y1), P(k + 1, r1, y1), q); } };
    ring(3, 0, 7, 6, enamel); ring(7, 6, 9.5, 20, enamel); ring(9.5, 20, 11.5, 23, enamel); ring(11.5, 23, 11, 25, enamel); ring(11, 25, 7.5, 25, enamel);
    ring(9.6, 12, 9.75, 13.2, { color: 0x3ce0ff, glow: -1.1 });
    ring(7.5, 25, 6, 23, { color: 0xc9ccc8 });
    for (let t = 0; t < 7; t++) ring(6 - t * 2.1, 23 - t * 3.1, 6 - (t + 1) * 2.1, 23 - (t + 1) * 3.1, (k) => ({ color: (k + t) % 2 ? 0xd9553b : 0xe9e4d6, rough: 0.8 }));
    const pitch = { color: 0x3f7d3a };
    for (let k = 0; k < n; k++) g.tri([x, 0.16, z], P(k + 1, -8.5, 0.16), P(k, -8.5, 0.16), pitch);
    for (const [a, b] of [[0.6, 1], [2.5, 1], [3.75, 1], [5.7, 1]]) { const c = Math.cos(a); const s = Math.sin(a); g.ball(x + c * (rx + 9), 2.4 * b, z + s * (rz + 9), 3, { color: 0xc9a23a, metal: 0.8, rough: 0.3 }, 0.9, 1); }
    const T = { color: 0xd5d8d4, metal: 0.9, rough: 0.2 };
    g.beam([x + rx + 8, 24, z], [x + rx + 8, 40, z], 3.2, T); g.beam([x + rx + 9.6, 39, z], [x + rx - 12, 39, z], 2.6, T); g.beam([x + rx - 11, 39, z], [x + rx - 11, 33, z], 2.4, T);
    for (const s of [-1, 1]) { g.beam([x + rx + 8, 24, z + s * 9], [x + rx + 8, 29, z + s * 9], 1.6, T); g.beam([x + rx + 5, 29.5, z + s * 9], [x + rx + 11, 29.5, z + s * 9], 1.1, T); g.beam([x + rx + 8, 29.5, z + s * 9 - 3], [x + rx + 8, 29.5, z + s * 9 + 3], 1.1, T); }
  },
  floodlight(g, l) {
    g.beam([l.x, 0, l.z], [l.x, 34, l.z], 0.9, { color: 0x8a8f93, metal: 0.4 });
    g.box(l.x, 33, l.z, 6, 4, 1.4, { color: 0x3a3f42 }, Math.atan2(313 - l.x, 377 - l.z));
    for (let k = -1; k <= 1; k++) for (const y of [34, 35.8]) g.ball(l.x + k * 1.7, y, l.z, 0.75, { color: 0xf0f6ff, glow: -3 }, 1, 0);
  },
  quayCrane(g, l) {
    const { x, z } = l; const o = l.twelve ? { color: 0xf2b632, rough: 0.5 } : { color: 0x3f8f92, rough: 0.5 }; const d = { color: 0x33373a };
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) { g.beam([x + sx * 9, 0, z + sz * 9], [x + sx * 8, 30, z + sz * 9], 1.5, o); g.box(x + sx * 9, 0, z + sz * 9, 2.4, 1.6, 4, d); }
      g.beam([x + sx * 8.6, 11, z - 9], [x + sx * 8.6, 11, z + 9], 1.1, o); g.beam([x + sx * 8, 30, z - 10], [x + sx * 8, 30, z + 10], 1.3, o);
      g.beam([x + sx * 8.6, 11, z - 9], [x + sx * 8, 30, z + 9], 0.6, o);
      g.beam([x + sx * 2.2, 31, z + CRANE.reach - 2], [x + sx * 2.2, 31, z + 26], 0.8, o, 1.7);
      g.beam([x + sx * 2.4, 31, z - 8], [x, 52, z - 4], 0.9, o); g.beam([x + sx * 2.2, 32, z + CRANE.reach + 6], [x, 52, z - 4], 0.25, o); g.beam([x + sx * 2.2, 32, z - 28], [x, 52, z - 4], 0.25, o); g.beam([x + sx * 2.2, 32, z + 24], [x, 52, z - 4], 0.3, o);
    }
    for (const q of [-9, 9]) g.beam([x - 8, 30, z + q], [x + 8, 30, z + q], 1.3, o);
    for (let q = CRANE.reach; q < 26; q += 6) g.beam([x - 2.2, 31.6, z + q], [x + 2.2, 31.6, z + q], 0.4, o);
    g.box(x, 31.5, z + 15, 6, 4.5, 9, { color: l.twelve ? 0xe9e4d6 : 0x2c5f62, fac: [2, 4, 0.5, 0.4], seed: 3 });
    // Ladder to the cabin, and the number that matters.
    for (let y = 0.6; y < 29; y += 0.8) g.box(x + 9, y, z + 10, 0.9, 0.09, 0.09, { color: 0xe9e4d6 });
    for (const s of [-1, 1]) for (const q of [CRANE.reach, -20, 10]) g.ball(x + s * 2.6, 30, z + q, 0.4, { color: 0xffe2b0, glow: -4 }, 1, 0);
    g.ball(x, 52.8, z - 4, 0.6, { color: 0xff2a1a, glow: -5 }, 1, 0);
  },
  houseboat(g, l) {
    const { x, z, color, side } = l; const y = WATER_Y - 0.4;
    g.box(x, y, z, 17, 1.7, 5.4, { color: 0x24282b, top: 0x6a5236 });
    g.box(x - 9.4, y + 0.3, z, 2.4, 1.5, 3.4, { color: 0x24282b, top: 0x6a5236 }); g.box(x + 9.2, y + 0.2, z, 2, 1.5, 4, { color: 0x24282b, top: 0x6a5236 });
    g.box(x + 0.6, y + 1.7, z, 12, 2.5, 4.2, { color, fac: [2.4, 2.5, 0.55, 0.44], seed: 4 + Math.abs(x), top: 0x3a4a3f });
    g.box(x - 5.2, y + 1.7, z, 2.6, 3.5, 3, { color: 0xe9e4d6, fac: [1.4, 3.5, 0.7, 0.4], seed: 6 });
    g.beam([x + 3, y + 4, z], [x + 3, y + 5.6, z], 0.35, { color: 0x2b2f31 });
    for (let k = -2; k < 3; k++) g.box(x + k * 2.3, y + 4.2, z + side * 1.2, 1.1, 0.4, 0.5, { color: 0x9a4a2f, top: 0x5b7a3a });
    g.beam([x, y + 1.75, z + side * 2.4], [x, 0.14, side * (RIVER + 0.6)], 1.4, { color: 0x8a6b45 }, 0.12);
  },
  portal(g, l) {
    const { x, z, side: s } = l;
    for (const q of [-1, 1]) g.box(x + q * 6.6, 0, z, 1.2, 8, 16, { color: 0x77787a });
    g.box(x, 6.2, z, 14.4, 2, 16, { color: 0x8a8b88, top: 0x4c6137, under: true });
    g.box(x, 0, z + s * 7.8, 13, 7, 0.4, { color: 0x050607 });
    g.box(x, 6.6, z - s * 8.1, 9, 1, 0.12, { color: 0xf2b632, glow: -0.8 });
  },
  // The snack bar's mascot has had a lot of chips.
  gull(g, l) {
    const { x, y, z } = l; const w = { color: 0xf5f5f0, rough: 0.6 };
    g.ball(x, y + 2, z, 2, w, 0.86, 2); g.ball(x, y + 4.1, z - 0.9, 1.15, w, 1, 2);
    g.cyl(x, y - 0.4, z, 0.25, 0.25, 1, 6, { color: 0xf2a23a });
    g.beam([x, y + 4, z - 1.8], [x, y + 3.7, z - 3.1], 0.55, { color: 0xf2a23a }, 0.35);
    for (const s of [-1, 1]) { g.ball(x + s * 0.55, y + 4.5, z - 1.8, 0.2, { color: 0x111111, rough: 0.1 }, 1, 1); g.ball(x + s * 1.75, y + 2.2, z + 0.4, 1.1, { color: 0x9aa3a8 }, 1.1, 1); }
    for (let k = -2; k < 3; k++) g.box(x + k * 0.22, y + 3.1, z - 3.0 + Math.abs(k) * 0.1, 0.12, 0.75, 0.12, { color: 0xffd35a, glow: -0.4 });
  },
  brein(g, l) {
    for (const [k, c] of [[0, 0x3ce0ff], [1, 0x3ce0ff]]) {
      const f = k ? 1 : -1;
      for (let q = 0; q < 24; q++) { const a = (q / 24) * 6.283; const b = ((q + 1) / 24) * 6.283; g.beam([l.x + Math.cos(a) * 6, l.y - 8 + Math.sin(a) * 3.6, l.z - 3 + f * 10.4], [l.x + Math.cos(b) * 6, l.y - 8 + Math.sin(b) * 3.6, l.z - 3 + f * 10.4], 0.45, { color: c, glow: 2 }); }
      g.ball(l.x, l.y - 8, l.z - 3 + f * 10.3, 1.7, { color: 0xff4a3a, glow: 2.2 }, 1, 1);
    }
  },
};

export function buildShip(solid, root, rng) {
  const g = new Geo();
  const o = { color: 0x7a1f22, rough: 0.6 }; const b = { color: 0x1d2a33, rough: 0.6 };
  const sec = (z, w, y0, y1) => [z, [[-w * 0.7, y0], [-w, y0 + 3], [-w, y1], [w, y1], [w, y0 + 3], [w * 0.7, y0]]];
  g.loft([sec(-52, 7, -4, 7), sec(-46, 9, -4, 6), sec(34, 9, -4, 6), sec(48, 4.5, -4, 7), sec(56, 0.4, -2, 9)], b);
  g.box(0, 5.9, -6, 17.4, 0.2, 80, { color: 0x6a5236 });
  g.box(0, 6, -41, 15, 13, 8, { color: 0xe9e4d6, fac: [2.2, 3, 0.5, 0.4], seed: 12 }); g.box(0, 19, -41, 18, 2.8, 5, { color: 0xe9e4d6, fac: [1.4, 2.8, 0.86, 0.5], seed: -4 });
  g.box(0, 19, -47, 3, 6, 4, o);
  for (let z = -28; z < 34; z += 12.8) for (let x = -3; x <= 3; x++) { const n = rng.int(1, 4); for (let y = 0; y < n; y++) container(g, { x: x * 2.5, z, y: 6.1 + y * 2.62, yaw: 0, color: rng.pick([0xb5442e, 0x2d6a8a, 0xd08a2c, 0x4c7a4a, 0x8b8f93, 0x7a3550, 0xe0d6bd]) }); }
  const m = new THREE.Mesh(g.build(), solid);
  m.position.set(-370, WATER_Y, 50); m.rotation.y = Math.PI / 2;
  m.castShadow = m.receiveShadow = true;
  root.add(m);
  return m;
}
