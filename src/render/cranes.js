// The quay cranes of the container terminal. Two girders carry a carriage that runs out over the water; on it the hoist moves from side to side
// and behind it hangs the cabin. Crane 12 is worked by the player, so its moving parts are separate meshes: craneRig().
import * as THREE from 'three';
import { CRANE } from '../world/layout.js';
import { Craft, mix } from './craft.js';
import { OWN, cloth, coat, print } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';

const { PI, round, max } = Math; const DECK = 30.6; const G = 8.7; const OUT = CRANE.reach - 2.5; const BACK = 36.5; // height of the carriage, girders beside the middle, their ends over the water and over land
const DARK = coat(0x2b3236, 0.25, 0.5); const STEEL = cloth(0x8e9699, 'PLAIN', 0.4, 0.7); const GRATE = cloth(0x676e70, 'STEEL', 0.6, 0.5); const ROPE = cloth(0x23272a, 'PLAIN', 0.45, 0.6);
const RAIL = skin(0xd9a51e, CLOTH.PLAIN, 0.5, 0.1); const HAND = coat(0xd9a51e, 0.1, 0.5); const LAMP = skin(0xfff0d6, CLOTH.PLAIN, 0.4, 0, -3); const RED = skin(0xff3a22, CLOTH.PLAIN, 0.3, 0, 1.4);
const RUBBER = cloth(0x151718, 'PLAIN', 0.85);
// Half the outline of a wheel on a rail, from the outside to the middle: its hub, the web, and a flange on either side of the tread.
const WHEEL = [[0.001, 0.17], [0.09, 0.17], [0.1, 0.08], [0.23, 0.06], [0.25, 0.13], [0.33, 0.13], [0.335, 0.1], [0.3, 0.085]];
const paintOf = (twelve) => coat(twelve ? 0xd99c17 : 0x2b777c, 0.4, 0.45);
const stripes = (yard) => yard.prints.cell('stripes', 256, 64, (p) => {
  p.fillStyle = '#e2ab1c'; p.fillRect(0, 0, 256, 64); p.fillStyle = '#17191a';
  for (let x = -64; x < 256; x += 64) { p.beginPath(); p.moveTo(x, 64); p.lineTo(x + 32, 64); p.lineTo(x + 96, 0); p.lineTo(x + 64, 0); p.fill(); }
});
const band = (f, w, y0, y1, z, uv, s = print()) => f.flat([[-w / 2, y0, z], [w / 2, y0, z], [w / 2, y1, z], [-w / 2, y1, z]], s, 1, uv);

export function quayCrane(yard, l) {
  const { x, z } = l; const at = (o) => yard.pile(x, z, { cell: 60, key: `crane ${x}`, ...o }).at(x, 0, z).lit(0.32); const big = at();
  const top = at({ mirror: false }); const fine = at({ near: 320 }); const close = at({ near: 80 }); // top: what is too high to be seen in a puddle
  const c = yard.front(x, z); const PAINT = paintOf(l.twelve); const PLATE = { ...PAINT, cloth: OWN.HULL }; const uv = stripes(yard); const no = l.twelve ? '12' : String(10 + round((x + 390) / 60));
  const iron = (a, b, h, k = 3) => c.iron.sheet(x + a[0], a[1], z + a[2], x + b[0], b[1], z + b[2], h, RAIL, k);
  // Portal: legs on wheels, sill beams and one long brace on either side. Nothing crosses the lane that the load swings through.
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) {
      big.loft([[s * 9, 1.1, q * 9], [s * 9, 11, q * 9], [s * 8.8, 30.4, q * 9]], (t) => [mix(1.3, 1, t), mix(1.3, 1.05, t), 0.16], PLATE, { cap: false }); const f = big.at(s * 9, 0, q * 9);
      f.box(-0.76, 0.42, -0.5, 0.76, 1.12, 0.5, DARK, '');
      // Of the wheels only the lower halves show.
      for (const e of [-0.4, 0.4]) {
        f.at(e, 0.46, 0, 0, PI / 2).lathe([...WHEEL.map(([r, y]) => [r, -y]), ...[...WHEEL].reverse()], 10, STEEL, { a0: -PI / 2, a1: PI / 2 });
        for (const z1 of [-0.36, 0.36]) fine.at(s * 9, 0, q * 9).box(e - 0.13, 0.3, z1 - 0.13, e + 0.13, 0.42, z1 + 0.13, DARK, 'Y');
      }
      for (const yaw of [0, PI / 2, PI, -PI / 2]) band(fine.at(s * 9, 0, q * 9, yaw), yaw % PI ? 1 : 1.5, 0.52, 1.06, yaw % PI ? 0.765 : 0.505, uv);
      fine.at(s * 9, 0, q * 9).box(-0.8, 0.62, -0.16, 0.8, 0.9, 0.16, RUBBER, '');
      for (const yaw of [0, PI]) { // beside the ladder there is less room for the number
        const n = yard.prints.text(no, { w: 128, h: 96, font: '800 {h}px "Bahnschrift", "Arial Narrow", Arial, sans-serif', size: 0.95, pad: 0.02 }); const [w, o] = s > 0 && q > 0 && !yaw ? [0.31, -0.24] : [0.48, 0];
        big.at(s * 9 + o, 6.4, q * 9, yaw).flat([[-w, 0, 0.665], [w, 0, 0.665], [w, w * 2.7, 0.665], [-w, w * 2.7, 0.665]], { ...PAINT, cloth: OWN.STENCIL, glow: l.twelve ? 6 : 235 }, 1, n);
      }
      close.box(s * 9 - 0.3, 2.2, q * 9.66 - 0.02, s * 9 + 0.3, 3, q * 9.66 + 0.02, PAINT, '');
    }
    big.loft([[s * 9, 11.6, -9], [s * 9, 11.6, 9]], () => [0.95, 1.5, 0.14], PLATE, { up: [0, 1, 0], cap: false }); big.pipe([s * 9, 12.4, -8.4], [s * 8.8, 29.8, 8.4], 0.3, PAINT, 12);
    for (const e of [[12.2, -8.5], [29.6, 8.4]]) fine.at(s * 8.92, e[0], e[1]).box(-0.04, -0.9, -0.9, 0.04, 0.9, 0.9, PAINT, '');
    const g = big.at(s * 9.49, 11.6, 0, (s * PI) / 2); const name = yard.prints.text('HAVENBREIN', { w: 640, h: 96, paper: l.twelve ? '#1d3b45' : '#123a3e', ink: '#f4f2ea' });
    g.box(-5.4, -0.68, 0, 5.4, 0.68, 0.06, DARK, 'z'); g.flat([[-5.3, -0.6, 0.065], [5.3, -0.6, 0.065], [5.3, 0.6, 0.065], [-5.3, 0.6, 0.065]], print(-0.7), 1, name);
  }
  yard.pool(x, 91, 66, 52, 11);
  // Girders of lattice work with a gangway along the outside, tied together above the carriage.
  for (const s of [-1, 1]) {
    top.lattice([s * G, 32, OUT], [s * G, 32, BACK], 0.9, 0.9, 30, PAINT, { t: 0.27, thin: 0.14, d0: 3, d1: 3 }); top.beam([s * 8.15, 30.42, OUT], [s * 8.15, 30.42, BACK], 0.16, 0.3, STEEL);
    top.beam([s * 9.62, 30.52, OUT], [s * 9.62, 30.52, BACK], 0.86, 0.07, GRATE); const n = 8;
    for (let k = 0; k < n; k++) { const [a, b] = [mix(OUT, BACK, k / n), mix(OUT, BACK, (k + 1) / n)]; iron([s * 10, 30.56, a], [s * 10, 30.56, b], 1.05); }
    fine.beam([s * 10, 31.62, OUT], [s * 10, 31.62, BACK], 0.06, 0.05, HAND, { cap: false });
    for (let q = OUT + 1; q < BACK; q += 3) fine.beam([s * 8.9, 30.4, q], [s * 10.05, 30.44, q], 0.08, 0.1, PAINT);
    for (let q = OUT + 4; q < BACK; q += 14) {
      const f = fine.at(s * 9.3, 30.05, q); f.box(-0.35, -0.12, -0.22, 0.35, 0.1, 0.22, DARK, ''); f.pipe([0, 0.08, 0], [0, 0.46, 0], 0.035, DARK, 6);
      f.flat([[-0.3, -0.125, -0.18], [0.3, -0.125, -0.18], [0.3, -0.125, 0.18], [-0.3, -0.125, 0.18]], LAMP); yard.lamp([x + s * 9.3, 29.8, z + q], 2.2, 0xfff0d8, 0, 1.3);
    }
  }
  const ties = [OUT + 0.4, -42, -30, -18, -9, 9, 22.5, BACK - 0.4];
  ties.forEach((q, i) => {
    if (Math.abs(q) === 9) top.loft([[-G, 34, q], [G, 34, q]], () => [0.9, 1.1, 0.12], PLATE, { up: [0, 1, 0] });
    else top.lattice([-G, 33.8, q], [G, 33.8, q], 0.7, 0.7, 8, PAINT, { t: 0.15, thin: 0.08 });
    if (i) { const p = ties[i - 1]; for (const s of [-1, 1]) fine.beam([s * G, 33.5, p], [-s * G, 33.5, q], 0.12, 0.12, PAINT, { cap: false }); }
  });
  for (const s of [-1, 1]) {
    top.block(s * 8.15, 30.55, OUT + 0.35, 0.5, 0.6, 0.7, RUBBER, ''); yard.lamp([x + s * G, 34.2, z + OUT], 2.6, 0xff2a16, 3, 1.8); fine.ball(s * G, 33.9, OUT, 0.18, RED, 8);
    band(top.at(s * G, 0, OUT - 0.02, PI), 0.9, 30.4, 33.5, 0, uv); top.at(s * G, 0, OUT - 0.02).box(-0.45, 30.4, 0, 0.45, 33.5, 0.05, PAINT, 'z');
  }
  // A-frame with the stays that hold up the boom.
  for (const s of [-1, 1]) {
    top.loft([[s * G, 33.5, -9], [s * 3.2, 52, -6.6]], (t) => [mix(1, 0.7, t), mix(1, 0.7, t), 0.12], PLATE, { cap: false });
    top.loft([[s * G, 33.5, 9], [s * 3.2, 51.4, -5.8]], (t) => [mix(0.75, 0.55, t), mix(0.75, 0.55, t), 0.1], PAINT, { cap: false });
    for (const [q, y] of [[-47, 33.6], [-27, 33.6], [30, 33.6]]) for (const e of [-0.16, 0.16]) top.pipe([s * 3.2 + e, 52, -6.6], [s * G + e, y, q], 0.07, STEEL, 6);
    fine.pipe([s * 5.6, 45.2, -7.4], [s * 6.05, 45.2, -0.9], 0.14, PAINT, 8);
  }
  top.loft([[-3.9, 52, -6.5], [3.9, 52, -6.5]], () => [1, 1.3, 0.14], PLATE, { up: [0, 1, 0] }); top.beam([-6, 43, -7.7], [6, 43, -7.7], 0.5, 0.6, PAINT);
  for (const e of [-1.2, -0.6, 0.6, 1.2]) fine.pipe([e - 0.1, 53, -6.5], [e + 0.1, 53, -6.5], 0.55, STEEL, 16, 0.55, true); fine.pipe([0, 52.6, -6.5], [0, 55.2, -6.5], 0.05, STEEL, 5);
  yard.lamp([x, 55.3, z - 6.5], 4.4, 0xff2a16, 1 + ((x + 400) % 7) / 7, 2.4); fine.ball(0, 55.25, -6.5, 0.2, RED, 8);
  fine.ladder([2.1, 33.8, -8.6], [2.1, 51.4, -7.2], [1, 0, 0], HAND, { hoops: 1.6, out: [0, 0, -1] });

  // Engine house on top, over the carriage, and blocks of concrete at the end that keep the crane on its feet.
  const wall = skin(l.twelve ? 0xd8d4c6 : 0xc3c9c6, OWN.FLUTED, 0.5, 0.25);
  {
    const f = top.at(0, 34.45, 17); f.box(-7.6, -0.2, -6.6, 7.6, 0, 6.6, GRATE, ''); f.box(-5.2, 0, -5, 5.2, 4, 5, wall, 'yY', 0.7); f.box(-5.4, 4, -5.2, 5.4, 4.2, 5.2, DARK, '');
    f.flat([[-5.3, 4.21, 5.1], [5.3, 4.21, 5.1], [5.3, 4.21, -5.1], [-5.3, 4.21, -5.1]], cloth(0x6b7072, 'ZINC', 0.6, 0.3));
    for (const s of [-1, 1]) {
      const g = top.at(s * 5.2, 34.45, 17, (s * PI) / 2);
      const n = yard.prints.text(`KRAAN ${no}`, { w: 384, h: 96, font: '800 {h}px "Bahnschrift", "Arial Narrow", Arial, sans-serif', size: 0.95, paper: l.twelve ? '#d99c17' : '#2b777c', ink: l.twelve ? '#17191a' : '#ffffff' });
      g.flat([[-3.4, 1.5, 0.03], [3.4, 1.5, 0.03], [3.4, 3.2, 0.03], [-3.4, 3.2, 0.03]], print(-0.6), 1, n);
      for (const e of [-4.3, 4.3]) {
        g.box(e - 0.45, 1.5, 0, e + 0.45, 2.5, 0.06, DARK, 'z');
        g.flat([[e - 0.38, 1.57, 0.065], [e + 0.38, 1.57, 0.065], [e + 0.38, 2.43, 0.065], [e - 0.38, 2.43, 0.065]], skin(0xffd9a0, OWN.PANE, 0.08, 0, -0.9));
      }
    }
    for (const s of [-1, 1]) {
      const g = fine.at(0, 34.45, 17 + s * 5, s > 0 ? 0 : PI); for (let i = 0; i < 9; i++) g.box(-3.6, 1 + i * 0.22, 0, -1.2, 1.14 + i * 0.22, 0.09, DARK, 'z');
      g.box(1.4, 0, 0, 2.4, 2.1, 0.05, PAINT, 'z');
    }
    for (const [a, b] of [[-2.6, -2], [2.2, 1.6]]) top.at(a, 38.65, 17 + b).lathe([[0.55, 0], [0.55, 0.5], [0.9, 0.6], [0.9, 0.9], [0.1, 1.2]], 12, DARK);
    const R = [[-7.5, 10.5], [7.5, 10.5], [7.5, 23.5], [-7.5, 23.5]];
    R.forEach((p, i) => { const q = R[(i + 1) % 4]; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; for (const [a, b] of [[p, m], [m, q]]) iron([a[0], 34.45, a[1]], [b[0], 34.45, b[1]], 1.05); });
  }
  top.box(-6.6, 31.2, BACK - 4, 6.6, 33.4, BACK - 1.2, cloth(0x7d7a72, 'CONCRETE', 0.9), ''); for (const e of [-1, 1]) band(top.at(0, 0, BACK - (e > 0 ? 1.18 : 4.02), e > 0 ? 0 : PI), 13.2, 31.3, 31.9, 0, uv);

  // The way up: a ladder in a cage on the landward leg, and stairs on the far side that begin out of reach.
  fine.ladder([9.33, 0.3, 9.86], [9.1, 30.4, 9.72], [1, 0, 0], HAND, { hoops: 1.5, out: [0, 0, 1] });
  {
    const uv1 = yard.prints.text(`KRAAN ${no}\nALLEEN VOOR\nPERSONEEL`, { w: 256, h: 192, paper: '#f2ede0', ink: '#17191a', size: 0.7, extra: (p, w, h) => { p.fillStyle = '#e2ab1c'; p.fillRect(0, 0, w, h * 0.35); } });
    close.box(8.38, 1.5, 9.65, 9.04, 2, 9.68, DARK, 'z'); close.flat([[8.39, 1.51, 9.683], [9.03, 1.51, 9.683], [9.03, 1.99, 9.683], [8.39, 1.99, 9.683]], print(), 1, uv1);
  }
  {
    const A = -10.7; const B = -11.75; const [lo, hi] = [2.2, 7.8]; const H = 4.2; const Y = (k) => 5.2 + k * H;
    for (let k = 0; k < 6; k++) {
      const up = k % 2 === 0; const lane = up ? A : B; fine.steps([lane, Y(k), up ? lo : hi], [lane, Y(k + 1), up ? hi : lo], 0.8, PAINT, { plate: GRATE });
      for (const e of [-0.4, 0.4]) iron([lane + e, Y(k), up ? lo : hi], [lane + e, Y(k + 1), up ? hi : lo], 1);
    }
    for (let k = 0; k <= 6; k++) {
      const e = k % 2 ? 1 : -1; const [p, q] = e > 0 ? [hi, hi + 1.3] : [lo - 1.3, lo]; fine.box(-12.25, Y(k) - 0.08, p, -10.2, Y(k), q, GRATE, ''); const w = e > 0 ? q : p;
      iron([-12.2, Y(k), w], [-10.2, Y(k), w], 1.05); iron([-12.2, Y(k), p], [-12.2, Y(k), q], 1.05);
      fine.beam([-9.4, Y(k) - 0.2, e > 0 ? 8.9 : lo - 0.7], [-12.2, Y(k) - 0.2, e > 0 ? 8.9 : lo - 0.7], 0.14, 0.2, PAINT);
    }
    for (const a of [-10.25, -12.2]) for (const b of [lo - 1.3, hi + 1.3]) fine.beam([a, 4.9, b], [a, 31.6, b], 0.13, 0.13, PAINT, { cap: false });
    fine.ladder([-9.84, 0.3, 8.8], [-9.84, 5.2, 8.8], [0, 0, 1], HAND, {});
  }
  // Cable in loops under the rail of the girder, rails in the quay.
  for (let q = OUT + 3; q < BACK - 4; q += 3.4) { close.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-8.15, 30.2 - 4 * t * (1 - t) * 0.9, q + t * 3.4]; }), 0.028, RUBBER, 4); close.box(-8.2, 30.16, q - 0.06, -8.1, 30.29, q + 0.06, DARK, ''); }
  {
    const t = yard.pile(x, z, { near: 150, cell: 60, kind: 'floor' }); const [a, b] = [max(x - 30, -417), x + 30];
    for (const q of [z - 9, z + 9]) for (const [w, y, s] of [[0.13, 0.132, RUBBER], [0.04, 0.138, STEEL]]) t.flat([[a, y, q + w], [b, y, q + w], [b, y, q - w], [a, y, q - w]], s);
  }

  if (l.twelve) { yard.then((f) => { moving = rig(yard, f); return null; }); return; }
  const run = { '-390': -33, '-330': -33, '-210': 12 }[x] ?? 0; const side = { '-390': -3, '-330': 2.4 }[x] ?? 0; const hook = { '-390': 21, '-330': 19 }[x] ?? 24;
  carriage(top.at(0, DECK, run), PAINT, fine.at(0, DECK, run)); hoist(top.at(side, DECK, run), PAINT); cabin(top.at(4.6, 24.2, run + 14), PAINT, uv);
  for (const e of [-0.9, 0.9]) top.beam([4.6 + e, 25, run + 13.9], [4.6 + e, DECK + 0.4, run + 13.9], 0.16, 0.16, PAINT); spreader(big.at(side, hook + 0.15, run), PAINT, uv, 12.1);
  for (const a of [-1, 1]) for (const b of [-0.7, 0.7]) big.pipe([side + a, hook + 0.6, run + b], [side + a, DECK, run + b], 0.03, ROPE, 5);
  if (x === -330) yard.stacks.add({ x: x + side, y: hook - 2.75, z: z + run, yaw: PI / 2, color: 0x7a3550 });
}

// Two side beams on wheels; at the front the beams the hoist runs on, at the back those that carry the cabin. The origin is under the hoist.
function carriage(f, PAINT, fine = f) {
  for (const s of [-1, 1]) {
    f.beam([s * 7.75, 0.42, -2.4], [s * 7.75, 0.42, 15.6], 0.42, 0.62, PAINT); for (const q of [-1.7, 1.7, 13.4, 15]) f.pipe([s * 8.05, 0.12, q], [s * 8.25, 0.12, q], 0.22, STEEL, 12, 0.22, true);
  }
  for (const q of [-1.35, 1.35]) f.beam([-7.7, 0.42, q], [7.7, 0.42, q], 0.36, 0.7, PAINT); for (const q of [13.9, 15.3]) f.beam([-7.7, 0.42, q], [7.7, 0.42, q], 0.3, 0.5, PAINT);
  for (const s of [-1, 1]) fine.beam([s * 7.6, 0.42, 1.6], [-s * 7.6, 0.42, 13.7], 0.14, 0.14, PAINT, { cap: false }); fine.box(-8, 0.75, 2, -7.2, 0.82, 13.2, GRATE, '');
}
// The winch: two drums, a motor and a hood. You see the turns of the rope on Crane 12 only.
function hoist(f, PAINT, turns = false) {
  f.box(-1.9, 0.78, -1.75, 1.9, 0.98, 1.75, DARK, '');
  for (const q of [-0.7, 0.7]) {
    f.pipe([-1.45, 1.4, q], [1.05, 1.4, q], 0.4, STEEL, 16, 0.4, true); for (let k = -1.3; k < 1; k += turns ? 0.16 : 9) f.pipe([k, 1.4, q], [k + (turns ? 0.09 : 2.2), 1.4, q], 0.43, ROPE, 14, 0.43);
    f.box(1.1, 0.98, q - 0.4, 1.8, 1.85, q + 0.4, coat(0x36566a, 0.2), 'y');
  }
  f.box(-1.95, 0.98, -1.4, -1.5, 1.9, 1.4, PAINT, 'y'); f.box(-1.95, 1.9, -1.5, 1.9, 1.97, 1.5, PAINT, '');
  for (const a of [-1, 1]) for (const b of [-0.7, 0.7]) f.pipe([a - 0.07, 0.35, b], [a + 0.07, 0.35, b], 0.3, STEEL, 14, 0.3, true);
}
// What grips the load. Crane 12 has a magnet for cars, the others a frame for containers, length long. The origin is a hand above the load.
function spreader(f, PAINT, uv, length = 0) {
  f.box(-1.3, -0.02, -0.9, 1.3, 0.2, -0.62, PAINT, ''); f.box(-1.3, -0.02, 0.62, 1.3, 0.2, 0.9, PAINT, '');
  for (const a of [-1.15, 0, 1.15]) f.box(a - 0.13, 0, -0.62, a + 0.13, 0.17, 0.62, PAINT, 'zZ');
  for (const e of [-1, 1]) {
    const g = f.at(0, 0, e * 0.9, e > 0 ? 0 : PI); band(g, 2.6, -0.02, 0.2, 0.006, uv);
    for (const b of [-0.7, 0.7]) { f.pipe([e - 0.06, 0.42, b], [e + 0.06, 0.42, b], 0.24, STEEL, 14, 0.24, true); f.box(e - 0.12, 0.15, b - 0.1, e + 0.12, 0.5, b + 0.1, DARK, 'y'); }
  }
  if (!length) {
    f.lathe([[0.3, -0.13], [0.78, -0.13], [0.8, -0.1], [0.8, 0.02], [0.7, 0.08], [0.001, 0.09]], 24, DARK); f.lathe([[0.001, -0.135], [0.7, -0.135]], 24, cloth(0x6b5a4e, 'STEEL', 0.5, 0.6));
    f.at(0, 0.17, 0).lathe([[0.12, 0], [0.12, 0.16], [0.02, 0.2]], 10, skin(0xff9a2a, CLOTH.PLAIN, 0.3, 0, 1.2)); return;
  }
  const h = length / 2; f.box(-h + 0.2, -0.05, -0.32, h - 0.2, 0.32, 0.32, PAINT, 'xX');
  for (const s of [-1, 1]) {
    f.box(s * h - (s > 0 ? 0.34 : 0), -0.09, -1.22, s * h + (s > 0 ? 0 : 0.34), 0.24, 1.22, PAINT, ''); band(f.at(s * h, 0, 0, (s * PI) / 2), 2.44, -0.09, 0.24, 0.006, uv);
    for (const b of [-1.13, 1.13]) f.box(s * (h - 0.09) - 0.06, -0.2, b - 0.06, s * (h - 0.09) + 0.06, -0.08, b + 0.06, STEEL, 'Y');
  }
}
// The cabin round the driver's eyes, which are at the origin; the load is ahead (-z) and below, so the front and half the floor are open to the view. seat: with what only the driver sees.
function cabin(f, PAINT, uv, seat = null) {
  const [w, floor, roof, front, back] = [1.55, -1.45, 0.82, -1.35, 1.5]; const IN = cloth(0x3b4347, 'PLAIN', 0.7); f.box(-w, roof, front - 0.12, w, roof + 0.16, back, PAINT, 'y');
  f.box(-w, floor - 0.12, 0.2, w, floor, back, PAINT, '', 1, IN); f.box(-w, floor, back - 0.06, w, roof, back, PAINT, 'yYz');
  f.flat([[-w, roof, front - 0.12], [w, roof, front - 0.12], [w, roof, back], [-w, roof, back]], IN, 0.7); f.flat([[w, floor, back - 0.06], [-w, floor, back - 0.06], [-w, roof, back - 0.06], [w, roof, back - 0.06]], IN, 0.8);
  for (const s of [-1, 1]) {
    // Sides: painted plate outside, lining inside.
    const side = (z0, z1, y1, skip) => {
      f.box(s * w - (s > 0 ? 0.05 : 0), floor, z0, s * w + (s > 0 ? 0 : 0.05), y1, z1, PAINT, `y${skip}${s > 0 ? 'x' : 'X'}`); const [a, b] = s > 0 ? [z0, z1] : [-z1, -z0];
      f.at(s * (w - 0.05), 0, 0, (-s * PI) / 2).flat([[a, floor, 0], [b, floor, 0], [b, y1, 0], [a, y1, 0]], IN, 0.8);
    };
    side(0.35, back, roof, 'Y'); side(front + 0.75, 0.35, floor + 0.5, 'zZ');
    for (const [a, b] of [[[s * (w - 0.04), roof, front], [s * (w - 0.04), floor + 0.55, front]], [[s * (w - 0.04), floor + 0.55, front], [s * (w - 0.04), floor, front + 0.75]], [[s * (w - 0.04), floor, front + 0.75], [s * (w - 0.04), floor, 0.3]]]) f.beam(a, b, 0.05, 0.07, DARK, { up: [1, 0, 0] });
    band(f.at(s * w, 0, 0.92, (s * PI) / 2), 1.1, floor + 0.05, floor + 0.35, 0.006, uv);
  }
  f.beam([-w, roof - 0.03, front], [w, roof - 0.03, front], 0.1, 0.1, DARK); f.box(-w, roof - 0.32, back - 0.09, w, roof - 0.28, back - 0.05, LAMP, '');
  f.box(-0.3, floor, 0.45, 0.3, floor + 0.55, 1.05, IN, ''); f.box(-0.3, floor + 0.55, 0.95, 0.3, -0.1, 1.1, IN, 'y'); f.pipe([-0.2, roof - 0.05, front - 0.06], [0.45, 0.15, front - 0.06], 0.012, RUBBER, 5); if (!seat) return;
  // A console under either hand with a lever, buttons and lamps, and a screen on the left pillar, where it hides nothing.
  for (const s of [-1, 1]) {
    const g = f.at(s * 1.27, -0.97, -0.3, 0, 0, s * 0.3); const PANEL = cloth(0x6b777c, 'PLAIN', 0.45, 0.4); g.box(-0.2, -0.16, -0.46, 0.2, 0, 0.5, IN, ''); g.box(-0.18, 0, -0.44, 0.18, 0.008, 0.48, PANEL, 'y');
    g.at(-s * 0.03, 0.008, -0.12).lathe([[0.075, 0], [0.07, 0.02], [0.045, 0.035], [0.05, 0.05], [0.03, 0.065], [0.016, 0.08]], 14, RUBBER);
    g.pipe([-s * 0.03, 0.07, -0.12], [-s * 0.035, 0.17, -0.105], 0.012, STEEL, 8); g.pipe([-s * 0.035, 0.16, -0.107], [-s * 0.045, 0.29, -0.085], 0.026, RUBBER, 10, 0.03, true); g.ball(-s * 0.046, 0.293, -0.085, 0.014, RED, 8);
    for (let i = 0; i < 8; i++) {
      const [a, b] = [-0.12 + (i % 4) * 0.08, -0.37 + (i >> 2) * 0.09]; const lit = [0x4dff8a, 0xffb02a, 0xff4a3a, 0xd8e6ff][(i * 5 + (s > 0 ? 1 : 0)) % 4];
      g.at(a, 0.008, b).lathe([[0.024, 0], [0.024, 0.006], [0.017, 0.008], [0.016, 0.016], [0.001, 0.018]], 10, i % 3 ? skin(lit, CLOTH.PLAIN, 0.4, 0, 0.3) : skin(lit, CLOTH.PLAIN, 0.4, 0, 1.4));
    }
    g.box(-0.13, 0.008, 0.1, 0.13, 0.012, 0.3, DARK, 'y'); f.box(s * 1.27 - 0.09, floor, -0.25, s * 1.27 + 0.09, -1.1, 0.1, IN, 'yY');
  }
  const g = f.at(-w + 0.16, -0.42, front + 0.28, 0.62, -0.35, 0, 0.85); g.box(-0.17, -0.12, -0.03, 0.17, 0.12, 0, IN, ''); f.beam([-w + 0.05, -0.42, front + 0.05], [-w + 0.14, -0.42, front + 0.25], 0.03, 0.05, DARK, { cap: false });
  g.flat([[-0.155, -0.105, 0.001], [0.155, -0.105, 0.001], [0.155, 0.105, 0.001], [-0.155, 0.105, 0.001]], print(0.6), 1, seat);
}

let moving = null;
// The moving parts of Crane 12, ready to be put in the scene: update() places them after the crane's state, and the cabin round the driver's eye while the player works it.
export const craneRig = () => moving;
function rig(yard, f) {
  const PAINT = paintOf(true); const uv = stripes(yard); const g = new THREE.Group();
  const part = (draw, low = false) => { // low: may be seen in a puddle
    const p = new Craft(); draw(p.lit(0.32)); const o = new THREE.Mesh(p.heap.geometry(), f.solid); o.castShadow = o.receiveShadow = true; o.onBeforeRender = f.pass; if (!low) o.layers.set(1); g.add(o); return o;
  };
  const screen = yard.prints.text('KRAAN 12\nMAX 40 T\nWIND 4 BFT', { w: 192, h: 128, paper: '#0b2016', ink: '#7dff9a', font: '600 {h}px Consolas, monospace', size: 0.66 });
  const cart = part((p) => carriage(p, PAINT)); const winch = part((p) => hoist(p, PAINT, true)); const grip = part((p) => spreader(p, PAINT, uv), true); const seat = part((p) => cabin(p, PAINT, uv, screen));
  const arms = part((p) => { for (const e of [-0.9, 0.9]) p.beam([e, 0, -0.1], [e, 1, -0.1], 0.16, 0.16, PAINT, { cap: false }); });
  const ropes = [0, 1, 2, 3].map(() => part((p) => p.pipe([0, 0, 0], [0, 1, 0], 0.03, ROPE, 6))); const up = new THREE.Vector3(0, 1, 0); const v = new THREE.Vector3();
  const update = (c, eye) => {
    const L = DECK - c.hook; cart.position.set(CRANE.x, DECK, c.z); winch.position.set(c.x, DECK, c.z); grip.position.set(c.x + c.sx, c.hook + 0.15, c.z + c.sz); grip.rotation.set(-c.sz / L, 0, c.sx / L);
    ropes.forEach((r, i) => {
      const [ox, oz] = [i % 2 ? 1 : -1, i < 2 ? 0.7 : -0.7]; r.position.set(c.x + ox + c.sx, c.hook + 0.55, c.z + oz + c.sz); v.set(c.x + ox, DECK + 0.35, c.z + oz).sub(r.position);
      r.scale.set(1, v.length(), 1); r.quaternion.setFromUnitVectors(up, v.normalize());
    });
    if (eye) seat.position.copy(eye); else seat.position.set(c.x + 4.6, 24.2, c.z + 14); arms.position.copy(seat.position); arms.position.y += 0.95; arms.scale.y = max(0.1, DECK + 0.35 - arms.position.y);
  };
  return { g, update };
}
