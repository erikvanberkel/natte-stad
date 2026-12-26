// The old town: canal houses, city blocks from around 1900, terraced houses.
import { BACK, BOTTOM, Face, LOOK, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { IRON, LEAD, balcony, band, bay, bicycle, blank, blend, bush, chimney, coping, cornice, doorSet, doorway, dormer, downpipe, from, gutter, ivy, lantern, plate, planter, porch, shutters, skylight, stone, stoop, storey, surround, tint, turret, wood } from './parts.js';
import { SLATES, TILE, clutter, endWall, flat, hip, mansard, ridge } from './roofs.js';
import { STOREY, awning, hems, shopfront } from './shopfronts.js';
import { BLINDS, dish, enamel, flag, hood, sale, sees, smoke } from './living.js';
import { billboard, scrawl } from './adverts.js';
import { mural } from './murals.js';
import { centre } from '../world/shape.js';
import { makeRng } from '../core/util.js';

const { OLD, PAINTED, PLAIN, PLASTER, STONE } = CLOTH; const BRICKED = 6; // instead of a kind of room
// What people hang on a house has dice of its own, so that it does not change the house.
export const life = (b) => makeRng(b.seed * 17 + 5);
export const BRICKISH = (c) => (c >> 16) > (c & 255) * 1.42;
const FRAME = [0xe6e1d3, 0xe9e6dc, 0xdcd5c2, 0xe6e1d3, 0x3a5146, 0x50453a]; const STONES = [0xb9ad92, 0xc6bca4, 0xa79f8e, 0xcfc8b6]; const DOORS = [0x1f3a2e, 0x5a1f1c, 0x1e2c3c, 0x222324, 0x5e4224, 0x3c5a4c, 0x2a4a5c, 0x6a5a30, 0x4a3222, 0x33403c];
// Ways to divide a sash window.
const SASH = [{ across: 2, up: 2, transom: 0.5, above: 2 }, { across: 1, up: 1, transom: 0.67, above: 2 }, { across: 3, up: 2, transom: 0.5, above: 3 }, { across: 2, up: 1, transom: 0.7, above: 2 }, { across: 1, up: 1, transom: 0.7, above: 1 }];
export const faces = (c, b) => b.poly.map((p, i) => new Face(c, p, b.poly[(i + 1) % b.poly.length], b.y, b.h));
// Neighbours are never quite the same. The darkest bricks get lighter, or they would be black in the shade.
export const near = (rng, c, k = 0.09) => tint(c, (1 + rng.range(-k, k)) * (1 + Math.max(0, 86 - ((c >> 8) & 255)) * 0.008));
// Walls nobody looks at much: windows in the same rows as the front, but plain, and only some of them on the side; others have been bricked up.
// Where such a wall stands free it may have an old advertisement, ivy and a lamp. free: from what height a wall can be seen above the roof next door; art: the number of its mural.
function quiet(f, kind, levels, look, rng, free = Infinity, art = 0) {
  const side_ = kind === 'side'; const open = (side_ && f.len > 5) || free < 3; const from0 = kind === 'party' ? free : side_ && f.len > 7 ? 2.6 : Infinity; const ad = art ? [0.3, 2.9, f.len - 0.3, f.h - 0.9] : rng.chance(open ? 0.55 : 0.42) ? billboard(f, from0 + 0.8, f.h - 1, look.cloth === PAINTED ? OLD : look.cloth, rng) : null;
  if (art) { const cloth = look.cloth === PAINTED ? OLD : look.cloth; mural(f, art, ...ad, cloth, look.seed % 2 === 0); scrawl(f, 0.5, f.len - 0.5, 0.3, cloth, life(look), art); }
  if ((kind === 'party' && !open) || f.len < 2.2) { f.patch(0, 0, f.len, f.h, blank(look)); return; }
  const n = Math.max(1, Math.round(f.len / (side_ ? 3.4 : 2.9))); const skip = side_ ? rng.int(1, 3) : open ? 1 : 9; const plain = { ...look, lintel: look.lintel === 3 ? 0 : look.lintel, bands: false, rise: 0 }; const closed = open && rng.chance(0.65); const gap = rng.int(2, 3);
  let v = 0; for (const [top, h] of levels) {
    const at = (o) => from({ ...plain, w: Math.min(1.3, (f.len / n) * 0.55), h, ...o }, top - v, (top - v - h) * 0.52); const [l, shut, none] = [at(), at({ room: BRICKED, sill: false, deep: 0.1 }), blank(plain)]; const under = (i) => ad && top > ad[1] && v < ad[3] && ((i + 1) / n) * f.len > ad[0] + 0.4 && (i / n) * f.len < ad[2] - 0.4;
    const way = kind === 'back' && !v && f.len > 3.4 ? look.seed % n : -1; if (way >= 0) { const u = ((way + 0.5) * f.len) / n; doorSet(f, u, 0.1, 0.95); f.box(f.c.big, u - 0.7, 0, 0, u + 0.7, 0.1, 0.42, stone(0x8a867c), BACK | BOTTOM, 0.7); }
    storey(f, v, top, Array.from({ length: n }, (_, i) => (i === way ? doorway(plain, top - v, 0.1, DOORS[look.seed % DOORS.length], { w: Math.min(0.95, f.len / n - 0.3), h: 2.35, across: 1, transom: 0 }) : under(i) ? none : i % skip !== skip - 1 ? l : closed && (skip > 1 || i % gap === 1) ? shut : none))); v = top;
  }
  if (open && rng.chance(0.65)) lantern(f, rng.chance(0.5) ? 1.1 : f.len - 1.1, 3.1, 0.34);
  if (open && skip === 1 && !ad && rng.chance(0.55)) { const w = Math.min(f.len, rng.range(3, 7)); const u = rng.chance(0.5) ? 0 : f.len - w; ivy(f, u, u + w, Math.min(f.h, rng.range(4, 9)), rng); }
  if (kind === 'back') { downpipe(f, f.len - 0.25, 0, f.h - 0.1); const dice = life(look); if (n > 1 && sees(f) && dice.chance(0.3)) dish(f, (f.len / n) * dice.int(1, n - 1), Math.min(f.h - 1, dice.range(3.6, 9)), 0.32, dice); }
}

// ---- canal houses ----
// Outlines of gables, from right to left: a is half the width of the house, r the height of the roof behind.
const GABLES = {
  step(a, r) { const n = Math.max(3, Math.round(a / 0.62)); const w = (a - 0.5) / n; const P = [[a, 0]]; let v = 0; for (let i = 0; i < n; i++) { v = (r * (i + 1) * w) / a + 0.42; P.push([a - i * w, v], [a - (i + 1) * w, v]); } P.push([0.5, r + 0.85]); return P; },
  neck(a, r) { const n = Math.max(0.85, a * 0.42); const P = [[a, 0], [a, 0.42]]; const top = (r * (a - n)) / a + 0.62; for (let i = 1; i <= 8; i++) { const t = i / 8; P.push([a - 0.08 - t * (a - 0.08 - n), 0.42 + (top - 0.42) * t ** 1.7]); } P.push([n, r + 0.8]); return P; },
  bell(a, r) { const t0 = 0.72; const P = [[a, 0], [a, 0.36], [a - 0.2, 0.36], [a - 0.24, 0.62]]; for (let i = 1; i <= 9; i++) { const t = i / 9; P.push([t0 + (a - 0.24 - t0) * Math.cos((t * Math.PI) / 2) ** 0.82, 0.62 + (r - 0.1) * t]); } P.push([t0, r + 0.72]); return P; },
  spout(a, r) { return [[a, 0], [a, 0.46], [a - 0.16, 0.46], [0.46, r + 0.18], [0.46, r + 0.95]]; },
};
function gable(f, kind, r, look, white) {
  const a = f.len / 2; const { big, small } = f.c; const half = GABLES[kind](a, r); const P = [...half, ...half.map(([u, v]) => [-u, v]).reverse()].map(([u, v]) => [a + u, f.h + v]); const top = P[half.length - 1][1];
  const hatch = kind === 'spout'; const w = Math.min(1.05, a * 0.4); f.shape([[a, f.h], ...P], { ...look, w, h: hatch ? 1.75 : 1.45, single: true, eaves: 0, lift: 0, sill: !hatch, room: 1, ...(hatch ? { apron: 1, transom: 0.62, across: 2, up: 1, above: 2, trim: look.frame } : {}) }, a - 1, f.h + 0.25, a + 1, f.h + 2.3);
  f.poly(big, [[a, f.h - 0.3], ...[...P].reverse()].map(([u, v]) => [u, v, -0.3]), skin(look.color, OLD), 0.9); coping(f, P, -0.34, 0.07, 0.11, white);
  if (kind === 'neck') {
    const c = half.slice(1, 10); const n = c.at(-1)[0]; for (const s of [-1, 1]) { const Q = [[n, 0.42], ...c].map(([u, v]) => [a + s * u, f.h + v, 0.1]); f.poly(big, s > 0 ? Q : Q.reverse(), white); for (const [u, v, q] of [[a + s * (half[1][0] - 0.34), 0.72, 0.24], [a + s * (n + 0.2), c.at(-1)[1] - 0.42, 0.17]]) disc(f, u, f.h + v, q, white); }
    f.box(big, a - n - 0.12, top, -0.3, a + n + 0.12, top + 0.16, 0.2, white, BACK, 0.8); f.poly(big, [[a - n - 0.12, top + 0.16, 0.14], [a + n + 0.12, top + 0.16, 0.14], [a, top + 0.75, 0.14]], white); coping(f, [[a + n + 0.14, top + 0.16], [a, top + 0.78], [a - n - 0.14, top + 0.16]], -0.3, 0.22, 0.1, white); f.poly(big, [[a + n + 0.12, top + 0.16, -0.3], [a - n - 0.12, top + 0.16, -0.3], [a, top + 0.75, -0.3]], white);
  } else if (kind === 'bell') {
    const Q = []; for (let i = 0; i <= 6; i++) { const t = (i / 6) * Math.PI; Q.push([a + Math.cos(t) * 0.84, top + 0.06 + Math.sin(t) * 0.42]); } f.poly(big, Q.map(([u, v]) => [u, v, 0.1]), white); f.poly(big, Q.map(([u, v]) => [u, v, -0.3]).reverse(), white); coping(f, Q, -0.3, 0.14, 0.09, white); disc(f, a, top + 0.24, 0.17, white, 0.16);
  } else { const w2 = kind === 'step' ? 0.5 : 0.46; f.box(big, a - w2 - 0.08, top + 0.1, -0.34, a + w2 + 0.08, top + 0.24, 0.12, white, 0, 0.8); if (kind === 'step') { f.post(big, a, top + 0.24, -0.1, 0.13, 0.05, 0.42, 6, white); } }
  // Beam and hook to hoist furniture; iron anchors tie the floors to the wall.
  const beam = f.h + (kind === 'spout' ? r * 0.86 : r * 0.92 - 0.1); f.box(big, a - 0.09, beam, 0, a + 0.09, beam + 0.24, 0.95, wood(0x3a2c20), BACK, 0.8); f.box(big, a - 0.13, beam + 0.24, 0, a + 0.13, beam + 0.29, 1.02, LEAD, BACK); f.box(small, a - 0.015, beam - 0.28, 0.78, a + 0.015, beam, 0.81, IRON, 0); f.box(small, a - 0.05, beam - 0.3, 0.765, a + 0.05, beam - 0.27, 0.825, IRON, 0);
}
function disc(f, u, v, r, s, w = 0.13) { const P = []; for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; P.push([u + Math.cos(t) * r, v + Math.sin(t) * r, w]); } f.poly(f.c.big, P, s); for (let i = 0; i < 9; i++) { const [a, b] = P[i]; const [c, d] = P[(i + 1) % 9]; f.poly(f.c.small, [[c, d, w], [a, b, w], [a, b, w - 0.1], [c, d, w - 0.1]], s, 0.8); } }
const anchor = (f, u, v) => { const o = f.c.small; f.box(o, u - 0.02, v - 0.24, 0, u + 0.02, v + 0.24, 0.035, IRON); f.box(o, u - 0.09, v + 0.2, 0, u + 0.09, v + 0.235, 0.035, IRON); f.box(o, u - 0.09, v - 0.235, 0, u + 0.09, v - 0.2, 0.035, IRON); };

export function canal(c, b, rng) {
  const F = faces(c, b); const front = F[b.front]; const W = front.len; const brick = BRICKISH(b.color); const color = near(rng, b.color); const sash = rng.pick(SASH); const frame = brick && rng.chance(0.25) ? rng.pick(FRAME) : FRAME[rng.int(0, 2)];
  const look = { ...LOOK, color, seed: b.seed, cloth: brick ? OLD : rng.chance(0.55) ? PAINTED : PLASTER, frame, trim: rng.pick(STONES), ...sash, wood: 0.085, bar: 0.026, deep: rng.range(0.09, 0.17), eaves: 0.3, room: 1, share: rng.int(1, 2), lintel: brick ? rng.pick([1, 2, 2]) : rng.pick([0, 3, 1]), rise: rng.chance(0.3) ? 0.1 : 0 };
  const quad = b.poly.length === 4; const type = !quad || b.roof === 'flat' || b.roof === 'hip' ? 'cornice' : rng.pick(['step', 'step', 'neck', 'neck', 'bell', 'bell', 'spout', 'cornice']); const white = wood(rng.chance(0.75) ? 0xddd6c4 : frame); const roof = rng.pick(TILE); const pitch = W > 7.4 ? 1.05 : 1.3;
  const hung = life(b); const foot = b.shop ? STOREY : 4.25; const head = type === 'cornice' ? 0.85 : 0.1; const n = Math.max(1, Math.round((b.h - foot - head) / 2.95)); const sum = n - 0.09 * ((n * (n - 1)) / 2); const levels = [[foot, 2.2]]; let v = foot; for (let i = 0; i < n; i++) { const h = ((b.h - foot - head) * (1 - 0.09 * i)) / sum; v += h; levels.push([v, h * 0.66]); } levels.at(-1)[0] = b.h;
  F.forEach((f, i) => {
    const kind = b.walls[i]; if (i !== b.front && (kind !== 'street' || f.len < 2.2)) { quiet(f, kind, levels, look, rng, b.free?.[i], b.arts?.[i]); return; }
    const main = i === b.front; const bays = Math.max(1, Math.round(f.len / (main ? 2.05 : 2.6))); const cw = f.len / bays; const w = Math.min(1.34, cw * 0.62); let v0 = foot;
    if (b.shop) shopfront(f, 0, f.len, b.kind, { door: main, sign: main, hem: hems(b, i, (j) => j === b.front || (b.walls[j] === 'street' && F[j].len >= 2.2)) }); else ground(f, bays, w, main);
    for (let k = 1; k < levels.length; k++) { const [top, h] = levels[k]; const room = k === levels.length - 1 ? top - head - v0 : top - v0; const win = from({ ...look, w, h }, top - v0, (room - h) * 0.5); storey(f, v0, top, Array(bays).fill(win)); if (main && brick && k < levels.length - 1) for (const u of bays > 1 ? [cw, f.len - cw] : []) anchor(f, u, top - 0.1); if (main && type === 'spout' && bays % 2) shutters(f, f.len / 2, v0 + (room - h) * 0.5, w, h, wood(0x2f4a3a)); v0 = top; }
    if (type === 'cornice' || !main) cornice(f, b.h - 0.72, 0.74, main ? 0.42 : 0.26, white, main ? 0.62 : 0); else band(f, b.h - 0.02, 0.1, 0.07, white);
    if (main) { downpipe(f, 0.16, b.shop ? STOREY + 0.1 : 0.1, b.h - 0.7); const r = hung.next(); if (r < 0.13 && bays > 1) flag(f, cw * hung.int(1, bays - 1), foot + 1.2, hung); else if (r < 0.19) sale(f, f.len / 2, foot + 0.05, 0.45, hung); }
  });
  function ground(f, bays, w, main) {
    // Half a flight up, over a basement with low windows.
    const up = 0.86; const cw = f.len / bays; const door = main ? (rng.chance(0.5) ? 0 : bays - 1) : -1; const base = { ...look, color: brick ? 0x6f6a62 : tint(color, 0.7), cloth: STONE, trim: 0x77726a, eaves: 0, lintel: 0, sill: false, room: 3, drape: 0, across: 3, up: 1, transom: 0, wood: 0.05, w, h: 0.4, lift: -0.04, deep: 0.16 }; const paint = rng.pick(DOORS);
    storey(f, 0, up, Array.from({ length: bays }, (_, i) => (i === door ? blank(base) : base))); band(f, up - 0.06, 0.1, 0.05, stone(0x8a857b));
    const win = from({ ...look, w, h: 2.25 }, foot - up, 0.45); const entry = doorway({ ...look, rise: 0 }, foot - up, 0, paint, { w: Math.min(1.12, cw - 0.4), h: 2.95 }); storey(f, up, foot, Array.from({ length: bays }, (_, i) => (i === door ? entry : win)));
    if (door < 0) return; const u = (door + 0.5) * cw; const dir = bays === 1 ? 1 : door === 0 ? 1 : -1; stoop(f, u, up, dir, stone(0x8b877e)); doorSet(f, u, up, entry.w, 1 + (b.seed % 98)); if (rng.chance(0.6)) surround(f, u, up, entry.w, 2.98, white, rng.chance(0.5)); lantern(f, u + dir * (entry.w / 2 + 0.4), up + 2.1); if (bays > 1) { const x = u + dir * (cw * (bays - 1)); const r = rng.next(); if (r < 0.45) planter(f, x, 0.7, rng, 0.12); else if (r < 0.75) { bicycle(f, x - dir * 0.2, 0.12, rng); if (hung.chance(0.5)) enamel(f, 1, x - dir * cw * 0.5, 1.6); } if (rng.chance(0.3)) { const k = dir > 0 ? f.len - 0.02 : 0.62; ivy(f, k - 0.6, k, rng.range(4, 8), rng); } }
  }
  if (type === 'cornice') { const r = hip(c.big, b.poly, b.y + b.h, 1.05, roof, 4.2); if (r.poly) c.big.poly([...r.poly].reverse().map(([x, z]) => [x, r.y, z]), LEAD); if (W > 4.4) dormer(front, W / 2, b.h, Math.min(1.7, W * 0.32), 1.7, 0.5, 1.05, { ...look, frame: 0xe6e1d3 }, roof, roof, true); const [x, z] = centre(b.poly); chimney(c, x, z, b.y + b.h + 1.6, 2.4, front.nx, front.nz, skin(0x6e4438, OLD)); return; }
  const r = ridge(c, b, (b.front + 1) % 4, pitch, roof, { over: 0.22 }); gable(front, type, r.rise, look, white); endWall(F[(b.front + 2) % 4], r.rise, look, true);
  for (const t of W > 5.5 ? [0.35, 0.78] : [0.55]) smoke(c, chimney(c, r.M[0][0] + r.ux * r.len * t, r.M[0][1] + r.uz * r.len * t, r.y - 0.55, rng.range(1.3, 1.9), r.ux, r.uz, skin(near(rng, 0x74483a), OLD), rng.range(0.7, 1.2)));
}

// ---- city blocks from around 1900 ----
export function block(c, b, rng) {
  const F = faces(c, b); const brick = BRICKISH(b.color); const color = near(rng, b.color, 0.12); const trim = rng.pick(STONES); const s = stone(trim); const frame = rng.pick(FRAME); const slate = rng.pick(SLATES); const sash = rng.pick(SASH.slice(1));
  const look = { ...LOOK, color, seed: b.seed, cloth: brick ? CLOTH.BRICK : PLASTER, frame, trim, ...sash, wood: 0.08, bar: 0.024, deep: rng.range(0.12, 0.2), eaves: 0.45, room: 0, share: rng.int(1, 2), lintel: rng.pick([1, 2, 2, 3]), rise: rng.pick([0, 0.12, 0.2]), bands: rng.chance(0.4), drape: 1 };
  const head = 0.95; const foot = STOREY; const n = Math.max(1, Math.round((b.h - foot - head) / 3.25)); const fh = (b.h - foot - head) / n; const levels = [[foot, 2.3]]; for (let i = 1; i <= n; i++) levels.push([i === n ? b.h : foot + fh * i, fh * 0.62]); const wide = rng.range(2.3, 2.8);
  const style = rng.pick(['bays', 'balconies', 'mixed', 'plain']); const pattern = rng.int(0, 2); if (style === 'balconies' || style === 'mixed') look.bands = false; // the doors of a balcony would break them
  F.forEach((f, i) => {
    const kind = b.walls[i]; const short = f.len < 4.6; if (kind !== 'street' || f.len < 1.6) { quiet(f, kind, levels, look, rng, b.free?.[i], b.arts?.[i]); return; }
    const main = i === b.front; const bays = Math.max(1, Math.round(f.len / wide)); const cw = f.len / bays; const w = Math.min(1.42, cw * 0.56); const corner = i === 1 && short && b.poly.length > 4; const L = F.length; const beside = [i + 1, i + L - 1].some((j) => b.walls[j % L] === 'street' && F[j % L].len >= 1.6 && F[j % L].len < 4.6); // the tip that is cut off is wall 1; when it is too narrow for a door, the front has it
    // Bay windows and balconies repeat every few bays, mirrored about the middle.
    const spot = (k) => bays >= 3 && Math.min(k, bays - 1 - k) % 3 === Math.min(pattern, (bays - 1) >> 1);
    // Ground floor: shops, or windows above a stone foot and a front door.
    if (b.shop) shopfront(f, 0, f.len, b.kind, { door: corner || (main && !beside), sign: main, hem: hems(b, i, (j) => b.walls[j] === 'street' && F[j].len >= 1.6), roofed: (u) => !corner && (style === 'bays' || style === 'balconies') && spot(Math.floor(u / cw)) });
    else {
      const base = { ...look, ...(rng.chance(0.6) ? { color: tint(trim, rng.range(0.7, 0.95)), cloth: STONE } : { color: tint(color, 0.8) }), bands: false, lintel: 1, trim: tint(trim, 0.95), rise: 0, eaves: 0 }; const door = main && !corner ? (bays > 2 ? bays >> 1 : 0) : corner ? 0 : -1; const paint = rng.pick(DOORS);
      const win = from({ ...base, w, h: 2.2 }, foot, 1.25); const entry = doorway(base, foot, 0.17, paint, { w: Math.min(1.5, cw - 0.5), h: 3, up: b.seed % 2 ? 3 : 2 }); storey(f, 0, foot, Array.from({ length: bays }, (_, k) => (k === door ? entry : win))); band(f, 0, 0.62, 0.06, stone(tint(trim, 0.62)), 0, door < 0 ? f.len : door * cw + cw / 2 - entry.w / 2 - 0.05); if (door >= 0) band(f, 0, 0.62, 0.06, stone(tint(trim, 0.62)), (door + 0.5) * cw + entry.w / 2 + 0.05, f.len);
      if (door >= 0) { const u = (door + 0.5) * cw; doorSet(f, u, 0.17, entry.w); plate(f, 1 + (b.seed % 98), u + entry.w / 2 + 0.42, 1.55); surround(f, u, 0.02, entry.w, 3.2, s, bays > 3 && (style === 'plain' || !spot(door))); f.box(c.big, u - entry.w / 2 - 0.3, 0, 0, u + entry.w / 2 + 0.3, 0.16, 0.4, stone(0x8a867c), BACK | BOTTOM, 0.7); lantern(f, u - entry.w / 2 - 0.42, 2.4); lantern(f, u + entry.w / 2 + 0.42, 2.4); }
    }
    band(f, foot - 0.04, 0.2, 0.11, s);
    const looks = (k) => { const l = from({ ...look, w, h: levels[k][1], rise: k === n ? Math.max(0.16, look.rise) : look.rise }, fh, (fh - levels[k][1]) * 0.45); const d = from({ ...l, h: fh * 0.8, apron: 0, sill: false }, fh, 0.06); return [l, d]; };
    const tower = corner && b.h > 13 && f.len > 2.4 && rng.chance(0.85);
    if (!tower) for (let k = 1; k <= n; k++) { const v0 = foot + fh * (k - 1); const [l, d] = looks(k); const out = (j) => !corner && spot(j) && ((style === 'balconies') || (style === 'mixed' && k > 1 && k % 2 === 0)); const top = k === n ? b.h : v0 + fh; const fit = (x) => (k === n ? { ...x, lift: x.lift + (fh - (top - v0)) / 2 } : x); const L0 = fit(l); const D0 = fit(d); storey(f, v0, top, Array.from({ length: bays }, (_, j) => (out(j) ? D0 : L0))); for (let j = 0; j < bays; j++) if (out(j)) balcony(f, (j + 0.5) * cw - cw * 0.44, (j + 0.5) * cw + cw * 0.44, v0 + 0.03, 0.85, stone(0x9c958a), b.seed % 3); }
    else f.patch(0, foot, f.len, b.h, blank(look));
    const skinOf = b.seed % 5 < 3 ? { color: frame, cloth: PLAIN } : {}; if (style === 'bays' && !corner && n > 1) for (let j = 0; j < bays; j++) if (spot(j)) bay(f, (j + 0.5) * cw, foot + 0.35, foot + fh * (n - 1) - 0.3, Math.min(2.3, cw * 0.94), 0.72, { ...look, bands: false, ...skinOf }, n - 1, wood(frame));
    if (tower) turret(f, foot + 0.9, b.h + 1.6, { ...look, lift: 0, h: fh * 0.62, bands: false, lintel: 0, rise: 0 }, n + 1, s, slate);
    // Corners of the front are strengthened with a strip of brick; the cornice runs along the top.
    if (!short) for (const [a, e] of [[0, 0.42], [f.len - 0.42, f.len]]) f.box(c.big, a, foot + 0.16, 0, e, b.h - head + 0.1, 0.1, skin(color, look.cloth), BACK | TOP | BOTTOM);
    cornice(f, b.h - 0.86, 0.9, 0.5, wood(frame), 0.8);
    if (main && !corner && bays > 1) {
      const dice = life(b); const r = dice.next(); const u = cw * dice.int(1, bays - 1); const calm = style === 'plain' || style === 'mixed'; const shade = dice.pick(BLINDS);
      if (r < 0.3 && calm) { const k = Math.min(n, dice.int(0, 1) * 2 + 1); const h = levels[k][1]; for (let j = 0; j < bays; j++) if (k % 2 || !spot(j)) hood(f, (j + 0.5) * cw, foot + fh * (k - 1) + (fh - h) * 0.45 + h + 0.12, w + 0.16, 0.95, shade); }
      else if (r < 0.42 && calm) flag(f, u, foot + 0.9, dice); else if (r < 0.5 && style !== 'bays') sale(f, u, foot + 1, 0.62, dice);
      if (sees(f) && style !== 'bays' && dice.chance(0.22)) dish(f, cw * dice.int(1, bays - 1), foot + fh * (n - 1) + 1.7, 0.34, dice); if (!b.shop && dice.chance(0.3)) enamel(f, dice.pick([0, 2, 3, 3]), ((bays > 2 ? bays >> 1 : 0) + 0.5) * cw + cw * 0.5 + 0.16, 1.5);
    }
    if (!corner) downpipe(f, f.len - 0.2, b.shop ? STOREY + 0.1 : 0.1, b.h - 0.8, undefined, short ? 0 : 0.1);
  });
  const y = b.y + b.h; let top;
  if (b.roof === 'mansard') {
    const r = mansard(c, b, slate, 2.7, look); F.forEach((f, i) => { if (b.walls[i] !== 'street' || f.len < 4.6) return; const bays = Math.max(1, Math.round(f.len / wide)); const cw = f.len / bays; for (let k = 0; k < bays; k++) if (bays < 3 || k % 2 === (bays % 2 ? 1 : 0) || bays < 5) dormer(f, (k + 0.5) * cw, b.h, Math.min(1.5, cw * 0.62), 1.75, 0.16, r.pitch, { ...look, across: 2, up: 1, transom: 0.68, above: 2, frame }, slate, LEAD, b.seed % 2 === 0); });
    top = { poly: r.top, y: r.y + 0.05 };
  } else if (b.roof === 'flat') top = flat(c, b, look); else if (b.roof === 'gable' && b.poly.length === 4) { const r = ridge(c, b, b.front, 0.75, rng.pick(TILE), { over: 0.1 }); for (const k of [1, 3]) endWall(F[(b.front + k) % 4], r.rise, look, b.walls[(b.front + k) % 4] !== 'party'); for (const t of [0.08, 0.92]) chimney(c, r.M[0][0] + r.ux * r.len * t, r.M[0][1] + r.uz * r.len * t, r.y - 0.7, 1.7, -r.uz, r.ux, skin(0x6e4438, OLD), 1.3); const f = F[b.front]; const m = Math.max(1, Math.round(f.len / 4.2)); for (let k = 0; k < m; k++) dormer(f, ((k + 0.5) / m) * f.len, b.h, 1.5, 1.5, 0.7, r.pitch, { ...look, across: 2, up: 1, transom: 0.68, above: 2, frame }, slate, LEAD, true); } else { const r = hip(c.big, b.poly, y, 0.85, rng.pick([...TILE, ...SLATES]), 3.6); if (r.poly) { c.big.poly([...r.poly].reverse().map(([x, z]) => [x, r.y, z]), LEAD); top = r; } const [x, z] = centre(b.poly); chimney(c, x, z, y + 2, 3.2, F[b.front].nx, F[b.front].nz, skin(0x6e4438, OLD), 1.4); }
  if (top) clutter(c, b, top, rng, { chimneys: 1 + (F[b.front].len > 11 ? 1 : 0), machines: b.shop && rng.chance(0.5) ? 1 : 0, lift: b.h > 19 && b.roof === 'flat' });
}

// ---- terraced houses ----
// Their front doors: panels across and up, of which a third row is glass, and the kind of lamp beside them.
const ENTRIES = [[1, 2, 0], [3, 3, 1], [2, 3, 0], [2, 2, 2], [1, 3, 1]];
export function house(c, b, rng) {
  const F = faces(c, b); const front = F[b.front]; const color = near(rng, b.color, 0.1); const brick = BRICKISH(b.color); const frame = rng.pick([0xe6e1d3, 0xe6e1d3, 0xdcd8cc, 0x2f3a3c, 0x3a4a42]); const paint = rng.pick([...DOORS, 0xb0822c, 0x8a3a2c]); const roof = rng.pick(TILE); const n = Math.max(2, Math.round(b.h / 2.85)); const fh = b.h / n; const boards = rng.chance(0.25);
  const look = { ...LOOK, color, seed: b.seed, cloth: brick ? CLOTH.BRICK : PLASTER, frame, trim: rng.pick(STONES), wood: 0.07, bar: 0.03, deep: 0.1, eaves: 0.4, room: 0, share: 1, lintel: brick ? 2 : 0, across: 2, up: 1, transom: 0.72, above: 2, drape: 1 }; const levels = Array.from({ length: n }, (_, i) => [fh * (i + 1), 1.35]);
  F.forEach((f, i) => {
    const kind = b.walls[i]; if (kind !== 'street' || f.len < 2) { quiet(f, kind, levels, look, rng, b.free?.[i], b.arts?.[i]); return; }
    const main = i === b.front; const W = f.len;
    if (!main) { const m = Math.max(2, Math.round(W / 3.2)); levels.forEach(([v]) => storey(f, v - fh, v, Array.from({ length: m }, (_, k) => (k % 2 ? blank(look) : from({ ...look, w: 1, h: 1.3 }, fh, 0.95))))); return; }
    // Door and hall at one side, a wide window for the front room at the other.
    const left = b.seed % 2 === 0; const dw = Math.min(1.9, W * 0.34); const low = { ...look, eaves: 0 }; const [across, up, lamp] = ENTRIES[(b.seed >> 4) % 5]; const entry = doorway(low, fh, 0.14, paint, { w: 1.0, h: 2.45, across, up, transom: 0.8 }); const big = from({ ...low, w: W - dw - 0.75, h: 1.72, across: Math.max(2, Math.round((W - dw) / 1.3)), above: Math.max(2, Math.round((W - dw) / 1.3)), transom: 0.74 }, fh, 0.62); const [a, e] = left ? [0, dw] : [W - dw, W];
    f.patch(a, 0, e, fh, entry); f.patch(left ? dw : 0, 0, left ? W : W - dw, fh, big); const u = (a + e) / 2;
    doorSet(f, u, 0.14, 1); f.box(c.big, u - 0.75, 0, 0, u + 0.75, 0.14, 0.5, stone(0x8a867c), BACK | BOTTOM, 0.7); const l = u + (left ? 0.72 : -0.72); porch(f, u, wood(frame), (b.seed >> 7) % 3 ? null : roof, l); lantern(f, l, 2.05, 0.18, lamp); plate(f, 1 + (b.seed % 98), u + (left ? 0.74 : -0.74), 1.5);
    band(f, 0, 0.3, 0.035, stone(0x5f5b55), left ? dw : 0, left ? W : W - dw); const g = (left ? dw + W : W - dw) / 2; if (rng.chance(0.5)) planter(f, u + (left ? 0.95 : -0.95), 0.34, rng, 0.12, 0.42, 0.4);
    // Under the wide window a bicycle, or flowers in a box on the wall or on the ground. There is room for one of them.
    const under = rng.next(); if (under < 0.3) bicycle(f, g + rng.range(-0.3, 0.3), 0.12, rng); else if (under < 0.56) { f.box(c.small, g - 0.9, 0.44, 0.03, g + 0.9, 0.62, 0.24, wood(tint(frame, 0.8)), BACK); bush(f, g, 0.62, 0.13, 1.8, 0.26, rng); } else if (under < 0.94) planter(f, g, Math.min(1.8, W - dw - 1), rng, 0.12, 0.46, 0.36);
    for (let k = 1; k < n; k++) { const m = W > 5.2 ? 2 : 1; const l = { ...look, ...(boards ? { cloth: CLOTH.BOARDS, color: blend(frame, 0x9aa39a, 0.35), lintel: 0 } : {}) }; storey(f, fh * k, fh * (k + 1), Array(m).fill(from({ ...l, w: Math.min(1.75, (W / m) * 0.6), h: 1.35 }, fh, 0.85))); }
    if (boards) band(f, fh - 0.06, 0.12, 0.05, wood(frame)); if (rng.chance(0.3)) ivy(f, left ? W - 0.7 : 0, left ? W : 0.7, rng.range(3, 5.2), rng);
    downpipe(f, left ? W - 0.08 : 0.08, 0.1, b.h - 0.15);
    const dice = life(b); const r = dice.next(); const m = W > 5.2 ? 2 : 1; const w = Math.min(1.75, (W / m) * 0.6); const shade = dice.pick(BLINDS);
    if (r < 0.08) flag(f, m > 1 ? W / 2 : 0.4, fh + 0.5, dice); else if (r < 0.13 && W / m - w > 0.95) sale(f, W / 2, fh + 1, 0.64, dice); else if (r < 0.24) for (let j = 0; j < m; j++) hood(f, ((j + 0.5) * W) / m, fh + 2.28, w + 0.14, 0.8, shade); else if (r < 0.38 && fh > 3.12) awning(f, g - (W - dw - 0.5) / 2, g + (W - dw - 0.5) / 2, shade, [0, 0], wood(frame));
    if (sees(f) && dice.chance(0.12)) dish(f, left ? W - 0.42 : 0.42, b.h - 1.1, 0.3, dice); if (left && dw > 1.84 && dice.chance(0.3)) enamel(f, dice.pick([0, 0, 2, 3]), u - 0.74, 1.45);
  });
  const y = b.y + b.h; if (b.poly.length !== 4) { const r = hip(c.big, b.poly, y, 0.95, roof, 5); if (r.poly) c.big.poly([...r.poly].reverse().map(([x, z]) => [x, r.y, z]), LEAD); return; }
  const r = ridge(c, b, b.front, 0.98, roof, { over: 0.32 }); const drop = 0.32 * r.pitch; for (const k of [0, 2]) { const f = F[(b.front + k) % 4]; if (b.walls[(b.front + k) % 4] === 'party') continue; gutter(f, b.h - drop + 0.14, 0.46, wood(frame)); f.box(c.big, 0, b.h - drop - 0.12, 0, f.len, b.h - drop + 0.02, 0.3, wood(frame), BACK, 0.5); }
  for (const k of [1, 3]) { const i = (b.front + k) % 4; endWall(F[i], r.rise, look, b.walls[i] !== 'party'); if (b.walls[i] !== 'party') { const f = F[i]; const e = 0.12; f.bar(c.big, [-0.1, b.h - 0.05, e], [f.len / 2, b.h + r.rise + 0.06, e], 0.07, wood(frame), 0.24); f.bar(c.big, [f.len + 0.1, b.h - 0.05, e], [f.len / 2, b.h + r.rise + 0.06, e], 0.07, wood(frame), 0.24); } }
  const end = b.seed % 2; const t = end ? 0.07 : 0.93; smoke(c, chimney(c, r.M[0][0] + r.ux * r.len * t, r.M[0][1] + r.uz * r.len * t, r.y - 0.7, 1.55, -r.uz, r.ux, skin(near(rng, 0x74483a), OLD), 0.95));
  const kind = rng.next(); const W = front.len; if (kind < 0.4) dormer(front, W / 2, b.h, W * 0.55, 1.35, 1.1, r.pitch, { ...look, across: 1, transom: 0, frame: 0xe6e1d3 }, wood(0xd8d2c4), LEAD, false, 2); else if (kind < 0.72) dormer(front, W * 0.5, b.h, 1.4, 1.35, 1, r.pitch, { ...look, frame: 0xe6e1d3 }, roof, roof, true); else for (const k of [0.3, 0.68]) skylight(front, W * k, b.h, 1.5, 0.84, 1.25, r.pitch, look);
  if (rng.chance(0.3)) { const t2 = end ? 0.9 : 0.1; const g = Face.stand(c, r.M[0][0] + r.ux * r.len * t2, r.M[0][1] + r.uz * r.len * t2, r.y - 0.1, r.ux, r.uz); g.post(c.big, 0, 0, 0, 0.022, 0.018, 1.8, 4, IRON, false); for (let k = 0; k < 4; k++) g.box(c.big, -0.45 + k * 0.07, 1.2 + k * 0.17, -0.01, 0.45 - k * 0.07, 1.22 + k * 0.17, 0.01, IRON, 0); }
}
