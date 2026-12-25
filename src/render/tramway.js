// The tram line: overhead wires with all they hang from, and the six stops.
import * as THREE from 'three';
import { K } from './finish.js';
import { made } from './smith.js';
import { STOP_COUNT } from './prints.js';
import { frontDoors } from './places.js';
import { CURB } from '../world/layout.js';
import { S } from '../world/surface.js';

const PI = Math.PI; const TEAL = made(0x1f6f6b, K.PAINT, 0.35); const FRAME = made(0x33393d, K.PAINT, 0.38, 0.2); const ZINC = made(0xa3a9ab, K.ZINC, 0.42, 0.75); const OAK = made(0x9a7148, K.WOOD, 0.55); const PRINT = made(0xffffff, K.PRINT, 0.3); const GLASS = made(0xbfd3d0, K.PLASTIC, 0.05); const DARK = made(0x15171a, K.PLASTIC, 0.6);
const WIRE_Y = 5.42; const HALF = 9.6; // height of the contact wire above the rails, and half the width of the street

export const TRAM = {
  // Slender mast beside the road that the wires are strung from.
  pylon: { near: 42, far: 260, make(g, at) {
    const s = made(0x39443f, K.PAINT, 0.42); g.turn(0, 0, 0, [[0.17, 0], [0.17, 0.03], [0.12, 0.05]], s, { seg: 16 });
    g.turn(0, 0, 0, [[0.1, 0.04], [0.098, 1.2], [0.088, 1.25], [0.066, 7.0], [0.07, 7.02], [0.05, 7.08], [0.001, 7.1]], s, { seg: 16, ao: (h) => 0.6 + Math.min(0.4, h * 2) });
    for (const y of [6.55, 6.72]) g.turn(0, 0, 0, [[0.07, y - 0.03], [0.082, y - 0.025], [0.082, y + 0.025], [0.07, y + 0.03]], ZINC, { seg: 14, cap: false }); if (g.fine) g.wrap(0, 0, 0.0945, 1.5, 1.66, 0, 0.12, at.danger, PRINT);
  } },
  // Ring in the wall of a house.
  rosette: { near: 45, far: 90, shadow: false, make(g, at) { g.at(0, 0, 0, () => { g.turn(0, 0, 0, [[0.17, 0], [0.175, 0.02], [0.13, 0.035], [0.12, 0.05], [0.05, 0.06], [0.04, 0.09]], made(0x34423c, K.CAST, 0.5), { seg: 16 }); g.pipe(Array.from({ length: 13 }, (_, k) => [Math.sin((k / 12) * 2 * PI) * 0.045, 0.12 + Math.cos((k / 12) * 2 * PI) * 0.045, 0]), 0.011, ZINC, { seg: 5, caps: false }); }, 0, PI / 2); } },
  // Two metres of platform; the tram stops along its +x side.
  platform: { near: 60, far: 200, shadow: false, make(g, at) {
    const edge = made(0xc9c6bc, K.STONE, 0.85); g.board(0, 0, 0, 1.0, 0.13, 2.0, made(0x6f7272, K.STONE, 0.9), 0); for (const x of [-0.53, 0.53]) g.board(x, 0, 0, 0.13, 0.145, 1.996, edge, 0.012);
    for (let k = 0; k < 6; k++) for (let j = 0; j < 2; j++) if (g.fine) g.board(-0.3 + j * 0.3, 0.128, -0.833 + k * 0.333, 0.296, 0.008, 0.329, made([0x7c7f7e, 0x747776, 0x838583][(k * 2 + j) % 3], K.STONE, 0.9), 0.003);
    g.board(0.3, 0.128, 0, 0.29, g.fine ? 0.009 : 0.035, 1.99, made(0xe6e4da, K.STONE, 0.8), 0.003); if (g.fine) for (let k = 0; k < 4; k++) g.board(0.2 + k * 0.066, 0.135, 0, 0.028, 0.007, 1.98, made(0xf0eee6, K.STONE, 0.8), 0.003);
  } },
  // Its end slopes down towards +z.
  ramp: { near: 60, far: 200, shadow: false, make(g, at) {
    const s = made(0x6f7272, K.STONE, 0.9); const e = made(0xc9c6bc, K.STONE, 0.85); g.poly([[-0.595, 0.14, 0], [-0.595, 0.004, 1.1], [0.595, 0.004, 1.1], [0.595, 0.14, 0]], s, [[0, 0], [0, 1.1], [1.19, 1.1], [1.19, 0]]);
    if (g.fine) g.at(0, 0.072, 0.55, () => { for (let k = 0; k < 4; k++) for (let j = 0; j < 4; j++) g.board(-0.45 + j * 0.3, -0.006, -0.405 + k * 0.27, 0.294, 0.014, 0.264, made([0x9c9d99, 0x929490, 0xa4a49e][(k * 3 + j * 2) % 3], K.STONE, 0.9), 0.003); }, 0, 0.123);
    for (const x of [-1, 1]) g.poly((x > 0 ? [[0.595, 0, 0], [0.595, 0.14, 0], [0.595, 0.004, 1.1]] : [[-0.595, 0, 0], [-0.595, 0.004, 1.1], [-0.595, 0.14, 0]]), e);
  } },
  // Glass shelter, its open side towards +z: a bench, a light along the roof, and a case for posters at the right-hand end. Low enough to stand under the awning of a shop.
  shelter: {
    near: 60, far: 180,
    make(g, at) {
      for (const x of [-1.96, -0.66, 0.64, 1.94]) g.board(x, 0, -0.6, 0.06, 2.14, 0.06, FRAME, 0.006, [0.6, 1]); g.board(-1.96, 0, 0.36, 0.06, 2.14, 0.06, FRAME, 0.006, [0.6, 1]); for (const y of [0.22, 1.96]) { g.board(0, y, -0.6, 3.9, 0.045, 0.04, FRAME, 0.004); g.board(-1.96, y, -0.12, 0.04, 0.045, 0.94, FRAME, 0.004); }
      const roof = (u, v) => [-2.12 + u * 4.24, 2.16 + 0.09 * Math.sin((0.15 + v * 0.7) * PI), 0.7 - v * 1.42]; g.sheet(roof, 2, 8, made(0x5d6a6c, K.PAINT, 0.4, 0.2), { thick: 0.05, uv: (u, v) => [u * 4.2, v * 1.4] }); g.board(0, 2.11, 0.7, 4.26, 0.15, 0.05, TEAL, 0.008); g.board(0, 2.11, -0.72, 4.26, 0.12, 0.04, TEAL, 0.008); for (const x of [-2.13, 2.13]) g.board(x, 2.11, 0, 0.04, 0.16, 1.42, TEAL, 0.008);
      g.board(0, 2.1, 0.1, 3.5, 0.03, 0.1, made(0xfff0d8, K.PLASTIC, 0.3, 0, -5), 0); g.board(1.94, 0.22, -0.02, 0.15, 1.78, 1.24, FRAME, 0.012);
      const see = (x, z, w, yaw) => g.at(x, 0, z, () => {
        g.glass.poly([[-w / 2, 0.27, 0], [w / 2, 0.27, 0], [w / 2, 1.96, 0], [-w / 2, 1.96, 0]], { ...GLASS, ao: 0.14 }); g.glass.poly([[w / 2, 0.27, 0], [-w / 2, 0.27, 0], [-w / 2, 1.96, 0], [w / 2, 1.96, 0]], { ...GLASS, ao: 0.14 });
        for (const y of [1.08, 1.5]) for (let k = 0; k < 14; k++) g.glass.poly([[-w / 2 + (w * (k + 0.25)) / 14, y, 0.003], [-w / 2 + (w * (k + 0.75)) / 14, y, 0.003], [-w / 2 + (w * (k + 0.75)) / 14, y + 0.04, 0.003], [-w / 2 + (w * (k + 0.25)) / 14, y + 0.04, 0.003]], { ...made(0xf2f4f2, K.PLASTIC, 0.5), ao: 1 });
      }, yaw);
      if (g.fine) { for (const x of [-1.31, -0.01, 1.29]) see(x, -0.6, 1.24, 0); see(-1.96, -0.12, 0.9, PI / 2); }
      for (let k = 0; k < 3; k++) g.board(-0.62, 0.44, -0.22 - k * 0.12, 2.3, 0.035, 0.105, OAK, 0.007); for (const x of [-1.5, -0.62, 0.26]) { g.board(x, 0.4, -0.36, 0.05, 0.04, 0.42, FRAME, 0.004); g.board(x, 0, -0.45, 0.05, 0.4, 0.05, FRAME, 0.004); }
      g.board(-1.25, 1.75, 0.5, 0.94, 0.35, 0.09, DARK, 0.01); if (g.fine) {
        g.pipe([[-1.5, 2.1, 0.5], [-1.5, 2.17, 0.5]], 0.014, DARK, { seg: 6 }); g.pipe([[-1.0, 2.1, 0.5], [-1.0, 2.17, 0.5]], 0.014, DARK, { seg: 6 }); g.print(-1.25, 1.925, 0.547, 0.86, 0.318, at.due, { ...PRINT, glow: 2.2 });
        g.at(-1.25, 1.925, 0.453, () => g.print(0, 0, 0, 0.86, 0.318, at.due, { ...PRINT, glow: 2.2 }), PI); g.board(1.29, 1.02, -0.56, 0.5, 0.7, 0.03, FRAME, 0.006); g.print(1.29, 1.37, -0.543, 0.46, 0.65, at.times, PRINT);
      }
    },
  },
  // Poster behind glass, lit after dark; and the name of the stop along the roof.
  poster: { near: 60, far: 160, shadow: false, make(g, at) { g.print(0, 0, 0, 1.06, 1.55, at['ad:0'], { ...PRINT, kind: K.PRINT + K.SHIFT, rough: 0.12, glow: -1.3 }); if (g.fine) for (const [x, y, w, h] of [[0, 0.8, 1.16, 0.05], [0, -0.85, 1.16, 0.05], [-0.555, -0.8, 0.05, 1.6], [0.555, -0.8, 0.05, 1.6]]) g.board(x, y, 0, w, h, 0.025, FRAME, 0.004); } },
  stopname: { near: 60, far: 140, shadow: false, make(g, at) { g.print(0, 0, 0, 1.0, 0.3, at['stop:0'], { ...PRINT, kind: K.PRINT + K.SHIFT, glow: -0.8 }); } },
  // Pole with the sign of the stop on both sides and a case with the timetable.
  flag: { near: 45, far: 150, make(g, at) { g.turn(0, 0, 0, [[0.08, 0], [0.08, 0.01], [0.04, 0.03]], ZINC, { seg: 14 }); g.turn(0, 0, 0, [[0.034, 0.02], [0.034, 3.05], [0.02, 3.08], [0.001, 3.085]], TEAL, { seg: 14 }); g.board(0.4, 2.56, 0, 0.78, 0.4, 0.03, TEAL, 0.008); g.board(0, 1.15, 0.05, 0.34, 0.5, 0.04, FRAME, 0.006); g.print(0, 1.4, 0.0712, 0.3, 0.43, at.times, PRINT); } },
};

// Picks the place on either side that wires can be tied to: a mast that is there already, a house, or a mast of their own.
function anchors(city, masts, put, room) {
  const { path } = city.tram; const walk = (p) => { const s = city.surface(p.x, p.z); return (s === S.WALK || s === S.PLAZA) && city.kerb.at(p.x, p.z) > 0.25; };
  const wall = (s, side) => {
    const p = path.at(s, side * HALF); const n = [-p.dz * side, p.dx * side]; let best = null;
    for (const b of city.buildings) { if (Math.abs(b.x - p.x) > 45 || Math.abs(b.z - p.z) > 45 || b.h < 8.6) continue; for (let i = 0; i < b.poly.length; i++) {
      const a = b.poly[i]; const c = b.poly[(i + 1) % b.poly.length]; const ex = c[0] - a[0]; const ez = c[1] - a[1]; const den = n[0] * ez - n[1] * ex; if (Math.abs(den) < 1e-6) continue;
      const t = ((a[0] - p.x) * ez - (a[1] - p.z) * ex) / den; const u = ((a[0] - p.x) * n[1] - (a[1] - p.z) * n[0]) / den;
      if (t > 0 && t < 9 && u > 0.03 && u < 0.97 && (!best || t < best.t)) best = { t, b, x: p.x + n[0] * t, z: p.z + n[1] * t, yaw: Math.atan2(-n[0], -n[1]) };
    } } return best;
  };
  const mast = (s, side, most) => { let best = null; for (const q of masts) { const d = Math.abs(q.s - s); if (q.side === side && d < most) { most = d; best = [q.x, q.y, q.z]; } } return best; };
  // A mast that is there anyway, else a house front, else a mast somewhat farther along, and only then one of its own.
  return (s, side) => {
    const close = mast(s, side, 4.5); if (close) return close;
    const w = wall(s, side); if (w && ['canal', 'brick', 'house', 'plinth'].includes(w.b.style)) { const y = w.b.h < 11 ? 8.4 : 7.22; put('rosette', w.x, y, w.z, w.yaw, { loose: false }); return [w.x + Math.sin(w.yaw) * 0.13, y, w.z + Math.cos(w.yaw) * 0.13]; } // on the brick between two rows of windows
    const far = mast(s, side, 7.2); if (far) return far;
    for (let k = 0; k < 24; k++) {
      const e = s + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.8; if (masts.some((q) => q.side === side && Math.abs(q.s - e) < 3.4)) continue; const p = path.at(e, side * (HALF + 0.45)); if (!walk(p) || !room.free(p.x, p.z, 1.1)) continue;
      const o = put('pylon', p.x, CURB, p.z, Math.atan2(-p.dz * side, p.dx * side), { tall: true }); room.take(o.x, o.z); masts.push({ x: o.x, y: 6.75, z: o.z, s: e, side }); return [o.x, 6.75, o.z];
    }
    return null;
  };
}
// Lines at least about a pixel wide that grow fainter instead of thinner, so that they neither shimmer nor break up into dots.
function wires(lines) {
  const n = lines.length; const p = new Float32Array(n * 12); const q = new Float32Array(n * 12); const e = new Float32Array(n * 8); const i = [];
  lines.forEach(([a, b, r], k) => { for (let j = 0; j < 4; j++) { const back = j > 1; p.set(back ? b : a, (k * 4 + j) * 3); q.set(back ? a : b, (k * 4 + j) * 3); e.set([(j % 2 ? 1 : -1) * (back ? -1 : 1), r], (k * 4 + j) * 2); } i.push(k * 4, k * 4 + 1, k * 4 + 3, k * 4, k * 4 + 3, k * 4 + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('other', new THREE.BufferAttribute(q, 3)); g.setAttribute('edge', new THREE.BufferAttribute(e, 2)); g.setIndex(i); g.computeBoundingSphere();
  const size = new THREE.Vector2(); const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uSize: { value: size } },
    vertexShader: `attribute vec3 other; attribute vec2 edge; uniform vec2 uSize; varying float vThin;
      #include <fog_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mvPosition, q = projectionMatrix * modelViewMatrix * vec4(other, 1.); const float near = .15;
        if (p.w < near && q.w > near) p = mix(q, p, (q.w - near) / (q.w - p.w)); else if (q.w < near && p.w > near) q = mix(p, q, (p.w - near) / (p.w - q.w));
        vec2 d = (q.xy / q.w - p.xy / p.w) * uSize; d = length(d) > 1e-4 ? normalize(d) : vec2(1., 0.); float r = edge.y * projectionMatrix[1][1] * uSize.y * .5 / max(p.w, near), w = max(r, .7); vThin = pow(min(1., r / w), .62);
        p.xy += vec2(-d.y, d.x) * edge.x * w * 2. / uSize * p.w; gl_Position = p;
        #include <fog_vertex>
      }`,
    fragmentShader: `varying float vThin;
      #include <common>
      #include <fog_pars_fragment>
      void main() { vec3 outgoingLight = vec3(.018, .019, .021); vec4 diffuseColor = vec4(1., 1., 1., vThin);
        #include <opaque_fragment>
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.layers.set(1); mesh.renderOrder = 1; mesh.name = 'wires'; mesh.onBeforeRender = (r) => { const t = r.getRenderTarget(); if (t) size.set(t.width, t.height); else r.getDrawingBufferSize(size); }; return mesh;
}

// put(kind, x, y, z, yaw, options) adds a thing, fix(parent, ...) a part of one; lamps: the lamp masts; room: what is taken along the kerb; trade: the shops.
export function tramway(city, put, fix, lamps, room, trade) {
  const { path, offset, stops, nodes, s0, s1 } = city.tram; const lines = []; const deck = (p) => city.groundHeight(p.x, p.z);
  // Masts along the line that are there already, with the height at which a wire is tied to them.
  const masts = lamps.filter((l) => l.kind === 'double' || l.y > 0.5).map((l) => ({ l, q: path.near(l.x, l.z) })).filter(({ q }) => q.d < HALF + 1.3).map(({ l, q }) => ({ x: l.x, y: l.y + (l.kind === 'double' ? 6.75 : 5.95), z: l.z, s: q.s, side: Math.sign(q.side) }));
  const turn = (s) => { const a = path.at(s - 6); const b = path.at(s + 6); return Math.abs(Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz)) / 12; }; const tie = anchors(city, masts, put, room);
  const at = []; for (let s = s0 + 2; s < s1;) { at.push(s); let bent = 1e-4; for (let k = 0; k <= 7; k++) bent = Math.max(bent, turn(Math.min(s1, s + k * 4))); const most = Math.min(30, Math.max(10, Math.sqrt(2.2 / bent))); const next = masts.filter((m) => m.s > s + most * 0.55 && m.s <= s + most).sort((a, b) => b.s - a.s)[0]; s = next ? next.s : s + most; } at.push(s1);
  const hung = at.map((s) => {
    const T = [-offset, offset].map((o) => { const p = path.at(s, o); return [p.x, deck(p) + WIRE_Y, p.z]; }); const A = tie(s, -1); const B = tie(s, 1); const up = T.map((t) => [t[0], t[1] + 0.34, t[2]]);
    for (const [a, b] of [[A, up[0]], [up[0], up[1]], [B, up[1]]]) if (a) { lines.push([a, b, 0.0065]); const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const m = (d) => [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * d) / l); if (l > 2.4) lines.push([m(a === up[0] ? l / 2 - 0.08 : 1.1), m(a === up[0] ? l / 2 + 0.08 : 1.28), 0.026]); }
    T.forEach((t, k) => { lines.push([up[k], t, 0.01], [[t[0], t[1] + 0.05, t[2]], [t[0], t[1] + 0.17, t[2]], 0.026]); }); return T;
  });
  for (let k = 1; k < hung.length; k++) for (const j of [0, 1]) {
    const [a, b] = [hung[k - 1][j], hung[k][j]]; const n = Math.max(1, Math.round((at[k] - at[k - 1]) / 5)); let was = a;
    for (let i = 1; i <= n; i++) { const u = i / n; const p = path.at(at[k - 1] + (at[k] - at[k - 1]) * u); const q = i === n ? b : [a[0] + (b[0] - a[0]) * u, deck(p) + WIRE_Y - 0.05 * Math.sin(u * PI), a[2] + (b[2] - a[2]) * u]; lines.push([was, q, 0.0075]); was = q; }
  }

  const doors = frontDoors(city, trade);
  stops.forEach((s, i) => { for (const side of [1, -1]) {
    // A platform as long as the crossings allow, on the side where the doors open.
    let [a, b] = side > 0 ? [s - 27, s + 1] : [s - 1, s + 27]; for (const n of nodes) { const r = n.n.r + 6; if (n.s < s && n.s + r > a) a = n.s + r; if (n.s > s && n.s - r < b) b = n.s - r; } if (b - a < 14) { if (side > 0) b = Math.max(b, a + 14); else a = Math.min(a, b - 14); }
    const count = Math.floor((b - a - 2) / 2); const from = (a + b) / 2 - count; const on = (e, off) => { const p = path.at(e, side * off); return { ...p, yaw: Math.atan2(p.dx, p.dz) + (side < 0 ? PI : 0) }; }; for (let k = 0; k < count; k++) { const p = on(from + 1 + k * 2, 3.74); put('platform', p.x, 0, p.z, p.yaw, { loose: false }); }
    for (const [e, back] of [[from, true], [from + count * 2, false]]) { const p = on(e, 3.74); put('ramp', p.x, 0, p.z, p.yaw + (back === side > 0 ? PI : 0), { loose: false }); }
    const h = on(side > 0 ? from - 1.7 : from + count * 2 + 1.7, 3.74); put('pillar', h.x, 0, h.z, h.yaw + PI, { size: 0.1 });
    const f = on(side > 0 ? from + count * 2 - 1.4 : from + 1.4, 4.12); const flag = put('flag', f.x, 0.14, f.z, f.yaw, { tall: true }); for (const k of [0, PI]) fix(flag, 'stopname', 0.4, 2.76, k ? -0.0165 : 0.0165, k, { print: ['stop:0', `stop:${i % STOP_COUNT}`], scale: [0.76, 1.2, 1] });
    // The shelter keeps its back to the houses, behind the line that people walk along, well away from their doors and near the middle of the platform.
    const mid = (a + b) / 2; const m = path.at(mid); const close = doors.filter(([x, z]) => Math.abs(x - m.x) < 26 && Math.abs(z - m.z) < 26); let spot = null; for (let k = 0; k < 40; k++) {
      const e = mid + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.7; const p = path.at(e, side * (HALF + 3.28)); const yaw = Math.atan2(p.dz * side, -p.dx * side); const c = Math.cos(yaw); const t = Math.sin(yaw);
      let good = room.free(p.x, p.z, 2.3);
      for (const [u, v] of [[-2.3, -1.15], [2.3, -1.15], [0, -1.15], [-2.3, 0.7], [2.3, 0.7]]) { const x = p.x + u * c + v * t; const z = p.z - u * t + v * c; const q = city.surface(x, z); if ((q !== S.WALK && q !== S.PLAZA) || city.front.at(x, z) > -0.04 || city.kerb.at(x, z) < 2.4) good = false; } if (!good) continue;
      const score = Math.min(4, ...close.map(([x, z]) => Math.hypot(x - p.x, z - p.z))) - Math.abs(e - mid) * 0.03; if (score > (spot?.score ?? 0)) spot = { p, yaw, c, t, score };
    }
    if (spot) {
      const { p, yaw, c, t } = spot;
      const box = put('shelter', p.x, CURB, p.z, yaw, { size: 0.6, reach: 1.6, tall: true }); room.take(p.x, p.z, 2.2); const ads = [`ad:${(i * 2 + (side > 0 ? 1 : 0)) % 6}`, `ad:${(i * 2 + 3 + (side > 0 ? 1 : 0)) % 6}`];
      for (const j of [0, 1]) fix(box, 'poster', 1.94 + (j ? -0.09 : 0.09), 1.11, -0.02, j ? -PI / 2 : PI / 2, { print: ['ad:0', ads[j]] });
      fix(box, 'stopname', 0, 2.185, 0.727, 0, { print: ['stop:0', `stop:${i % STOP_COUNT}`], scale: [0.44, 0.46, 1] });
      const w = [p.x + c * 2.75, p.z - t * 2.75]; if (city.front.at(...w) < -0.3) put('bin', w[0], CURB, w[1], yaw, { color: 0x1f6f6b });
    }
  } });
  return wires(lines);
}
