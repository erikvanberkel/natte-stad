// The city map, drawn from the same outlines the streets are built from.
import { WORLD } from './world/layout.js';
import { Grid, contours } from './world/fields.js';

export const SCALE = 2; // pixels per metre
export const FIELD = '#33503f'; // the country round the city
const PLOT = { park: '#3d6a4c', spriet: '#3d6a4c', rondeel: '#3d6a4c', zuid: '#40594a', oud: '#46585a', haven: '#525e61', depot: '#525e61', teil: '#566265' };
const PLACES = [
  ['De Vette Meeuw', 104, 236], ["Fenna's workshop", -122, -134], ['Terminal', -290, 186], ['HavenBrein', 88, 160], ['Centraal', -22, -438], ['De Teil', 318, 388], ['Fireworks depot', 362, 138], ['Houseboat', -100, 50],
  ['De Spriet', -388, -202], ['The Dice', 175, -152], ['Sint-Druppel', 84, -334], ['Stadswacht', -142, -214], ['Oude Kerk', -240, -194], ['Markthal', 101, -242], ['Sterplein', 216, -234],
];

export function cityMap(city) {
  const c = document.createElement('canvas'); c.width = city.W * SCALE; c.height = city.H * SCALE; const x = c.getContext('2d'); x.setTransform(SCALE, 0, 0, SCALE, -WORLD.minX * SCALE, -WORLD.minZ * SCALE);
  const shape = (pts, color) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fillStyle = color; x.fill(); };
  const line = (pts, width, color, closed = false) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); if (closed) x.closePath(); x.lineWidth = width; x.strokeStyle = color; x.stroke(); };
  x.lineJoin = 'round'; x.fillStyle = FIELD; x.fillRect(WORLD.minX, WORLD.minZ, city.W, city.H);
  for (const l of city.rim) line(l, 5, '#294234');
  // The paved quays between the streets and the river.
  const quay = new Grid(WORLD); const { w, h, v } = quay; for (let k = 0; k < v.length; k++) { const i = k % w; const j = (k - i) / w; v[k] = i === 0 || j === 0 || i === w - 1 || j === h - 1 ? -0.01 : Math.min(17 - city.front.v[k], 26 - city.land.v[k]); }
  for (const l of contours(quay)) if (l.pts.length > 40) shape(l.pts, '#5a686c');
  for (const b of city.blocks) shape(b.outline, PLOT[b.kind] ?? '#4d5d61');
  shape(city.terminal, PLOT.haven);
  for (const p of city.yards) shape(p.poly, p.kind === 'parking' ? '#5b676b' : '#5a6a6c');
  // Both banks together are one outline: where the first leaves the map, the second comes back in.
  const shore = contours(city.wet); shape(shore.filter((l) => !l.closed).flatMap((l) => l.pts), '#274c5c'); for (const l of shore) if (l.closed) shape(l.pts, '#274c5c');
  for (const p of city.landmarks) if (p.kind === 'pond') { x.beginPath(); x.ellipse(p.x, p.z, p.rx, p.rz, 0, 0, 7); x.fillStyle = '#274c5c'; x.fill(); }
  for (const p of city.paths) line(p.pts, p.w, '#7f927f');
  x.fillStyle = '#4c7a58'; for (const t of city.trees) if (city.front.at(t.x, t.z) > 1) { x.beginPath(); x.arc(t.x, t.z, 1.7 * t.s, 0, 7); x.fill(); }
  // Streets, the wide ones on top.
  const order = ['track', 'small', 'main', 'tram']; const streets = [...city.streets].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  for (const s of streets) if (s.kind !== 'track') line(s.path.pts, (s.half + s.walk) * 2, '#6b787c', s.closed);
  for (const s of streets) line(s.path.pts, s.half * 2, { track: '#5d6a6d', small: '#c4c0b4', main: '#dcd7c9', tram: '#ece6d6' }[s.kind], s.closed);
  line(city.tram.path.pts, 1.6, '#c98a34');
  for (const o of city.colliders) if (o.poly && o.kind === 'building') shape(o.poly, '#303d43');
  for (const o of city.containers) if (!o.y) { x.save(); x.translate(o.x, o.z); x.rotate(-o.yaw); x.fillStyle = `#${o.color.toString(16).padStart(6, '0')}`; x.fillRect(-1.2, -6, 2.4, 12); x.restore(); }
  return c;
}

// Names of streets and places. They stay off the small map, which turns with the camera.
export function cityNames(city, x) {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '600 9px Bahnschrift, "Arial Narrow", sans-serif'; 
  // Room for a name of w metres: clear of junctions, bridges and the names of places.
  const free = (p, w) => Math.abs(p.z) > 80 && city.nodes.every((n) => Math.hypot(n.x - p.x, n.z - p.z) > w / 2 + 7) && PLACES.every(([t, a, b]) => [-0.5, -0.25, 0, 0.25, 0.5].every((f) => Math.abs(p.x + p.dx * w * f - a) > t.length * 4.9 + 5 || Math.abs(p.z + p.dz * w * f - b) > 16));
  for (const s of city.streets) {
    if (s.kind === 'track' || s.closed || s.path.len < 90) continue; const w = s.name.length * 5;
    // The clear stretch nearest to where the name should be: the middle, unless the plan says otherwise.
    const spots = Array.from({ length: 49 }, (_, i) => (s.label ?? 0.5) + ((i % 2 ? 1 : -1) * Math.ceil(i / 2)) / 52).filter((f) => f > 0.02 && f < 0.98); const at = spots.map((f) => s.path.at(f * s.path.len)).find((p) => free(p, w)); if (!at) continue;
    let a = Math.atan2(at.dz, at.dx); if (Math.abs(a) > Math.PI / 2) a += Math.PI; x.save(); x.translate(at.x, at.z); x.rotate(a); x.fillStyle = '#28343a'; x.fillText(s.name, 0, 0.5); x.restore();
  }
  x.font = '600 19px Bahnschrift, "Arial Narrow", sans-serif'; x.lineWidth = 5; x.strokeStyle = '#10181d'; x.fillStyle = '#f4efe2';
  for (const [t, a, b] of PLACES) { x.strokeText(t, a, b); x.fillText(t, a, b); }
}
