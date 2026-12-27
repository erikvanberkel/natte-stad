// Gardens: every house gets its own strip of front garden with a path to the door, and a yard with fences or hedges behind it.
import * as THREE from 'three';
import { makeRng, clamp, lerp } from '../core/util.js';
import { toSegment } from '../world/shape.js';
import { CURB, S } from '../world/surface.js';
import { SKIN, skinShader } from './bark.js';
import { slab as bulky } from './bulk.js';
import { homeDoor, flatBays } from './parts.js';

// Surfaces: which picture, its two colours, how rough it is when dry.
const look = (skin, a, b, rough = 0.92) => ({ skin, a, b, rough });
export const LOOK = {
  tile: look(SKIN.TILES, 0x8b8a83, 0x3f4636), tileDark: look(SKIN.TILES, 0x5d5e5c, 0x353b2f), clinker: look(SKIN.BRICK, 0x6d4436, 0x3c3a33), clinkerDark: look(SKIN.BRICK, 0x554b47, 0x34332f), gravel: look(SKIN.GRAVEL, 0x8c8478, 0xb7ae9d), gravelGrey: look(SKIN.GRAVEL, 0x6c6d6d, 0x97979a), soil: look(SKIN.SOIL, 0x3d3026, 0x86602f, 0.97),
  brick: look(SKIN.BRICK, 0x7d4030, 0x8f877a), brickDark: look(SKIN.BRICK, 0x54372f, 0x7c766c), brickYellow: look(SKIN.BRICK, 0xa1814f, 0x9a9184), stone: look(SKIN.PLAIN, 0x9b978c, 0x5f6450), concrete: look(SKIN.PLAIN, 0x85847e, 0x5a6050), clay: look(SKIN.PLAIN, 0x9a5638, 0x7b7060, 0.85), glaze: look(SKIN.PLAIN, 0x31444f, 0x4d5a5a, 0.35), zinc: look(SKIN.PLAIN, 0x6f767a, 0x55594f, 0.5),
  white: look(SKIN.PLAIN, 0xc9c8bf, 0x9da08e, 0.7), green: look(SKIN.PLAIN, 0x2d4a3a, 0x44564a, 0.6), black: look(SKIN.PLAIN, 0x1d2022, 0x33302b, 0.5), boards: look(SKIN.BOARDS, 0x7a6248, 0x5b6047), boardsGrey: look(SKIN.BOARDS, 0x77736a, 0x555d49), boardsDark: look(SKIN.BOARDS, 0x453b33, 0x42493a), privet: look(SKIN.HEDGE, 0x2c4420, 0x55702c), copper: look(SKIN.HEDGE, 0x555a2c, 0x7c5a33), grille: look(SKIN.GRILLE, 0x4a4541, 0x15110e, 0.6),
};

// Collects flat work, walls and fences, in squares of 64 m. What is fine, pickets and pots, lies in squares of 32 m that are only drawn near the camera.
const LIT = [1, 1, 1, 1]; const THIN = 0.1; const off = (d) => Math.round((d / THIN + 0.5) * 255); // THIN: metres, the widest picket
export class Yard {
  // solid: what the player bumps into, see bulk.js.
  constructor(skins) { this.solid = []; this.cells = new Map(); this.uniforms = { uSkins: { value: skins.map } }; }
  cell(x, z, fine) { const size = fine ? 32 : 64; const key = (Math.floor(x / size) * 64 + Math.floor(z / size)) * 2 + (fine ? 1 : 0); let c = this.cells.get(key); if (!c) this.cells.set(key, (c = { fine, p: [], n: [], uv: [], a: [], b: [], s: [], i: [] })); return c; }
  // core: the middle of a picket, towards which it gets thinner in the distance.
  corner(c, p, nx, ny, nz, uv, { a, b, skin, rough }, shade, core) { c.p.push(p[0], p[1], p[2]); c.n.push(Math.round(nx * 127), Math.round(ny * 127), Math.round(nz * 127), 0); c.uv.push(uv[0], uv[1]); c.a.push(a >> 16, (a >> 8) & 255, a & 255, skin); c.b.push(b >> 16, (b >> 8) & 255, b & 255, Math.round(rough * 255)); c.s.push(Math.round(shade * 255), core ? off(core[0] - p[0]) : 127, core ? off(core[1] - p[2]) : 127, 0); }
  // stuff: what it is made of, for what it sounds like when a car drives into it, see impact.js.
  block(pts, thick, y0, y1, stuff) { for (let i = 1; i < pts.length; i++) { const b = bulky(pts[i - 1], pts[i], thick, y0, y1, CURB); if (b) this.solid.push({ ...b, stuff }); } }
  // A face, anticlockwise from outside; with a normal n given it turns itself the right way. uv: metres across and up for every corner; shade: how much of the sky each corner sees.
  face(P, uv, how, { fine = false, shade = LIT, n, core } = {}) {
    const c = this.cell(P[0][0], P[0][2], fine); const m = P.length; let back = false; let nx; let ny; let nz;
    if (n) { [nx, ny, nz] = n; let area = 0; for (let i = 0; i < m; i++) { const p = P[i]; const q = P[(i + 1) % m]; area += p[2] * q[0] - p[0] * q[2]; } back = area < 0; } else {
      const [a, b, d] = [P[0], P[1], P[m - 1]]; const u = b[0] - a[0]; const v = b[1] - a[1]; const w = b[2] - a[2]; const x = d[0] - a[0]; const y = d[1] - a[1]; const z = d[2] - a[2]; nx = v * z - w * y; ny = w * x - u * z; nz = u * y - v * x; const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    }
    const o = c.p.length / 3; for (let k = 0; k < m; k++) { const i = back ? m - 1 - k : k; this.corner(c, P[i], nx, ny, nz, uv[i], how, shade[i], core); }
    for (let i = 2; i < m; i++) c.i.push(o, o + i - 1, o + i);
  }
  // A wall, hedge or rail along points ([x, z]), `thick` wide, from y0 to y1, with its corners joined, its top and, if asked, its ends.
  band(pts, thick, y0, y1, how, { fine = false, ends = true, foot = 0.55, top = true, along = 0, stuff = how.skin === SKIN.BOARDS ? 'wood' : 'stone' } = {}) {
    if (!fine) this.block(pts, thick, y0, y1, stuff); const h = thick / 2; const side = []; let run = along; let ax = 0; let az = 0; const last = pts.length - 1; const o = { fine, shade: [foot, foot, 1, 1], core: fine && [(pts[0][0] + pts[last][0]) / 2, (pts[0][1] + pts[last][1]) / 2] };
    for (let i = 0; i <= last; i++) {
      const p = pts[i]; let bx = ax; let bz = az; let l = 0; if (i < last) { bx = pts[i + 1][0] - p[0]; bz = pts[i + 1][1] - p[1]; l = Math.hypot(bx, bz) || 1e-3; bx /= l; bz /= l; } if (i === 0) { ax = bx; az = bz; }
      let mx = -(az + bz); let mz = ax + bx; const q = Math.hypot(mx, mz) || 1; mx /= q; mz /= q; const wide = h / Math.max(0.45, mx * -bz + mz * bx); side.push([p[0] + mx * wide, p[1] + mz * wide, p[0] - mx * wide, p[1] - mz * wide, run]); run += l; ax = bx; az = bz;
    }
    for (let i = 0; i < last; i++) {
      const [a, b, c, d, s] = side[i]; const [e, f, g, j, t] = side[i + 1]; this.face([[a, y0, b], [e, y0, f], [e, y1, f], [a, y1, b]], [[s, y0], [t, y0], [t, y1], [s, y1]], how, o); this.face([[g, y0, j], [c, y0, d], [c, y1, d], [g, y1, j]], [[t, y0], [s, y0], [s, y1], [t, y1]], how, o);
      if (top) this.face([[a, y1, b], [e, y1, f], [g, y1, j], [c, y1, d]], [[s, 0], [t, 0], [t, thick], [s, thick]], how, { ...o, shade: LIT });
    }
    if (!ends) return; const flat = [[0, y0], [thick, y0], [thick, y1], [0, y1]]; const [a, b, c, d] = side[0]; const [e, f, g, j] = side[last]; this.face([[e, y0, f], [g, y0, j], [g, y1, j], [e, y1, f]], flat, how, o); this.face([[c, y0, d], [a, y0, b], [a, y1, b], [c, y1, d]], flat, how, o);
  }
  bar(a, b, thick, y0, y1, how, o) { this.band([a, b], thick, y0, y1, how, o); }
  // A clipped hedge along points: round at the shoulders and the ends, and never quite straight.
  clipped(pts, thick, y0, y1, how) {
    this.block(pts, thick, y0, y1, 'hedge'); const c = this.cell(...pts[0], false); const at = []; const last = pts.length - 1; let run = 0;
    for (let i = 0; i < last; i++) { const [a, b] = [pts[i], pts[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3; const d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const n = Math.max(1, Math.round(l / 0.9)); for (let k = i ? 1 : 0; k <= n; k++) at.push({ x: lerp(a[0], b[0], k / n), z: lerp(a[1], b[1], k / n), d, e: d, run: run + (l * k) / n }); run += l; if (i < last - 1) { const q = pts[i + 2]; const m = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1e-3; at.at(-1).e = [(q[0] - b[0]) / m, (q[1] - b[1]) / m]; } }
    // The ends are round: in the last hand's breadth the hedge gets narrower and lower. The picture is laid along the curve.
    const round = Math.min(0.17, thick * 0.42, run / 4); const bend = (p, s) => [1, 0.64, 0.3].map((k) => { const a = (k * Math.PI) / 2; const b = round * (1 - Math.sin(a)); return { ...p, x: p.x + p.d[0] * b * s, z: p.z + p.d[1] * b * s, run: p.run + s * round * (1 - a), cut: round * (1 - Math.cos(a)), side: Math.cos(a), out: -s * Math.sin(a) }; });
    const [head, tail] = [at[0], at.at(-1)]; const ends = [bend(head, 1), bend(tail, -1).reverse()]; for (const [p, s] of [[head, 1], [tail, -1]]) { p.x += p.d[0] * round * s; p.z += p.d[1] * round * s; p.run += round * s; } at.unshift(...ends[0]); at.push(...ends[1]);
    const ring = ({ x, z, d, e, run: u, cut = 0, side = 1, out = 0 }, cap) => {
      let mx = -(d[1] + e[1]); let mz = d[0] + e[0]; const q = Math.hypot(mx, mz) || 1; mx /= q; mz /= q; const bump = Math.sin(x * 3.1 + z * 2.3) + Math.sin(x * 1.7 - z * 4.1); const w = (thick / 2 + bump * 0.009) / Math.max(0.45, mz * d[0] - mx * d[1]) - cut; const top = y1 + Math.sin(x * 2.3 - z * 1.9) * 0.014 - cut * 0.7; const edge = Math.min(0.07, w * 0.6); const o = c.p.length / 3; let v = 0; let was;
      for (const [s, y, up, shade] of [[w * 0.97, y0, 0, 0.35], [w, top - 0.1, 0.35, 0.95], [w - edge, top, 2, 1], [edge - w, top, 2, 1], [-w, top - 0.1, 0.35, 0.95], [-w * 0.97, y0, 0, 0.35]]) { if (was) v += Math.hypot(s - was[0], y - was[1]); was = [s, y]; const g = Math.sign(s); const l = Math.hypot(1, up); const n = cap ? [d[0] * cap, 0, d[1] * cap] : [(mx * g * side + d[0] * out) / l, up / l, (mz * g * side + d[1] * out) / l]; this.corner(c, [x + mx * s, y, z + mz * s], ...n, cap ? [s, y] : [u, v], how, shade); } return o;
    };
    let from = ring(at[0]); for (let i = 1; i < at.length; i++) { const to = ring(at[i]); for (let k = 0; k < 5; k++) c.i.push(from + k, to + k, from + k + 1, to + k, to + k + 1, from + k + 1); from = to; }
    for (const [p, s] of [[at[0], -1], [at.at(-1), 1]]) { const o = ring(p, s); for (let k = 2; k < 6; k++) c.i.push(o, ...(s > 0 ? [o + k, o + k - 1] : [o + k - 1, o + k])); }
  }
  // A flower pot with earth in it.
  pot(x, z, y, r, h, how, taper = 0.74, sides = 11) {
    const ring = (q, e) => Array.from({ length: sides + 1 }, (_, i) => { const a = (i / sides) * 2 * Math.PI; return [x + Math.cos(a) * q, e, z + Math.sin(a) * q]; }); const rings = [ring(r * taper, y), ring(r * 0.98, y + h * 0.86), ring(r * 1.08, y + h * 0.87), ring(r * 1.08, y + h), ring(r * 0.93, y + h), ring(r * 0.92, y + h * 0.9)];
    for (let k = 1; k < rings.length; k++) for (let i = 0; i < sides; i++) { const m = (i / sides) * 6.28 * r; const w = (6.28 * r) / sides; const s = k === 5 ? 0.4 : 1; this.face([rings[k - 1][i + 1], rings[k - 1][i], rings[k][i], rings[k][i + 1]], [[m + w, k * 0.1], [m, k * 0.1], [m, k * 0.1 + 0.1], [m + w, k * 0.1 + 0.1]], how, { fine: true, shade: [k === 1 ? 0.5 : s, k === 1 ? 0.5 : s, s, s] }); }
    this.face(rings[5].slice(0, sides).reverse(), rings[5].slice(0, sides).reverse().map((p) => [p[0], p[2]]), LOOK.soil, { fine: true, shade: Array(sides).fill(0.6) });
  }
  // near: from what distance they are drawn, with the lowest quality from half of it.
  meshes(detail) {
    const near = [Math.max(190, 120 / detail), Math.max(110, 45 / detail)]; const far = near[1] * detail; const uniforms = { ...this.uniforms, uFar: { value: new THREE.Vector2(far * 0.8, far) } };
    const m = new THREE.MeshStandardMaterial({ roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (s) => {
      skinShader(s, uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uFar; attribute vec2 aSkin; attribute vec4 aTintA, aTintB, aShade; varying vec2 vSkin; varying vec4 vTintA, vTintB; varying vec3 vPlace; vec3 linear(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed.xz += (aShade.yz - .5) * ${THIN} * smoothstep(uFar.x, uFar.y, distance(position.xz, cameraPosition.xz)); vSkin = aSkin; vTintA = vec4(linear(aTintA.rgb), aTintA.a * 255.); vTintB = vec4(linear(aTintB.rgb), aTintB.a); vPlace = vec3(aShade.x, normal.y, 0.);`);
    };
    return [...this.cells.values()].map((c) => {
      const g = new THREE.BufferGeometry(); const put = (name, data, size, norm) => g.setAttribute(name, new THREE.BufferAttribute(data, size, norm)); put('position', new Float32Array(c.p), 3); put('normal', new Int8Array(c.n), 4, true); put('aSkin', new Float32Array(c.uv), 2); put('aTintA', new Uint8Array(c.a), 4, true); put('aTintB', new Uint8Array(c.b), 4, true); put('aShade', new Uint8Array(c.s), 4, true);
      g.setIndex(c.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(c.i), 1) : new THREE.BufferAttribute(new Uint16Array(c.i), 1)); const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.castShadow = true; o.layers.set(1); o.userData.near = near[c.fine ? 1 : 0]; return o;
    });
  }
}

// Which places are taken, on a grid of half a metre. The grass that grows round the camera asks this too.
export class Claims {
  constructor(city) { this.city = city; this.w = city.W * 2; this.h = city.H * 2; this.v = new Uint8Array(this.w * this.h); }
  slot(x, z) { const i = Math.floor((x + 500) * 2); const j = Math.floor((z + 530) * 2); return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i; }
  free(x, z) { const k = this.slot(x, z); return k >= 0 && !this.v[k] && this.city.surface(x, z) === S.GRASS; }
  mark(x, z, kind) { const k = this.slot(x, z); if (k >= 0) this.v[k] = Math.max(this.v[k], kind); }
  // 1: taken but still grass, 2: no grass here.
  take(f, u0, u1, w0, w1, kind = 2) { for (let u = u0 + 0.12; u < u1; u += 0.3) for (let w = w0 + 0.12; w < w1; w += 0.3) this.mark(...f.at(u, w), kind); }
}

// Whether a place lies in the open country: away from the water, and with no block within 11 m. There groundshader.js draws the pavement as grass.
const RING = Array.from({ length: 12 }, (_, k) => Math.round(11 * Math.sin(k * 0.5236)) * 1000 + Math.round(11 * Math.cos(k * 0.5236)));
export function rural(city, x, z) { const o = Math.floor(z + 530) * 1000 + Math.floor(x + 500); for (const d of RING) if (city.plot[o + d]) return false; return city.wet.at(x, z) < -26; }

// The trunks, in squares of 8 m, so that hedges, walls and fences can leave room for them.
const square = (v) => Math.floor(v / 8);
function trunks(city) { const m = new Map(); for (const t of city.trees) { const k = square(t.x) * 1000 + square(t.z); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } return m; }
// What is left of a line of points when it stays `room` metres away from every trunk.
function round(t, pts, room) {
  t.trunks ??= trunks(t.city); const [x0, x1, z0, z1] = [0, 1].flatMap((k) => { const v = pts.map((p) => p[k]); return [square(Math.min(...v) - room), square(Math.max(...v) + room)]; }); let lines = [pts];
  for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) for (const { x, z } of t.trunks.get(i * 1000 + j) ?? []) if (pts.some((b, k) => k && toSegment(x, z, ...pts[k - 1], ...b).d < room)) lines = lines.flatMap((l) => cut(l, x, z, room)); return lines;
}
function cut(pts, x, z, room) {
  const out = []; let now = []; pts.forEach((b, i) => {
    if (i) { const a = pts[i - 1]; const [u, v, p, q] = [b[0] - a[0], b[1] - a[1], a[0] - x, a[1] - z]; const l = u * u + v * v; const m = (p * u + q * v) / l; const d = m * m - (p * p + q * q - room * room) / l; if (d > 0) { const [s, e] = [-m - Math.sqrt(d), -m + Math.sqrt(d)]; const at = (k) => [a[0] + u * k, a[1] + v * k]; if (s > 0 && s < 1) { now.push(at(s)); out.push(now); now = []; } if (e > 0 && e < 1) now = [at(e)]; } }
    if ((b[0] - x) ** 2 + (b[1] - z) ** 2 >= room * room) now.push(b);
  }); out.push(now); return out.filter((l) => l.length > 1);
}

// Measures along a wall: u from its left-hand end as seen from outside, w away from it.
function wallFrame(b, k) {
  const A = b.poly[k]; const B = b.poly[(k + 1) % b.poly.length]; const W = Math.hypot(B[0] - A[0], B[1] - A[1]); const dx = (B[0] - A[0]) / W; const dz = (B[1] - A[1]) / W;
  return { W, x: B[0], z: B[1], tx: -dx, tz: -dz, nx: dz, nz: -dx, at(u, w) { return [B[0] - dx * u + dz * w, B[1] - dz * u - dx * w]; } };
}
// Metres from (x, z) in a direction to where the pavement starts.
function toStreet(city, x, z, dx, dz, most = 7) { let last = city.front.at(x, z); for (let w = 0.2; w <= most; w += 0.2) { const f = city.front.at(x + dx * w, z + dz * w); if (f <= 0) return w - 0.2 * (f / (f - last || -1)); last = f; } return most; }

export function gardens(tools) {
  const { city } = tools; const done = new Set(); const once = (p) => { const k = `${Math.round(p[0] / 0.7)},${Math.round(p[1] / 0.7)}`; if (done.has(k)) return false; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) done.add(`${Math.round(p[0] / 0.7) + i},${Math.round(p[1] / 0.7) + j}`); return true; };
  tools.once = once; tools.sheds = city.props.filter((p) => p.kind === 'shed');
  for (const b of city.buildings) {
    const f = wallFrame(b, b.front); const m = f.at(f.W / 2, 1); if (city.surface(...m) !== S.GRASS || f.W < 3.5) continue; if (b.style === 'house') frontGarden(tools, b, f); else forecourt(tools, b, f);
  }
  for (const b of city.buildings) if (b.style === 'flat') { const f = wallFrame(b, b.front); tools.claims.take(f, 0, f.W, 0, 3.5, 1); } // people go in there
  for (const b of city.buildings) if (b.style === 'house') { const k = b.walls?.indexOf('back') ?? -1; if (k >= 0) backGarden(tools, b, wallFrame(b, k)); }
  for (const t of city.trees) treePit(tools, t);
}

export const FLOWERS = { rose: [0x9c2c38, 0xc9b9a6, 0xb0697a, 0xb98a40], hydrangea: [0x70789c, 0x96708a, 0xa39c78, 0x86606a, 0xb0a9a0], aster: [0x6d5590, 0x8a466c, 0xb48c2e, 0xa9a2a8, 0x8f3a34] };
// The colour its flowers get, for a plant whose flowers have a choice of colours.
export const bloom = (kind, rng) => FLOWERS[kind] && rng.pick(FLOWERS[kind]);
const G = CURB;

// A hedge along points on the ground: a box with a leafy skin inside, tufts of leaves outside.
export function hedge(t, line, high, thick, kind, rng) {
  const { thicket, yard } = t; const closed = Math.hypot(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) < 0.01;
  const tuft = (x, z, dx, dz, size, which) => thicket.add(kind, x, G, z, { size, which, leaf: 1, yaw: Math.atan2(-dz, dx), seed: rng.next(), stage: (kind === 'copper' ? 0.6 : 0.2) + rng.range(-0.1, 0.1), reach: 62 });
  for (const pts of closed ? [line] : round(t, line, 0.42 + thick / 2)) {
    if (pts.reduce((l, p, i) => l + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) < 0.5) continue; yard.clipped(pts, thick - 0.05, G - 0.05, G + high - 0.02, LOOK[kind]);
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.15) continue; const [dx, dz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const n = Math.max(1, Math.round(l / 1.05)); for (let k = 0; k < n; k++) tuft(lerp(a[0], b[0], (k + 0.5) / n), lerp(a[1], b[1], (k + 0.5) / n), dx, dz, [l / n, high, thick], rng.int(0, 1));
      if (i === 1 && !closed) tuft(...a, -dx, -dz, [1, high, thick], 2); if (i === pts.length - 1 && !closed) tuft(...b, dx, dz, [1, high, thick], 2);
    }
  }
}
// Upright pales or thin bars between two rails.
function palings(t, from, to, high, how, iron) { for (const pts of round(t, [from, to], 0.45)) pales(t, pts[0], pts.at(-1), high, how, iron); }
export function pales({ yard }, a, b, high, how, iron) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) return; const at = (s) => [lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l)]; const thin = iron ? 0.014 : 0.022; const wide = iron ? 0.014 : 0.068; const step = iron ? 0.13 : 0.112;
  for (const y of iron ? [0.1, high - 0.03] : [high * 0.24, high * 0.72]) yard.bar(a, b, iron ? 0.03 : 0.035, G + y, G + y + (iron ? 0.03 : 0.07), how, { ends: false, stuff: iron ? 'steel' : 'wood' }); const n = Math.max(1, Math.round(l / 1.7)); for (let k = 0; k <= n; k++) { const s = (l * k) / n; yard.bar(at(Math.max(0, s - 0.035)), at(Math.min(l, s + 0.035)), 0.075, G - 0.05, G + high + 0.06, how, { foot: 0.6, stuff: iron ? 'steel' : 'wood' }); }
  const m = Math.floor(l / step); for (let k = 0; k < m; k++) { const s = (l * (k + 0.5)) / m; yard.bar(at(s - wide / 2), at(s + wide / 2), thin, G + 0.06, G + high - (iron ? 0.01 : 0.03 * (k % 2)), how, { fine: true, foot: 0.7 }); }
}
// Flat work between two lines across the garden, following a street front that may be curved.
export function slab({ yard }, f, u0, u1, w0, w1, y, how, turn = false) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 1.4)); const p = (u, w) => { const [x, z] = f.at(u, w); return [x, y, z]; }; const uv = (u, w) => (turn ? [w, u] : [u, w]);
  for (let i = 0; i < n; i++) { const a = lerp(u0, u1, i / n); const b = lerp(u0, u1, (i + 1) / n); const [ca, cb] = [w1(a), w1(b)]; const near = w0 < 0.2 ? 0.55 : 0.9; yard.face([p(a, w0), p(b, w0), p(b, cb), p(a, ca)], [uv(a, w0), uv(b, w0), uv(b, cb), uv(a, ca)], how, { shade: [near, near, 1, 1], n: [0, 1, 0] }); }
}
const seedOf = (b, k) => makeRng((b.seed ?? 1) * 31 + k);
const inside = (rng, u0, u1, w0, w1) => [rng.range(u0, u1), rng.range(w0, w1)];
// A plant between walls, fences and hedges, [u0, u1, w0, w1]. It moves away from them until no leaf goes through; where there is no room for that it stays
// smaller, or something small grows instead. o.huts: sheds to keep clear of, o.up: how high its pot is, o.free: only where nothing else is. Returns where it stands.
const SMALL = ['aster', 'hosta', 'meadow', 'box']; const reachOf = (t, kind) => Math.max(...t.thicket.plants[kind].map((P) => P.reach)) + 0.05;
function plant(t, f, rng, kind, u, w, size, [u0, u1, w0, w1], o = {}) {
  let s = size * rng.range(0.85, 1.15); let room = Math.min(u1 - u0, w1 - w0) / 2; let k = kind; u = clamp(u, u0, u1); w = clamp(w, w0, w1);
  for (const [a, b] of o.huts ?? []) room = Math.min(room, Math.hypot(Math.max(0, Math.abs(u - a) - 1.35), Math.max(0, Math.abs(w - b) - 1.15))); if (room < 0.5 * size * reachOf(t, k)) k = rng.pick(SMALL); s = Math.min(s, room / reachOf(t, k)); if (s < 0.4) return null; const edge = reachOf(t, k) * s;
  const at = f.at(clamp(u, u0 + edge, u1 - edge), clamp(w, w0 + edge, w1 - edge)); if (o.free && !t.claims.free(...at)) return null; t.thicket.add(k, at[0], G + (o.up ?? 0), at[1], { size: s, seed: rng.next(), bloom: bloom(k, rng), reach: o.reach ?? 48 }); return at;
}

function frontGarden(t, b, f) {
  const { city, claims, once } = t; const rng = seedOf(b, 5); const { W } = f; const D = (u) => toStreet(city, ...f.at(u, 0), f.nx, f.nz); const mid = D(W / 2); if (mid < 1.3 || mid > 6.5) return;
  const { left, door } = homeDoor(b, W); const half = rng.range(0.5, 0.62); const p0 = clamp(door - half, 0.08, W); const p1 = clamp(door + half, 0, W - 0.08); const line = (off) => (u) => D(u) - off; const across = (u0, u1, off) => { const n = Math.max(1, Math.round((u1 - u0) / 1.5)); return Array.from({ length: n + 1 }, (_, i) => { const u = lerp(u0, u1, i / n); return f.at(u, D(u) - off); }); };
  // The side of the garden without the door: from g0 to g1.
  const [g0, g1] = left ? [p1 + 0.06, W] : [0, p0 - 0.06]; const other = left ? [0, p0] : [p1, W]; const kind = rng.pick(['hedge', 'hedge', 'hedge', 'wall', 'wall', 'paved', 'paved', 'gravel', 'picket', 'picket', 'wild', 'iron']); const wood = rng.chance(0.62) ? 'privet' : 'copper';
  const path = rng.pick([LOOK.tile, LOOK.tile, LOOK.tileDark, LOOK.clinker, LOOK.clinker, LOOK.clinkerDark]); slab(t, f, p0, p1, 0, line(-0.02), G + 0.018, path, path.skin === SKIN.BRICK && rng.chance(0.5)); claims.take(f, p0, p1, 0, mid); for (const u of [p0, p1]) t.yard.bar(f.at(u, 0.5), f.at(u, D(u)), 0.055, G - 0.05, G + 0.04, LOOK.concrete, { foot: 1 });
  const bed = (w0, w1, how = LOOK.soil) => { slab(t, f, g0, g1, w0, w1, G + 0.024, how); claims.take(f, g0, g1, w0, w1((g0 + g1) / 2)); }; const wide = g1 - g0; const spots = (n, w0, w1, put) => { for (let i = 0; i < n; i++) { const u = lerp(g0 + 0.35, g1 - 0.35, (i + rng.range(0.25, 0.75)) / n); put(u, rng.range(w0, w1), i); } };
  const taken = (off) => claims.take(f, g0, g1, mid - off, mid);
  // Where plants fit, next to something along the street that takes up `off` metres; they may lean over the path a little. And how many fit side by side.
  const low = Math.min(...[0.1, 0.5, 0.9].map((k) => D(lerp(g0, g1, k)))); const room = (off) => [left ? g0 - 0.1 : 0.17, left ? W - 0.17 : g1 + 0.1, 0, low - off]; const some = (what, per) => Math.max(1, Math.round(wide * per * Math.min(1, 0.5 / reachOf(t, what))));
  let high = rng.range(0.55, 0.95); const strip = (u0, u1) => u1 - u0 > 0.5;
  if (kind === 'hedge') {
    const thick = rng.range(0.36, 0.5); const box = room(0.1 + thick); hedge(t, across(g0 + 0.02, g1, 0.06 + thick / 2), high, thick, wood, rng); if (strip(...other)) hedge(t, across(other[0], other[1], 0.06 + thick / 2), high, thick, wood, rng); taken(0.5);
    if (rng.chance(0.55)) { bed(0.5, () => 1.15); spots(Math.round(wide * 1.3), 0.7, 1, (u, w) => plant(t, f, rng, rng.pick(['aster', 'aster', 'rose', 'hosta', 'box']), u, w, rng.range(0.75, 1), box)); } else plant(t, f, rng, rng.pick(['shrub', 'hydrangea', 'laurel', 'plume']), ...inside(rng, g0 + 0.8, g1 - 0.8, 1, mid - 1.1), rng.range(0.7, 0.95), box);
  } else if (kind === 'wall') {
    const how = rng.pick([LOOK.brick, LOOK.brickDark, LOOK.brickYellow]); high = rng.range(0.4, 0.62); const rows = [across(g0, g1, 0.16)]; if (strip(...other)) rows.push(across(...other, 0.16)); for (const pts of rows) { t.yard.band(pts, 0.21, G - 0.05, G + high, how, { top: false }); t.yard.band(pts, 0.27, G + high, G + high + 0.06, LOOK.stone); }
    for (const u of [left ? g0 : g1]) { const [x, z] = f.at(u, D(u) - 0.16); t.yard.bar([x - f.tx * 0.16, z - f.tz * 0.16], [x + f.tx * 0.16, z + f.tz * 0.16], 0.32, G - 0.05, G + high + 0.3, how); t.yard.bar([x - f.tx * 0.2, z - f.tz * 0.2], [x + f.tx * 0.2, z + f.tz * 0.2], 0.4, G + high + 0.3, G + high + 0.37, LOOK.stone); } taken(0.3);
    bed(0.5, line(0.27)); const main = rng.pick(['rose', 'hydrangea', 'aster']); spots(some(main, 1.2), mid - 1, mid - 0.6, (u, w) => plant(t, f, rng, main, u, w, rng.range(0.8, 1.05), room(0.3))); spots(Math.round(wide), 0.8, mid - 1.3, (u, w) => plant(t, f, rng, rng.pick(['hosta', 'aster', 'box', 'meadow']), u, w, rng.range(0.7, 1), room(0.3)));
  } else if (kind === 'paved') {
    const floor = rng.chance(0.6) ? path : rng.pick([LOOK.tile, LOOK.tileDark, LOOK.clinkerDark]); slab(t, f, 0, p0, 0, line(0), G + 0.015, floor); slab(t, f, p1, W, 0, line(0), G + 0.015, floor); claims.take(f, 0, W, 0, mid + 0.2); const how = rng.pick([LOOK.clay, LOOK.clay, LOOK.glaze, LOOK.zinc, LOOK.concrete]);
    const green = rng.chance(0.55); if (green) { high = rng.range(0.4, 0.55); hedge(t, across(g0, g1, 0.22), high, 0.3, 'privet', rng); }
    spots(Math.max(2, Math.round(wide * 0.6)), 0.85, mid - 0.5, (u, w, i) => { const r = rng.range(0.17, 0.27); const h = r * rng.range(1.5, 2.1); const what = i % 2 ? rng.pick(['box', 'aster']) : rng.pick(['hydrangea', 'plume', 'laurel', 'rose']); const at = plant(t, f, rng, what, u, w, what === 'box' ? 0.62 : what === 'aster' ? 0.8 : 0.52, room(green ? 0.42 : 0.1), { up: h * 0.85 }); if (at) t.yard.pot(...at, G + 0.015, r, h, how); });
  } else if (kind === 'gravel') {
    bed(0.05, line(0.1), rng.chance(0.5) ? LOOK.gravel : LOOK.gravelGrey); t.yard.bar(f.at(g0, D(g0) - 0.05), f.at(g1, D(g1) - 0.05), 0.08, G - 0.05, G + 0.09, LOOK.concrete); spots(Math.round(wide * 0.9), 0.85, mid - 0.5, (u, w) => plant(t, f, rng, rng.pick(['plume', 'plume', 'box', 'box', 'hosta', 'laurel']), u, w, rng.range(0.55, 0.85), room(0.1)));
  } else if (kind === 'picket' || kind === 'iron') {
    const iron = kind === 'iron'; const how = iron ? LOOK.black : rng.pick([LOOK.white, LOOK.white, LOOK.green]); high = iron ? rng.range(0.75, 0.95) : rng.range(0.65, 0.85); const pts = across(g0, g1, 0.1); for (let i = 1; i < pts.length; i++) palings(t, pts[i - 1], pts[i], high, how, iron); if (strip(...other)) palings(t, f.at(other[0], D(other[0]) - 0.1), f.at(other[1], D(other[1]) - 0.1), high, how, iron); taken(0.2);
    slab(t, f, g0, g1, mid - 1.05, line(0.16), G + 0.024, LOOK.soil); claims.take(f, g0, g1, mid - 1.05, mid); const main = rng.pick(['hydrangea', 'rose', 'aster', 'hydrangea']); spots(some(main, 1.25), mid - 0.75, mid - 0.45, (u, w) => plant(t, f, rng, rng.chance(0.75) ? main : rng.pick(['hosta', 'box']), u, w, rng.range(0.75, 1), room(0.15)));
  } else {
    bed(0.5, line(0.05)); const green = rng.chance(0.5); const box = room(green ? 0.44 : 0.05); if (green) hedge(t, across(g0, g1, 0.24), rng.range(0.4, 0.6), 0.32, wood, rng); plant(t, f, rng, rng.pick(['shrub', 'laurel', 'plume']), ...inside(rng, g0 + 0.8, g1 - 0.8, 1.1, mid - 1), 0.9, box); spots(Math.round(wide * 1.9), 0.75, mid - 0.45, (u, w) => plant(t, f, rng, rng.pick(['meadow', 'aster', 'hosta', 'rose', 'aster', 'meadow', 'iris']), u, w, rng.range(0.7, 1.1), box));
  }
  // Between neighbours: a low hedge, a little wall, a railing or nothing.
  const bar = (a, e, ...how) => { for (const pts of round(t, [a, e], 0.4)) t.yard.bar(pts[0], pts.at(-1), ...how); };
  for (const u of [0, W]) { const a = f.at(u, 0.75); const e = f.at(u, D(clamp(u, 0.05, W - 0.05)) - 0.35); if (!once(f.at(u, 1.6))) continue; const what = rng.next(); if (what < 0.45) hedge(t, [a, e], Math.min(high, 0.75), 0.3, wood, rng); else if (what < 0.62) bar(a, e, 0.12, G - 0.05, G + 0.36, LOOK.brickDark); else if (what < 0.75) palings(t, a, e, 0.7, LOOK.black, true); else bar(a, e, 0.06, G - 0.05, G + 0.06, LOOK.concrete); }
}

// Flats get shrubs along their front, but not where people go in and leave their bicycles (see blocks.js). Other buildings that stand back from the street have paving right up to
// their walls, round the corner too. In front of shops the ground has it already (ground.js).
function forecourt(t, b, f) {
  const { city, yard, claims } = t; const n = b.poly.length; const rng = seedOf(b, 6); const pairs = []; const out = (k) => { const g = wallFrame(b, k); return { g, d: (u) => toStreet(city, ...g.at(u, 0), g.nx, g.nz) }; }; const open = (k) => { const { g, d } = out(k); return city.surface(...g.at(g.W / 2, 0.9)) === S.GRASS && d(g.W / 2) < 5.6; };
  if (b.style === 'flat') {
    const { d } = out(b.front); const box = [0, f.W, 0, Math.min(...[0.1, 0.5, 0.9].map((k) => d(f.W * k)))]; const { m, middle: door } = flatBays(f.W); const bay = f.W / m;
    for (let i = 0; i < Math.round(f.W / 1.9); i++) { const u = (i + rng.range(0.3, 0.7)) * 1.9; if (u < (door - 2.4) * bay || u > (door + 2) * bay) plant(t, f, rng, rng.pick(['laurel', 'shrub', 'box', 'hydrangea']), u, rng.range(1, 1.6), rng.range(0.7, 1), box, { free: true, reach: 60 }); } return;
  }
  // Walk round the building the way the street sees it, from right to left, and join wall and building line.
  const sides = []; for (let i = 0; i < n; i++) if (open(i)) sides.push(i); if (!sides.length) return; const start = sides.find((k) => !sides.includes((k + n - 1) % n)) ?? sides[0];
  for (let k = start, c = 0; c < n && sides.includes(k); k = (k + 1) % n, c++) { const { g, d } = out(k); const m = Math.max(1, Math.ceil(g.W / 1.6)); for (let i = 0; i <= m; i++) { const u = g.W * (1 - i / m); const w = d(clamp(u, 0.01, g.W - 0.01)); pairs.push([g.at(u, 0), g.at(u, w + 0.03)]); } const next = (k + 1) % n; if (sides.includes(next)) { const h = wallFrame(b, next); const v = g.at(0, 0); for (let i = 1; i < 5; i++) { const x = lerp(g.nx, h.nx, i / 5); const z = lerp(g.nz, h.nz, i / 5); const l = Math.hypot(x, z) || 1; const w = toStreet(city, v[0], v[1], x / l, z / l); pairs.push([v, [v[0] + (x / l) * (w + 0.03), v[1] + (z / l) * (w + 0.03)]]); } } }
  const paved = b.shop && b.y <= 1; const how = rng.pick([LOOK.tile, LOOK.tile, LOOK.clinkerDark]); const uv = ([x, z]) => [(x - f.x) * f.tx + (z - f.z) * f.tz, (x - f.x) * f.nx + (z - f.z) * f.nz]; const up = ([x, z]) => [x, G + 0.016, z];
  for (let i = 1; i < pairs.length; i++) { const [a, c] = pairs[i - 1]; const [e, g] = pairs[i]; if (!paved) yard.face([up(e), up(a), up(c), up(g)], [uv(e), uv(a), uv(c), uv(g)], how, { shade: [0.55, 0.55, 1, 1], n: [0, 1, 0] }); for (let s = 0; s <= 1; s += 0.12) for (let q = 0; q <= 1; q += 0.12) claims.mark(lerp(lerp(a[0], c[0], s), lerp(e[0], g[0], s), q), lerp(lerp(a[1], c[1], s), lerp(e[1], g[1], s), q), 2); }
}

function backGarden(t, b, f) {
  const { claims, yard, once, sheds } = t; const rng = seedOf(b, 7); const { W } = f; let deep = 0; for (let w = 0.7; w <= 7.5; w += 0.5) { let ok = true; for (let u = 0.25; u < W && ok; u += 0.6) ok = claims.free(...f.at(u, w)); if (!ok) break; deep = w; } deep -= 0.3; if (deep < 2.4) return; claims.take(f, 0.1, W - 0.1, 0, deep, 1);
  const panel = rng.pick([LOOK.boards, LOOK.boards, LOOK.boardsGrey, LOOK.boardsDark]); const high = rng.range(1.55, 1.8); const post = ([x, z], y) => yard.bar([x - f.tx * 0.045, z - f.tz * 0.045], [x + f.tx * 0.045, z + f.tz * 0.045], 0.09, G - 0.05, G + y + 0.05, LOOK.boardsDark, { foot: 0.6 });
  // Boards with a post at every end. A piece shorter than a metre and a half is nothing to put up.
  const fence = (a, e) => { for (const pts of round(t, [a, e], 0.42)) { const [p, q] = [pts[0], pts.at(-1)]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 1.5) continue; const m = Math.max(1, Math.round(l / 1.8)); const at = (i) => [lerp(p[0], q[0], i / m), lerp(p[1], q[1], i / m)]; for (let i = 0; i <= m; i++) { post(at(i), high); if (i < m) yard.bar(at(i), at(i + 1), 0.035, G + 0.03, G + high - 0.04 * (i % 2), panel, { ends: false, foot: 0.5, along: i * 1.9 }); } } };
  const floor = rng.pick([LOOK.tile, LOOK.tileDark, LOOK.clinker, LOOK.clinkerDark]); const terrace = Math.min(deep, rng.range(1.8, 2.8)); slab(t, f, 0.05, W - 0.05, 0, () => terrace, G + 0.016, floor); claims.take(f, 0, W, 0, terrace + 0.3);
  // Sheds at the far end, as [from the left, from the wall].
  const huts = sheds.map(({ x, z }) => [(x - f.x) * f.tx + (z - f.z) * f.tz, (x - f.x) * f.nx + (z - f.z) * f.nz]).filter(([u, w]) => u > -2 && u < W + 2 && Math.abs(w - deep) < 2.6);
  for (const u of [0, W]) { if (!once(f.at(u, deep * 0.5))) continue; const end = Math.min(deep, ...huts.filter((q) => Math.abs(q[0] - u) < 2.1).map((q) => q[1] - 1.6)); if (rng.chance(0.68)) fence(f.at(u, 0.1), f.at(u, end)); else if (end > 1.8) hedge(t, [f.at(u, 0.3), f.at(u, end)], rng.range(1.1, 1.5), 0.42, rng.chance(0.5) ? 'privet' : 'copper', rng); }
  // Along the back, past the shed. In the corner away from it a path leads to a gate, which some leave open.
  const off = (u) => Math.min(9, ...huts.map((q) => Math.abs(q[0] - u))); const right = off(W - 0.6) === off(0.6) ? rng.chance(0.5) : off(W - 0.6) > off(0.6); const gate = right ? W - 1.05 : 0.1; const posts = [f.at(gate, deep), f.at(gate + 0.95, deep)]; const way = off(gate + 0.5) > 2.4 && round(t, posts, 0.4)[0] === posts;
  const wood = rng.chance(0.55); const kind = rng.chance(0.6) ? 'privet' : 'copper'; const tall = wood ? high : rng.range(1, 1.5); let from = wood ? 0 : 0.15;
  for (const [u0, u1] of [...(way ? [[gate, gate + 0.95]] : []), ...huts.map(([u]) => [u - 1.9, u + 1.9]), [W - (wood ? 0 : 0.15), W]].sort((p, q) => p[0] - q[0])) { if (u0 - from > 1.5) { if (wood) fence(f.at(from, deep), f.at(u0, deep)); else hedge(t, [f.at(from, deep), f.at(u0, deep)], tall, 0.45, kind, rng); } from = Math.max(from, u1); }
  if (way) { const a = rng.chance(0.3) ? rng.range(0.4, 1.3) : 0; const [h, s] = right ? [gate + 0.91, -1] : [gate + 0.04, 1]; for (const p of posts) post(p, tall); yard.bar(f.at(h, deep), f.at(h + s * 0.86 * Math.cos(a), deep - 0.86 * Math.sin(a)), 0.03, G + 0.07, G + tall - 0.08, panel, { foot: 0.5 }); slab(t, f, gate + 0.1, gate + 0.85, terrace, () => deep + 0.1, G + 0.02, floor); claims.take(f, gate + 0.1, gate + 0.85, terrace, deep); }
  if (deep > 3.6) { const [u0, u1] = right ? [0.3, 1.1] : [W - 1.1, W - 0.3]; const box = [right ? 0.25 : W * 0.38, right ? W * 0.62 : W - 0.25, terrace, deep - 0.25]; slab(t, f, u0, u1, terrace, () => deep - 0.3, G + 0.022, LOOK.soil); claims.take(f, u0, u1, terrace, deep - 0.3); for (let w = terrace + 0.5; w < deep - 0.6; w += rng.range(0.7, 1.2)) plant(t, f, rng, rng.pick(['shrub', 'laurel', 'hydrangea', 'rose', 'aster', 'plume', 'hosta']), (u0 + u1) / 2, w, rng.range(0.6, 1), box, { reach: 40, huts }); }
  if (rng.chance(0.5)) { const at = plant(t, f, rng, 'hydrangea', rng.range(0.6, W - 0.6), 0.7, 0.5, [0.25, W - 0.25, 0, terrace], { up: 0.32, reach: 34 }); if (at) yard.pot(...at, G + 0.016, 0.22, 0.38, rng.pick([LOOK.clay, LOOK.zinc, LOOK.glaze])); }
}

// The square of earth round a tree in the pavement: an iron grille, a few plants, or just earth.
function treePit({ city, yard, thicket }, tree) {
  const kind = city.surface(tree.x, tree.z); if ((kind !== S.WALK && kind !== S.PLAZA) || (kind === S.WALK && rural(city, tree.x, tree.z))) return; const r = (tree.seed * 7919) % 1; const near = city.nearestEdge(tree.x, tree.z); const p = near.e.path.at(near.s); const f = { at: (u, w) => [tree.x + p.dx * u - p.dz * w, tree.z + p.dz * u + p.dx * w] }; const rng = makeRng(Math.floor(tree.seed * 1e6) + 3);
  // Towards the road it stops short of the kerb stones.
  const kerb = (w) => city.kerb.at(...f.at(0, w)); const road = kerb(0.5) < kerb(-0.5) ? 1 : -1; const [w0, w1] = [-1, 1].map((s) => s * (s === road ? clamp(kerb(0) - 0.21, 0.4, 0.66) : 0.66));
  // Where the square reaches over a cycle path or a road, only what lies flat will do.
  const tight = [[-1, w0], [1, w0], [1, w1], [-1, w1]].some(([u, w]) => { const s = city.surface(...f.at(u * 0.66, w)); return s !== S.WALK && s !== S.PLAZA; });
  if (tight || r < 0.42) { const c = (u, w) => { const [x, z] = f.at(u, w); return [x, G + 0.014, z]; }; for (const [a, b, v] of [[w0, 0, 0], [0, w1, 0.66]]) yard.face([c(-0.66, b), c(0.66, b), c(0.66, a), c(-0.66, a)], [[0, v + 0.66], [1.32, v + 0.66], [1.32, v], [0, v]], LOOK.grille, { n: [0, 1, 0], shade: [0.9, 0.9, 0.9, 0.9] }); } else if (r < 0.8) {
    const what = rng.pick(['hosta', 'aster', 'meadow', 'box', 'iris']); for (let k = 0; k < 6; k++) { const a = k * 1.05 + rng.range(0, 0.4); const d = rng.range(0.4, 0.55); const [x, z] = f.at(Math.cos(a) * d, clamp(Math.sin(a) * d, w0 + 0.12, w1 - 0.12)); const own = rng.chance(0.7) ? what : 'meadow'; const on = city.surface(x, z); if (on === S.WALK || on === S.PLAZA) thicket.add(own, x, G, z, { size: rng.range(0.4, 0.62), seed: rng.next(), bloom: bloom(own, rng), reach: 42 }); }
    const c = [[-0.64, w0 + 0.02], [0.64, w0 + 0.02], [0.64, w1 - 0.02], [-0.64, w1 - 0.02]]; c.forEach((a, i) => yard.bar(f.at(...a), f.at(...c[(i + 1) % 4]), 0.07, G - 0.04, G + 0.07, LOOK.stone, { foot: 0.8 }));
  }
}
