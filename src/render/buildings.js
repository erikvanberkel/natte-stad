// Houses, towers and sheds.

const FAC = {
  brick: [2.7, 3.3, 0.44, 0.52], house: [3.2, 3.2, 0.5, 0.46], glass: [1.6, 3.6, 0.88, 0.76],
  concrete: [3.1, 3.4, 0.6, 0.48], plinth: [4.2, 4, 0.86, 0.66],
};

const ROOFS = [0x9c4a30, 0x7a3a2a, 0x4a4543, 0xb0583a, 0x5c4038];
export function building(g, b, rng) {
  const fac = FAC[b.style];
  const o = { color: b.color, fac, seed: b.shop && b.style === 'plinth' ? -1 - (b.seed % 50) : (b.seed % 97) + 1, rough: b.style === 'glass' ? 0.35 : 0.9, metal: b.style === 'glass' ? 0.35 : 0, top: 0x4d5052 };
  if (b.style === 'shed') return shed(g, b, o);
  let y = b.y;
  let h = b.h;
  if (b.style === 'plinth') {
    g.box(b.x, y, b.z, b.w, Math.min(h, 4.2), b.d, { ...o, fac: [4.2, 4.2, 0.86, 0.66] });
    if (h > 4.2) g.box(b.x, y + 4.2, b.z, b.w, h - 4.2, b.d, { ...o, fac: FAC.concrete, seed: Math.abs(o.seed) });
    g.box(b.x, y + 4.0, b.z, b.w + 0.5, 0.28, b.d + 0.5, { color: 0x2c3033, under: true });
  } else if (b.shop) {
    g.box(b.x, y, b.z, b.w, 4, b.d, { ...o, color: 0x33373a, fac: FAC.plinth, seed: -1 - (b.seed % 50) });
    g.box(b.x, y + 3.9, b.z, b.w + 0.7, 0.2, b.d + 0.7, { color: 0x24282b, under: true });
    y += 4; h -= 4;
    g.box(b.x, y, b.z, b.w, h, b.d, o);
  } else {
    g.box(b.x, y, b.z, b.w, h, b.d, o);
    if (b.style === 'house') {
      const s = b.door === 'n' ? -1 : 1;
      g.box(b.x - 2, y, b.z + s * (b.d / 2 + 0.04), 1.05, 2.3, 0.1, { color: [0x2f5d50, 0x7a1f22, 0x20344a, 0xc9a23a][b.seed % 4], rough: 0.4 });
      g.box(b.x - 2, y + 2.35, b.z + s * (b.d / 2 + 0.35), 1.5, 0.12, 0.8, { color: 0xd8d2c4, under: true });
    }
  }
  const top = b.y + b.h;
  if (b.roof === 'gable') {
    const r = { color: ROOFS[b.seed % ROOFS.length], rough: 0.7 };
    const rh = b.style === 'house' ? 3.1 : Math.min(b.w, b.d) * 0.34;
    g.gable(b.x, top, b.z, b.w, b.d, rh, b.ridge, r, { color: b.color, rough: 0.9 });
    if (b.seed % 3) { const cx = b.x + b.w * 0.28; g.box(cx, top + rh * 0.4, b.z + (b.ridge === 'x' ? 0 : b.d * 0.2), 0.8, rh * 0.9, 0.8, { color: 0x5d3f38 }); }
  } else if (b.y + b.h < 140) {
    const t = 0.4; const c = { color: b.style === 'glass' ? 0x2c3338 : 0x6a6a66 };
    g.box(b.x, top, b.z + b.d / 2 - t / 2, b.w, 0.8, t, c); g.box(b.x, top, b.z - b.d / 2 + t / 2, b.w, 0.8, t, c);
    g.box(b.x + b.w / 2 - t / 2, top, b.z, t, 0.8, b.d, c); g.box(b.x - b.w / 2 + t / 2, top, b.z, t, 0.8, b.d, c);
    if (b.w > 9) { g.box(b.x + rng.range(-0.2, 0.2) * b.w, top, b.z + rng.range(-0.2, 0.2) * b.d, 3.4, 2.4, 2.8, { color: 0x7c8182 }); g.cyl(b.x - b.w * 0.25, top, b.z + b.d * 0.2, 0.7, 0.7, 1.3, 8, { color: 0x9a9c9b, metal: 0.6, rough: 0.4 }); }
    if (top > 55) { g.beam([b.x, top, b.z], [b.x, top + 9, b.z], 0.25, { color: 0x8a8f93 }); g.ball(b.x, top + 9.2, b.z, 0.35, { color: 0xff2a1a, glow: -4 }, 1, 0); }
  }
}
function shed(g, b, o) {
  o = { ...o, fac: undefined, rough: 0.6, metal: 0.25 };
  g.box(b.x, b.y, b.z, b.w, b.h, b.d, o);
  // Ribbed cladding, a door on each street side and a saw-tooth roof.
  for (let x = -b.w / 2 + 1; x < b.w / 2; x += 2) for (const s of [-1, 1]) g.box(b.x + x, 0.1, b.z + s * (b.d / 2 + 0.05), 0.18, b.h - 0.3, 0.12, { ...o, shade: 0.8 });
  for (let z = -b.d / 2 + 1; z < b.d / 2; z += 2) for (const s of [-1, 1]) g.box(b.x + s * (b.w / 2 + 0.05), 0.1, b.z + z, 0.12, b.h - 0.3, 0.18, { ...o, shade: 0.8 });
  for (const s of [-1, 1]) g.box(b.x, 0.12, b.z + s * (b.d / 2 + 0.12), Math.min(7, b.w * 0.4), Math.min(5, b.h * 0.65), 0.16, { color: 0xb9b4a8, rough: 0.5 });
  const n = Math.max(2, Math.round(b.w / 9)); const w = b.w / n;
  for (let k = 0; k < n; k++) {
    const x0 = b.x - b.w / 2 + k * w; const y = b.y + b.h; const z0 = b.z - b.d / 2; const z1 = b.z + b.d / 2;
    g.quad([x0, y + 2.4, z1], [x0 + w, y, z1], [x0 + w, y, z0], [x0, y + 2.4, z0], { color: 0x565b5d, rough: 0.5, metal: 0.3 });
    g.quad([x0, y, z0], [x0, y, z1], [x0, y + 2.4, z1], [x0, y + 2.4, z0], { color: 0xffffff, fac: [2.4, 2.4, 0.9, 0.7], seed: 5 + k }, [[0, 0], [b.d, 0], [b.d, 2.4], [0, 2.4]]);
    g.tri([x0, y, z1], [x0 + w, y, z1], [x0, y + 2.4, z1], o); g.tri([x0 + w, y, z0], [x0, y, z0], [x0, y + 2.4, z0], o);
  }
}
