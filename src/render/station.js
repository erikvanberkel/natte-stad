// Natte Stad Centraal: a front of brick and stone with stepped gables, and behind it a train shed of steel and glass with trains that never leave.
import { arc, arched, circle, grown, mix, plot, rect } from './craft.js';
import { OWN, cloth, coat, print, uplight } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { Face, LOOK, skin } from './mason.js';
import { SHOP } from './interiors.js';

const { PI, cos, sin, abs, min, max } = Math;
const BRICK = cloth(0x8a4a38, 'BRICK'); const STONE = cloth(0xb8ab91, 'STONE'); const TRIM = cloth(0xbcb097, 'PLASTER', 0.78); const SLATE = cloth(0x474d55, 'SLATE', 0.6);
const LEAD = cloth(0x6a7073, 'PLASTER', 0.55, 0.25); const GREEN = coat(0x27453b, 0.12, 0.4); const GILT = skin(0xe0a53c, 0, 0.28, 1); const IRON = skin(0x15191b, CLOTH.PLAIN, 0.45, 0.4);
const LAMP = skin(0xffd9a0, CLOTH.PLAIN, 0.5, 0, -2); const PANE = skin(0xffd6a0, OWN.PANE, 0.07, 0, -0.55);

function dial(p, w) {
  p.translate(w / 2, w / 2); p.fillStyle = '#efe9d8'; p.fillRect(-w / 2, -w / 2, w, w); p.fillStyle = p.strokeStyle = '#15181c'; p.lineWidth = w * 0.02; p.beginPath(); p.arc(0, 0, w * 0.475, 0, 7); p.stroke();
  for (let i = 0; i < 60; i++) { p.save(); p.rotate((i / 60) * PI * 2); p.fillRect(i % 5 ? -w * 0.006 : -w * 0.018, -w * 0.45, i % 5 ? w * 0.012 : w * 0.036, i % 5 ? w * 0.035 : w * 0.11); p.restore(); }
}

// Whether a building of the city's list is drawn here instead of with the houses.
export const isStation = (b, l) => abs(b.x - l.x) < 1 && abs(b.z - l.z) < 1;

export function station(yard, l) {
  const { x: X, z: Z } = l; const pile = (o) => yard.pile(X, Z, { cell: 400, key: 'station', ...o }).at(X, 0, Z); const low = uplight(0.35, 9, 0.1); const big = pile().lit(low); const fine = pile({ near: 340 }).lit(low);
  const close = pile({ near: 70 }); const c = yard.front(X, Z); const front = big.at(0, 0, 15);
  const light = (x, y, z, yaw, h, w = 2.4, k = 1) => { const [a, b, e] = big.world(x, 0, z); yard.beam(a, y, e, yaw, w, h, k); }; const detail = fine.at(0, 0, 15);
  const face = (x0, z0, x1, z1, y, h) => new Face(c, [X + x1, Z + z1], [X + x0, Z + z0], y, h); // from the left-hand to the right-hand end
  const look = { ...LOOK, cloth: CLOTH.BRICK, color: 0x8a4a38, frame: 0xd9d2c0, trim: 0xb8ab91, lintel: 1, sill: true, room: 2, drape: 0, wood: 0.07, bar: 0.025, deep: 0.28, share: 2, eaves: 0.25 };
  const tall = { ...look, w: 2.1, h: 4.4, rise: 1.05, lintel: 3, across: 3, up: 4, transom: 0.74, above: 3, lift: 0.1, seed: 9 };
  const small = { ...look, w: 1.6, h: 1.55, across: 2, up: 2, lintel: 1, bands: true, seed: 5, lift: 0.05 }; const blank = { ...look, w: 0, h: 0 };
  const cornice = (plan, y, k = 1, closed = true) => big.course(plan, y, [[0, 0], [0.1 * k, 0.1 * k], [0.1 * k, 0.24 * k], [0.34 * k, 0.5 * k], [0.34 * k, 0.72 * k], [0, 0.74 * k]], TRIM, { closed });
  // Stairs of stone and brick up a gable; gives its outline above y0.
  const steps = (h, y0, n, dx, dy) => { const P = []; for (let i = 0; i <= n; i++) P.push([h - i * dx, y0 + i * dy], [h - i * dx, y0 + (i + 1) * dy]); return P; };
  const gable = (f, d, h, y0, n, dx, dy, holes, foot = 0) => {
    const S = steps(h, y0, n, dx, dy); f.plate([[-h, foot], [h, foot], ...S, ...S.map(([x, y]) => [-x, y]).reverse()], -0.5, 0, BRICK, { holes, back: true });
    for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {
      const x = s * (h - i * dx); const y = y0 + (i + 1) * dy; const e = i === n ? 0 : x - s * dx; f.box(min(x, e) - 0.06, y, -0.6, max(x, e) + 0.06, y + 0.2, 0.12, TRIM, '');
      if (i < n) d.block(x - s * 0.3, y + 0.2, -0.24, 0.3, 0.55, 0.3, TRIM); d.box(min(x, x - s * 0.62), y - 0.42, -0.02, max(x, x - s * 0.62), y, 0.03, TRIM, 'z');
    }
  };

  // Middle: three doors, the name, a great half-round window and the clock in a stepped gable.
  const W = 10.5; const R = 4.7; const Y = 9.75; const doors = [-5.2, 0, 5.2]; const half = [[-R, Y - 0.35], [R, Y - 0.35], ...arc(0, Y, R, 0, PI, 28)]; const O = grown(half, 0.18);
  gable(front, detail, W, 13.2, 5, 1.72, 1.42, [...doors.map((x) => rect(x - 2, 0.6, x + 2, 5.35)), O, circle(0, 17.6, 1.5, 28)]);
  front.strip(half, 0.44, -0.4, 0.14, TRIM, { closed: true, bevel: 0.06 }); front.plate(half, -0.38, -0.38, PANE, { sides: false });
  for (const x of [-1.75, 1.75]) front.box(x - 0.2, Y - 0.35, -0.36, x + 0.2, Y + Math.sqrt(R * R - x * x), 0.02, TRIM, 'yYz'); front.box(-R, Y + 1.5, -0.36, R, Y + 1.72, -0.04, TRIM, 'xXz');
  for (let i = -9; i <= 9; i++) { const x = i * 0.5; if (abs(abs(x) - 1.75) > 0.3) detail.box(x - 0.025, Y - 0.35, -0.38, x + 0.025, Y + Math.sqrt(max(0, R * R - x * x)), -0.3, GREEN, 'yYz'); }
  for (const y of [0.55, 2.7, 3.6]) detail.box(-Math.sqrt(R * R - y * y), Y + y - 0.025, -0.38, Math.sqrt(R * R - y * y), Y + y + 0.025, -0.31, GREEN, 'xXz');
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * PI; const f = detail.at(cos(a) * (R + 0.2), Y + sin(a) * (R + 0.2), 0, 0, 0, a - PI / 2);
    if (i % 2 === 0) f.plate([[-0.24, -0.2], [0.24, -0.2], [0.3, i === 6 ? 0.95 : 0.55], [-0.3, i === 6 ? 0.95 : 0.55]], 0, i === 6 ? 0.3 : 0.17, TRIM);
  }
  const g = face(-W, 15, W, 15, 0, 13);
  for (const x of doors) g.patch(W + x - 2, 0.6, W + x + 2, 5.35, { ...look, w: 3.3, h: 4.35, rise: 1.4, lift: -0.15, lintel: 3, across: 4, up: 1, transom: 0.62, above: 5, sill: false, deep: 0.45, apron: 0, room: 8 + SHOP.public, shop: 16, eaves: 0, shelter: 0, seed: 7, wood: 0.09, frame: 0x27453b });
  for (const x of doors) {
    front.box(x - 2, 0, -0.1, x + 2, 0.62, 0, BRICK, 'yYxXz'); front.box(x - 1.66, 0, 0, x + 1.66, 0.66, 0.02, coat(0x1c322b, 0.1, 0.4), 'yz');
    for (const k of [-1.24, -0.41, 0.42, 1.25]) detail.box(x + k - 0.32, 0.2, 0.02, x + k + 0.32, 0.56, 0.035, GREEN, 'z'); detail.box(x - 1.7, 0.1, 0, x + 1.7, 0.14, 0.5, STONE, 'zy');
    for (const k of [-0.12, 0.12]) close.at(0, 0, 15).box(x + k - 0.02, 1.0, 0.02, x + k + 0.02, 1.5, 0.08, GILT);
  }
  const face_ = yard.prints.cell('station', 256, 256, dial);
  front.flat(circle(0, 17.6, 1.42, 28).map(([x, y]) => [x, y, -0.06]), print(-0.8, 0.8), 1, circle(0.5, 0.5, 0.5, 28).map(([u, v]) => [mix(face_[0][0], face_[1][0], u), mix(face_[0][1], face_[2][1], v)]));
  front.strip(circle(0, 17.6, 1.55, 32), 0.3, -0.1, 0.18, TRIM, { closed: true, bevel: 0.08 }); yard.hands(front.at(0, 17.6, -0.02), 1.2, IRON);
  for (const y of [6.3, 7.15, 9.15, 13.0]) front.box(-W, y, 0, W, y + 0.22, y === 13 ? 0.16 : 0.05, TRIM, 'zxX');
  for (const [a, b] of [[-W, -7.2], [-3.2, -2], [2, 3.2], [7.2, W]]) front.box(a, 0, 0, b, 0.75, 0.09, STONE, 'zy');
  for (const s of [-1, 1]) {
    front.box(s * 7.75 - 0.5, 0.75, 0, s * 7.75 + 0.5, 12.9, 0.16, BRICK, 'zyY'); for (let y = 1.4; y < 12.6; y += 1.2) detail.box(s * 7.75 - 0.53, y, 0, s * 7.75 + 0.53, y + 0.24, 0.19, TRIM, 'z');
    for (const y of [14.6, 16.02, 17.44]) front.box(min(s * 2.2, s * (W - 1.72 * Math.round((y - 13.18) / 1.42))), y - 0.25, 0, max(s * 2.2, s * (W - 1.72 * Math.round((y - 13.18) / 1.42))), y - 0.06, 0.05, TRIM, 'zxX');
  }
  front.box(-5.1, 7.42, 0, 5.1, 8.98, 0.34, TRIM, 'z'); front.box(-4.85, 7.58, 0.34, 4.85, 8.82, 0.42, coat(0x1c2f4c, 0, 0.25), 'z');
  detail.strip(rect(-4.75, 7.68, 4.75, 8.72), 0.05, 0.42, 0.44, GILT, { closed: true });
  for (const s of [-1, 1]) { detail.at(s * 5.45, 8.2, 0.2).lathe([[0.02, -0.75], [0.28, -0.45], [0.34, 0.2], [0.18, 0.6], [0.02, 0.85]], 8, TRIM); }
  detail.at(0, 21.9, -0.24).lathe([[0.001, 0], [0.42, 0], [0.42, 0.3], [0.2, 0.42], [0.16, 0.8], [0.34, 1.0], [0.34, 1.3], [0.05, 1.6]], 8, TRIM);
  detail.pipe([0, 23.3, -0.24], [0, 25.2, -0.24], 0.03, IRON, 5);
  fine.at(0, 25.2, 14.76, 0.5).plate([[0, 0], [0.9, 0.12], [1.2, 0.02], [1.2, 0.42], [0.8, 0.5], [0, 0.4]], -0.015, 0.015, GILT, { back: true });
  // Roof of the hall. It ends where the shed begins, with a gable that looks out over the glass.
  for (const s of [-1, 1]) big.flat(s > 0 ? [[W + 0.1, 12.45, 14.6], [W + 0.1, 12.45, 4.7], [0, 20.4, 4.7], [0, 20.4, 14.6]] : [[-W - 0.1, 12.45, 4.7], [-W - 0.1, 12.45, 14.6], [0, 20.4, 14.6], [0, 20.4, 4.7]], SLATE);
  big.pipe([0, 20.42, 14.5], [0, 20.42, 4.7], 0.11, LEAD, 6); const rear = big.at(0, 0, 5, PI); const eye = circle(0, 15.6, 1.4, 20); rear.plate([[-W, 0], [W, 0], [W, 12.5], [0, 20.35], [-W, 12.5]], 0, 0, BRICK, { holes: [eye], sides: false });
  rear.strip(eye, 0.34, -0.12, 0.1, TRIM, { closed: true }); rear.plate(eye, -0.1, -0.1, PANE, { sides: false }); for (const a of [0, PI / 2]) rear.at(0, 15.6, 0, 0, 0, a).box(-1.35, -0.05, -0.1, 1.35, 0.05, -0.02, GREEN, 'xXz');
  for (const s of [-1, 1]) big.flat(s > 0 ? [[W, 0, 10.8], [W, 0, 5], [W, 12.6, 5], [W, 12.6, 10.8]] : [[-W, 0, 5], [-W, 0, 10.8], [-W, 12.6, 10.8], [-W, 12.6, 5]], BRICK);

  // Canopy over the doors, held by rods.
  {
    const y = 5.55; const E = 3.7;
    for (let i = -4; i <= 4; i++) {
      const x = i * 2.3; detail.girder([x, y, 0], [x, y + 0.16, E], 0.1, 0.2, 0.02, GREEN); detail.pipe([x, y + 0.2, E - 0.5], [x, y + 2.9, 0.1], 0.022, GREEN, 5);
      detail.block(x, y + 2.75, 0.06, 0.3, 0.3, 0.12, GREEN, '');
    }
    front.box(-9.6, y - 0.05, E - 0.06, 9.6, y + 0.42, E + 0.02, GREEN, ''); front.box(-9.6, y - 0.05, 0, -9.52, y + 0.42, E, GREEN, ''); front.box(9.52, y - 0.05, 0, 9.6, y + 0.42, E, GREEN, '');
    for (let i = 0; i < 32; i++) detail.plate([[-0.26, 0], [0.26, 0], [0.18, -0.2], [0, -0.3], [-0.18, -0.2]].reverse().map(([a, b]) => [a - 9.3 + i * 0.6, y - 0.05 + b]), E - 0.05, E - 0.02, GREEN, { sides: false, back: true });
    front.flat([[-9.5, y + 0.2, 0.02], [-9.5, y + 0.36, E - 0.06], [9.5, y + 0.36, E - 0.06], [9.5, y + 0.2, 0.02]], cloth(0x5f6f6a, 'ZINC', 0.5, 0.3));
    front.flat([[-9.5, y + 0.18, 0.02], [9.5, y + 0.18, 0.02], [9.5, y + 0.34, E - 0.06], [-9.5, y + 0.34, E - 0.06]], cloth(0x9a8768, 'BOARDS', 0.7));
    for (let i = -3; i <= 3; i++) { detail.block(i * 2.7 + 0.4, y + 0.12, 2, 0.5, 0.05, 0.5, LAMP, ''); yard.lamp([X + i * 2.7 + 0.4, y, Z + 17], 0.9, 0xffc987, 0, 0.8); }
  }

  for (const s of [-1, 1]) {
    // Slim towers on either side of the middle.
    {
      const x0 = s * W; const x1 = s * 14.7; const [a, b] = [min(x0, x1), max(x0, x1)]; const p = plot(a, 10.8, b, 15);
      for (let i = 0; i < 4; i++) {
        const [q, r] = [p[i], p[(i + 1) % 4]]; const f = face(q[0], q[1], r[0], r[1], 0, 19); const w = 4.2;
        f.patch(0, 0.9, w, 5.7, { ...tall, w: 1.3, h: 3.6, rise: 0.65, across: 2, up: 3, above: 2, lift: 0.1 });
        f.patch(0, 5.7, w, 10.2, { ...tall, w: 1.3, h: 3.1, rise: 0.65, across: 2, up: 3, above: 2, lift: 0 }); f.patch(0, 10.2, w, 13.4, { ...small, w: 1.3, h: 1.7, lift: 0.1, room: 12 });
        f.patch(0, 13.4, w, 19, { ...blank });
        const L = big.at(q[0], 0, q[1], Math.atan2(-(r[1] - q[1]), r[0] - q[0])); const D = fine.at(q[0], 0, q[1], Math.atan2(-(r[1] - q[1]), r[0] - q[0]));
        for (const x of [1.2, 2.1, 3]) {
          const A = arched(x, 0.6, 14.4, 16.6, 0, 5); L.plate(A, 0.02, 0.02, cloth(0x141618, 'PLAIN', 0.9), { sides: false }); D.strip([...A.slice(1), A[0]], 0.13, 0, 0.12, TRIM);
          for (let k = 0; k < 6; k++) D.box(x - 0.28, 14.5 + k * 0.36, 0.02, x + 0.28, 14.68 + k * 0.36, 0.09, cloth(0x4a5557, 'PLAIN'), 'z');
        }
        for (let y = 1.4; y < 18.4; y += 1.2) for (const x of [0, w]) D.box(max(0, x - 0.42), y, 0, min(w, x + 0.42), y + 0.24, 0.035, TRIM, 'zxX');
        for (const y of [5.6, 10.1, 13.3]) L.box(0, y, 0, w, y + 0.2, 0.05, TRIM, 'zxX');
      }
      cornice(p, 18.6); big.course(p, 0, [[0.09, 0], [0.09, 0.75], [0, 0.85]], STONE); const cx = (a + b) / 2; const roof = big.at(cx, 19.34, 12.9, PI / 4);
      roof.lathe([[3.32, 0], [2.7, 0.9], [0.14, 7.2]], 4, SLATE, { flat: true }); big.at(cx, 26.5, 12.9).lathe([[0.2, 0], [0.24, 0.2], [0.09, 0.35], [0.07, 0.7], [0.16, 0.85], [0.03, 1.1]], 8, LEAD);
      big.pipe([cx, 27.5, 12.9], [cx, 29, 12.9], 0.025, IRON, 5);
      for (let k = 0; k < 4; k++) {
        const q = (k + 0.5) * (PI / 2); fine.pipe([cx + sin(q) * 2.7, 20.25, 12.9 + cos(q) * 2.7], [cx + sin(q) * 0.14, 26.5, 12.9 + cos(q) * 0.14], 0.07, LEAD, 5);
        const d = fine.at(cx, 21.3, 12.9, k * PI / 2).at(0, 0, 1.72); d.plate([[-0.36, 0], [0.36, 0], [0.36, 0.75], [0, 1.25], [-0.36, 0.75]], -0.9, 0.12, LEAD);
        d.plate(arched(0, 0.42, 0.12, 0.62, 0, 4), 0.12, 0.13, cloth(0x15171a, 'PLAIN'), { sides: false });
      }
    }
    // Wings with high round-headed windows, a little behind the building line; a hedge in a stone trough fills the strip.
    const a = 14.7; const b = 32; const zw = 13.7; const lo = s > 0 ? a : -b; const hi = s > 0 ? b : -a; const f = face(lo, zw, hi, zw, 0, 9.4); f.patch(0, 1, b - a, 6.7, tall, 5, 1);
    f.patch(0, 6.7, b - a, 9.4, small, 5, 1); big.box(lo, 0, zw, hi, 1, zw + 0.1, STONE, 'zyxX'); big.box(lo, 6.55, zw, hi, 6.75, zw + 0.07, TRIM, 'zxX'); const row = [[lo, zw], [hi, zw]];
    cornice(row, 9.2, 1, false);
    // Spots at the feet of the piers: their fans stay clear of the windows.
    for (let i = 0; i <= 5; i++) light(lo + (i * (b - a)) / 5, 1, zw + 0.19, 0, 8, 1.7); for (const x of [11.2, 14]) light(s * x, 0.9, 15.06, 0, 15, 1.7, 1.2); light(s * 36, 1, 15.18, 0, 9.5, 1.9, 1.2); for (const z of [8.33, 11.67]) light(s * 40.05, 1, z, (s * PI) / 2, 8, 1.6);
    for (let i = 1; i < 5; i++) {
      const x = lo + (i * (b - a)) / 5; big.box(x - 0.34, 1, zw, x + 0.34, 9.2, zw + 0.13, BRICK, 'zyY');
      for (let y = 1.4; y < 9; y += 1.2) fine.box(x - 0.36, y, zw, x + 0.36, y + 0.24, zw + 0.16, TRIM, 'z');
    }
    for (let i = 0; i < 26; i++) { const x = lo + 0.4 + i * 0.66; fine.block(x, 9.93, zw + 0.12, 0.13, 0.62, 0.13, TRIM); } big.box(lo, 10.55, zw - 0.02, hi, 10.72, zw + 0.26, TRIM, 'xX');
    big.box(lo + 0.1, 0, zw + 0.45, hi - 0.1, 0.62, 14.98, STONE, 'y', 0.8, cloth(0x3a4526, 'FELT', 0.95));
    for (let i = 0; i < 8; i++) {
      const p = big.world(lo + 0.3 + i * 2.1, 0, 14.72); const q = big.world(lo + 2.3 + i * 2.1, 0, 14.72);
      for (const dz of [0, -0.28]) c.iron.sheet(p[0], 0.55, p[2] + dz, q[0], 0.55, q[2] + dz, 0.62, skin([0xc86a8a, 0xd8d4c0, 0x9a5ab0][i % 3], CLOTH.PLAIN, 0.9), 6);
    }
    {
      big.flat([[lo, 9.94, zw], [hi, 9.94, zw], [hi, 15, 9.6], [lo, 15, 9.6]], SLATE); big.flat([[hi, 9.94, 5.2], [lo, 9.94, 5.2], [lo, 15, 9.6], [hi, 15, 9.6]], SLATE); big.pipe([lo, 15.02, 9.6], [hi, 15.02, 9.6], 0.1, LEAD, 6); const p = big.world(lo, 0, 9.6);
      const q = big.world(hi, 0, 9.6); c.iron.sheet(p[0], 15.05, p[2], q[0], 15.05, q[2], 0.55, IRON, 2); big.box(lo, 0, 5, hi, 9.94, 5.2, BRICK, 'yYxX');
      big.flat([[hi, 9.94, zw], [hi, 9.94, 5.2], [hi, 15, 9.6]], BRICK); big.flat([[lo, 9.94, 5.2], [lo, 9.94, zw], [lo, 15, 9.6]], BRICK);
    }
    for (let i = 0; i < 3; i++) {
      const x = lo + 3.4 + i * 5.2; const d = big.at(x, 11.0, zw - 0.7);
      d.plate([[-0.95, 0], [0.95, 0], [0.95, 1.7], [0.62, 1.7], [0.62, 2.1], [0.3, 2.1], [0.3, 2.5], [-0.3, 2.5], [-0.3, 2.1], [-0.62, 2.1], [-0.62, 1.7], [-0.95, 1.7]], -0.2, 0.14, TRIM);
      face(x - 0.62, zw - 0.55, x + 0.62, zw - 0.55, 11.2, 1.5).patch(0, 0, 1.24, 1.5, { ...look, cloth: CLOTH.PLAIN, color: 0xbcb097, w: 1.0, h: 1.3, rise: 0.2, lintel: 0, sill: false, across: 2, up: 2, deep: 0.1, room: 3, share: 1 });
      for (const k of [-1, 1]) d.flat(k < 0 ? [[-0.85, 0, -0.2], [-0.85, 0, -1.6], [-0.85, 1.8, -1.6], [-0.85, 1.8, -0.2]].reverse() : [[0.85, 0, -0.2], [0.85, 0, -1.6], [0.85, 1.8, -1.6], [0.85, 1.8, -0.2]], LEAD);
      d.flat([[-1, 1.75, -0.18], [0, 2.35, -0.18], [0, 2.35, -2.2], [-1, 1.75, -1.7]], LEAD); d.flat([[1, 1.75, -0.18], [1, 1.75, -1.7], [0, 2.35, -2.2], [0, 2.35, -0.18]], LEAD);
    }
    // Corner pavilions with a gable of their own.
    {
      const x0 = s > 0 ? 32 : -40; const x1 = x0 + 8; const G = big.at(x0 + 4, 0, 15); const D = fine.at(x0 + 4, 0, 15); const h = face(x0, 15, x1, 15, 0, 10);
      h.patch(0, 1, 8, 6.2, { ...tall, h: 4.1 }, 2, 1); h.patch(0, 6.2, 8, 10.4, { ...small, w: 1.7, h: 2.4, rise: 0.3, up: 3 }, 2, 1);
      gable(G, D, 4, 10.4, 4, 0.82, 1.18, [circle(0, 13, 0.72, 20)], 10.4); G.strip(circle(0, 13, 0.82, 20), 0.22, -0.1, 0.1, TRIM, { closed: true });
      G.plate(circle(0, 13, 0.75, 20), -0.12, -0.12, PANE, { sides: false }); for (const y of [6.1, 10.2]) G.box(-4, y, 0, 4, y + 0.24, y > 8 ? 0.18 : 0.07, TRIM, 'z');
      for (const x of [-3.98, -0.3, 3.38]) { G.box(x, 1, 0, x + 0.6, 10.2, 0.12, BRICK, 'zyY'); for (let y = 1.4; y < 10; y += 1.2) D.box(x - 0.02, y, 0, x + 0.62, y + 0.24, 0.15, TRIM, 'z'); }
      const e = s > 0 ? face(40, 15, 40, 5, 0, 10.4) : face(-40, 5, -40, 15, 0, 10.4); e.patch(0, 1, 10, 6.2, { ...tall, h: 4.1 }, 3, 1);
      e.patch(0, 6.2, 10, 10.4, { ...small, h: 2.2, rise: 0.3, up: 3 }, 3, 1); big.course(plot(x0, 5, x1, 15), 0, [[0.1, 0], [0.1, 0.9], [0, 1]], STONE);
      const side = s > 0 ? [[40, 15], [40, 5]] : [[-40, 5], [-40, 15]]; cornice(side, 10.2, 0.9, false); const inner = s > 0 ? [[32, 5], [32, 15]] : [[-32, 15], [-32, 5]];
      big.walls(inner, 0, 10.6, BRICK, { closed: false }); big.walls([[x1, 5], [x0, 5]], 0, 10.5, BRICK, { closed: false });
      big.flat([[x1 + 0.05, 10.5, 14.7], [x1 + 0.05, 10.5, 4.8], [x0 + 4, 15.7, 4.8], [x0 + 4, 15.7, 14.7]], SLATE);
      big.flat([[x0 - 0.05, 10.5, 4.8], [x0 - 0.05, 10.5, 14.7], [x0 + 4, 15.7, 14.7], [x0 + 4, 15.7, 4.8]], SLATE); big.flat([[x1, 10.5, 4.95], [x0, 10.5, 4.95], [x0 + 4, 15.7, 4.95]], BRICK);
      big.pipe([x0 + 4, 15.72, 14.7], [x0 + 4, 15.72, 4.8], 0.1, LEAD, 6); D.at(0, 17.7, -0.24).lathe([[0.001, 0], [0.3, 0], [0.3, 0.2], [0.13, 0.32], [0.24, 0.6], [0.03, 0.95]], 8, TRIM);
    }
    for (const [x, z] of [[s * 32.2, zw + 0.09], [s * 14.95, zw + 0.09]]) { fine.pipe([x, 0.4, z], [x, 9.2, z], 0.06, LEAD, 7); for (const y of [2, 4.4, 6.9]) close.block(x, y, z, 0.18, 0.07, 0.16, LEAD, ''); }
    // Lanterns beside the doors.
    for (const x of [2.6, 7.75]) {
      const o = detail.at(s * x, 4.1, x > 5 ? 0.16 : 0); o.tube([[0, -0.3, 0], [0, -0.2, 0.3], [0, 0.1, 0.42], [0, 0.3, 0.42]], 0.025, IRON, 5);
      o.at(0, 0.28, 0.42).lathe([[0.02, -0.52], [0.13, -0.46], [0.17, -0.08], [0.2, -0.05], [0.06, 0.08], [0.02, 0.18]], 6, LAMP, { flat: true });
      o.at(0, 0.28, 0.42).lathe([[0.2, -0.07], [0.21, -0.04], [0.06, 0.1], [0.02, 0.2]], 6, IRON); yard.lamp([X + s * x, 4.1, Z + 15.62], 0.9, 0xffc27a, 0, 0.8);
    }
  }
  shed(yard, l, big, fine, pile({ near: 800, mirror: true }).lit(0.42), face, look);
}

// Arches of riveted steel from wall to wall, glass between them, a raised ridge that lets the smoke of older days out.
function shed(yard, l, big, fine, mid, face, look) {
  const zc = -5; const H = 10; const Y = 6.4; const rise = 11.2; const at = (a, k = 0) => [zc + cos(a) * (H + k), Y + sin(a) * (rise + k)]; const L = 40; const STEEL = coat(0x35564b, 0.3, 0.45);
  // Outer walls: a long blind back with round arches, and low walls under the end screens.
  const back = face(40, -15, -40, -15, 0, 7.2);
  back.patch(0, 0.9, 80, 7.2, { ...look, w: 2.6, h: 4.2, rise: 1.2, lintel: 3, across: 4, up: 4, transom: 0.7, above: 4, room: 14, share: 1, seed: 13 }, 20, 1);
  big.course([[40, 5], [40, -15], [-40, -15], [-40, 5]], 0, [[0.1, 0], [0.1, 0.9], [0, 1]], STONE, { closed: false });
  for (let i = 0; i <= 20; i++) big.box(-40.1 + i * 3.96, 0.9, -15.16, -39.5 + i * 3.96, 7.1, -15, BRICK, 'ZyY');
  mid.flat([[-L, 0, -14.62], [L, 0, -14.62], [L, 7.82, -14.62], [-L, 7.82, -14.62]], cloth(0xa09480, 'PLASTER', 0.85), [0.5, 0.5, 0.8, 0.8]);
  // The same windows from the inside: pale with the light of the day.
  for (let i = 0; i < 20; i++) {
    const f = fine.at(L - 2 - i * 4, 0, -14.6); const A = arched(0, 2.6, 2.1, 5, 0, 6); f.plate(A, 0, 0, skin(0xb4c2c6, CLOTH.PLAIN, 0.15), { sides: false, shade: 0.9 }); f.strip(A, 0.24, 0, 0.09, TRIM, { closed: true, shade: 0.8 });
    for (const x of [-0.65, 0, 0.65]) f.box(x - 0.03, 2.1, 0, x + 0.03, x ? 6.1 : 6.3, 0.04, GREEN, 'yYz'); for (const y of [3.1, 4.1, 5.1]) f.box(-1.3, y - 0.03, 0, 1.3, y + 0.03, 0.035, GREEN, 'xXz');
  }
  big.course([[40, -15], [-40, -15]], 7.1, [[0, 0], [0.12, 0.12], [0.12, 0.3], [0.34, 0.5], [0.34, 0.7], [-0.4, 0.72]], TRIM, { closed: false });
  for (const s of [-1, 1]) {
    const w = s > 0 ? [[40, 5], [40, -15]] : [[-40, -15], [-40, 5]]; big.walls(w, 0, 2.2, BRICK, { closed: false });
    big.walls(w.map(([x, z]) => [x - s * 0.28, z]), 0, 2.4, BRICK, { closed: false, flip: true, low: 0.4, high: 0.6 });
    big.course(w, 2.2, [[0.02, 0], [0.14, 0.05], [0.14, 0.2], [-0.3, 0.24]], TRIM, { closed: false });
  }
  // Ribs, purlins and glass.
  const N = 22;
  for (let i = 0; i <= 12; i++) {
    const x = -L + 0.4 + (i * (2 * L - 0.8)) / 12; const rib = mid.at(x, 0, 0, -PI / 2); const P = Array.from({ length: N + 1 }, (_, k) => at((k / N) * PI)); // z runs to the right in this frame
    const Q = Array.from({ length: N + 1 }, (_, k) => at((k / N) * PI, -0.62));
    for (const o of [P, Q]) for (let k = 0; k < N; k++) rib.beam([...o[k], 0], [...o[k + 1], 0], 0.07, 0.32, STEEL, { cap: false, up: [0, 0, 1] }); const inn = fine.at(x, 0, 0, -PI / 2);
    for (let k = 0; k < N; k++) {
      inn.beam([Q[k][0], Q[k][1], 0], [P[k + 1][0], P[k + 1][1], 0], 0.06, 0.06, STEEL, { cap: false, up: [0, 0, 1] });
      inn.beam([P[k][0], P[k][1], 0], [Q[k][0], Q[k][1], 0], 0.06, 0.06, STEEL, { cap: false, up: [0, 0, 1] });
    }
    for (const s of [-1, 1]) mid.box(x - 0.2, 0.5, zc + s * (H - 0.3) - 0.25, x + 0.2, Y, zc + s * (H - 0.3) + 0.25, STEEL, 'yY');
  }
  for (let k = 2; k < N; k += 2) { const a = (k / N) * PI; const [z, y] = at(a, 0.02); mid.beam([-L, y, z], [L, y, z], 0.09, 0.12, STEEL, { cap: false, up: [0, sin(a), cos(a)] }); }
  // The glass has as many bends as the ribs under it and lies free of them; the bars between the panes lie on it, with an upper and a lower side.
  const roof = yard.pile(l.x, l.z, { cell: 400, kind: 'glass', key: 'shed' }).at(l.x, 0, l.z); const bend = (k) => (u, v) => { const [z, y] = at(PI - v * PI, k); return [-L + u * 2 * L, y, z]; };
  roof.sheet(1, N, bend(0.12), skin(0x8ea39f, CLOTH.PLAIN, 0.12, 0.24, 0.02));
  for (let i = 0; i < 80; i++) for (const [k, inside] of [[0.15, false], [0.13, true]]) fine.sheet(1, N, (u, v) => bend(k)((i + 0.48 + u * 0.04) / 80, v), STEEL, { inside });
  {
    const y = Y + rise; for (const s of [-1, 1]) { mid.box(-L + 3, y - 0.3, zc + s * 1.5 - 0.05, L - 3, y + 0.9, zc + s * 1.5 + 0.05, STEEL, 'yY'); }
    mid.flat([[-L + 2.8, y + 0.85, zc + 1.8], [L - 2.8, y + 0.85, zc + 1.8], [L - 2.8, y + 1.5, zc], [-L + 2.8, y + 1.5, zc]], cloth(0x6d7a77, 'ZINC', 0.5, 0.3));
    mid.flat([[L - 2.8, y + 0.85, zc - 1.8], [-L + 2.8, y + 0.85, zc - 1.8], [-L + 2.8, y + 1.5, zc], [L - 2.8, y + 1.5, zc]], cloth(0x6d7a77, 'ZINC', 0.5, 0.3));
    mid.flat([[-L + 3, y + 0.84, zc - 1.8], [L - 3, y + 0.84, zc - 1.8], [L - 3, y + 0.84, zc + 1.8], [-L + 3, y + 0.84, zc + 1.8]], STEEL, 0.6);
    for (const s of [-1, 1]) mid.at(s * (L - 3), 0, zc, (s * PI) / 2).plate([[-1.8, y - 0.2], [1.8, y - 0.2], [1.8, y + 0.83], [0, y + 1.48], [-1.8, y + 0.83]], -0.02, 0.02, STEEL, { back: true });
  }
  // End screens like a fan, with panes in the lower part, and the trains behind them.
  for (const s of [-1, 1]) {
    const e = mid.at(s * L, 0, zc, s * PI / 2); const O = [[-H, 2.3], [H, 2.3], ...arc(0, 0, 1, 0, PI, 26).map(([a, b]) => [a * H, Y + b * rise])];
    roof.at(s * L, 0, zc, s * PI / 2).plate(O, -0.03, -0.03, skin(0x9fb4b4, CLOTH.PLAIN, 0.06, 0.12, 0.02), { sides: false }); e.strip(O, 0.34, -0.2, 0.16, STEEL, { closed: true });
    e.box(-H, Y - 0.16, -0.12, H, Y + 0.16, 0.14, STEEL, ''); const hub = 3.1; e.strip(arc(0, Y, hub, 0, PI, 18), 0.16, -0.1, 0.12, STEEL);
    e.strip(arc(0, 0, 1, 0, PI, 24).map(([a, b]) => [a * 6.6, Y + b * 7.2]), 0.1, -0.08, 0.1, STEEL);
    for (let i = 1; i < 16; i++) {
      const a = (i / 16) * PI;
      e.beam([cos(a) * (i % 2 ? hub : 0.3), Y + sin(a) * (i % 2 ? hub : 0.3), 0], [cos(a) * H, Y + sin(a) * rise, 0], i % 2 ? 0.07 : 0.13, 0.1, STEEL, { cap: false, up: [0, 0, 1] });
    }
    for (let i = -7; i <= 7; i++) { const x = i * 1.32; e.beam([x, 2.3, 0], [x, Y, 0], i % 2 ? 0.06 : 0.13, 0.1, STEEL, { cap: false, up: [0, 0, 1] }); }
    for (const y of [3.7, 5.05]) e.beam([-H, y, 0], [H, y, 0], 0.08, 0.06, STEEL, { cap: false }); const uv = yard.prints.text('SPOOR 1-3', { w: 320, h: 80, paper: '#1c2f4c', ink: '#ffffff' });
    e.flat([[-1.6, 2.5, 0.12], [1.6, 2.5, 0.12], [1.6, 3.3, 0.12], [-1.6, 3.3, 0.12]], print(-0.9, 0.3), 1, uv);
  }
  // Three tracks: two along the platform in the middle, with a train on either side of it, and an empty one under the windows.
  const DECK = cloth(0x8c887e, 'CONCRETE', 0.85); mid.box(-L + 0.2, 0, -14.6, L - 0.2, 0.3, 4.9, cloth(0x4a4641, 'GRAVEL', 0.95), 'y'); const EDGE = cloth(0xd8d2c0, 'PLASTER', 0.7);
  for (const [a, b] of [[-7.4, -2.6], [0.6, 4.9]]) { mid.box(-L + 0.4, 0.3, a, L - 0.4, 1.15, b, DECK, 'y', 0.6); for (const z of [a + 0.35, b - 0.35]) if (z < 4) mid.box(-L + 0.4, 1.15, z - 0.1, L - 0.4, 1.165, z + 0.1, EDGE, 'xXyzZ'); }
  for (const z of [-12.4, -9, -1]) {
    for (const s of [-1, 1]) mid.box(-L + 0.3, 0.32, z + s * 0.75 - 0.035, L - 0.3, 0.46, z + s * 0.75 + 0.035, cloth(0x8a8d8e, 'PLAIN', 0.3, 0.8), 'yxX'); for (let x = -L + 0.6; x < L; x += 0.75) fine.box(x - 0.13, 0.3, z - 1.25, x + 0.13, 0.34, z + 1.25, cloth(0x6a665d, 'CONCRETE', 0.9), 'yxXzZ');
  }
  for (const [z, x0, col] of [[-9, -37, 0x1f6f78], [-1, -14, 0xb8502c]]) for (const i of [0, 1]) carriage(mid, fine, x0 + 13 + i * 26.4, z, col, i ? 1 : -1);
  for (let i = 0; i < 9; i++) {
    const x = -L + 5 + i * 8.8; yard.pool(l.x + x, l.z + zc, 9.5, 10.4, 5.5, 0xffdca8, 1.18); mid.pipe([x, 1.1, zc], [x, 4.6, zc], 0.07, STEEL, 7); mid.beam([x, 4.6, zc - 1.6], [x, 4.6, zc + 1.6], 0.08, 0.1, STEEL);
    for (const s of [-1, 1]) {
      mid.at(x, 4.25, zc + s * 1.5).lathe([[0.26, 0], [0.12, 0.2], [0.04, 0.3]], 8, STEEL); mid.at(x, 4.26, zc + s * 1.5).flat(circle(0, 0, 0.24, 8).map(([a, b]) => [a, 0, b]), LAMP);
      yard.lamp([l.x + x, 4.2, l.z + zc + s * 1.5], 1.3, 0xffdca8, 0, 0.8);
    }
  }
}

// A carriage 26 m long along x. end: at which end the driver's cab is, -1 or 1.
function carriage(f, fine, x, z, color, end) {
  const o = f.at(x, 1.0, z); const PAINT = coat(color, 0, 0.3); const LIGHT = coat(0xe6e2d6, 0, 0.35); const DARK = coat(0x1c1f22, 0.1, 0.5); const g = skin(0xffe2b4, OWN.PANE, 0.06, 0, -0.7);
  const X = 12.9; const W = 1.42; o.box(-X, 0, -W, X, 0.95, W, PAINT, 'Y'); o.box(-X, 0.95, -W + 0.02, X, 2.0, W - 0.02, DARK, 'yY'); o.box(-X, 2.0, -W, X, 2.4, W, LIGHT, 'yY');
  o.sheet(1, 6, (u, v) => { const a = v * PI; return [-X + u * 2 * X, 2.4 + sin(a) * 0.55, cos(a) * W]; }, LIGHT);
  for (const s of [-1, 1]) {
    const F = o.at(0, 0, s * W, s > 0 ? 0 : PI);
    for (let i = 0; i < 11; i++) {
      const u = -X + 1.6 + i * 2.35;
      if (i % 5 === 2) {
        F.box(u - 0.62, 0.08, 0, u + 0.62, 2.1, 0.012, LIGHT, 'z'); F.flat([[u - 0.4, 1, 0.017], [u - 0.06, 1, 0.017], [u - 0.06, 1.95, 0.017], [u - 0.4, 1.95, 0.017]], g);
        F.flat([[u + 0.06, 1, 0.017], [u + 0.4, 1, 0.017], [u + 0.4, 1.95, 0.017], [u + 0.06, 1.95, 0.017]], g);
      } else F.flat([[u - 0.95, 1.02, 0], [u + 0.95, 1.02, 0], [u + 0.95, 1.92, 0], [u - 0.95, 1.92, 0]], g);
    }
  }
  // What hangs under the floor, between two bogies.
  o.box(-X + 5.4, -0.5, -1.2, X - 5.4, 0, 1.2, DARK, 'yY');
  for (const s of [-1, 1]) {
    const b = fine.at(x + s * 9.2, 0.92, z); b.box(-1.7, -0.28, -1.05, 1.7, 0, 1.05, DARK, 'Y');
    for (const u of [-1.25, 1.25]) for (const e of [-1, 1]) b.pipe([u, 0, e * 0.7], [u, 0, e * 0.83], 0.46, cloth(0x6f7476, 'PLAIN', 0.4, 0.7), 16, 0.46, true);
  }
  const N = o.at(end * X, 0, 0, (end * PI) / 2); N.plate([[-1.45, 0.03], [1.45, 0.03], [1.45, 2.33], [1.02, 2.83], [-1.02, 2.83], [-1.45, 2.33]], -0.05, 0.12, coat(0xe8b62c, 0, 0.35));
  N.plate([[-1.15, 1.2], [1.15, 1.2], [1.05, 2.25], [-1.05, 2.25]], 0.12, 0.13, g, { sides: false });
  for (const s of [-1, 1]) N.at(s * 0.95, 0.6, 0.12).box(-0.16, -0.1, 0, 0.16, 0.1, 0.03, skin(0xfff2d0, CLOTH.PLAIN, 0.3, 0, -3), 'z');
}
