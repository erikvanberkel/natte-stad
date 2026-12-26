// The newer town: flats, offices, glass towers, podiums and sheds.
import { BACK, BOTTOM, FRONT, Face, LOOK, TOP, skin } from './mason.js';
import { CLOTH } from './fabrics.js';
import { IRON, LEAD, STEEL, band, bicycle, blank, blend, doorSet, doorway, downlight, downpipe, from, lantern, planter, stone, storey, tint, wood } from './parts.js';
import { beacon, clutter, flat, saw, shrink } from './roofs.js';
import { DEPTH, GLASS, STOREY, bays, lamp, parade } from './shopfronts.js';
import { ink, name, number, scrawl } from './adverts.js';
import { BRICKISH, faces, life, near } from './houses.js';
import { mural } from './murals.js';
import { dish, parasol, sees, washing } from './living.js';
import { centre, inset } from '../world/shape.js';

const { BRICK, CONCRETE, PLAIN, STEEL: RIBBED, STONE } = CLOTH;
const DARK = 0x24292c; const PANELS = [0x2f6a7a, 0xc07a2c, 0x7a9a4a, 0xb04a34, 0x3f5a8a, 0xd0b050, 0x5a7a72, 0xc8c4b8];
const GLAZED = skin(0xa8c0c4, PLAIN, 0.1, 0.1); const SOFFIT = skin(0xc4bcac, PLAIN, 0.7, 0, -0.2);
const row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Red lights on a mast warn aircraft of every top above this height.
const HIGH = 55; const warn = (c, poly, y, h) => { const [x, z] = centre(poly); beacon(Face.stand(c, x, z, y, 1, 0), 0, h); };

// Glass doors with a roof over them; they open into a lit hall.
function entrance(f, u, w, h, look, { roof = 1.3, room = 4, n = 1 } = {}) {
  const { big, small } = f.c; const back = 0.8; const a = Math.min(w / 2 - 0.25, 1.7); const [l, r, top] = [u - a, u + a, 2.86]; const wall = { ...look, joints: false, bands: false }; const stone_ = stone(0x7c7a74); const dark = wood(0x3a4044);
  f.patch(u - w / 2, 0, l, h, blank(wall)); f.patch(r, 0, u + w / 2, h, blank(wall)); f.patch(l, top, r, h, blank(wall));
  const g = f.shift(l, 0.12, -back, 2 * a, top - 0.12); g.patch(0, 0, g.len, g.h, { ...wall, w: g.len - 0.04, h: g.h - 0.04, lift: 0, across: 4, up: 1, transom: 0.82, above: 2, apron: 0, wood: 0.06, bar: 0.028, frame: DARK, color: DARK, cloth: PLAIN, room, share: 1, drape: 0, deep: 0.04, sill: false, lintel: 0, eaves: 0 });
  for (const [x, dir] of [[l, 1], [r, -1]]) { const t = f.turn(x, -back, 0, dir); t.patch(0, 0, t.len, top, { ...blank(wall), eaves: 0.5 }); if (dir > 0) for (let i = 0; i < 8; i++) { const [q, v] = [0.12 + (i >> 2) * 0.29, 0.86 + (i & 3) * 0.21]; t.box(small, q, v, 0, q + 0.27, v + 0.19, 0.05, STEEL, BACK, 0.8); t.box(small, q + 0.05, v + 0.13, 0.05, q + 0.22, v + 0.15, 0.053, wood(0x14171a)); } }
  f.poly(big, [[l, top, -back], [r, top, -back], [r, top, 0], [l, top, 0]], wood(0xd8d2c4), 0.6); f.poly(big, [[l, 0.12, 0.02], [r, 0.12, 0.02], [r, 0.12, -back], [l, 0.12, -back]], stone_, 0.7); f.box(big, u - w / 2, 0, 0, u + w / 2, 0.12, 0.5, stone_, BACK | BOTTOM, 0.7);
  // Handles on both doors, a kick plate, bells, and a number over the way in.
  for (const k of [-0.09, 0.09]) { g.box(small, a + k - 0.014, 0.7, 0.05, a + k + 0.014, 1.55, 0.078, STEEL, 0); for (const y of [0.78, 1.44]) g.box(small, a + k - 0.01, y, 0, a + k + 0.01, y + 0.02, 0.05, STEEL, BACK); } g.box(small, a * 0.5 + 0.04, 0.03, 0, a * 1.5 - 0.04, 0.24, 0.015, STEEL);
  f.box(small, r + 0.06, 1.15, 0, r + 0.2, 1.6, 0.03, STEEL); f.box(small, r + 0.09, 1.48, 0.03, r + 0.17, 1.54, 0.034, skin(0x9fd0ff, PLAIN, 0.4, 0, -1.6)); number(f, n, l + 0.1, 3.14, 0.42, PLAIN, 0xe8e4d8, 0.03);
  f.box(big, u - w / 2 - 0.2, top, 0, u + w / 2 + 0.2, top + 0.2, roof, dark, BACK, 0.5); for (const k of w > 2.4 ? [-0.28, 0.28] : [0]) { downlight(f, u + k * w, top, roof * 0.55); f.c.glow.halo(f, u + k * w, top - 0.2, 1.5, 0xffe4bc, 0.03, 0.2); }
}

// A glass lobby behind columns, with an entrance in the middle of the main front. On top of a podium there is no way in from the street.
function lobby(f, h, look, slab, way) {
  const W = f.len; const m = Math.max(1, Math.round(W / 5)); const cw = W / m; const glass = { ...look, color: 0x5c5a56, cloth: STONE, w: cw - 0.7, h: h - 0.75, lift: -0.06, across: 3, up: 1, transom: 0.76, above: 3, apron: 0, room: 4, share: 1, drape: 0, deep: 0.35, joints: false };
  for (let k = 0; k < m; k++) if (way && k === m >> 1) entrance(f, (k + 0.5) * cw, cw, h, glass, { roof: 1.7, n: 1 + (look.seed % 98) }); else f.patch(k * cw, 0, (k + 1) * cw, h, glass);
  for (let k = 0; k <= m; k++) f.box(f.c.big, Math.min(W - 0.5, Math.max(0, k * cw - 0.25)), 0, 0, Math.min(W, Math.max(0.5, k * cw + 0.25)), h, 0.4, slab, BACK | BOTTOM, 0.6, 0.85); band(f, h - 0.3, 0.45, 0.45, slab);
}

export function apartments(c, b, rng) {
  const F = faces(c, b); const brick = BRICKISH(b.color); const color = near(rng, b.color, 0.08); const kind = rng.pick(brick ? ['modern', 'modern', 'gallery'] : ['panels', 'panels', 'gallery', 'modern']); const accent = rng.pick(PANELS); const frame = kind === 'modern' ? DARK : rng.pick([0xdedbd0, 0xe6e4da, 0x4a5054]);
  const ground = b.shop ? STOREY : 3.3; const head = 0.75; const n = Math.max(1, Math.round((b.h - ground - head) / 2.85)); const fh = (b.h - ground - head) / n; const roof = b.h - head;
  const look = { ...LOOK, color, seed: b.seed, cloth: brick ? BRICK : kind === 'modern' ? CLOTH.PLASTER : CONCRETE, frame, trim: 0xb4b0a4, wood: 0.06, bar: 0.03, deep: 0.12, eaves: 0.3, room: 0, share: 1, lintel: 0, drape: 1, joints: !brick && kind !== 'modern' };
  const slab = stone(kind === 'modern' ? 0xb8b4a8 : 0xa8a59a); const dice = life(b); const cap = skin(blend(color, 0x9a978e, 0.5), CONCRETE, 0.9);
  F.forEach((f, i) => {
    const W = f.len; const type = b.walls[i]; if (type === 'party' || W < 3) { f.patch(0, 0, W, b.h, blank(look)); return; }
    f.patch(0, roof, W, b.h, blank(look));
    if (type === 'side' || (type === 'street' && i !== b.front && W < 14)) {
      // End wall: two columns of windows, and some of its panels have a colour.
      const m = Math.max(3, Math.round(W / 3.2)); const k = b.seed % m; const l = (k + 1 + ((b.seed >> 3) % (m - 1))) % m; const paint = brick ? tint(color, 0.8) : blend(color, accent, 0.42); const wide = from({ ...look, w: 1.6, h: 1.4, across: 2, transom: 0 }, fh, 0.9); const small = from({ ...look, w: 0.75, h: 1, across: 1, transom: 0 }, fh, 1.3);
      const hue = [(j) => j === l, (j, r) => r % 2 === 0, (j, r) => (j + r) % m === 0, (j, r) => j !== k && r % 3 === 1][(b.seed >> 5) % 4]; const art = b.arts?.[i]; if (art) { f.patch(0, ground, W, roof, blank(look)); mural(f, art, 0.3, 2.9, W - 0.3, b.h - 0.4, look.cloth, b.seed % 2 === 0); } else for (let r = 0; r < n; r++) storey(f, ground + fh * r, ground + fh * (r + 1), row(m, (j) => ({ ...(j === k ? wide : j === l ? small : blank(look)), color: hue(j, r) ? paint : color }))); f.patch(0, 0, W, ground, blank(look)); if (b.y < 1) number(f, 1 + (b.seed % 60), 0.8, 0.8, 1.7, look.cloth, ink(color)); if (dice.chance(0.6)) scrawl(f, 3.2, W - 0.4, 0.3, look.cloth, dice); return;
    }
    const main = i === b.front; const m = Math.max(2, Math.round(W / 3.3)); const cw = W / m; const core = main && m > 3 ? m >> 1 : -1; const h2 = fh - 0.36;
    const glass = from({ ...look, w: cw - 0.5, h: h2 - 0.1, across: 3, up: 1, transom: 0, sill: false }, fh, 0.12); const stairs = { ...look, w: cw * 0.42, h: fh - 0.25, across: 1, transom: 0.5, above: 1, room: 3, drape: 0, sill: false }; const strip = from({ ...look, w: cw - 0.24, h: h2, across: 3, up: 1, transom: 0.4, above: 3, apron: 1, trim: accent, sill: false }, fh, 0.12);
    const window_ = from({ ...look, w: 1.25, h: kind === 'modern' ? 2 : 1.45, across: 2, transom: 0 }, fh, kind === 'modern' ? 0.3 : 0.85); const v = (k) => ground + fh * k;
    if (kind === 'gallery') {
      // Front doors along open galleries; the living rooms are at the back.
      const door = doorway({ ...look, joints: false }, fh, 0.03, accent, { w: 0.95, h: 2.35, across: 1, up: 1, transom: 0.72, deep: 0.1 }); const kitchen = from({ ...look, w: cw - 1.1, h: 1.25, across: 2, transom: 0.7, above: 2 }, fh, 1);
      storey(f, ground, roof, row(m * 2, (j) => (main ? (j % 4 === 1 || j % 4 === 2 ? door : kitchen) : j % 2 ? window_ : { ...glass, w: cw / 2 - 0.2, across: 1 })), n);
      for (let k = 0; k <= n; k++) { f.box(c.big, 0, v(k) - 0.12, 0, W, v(k) + 0.06, 1.35, slab, BACK, 0.5, 0.8); if (k < n) f.rail([0.02, v(k) + 0.06, 1.3], [W - 0.02, v(k) + 0.06, 1.3], 1.02, main ? STEEL : skin(accent), main ? 3 : 0); }
      for (let u = 0; u <= W + 0.1; u += W / Math.max(1, Math.round(W / 6.6))) { const x = Math.min(u, W - 0.2); f.box(c.big, x, ground - 0.12, 1.08, x + 0.2, roof + 0.3, 1.28, slab, 0, 0.75, 0.9); }
      f.box(c.big, 0, roof - 0.05, 0, W, roof + 0.3, 1.5, slab, BACK, 0.5);
      // Mats, bicycles and plants beside the front doors.
      if (main) for (let k = 0; k < n; k++) for (let j = 1; j < m * 2; j++) { if (j % 4 !== 1 && j % 4 !== 2) continue; const u = (j + 0.5) * (cw / 2); const y = v(k) + 0.06; const r = dice.next(); if (r < 0.5) f.box(c.small, u - 0.32, y, 0.08, u + 0.32, y + 0.02, 0.5, stone(dice.pick([0x4a3a2c, 0x2f3436, 0x6a3a30])), BACK | BOTTOM); if (r < 0.28) bicycle(f, u + (j % 4 === 1 ? -1.35 : 1.35), y, dice); else if (r > 0.72) planter(f, u + (j % 4 === 1 ? -0.75 : 0.75), 0.34, dice, y, 0.42, 0.36); }
    } else {
      // Balconies in columns; which bays get one depends on the seed.
      const has = (j) => j !== core && (kind === 'modern' ? (j + b.seed) % 3 !== 0 : (j + (b.seed & 1)) % 2 === 0); const deep = kind === 'modern' && b.seed % 3 === 0; const loggia = { ...glass, w: cw - 0.4, h: fh - 0.42, deep: 0.95, across: 2, shelter: 0.3 };
      storey(f, ground, roof, row(m, (j) => (j === core ? stairs : has(j) ? (deep ? loggia : glass) : kind === 'modern' ? window_ : strip)), n);
      const rail = kind === 'modern' ? GLAZED : IRON;
      for (let j = 0; j < m; j++) if (has(j)) { const [a, e] = [j * cw + 0.12, (j + 1) * cw - 0.12]; for (let k = 0; k < n; k++) { if (deep) { f.rail([a + 0.08, v(k) + 0.2, 0.02], [e - 0.08, v(k) + 0.2, 0.02], 1, rail, 5); continue; } const out = 1.3; f.box(c.big, a, v(k) - 0.1, 0, e, v(k) + 0.08, out, slab, BACK, 0.45, 0.8);
        if (kind === 'panels') { f.box(c.big, a, v(k) + 0.08, out - 0.07, e, v(k) + 0.95, out, skin((k + j) % 3 ? accent : 0xd4d0c4, PLAIN, 0.6), 0, 0.85); for (const x of [a, e - 0.05]) f.box(c.big, x, v(k) + 0.08, 0, x + 0.05, v(k) + 0.95, out - 0.07, slab, BACK, 0.7); f.box(c.small, a, v(k) + 1.02, out - 0.05, e, v(k) + 1.06, out - 0.01, STEEL, 0); } else { f.rail([a + 0.03, v(k) + 0.08, out - 0.04], [e - 0.03, v(k) + 0.08, out - 0.04], 1, rail, 5); f.rail([a + 0.03, v(k) + 0.08, 0], [a + 0.03, v(k) + 0.08, out - 0.04], 1, rail, 5); f.rail([e - 0.03, v(k) + 0.08, out - 0.04], [e - 0.03, v(k) + 0.08, 0], 1, rail, 5); }
        if (rng.chance(0.3)) planter(f, a + rng.range(0.6, 1.2), 0.5, rng, v(k) + 0.08, out - 0.32, 0.4);
        const y = v(k) + 0.08; const r = dice.next(); if (r < 0.24) washing(f, [a + 0.2, y + 2.1, out * 0.6], [e - 0.2, y + 2.1, out * 0.6], 0.96, y); else if (r < 0.32) parasol(f, (a + e) / 2 + 0.3, y, out * 0.55, dice); if (sees(f) && dice.chance(0.16)) dish(f, e - 0.35, y + 1.45, out + 0.02, dice, false); } }
      if (kind === 'panels' && core < 0) for (let k = 0; k <= n; k++) band(f, v(k) - 0.06, 0.12, 0.05, slab);
    }
    if (core >= 0) for (const u of [core * cw, (core + 1) * cw]) f.box(c.big, u - 0.12, ground - 0.1, 0, u + 0.12, b.h + 0.25, 0.45, kind === 'modern' ? slab : skin(accent, CONCRETE), BACK, 0.8);
    // The ground floor holds shops, or an entrance between storerooms.
    if (b.shop) { parade(f, i, b, { pier: slab }); return; }
    const store = { ...look, color: brick ? tint(color, 0.8) : 0x7f7d76, cloth: brick ? BRICK : CONCRETE, joints: !brick, w: cw - 0.8, h: 0.62, across: 3, transom: 0, lift: 0.7, room: 5, drape: 0, eaves: 0.5, sill: false }; const dk = core >= 0 ? core : 0; const cells = row(m, () => store); const way = main && b.y < 1;
    if (way) { if (dk) f.patch(0, 0, dk * cw, ground, store, dk); if (dk < m - 1) f.patch((dk + 1) * cw, 0, W, ground, store, m - dk - 1); entrance(f, (dk + 0.5) * cw, cw, ground, store, { n: 1 + (b.seed % 98) }); planter(f, (dk + 1.5) * cw, 1.2, rng, 0.12, 0.55, 0.5); for (let k = 0; k < 4; k++) if (rng.chance(0.6)) bicycle(f, (dk - 0.4 - k * 0.6) * cw, 0.12, rng); } else storey(f, 0, ground, cells);
    band(f, 0, 0.5, 0.05, stone(0x62605a), 0, way ? dk * cw : W); if (way) band(f, 0, 0.5, 0.05, stone(0x62605a), (dk + 1) * cw, W);
  });
  const top = flat(c, b, { ...look, cloth: brick ? BRICK : CONCRETE }, { cap }); if (top) clutter(c, b, top, rng, { lift: true, machines: 1, solar: rng.chance(0.4), rail: rng.chance(0.4) });
}

export function offices(c, b, rng) {
  const F = faces(c, b); const color = near(rng, b.color, 0.08); const kind = rng.pick(['strips', 'fins', 'grid', 'fins']); const ground = b.shop ? STOREY : b.y < 1 || b.h > 12 ? 4 : 0; const head = 1; const n = Math.max(1, Math.round((b.h - ground - head) / 3.5)); const fh = (b.h - ground - head) / n; const roof = b.h - head;
  const look = { ...LOOK, color, seed: b.seed, cloth: CONCRETE, frame: rng.pick([DARK, 0x3a4246, 0x5a4a3a]), trim: 0xa8a59a, wood: 0.05, bar: 0.03, deep: 0.2, eaves: 0.3, room: 2, share: 1, drape: 2, sill: false, lintel: 0, joints: true, transom: 0 }; const slab = skin(color, CONCRETE, 0.9);
  F.forEach((f, i) => {
    const W = f.len; const type = b.walls[i]; if (type === 'party' || W < 2.5) { f.patch(0, 0, W, b.h, blank(look)); return; } const main = i === b.front; f.patch(0, roof, W, b.h, blank(look));
    if (kind === 'strips') { const m = Math.max(1, Math.round(W / 7)); const cw = W / m; f.patch(0, ground, W, roof, from({ ...look, w: cw - 0.02, h: 1.8, across: Math.min(15, Math.round(cw / 1.4)), shelter: 0.2 }, fh, 0.95), m, n); for (let k = 0; k <= n; k++) f.box(c.big, 0, ground + fh * k - 0.2, 0, W, ground + fh * k + 0.06, 0.24, slab, BACK, 0.6); }
    else {
      const m = Math.max(1, Math.round(W / (kind === 'fins' ? 1.9 : 2.9))); const cw = W / m; const deep = kind === 'grid'; f.patch(0, ground, W, roof, from({ ...look, w: cw - (deep ? 0.75 : 0.3), h: deep ? 2.35 : fh - 0.12, across: deep ? 2 : 1, transom: deep ? 0 : 0.3, apron: deep ? 0 : 1, trim: deep ? look.trim : tint(color, 0.55), deep: deep ? 0.5 : 0.1, share: deep ? 1 : 2, joints: deep }, fh, deep ? 0.6 : 0.06), m, n);
      if (!deep) { for (let k = 0; k <= m; k++) f.box(c.big, Math.min(W - 0.24, Math.max(0, k * cw - 0.12)), ground - 0.1, 0, Math.min(W, Math.max(0.24, k * cw + 0.12)), roof + 0.4, 0.42, slab, BACK, 0.75, 0.95); for (let k = 0; k <= n; k += n) band(f, ground + fh * k - 0.16, 0.34, 0.5, slab); }
      else for (let k = 0; k <= n; k += 2) band(f, ground + fh * k - 0.1, 0.2, 0.09, slab);
    }
    if (b.shop) { parade(f, i, b, { pier: slab, goes: (j) => b.walls[j] !== 'party' && F[j].len >= 2.5 }); return; }
    if (ground) lobby(f, ground, look, slab, main && b.y < 1);
  });
  underside(c, b);
  const top = flat(c, b, look, { cap: skin(tint(color, 0.9), CONCRETE, 0.9), low: b.capped ? 0.05 : 0.5 }); if (!top || b.capped) return; const edge = b.h > 14 ? 3 : 2.2; const room = shrink(b.poly, edge + 1.6) && shrink(b.poly, edge);
  if (room) { const d = { ...b, poly: room, y: b.y + b.h - 0.5, h: 3 }; const metal = { ...look, cloth: RIBBED, color: 0x747c7e, w: 0 }; room.forEach((p, i) => { const f = new Face(c, p, room[(i + 1) % room.length], d.y, 3); f.patch(0, 0, f.len, 3, metal); }); const r = flat(c, d, metal, { cap: LEAD, low: 0.2 }); if (r) clutter(c, d, r, rng, { machines: 2 }); if (d.y > HIGH) warn(c, room, d.y + 2.8, rng.range(4, 8)); } else clutter(c, b, top, rng, { machines: 3, lift: b.h > 12, rail: rng.chance(0.5) });
}

// What another part of the building stands on ends in a plain edge; what sticks out over the part below has an underside.
const underside = (c, b) => b.y > 1 && c.big.poly(b.poly.map(([x, z]) => [x, b.y, z]), skin(0x8a8f90, PLAIN, 0.7), 0.6);

export function tower(c, b, rng) {
  const color = b.color; const foot = b.y < 1 ? STOREY : 0; const tall = b.h - foot; underside(c, b); const n = Math.max(1, Math.round(tall / 3.6)); const kind = rng.pick(['fins', 'ledges', 'grid', 'fins']); const metal = skin(rng.pick([0xb8bcbc, 0x8a9296, 0x3a4246, 0xc8c2b0]), PLAIN, 0.35, 0.6); const deep = tall / n;
  const look = { ...LOOK, color: 0x3a4246, cloth: PLAIN, seed: b.seed, frame: rng.pick([0x2a3034, 0x8a9296, 0x3a4246]), trim: color, across: 1, up: 1, transom: 0.27, above: 1, apron: 2, wood: 0.035, bar: 0.02, deep: 0.04, room: 2, share: 4, drape: 2, sill: false, lintel: 0, eaves: 0 };
  const parts = !b.capped && b.h > 44 && rng.chance(0.65) && inset(b.poly, 2.2) ? [[b.poly, 0, Math.round(n * rng.range(0.55, 0.8))], [inset(b.poly, 2.2), 0, n]] : [[b.poly, 0, n]]; if (parts[1]) parts[1][1] = parts[0][2];
  // In a street the ground floor is a shop or a lobby, and the walls against the neighbours are closed.
  if (foot) faces(c, b).forEach((f, i, F) => { const open = (j) => b.walls[j] !== 'party' && F[j].len >= 2.5; if (!open(i)) f.patch(0, 0, f.len, foot, { ...blank(look), cloth: CONCRETE, color: 0x8a8c88 }); else if (b.shop) parade(f, i, b, { pier: skin(0x9a9c98, CONCRETE, 0.9), goes: open }); else lobby(f, foot, look, skin(0x9a9c98, CONCRETE, 0.9), i === b.front); });
  parts.forEach(([poly, n0, n1], k) => {
    const y = b.y + foot + n0 * deep; const h = (n1 - n0) * deep; const last = !b.capped && k === parts.length - 1; const crown = b.capped ? 0.3 : last ? rng.range(2.2, 4.6) : 1.1;
    poly.forEach((p, i) => {
      const f = new Face(c, p, poly[(i + 1) % poly.length], y, h); const W = f.len; const m = Math.max(1, Math.round(W / 1.5)); const cw = W / m;
      if (foot && b.walls[i] === 'party') { f.patch(0, 0, W, h + crown, { ...blank(look), cloth: CONCRETE, color: 0x8a8c88 }); return; }
      f.patch(0, 0, W, h, { ...look, w: cw, h: deep }, m, n1 - n0);
      if (kind === 'fins') for (let j = 0; j <= m; j += 2) f.box(c.big, Math.min(W - 0.05, j * cw) - 0.06, 0, 0, Math.min(W - 0.05, j * cw) + 0.06, h + crown, 0.28, metal, BACK | BOTTOM);
      else if (kind === 'ledges') for (let j = 0; j <= n1 - n0; j++) f.box(c.big, -0.05, j * deep - 0.07, 0, W + 0.05, j * deep + 0.07, 0.34, metal, BACK, 0.7);
      else { for (let j = 0; j <= m; j += 4) f.box(c.big, Math.min(W - 0.12, j * cw) - 0.12, 0, 0, Math.min(W - 0.12, j * cw) + 0.12, h, 0.2, metal, BACK | BOTTOM); for (let j = 0; j <= n1 - n0; j += 4) f.box(c.big, 0, j * deep - 0.16, 0, W, j * deep + 0.16, 0.16, metal, BACK); }
      // The skin runs on above the roof and ends in a rail that is lit at night.
      f.box(c.big, 0, h, -0.12, W, h + crown - 0.25, 0, skin(tint(color, 0.8), PLAIN, 0.12, 0.3), TOP | BOTTOM, 1); f.box(c.big, -0.1, h + crown - 0.25, -0.25, W + 0.1, h + crown, 0.3, metal, 0, 0.8); if (last) f.box(c.big, 0.2, h + crown - 0.34, 0.05, W - 0.2, h + crown - 0.25, 0.2, skin(rng.chance(0.5) ? 0xbfe0ff : 0xffd8a0, PLAIN, 0.4, 0, -2.6), BACK | TOP);
    });
    c.big.poly([...poly].reverse().map(([x, z]) => [x, y + h, z]), skin(0x55575a, CLOTH.GRAVEL, 0.95)); if (last) { clutter(c, b, { poly, y: y + h }, rng, { lift: true, machines: 3 }); if (y + h > HIGH) warn(c, poly, y + h + 2.9, rng.range(8, 16)); }
  });
}

// A roof over the pavement along every wall that people walk by.
function canopy(c, b, v0, v1, out, s) {
  const n = b.poly.length; const open = b.walls.map((w) => w === 'street' || w === 'side'); const edge = inset(b.poly, open.map((o) => (o ? -out : 0))) ?? b.poly; const [y0, y1] = [b.y + v0, b.y + v1]; const at = ([x, z], y) => [x, y, z];
  open.forEach((o, i) => {
    if (!o) return; const j = (i + 1) % n; const [P, Q, A, B] = [b.poly[i], b.poly[j], edge[i], edge[j]];
    c.big.poly([at(B, y1), at(A, y1), at(P, y1), at(Q, y1)], s); c.big.poly([at(Q, y0), at(P, y0), at(A, y0), at(B, y0)], SOFFIT, 0.8); c.big.poly([at(B, y0), at(A, y0), at(A, y1), at(B, y1)], s);
    if (!open[(i + n - 1) % n]) c.big.poly([at(A, y0), at(P, y0), at(P, y1), at(A, y1)], s); if (!open[j]) c.big.poly([at(Q, y0), at(B, y0), at(B, y1), at(Q, y1)], s);
  });
}

// What carries the name board of a podium: a square pillar with bevelled edges or a round column, on a dark foot and with a slab on top.
function column(f, u, round, s) {
  const { big, small } = f.c; const [w, foot] = [0.27, stone(0x4a4c4c)]; f.box(big, u - 0.25, 0, 0, u + 0.25, 0.24, w + 0.25, foot, BACK | BOTTOM, 0.7); f.box(big, u - 0.25, GLASS - 0.2, 0, u + 0.25, GLASS - 0.07, w + 0.25, s, BACK, 0.75);
  if (round) { f.post(big, u, 0.24, w, 0.18, 0.17, GLASS - 0.44, 20, s, false); f.post(small, u, 0.24, w, 0.225, 0.185, 0.08, 20, s, false); f.post(small, u, GLASS - 0.29, w, 0.175, 0.23, 0.09, 20, s, false); return; }
  const [r, e] = [0.2, 0.155]; const P = [[r, -e], [r, e], [e, r], [-e, r], [-r, e], [-r, -e]]; for (let i = 1; i < P.length; i++) { const [a, d] = [P[i - 1], P[i]]; f.poly(big, [[u + d[0], 0.24, w + d[1]], [u + a[0], 0.24, w + a[1]], [u + a[0], GLASS - 0.2, w + a[1]], [u + d[0], GLASS - 0.2, w + d[1]]], s, 0.9); }
}

export function podium(c, b, rng) {
  const color = near(rng, b.color, 0.08); const F = faces(c, b); const look = { ...LOOK, color, seed: b.seed, cloth: STONE, w: 0, frame: DARK, trim: 0xa8a59a, eaves: 0.3 }; const s = skin(tint(blend(color, 0xbdb6a6, 0.85), 1.2), STONE, 0.7);
  const open = (i) => b.walls[i] !== 'party' && b.walls[i] !== 'back' && F[i].len >= 1.6;
  F.forEach((f, i) => {
    const W = f.len; if (!open(i)) { f.patch(0, 0, W, b.h, blank(look)); return; } const low = STOREY; const m = bays(W); const cw = W / m;
    parade(f, i, b, { change: { awning: null, modern: true }, height: low, columns: true, way: W > 3, goes: open });
    if (b.h > 6) { f.patch(0, low, W, b.h, { ...look, w: cw - 0.9, h: b.h - low - 1.1, lift: -0.05, across: 4, transom: 0, wood: 0.05, deep: 0.25, room: 2, share: 1, drape: 0, sill: false, lintel: 0 }, m); for (let k = 0; k <= m; k++) f.box(c.big, Math.min(W - 0.4, Math.max(0, k * cw - 0.2)), low + 0.2, 0, Math.min(W, Math.max(0.4, k * cw + 0.2)), b.h, 0.22, s, BACK); } else if (b.h > low + 0.05) f.patch(0, low, W, b.h, look);
    // Lamps in the roof over the pavement, and columns under the name board.
    for (let k = 0; k < m * 2; k++) { const u = ((k + 0.5) / m / 2) * W; downlight(f, u, low, 1.05, b.kind.warm); c.glow.halo(f, u, low - 0.04, 1.3, b.kind.warm, DEPTH + 0.02, 0); } band(f, b.h - 0.3, 0.36, 0.14, s); if (W > 3) for (let k = 0; k <= m; k++) column(f, Math.min(W - 0.26, Math.max(0.26, k * cw)), b.seed % 3 === 0, s);
  });
  canopy(c, b, STOREY, STOREY + 0.24, 1.7, wood(0x34393c));
  const top = flat(c, b, look, { floor: skin(0x77756e, STONE, 0.9), low: 0.05 }); if (top) { const f = b.walls.map((w, i) => (w === 'party' ? -1 : i)).filter((i) => i >= 0); for (const i of f) { const p = top.poly[i]; const q = top.poly[(i + 1) % top.poly.length]; c.iron.sheet(p[0], b.y + b.h, p[1], q[0], b.y + b.h, q[1], 0.75, STEEL, 5); } }
}

export function shed(c, b, rng) {
  const dice = life(b); let word = b.seed % 8; const F = faces(c, b); const color = near(rng, b.color, 0.08); const look = { ...LOOK, color, seed: b.seed, cloth: RIBBED, w: 0, frame: 0x2f3638, trim: tint(color, 0.55), eaves: 0.25, sill: false, lintel: 0, room: 5, drape: 0, share: 1 }; const low = { ...look, eaves: 0 }; const paint = rng.pick([0xb04a2c, 0x2f5a7a, 0x3a4a42, 0xc8a03a, 0x8a9094]); const edge = skin(tint(color, 0.6), PLAIN, 0.5, 0.3);
  F.forEach((f, i) => {
    const W = f.len; const kind = b.walls[i]; const H = b.h; const foot = (u0, u1) => band(f, 0, 0.9, 0.05, skin(0x7a7872, CONCRETE, 0.9), u0, u1); if (kind === 'party' || W < 5) { f.patch(0, 0, W, H, look); return; } const main = i === b.front; const board = b.boards.find((o) => o.side === i)?.v ?? Infinity; const tall = Math.min(4.4, H - 2.3, board - 0.75); const m = Math.max(1, Math.round(W / 6.6)); const cw = W / m; const door = { ...low, w: Math.min(4.2, cw - 1.6), h: tall, across: 1, up: 9, transom: 1, above: 1, apron: 1, trim: paint, wood: 0.12, bar: 0.012, deep: 0.3 }; const lintel = tall + 0.55; const line = board < H ? H : Math.max(H - 2, lintel); let first = true; // a board takes the place of the high windows
    for (let k = 0; k < m; k++) {
      const [a, e] = [k * cw, (k + 1) * cw]; const gate = main || kind === 'street' ? k % 2 === (b.seed & 1) || m === 1 : k === m - 1; const u = (a + e) / 2;
      if (gate) { if (line > lintel) f.patch(a, lintel, e, line, low); f.patch(a, 0, e, lintel, from(door, lintel, 0.05)); foot(a, u - door.w / 2 - 0.24); foot(u + door.w / 2 + 0.24, e); for (const s of [-1, 1]) { const x = u + s * (door.w / 2 + 0.12); f.box(c.big, x - 0.12, 0, 0, x + 0.12, tall + 0.1, 0.1, edge, BACK); f.post(c.small, x + s * 0.34, 0, 0.26, 0.08, 0.08, 0.95, 9, skin(0xb08c2a, PLAIN, 0.55)); f.post(c.small, x + s * 0.34, 0.62, 0.26, 0.083, 0.083, 0.16, 9, IRON, false); } f.box(c.big, u - door.w / 2 - 0.3, tall + 0.1, 0, u + door.w / 2 + 0.3, tall + 0.5, 0.32, edge, BACK, 0.7); { const x = u - door.w / 2 - 1.25; f.box(c.small, x, 2.05, 0, x + 0.8, 2.75, 0.03, wood(0xd8d4c4)); f.box(c.small, x + 0.03, 2.52, 0.03, x + 0.77, 2.72, 0.04, wood(paint), BACK | BOTTOM); for (const [y, l] of [[2.4, 0.6], [2.29, 0.45], [2.18, 0.54]]) f.box(c.small, x + 0.08, y, 0.03, x + 0.08 + l, y + 0.045, 0.04, wood(DARK), 63 - FRONT); } lantern(f, u, tall + 0.85, 0.4); }
      else if (main && first) { first = false; const o = { ...low, room: 2, across: 2, transom: 0.7, above: 2, drape: 2 }; foot(a + 1.45, e); f.patch(a, 3, e, line, low); f.patch(a, 0, a + 1.8, 3, doorway(low, 3, 0.1, paint, { w: 1, h: 2.3, transom: 0, across: 1, up: 2, room: 5 })); f.patch(a + 1.8, 0, e, 3, from({ ...o, w: Math.min(2.6, cw - 2.4), h: 1.3 }, 3, 1.1)); doorSet(f, a + 0.9, 0.1, 1); lantern(f, a + 0.9, 2.75); number(f, 1 + (b.seed % 40), a + 1.9, 2.75, Math.min(1.9, line - 3, board - 2.95), RIBBED, ink(color)); }
      else { foot(a, e); f.patch(a, 0, e, line, low); if (dice.chance(0.4)) scrawl(f, a + 0.4, e - 0.4, 1, RIBBED, dice, (word = (word + 3) % 8)); }
    }
    const tag = Math.min(1.5, line - tall - 1.7, (W - 1) / 8); if (main && board > H && tag > 0.8) { name(f, b.seed, W / 2 - tag * 4, line - 0.3 - tag, tag, RIBBED, ink(color), 0.35); for (const k of [-3, -1, 1, 3]) lamp(f, W / 2 + k * tag, line - 0.22, 0); }
    if (line < H) f.patch(0, line, W, H, { ...look, w: cw - 0.5, h: 1.05, lift: 0.05, across: Math.min(15, Math.round(cw / 1.1)), transom: 0, wood: 0.05, deep: 0.08 }, m);
    f.box(c.big, -0.06, H - 0.12, 0, W + 0.06, H + 0.16, 0.22, edge, BACK, 0.7); for (const u of [0, W - 0.2]) f.box(c.big, u, 0, 0, u + 0.2, H, 0.07, edge, BACK); for (let k = 0; k <= m; k += 2) downpipe(f, Math.min(W - 0.4, Math.max(0.4, k * cw)), 0.1, H - 0.1, edge, 0.05);
  });
  if (b.roof === 'saw') { saw(c, { ...b, color }, skin(0x6e7678, RIBBED, 0.55, 0.4)); return; }
  const top = flat(c, b, look, { floor: skin(0x5c5e5e, CLOTH.FELT, 0.95), cap: edge }); if (top) clutter(c, b, top, rng, { machines: 1 });
}
