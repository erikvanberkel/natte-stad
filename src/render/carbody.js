// Car bodies. Eleven lines run right round a car, from the sill to the middle of the roof, and its skin is stretched over them.
import { Patch, cross, curve, long, mix3, outline, smax, steps, unit } from './carskin.js';
import { K } from './paint.js';
import { BLACK, PLASTIC, RUBBER, facing, reach } from './fittings.js';
import { lined } from './doorway.js';
import { lerp, smooth } from '../core/util.js';

// u: 0 middle of the nose, 1 front wheel, 2 rear wheel, 3 middle of the tail. v: the line, whole numbers lie on it.
const US = [0, 0.6, 1, 1.3, 2, 2.4, 3];

// Where a line runs, seen from above.
function plan({ z, w, n }, u) {
  const f = u < 1; const q = f ? u : 3 - u;
  if (f || u > 2) { const a = q * Math.PI / 2; const c = Math.cos(a); const s = Math.sin(a); const e = f ? n[0] : n[1]; const r = (c ** e + Math.abs(s) ** e) ** (-1 / e); return f ? [w[0] * r * s, z[1] + (z[0] - z[1]) * r * c] : [w[2] * r * s, z[2] + (z[3] - z[2]) * r * c]; }
  const k = u - 1; const s = Math.sin(k * Math.PI); return [lerp(w[0], w[2], k * k * (3 - 2 * k)) + (w[1] - (w[0] + w[2]) / 2) * s * s, lerp(z[1], z[2], k)];
}

// The skin of a car as a function: at(u, v) gives a point on its left half. It is read from a table, 200 columns for each step of u,
// with three points per line: where the bend round it begins, the line itself, and where the bend ends.
const shapes = new WeakMap();
function shape(t) {
  if (shapes.has(t)) return shapes.get(t); const zF = t.zF ?? 0.31 * t.l; const zR = t.zR ?? -0.3 * t.l; const W = t.w / 2; const wheel = t.wheel ?? 0.33; const arches = t.arches ?? [[zF, wheel, t.arch], [zR, wheel, t.arch]];
  const lines = t.lines.map(([z, w, n, y, r]) => ({ z: [z[0], z[1] ?? zF, z[2] ?? zR, z[3]], w, n, y: curve(US, y), r })); const g = curve(...t.g, false); const n = lines.length + 1;
  const column = (u) => {
    const f = 1 - smooth(0.55, 1.05, u); const b = smooth(1.95, 2.5, u); const s = 1 - f - b; const by = (a) => a[0] * f + a[1] * s + a[2] * b; const q = g(u);
    const p = lines.map((l, i) => { const [x, z] = plan(l, i > 4 ? q : u); return [x, l.y(u), z]; }); const r = lines.map((l) => by(l.r));
    const deck = mix3(p[4], p[5], 0.5); deck[1] += by(t.bow); const h = mix3(p[5], p[6], 0.5);
    // The glass bulges outwards: square to it, away from the middle of the car.
    const e = 1e-3; const [x0, z0] = plan(lines[5], q - e); const [x1, z1] = plan(lines[5], q + e); const l = Math.hypot(x1 - x0, z1 - z0) || 1; const m = [(z0 - z1) / l, (x1 - x0) / l]; const d = [p[6][0] - p[5][0], p[6][1] - p[5][1], p[6][2] - p[5][2]]; const len = Math.hypot(...d); const lean = -(d[0] * m[0] + d[2] * m[1]) / len; const k = by(t.glass);
    return { p: [...p.slice(0, 5), deck, p[5], [h[0] + m[0] * k * d[1] / len, h[1] + lean * k, h[2] + m[1] * k * d[1] / len], ...p.slice(6)], r: [...r.slice(0, 5), 9, r[5], 9, ...r.slice(6)] };
  };
  const S = 9 * (n + 1); const table = new Float64Array(602 * S);
  for (let i = 0; i < 602; i++) {
    const { p, r } = column(Math.min(3, i / 200)); const s = p.slice(1).map((q, k) => long(q[0] - p[k][0], q[1] - p[k][1], q[2] - p[k][2]));
    for (let k = 0; k <= n; k++) { const m = Math.min(r[k], 0.4 * (s[k - 1] ?? 0), 0.4 * (s[k] ?? 0)); for (let d = -1; d < 2; d++) { const q = d ? p[k + d] ?? p[k] : p[k]; const f = d && q !== p[k] ? m / Math.max(1e-6, s[d > 0 ? k : k - 1]) : 0; for (let j = 0; j < 3; j++) table[i * S + k * 9 + (d + 1) * 3 + j] = p[k][j] + (q[j] - p[k][j]) * f; } }
  }
  const at = (u, v) => {
    const x = Math.min(600, Math.max(0, u * 200)); const o = Math.floor(x) * S; const f = x - Math.floor(x); let k = Math.round(v); const h = v - k; let a; let b; let c = 0; let wa; let wb; let wc = 0; const p = [0, 0, 0];
    if (h <= 0.25 && h >= -0.25 && k > 0 && k < n) { const t = h * 2 + 0.5; a = k * 9; b = a + 3; c = a + 6; wa = (1 - t) * (1 - t); wb = 2 * t * (1 - t); wc = t * t; } else { k = Math.min(n - 1, Math.floor(v)); const lo = k > 0 ? 0.25 : 0; const hi = k < n - 1 ? 0.75 : 1; a = k * 9 + 6; b = k * 9 + 9; wb = (v - k - lo) / (hi - lo); wa = 1 - wb; }
    for (let j = 0; j < 3; j++) p[j] = (table[o + a + j] * wa + table[o + b + j] * wb + table[o + c + j] * wc) * (1 - f) + (table[o + S + a + j] * wa + table[o + S + b + j] * wb + table[o + S + c + j] * wc) * f;
    // Flared arches: full width round the opening, running out into the panel.
    if (v < 3.4 && p[0] > W * 0.6) for (const [z, y, r] of arches) { const d = long(p[2] - z, p[1] - y) - r; if (d < 0.16) p[0] = lerp(p[0], W - 0.004, (1 - smooth(0.02, 0.15, d)) * (1 - smooth(2.6, 3.4, v))); }
    if (!c && k === n - 1) { const rise = (q) => table[q + b + 1] - table[q + a + 1]; p[1] -= wb * wb / 2 * (rise(o) * (1 - f) + rise(o + S) * f); } // the roof is level in the middle, where the other half begins
    return p;
  };
  // The point on the skin at u and this height, below the roof, with the matrix for whatever is mounted there.
  const spot = (u, y, out = 0) => { let a = 0; let b = 8.5; for (let k = 0; k < 18; k++) { const m = (a + b) / 2; if (at(u, m)[1] < y) a = m; else b = m; } const e = 0.01; const [p, u0, u1, v0, v1] = [at(u, a), at(Math.max(0, u - e), a), at(Math.min(3, u + e), a), at(u, a - e), at(u, a + e)]; const d = (q, w) => q.map((c, i) => c - w[i]); const n = unit(cross(d(u1, u0), d(v1, v0))); return facing(p.map((c, i) => c + n[i] * out), n); };
  const uz = (z) => 1 + (zF - z) / (zF - zR);
  const s = { at, column, spot, uz, zF, zR, W, wheel, arches }; shapes.set(t, s); return s;
}

// Grid rows, near to far. The last level is for the shadow map, for reflections in the street and for the far end of a street: no wheel arches, no trim.
const ROWS = [
  [0, 0.25, 0.75, 1, 1.25, 1.75, 2, 2.25, 2.75, 2.9, 3.1, 3.25, 3.75, 4, 4.25, 4.5, 4.75, 4.87, 5, 5.13, 5.25, 5.5, 5.75, 6, 6.25, 6.75, 7, 7.25, 7.75, 7.9, 8.1, 8.25, 8.75, 9, 9.25, 9.5, 9.75, 10],
  [0, 0.75, 1.25, 2, 2.75, 3.25, 4, 4.5, 5, 6, 6.5, 7, 7.75, 8.25, 9, 9.5, 10], [0, 1, 1.25, 2, 3, 4, 5, 6, 7, 8, 9, 10], [0, 2, 3, 4, 6, 8, 9, 10],
];
const COLUMNS = [[16, 14, 16], [9, 8, 9], [6, 5, 6], [4, 3, 4]]; // from the nose to the front wheel, between the wheels, behind them
export const SKIN = { kind: K.PAINT, paint: 1, rough: 0.42 };
const PAINT = SKIN; const LOW = { ...PLASTIC, ao: 0.7 };
const WELL = { color: 0x0a0a0b, rough: 0.95, ao: 0.3 }; const LINER = { color: 0x5b5a58, rough: 0.95, ao: 0.55, kind: K.INSIDE }; const FAR = { color: 0x1d2427, rough: 0.06, kind: K.PANE };
const LIT = { color: 0xe8b878, rough: 0.06, kind: K.NIGHT, paint: 1 }; // dark by day, lit from inside at night
const GLASS = { color: 0x10171a, rough: 0.03, ao: 0.36 }; const COVER = { color: 0xffffff, rough: 0.03, ao: 0.03 };
const CHROMED = { color: 0x34383a, rough: 0.45, metal: 0.25, ao: 0.7 }; // a grille with bright slats, from too far off to see them
const HEAD = { color: 0xfff1dc, rough: 0.15, kind: K.HEAD }; const TAIL = { color: 0xd01008, rough: 0.2, kind: K.TAIL }; const REVERSE = { color: 0xc4c9c8, rough: 0.25, metal: 0.4, ao: 0.8, kind: K.BACK };

// Far away the whole lamp burns instead of the bulbs and the light guide in it, and so much weaker that it gives as much light. out: how far in front of the skin it lies.
function dimmed(t, s, out = 0) {
  const { lamps = t.bulbs, fogs = [], drl } = t.trim ?? t; const at = (u, y, d) => s.spot(u, y, d).elements; // everything as it is seen from ahead
  const area = Math.abs(t.parts.face.lamp[0].map(([u, y]) => at(u, y, out)).reduce((sum, a, i, p) => { const b = p[(i + 1) % p.length]; return sum + (a[12] * b[13] - a[13] * b[12]) / 2; }, 0));
  const bulbs = [...lamps, ...fogs].reduce((sum, [u, y, r]) => sum + Math.PI * r * r * at(u, y)[10], 0); const k = Math.min(1, 1.2 * bulbs / area); // more, because a lens bulges
  return { ...HEAD, color: [1, 0.885, 0.725].reduce((hex, c) => (hex << 8) | Math.round((c * k) ** (1 / 2.2) * 255), 0), paint: drl ? Math.min(1, (at(...drl[1])[12] - at(...drl[0])[12]) * 0.03 / bulbs) : 0.6 };
}

// out: { solid, glass }, two skins. lod: 0 near, 1 further off, 2 far away, where glass is opaque, 3 hardly more than the outline.
export function body(out, t, lod = 0) {
  const s = shape(t); const f = t.parts; const { solid, glass } = out; const near = !lod; const rough = lod > 2;
  const us = (k) => (t.columns ?? COLUMNS)[k].flatMap((n, i) => steps(i, i + 1, n).slice(i ? 1 : 0));
  // At the sides the deck between belt and glass is only a ledge: there the skin goes straight from one to the other, and the rows between fall together.
  const skin = (u, v) => { const p = s.at(u, v); const k = v > 4.25 && v < 6 ? smooth(1, 1.1, u) * (1 - smooth(t.deck, t.deck + 0.1, u)) : 0; return k ? mix3(p, mix3(s.at(u, 4.25), s.at(u, 6), (v - 4.25) / 1.75), k) : p; };
  const c = new Patch(skin, us(lod), (u) => ROWS[lod].map((v) => (v > 4.25 && v < 6 && u > 1.1 && u < t.deck ? (v < 5.1 ? 4.25 : 6) : v)), (t.fine ?? [0.0012, 0.012, 0.02, 0.06])[lod]); const bit = {};
  // The pillars on either side of the windscreen and the rear window, as planes that cut the corner in half.
  const post = (u, dir) => { const { p } = s.column(u); const a = p[6]; const b = p[8]; const m = unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [1, 0, dir])); return (p) => ((p[0] - a[0]) * m[0] + (p[1] - a[1]) * m[1] + (p[2] - a[2]) * m[2]) * dir; };
  const front = post(f.posts[0], 1); const back = post(f.posts[1], -1); // positive towards the side of the car
  const high = (v, lo, hi) => smax((lo - v) * 0.24, (v - hi) * 0.24, 0.05); const win = { side: [6.1, 7.8, 0.05, 0.05], screen: [6.08, 7.86, 0.035], rear: [6.25, 7.7, 0.05], ...f.win };
  const along = (p) => (win.spans ? Math.min(...win.spans.map(([a, b]) => Math.max(a - p[2], p[2] - b))) : -9);
  const side = (p, u, v) => smax(smax(smax(win.side[2] - front(p), win.side[3] - back(p), 0.04), high(v, win.side[0], win.side[1]), 0.05), along(p), 0.05);
  const screen = (p, u, v) => smax(front(p) + win.screen[2], high(v, win.screen[0], win.screen[1]), 0.05);
  const rear = (p, u, v) => smax(back(p) + win.rear[2], high(v, win.rear[0], win.rear[1]), 0.09);
  bit.arch = rough ? 0 : s.arches.map(([z, y, r]) => c.cut((p) => long(p[2] - z, p[1] - y) - r, [s.uz(z) - 0.6, s.uz(z) + 0.6, -1, 3])).reduce((a, b) => a | b, 0);
  if (t.clad && !rough) bit.clad = s.arches.map(([z, y, r]) => c.cut((p) => long(p[2] - z, p[1] - y) - r - t.clad, [s.uz(z) - 0.7, s.uz(z) + 0.7, -1, 3.2])).reduce((a, b) => a | b);
  const S1 = [1, 2.7, 5.5, 8.6]; const S0 = [-1, 1.6, 5.5, 8.6]; const S2 = [2, 4, 5.5, 8.6]; const inner = (g, w) => (p, u, v) => g(p, u, v) + w;
  bit.side = c.cut(side, S1); if (lod < 2) { bit.sideRim = c.cut(inner(side, -0.014), S1); bit.screenRim = c.cut(screen, S0); if (!f.blind) bit.rearRim = c.cut(rear, S2); }
  bit.screen = c.cut(lod < 2 ? inner(screen, 0.03) : screen, S0); if (!f.blind) bit.rear = c.cut(lod < 2 ? inner(rear, 0.03) : rear, S2);
  const posts = (q) => f.bposts.reduce((m, [z, lean, w]) => m | q.band((p) => p[2] - z - (p[1] - 1) * lean, w ?? 0.03, S1), 0); bit.post = rough ? 0 : posts(c);
  const S = 1.2; const face = (poly, k) => { const o = outline(poly.map(([u, y]) => [u * S, y]), k); return (p, u) => o(u * S, p[1]); }; const span = (poly) => { const x = poly.map((q) => q[0]); return [Math.min(...x) - 0.15, Math.max(...x) + 0.15, -1, 5]; };
  for (const [name, [poly, k]] of Object.entries(f.face).filter((e) => e[1])) if (near || (!rough && (lod < 2 || name !== 'recess'))) bit[name] = c.cut(face(poly, k), span(poly));
  if (f.clear && lod < 2) { const [a, b] = [face(...f.face.tail), face(...f.clear)]; bit.clear = c.cut((p, u) => Math.max(a(p, u), b(p, u)), span(f.face.tail[0])); } // part of the tail lamp: indicator and reversing light
  // For the tram: openings with glass in a black frame, rubber round the ends, a cab where the driver sits in the dark, bands in a colour of their own, and room for a bogie.
  const flat = (a, b, poly, k = 0.05) => { const o = outline(poly, k); return (p) => o(p[a], p[b]); }; // those with bounds of their own are drawn in metres along the side
  const all = (list, q = c) => list.reduce((m, [poly, k, near]) => m | q.cut(near ? flat(2, 1, poly, k) : face(poly, k), near ?? [...span(poly).slice(0, 2), -1, 9]), 0); if (f.panes) { bit.pane = all(rough ? [f.frames[0]] : f.panes); bit.frame = rough ? 0 : all(f.frames); bit.seal = rough ? 0 : all(f.seals); }
  f.bands?.forEach(([poly, k], i) => { bit['own' + i] = c.cut(face(poly, k), [...span(poly).slice(0, 2), -1, 9]); }); if (f.bogie && !rough) { const [z0, z1, y] = f.bogie; const o = outline([[z0, -1], [z1, -1], [z1, y], [z0, y]], 0.1); bit.bogie = c.cut((p) => o(p[2], p[1]), [1, 2, -1, 3]); }
  if (f.cowl && !rough) bit.cowl = c.cut((p, u, v) => smax((f.cowl - v) * 0.2, (u - 0.66) * 0.9, 0.04), [-1, 1.2, 4.2, 6.6]); // plastic between bonnet and windscreen
  if (t.livery) bit.livery = c.cut((p, u) => Math.max(Math.abs(p[1] - (t.livery[0] + t.livery[1]) / 2) - (t.livery[1] - t.livery[0]) / 2, (Math.abs(u - 1.52) - 0.86) * 1.2), [0.5, 2.6, 1, 5]);
  let hung = 0; const SIDE = [0.9, 2.6, -1, 9]; // the front door, which can open; those of a tram do not
  if (lod < 2) {
    f.doors.forEach(([poly, k, near = SIDE], i) => { const inside = c.line(flat(2, 1, poly, k), i % 2, near); if (!i && !f.panes) hung = inside; });
    if (f.bonnet) { const o = flat(0, 2, f.bonnet); c.line((p, u, v) => smax(o(p), (v - (f.cowl ?? 5.7)) * 0.25, 0.02), 0, [-1, 1.5, 2.6, 6]); }
    if (f.gate) { const o = flat(0, t.lid ? 2 : 1, f.gate); c.line(t.lid ? (p) => smax(o(p), t.lid - p[1], 0.03) : o, 0, t.lid ? [2, 4, 1, 6] : [2, 4, 1, t.cabover ? 9 : 8.3]); } // a spoiler hides its upper edge
    for (const poly of f.bumper) c.line(face(poly, 0.05), 1, span(poly));
  }
  c.tidy(near ? 2 : 1); const split = (p, bit) => (skin, pass, o, more) => { p.emit(skin, (m) => !(m & bit) && pass(m), o, more); if (bit) skin.door(() => p.emit(skin, (m) => m & bit && pass(m), o, more)); }; const emit = split(c, hung); // what lies in the door goes along with it
  // Which finish a piece gets: the first of these that it lies in.
  const order = ['arch', 'recess', 'bogie', 'clear', 'seal', 'pane', 'frame', 'post', 'side', 'sideRim', 'screen', 'screenRim', 'rear', 'rearRim', 'lamp', 'tail', 'clad', 'cowl', 'livery', 'band', 'grille', 'intake', 'fog', 'skirt', 'own0', 'own1', 'own2']; const memo = new Map(); const rank = (m) => { let k = memo.get(m); if (k === undefined) memo.set(m, k = order[order.findIndex((n) => m & bit[n])] ?? 'paint'); return k; }; const is = (...k) => (m) => k.includes(rank(m));
  const clear = lod < 2 ? glass : solid; const rim = bit.sideRim ?? bit.side;
  emit(solid, (m) => is('paint')(m) || (is('post')(m) && !(m & rim)), PAINT); emit(solid, (m) => is('post')(m) && m & rim, BLACK); emit(solid, is('skirt', 'band', 'clad', 'cowl', 'seal'), LOW);
  if (t.livery) emit(solid, is('livery'), { ...PAINT, kind: K.LIVERY, paint: 0, color: (Math.round(t.livery[0] / 4 * 255) << 16) | (Math.round(t.livery[1] / 4 * 255) << 8) | Math.round(t.livery[2] * 255) });
  emit(solid, is('sideRim'), RUBBER); emit(solid, is('screenRim', 'rearRim', 'frame'), BLACK); const wiped = (name) => { const o = t.pane ?? GLASS; const long = name !== 'side' && reach(t, name === 'rear'); return long ? { ...o, paint: s.at(...(name === 'rear' ? [3, 6.12] : [0.6, 5.9]))[1] / 4, reach: long } : o; }; // for the clean arcs that wipers leave
  for (const name of ['side', 'screen', 'rear']) emit(clear, is(name), lod < 2 ? wiped(name) : FAR, { hold: [6.3, 7.7] }); if (f.panes) emit(clear, is('pane'), lod < 2 ? t.pane : LIT);
  f.bands?.forEach(([, , color], i) => emit(solid, is('own' + i), { ...PAINT, paint: 0, color })); if (f.bogie) c.wall(solid, is('bogie'), (p) => [p[0] - 0.45, p[1], p[2]], WELL);
  if (bit.arch) c.wall(solid, (m) => m & bit.arch, (p) => [Math.min(p[0] - 0.05, s.W - 0.3), p[1], p[2]], WELL);
  const sink = (d) => (p, n) => [p[0] - n[0] * d, p[1] - n[1] * d, p[2] - n[2] * d];
  if (bit.recess) { c.wall(solid, is('recess'), sink(0.028), { ...PAINT, ao: 0.6 }); emit(solid, is('recess'), { ...PAINT, ao: 0.75 }, { move: sink(0.028) }); } // for the number plate
  if (rough) { // lamps, grille and air intake are flat pieces laid on the skin
    const from = solid.size; const start = solid.i.length; const on = (u, y) => s.spot(u, y, 0.07).elements.slice(12, 15); for (const [k, o] of [['lamp', f.face.lamp && dimmed(t, s, 0.07)], ['tail', { ...TAIL, color: 0x9c0c08 }]]) if (f.face[k]) solid.quad(...f.face[k][0].map(([u, y]) => on(u, y)), o);
    for (const k of ['grille', 'intake']) if (f.face[k]) { const [us, ys] = [0, 1].map((i) => f.face[k][0].map((q) => q[i])); const lo = Math.min(...ys); const hi = Math.max(...ys); solid.sheet((u, v) => on(u, lo + (hi - lo) * v), steps(0, Math.max(...us), 3), [0, 1], k === 'grille' && t.trim?.chrome ? CHROMED : { ...WELL, ao: 0.6 }); }
    solid.mirror(from, start); return s;
  }
  if (lod < 2) { c.wall(solid, is('lamp'), sink(0.06), { color: 0x2b2e31, rough: 0.35, metal: 0.5, ao: 0.7 }); emit(solid, is('lamp'), { color: 0x4b5054, rough: 0.25, metal: 0.8, ao: 0.6 }, { move: sink(0.06) }); emit(glass, is('lamp'), COVER); } else if (bit.lamp) emit(solid, is('lamp'), { ...dimmed(t, s), rough: 0.1, ao: 0.8 });
  if (near) {
    c.wall(solid, is('tail'), sink(0.03), { color: 0x400808, rough: 0.4 }); emit(solid, is('tail'), { ...TAIL, color: 0xa00c08 }, { move: sink(0.03) }); emit(glass, is('tail'), { color: 0x9a120c, rough: 0.04, ao: 0.3 });
    if (bit.clear) { c.wall(solid, is('clear'), sink(0.03), { color: 0x59605f, rough: 0.3 }); emit(solid, is('clear'), REVERSE, { move: sink(0.03) }); emit(glass, is('clear'), COVER); }
    for (const k of ['grille', 'intake', 'fog']) if (bit[k]) { c.wall(solid, is(k), sink(0.05), { ...PLASTIC, ao: 0.3 }); emit(solid, is(k), WELL, { move: sink(0.05) }); }
  } else { emit(solid, is('tail'), { ...TAIL, color: 0x9c0c08 }); if (bit.clear) emit(solid, is('clear'), REVERSE); emit(solid, is('grille'), lod > 1 && t.trim?.chrome ? CHROMED : { ...WELL, ao: 0.5 }); emit(solid, is('intake', 'fog'), { ...WELL, ao: 0.5 }); }
  if (lod < 2) { // the inside of roof, pillars and doors, seen through the windows: a copy with a coarser grid
    const l = new Patch(s.at, us(lod + 1), () => (lod ? [5.9, 7, 8, 9, 10] : [5.9, 6.3, 7, 7.7, 8.3, 9, 10]), t.lining ? 0.004 : 0.008); const cab = f.cab ? l.cut((p) => f.cab - p[2], [0, 1.3, 5.8, 9]) : 0; const post = posts(l); const gate = hung ? l.cut(flat(2, 1, ...f.doors[0]), SIDE) : 0;
    const open = f.panes ? all(f.panes, l) : l.cut(inner(side, -0.006), S1) | l.cut(inner(screen, 0.024), S0) | (f.blind ? 0 : l.cut(inner(rear, 0.024), S2)); l.tidy(1);
    for (const [o, where] of [[t.lining ?? LINER, 0], ...(cab ? [[WELL, cab]] : [])]) split(l, gate)(solid, (m) => (!(m & open) || m & post) && (m & cab) === where, o, { flip: true, move: sink(0.02) });
  }
  if (hung) { // the edge of the door, and that of the opening it leaves
    const door = (m) => m & hung && !(m & bit.arch); const o = { ...PAINT, ao: 0.6 }; const thick = (m) => rank(m) !== 'side'; c.wall(solid, door, lined(s), o, false, thick); solid.door(() => c.wall(solid, (m) => !door(m), lined(s), o, false, thick)); // but not where it runs across glass
  }
  return s;
}
