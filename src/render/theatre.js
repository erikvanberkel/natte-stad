// Theater De Goot: a portal of plum-coloured plaster against an ordinary house, an awning with bulbs, a name in lights, and a bill that says who is on.
import * as THREE from 'three';
import { box, merged, round } from './markers.js';
import { POOL } from './shine.js';
import { THEATRE } from '../world/plan.js';

const { wide: W, deep: D, high: H, awning: A } = THEATRE; const PLUM = 0x3d2130; const DARK = 0x241419; const RED = 0x7a1c22; const GOLD = 0xb98f3e; const SIZE = 1024; const LOW = 3.35; // LOW: the underside of the awning
// Where everything that gives light is painted on one sheet: left, top, width, height.
const ART = { kees: [0, 0, 1024, 72], barend: [0, 76, 1024, 72], name: [0, 152, 1024, 132], machine: [0, 292, 330, 480], old: [340, 292, 330, 480], now: [680, 292, 330, 480], glass: [0, 784, 120, 220], bulb: [140, 800, 40, 40], under: [200, 800, 40, 40], side: [260, 784, 300, 88] };

function sheet() {
  const c = document.createElement('canvas'); c.width = c.height = SIZE; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const on = (k, color, fn) => { const [l, t, w, h] = ART[k]; x.save(); x.beginPath(); x.rect(l, t, w, h); x.clip(); x.translate(l, t); x.fillStyle = color; x.fillRect(0, 0, w, h); fn?.(w, h); x.restore(); }; const text = (s, font, color, at, y, most) => { x.font = font; x.fillStyle = color; x.fillText(s, at, y, most); };
  // Loose black letters on rails, as on any theatre that cannot afford a printer.
  const rails = (s) => (w, h) => { x.fillStyle = '#c9b88e'; for (const y of [8, h - 9]) x.fillRect(0, y, w, 2); text(s, 'bold 50px "Arial Narrow", Arial, sans-serif', '#17120f', w / 2, h / 2 + 3, w - 60); };
  on('kees', '#f7ecd0', rails('TONIGHT   KEES   98.4% FUNNY')); on('barend', '#f7ecd0', rails('TONIGHT   BAREND KWAST   LIVE')); on('side', '#f7ecd0', (w, h) => text('DE GOOT', 'bold 58px "Arial Narrow", Arial, sans-serif', '#7a1c22', w / 2, h / 2 + 3, w - 20));
  on('name', '#1d0f16', (w, h) => { x.shadowColor = '#ff9d3c'; x.shadowBlur = 26; for (let k = 0; k < 2; k++) text('THEATER DE GOOT', 'bold 92px Georgia, serif', '#ffd9a0', w / 2, h / 2 + 5, w - 70); });
  const man = (w, h) => { x.fillStyle = '#4b2a48'; x.beginPath(); x.ellipse(w / 2, h * 0.86, w * 0.36, h * 0.27, 0, 0, 7); x.fill(); x.fillStyle = '#c4962c'; x.beginPath(); x.moveTo(w / 2 - 12, h * 0.61); x.lineTo(w / 2 + 12, h * 0.61); x.lineTo(w / 2 + 17, h * 0.82); x.lineTo(w / 2, h * 0.87); x.lineTo(w / 2 - 17, h * 0.82); x.fill(); x.fillStyle = '#b0562c'; x.beginPath(); x.ellipse(w / 2, h * 0.44, w * 0.215, h * 0.17, 0, 0, 7); x.fill(); x.fillStyle = '#eec3a0'; x.beginPath(); x.ellipse(w / 2, h * 0.4, w * 0.18, h * 0.155, 0, 0, 7); x.fill(); x.fillStyle = '#b0562c'; x.beginPath(); x.ellipse(w / 2, h * 0.495, w * 0.15, h * 0.075, 0, 0, 7); x.fill(); x.fillStyle = '#2a1410'; x.beginPath(); x.ellipse(w / 2, h * 0.475, w * 0.055, h * 0.022, 0, 0, 7); x.fill(); for (const s of [-1, 1]) { x.beginPath(); x.arc(w / 2 + s * w * 0.07, h * 0.385, 6, 0, 7); x.fill(); } };
  on('machine', '#0c5f6a', (w, h) => { x.fillStyle = '#eafcff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(w / 2 + s * 58, h * 0.34, 19, 31, 0, 0, 7); x.fill(); } x.strokeStyle = '#eafcff'; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2, h * 0.41, 76, Math.PI * 0.2, Math.PI * 0.8); x.stroke(); text('KEES', 'bold 74px Arial, sans-serif', '#eafcff', w / 2, h * 0.74); text('the correct joke', '30px Arial, sans-serif', '#eafcff', w / 2, h * 0.88); });
  on('old', '#d9c28c', (w, h) => { man(w, h); text('BAREND KWAST', 'bold 42px Georgia, serif', '#3a1420', w / 2, 44, w - 24); x.translate(w / 2, h * 0.52); x.rotate(-0.22); x.fillStyle = '#f4f4ee'; x.fillRect(-w, -40, w * 2, 80); text('REPLACED', 'bold 60px Arial, sans-serif', '#b01818', 0, 3); });
  on('now', '#d9c28c', (w, h) => { man(w, h); text('BAREND KWAST', 'bold 42px Georgia, serif', '#3a1420', w / 2, 44, w - 24); text('still here', 'italic 34px Georgia, serif', '#f6e7c4', w / 2, h * 0.94); });
  on('glass', '#e9b468', (w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a4a22'); g.addColorStop(0.5, '#f0c070'); g.addColorStop(1, '#7a3a1c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#5a1418'; for (const l of [0, w - 26]) x.fillRect(l, 0, 26, h); }); on('bulb', '#fff0c4'); on('under', '#caa468');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Lays the picture k over the texture coordinates of a flat piece, or one spot of it over anything else.
function wear(g, k) { const [l, t, w, h] = ART[k]; const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (l + 1 + uv.getX(i) * (w - 2)) / SIZE, 1 - (t + 1 + (1 - uv.getY(i)) * (h - 2)) / SIZE); return g; }
const card = (k, w, h, x, y, z, yaw = 0) => wear(new THREE.PlaneGeometry(w, h).rotateY(yaw).translate(x, y, z), k);

function portal() {
  const parts = [[box(W, H, D - 0.16, 0, H / 2, (D - 0.16) / 2), PLUM]]; const both = (x, fn) => { for (const s of [-1, 1]) parts.push(...fn(s * x)); };
  both((W / 2 + 1.72) / 2, (x) => [[box(W / 2 - 1.72, 0.36, 0.14, x, 0.18, D - 0.09), DARK]]); // the plinth stops at the doors
  for (const p of [W / 2 - 0.24, 1.9]) both(p, (x) => [[box(0.42, H - 0.7, 0.12, x, 0.36 + (H - 0.7) / 2, D - 0.1), 0x532d3e], ...[-0.11, 0, 0.11].map((u) => [box(0.035, H - 1.5, 0.014, x + u, 0.7 + (H - 1.5) / 2, D - 0.035), PLUM]), [box(0.5, 0.1, 0.16, x, 0.42, D - 0.08), GOLD], [box(0.5, 0.16, 0.16, x, H - 0.45, D - 0.08), GOLD]]);
  parts.push([box(W + 0.12, 0.12, D + 0.06, 0, H - 0.28, (D + 0.06) / 2), 0x532d3e], [box(W + 0.24, 0.14, D + 0.1, 0, H - 0.07, (D + 0.1) / 2), GOLD], [box(W + 0.3, 0.03, D + 0.12, 0, H + 0.015, (D + 0.12) / 2), 0x6d777c]);
  // Four leaves of oxblood, each with a tall pane and a brass bar to push.
  parts.push([box(3.3, 2.72, 0.04, 0, 1.36, D - 0.15), DARK]); for (const x of [-1.2, -0.4, 0.4, 1.2]) parts.push([box(0.76, 0.5, 0.05, x, 0.27, D - 0.11), RED], [box(0.76, 0.14, 0.05, x, 2.55, D - 0.11), RED], [box(0.12, 1.98, 0.05, x - 0.32, 1.5, D - 0.11), RED], [box(0.12, 1.98, 0.05, x + 0.32, 1.5, D - 0.11), RED], [box(0.6, 0.05, 0.05, x, 1.08, D - 0.05), GOLD], [box(0.7, 0.16, 0.012, x, 0.14, D - 0.078), GOLD]);
  both(2.93, (x) => [[box(1.42, 2.06, 0.06, x, 1.62, D - 0.13), GOLD], [box(1.32, 1.96, 0.02, x, 1.62, D - 0.095), DARK]]); // cases for the posters
  // The awning, and two rods that hold it.
  const long = A - 0.1; parts.push([box(W + 0.3, 0.62, long, 0, LOW + 0.31, long / 2), DARK], ...[LOW + 0.03, LOW + 0.59].map((y) => [box(W + 0.38, 0.06, long + 0.05, 0, y, (long + 0.05) / 2), GOLD])); both(W / 2 - 0.5, (x) => { const g = round(0.018, 0.018, 1.9, 0, 0, 0, 8); return [[g.rotateX(-1.02).translate(x, H - 0.38, D + 0.72), 0x8b9296]]; });
  parts.push([box(6.5, 0.78, 0.1, 0, H - 0.36 - 0.02, D + 0.05), GOLD]); return merged(parts);
}
// Everything that shines, bulbs and all.
function lights() {
  const g = [card('name', 6.38, 0.7, 0, H - 0.38, D + 0.105), ...[-1, 1].map((s) => card('side', A - 0.5, 0.42, s * (W / 2 + 0.155), LOW + 0.31, (A - 0.1) / 2, (s * Math.PI) / 2)), ...[-1.2, -0.4, 0.4, 1.2].map((x) => card('glass', 0.52, 1.96, x, 1.5, D - 0.115)), wear(new THREE.PlaneGeometry(W - 0.2, A - 0.9).rotateX(Math.PI / 2).translate(0, LOW - 0.006, 1.32), 'under')];
  const bulb = (x, y, z) => g.push(wear(new THREE.SphereGeometry(0.034, 8, 6).translate(x, y, z), 'bulb')); for (let i = 0; i <= 28; i++) for (const y of [LOW + 0.03, LOW + 0.59]) bulb(-W / 2 - 0.1 + (i * (W + 0.2)) / 28, y, A - 0.03); for (let i = 0; i < 9; i++) for (const z of [0.9, 1.7]) bulb(-W / 2 + 0.6 + (i * (W - 1.2)) / 8, LOW - 0.03, z); return merged(g.map((q) => [q, 0xffffff]));
}

export class Theatre {
  constructor(scene, city, shine) {
    this.shine = shine; const { x, z, yaw } = this.at = city.theatre; const g = this.group = new THREE.Group(); g.position.set(x, city.footHeight(x + Math.sin(yaw) * 1.5, z + Math.cos(yaw) * 1.5), z); g.rotation.y = yaw;
    const map = sheet(); this.glow = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, roughness: 0.35 }); const wall = new THREE.Mesh(portal(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.08 })); wall.castShadow = wall.receiveShadow = true; g.add(wall, new THREE.Mesh(lights(), this.glow));
    // Who is on: first Kees, and Barend once the theatre is his again.
    this.bills = [['kees', 'machine', 'old'], ['barend', 'now', 'now']].map(([sign, ...posters]) => { const m = new THREE.Mesh(merged([[card(sign, W + 0.1, 0.48, 0, LOW + 0.31, A - 0.095), 0xffffff], ...posters.map((k, i) => [card(k, 1.26, 1.9, i ? 2.93 : -2.93, 1.62, D - 0.08), 0xffffff])]), this.glow); g.add(m); return m; }); scene.add(g);
  }
  update(game, eye, night) {
    const { x, z, yaw } = this.at; const far = Math.hypot(eye.x - x, eye.z - z); this.group.visible = far < 260; if (!this.group.visible) return; const his = game.story.tour >= 3; this.bills.forEach((b, i) => { b.visible = !!i === his; });
    this.glow.emissiveIntensity = 0.3 + 0.3 * night; if (night > 0.05 && far < 120) for (const u of [-2.6, 0, 2.6]) this.shine.add(POOL, x + Math.cos(yaw) * u + Math.sin(yaw) * 1.7, z - Math.sin(yaw) * u + Math.cos(yaw) * 1.7, 0, 1, 4.5, 0, this.group.position.y, 0.95 * night, 0.62 * night, 0.3 * night);
  }
}
