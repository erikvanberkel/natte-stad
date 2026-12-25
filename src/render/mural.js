// The painting on the vault of the market hall: the whole harvest tumbling down, fruit, vegetables, flowers, fish and cheese, each many metres wide.
import * as THREE from 'three';
import { TAU, makeRng } from '../core/util.js';

// Every painter works in a circle with a radius of about 1 around the middle; p is the pen, r gives random numbers.
const shade = (p, a, b, c, x = -0.35, y = -0.4, r = 1.5) => { const g = p.createRadialGradient(x, y, 0.05, x * 0.3, y * 0.3, r); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(1, c); return g; };
const dot = (p, x, y, r, f, k = 1, t = 0) => { p.fillStyle = f; p.beginPath(); p.ellipse(x, y, r, r * k, t, 0, TAU); p.fill(); };
const line = (p, c, w, f) => { p.strokeStyle = c; p.lineWidth = w; p.lineCap = 'round'; p.lineJoin = 'round'; p.beginPath(); f(p); p.stroke(); };
const blob = (p, f, path) => { p.fillStyle = f; p.beginPath(); path(p); p.closePath(); p.fill(); };
function leaf(p, x, y, a, l, w, c = '#4f9a3a', d = '#1f5a2a') {
  p.save(); p.translate(x, y); p.rotate(a); p.scale(l, w); const g = p.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, c); g.addColorStop(0.5, d); g.addColorStop(0.52, c); g.addColorStop(1, d);
  blob(p, g, () => { p.moveTo(0, 0); p.bezierCurveTo(0.25, -0.75, 0.75, -0.6, 1, 0); p.bezierCurveTo(0.75, 0.6, 0.25, 0.75, 0, 0); });
  line(p, 'rgba(225,240,170,.55)', 0.03, () => {
    p.moveTo(0, 0); p.lineTo(0.95, 0);
    for (let i = 1; i < 6; i++) { p.moveTo(i * 0.15, 0); p.lineTo(i * 0.15 + 0.14, -0.42 + i * 0.035); p.moveTo(i * 0.15, 0); p.lineTo(i * 0.15 + 0.14, 0.42 - i * 0.035); }
  });
  p.restore();
}
// The green star on top of a berry or a tomato.
const crown = (p, x, y, n, l, w, c = '#5fa638', d = '#2b6a28') => {
  p.save(); p.translate(x, y); const g = p.createRadialGradient(0, 0, 0.02, 0, 0, l); g.addColorStop(0, d); g.addColorStop(1, c);
  for (let i = 0; i < n; i++) {
    p.save(); p.rotate((i / n) * TAU + 0.3); blob(p, g, () => { p.moveTo(0, -w); p.quadraticCurveTo(l * 0.55, -w * 1.5, l, (i % 2 ? 1 : -1) * w * 0.8); p.quadraticCurveTo(l * 0.5, w * 1.7, 0, w); });
    p.restore();
  }
  dot(p, 0, 0, w * 1.3, d); p.restore();
};
const petals = (p, n, r0, r1, w, f, turn = 0) => {
  for (let i = 0; i < n; i++) {
    p.save(); p.rotate((i / n) * TAU + turn);
    blob(p, f, () => { p.moveTo(r0, 0); p.bezierCurveTo(r0 + (r1 - r0) * 0.3, -w, r1 * 0.95, -w, r1, 0); p.bezierCurveTo(r1 * 0.95, w, r0 + (r1 - r0) * 0.3, w, r0, 0); });
    line(p, 'rgba(0,0,0,.12)', 0.012, () => { p.moveTo(r0, 0); p.lineTo(r1 * 0.9, 0); }); p.restore();
  }
};
const PAINTERS = {
  orange(p) {
    dot(p, 0, 0, 1, shade(p, '#ffc25a', '#f28a1c', '#a94a08')); dot(p, 0, 0, 0.9, '#ffe9b8');
    for (let i = 0; i < 11; i++) {
      p.save(); p.rotate((i / 11) * TAU); const g = p.createLinearGradient(0.05, 0, 0.85, 0); g.addColorStop(0, '#ffd27a'); g.addColorStop(1, '#f7941e');
      blob(p, g, () => { p.moveTo(0.07, 0); p.lineTo(0.76, -0.19); p.quadraticCurveTo(0.88, 0, 0.76, 0.19); });
      line(p, 'rgba(255,240,190,.7)', 0.014, () => { for (let k = 0; k < 4; k++) { p.moveTo(0.3 + k * 0.11, -0.05 + k * 0.03); p.lineTo(0.38 + k * 0.11, -0.03 + k * 0.03); } }); p.restore();
    }
  },
  lemon(p) {
    leaf(p, 0.75, -0.3, -0.7, 0.7, 0.3);
    blob(p, shade(p, '#fff6a0', '#f7d626', '#b98a06'), () => {
      p.moveTo(-1.02, 0); p.bezierCurveTo(-0.8, -0.2, -0.7, -0.68, 0, -0.68); p.bezierCurveTo(0.7, -0.68, 0.8, -0.2, 1.02, 0); p.bezierCurveTo(0.8, 0.2, 0.7, 0.68, 0, 0.68);
      p.bezierCurveTo(-0.7, 0.68, -0.8, 0.2, -1.02, 0);
    });
    for (let i = 0; i < 40; i++) dot(p, Math.cos(i * 2.4) * Math.sqrt(i / 40) * 0.72, Math.sin(i * 2.4) * Math.sqrt(i / 40) * 0.5, 0.012, 'rgba(150,105,0,.35)');
    dot(p, -0.3, -0.32, 0.2, 'rgba(255,255,255,.5)', 0.5, -0.5);
  },
  strawberry(p) {
    blob(p, shade(p, '#ff7a66', '#dd1f2a', '#7d0716'), () => {
      p.moveTo(0, 1); p.bezierCurveTo(-0.55, 0.75, -1.02, 0.1, -0.86, -0.42); p.bezierCurveTo(-0.7, -0.86, -0.2, -0.72, 0, -0.6); p.bezierCurveTo(0.2, -0.72, 0.7, -0.86, 0.86, -0.42);
      p.bezierCurveTo(1.02, 0.1, 0.55, 0.75, 0, 1);
    });
    for (let j = 0; j < 7; j++) for (let i = -4; i <= 4; i++) {
      const y = -0.45 + j * 0.21; const w = 0.84 * Math.sqrt(Math.max(0, 1 - ((y + 0.3) / 1.35) ** 2)); const x = (i + (j % 2) * 0.5) * 0.2; if (Math.abs(x) > w - 0.1) continue;
      dot(p, x, y + 0.012, 0.035, 'rgba(90,0,10,.6)', 1.5); dot(p, x, y, 0.024, '#ffe08a', 1.6);
    }
    crown(p, 0, -0.66, 5, 0.5, 0.14); line(p, '#3f7a2c', 0.07, () => { p.moveTo(0, -0.66); p.quadraticCurveTo(0.05, -0.95, 0.25, -1.1); });
  },
  grapes(p, r) {
    const green = r.chance(0.4); line(p, '#6a4a24', 0.07, () => { p.moveTo(0, -0.7); p.lineTo(0.08, -1.15); }); leaf(p, 0, -0.75, -2.7, 0.9, 0.42); leaf(p, 0, -0.75, -0.3, 0.8, 0.4);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 7 - j; i++) {
      p.save(); p.translate((i - (6 - j) / 2) * 0.27 + r.range(-0.03, 0.03), -0.62 + j * 0.24); p.scale(0.17, 0.17);
      dot(p, 0, 0, 1, green ? shade(p, '#f0f7a8', '#a8c83a', '#4f7414') : shade(p, '#b892e0', '#5a2c8c', '#1e0a3c')); dot(p, -0.35, -0.4, 0.2, 'rgba(255,255,255,.7)'); p.restore();
    }
  },
  cherries(p) {
    line(p, '#4f7a2c', 0.06, () => { p.moveTo(-0.45, 0.2); p.quadraticCurveTo(-0.3, -0.6, 0.2, -1); p.quadraticCurveTo(0.45, -0.4, 0.5, 0.35); }); leaf(p, 0.2, -1, 0.3, 0.8, 0.32);
    for (const [x, y] of [[-0.45, 0.4], [0.5, 0.55]]) {
      p.save(); p.translate(x, y); p.scale(0.48, 0.48); dot(p, 0, 0, 1, shade(p, '#ff6a5a', '#b50f22', '#4a0210')); dot(p, -0.4, -0.45, 0.22, 'rgba(255,255,255,.75)', 0.6, -0.6); p.restore();
    }
  },
  apple(p, r) {
    const c = r.pick([['#ffb27a', '#d8301f', '#70100f'], ['#f2f59a', '#9cc22e', '#4a6b10'], ['#ffe08a', '#e8902a', '#8a3a10']]);
    blob(p, shade(p, ...c), () => {
      p.moveTo(0, -0.62); p.bezierCurveTo(0.35, -0.98, 1.05, -0.8, 0.98, 0); p.bezierCurveTo(0.92, 0.7, 0.45, 1.06, 0, 0.86); p.bezierCurveTo(-0.45, 1.06, -0.92, 0.7, -0.98, 0);
      p.bezierCurveTo(-1.05, -0.8, -0.35, -0.98, 0, -0.62);
    });
    dot(p, 0, -0.6, 0.22, 'rgba(60,30,0,.45)', 0.35); line(p, '#5a3a1c', 0.07, () => { p.moveTo(0, -0.6); p.quadraticCurveTo(0.02, -0.9, 0.16, -1.1); }); leaf(p, 0.1, -0.92, -0.35, 0.7, 0.28);
    dot(p, -0.45, -0.35, 0.2, 'rgba(255,255,255,.55)', 1.6, 0.5);
  },
  pear(p) {
    blob(p, shade(p, '#fbf3a0', '#c9c23a', '#6d7414', -0.3, 0.1), () => {
      p.moveTo(0, -0.95); p.bezierCurveTo(0.42, -0.95, 0.32, -0.3, 0.62, 0); p.bezierCurveTo(1.02, 0.45, 0.6, 1.02, 0, 1); p.bezierCurveTo(-0.6, 1.02, -1.02, 0.45, -0.62, 0);
      p.bezierCurveTo(-0.32, -0.3, -0.42, -0.95, 0, -0.95);
    });
    line(p, '#5a3a1c', 0.06, () => { p.moveTo(0, -0.92); p.quadraticCurveTo(0, -1.1, 0.12, -1.2); }); leaf(p, 0.05, -1.05, 0.1, 0.65, 0.26); dot(p, -0.3, 0.25, 0.18, 'rgba(255,255,255,.4)', 1.7, 0.3);
  },
  tomato(p) {
    dot(p, 0, 0, 1, shade(p, '#ff8a5a', '#e0301c', '#7a0d0a'), 0.88);
    for (let i = 0; i < 6; i++) { p.save(); p.rotate((i / 6) * TAU); line(p, 'rgba(120,10,5,.18)', 0.05, () => { p.moveTo(0.1, 0); p.quadraticCurveTo(0.6, 0.12, 0.95, 0); }); p.restore(); }
    crown(p, 0, -0.1, 5, 0.42, 0.09); dot(p, -0.45, -0.45, 0.17, 'rgba(255,255,255,.7)', 0.6, -0.6);
  },
  aubergine(p) {
    blob(p, shade(p, '#a07ad0', '#43206a', '#14051f', -0.3, -0.1), () => {
      p.moveTo(-0.25, -0.75); p.bezierCurveTo(0.25, -0.95, 0.5, -0.35, 0.7, 0.2); p.bezierCurveTo(0.95, 0.9, 0.2, 1.2, -0.3, 0.75); p.bezierCurveTo(-0.75, 0.3, -0.7, -0.5, -0.25, -0.75);
    });
    crown(p, -0.02, -0.74, 5, 0.42, 0.13, '#7fae4a', '#3a6a28'); line(p, '#5f8a38', 0.12, () => { p.moveTo(-0.02, -0.78); p.lineTo(-0.12, -1.1); });
    line(p, 'rgba(255,255,255,.4)', 0.08, () => { p.moveTo(-0.32, -0.3); p.quadraticCurveTo(-0.42, 0.2, -0.15, 0.55); });
  },
  corn(p) {
    p.save(); p.rotate(0.2); blob(p, '#f2c02e', () => p.ellipse(0, 0, 0.42, 1, 0, 0, TAU));
    for (let j = -8; j <= 8; j++) for (let i = -3; i <= 3; i++) {
      const y = j * 0.115; const w = 0.4 * Math.sqrt(Math.max(0, 1 - (y / 1) ** 2)); dot(p, (i / 3.4) * w, y, 0.055, (i + j) % 3 ? '#ffd850' : '#f0a81e', 0.95);
    }
    for (const k of [-1, 1]) leaf(p, 0, 1.08, -Math.PI / 2 + k * 0.42, 1.55, 0.3, '#a6cc5a', '#4a7a2c'); p.restore();
  },
  carrot(p) {
    for (let i = 0; i < 6; i++) leaf(p, 0, -0.7, -Math.PI / 2 + (i - 2.5) * 0.22, 0.75, 0.09, '#7cc24a', '#2f7030'); const g = p.createLinearGradient(-0.35, 0, 0.35, 0); g.addColorStop(0, '#ffb35a');
    g.addColorStop(0.5, '#f07a1c'); g.addColorStop(1, '#a8440a');
    blob(p, g, () => { p.moveTo(-0.34, -0.65); p.quadraticCurveTo(0, -0.85, 0.34, -0.65); p.quadraticCurveTo(0.24, 0.4, 0.02, 1.15); p.quadraticCurveTo(-0.24, 0.4, -0.34, -0.65); });
    line(p, 'rgba(120,50,0,.4)', 0.02, () => {
      for (let i = 0; i < 7; i++) { const y = -0.5 + i * 0.2; const w = 0.3 - i * 0.035; p.moveTo(-w, y); p.lineTo(-w + 0.16, y + 0.02); p.moveTo(w, y + 0.1); p.lineTo(w - 0.13, y + 0.11); }
    });
  },
  pea(p) {
    blob(p, shade(p, '#c4e67a', '#5fa632', '#22601c', 0, -0.2), () => { p.moveTo(-1.1, 0.1); p.quadraticCurveTo(0, -0.78, 1.1, 0.05); p.quadraticCurveTo(0, 0.55, -1.1, 0.1); });
    blob(p, '#2f6f22', () => { p.moveTo(-0.95, 0.07); p.quadraticCurveTo(0, -0.48, 0.95, 0.04); p.quadraticCurveTo(0, 0.32, -0.95, 0.07); });
    for (let i = -3; i <= 3; i++) {
      p.save(); p.translate(i * 0.235, -0.05 + Math.abs(i) * 0.025); const q = 0.165 - Math.abs(i) * 0.018; p.scale(q, q); dot(p, 0, 0, 1, shade(p, '#e6f7a0', '#8cc63e', '#3c7a1e')); p.restore();
    }
    line(p, '#4a8a2c', 0.06, () => { p.moveTo(1.08, 0.05); p.quadraticCurveTo(1.3, 0, 1.35, -0.2); });
  },
  mushroom(p) {
    blob(p, shade(p, '#ffffff', '#e8dcc4', '#a08c6a', -0.1, 0.4), () => {
      p.moveTo(-0.28, 0.1); p.quadraticCurveTo(-0.2, 0.6, -0.36, 0.95); p.quadraticCurveTo(0, 1.12, 0.36, 0.95); p.quadraticCurveTo(0.2, 0.6, 0.28, 0.1);
    });
    blob(p, shade(p, '#e8b890', '#a86a3c', '#5a2f14', -0.3, -0.5), () => { p.moveTo(-0.95, 0.12); p.bezierCurveTo(-0.95, -0.9, 0.95, -0.9, 0.95, 0.12); p.quadraticCurveTo(0, 0.38, -0.95, 0.12); });
    line(p, 'rgba(90,60,30,.5)', 0.02, () => { for (let i = -6; i <= 6; i++) { p.moveTo(i * 0.04, 0.27); p.lineTo(i * 0.135, 0.2 - Math.abs(i) * 0.012); } });
  },
  cheese(p) {
    dot(p, 0, 0, 1, shade(p, '#ffe37a', '#f0b52a', '#a8690c'), 0.94); dot(p, 0, 0, 0.88, '#f7cf57', 0.93); blob(p, '#fff0b0', () => { p.moveTo(0, 0); p.arc(0, 0, 0.98, -0.9, -0.05); });
    line(p, '#c4861a', 0.03, () => { p.moveTo(0.6, -0.76); p.lineTo(0, 0); p.lineTo(0.97, -0.05); });
    for (const [x, y, q] of [[0.45, -0.3, 0.09], [0.66, -0.42, 0.06], [0.3, -0.12, 0.05], [0.72, -0.18, 0.07], [0.5, -0.52, 0.05]]) dot(p, x, y, q, '#d99a28');
    line(p, '#b0761a', 0.02, () => { p.arc(0, 0, 0.6, 0.2, TAU - 1.2); }); p.save(); p.rotate(2.2); p.fillStyle = '#9a5f10'; p.font = '700 0.26px Georgia, serif'; p.textAlign = 'center';
    p.scale(0.98, 1); p.fillText('NATTE STAD', 0, 0.1); p.restore();
  },
  fish(p, r) {
    const c = r.pick([['#1c4f7a', '#8fc4d8', '#f2f7f4'], ['#2a5a4a', '#a4ccb4', '#f7f4e8'], ['#c23a2a', '#f29a6a', '#fff0dc']]); const g = p.createLinearGradient(0, -0.42, 0, 0.42);
    g.addColorStop(0, c[0]); g.addColorStop(0.42, c[1]); g.addColorStop(0.62, c[2]); g.addColorStop(1, c[1]);
    for (const k of [-1, 1]) blob(p, c[0], () => { p.moveTo(0.95, 0); p.quadraticCurveTo(1.15, k * 0.1, 1.42, k * 0.46); p.quadraticCurveTo(1.2, k * 0.12, 1.08, 0); });
    blob(p, c[0], () => { p.moveTo(-0.15, -0.36); p.quadraticCurveTo(0.12, -0.72, 0.42, -0.6); p.lineTo(0.45, -0.24); });
    blob(p, c[0], () => { p.moveTo(0.05, 0.34); p.lineTo(0.3, 0.58); p.lineTo(0.42, 0.26); });
    blob(p, g, () => { p.moveTo(-1.2, 0.04); p.bezierCurveTo(-0.8, -0.5, 0.3, -0.52, 1.08, -0.05); p.lineTo(1.08, 0.06); p.bezierCurveTo(0.3, 0.5, -0.8, 0.46, -1.2, 0.04); });
    line(p, 'rgba(10,40,70,.35)', 0.018, () => {
      for (let i = 0; i < 9; i++) for (let j = -2; j <= 2; j++) {
        const x = -0.5 + i * 0.15 + (j & 1) * 0.075; const y = j * 0.11;
        if (Math.abs(y) < 0.36 - Math.abs(x) * 0.22) { p.moveTo(x + 0.05, y - 0.055); p.quadraticCurveTo(x - 0.03, y, x + 0.05, y + 0.055); }
      }
    });
    line(p, 'rgba(10,40,70,.6)', 0.03, () => { p.moveTo(-0.72, -0.34); p.quadraticCurveTo(-0.52, 0, -0.74, 0.32); });
    for (let i = 0; i < 6; i++) line(p, c[0], 0.035, () => { p.moveTo(-0.35 + i * 0.2, -0.38 + i * 0.03); p.quadraticCurveTo(-0.3 + i * 0.2, -0.26, -0.38 + i * 0.2, -0.13); });
    dot(p, -0.92, -0.06, 0.085, '#f7e6a0'); dot(p, -0.93, -0.06, 0.05, '#101418'); dot(p, -0.945, -0.08, 0.016, '#fff');
    blob(p, c[1], () => { p.moveTo(-0.55, 0.08); p.quadraticCurveTo(-0.3, 0.3, -0.12, 0.26); p.quadraticCurveTo(-0.28, 0.08, -0.55, 0.08); });
  },
  tulip(p, r) {
    const c = r.pick([['#ff9a8a', '#e23a4a', '#8a1024'], ['#fff0a0', '#f7c02e', '#b0700c'], ['#f7c8f0', '#c25ab4', '#5f1c60'], ['#ffd2b0', '#f07a3c', '#94340e']]);
    line(p, '#4a8a34', 0.09, () => { p.moveTo(0, 0.2); p.quadraticCurveTo(0.08, 0.8, -0.05, 1.35); }); leaf(p, 0, 1.3, -1.05, 1.25, 0.2); leaf(p, -0.02, 1.32, -2.1, 1.15, 0.2);
    const f = shade(p, ...c, -0.2, -0.5);
    for (const k of [-1, 1]) blob(p, f, () => { p.moveTo(0, 0.3); p.bezierCurveTo(k * 0.75, 0.25, k * 0.62, -0.4, k * 0.52, -0.85); p.bezierCurveTo(k * 0.28, -0.62, 0, -0.4, 0, 0.3); });
    blob(p, f, () => { p.moveTo(0, 0.32); p.bezierCurveTo(-0.5, 0.1, -0.42, -0.5, 0, -0.98); p.bezierCurveTo(0.42, -0.5, 0.5, 0.1, 0, 0.32); });
    line(p, 'rgba(80,0,20,.25)', 0.02, () => { for (const k of [-0.16, 0, 0.16]) { p.moveTo(k * 0.4, 0.25); p.quadraticCurveTo(k * 1.6, -0.3, k * 0.5, -0.8); } });
  },
  sunflower(p) {
    petals(p, 18, 0.35, 1.05, 0.17, '#e89a12', 0.17); petals(p, 18, 0.35, 0.98, 0.15, '#ffc928'); dot(p, 0, 0, 0.44, shade(p, '#8a5424', '#4a2a10', '#1c0c04'));
    for (let i = 0; i < 90; i++) { const a = i * 2.39996; const q = Math.sqrt(i / 90) * 0.4; dot(p, Math.cos(a) * q, Math.sin(a) * q, 0.017, i > 55 ? '#c98a2c' : '#2a1406'); }
  },
  gerbera(p, r) {
    const c = r.pick([['#ff8ab4', '#e0447c'], ['#ffb27a', '#f0662a'], ['#fff6ea', '#f0d8c8'], ['#d89af0', '#8a4ac0']]); petals(p, 26, 0.18, 1, 0.1, c[1], 0.12); petals(p, 26, 0.18, 0.92, 0.09, c[0]);
    petals(p, 16, 0.1, 0.42, 0.06, c[1]); dot(p, 0, 0, 0.2, '#3a2410'); for (let i = 0; i < 22; i++) dot(p, Math.cos(i * 2.4) * 0.17, Math.sin(i * 2.4) * 0.17, 0.02, '#f7d060');
  },
  poppy(p) {
    for (let i = 0; i < 5; i++) {
      p.save(); p.rotate((i / 5) * TAU);
      blob(p, shade(p, '#ff9a6a', '#e63a1e', '#8a1408', 0.5, 0), () => { p.moveTo(0, 0); p.bezierCurveTo(0.35, -0.75, 1.1, -0.65, 1, 0); p.bezierCurveTo(1.1, 0.65, 0.35, 0.75, 0, 0); });
      line(p, 'rgba(110,10,0,.25)', 0.015, () => { for (let k = -3; k <= 3; k++) { p.moveTo(0.12, k * 0.02); p.quadraticCurveTo(0.5, k * 0.08, 0.92, k * 0.13); } }); p.restore();
    }
    dot(p, 0, 0, 0.17, '#20262a'); for (let i = 0; i < 20; i++) dot(p, Math.cos((i / 20) * TAU) * 0.25, Math.sin((i / 20) * TAU) * 0.25, 0.025, '#14161a');
  },
  wheat(p) {
    line(p, '#c08a2a', 0.05, () => { p.moveTo(0, 1.4); p.quadraticCurveTo(0.1, 0.4, 0, -0.8); });
    for (let i = 0; i < 9; i++) for (const k of [-1, 1]) {
      p.save(); p.translate(k * 0.03, -0.85 + i * 0.15); p.rotate(-Math.PI / 2 + k * 0.55); line(p, 'rgba(230,180,80,.8)', 0.014, () => { p.moveTo(0.2, 0); p.lineTo(0.62, k * 0.06); });
      blob(p, i % 2 ? '#f0c050' : '#dca034', () => p.ellipse(0.13, 0, 0.16, 0.065, 0, 0, TAU)); p.restore();
    }
  },
  butterfly(p, r) {
    const c = r.pick([['#ffb03a', '#d0481a'], ['#7ad0f0', '#1c6aa8'], ['#fff2a0', '#e0b020']]);
    for (const k of [-1, 1]) {
      p.save(); p.scale(k, 1);
      blob(p, shade(p, c[0], c[0], c[1], 0.4, -0.3, 1.1), () => { p.moveTo(0.03, -0.1); p.bezierCurveTo(0.3, -0.95, 1.1, -0.9, 0.98, -0.3); p.bezierCurveTo(0.9, 0, 0.4, 0.05, 0.03, 0.02); });
      blob(p, shade(p, c[0], c[0], c[1], 0.3, 0.3, 0.9), () => { p.moveTo(0.03, 0); p.bezierCurveTo(0.5, 0, 0.85, 0.2, 0.65, 0.62); p.bezierCurveTo(0.45, 0.9, 0.15, 0.6, 0.03, 0.12); });
      dot(p, 0.72, -0.45, 0.11, '#1c1410'); dot(p, 0.73, -0.46, 0.04, '#fff'); dot(p, 0.48, 0.42, 0.08, '#1c1410');
      line(p, '#1c1410', 0.02, () => { p.moveTo(0.03, -0.3); p.quadraticCurveTo(0.12, -0.6, 0.25, -0.72); }); p.restore();
    }
    blob(p, '#1c1410', () => p.ellipse(0, 0, 0.06, 0.38, 0, 0, TAU));
  },
};
const BIG = ['orange', 'strawberry', 'fish', 'cheese', 'tomato', 'sunflower', 'apple', 'fish', 'poppy', 'grapes', 'orange', 'pear', 'gerbera', 'lemon', 'aubergine', 'fish'];
const SMALL = ['cherries', 'tulip', 'lemon', 'gerbera', 'pea', 'carrot', 'corn', 'mushroom', 'apple', 'tulip', 'wheat', 'strawberry', 'butterfly', 'tomato', 'pear', 'butterfly'];

// Seen from below: across the canvas runs the length of the hall, from top to bottom the vault from one side to the other.
export function harvest(size = 2048) {
  const c = document.createElement('canvas'); c.width = c.height = size; const p = c.getContext('2d'); const r = makeRng(20711); const S = size; const sky = p.createLinearGradient(0, 0, 0, S);
  for (const [k, h] of [[0, '#17607a'], [0.2, '#3fa0b0'], [0.38, '#f2c86a'], [0.5, '#fbe9b4'], [0.62, '#f0a56a'], [0.8, '#c2527a'], [1, '#4a2a6a']]) sky.addColorStop(k, h); p.fillStyle = sky;
  p.fillRect(0, 0, S, S);
  const put = (name, x, y, q, a) => { p.save(); p.translate(x, y); p.rotate(a); p.scale(q, q); PAINTERS[name](p, r); p.restore(); };
  // Rays of light from the ridge, then a bed of large leaves, then fruit and flowers from large to small, each with a soft shadow under it.
  p.save(); p.globalAlpha = 0.1; p.fillStyle = '#fff';
  for (let i = 0; i < 26; i++) {
    const x = r.range(0, S); const w = r.range(20, 90); p.beginPath(); p.moveTo(x, S / 2); p.lineTo(x - w * 2 + r.range(-200, 200), i % 2 ? 0 : S); p.lineTo(x + w * 2, i % 2 ? 0 : S); p.fill();
  }
  p.restore();
  for (let i = 0; i < 90; i++) {
    const side = i % 2; const y = side ? r.range(0, S * 0.36) : r.range(S * 0.64, S); p.save(); p.translate(r.range(-60, S), y); const q = r.range(90, 230);
    const [a, b] = r.pick([['#4f9a3a', '#1c5a34'], ['#2f8a6a', '#0f4a44'], ['#8ab23a', '#3a6a1c'], ['#c2a83a', '#7a5a14'], ['#3a7a9a', '#143f5f']]); leaf(p, 0, 0, r.range(0, TAU), q, q * 0.36, a, b);
    p.restore();
  }
  const spots = [];
  const lay = (list, n, q0, q1, gap) => {
    for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
      const q = r.range(q0, q1); const x = r.range(-q * 0.3, S + q * 0.3); const y = r.range(-q * 0.2, S + q * 0.2); if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < (s.q + q) * gap)) continue;
      spots.push({ x, y, q }); const g = p.createRadialGradient(x + q * 0.12, y + q * 0.16, q * 0.5, x + q * 0.12, y + q * 0.16, q * 1.35); g.addColorStop(0, 'rgba(20,10,30,.5)');
      g.addColorStop(1, 'rgba(20,10,30,0)'); p.fillStyle = g; p.fillRect(x - q * 1.4, y - q * 1.4, q * 2.8, q * 2.8);
      put(list[i % list.length], x, y, q, r.range(-0.7, 0.7) + (y < S / 2 ? 0 : Math.PI)); i++;
    }
  };
  lay(BIG, 44, 105, 185, 0.82); lay(SMALL, 90, 48, 92, 0.72); lay(SMALL, 70, 26, 44, 0.8); p.globalAlpha = 0.55;
  for (let i = 0; i < 260; i++) dot(p, r.range(0, S), r.range(0, S), r.range(1.5, 5), r.pick(['#fff', '#ffe9a0', '#ffd0d8']));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
