// Works of engineering at the edge of town: the mouths of the tram tunnel in the dyke, the fences of the port, wind turbines, and ramps
// that somebody with too much time and a car has knocked together.
import * as THREE from 'three';
import { Craft, arc, mix } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';
import { makeRng } from '../core/util.js';
import { CURB } from '../world/layout.js';
import { TUNNEL } from '../world/plan.js';

const { PI, cos, sin, exp, max, min, abs, round, sqrt, ceil, hypot, atan2 } = Math;
const CONCRETE = cloth(0x98958b, 'CONCRETE', 0.9); const STEEL = coat(0x868e91, 0.4, 0.45); const DARK = coat(0x23292b, 0.2, 0.5); const RAIL = skin(0x3a4244, CLOTH.PLAIN, 0.5, 0.3);
const ZINC = cloth(0x99a1a3, 'PLAIN', 0.45, 0.6);

// ---- The tunnel ----
// Behind the mouth the tunnel goes on, but only as a picture: where in a long hall does the line of sight end?
const HALL = `{
  vec3 d = normalize(vRay); vec2 t2 = (vec2(d.x > 0. ? 6. : -6., d.y > 0. ? 6.1 : 0.) - vRun) / (d.xy + step(abs(d.xy), vec2(1e-5)) * 1e-4); float side_ = step(t2.x, t2.y), t = min(t2.x, t2.y), z = -d.z * t, q = abs(fract(z / 8.) - .5) * 8., y = vRun.y + d.y * t, x = vRun.x + d.x * t, w = z / 900.;
  vec3 wall = mix(vec3(.26, .25, .23), vec3(.55, .52, .44), step(.9, y) * step(y, 3.3)) * (.9 + .2 * h12(floor(vec2(z / 2.5, y)))), ground = vec3(.05) + vec3(.5) * smoothstep(.05 + w, .0, min(abs(abs(abs(x) - 1.7) - .72), 1.)); vec3 base = side_ > .5 ? wall : d.y > 0. ? vec3(.2, .19, .18) : ground;
  float strip = side_ * smoothstep(.07 + w, .05, abs(y - 4.75)) * smoothstep(.85 + w, .75, q); vec3 lamp = vec3(1., .8, .52); gGlow = (base * lamp * (.1 + .9 * exp(-q * q * .14)) * .3 + lamp * 2.4 * strip) * exp(-z * .03) * (1. - .35 * (1. - uNight)); diffuseColor.rgb = vec3(0.); gN = vec3(0., 0., 1.); gRough = 1.; }`;

export function portal(yard, l) {
  const at = (o) => yard.pile(l.x, l.z, { cell: 60, key: 'portal', ...o }).at(l.x, 0, l.z, l.yaw); const big = at(); const fine = at({ near: 260 }); const close = at({ near: 70 });
  // The face is a frame 0.74 m thick, where the solid walls begin. Everything inside starts behind it, at IN. One sees as far as SEEN.
  const { front: FRONT, outer: W, seen: SEEN, end: END } = TUNNEL;
  const c = yard.front(l.x, l.z); const front = (f) => f.at(0, 0, FRONT + 0.14, PI); const F = front(big); const D = front(fine); const IN = FRONT + 0.74; yard.pool(l.x, l.z, 11.5, 14, 2.8, 0xffdca8);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [IN, SEEN] : [-SEEN, -IN]; const g = big.at(s * 6, 0, 0, (-s * PI) / 2).lit((y) => 0.12 + 0.6 * exp(-(((y - 4) / 1.6) ** 2))); g.flat([[a, 0, 0], [b, 0, 0], [b, 2.6, 0], [a, 2.6, 0]], CONCRETE, [0.55, 0.55, 0.5, 0.5]);
    g.flat([[a, 2.6, 0], [b, 2.6, 0], [b, 5.2, 0], [a, 5.2, 0]], CONCRETE, 0.5); g.flat([[a, 5.2, 0], [b, 5.2, 0], [b, 6.1, 1], [a, 6.1, 1]], CONCRETE, 0.45);
    g.flat([[a, 0.9, 0.03], [b, 0.9, 0.03], [b, 3.3, 0.03], [a, 3.3, 0.03]], skin(0xcfc9b4, OWN.PANEL, 0.4, 0, 0.09), 0.6);
    const [p, q] = s > 0 ? [-END, -IN] : [IN, END]; big.at(s * W, 0, 0, (s * PI) / 2).flat([[p, 0, 0], [q, 0, 0], [q, 8.1, 0], [p, 8.1, 0]], CONCRETE, [0.7, 0.7, 1, 1]);
    // Strips round the panels, lamps, cables on a tray, a handrail and the way out.
    const h = fine.at(s * 6, 0, 0, (-s * PI) / 2); for (const y of [0.84, 3.3]) h.box(a, y, 0, b, y + 0.06, 0.05, DARK, 'z');
    for (let z = -6; z <= 6; z += 4) {
      h.box(z - 0.75, 4.68, 0.02, z + 0.75, 4.82, 0.16, DARK, 'z');
      h.flat([[z - 0.72, 4.69, 0.165], [z + 0.72, 4.69, 0.165], [z + 0.72, 4.81, 0.165], [z - 0.72, 4.81, 0.165]], skin(0xffdca8, CLOTH.PLAIN, 0.4, 0, 1.9));
    }
    h.box(a, 4.3, 0, b, 4.34, 0.2, STEEL, 'z');
    for (let i = 0; i < 3; i++) close.at(s * 6, 0, 0, (-s * PI) / 2).pipe([a, 4.37, 0.05 + i * 0.055], [b, 4.37, 0.05 + i * 0.055], 0.022, DARK, 5, 0.022, true);
    h.pipe([a, 1.02, 0.08], [b, 1.02, 0.08], 0.022, STEEL, 6, 0.022, true); for (let z = -7; z <= 7; z += 2) h.pipe([z, 1.02, 0], [z, 1.02, 0.08], 0.014, STEEL, 5);
    if (s > 0) {
      const n = yard.prints.text('NOODUITGANG', { w: 320, h: 64, paper: '#0c6b3c', ink: '#ffffff' }); h.box(1.2, 0, 0.03, 2.2, 2.25, 0.07, coat(0x2d5a49, 0.2, 0.4), 'yz');
      h.flat([[1.05, 2.36, 0.09], [2.35, 2.36, 0.09], [2.35, 2.62, 0.09], [1.05, 2.62, 0.09]], print(1.1), 1, n);
    }
  }
  // Soffit with beams, and grass on top.
  big.lit(0.25).flat([[-5, 6.1, IN], [5, 6.1, IN], [5, 6.1, SEEN], [-5, 6.1, SEEN]], CONCRETE, 0.45); for (let z = -5.4; z < SEEN; z += 2.6) big.lit(0.25).box(-5.4, 5.78, z - 0.2, 5.4, 6.1, z + 0.2, CONCRETE, 'xXY', 0.5);
  big.flat([[-W, 8.06, END], [W, 8.06, END], [W, 8.06, -7.6], [-W, 8.06, -7.6]], cloth(0x46592b, 'FELT', 0.95));
  // Behind the picture lies room for a tram to get out of sight, and a wall at the back.
  big.at(0, 0, END).flat([[-W, 0, 0], [W, 0, 0], [W, 8.1, 0], [-W, 8.1, 0]], CONCRETE, [0.7, 0.7, 1, 1]);
  // Its outside: a plinth, ribs with a slanting head and a coping, on both sides and at the back.
  for (const [f, p, q, n] of [[fine.at(W, 0, 0, PI / 2), -END, -IN, 7], [fine.at(-W, 0, 0, -PI / 2), IN, END, 7], [fine.at(0, 0, END), -W, W, 3]]) {
    f.box(p, 0, 0, q, 0.6, 0.1, CONCRETE, 'zy', 0.65); f.box(p - 0.16, 7.72, 0, q + 0.16, 8.16, 0.16, cloth(0xa9a599, 'PLASTER', 0.8), 'z', 0.8);
    for (let i = 0; i <= n; i++) { const x = p + 0.22 + ((q - p - 0.44) * i) / n; const [a, b] = [x - 0.22, x + 0.22]; f.box(a, 0.6, 0, b, 6.9, 0.26, CONCRETE, 'zyY', 0.7); f.flat([[a, 6.9, 0.26], [b, 6.9, 0.26], [b, 7.3, 0], [a, 7.3, 0]], CONCRETE); for (const [u, o] of [[a, 1], [b, -1]]) { const t = [[u, 6.9, 0], [u, 6.9, 0.26], [u, 7.3, 0]]; f.flat(o > 0 ? t : t.reverse(), CONCRETE, 0.85); } }
  }
  // The way in for whoever looks after the pumps, between two ribs of the long side, as the back lies in the dyke: a double door of steel under a lamp, a grille and a cabinet.
  {
    const wash = (y) => 0.75 * exp(-(((y - 2.7) / 1.3) ** 2)); const [f, d] = [fine, close].map((g) => g.at(-W, 0, 0, -PI / 2).lit(wash).at(5.62, 0, 0)); const GREEN = coat(0x2f4a3e, 0.25, 0.5); const n = yard.prints.text('GEMAAL DIJKTUNNEL', { w: 512, h: 60, paper: '#e6ac22', ink: '#17191a' });
    f.box(-1.06, 0, 0, 1.06, 2.42, 0.12, STEEL, 'zy'); for (const s of [-1, 1]) { const [a, b] = s < 0 ? [-0.98, -0.01] : [0.01, 0.98]; f.box(a, 0.03, 0.1, b, 2.34, 0.15, GREEN, 'z', 0.8); for (let y = 0.3; y < 0.75; y += 0.09) d.box(a + 0.16, y, 0.15, b - 0.16, y + 0.05, 0.17, DARK, 'z'); d.box(s * 0.12 - 0.02, 1.0, 0.15, s * 0.12 + 0.02, 1.2, 0.21, STEEL, 'z'); }
    f.flat([[-1.28, 2.6, 0.03], [1.28, 2.6, 0.03], [1.28, 2.9, 0.03], [-1.28, 2.9, 0.03]], print(-0.4), 1, n); f.box(-0.22, 3.2, 0, 0.22, 3.36, 0.2, DARK, 'z'); f.flat([[-0.2, 3.195, 0.02], [0.2, 3.195, 0.02], [0.2, 3.195, 0.18], [-0.2, 3.195, 0.18]].reverse(), skin(0xffdca8, CLOTH.PLAIN, 0.4, 0, -3)); yard.lamp(f.world(0, 3.1, 0.3), 0.8, 0xffdca8);
    f.box(2.4, 3.6, 0, 4.84, 5.3, 0.08, STEEL, 'z'); for (let y = 3.72; y < 5.2; y += 0.16) f.box(2.52, y, 0.08, 4.72, y + 0.1, 0.13, ZINC, 'z', 0.6); f.box(-4.12, 0.25, 0, -3.12, 1.75, 0.4, coat(0x8b928f, 0.2, 0.5), 'zy'); d.pipe([-3.62, 1.75, 0.12], [-3.62, 7.72, 0.12], 0.04, DARK, 6);
    const [x, , z] = f.world(0, 0, 1.3); yard.pool(x, z, 5, 5, 3, 0xffdca8, 0.2);
  }
  // The face: one thick frame with chamfered corners, a coping, the board with the name.
  F.plate([[-W, 0], [-6, 0], [-6, 5.2], [-5, 6.1], [5, 6.1], [6, 5.2], [6, 0], [W, 0], [W, 8.1], [-W, 8.1]], -0.6, 0.14, CONCRETE, { back: true, shade: 0.95 });
  F.dressed(0, 8.1, -0.22, 15.1, 0.3, 1, cloth(0xa9a599, 'PLASTER', 0.8), 0.05); for (const s of [-1, 1]) { F.box(s * 6.68 - 0.16, 0.3, 0.14, s * 6.68 + 0.16, 7.9, 0.2, CONCRETE, 'z', 0.8); }
  {
    const n = yard.prints.cell('dijktunnel', 720, 96, (p) => {
      p.fillStyle = '#e6ac22'; p.fillRect(0, 0, 720, 96); p.strokeStyle = '#17191a'; p.lineWidth = 5; p.strokeRect(7, 7, 706, 82); p.fillStyle = '#17191a';
      p.font = '700 62px "Bahnschrift", "Arial Narrow", Arial, sans-serif'; p.textBaseline = 'middle'; p.fillText('DIJKTUNNEL', 150, 51); p.fillRect(40, 24, 74, 40); p.fillStyle = '#e6ac22';
      for (const x of [46, 70, 94]) p.fillRect(x, 31, 14, 14); p.fillStyle = '#17191a'; for (const x of [56, 98]) { p.beginPath(); p.arc(x, 68, 7, 0, 7); p.fill(); } p.fillRect(72, 14, 4, 12);
      p.font = '600 30px "Bahnschrift", Arial, sans-serif'; p.fillText('LIJN 7', 590, 51);
    });
    F.box(-4.5, 6.55, 0.14, 4.5, 7.75, 0.2, DARK, 'z'); F.flat([[-4.45, 6.6, 0.205], [4.45, 6.6, 0.205], [4.45, 7.7, 0.205], [-4.45, 7.7, 0.205]], print(-0.75), 1, n);
    for (const x of [-3, 0, 3]) {
      D.beam([x, 7.95, 0.14], [x, 8.02, 0.95], 0.04, 0.05, DARK); D.box(x - 0.5, 7.94, 0.85, x + 0.5, 8.03, 1, DARK, 'y');
      D.flat([[x - 0.46, 7.935, 0.88], [x + 0.46, 7.935, 0.88], [x + 0.46, 7.935, 0.98], [x - 0.46, 7.935, 0.98]], skin(0xffe2b4, CLOTH.PLAIN, 0.4, 0, -3));
    }
  }
  for (const s of [-1, 1]) {
    const uv = yard.prints.cell('verboden in te rijden', 128, 128, (p) => {
      p.fillStyle = '#98958b'; p.fillRect(0, 0, 128, 128); p.fillStyle = '#f2f0ea'; p.beginPath(); p.arc(64, 64, 62, 0, 7); p.fill(); p.fillStyle = '#c2221d'; p.beginPath(); p.arc(64, 64, 57, 0, 7);
      p.fill(); p.fillStyle = '#f2f0ea'; p.fillRect(26, 53, 76, 22);
    });
    const g = D.at(s * 6.68, 2.7, 0.2); g.plate(arc(0, 0, 0.36, 0, PI * 2 * (23 / 24), 23), 0, 0.03, ZINC, { front: false });
    g.flat(arc(0, 0, 0.36, 0, PI * 2 * (23 / 24), 23).map(([x, y]) => [x, y, 0.031]), print(-0.2), 1, arc(0.5, 0.5, 0.49, 0, PI * 2 * (23 / 24), 23).map(([x, y]) => [mix(uv[0][0], uv[1][0], x), mix(uv[0][1], uv[2][1], y)]));
    const n = yard.prints.text('ALLEEN TRAM', { w: 256, h: 64, paper: '#f2f0ea', ink: '#17191a' }); g.box(-0.42, -0.72, 0, 0.42, -0.5, 0.02, ZINC, 'z');
    g.flat([[-0.41, -0.71, 0.022], [0.41, -0.71, 0.022], [0.41, -0.51, 0.022], [-0.41, -0.51, 0.022]], print(-0.2), 1, n);
  }
  {
    const g = D.at(6.68, 3.9, 0.2); g.box(-0.2, -0.45, 0, 0.2, 0.45, 0.22, DARK, 'z');
    for (const [y, c1, k] of [[0.24, 0xffffff, 0.02], [-0.02, 0xffb02a, 1.4], [-0.26, 0xffffff, 0.02]]) {
      g.at(0, y, 0.22, 0, PI / 2).lathe([[0.09, 0], [0.09, 0.02], [0.001, 0.03]], 12, skin(c1, CLOTH.PLAIN, 0.3, 0, k));
    }
    const p = g.world(0, -0.02, 0.3); yard.lamp(p, 0.6, 0xffb02a, 3, 0.9);
  }
  const top = (x0, z0, x1, z1) => { const [a, b] = [big.world(x0, 8.4, z0), big.world(x1, 8.4, z1)]; c.iron.sheet(...a, ...b, 1.05, RAIL, 0); }; top(-7.3, -7.8, 0, -7.8); top(0, -7.8, 7.3, -7.8);
  for (const s of [-1, 1]) for (const [a, b] of [[-7.8, 1], [1, 9.8], [9.8, END]]) top(s * 7.3, a, s * 7.3, b); top(-7.3, END, 0, END); top(0, END, 7.3, END);
  yard.then((f) => {
    hall ??= f.make({}, { key: 'hall', vertexHead: 'varying vec3 vRay;', vertex: 'vRay = transpose(mat3(modelMatrix)) * (vW - cameraPosition);', head: 'varying vec3 vRay;', look: HALL });
    const p = new Craft(); p.flat([[-6, 0, 0], [6, 0, 0], [6, 6.1, 0], [-6, 6.1, 0]], DARK, 1, [[-6, 0], [6, 0], [6, 6.1], [-6, 6.1]]); const o = new THREE.Mesh(p.heap.geometry(), hall);
    const m = big.world(0, 0, 7.75); o.position.set(m[0], 0, m[2]); o.rotation.y = l.yaw + PI; o.layers.set(1); o.onBeforeRender = f.pass; return o;
  });
}
let hall = null;

// ---- Fences ----
export function fence(yard, { x0, z0, x1, z1 }) {
  const L = hypot(x1 - x0, z1 - z0); if (L < 0.3) return; const n = max(1, round(L / 3)); const yaw = atan2(-(z1 - z0), x1 - x0);
  const at = (o) => (x, z) => yard.pile(x, z, { cell: 60, key: 'fence', ...o }).at(x, 0, z, yaw); const post = at({ near: 260, shadow: true }); const wire = at({ near: 50, kind: 'sheet' });
  const P = (t) => [mix(x0, x1, t), mix(z0, z1, t)]; const seed = makeRng(round(abs(x0 * 3 + z0 * 7)));
  const parts = ceil(L / 12.6);
  for (let i = 0; i < parts; i++) {
    const [a, b] = [P(i / parts), P((i + 1) / parts)]; yard.front(a[0], a[1]).iron.sheet(a[0], 0.08, a[1], b[0], 0.08, b[1], 2.1, skin(0x7d8688, CLOTH.PLAIN, 0.45, 0.5), 4);
  }
  for (let i = 0; i <= n; i++) {
    const [x, z] = P(i / n); const f = post(x, z); const r = !i || i === n ? 0.045 : 0.032; f.pipe([0, 0, 0], [0, 2.62, 0], r, ZINC, 6, r, true); if (i === n) break; const s = L / n;
    f.pipe([0, 2.18, 0], [s, 2.18, 0], 0.02, ZINC, 4); f.pipe([0, 0.16, 0], [s, 0.16, 0], 0.012, ZINC, 4); if (!i) f.pipe([0, 1.9, 0], [min(1.4, s * 0.8), 0.1, 0], 0.022, ZINC, 5);
    const g = wire(x, z);
    for (const y of [2.3, 2.42, 2.54]) {
      g.flat([[0, y - 0.004, 0], [s, y - 0.004, 0.002], [s, y + 0.004, 0.002], [0, y + 0.004, 0]], ZINC);
      for (let q = 0.1; q < s; q += 0.45) for (const e of [-1, 1]) g.flat([[q - 0.022, y - 0.02 * e, -0.012 * e], [q + 0.022, y + 0.02 * e, 0.012 * e], [q + 0.016, y + 0.026 * e, 0.012 * e]], ZINC);
    }
    if (seed.chance(0.16)) for (const s2 of [-1, 1]) {
      const uv = yard.prints.cell('verboden toegang', 256, 192, (p) => {
        p.fillStyle = '#f0eee6'; p.fillRect(0, 0, 256, 192); p.fillStyle = '#c2221d'; p.fillRect(0, 0, 256, 70); p.fillStyle = '#f0eee6'; p.textAlign = 'center';
        p.font = '700 42px "Arial Narrow", Arial, sans-serif'; p.fillText('VERBODEN', 128, 50); p.fillStyle = '#17191a'; p.fillText('TOEGANG', 128, 118); p.font = '500 20px Arial, sans-serif';
        p.fillText('Honden waken mee', 128, 150); p.fillText('Havenbrein Terminal', 128, 176);
      });
      const e = post(x, z).at(s / 2, 1.5, 0, s2 > 0 ? 0 : PI); e.box(-0.36, -0.27, 0.012, 0.36, 0.27, 0.022, ZINC, 'z');
      e.flat([[-0.355, -0.265, 0.024], [0.355, -0.265, 0.024], [0.355, 0.265, 0.024], [-0.355, 0.265, 0.024]], print(), 1, uv);
    }
  }
}

// ---- Ramps ----
export function ramp(yard, r) {
  const at = (o) => yard.pile(r.x, r.z, { cell: 60, key: 'ramp', ...o }).at(r.x, 0, r.z, r.yaw); const big = at(); const fine = at({ near: 200 }); const rng = makeRng(round(abs(r.x * 5 + r.z)));
  const X = r.wid / 2; const Z = r.len / 2; const Y = (z) => ((z + Z) / r.len) * r.h; const e = 0.012;
  const foot = (CURB / r.h) * r.len - Z; // the slope begins at the height of the road, below the pavement: this is where it comes out
  // A deck of planks from a building site, none of them quite the same.
  const n = round((Z - foot) / 0.245); const PLANK = [0xa98a5e, 0x9a7c54, 0xb2946a, 0x8c7150, 0xa3855c].map((q) => cloth(q, 'WOOD', 0.85));
  const [YELLOW, BLACK, WHITE] = [cloth(0xd9a51e, 'WOOD', 0.6), cloth(0x1f2122, 'WOOD', 0.6), cloth(0xdedacb, 'WOOD', 0.6)];
  const slab = (x0, z0, x1, z1, s, up = e, o = 0) => big.flat([[x0, Y(z1) + up, z1], [x1, Y(z1) + up, z1], [x1, Y(z0) + up, z0], [x0, Y(z0) + up, z0]], s, 1, [[z1 - z0, x0 + o], [z1 - z0, x1 + o], [0, x1 + o], [0, x0 + o]]);
  slab(-X, foot, X, Z, cloth(0x2a241c, 'PLAIN', 0.95), -0.01);
  for (let i = 0; i < n; i++) {
    const [a, b] = [mix(foot, Z, i / n) + 0.006, mix(foot, Z, (i + 1) / n) - 0.006]; const o = i * 1.37; const s = rng.pick(PLANK); const j = rng.range(-0.05, 0.05); const m = X - 0.42;
    slab(-m, a, m, b, s, e, o); for (const k of [-1, 1]) slab(k > 0 ? m : -X - max(0, j * k), a, k > 0 ? X + max(0, j) : -m, b, (i >> 1) % 2 ? YELLOW : BLACK, e, o);
    if (i % 2 === 0) for (const x of [-X + 0.12, -0.8, 0.8, X - 0.12]) for (const q of [0.25, 0.75]) fine.at(x, Y(mix(a, b, q)) + e + 0.001, mix(a, b, q)).flat([[-0.011, 0.002, 0], [0, 0.002, 0.011], [0.011, 0.002, 0], [0, 0.002, -0.011]], DARK);
  }
  for (let i = 0; i < 3; i++) {
    const z = -Z + r.len * (0.2 + i * 0.27);
    for (const s of [-1, 1]) { const P = [[0, 1.05], [0, 0.55], [1.25, -0.35], [1.25, 0.15]].map(([x, q]) => [x * s, Y(z + q) + 0.02, z + q]); fine.flat(s > 0 ? P.reverse() : P, WHITE, 1); }
  }
  slab(-X, foot - 0.14, X, foot + 0.3, coat(0x6d7274, 0.5, 0.5), 0.032); big.pipe([-X - 0.05, r.h - 0.05, Z + 0.02], [X + 0.05, r.h - 0.05, Z + 0.02], 0.06, STEEL, 10, 0.06, true);
  // A string of bulbs along either edge shows the way up in the dark, and lights the planks beside it and the paving round the foot.
  const glow = yard.pile(r.x, r.z, { near: 200, cell: 60, kind: 'pool', key: 'ramp' }).at(r.x, 0, r.z, r.yaw); const bulb = skin(0xffd9a0, CLOTH.PLAIN, 0.4, 0, -2.4);
  for (const s of [-1, 1]) {
    for (const [z0, z1, t0] of [[foot, foot + 1.6, 1], [foot + 1.6, Z, 0]]) {
      const P = [[X, z0, 0, t0], [X, z1, 0, 0], [X - 2, z1, 1, 0], [X - 2, z0, 1, t0]].map(([x, z, ...t]) => [x * s, z, t]); if (s > 0) P.reverse();
      glow.flat(P.map(([x, z]) => [x, Y(z) + 0.05, z]), skin(0xffc98a, 0, 0, 0, 1.4), 1, P.map((q) => q[2]));
    }
    const m = max(0, X - 2); for (const [x1, z1, u] of [[X + 1.7, Z * 0.7, 1], [X + 1.7, foot - 1.3, 1], [m, foot - 1.3, (X - m) / 2]]) {
      const P = [[X, foot, 0, 0], [x1, foot, u, 0], [x1, z1, u, 1], [X, z1, 0, 1]].map(([x, z, ...t]) => [x * s, z, t]); if ((x1 > X) === (z1 > foot) === s > 0) P.reverse();
      glow.flat(P.map(([x, z]) => [x, CURB + 0.02, z]), skin(0xffc98a, 0, 0, 0, 1.1), 1, P.map((q) => q[2]));
    }
    const edge = (z, up) => [s * (X + 0.07), Y(z) + up, z]; fine.beam(edge(foot + 0.4, -0.03), edge(Z - 0.1, -0.03), 0.02, 0.02, DARK, { cap: false });
    for (let z = foot + 0.6; z < Z; z += 1.25) {
      fine.at(...edge(z, -0.03)).lathe([[0.02, 0], [0.035, 0.05], [0.001, 0.09]], 5, bulb); yard.lamp(big.world(...edge(z, 0.03)), 0.42, 0xffcf94, 0, 0.9);
    }
  }
  // Beams and posts of scaffolding, open where the ramp is low, boarded up where it is high.
  const TUBE = coat(0x7f878a, 0.45, 0.45); const start = -0.075 * r.len;
  for (const s of [-1, 1]) {
    big.beam([s * (X - 0.06), Y(-Z + 0.5) - 0.13, -Z + 0.5], [s * (X - 0.06), r.h - 0.16, Z - 0.02], 0.1, 0.22, cloth(0x7c6240, 'WOOD', 0.8), { grain: true });
    for (let z = -Z + 2; z < Z; z += 1.7) {
      fine.pipe([s * (X - 0.06), 0, z], [s * (X - 0.06), Y(z) - 0.1, z], 0.028, TUBE, 7);
      if (z + 1.7 < Z) fine.pipe([s * (X - 0.02), 0.12, z], [s * (X - 0.02), Y(z + 1.7) - 0.2, z + 1.7], 0.024, TUBE, 6);
    }
    fine.pipe([s * (X - 0.06), 0.18, -Z + 2], [s * (X - 0.06), 0.18, Z], 0.024, TUBE, 6);
    const g = big.at(s * (X + 0.02), 0, 0, (s * PI) / 2); const N = 5;
    for (let i = 0; i < N; i++) {
      const [a, b] = [mix(start, Z - 0.02, i / N), mix(start, Z - 0.02, (i + 1) / N)]; const [u0, u1] = s > 0 ? [-b, -a] : [a, b]; const top = (u) => Y(s > 0 ? -u : u) - 0.09 - (i % 2) * 0.03;
      g.plate([[u0 + 0.01, 0.03], [u1 - 0.01, 0.03], [u1 - 0.01, top(u1)], [u0 + 0.01, top(u0)]], 0, 0.045, [cloth(0x9c8058, 'WOOD', 0.85), cloth(0x8a6f4b, 'WOOD', 0.85), coat(0x3f6f7a, 0.2, 0.6)][rng.int(0, 2)]);
    }
    const word = rng.pick(['HUP!', 'HOGER', 'GAS ERBIJ', 'NOG NIET']);
    const uv = yard.prints.text(word, { w: 256, h: 96, font: 'italic 900 {h}px "Segoe Script", "Comic Sans MS", cursive', size: 0.8 }); const u = s > 0 ? -Z * 0.62 : Z * 0.62;
    g.flat([[u - 0.95, 0.35, 0.05], [u + 0.95, 0.35, 0.05], [u + 0.95, 1.05, 0.05], [u - 0.95, 1.05, 0.05]], { ...skin(0x9c8058, OWN.STENCIL, 0.7, 0), glow: rng.pick([236, 14]) }, 1, uv);
    yard.lamp(big.world(s * (X - 0.05), r.h + 0.06, Z), 0.7, 0xffa62a, s > 0 ? 1.15 : 1.65, 1.5);
    fine.at(s * (X - 0.05), r.h - 0.02, Z - 0.05).lathe([[0.05, 0], [0.05, 0.06], [0.02, 0.1], [0.001, 0.1]], 8, skin(0xffa62a, CLOTH.PLAIN, 0.3, 0, 0.6));
  }
  {
    const g = big.at(0, 0, Z); const N = 4;
    for (let i = 0; i < N; i++) g.box(mix(-X, X, i / N) + 0.01, 0.03, 0.02, mix(-X, X, (i + 1) / N) - 0.01, r.h - 0.12 - (i % 2) * 0.05, 0.08, [cloth(0x9c8058, 'WOOD', 0.85), cloth(0x8a6f4b, 'WOOD', 0.85)][i % 2], 'z', 0.8);
    for (const [a, b] of [[-X + 0.3, X - 0.3], [X - 0.3, -X + 0.3]]) g.beam([a, 0.2, 0.12], [b, r.h - 0.35, 0.12], 0.05, 0.16, cloth(0x7c6240, 'WOOD', 0.85), { grain: true });
    const uv = yard.prints.text('SPRINGEN OP\nEIGEN RISICO', { w: 256, h: 128, paper: '#e2ab1c', ink: '#17191a', size: 0.8 }); g.box(-0.75, r.h * 0.42, 0.16, 0.75, r.h * 0.42 + 0.7, 0.18, ZINC, 'z');
    g.flat([[-0.74, r.h * 0.42 + 0.01, 0.182], [0.74, r.h * 0.42 + 0.01, 0.182], [0.74, r.h * 0.42 + 0.69, 0.182], [-0.74, r.h * 0.42 + 0.69, 0.182]], print(), 1, uv);
  }
}

// ---- Wind turbines, in the haze behind the dyke ----
const MILLS = [[-420, -640], [-180, -690], [120, -650], [380, -700], [-640, -300], [-660, 330], [650, -240], [670, 260], [-300, 680], [60, 700], [400, 660]]; const HUB = 74; const BLADE = 34;
export function turbines(yard) {
  const WHITE = coat(0xd9dcda, 0.06, 0.4);
  for (const [x, z] of MILLS) {
    const yaw = atan2(-x, -z); const f = yard.pile(x, z, { cell: 4000, key: 'mills', mirror: false, shadow: false }).at(x, 0, z, yaw);
    f.lathe([[2.5, 0], [2.4, 0.5], [2.1, 0.6], [1.95, 24], [1.7, 24.02], [1.7, 24.2], [1.88, 24.22], [1.6, 50], [1.1, HUB - 1.7], [1.25, HUB - 1.5]], 20, WHITE, { shade: [0.8, 0.85, 0.9, 1, 1, 1, 1, 1, 1, 1] });
    f.loft([[0, HUB, -6.4], [0, HUB, -5.9], [0, HUB + 0.1, -2], [0, HUB, 1.7], [0, HUB, 2.1]], (t) => [mix(3, 2.8, t) * (t < 0.02 || t > 0.98 ? 0.8 : 1), mix(3.2, 3, t) * (t < 0.02 || t > 0.98 ? 0.8 : 1), 0.8], WHITE, { up: [0, 1, 0] });
    f.box(-0.5, HUB + 1.5, -5.6, 0.5, HUB + 2.1, -4.4, WHITE); f.box(-0.6, 0.6, 2, 0.6, 2.8, 2.4, coat(0x5a6a6a, 0.1), 'z');
    yard.lamp([x - sin(yaw) * 5, HUB + 2.7, z - cos(yaw) * 5], 3.4, 0xff2a16, 1 + ((x + 700) % 10) / 10, 1.8);
  }
  // The blades turn, each mill a little behind the next.
  yard.then((m) => {
    const p = new Craft(); p.at(0, 0, 0, 0, PI / 2).lathe([[1.35, -0.9], [1.45, 0], [1.3, 0.9], [0.8, 1.7], [0.001, 2.1]], 20, WHITE);
    for (let k = 0; k < 3; k++) {
      const f = p.at(0, 0, 0, 0, 0, (k / 3) * PI * 2);
      f.sheet(8, 12, (u, v) => {
        const r = 0.9 + v * (BLADE - 0.9); const root = max(0, 1 - v * 7); const chord = mix(3.1 * (1 - v) ** 0.75 + 0.35, 1.5, root) * (v > 0.97 ? sqrt(max(0.02, (1 - v) / 0.03)) : 1);
        const twist = mix(0.42, 0.02, sqrt(v)); const a = u * PI * 2;
        const [q, h] = [(0.5 - 0.5 * cos(a)) - 0.32, sin(a) * mix(0.075, 0.5, root) * (root ? 1 : 1.4 * sqrt(max(0, 0.5 - 0.5 * cos(a))) + 0.25)]; const [X, Z] = [q * chord, h * chord];
        return [-(X * cos(twist) - Z * sin(twist)), r, X * sin(twist) + Z * cos(twist) + 0.4 * v * v * 3];
      }, WHITE, { ringU: true, inside: true });
    }
    const o = new THREE.InstancedMesh(p.heap.geometry(), m.solid, MILLS.length); const q = new THREE.Object3D(); q.rotation.order = 'YXZ';
    const turn = () => {
      MILLS.forEach(([x, z], i) => {
        const yaw = atan2(-x, -z); q.position.set(x + sin(yaw) * 3.2, HUB, z + cos(yaw) * 3.2); q.rotation.set(0, yaw, -m.uniforms.uTime.value * (0.95 + (i % 3) * 0.07) - i * 0.7); q.updateMatrix();
        o.setMatrixAt(i, q.matrix);
      });
      o.instanceMatrix.needsUpdate = true;
    };
    turn(); o.layers.set(1); o.frustumCulled = false; o.onBeforeRender = m.pass; o.onAfterRender = turn; return o;
  });
}
