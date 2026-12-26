// Everybody you see: on foot, on bicycles and behind the wheel.
import * as THREE from 'three';
import { wrapAngle } from '../core/util.js';
import { ITEMS } from '../sim/game.js';
import { Actor } from './actor.js';
import { Crowd, paint } from './crowd.js';
import { hands } from './cut.js';
import { gear, GUN, OPEN, PIPE, ROLLED } from './gear.js';
import { combedHair, ear, head, headField, skull } from './head.js';
import { BRAIDED, coatMaps, raincoat } from './raincoat.js';
import { reliefTexture } from './relief.js';
import { BIKES, SEATS } from './seats.js';
import { Shade } from './shade.js';
import { FACE, Sheets } from './sheets.js';
import { depthMaterial, FIRST, HAIR, METAL, peopleMaterial, PLAIN, ROW, Rows, RUBBER, SKIN } from './skin.js';
import { Braid } from './swing.js';

const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const ROOM = 160; const INSIDE = 45; // people at once, and how far away somebody in a car is still seen
const G = { hat: 7, held: 12 }; const HOOD_UP = 1; const HOOD_DOWN = 2;
const HELD = { brolly: ROLLED, pijl: PIPE }; // items that show in the hand
// What is in the hand and what is worn, besides the colours of the look: strip and studs, boots, soles, clasps, black, pipe, rocket, lining.
const COLOURS = [[3, 0xc4cacf], [5, 0x23402f], [6, 0x6e5a3d], [7, 0x9aa0a4], [9, 0x1c1f22], [10, 0x9aa1a5], [11, 0xc8372d], [12, 0x7d6c3c]];

export class PeopleView {
  constructor(scene, q) { this.q = q; this.rows = new Rows(ROOM); this.shade = new Shade(scene, this.rows, ROOM); this.crowd = new Crowd(scene, q, this.rows, this.shade, 1, ROOM); this.sjaan(scene, this.crowd.face); this.stand = { gait: 0, phase: 0, act: 0, down: 0 }; }
  // The player has a finer figure and a raincoat of her own.
  sjaan(scene, face) {
    const L = { plain: PLAIN, coat: FIRST, sleeve: FIRST + 1, hair: HAIR, boots: RUBBER, trousers: FIRST + 2, nylon: FIRST + 3, wood: FIRST + 4, metal: METAL, shell: FIRST + 5 }; const part = (slot, layer) => ({ group: 0, option: 0, slot, layer });
    const s = new Sheets(); raincoat(s, L, G); const f = headField({ man: 0.2, old: 0.8, wide: 1.03, jaw: 1.05, nose: 1.12, cheeks: 1.1, full: 0.6 }); head(s, f, { ...part(0, SKIN), option: FACE[1] }); ear(s, part(0, SKIN)); combedHair(s, skull(f), part(1, HAIR), { thick: 0.008, full: 0.012 }); hands(s, part(0, SKIN), { fine: 2 }); gear(s, L, G);
    const geo = s.build([{ level: 0 }, { level: 3 }, { level: 0, parts: [FACE] }, { level: 3, parts: [FACE] }]); const cloth = reliefTexture(coatMaps());
    const stuff = [[0.78, 0.25, 0.6, -1], [0.5, 0, 0, -1], [0.45, 0.3, 0.5, -1], [0.42, 0, 0, -1], [0.3, 0, 0, -1], [0.5, 0.05, 0, 0], [0.5, 0.05, 0, 1], [0.86, 0.5, 0.7, -1], [0.4, 0.1, 0.1, -1], [0.45, 0, 0.1, -1], [0.45, 0, 0, -1]];
    const size = stuff.map(() => [1, 1]); size[RUBBER] = [0.35, 0.6]; size[FIRST] = [1.3, 1.06]; size[FIRST + 1] = [0.84, 0.594];
    const material = peopleMaterial(this.rows, { cloth, stuff, size, fine: true, glow: [FIRST, FIRST + 1] }); const row = new THREE.InstancedBufferAttribute(new Float32Array([0]), 1); const depth = depthMaterial(this.rows); this.shown = 0;
    // The fine one is for the camera, the coarse one for mirrors and shadows.
    geo.forEach((g, i) => {
      g.setAttribute('aRow', row); const m = new THREE.Mesh(g, i < 2 ? material : face); const coarse = i % 2; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = -0.25; scene.add(m);
      if (coarse) { m.castShadow = true; m.customDepthMaterial = depth; m.onBeforeShadow = () => { g.instanceCount = this.shown; }; } else m.layers.set(1); m.onBeforeRender = (r, s, cam) => { g.instanceCount = coarse && cam.layers.isEnabled(1) ? 0 : this.shown; };
    });
    for (const [slot, hex] of COLOURS) paint(this.rows.data, 0, slot, hex); this.rows.data.set([1, 0.001, 1, 1], ROW.lines);
    this.me = new Actor({ seed: 0.31, calm: 1, stoop: 0.03, wide: 0.2, feet: 1.15, uneven: 0.6, sway: 1, arms: 0.9, curious: 0.7, habit: 0, lively: 0.6, tall: 0.975, head: 1 }, { skirt: true, room: 0.227 }); this.me.braid = new Braid(BRAIDED.up);
  }
  // Somebody behind a wheel or on a saddle, as a person at that place.
  seated(v) { const s = this.stand; s.look = v.driver.look; s.x = v.x; s.y = v.y; s.z = v.z; s.yaw = v.yaw; return s; }
  // mouth: how far somebody's is open, or null for whoever says nothing.
  update(game, time, rain, eye, cars, mouth = () => null) {
    const babble = Math.max(0, 0.45 + 0.4 * Math.sin(time * 13) + 0.25 * Math.sin(time * 23.7)); const open = (p, talk) => mouth(p) ?? (talk ? babble : null); // without sound the lips just move
    const me = game.player; const { crowd } = this; const story = game.story.line?.who; const far = (o, up) => Math.hypot(o.x - eye.x, o.y + up - eye.y, o.z - eye.z); this.shade.begin(); crowd.begin();
    for (const p of game.peds) {
      const umbrella = p.look.brolly && rain > 0.25 && p.down <= 0 && p.state !== 'flee' && !p.swim && p.role === 'ped' && !p.name ? p.look.brolly : null; const talk = !!p.name && story === p.name;
      crowd.show(p, p, p.role, p.name, far(p, 1), { time, rain, umbrella, item: null, talk, open: open(p, talk), glance: glance(p, me, p.name ? 14 : p.role === 'ped' ? 4 : 9), held: p.act > 0 && p.actKind === 'shoot' ? GUN : 0 });
    }
    for (const v of game.vehicles) {
      if (!v.driver || v.driver === me || !v.alive || !(v.spec.bike ? BIKES : SEATS)[v.type]) continue; const d = far(v, 1); if (!v.spec.bike && d > INSIDE * this.q.detail) continue; const frame = cars.frame(v); if (!frame) continue;
      crowd.show(v.driver, this.seated(v), v.spec.police ? 'officer' : 'ped', null, d, { time, rain, umbrella: null, item: null, open: null, vehicle: v, frame });
    }
    crowd.end(); this.player(game, time, rain, cars, story, open); this.shade.end(); this.rows.sent();
  }
  player(game, time, rain, cars, story, open) {
    const p = game.player; const a = this.me; const v = p.vehicle; const L = p.look; const d = this.rows.data; const frame = v ? cars.frame(v) : null; const inside = v && !v.spec.bike; const shown = p.state !== 'crane' && (!v || (frame && v.alive && (inside ? SEATS : BIKES)[v.type])); this.shown = shown ? 1 : 0; if (!shown) return;
    const umbrella = p.brolly && !inside ? L.brolly : null; const thing = ITEMS[p.item].id; const item = !v && HELD[thing] ? thing : null; const talk = story === 'Sjaan' && !!game.cutscene; const up = L.hat === 'hood' && rain && !umbrella && !inside; const other = game.cutscene ? game.peds.find((q) => q.name && (q.name === story || talk)) : null;
    a.braid.rest = up ? BRAIDED.up : BRAIDED.down; a.update(p, { time, umbrella, item, talk, vehicle: v, frame, glance: other ? glance(p, other, 14) : 0 }); a.write(d, 0);
    d[ROW.pick + G.hat] = up ? HOOD_UP : HOOD_DOWN; d[ROW.pick + G.held] = umbrella ? OPEN : HELD[item] ?? 0;
    paint(d, 0, 0, mix(L.skin, 0xb06a55, 0.32)); paint(d, 0, 1, mix(L.hair, 0x84725f, 0.4)); paint(d, 0, 2, L.coat); paint(d, 0, 4, L.pants); paint(d, 0, 8, L.brolly);
    // How much rain falls on her, the shade of the hood, blinking; gaze, mouth and smile; eyes, brows and skin.
    const blink = Math.max(0, 1 - Math.abs(((time * 0.27) % 1) * 40 - 1)); d.set([umbrella || inside ? 0 : 1, up ? 1 : 0, p.down > 1.2 ? 1 : blink, 0, a.eyes, 0, open(p, talk) ?? (p.act > 0 || p.airborne ? 0.5 : 0), 0.25, 0.16, 0.27, 0.36, 0, 0.0005, 1.05, 0, 0.62, 0.55, 0, 0.9, a.ground], ROW.state); if (!v && !p.swim) this.shade.add(0);
  }
}
// How far to the left of somebody's nose another person is, if they are close and not behind.
function glance(p, q, reach) { const x = q.x - p.x; const z = q.z - p.z; if (x * x + z * z > reach * reach) return 0; const a = wrapAngle(Math.atan2(x, z) - p.yaw); return Math.abs(a) < 1.9 ? Math.max(-1.05, Math.min(1.05, a)) : 0; }
