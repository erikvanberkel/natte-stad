// Everybody you see: on foot, on bicycles and behind the wheel.
import * as THREE from 'three';
import { wrapAngle } from '../core/util.js';
import { ITEMS } from '../sim/game.js';
import { applauds } from '../sim/show.js';
import { Actor } from './actor.js';
import { Crowd, cut, HALF, paint } from './crowd.js';
import { gear, GUN, MIC, OPEN, PIPE, ROLLED } from './gear.js';
import { hands } from './hand.js';
import { combedHair, ear, HAIR_CAP, head, headField, skull, strays } from './head.js';
import { flesh } from './outfit.js';
import { BRAIDED, coatMaps, raincoat } from './raincoat.js';
import { reliefTexture } from './relief.js';
import { BIKES, SEATS } from './seats.js';
import { Shade, slope } from './shade.js';
import { FACE, Sheets } from './sheets.js';
import { depthMaterial, FIRST, HAIR, METAL, peopleMaterial, PLAIN, ROW, Rows, RUBBER, SKIN } from './skin.js';
import { Braid } from './swing.js';
import { G, HAT } from './wardrobe.js';

const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
const ROOM = 160; const INSIDE = 45; // people at once, and how far away somebody in a car is still seen
const HELD = { brolly: ROLLED, pijl: PIPE, mic: MIC }; // items that show in the hand
// What is in the hand and what is worn, besides the colours of the look: strip and studs, boots, soles, clasps, black, pipe, rocket, lining.
const COLOURS = [[3, 0xc4cacf], [5, 0x23402f], [6, 0x6e5a3d], [7, 0x9aa0a4], [9, 0x1c1f22], [10, 0x9aa1a5], [11, 0xc8372d], [12, 0x7d6c3c]];

export class PeopleView {
  constructor(scene, q) { this.q = q; this.rows = new Rows(ROOM); this.shade = new Shade(scene, this.rows, ROOM); this.crowd = new Crowd(scene, q, this.rows, this.shade, 1, ROOM); this.sjaan(scene, this.crowd.face); this.stand = { gait: 0, phase: 0, act: 0, down: 0 }; this.ask = { item: null }; }
  // The player has a finer figure and a raincoat of her own.
  sjaan(scene, face) {
    const L = { plain: PLAIN, coat: FIRST, sleeve: FIRST + 1, hair: HAIR, boots: RUBBER, trousers: FIRST + 2, nylon: FIRST + 3, wood: FIRST + 4, metal: METAL, shell: FIRST + 5 }; const part = (slot, layer) => ({ group: 0, option: 0, slot, layer });
    const s = new Sheets(); raincoat(s, L, G); const f = headField({ old: 0.85, full: 1.3, wide: 1.03, jaw: 0.98, chin: 0.92, cheeks: 1.16, nose: 0.94, broad: 1.06 }); head(s, f, { ...part(0, SKIN), option: FACE[1] }); ear(s, part(0, SKIN)); const skin = skull(f); combedHair(s, skin, part(1, HAIR), { thick: 0.008, full: 0.01, loose: 40 }); strays(s, skin, part(1, HAIR), 22); hands(s, part(0, SKIN), 12, 18); gear(s, L, G);
    const geo = s.build([{ level: 0 }, { level: 3 }, { level: 0, parts: [FACE] }, { level: 3, parts: [FACE] }]); const cloth = reliefTexture(coatMaps());
    const stuff = [[0.78, 0.25, 0.6, -1], [0.5, 0, 0, -1], [0.45, 0.3, 0.5, -1], [0.42, 0, 0, -1], [0.3, 0, 0, -1], [0.5, 0.05, 0, 0], [0.5, 0.05, 0, 1], [0.86, 0.5, 0.7, -1], [0.4, 0.1, 0.1, -1], [0.45, 0, 0.1, -1], [0.45, 0, 0, -1]];
    const size = stuff.map(() => [1, 1]); size[RUBBER] = [0.35, 0.6]; size[FIRST] = [1.3, 1.06]; size[FIRST + 1] = [0.84, 0.594];
    const material = peopleMaterial(this.rows, { cloth, stuff, size, fine: true, glow: [FIRST, FIRST + 1] }); const row = new THREE.InstancedBufferAttribute(new Float32Array([0]), 1); const depth = depthMaterial(this.rows); this.shown = 0;
    // The fine one is for the camera, the coarse one for mirrors and shadows.
    geo.forEach((g, i) => {
      g.setAttribute('aRow', row); const m = new THREE.Mesh(g, i < 2 ? material : face); const coarse = i % 2; m.frustumCulled = false; m.matrixAutoUpdate = false; m.receiveShadow = true; m.renderOrder = -0.25; scene.add(m);
      if (coarse) { m.castShadow = true; m.customDepthMaterial = depth; m.onBeforeShadow = () => { g.instanceCount = this.shown; }; } else m.layers.set(1); m.onBeforeRender = (r, s, cam) => { g.instanceCount = coarse && cam.layers.isEnabled(1) ? 0 : this.shown; };
    });
    for (const [slot, hex] of COLOURS) paint(this.rows.data, 0, slot, hex); this.rows.data.set([1.1, 0.0008, 1.05, 1], ROW.lines); this.rows.data[ROW.pick + G.hair] = HAIR_CAP.combed;
    this.me = new Actor({ seed: 0.31, calm: 1, stoop: 0.03, wide: 0.2, feet: 1.15, uneven: 0.6, sway: 1, arms: 0.9, curious: 0.7, habit: 0, lively: 0.6, tall: 0.975, head: 1, waist: 1 }, { skirt: true, room: 0.227 }); this.me.braid = new Braid(() => (this.me.hood > HALF ? BRAIDED.up : BRAIDED.down));
  }
  // Somebody behind a wheel or on a saddle, as a person at that place.
  seated(v, look = v.driver.look) { const s = this.stand; s.look = look; s.x = v.x; s.y = v.y; s.z = v.z; s.yaw = v.yaw; return s; }
  // mouth: how far somebody's is open, or null for whoever says nothing.
  update(game, time, rain, eye, cars, mouth = () => null) {
    const babble = Math.max(0, 0.45 + 0.4 * Math.sin(time * 13) + 0.25 * Math.sin(time * 23.7)); const open = (p, talk) => mouth(p) ?? (talk ? babble : null); // without sound the lips just move
    const me = game.player; const { crowd, ask } = this; const story = game.story.line?.who; const far = (o) => Math.hypot(o.x - eye.x, o.y + 1 - eye.y, o.z - eye.z); this.shade.begin(); crowd.begin();
    ask.city = game.city; ask.time = time; ask.rain = rain; ask.vehicle = ask.frame = null;
    for (const p of game.peds) {
      ask.umbrella = p.down <= 0 && p.state !== 'flee' && !p.swim && p.role === 'ped' && !p.name ? p.look.brolly : null; ask.talk = !!p.name && story === p.name; ask.open = open(p, ask.talk);
      ask.glance = glance(p, me, p.name ? 14 : p.role === 'ped' ? 4 : 9); ask.held = p.act > 0 && p.actKind === 'shoot' ? GUN : 0; ask.clap = p.state === 'listen' && p.there && applauds(game.show); crowd.show(p, p, p.role, p.name, far(p), ask);
    }
    ask.talk = ask.clap = false; ask.open = null; ask.glance = ask.held = 0;
    for (const v of game.vehicles) {
      if (!v.driver || v.driver === me || !v.alive || !(v.spec.bike ? BIKES : SEATS)[v.type]) continue; const d = far(v); const frame = cars.frame(v); if (!frame) continue;
      ask.umbrella = null; ask.vehicle = v; ask.frame = frame; crowd.show(v.driver, this.seated(v), v.spec.police ? 'officer' : 'ped', null, d, ask);
    }
    // Whoever rides along sits beside Sjaan.
    const car = me.vehicle; const guest = game.passenger && car?.alive && !car.spec.bike ? game.beside : null; const seat = guest && cars.frame(car);
    if (seat) { ask.umbrella = null; ask.vehicle = car; ask.frame = seat; ask.beside = true; ask.talk = story === guest.name; ask.open = open(guest, ask.talk); crowd.show(guest, this.seated(car, guest.look), 'ped', guest.name, far(car), ask); ask.beside = false; }
    if (game.who === 'B') this.barend(game, cars, story, open);
    crowd.end(); this.player(game, time, rain, cars, story, open); this.shade.end(); this.rows.sent(crowd.used);
  }
  // What the player holds, who they look at and what they sit in, for either of the two.
  doing(game, cars, story, name) {
    const p = game.player; const v = p.vehicle; const frame = v ? cars.frame(v) : null; const inside = !!v && !v.spec.bike; const shown = p.state !== 'crane' && p.state !== 'lift' && (!v || (frame && !v.wreck && (inside ? SEATS : BIKES)[v.type]));
    const thing = ITEMS[p.item].id; const item = !v && HELD[thing] ? thing : null; const talk = story === name && (!!game.cutscene || item === 'mic'); const other = game.cutscene ? game.peds.find((q) => q.name && (q.name === story || talk)) : null;
    return { frame, inside, shown, item, talk, umbrella: p.brolly && !inside && p.down <= 0 ? p.look.brolly : null, glance: other ? glance(p, other, 14) : 0 };
  }
  // Barend wears what everybody can buy, so he is one of the crowd, but always drawn as finely as it gets.
  barend(game, cars, story, open) {
    const p = game.player; const o = this.doing(game, cars, story, 'Barend'); if (!o.shown) return; const { ask } = this;
    Object.assign(ask, { own: true, umbrella: o.umbrella, vehicle: p.vehicle, frame: o.frame, item: o.item, talk: o.talk, open: open(p, o.talk), glance: o.glance, held: HELD[o.item] ?? 0 }); this.crowd.show(p, p, 'ped', 'Barend', 0, ask); Object.assign(ask, { own: false, item: null, held: 0 });
  }
  player(game, time, rain, cars, story, open) {
    const p = game.player; const a = this.me; const v = p.vehicle; const L = p.look; const d = this.rows.data; const { frame, inside, shown, item, talk, umbrella, glance: look } = this.doing(game, cars, story, 'Sjaan'); this.shown = shown && game.who === 'S' ? 1 : 0; if (!this.shown) return;
    const hood = L.hat === 'hood' && rain > 0 && !umbrella && !inside;
    a.update(p, { city: game.city, time, umbrella, hood, item, talk, vehicle: v, frame, glance: look, rate: 240 }); a.write(d, 0); const up = a.hood > HALF;
    d[ROW.pick] = cut(a, inside ? v : null); d[ROW.pick + G.hat] = up ? HAT.hoodUp : HAT.hoodDown; d[ROW.pick + G.held] = a.brolly ? OPEN : HELD[item] ?? 0;
    if (this.look !== L) { this.look = L; for (const [slot, hex] of [[0, flesh(L.skin)], [1, mix(L.hair, 0x85715c, 0.6)], [2, L.coat], [4, L.pants], [8, L.brolly]]) paint(d, 0, slot, hex); }
    // How much rain falls on her, the shade of the hood, blinking; gaze, mouth and smile; eyes, brows and skin.
    const blink = Math.max(0, 1 - Math.abs(((time * 0.27) % 1) * 40 - 1)); d.set([inside ? 0 : 1 - a.open, a.hood, p.down > 1.2 ? 1 : blink, a.open, a.eyes, 0, open(p, talk) ?? (p.act > 0 || p.airborne ? 0.5 : 0), 0.4, 0.15, 0.21, 0.25, 0, 0.0014, 0.85, 0.0006, 0.62, 0.62, 0, 0.9, a.ground], ROW.state); if (!v && !p.swim && a.stood - a.root.y < 0.3) { this.shade.add(0); slope(d, 0, p, a); }
  }
}
// How far to the left of somebody's nose another person is, if they are close and not behind.
function glance(p, q, reach) { const x = q.x - p.x; const z = q.z - p.z; if (x * x + z * z > reach * reach) return 0; const a = wrapAngle(Math.atan2(x, z) - p.yaw); return Math.abs(a) < 1.9 ? Math.max(-1.05, Math.min(1.05, a)) : 0; }
