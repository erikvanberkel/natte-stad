// The city as plain data: road graph, blocks, buildings, props, colliders and a
// 1 m raster of surface types. Nothing here touches the DOM or Three.js.
import { makeRng, clamp, dist } from '../core/util.js';

export const WORLD = { minX: -500, maxX: 500, minZ: -530, maxZ: 530 };
export const RIVER = 70; // half width; the river runs west to east through z = 0
export const WATER_Y = -2.2;
export const WALK = 4; // pavement width around each block
export const CURB = 0.12;
export const BRIDGE_H = 8;
const BRIDGE_REACH = 74;

export const S = {
  WATER: 0, ROAD: 1, BIKE: 2, WALK: 3, PLAZA: 4, GRASS: 5, YARD: 6,
  BUILDING: 7, BRIDGE: 8, TRAM: 9, PARKING: 10,
};

const NX = [-430, -310, -200, -85, 40, 150, 265, 400];
const NZ = [-90, -185, -280, -370, -460];
const SX = [-430, -290, -150, 40, 170, 300, 420];
const SZ = [90, 190, 290, 385, 465];
const TRAM_X = 40;
const BRIDGES = [TRAM_X, -430];

const HALF = 6.2;
const HALF_TRAM = 9.6;
const isTram = (x) => x === TRAM_X;
const halfOfV = (x) => (isTram(x) ? HALF_TRAM : HALF);

// District per block cell, [bank][row][column].
const DISTRICTS = {
  N: [
    ['oud', 'spriet', 'oud', 'centrum', 'centrum', 'dobbel', 'oud'],
    ['oud', 'oud', 'centrum', 'centrum', 'markt', 'centrum', 'oud'],
    ['park', 'park', 'centrum', 'centrum', 'centrum', 'oud', 'oud'],
    ['oud', 'oud', 'oud', 'station', 'centrum', 'oud', 'haven'],
  ],
  S: [
    ['terminal', 'terminal', 'kop', 'kop', 'kop', 'haven'],
    ['terminal', 'terminal', 'zuid', 'zuid', 'zuid', 'haven'],
    ['haven', 'haven', 'zuid', 'zuid', 'teil', 'teil'],
    ['haven', 'zuid', 'zuid', 'zuid', 'teil', 'teil'],
  ],
};
// Blocks that swallow the streets between their cells: [bank, i0, i1, j0, j1].
const MERGES = [
  ['N', 0, 1, 2, 2, 'park'],
  ['S', 0, 1, 0, 1, 'terminal'],
  ['S', 4, 5, 2, 3, 'teil'],
];

export const POI = {
  home: { x: -100, z: 77, yaw: 0, name: "Sjaan's houseboat" },
  snackbar: { x: 66, z: 204, yaw: Math.PI, name: 'De Vette Meeuw' },
  workshop: { x: -108, z: -105, yaw: 0, name: "Fenna's workshop" },
  tower: { x: 80, z: 104, yaw: Math.PI, name: 'HavenBrein HQ' },
  depot: { x: 360, z: 140, yaw: Math.PI, name: 'Fireworks depot' },
  depotGate: { x: 360, z: 104, yaw: Math.PI, name: 'Depot gate' },
  terminalGate: { x: -290, z: 275, yaw: 0, name: 'Terminal gate' },
  crane: { x: -262, z: 97, yaw: 0, name: 'Crane 12' },
  hospital: { x: 208, z: -282.5 - 6.2, yaw: 0, name: 'Sint-Druppel hospital' },
  police: { x: -142, z: -191.2 - 3, yaw: 0, name: 'Stadswacht station' },
  dropEast: { x: 332, z: -98.4, yaw: 0, name: 'Old East' },
  station: { x: -22, z: -378, yaw: 0, name: 'Natte Stad Centraal' },
};
export const CRANE = { x: -270, z: 83, legs: 9, reach: -52, back: 104 };

export function buildCity(seed = 1207) {
  const rng = makeRng(seed);
  const W = WORLD.maxX - WORLD.minX;
  const H = WORLD.maxZ - WORLD.minZ;
  const raster = new Uint8Array(W * H).fill(S.GRASS);

  const city = {
    W, H, raster,
    nodes: [], edges: [], blocks: [],
    buildings: [], houses: [], colliders: [], ramps: [],
    lamps: [], trees: [], props: [], signs: [], parking: [], bikeRacks: [],
    containers: [], fences: [], umbrellas: [], landmarks: [], markings: [],
    poi: POI, crane: CRANE,
  };

  const paint = (x0, z0, x1, z1, code) => {
    const a = clamp(Math.round(x0 - WORLD.minX), 0, W);
    const b = clamp(Math.round(x1 - WORLD.minX), 0, W);
    const c = clamp(Math.round(z0 - WORLD.minZ), 0, H);
    const d = clamp(Math.round(z1 - WORLD.minZ), 0, H);
    for (let z = c; z < d; z++) raster.fill(code, z * W + a, z * W + b);
  };
  city.surface = (x, z) => {
    const i = Math.floor(x - WORLD.minX);
    const j = Math.floor(z - WORLD.minZ);
    if (i < 0 || j < 0 || i >= W || j >= H) return S.GRASS;
    return raster[j * W + i];
  };

  const box = (x, z, w, d, top = 50, extra) => {
    const c = { x, z, hx: w / 2, hz: d / 2, top, ...extra };
    city.colliders.push(c);
    return c;
  };
  const post = (x, z, r, top = 6, extra) => {
    const c = { x, z, r, top, ...extra };
    city.colliders.push(c);
    return c;
  };

  // ---- river ----
  paint(WORLD.minX, -RIVER, WORLD.maxX, RIVER, S.WATER);

  // ---- road graph ----
  const removed = new Set();
  const cellKey = (bank, i, j) => bank + i + ',' + j;
  const mergedCells = new Map();
  for (const [bank, i0, i1, j0, j1, kind] of MERGES) {
    const m = { bank, i0, i1, j0, j1, kind };
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) mergedCells.set(cellKey(bank, i, j), m);
    for (let i = i0 + 1; i <= i1; i++) for (let j = j0; j <= j1; j++) removed.add(`${bank}v${i},${j}`);
    for (let j = j0 + 1; j <= j1; j++) for (let i = i0; i <= i1; i++) removed.add(`${bank}h${i},${j}`);
    // The terminal reaches the water, so its stretch of quay road goes too.
    if (kind === 'terminal') for (let i = i0; i <= i1; i++) removed.add(`${bank}h${i},0`);
  }

  const nodeAt = new Map();
  const node = (x, z) => {
    const k = x + ',' + z;
    if (!nodeAt.has(k)) {
      const n = { id: city.nodes.length, x, z, legs: {}, hv: halfOfV(x), hh: HALF };
      nodeAt.set(k, n);
      city.nodes.push(n);
    }
    return nodeAt.get(k);
  };
  const addEdge = (a, b, axis, bridge = false) => {
    const tram = axis === 'z' && isTram(a.x);
    const e = {
      id: city.edges.length, a, b, axis, tram, bridge,
      half: tram ? HALF_TRAM : HALF,
      lane: tram ? 5.45 : 2.1,
      bike: tram ? 8.55 : 5.15,
      len: axis === 'z' ? b.z - a.z : b.x - a.x,
    };
    city.edges.push(e);
    if (axis === 'z') { a.legs.s = e; b.legs.n = e; } else { a.legs.e = e; b.legs.w = e; }
    return e;
  };
  const bank = (id, X, Z) => {
    const north = id === 'N';
    for (let j = 0; j < Z.length; j++) {
      for (let i = 0; i < X.length - 1; i++) {
        if (!removed.has(`${id}h${i},${j}`)) addEdge(node(X[i], Z[j]), node(X[i + 1], Z[j]), 'x');
      }
    }
    for (let i = 0; i < X.length; i++) {
      for (let j = 0; j < Z.length - 1; j++) {
        if (removed.has(`${id}v${i},${j}`)) continue;
        const p = node(X[i], Z[j]);
        const q = node(X[i], Z[j + 1]);
        if (north) addEdge(q, p, 'z'); else addEdge(p, q, 'z');
      }
    }
  };
  bank('N', NX, NZ);
  bank('S', SX, SZ);
  for (const x of BRIDGES) addEdge(node(x, -90), node(x, 90), 'z', true);

  // Surfaces of streets and crossings.
  for (const e of city.edges) {
    if (e.axis === 'z') {
      const z0 = e.a.z + e.a.hh;
      const z1 = e.b.z - e.b.hh;
      paint(e.a.x - e.half, z0, e.a.x + e.half, z1, S.BIKE);
      const inner = e.half - 2.1;
      paint(e.a.x - inner, z0, e.a.x + inner, z1, S.ROAD);
      if (e.tram) paint(e.a.x - 3.4, z0, e.a.x + 3.4, z1, S.TRAM);
    } else {
      const x0 = e.a.x + e.a.hv;
      const x1 = e.b.x - e.b.hv;
      paint(x0, e.a.z - e.half, x1, e.a.z + e.half, S.BIKE);
      paint(x0, e.a.z - e.half + 2.1, x1, e.a.z + e.half - 2.1, S.ROAD);
    }
  }
  for (const n of city.nodes) {
    n.count = Object.keys(n.legs).length;
    paint(n.x - n.hv, n.z - n.hh, n.x + n.hv, n.z + n.hh, S.ROAD);
    n.signal = n.count >= 3;
    n.offset = ((n.x * 7 + n.z * 13) % 16 + 16) % 16;
  }

  // Quay promenades between the outer road and the water.
  for (const side of [-1, 1]) {
    const z0 = side < 0 ? -90 + HALF : RIVER;
    const z1 = side < 0 ? -RIVER : 90 - HALF;
    const spans = side < 0 ? [[-423.8, 30.4], [49.6, 480]] : [[-156.2, 30.4], [49.6, 480]];
    for (const [a, b] of spans) paint(a, z0, b, z1, S.PLAZA);
  }
  for (const x of BRIDGES) {
    const h = halfOfV(x);
    paint(x - h, -BRIDGE_REACH, x + h, BRIDGE_REACH, S.BRIDGE);
    for (const s of [-1, 1]) {
      box(x + s * (h + 0.35), 0, 0.7, BRIDGE_REACH * 2 + 4, 40, { kind: 'rail', bridge: true });
    }
    city.landmarks.push({ kind: x === TRAM_X ? 'cableBridge' : 'archBridge', x, half: h });
  }

  // ---- reserved plots for story places ----
  const reserved = [
    { x0: 53, z0: 200, x1: 80, z1: 224 },
    { x0: -124, z0: -127, x1: -95, z1: -100 },
    { x0: 53, z0: 100, x1: 102, z1: 150 },
    { x0: 326, z0: 100, x1: 394, z1: 168 },
    { x0: 190, z0: -320, x1: 226, z1: -290 },
    { x0: -160, z0: -224, x1: -124, z1: -195 },
  ];
  const isReserved = (r) => reserved.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.z0 < q.z1 && r.z1 > q.z0);

  const building = (x, z, w, d, h, o = {}) => {
    const b = {
      x, z, w, d, h, y: 0, style: 'brick', color: 0x8a5a44, seed: Math.floor(rng.next() * 1e4),
      roof: 'flat', shop: false, solid: true, ...o,
    };
    city.buildings.push(b);
    if (b.solid) {
      paint(x - w / 2, z - d / 2, x + w / 2, z + d / 2, S.BUILDING);
      box(x, z, w, d, b.y + h, { kind: 'building' });
    }
    return b;
  };
  const SHOPS = [
    'Bakkerij Kruimel', 'Lek & Plak Fietsen', 'Café Laatste Tram', 'Nachtwinkel Nooit Dicht',
    'Paraplu Paleis', 'Kapper Knip', 'Haring Harrie', 'Bami & Zonen', 'Wasserette Droog',
    'Kaas en Zo', 'Boekhandel Ezelsoor', 'Tosti Totaal', 'Plantenasiel', 'Bloemen Bep',
    'Drogist Hatsjoe', 'IJzerwaren Bout', 'Café De Regenpijp', 'Pannenkoek 10', 'Tweede Kansje',
    'Koffie Verkeerd', 'Slagerij Worst', 'Platenzaak Kras', 'Snoep & Zo', 'Schoenen Sjokker',
  ];
  let shopIndex = 0;
  // Sign on whichever long side faces outwards from the block centre.
  const sign = (b, text, face, y = 3.7, color = null) => {
    const f = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[face];
    const span = f[0] ? b.d : b.w;
    city.signs.push({
      text, y,
      x: b.x + f[0] * (b.w / 2 + 0.36), z: b.z + f[1] * (b.d / 2 + 0.36),
      yaw: Math.atan2(f[0], f[1]), w: Math.min(span * 0.8, 9), h: 1.1,
      color: color ?? rng.pick([0xff5a3c, 0xffc23c, 0x3ce0ff, 0xff4fa0, 0x7dff8a, 0xffffff]),
    });
  };
  const outward = (b, blk) => {
    const cx = (blk.x0 + blk.x1) / 2;
    const cz = (blk.z0 + blk.z1) / 2;
    const dx = (b.x - cx) / (blk.x1 - blk.x0);
    const dz = (b.z - cz) / (blk.z1 - blk.z0);
    return Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : dz > 0 ? 's' : 'n';
  };
  const shopFront = (b, blk, chance) => {
    if (!rng.chance(chance)) return;
    b.shop = true;
    sign(b, SHOPS[shopIndex++ % SHOPS.length], outward(b, blk));
  };
  const tree = (x, z, s = 1) => {
    city.trees.push({ x, z, s, seed: rng.next() });
    post(x, z, 0.28, 8, { kind: 'tree' });
  };
  const free = (x, z, pad = 1) => {
    for (const [dx, dz] of [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]]) {
      const c = city.surface(x + dx, z + dz);
      if (c === S.BUILDING || c === S.WATER || c === S.ROAD || c === S.BIKE || c === S.TRAM) return false;
    }
    return true;
  };
  const prop = (kind, x, z, yaw = 0, extra) => city.props.push({ kind, x, z, yaw, ...extra });

  const parkingLot = (r) => {
    paint(r.x0, r.z0, r.x1, r.z1, S.PARKING);
    const w = r.x1 - r.x0;
    const alongX = w > r.z1 - r.z0;
    const len = alongX ? w : r.z1 - r.z0;
    const n = Math.floor((len - 3) / 3.1);
    for (let k = 0; k < n; k++) {
      const t = 1.5 + 3.1 * (k + 0.5);
      for (const side of [0, 1]) {
        const deep = side ? -3.2 : 3.2;
        const x = alongX ? r.x0 + t : (side ? r.x1 : r.x0) + deep;
        const z = alongX ? (side ? r.z1 : r.z0) + deep : r.z0 + t;
        const yaw = alongX ? (side ? Math.PI : 0) : side ? -Math.PI / 2 : Math.PI / 2;
        if (!alongX && r.x1 - r.x0 < 15 && side) continue;
        if (alongX && r.z1 - r.z0 < 15 && side) continue;
        city.parking.push({ x, z, yaw, used: rng.chance(0.55) });
        city.markings.push(alongX ? { x: x - 1.55, z, w: 0.12, d: 5 } : { x, z: z - 1.55, w: 5, d: 0.12 });
      }
    }
  };

  const split = (r, max, out) => {
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    if (w <= max && d <= max) { out.push(r); return out; }
    const t = rng.range(0.42, 0.58);
    if (w > d) {
      split({ ...r, x1: r.x0 + w * t }, max, out);
      split({ ...r, x0: r.x0 + w * t }, max, out);
    } else {
      split({ ...r, z1: r.z0 + d * t }, max, out);
      split({ ...r, z0: r.z0 + d * t }, max, out);
    }
    return out;
  };

  const BRICK = [0x7a4636, 0x8f5b41, 0x6b4a3c, 0x9b6b4c, 0x5d3f38, 0xa67c5b, 0x745046];
  const PALE = [0xd8d2c4, 0xb9b4a8, 0xc9b79a, 0x9fa8a3];
  const GLASS = [0x49606b, 0x5b7480, 0x3d4f5c, 0x6f8288, 0x7c8c8a, 0x39474f];

  const tower = (r, minH, maxH) => {
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    const x = (r.x0 + r.x1) / 2;
    const z = (r.z0 + r.z1) / 2;
    const h = rng.range(minH, maxH);
    const glass = rng.chance(0.62);
    const color = glass ? rng.pick(GLASS) : rng.pick(PALE);
    const style = glass ? 'glass' : 'concrete';
    const base = building(x, z, w, d, 8, { style: 'plinth', color: 0x4a4f52, shop: true });
    const kind = rng.int(0, 3);
    if (kind === 0) {
      // Volumes stacked slightly out of line, like shifted boxes.
      let y = 8;
      let k = 0;
      while (y < h) {
        const hh = Math.min(h - y, rng.range(14, 26));
        const off = (k % 2 ? 1 : -1) * Math.min(2.2, w * 0.07);
        building(x + off, z - off * 0.6, w * 0.8, d * 0.8, hh, { y, style, color, solid: false, cap: true });
        y += hh;
        k++;
      }
    } else if (kind === 1) {
      building(x - w * 0.2, z, w * 0.46, d * 0.84, h - 8, { y: 8, style, color, solid: false });
      building(x + w * 0.24, z, w * 0.42, d * 0.7, (h - 8) * 0.68, { y: 8, style, color: rng.pick(PALE), solid: false });
    } else if (kind === 2) {
      building(x, z, w * 0.88, d * 0.88, (h - 8) * 0.55, { y: 8, style, color, solid: false });
      building(x, z, w * 0.62, d * 0.62, (h - 8) * 0.45, { y: 8 + (h - 8) * 0.55, style, color, solid: false });
    } else {
      building(x, z, w * 0.82, d * 0.82, h - 8, { y: 8, style, color, solid: false });
    }
    base.top = h;
    return base;
  };

  const generators = {
    centrum(b, r) {
      for (const lot of split(r, 44, [])) {
        if (isReserved(lot)) continue;
        const roll = rng.next();
        const g = { x0: lot.x0 + 2.5, z0: lot.z0 + 2.5, x1: lot.x1 - 2.5, z1: lot.z1 - 2.5 };
        if (roll < 0.14) {
          parkingLot({ x0: lot.x0 + 1, z0: lot.z0 + 1, x1: lot.x1 - 1, z1: lot.z1 - 1 });
        } else if (roll < 0.26) {
          for (let k = 0; k < 7; k++) tree(rng.range(g.x0, g.x1), rng.range(g.z0, g.z1), rng.range(0.8, 1.2));
          prop('bench', (g.x0 + g.x1) / 2, (g.z0 + g.z1) / 2, rng.range(0, 6));
        } else if (roll < 0.62) {
          shopFront(tower(g, 34, 105), b, 0.8);
        } else {
          const c = building((g.x0 + g.x1) / 2, (g.z0 + g.z1) / 2, g.x1 - g.x0, g.z1 - g.z0, rng.range(14, 28), {
            style: rng.chance(0.5) ? 'concrete' : 'brick', color: rng.pick(rng.chance(0.5) ? PALE : BRICK),
          });
          shopFront(c, b, 0.95);
        }
      }
    },
    kop(b, r) {
      for (const lot of split(r, 56, [])) {
        if (isReserved(lot)) continue;
        const g = { x0: lot.x0 + 4, z0: lot.z0 + 4, x1: lot.x1 - 4, z1: lot.z1 - 4 };
        if (rng.chance(0.18)) parkingLot({ x0: lot.x0 + 1, z0: lot.z0 + 1, x1: lot.x1 - 1, z1: lot.z1 - 1 });
        else shopFront(tower(g, 48, 128), b, 0.7);
      }
    },
    oud(b, r) {
      // Buildings around the edge of the block, a green courtyard inside.
      const depth = 13;
      const run = (x0, z0, x1, z1) => {
        const alongX = x1 - x0 > z1 - z0;
        let t = alongX ? x0 : z0;
        const end = alongX ? x1 : z1;
        while (end - t > 9) {
          let w = rng.range(11, 20);
          if (end - t - w < 9) w = end - t;
          const q = alongX ? { x0: t, x1: t + w, z0, z1 } : { x0, x1, z0: t, z1: t + w };
          t += w;
          if (isReserved(q) || rng.chance(0.1)) continue;
          const c = building((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2, q.x1 - q.x0, q.z1 - q.z0, rng.int(3, 5) * 3.3 + 1.2, {
            color: rng.pick(BRICK), roof: rng.chance(0.45) ? 'gable' : 'flat', ridge: alongX ? 'x' : 'z',
          });
          shopFront(c, b, 0.4);
        }
      };
      paint(r.x0 + depth, r.z0 + depth, r.x1 - depth, r.z1 - depth, S.GRASS);
      run(r.x0, r.z0, r.x1, r.z0 + depth);
      run(r.x0, r.z1 - depth, r.x1, r.z1);
      run(r.x0, r.z0 + depth, r.x0 + depth, r.z1 - depth);
      run(r.x1 - depth, r.z0 + depth, r.x1, r.z1 - depth);
      for (let k = 0; k < 8; k++) {
        const x = rng.range(r.x0 + depth + 3, r.x1 - depth - 3);
        const z = rng.range(r.z0 + depth + 3, r.z1 - depth - 3);
        if (free(x, z, 2) && !isReserved({ x0: x, x1: x, z0: z, z1: z })) tree(x, z, rng.range(0.7, 1.3));
      }
    },
    zuid(b, r) {
      // Terraces of narrow houses, back gardens, and a lane through the middle.
      paint(r.x0, r.z0, r.x1, r.z1, S.GRASS);
      const mid = (r.z0 + r.z1) / 2;
      paint(r.x0, mid - 4, r.x1, mid + 4, S.PLAZA);
      const rows = [r.z0 + 5.5, mid - 10, mid + 10, r.z1 - 5.5];
      rows.forEach((z, ri) => {
        let x = r.x0;
        while (r.x1 - x > 14) {
          const n = Math.min(rng.int(4, 7), Math.floor((r.x1 - x) / 6.4));
          if (n < 2) break;
          const q = { x0: x, x1: x + n * 6.4, z0: z - 5.5, z1: z + 5.5 };
          x = q.x1 + 4.2;
          paint(q.x1, r.z0, q.x1 + 4.2, r.z1, S.PLAZA);
          if (isReserved(q)) continue;
          if (rng.chance(0.13)) { parkingLot(q); continue; }
          const base = rng.pick(BRICK);
          paint(q.x0, q.z0, q.x1, q.z1, S.BUILDING);
          box((q.x0 + q.x1) / 2, z, q.x1 - q.x0, 11, 9, { kind: 'building' });
          for (let k = 0; k < n; k++) {
            building(q.x0 + 6.4 * (k + 0.5), z, 6.4, 11, rng.chance(0.2) ? 9.3 : 6.4, {
              solid: false, color: rng.chance(0.25) ? rng.pick(PALE) : base, roof: 'gable', ridge: 'x', style: 'house',
              door: ri === 0 || ri === 2 ? 'n' : 's',
            });
          }
        }
      });
      for (let k = 0; k < 14; k++) {
        const x = rng.range(r.x0 + 2, r.x1 - 2);
        const z = mid + (rng.chance(0.5) ? 20 : -20) + rng.range(-3, 3);
        if (free(x, z, 1.5) && !isReserved({ x0: x, x1: x, z0: z, z1: z })) tree(x, z, rng.range(0.5, 0.8));
      }
    },
    haven(b, r) {
      paint(r.x0, r.z0, r.x1, r.z1, S.YARD);
      for (const lot of split(r, 62, [])) {
        if (isReserved(lot)) continue;
        const g = { x0: lot.x0 + 4, z0: lot.z0 + 4, x1: lot.x1 - 4, z1: lot.z1 - 4 };
        if (rng.chance(0.24)) {
          for (let k = 0; k < 3; k++) stack(g.x0 + 5 + k * 10, (g.z0 + g.z1) / 2, 1, rng.int(1, 3), Math.PI / 2);
        } else {
          building((g.x0 + g.x1) / 2, (g.z0 + g.z1) / 2, g.x1 - g.x0, g.z1 - g.z0, rng.range(8, 13), {
            style: 'shed', color: rng.pick([0x5f7277, 0x8a8f8c, 0x7b5548, 0x3f5a66, 0xa39a86]), roof: 'saw',
          });
        }
      }
    },
    park(b, r) {
      paint(r.x0, r.z0, r.x1, r.z1, S.GRASS);
      const cx = (r.x0 + r.x1) / 2;
      const cz = (r.z0 + r.z1) / 2;
      paint(r.x0, cz - 2, r.x1, cz + 2, S.PLAZA);
      paint(cx - 2, r.z0, cx + 2, r.z1, S.PLAZA);
      city.landmarks.push({ kind: 'pond', x: cx - 55, z: cz + 19, rx: 26, rz: 11 });
      for (let a = 0; a < 62; a++) {
        const x = rng.range(r.x0 + 4, r.x1 - 4);
        const z = rng.range(r.z0 + 4, r.z1 - 4);
        if (Math.abs(x - cx) < 5 || Math.abs(z - cz) < 5) continue;
        if (((x - cx + 55) / 30) ** 2 + ((z - cz - 19) / 15) ** 2 < 1) continue;
        tree(x, z, rng.range(0.9, 1.7));
      }
      for (let k = -4; k <= 4; k++) if (k) prop('bench', cx + k * 22, cz + 3.2, Math.PI);
    },
    spriet(b, r) {
      // A slim observation tower on a lawn.
      paint(r.x0, r.z0, r.x1, r.z1, S.GRASS);
      const x = (r.x0 + r.x1) / 2;
      const z = r.z0 + 46;
      paint(x - 3, z, x + 3, r.z1, S.PLAZA);
      paint(x - 13, z - 13, x + 13, z + 13, S.PLAZA);
      post(x, z, 6, 150, { kind: 'building' });
      city.landmarks.push({ kind: 'spriet', x, z });
      for (let k = 0; k < 20; k++) {
        const tx = rng.range(r.x0 + 3, r.x1 - 3);
        const tz = rng.range(r.z0 + 3, r.z1 - 3);
        if (dist(tx, tz, x, z) > 20 && Math.abs(tx - x) > 6) tree(tx, tz, rng.range(0.9, 1.5));
      }
    },
    dobbel(b, r) {
      // The Dice: tumbled cube homes balanced on stalks above a square.
      const cols = 5;
      const rows = 3;
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = r.x0 + ((r.x1 - r.x0) * (i + 0.5)) / cols;
          const z = r.z0 + ((r.z1 - r.z0) * (j + 0.5)) / rows + (i % 2 ? 4 : -4);
          post(x, z, 1.7, 30, { kind: 'building' });
          city.landmarks.push({ kind: 'die', x, z, yaw: rng.range(0, 6.28), color: rng.pick([0xf2b632, 0xf2d24a, 0xe8e2d0, 0xd9553b]) });
        }
      }
    },
    markt(b, r) {
      // A walk-through market hall under a great arch.
      const x = (r.x0 + r.x1) / 2;
      const z = (r.z0 + r.z1) / 2;
      const w = 56;
      const d = 58;
      for (const s of [-1, 1]) {
        paint(x + s * 20 - 8, z - d / 2, x + s * 20 + 8, z + d / 2, S.BUILDING);
        box(x + s * 20, z, 16, d, 40, { kind: 'building' });
      }
      city.landmarks.push({ kind: 'markt', x, z, w, d, h: 34 });
      for (let k = -2; k <= 2; k++) for (const s of [-1, 1]) prop('stall', x + s * 6.5, z + k * 10, s > 0 ? -Math.PI / 2 : Math.PI / 2, { solid: true });
      for (const s of [-1, 1]) {
        parkingLot(s < 0 ? { x0: r.x0 + 1, z0: r.z0 + 1, x1: r.x1 - 1, z1: r.z0 + 15 } : { x0: r.x0 + 1, z0: r.z1 - 15, x1: r.x1 - 1, z1: r.z1 - 1 });
      }
    },
    station(b, r) {
      const x = (r.x0 + r.x1) / 2;
      const w = r.x1 - r.x0 - 8;
      const z = r.z0 + 20;
      building(x, z, w, 32, 11, { style: 'plinth', color: 0x9aa3a6, shop: true, flatCap: false });
      city.landmarks.push({ kind: 'station', x, z, w, d: 32 });
      sign({ x, z, w, d: 32 }, 'NATTE STAD CENTRAAL', 's', 8.2, 0xffffff);
      for (let k = -3; k <= 3; k++) if (k) tree(x + k * 14, r.z1 - 10, 0.9);
    },
    teil(b, r) {
      // The Tub: a football stadium in a sea of parking spaces.
      paint(r.x0, r.z0, r.x1, r.z1, S.PARKING);
      const x = (r.x0 + r.x1) / 2 + 18;
      const z = (r.z0 + r.z1) / 2;
      const seg = 28;
      for (let k = 0; k < seg; k++) {
        const a = (k / seg) * Math.PI * 2;
        const cx = x + Math.cos(a) * 62;
        const cz = z + Math.sin(a) * 48;
        const tx = -Math.sin(a) * 62;
        const tz = Math.cos(a) * 48;
        box(cx, cz, 20, 15.5, 26, { kind: 'building', yaw: Math.atan2(tx, tz) });
        for (let q = -7; q <= 7; q += 1) for (let p = -7; p <= 7; p += 1) {
          const l = Math.hypot(tx, tz);
          const sx = cx + (tx / l) * q + Math.cos(a) * p;
          const sz = cz + (tz / l) * q + Math.sin(a) * p;
          paint(sx - 0.5, sz - 0.5, sx + 0.5, sz + 0.5, S.BUILDING);
        }
      }
      city.landmarks.push({ kind: 'teil', x, z, rx: 62, rz: 48 });
      for (let k = 0; k < 4; k++) {
        const z0 = r.z0 + 8 + k * 38;
        parkingLot({ x0: r.x0 + 4, z0, x1: r.x0 + 62, z1: z0 + 20 });
      }
      for (const p of [[r.x0 + 72, r.z0 + 12], [r.x0 + 72, r.z1 - 12], [r.x1 - 10, r.z0 + 12], [r.x1 - 10, r.z1 - 12]]) {
        city.landmarks.push({ kind: 'floodlight', x: p[0], z: p[1] });
        post(p[0], p[1], 0.8, 40);
      }
      ramp(r.x1 - 34, r.z1 - 9, -Math.PI / 2, 12, 5, 2.4);
    },
    terminal(b, r) {
      paint(r.x0 - 4, RIVER, r.x1 + 4, r.z1 + 4, S.YARD);
      for (const x of [-390, -330, -270, -210]) {
        city.landmarks.push({ kind: 'quayCrane', x, z: CRANE.z, twelve: x === CRANE.x });
        for (const s of [-1, 1]) for (const q of [-1, 1]) box(x + s * 9, CRANE.z + q * 9, 1.6, 1.6, 40, { kind: 'leg' });
      }
      // Container stacks with driving aisles between them.
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 7; col++) {
          const x = -400 + col * 36;
          const z = 128 + row * 28;
          if (Math.abs(x + 290) < 12 || rng.chance(0.12)) continue;
          stack(x, z, 2, rng.int(1, 4), Math.PI / 2, 4);
        }
      }
      const X0 = r.x0 - 2;
      const X1 = r.x1 + 2;
      const Z1 = r.z1 + 2;
      fence(X0, RIVER + 1, X0, Z1);
      fence(X0, Z1, -300, Z1);
      fence(-280, Z1, X1, Z1);
      fence(X1, Z1, X1, 151);
      fence(X1, 133, X1, RIVER + 1);
      building(-304, r.z1 - 5, 5, 5, 3.4, { style: 'plinth', color: 0xc9b79a });
      ramp(-365, 107, Math.PI / 2, 13, 5, 2.8);
      ramp(-190, 262, -Math.PI / 2, 12, 5, 2.4);
    },
  };

  const CONTAINER = [0xb5442e, 0x2d6a8a, 0xd08a2c, 0x4c7a4a, 0x8b8f93, 0x7a3550, 0xe0d6bd];
  // Containers are 12.2 x 2.5 x 2.6 m; `wide` of them side by side, `high` layers.
  function stack(x, z, wide, high, yaw, gapRows = 2) {
    const n = wide * gapRows;
    const wd = n * 2.6;
    const alongX = Math.abs(Math.cos(yaw)) < 0.5;
    for (let k = 0; k < n; k++) {
      const layers = Math.max(1, high - (rng.chance(0.3) ? 1 : 0));
      for (let l = 0; l < layers; l++) {
        const o = (k - (n - 1) / 2) * 2.6;
        city.containers.push({
          x: alongX ? x : x + o, z: alongX ? z + o : z, y: l * 2.62, yaw, color: rng.pick(CONTAINER),
        });
      }
    }
    const w = alongX ? 12.2 : wd;
    const d = alongX ? wd : 12.2;
    box(x, z, w, d, high * 2.62, { kind: 'container' });
    paint(x - w / 2, z - d / 2, x + w / 2, z + d / 2, S.BUILDING);
  }
  function fence(x0, z0, x1, z1) {
    city.fences.push({ x0, z0, x1, z1 });
    box((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) + 0.3, Math.abs(z1 - z0) + 0.3, 2.6, { kind: 'fence' });
  }
  // Wedge that rises along its yaw; a car leaves it at height h.
  function ramp(x, z, yaw, len, wid, h) {
    const r = { x, z, yaw, len, wid, h, s: Math.sin(yaw), c: Math.cos(yaw) };
    city.ramps.push(r);
    box(x + r.s * (len / 2 + 0.2), z + r.c * (len / 2 + 0.2), wid, 0.3, h, { yaw, kind: 'ramp' });
    for (const q of [-1, 1]) {
      box(x + r.s * len * 0.2 - r.c * q * (wid / 2 + 0.1), z + r.c * len * 0.2 + r.s * q * (wid / 2 + 0.1), 0.2, len * 0.55, h * 0.55, { yaw, kind: 'ramp' });
    }
  }

  // ---- blocks ----
  const done = new Set();
  const doBank = (id, X, Z) => {
    const D = DISTRICTS[id];
    for (let j = 0; j < Z.length - 1; j++) {
      for (let i = 0; i < X.length - 1; i++) {
        if (done.has(cellKey(id, i, j))) continue;
        const m = mergedCells.get(cellKey(id, i, j)) ?? { i0: i, i1: i, j0: j, j1: j };
        for (let a = m.i0; a <= m.i1; a++) for (let c = m.j0; c <= m.j1; c++) done.add(cellKey(id, a, c));
        const za = Z[m.j0];
        const zb = Z[m.j1 + 1];
        const b = {
          id: city.blocks.length, kind: D[j][i],
          x0: X[m.i0] + halfOfV(X[m.i0]), x1: X[m.i1 + 1] - halfOfV(X[m.i1 + 1]),
          z0: Math.min(za, zb) + HALF, z1: Math.max(za, zb) - HALF,
        };
        city.blocks.push(b);
        paint(b.x0, b.z0, b.x1, b.z1, S.WALK);
        const r = { x0: b.x0 + WALK, z0: b.z0 + WALK, x1: b.x1 - WALK, z1: b.z1 - WALK };
        paint(r.x0, r.z0, r.x1, r.z1, S.PLAZA);
        generators[b.kind](b, r);
      }
    }
  };
  doBank('N', NX, NZ);
  doBank('S', SX, SZ);

  // ---- story places ----
  paint(53.6, 200.2, 80, 224, S.PLAZA);
  const snack = building(66, 215, 14, 9, 4.6, { style: 'plinth', color: 0xe8c23a, shop: true });
  sign(snack, 'DE VETTE MEEUW', 'n', 4.0, 0xff5a3c);
  for (const k of [-1, 0, 1]) prop('table', 66 + k * 4.4, 208.4);
  city.landmarks.push({ kind: 'gull', x: 66, z: 211.5, y: 4.6 });

  paint(-124, -127, -95, -100, S.PLAZA);
  const shop = building(-108, -117, 14, 12, 6.2, { style: 'shed', color: 0x3f7d74, shop: true });
  sign(shop, 'FENNA FIXT FIETSEN', 's', 4.4, 0x7dff8a);

  paint(53.6, 100.2, 102, 150, S.PLAZA);
  building(80, 125, 30, 30, 9, { style: 'plinth', color: 0x23292e, shop: true });
  building(80, 125, 24, 24, 60, { y: 9, style: 'glass', color: 0x1f2b33, solid: false });
  building(83, 122, 20, 20, 54, { y: 69, style: 'glass', color: 0x1f2b33, solid: false });
  city.landmarks.push({ kind: 'brein', x: 80, z: 125, y: 123 });
  sign({ x: 80, z: 125, w: 30, d: 30 }, 'HAVENBREIN', 'n', 7.0, 0x3ce0ff);

  paint(326, 104, 394, 168, S.YARD);
  fence(328, 110, 352, 110); fence(368, 110, 392, 110);
  fence(328, 110, 328, 166); fence(392, 110, 392, 166); fence(328, 166, 392, 166);
  building(360, 157, 40, 14, 7, { style: 'shed', color: 0x6e4a3a, roof: 'saw' });
  stack(338, 134, 1, 2, 0); stack(383, 132, 1, 1, 0);

  const hosp = building(208, -305, 32, 24, 19, { style: 'concrete', color: 0xd8d2c4, shop: true });
  sign(hosp, 'SINT-DRUPPEL', 's', 5, 0x7dff8a);
  const pol = building(-142, -209, 32, 24, 13, { style: 'concrete', color: 0x9fa8a3, shop: true });
  sign(pol, 'STADSWACHT', 's', 5, 0x3ce0ff);

  // Houseboats, and Sjaan's own with its crane-yellow cabin.
  const boats = [[-100, 63, 0xf2b632], [-60, 63, 0x3f7d74], [-20, 63, 0x8f3f3a], [230, -63, 0x2d6a8a], [270, -63, 0xb5442e], [-260, -63, 0x4c7a4a], [-220, -63, 0xd8d2c4]];
  for (const [x, z, color] of boats) city.landmarks.push({ kind: 'houseboat', x, z, color, side: Math.sign(z) });

  // Tram portals at both ends of the line.
  city.tram = { x: TRAM_X, z0: -486, z1: 492, offset: 1.75, stops: [-415, -232, -112, 114, 240, 425] };
  for (const s of [-1, 1]) {
    const z = s < 0 ? -492 : 498;
    paint(TRAM_X - 6, Math.min(z, s * 466), TRAM_X + 6, Math.max(z, s * 466), S.TRAM);
    city.landmarks.push({ kind: 'portal', x: TRAM_X, z, side: s });
    for (const q of [-1, 1]) box(TRAM_X + q * 6.6, z, 1.2, 16, 8);
    box(TRAM_X, z + s * 8, 14, 1, 8);
  }

  // ---- street furniture ----
  for (const e of city.edges) {
    if (e.bridge) {
      for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) {
        city.lamps.push({ x: e.a.x + s * (e.half - 0.25), z: k * 20, y: bridgeHeight(k * 20), yaw: s > 0 ? -Math.PI / 2 : Math.PI / 2, fixed: true });
      }
      continue;
    }
    const vertical = e.axis === 'z';
    const start = (vertical ? e.a.z + e.a.hh : e.a.x + e.a.hv) + 9;
    const end = (vertical ? e.b.z - e.b.hh : e.b.x - e.b.hv) - 9;
    const leafy = rng.chance(0.6);
    for (const s of [-1, 1]) {
      const off = s * (e.half + 0.7);
      let k = 0;
      for (let t = start + (s > 0 ? 7 : 0); t <= end; t += 7, k++) {
        const x = vertical ? e.a.x + off : t;
        const z = vertical ? t : e.a.z + off;
        const code = city.surface(x, z);
        if (code !== S.WALK && code !== S.PLAZA && code !== S.YARD) continue;
        const face = vertical ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : s > 0 ? Math.PI : 0;
        if (k % 4 === 0) city.lamps.push({ x, z, y: 0, yaw: face });
        else if (k % 4 === 2 && leafy) tree(x, z, 0.8);
        else if (rng.chance(0.13)) prop('bin', x, z, face);
        else if (rng.chance(0.12)) prop('bollard', x, z);
        else if (rng.chance(0.1)) { prop('rack', x, z, face); city.bikeRacks.push({ x, z, yaw: vertical ? 0 : Math.PI / 2 }); }
      }
    }
  }
  for (let x = -410; x < 470; x += 9) {
    for (const s of [-1, 1]) {
      if (city.surface(x, s * 72) === S.PLAZA && Math.abs(x + 100) > 6) prop('bollard', x, s * 71.4);
    }
  }
  for (let x = -400; x < 460; x += 34) {
    for (const s of [-1, 1]) if (city.surface(x, s * 76) === S.PLAZA && Math.abs(x + 100) > 14) prop('bench', x, s * 76, s > 0 ? Math.PI : 0);
  }
  ramp(-250, -77, Math.PI / 2, 11, 4.6, 2.1);
  ramp(300, 77, -Math.PI / 2, 11, 4.6, 2.1);

  // ---- the edge of town: a dyke ----
  const m = 6;
  box(0, WORLD.minZ + m, W, 2, 40, { kind: 'edge' });
  box(0, WORLD.maxZ - m, W, 2, 40, { kind: 'edge' });
  box(WORLD.minX + m, 0, 2, H, 40, { kind: 'edge' });
  box(WORLD.maxX - m, 0, 2, H, 40, { kind: 'edge' });
  for (let k = 0; k < 150; k++) {
    const side = rng.int(0, 3);
    const x = side < 2 ? rng.range(-480, 480) : side === 2 ? rng.range(-486, -446) : rng.range(432, 486);
    const z = side === 0 ? rng.range(-515, -476) : side === 1 ? rng.range(482, 515) : rng.range(-510, 510);
    if (free(x, z, 3) && city.surface(x, z) === S.GRASS && Math.abs(x - TRAM_X) > 14) tree(x, z, rng.range(1, 1.8));
  }

  // Props that stop a person or a car; light ones get knocked flying instead.
  for (const p of city.props) if (p.solid) box(p.x, p.z, 3, 3, 2.6, { kind: 'stall' });

  // ---- lost umbrellas ----
  const spots = [
    [-100, 88 - 12], [80, -76], [-255, -140], [-315, -325], [-22, -386], [95, -232], [207, -138], [330, -225],
    [440, -480], [-470, -480], [-290, 270], [-398, 77], [60, 240], [365, 122], [240, 440], [440, 300],
    [-60, 238], [-220, 338], [120, 340], [460, 77],
  ];
  for (const [sx, sz] of spots) {
    let x = sx;
    let z = sz;
    for (let k = 0; k < 400 && !walkable(x, z); k++) {
      const a = k * 2.4;
      x = sx + Math.cos(a) * k * 0.15;
      z = sz + Math.sin(a) * k * 0.15;
    }
    city.umbrellas.push({ x, z, id: city.umbrellas.length });
  }
  function walkable(x, z) {
    if (!free(x, z, 1.4)) return false;
    return !city.colliders.some((c) => (c.r ? dist(x, z, c.x, c.z) < c.r + 1 : Math.abs(x - c.x) < c.hx + 1 && Math.abs(z - c.z) < c.hz + 1));
  }
  city.walkable = walkable;

  // ---- height queries ----
  city.groundHeight = (x, z) => {
    const code = city.surface(x, z);
    if (code === S.BRIDGE) return bridgeHeight(z);
    if (code === S.WATER) return WATER_Y - 3;
    for (const r of city.ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const f = dx * r.s + dz * r.c;
      const l = -dx * r.c + dz * r.s;
      if (Math.abs(f) <= r.len / 2 && Math.abs(l) <= r.wid / 2) return ((f + r.len / 2) / r.len) * r.h;
    }
    return 0;
  };
  // Pavements sit a curb higher; only people and wheels care.
  city.footHeight = (x, z) => {
    const g = city.groundHeight(x, z);
    if (g !== 0) return g;
    const c = city.surface(x, z);
    return c === S.ROAD || c === S.BIKE || c === S.TRAM ? 0 : CURB;
  };
  city.isWater = (x, z) => city.surface(x, z) === S.WATER;

  // True if nothing tall stands between two points.
  city.lineOfSight = (ax, az, bx, bz) => {
    const d = dist(ax, az, bx, bz);
    const n = Math.ceil(d / 2);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      if (city.surface(ax + (bx - ax) * t, az + (bz - az) * t) === S.BUILDING) return false;
    }
    return true;
  };

  buildNav(city);
  return city;
}

export function bridgeHeight(z) {
  if (Math.abs(z) >= BRIDGE_REACH) return 0;
  return BRIDGE_H * (0.5 + 0.5 * Math.cos((Math.PI * z) / BRIDGE_REACH));
}

// ---- navigation ----
const DIRS = { n: { x: 0, z: -1 }, s: { x: 0, z: 1 }, e: { x: 1, z: 0 }, w: { x: -1, z: 0 } };
const OPP = { n: 's', s: 'n', e: 'w', w: 'e' };
const RIGHT = { n: 'e', e: 's', s: 'w', w: 'n' };

function buildNav(city) {
  city.other = (e, n) => (e.a === n ? e.b : e.a);

  // Straight lane along edge e when leaving node `from`; `off` metres right of centre.
  city.lane = (e, from, off) => {
    const fwd = e.a === from;
    const to = fwd ? e.b : e.a;
    if (e.axis === 'z') {
      const s = fwd ? 1 : -1;
      const x = from.x - s * off;
      return { x0: x, z0: from.z + s * from.hh, x1: x, z1: to.z - s * to.hh, dx: 0, dz: s, to };
    }
    const s = fwd ? 1 : -1;
    const z = from.z + s * off;
    return { x0: from.x + s * from.hv, z0: z, x1: to.x - s * to.hv, z1: z, dx: s, dz: 0, to };
  };

  // Ways out of a node for traffic that arrived heading `dir` (a compass letter).
  // Left turns only where no oncoming leg exists, which keeps two-phase lights conflict free.
  city.exits = (n, dir) => {
    const out = [];
    if (n.legs[dir]) out.push({ dir, e: n.legs[dir], w: 3 });
    const r = RIGHT[dir];
    if (n.legs[r]) out.push({ dir: r, e: n.legs[r], w: 1.4 });
    const l = OPP[r];
    if (n.legs[l] && !n.legs[dir]) out.push({ dir: l, e: n.legs[l], w: 1.4 });
    if (!out.length && n.legs[l]) out.push({ dir: l, e: n.legs[l], w: 1 });
    return out;
  };
  city.heading = (e, from) => (e.axis === 'z' ? (e.a === from ? 's' : 'n') : e.a === from ? 'e' : 'w');
  city.dirVec = DIRS;

  city.nearestNode = (x, z) => {
    let best = null;
    let bd = Infinity;
    for (const n of city.nodes) {
      const d = dist(x, z, n.x, n.z);
      if (d < bd && (Math.sign(n.z) === Math.sign(z) || Math.abs(z) < 74)) { bd = d; best = n; }
    }
    return best;
  };
  city.nearestEdge = (x, z) => {
    let best = null;
    let bd = Infinity;
    for (const e of city.edges) {
      const px = e.axis === 'x' ? clamp(x, e.a.x, e.b.x) : e.a.x;
      const pz = e.axis === 'z' ? clamp(z, e.a.z, e.b.z) : e.a.z;
      const d = dist(x, z, px, pz);
      if (d < bd) { bd = d; best = { e, x: px, z: pz, d }; }
    }
    return best;
  };
  // Shortest route between nodes (Dijkstra; the graph has about 70 nodes).
  city.route = (from, to) => {
    const D = new Float64Array(city.nodes.length).fill(Infinity);
    const prev = new Array(city.nodes.length).fill(null);
    const open = new Set([from]);
    D[from.id] = 0;
    while (open.size) {
      let n = null;
      for (const o of open) if (!n || D[o.id] < D[n.id]) n = o;
      if (n === to) break;
      open.delete(n);
      for (const k in n.legs) {
        const e = n.legs[k];
        const o = city.other(e, n);
        const d = D[n.id] + e.len;
        if (d < D[o.id]) { D[o.id] = d; prev[o.id] = n; open.add(o); }
      }
    }
    if (D[to.id] === Infinity) return [];
    const path = [];
    for (let n = to; n; n = prev[n.id]) path.unshift(n);
    return path;
  };
  // Fenced sites: a route in or out has to use a gate. `path` runs from outside to inside.
  const zones = [
    { x0: 328, z0: 110, x1: 392, z1: 166, gates: [[[360, 102], [360, 116]]] },
    { x0: -426, z0: 71, x1: -158, z1: 281.8, gates: [[[-290, 288], [-291, 272]], [[-153, 142], [-166, 142]]] },
  ];
  const zoneOf = (x, z) => zones.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
  city.routePoints = (x0, z0, x1, z1) => {
    const A = zoneOf(x0, z0);
    const B = zoneOf(x1, z1);
    if (A === B) return A ? yardRoute(A, x0, z0, x1, z1) : roadRoute(x0, z0, x1, z1);
    const best = (zone, x, z) => zone.gates.reduce((m, g) => (dist(g[0][0], g[0][1], x, z) < dist(m[0][0], m[0][1], x, z) ? g : m)).map(([a, b]) => ({ x: a, z: b }));
    let out = [];
    if (A) { const g = best(A, x0, z0); out = [...yardRoute(A, x0, z0, g[1].x, g[1].z), g[0]]; }
    let into = [];
    if (B) { const g = best(B, x0, z0); into = [g[0], g[1], ...yardRoute(B, g[1].x, g[1].z, x1, z1)]; }
    const from = out.length ? out[out.length - 1] : { x: x0, z: z0 };
    const to = into[0] ?? { x: x1, z: z1 };
    return [...out, ...roadRoute(from.x, from.z, to.x, to.z), ...into.slice(1)];
  };
  // Breadth-first search over 3 m cells inside a yard, then pull the path tight.
  const C = 3;
  const openCell = (x, z) => [[0, 0], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]].every(([a, b]) => city.surface(x + a, z + b) !== S.BUILDING);
  const clearLine = (a, b) => {
    const d = dist(a.x, a.z, b.x, b.z);
    for (let t = 0; t <= d; t += 1.5) if (!openCell(a.x + ((b.x - a.x) * t) / (d || 1), a.z + ((b.z - a.z) * t) / (d || 1))) return false;
    return true;
  };
  const yardRoute = (q, x0, z0, x1, z1) => {
    const end = { x: x1, z: z1 };
    if (clearLine({ x: x0, z: z0 }, end)) return [end];
    const cols = Math.floor((q.x1 - q.x0) / C);
    const rows = Math.floor((q.z1 - q.z0) / C);
    const cell = (x, z) => clamp(Math.floor((z - q.z0) / C), 0, rows - 1) * cols + clamp(Math.floor((x - q.x0) / C), 0, cols - 1);
    const at = (k) => ({ x: q.x0 + ((k % cols) + 0.5) * C, z: q.z0 + (Math.floor(k / cols) + 0.5) * C });
    const from = cell(x0, z0);
    const goal = cell(x1, z1);
    const prev = new Int32Array(cols * rows).fill(-1);
    prev[from] = from;
    const queue = [from];
    for (let h = 0; h < queue.length && prev[goal] < 0; h++) {
      const k = queue[h];
      const i = k % cols;
      for (const o of [i > 0 ? k - 1 : -1, i < cols - 1 ? k + 1 : -1, k - cols, k + cols]) {
        if (o < 0 || o >= prev.length || prev[o] >= 0) continue;
        const p = at(o);
        if (o !== goal && !openCell(p.x, p.z)) continue;
        prev[o] = k;
        queue.push(o);
      }
    }
    if (prev[goal] < 0) return [end];
    const raw = [end];
    for (let k = prev[goal]; k !== from; k = prev[k]) raw.unshift(at(k));
    const out = [];
    let here = { x: x0, z: z0 };
    for (let k = 0; k < raw.length; k++) {
      let j = raw.length - 1;
      while (j > k && !clearLine(here, raw[j])) j--;
      out.push(raw[j]); here = raw[j]; k = j;
    }
    return out;
  };
  // How far right of the centre line to drive here; keeps chasers off the tram tracks.
  city.keepRight = (x) => (Math.abs(x - TRAM_X) < 11 ? 5.45 : 2.1);
  // Road route as points, used by the map line and by chasing drivers.
  const roadRoute = (x0, z0, x1, z1) => {
    const A = city.nearestEdge(x0, z0);
    const B = city.nearestEdge(x1, z1);
    if (A.e === B.e) return dist(x0, z0, x1, z1) < 30 ? [{ x: x1, z: z1 }] : [{ x: B.x, z: B.z }, { x: x1, z: z1 }];
    let best = null;
    let bl = Infinity;
    for (const p of [A.e.a, A.e.b]) for (const q of [B.e.a, B.e.b]) {
      const r = city.route(p, q);
      if (!r.length) continue;
      let l = dist(A.x, A.z, p.x, p.z) + dist(B.x, B.z, q.x, q.z);
      for (let k = 1; k < r.length; k++) l += dist(r[k].x, r[k].z, r[k - 1].x, r[k - 1].z);
      if (l < bl) { bl = l; best = r; }
    }
    return [...(best ?? []).map((n) => ({ x: n.x, z: n.z })), { x: B.x, z: B.z }, { x: x1, z: z1 }];
  };

  // Two-phase lights. axis 'z' is north-south. Returns 'g', 'y' or 'r'.
  city.light = (n, axis, time) => {
    if (!n.signal) return 'g';
    const t = (time + n.offset) % 18;
    const p = axis === 'z' ? t : (t + 9) % 18;
    return p < 6.2 ? 'g' : p < 7.8 ? 'y' : 'r';
  };
}
