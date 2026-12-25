// The street network: crossings, lanes, traffic lights, footpaths, and the way from one place to another.
import { Path, contours, curve, even } from './fields.js';
import { JUNCTIONS, KINDS, STREETS } from './plan.js';
import { inside, toSegment } from './shape.js';
import { S, WORLD } from './surface.js';
import { clamp, dist } from '../core/util.js';

// Streets as { name, kind, half, walk, lane, bike, path, closed }, crossings { id, x, z, legs } and the pieces of street between them { a, b, path }.
export function network() {
  const nodes = []; const known = {}; const streets = []; const edges = []; let tram = null;
  const node = (k) => (known[k] ??= nodes[nodes.push({ id: nodes.length, x: JUNCTIONS[k][0], z: JUNCTIONS[k][1], legs: [] }) - 1]);
  for (const d of STREETS) {
    let pts; let stops; const K = KINDS[d.kind];
    if (d.circle) { // one way round, against the clock
      const [x, z, r] = d.circle; const at = d.at.map((k) => ({ k, a: Math.atan2(JUNCTIONS[k][1] - z, JUNCTIONS[k][0] - x) })).sort((p, q) => q.a - p.a); at.push({ k: at[0].k, a: at[0].a - 2 * Math.PI }); pts = []; stops = [];
      at.forEach((p, i) => { stops.push({ k: p.k, i: pts.length }); const q = at[i + 1]; const n = q ? Math.ceil(((p.a - q.a) * r) / 3) : 1; for (let k = 0; k < n; k++) { const a = p.a + (q ? ((q.a - p.a) * k) / n : 0); pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } });
    } else { const c = curve(d.line.map((p) => (typeof p === 'string' ? JUNCTIONS[p] : p)), 3); pts = c.pts; stops = d.line.flatMap((p, i) => (typeof p === 'string' ? [{ k: p, i: c.marks[i] }] : [])); }
    const first = stops[0].i; const last = stops[stops.length - 1].i; const street = { name: d.name, kind: d.kind, label: d.label, ...K, path: new Path(pts.slice(first, last + 1)), closed: !!d.circle }; streets.push(street);
    // Beyond its last junction the boulevard is only a tram track.
    for (const [a, b] of [[0, first], [last, pts.length - 1]]) if (b > a) streets.push({ name: 'Tramspoor', kind: 'track', ...KINDS.track, path: new Path(pts.slice(a, b + 1)), closed: false });
    if (d.kind === 'tram') tram = new Path(pts);
    for (let i = 0; i < stops.length - 1; i++) {
      const path = new Path(pts.slice(stops[i].i, stops[i + 1].i + 1)); const a = node(stops[i].k); const b = node(stops[i + 1].k); const z = path.pts.map((p) => p[1]);
      const e = { id: edges.length, a, b, street, path, len: path.len, half: K.half, lane: d.circle ? 1 : K.lane, bike: d.circle ? 4 : K.bike, tram: d.kind === 'tram', bridge: Math.min(...z) < -60 && Math.max(...z) > 60, oneway: !!d.circle, lanes: {} };
      const far = Math.min(17, path.len / 3); const p = path.at(far); const q = path.at(path.len - far); const unit = (x, z0) => { const l = Math.hypot(x, z0); return { x: x / l, z: z0 / l }; };
      e.dir = [unit(p.x - a.x, p.z - a.z), unit(q.x - b.x, q.z - b.z)]; e.cut = [0, 0]; e.phase = [0, 0]; e.gives = [false, false]; edges.push(e); a.legs.push(e); b.legs.push(e);
    }
  }
  const end = (e, n) => (e.a === n ? 0 : 1); const facing = (e, n) => e.dir[end(e, n)];
  for (const n of nodes) {
    // A lane ends where the kerb of the street it meets begins.
    for (const e of n.legs) for (const o of n.legs) if (o !== e) { const a = facing(e, n); const b = facing(o, n); const c = clamp(a.x * b.x + a.z * b.z, -1, 1); const s = Math.sqrt(1 - c * c); if (c > -0.86) e.cut[end(e, n)] = Math.max(e.cut[end(e, n)], Math.min(20, (o.half + e.half * c) / s)); }
    for (const e of n.legs) { const k = end(e, n); e.cut[k] = Math.min(Math.max(e.cut[k], n.legs.length > 2 ? 3 : 0.5), e.len * 0.42); }
    n.r = Math.max(...n.legs.map((e) => e.cut[end(e, n)]));
    // The straightest pair of legs is one phase of the lights, the rest the other.
    let best = Infinity; let pair = []; n.legs.forEach((e, i) => { for (const o of n.legs.slice(i + 1)) { const a = facing(e, n); const b = facing(o, n); const c = a.x * b.x + a.z * b.z; const same = e.street === o.street ? 0.25 : 0; if (c - same < best) { best = c - same; pair = [e, o]; } } });
    for (const e of n.legs) e.phase[end(e, n)] = pair.includes(e) ? 0 : 1;
    const big = n.legs.filter((e) => e.half > 5.5); const ring = n.legs.some((e) => e.oneway); n.signal = !ring && big.length > 2; n.offset = (((n.x * 7 + n.z * 13) % 16) + 16) % 16;
    // Without lights a side street gives way: to a roundabout, to a wider street, or to the street that runs straight on.
    if (!n.signal && n.legs.length > 2) for (const e of n.legs) e.gives[end(e, n)] = ring ? !e.oneway : big.length ? e.half < 5.5 : e.phase[end(e, n)] === 1;
  }
  return { nodes, edges, streets, tram, end, facing };
}

// Footpaths: a loop round every block, 1.9 m from the kerb, with the places where people cross to another one.
export function footpaths(kerb, net) {
  const walks = contours(kerb, 1.9).filter((l) => l.closed && l.pts.length > 40).map((l) => ({ path: new Path(even(l.pts, 3)), cross: [] })); const all = [];
  for (const w of walks) { w.len = w.path.len; let x0 = Infinity; let z0 = Infinity; let x1 = -Infinity; let z1 = -Infinity; for (const [x, z] of w.path.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } Object.assign(w, { x0, z0, x1, z1 }); }
  const near = (x, z) => { let best = null; for (const w of walks) { if (x < w.x0 - 3 || x > w.x1 + 3 || z < w.z0 - 3 || z > w.z1 + 3) continue; const n = w.path.near(x, z); if (n.d < 2.5 && n.d < (best?.d ?? 9)) best = { w, s: n.s, d: n.d }; } return best; };
  for (const e of net.edges) for (const k of [0, 1]) {
    const n = k ? e.b : e.a; if (n.legs.length < 3 || e.len < 40) continue; const s = e.cut[k] + 2.6; const at = k ? e.len - s : s; const p = e.path.at(at, e.half + 1.9); const q = e.path.at(at, -e.half - 1.9); const a = near(p.x, p.z); const b = near(q.x, q.z); if (!a || !b) continue;
    a.w.cross.push({ s: a.s, to: b.w, ts: b.s, node: n, edge: e }); b.w.cross.push({ s: b.s, to: a.w, ts: a.s, node: n, edge: e }); all.push({ e, k, s: at });
  }
  for (const w of walks) w.cross.sort((a, b) => a.s - b.s);
  return { walks, zebras: all };
}

export function navigation(city, net) {
  const { nodes, edges, end, facing } = net;
  city.other = (e, n) => (e.a === n ? e.b : e.a);
  // The lane along a street when leaving `from`, `off` metres right of the middle: points, their speed limit for a car, and the direction at either end.
  city.lane = (e, from, off) => {
    const back = e.a !== from; const key = `${back ? 'b' : 'a'}${off}`; if (e.lanes[key]) return e.lanes[key];
    const s0 = e.cut[back ? 1 : 0]; const s1 = e.len - e.cut[back ? 0 : 1]; const n = Math.max(2, Math.ceil((s1 - s0) / 5)); const pts = []; let len = 0; let d0; let d1;
    for (let k = 0; k <= n; k++) { const s = s0 + ((s1 - s0) * k) / n; const p = back ? e.path.at(e.len - s, -off) : e.path.at(s, off); pts.push({ x: p.x, z: p.z }); d1 = back ? { x: -p.dx, z: -p.dz } : { x: p.dx, z: p.dz }; d0 ??= d1; if (k) len += dist(p.x, p.z, pts[k - 1].x, pts[k - 1].z); }
    return (e.lanes[key] = { pts, len, d0, d1, to: city.other(e, from) });
  };
  // Ways out of a crossing for traffic that came in along `e`. turn is the angle, to the right when positive.
  // Left turns only where nobody comes from the other side, which keeps two-phase lights free of conflicts.
  city.exits = (n, e) => {
    const inn = facing(e, n); let out = [];
    for (const o of n.legs) { if (o === e || (o.oneway && o.a !== n)) continue; const d = facing(o, n); out.push({ e: o, turn: Math.atan2(d.x * inn.z - d.z * inn.x, -d.x * inn.x - d.z * inn.z), w: 1.4 }); }
    const on = out.reduce((m, o) => (Math.abs(o.turn) < Math.abs(m?.turn ?? 0.75) ? o : m), null); if (on) { on.w = 3; out = out.filter((o) => o === on || o.turn > 0); }
    const easy = out.filter((o) => Math.abs(o.turn) < 2.35); return easy.length ? easy : out.length ? out : [{ e, turn: Math.PI, w: 1 }];
  };
  // Two-phase lights for whoever arrives at n along e. Returns 'g', 'y' or 'r'.
  city.light = (n, e, time) => { if (!n.signal) return 'g'; const t = (time + n.offset + 9 * e.phase[end(e, n)]) % 18; return t < 6.2 ? 'g' : t < 7.8 ? 'y' : 'r'; };
  city.gives = (n, e) => e.gives[end(e, n)];
  city.cut = (n, e) => e.cut[end(e, n)];
  // A post on the right of every lane that has to stop for lights. yaw: where its lamps look.
  city.signals = nodes.filter((n) => n.signal).flatMap((n) => n.legs.map((e) => { const k = end(e, n); const d = e.cut[k] + 5.2; const p = e.path.at(k ? e.len - d : d, (k ? 1 : -1) * (e.half + 0.55)); return { n, e, x: p.x, z: p.z, yaw: k ? Math.atan2(-p.dx, -p.dz) : Math.atan2(p.dx, p.dz) }; }));

  const boxes = edges.map((e) => { const x = e.path.pts.map((p) => p[0]); const z = e.path.pts.map((p) => p[1]); return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]; });
  const away = (b, x, z) => Math.hypot(Math.max(b[0] - x, 0, x - b[1]), Math.max(b[2] - z, 0, z - b[3]));
  // The street nearest to a place: { e, s (how far along it), d, x, z }.
  city.nearestEdge = (x, z) => {
    let best = { d: Infinity }; const order = edges.map((e, i) => [away(boxes[i], x, z), e]).sort((a, b) => a[0] - b[0]);
    for (const [d, e] of order) { if (d >= best.d) break; const n = e.path.near(x, z); if (n.d < best.d) best = { e, ...n }; }
    return best;
  };
  // Shortest way between crossings (Dijkstra; there are about 65). Against the traffic on a roundabout counts three times.
  city.route = (from, to) => {
    const D = new Float64Array(nodes.length).fill(Infinity); const prev = new Array(nodes.length).fill(null); const open = new Set([from]); D[from.id] = 0;
    while (open.size) {
      let n = null; for (const o of open) if (!n || D[o.id] < D[n.id]) n = o;
      if (n === to) break; open.delete(n);
      for (const e of n.legs) { const o = city.other(e, n); const d = D[n.id] + e.len * (e.oneway && e.b === n ? 3 : 1); if (d < D[o.id]) { D[o.id] = d; prev[o.id] = { n, e }; open.add(o); } }
    }
    if (D[to.id] === Infinity) return null;
    const path = []; for (let n = to; prev[n.id]; n = prev[n.id].n) path.unshift({ e: prev[n.id].e, from: prev[n.id].n }); return { path, len: D[to.id] };
  };
  // Points along a street from s0 to s1, no closer together than the bends ask for. Each knows how far to the right of it to drive.
  const along = (e, s0, s1) => {
    const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 9)); const raw = []; for (let k = 0; k <= n; k++) { const p = e.path.at(s0 + ((s1 - s0) * k) / n); raw.push({ x: p.x, z: p.z, side: e.lane }); }
    const keep = [0]; while (keep[keep.length - 1] < n) { const i = keep[keep.length - 1]; let j = Math.min(n, i + 5); for (; j > i + 1; j--) { let ok = true; for (let k = i + 1; k < j && ok; k++) ok = toSegment(raw[k].x, raw[k].z, raw[i].x, raw[i].z, raw[j].x, raw[j].z).d < 0.8; if (ok) break; } keep.push(j); }
    return keep.map((i) => raw[i]);
  };
  const roadRoute = (x0, z0, x1, z1) => {
    const A = city.nearestEdge(x0, z0); const B = city.nearestEdge(x1, z1); const last = { x: x1, z: z1, side: 0 };
    if (A.e === B.e) return dist(x0, z0, x1, z1) < 20 ? [last] : [...along(A.e, A.s, B.s).slice(1), last];
    let best = null; let bl = Infinity;
    for (const p of [0, 1]) for (const q of [0, 1]) {
      const r = city.route(p ? A.e.b : A.e.a, q ? B.e.b : B.e.a); if (!r) continue;
      const l = r.len + (p ? A.e.len - A.s : A.s) + (q ? B.e.len - B.s : B.s); if (l < bl) { bl = l; best = { r, p, q }; }
    }
    if (!best) return [last];
    const out = along(A.e, A.s, best.p ? A.e.len : 0).slice(1); for (const { e, from } of best.r.path) out.push(...(e.a === from ? along(e, 0, e.len) : along(e, e.len, 0)).slice(1));
    out.push(...along(B.e, best.q ? B.e.len : 0, B.s).slice(1), last); return out;
  };

  // Fenced sites: a route in or out has to use a gate, given as [outside, inside].
  const C = 3; const zones = city.zones.map((q) => { const x = q.poly.map((p) => p[0]); const z = q.poly.map((p) => p[1]); return { ...q, x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) }; });
  const zoneOf = (x, z) => zones.find((q) => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1 && inside(q.poly, x, z));
  const open = (x, z) => [[0, 0], [1.6, 1.6], [-1.6, 1.6], [1.6, -1.6], [-1.6, -1.6]].every(([a, b]) => { const c = city.surface(x + a, z + b); return c !== S.BUILDING && c !== S.WATER; });
  const clearLine = (a, b) => { const d = dist(a.x, a.z, b.x, b.z); for (let t = 0; t <= d; t += 1.5) if (!open(a.x + ((b.x - a.x) * t) / (d || 1), a.z + ((b.z - a.z) * t) / (d || 1))) return false; return true; };
  // Breadth-first search over 3 m cells inside a yard, then pull the path tight.
  const yardRoute = (q, x0, z0, x1, z1) => {
    const goalAt = { x: x1, z: z1 }; if (clearLine({ x: x0, z: z0 }, goalAt)) return [goalAt];
    const cols = Math.floor((q.x1 - q.x0) / C); const rows = Math.floor((q.z1 - q.z0) / C); const cell = (x, z) => clamp(Math.floor((z - q.z0) / C), 0, rows - 1) * cols + clamp(Math.floor((x - q.x0) / C), 0, cols - 1);
    const at = (k) => ({ x: q.x0 + ((k % cols) + 0.5) * C, z: q.z0 + (Math.floor(k / cols) + 0.5) * C }); const from = cell(x0, z0); const goal = cell(x1, z1); const prev = new Int32Array(cols * rows).fill(-1); prev[from] = from; const queue = [from];
    for (let h = 0; h < queue.length && prev[goal] < 0; h++) {
      const k = queue[h]; const i = k % cols;
      for (const o of [i > 0 ? k - 1 : -1, i < cols - 1 ? k + 1 : -1, k - cols, k + cols]) { if (o < 0 || o >= prev.length || prev[o] >= 0) continue; const p = at(o); if (o !== goal && (!open(p.x, p.z) || !inside(q.poly, p.x, p.z))) continue; prev[o] = k; queue.push(o); }
    }
    if (prev[goal] < 0) return [goalAt];
    const raw = [goalAt]; for (let k = prev[goal]; k !== from; k = prev[k]) raw.unshift(at(k));
    const out = []; let here = { x: x0, z: z0 }; for (let k = 0; k < raw.length; k++) { let j = raw.length - 1; while (j > k && !clearLine(here, raw[j])) j--; out.push(raw[j]); here = raw[j]; k = j; }
    return out;
  };
  // The way from one place to another as points, used by the line on the map and by whoever is chasing.
  city.routePoints = (x0, z0, x1, z1) => {
    const A = zoneOf(x0, z0); const B = zoneOf(x1, z1); if (A === B) return A ? yardRoute(A, x0, z0, x1, z1) : roadRoute(x0, z0, x1, z1);
    const gate = (zone, x, z) => zone.gates.reduce((m, g) => (dist(...g[0], x, z) < dist(...m[0], x, z) ? g : m)).map(([a, b]) => ({ x: a, z: b, side: 0 }));
    let out = []; if (A) { const g = gate(A, x0, z0); out = [...yardRoute(A, x0, z0, g[1].x, g[1].z), g[0]]; }
    let into = []; if (B) { const g = gate(B, x0, z0); into = [g[0], g[1], ...yardRoute(B, g[1].x, g[1].z, x1, z1)]; }
    const from = out.length ? out[out.length - 1] : { x: x0, z: z0 }; const to = into[0] ?? { x: x1, z: z1 };
    return [...out, ...roadRoute(from.x, from.z, to.x, to.z), ...into.slice(1)];
  };
}
export { WORLD };
