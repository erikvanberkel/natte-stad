// What each kind of block looks like. c is the Site to build on, b the block: { id, front, x, z, x0, x1, z0, z1, area }.
import { S } from './surface.js';
import { CRANE, POI } from './plan.js';
import { centre, rect, side, toSegment } from './shape.js';
import { BRICK, PALE } from './site.js';
import { dist } from '../core/util.js';

const OLD = new Set(['Druppelgracht', 'Kaasgracht', 'Regenjassteeg', 'Moesson', 'Natte Kade']); // streets of narrow gabled houses
const SOUTH = Math.PI; // rect() looks north by itself

// Ground of a block: [from this many metres behind the building line, kind], inner ones last.
export const GROUND = {
  oud: [[0, S.PLAZA], [12.5, S.GRASS]], centrum: [[0, S.PLAZA]], kop: [[0, S.PLAZA]], zuid: [[0, S.GRASS]], haven: [[0, S.YARD]], depot: [[0, S.YARD]], park: [[0, S.GRASS]], spriet: [[0, S.GRASS]], dobbel: [[0, S.PLAZA]],
  markt: [[0, S.PLAZA]], station: [[0, S.PLAZA]], teil: [[0, S.PARKING]], ster: [[0, S.PLAZA]], rondeel: [[0, S.PLAZA], [2.5, S.GRASS]], kerk: [[0, S.PLAZA]], gracht: [[0, S.PLAZA]], terminal: [[0, S.YARD]],
};

// Places the story needs. They go first, so that the rows of houses leave room for them.
export function storyPlaces(c) {
  const { city } = c;
  const snack = c.building(rect(POI.snackbar.x, 215, 14, 9), 4.6, { style: 'plinth', color: 0xe8c23a, shop: true }); c.sign(snack, 'DE VETTE MEEUW', 4.0, 0xff5a3c);
  for (const k of [-1, 0, 1]) c.prop('table', POI.snackbar.x + k * 4.4, 208.4);
  city.landmarks.push({ kind: 'gull', x: POI.snackbar.x, z: 211.5, y: 4.6 }); c.claim(rect(POI.snackbar.x + 2, 211, 24, 28));
  const terrace = rect(POI.snackbar.x + 1, 204.5, 20, 12); c.paint(terrace, S.PLAZA); city.yards.push({ poly: terrace, kind: 'plaza' });

  const shed = c.building(rect(POI.workshop.x, -117, 14, 12, SOUTH), 6.2, { style: 'shed', roof: 'gable', color: 0x3f7d74, shop: true }); c.sign(shed, 'FENNA FIXT FIETSEN', 4.4, 0x7dff8a); c.claim(rect(POI.workshop.x, -112, 32, 28));

  const t = POI.tower; const foot = c.building(rect(t.x, 125, 30, 30), 9, { style: 'plinth', color: 0x23292e, shop: true });
  c.building(rect(t.x, 125, 24, 24), 60, { y: 9, style: 'glass', color: 0x1f2b33, solid: false }); c.building(rect(t.x + 3, 122, 20, 20), 54, { y: 69, style: 'glass', color: 0x1f2b33, solid: false });
  city.landmarks.push({ kind: 'brein', x: t.x, z: 125, y: 123 }); c.sign(foot, 'HAVENBREIN', 7.0, 0x3ce0ff); c.claim(rect(t.x, 122, 44, 46));

  const h = POI.hospital; const hosp = c.building(rect(h.x, h.z - 14.5, 32, 24, SOUTH), 19, { style: 'concrete', color: 0xd8d2c4, shop: true }); c.sign(hosp, 'SINT-DRUPPEL', 5, 0x7dff8a); c.claim(rect(h.x, h.z - 11, 40, 34));
  const p = POI.police; const pol = c.building(rect(p.x, p.z - 14.5, 32, 24, SOUTH), 13, { style: 'concrete', color: 0x9fa8a3, shop: true }); c.sign(pol, 'STADSWACHT', 5, 0x3ce0ff); c.claim(rect(p.x, p.z - 11, 36, 32));

  // The depot: one gate, facing the quay.
  for (const [a, b, d, e] of [[328, 110, 352, 110], [368, 110, 392, 110], [328, 110, 328, 166], [392, 110, 392, 166], [328, 166, 392, 166]]) c.fence(a, b, d, e);
  c.building(rect(360, 157, 40, 14), 7, { style: 'shed', color: 0x6e4a3a, roof: 'saw' }); c.stack(338, 134, 2, 2, 0); c.stack(383, 132, 2, 1, 0); c.claim(rect(360, 136, 70, 64));
  city.zones.push({ poly: rect(360, 138, 64, 56), gates: [[[360, 101], [360, 116]]] });
}

export const DISTRICT = {
  // Closed rows of brick and gables round a green courtyard, now and then an alley in.
  oud(c, b) {
    const { rng } = c; const narrow = (p) => OLD.has(c.street(p.x - p.nx * 2, p.z - p.nz * 2)?.name);
    for (const q of c.row(b, { width: (s) => (narrow(b.front.at(s)) ? [5, 8.2] : [7, 14]), depth: 11.5, low: 6.5, gap: [[7, 13], 3.1] })) {
      const canal = !q.c && narrow(q.mid); const floors = rng.int(3, canal ? 4 : 5) + (q.c ? 0.4 : 0);
      const a = c.building(q.poly, floors * 3.2 + rng.range(0.7, 1.6), { walls: q.walls, front: q.front, style: canal ? 'canal' : 'brick', roof: canal ? 'gable' : rng.pick(q.c ? ['mansard', 'hip', 'flat'] : ['gable', 'mansard', 'flat', 'gable']), color: rng.chance(0.14) ? rng.pick(PALE) : rng.pick(BRICK) });
      c.shopFront(a, q.c ? 0.8 : canal ? 0.2 : 0.4);
    }
    c.trees(b, b.area / 420, 14, [0.7, 1.4]);
  },
  // Offices, shops and flats shoulder to shoulder, taller on the corners; behind them a yard with parked cars.
  centrum(c, b) {
    const { rng } = c;
    for (const q of c.row(b, { width: [12, 23], depth: 15, low: 8, gap: [[4, 7], 4.5], open: 0.06 })) {
      if (q.c && rng.chance(0.6)) { c.shopFront(c.tower(q.poly, rng.range(38, 88), { walls: q.walls, front: q.front }), 0.8); continue; }
      const kind = rng.next(); const floors = rng.int(4, 8);
      const a = c.building(q.poly, floors * 3.4 + 1, { walls: q.walls, front: q.front, ...(kind < 0.45 ? { style: 'brick', color: rng.pick(BRICK), roof: rng.pick(['flat', 'mansard']) } : kind < 0.75 ? { style: 'concrete', color: rng.pick(PALE) } : { style: 'glass', color: 0x5b7480 }) });
      c.shopFront(a, 0.8);
    }
    yard(c, b, 20);
  },
  // Towers on plinths, with a view of the river between them.
  kop(c, b) {
    const { rng } = c;
    for (const q of c.row(b, { width: [25, 36], depth: 25, low: 14, gap: [[1, 1], 8] })) c.shopFront(c.tower(q.poly, rng.range(46, 126), { walls: q.walls.map((w) => (w === 'party' ? 'side' : w)), front: q.front }), 0.7);
    yard(c, b, 30); c.trees(b, 12, 2, [0.8, 1.2]);
  },
  // Terraces with a strip of front garden, a shop on the corner, and blocks of flats where there is room behind.
  zuid(c, b) {
    const { rng } = c; let base = 0; let tall = 0; const sheds = [];
    for (const q of c.row(b, { width: [5.4, 6.4], depth: 9.4, low: 6.5, back: 2.8, gap: [[5, 9], 3.6] })) {
      if (q.c) { c.shopFront(c.building(q.poly, 9.8, { walls: q.walls, front: q.front, color: rng.pick(BRICK), roof: rng.pick(['hip', 'flat']) }), 0.75); continue; }
      if (q.walls[3] !== 'party' || !base) { base = rng.pick(BRICK); tall = rng.chance(0.2) ? 8.8 : rng.range(5.6, 6.3); }
      c.building(q.poly, tall, { walls: q.walls, front: q.front, style: 'house', roof: 'gable', color: rng.chance(0.12) ? rng.pick(PALE) : base }); if (rng.chance(0.72)) sheds.push(q);
    }
    for (let k = 0; k < 40; k++) {
      const p = c.spot(b, 23, 60, 5); if (!p) break; const w = rng.range(20, 40); const yaw = c.facing(p.x, p.z) + (rng.chance(0.3) ? Math.PI / 2 : 0); if (!c.fits(rect(p.x, p.z, w + 4, 16, yaw), 15)) continue;
      const poly = rect(p.x, p.z, w, 11, yaw); c.building(poly, rng.int(4, 9) * 2.9 + 1, { walls: ['street', 'side', 'back', 'side'], style: 'flat', color: rng.pick([...PALE, BRICK[3]]) }); c.claim(rect(p.x, p.z, w + 8, 20, yaw));
    }
    for (const q of sheds) { const { mid } = q; const d = 2.8 + q.deep + rng.range(5.5, 7.5); const s = rng.range(-1.2, 1.2); const x = mid.x + mid.nx * d + mid.ux * s; const z = mid.z + mid.nz * d + mid.uz * s; const yaw = Math.atan2(-mid.nx, -mid.nz); if (c.f.front.at(x, z) > d - 1.5 && c.fits(rect(x, z, 3.4, 3, yaw), 8)) { c.prop('shed', x, z, yaw, { solid: [2.6, 2.2, 2.3] }); c.claim(rect(x, z, 3, 2.6, yaw)); } }
    c.trees(b, b.area / 330, 13, [0.5, 1.1]);
  },
  // Sheds and stacks of containers.
  haven(c, b) {
    const { rng } = c;
    for (const q of c.row(b, { width: [18, 34], depth: 20, low: 10, back: 3, gap: [[1, 3], 9], corner: false })) c.building(q.poly, rng.range(7, 12), { walls: q.walls.map((w) => (w === 'party' ? 'side' : w)), front: q.front, style: 'shed', roof: rng.pick(['saw', 'saw', 'gable', 'flat']), color: rng.pick([0x5f7277, 0x8a8f8c, 0x7b5548, 0x3f5a66, 0xa39a86]) });
    for (let k = 0; k < 30; k++) { const p = c.spot(b, 9, 99, 6); if (!p) break; const n = rng.int(2, 4); const yaw = c.facing(p.x, p.z) + (rng.chance(0.4) ? Math.PI / 2 : 0); const room = rect(p.x, p.z, n * 2.6 + 7, 19, yaw); if (c.fits(room, 3)) { c.stack(p.x, p.z, n, rng.int(1, 3), yaw); c.claim(room); } }
  },
  depot(c, b) { DISTRICT.haven(c, b); },
  // Winding paths between big trees, and a pond.
  park(c, b) {
    const { city, rng } = c; const pond = { kind: 'pond', x: b.x - 8, z: b.z - 4, rx: 25, rz: 15 }; city.landmarks.push(pond); c.claim(c.round(pond.x, pond.z, 28, 18));
    const ways = [[-398, -330], [-280, -262], [-240, -330], [-262, -420], [-330, -402]].map(([x, z]) => { const s = b.front.near(x, z); return b.front.at(s); });
    const loop = c.round(pond.x, pond.z, 35, 25, 40); c.path([...loop, loop[0]], 3);
    for (const p of ways) { const to = loop.reduce((m, q) => (dist(...q, p.x, p.z) < dist(...m, p.x, p.z) ? q : m)); const bend = rng.range(-7, 7); const mid = [(p.x + to[0]) / 2 + (to[1] - p.z) * bend * 0.03, (p.z + to[1]) / 2 - (to[0] - p.x) * bend * 0.03]; const at = (t) => [0, 1].map((k) => (1 - t) ** 2 * [p.x, p.z][k] + 2 * t * (1 - t) * mid[k] + t * t * to[k]); c.path(Array.from({ length: 9 }, (_, k) => at(k / 8)), 3); }
    for (let k = 0; k < 150; k++) { const p = c.spot(b, 2.5, 99, 2.2); if (p && city.surface(p.x, p.z) === S.GRASS && dist(p.x, p.z, pond.x, pond.z) > 31) c.tree(p.x, p.z, rng.range(0.9, 1.8)); }
    loop.forEach((p, k) => { if (k % 5 === 2) c.prop('bench', pond.x + (p[0] - pond.x) * 1.07, pond.z + (p[1] - pond.z) * 1.07, Math.atan2(pond.x - p[0], pond.z - p[1])); });
  },
  // A slim observation tower on a lawn, with old houses along the canal side.
  spriet(c, b) {
    const { city, rng } = c; const x = -388; const z = -228; c.paint(c.round(x, z, 15), S.PLAZA); c.city.yards.push({ poly: c.round(x, z, 15), kind: 'plaza' }); c.claim(c.round(x, z, 34)); c.post(x, z, 6, 150, { kind: 'building' }); city.landmarks.push({ kind: 'spriet', x, z });
    for (const [px, pz] of [[-440, -225], [-390, -170]]) { const p = b.front.at(b.front.near(px, pz)); c.path([[p.x, p.z], [x, z]], 4); }
    for (const q of c.row(b, { width: [5.5, 8.5], depth: 11, low: 6.5, gap: [[6, 10], 3.2], room: (p, max) => (p.x > -345 ? c.room(p, max) : 0) })) c.shopFront(c.building(q.poly, rng.int(3, 4) * 3.2 + 1.2, { walls: q.walls, front: q.front, style: q.c ? 'brick' : 'canal', roof: q.c ? 'mansard' : 'gable', color: rng.pick(BRICK) }), 0.2);
    for (let k = 0; k < 60; k++) { const p = c.spot(b, 3, 99, 2); if (p && city.surface(p.x, p.z) === S.GRASS && dist(p.x, p.z, x, z) > 26) c.tree(p.x, p.z, rng.range(0.9, 1.6)); }
  },
  // The Dice: tumbled cube homes balanced on stalks above a square.
  dobbel(c, b) {
    const { rng } = c; const yaw = 0.35;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const u = i * 17 + (j % 2 ? 6 : 0); const v = j * 17; const x = b.x + u * Math.cos(yaw) + v * Math.sin(yaw); const z = b.z - u * Math.sin(yaw) + v * Math.cos(yaw); if (c.block[c.k(x, z)] !== b.id + 1 || c.f.front.at(x, z) < 5.5) continue;
      c.post(x, z, 1.9, 30, { kind: 'building' }); c.city.landmarks.push({ kind: 'die', x, z, yaw: yaw + rng.range(-0.3, 0.3) + rng.int(0, 3) * (Math.PI / 2), color: rng.pick([0xf2b632, 0xf2d24a, 0xe8e2d0, 0xd9553b]) });
    }
  },
  // A walk-through market hall under a great arch, on a square full of stalls.
  markt(c, b) {
    const { x, z } = { x: 92, z: -245 }; const w = 56; const d = 58; for (const s of [-1, 1]) { const p = rect(x + s * 20, z, 16, d); c.paint(p, S.BUILDING); c.city.colliders.push({ poly: p, x: x + s * 20, z, top: 40, kind: 'building' }); }
    c.city.landmarks.push({ kind: 'markt', x, z, w, d, h: 34 }); c.claim(rect(x, z, w + 6, 84));
    for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) c.prop('stall', x + s * 6.5, z + k * 10, s > 0 ? -Math.PI / 2 : Math.PI / 2, { solid: [2.9, 1.7, 2.6] });
    for (const q of c.row(b, { width: [9, 16], depth: 13, low: 7, gap: [[5, 9], 4] })) c.shopFront(c.building(q.poly, c.rng.int(4, 6) * 3.3 + 1, { walls: q.walls, front: q.front, color: c.rng.pick(BRICK), roof: c.rng.pick(['flat', 'mansard']) }), 0.9);
  },
  station(c, b) {
    const { x, z } = POI.station; const w = 80; const d = 30; const zc = z - 40; const hall = c.building(rect(x, zc, w, d, SOUTH), 11, { style: 'plinth', color: 0x9aa3a6, shop: true });
    c.city.landmarks.push({ kind: 'station', x, z: zc, w, d }); c.sign(hall, 'NATTE STAD CENTRAAL', 8.2, 0xffffff); c.claim(rect(x, zc + 12, w + 8, 64));
    for (let k = -3; k <= 3; k++) if (k) c.tree(x + k * 12, z - 6, 0.9);
    for (const q of c.row(b, { width: [9, 18], depth: 12, low: 7, gap: [[4, 8], 4] })) c.shopFront(c.building(q.poly, c.rng.int(4, 6) * 3.3 + 1, { walls: q.walls, front: q.front, color: c.rng.pick(BRICK), roof: c.rng.pick(['flat', 'mansard', 'gable']) }), 0.5);
  },
  // The Tub: a football stadium in a sea of parking spaces.
  teil(c, b) {
    const { city } = c; const x = 318; const z = 384; const rx = 62; const rz = 48; const n = 28; const P = (k, r) => { const a = (k / n) * 2 * Math.PI; return [x + Math.cos(a) * (rx + r), z + Math.sin(a) * (rz + r)]; };
    for (let k = 0; k < n; k++) { const poly = [P(k, 7.6), P(k + 1, 7.6), P(k + 1, -7.6), P(k, -7.6)]; const [mx, mz] = centre(poly); c.paint(poly, S.BUILDING); city.colliders.push({ poly, x: mx, z: mz, top: 26, kind: 'building' }); }
    city.landmarks.push({ kind: 'teil', x, z, rx, rz }); c.claim(c.round(x, z, rx + 14, rz + 14)); c.ramp(396, 449, -2.2, 12, 5, 2.4); c.claim(c.round(396, 449, 24));
    for (const [px, pz] of [[238, 318], [240, 452], [402, 316], [404, 436]]) { city.landmarks.push({ kind: 'floodlight', x: px, z: pz }); c.post(px, pz, 0.8, 40); c.claim(c.round(px, pz, 2)); }
    for (let k = 0; k < 60; k++) { const p = c.spot(b, 9, 99, 4); if (!p) continue; const yaw = c.facing(p.x, p.z); for (const w of [52, 38, 24]) if (c.fits(rect(p.x, p.z, w, 16, yaw), 1.5)) { c.parking(p.x, p.z, w, 16, yaw); c.claim(rect(p.x, p.z, w + 1, 22, yaw)); break; } }
    for (let k = 0; k < 40; k++) { const p = c.spot(b, 1, 3, 2); if (p) c.tree(p.x, p.z, 0.8); }
  },
  // Terraces round a fountain in the shape of what everyone here carries.
  ster(c, b) {
    const { x, z } = b; c.city.landmarks.push({ kind: 'paraplu', x, z }); c.post(x, z, 5.2, 14, { kind: 'building' }); c.claim(c.round(x, z, 8));
    for (let k = 0; k < 12; k++) { const a = (k / 12) * 2 * Math.PI + 0.13; const at = (r) => [x + Math.cos(a) * r, z + Math.sin(a) * r]; c.tree(...at(34), 1); if (k % 2) c.prop('bench', ...at(14), Math.atan2(-Math.cos(a), -Math.sin(a))); else for (const r of [22, 26]) c.prop('table', ...at(r), a); }
  },
  rondeel(c, b) {
    const { x, z } = b; const { rng } = c; c.city.landmarks.push({ kind: 'muziektent', x, z }); for (let k = 0; k < 8; k++) { const a = (k / 8) * 2 * Math.PI; c.post(x + Math.cos(a) * 4.2, z + Math.sin(a) * 4.2, 0.2, 5, { kind: 'tree' }); }
    c.city.yards.push({ poly: c.round(x, z, 8), kind: 'plaza' }); c.paint(c.round(x, z, 8), S.PLAZA); c.claim(c.round(x, z, 9)); for (let k = 0; k < 4; k++) { const a = k * (Math.PI / 2) + 0.4; c.path([[x + Math.cos(a) * 7, z + Math.sin(a) * 7], [x + Math.cos(a) * 45, z + Math.sin(a) * 45]], 2.6); }
    for (let k = 0; k < 44; k++) { const p = c.spot(b, 4, 99, 2.2); if (p && c.city.surface(p.x, p.z) === S.GRASS && dist(p.x, p.z, x, z) > 13) c.tree(p.x, p.z, rng.range(0.8, 1.5)); }
    for (let k = 0; k < 8; k++) { const a = (k / 8) * 2 * Math.PI; c.prop('bench', x + Math.cos(a) * 11, z + Math.sin(a) * 11, Math.atan2(-Math.cos(a), -Math.sin(a))); }
  },
  // The old church, older than the canal beside it.
  kerk(c, b) {
    const x = -238; const z = -190; const yaw = -1.36; c.city.landmarks.push({ kind: 'kerk', x, z, yaw }); const at = (u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];
    const nave = rect(x, z, 11, 26, yaw); const [tx, tz] = at(0, -16.5); const tower = rect(tx, tz, 7.6, 7.6, yaw); for (const [p, top] of [[nave, 17], [tower, 44]]) { const [mx, mz] = centre(p); c.paint(p, S.BUILDING); c.city.colliders.push({ poly: p, x: mx, z: mz, top, kind: 'building' }); }
    c.claim(rect(x, z, 17, 48, yaw)); for (let k = 0; k < 12; k++) { const p = c.spot(b, 2, 99, 2.5); if (p) c.tree(p.x, p.z, c.rng.range(1, 1.7)); }
  },
};
// Behind the fronts: a car park if one fits, otherwise a few trees.
function yard(c, b, min) {
  let best = null; for (let k = 0; k < 40; k++) { const p = c.spot(b, min, 99, 4); if (!p) break; const yaw = c.facing(p.x, p.z); for (const w of [46, 38, 30, 22]) if (w > (best?.w ?? 0) && c.fits(rect(p.x, p.z, w, 16, yaw), 3)) best = { ...p, w, yaw }; }
  if (best) { c.parking(best.x, best.z, best.w, 16, best.yaw); c.claim(rect(best.x, best.z, best.w, 18, best.yaw)); }
  c.trees(b, 8, min - 4, [0.7, 1.2]);
}

// The container terminal between the river and its fence. `edge` runs along the fence from the quay in the west to the quay in the east.
export function terminal(c, edge) {
  const { city, rng } = c; const gates = [[[-290, 290], [-291, 276]], [[-161, 142], [-174, 142]]]; const zone = [...edge, [edge[edge.length - 1][0], 70.5], [edge[0][0], 70.5]];
  city.zones.push({ poly: zone, gates });
  for (const x of [-390, -330, CRANE.x, -210]) { city.landmarks.push({ kind: 'quayCrane', x, z: CRANE.z, twelve: x === CRANE.x }); for (const s of [-1, 1]) for (const q of [-1, 1]) c.box(x + s * 9, CRANE.z + q * 9, 1.6, 1.6, 40, { kind: 'leg' }); }
  // Stacks of containers, with a clear way from either gate to Crane 12.
  const lane = (x, z) => gates.some(([, [a, b]]) => toSegment(x, z, a, b, POI.crane.x, POI.crane.z).d < 15);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) { const x = -400 + col * 36; const z = 128 + row * 28; if (Math.abs(x + 290) < 12 || rng.chance(0.12)) continue; const n = rng.chance(0.6) ? 8 : 4; const p = rect(x, z, n * 2.6 + 3, 15, Math.PI / 2); if (!lane(x, z) && p.every(([a, d]) => c.f.front.at(a, d) > 5)) c.stack(x, z, n, rng.int(1, 4), Math.PI / 2); }
  // Every piece of the fence, open for ten metres either side of a gate.
  for (let i = 0; i < edge.length - 1; i++) {
    const [a, b] = [edge[i], edge[i + 1]]; const s = side(a, b); let open = null;
    for (const [out] of gates) { const t = (out[0] - a[0]) * s.ux + (out[1] - a[1]) * s.uz; const d = Math.abs((out[0] - a[0]) * s.nx + (out[1] - a[1]) * s.nz); if (d < 12 && t > -9.5 && t < s.len + 9.5) open = [Math.max(0, t - 9.5), Math.min(s.len, t + 9.5)]; }
    const at = (t) => [a[0] + s.ux * t, a[1] + s.uz * t]; for (const [p, q] of open ? [[0, open[0]], [open[1], s.len]] : [[0, s.len]]) if (q - p > 0.4) c.fence(...at(p), ...at(q));
  }
  c.building(rect(-304, 279, 5, 5), 3.4, { style: 'plinth', color: 0xc9b79a }); c.ramp(-365, 107, Math.PI / 2, 13, 5, 2.8); c.ramp(-190, 262, -Math.PI / 2, 12, 5, 2.4);
}
