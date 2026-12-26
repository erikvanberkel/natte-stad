// The Oude Kerk, brick gothic of around 1400: a tower that leans, a nave with a transept and a choir, traceried windows with leaded glass.
import { arc, arched, circle, grown, mix, rect } from './craft.js';
import { OWN, cloth, print, uplight } from './stonework.js';
import { skin } from './mason.js';

const BRICK = cloth(0x774a3a, 'OLD'); const DARK = cloth(0x5f3b31, 'OLD'); const STONE = cloth(0x9d9585, 'STONE'); const PLAIN = cloth(0x9c9281, 'PLASTER', 0.85); const SLATE = cloth(0x4b535c, 'SLATE', 0.62);
const LEAD = cloth(0x767c7f, 'ZINC', 0.6, 0.25); const LEADS = cloth(0x5d6264, 'PLASTER', 0.6, 0.2); const GOLD = skin(0xe0a53c, OWN.COAT, 0.28, 0, 0); const GILT = { ...GOLD, cloth: 0, metal: 255, rough: 70 };
const GLASS = skin(0xe8c890, OWN.LEADED, 0.2, 0, -0.7); const OAK = cloth(0x4a3524, 'WOOD', 0.7); const IRON = cloth(0x1c1f22, 'PLAIN', 0.5, 0.5); const LOUVRE = cloth(0x5a5f60, 'WOOD', 0.75);
const { PI, cos, sin, hypot, min, abs } = Math;

// Stone ribs that divide a pointed window: halves in halves with a wheel above them.
function tracery(f, x, w, y0, y1, z, t = 0.14) {
  f.strip([[x, y0], [x, y1 + 0.02]], t, z - 0.16, z, PLAIN); const q = w / 2;
  for (const s of [-1, 1]) { f.strip(arched(x + (s * q) / 2, q, y1, y1, 1, 5).slice(2), t * 0.8, z - 0.16, z - 0.01, PLAIN); if (w > 2.4) tracery(f, x + (s * q) / 2, q, y0, y1, z - 0.03, t * 0.7); }
  const r = w * 0.2; const y = y1 + w * 0.51; f.strip(circle(x, y, r, 20), t * 0.7, z - 0.16, z, PLAIN, { closed: true }); const lobes = w > 2.4 ? 6 : 4;
  f.strip(Array.from({ length: lobes * 6 }, (_, i) => {
    const a = (i / (lobes * 6)) * PI * 2; const d = r * (0.62 + 0.2 * abs(cos((a * lobes) / 2))); return [x + cos(a + PI / 4) * d, y + sin(a + PI / 4) * d];
  }), t * 0.4, z - 0.14, z - 0.03, PLAIN, { closed: true });
}
// A window in a wall whose face is at z = 0 of f: splayed stone jambs, sloping sill, hood, glass and ribs. Gives the outline to be left open in the wall.
function lancet(f, fine, x, w, y0, y1, { sharp = 1, ribs = true, deep = 0.42, glass = GLASS, hood = true, n = 6 } = {}) {
  const I = arched(x, w, y0, y1, sharp, n); const O = arched(x, w + 0.44, y0 - 0.34, y1, sharp, n); const m = I.length;
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m; f.flat([[O[i][0], O[i][1], 0], [O[j][0], O[j][1], 0], [I[j][0], I[j][1], 0.12 - deep], [I[i][0], I[i][1], 0.12 - deep]], PLAIN, [1, 1, 0.6, 0.6]);
    f.flat([[I[i][0], I[i][1], 0.12 - deep], [I[j][0], I[j][1], 0.12 - deep], [I[j][0], I[j][1], -deep], [I[i][0], I[i][1], -deep]], PLAIN, [0.6, 0.6, 0.45, 0.45]);
  }
  if (glass) f.plate(I, -deep, -deep, glass, { sides: false }); if (ribs) tracery(fine, x, w, y0, y1, 0.14 - deep);
  if (hood) { const H = arched(x, w + 0.62, y1 - 0.25, y1, sharp, n); fine.strip(H.slice(1).concat([H[0]]), 0.14, 0, 0.1, PLAIN, { bevel: 0.05 }); }
  return O;
}
// Steps back twice on its way up, under sloping stones. d: how far it stands out at the foot, x: its middle on a wall at z = 0.
function buttress(f, x, w, D, H, foot = 0.74) {
  f.course([[x - w / 2, D[0]], [x + w / 2, D[0]], [x + w / 2, 0], [x - w / 2, 0]], 0, [[0.08, 0], [0.08, foot], [0, foot + 0.15]], STONE); let y = 0;
  D.forEach((d, i) => {
    const h = H[i]; const next = D[i + 1] ?? 0; const s = (d - next) * 1.7; f.box(x - w / 2, y, 0, x + w / 2, h, d, BRICK, 'zyY', i ? 1 : 0.8); const [a, b] = [x - w / 2 - 0.03, x + w / 2 + 0.03];
    const e = d + 0.05; f.flat([[a, h, e], [b, h, e], [b, h + s, next], [a, h + s, next]], PLAIN); f.flat([[a, h, e], [a, h + s, next], [a, h, next]], PLAIN);
    f.flat([[b, h, next], [b, h + s, next], [b, h, e]], PLAIN); f.box(a, h - 0.12, 0, b, h, e, PLAIN, 'zY'); y = h;
  });
}
// Long and short stones up a corner of a tower.
function quoins(f, x, z, y0, y1, k) {
  let i = 0;
  for (let y = y0; y < y1 - 0.3; y += 0.62, i++) { const a = i % 2 ? 0.52 : 0.3; const b = i % 2 ? 0.3 : 0.52; f.box(min(x, x - k * a), y, z - b, Math.max(x, x - k * a), y + 0.42, z, PLAIN, 'zyY'); }
}
const pinnacle = (f, x, y, z, w, h) => {
  f.block(x, y, z, w, h * 0.4, w, PLAIN, 'yY');
  f.course([[x - w / 2, z + w / 2], [x + w / 2, z + w / 2], [x + w / 2, z - w / 2], [x - w / 2, z - w / 2]], y + h * 0.4, [[0, -0.04], [0.06, 0], [0.06, 0.05], [0, 0.08]], PLAIN);
  const c = f.at(x, y + h * 0.44, z, PI / 4); c.lathe([[w * 0.7, 0.05 - h * 0.04], [0.03, h * 0.5]], 4, PLAIN, { flat: true });
  c.lathe([[0.03, h * 0.46], [0.09, h * 0.49], [0.09, h * 0.52], [0.02, h * 0.56]], 6, PLAIN);
};

function dial(p, w) {
  p.translate(w / 2, w / 2); p.fillStyle = '#10141c'; p.fillRect(-w / 2, -w / 2, w, w); p.strokeStyle = p.fillStyle = '#d9a441'; p.lineWidth = w * 0.012;
  for (const r of [0.47, 0.32]) { p.beginPath(); p.arc(0, 0, w * r, 0, 7); p.stroke(); }
  p.textAlign = 'center'; p.textBaseline = 'middle'; p.font = `600 ${Math.round(w * 0.125)}px Georgia, "Times New Roman", serif`;
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => {
    p.save(); p.rotate((i / 12) * PI * 2); p.save(); p.translate(0, -w * 0.395); p.scale(0.8, 1); p.fillText(t, 0, 0); p.restore(); p.restore();
  });
  for (let i = 0; i < 60; i++) { p.save(); p.rotate((i / 60) * PI * 2); p.fillRect(-w * 0.004, -w * 0.465, w * 0.008, w * (i % 5 ? 0.014 : 0.028)); p.restore(); }
  p.beginPath(); for (let i = 0; i < 32; i++) { const r = w * (i % 2 ? 0.12 : 0.27); p.lineTo(sin((i / 32) * PI * 2) * r, cos((i / 32) * PI * 2) * r); } p.closePath(); p.globalAlpha = 0.5; p.fill();
}

export function church(yard, l) {
  const home = (o) => yard.pile(l.x, l.z, { cell: 400, key: 'kerk', ...o }).at(l.x, 0, l.z, l.yaw); const low = uplight(0.45, 9);
  const big = home().lit(low); const fine = home({ near: 340 }).lit(low); const close = home({ near: 60 }).lit(low);
  // Plan of nave, transept, choir and apse, anticlockwise from the west: x across, z along. With its buttresses it fills 11 by 26 metres, all of which the game treats as solid.
  const W = 4.7; const T = 5.14; const half = [[1.95, 12.7], [W, 10.15], [W, 4.2], [T, 4.2], [T, -2.2], [W, -2.2], [W, -12.9]]; const plan = [...half, ...half.map(([x, z]) => [-x, z]).reverse()]; const TOP = 11;
  big.course(plan, 0, [[0.14, 0], [0.14, 0.75], [0.05, 0.9]], STONE); big.course(plan, 2.05, [[0, -0.02], [0.1, 0.04], [0.1, 0.12], [0, 0.26]], PLAIN);
  big.course(plan, TOP - 0.55, [[0, 0], [0.1, 0.1], [0.1, 0.22], [0.3, 0.42], [0.3, 0.62], [0, 0.62]], PLAIN);
  // One side of the building as seen from outside: x runs to the right, the wall lies at z = 0.
  const wall = (a, b, y0, y1, wins, skinOf = BRICK) => {
    const L = hypot(b[0] - a[0], b[1] - a[1]); const yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); const F = [big, fine].map((p) => p.at(a[0], 0, a[1], yaw));
    const holes = wins.map(([x, w, s, r, o]) => lancet(F[0], F[1], x, w, s, r, o)); F[0].plate(rect(0, y0, L, y1), 0, 0, skinOf, { holes, sides: false });
    return { f: F[0], d: F[1], c: close.at(a[0], 0, a[1], yaw), L };
  };
  for (const s of [-1, 1]) {
    const edge = (p, q) => (s > 0 ? [[p[0], p[1]], [q[0], q[1]]] : [[-q[0], q[1]], [-p[0], p[1]]]); const at = (len, x) => (s > 0 ? x : len - x);
    // Choir, nave, and the returns beside the transept.
    {
      const [a, b] = edge([W, 10.15], [W, 4.2]); const g = wall(a, b, 0.7, TOP, [1.62, 4.5].map((x) => [at(5.95, x), 1.7, 2.75, 7.2]));
      for (const x of [0.12, 3.06]) buttress(g.f, at(5.95, x), 0.7, [0.76, 0.5, 0.28], [4.4, 7.6, 9.6]);
    }
    {
      const [a, b] = edge([W, -2.2], [W, -12.9]); const g = wall(a, b, 0.7, TOP, [1.95, 5.4, 8.85].map((x) => [at(10.7, x), 1.9, 2.75, 7]));
      for (const x of [3.68, 7.12]) buttress(g.f, at(10.7, x), 0.75, [0.78, 0.52, 0.28], [4.4, 7.6, 9.6]);
    }
    for (const [p, q] of [[[W, 4.2], [T, 4.2]], [[T, -2.2], [W, -2.2]]]) wall(...edge(p, q), 0.7, TOP, []);
    // The gable of the transept.
    {
      const [a, b] = edge([T, 4.2], [T, -2.2]); const g = wall(a, b, 0.7, TOP, [[3.2, 3.3, 3.4, 7.4]]); const G = g.f; const top = 18.3; const O = grown(circle(3.2, 13.6, 0.62, 16), 0.16);
      G.plate([[0, TOP], [6.4, TOP], [6.4, TOP + 0.35], [3.2, top], [0, TOP + 0.35]], -0.35, 0, BRICK, { holes: [O], back: true });
      G.strip(circle(3.2, 13.6, 0.7, 16), 0.2, -0.3, 0.06, PLAIN, { closed: true }); G.plate(circle(3.2, 13.6, 0.62, 16), -0.25, -0.25, GLASS, { sides: false });
      g.d.strip(Array.from({ length: 24 }, (_, i) => {
        const t = (i / 24) * PI * 2; const r = 0.33 + 0.1 * cos(t * 3); return [3.2 + cos(t) * r, 13.6 + sin(t) * r];
      }), 0.07, -0.25, -0.12, PLAIN, { closed: true });
      for (const k of [-1, 1]) {
        const x = 3.2 + k * 3.2; G.strip(k < 0 ? [[x, TOP + 0.3], [3.2, top]] : [[3.2, top], [x, TOP + 0.3]], 0.26, -0.45, 0.12, PLAIN);
        G.block(x - k * 0.18, TOP - 0.1, -0.15, 0.62, 0.62, 0.62, PLAIN, ''); pinnacle(g.d, x - k * 0.18, TOP + 0.5, -0.15, 0.42, 2.6);
        buttress(G, x - k * 0.42, 0.7, [0.34, 0.2, 0.12], [4.4, 7.6, 9.6]);
        for (let i = 1; i < 6; i++) { const t = i / 6; g.d.at(mix(x, 3.2, t), mix(TOP + 0.45, top + 0.12, t), -0.16, 0, 0, k * 1.15 + PI / 4).block(0, -0.08, 0, 0.2, 0.2, 0.16, PLAIN, ''); }
      }
      g.d.strip([[3.2, top], [3.2, top + 1.05]], 0.13, -0.24, -0.1, PLAIN); g.d.strip([[2.86, top + 0.66], [3.54, top + 0.66]], 0.13, -0.24, -0.1, PLAIN);
      // A low door for the sexton, beside the big window.
      if (s > 0) {
        const D = arched(3.2, 1.25, 0.12, 1.75, 0.6, 5); g.f.plate(D, 0.02, 0.17, OAK, { sides: false }); g.f.strip(D.slice(1).concat([D[0]]), 0.3, 0, 0.3, PLAIN, { bevel: 0.07 });
        for (const y of [0.55, 1.45]) g.c.box(2.6, y, 0.17, 3.55, y + 0.05, 0.19, IRON, 'z'); g.c.ball(3.62, 1.05, 0.21, 0.045, IRON, 8); g.f.box(2.35, 0.1, 0, 4.05, 0.16, 0.45, STONE, 'zy');
      }
    }
    // The slanting sides of the apse.
    { const [a, b] = edge([1.95, 12.7], [W, 10.15]); wall(a, b, 0.7, TOP, [[hypot(b[0] - a[0], b[1] - a[1]) / 2, 1.7, 2.75, 7.2]]); }
    const B = big.at(s * 1.95, 0, 12.7, s * 0.3927); buttress(B, 0, 0.7, [0.1, 0.1, 0.06], [4.4, 7.6, 9.6]); const C = big.at(s * W, 0, 10.15, s * 1.1781); buttress(C, 0, 0.7, [0.72, 0.5, 0.28], [4.4, 7.6, 9.6]);
    // Slates, with the roof of the transept running into the big one.
    const E = 4.98; const Y = TOP + 0.12; const R = 19.4; const P = (x, y, z) => [s * x, y, z]; const slope = (...p) => big.flat(s > 0 ? p : p.reverse(), SLATE);
    slope(P(E, Y, 10.27), P(E, Y, -12.7), P(0, R, -12.7), P(0, R, 8.2)); slope(P(2.07, Y, 12.98), P(E, Y, 10.27), P(0, R, 8.2)); const under = (...p) => big.flat(s > 0 ? p : p.reverse(), PLAIN, 0.45);
    under(P(W, TOP, -12.7), P(E, Y, -12.7), P(E, Y, 10.27), P(W, TOP, 10.15)); under(P(W, TOP, 10.15), P(E, Y, 10.27), P(2.07, Y, 12.98), P(1.95, TOP, 12.7));
    const V = 17.7; const u = ((R - V) / (R - Y)) * E; slope(P(E - 0.2, Y, 4.4), P(T - 0.2, Y, 4.4), P(T - 0.2, V, 1), P(u, V, 1)); slope(P(T - 0.2, Y, -2.4), P(E - 0.2, Y, -2.4), P(u, V, 1), P(T - 0.2, V, 1));
    big.pipe(P(T - 0.3, V, 1), P(u - 0.1, V, 1), 0.11, LEADS, 7); for (const z of [4.4, -2.4]) fine.beam(P(E - 0.12, Y + 0.06, z), P(u, V + 0.03, 1), 0.34, 0.05, LEADS, { up: [s, 1, 0] });
    big.pipe(P(E, Y, 10.27), P(0, R, 8.2), 0.09, LEADS, 6); big.pipe(P(2.07, Y, 12.98), P(0, R, 8.2), 0.09, LEADS, 6);
    fine.pipe(P(E + 0.03, Y - 0.02, 10.27), P(E + 0.03, Y - 0.02, 4.3), 0.1, LEADS, 6); fine.pipe(P(E + 0.03, Y - 0.02, -2.3), P(E + 0.03, Y - 0.02, -12.7), 0.1, LEADS, 6);
    for (const [x, z] of [[W + 0.1, 3.9], [W + 0.1, -2.55], [W + 0.1, -12.5]]) {
      fine.pipe(P(x, 0.2, z), P(x, TOP - 0.3, z), 0.055, LEADS, 7); for (const y of [1.6, 4.4, 7.2]) close.block(s * x, y, z, 0.18, 0.07, 0.18, LEADS, '');
    }
    // Little dormers that let the loft breathe.
    for (const [z, y] of [[-10.6, 13.3], [-7.2, 13.3], [-3.9, 13.3], [-8.9, 16.1], [-5.5, 16.1], [6.7, 13.3], [6.7, 16.1]]) {
      const x = ((R - y) / (R - Y)) * E; const D = fine.at(s * (x - 0.02), y, z, (s * PI) / 2); const w = y > 14 ? 0.3 : 0.42;
      D.plate([[-w, 0], [w, 0], [w, 0.7], [0, 1.25], [-w, 0.7]], 0.02, 0.05, OAK, { sides: false });
      for (let i = 0; i < 4; i++) D.box(-w + 0.08, 0.1 + i * 0.15, 0.04, w - 0.08, 0.18 + i * 0.15, 0.09, LOUVRE, 'z');
      D.flat([[-w - 0.1, 0.62, 0.14], [0, 1.36, 0.14], [0, 1.36, -0.85], [-w - 0.1, 0.62, -0.42]], LEADS);
      D.flat([[w + 0.1, 0.62, 0.14], [w + 0.1, 0.62, -0.42], [0, 1.36, -0.85], [0, 1.36, 0.14]], LEADS); D.strip([[-w - 0.1, 0.58], [0, 1.32], [w + 0.1, 0.58]], 0.1, 0.05, 0.16, LEADS);
      D.flat([[-w, 0, 0.05], [-w, 0.7, 0.05], [-w, 0.7, -0.4], [-w, 0, 0]], SLATE); D.flat([[w, 0, 0], [w, 0.7, -0.4], [w, 0.7, 0.05], [w, 0, 0.05]], SLATE);
    }
  }
  wall([-1.95, 12.7], [1.95, 12.7], 0.7, TOP, [[1.95, 1.7, 2.75, 7.2]]); big.flat([[-2.07, TOP + 0.12, 12.98], [2.07, TOP + 0.12, 12.98], [0, 19.4, 8.2]], SLATE);
  big.flat([[1.95, TOP, 12.7], [2.07, TOP + 0.12, 12.98], [-2.07, TOP + 0.12, 12.98], [-1.95, TOP, 12.7]], PLAIN, 0.45);
  big.flat([[-W, TOP, -12.7], [-W - 0.2, TOP + 0.1, -12.7], [0, 19.4, -12.7], [W + 0.2, TOP + 0.1, -12.7], [W, TOP, -12.7]].reverse(), BRICK);
  big.pipe([0, 19.42, -12.7], [0, 19.42, 8.2], 0.12, LEADS, 7); fine.ball(0, 19.42, 8.2, 0.15, LEADS, 8);
  big.plate(rect(-W, 0, W, TOP), -12.9, -12.9, BRICK, { front: false, back: true, sides: false });
  // The bell cote on the crossing.
  {
    const f = big.at(0, 18.7, 1, PI / 8); f.lathe([[1, -1.15], [0.8, 1.1], [0.98, 1.15], [0.98, 1.3], [0.001, 1.36]], 8, LEAD, { flat: true });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2; fine.at(0, 18.7, 1, PI / 8).beam([sin(a) * 0.7, 1.3, cos(a) * 0.7], [sin(a) * 0.7, 2.9, cos(a) * 0.7], 0.12, 0.12, LEADS, { cap: false });
    }
    fine.at(0, 18.7, 1).lathe([[0.3, 1.6], [0.26, 1.75], [0.17, 2.2], [0.05, 2.35]], 10, GILT); fine.pipe([0, 21, 1], [0, 21.55, 1], 0.035, IRON, 6);
    f.lathe([[0.001, 2.8], [0.62, 2.8], [1.02, 2.88], [1.02, 3], [0.62, 3.3], [0.3, 4.6], [0.05, 8]], 8, LEAD, { flat: true }); f.pipe([0, 8, 0], [0, 9.2, 0], 0.03, IRON, 5);
    fine.ball(0, 26.8, 1, 0.13, GILT, 8);
  }
  tower(yard, big.at(0, 0, -16.5, 0, 0, -0.016), fine.at(0, 0, -16.5, 0, 0, -0.016), close.at(0, 0, -16.5, 0, 0, -0.016)); graves(yard, big, fine, close);
}

function tower(yard, big, fine, close) {
  // The tower is lit from the street, and once more from its balustrade.
  const [foot, crown] = [uplight(0.5, 14, 0.1), uplight(0.55, 9, 0, 29.6)]; big.wash = fine.wash = (y) => foot(y) + (y > 29.5 ? crown(y) : 0); const H = 3.2;
  const face = yard.prints.cell('kerk', 256, 256, dial); const plan = [[-H, H], [H, H], [H, -H], [-H, -H]];
  for (const [y, k] of [[9.5, 0.12], [18, 0.1]]) big.course(plan, y, [[0, -0.1], [k, 0], [k, 0.14], [0, 0.42]], PLAIN);
  big.course([[-1.98, -H], [-H, -H], [-H, H], [H, H], [H, -H], [1.98, -H]], 0, [[0.16, 0], [0.16, 0.95], [0.04, 1.15]], STONE, { closed: false });
  big.course(plan, 28.6, [[0, 0], [0.12, 0.12], [0.12, 0.3], [0.36, 0.55], [0.36, 0.95], [-0.5, 1]], PLAIN); big.course(plan, 25.15, [[0, 0], [0.09, 0.05], [0.09, 0.14], [0, 0.22]], PLAIN);
  for (let i = 0; i < 4; i++) {
    const f = big.at(0, 0, 0, (i * PI) / 2).at(0, 0, H); const d = fine.at(0, 0, 0, (i * PI) / 2).at(0, 0, H); const c = close.at(0, 0, 0, (i * PI) / 2).at(0, 0, H); const door = i === 2;
    // Foot: blank, or with the west door between the buttresses.
    if (door) {
      const W = [1.95, 1.6, 1.27]; const Z = [0, -0.28, -0.56, -0.84]; const O = W.map((w) => arched(0, w * 2, 0.1, 3.1, 0.9, 7)); f.plate(rect(-H, 0, H, 9.5), 0, 0, BRICK, { holes: [O[0]], sides: false });
      W.forEach((w, k) => {
        const q = O[k]; const n = O[k + 1]; const [z0, z1] = [Z[k], Z[k + 1]];
        for (let j = 1; j < q.length; j++) {
          const i = (j + 1) % q.length; const [a, b] = [q[j], q[i]]; f.flat([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], PLAIN, 1 - k * 0.2);
          if (n) f.flat([[a[0], a[1], z1], [b[0], b[1], z1], [n[i][0], n[i][1], z1], [n[j][0], n[j][1], z1]], PLAIN, 0.85 - k * 0.2);
        }
        // Slim shafts stand in the corners of the jambs and run on round the arch.
        const P = q.slice(1).concat([q[0]]); d.tube(P.map((p) => [p[0] * (1 - 0.055 / w), p[1] - (p[1] > 3.2 ? 0.05 : 0), Z[k] - 0.07]), 0.065, PLAIN, 7);
        for (const s of [-1, 1]) { d.block(s * (w - 0.055), 2.98, Z[k] - 0.07, 0.2, 0.2, 0.2, PLAIN, ''); d.block(s * (w - 0.055), 0.1, Z[k] - 0.07, 0.2, 0.26, 0.2, PLAIN, 'y'); }
      });
      const In = O[2]; f.plate(In, Z[3], Z[3], OAK, { sides: false, shade: 0.8 }); f.box(-1.92, 0, Z[3], 1.92, 0.24, 0.3, cloth(0x857e70, 'PLASTER', 0.8), 'zY');
      d.strip([[-1.27, 3.12], [1.27, 3.12]], 0.2, Z[3], Z[3] + 0.14, PLAIN); d.strip([[0, 0.1], [0, 3.1]], 0.1, Z[3], Z[3] + 0.08, OAK);
      tracery(d, 0, 2.2, 3.2, 3.25, Z[3] + 0.12, 0.1); f.plate(arched(0, 2.3, 3.2, 3.25, 0.9, 6), Z[3] + 0.03, Z[3] + 0.03, GLASS, { sides: false });
      for (const s of [-1, 1]) {
        for (const y of [0.55, 1.5, 2.5]) {
          c.strip([[s * 1.2, y], [s * 0.35, y]].sort((a, b) => a[0] - b[0]), 0.07, Z[3], Z[3] + 0.03, IRON);
          for (const k of [-1, 1]) c.tube(arc(s * 0.35, y + k * 0.1, 0.1, k > 0 ? -PI / 2 : PI / 2, k > 0 ? PI * 0.7 : -PI * 0.7, 7).map((p) => [p[0], p[1], Z[3] + 0.02]), 0.014, IRON, 4);
        }
        c.tube(circle(s * 0.22, 1.25, 0.09, 12).map((p) => [p[0], p[1], Z[3] + 0.06]), 0.014, IRON, 4, true);
        for (let r = 0; r < 5; r++) for (let q = 0; q < 6; q++) c.at(s * (0.18 + r * 0.24), 0.3 + q * 0.5, Z[3], 0, PI / 2).lathe([[0.024, 0], [0.001, 0.016]], 5, IRON);
      }
      // A bishop in stone stands over the door.
      d.box(-0.55, 6.15, 0, 0.55, 6.35, 0.5, PLAIN, 'z'); d.at(0, 6.35, 0.24).lathe([[0.27, 0], [0.24, 0.5], [0.19, 0.95], [0.24, 1.2], [0.12, 1.36], [0.075, 1.4]], 9, PLAIN);
      d.ball(0, 7.86, 0.25, 0.13, PLAIN, 8, 1.15); d.at(0, 7.93, 0.25).lathe([[0.12, 0], [0.13, 0.12], [0.02, 0.42]], 6, PLAIN); d.beam([0.2, 7.35, 0.3], [0.3, 7.3, 0.46], 0.1, 0.1, PLAIN);
      d.beam([0.31, 6.4, 0.46], [0.31, 8.2, 0.46], 0.035, 0.035, PLAIN);
      { const N = arched(0, 1, 6.35, 8.15, 1, 5); d.strip(N.slice(1).concat([N[0]]), 0.12, 0, 0.12, PLAIN, { bevel: 0.05 }); f.plate(N, 0.02, 0.02, DARK, { sides: false, shade: 0.7 }); }
    } else f.plate(rect(-H, 0, H, 9.5), 0, 0, BRICK, { sides: false });
    // Second stage: tall blind arches. Third: the belfry with sloping boards, and the dial.
    const blind = [-1.05, 1.05].map((x) => arched(x, 1.35, 10.9, 15.6, 1, 6)); f.plate(rect(-H, 9.5, H, 18), 0, 0, BRICK, { holes: blind, sides: false });
    for (const B of blind) {
      for (let j = 0; j < B.length; j++) {
        const a = B[j]; const b = B[(j + 1) % B.length]; f.flat([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -0.28], [a[0], a[1], -0.28]], DARK, [1, 1, 0.6, 0.6]);
      }
      f.plate(B, -0.28, -0.28, DARK, { sides: false, shade: 0.75 });
    }
    for (const x of [-1.05, 1.05]) {
      d.strip([[x, 10.9], [x, 16.1]], 0.12, -0.28, -0.14, PLAIN); d.box(x - 0.8, 10.72, -0.02, x + 0.8, 10.9, 0.1, PLAIN, 'z');
      if (i !== 0) { f.box(x - 0.14, 12.6, -0.27, x + 0.14, 14.1, -0.25, cloth(0x0c0d0f, 'PLAIN', 0.9), 'z'); }
    }
    const bell = [-0.98, 0.98].map((x) => lancet(f, d, x, 1.05, 19.3, 23.6, { ribs: false, deep: 0.5, glass: cloth(0x17181a, 'PLAIN', 0.95) }));
    f.plate(rect(-H, 18, H, 28.6), 0, 0, BRICK, { holes: bell, sides: false });
    // The sound of the bells comes out between sloping boards, which fit between the splayed jambs and get shorter in the point of the arch.
    for (const x of [-0.98, 0.98]) for (let k = 0; k < 10; k++) {
      const y = 19.4 + k * 0.49; const w = (h) => Math.sqrt(1.05 ** 2 - Math.max(0, h - 23.6) ** 2) - 0.525; d.flat([[x - w(y) - 0.15, y, -0.12], [x + w(y) + 0.15, y, -0.12], [x + w(y + 0.38), y + 0.38, -0.46], [x - w(y + 0.38), y + 0.38, -0.46]], LOUVRE, 0.8);
    }
    f.strip(circle(0, 27.05, 1.42, 32), 0.26, 0, 0.16, PLAIN, { closed: true, bevel: 0.06 });
    f.flat(circle(0, 27.05, 1.32, 28).map((p) => [p[0], p[1], 0.05]), print(-0.35, 0.8), 1, circle(0.5, 0.5, 0.5, 28).map(([u, v]) => [mix(face[0][0], face[1][0], u), mix(face[0][1], face[2][1], v)])); yard.hands(f.at(0, 27.05, 0.09), 1.1, GILT);
    // Balustrade.
    for (let k = -5; k <= 5; k++) d.box(k * 0.56 - 0.07, 29.6, 0.08, k * 0.56 + 0.07, 30.45, 0.22, PLAIN, 'yY'); d.box(-H, 30.45, 0.03, H, 30.63, 0.27, PLAIN, 'xX');
    for (let k = -5; k < 5; k++) d.strip(arc(k * 0.56 + 0.28, 30.2, 0.21, PI, 0, 5).reverse(), 0.07, 0.1, 0.2, PLAIN); pinnacle(d, H + 0.02, 29.5, 0.02, 0.62, 4.4);
    // Buttresses beside every corner, growing slimmer with every stage.
    for (const s of [-1, 1]) {
      const x = s * (H - 0.5); buttress(f, x, 0.98, [0.6, 0.42, 0.26, 0.14], [6.2, 12.4, 19.6, 25.6], 0.95);
      for (const [y0, y1, z] of [[1.3, 6, 0.6], [6.7, 12.2, 0.42], [12.9, 19.4, 0.26]]) quoins(d, s * H + s * 0.012, z + 0.012, y0, y1, s);
    }
    for (const y of door ? [10.35, 17.3] : [4.1, 7.4, 10.35, 17.3]) f.box(-H + 1, y, 0, H - 1, y + 0.16, 0.012, PLAIN, 'zxXyY');
  }
  // Lantern and spire.
  big.flat([[-H, 29.6, H], [H, 29.6, H], [H, 29.6, -H], [-H, 29.6, -H]], LEADS); const f = big.at(0, 0, 0, PI / 8); const A = 2.05; const r8 = A / cos(PI / 8);
  for (let i = 0; i < 8; i++) {
    const g = big.at(0, 0, 0, (i * PI) / 4).at(0, 0, A); const d = fine.at(0, 0, 0, (i * PI) / 4).at(0, 0, A); const w = A * Math.tan(PI / 8);
    const O = lancet(g, d, 0, 0.86, 31.4, 34.6, { ribs: false, deep: 0.4, glass: cloth(0x141618, 'PLAIN', 0.95) }); g.plate(rect(-w, 29.6, w, 36.6), 0, 0, PLAIN, { holes: [O], sides: false });
    d.strip([[0, 31.4], [0, 35.2]], 0.1, -0.36, -0.2, PLAIN);
    for (let k = 0; k < 7; k++) d.flat([[-0.43, 31.5 + k * 0.5, -0.1], [0.43, 31.5 + k * 0.5, -0.1], [0.43, 31.82 + k * 0.5, -0.34], [-0.43, 31.82 + k * 0.5, -0.34]], LOUVRE, 0.8);
    fine.at(0, 0, 0, ((i + 0.5) * PI) / 4).box(-0.16, 29.6, r8 - 0.12, 0.16, 36.2, r8 + 0.16, PLAIN, 'yzY');
  }
  f.lathe([[r8, 36.3], [r8 + 0.14, 36.5], [r8 + 0.38, 36.75], [r8 + 0.38, 37.05], [r8 + 0.1, 37.15], [r8 - 0.35, 38.4], [1.35, 41], [0.92, 45.5], [0.5, 51], [0.12, 57.6]], 8, LEAD, { flat: true });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2; const P = [[r8 + 0.1, 37.15], [r8 - 0.35, 38.4], [1.35, 41], [0.92, 45.5], [0.5, 51], [0.12, 57.6]]; const o = fine.at(0, 0, 0, PI / 8);
    for (let k = 0; k < P.length - 1; k++) o.pipe([sin(a) * P[k][0], P[k][1], cos(a) * P[k][0]], [sin(a) * P[k + 1][0], P[k + 1][1], cos(a) * P[k + 1][0]], 0.05, LEADS, 5);
  }
  for (let i = 0; i < 4; i++) {
    const d = fine.at(0, 0, 0, (i * PI) / 2 + PI / 4).at(0, 41.6, 1.06); d.plate([[-0.24, 0], [0.24, 0], [0.24, 0.5], [0, 1], [-0.24, 0.5]], -0.3, 0.12, LEADS);
    d.plate([[-0.14, 0.08], [0.14, 0.08], [0.14, 0.45], [0, 0.72], [-0.14, 0.45]], 0.12, 0.13, cloth(0x111214, 'PLAIN'), { sides: false });
  }
  big.pipe([0, 57.4, 0], [0, 60.4, 0], 0.045, IRON, 6); big.ball(0, 58.1, 0, 0.26, GILT, 12); fine.beam([-0.55, 59.05, 0], [0.55, 59.05, 0], 0.05, 0.05, GILT);
  fine.beam([0, 59.05, -0.55], [0, 59.05, 0.55], 0.05, 0.05, GILT);
  big.at(0, 60.3, 0, 0.7).plate([[-0.5, 0.1], [-0.2, 0], [0.12, 0], [0.4, 0.22], [0.5, 0.52], [0.68, 0.56], [0.52, 0.66], [0.5, 0.8], [0.4, 0.74], [0.26, 0.42], [-0.05, 0.36], [-0.34, 0.62], [-0.62, 0.72], [-0.78, 0.5], [-0.6, 0.42], [-0.74, 0.28]], -0.025, 0.025, GILT, { back: true });
}

// The strip between the buttresses and the corners of the apse are walled off: gravel, old stones, a yew.
function graves(yard, big, fine, close) {
  const GRAVEL = cloth(0x8b8374, 'GRAVEL', 0.95); const OLDSTONE = cloth(0x8f8d84, 'STONE', 0.9); const T = 5.44; big.wash = fine.wash = close.wash = 0;
  for (const [z0, z1] of [[4.2, 12.98], [-12.9, -2.2]]) big.flat([[-T, 0.2, z1], [T, 0.2, z1], [T, 0.2, z0], [-T, 0.2, z0]], GRAVEL);
  const kerb = (a, b) => { big.beam([a[0], 0.2, a[1]], [b[0], 0.2, b[1]], 0.18, 0.36, STONE); };
  for (const s of [-1, 1]) {
    kerb([s * T, -2.3], [s * T, -12.8]); kerb([s * T, 4.3], [s * T, 12.95]); kerb([s * T, 12.95], [s * 2, 12.95]);
    for (const [a, b] of [[[s * T, 8.6], [s * T, 12.95]], [[s * T, 12.95], [s * 2, 12.95]]]) {
      const L = hypot(b[0] - a[0], b[1] - a[1]); const n = Math.round(L / 0.16);
      for (let i = 0; i <= n; i++) {
        const p = [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]; close.beam([p[0], 0.38, p[1]], [p[0], 1.32, p[1]], 0.022, 0.022, IRON, { cap: false });
        close.at(p[0], 1.32, p[1]).lathe([[0.022, 0], [0.03, 0.03], [0.004, 0.13]], 4, IRON);
      }
      for (const y of [0.52, 1.24]) fine.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.03, 0.045, IRON);
    }
    for (const [x, z, yaw, h, lean, r] of [[3.4, 12.3, 0.5, 1.05, 0.06, 0.3], [4.55, 11.95, 0.9, 0.85, -0.09, 0], [4.9, 11.2, 1.2, 1.2, 0.05, 0.36]]) {
      const g = fine.at(s * x, 0.18, z, s * yaw, lean, lean * s); const w = 0.62;
      const P = r ? arched(0, w, 0, h - r, 0, 6) : [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.8], [w * 0.28, h * 0.9], [0, h], [-w * 0.28, h * 0.9], [-w / 2, h * 0.8]];
      g.plate(P, -0.06, 0.06, OLDSTONE, { back: true }); close.at(s * x, 0.18, z, s * yaw, lean, lean * s).plate(grown(P, -0.07), 0.06, 0.065, cloth(0x77766e, 'STONE', 0.9), { sides: false });
    }
    // Worn floor slabs from inside lean against the wall of the nave.
    for (const [z, h, a] of [[-4, 1.7, 0.14], [-11, 1.5, 0.16], [6.1, 1.6, 0.13]]) fine.at(s * 5.12, 0.2, z, (s * PI) / 2, -a).box(-0.45, 0, -0.09, 0.45, h, 0.02, OLDSTONE, 'y');
  }
}
