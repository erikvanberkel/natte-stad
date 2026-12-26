// How high the roof of a house is at a place inside its outline. The slopes are those of render/roofs.js, without chimneys and dormers.
import { side } from './shape.js';

export function roofTop(b, x, z) {
  const P = b.poly; const n = P.length; const y = b.y + b.h; if (b.roof === 'saw') return y + 1.4; if (b.roof === 'flat' || b.style === 'shed') return y;
  const deep = (i) => { const s = side(P[i], P[(i + 1) % n]); return Math.max(0, (P[i][0] - x) * s.nx + (P[i][1] - z) * s.nz); }; // how far in from side i
  const least = (keep) => P.reduce((m, _, i) => (keep(i) ? Math.min(m, deep(i)) : m), 99);
  if (b.roof === 'mansard') return y + Math.min(2.7, (least((i) => b.walls[i] !== 'party') * 2.7) / 0.85);
  const canal = b.style === 'canal'; const house = b.style === 'house';
  if ((b.roof === 'gable' || house) && n === 4) { const first = (b.front + (canal ? 1 : 0)) % 4; const wide = canal && side(P[b.front], P[(b.front + 1) % n]).len > 7.4; return y + Math.min(deep(first), deep((first + 2) % 4)) * (canal ? (wide ? 1.05 : 1.3) : house ? 0.98 : 0.75); }
  return y + (canal ? Math.min(4.2, least(() => true) * 1.05) : Math.min(3.6, least(() => true) * 0.85));
}
