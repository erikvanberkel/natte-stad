// HUD, menus and the map. Plain DOM over the canvas.
import * as THREE from 'three';
import { S, WORLD } from './world/layout.js';
import { ITEMS } from './sim/game.js';
import { CHAPTERS } from './sim/missions.js';
import { STATIONS } from './audio/index.js';

const $ = (id) => document.getElementById(id);
const PAL = { [S.WATER]: [38, 74, 88], [S.ROAD]: [214, 209, 196], [S.BIKE]: [196, 128, 112], [S.WALK]: [92, 104, 108], [S.PLAZA]: [84, 95, 98], [S.GRASS]: [52, 78, 62], [S.YARD]: [74, 82, 84], [S.BUILDING]: [42, 52, 57], [S.BRIDGE]: [232, 226, 212], [S.TRAM]: [242, 200, 100], [S.PARKING]: [104, 112, 114] };

export class UI {
  constructor(game) {
    this.game = game; this.shown = {}; this.route = []; this.routeT = 0;
    const c = this.base = document.createElement('canvas'); const { W, H, raster } = game.city; c.width = W; c.height = H; const x = c.getContext('2d'); const d = x.createImageData(W, H);
    for (let i = 0; i < W * H; i++) { const p = PAL[raster[i]]; d.data.set([p[0], p[1], p[2], 255], i * 4); } x.putImageData(d, 0, 0);
    this.mini = $('mini').getContext('2d'); this.big = $('map').getContext('2d'); this.bub = [0, 1, 2, 3].map(() => { const b = document.createElement('div'); b.hidden = true; $('bubbles').append(b); return { b, t: 0 }; }); this.v = new THREE.Vector3();
  }
  text(id, t) { if (this.shown[id] === t) return; this.shown[id] = t; $(id).textContent = t; }
  show(id, on) { const e = $(id); if (e.hidden === on) e.hidden = !on; }
  section(id) { for (const s of document.querySelectorAll('#menu section')) s.hidden = s.id !== id; $('menu').hidden = !id; if (id) document.querySelector(`#${id} button:not([hidden])`)?.focus({ preventScroll: true }); }
  toast(text, kind) { const t = $('toasts'); const d = document.createElement('div'); d.textContent = text; t.append(d); while (t.children.length > 4) t.firstChild.remove(); const life = kind === 'long' ? 11000 : 3400; setTimeout(() => d.classList.add('bye'), life); setTimeout(() => d.remove(), life + 600); }
  say(p, text) { const b = this.bub.find((q) => q.t <= 0) ?? this.bub[0]; b.p = p; b.t = 2.4 + text.length * 0.03; b.b.textContent = text; }
  chapter(title, sub) { const e = $('chapter'); e.hidden = true; void e.offsetWidth; e.querySelector('small').textContent = sub; e.querySelector('h2').textContent = title; e.hidden = false; clearTimeout(this.ct); this.ct = setTimeout(() => { e.hidden = true; }, 4600); }
  banner(title, text, good) { const e = $('big'); e.className = good ? 'good' : 'bad'; e.querySelector('h2').textContent = title; e.querySelector('p').textContent = text; e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(this.bt); this.bt = setTimeout(() => { e.hidden = true; }, 3700); }
  update(dt, view, audio, playing) {
    const g = this.game; const p = g.player; const v = p.vehicle; const cut = !!g.cutscene; this.show('hud', playing && !cut); $('bars').classList.toggle('on', playing && cut);
    const l = g.story.line; this.show('sub', playing && !!l); if (l && this.shown.sub !== l) { this.shown.sub = l; $('sub').querySelector('b').textContent = l.who; $('sub').querySelector('span').textContent = l.text; }
    if (!playing) return;
    this.text('taskText', g.objective ?? ''); this.text('money', `€${Math.round(p.money).toLocaleString('nl-NL')}`);
    const bar = (id, o, val, txt) => { this.show(id, !!o); if (!o) return; const e = $(id); e.children[0].textContent = o.label; e.children[1].textContent = txt; e.style.setProperty('--v', `${Math.max(0, val * 100).toFixed(1)}%`); e.classList.toggle('low', val < 0.25); };
    bar('clockbar', g.timer, g.timer && g.timer.t / g.timer.total, g.timer && `${Math.max(0, Math.ceil(g.timer.t))} s`); bar('meter', g.meter, g.meter?.v, g.meter && `${Math.round(g.meter.v * 100)}%`);
    const h = g.heat; const L = $('lamps'); if (this.shown.heat !== h.level) { this.shown.heat = h.level; [...L.children].forEach((e, i) => e.classList.toggle('lit', i < h.level)); L.classList.toggle('on', h.level > 0); }
    const hide = h.level > 0 && h.unseen > 1.5; L.classList.toggle('search', hide); this.show('search', hide); if (hide) this.text('search', `Out of sight: ${Math.max(0, Math.ceil(h.need - h.unseen))} s`);
    const it = ITEMS[p.item]; const n = it.id in p.ammo ? (g.story.endless ? '∞' : p.ammo[it.id]) : ''; const key = it.name + n; if (this.shown.item !== key) { this.shown.item = key; $('item').innerHTML = ''; $('item').append(it.name + ' '); const b = document.createElement('b'); b.textContent = n; $('item').append(b); }
    const hp = Math.max(0, p.hp); $('health').firstChild.style.width = `${hp}%`; $('health').classList.toggle('low', hp < 30);
    this.show('dash', !!v); if (v) { $('speed').firstChild.textContent = Math.round(v.speed * 3.6); this.text('radio', v.spec.bike ? v.spec.name : `${STATIONS[audio.station].name} (R)`); }
    this.show('cross', p.aiming && !v); this.show('arrest', p.arrest > 0.03 && !p.out); $('arrest').lastElementChild.style.setProperty('--v', `${p.arrest * 100}%`);
    const q = g.prompt; this.show('prompt', !!q && !p.out); if (q) { $('prompt').firstChild.textContent = q.key; $('prompt').lastChild.textContent = q.text; }
    for (const b of this.bub) { b.t -= dt; const o = b.p; if (b.t <= 0 || !o || o.gone) { b.b.hidden = true; b.t = Math.min(b.t, 0); continue; } this.v.set(o.x, o.y + (o.down > 0 ? 0.8 : 2.05), o.z); const d = this.v.distanceTo(view.cam.position); this.v.project(view.cam); const off = this.v.z > 1 || d > 32; b.b.hidden = off; if (!off) b.b.style.transform = `translate(${((this.v.x * 0.5 + 0.5) * innerWidth).toFixed(1)}px, ${((-this.v.y * 0.5 + 0.5) * innerHeight).toFixed(1)}px) translate(-12px, -100%)`; }
    this.routeT -= dt; if (this.routeT < 0) { this.routeT = 0.6; const w = g.waypoint; this.route = w ? [{ x: p.x, z: p.z }, ...g.city.routePoints(p.x, p.z, w.x, w.z)] : []; }
    this.drawMini(view);
  }
  marks(x, k, spin) {
    const g = this.game; const col = { story: '#f2b632', job: '#3ce0ff', goal: '#f2b632', car: '#7dff8a', foe: '#ff5a3c' };
    if (this.route.length > 1) { x.beginPath(); this.route.forEach((q, i) => (i ? x.lineTo(q.x, q.z) : x.moveTo(q.x, q.z))); x.lineJoin = x.lineCap = 'round'; x.lineWidth = 7 * k; x.strokeStyle = '#10181d'; x.stroke(); x.lineWidth = 4.4 * k; x.strokeStyle = '#e2574a'; x.stroke(); }
    const h = g.heat; if (h.level && h.unseen > 1.5) { x.beginPath(); x.arc(h.last.x, h.last.z, 70, 0, 7); x.fillStyle = '#3b8cff44'; x.fill(); }
    const dot = (a, b, r, c) => { x.beginPath(); x.arc(a, b, r * k, 0, 7); x.fillStyle = c; x.fill(); x.lineWidth = 1.6 * k; x.strokeStyle = '#10181d'; x.stroke(); };
    if (h.level) for (const v of g.vehicles) if (v.spec.police && v.driver && v !== g.player.vehicle) dot(v.x, v.z, 5, Math.floor(g.time * 4 + v.id) % 2 ? '#3b8cff' : '#e8f2ff');
    if (h.level || g.guardsActive) for (const o of g.peds) if (o.role === 'officer' || o.role === 'guard') dot(o.x, o.z, 3, o.role === 'guard' ? '#ff5a3c' : '#3b8cff');
    for (const m of g.markers) dot(m.x, m.z, 7, col[m.kind] ?? '#fff');
    void spin;
  }
  me(x, k) { const p = this.game.player; x.save(); x.translate(p.x, p.z); x.rotate(Math.PI - p.yaw); x.beginPath(); x.moveTo(0, -11 * k); x.lineTo(7.5 * k, 8 * k); x.lineTo(0, 4 * k); x.lineTo(-7.5 * k, 8 * k); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2 * k; x.strokeStyle = '#10181d'; x.stroke(); x.restore(); }
  drawMini(view) {
    const x = this.mini; const p = this.game.player; const v = p.vehicle; const s = this.zoom = (this.zoom ?? 2) + ((v ? 1.5 - Math.min(0.5, v.speed / 80) : 2.2) - (this.zoom ?? 2)) * 0.05; const Z = 440;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#344e3e'; x.fillRect(0, 0, Z, Z); x.translate(Z / 2, Z * 0.6); x.rotate(view.yaw - Math.PI); x.scale(s, s); x.translate(-p.x, -p.z); x.imageSmoothingEnabled = true; x.drawImage(this.base, WORLD.minX, WORLD.minZ); this.marks(x, 2 / s); this.me(x, 2 / s);
    // Destinations off the edge stick to the rim.
    const w = this.game.waypoint; if (w) { const a = Math.atan2(w.x - p.x, w.z - p.z) - view.yaw; const d = Math.hypot(w.x - p.x, w.z - p.z) * s; if (d > 190) { x.setTransform(1, 0, 0, 1, Z / 2 - Math.sin(a) * 192, Math.min(Z - 24, Z * 0.6 - Math.cos(a) * 230)); x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fillStyle = '#f2b632'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#10181d'; x.stroke(); } }
  }
  drawMap() {
    const x = this.big; const g = this.game; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(this.base, 0, 0); x.setTransform(1, 0, 0, 1, -WORLD.minX, -WORLD.minZ); this.marks(x, 1.5); this.me(x, 1.7);
    x.font = '600 21px Bahnschrift, "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#10181d'; x.fillStyle = '#f4efe2';
    for (const [t, a, b] of [['De Vette Meeuw', 100, 238], ["Fenna's workshop", -120, -128], ['Terminal', -290, 100], ['HavenBrein', 92, 142], ['Centraal', -22, -425], ['De Teil', 312, 384], ['Fireworks depot', 360, 130], ['Houseboat', -100, 52], ['De Spriet', -255, -158], ['The Dice', 208, -132], ['Sint-Druppel', 208, -312], ['Stadswacht', -142, -212]]) { x.strokeText(t, a, b); x.fillText(t, a, b); }
    for (const u of g.city.umbrellas) if (g.found.has(u.id)) { x.beginPath(); x.arc(u.x, u.z, 5, Math.PI, 0); x.fillStyle = '#e07aa0'; x.fill(); }
    const s = g.story; $('stats').textContent = `Chapters finished: ${s.chapter} of ${CHAPTERS.length}\nLost umbrellas: ${g.found.size} of ${g.city.umbrellas.length}\nDistance driven: ${(g.stats.distance / 1000).toFixed(1)} km\nLongest jump: ${g.stats.jump} m`; $('bRetry').hidden = !s.failed && !s.active;
  }
}
