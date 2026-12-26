import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCity } from '../src/world/layout.js';
import { KIND } from '../src/render/paving.js';
import { buildGround } from '../src/render/ground.js';
import { groundMaterial } from '../src/render/groundshader.js';
import { LID, wear } from '../src/render/wear.js';

const city = buildCity(); const [base, solid, flat] = buildGround(city, { fine: true, relief: true }).children.map((m) => m.geometry); const { position: P, normal: N, aKind: K } = flat.attributes; const COLLAR = LID + 0.1;
const kind = (i) => K.getX(i) % 64; const lids = wear(city).irons.filter((i) => i.kind === 'lid'); const lean = (i) => [N.getX(i) / N.getY(i), N.getZ(i) / N.getY(i)];
const lidAt = new Map(); for (const l of lids) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const k = `${Math.round(l.x) + i},${Math.round(l.z) + j}`; lidAt.set(k, l); }
const lidBy = (i) => { const l = lidAt.get(`${Math.round(P.getX(i))},${Math.round(P.getZ(i))}`); return l && Math.hypot(P.getX(i) - l.x, P.getZ(i) - l.z) < COLLAR + 1e-3 ? l : null; };
const onBridge = (i) => city.bridges.some((b) => Math.abs(P.getX(i) - b.x) <= b.deck + 1 && Math.abs(P.getZ(i) - b.z) <= b.reach + 3);

test('the edges of repairs are beads of tar: rounded over their narrow side, and sloping with the repair', () => {
  const pieces = wear(city).bands.filter((b) => b.kind === 'tar').flatMap((b) => Array(Math.max(1, Math.ceil((b.to - b.from) / 3))).fill(b)); let n = 0;
  for (let i = 0; i < K.count; i++) if (kind(i) === KIND.tar) {
    const b = pieces[n++]; const ends = b.to - b.from < b.b - b.a; const far = ends ? [1, 0, 3, 2] : [3, 2, 1, 0]; // the corner across the narrow side
    for (let c = 0; c < 4; c++) {
      const j = i + c; const o = i + far[c]; assert.ok(Math.abs(Math.hypot(N.getX(j), N.getY(j), N.getZ(j)) - 1) < 1e-5); const [lx, lz] = lean(j); const dx = P.getX(j) - P.getX(o); const dz = P.getZ(j) - P.getZ(o); const out = (lx * dx + lz * dz) / Math.hypot(dx, dz);
      const right = ends ? c === 1 || c === 2 : c > 1; const want = 0.45 + (b.lean ?? 0) * (right ? 1 : -1); assert.ok(Math.abs(out - want) < 0.03, `tar at ${P.getX(j).toFixed(1)},${P.getZ(j).toFixed(1)} leans ${out.toFixed(2)} away from its other side, not ${want.toFixed(2)}`);
    }
    i += 3;
  }
  assert.equal(n, pieces.length); assert.ok(n > 100, `${n} pieces of tar`);
});

test('fresh repairs lie a little higher than the road, old ones have sunk', () => {
  const { bands } = wear(city); let up = 0; let down = 0; const on = (t, r) => t.kind === 'tar' && t.path === r.path && t.from >= r.from && t.to <= r.to && t.a >= r.a - 1e-9 && t.b <= r.b + 1e-9;
  for (const r of bands) if (r.kind !== 'tar') {
    const edges = bands.filter((t) => on(t, r)); assert.ok(edges.length === 3 || edges.length === 4, `${edges.length} edges`); // the two halves of a trench are open towards each other
    for (const t of edges) { const out = Math.sign(t.b - t.a < 0.05 ? t.a + t.b - r.a - r.b : t.from + t.to - r.from - r.to); assert.equal(Math.sign(t.lean * out), r.kind === 'aged' ? -1 : 1, r.kind); if (r.kind === 'aged') down++; else up++; }
  }
  assert.ok(up > 40 && down > 20, `${up} up, ${down} down`);
});

test('every lid lies in a collar that slopes down to it, clear of the painted lines', () => {
  const corners = new Map(lids.map((l) => [l, 0]));
  for (let i = 0; i < K.count; i++) {
    const l = lidBy(i); if (!l || (kind(i) !== KIND.aged && kind(i) !== KIND.gutter)) continue; const [lx, lz] = lean(i); if (!lx && !lz) continue; // a repair that ends here
    const x = l.x - P.getX(i); const z = l.z - P.getZ(i); const r = Math.hypot(x, z); assert.ok(r > LID - 1e-3); assert.ok((lx * x + lz * z) / r > 0.1, 'leans away from the lid'); assert.equal(kind(i), l.paved ? KIND.aged : KIND.gutter); corners.set(l, corners.get(l) + 1);
  }
  for (const [l, n] of corners) assert.equal(n, 80, `lid at ${l.x.toFixed(0)},${l.z.toFixed(0)}`);
  const seg = (l, i, j) => { const ax = P.getX(i); const az = P.getZ(i); const dx = P.getX(j) - ax; const dz = P.getZ(j) - az; const t = Math.max(0, Math.min(1, ((l.x - ax) * dx + (l.z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - l.x, az + dz * t - l.z); };
  const I = flat.index; for (let t = 0; t < I.count; t += 3) { const c = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (kind(c[0]) !== KIND.paint && kind(c[0]) !== KIND.yellow) continue; for (const l of lids) if (Math.abs(P.getX(c[0]) - l.x) < 15 && Math.abs(P.getZ(c[0]) - l.z) < 15) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) assert.ok(seg(l, c[a], c[b]) > COLLAR, `a line over the collar at ${l.x.toFixed(0)},${l.z.toFixed(0)}`); }
});

test('nothing else on the road leans, and nothing has moved up or down', () => {
  for (let i = 0; i < K.count; i++) { if (onBridge(i)) continue; assert.ok(P.getY(i) < 0.2); const high = lidBy(i) && [KIND.lid, KIND.gutter].includes(kind(i)) || kind(i) === KIND.grate ? 0.006 : [KIND.fresh, KIND.redfresh, KIND.tar].includes(kind(i)) ? 0.004 : null;
    if (high) assert.ok(Math.abs(P.getY(i) - high) < 1e-6, `kind ${kind(i)} at height ${P.getY(i)}`); if (kind(i) === KIND.aged) assert.ok(Math.abs(P.getY(i) - 0.005) < 0.0011);
    if (kind(i) === KIND.tar || lidBy(i)) continue; assert.ok(N.getY(i) === 1, `kind ${kind(i)} leans at ${P.getX(i).toFixed(1)},${P.getZ(i).toFixed(1)}`); }
});

test('the street itself is level, and everything on it faces up', () => {
  const { position: p, normal: n, aKind: k } = base.attributes; for (let i = 0; i < p.count; i++) assert.ok(n.getX(i) === 0 && n.getY(i) === 1 && n.getZ(i) === 0 && (k.getX(i) > -1.5 ? p.getY(i) === 0 : p.getY(i) > 0 && p.getY(i) < 0.2), `corner ${i}`);
  for (const g of [base, flat]) { const I = g.index; const q = g.attributes.position; for (let t = 0; t < I.count; t += 3) { const [a, b, c] = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; const up = (q.getZ(b) - q.getZ(a)) * (q.getX(c) - q.getX(a)) - (q.getX(b) - q.getX(a)) * (q.getZ(c) - q.getZ(a)); assert.ok(up > -1e-3, `upside down at ${q.getX(a).toFixed(1)},${q.getZ(a).toFixed(1)}`); } }
});

test('the shader gets its relief on High and Medium only', () => {
  for (const over of [false, true]) for (const relief of [false, true]) { const m = groundMaterial({ map: { w: 1, h: 1 }, city, pave: { fine: false, relief }, over }); assert.equal('RELIEF' in (m.defines ?? {}), relief); assert.equal('FINE' in (m.defines ?? {}), false); }
});

test('patterns are nowhere laid in mirror image, or light would fall on them from the wrong side', () => {
  const look = (g, wanted, least) => {
    const { position: p, normal: m, aKind: k, aAt: A, aAlong: T } = g.attributes; const I = g.index; let n = 0;
    for (let t = 0; t < I.count; t += 3) {
      const [a, b, c] = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (m.getY(a) < 0.7 || !wanted(p.getX(a), p.getZ(a), k.getX(a) % 64)) continue; n++;
      const u = T.getX(a); const v = T.getZ(a); for (const d of [b, c]) { const x = p.getX(d) - p.getX(a); const z = p.getZ(d) - p.getZ(a); const l = Math.hypot(x, z); const at = `kind ${k.getX(a) % 64} at ${p.getX(a).toFixed(1)},${p.getZ(a).toFixed(1)}`;
        assert.ok(Math.abs(A.getX(d) - A.getX(a) - (x * u + z * v)) < 0.4 * l + 0.01, `${at}: along`); assert.ok(Math.abs(A.getY(d) - A.getY(a) - (z * u - x * v)) < 0.4 * l + 0.01, `${at}: across`); }
    }
    assert.ok(n > least, `${n} triangles`);
  };
  const bridge = (x, z) => city.bridges.some((b) => Math.abs(x - b.x) <= b.deck + 1 && Math.abs(z - b.z) <= b.reach + 3); const repairs = [KIND.fresh, KIND.aged, KIND.redfresh, KIND.gutter, KIND.lid, KIND.grate];
  look(flat, (x, z, k) => !bridge(x, z) && repairs.includes(k), 5000); look(solid, (x, z, k) => bridge(x, z) && (k === KIND.asphalt || k === KIND.cycle), 100);
});
