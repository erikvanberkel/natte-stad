// The Spriet: a concrete mast with a crow's nest at ninety metres, from where you can see the whole city when it does not rain.
import * as THREE from 'three';
import { Craft, mix } from './craft.js';
import { OWN, cloth, coat, print, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { SHOP } from './interiors.js';

const { PI, cos, sin, abs, max, min, exp } = Math; const TAU = PI * 2;
const CONCRETE = cloth(0xa8a499, 'CONCRETE', 0.85); const DARK = coat(0x2c3338, 0.05, 0.4); const WHITE = coat(0xd4d3ca, 0.18, 0.45); const RED = coat(0xa92c1f, 0.22, 0.45);
const STEEL = cloth(0x8f979a, 'PLAIN', 0.4, 0.7); const GLASS = skin(0x9fb4b8, CLOTH.PLAIN, 0.05, 0.12); const RAIL = skin(0xa9bcc0, CLOTH.PLAIN, 0.25, 0.2);
const LAMP = skin(0xffe2b4, CLOTH.PLAIN, 0.5, 0, -2.2);
const NEST = 84;

export function spriet(yard, l) {
  const { x, z } = l; const at = (o) => yard.pile(x, z, { cell: 400, key: 'spriet', ...o }).at(x, 0, z); // Lamps on the lid of the hall light the shaft, others under the ribs the crow's nest.
  const [low, high] = [uplight(0.75, 22, 0.12, 5), uplight(0.5, 14, 0, NEST - 6)]; const glow = (y) => low(y) + (y > NEST - 6 ? high(y) : 0); const big = at({ rough: 200 }).lit(glow);
  const fine = at({ near: 400 }).lit(glow);
  const close = at({ near: 90 }); const c = yard.front(x, z);
  // Shaft: twelve ribs that melt into a flared foot; one side is open for the glass lift.
  const R = (y) => 3.5 + 1.9 * exp(-y / 11) + 0.35 * max(0, (y - 70) / 14); const N = 72; const LIFT = 0; // the lift is on the side that faces the street
  big.sheet(N, 30, (u, v) => {
    const a = u * TAU; const y = v * v * 0.35 * NEST + v * 0.65 * NEST; const rib = 0.5 + 0.5 * cos(a * 12 + PI); const near = Math.atan2(sin(a - LIFT), cos(a - LIFT));
    const flat = abs(near) < 0.42 ? 1 : 0; const r = R(y) * (flat ? 0.9 : 1) + 0.24 * rib * rib * (flat ? 0 : 1); return [sin(a) * r, y, cos(a) * r];
  }, CONCRETE, { ringU: true, shade: (u, v) => 0.82 + 0.18 * v, uv: (u, v) => [u * TAU * 4.2, (v * v * 0.35 + v * 0.65) * NEST] });
  for (let y = 7.5; y < NEST; y += 7.5) {
    const r = R(y) + 0.42; big.lathe([[r - 0.48, -0.2], [r, -0.14], [r, 0.14], [r - 0.48, 0.2]].map(([q, h]) => [q, y + h]), 48, cloth(0x8c887d, 'PLASTER', 0.85), { a0: 0.44, a1: TAU - 0.44 }); // stands out clear of the ribs
  }
  // The lift runs behind glass; its cabin is drawn on its own below.
  for (const s of [-1, 1]) {
    const P = []; for (let y = 4.6; y <= NEST; y += 3) P.push(y);
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = [P[i], P[i + 1]]; big.beam([s * 1.32, a, R(a) * 0.9 + 0.25], [s * 1.32, b, R(b) * 0.9 + 0.25], 0.16, 0.5, DARK, { cap: false, up: [0, 0, 1] });
      fine.beam([-1.3, b, R(b) * 0.9 + 0.36], [1.3, b, R(b) * 0.9 + 0.36], 0.09, 0.09, DARK, { cap: false });
    }
  }
  const shaft = yard.pile(x, z, { cell: 400, kind: 'glass', key: 'spriet' }).at(x, 0, z);
  for (let y = 4.6; y < NEST - 3; y += 15.6) {
    const b = min(NEST, y + 15.6); shaft.flat([[-1.25, y, R(y) * 0.9 + 0.42], [1.25, y, R(y) * 0.9 + 0.42], [1.25, b, R(b) * 0.9 + 0.42], [-1.25, b, R(b) * 0.9 + 0.42]], GLASS);
  }
  for (let y = 6; y < NEST; y += 6) { fine.box(-1.15, y, R(y) * 0.9 - 0.12, 1.15, y + 0.09, R(y) * 0.9 + 0.02, LAMP, 'z'); }
  // Slits that light the stairs climb round the shaft.
  for (let i = 0; i < 22; i++) {
    let y = 9 + i * 3.35; const ring = Math.ceil((y - 0.3) / 7.5) * 7.5; if (ring < y + 2.3) y = ring + 0.3; const a = 0.9 + i * 0.41; const q = Math.atan2(sin(a), cos(a)); if (abs(q) < 0.6) continue; const k = Math.round((q - PI / 12) / (TAU / 12)) * (TAU / 12);
    const f = fine.at(0, y, 0, k).at(0, 0, R(y) - 0.02); f.box(-0.22, 0, 0, 0.22, 2, 0.1, DARK, 'z');
    f.flat([[-0.14, 0.08, 0.105], [0.14, 0.08, 0.105], [0.14, 1.92, 0.105], [-0.14, 1.92, 0.105]], skin(0xffd59a, OWN.PANE, 0.08, 0, -1));
  }
  // Foot: a glass hall under a round concrete lid.
  const r0 = 5.75;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU; const b = ((i + 1) / 20) * TAU; const f = new Face(c, [x + sin(b) * r0, z + cos(b) * r0], [x + sin(a) * r0, z + cos(a) * r0], 0.1, 4.3);
    f.patch(0, 0, f.len, 4.3, { ...LOOK, w: f.len - 0.1, h: 4.1, lift: 0, across: 1, up: 1, transom: 0.62, above: 1, wood: 0.05, bar: 0.03, deep: 0.06, sill: false, lintel: 0, cloth: CLOTH.PLAIN, color: 0x2c3338, frame: 0x2c3338, trim: 0x2c3338, room: 8 + SHOP.lobby, shop: 22, eaves: ((i * f.len) % 22) / 25.5, drape: 0 });
  }
  big.lathe([[r0 + 0.12, 0], [r0 + 0.12, 0.16], [r0 - 0.1, 0.18]], 40, cloth(0x5f5d57, 'STONE'));
  big.lathe([[r0 - 0.4, 4.35], [7.3, 4.62], [7.6, 4.72], [7.6, 5.02], [7.2, 5.1], [3, 5.6]], 48, CONCRETE, { shade: [0.5, 0.7, 0.9, 1, 1, 1] });
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) / 20) * TAU; const p = [sin(a) * 6.5, 4.44, cos(a) * 6.5]; fine.at(...p).lathe([[0.02, 0.02], [0.1, 0], [0.1, 0.1]], 8, LAMP);
    yard.lamp([x + p[0], 4.38, z + p[2]], 0.6, 0xffcf98, 0, 0.8);
  }
  {
    const n = yard.prints.text('SPRIET', { w: 512, h: 128, paper: '#a92c1f', ink: '#ffffff' });
    const m = yard.prints.text('Uitkijktoren 96 m\nUitzicht vandaag: grijs', { w: 512, h: 128, paper: '#15191b', ink: '#ffcf70', font: '600 {h}px Consolas, "Courier New", monospace', size: 0.62 });
    const bend = (uv, y0, y1, w, s) => {
      const k = 6;
      for (let i = 0; i < k; i++) {
        const [u, v] = [i / k, (i + 1) / k]; const P = (t) => { const a = ((t - 0.5) * w) / 7.72; return [sin(a) * 7.72, cos(a) * 7.72]; }; const [a, b] = [P(u), P(v)];
        const U = (t) => mix(uv[0][0], uv[1][0], t); big.flat([[b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]], DARK);
        big.flat([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], s, 1, [[U(u), uv[0][1]], [U(v), uv[0][1]], [U(v), uv[2][1]], [U(u), uv[2][1]]]);
      }
    };
    bend(n, 5.15, 6.45, 5.2, print(-1)); bend(m, 3.75, 4.55, 3.2, print(-1.2));
    for (const s of [-0.3, 0, 0.3]) big.beam([sin(s) * 7.5, 4.9, cos(s) * 7.5], [sin(s) * 7.65, 6.3, cos(s) * 7.65], 0.1, 0.1, DARK);
    for (const s of [-0.18, 0, 0.18]) big.beam([sin(s) * 7.66, 3.85, cos(s) * 7.66], [sin(s) * 7.5, 4.78, cos(s) * 7.5], 0.07, 0.07, DARK);
  }

  // Crow's nest: ribs under it, a restaurant behind slanted sills, an open gallery, a red roof.
  const under = [[R(NEST - 3) + 0.2, NEST - 5], [5.4, NEST - 2.2], [8.6, NEST - 0.4], [11.3, NEST + 0.7], [11.9, NEST + 1.1], [11.9, NEST + 1.5]];
  big.lathe(under, 48, CONCRETE, { shade: [0.75, 0.6, 0.55, 0.6, 0.8, 1] });
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * TAU; big.at(0, 0, 0, a).beam([0, NEST - 3.4, 4.7], [0, NEST + 0.45, 11.3], 0.24, 0.5, CONCRETE, { cap: false });
    const p = [sin(a + 0.13) * 8.9, NEST - 0.35, cos(a + 0.13) * 8.9]; fine.at(...p).lathe([[0.02, 0], [0.16, 0.02], [0.16, 0.2]], 8, LAMP);
    if (i % 2) yard.lamp([x + p[0], p[1] - 0.2, z + p[2]], 1.6, 0xffcf98, 0, 0.7);
  }
  const n = 24; const q = 11.75; const y0 = NEST + 1.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU; const b = ((i + 1) / n) * TAU; const f = new Face(c, [x + sin(b) * q, z + cos(b) * q], [x + sin(a) * q, z + cos(a) * q], y0, 3.5);
    f.patch(0, 0, f.len, 3.5, { ...LOOK, w: f.len - 0.16, h: 2.9, lift: 0.05, across: 2, up: 1, wood: 0.06, bar: 0.03, deep: 0.1, sill: false, lintel: 0, cloth: CLOTH.PLAIN, color: 0xd4d3ca, frame: 0x2c3338, trim: 0x2c3338, room: 8 + SHOP.cafe, shop: 18, eaves: ((i * f.len) % 18) / 25.5, drape: 0, shelter: 0.2 });
    fine.beam([sin(a) * (q + 0.05), y0, cos(a) * (q + 0.05)], [sin(a) * (q + 0.05), y0 + 3.5, cos(a) * (q + 0.05)], 0.14, 0.14, WHITE, { cap: false });
  }
  const g = y0 + 3.5; big.lathe([[q - 0.1, g], [q + 0.55, g + 0.12], [q + 0.6, g + 0.45], [q + 0.35, g + 0.55], [6.2, g + 0.5]], 48, WHITE, { shade: [0.6, 0.8, 1, 1, 1] });
  big.lathe([[q + 0.62, g + 0.18], [q + 0.62, g + 0.34]], 48, RED);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU; const b = ((i + 1) / n) * TAU; const P = (t) => [x + sin(t) * (q + 0.2), g + 0.5, z + cos(t) * (q + 0.2)]; c.iron.sheet(...P(a), ...P(b), 1.5, RAIL, 5);
    fine.beam([sin(a) * (q + 0.2), g + 0.5, cos(a) * (q + 0.2)], [sin(a) * (q + 0.1), g + 2.1, cos(a) * (q + 0.1)], 0.06, 0.06, STEEL);
    fine.beam([sin(a) * (q + 0.15), g + 2.05, cos(a) * (q + 0.15)], [sin(b) * (q + 0.15), g + 2.05, cos(b) * (q + 0.15)], 0.08, 0.05, STEEL, { cap: false });
    if (i % 3 === 0) {
      const s = close.at(sin(a) * 10.9, g + 0.5, cos(a) * 10.9, a); s.pipe([0, 0, 0], [0, 1.15, 0], 0.05, STEEL, 7); s.beam([0, 1.3, -0.25], [0, 1.4, 0.25], 0.22, 0.2, coat(0x2f6a5a));
    }
  }
  big.lathe([[6.4, g + 0.4], [6.4, g + 3.4]], 32, skin(0xffd9a0, OWN.PANE, 0.08, 0, -0.35));
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; fine.beam([sin(a) * 6.45, g + 0.5, cos(a) * 6.45], [sin(a) * 6.45, g + 3.4, cos(a) * 6.45], 0.12, 0.12, WHITE, { cap: false }); }
  big.lathe([[6.2, g + 3.35], [9.6, g + 3.75], [9.7, g + 3.95], [6.4, g + 4.7], [3.2, g + 6.4], [2.4, g + 9], [2.3, g + 8.75], [0.001, g + 8.75]], 48, RED, { shade: [0.6, 0.7, 1, 1, 1, 1, 0.8, 0.8] });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU; const f = fine.at(0, 0, 0, a); f.beam([0, g + 4, 9.65], [0, g + 4.75, 6.4], 0.06, 0.1, RED, { cap: false });
    f.beam([0, g + 4.75, 6.4], [0, g + 6.45, 3.2], 0.06, 0.1, RED, { cap: false });
  }
  // Mast in red and white, with dishes, a ladder and lights that warn aircraft.
  const m0 = g + 8.6; const bands = 7; const top = 149;
  for (let i = 0; i < bands; i++) {
    const [a, b] = [mix(m0, top, i / bands), mix(m0, top, (i + 1) / bands)]; const w = (y) => mix(2.5, 0.5, (y - m0) / (top - m0));
    big.lattice([0, a, 0], [0, b, 0], w(a), w(b), 5, i % 2 ? WHITE : RED, { t: 0.2, thin: 0.09, up: [0, 0, 1], round: false });
    fine.block(0, b - 0.06, 0, w(b) + 0.24, 0.12, w(b) + 0.24, i % 2 ? WHITE : RED, '');
  }
  big.pipe([0, top, 0], [0, top + 3, 0], 0.07, RED, 6); fine.ladder([0, m0, 0.2], [0, top - 2, 0.2], [1, 0, 0], STEEL, { w: 0.4, step: 0.6 });
  for (const [y, a, r] of [[m0 + 4, 0.8, 1.1], [m0 + 5.5, 3.6, 0.9], [m0 + 9.5, 5.2, 0.75], [m0 + 13, 2.2, 0.6]]) {
    const f = big.at(0, y, 0, a).at(0, 0, 1.7 - (y - m0) * 0.05, 0, PI / 2);
    f.lathe([[0, 0.02], [r * 0.6, 0.12], [r, 0.42], [r + 0.03, 0.42], [r * 0.6, 0.06], [0.15, -0.1], [0.15, -0.5]].reverse(), 18, coat(0xd8d8d2, 0.1));
    f.pipe([0, 0.05, 0], [0, 0.75, 0], 0.03, STEEL, 5);
  }
  for (const [y, k] of [[m0 + 18, 3], [m0 + 26, 4], [m0 + 34, 4]]) for (let i = 0; i < k; i++) fine.at(0, y, 0, (i / k) * TAU).box(-0.14, 0, 1.0 - (y - m0) * 0.014, 0.14, 1.9, 1.16 - (y - m0) * 0.014, coat(0xc9ccca, 0.05), '');
  for (const [y, r, k] of [[top + 3.1, 0, 1], [mix(m0, top, 0.5), 0.9, 2], [g + 0.9, 12.2, 4]]) for (let i = 0; i < k; i++) {
    const a = (i / k) * TAU + 0.5; const p = [sin(a) * r, y, cos(a) * r]; fine.ball(...p, 0.22, skin(0xff3a22, CLOTH.PLAIN, 0.3, 0, 1.6), 8);
    yard.lamp([x + p[0], y, z + p[2]], k === 1 ? 5 : 3, 0xff2a16, 1 + (k === 2 ? 0.5 : 0), 2.4);
  }
  // The cabin goes up and down all day long.
  const cabin = new THREE.Vector3();
  yard.then((f) => {
    const p = new Craft(); p.box(-1.05, 0, -0.5, 1.05, 2.5, 0.34, skin(0xffe2b4, OWN.PANE, 0.08, 0, -1.2), 'yYz'); p.box(-1.1, -0.2, -0.5, 1.1, 0.12, 0.38, RED);
    p.box(-1.1, 2.4, -0.5, 1.1, 2.7, 0.38, RED); const o = new THREE.Mesh(p.heap.geometry(), f.solid); o.matrixAutoUpdate = false; o.frustumCulled = false; o.layers.set(1); o.receiveShadow = true;
    o.userData.near = 400;
    o.onBeforeRender = (...a) => {
      f.pass(...a); const t = ((f.uniforms.uTime.value / 46) % 1) * 2; const k = t < 1 ? t : 2 - t; const e = min(1, max(0, (k - 0.06) / 0.88));
      const y = 5 + (NEST - 9) * e * e * (3 - 2 * e); cabin.set(x, y, z + min(R(y), R(y + 2.7)) * 0.9 + 0.02); o.matrixWorld.setPosition(cabin);
    };
    o.position.set(x, 40, z); o.updateMatrix(); return o;
  });
}
