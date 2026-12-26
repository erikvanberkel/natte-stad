// Two things to walk round: the fountain on the star square, an umbrella under which it always rains, and the bandstand in the park.
import * as THREE from 'three';
import { Craft, arc, circle, lerp, mix } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';

const { PI, cos, sin, abs } = Math; const TAU = PI * 2; const CURB = 0.12;
const STONE = cloth(0x8f897c, 'STONE', 0.75); const SMOOTH = cloth(0x969084, 'PLASTER', 0.62); const STEEL = coat(0xa9b0b2, 0.1, 0.35); const BRASS = cloth(0xa57f33, 'PLAIN', 0.32, 0.85);
const DARK = coat(0x23292b, 0.1, 0.45); const LAMP = skin(0xffe2b4, CLOTH.PLAIN, 0.4, 0, -2.8);

// ---- The umbrella ----
const FALL = 4.15; const TOP = 11.05; const THREADS = 44; const WATER = 0.47;
const POOL = `{
  vec2 p = vRun; float r = length(p), a = atan(p.y, p.x), sector = ${(TAU / THREADS).toFixed(5)}, d = length(vec2((fract(a / sector) - .5) * sector * r, r - ${FALL})), beat = h12(vec2(floor(a / sector), 1.)) * 9.;
  // Rings where the threads of water land, and a swell that wanders over everything.
  float ring = cos(d * 34. - uTime * 11. - beat) * exp(-d * 5.) * .55; vec2 out_ = normalize(vec2(1e-4) + p), e = vec2(.06, 0.); vec2 q = p * 2.1 + vec2(uTime * .35, -uTime * .27); float h = vnoise(q) + .5 * vnoise(q * 2.3 - uTime * .4);
  vec2 slope = vec2(h - vnoise(q + e) - .5 * vnoise((q + e) * 2.3 - uTime * .4), h - vnoise(q + e.yx) - .5 * vnoise((q + e.yx) * 2.3 - uTime * .4)) * 2.2 + out_ * ring * sign(r - ${FALL});
  gN = normalize(vec3(slope * .5, 1.)); vec2 floor_ = p + slope * .22, tile = floor_ / .16, f = abs(fract(tile) - .5); float joint = mix(1. - .5 * max(line(.5 - f.x, .05, px.x / .16), line(.5 - f.y, .05, px.y / .16)), .9, smoothstep(.3, .9, px.x / .16)), star = step(.32, abs(fract(atan(floor_.y, floor_.x) / 6.2832 * 8.) - .5) + length(floor_) * .06);
  c = mix(vec3(.062, .1, .078), vec3(.018, .042, .038), star) * (.75 + .5 * h12(floor(tile))) * joint * .75; c = mix(c, vec3(.4, .45, .44), .5 * smoothstep(.16, .02, d)); diffuseColor.rgb = c; gRough = .07; gPane = .6;
  float lamps = 0.; for (int i = 0; i < 6; i++) { float t = float(i) * 1.0472 + .52; vec2 l = floor_ - vec2(sin(t), cos(t)) * 2.75; lamps += exp(-dot(l, l) * 1.6); } gGlow = (vec3(.42, .72, .56) * (lamps * 1.5 + .16) + c) * (.6 + .4 * h) * uNight * .8;
}`;
// Threads of water that fall faster and faster, and so come apart into drops lower down; and the drops that jump up where they land (green in their colour). x runs
// from -1 to 1 over a ribbon, whose half width is RIBBON or SPLASH metres, while relief counts in metres.
const RIBBON = 0.035; const SPLASH = 0.17;
const RAIN = `{
  float x = vRun.x, id = vTint.r * 97.; gPane = 1.; gRough = .12; diffuseColor.rgb = vec3(.5, .56, .58); own = 0.;
  if (vTint.g > .5) {
    for (int i = 0; i < 6; i++) {
      vec3 q = h32(vec2(float(i) + id, floor(uTime * 2.3 + float(i) * .39 + id))); float t = fract(uTime * 2.3 + float(i) * .39 + id);
      own += smoothstep(1., .3, length(vec2(x - (q.x - .5) * 2. * t, vRun.y - 4. * t * (1. - t) * (.35 + .6 * q.y))) / (.05 + .07 * q.z)) * (1. - t);
    }
    own = min(own, 1.) * .55; gGlow = vec3(.9, .8, .6) * uNight * .5;
  } else {
    float low = 1. - vRun.y / ${(TOP - WATER).toFixed(2)}, t = (sqrt(2.2 + ${((TOP - WATER) * 19.6).toFixed(1)} * low) - 1.5) / 9.8, run = (uTime - t) * 26. + id; float beads = vnoise(vec2(id, run)) * .75 + vnoise(vec2(id + 40., run * 2.3)) * .25, apart = smoothstep(.0, .3, low);
    float r = (.008 + .014 * beads) * smoothstep(.62 * apart - .12, .62 * apart + .1, beads), w = max(r, px.x * ${RIBBON}); own = r / w * smoothstep(1., .25, abs(x) * ${RIBBON} / w) * .9; gN = vec3(x * ${RIBBON / 2}, 0., 1.);
    gGlow = vec3(1., .72, .46) * uNight * (.1 + .7 * low * low);
  }
}`;

export function paraplu(yard, l) {
  const at = (o) => yard.pile(l.x, l.z, { cell: 60, key: 'paraplu', ...o }).at(l.x, CURB, l.z); const big = at({ rough: 130 }); const lit = big.lit(0.75); const fine = at({ near: 170 });
  const glow = at({ near: 170 }).lit(0.8);
  // Basin: a step, a bellied wall and a rim to sit on.
  const wall = [[5.18, 0], [5.18, 0.1], [5.06, 0.12], [4.97, 0.15], [4.93, 0.24], [4.95, 0.4], [5.05, 0.47], [5.12, 0.5], [5.14, 0.57], [5.1, 0.63], [4.62, 0.645], [4.56, 0.6], [4.54, 0.3]];
  big.lathe(wall, 64, SMOOTH, { shade: [0.75, 0.85, 0.8, 0.7, 0.8, 0.8, 0.75, 1, 1, 1, 1, 0.9, 0.6] });
  for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; fine.lathe(wall.map(([r, y]) => [r + 0.003, y + 0.002]), 1, cloth(0x4a463e, 'PLAIN', 0.9), { a0: a - 0.0011, a1: a + 0.0011 }); }
  // The handle rests on a boulder; from the grip up it is steel.
  big.lathe([[1.5, 0.2], [1.46, 0.5], [1.3, 0.72], [0.95, 0.84], [0.001, 0.88]], 24, cloth(0x7f7b72, 'PLASTER', 0.85));
  {
    const W = cloth(0x6a3a1c, 'WOOD', 0.3); const bend = Array.from({ length: 13 }, (_, i) => { const a = PI + (i / 12) * PI; return [0.8 + cos(a) * 0.8, 1.72 + sin(a) * 0.8, 0]; });
    lit.tube([[0, 4, 0], [0, 3, 0], ...bend, [1.6, 2.05, 0], [1.59, 2.16, 0], [1.6, 2.22, 0]], (t) => (t > 0.985 ? 0.02 : t > 0.95 ? 0.2 : 0.235), W, 16);
    lit.at(0, 3.95, 0).lathe([[0.25, 0], [0.3, 0.04], [0.3, 0.16], [0.26, 0.2], [0.26, 0.42], [0.3, 0.46], [0.3, 0.54], [0.18, 0.6]], 20, BRASS);
  }
  lit.pipe([0, 4.4, 0], [0, 13.3, 0], 0.165, STEEL, 18, 0.13); lit.at(0, 8.5, 0).lathe([[0.2, -0.5], [0.27, -0.46], [0.27, 0.3], [0.36, 0.34], [0.36, 0.46], [0.2, 0.52]], 20, BRASS);
  big.at(0, 13.1, 0).lathe([[0.12, -0.12], [0.62, -0.12], [0.6, 0.02], [0.36, 0.14], [0.2, 0.26], [0.17, 0.6], [0.24, 0.66], [0.24, 0.74], [0.1, 0.84], [0.03, 1.4], [0.001, 1.42]], 18, BRASS);
  // Eight ribs; between them the cloth hangs in tight, with a rim cut in shallow arches.
  const rib = (k, t, d = 0) => { const a = (k / 8) * TAU; const b = t * 1.42; const r = (7.25 + d) * sin(b); return [sin(a) * r, 9.55 + (3.75 + d) * cos(b), cos(a) * r]; };
  const panel = (k, u, t, d = 0) => {
    const q = 1 - (2 * u - 1) ** 2; const e = t * (1 - 0.085 * q * t ** 5); const p = lerp(rib(k, e, d), rib(k + 1, e, d), u); const s = 0.3 * q * sin(e * PI * 0.92);
    return [p[0] * (1 - s * 0.05), p[1] - s * 0.55, p[2] * (1 - s * 0.05)];
  };
  for (let k = 0; k < 8; k++) {
    const color = k % 2 ? 0xe2d6bb : 0xb0291f; big.sheet(8, 16, (u, v) => panel(k, u, 1 - v, 0.025), skin(color, OWN.CANVAS, 0.55), { shade: 1 });
    lit.sheet(8, 12, (u, v) => panel(k, 1 - u, 1 - v, -0.02), skin(color, OWN.CANVAS, 0.8, 0, 0.1), { shade: (u, v) => mix(0.95, 0.6, v) });
    lit.tube(Array.from({ length: 11 }, (_, i) => rib(k, i / 10, -0.07)), (t) => 0.055 - 0.02 * t, DARK, 6);
    big.tube(Array.from({ length: 11 }, (_, i) => panel(k, i / 10, 1, 0.01)), 0.028, skin(k % 2 ? 0xc9bd9f : 0x8a1f18, OWN.CANVAS, 0.7), 5);
    big.tube(Array.from({ length: 11 }, (_, i) => rib(k, i / 10, 0.045)), 0.022, skin(0x8a1f18, OWN.CANVAS, 0.7), 4);
    const tip = rib(k, 1.012); big.ball(...tip, 0.1, BRASS, 10); lit.pipe([sin((k / 8) * TAU) * 0.3, 8.78, cos((k / 8) * TAU) * 0.3], rib(k, 0.62, -0.1), 0.045, STEEL, 8);
    fine.ball(...rib(k, 0.62, -0.1), 0.085, BRASS, 8);
  }
  // The pipe that feeds the rain hangs from the stretchers.
  {
    const N = 40; lit.tube(Array.from({ length: N }, (_, i) => [sin((i / N) * TAU) * FALL, TOP, cos((i / N) * TAU) * FALL]), 0.05, STEEL, 8, true);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; fine.pipe([sin(a) * FALL, TOP, cos(a) * FALL], [sin(a) * FALL, 11.42, cos(a) * FALL], 0.018, STEEL, 5); }
    for (let i = 0; i < THREADS; i++) {
      const a = ((i + 0.5) / THREADS) * TAU; fine.pipe([sin(a) * FALL, TOP - 0.03, cos(a) * FALL], [sin(a) * FALL, TOP - 0.12, cos(a) * FALL], 0.022, BRASS, 5);
    }
  }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.52; glow.at(sin(a) * 2.75, WATER - 0.06, cos(a) * 2.75).lathe([[0.17, 0], [0.17, 0.035], [0.13, 0.05], [0.001, 0.055]], 14, LAMP); }
  yard.then((f) => {
    const pool = new Craft(); pool.at(l.x, CURB + WATER, l.z).flat(circle(0, 0, 4.56, 48).map(([x, z]) => [x, 0, -z]), DARK, 1, circle(0, 0, 4.56, 48).map(([x, z]) => [x, -z]));
    const water = new THREE.Mesh(pool.heap.geometry(), f.make({}, { key: 'pool', look: POOL })); water.receiveShadow = true;
    // Every thread and every splash is a ribbon that turns to the camera.
    const rain = new Craft();
    for (let i = 0; i < THREADS; i++) {
      const a = ((i + 0.5) / THREADS) * TAU; const [x, y, z] = [l.x + sin(a) * FALL, CURB + WATER, l.z + cos(a) * FALL]; const id = (((i * 89) % 200) + 30) << 16;
      for (const [h, top, color] of [[TOP - WATER - 0.1, TOP - WATER, id], [0.2, 1, id + 0xff00]]) {
        rain.flat([[x, y, z], [x + 1e-3, y, z], [x + 1e-3, y + h, z], [x, y + h, z]], skin(color, CLOTH.PLAIN, 0.1), 1, [[-1, 0], [1, 0], [1, top], [-1, top]]);
      }
    }
    const fall = new THREE.Mesh(rain.heap.geometry(), f.make({ transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }, { key: 'thread', vertex: `vec3 way = cameraPosition - vW; transformed.xz += normalize(vec2(way.z, -way.x)) * uv.x * (tint.g > .5 ? ${SPLASH} : ${RIBBON});`, look: RAIN, end: 'gl_FragColor = vec4(totalDiffuse + min(totalSpecular, vec3(1.)) + totalEmissiveRadiance, own);' }));
    fall.userData.near = 190; fall.layers.set(1); fall.renderOrder = 2;
    water.onBeforeRender = fall.onBeforeRender = f.pass; return [water, fall];
  });
}

// ---- The bandstand ----
const GREEN = coat(0x1d4537, 0.16, 0.42); const CREAM = cloth(0xd9cfb4, 'BOARDS', 0.6); const PALE = coat(0xd9cfb4, 0.1, 0.5); const GOLD = cloth(0xa9822f, 'PLAIN', 0.3, 0.85);
const COPPER = cloth(0x5b8574, 'ZINC', 0.6, 0.15);
export function muziektent(yard, l) {
  const at = (o) => yard.pile(l.x, l.z, { cell: 60, key: 'tent', ...o }).at(l.x, CURB, l.z); const roof = at({ rough: 130 }); const big = roof.lit(0.55); const fine = at({ near: 260 }).lit(0.55);
  const close = at({ near: 70 }).lit(0.55); const floor = at({ near: 450, kind: 'floor' }).lit(0.55); const c = yard.front(l.x, l.z);
  const P = (k, r, y) => [cos((k / 8) * TAU) * r, y, sin((k / 8) * TAU) * r]; const facing = (k) => PI / 2 - ((k + 0.5) / 8) * TAU; const half = (r) => r * sin(PI / 8); const deep = (r) => r * cos(PI / 8);
  // The floor lies level with the square, a star of tiles in a ring of stone.
  {
    const tile = [cloth(0x8a4b38, 'STONE', 0.55), cloth(0xb3a88f, 'STONE', 0.55), cloth(0x2f4a44, 'STONE', 0.5)];
    const wedge = (a0, a1, r0, r1, s) => floor.flat([[cos(a0) * r0, 0.014, sin(a0) * r0], [cos(a1) * r0, 0.014, sin(a1) * r0], [cos(a1) * r1, 0.014, sin(a1) * r1], [cos(a0) * r1, 0.014, sin(a0) * r1]], s);
    const N = 48;
    for (let i = 0; i < N; i++) {
      const [a0, a1] = [(i / N) * TAU, ((i + 1) / N) * TAU]; wedge(a0, a1, 4.42, 4.95, cloth(0x8f897c, 'STONE', 0.75)); wedge(a0, a1, 4.18, 4.42, tile[2]);
      wedge(a0, a1, 2.2, 4.18, tile[(i >> 1) % 2]); wedge(a0, a1, 2.02, 2.2, tile[2]); wedge(a0, a1, 0.001, 2.02, tile[1]);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      for (const e of [-1, 1]) {
        const T = [[0, 0.02, 0], [cos(a) * 1.85, 0.02, sin(a) * 1.85], [cos(a + (e * PI) / 8) * 0.72, 0.02, sin(a + (e * PI) / 8) * 0.72]]; floor.flat(e > 0 ? T.reverse() : T, tile[e > 0 ? 0 : 2]);
      }
    }
  }
  for (let k = 0; k < 8; k++) {
    // Cast-iron columns with a leafy capital, and brackets that curl from each to the next.
    const [x, , z] = P(k, 4.2, 0); const yaw = PI / 2 - (k / 8) * TAU; const f = roof.lit(1).at(x, 0, z, yaw);
    f.lathe([[0.2, 0], [0.2, 0.09], [0.17, 0.13], [0.16, 0.5], [0.19, 0.54], [0.19, 0.6], [0.13, 0.66], [0.105, 0.74], [0.088, 3.02], [0.115, 3.05], [0.115, 3.12], [0.09, 3.16], [0.1, 3.32], [0.17, 3.52], [0.2, 3.56], [0.2, 3.66]], 16, GREEN);
    fine.at(x, 0, z, yaw).lathe([[0.118, 3.045], [0.13, 3.085], [0.118, 3.125]], 16, GOLD); fine.at(x, 0, z, yaw).lathe([[0.195, 0.535], [0.205, 0.57], [0.195, 0.605]], 16, GOLD);
    for (let i = 0; i < 8; i++) {
      const g = close.at(x, 0, z, yaw + (i / 8) * TAU); g.sheet(2, 4, (u, v) => [(u - 0.5) * 0.09 * sin(PI * (0.15 + v * 0.8)), 3.16 + v * 0.36, 0.1 + 0.11 * v * v + 0.02], i % 2 ? GOLD : GREEN);
      g.pipe([0, 0.8, 0.1], [0, 2.95, 0.083], 0.012, GREEN, 4);
    }
    for (const s of [-1, 1]) {
      const [x1, , z1] = P(k + s, 4.2, 0); const d = [x1 - x, z1 - z]; const L = Math.hypot(...d); const w = [d[0] / L, d[1] / L]; const Q = (u, y) => [x + w[0] * u, y, z + w[1] * u];
      fine.tube(arc(1.12, 2.62, 1.02, PI, PI / 2, 9).map(([u, y]) => Q(u, y)), 0.028, GREEN, 6);
      for (const [u0, y0, r, n] of [[0.36, 3.36, 0.22, 16], [0.76, 3.47, 0.13, 12]]) fine.tube(arc(u0, y0, r, 0, TAU * 0.94, n).map(([u, y]) => Q(u, y)), (t) => (t % 1 ? 0.018 : 0.003), GREEN, 5);
      close.ball(...Q(0.36, 3.36), 0.045, GOLD, 6);
    }
    // Frieze and eaves.
    const g = big.at(0, 0, 0, facing(k)); const [h, q] = [half(4.2), deep(4.2)]; g.box(-h, 3.66, q - 0.07, h, 3.76, q + 0.07, GREEN, 'xX'); g.box(-h, 4.08, q - 0.08, h, 4.22, q + 0.08, GREEN, 'xX');
    c.iron.sheet(...g.world(-h, 3.76, q), ...g.world(h, 3.76, q), 0.32, skin(0x1d4537, CLOTH.PLAIN, 0.45, 0.1), 1); g.box(-h, 4.0, q - 0.02, h, 4.08, q + 0.02, GOLD, 'xXY');
    const lobes = []; const H = half(5.3); const n = 15;
    for (let i = 0; i < n; i++) for (const [u, v] of arc(0, 0, H / n, PI, 0, 5).slice(i ? 1 : 0)) lobes.push([-H + ((2 * i + 1) * H) / n + u, 4.12 - v * 1.5]);
    fine.at(0, 0, 0, facing(k)).plate([...lobes, [H, 4.3], [-H, 4.3]], deep(5.3) - 0.02, deep(5.3), PALE, { back: true });
    roof.far.at(0, 0, 0, facing(k)).flat([[-H, 3.97, deep(5.3) - 0.01], [H, 3.97, deep(5.3) - 0.01], [H, 4.3, deep(5.3) - 0.01], [-H, 4.3, deep(5.3) - 0.01]], PALE);
    const r1 = 5.3; g.flat([[-half(r1), 4.3, deep(r1)], [-h, 4.22, q], [h, 4.22, q], [half(r1), 4.3, deep(r1)]], CREAM, 0.8);
    g.flat([[half(4.2), 4.22, deep(4.2)], [-half(4.2), 4.22, deep(4.2)], [-half(1.3), 5.55, deep(1.3)], [half(1.3), 5.55, deep(1.3)]], CREAM, [0.85, 0.85, 0.6, 0.6]);
    big.beam(P(k, 4.15, 4.2), P(k, 1.3, 5.5), 0.08, 0.14, GREEN, { cap: false });
  }
  // The roof swings up like a bell to a lantern with windows, and a cap with a gilded lyre.
  const O = (r) => Array.from({ length: 8 }, (_, k) => [cos((-k / 8) * TAU) * r, sin((-k / 8) * TAU) * r]);
  roof.course(O(5.3), 4.28, [[0, 0], [0.05, 0.01], [0.1, 0.07], [0.11, 0.16], [0.05, 0.18], [-0.12, 0.19]], GREEN);
  const bell = [[5.3, 4.46], [4.7, 4.62], [4.0, 4.88], [3.3, 5.24], [2.7, 5.66], [2.2, 6.1], [1.8, 6.5], [1.5, 6.72]];
  const cap = [[1.66, 7.5], [1.5, 7.62], [1.36, 7.84], [1.1, 8.1], [0.72, 8.3], [0.4, 8.52], [0.2, 8.82], [0.1, 9.1]];
  for (const S of [bell, cap]) for (let k = 0; k < 8; k++) {
    const g = roof.at(0, 0, 0, facing(k));
    for (let i = 0; i < S.length - 1; i++) {
      const [[r0, y0], [r1, y1]] = [S[i], S[i + 1]]; g.flat([[-half(r0), y0, deep(r0)], [half(r0), y0, deep(r0)], [half(r1), y1, deep(r1)], [-half(r1), y1, deep(r1)]], COPPER);
      for (const e of [-0.5, 0, 0.5]) if (S === bell && i < 5) fine.beam([half(r0) * e, y0 + 0.01, deep(r0)], [half(r1) * e, y1 + 0.01, deep(r1)], 0.035, 0.04, COPPER, { cap: false });
    }
    roof.tube(S.map(([r, y]) => P(k, r, y + 0.01)), 0.045, COPPER, 6);
  }
  for (let k = 0; k < 8; k++) {
    const g = big.at(0, 0, 0, facing(k)); const [h, q] = [half(1.42), deep(1.42)]; g.box(-h, 6.6, q - 0.08, h, 6.86, q, GREEN, 'xXzy'); g.box(-h, 7.36, q - 0.08, h, 7.52, q, GREEN, 'xXzY');
    g.flat([[-h, 6.86, q - 0.05], [h, 6.86, q - 0.05], [h, 7.36, q - 0.05], [-h, 7.36, q - 0.05]], skin(0xffd9a0, OWN.PANE, 0.1, 0, -1.1));
    g.box(-h, 6.86, q - 0.06, -h + 0.07, 7.36, q, GREEN, 'xyYz'); g.box(h - 0.07, 6.86, q - 0.06, h, 7.36, q, GREEN, 'XyYz'); g.box(-0.02, 6.86, q - 0.05, 0.02, 7.36, q - 0.02, GREEN, 'yYz');
  }
  // Looking up from the inside: boards round the shaft, the windows, and a painted ceiling.
  for (let k = 0; k < 8; k++) {
    const g = big.at(0, 0, 0, facing(k));
    const ring = (r0, y0, r1, y1, s, d) => g.flat([[half(r0), y0, deep(r0)], [-half(r0), y0, deep(r0)], [-half(r1), y1, deep(r1)], [half(r1), y1, deep(r1)]], s, d);
    ring(1.3, 5.55, 1.3, 6.86, CREAM, 0.6); ring(1.3, 6.86, 1.3, 7.36, skin(0xffd9a0, OWN.PANE, 0.1, 0, -1.1), 1); ring(1.3, 7.36, 0.001, 7.6, PALE, 0.55);
  }
  roof.course(O(1.66), 7.38, [[-0.24, 0], [0, 0.04], [0.03, 0.12], [-0.06, 0.13]], GREEN);
  roof.at(0, 9.05, 0).lathe([[0.1, 0], [0.2, 0.08], [0.24, 0.2], [0.18, 0.32], [0.05, 0.38], [0.03, 0.62]], 14, GOLD);
  {
    const y = 9.66;
    for (const s of [-1, 1]) roof.tube([[0, y, 0], [s * 0.2, y + 0.06, 0], [s * 0.3, y + 0.24, 0], [s * 0.22, y + 0.46, 0], [s * 0.26, y + 0.64, 0], [s * 0.36, y + 0.68, 0]], 0.028, GOLD, 6);
    roof.pipe([-0.27, y + 0.56, 0], [0.27, y + 0.56, 0], 0.024, GOLD, 6); for (const x of [-0.12, -0.04, 0.04, 0.12]) fine.pipe([x, y + 0.04, 0], [x, y + 0.56, 0], 0.008, GOLD, 4);
  }
  // Light: a crown of globes in the middle, bulbs along the eaves, and what they throw on the floor.
  yard.pool(l.x, l.z, 11.5, 11.5, 14, 0xffd9a0);
  big.pipe([0, 5.5, 0], [0, 3.95, 0], 0.022, GOLD, 6); big.tube(circle(0, 0, 0.72, 24).map(([x, z]) => [x, 3.9, z]), 0.024, GOLD, 6, true);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU; const [x, z] = [cos(a) * 0.72, sin(a) * 0.72]; fine.pipe([0, 4.25, 0], [x, 3.9, z], 0.012, GOLD, 5); big.ball(x, 4.0, z, 0.1, LAMP, 12);
    yard.lamp([l.x + x, CURB + 4.0, l.z + z], 1.1, 0xffd49a, 0, 0.9);
  }
  for (let k = 0; k < 8; k++) for (let i = 0; i < 4; i++) {
    const p = lerp(P(k, 5.16, 4.22), P(k + 1, 5.16, 4.22), i / 4); fine.ball(p[0], p[1], p[2], 0.05, LAMP, 6); yard.lamp([l.x + p[0], CURB + p[1], l.z + p[2]], 0.6, 0xffca86, 0, 1.1);
  }
  {
    const g = big.at(0, 0, 0, facing(7)); const q = deep(4.2) + 0.1;
    const n = yard.prints.text('FANFARE DE NATTE NOOT', { w: 512, h: 72, paper: '#173a2e', ink: '#e8cf8a', font: '700 {h}px Georgia, serif', size: 0.62 });
    g.box(-1.35, 3.72, q - 0.04, 1.35, 4.12, q, GOLD);
    g.flat([[-1.32, 3.75, q + 0.004], [1.32, 3.75, q + 0.004], [1.32, 4.09, q + 0.004], [-1.32, 4.09, q + 0.004]], print(-0.35), 1, n);
  }
}
