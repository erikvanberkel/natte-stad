// Turns text in any font into outlines that can be cut from sheet metal: draws it once, large, and follows the edge of the ink.
const PX = 64; const PAD = 20; const H = Math.ceil(PX * 1.6); let pen = null; let next;
// Paper for a text of w pixels.
function paper(w) { pen.canvas.width = w; pen.canvas.height = H; next = new Int32Array(w * H * 2).fill(-1); }

// Leaves out points that lie within e of the line between their neighbours.
function thin(p, e) {
  const n = p.length; if (n < 8) return p; const keep = new Uint8Array(n); let far = 0; let best = 0; for (let i = 1; i < n; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > best) { best = d; far = i; } } keep[0] = keep[far] = 1; const todo = [[0, far], [far, n]];
  while (todo.length) { const [a, b] = todo.pop(); const [ax, ay] = p[a]; const [bx, by] = p[b % n]; const dx = bx - ax; const dy = by - ay; const l = Math.hypot(dx, dy) || 1; let m = 0; let k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * dy - (p[i][1] - ay) * dx) / l; if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; todo.push([a, k], [k, b]); } }
  return p.filter((_, i) => keep[i]);
}
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const holds = (p, [x, y]) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

// Between which sides of a cell the edge runs (0 top, 1 right, 2 bottom, 3 left), for every way in which its four corners can be inked; ink lies on the right.
const RUNS = [[], [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [2, 0], [0, 1, 2, 3], [2, 1], [1, 3], [1, 0], [0, 3], []];

// Returns { shapes: [{ outline, holes }], w, h }: the size of the ink; its middle lies at 0, 0 and capitals are one unit high.
export function trace(text, font) {
  if (!pen) { pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); paper(1100); }
  pen.font = font(PX); const W = Math.ceil(pen.measureText(text).width) + PAD * 2; if (W > pen.canvas.width) paper(W); else pen.clearRect(0, 0, W, H); pen.font = font(PX); pen.fillText(text, PAD, PX * 1.12);
  const d = pen.getImageData(0, 0, W, H).data; const ink = new Uint32Array(d.buffer); // of a pixel read as one number the highest bit says whether it is more than half inked
  // Every side of a cell is named by its first pixel, and whether it runs across (0) or down (1).
  const starts = [];
  for (let j = 0; j < H - 1; j++) for (let k = j * W, end = k + W - 1; k < end; k++) { const m = (ink[k] >>> 31) | ((ink[k + 1] >>> 31) << 1) | ((ink[k + W + 1] >>> 31) << 2) | ((ink[k + W] >>> 31) << 3); if (m === 0 || m === 15) continue; const side = [k * 2, k * 2 + 3, (k + W) * 2, k * 2 + 1]; const r = RUNS[m]; for (let q = 0; q < r.length; q += 2) { next[side[r[q]]] = side[r[q + 1]]; starts.push(side[r[q]]); } }
  const at = (id) => { const i = id >> 1; const down = id & 1; const p = d[i * 4 + 3] - 127.5; const q = d[(down ? i + W : i + 1) * 4 + 3] - 127.5; const t = p / (p - q); return [(i % W) + (down ? 0 : t), -Math.floor(i / W) - (down ? t : 0)]; };
  const loops = []; for (const first of starts) { if (next[first] < 0) continue; const loop = []; for (let id = first; next[id] >= 0;) { loop.push(at(id)); const to = next[id]; next[id] = -1; id = to; } const p = thin(loop, 0.3); if (p.length > 2 && Math.abs(area(p)) > 3) loops.push(p); }
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]; for (const l of loops) for (const [x, y] of l) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = 1 / (PX * 0.7); const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2; for (const l of loops) for (let i = 0; i < l.length; i++) l[i] = [(l[i][0] - cx) * k, (l[i][1] - cy) * k];
  const shapes = loops.filter((l) => area(l) > 0).map((outline) => ({ outline, holes: [] })); for (const l of loops) if (area(l) < 0) (shapes.filter((s) => holds(s.outline, l[0])).sort((p, q) => area(p.outline) - area(q.outline))[0] ?? shapes[0]).holes.push(l); return { shapes, w: (x1 - x0) * k, h: (y1 - y0) * k };
}
