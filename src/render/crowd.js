// Everybody but Sjaan: passers-by, officers, guards, drivers and the characters of the story, as instances of one wardrobe.
// Up to half-way, a person is drawn in kits, so that clothes nobody wears cost nothing; far away, in mirrors and in shadows it is one simple figure.
import * as THREE from 'three';
import { Actor } from './actor.js';
import { BONES } from './bones.js';
import { crowdMaps, MAPS } from './fabric.js';
import { GUN, OPEN, PHONE } from './gear.js';
import { HAIR_CAP as H, HAIR_TAIL as T } from './head.js';
import { dress, headwear } from './outfit.js';
import { reliefTexture } from './relief.js';
import { FACE } from './sheets.js';
import { depthMaterial, FIRST, HAIR, METAL, peopleMaterial, PLAIN, ROW, SKIN, WIDTH } from './skin.js';
import { BAG, G, HAT, LEGWEAR, NECK, SHOES, TOP, wardrobe } from './wardrobe.js';

const LEVELS = [5.5, 12, 30]; const SHADED = 35; const MIRRORED = 55; // metres: how far each finer figure goes, the dark round somebody's feet, and shadows and reflections
// Cloth: roughness, fuzz at the edges, how water changes it, and its map.
const CLOTH = {
  jacket: [0.72, 0.3, 0.6, 'jacket'], parka: [0.72, 0.25, 0.55, 'parka'], raincoat: [0.38, 0, -0.8, 'parka'], coat: [0.95, 1, 0.5, 'coat'], hoodie: [0.92, 0.7, 0.75, 'hoodie'], suit: [0.8, 0.4, 0.5, 'suit'], puffer: [0.44, 0.1, -0.5, 'puffer'], uniform: [0.66, 0.2, 0.4, 'uniform'],
  sleeve: [0.72, 0.3, 0.6, 'sleeve'], rubberSleeve: [0.4, 0.05, -0.8, 'sleeve'], woolSleeve: [0.94, 0.85, 0.6, 'sleeve'], denim: [0.88, 0.3, 0.7, 'denim'], trousers: [0.82, 0.4, 0.6, 'trousers'], knit: [0.96, 1, 0.5, 'knit'], pack: [0.66, 0.15, 0.3, 'pack'], tote: [0.86, 0.4, 0.5, 'tote'], vest: [0.55, 0.1, -0.3, 'vest'],
  rubber: [0.4, 0.05, -0.8], wool: [0.94, 0.85, 0.6], leather: [0.42, 0.05, -0.4, 'shoe'], nylon: [0.4, 0.1, -0.2], wood: [0.45, 0, 0], shell: [0.24, 0, -0.2], skirt: [0.86, 0.5, 0.6],
};
const L = { plain: PLAIN, skin: SKIN, hair: HAIR, metal: METAL }; Object.keys(CLOTH).forEach((k, i) => { L[k] = FIRST + i; });
const STUFF = [[0.8, 0.3, 0.6, -1], [0.5, 0, 0, -1], [0.45, 0.3, 0.5, -1], [0.42, 0, 0, -1], [0.3, 0, 0, -1], ...Object.values(CLOTH).map(([a, b, c, map]) => [a, b, c, map ? MAPS.indexOf(map) : -1])];
const of = (group, ...options) => options.map((o) => [group, o]);
const KITS = [
  [[0, 0], ...of(G.legs, LEGWEAR.trousers)], ...Object.values(SHOES).map((o) => of(G.shoes, o)), [...of(G.legs, LEGWEAR.skirt, LEGWEAR.wide), ...of(G.skirt, 1, 2)], ...Object.values(TOP).map((t) => [[G.top, t], [G.sleeves, t === TOP.puffer ? 2 : 1]]),
  of(G.hair, H.crop, H.swept, H.curls, H.ring), [...of(G.hair, H.combed, H.parted, H.fringe), ...of(G.tail, T.bob, T.long, T.pony, T.bun)], [...of(G.hat, HAT.beanie, HAT.cap, HAT.helmet, HAT.hoodUp, HAT.hoodDown), ...of(G.tail, T.hatBob, T.hatLong), [G.eyes, 1], [G.badge, 1]],
  [...of(G.neck, NECK.collar, NECK.scarf, NECK.shirt, 9), ...of(G.bag, BAG.pack, BAG.tote, BAG.padded, 9)], of(G.held, OPEN, PHONE, GUN), [FACE],
];
const FAR_FACE = [[0, 10]]; const FAR = [[0, 9], [G.hair, 8], [G.tail, 8], ...of(G.hat, HAT.hoodUp, 10), ...of(G.far, 1, 2, 3), [G.vest, 1], [G.sleeves, 8], [G.legs, 8], [G.skirt, 8], ...of(G.bag, BAG.pack, 9), ...of(G.held, OPEN, GUN)];
const wears = (kit, pick) => { for (const [g, o] of kit) if (!g || pick[g] === o || (o > 7 && pick[g] > o - 7.5)) return true; return false; };
const C = new THREE.Color();
export function paint(data, row, slot, hex) { C.setHex(hex); const o = row * WIDTH * 4 + ROW.paint + slot * 4; data[o] = C.r; data[o + 1] = C.g; data[o + 2] = C.b; }

export class Crowd {
  // rows: where everybody's numbers go; rows from `first` on are free.
  constructor(scene, q, rows, shade, first, room) {
    this.rows = rows; this.shade = shade; this.levels = LEVELS.map((m) => m * Math.sqrt(q.detail)); this.cam = null; this.free = []; for (let i = rows.data.length / WIDTH / 4 - 1; i >= first; i--) this.free.push(i); this.bodies = new Map(); this.frame = 0;
    const { sheets, faces } = wardrobe(L); const map = new THREE.DataTexture(faces.data, faces.n, faces.rows, THREE.RGBAFormat, THREE.FloatType); map.needsUpdate = true;
    const material = peopleMaterial(rows, { cloth: reliefTexture(crowdMaps()), stuff: STUFF, size: STUFF.map(() => [1, 1]), glow: [L.vest] }); this.face = peopleMaterial(rows, { faces: { map, from: faces.from, n: faces.n } });
    const kits = LEVELS.flatMap((_, level) => KITS.map((parts) => ({ level, parts }))); const geo = sheets.build([...kits, { level: LEVELS.length, parts: FAR }, { level: LEVELS.length, parts: FAR_FACE }]); const face = geo.pop(); const far = geo[kits.length];
    const mesh = (g, parts) => { const m = new THREE.Mesh(g, parts[0] === FACE || parts === FAR_FACE ? this.face : material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = -0.2; scene.add(m); return m; }; // drawn before houses and streets, so that what people cover costs nothing
    this.lists = geo.map((g, i) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(room), 1); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aRow', a); if (g !== far) mesh(g, kits[i].parts).layers.set(1); return { g, a, n: 0, changed: false }; });
    // The simple figures: only the far ones for the camera, everybody in mirrors and in shadows.
    this.far = this.lists[kits.length]; this.some = 0; face.setAttribute('aRow', this.far.a); const depth = depthMaterial(rows);
    for (const [g, parts] of [[far, FAR], [face, FAR_FACE]]) { const m = mesh(g, parts); m.castShadow = true; m.customDepthMaterial = depth; m.onBeforeRender = (r, s, cam) => { const main = cam.layers.isEnabled(1); if (main) this.cam = cam; g.instanceCount = main ? this.some : this.far.n; }; m.onBeforeShadow = () => { g.instanceCount = this.far.n; }; }
  }
  body(who, look, role, name) {
    let b = this.bodies.get(who); if (b && b.look !== look) { this.drop(who, b); b = null; }
    if (!b) {
      const row = this.free.pop(); if (row === undefined) return null; const o = dress(look, role, name, L); const d = this.rows.data; const at = row * WIDTH * 4; o.paint.forEach((hex, slot) => paint(d, row, slot, hex)); d.set(o.wear, at + ROW.wear); d.set(o.face, at + ROW.shape); d.set(o.lines, at + ROW.lines);
      b = { row, look, o, actor: new Actor(o.style, { build: o.build, skirt: o.cloth, room: o.room }), seen: 0, posed: false, x: 0, y: 0, z: 0, pace: 0.21 + o.style.seed * 0.12 }; this.bodies.set(who, b);
    }
    b.seen = this.frame; return b;
  }
  drop(who, b) { this.free.push(b.row); this.bodies.delete(who); }
  begin() {
    this.frame++; for (const l of this.lists) l.n = 0; this.back = []; const c = this.cam; if (!c) return;
    // The way the camera looks is known from the last time it drew somebody.
    c.updateMatrixWorld(); const e = c.projectionMatrix.elements; this.slopes = [e[0], Math.hypot(e[0], 1), e[5], Math.hypot(e[5], 1)];
  }
  // Whether anything within r metres of a point can be in the picture.
  seen(x, y, z, r) {
    if (!this.cam) return true; const m = this.cam.matrixWorldInverse.elements; const [a, b, c, d] = this.slopes; const w = m[2] * x + m[6] * y + m[10] * z + m[14];
    return Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) * a + w < r * b && Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) * c + w < r * d;
  }
  add(l, row) { if (l.a.array[l.n] !== row) { l.a.array[l.n] = row; l.changed = true; } l.n++; }
  // p: a person, or what stands in for one behind a wheel. c: see Actor.update, with `held`, the number of what is in the hand.
  show(who, p, role, name, far, c) {
    const b = this.body(who, p.look, role, name); if (!b) return null; const inView = this.seen(p.x, p.y + 1, p.z, 1.6); const close = far < MIRRORED && (inView || this.seen(p.x, p.y + 1, p.z, 5)); if (!inView && !close) return b; const d = this.rows.data; const at = b.row * WIDTH * 4; const o = b.o; let level = 0; while (level < LEVELS.length && far > this.levels[level]) level++; const simple = level === LEVELS.length;
    // Somebody far away moves along every frame, but only takes a new pose every second or third.
    const rest = c.vehicle || !simple ? 1 : far < this.levels[level - 1] * 1.5 ? 2 : 3; const x = p.x; const y = p.y; const z = p.z;
    if (rest === 1 || !b.posed || (this.frame + b.row) % rest === 0) { b.actor.update(p, c); b.actor.write(d, b.row); } else { const dx = x - b.x; const dy = y - b.y; const dz = z - b.z; for (let i = at; i < at + BONES * 12; i += 12) { d[i + 3] += dx; d[i + 7] += dy; d[i + 11] += dz; } for (let i = at + ROW.joints; i < at + ROW.joints + 24; i += 4) { d[i] += dx; d[i + 1] += dy; d[i + 2] += dz; } }
    b.x = x; b.y = y; b.z = z; b.posed = true; const inside = c.vehicle && !c.vehicle.spec.bike; const up = headwear(o, p.look, c.rain > 0.15 && !c.umbrella && !inside); o.pick[G.held] = c.umbrella ? OPEN : c.held || (o.phone && b.actor.kind === 'foot' && b.actor.speed < 2.2 && !c.talk && !p.act ? PHONE : 0); d.set(o.pick, at + ROW.pick); if (inside) d[at + ROW.pick + G.bag] = 0;
    const s = at + ROW.state; for (let i = 0; i < 19; i++) d[s + i] = o.state[i]; d[s + 19] = b.actor.ground; if (inView && far < SHADED && !c.vehicle && !p.swim) this.shade.add(b.row); const blink = (c.time * b.pace + o.style.seed * 7) % 1; d[s] = inside || c.umbrella ? 0 : 1; d[s + 1] = up ? 1 : 0;
    d[s + 2] = p.down > 1.2 ? 1 : Math.max(0, 1 - Math.abs(blink * 34 - 1)); d[s + 4] = b.actor.eyes; d[s + 6] = c.open !== null ? c.open : p.act > 0 || p.airborne ? 0.7 : 0;
    if (inView && !simple) for (let k = 0; k < KITS.length; k++) if (wears(KITS[k], o.pick)) this.add(this.lists[k + level * KITS.length], b.row); if (inView && simple) this.add(this.far, b.row); else if (close) this.back.push(b.row); return b;
  }
  end() {
    this.some = this.far.n; for (const row of this.back) this.add(this.far, row); for (const [who, b] of this.bodies) if (b.seen !== this.frame) this.drop(who, b);
    for (const l of this.lists) { l.g.instanceCount = l.n; if (l.changed) { l.a.needsUpdate = true; l.changed = false; } }
  }
}
