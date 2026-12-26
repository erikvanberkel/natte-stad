// The tram line: overhead wires with all they hang from, and the six stops.
import * as THREE from 'three';
import { K } from './finish.js';
import { Smith, ZINC, lift, made, rounded } from './smith.js';
import { STOP_COUNT } from './prints.js';
import { aside } from './places.js';
import { CURB } from '../world/layout.js';
import { S } from '../world/surface.js';

const PI = Math.PI; const TEAL = made(0x1f6f6b, K.GILT, 0.35); const FRAME = made(0x33393d, K.PAINT, 0.38, 0.2); const OAK = made(0x9a7148, K.WOOD, 0.55); const PRINT = made(0xffffff, K.PRINT, 0.3); const GLASS = made(0xb4d2c6, K.PLASTIC, 0.05); const EDGE = made(0x5b8d7c, K.PLASTIC, 0.2); const DARK = made(0x15171a, K.PLASTIC, 0.6);
const WIRE_Y = 5.42; const HALF = 9.6; // height of the contact wire above the rails, and half the width of the street
// The platform of a stop is a strip between the trams, whose side passes 3.0 m from the middle of the street, and the lorries, which keep 3.97 m from it. Whatever stands on it has to keep clear of both.
const DECK = [3.12, 3.87]; const POST = 3.49; const TOP = 0.12; const RAMP = 1.1;

export const TRAM = {
  // Slender mast beside the road that the wires are strung from.
  pylon: { near: 42, far: 520, make(g, at) {
    const s = made(0x39443f, K.PAINT, 0.42); g.turn(0, 0, 0, [[0.17, 0], [0.17, 0.03], [0.12, 0.05]], s, { seg: 16 });
    g.turn(0, 0, 0, [[0.1, 0.04], [0.098, 1.2], [0.088, 1.25], [0.066, 7.0], [0.07, 7.02], [0.05, 7.08], [0.001, 7.1]], s, { seg: 16, ao: (h) => 0.6 + Math.min(0.4, h * 2) });
    for (const y of [6.55, 6.72]) g.turn(0, 0, 0, [[0.07, y - 0.03], [0.082, y - 0.025], [0.082, y + 0.025], [0.07, y + 0.03]], ZINC, { seg: 14, cap: false }); if (g.fine) g.wrap(0, 0, 0.0945, 1.5, 1.66, 0, 0.12, at.danger, PRINT);
  } },
  // Ring in the wall of a house.
  rosette: { near: 45, far: 90, shadow: false, make(g, at) { g.at(0, 0, 0, () => { g.turn(0, 0, 0, [[0.17, 0], [0.175, 0.02], [0.13, 0.035], [0.12, 0.05], [0.05, 0.06], [0.04, 0.09]], made(0x34423c, K.CAST, 0.5), { seg: 16 }); g.pipe(Array.from({ length: 13 }, (_, k) => [Math.sin((k / 12) * 2 * PI) * 0.045, 0.12 + Math.cos((k / 12) * 2 * PI) * 0.045, 0]), 0.011, ZINC, { seg: 5, caps: false }); }, 0, PI / 2); } },
  // Glass shelter with its back to the pavement and its open side, +z, to the street: a bench, a light along the roof, and a case for posters at the right-hand end.
  shelter: {
    near: 60, far: 300, shade: 0.3,
    make(g, at) {
      for (const x of [-1.96, -0.66, 0.64, 1.94]) g.board(x, 0, -0.56, 0.06, 2.14, 0.06, FRAME, 0.006, [0.6, 1]); g.board(-1.96, 0, 0.36, 0.06, 2.14, 0.06, FRAME, 0.006, [0.6, 1]); for (const y of [0.22, 1.96]) { g.board(0, y, -0.56, 3.9, 0.045, 0.04, FRAME, 0.004); g.board(-1.96, y, -0.1, 0.04, 0.045, 0.9, FRAME, 0.004); }
      const roof = (u, v) => [-2.12 + u * 4.24, 2.16 + 0.09 * Math.sin((0.15 + v * 0.7) * PI), 0.66 - v * 1.34]; g.sheet(roof, 2, 8, made(0x5d6a6c, K.PAINT, 0.4, 0.2), { thick: 0.05, uv: (u, v) => [u * 4.2, v * 1.4] }); g.board(0, 2.11, 0.66, 4.26, 0.15, 0.05, TEAL, 0.008); g.board(0, 2.11, -0.68, 4.26, 0.12, 0.04, TEAL, 0.008); for (const x of [-2.13, 2.13]) g.board(x, 2.11, 0, 0.04, 0.16, 1.34, TEAL, 0.008);
      g.board(0, 2.1, 0.1, 3.5, 0.03, 0.1, made(0xfff0d8, K.PLASTIC, 0.3, 0, -5), 0); if (g.fine) for (const x of [-1.6, 0, 1.6]) g.board(x, 2.128, 0.1, 0.03, 0.09, 0.03, FRAME, 0); g.board(1.94, 0.22, -0.02, 0.15, 1.78, 1.2, FRAME, 0.012);
      // A pane: clear, but for the green of its edges, the dust that gathers low down and two rows of dots so that nobody walks into it.
      const see = (x, z, w, yaw) => g.at(x, 0, z, () => {
        for (const k of [1, -1]) g.glass.poly([[-k * w / 2, 0.27, 0], [k * w / 2, 0.27, 0], [k * w / 2, 1.96, 0], [-k * w / 2, 1.96, 0]], GLASS, null, [0.5, 0.5, 0.16, 0.16]); for (const k of [-1, 1]) g.board(k * (w / 2 - 0.006), 0.27, 0, 0.012, 1.69, 0.012, EDGE, 0); g.board(0, 1.945, 0, w, 0.012, 0.012, EDGE, 0);
        for (const y of [1.08, 1.5]) for (let k = 0; k < 14; k++) g.glass.poly([[0.25, 0], [0.75, 0], [0.75, 0.04], [0.25, 0.04]].map(([u, v]) => [-w / 2 + (w * (k + u)) / 14, y + v, 0.003]), made(0xf2f4f2, K.PLASTIC, 0.5));
      }, yaw);
      if (g.fine) { for (const x of [-1.31, -0.01, 1.29]) see(x, -0.56, 1.24, 0); see(-1.96, -0.1, 0.86, PI / 2); }
      for (let k = 0; k < 3; k++) g.board(-0.62, 0.44, -0.18 - k * 0.12, 2.3, 0.035, 0.105, OAK, 0.007); for (const x of [-1.5, -0.62, 0.26]) { g.board(x, 0.4, -0.32, 0.05, 0.04, 0.42, FRAME, 0.004); g.board(x, 0, -0.41, 0.05, 0.4, 0.05, FRAME, 0.004); }
      g.board(-1.25, 1.75, 0.5, 0.94, 0.35, 0.09, DARK, 0.01); if (g.fine) for (const x of [-1.5, -1.0]) g.pipe([[x, 2.1, 0.5], [x, 2.17, 0.5]], 0.014, DARK, { seg: 6 }); // when the next ones come, on both sides
      if (!g.crude) { for (const s of [1, -1]) g.at(-1.25, 1.925, 0.5, () => g.print(0, 0, 0.047, 0.86, 0.318, at.due, { ...PRINT, glow: 2.2 }), s > 0 ? 0 : PI); g.board(1.29, 1.02, -0.52, 0.5, 0.7, 0.03, FRAME, 0.006); g.print(1.29, 1.37, -0.503, 0.46, 0.65, at.times, PRINT); g.at(1.29, 1.37, -0.537, () => g.print(0, 0, 0, 0.44, 0.62, at['bill:4'], PRINT), PI); }
    },
  },
  // Poster behind glass, lit after dark; and the name of the stop along the roof.
  poster: { near: 60, far: 300, shadow: false, make(g, at) { g.print(0, 0, 0, 1.06, 1.55, at['ad:0'], { ...PRINT, kind: K.PRINT + K.SHIFT, rough: 0.12, glow: -1.3 }); if (g.fine) for (const [x, y, w, h] of [[0, 0.8, 1.16, 0.05], [0, -0.85, 1.16, 0.05], [-0.555, -0.8, 0.05, 1.6], [0.555, -0.8, 0.05, 1.6]]) g.board(x, y, 0, w, h, 0.025, FRAME, 0.004); } },
  stopname: { near: 60, far: 140, shadow: false, make(g, at) { g.print(0, 0, 0, 1.0, 0.3, at['stop:0'], { ...PRINT, kind: K.PRINT + K.SHIFT, glow: -0.8 }); } },
  // Post on the platform. The board with the name hangs along the tram, so that nothing sticks out into its way or that of the cars; what faces up and down the street is small.
  flag: { near: 45, far: 260, make(g, at) {
    g.turn(0, 0, 0, [[0.08, 0], [0.08, 0.01], [0.04, 0.03]], ZINC, { seg: 14 }); g.turn(0, 0, 0, [[0.034, 0.02], [0.034, 3.2], [0.02, 3.225], [0.001, 3.23]], TEAL, { seg: 14 }); g.board(0, 2.36, -0.43, 0.03, 0.42, 0.8, TEAL, 0.008);
    for (const s of [0, PI]) g.at(0, 3.0, 0, () => { g.plate(rounded(0.32, 0.32, 0.03, 3), 0.03, 0.038, ZINC, { e: 0.003 }); g.print(0, 0, 0.0392, 0.3, 0.3, at.halte, { ...PRINT, glow: -0.5 }); }, s);
    g.board(0, 1.15, 0.055, 0.3, 0.5, 0.04, FRAME, 0.006); g.print(0, 1.4, 0.0762, 0.27, 0.43, at.times, PRINT); g.at(0, 1.4, 0.0338, () => g.print(0, 0, 0, 0.27, 0.43, at.times, PRINT), PI);
  } },
};

// Picks the place on either side that wires can be tied to: a mast that is there already, a house, or a mast of their own. Gives where that is and, of a mast, which one.
function anchors(city, masts, put, room) {
  const { path } = city.tram; const walk = (p) => { const s = city.surface(p.x, p.z); return (s === S.WALK || s === S.PLAZA) && city.kerb.at(p.x, p.z) > 0.45 && aside(city, p.x, p.z, 0.5); };
  const wall = (s, side) => {
    const p = path.at(s, side * HALF); const n = [-p.dz * side, p.dx * side]; let best = null;
    for (const b of city.buildings) { if (Math.abs(b.x - p.x) > 45 || Math.abs(b.z - p.z) > 45 || b.h < 8.6) continue; for (let i = 0; i < b.poly.length; i++) {
      const a = b.poly[i]; const c = b.poly[(i + 1) % b.poly.length]; const ex = c[0] - a[0]; const ez = c[1] - a[1]; const den = n[0] * ez - n[1] * ex; if (Math.abs(den) < 1e-6) continue;
      const t = ((a[0] - p.x) * ez - (a[1] - p.z) * ex) / den; const u = ((a[0] - p.x) * n[1] - (a[1] - p.z) * n[0]) / den;
      if (t > 0 && t < 9 && u > 0.03 && u < 0.97 && (!best || t < best.t)) best = { t, b, x: p.x + n[0] * t, z: p.z + n[1] * t, yaw: Math.atan2(-n[0], -n[1]) };
    } } return best;
  };
  const mast = (s, side, most) => { let best = null; for (const q of masts) { const d = Math.abs(q.s - s); if (q.side === side && d < most) { most = d; best = q; } } return best && [[best.x, best.y, best.z], best.o]; };
  // A mast that is there anyway, else a house front, else a mast somewhat farther along, and only then one of its own.
  return (s, side) => {
    const close = mast(s, side, 4.5); if (close) return close;
    const w = wall(s, side); if (w && ['canal', 'brick', 'house', 'plinth'].includes(w.b.style)) { const y = w.b.h < 11 ? 8.4 : 7.22; put('rosette', w.x, y, w.z, w.yaw, { loose: false }); return [[w.x + Math.sin(w.yaw) * 0.13, y, w.z + Math.cos(w.yaw) * 0.13]]; } // on the brick between two rows of windows
    const far = mast(s, side, 7.2); if (far) return far;
    for (let k = 0; k < 24; k++) {
      const e = s + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.8; if (masts.some((q) => q.side === side && Math.abs(q.s - e) < 3.4)) continue; const p = path.at(e, side * (HALF + 0.6)); if (!walk(p) || !room.free(p.x, p.z, 1.1)) continue;
      const o = put('pylon', p.x, CURB, p.z, Math.atan2(-p.dz * side, p.dx * side), { tall: true }); room.take(o.x, o.z); masts.push({ o, x: o.x, y: 6.75, z: o.z, s: e, side }); return [[o.x, 6.75, o.z], o];
    }
    return [];
  };
}
// Lines at least about a pixel wide that grow fainter instead of thinner, so that they neither shimmer nor break up into dots. Each is the part from u to v of the way from a to b, r thick; o: the mast that holds it up at a.
function wires(lines) {
  const n = lines.length; const p = new Float32Array(n * 12); const q = new Float32Array(n * 12); const e = new Float32Array(n * 8); const i = [];
  const lay = ({ a, b, u = 0, v = 1 }, k) => { const [c, d] = [u, v].map((t) => a.map((x, j) => x + (b[j] - x) * t)); for (let j = 0; j < 4; j++) { p.set(j > 1 ? d : c, (k * 4 + j) * 3); q.set(j > 1 ? c : d, (k * 4 + j) * 3); } };
  lines.forEach((l, k) => { lay(l, k); for (let j = 0; j < 4; j++) e.set([j % 3 ? 1 : -1, l.r], (k * 4 + j) * 2); i.push(k * 4, k * 4 + 1, k * 4 + 3, k * 4, k * 4 + 3, k * 4 + 2); });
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
  const mesh = new THREE.Mesh(g, m); mesh.layers.set(1); mesh.renderOrder = 1; mesh.name = 'wires'; mesh.onBeforeRender = (r) => { const t = r.getRenderTarget(); if (t) size.set(t.width, t.height); else r.getDrawingBufferSize(size); };
  // When a mast goes down, the wire that was tied to it dangles from its other end.
  mesh.userData.drop = (o, floor) => { lines.forEach((l, k) => { if (l.o !== o) return; lay({ ...l, a: [l.b[0] + (l.a[0] - l.b[0]) * 0.07, floor + 0.04, l.b[2] + (l.a[2] - l.b[2]) * 0.07] }, k); for (const name of ['position', 'other']) g.attributes[name].needsUpdate = true; }); }; return mesh;
}

// The platforms of one stop, each swept along the line in one piece: a kerb, a white line, a row of tiles and a kerb with a slanted edge, sloping down at both ends. ways: [side, from, to].
function platforms(path, ways) {
  const g = new Smith(); const [r0, r1] = DECK; const kerb = made(0xb9b6ab, K.STONE, 0.85); const white = made(0xf2f0e6, K.STONE, 0.75); const joint = lift(made(0x55534d, K.STONE, 0.95));
  for (const [side, from, to] of ways) {
    const E = [from - RAMP]; for (let k = 0, n = Math.ceil(to - from); k <= n; k++) E.push(from + ((to - from) * k) / n); E.push(to + RAMP); const n = E.length - 1; const top = (k) => (k === 0 || k === n ? 0.025 : TOP);
    const at = (e, r, y) => { const p = path.at(e, side * r); return [p.x, y, p.z]; }; const slant = (k) => Math.min(0.07, top(k) * 0.6);
    // Strips from the side of the tram to that of the cars: where each begins and ends, and how far below the top.
    for (const [a, b, s, low = () => 0, deep = () => 0] of [[r0, r0, kerb, top, () => 0.012], [r0, r0 + 0.012, kerb, () => 0.012], [r0 + 0.012, r0 + 0.13, kerb], [r0 + 0.13, r0 + 0.23, white], [r0 + 0.23, r0 + 0.53, made(0x8b8d8b, K.TILES, 0.85)], [r0 + 0.53, r1 - 0.07, kerb], [r1 - 0.07, r1, kerb, () => 0, slant], [r1, r1, kerb, slant, top]]) {
      g.sheet((u, v) => { const k = Math.round(u * n); const w = side > 0 ? 1 - v : v; return at(E[k], a + (b - a) * w, top(k) - low(k) * (1 - w) - deep(k) * w); }, n, 1, s, { uv: (u, v) => [E[Math.round(u * n)], (side > 0 ? 1 - v : v) * Math.max(b - a, 0.1)] });
    }
    for (let e = from + 0.5; e < to; e++) for (const [a, b] of [[r0, r0 + 0.13], [r0 + 0.53, r1 - 0.07]]) { const q = [at(e - 0.004, a, TOP + 0.001), at(e + 0.004, a, TOP + 0.001), at(e + 0.004, b, TOP + 0.001), at(e - 0.004, b, TOP + 0.001)]; g.poly(side > 0 ? q.reverse() : q, joint); }
    for (const k of [0, n]) { const q = [at(E[k], r0, 0), at(E[k], r1, 0), at(E[k], r1, top(k) - slant(k)), at(E[k], r1 - 0.07, top(k)), at(E[k], r0, top(k))]; g.poly((side < 0) === (k === n) ? q : q.reverse(), kerb); }
  }
  return g.build();
}

// put(kind, x, y, z, yaw, options) adds a thing, fix(parent, ...) a part of one; lamps: the lamp masts, to which it adds the shelters; room: what is taken along the kerb. Gives the mesh of the wires and the shapes of the platforms, one per stop.
export function tramway(city, put, fix, lamps, room) {
  const { path, offset, stops, nodes, s0, s1 } = city.tram; const lines = []; const deck = (p) => city.groundHeight(p.x, p.z);
  // Masts along the line that are there already, with the height at which a wire is tied to them.
  const masts = lamps.filter((l) => l.kind === 'double' || l.y > 0.5).map((l) => ({ l, q: path.near(l.x, l.z) })).filter(({ q }) => q.d < HALF + 4).map(({ l, q }) => ({ o: l, x: l.x, y: l.y + (l.kind === 'double' ? 6.75 : 5.95), z: l.z, s: q.s, side: Math.sign(q.side) }));
  const turn = (s) => { const a = path.at(s - 6); const b = path.at(s + 6); return Math.abs(Math.atan2(a.dx * b.dz - a.dz * b.dx, a.dx * b.dx + a.dz * b.dz)) / 12; }; const tie = anchors(city, masts, put, room);
  const at = []; for (let s = s0 + 2; s < s1;) { at.push(s); let bent = 1e-4; for (let k = 0; k <= 7; k++) bent = Math.max(bent, turn(Math.min(s1, s + k * 4))); const most = Math.min(30, Math.max(10, Math.sqrt(2.2 / bent))); const next = masts.filter((m) => m.s > s + most * 0.55 && m.s <= s + most).sort((a, b) => b.s - a.s)[0]; s = next ? next.s : s + most; } at.push(s1);
  const hung = at.map((s) => {
    const T = [-offset, offset].map((o) => { const p = path.at(s, o); return [p.x, deck(p) + WIRE_Y, p.z]; }); const [A, left] = tie(s, -1); const [B, right] = tie(s, 1); const up = T.map((t) => [t[0], t[1] + 0.34, t[2]]);
    for (const [a, b, o] of [[A, up[0], left], [up[0], up[1]], [B, up[1], right]]) if (a) { lines.push({ a, b, r: 0.0065, o }); const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const i = a === up[0] ? l / 2 - 0.08 : 1.1; if (l > 2.4) lines.push({ a, b, u: i / l, v: (i + 0.17) / l, r: 0.026, o }); } // with an insulator in it
    T.forEach((t, k) => { lines.push({ a: up[k], b: t, r: 0.01 }, { a: t, b: up[k], u: 0.15, v: 0.5, r: 0.026 }); }); return T;
  });
  for (let k = 1; k < hung.length; k++) for (const j of [0, 1]) {
    const [a, b] = [hung[k - 1][j], hung[k][j]]; const n = Math.max(1, Math.round((at[k] - at[k - 1]) / 5)); let was = a;
    for (let i = 1; i <= n; i++) { const u = i / n; const p = path.at(at[k - 1] + (at[k] - at[k - 1]) * u); const q = i === n ? b : [a[0] + (b[0] - a[0]) * u, deck(p) + WIRE_Y - 0.05 * Math.sin(u * PI), a[2] + (b[2] - a[2]) * u]; lines.push({ a: was, b: q, r: 0.0075 }); was = q; }
  }

  const decks = stops.map((s, i) => { const ways = []; for (const side of [1, -1]) {
    // A platform as long as the crossings allow, on the side where the doors open.
    let [a, b] = side > 0 ? [s - 27, s + 1] : [s - 1, s + 27]; for (const n of nodes) { const r = n.n.r + 6; if (n.s < s && n.s + r > a) a = n.s + r; if (n.s > s && n.s - r < b) b = n.s - r; } if (b - a < 14) { if (side > 0) b = Math.max(b, a + 14); else a = Math.min(a, b - 14); }
    const [from, to] = [a + 1.2, b - 1.2]; ways.push([side, from, to]); const on = (e) => { const p = path.at(e, side * POST); return { ...p, yaw: Math.atan2(p.dx, p.dz) + (side < 0 ? PI : 0) }; };
    const h = on(side > 0 ? from - RAMP - 0.5 : to + RAMP + 0.5); put('pillar', h.x, 0, h.z, h.yaw + PI, { size: 0.1 });
    const f = on(side > 0 ? to - 1.2 : from + 1.2); const flag = put('flag', f.x, TOP, f.z, f.yaw, { tall: true }); for (const k of [-1, 1]) fix(flag, 'stopname', k * 0.0165, 2.57, -0.43, (k * PI) / 2, { print: ['stop:0', `stop:${i % STOP_COUNT}`], scale: [0.76, 1.2, 1] });
    // The shelter stands between the kerb and the line that people walk along, so that it takes nobody's door or shop window, as near to the middle of the platform as there is room.
    const mid = (a + b) / 2; for (let k = 0; k < 60; k++) {
      const p = path.at(mid + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, side * (HALF + 0.82)); const yaw = Math.atan2(p.dz * side, -p.dx * side); const c = Math.cos(yaw); const t = Math.sin(yaw); const beside = (u, v) => [p.x + u * c + v * t, p.z - u * t + v * c];
      if (![-1.7, 0, 1.7].every((u) => room.free(...beside(u, 0), 1)) || ![[-2.2, -0.6], [2.2, -0.6], [-2.2, 0.5], [2.2, 0.5]].every(([u, v]) => { const q = city.surface(...beside(u, v)); return q === S.WALK || q === S.PLAZA; })) continue;
      const box = put('shelter', p.x, CURB, p.z, yaw, { size: 0.6, reach: 1.6, tall: true }); lamps.push(box); for (const u of [-1.4, 0, 1.4]) room.take(...beside(u, 0), 1); const ads = [`ad:${(i * 2 + (side > 0 ? 1 : 0)) % 6}`, `ad:${(i * 2 + 3 + (side > 0 ? 1 : 0)) % 6}`];
      for (const j of [0, 1]) fix(box, 'poster', 1.94 + (j ? -0.09 : 0.09), 1.11, -0.02, j ? -PI / 2 : PI / 2, { print: ['ad:0', ads[j]] });
      fix(box, 'stopname', 0, 2.185, 0.727, 0, { print: ['stop:0', `stop:${i % STOP_COUNT}`], scale: [0.44, 0.46, 1] });
      const w = [beside(2.75, 0), beside(-2.75, 0)].find((q) => room.free(...q, 0.3)); if (w) { put('bin', w[0], CURB, w[1], yaw, { color: 0x1f6f6b }); room.take(...w); } break;
    }
  } return platforms(path, ways); });
  return { wires: wires(lines), decks };
}
