// Shipping containers: from nearby with folded steel, locks and castings, from farther off as boxes with the same paint.
import * as THREE from 'three';
import { Craft } from './craft.js';
import { OWN, cloth, coat } from './stonework.js';
import { CLOTH } from './fabrics.js';
import { skin } from './mason.js';
import { makeRng } from '../core/util.js';
import { CURB } from '../world/layout.js';

const { PI, sin, cos, abs, round, hypot, min, max } = Math; const L = 12.1; const W = 2.44; const H = 2.59;
// The shipping lines, one for every colour the city uses: name, code, mark, and where the name stands on the side (left, bottom, right, top in metres).
const LINES = {
  0x2d6a8a: ['NATLIJN', 'NATU', 0.92, [1.1, 0.62, 10.6, 1.98], (p) => {
    for (const y of [48, 80, 112]) {
      p.beginPath(); p.moveTo(14, y); p.bezierCurveTo(45, y - 34, 75, y + 34, 128, y - 6); p.lineTo(128, y + 10); p.bezierCurveTo(75, y + 48, 45, y - 18, 14, y + 15); p.fill();
    }
  }],
  0xb5442e: ['DRUPPEL LINE', 'DRLU', 0.92, [2.4, 0.85, 9.8, 1.92], (p) => {
    p.beginPath(); p.moveTo(74, 14); p.bezierCurveTo(80, 50, 118, 72, 118, 104); p.arc(74, 104, 44, 0, PI); p.bezierCurveTo(30, 72, 68, 50, 74, 14); p.fill();
  }],
  0xd08a2c: ['POLDER & ZN', 'PLDU', 0.03, [2.6, 0.95, 9.6, 1.9], (p) => {
    p.fillRect(60, 70, 26, 80); for (let i = 0; i < 4; i++) { p.save(); p.translate(73, 64); p.rotate(i * (PI / 2) + 0.5); p.fillRect(-3, 0, 6, 60); p.fillRect(3, 14, 15, 44); p.restore(); }
  }],
  0x4c7a4a: ['GROENE KADE', 'GRKU', 0.92, [2.2, 0.8, 10, 1.88], (p) => { p.beginPath(); p.ellipse(74, 80, 62, 30, -0.7, 0, 2 * PI); p.fill(); }],
  0x8b8f93: ['HAVENBREIN', 'HVBU', 0.03, [2.4, 0.86, 9.8, 1.86], (p) => {
    p.lineWidth = 10; p.strokeStyle = '#fff'; p.beginPath(); p.moveTo(14, 80); p.quadraticCurveTo(74, 18, 134, 80); p.quadraticCurveTo(74, 142, 14, 80); p.stroke(); p.beginPath();
    p.arc(74, 80, 21, 0, 2 * PI); p.fill();
  }],
  0x7a3550: ['KRAKEN', 'KRKU', 0.92, [1.2, 0.6, 8.6, 2], (p) => {
    p.beginPath(); p.arc(74, 58, 34, PI, 0); p.lineTo(108, 92); p.lineTo(40, 92); p.fill(); p.lineWidth = 11; p.lineCap = 'round'; p.strokeStyle = '#fff';
    for (const s of [-1, 1]) for (const q of [0.35, 0.8, 1.25]) { p.beginPath(); p.moveTo(74 + s * 26 * q, 92); p.quadraticCurveTo(74 + s * 30 * q, 134, 74 + s * (38 * q + 14), 118); p.stroke(); }
    p.fillStyle = '#000'; for (const s of [-1, 1]) { p.beginPath(); p.arc(74 + s * 13, 62, 6, 0, 2 * PI); p.fill(); }
  }],
  0xe0d6bd: ['ZILTE ZAAK', 'ZZKU', 0.03, [2.6, 0.9, 9.6, 1.9], (p) => {
    p.lineWidth = 10; p.strokeStyle = '#fff'; p.lineCap = 'round'; p.beginPath(); p.arc(74, 30, 13, 0, 2 * PI); p.moveTo(74, 44); p.lineTo(74, 136); p.moveTo(44, 62); p.lineTo(104, 62);
    p.moveTo(22, 96); p.quadraticCurveTo(30, 138, 74, 138); p.quadraticCurveTo(118, 138, 126, 96); p.stroke();
  }],
};
const FONT = (q) => `800 ${q}px "Bahnschrift", "Arial Narrow", "Helvetica Neue", Arial, sans-serif`;
function cells(prints) {
  const out = {}; const corners = (uv) => [uv[0][0], uv[0][1], uv[2][0], uv[2][1]]; for (const [color, [name, code, ink, spot, mark]] of Object.entries(LINES)) {
    const w = round(160 * (spot[2] - spot[0]) / (spot[3] - spot[1]));
    const cell = prints.cell(`line ${name}`, w, 160, (p) => {
      p.fillStyle = '#000'; p.fillRect(0, 0, w, 160); p.fillStyle = '#fff'; p.save(); mark(p); p.restore(); p.fillStyle = '#fff'; p.font = FONT(138); p.textBaseline = 'middle';
      const m = p.measureText(name).width; p.translate(168, 86); p.scale((w - 176) / m, 1); p.fillText(name, 0, 0);
    });
    const digits = prints.cell(`code ${code}`, 336, 32, (p) => {
      p.fillStyle = '#000'; p.fillRect(0, 0, 336, 32); p.fillStyle = '#fff'; p.font = FONT(30); p.textAlign = 'center'; p.textBaseline = 'middle';
      [...`0123456789${code}`].forEach((c, i) => p.fillText(c, i * 24 + 12, 18));
    });
    out[color] = { ink, spot, name: corners(cell), code: corners(digits) };
  }
  return out;
}

// Between the rows of the terminal: their numbers and roads in paint, and at night the light of a frame clamped on top of the highest box near the middle.
const SEGMENTS = [[0.3, 2.1, 1, 2.4], [1, 1.35, 1.3, 2.1], [1, 0.3, 1.3, 1.05], [0.3, 0, 1, 0.3], [0, 0.3, 0.3, 1.05], [0, 1.35, 0.3, 2.1], [0.3, 1.05, 1, 1.35]]; // of a figure painted with stencils
const DIGITS = ['012345', '12', '01643', '01632', '5612', '05623', '056432', '012', '0123456', '012356'];
export function terminal(yard, boxes) {
  const FRAME = coat(0xd9a51e, 0.35, 0.5); const PANEL = skin(0xfff0d8, CLOTH.PLAIN, 0.4, 0, -3); const WHITE = cloth(0xb4b1a4, 'PLASTER', 0.8); const rows = [];
  for (const c of boxes) { const row = rows.find((r) => r.some((o) => hypot(o.x - c.x, o.z - c.z) < 3 && abs(sin(o.yaw - c.yaw)) < 0.05)); if (row) row.push(c); else rows.push([c]); }
  // x runs across the containers, z along them.
  const across = (c) => c.x * cos(c.yaw) - c.z * sin(c.yaw); const along = (c) => c.x * sin(c.yaw) + c.z * cos(c.yaw); const columns = (row) => row.map(across).sort((a, b) => a - b).filter((x, i, all) => !i || x - all[i - 1] > 1);
  const long = rows.filter((row) => columns(row).length > 4); const roads = new Set(); let no = 0;
  for (const row of long) {
    const { x: x0, z: z0, yaw } = row[0]; const X = columns(row); const mid = (X[0] + X.at(-1)) / 2; const Z = along(row[0]); no++;
    const ground = yard.pile(x0, z0, { near: 450, cell: 400, kind: 'floor', key: 'paint' }).at(0, CURB + 0.012, 0, yaw); const bar = (f, x0, z0, x1, z1) => f.flat([[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], WHITE);
    // The roads between the rows are driven on the right.
    for (const z of [Z - 18, Z + 18]) {
      const id = `${round(mid)},${round(z)}`; if (roads.has(id) || !long.some((r) => along(r[0]) < z) || !long.some((r) => along(r[0]) > z)) continue; roads.add(id);
      for (let i = -2; i <= 2; i++) bar(ground, mid + i * 5.6 - 1.4, z - 0.07, mid + i * 5.6 + 1.4, z + 0.07);
      for (const s of [-1, 1]) {
        const q = z + s * 1.9; bar(ground, mid - 14, z + s * 3.8 - 0.07, mid + 14, z + s * 3.8 + 0.07); bar(ground, mid - 1.5, q - 0.1, mid + 1.5, q + 0.1); ground.flat([[mid + s * 1.5, 0, q + s * 0.42], [mid + s * 2.9, 0, q], [mid + s * 1.5, 0, q - s * 0.42]], WHITE);
      }
    }
    const top = row.reduce((a, b) => (b.y > a.y + 0.1 || (b.y > a.y - 0.1 && abs(across(b) - mid) < abs(across(a) - mid)) ? b : a)); const f = yard.pile(top.x, top.z, { near: 420, cell: 400, key: 'yard light' }).at(top.x, top.y + H, top.z, yaw);
    for (const e of [-1, 1]) {
      const g = ground.at(mid, 0, Z + e * (L / 2 + 1.9), e > 0 ? 0 : PI, 0, 0, 1.4); [Math.trunc(no / 10), no % 10].forEach((n, i) => { for (const k of DIGITS[n]) { const [a, b, c, d] = SEGMENTS[k]; bar(g, a + i * 1.8 - 1.55, 2.4 - d, c + i * 1.8 - 1.55, 2.4 - b); } });
      f.box(-1.2, 0, e * 0.55 - 0.08, 1.2, 0.14, e * 0.55 + 0.08, FRAME, ''); f.beam([-1.1, 0.12, e * 0.5], [0, 2.3, 0], 0.07, 0.07, FRAME); f.beam([1.1, 0.12, e * 0.5], [0, 2.3, 0], 0.07, 0.07, FRAME); f.beam([-1.2, 4.4, e * 0.12], [1.2, 4.4, e * 0.12], 0.08, 0.08, FRAME);
      for (const x of [-0.7, 0.7]) {
        const q = f.at(x, 4.3, e * 0.3, e > 0 ? 0 : PI, 0.6); q.box(-0.44, -0.3, -0.12, 0.44, 0.3, 0, BLACK, 'Z'); q.flat([[-0.4, -0.26, 0], [0.4, -0.26, 0], [0.4, 0.26, 0], [-0.4, 0.26, 0]], PANEL); yard.lamp(q.world(0, 0, 0.1), 2.6, 0xffe9c8, 0, 1.5);
      }
      const p = f.world(0, 0, e * (L / 2 + 9)); yard.pool(p[0], p[2], 44, 44, 7, 0xffe2b8);
    }
    f.pipe([0, 0.1, 0], [0, 4.5, 0], 0.075, STEEL, 8, 0.06); f.box(0.45, 0.14, -0.3, 1.05, 0.95, 0.3, coat(0x4e585c, 0.3, 0.5), 'y');
  }
}

// One container standing at the origin, 12.1 m along z with its doors at +z. The place on a wall says which wall it is: 0 and 20 the sides, 40 the doors, 60 the front, 80 the roof.
const PAINT = coat(0xffffff, 0.4, 0.5); const FOLD = { ...PAINT, cloth: OWN.FLUTED }; const STEEL = cloth(0x8e9496, 'PLAIN', 0.45, 0.6); const BLACK = cloth(0x101213, 'PLAIN', 0.9);
function near() {
  const c = new Craft().lit(0.45); const w = W / 2; const l = L / 2; const T = 0.16;
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    c.box(s * w - (s > 0 ? T : 0), 0.1, e * l - (e > 0 ? T : 0), s * w + (s > 0 ? 0 : T), H - 0.1, e * l + (e > 0 ? 0 : T), PAINT, 'yY', 0.8);
    for (const y of [0, H - 0.118]) {
      const [x0, z0] = [s * (w + 0.004), e * (l + 0.004)]; const [x1, z1] = [s * (w - 0.162), e * (l - 0.178)];
      c.box(Math.min(x0, x1), y, Math.min(z0, z1), max(x0, x1), y + 0.118, max(z0, z1), { ...PAINT, metal: 200 }, y ? '' : 'Y'); const f = c.at(s * (w + 0.005), y, e * (l - 0.09), (s * PI) / 2);
      f.flat([[-0.045, 0.03, 0.002], [0.045, 0.03, 0.002], [0.045, 0.088, 0.002], [-0.045, 0.088, 0.002]], BLACK); const g = c.at(s * (w - 0.08), y, e * (l + 0.005), e > 0 ? 0 : PI);
      g.flat([[-0.04, 0.025, 0.002], [0.04, 0.025, 0.002], [0.04, 0.093, 0.002], [-0.04, 0.093, 0.002]], BLACK);
    }
  }
  // Folded sides: outer ridge, flank, groove, flank.
  const fold = (f, width, off, d) => {
    const n = round(width / 0.278); const p = width / n; const X = [[0, 0], [0.26, 0], [0.5, d], [0.76, d], [1, 0]];
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const [a, b] = [X[k], X[k + 1]]; const [x0, x1] = [(i + a[0]) * p - width / 2, (i + b[0]) * p - width / 2]; const S = (q) => 1 - (q / d) * 0.34; const u = (x) => off + x + width / 2 + T;
      f.flat([[x0, 0.16, -a[1]], [x1, 0.16, -b[1]], [x1, H - 0.1, -b[1]], [x0, H - 0.1, -a[1]]], PAINT, [S(a[1]) * 0.85, S(b[1]) * 0.85, S(b[1]), S(a[1])], [[u(x0), 0.16], [u(x1), 0.16], [u(x1), H - 0.1], [u(x0), H - 0.1]]);
    }
  };
  for (const s of [-1, 1]) {
    const f = c.at(s * (w - 0.012), 0, 0, (s * PI) / 2); fold(f, L - T * 2, s > 0 ? 0 : 20, 0.036);
    c.box(s * w - (s > 0 ? 0.1 : 0), 0.02, -l + T, s * w + (s > 0 ? 0 : 0.1), 0.17, l - T, PAINT, 'zZ', 0.75);
    c.box(s * w - (s > 0 ? 0.07 : 0), H - 0.11, -l + T, s * w + (s > 0 ? 0 : 0.07), H - 0.04, l - T, PAINT, 'zZ');
    for (const z of [-1.02, 1.02]) f.flat([[z - 0.18, 0.035, 0.014], [z + 0.18, 0.035, 0.014], [z + 0.18, 0.15, 0.014], [z - 0.18, 0.15, 0.014]], BLACK);
  }
  fold(c.at(0, 0, -l + 0.03, PI), W - T * 2, 60, 0.045);
  for (const e of [-1, 1]) {
    c.box(-w + T, 0.02, e * l - (e > 0 ? 0.12 : 0), w - T, 0.17, e * l + (e > 0 ? 0 : 0.12), PAINT, 'xX', 0.75);
    c.box(-w + T, H - 0.13, e * l - (e > 0 ? 0.12 : 0), w - T, H - 0.03, e * l + (e > 0 ? 0 : 0.12), PAINT, 'xX');
  }
  c.flat([[-w, H - 0.035, l], [w, H - 0.035, l], [w, H - 0.035, -l], [-w, H - 0.035, -l]], FOLD, 0.95, [[80, 0], [80, W], [80 + L, W], [80 + L, 0]]);
  c.flat([[-w + 0.02, 0.1, 0.02 - l], [w - 0.02, 0.1, 0.02 - l], [w - 0.02, 0.1, l - 0.02], [-w + 0.02, 0.1, l - 0.02]], BLACK);
  // Doors: two leaves in rubber, four bars with their handles, hinges and a plate with small print.
  const d = c.at(0, 0, l - 0.05); d.flat([[-w + T, 0.17, 0], [w - T, 0.17, 0], [w - T, H - 0.13, 0], [-w + T, H - 0.13, 0]], BLACK);
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 0.012 : -w + T + 0.02; const x1 = s > 0 ? w - T - 0.02 : -0.012; const u = (x) => 40 + x + w;
    const face = (a, b, y0, y1, z, dark = 1) => d.flat([[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z]], PAINT, dark, [[u(a), y0], [u(b), y0], [u(b), y1], [u(a), y1]]);
    d.box(x0, 0.19, 0, x1, H - 0.15, 0.022, PAINT, 'zZ', 0.8); face(x0, x1, 0.19, H - 0.15, 0.022, 0.86);
    for (const [a, b] of [[0.06, 0.29], [0.38, 0.62], [0.71, 0.94]]) {
      const [p, q] = [x0 + (x1 - x0) * a, x0 + (x1 - x0) * b]; d.box(p, 0.3, 0.022, q, H - 0.26, 0.045, PAINT, 'zZ'); face(p, q, 0.3, H - 0.26, 0.045);
    }
    // The handles of the two bars on a door point at each other.
    for (const [r, l, h] of [[0.27, 0.42, 1.05], [0.8, -0.42, 1.17]]) {
      const x = s * r; const e = s * (r + l); d.pipe([x, 0.1, 0.075], [x, H - 0.07, 0.075], 0.017, STEEL, 6); for (const y of [0.13, 0.62, 1.7, H - 0.12]) d.box(x - 0.05, y - 0.035, 0.02, x + 0.05, y + 0.035, 0.085, PAINT, 'z');
      d.box(min(x, e), h, 0.09, max(x, e), h + 0.035, 0.105, STEEL, '');
    }
    for (const y of [0.42, 0.98, 1.6, 2.2]) d.box(s * (w - T) - 0.09, y - 0.05, 0.01, s * (w - T) + 0.09, y + 0.05, 0.05, PAINT, 'z');
  }
  d.flat([[-0.86, 0.34, 0.052], [-0.6, 0.34, 0.052], [-0.6, 0.52, 0.052], [-0.86, 0.52, 0.052]], skin(0xb9bcb8, CLOTH.PLAIN, 0.4, 0.5)); return c.heap.geometry();
}
function far() {
  const c = new Craft().lit(0.45); const w = W / 2; const l = L / 2;
  const side = (f, half, off, s) => f.flat([[-half, 0, 0], [half, 0, 0], [half, H, 0], [-half, H, 0]], s, [0.75, 0.75, 1, 1], [[off, 0], [off + half * 2, 0], [off + half * 2, H], [off, H]]);
  side(c.at(w, 0, 0, PI / 2), l, 0, FOLD); side(c.at(-w, 0, 0, -PI / 2), l, 20, FOLD); side(c.at(0, 0, l), w, 40, PAINT); side(c.at(0, 0, -l, PI), w, 60, FOLD);
  c.flat([[-w, H, l], [w, H, l], [w, H, -l], [-w, H, -l]], FOLD, 0.95, [[80, 0], [80, W], [80 + L, W], [80 + L, 0]]); c.flat([[-w, 0, -l], [w, 0, -l], [w, 0, l], [-w, 0, l]], BLACK);
  for (const s of [-1, 1]) {
    for (const e of [-1, 1]) for (const [x, z, yaw] of [[s * (w + 0.004), e * (l - 0.08), (s * PI) / 2], [s * (w - 0.08), e * (l + 0.004), e > 0 ? 0 : PI]]) {
      const f = c.at(x, 0, z, yaw); f.flat([[-0.08, 0, 0], [0.08, 0, 0], [0.08, H, 0], [-0.08, H, 0]], PAINT, [0.75, 0.75, 1, 1]);
    }
    for (const x of [0.27, 0.8]) { const f = c.at(s * x, 0, l + 0.02); f.flat([[-0.025, 0.1, 0], [0.025, 0.1, 0], [0.025, H - 0.1, 0], [-0.025, H - 0.1, 0]], STEEL); }
  }
  return c.heap.geometry();
}

let shapes = null; const POOL = 26; const NEAR = 28;
const PARTS = [['aPaint', 4, Uint8Array, true], ['aSeed', 2, Float32Array], ['aName', 4, Float32Array], ['aSpot', 4, Float32Array], ['aCode', 4, Float32Array]];
export class Stacks {
  constructor() { this.list = []; }
  // x, y, z: middle of the floor; the container's length runs along yaw.
  add(c) { this.list.push(c); }
  meshes(f, prints) {
    shapes ??= { near: near(), far: far() }; const lines = cells(prints); const eye = { value: new THREE.Vector3() }; const reach = { value: 0 };
    // Both kinds are painted alike. Which of the two is there depends on how far the eye is from the box: the other one shrinks to nothing.
    const gone = (test) => `length(max(abs(transpose(mat3(whole)) * (uEye - whole[3].xyz) - vec3(0., ${H / 2}, 0.)) - vec3(${W / 2}, ${H / 2}, ${L / 2}), 0.)) ${test} uReach`;
    const paint = (test) => f.make({}, {
      key: `box ${test}`, uniforms: { uEye: eye, uReach: reach }, vertexHead: 'attribute vec4 aPaint, aName, aSpot, aCode; attribute vec2 aSeed; varying vec4 vName, vSpot, vCode; varying vec3 vMark; uniform vec3 uEye; uniform float uReach;',
      vertex: `if (tint.r > .99) vTint.rgb = linear(aPaint.rgb); vName = aName; vSpot = aSpot; vCode = aCode; vMark = vec3(aSeed, aPaint.a); if (${gone(test)}) transformed = vec3(0.);`,
      head: `varying vec4 vName, vSpot, vCode; varying vec3 vMark;
        float painted(vec4 cell, vec2 q, vec2 size) { vec2 k = (cell.zw - cell.xy) / size; return textureGrad(uPrint, mix(cell.xy, cell.zw, q), gX * k, gY * k).g; }
        float serial(vec2 q, vec2 size) { float n = floor(q.x * 12.), g = n < 4. ? 10. + n : floor(h12(vec2(vMark.x * 97., n)) * 10.); return n == 4. ? 0. : painted(vCode, vec2((g + fract(q.x * 12.)) / 14., q.y), size * vec2(14. / 12., 1.)); }`,
      paint: `if (steel && !glimpse) { extra = vMark.z; vec2 p = vec2(mod(vRun.x, 20.), vRun.y); int wall = int(vRun.x * .05 + 1e-3); float mark = 0.;
        if (wall < 2) { vec2 q = (p - vSpot.xy) / (vSpot.zw - vSpot.xy); if (max(abs(q.x - .5), abs(q.y - .5)) < .5) mark = painted(vName, q, vSpot.zw - vSpot.xy); q = (p - vec2(9.9, 2.2)) / vec2(1.8, .17); if (max(abs(q.x - .5), abs(q.y - .5)) < .5) mark = serial(q, vec2(1.8, .17)); }
        if (wall == 2) { vec2 q = (p - vec2(1.4, 1.98)) / vec2(.86, .12); if (max(abs(q.x - .5), abs(q.y - .5)) < .5) mark = serial(q, vec2(.86, .12)); q = (p - vec2(.26, 1.95)) / vec2(.84, .17); if (max(abs(q.x - .5), abs(q.y - .5)) < .5) mark = painted(vName, q, vec2(.84, .17)); }
        c = mix(c, vec3(vMark.y), smoothstep(.3, .7, mark) * (.94 - .7 * smoothstep(.6, .8, W.r * .6 + t.r * .4))); }`,
    });
    // First their depth alone, because in a stack most sides are hidden.
    const veil = (o, test) => {
      const m = new THREE.ShaderMaterial({
        colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, uniforms: { uEye: eye, uReach: reach }, fragmentShader: 'void main() {}',
        vertexShader: `uniform vec3 uEye; uniform float uReach; void main() { mat4 whole = modelMatrix * instanceMatrix; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(${gone(test)} ? vec3(0.) : position, 1.); }`,
      });
      const d = new THREE.InstancedMesh(o.geometry, m, o.instanceMatrix.count); d.instanceMatrix = o.instanceMatrix; d.count = o.count; d.renderOrder = -1; d.layers.set(1); return d;
    };
    const at = new THREE.Object3D(); const all = this.list.map((c) => {
      const q = lines[c.color] ?? lines[0x8b8f93]; const r = makeRng(round(c.x * 7 + c.z * 131 + c.y * 977) >>> 0); const e = r.range(0.72, 0.98); at.position.set(c.x, c.y, c.z);
      at.rotation.y = c.yaw; at.updateMatrix();
      return { ...c, place: at.matrix.clone(), aPaint: [((c.color >> 16) & 255) * e, ((c.color >> 8) & 255) * e, (c.color & 255) * e, r.range(0.12, 0.62) * 255], aSeed: [r.range(0, 1), q.ink], aName: q.name, aSpot: q.spot, aCode: q.code };
    });
    const batch = (shape, m, n) => {
      const g = new THREE.BufferGeometry(); g.index = shape.index; Object.assign(g.attributes, shape.attributes);
      for (const [key, size, Type, whole] of PARTS) g.setAttribute(key, new THREE.InstancedBufferAttribute(new Type(n * size), size, whole)); const o = new THREE.InstancedMesh(g, m, n);
      o.receiveShadow = true; o.onBeforeRender = f.pass; return o;
    };
    const fill = (o, list) => {
      o.count = list.length; list.forEach((c, i) => { o.setMatrixAt(i, c.place); for (const [key, size] of PARTS) o.geometry.attributes[key].set(c[key], i * size); });
      o.instanceMatrix.needsUpdate = true; for (const [key] of PARTS) o.geometry.attributes[key].needsUpdate = true;
    };
    // The plain boxes, by neighbourhood; they cast all the shadows.
    const plain = paint('<'); const areas = new Map();
    for (const c of all) { const k = `${Math.floor(c.x / 110)},${Math.floor(c.z / 110)}`; if (!areas.has(k)) areas.set(k, []); areas.get(k).push(c); }
    const out = [...areas.values()].map((list) => { const o = batch(shapes.far, plain, list.length); fill(o, list); o.castShadow = true; return o; }); out.push(...out.map((o) => veil(o, '<')));
    // The detailed ones stand where the eye is near. They are dealt out after a picture is finished, so that the next one agrees on who is where.
    const close = batch(shapes.near, paint('>='), POOL); close.count = 0; close.frustumCulled = false; close.renderOrder = 3; const first = veil(close, '>='); first.frustumCulled = false;
    const from = new THREE.Vector3(Infinity, 0, 0); let limit = 0;
    const gap = (c, p, y) => {
      const [dx, dz, s, k] = [p.x - c.x, p.z - c.z, sin(c.yaw), cos(c.yaw)];
      return hypot(max(0, abs(dx * k - dz * s) - W / 2), max(0, abs(p.y - y - c.y - H / 2) - H / 2), max(0, abs(dx * s + dz * k) - L / 2));
    };
    close.onAfterRender = (r, scene, camera) => {
      if (!camera.layers.isEnabled(1)) return; const p = camera.position; // not the mirror of the street
      if (!(from.distanceTo(p) < 2)) {
        from.copy(p); const list = all.map((c) => [gap(c, p, close.matrixWorld.elements[13]), c]).filter(([d]) => d < NEAR + 3).sort((a, b) => a[0] - b[0]); limit = list[POOL]?.[0] ?? Infinity;
        fill(close, list.slice(0, POOL).map(([, c]) => c)); first.count = close.count;
      }
      eye.value.copy(p); reach.value = max(0, min(NEAR, limit - from.distanceTo(p)));
    };
    return [...out, first, close];
  }
}
