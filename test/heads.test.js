// Heads and hair: their shape, worked out without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { combedHair, HAIR_CAP, HAIR_TAIL, hairStyles, head, headField, LOCK, SHORT, skull } from '../src/render/head.js';
import { Sheets } from '../src/render/sheets.js';
import * as THREE from 'three';
import { HAIR, peopleMaterial } from '../src/render/skin.js';
import { HAT } from '../src/render/wardrobe.js';

const EYE = 1.64; const part = { group: 0, option: 0, slot: 0, layer: 0 };
// Points of a sheet on the front of the face, and how much light from all round reaches the one nearest to a place on it, in metres from between the eyes.
const facing = (m) => Array.from({ length: m.pos.length / 3 }, (_, i) => ({ x: m.pos[i * 3], y: m.pos[i * 3 + 1] - EYE, z: m.pos[i * 3 + 2], light: m.tag[i * 4 + 3] / 255 })).filter((p) => p.z > 0.03);
const light = (points, x, y) => { const at = y < 0 ? y * SHORT : y; return points.reduce((a, b) => (Math.hypot(b.x - x, b.y - at) < Math.hypot(a.x - x, a.y - at) ? b : a)).light; };
const FACES = { plain: {}, old: { old: 1, man: 1, nose: 1.5 }, young: { full: 0.4, nose: 0.8 } }; const GRIDS = { near: { nu: 144, nv: 96 }, crowd: { nu: 56, nv: 44 } };
const HOLLOW = { 'inner corner of the eye': [0.0165, 0.003], 'beside the nose': [0.0205, -0.043], 'under the lower lip': [0, -0.087] }; const OPEN = { forehead: [0, 0.05], cheekbone: [0.046, -0.02], 'tip of the nose': [0, -0.037] };

test('in the hollows of a face it is darker than on what stands out, on both sides alike', () => {
  for (const [who, face] of Object.entries(FACES)) for (const [size, grid] of Object.entries(GRIDS)) {
    const s = new Sheets(); head(s, headField(face), part, grid); const points = facing(s.made[0]); const lit = Math.min(...Object.values(OPEN).map(([x, y]) => light(points, x, y))); assert.ok(lit > 0.9, `${who}, ${size}: what stands out gets ${lit}`);
    for (const [name, [x, y]] of Object.entries(HOLLOW)) { const here = light(points, x, y); assert.ok(here < 0.86, `${who}, ${size}: ${name} gets ${here}`); assert.ok(Math.abs(here - light(points, -x, y)) < 0.06, `${who}, ${size}: ${name}, left and right`); }
    assert.ok(points.every((p) => p.light > 0.35), `${who}, ${size}: nowhere black`);
  }
});

// ---- hair ----
const MID = [0, EYE - 0.012, 0.006]; // the middle of the head
const skin = skull(headField({})); const styles = new Sheets(); hairStyles(styles, skin, { group: 6, option: 0, slot: 1, layer: 1 }, { group: 5, option: 0, slot: 1, layer: 1 });
const kind = (m) => m.tag[0]; const isLock = (m) => m.uv[0] >= LOCK; const places = (m) => Array.from({ length: m.pos.length / 3 }, (_, i) => m.pos.slice(i * 3, i * 3 + 3));
const WITH = { crop: 96 + HAIR_CAP.crop, swept: 96 + HAIR_CAP.swept, combed: 96 + HAIR_CAP.combed, parted: 96 + HAIR_CAP.parted, fringe: 96 + HAIR_CAP.fringe, bob: 80 + HAIR_TAIL.bob, long: 80 + HAIR_TAIL.long };
const triangles = (s, level, part) => (s.index[level].get(part) ?? []).reduce((n, l) => n + l.length / 3, 0);

test('loose locks lie on the hair they belong to: none floats, and none sticks into the head', () => {
  for (const [name, part] of Object.entries(WITH)) {
    const mine = styles.made.filter((m) => kind(m) === part); const locks = mine.filter(isLock); const rest = mine.filter((m) => !isLock(m)).flatMap(places); assert.ok(locks.length >= 16, `${name} has ${locks.length}`);
    for (const m of locks) for (const p of places(m)) {
      assert.ok(p.every(Number.isFinite), name); const near = Math.min(...rest.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))); assert.ok(near < 0.024, `${name}: ${(near * 1000).toFixed(0)} mm away from the rest`);
      const d = [p[0] - MID[0], p[1] - MID[1], p[2] - MID[2]]; const r = Math.hypot(...d); if (d[1] > -0.03) assert.ok(r > skin(...d.map((c) => c / r)) - 0.0008, `${name}: ${((skin(...d.map((c) => c / r)) - r) * 1000).toFixed(1)} mm in the head`);
    }
  }
});
test('a lock faces the way the hair below it does, or it would light up on its own, and they do not all end in one row', () => {
  for (const [name, part] of Object.entries(WITH)) {
    const mine = styles.made.filter((m) => kind(m) === part); const [base] = mine.filter((m) => !isLock(m)); const at = places(base); let sum = 0; let n = 0; const ends = [];
    for (const m of mine.filter(isLock)) { ends.push(places(m).at(-2)[1]); places(m).forEach((p, i) => { if (i < 3) return; let near = 0; let d = 9; at.forEach((q, k) => { const l = Math.hypot(p[0] * (base.pos[k * 3] * p[0] < 0 ? -9 : 1) - q[0], p[1] - q[1], p[2] - q[2]); if (l < d) { d = l; near = k; } }); if (d > 0.012) return; sum += m.nor[i * 4] * base.nor[near * 4] + m.nor[i * 4 + 1] * base.nor[near * 4 + 1] + m.nor[i * 4 + 2] * base.nor[near * 4 + 2]; n++; }); }
    assert.ok(sum / n > 0.93, `${name}: ${(sum / n).toFixed(3)}`); const rows = new Map(); for (const y of ends) { const k = Math.round(y * 500); rows.set(k, (rows.get(k) ?? 0) + 1); } assert.ok(Math.max(...rows.values()) <= ends.length * 0.2, `${name}: ${Math.max(...rows.values())} of ${ends.length} end within 2 mm`);
  }
});
// How far the triangles of a lock face away from what its points say; below 0 the light sees their back, and a dark spot shows.
const folded = (s) => { const bad = []; let base = 0; for (const m of s.made) { const n = m.pos.length / 3; if (isLock(m)) for (const l of [...s.index[0].values()].flat()) for (let i = l[0] >= base && l[0] < base + n ? 0 : l.length; i < l.length; i += 3) {
  const [a, b, c] = [0, 1, 2].map((k) => l[i + k] - base); const [p, q, r] = [a, b, c].map((k) => m.pos.slice(k * 3, k * 3 + 3)); const u = q.map((x, j) => x - p[j]); const v = r.map((x, j) => x - p[j]); const f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const size = Math.hypot(...f); if (size < 2e-7) continue;
  const face = [a, b, c].reduce((t, k) => t + f[0] * m.nor[k * 4] + f[1] * m.nor[k * 4 + 1] + f[2] * m.nor[k * 4 + 2], 0); if (face <= 0) bad.push(`${kind(m)}: lock ${Math.floor(m.uv[0]) - LOCK} at ${p.map((x) => x.toFixed(3))}, ${(size * 5e5).toFixed(1)} mm2`); } base += n; } return bad; };
const sjaan = new Sheets(); combedHair(sjaan, skull(headField({ old: 0.85, full: 1.3, wide: 1.03, jaw: 0.98, chin: 0.92, cheeks: 1.16, nose: 0.94, broad: 1.06 })), { group: 0, option: 0, slot: 1, layer: 1 }, { thick: 0.008, full: 0.01, loose: 40 });
test('no lock is folded over, or its back shows as a dark spot', () => { assert.deepEqual(folded(sjaan), [], 'Sjaan'); assert.deepEqual(folded(styles), [], 'the crowd'); });
// Hair as a surface: how far a point lies above it, and which way its strands run there. Only the outer sheets count, not the lining: those come first, one or two halves of equal size.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const surface = (s, all) => {
  const outer = all.filter((m) => !isLock(m) && m.pos.length === all[0].pos.length); const P = outer.flatMap(places); const N = outer.flatMap((m) => P.length && Array.from({ length: m.pos.length / 3 }, (_, i) => [...m.nor.slice(i * 4, i * 4 + 3)])); const F = outer.flatMap((m) => Array.from({ length: m.pos.length / 3 }, (_, i) => [...m.flow.slice(i * 4, i * 4 + 3)].map((x) => x / 127)));
  const number = new Map(); let at = 0; let own = 0; for (const m of s.made) { const n = m.pos.length / 3; if (outer.includes(m)) for (let i = 0; i < n; i++) number.set(at + i, own++); at += n; }
  const round = P.map(() => []); for (const l of [...s.index[0].values()].flat()) if (number.has(l[0])) for (let i = 0; i < l.length; i += 3) { const t = [0, 1, 2].map((k) => number.get(l[i + k])); for (const k of t) round[k].push(t); }
  return (p) => {
    const nearest = P.map((q, k) => [Math.hypot(...sub(p, q)), k]).sort((a, b) => a[0] - b[0]).slice(0, 3); let best = { far: 9 };
    for (const t of new Set(nearest.flatMap(([, k]) => round[k]))) { const [a, b, c] = t.map((k) => P[k]);
      // the nearest point of a triangle, by trying many: exact enough, and hard to get wrong
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6 - i; j++) { const w = [i / 6, j / 6, (6 - i - j) / 6]; const mix = (l) => [0, 1, 2].map((x) => w[0] * l[t[0]][x] + w[1] * l[t[1]][x] + w[2] * l[t[2]][x]); const q = [0, 1, 2].map((x) => w[0] * a[x] + w[1] * b[x] + w[2] * c[x]); const far = Math.hypot(...sub(p, q)); if (far < best.far) best = { far, above: dot(sub(p, q), mix(N)), flow: mix(F) }; } }
    return best;
  };
};
test('a lock stays above the hair between its points as well, and its strands run the same way, or the shine is in another place', () => {
  const groups = [['Sjaan', sjaan, sjaan.made], ...Object.entries(WITH).map(([name, part]) => [name, styles, styles.made.filter((m) => kind(m) === part)])];
  for (const [name, s, all] of groups) {
    const to = surface(s, all); let sunk = 0; let other = 0; const locks = all.filter(isLock); const say = []; let high = 0; const sides = [0, 0];
    for (const m of locks) { sides[+(places(m).reduce((n, p) => n + p[0], 0) > 0)]++; high = Math.max(high, ...places(m).map((p) => to(p).above)); const mid = places(m).filter((_, i) => i % 3 === 1); let same = 0; let worst = 1;
      for (let j = 2; j < mid.length; j++) { const { above, flow } = to(mid[j].map((x, i) => (x + mid[j - 1][i]) / 2)); worst = Math.min(worst, above); const i = (j * 3 + 1) * 4; same += dot(m.flow.slice(i, i + 3), flow) / 127; }
      if (worst < -0.0008) { sunk++; say.push(`lock ${Math.floor(m.uv[0]) - LOCK}: ${(-worst * 1000).toFixed(1)} mm`); } if (same < 0) other++; }
    assert.ok(Math.min(...sides) > locks.length * 0.3, `${name}: ${sides} locks left and right`); assert.ok(high < 0.009, `${name}: a lock stands ${(high * 1000).toFixed(1)} mm above the hair`);
    assert.equal(other, 0, `${name}: locks whose strands run the other way`); assert.ok(sunk <= locks.length * 0.05, `${name}: ${sunk} of ${locks.length} go under: ${say.slice(0, 6).join(', ')}`);
  }
});
test('locks are there from close by only, few enough for a street full of people, and not under a hat', () => {
  for (const m of styles.made.filter(isLock)) assert.ok(Object.values(WITH).includes(kind(m)), `part ${kind(m)}`);
  for (const [name, part] of Object.entries(WITH)) { const count = styles.made.filter((m) => kind(m) === part && isLock(m)).reduce((n, m) => n + m.pos.length / 3, 0); assert.ok(count < 2200, `${name}: ${count} points`); assert.ok(triangles(styles, 0, part) < 6500, `${name}: ${triangles(styles, 0, part)} triangles`); }
  const most = (from) => Math.max(...Object.values(WITH).filter((q) => q >> 4 === from).map((q) => triangles(styles, 0, q))); const head_ = most(6) + most(5); // hair on the head and hair that hangs down
  assert.ok(head_ < 9600, `the hair of one person: ${head_} triangles`);
  const starts = []; let at = 0; for (const m of styles.made) { if (isLock(m)) starts.push([at, at + m.pos.length / 3]); at += m.pos.length / 3; }
  for (const level of [1, 2, 3]) for (const lists of styles.index[level].values()) for (const l of lists) assert.ok(!starts.some(([a, b]) => l[0] >= a && l[0] < b), `level ${level}`);
});
// The shaders as they are, for the crowd and for Sjaan (fine).
const shaders = (fine) => { const m = peopleMaterial({ map: null }, { fine, stuff: [[1, 0, 0, -1]], size: [[1, 1]] }); const s = { uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader }; m.onBeforeCompile(s); return s; };
test('under a hood that is up no locks show: they would come through it', () => {
  assert.match(shaders(false).vertexShader, new RegExp(`if \\(aUv\\.x > 6\\. && int\\(aTag\\.z \\+ \\.5\\) == ${HAIR} && abs\\(look\\(\\d+\\)\\[\\d\\] - ${HAT.hoodUp}\\.\\) < \\.5\\) spot = `), 'the crowd'); assert.match(shaders(true).vertexShader, /if \(aUv\.x > 6\.\) spot = mix\(spot, vec3\(0\., 1\.6, -\.02\), look\(\d+\)\.y\)/, 'Sjaan');
});
test('the shader knows a lock from other hair, and hair has a narrow shine besides a wide one', () => {
  for (const fine of [false, true]) { const { fragmentShader: f } = shaders(fine); const [, from] = f.match(/bool loose = vCloth\.x > ([\d.]+);/); assert.ok(+from < LOCK - 0.5 && +from > 4, 'with room to spare: at the edge of a triangle the number can come out lower'); const wide = [...f.slice(f.indexOf('vec3 half_')).split('\n')[0].matchAll(/pow\(max\(0\., 1\. - \w \* \w\), (\d+)\.\)/g)].map((q) => +q[1]); assert.equal(wide.length, 2); assert.ok(Math.max(...wide) > 3 * Math.min(...wide)); }
});
test('locks fade as they get smaller in the picture, or their edges glitter when the camera moves', () => {
  const shader = shaders(true).fragmentShader; const [, from, by] = shader.match(/float dot_ = length\(fwidth\(vSpot\.xyz\)\);[^]*?if \(loose\) diffuseColor\.a \*= clamp\(([\d.]+) - dot_ \* ([\d.]+), 0\., 1\.\)/); const there = (mm) => Math.max(0, Math.min(1, +from - (mm / 1000) * +by));
  assert.equal(there(0.6), 1, 'whole from close by'); assert.ok(there(2.3) > 0.2 && there(2.3) < 0.6, 'half gone behind Sjaan in play on a screen 2160 dots high; on a smaller one they only show when the camera comes closer'); assert.equal(there(4), 0, 'gone from further off');
});
test('no two locks are alike, and Sjaan has them too', () => {
  const s = new Sheets(); combedHair(s, skin, { group: 0, option: 0, slot: 1, layer: 1 }, { thick: 0.008, full: 0.01, loose: 30 }); assert.equal(s.made.filter(isLock).length, 30);
  const numbers = styles.made.filter(isLock).map((m) => `${kind(m)} ${Math.floor(m.uv[0])}`); assert.equal(new Set(numbers).size, numbers.length); for (const m of styles.made.filter(isLock)) for (let i = 0; i < m.uv.length; i += 2) assert.equal(Math.floor(m.uv[i]), Math.floor(m.uv[0]), 'one lock, one number');
});
