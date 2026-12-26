// What of a shape is in the way of somebody who walks: everything between knee and shoulder, as a few boxes seen from above.
const LOW = 0.3; const HIGH = 1.55; const CELL = 0.1; const STEP = 0.045; // metres
const FIXED = { y: 0, hit: false }; // what is built in one piece with the city is never knocked over

// The same for something straight, from a to b ([x, z]) and that thick, between the heights y0 and y1, on ground that lies at `floor`. Null when it is in nobody's way.
export function slab(a, b, thick, y0, y1, floor = 0.12) {
  if (y1 < floor + LOW + 0.08 || y0 > floor + HIGH) return null; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.2) return null;
  return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, hx: l / 2, hz: thick / 2, yaw: Math.atan2(a[1] - b[1], b[0] - a[0]), top: y1 > floor + 2.05 ? 3 : y1, kind: 'thing', of: FIXED };
}

// g: the geometry of a thing, which stands at 0, 0. Gives boxes: the middle, half the size, and how high it reaches there.
export function bulk(g) {
  const p = g.attributes.position.array; const ix = g.index?.array; const n = ix ? ix.length : p.length / 3; const tops = new Map(); const key = (i, j) => (i + 512) * 1024 + j + 512; let a0 = 1e9; let a1 = -1e9; let b0 = 1e9; let b1 = -1e9;
  for (let t = 0; t < n; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => (ix ? ix[t + k] : t + k) * 3); const y0 = Math.min(p[a + 1], p[b + 1], p[c + 1]); const y1 = Math.max(p[a + 1], p[b + 1], p[c + 1]); if (y1 < LOW || y0 > HIGH) continue;
    // Dots all over the triangle, close enough together to leave no square out.
    const long = Math.max(Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]), Math.hypot(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2])); const m = Math.min(200, Math.ceil(long / STEP)) || 1;
    for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) {
      const q = u / m; const r = v / m; const y = p[a + 1] + (p[b + 1] - p[a + 1]) * q + (p[c + 1] - p[a + 1]) * r; if (y < LOW || y > HIGH) continue; const i = Math.floor((p[a] + (p[b] - p[a]) * q + (p[c] - p[a]) * r) / CELL); const j = Math.floor((p[a + 2] + (p[b + 2] - p[a + 2]) * q + (p[c + 2] - p[a + 2]) * r) / CELL);
      const k = key(i, j); if (!(tops.get(k) >= y)) tops.set(k, y); if (i < a0) a0 = i; if (i > a1) a1 = i; if (j < b0) b0 = j; if (j > b1) b1 = j;
    }
  }
  if (!tops.size) return [];
  // A closed thing is solid inside as well: whatever cannot be reached from outside belongs to it.
  const free = new Set(); const todo = [[a0 - 1, b0 - 1]]; while (todo.length) { const [i, j] = todo.pop(); const k = key(i, j); if (i < a0 - 1 || i > a1 + 1 || j < b0 - 1 || j > b1 + 1 || free.has(k) || tops.has(k)) continue; free.add(k); todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  const out = []; const done = new Set(); const full = (i, j) => i <= a1 && j <= b1 && !free.has(key(i, j)) && !done.has(key(i, j));
  for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
    if (!full(i, j)) continue; let w = 1; while (full(i + w, j)) w++; let d = 1; while (Array.from({ length: w }, (_, k) => full(i + k, j + d)).every(Boolean)) d++;
    let top = LOW; for (let u = 0; u < w; u++) for (let v = 0; v < d; v++) { const k = key(i + u, j + v); done.add(k); top = Math.max(top, tops.get(k) ?? 0); }
    out.push({ x: (i + w / 2) * CELL, z: (j + d / 2) * CELL, hx: (w * CELL) / 2, hz: (d * CELL) / 2, top: top > HIGH - 0.1 ? 3 : top });
  }
  return out;
}
