// What stands where in the street, by district: the city names places for benches, bins and stalls, this picks what suits the spot.
import { GOODS } from './goods.js';
import { HARD, QUAINT, aside, blockAt, doorstep, front, halve, lines } from './places.js';
import { CURB, POI, WATER_Y } from '../world/layout.js';
import { S } from '../world/surface.js';
import { makeRng } from '../core/util.js';

const CANVAS = [0xb8322a, 0x2f6b4a, 0x2b5f96, 0xba6a22, 0x8c2f52]; const CANE = [0xb98a50, 0x3d5c48, 0x8a3a2c, 0x2f4d66]; const PAINT = [0x6d5a43, 0x55614f, 0x7c6a52, 0x4a5b66, 0x84553c, 0x5f6a64];
const BOX = [0x6f7a74, 0x5d6b66, 0x8a8f8c, 0x55665c]; const SHEETS = [0x34503f, 0x676c6e, 0x4a6882, 0x59604c]; const HULLS = [0x2b4a66, 0x7c2f28, 0x3f5c48, 0xc8bfa8, 0x24302e, 0x8a7a5c];
const FOOD = /Bakkerij|Haring|Bami|Kaas|Tosti|Pannenkoek|Slagerij|Snoep|Caf|Koffie|Nachtwinkel/; // these shops have crates before them, and chalk boards: which one, see prints.js; all others have the last
const BOARDS = [[/Haring/, 3], [/Bakkerij/, 4], [/Slagerij/, 5], [/Caf|Koffie/, 1, 2], [/Tosti|Pannenkoek/, 0], [/./, 6]];

// trade: the shops, see places.js.
export function dress(city, add, fix, room, trade) {
  const rng = makeRng(31337); let stalls = 0;
  // On a bridge things stand on its deck, where cars leave them alone.
  const put = (kind, x, y, z, yaw, o) => { const h = city.groundHeight(x, z); return h > 0.05 ? add(kind, x, city.footHeight(x, z), z, yaw, { ...o, loose: false }) : add(kind, x, y, z, yaw, o); };
  const near = (x, z, yaw = 0) => { for (const d of [-4, -8, 0, 15, 22]) { const b = blockAt(city, x + Math.sin(yaw) * d, z + Math.cos(yaw) * d); if (b) return b.kind; } return 'none'; };
  // A round table with chairs and, for the look of it, a parasol, a little askew because two that stand corner to corner would touch. seats: angles of the chairs.
  const table = (x, z, yaw, seats, cane, shade = null) => {
    put('table', x, CURB, z, yaw, { size: 0.2 }); for (const s of seats) { const a = yaw + s + rng.range(-0.18, 0.18); const r = rng.range(0.6, 0.72); const [u, v] = [x + Math.sin(a) * r, z + Math.cos(a) * r]; room.take(u, v, 0.3); put('chair', u, CURB, v, a + Math.PI + rng.range(-0.25, 0.25), { color: cane }); }
    if (shade !== null) { const a = yaw + (seats[0] + seats[1]) / 2; put('parasol', x + Math.sin(a) * 0.7, CURB, z + Math.cos(a) * 0.7, yaw + rng.range(0.14, 0.26), { color: shade, tall: true }); }
  };
  for (const p of city.props) {
    const { x, z, yaw } = p; const kind = near(x, z, yaw);
    if (p.kind === 'bench') put(QUAINT.has(kind) ? 'bench' : 'slab', x, CURB, z, yaw, { size: 0.5, color: rng.pick(QUAINT.has(kind) ? [0xffffff, 0xe8dccb, 0xd8d0c4] : [0xe6dac8, 0xcfc4b4, 0xb9b0a4]) });
    else if (p.kind === 'bin') put('bin', x, CURB, z, yaw, { color: QUAINT.has(kind) ? 0x24402f : HARD.has(kind) ? 0xc8791c : 0x4d5a60, print: ['sticker:0', `sticker:${rng.int(0, 4)}`] });
    else if (p.kind === 'bollard') put(city.wet.at(x, z) > -2.2 && city.groundHeight(x, z) === 0 ? 'mooring' : QUAINT.has(kind) ? 'iron' : 'steel', x, CURB, z, yaw + rng.range(-0.4, 0.4));
    else if (p.kind === 'rack') { if (city.signals.every((q) => Math.hypot(q.x - x, q.z - z) > 2.6)) put('hoops', x, CURB, z, yaw, { size: 0.3 }); }
    else if (p.kind === 'table') { if (!trade.some((q) => { const [a, b] = doorstep(q, 0); return q.door !== null && Math.hypot(a - x, b - z) < 2; })) table(x, z, yaw, [0.4, 2.5, 4.6], rng.pick(CANE), rng.pick(CANVAS)); } // one before the door of a shop is left out
    else if (p.kind === 'stall') { const i = stalls++; put('stall', x, CURB, z, yaw, { loose: false, color: CANVAS[(i * 3) % 5] }); put(Object.keys(GOODS)[i % 5], x, CURB, z, yaw, { loose: false }); }
    else if (p.kind === 'shed') put(rng.chance(0.6) ? 'shed' : 'lean', x, CURB, z, yaw, { loose: false, color: rng.pick(PAINT), scale: city.props.some((q) => q !== p && q.kind === 'shed' && Math.hypot(q.x - x, q.z - z) < 3.35) ? 0.92 : 1 }); // two of them stand so close together that their roofs would touch
  }
  // A lit case with a poster on both sides.
  const panel = (x, z, yaw, size) => { const o = put('panel', x, CURB, z, yaw, { size, tall: true }); for (const j of [0, 1]) fix(o, 'poster', 0, 1.32, j ? -0.088 : 0.088, j * Math.PI, { print: ['ad:0', `ad:${rng.int(0, 5)}`] }); };
  // ---- along the kerb, between the lamps and trees and out of the way of who walks there ----
  const open = (x, z, r) => city.groundHeight(x, z) === 0 && room.free(x, z, r); const pave = (x, z) => { const q = city.surface(x, z); return q === S.WALK || q === S.PLAZA; };
  const food = trade.filter((q) => FOOD.test(q.s.text));
  for (const e of city.edges) {
    if (e.street.kind === 'track' || e.bridge || e.len < 30) continue; let post = rng.range(10, 120);
    for (const side of [-1, 1]) for (let s = e.cut[0] + 12; s < e.len - e.cut[1] - 12; s += 3.5) {
      const p = e.path.at(s, side * (e.half + 0.52)); if (city.surface(p.x, p.z) !== S.WALK || !open(p.x, p.z, 1.5)) continue; const out = Math.atan2(-p.dz * side, p.dx * side); const kind = near(p.x, p.z, out + Math.PI); const old = QUAINT.has(kind); const hard = HARD.has(kind); const r = rng.next(); post -= 3.5; const set = (name, yaw, o) => { room.take(p.x, p.z); return put(name, p.x, CURB, p.z, yaw, o); };
      if (post < 0 && !hard) { set('post', out, { size: 0.2 }); post = rng.range(220, 380); } else if (r < 0.035) set('cabinet', out, { size: 0.35, color: rng.pick(BOX), print: ['tag:0', `tag:${rng.int(0, 3)}`] });
      else if (r < 0.06 && !hard && e.half < 7) set('meter', out); else if (r < 0.072 && !old) set('hydrant', out + Math.PI); else if (r < 0.085 && e.half > 6 && kind !== 'none' && !hard) { room.take(p.x, p.z); panel(p.x, p.z, out, 0.35); }
      else if (r < 0.1 && (hard || kind === 'markt')) set(rng.pick(['pallets', 'crates']), out + rng.range(-0.2, 0.2)); else if (r < 0.17 && food.some(({ s: q }) => Math.hypot(q.x - p.x, q.z - p.z) < 7)) set('crates', out + rng.range(-0.3, 0.3));
      else if (r < 0.26 && kind === 'centrum') set('trough', out, { size: 0.3 });
    }
  }
  // ---- terraces before the cafes, against the front, with a trough at either end where the shop has no things of its own; tubs beside the door of a cafe without one ----
  let bare = 0;
  for (const { s, l, door } of trade) {
    if (!/Caf|Koffie|Tosti|Pannenkoek/.test(s.text)) continue; let seated = 0; const c = Math.sin(s.yaw); const d = Math.cos(s.yaw); const cane = rng.pick(CANE); const at = (u, v) => [s.x + d * u + c * v, s.z - c * u + d * v]; const deep = city.front.at(...at(0, 6)) < -5 && city.surface(...at(0, 6)) === S.PLAZA;
    // Tables on either side of the door; a narrow front has room for one in the middle, or none.
    const step = deep ? 2.5 : 2.2; const along = door === null ? (l > 5.4 ? [0] : []) : [0, 1, 2].flatMap((i) => [door + 1.95 + i * step, door - 1.95 - i * step]).filter((u) => Math.abs(u) < Math.min(4.5, l / 2 - 1.4));
    for (const v of deep ? [0.95, 3.1] : [0.86]) for (const u of along) {
      const [x, z] = at(u, v); if (!pave(x, z) || city.kerb.at(x, z) < 3.12 || !open(x, z, 0.75)) continue; room.take(x, z, 0.4); seated++;
      table(x, z, s.yaw, v > 2 ? [0.6, 2.2, 4.4] : [Math.PI / 2, -Math.PI / 2], cane, v > 2 && Math.round(u * 2) % 2 === 0 ? CANVAS[Math.abs(Math.round(s.x)) % 5] : null);
    }
    if (l > 13.8) for (const u of [-5.3, 5.3]) { const [x, z] = at(u, 0.75); if (!pave(x, z) || city.kerb.at(x, z) < 3.1 || city.front.at(x, z) > -0.45 || !open(x, z, 0.8)) continue; room.take(x, z, 0.3); put('trough', x, CURB, z, s.yaw + Math.PI / 2, { size: 0.2, scale: 0.8 }); }
    if (door === null || seated || bare++ % 2) continue; const pair = [-1.15, 1.15].map((d) => at(door + d, 0.42)); if (pair.every(([x, z]) => pave(x, z) && aside(city, x, z, 0.62) && open(x, z, 0.38))) for (const [x, z] of pair) { room.take(x, z, 0.3); put('tub', x, CURB, z, s.yaw, { size: 0.2, scale: 0.85, color: 0x6f7472 }); }
  }
  // At two shops in five what there is to eat today stands on a board by the door, turned to who comes along.
  food.forEach(({ s, door }, i) => {
    if (door === null || i % 5 > 1) return; const [, ...texts] = BOARDS.find(([re]) => re.test(s.text)); const [a, b] = [Math.cos(s.yaw), Math.sin(s.yaw)];
    for (const [d, v] of [[1.05, 0.5], [-1.05, 0.5], [1.05, 0.9], [-1.05, 0.9], [1.2, 1.7], [-1.2, 1.7]]) {
      const x = s.x + a * (door + d) + b * v; const z = s.z - b * (door + d) + a * v; if (!pave(x, z) || !aside(city, x, z, 0.62) || !open(x, z, 0.36)) continue;
      room.take(x, z, 0.3); put('chalk', x, CURB, z, s.yaw + Math.PI / 2 - Math.sign(d) * rng.range(0.2, 0.7), { size: 0.15, print: ['chalk:0', `chalk:${texts[i % texts.length]}`] }); break;
    }
  });
  // ---- squares: columns, bottle banks and lit cases, well away from kerb and front and from where the story has its scenes, and tubs in pairs on either side of a bench ----
  const clear = (x, z, r) => {
    if (Object.values(POI).some((p) => Math.hypot(p.x - x, p.z - z) < 18)) return false;
    for (let a = 0; a < 8; a++) { const q = city.surface(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r); if (q === S.BUILDING || q === S.WATER || q === S.YARD) return false; }
    return open(x, z, r);
  };
  const street = (x, z) => { const m = city.nearestEdge(x, z); return Math.atan2(m.x - x, m.z - z); }; // the way to face for looking at the street
  let k = 0;
  for (const b of city.blocks) {
    if (HARD.has(b.kind)) continue; let left = Math.min(4, Math.ceil((b.x1 - b.x0) / 32));
    for (let t = 0; t < 90 && left > 0; t++) {
      const x = rng.range(b.x0, b.x1); const z = rng.range(b.z0, b.z1); const e = city.kerb.at(x, z); if (city.surface(x, z) !== S.PLAZA || e < 3.7 || e > 7 || city.wet.at(x, z) > -3 || !clear(x, z, 2.2)) continue;
      const what = ['column', 'bank', 'panel'][k++ % 3]; room.take(x, z, 1); left--;
      if (what === 'panel') panel(x, z, street(x, z) + Math.PI / 2, 0.55); else put(what, x, CURB, z, street(x, z), { size: 0.55 });
    }
  }
  city.props.filter((p) => p.kind === 'bench').forEach((p, i) => {
    const at = [-1.6, 1.6].map((u) => [p.x + Math.cos(p.yaw) * u, p.z - Math.sin(p.yaw) * u]); if (i % 2 || !at.every(([x, z]) => pave(x, z) && city.kerb.at(x, z) > 0.8 && open(x, z, 0.45))) return;
    const color = [0x9a978e, 0x6f7472, 0xb0a48e][i % 3]; for (const [x, z] of at) { room.take(x, z, 0.3); put('tub', x, CURB, z, p.yaw, { size: 0.2, color }); }
  });
  // ---- the harbour: goods stacked at the corners of its sheds ----
  for (const b of city.buildings) {
    if (b.style !== 'shed') continue;
    b.poly.forEach((p, i) => {
      const q = b.poly[(i + 1) % b.poly.length]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 9 || rng.chance(0.35)) return; const ux = (q[0] - p[0]) / l; const uz = (q[1] - p[1]) / l;
      for (const [d, w] of [[1.1, 1.3], [3.2, 1.25]]) for (const n of [1, -1]) {
        const x = p[0] + ux * d - uz * w * n; const z = p[1] + uz * d + ux * w * n; const g = city.surface(x, z); if ([S.BUILDING, S.ROAD, S.WATER, S.BIKE].includes(g) || city.kerb.at(x, z) < 3.2 || !open(x, z, 1)) continue;
        room.take(x, z, 0.5); put(rng.pick(['pallets', 'drums', 'stack', 'crates', 'drums']), x, city.footHeight(x, z), z, Math.atan2(-uz, ux) + rng.range(-0.12, 0.12), { size: 0.3 });
      }
    });
  }
  // ---- the water's edge: life buoys on the quay, rowing boats along it, posts to moor at in the river ----
  const wet = halve(city.wet); const shore = (off) => lines(wet, off);
  for (const { path } of shore(-1.15)) for (let s = 21; s < path.len; s += 58) {
    const p = path.at(s); if (!pave(p.x, p.z) || !open(p.x, p.z, 1)) continue; const yaw = Math.atan2(-p.dz, p.dx); const back = city.wet.at(p.x + Math.sin(yaw), p.z + Math.cos(yaw)) > city.wet.at(p.x, p.z);
    room.take(p.x, p.z); put('buoy', p.x, CURB, p.z, yaw + (back ? Math.PI : 0));
  }
  const tide = makeRng(2024); for (const { path, closed } of shore(1.05)) { // dice of their own, so that the boats stay where they are when something in the street changes
    const canal = closed && path.len < 700; const straight = (p, q) => Math.abs(p.dx * q.dz - p.dz * q.dx) < 0.12;
    for (let s = 6; s < path.len - 4; s += canal ? tide.range(5, 15) : tide.range(35, 80)) {
      const p = path.at(s); if (!city.isWater(p.x, p.z) || !straight(p, path.at(s - 2.4)) || !straight(p, path.at(s + 2.4)) || !room.free(p.x, p.z, 2.6)) continue;
      // Not between a houseboat and the quay, where its gangway is, nor among the ships of the harbour.
      if (city.landmarks.some((l) => l.kind === 'houseboat' && Math.abs(l.x - p.x) < 14 && Math.abs(l.z - p.z) < 12) || (!canal && Math.abs(p.x) > 330)) continue;
      room.take(p.x, p.z, 2); const o = put(tide.chance(0.6) ? 'boat' : 'dinghy', p.x, WATER_Y, p.z, Math.atan2(p.dx, p.dz) + (tide.chance(0.5) ? Math.PI : 0) + tide.range(-0.05, 0.05), { loose: false, color: tide.pick(HULLS), roll: tide.range(-0.03, 0.03) });
      if (o.kind === 'boat') fix(o, 'cover', 0, 0, 0, 0, { color: tide.pick(SHEETS) });
    }
  }
  // Along the quays where ships load they stand in rows of four, except where the ship lies.
  for (const { path } of shore(5.5)) {
    if (path.len < 700) continue; const quay = (p) => [9, 16, 30, 45].some((d) => [1, -1].some((f) => { const [x, z] = [p.x + p.dz * d * f, p.z - p.dx * d * f]; return HARD.has(blockAt(city, x, z)?.kind) || (d < 12 && city.surface(x, z) === S.YARD); }));
    let n = 0; for (let s = 8; s < path.len; s += 13.5) { const p = path.at(s); if (!quay(p) || (p.z > 0 && p.x < -306) || !room.free(p.x, p.z, 7)) { n = 0; continue; } if (n++ % 6 < 4) put('dolphin', p.x, WATER_Y, p.z, Math.atan2(p.dx, p.dz) + tide.range(-0.3, 0.3), { loose: false }); }
  }
  // ---- work in progress: one scaffold on a wide street in either half of town, and three holes in the pavement ----
  for (const south of [false, true]) {
    const b = city.buildings.find((q) => { if (q.shop || !['house', 'brick', 'canal'].includes(q.style) || q.h < 8.4 || q.h > 15 || (q.z > 0) !== south) return false; const { x, z, l } = front(q); return l > 6.4 && l < 9 && city.nearestEdge(x, z)?.e.half > 6 && city.kerb.at(x, z) > 3.8; });
    if (!b) continue; const { x, z } = front(b); const yaw = street(x, z); put('scaffold', x + Math.sin(yaw) * 0.95, CURB, z + Math.cos(yaw) * 0.95, yaw, { loose: false });
  }
  for (const [X, Z] of [[60, -262], [30, 190], [-150, -230]]) {
    let best = null;
    for (let t = 0; t < 400; t++) {
      const x = X + rng.range(-50, 50); const z = Z + rng.range(-50, 50); const e = city.kerb.at(x, z); if (e < 4.3 || e > 8 || !pave(x, z) || city.wet.at(x, z) > -4 || !clear(x, z, 2.8)) continue;
      const d = Math.hypot(x - X, z - Z); if (!best || d < best.d) best = { x, z, d };
    }
    if (!best) continue; const { x, z } = best; const yaw = street(x, z); const at = (u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]; room.take(x, z, 2); put('dig', x, CURB, z, yaw, { size: 0.4 });
    for (const [u, v, a] of [[0, 0.98, 0], [0, -0.95, 0], [1.62, 0, Math.PI / 2], [-1.62, 0, Math.PI / 2]]) { const [px, pz] = at(u, v); const o = put('barrier', px, CURB, pz, yaw + a + rng.range(-0.08, 0.08), { size: 0.4 }); if (v > 0) { fix(o, 'pole', 0, 0, -0.053, 0, { scale: [1, 0.68, 1] }); fix(o, 'warn', 0, 1.42, -0.017, 0, { print: ['tram', 'works'] }); } }
    for (const [u, v] of [[2.25, 1.15], [-2.35, 1.05], [2.45, -0.95]]) { const [px, pz] = at(u, v); put('cone', px, CURB, pz, rng.range(0, 3)); }
  }
}
