// Road signs, street names on corners, signposts for cyclists and the sign at the edge of town.
import { K } from './finish.js';
import { ZINC, made, rounded, disc, soften } from './smith.js';
import { PLACES, SHAPES } from './prints.js';
import { OLD, blockAt, crossed } from './places.js';
import { CURB } from '../world/layout.js';
import { S } from '../world/surface.js';
import { makeRng } from '../core/util.js';

const PI = Math.PI; const BACK = made(0x9ba1a3, K.PAINT, 0.45, 0.4); const SIGN = made(0xffffff, K.SIGN + K.SHIFT, 0.34);
// A plate with a print over its whole front, its back at z = 0. w, h: the size of the print.
function plate(g, outline, w, h, q, s = SIGN, t = 0.004) { g.plate(outline, 0, t, BACK, { face: s, uv: (x, y) => [q.u0 + (q.u1 - q.u0) * (x / w + 0.5), q.v0 + (q.v1 - q.v0) * (y / h + 0.5)] }); }
const clamps = (g, y) => { if (g.fine) for (const k of y) g.board(0, k, -0.02, 0.09, 0.03, 0.03, ZINC, 0.003); };
const cell = (w, pts) => soften(pts.map(([x, y]) => [(x - 0.5) * w, (0.5 - y) * w]), 0.07 * w);
const post = (g, h) => { g.turn(0, 0, 0, [[0.055, 0], [0.055, 0.006], [0.034, 0.02]], ZINC, { seg: 12 }); g.turn(0, 0, 0, [[0.03, 0.01], [0.03, h - 0.02], [0.026, h], [0.001, h + 0.004]], ZINC, { seg: 12 }); };

export const SIGNS = {
  pole: { near: 36, far: 150, make(g, at) { post(g, 2.62); g.wrap(0, 0, 0.0308, 1.18, 1.25, 0.6, 0.07, at['sticker:0'], made(0xffffff, K.PRINT + K.SHIFT, 0.5)); } },
  high: { near: 40, far: 150, make: (g) => post(g, 3.3) },
  disc: { near: 45, far: 150, shadow: false, make(g, at) { plate(g, disc(0.3, g.fine ? 30 : 12), 0.6, 0.6, at.noentry); clamps(g, [-0.16, 0.12]); } }, square: { near: 45, far: 150, shadow: false, make(g, at) { plate(g, rounded(0.6, 0.6, 0.04), 0.6, 0.6, at.zebra); clamps(g, [-0.2, 0.17]); } },
  give: { near: 45, far: 150, shadow: false, make(g, at) { plate(g, cell(0.82, [[0.015, 0.88], [0.985, 0.88], [0.5, 0.06]].map(([x, y]) => [x, 0.94 - y]).reverse()), 0.82, 0.82, at.give, made(0xffffff, K.SIGN, 0.34)); clamps(g, [0.1, 0.28]); } }, warn: { near: 45, far: 150, shadow: false, make(g, at) { plate(g, cell(0.82, [[0.015, 0.92], [0.985, 0.92], [0.5, 0.1]]), 0.82, 0.82, at.tram); clamps(g, [-0.28, 0]); } },
  zone: { near: 45, far: 150, shadow: false, make(g, at) { plate(g, rounded(0.5, 0.625, 0.04), 0.5, 0.625, at.zone, made(0xffffff, K.SIGN, 0.34)); clamps(g, [-0.2, 0.17]); } },
  // The name of a street in white on blue enamel; print on the front, so two make a plate for both sides.
  name: { near: 50, far: 110, shadow: false, make(g, at) { plate(g, rounded(1, 0.2, 0.022), 1, 0.2, at['name:Regenboulevard'], made(0xffffff, K.PRINT + K.SHIFT, 0.18), 0.006); if (g.fine) for (const x of [-0.47, 0.47]) g.ball(x, 0, 0.006, 0.007, ZINC, { seg: 6, rows: 3 }); } },
  // Yellow pillar at the head of an island in the road, lit from within after dark.
  pillar: { near: 40, far: 150, make(g, at) {
    const y = made(0xe0ad18, K.PLASTIC, 0.35, 0, -1.2); g.board(0, 0, 0, 0.44, 0.06, 0.3, made(0x1b1d1f, K.PLASTIC, 0.7), 0.012); g.at(0, 0.54, 0, () => g.plate(rounded(0.36, 0.98, 0.1), -0.09, 0.09, y, { e: 0.018 }));
    g.board(0, 0.1, 0, 0.364, 0.1, 0.184, made(0x1b1d1f, K.PLASTIC, 0.7), 0.004);
    for (const s of [0, PI]) g.at(0, 0.82, 0, () => g.at(0, 0, 0.09, () => plate(g, disc(0.142, g.fine ? 28 : 12), 0.284, 0.284, at.keepright, made(0xffffff, K.PRINT, 0.3, 0, -1.6), 0.003)), s);
  } },
  finger: { near: 50, far: 110, shadow: false, make(g, at) { plate(g, rounded(0.95, 0.19, 0.02), 0.95, 0.19, at['way:0:0'], SIGN, 0.008); } },
  town: { near: 60, far: 280, shade: 0, make(g, at) { for (const x of [-0.45, 0.45]) g.at(x, 0, -0.05, () => post(g, 2.98)); // high enough to walk under it
    const blue = made(0x1b4f9c, K.PAINT, 0.35); const white = made(0xf1f0ea, K.PAINT, 0.35);
    // The skyline of the old town along the top: gables, the church and a tower block, in blue with a white edge.
    const roofs = [[0.8, 0.02], [0.8, 0.17], [0.62, 0.17], [0.62, 0.24], [0.42, 0.24], [0.42, 0.16], [0.36, 0.16], [0.27, 0.27], [0.18, 0.16], [0.1, 0.16], [0.06, 0.38], [0.02, 0.16], [-0.1, 0.16], [-0.1, 0.22], [-0.16, 0.22], [-0.16, 0.28], [-0.3, 0.28], [-0.3, 0.22], [-0.36, 0.22], [-0.36, 0.14], [-0.46, 0.25], [-0.56, 0.14], [-0.68, 0.24], [-0.8, 0.14]]; const wide = (e) => [[-0.8 - e, -0.42 - e], [0.8 + e, -0.42 - e], ...roofs.map(([x, y]) => [x + Math.sign(x) * (Math.abs(x) > 0.75 ? e : 0), y + e])];
    g.at(0, 2.68, 0, () => { g.plate(wide(0.03), -0.012, -0.002, white, { back: BACK }); const e = g.fine ? 0.002 : 0.02; g.plate(wide(0), -0.002, e, blue); g.print(0, -0.18, e + 0.0015, 1.5, 0.393, at.town, made(0x1b4f9c, K.SIGN, 0.35)); }); } },
};
const KIND = {}; for (const [shape, names] of Object.entries(SHAPES)) for (const n of names) KIND[n] = [n === 'give' ? 'give' : shape === 'point' ? 'warn' : shape, shape === 'disc' ? 'noentry' : shape === 'square' ? 'zebra' : n === 'give' ? 'give' : 'tram'];
// Where the front of a house is bare: how high, and from how far from its corner. Shops have none: a board, awnings, bay windows and glass leave no room for the name of the street.
const BARE = { brick: [4.15, 0.9], canal: [4.6, 1.5] };

export function trafficSigns(city, put, fix, room) {
  const rng = makeRng(5150);
  // A spot just behind the kerb, also where that bends away from the street.
  const beside = (e, s, side) => { for (let off = 0.42; off < 2; off += 0.2) { const p = e.path.at(s, side * (e.half + off)); if (city.kerb.at(p.x, p.z) > 0.3 && city.surface(p.x, p.z) === S.WALK && city.groundHeight(p.x, p.z) === 0) return p; } return null; };
  // A post with signs on it from the top down, d metres from the crossing at end k of a street: on the right for who comes to the crossing, or for who leaves it.
  const stand = (e, k, d, leaving, names, { from = CURB, pole = 'pole' } = {}) => {
    const side = (k ? 1 : -1) * (leaving ? -1 : 1);
    for (let t = 0; t < 7; t++) {
      const q = d + t * 0.9; if (q > e.len * 0.6) return null; const p = beside(e, k ? e.len - q : q, side); if (!p || !room.free(p.x, p.z, 1.3) || crossed(city, p.x, p.z, 0.42)) continue; const f = (k === 1) === !leaving ? -1 : 1; const yaw = Math.atan2(p.dx * f, p.dz * f); room.take(p.x, p.z); const o = put(pole, p.x, from, p.z, yaw, { tall: true, color: 0xffffff, print: ['sticker:0', `sticker:${rng.int(0, 4)}`] });
      let y = 2.62; for (const n of names) { const h = n === 'zone' ? 0.625 : n === 'give' || KIND[n][0] === 'warn' ? 0.72 : 0.6; if (n === 'zone') fix(o, 'zone', 0, y - h / 2, 0.036); else { const [kind, first] = KIND[n]; fix(o, kind, 0, y - h / 2 - (kind === 'warn' ? 0.03 : 0), 0.036, 0, { print: [first, n] }); } y -= h + 0.03; } return o;
    }
    return null;
  };
  for (const n of city.nodes) {
    if (n.legs.length < 3) continue; const ring = n.legs.some((e) => e.oneway); const tram = n.legs.some((e) => e.tram);
    for (const e of n.legs) {
      const k = e.a === n ? 0 : 1; const cut = e.cut[k]; if (e.oneway) { if (k) stand(e, k, cut + 1.5, true, ['noentry']); continue; } const small = e.half < 5.5; const wide = n.legs.some((o) => o.half > 5.5);
      if (!n.signal && e.gives[k]) stand(e, k, cut + 4.4, false, ring ? ['give', 'roundabout'] : ['give']); else if (!n.signal && !small && rng.chance(0.4)) stand(e, k, cut + 16, false, ['priority']);
      if (small && wide && e.len > 50) stand(e, k, cut + 7, true, ['zone']); if (tram && !e.tram && e.len > 45) stand(e, k, cut + 17, false, ['tram']); if (e.bike && !small && e.len > 70 && rng.chance(0.4)) stand(e, k, cut + 9.5, true, ['cycle']);
      // On the island, for who drives up to it.
      if (ring) { const v = e.dir[k]; for (let d = 4; d < 20; d += 0.5) { const x = n.x - v.x * d; const z = n.z - v.z * d; if (city.surface(x, z) === S.ROAD || city.kerb.at(x, z) < 0.5) continue; if (room.free(x, z, 1)) { room.take(x, z); fix(put('pole', x, CURB, z, Math.atan2(v.x, v.z), { tall: true, print: ['sticker:0', 'sticker:2'] }), 'square', 0, 2.3, 0.036, 0, { print: ['zebra', 'oneway'] }); } break; } }
      // Water straight on behind the crossing.
      const p = e.path.at(k ? e.len - cut : cut); const f = k ? 1 : -1; let wet = false; for (let d = 14; d < 34; d += 4) wet ||= city.isWater(p.x + p.dx * f * d, p.z + p.dz * f * d); if (wet && e.len > 60 && !n.legs.some((o) => o !== e && Math.abs(o.dir[o.a === n ? 0 : 1].x * p.dx + o.dir[o.a === n ? 0 : 1].z * p.dz) > 0.8)) stand(e, k, cut + 11, false, ['water']);
      if (e.half > 9 && e.len > 90) stand(e, k, cut + 24, true, [rng.chance(0.5) ? 'nostop' : 'nopark']);
    }
  }
  // Both ways at a zebra without lights.
  for (const { e, k } of city.zebras) { const n = k ? e.b : e.a; if (n.signal) continue; if (!e.gives[k]) stand(e, k, e.cut[k] + 4.6, false, ['zebra']); stand(e, k, e.cut[k] + 0.7, true, ['zebra']); }
  // Where cars are parked along the kerb.
  const seen = new Set(); let last = { x: 1e9, z: 0 };
  for (const q of city.parking) {
    if (Math.abs(q.x - last.x) + Math.abs(q.z - last.z) < 9) continue; last = q; const m = city.nearestEdge(q.x, q.z); if (!m || m.d > m.e.half + 3.5) continue; const id = `${m.e.id}:${Math.sign(m.side)}`; if (seen.has(id)) continue; seen.add(id); const p = beside(m.e, m.s, Math.sign(m.side));
    if (!p || !room.free(p.x, p.z, 0.8)) continue; room.take(p.x, p.z); const f = m.side > 0 ? -1 : 1; const o = put('pole', p.x, CURB, p.z, Math.atan2(p.dx * f, p.dz * f), { tall: true, print: ['sticker:0', 'sticker:1'] });
    fix(o, 'square', 0, 2.3, 0.036, 0, { print: ['zebra', 'parking'] });
  }

  // ---- names of streets ----
  const plates = (o, y, yaw, print) => { for (const t of [0, PI]) fix(o, 'name', Math.sin(yaw - o.yaw + t) * 0.034, y, Math.cos(yaw - o.yaw + t) * 0.034, yaw - o.yaw + t, { print: ['name:Regenboulevard', `name:${print}`] }); };
  // The front straight ahead of a spot on the kerb, and how far along it the nearest corner is.
  const wall = (houses, p, nx, nz) => {
    let best = null;
    for (const b of houses) { if (Math.abs(b.x - p.x) > 45 || Math.abs(b.z - p.z) > 45) continue; for (let i = 0; i < b.poly.length; i++) {
      const a = b.poly[i]; const c = b.poly[(i + 1) % b.poly.length]; const ex = c[0] - a[0]; const ez = c[1] - a[1]; const den = nx * ez - nz * ex; if (Math.abs(den) < 1e-6) continue;
      const t = ((a[0] - p.x) * ez - (a[1] - p.z) * ex) / den; const l = Math.hypot(ex, ez); const u = (((a[0] - p.x) * nz - (a[1] - p.z) * nx) / den) * l;
      if (t > 0 && t < 8 && u >= 0 && u <= l && (!best || t < best.t)) best = { t, b, u: Math.min(u, l - u), x: p.x + nx * t, z: p.z + nz * t, ex: ex / l, ez: ez / l };
    } } return best;
  };
  for (const n of city.nodes) {
    if (n.legs.length < 3) continue; const legs = n.legs.map((e) => { const k = e.a === n ? 0 : 1; const d = e.dir[k]; return { e, k, a: Math.atan2(d.x, d.z) }; }).sort((p, q) => p.a - q.a);
    const houses = city.buildings.filter((b) => b.y < 1 && Math.abs(b.x - n.x) < 80 && Math.abs(b.z - n.z) < 80);
    legs.forEach(({ e, k }, i) => {
      if (e.street.kind === 'track') return; const old = OLD.has(blockAt(city, n.x + Math.sin(legs[i].a + 0.8) * (n.r + 12), n.z + Math.cos(legs[i].a + 0.8) * (n.r + 12))?.kind); let done = false;
      for (const side of [1, -1]) for (let d = e.cut[k] + e.street.walk * 0.6; d < e.cut[k] + 12 && old && !done; d += 0.4) {
        const p = e.path.at(k ? e.len - d : d, side * e.half); const w = wall(houses, p, -p.dz * side, p.dx * side); const bare = w && !w.b.shop && BARE[w.b.style]; if (!bare || w.u < bare[1] || w.u > 5) continue; const out = Math.atan2(p.dz * side, -p.dx * side);
        put('name', w.x + Math.sin(out) * 0.03, bare[0], w.z + Math.cos(out) * 0.03, Math.atan2(w.ez, -w.ex) + (Math.cos(Math.atan2(w.ez, -w.ex) - out) < 0 ? PI : 0), { loose: false, scale: 0.72, print: ['name:Regenboulevard', `name:${e.street.name}`] });
        done = true;
      }
      if (done || i % 2) return; const other = legs.map((l) => l.e.street).find((s) => s !== e.street && s.kind !== 'track'); const o = stand(e, k, e.cut[k] + 5.4, true, [], { pole: 'high' }); if (!o) return;
      const p = e.path.at(k ? e.len - e.cut[k] : e.cut[k]); plates(o, 3.16, Math.atan2(-p.dz, p.dx), e.street.name); if (other) { const l = legs.find((q) => q.e.street === other).a; plates(o, 2.93, l + PI / 2, other.name); }
    });
  }
  // ---- signposts for cyclists at the larger crossings: every finger points along the street that leads most nearly there ----
  let turn = 0;
  for (const n of city.nodes) {
    if (!n.signal || n.legs.length < 3 || turn++ % 3) continue; const e = n.legs[1]; const k = e.a === n ? 0 : 1; const o = stand(e, k, e.cut[k] + 6.8, true, [], { pole: 'high' }); if (!o) continue; let y = 2.5;
    const list = PLACES.map(([, x, z], i) => ({ i, d: Math.hypot(x - n.x, z - n.z), a: Math.atan2(x - n.x, z - n.z) })).filter((q) => q.d > 60).sort((a, b) => a.d - b.d).slice(0, 4);
    for (const q of list) { const d = n.legs.map((l) => { const v = l.dir[l.a === n ? 0 : 1]; return Math.atan2(v.x, v.z); }).sort((a, b) => Math.cos(b - q.a) - Math.cos(a - q.a))[0]; for (const t of [0, 1]) fix(o, 'finger', Math.sin(d - o.yaw) * 0.5, y, Math.cos(d - o.yaw) * 0.5, d - o.yaw + (t ? PI / 2 : -PI / 2), { print: ['way:0:0', `way:${q.i}:${t ? 0 : 1}`] }); y -= 0.22; }
  }
  // ---- the edge of town ----
  for (const [x, z] of [[-470, -300], [-440, 330], [470, -330], [455, 300], [230, -500], [-180, 505]]) {
    const q = city.nearestEdge(x, z); if (!q) continue; const e = q.e; const inward = (q.x - e.path.at(q.s + 1).x) * q.x + (q.z - e.path.at(q.s + 1).z) * q.z > 0;
    for (let t = 0; t < 20; t++) {
      const s = q.s + t * 2; const p = e.path.at(s, (inward ? 1 : -1) * (e.half + 0.88)); if (s > e.len - 8 || city.surface(p.x, p.z) !== S.WALK || !room.free(p.x, p.z, 1.6)) continue; const [a, b] = inward ? [-p.dx, -p.dz] : [p.dx, p.dz];
      if (city.lamps.some((l) => { const [x, z] = [l.x - p.x, l.z - p.z]; const d = x * a + z * b; return d > 0 && d < 12 && Math.abs(x * b - z * a) < 2; })) continue; // a lamp post would hide it from whoever drives up to it
      room.take(p.x, p.z); put('town', p.x, CURB, p.z, Math.atan2(a, b), { tall: true, size: 0.5 }); break;
    }
  }
}
