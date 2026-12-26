// Everything that passers-by, officers and guards can wear, in one mesh. A person puts on parts of it by number;
// the rest shrinks to nothing. Colours, cloth and build differ per person, so few of them look alike.
import { armAt, ARMS, CHEST, FOOT, HAND, LEGS, LOOSE, rest, smooth, TOE, weighLeg, weighOne, weighSleeve, weighTrunk } from './bones.js';
import { curve, heightOf, lay, pattern, shoePoint, sleevePoint, solePoint, TAU, trousers, trunkAt, trunkPoint, tube } from './cut.js';
import { LOW, NECKLINE, QUILT, SPLIT } from './fabric.js';
import { gear } from './gear.js';
import { HAND_AXES, hands } from './hand.js';
import { beanie, cap, ear, glasses, hairStyles, head, headField, helmet, morphs, onHead, plainHair, skull } from './head.js';
import { bump, drape, foldedHood, hoodPoint, onCoat, sleeveFold, turnTo } from './raincoat.js';
import { noise } from './relief.js';
import { FACE, Field, reach, Sheets } from './sheets.js';

// ---- which part is which ----
// Option 8 stands for anything from 1 up, 9 for anything from 2 up and 10 for anything from 3 up; 9 of the parts that everybody has is for far away.
export const G = { top: 1, sleeves: 2, legs: 3, shoes: 4, tail: 5, hair: 6, hat: 7, eyes: 8, bag: 9, neck: 10, vest: 11, held: 12, far: 13, badge: 14, skirt: 15 };
export const TOP = { jacket: 1, parka: 2, coat: 3, hoodie: 4, suit: 5, puffer: 6, vested: 7 }; export const LEGWEAR = { trousers: 1, skirt: 2, wide: 3 }; export const SHOES = { trainers: 1, boots: 2, shoes: 3 };
export const HAT = { hoodUp: 1, hoodDown: 2, beanie: 3, cap: 4, helmet: 5 }; export const BAG = { pack: 1, tote: 2, padded: 3 }; export const NECK = { shirt: 1, open: 2, collar: 3, scarf: 4 };
// Colour slots. The one after it is the second colour of a map.
export const S = { skin: 0, hair: 1, top: 2, trim: 3, legs: 4, fade: 5, sole: 6, metal: 7, brolly: 8, dark: 9, bag: 10, neck: 11, hat: 12, vest: 13, silver: 14, sleeve: 15, band: 16, shoes: 17, laces: 18, skirt: 19, inner: 20 };
// Cloth that differs per person: numbers from 64 on are looked up in the row.
const CLOTH = { top: 64, sleeves: 65, legs: 66, plain: 67 };
// Every head is a mix of these: a man's, an old one, a full one, one with a big nose, one with a broad nose and full lips, a broad, a square and a long one. All but the first two can go either way.
const FACES = [{ man: 1, nose: 1.1, long: 1.06 }, { old: 1, cheeks: 1.08, lips: 0.8, nose: 1.06, full: 0.5 }, { full: 2.2, jaw: 1.06, neck: 1.06, chin: 0.94 }, { nose: 1.3, hook: 1 }, { broad: 1.3, lips: 1.3, nose: 0.92, cheeks: 1.1 }, { wide: 1.06, cheeks: 1.1 }, { jaw: 1.1, chin: 1.2, brow: 1.8 }, { long: 1.06, cheeks: 0.9 }];
const SLEEVE_END = 0.545; const CAP = 0.044; const DEG = Math.PI / 180; const { sin, cos, max, min, abs, sqrt } = Math; const hollow = (h) => 1 - 0.45 * smooth(-0.001, -0.013, h);
const at = (rows) => { const c = curve(rows); return (s) => c(s, 1); };

const ARMHOLE = { normal: [0.052, 1.452, 0.05, 0.16, 1.398, 0.052], thick: [0.055, 1.455, 0.058, 0.165, 1.4, 0.062] };
// All of them share their shoulders, so that the same sleeves fit.
const UPPER = [[1.4, 0.16, 0.105, 0.112], [1.34, 0.179, 0.122, 0.119], [1.26, 0.188, 0.135, 0.119]];
const CUTS = {
  jacket: { folds: 1.5, rows: [...UPPER, [1.18, 0.185, 0.133, 0.114], [1.08, 0.179, 0.126, 0.112], [0.98, 0.183, 0.128, 0.126], [0.92, 0.186, 0.13, 0.134], [0.87, 0.182, 0.126, 0.132]] },
  parka: { folds: 1.5, long: true, rows: [...UPPER, [1.18, 0.186, 0.138, 0.115], [1.08, 0.177, 0.128, 0.109], [1.04, 0.176, 0.126, 0.111], [0.98, 0.187, 0.133, 0.127], [0.88, 0.201, 0.143, 0.145], [0.78, 0.21, 0.15, 0.153], [0.68, 0.214, 0.154, 0.157]] },
  coat: { folds: 1.2, pipes: 0.8, long: true, rows: [...UPPER, [1.18, 0.185, 0.134, 0.113], [1.08, 0.18, 0.126, 0.11], [0.98, 0.19, 0.13, 0.13], [0.88, 0.202, 0.14, 0.146], [0.75, 0.215, 0.152, 0.157], [0.6, 0.229, 0.166, 0.171], [0.5, 0.238, 0.175, 0.18]] },
  hoodie: { folds: 1.7, rows: [...UPPER, [1.18, 0.184, 0.133, 0.114], [1.08, 0.18, 0.129, 0.114], [0.98, 0.185, 0.131, 0.13], [0.94, 0.184, 0.128, 0.132], [0.92, 0.173, 0.118, 0.124], [0.89, 0.169, 0.114, 0.121]] },
  suit: { folds: 0.8, long: true, rows: [...UPPER, [1.18, 0.179, 0.126, 0.109], [1.08, 0.169, 0.115, 0.104], [0.98, 0.174, 0.117, 0.118], [0.9, 0.181, 0.123, 0.13], [0.8, 0.187, 0.129, 0.136]] },
  puffer: { folds: 0.4, puff: 0.013, rows: [[1.4, 0.17, 0.116, 0.124], [1.34, 0.192, 0.137, 0.135], [1.26, 0.205, 0.152, 0.136], [1.18, 0.203, 0.152, 0.131], [1.08, 0.199, 0.147, 0.13], [0.98, 0.201, 0.146, 0.142], [0.92, 0.196, 0.14, 0.144], [0.88, 0.178, 0.122, 0.129]] },
};
const SLEEVES = { normal: at([[0, 0.044], [0.035, 0.0495], [0.09, 0.0545], [0.2, 0.0555], [0.285, 0.0535], [0.4, 0.0475], [0.5, 0.042], [0.545, 0.0405]]), thick: at([[0, 0.055], [0.035, 0.066], [0.09, 0.075], [0.2, 0.074], [0.285, 0.07], [0.4, 0.065], [0.5, 0.06], [0.53, 0.05], [0.545, 0.045]]) };
const quilt = (d) => Math.sqrt(abs(sin((d / QUILT) * Math.PI))) - 0.6;

export function wardrobe(L) {
  const s = new Sheets(); const upper = (loose) => (w, x, y, z) => weighTrunk(w, x, y, z, loose);
  // ---- tops ----
  const cutOut = (name) => { const thick = name === 'puffer'; return pattern({ rows: CUTS[name].rows, shoulder: thick ? ARMHOLE.thick : ARMHOLE.normal, sleeve: thick ? SLEEVES.thick : SLEEVES.normal, soft: 0.06, nape: [1.449, 0.046] }); };
  const hang = (name) => { const c = CUTS[name]; const low = LOW[name]; return (a, y) => drape(a, y, c.folds, c.pipes ?? 0, 1.6) + (c.puff ? c.puff * quilt(y - low) * (0.75 + 0.25 * noise((a / TAU) * 14, y * 20, 14)) : 0) + 0.003 * smooth(0.05, 0.02, abs(turnTo(a, 0))) * smooth(1.45, 1.35, y); };
  const armpit = (d, y) => 1 - 0.4 * Math.exp(-max(0, d) / 0.03) * smooth(1.42, 1.34, y);
  const SEWN = 0.009; // further in than for Sjaan: the lines of these grids lie further apart
  for (const name in CUTS) {
    const c = CUTS[name]; const low = LOW[name]; const p = cutOut(name); const fold = hang(name);
    s.add(56, 44, (u, v, o) => {
      const q = min(1, v * 1.05); trunkPoint(p, u, q, o, fold, { low, split: SPLIT, sewn: SEWN, cells: [1 / 56, 1.05 / 44] }); o.ao *= armpit(p.arm(o.x, o.y, o.z), o.y) * (0.7 + 0.3 * smooth(0.02, 0.12, v)) * hollow(o.fold);
      if (v * 1.05 > 1) { o.x *= 0.86; o.z = (o.z + 0.02) * 0.86 - 0.02; o.y += 0.012; o.ao = 0.22; } // the hem turns in: nobody looks up into it
    }, upper(c.long ? LOOSE : 0), { group: G.top, option: TOP[name], slot: S.top, layer: CLOTH.top, over: c.long ? 1 : 2 }, { flip: true, steps: [1, 2, 0], rough: 2, hem: 2 }); // any coarser, and the sleeves would come loose from it
  }
  vested(s, L, cutOut('jacket'), hang('jacket'), upper(0), SEWN);
  // ---- sleeves ----
  const wrist = [...armAt(SLEEVE_END)];
  for (const [option, name, puff] of [[1, 'jacket', 0], [2, 'puffer', 0.01]]) {
    const p = cutOut(name); const N = 40; const fold = (a, q) => (puff ? puff * quilt(q + 0.02) + sleeveFold(a, q) * 0.35 : sleeveFold(a, q) * 0.85);
    s.add(20, N, (u, v, o) => {
      const j = Math.round(v * N); const q = sleevePoint(p, u, min(j, N - 2), N - 2, o, fold, SLEEVE_END, -0.0008); o.u = u * 0.5 + (option - 1) * 0.5; o.v = (q + CAP) / (SLEEVE_END + CAP); o.ao *= armpit(p.trunk(o.x, o.y, o.z), o.y) * hollow(o.fold * 1.2);
      if (j > N - 2) { const k = 0.75; o.ao = 0.2; o.x = wrist[0] + (o.x - wrist[0]) * k; o.y = wrist[1] + (o.y - wrist[1]) * k; o.z = wrist[2] + (o.z - wrist[2]) * k; }
    }, weighSleeve, { group: G.sleeves, option, slot: S.sleeve, layer: CLOTH.sleeves }, { mirror: true, flip: true, steps: [1, 2, 0], rough: [2, 4], hem: 2 });
  }
  // ---- legs ----
  const knee = (a, y) => 0.0045 * noise((a / TAU) * 6, y * 13, 6) * smooth(0.95, 0.75, y) + 0.005 * (bump((y - 0.5 - 0.02 * sin(a)) / 0.02) + bump((y - 0.45 + 0.015 * sin(a + 1)) / 0.018) - 0.5) * smooth(0.62, 0.55, y) * smooth(0.38, 0.44, y) + 0.006 * smooth(0.2, 0.1, y) * (bump((y - 0.13 - 0.01 * sin(a * 2)) / 0.013) + bump((y - 0.085 + 0.012 * sin(a)) / 0.012) - 0.4);
  const hips = [[1.05, 0.1, 0.03, 0.05], [0.97, 0.118, 0.042, 0.066], [0.91, 0.143, 0.063, 0.092], [0.85, 0.16, 0.076, 0.108], [0.76, 0.166, 0.082, 0.105]];
  for (const [option, leg, low, fold] of [
    [LEGWEAR.trousers, [[1.05, 0.06, -0.012, 0.05], [0.94, 0.074, -0.011, 0.064], [0.85, 0.084, -0.009, 0.082], [0.7, 0.089, -0.004, 0.079], [0.5, 0.092, 0.002, 0.064], [0.3, 0.093, -0.014, 0.058], [0.12, 0.093, -0.018, 0.0545], [0.04, 0.093, -0.014, 0.058]], 0.052, knee],
    [LEGWEAR.wide, [[1.05, 0.06, -0.012, 0.05], [0.94, 0.074, -0.011, 0.064], [0.85, 0.085, -0.009, 0.084], [0.7, 0.092, -0.004, 0.088], [0.5, 0.093, 0.002, 0.079], [0.3, 0.093, -0.012, 0.076], [0.12, 0.093, -0.012, 0.079], [0.04, 0.093, -0.01, 0.082]], 0.045, knee],
    [LEGWEAR.skirt, [[1.05, 0.06, -0.012, 0.05], [0.94, 0.074, -0.011, 0.062], [0.85, 0.083, -0.01, 0.075], [0.7, 0.088, -0.006, 0.067], [0.52, 0.092, 0.002, 0.052], [0.44, 0.093, -0.002, 0.049], [0.32, 0.093, -0.02, 0.0535], [0.2, 0.093, -0.022, 0.041], [0.12, 0.093, -0.018, 0.0355], [0.04, 0.093, -0.014, 0.037]], 0.05, null],
  ]) { const f = trousers({ rows: option === LEGWEAR.skirt ? hips.map(([y, ...r]) => [y, ...r.map((q) => q * 0.86)]) : hips, leg }); s.add(20, 40, (u, v, o) => { f(u, 1.01 - (1.01 - low) * v, o, fold); o.ao = 1 - 0.4 * smooth(0.93, 0.86, v) * smooth(0.6, 1, v) - 0.45 * smooth(0.72, 0.86, o.y); }, weighLeg, { group: G.legs, option, slot: S.legs, layer: CLOTH.legs }, { mirror: true, flip: true, steps: [1, 2, 0], rough: [2, 4] }); } // with fewer sides the heel would come through
  const BELOW = 0.89; // as far down as a short jacket reaches, the skirt under it stays with the hips as well
  const SKIRT = curve([[1.02, 0.136, 0.078, 0.084], [0.95, 0.152, 0.088, 0.106], [0.88, 0.164, 0.1, 0.118], [0.82, 0.18, 0.117, 0.133], [0.7, 0.194, 0.132, 0.146], [0.54, 0.21, 0.15, 0.164]]);
  for (const [option, high] of [[1, 1.01], [2, 0.76]]) s.add(48, 20, (u, v, o) => { const q = min(1, v * 1.06); const y = high - (high - 0.54) * q; const a = u * TAU; const h = drape(a, y - 0.03, 0.5, 1.25) * smooth(1, 0.8, y); const r = SKIRT(y, 1) + h; const d = (cos(a) > 0 ? SKIRT(y, 2) : SKIRT(y, 3)) + h; o.x = sin(a) * r; o.z = -0.015 + cos(a) * d; o.y = y; o.ao = hollow(h); o.v = v; if (v * 1.06 > 1) { o.x *= 0.86; o.z *= 0.86; o.y += 0.01; o.ao = 0.2; } }, upper(option === 1 ? BELOW : LOOSE), { group: G.skirt, option, slot: S.skirt, layer: L.skirt, over: option === 1 ? 2 : 1 }, { flip: true, steps: [option, 2, 0], rough: 2 });

  shoes(s, L); hands(s, { group: 0, option: 0, slot: S.skin, layer: L.skin }, 8, 12); neck(s, L, cutOut('jacket'), cutOut('suit')); bags(s, L, cutOut('puffer'));
  lapels(s, cutOut('suit'), { group: G.top, option: TOP.suit, slot: S.top, layer: CLOTH.plain }, { low: 1.12, wide: 0.078, open: 0.042 }); lapels(s, cutOut('coat'), { group: G.top, option: TOP.coat, slot: S.top, layer: CLOTH.plain }, { low: 1.16, wide: 0.092, open: 0.044 });

  // ---- heads: one shape, bent into everybody's own by the shader ----
  const base = headField({}); const grid = { nu: 56, nv: 44 }; const from = s.count; const part = { group: 0, option: 0, slot: S.skin }; head(s, base, { ...part, option: FACE[1], layer: L.skin }, grid); const skin = skull(base);
  ear(s, { ...part, layer: L.skin }, { nu: 16, nv: 10, steps: [1, 2, 0] }); hairStyles(s, skin, { group: G.hair, option: 0, slot: S.hair, layer: L.hair }, { group: G.tail, option: 0, slot: S.hair, layer: L.hair }); glasses(s, skin, { group: G.eyes, option: 1, slot: S.dark, layer: L.shell });
  // The neck of a jumper or a shirt, which an open coat shows.
  s.add(24, 8, (u, v, o) => {
    const a = u * TAU; const inside = v < 0.2; const band = smooth(0.55, 0.2, v); const r = inside ? 0.058 + 0.04 * v : 0.0665 + 0.004 * bump((v - 0.38) / 0.16) + 0.03 * smooth(0.5, 1, v) * (0.55 + 0.45 * cos(a)); o.x = sin(a) * r * 1.04; o.z = -0.024 + cos(a) * r; o.y = 1.476 + 0.024 * band - (inside ? 0.004 : 0) - 0.05 * smooth(0.5, 1, v) - 0.016 * cos(a) * (0.6 + v); o.ao = (inside ? 0.5 : 0.95) - 0.35 * smooth(0.6, 1, v); o.u = u * 2; o.v = v * 0.3;
  }, (w, x, y, z) => weighTrunk(w, x, y, z, 0), { group: G.neck, option: 9, slot: S.inner, layer: L.knit }, { flip: true, steps: [1, 2, 0] });
  const hat = { group: G.hat, slot: S.hat, layer: L.plain }; beanie(s, skin, { ...hat, option: HAT.beanie, layer: L.knit }); cap(s, skin, { ...hat, option: HAT.cap }, { group: G.badge, option: 1, slot: S.silver, layer: L.metal, band: S.band }); helmet(s, skin, { ...hat, option: HAT.helmet, slot: S.band, layer: L.shell }, { ...hat, option: HAT.helmet, slot: S.dark, layer: L.shell }, { ...hat, option: HAT.helmet, slot: S.silver, layer: L.shell });
  const hood = { group: G.hat, slot: S.top, layer: CLOTH.plain }; const jacket = cutOut('jacket'); const seat = heightOf(jacket.trunk);
  s.add(64, 48, (u, v, o) => { const w = (v * 48 - 4) / 44; hoodPoint(u, abs(w) * (w < 0 ? 0.4 : 1), o, { inside: w < 0 ? 0.012 * min(1, -w * 22) : 0, seat }); o.u = 0.02 + u * 0.46; o.v = 0.04 + 0.34 * abs(w); o.ao = (0.62 + 0.38 * smooth(1.45, 1.56, o.y)) * (w < 0 ? 0.45 : 1); }, onHead, { ...hood, option: HAT.hoodUp, layer: CLOTH.sleeves }, { closed: false, flip: true, steps: [2, 4, 0], rough: 4 });
  // The dark inside of a hood that is up.
  s.add(32, 8, (u, v, o) => { hoodPoint(u, 0.03 + v * 0.5, o, { inside: 0.012 }); o.ao = 0.4 - 0.3 * v; }, onHead, { ...hood, option: HAT.hoodUp }, { closed: false, steps: [1, 2, 0] });
  s.add(40, 22, (u, v, o) => { if (foldedHood(u, v, o, jacket.both, 0)) o.ao *= 0.6; }, onCoat, { ...hood, option: HAT.hoodDown }, { closed: false, steps: [1, 2, 0] });
  gear(s, L, G); simple(s, L, base, skin, cutOut, hang, upper);
  return { sheets: s, faces: { from, ...morphs(FACES, grid) } };
}

// ---- an officer's jacket with a hi-vis vest over it ----
// Both are one sheet. Its lines run along the edges of the vest, which stands off a little, so nothing can poke through.
function vested(s, L, p, fold, weigh, sewn) {
  const RISE = 0.16; const THICK = 0.006; const cloth = { [S.top]: [CLOTH.top, LOW.uniform], [S.vest]: [L.vest, LOW.vest] }; const mid = p.middle;
  // Heights h are slopes in radians above the neckline, and below it metres divided by RISE. The arm holes run beside the sleeves: turn and height all the way round.
  const [mx, my, nx, ny] = p.seam; const rim = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; const d = [ny * sin(a), -nx * sin(a), cos(a)]; const c = [mx - nx * 0.014, my - ny * 0.014, mid]; const t = reach(p.trunk, ...c, ...d, 0.17); const [x, y, z] = c.map((q, k) => q + d[k] * t); rim.push([Math.atan2(x, z - mid), y > NECKLINE ? Math.atan2(y - NECKLINE, Math.hypot(x, z - mid)) : (y - NECKLINE) / RISE]); }
  const a0 = min(...rim.map((q) => q[0])); const a1 = max(...rim.map((q) => q[0])); const tip = (a) => rim.find((q) => q[0] === a)[1]; const half = (up) => { const rows = rim.filter(([a, h]) => a === a0 || a === a1 || h > tip(a0) + ((tip(a1) - tip(a0)) * (a - a0)) / (a1 - a0) === up).sort((q, r) => q[0] - r[0]); return curve(rows); };
  const upper = half(true); const lower = half(false); const neckline = [curve([[0, 0.62], [22, 0.84], [48, 1.06], [90, 1.17]]), curve([[0, 1.02], [48, 1.12], [90, 1.17]])];
  // Columns meet both ends of the arm holes. Rows, from the neck down: jacket, vest over the shoulders, arm hole, vest, jacket, and a hem that turns in.
  const turns = curve([[0, 0], [10 / 32, a0], [22 / 32, a1], [1, Math.PI]]); const steps = [[0, 1.27, S.top], [4, 'neck', S.top], [6, 'neck', S.vest], [14, 'upper', S.vest], [16, 'upper', S.top], [20, 'lower', S.top], [22, 'lower', S.vest], [38, (LOW.vest - NECKLINE) / RISE, S.vest], [40, (LOW.vest - NECKLINE) / RISE, S.top], [44, (LOW.uniform - NECKLINE) / RISE, S.top], [46, (LOW.uniform - NECKLINE) / RISE, S.top]];
  s.add(64, 46, (u, v, o) => {
    const j = Math.round(v * 46); const k = u * 2; const a = Math.round(k * 32) % 32 === 0 ? k * Math.PI : k < 1 ? turns(k, 1) : TAU - turns(2 - k, 1); const side = min(a, TAU - a); const open = side > a0 + 1e-4 && side < a1 - 1e-4; const line = { neck: neckline[side > Math.PI / 2 ? 1 : 0](min(side, Math.PI - side) / DEG, 1), upper: open ? upper(side, 1) : tip(side < 1.6 ? a0 : a1), lower: open ? lower(side, 1) : tip(side < 1.6 ? a0 : a1) };
    let i = 0; while (i < steps.length - 2 && j > steps[i + 1][0]) i++; const [j0, h0, s0] = steps[i]; const [j1, h1, s1] = steps[i + 1]; const at = (h) => line[h] ?? h; const h = at(h0) + ((at(h1) - at(h0)) * (j - j0)) / (j1 - j0);
    // Between two pieces lies a line that has the height of the jacket and the colour of the vest.
    const edge = s0 !== s1 && j === j0 + 1; const hole = j > 14 && j < 22 && !open; const over = !edge && (j < j1 ? s0 : s1) === S.vest || hole; o.slot = edge || over ? S.vest : S.top; if (hole) o.slot = S.top;
    trunkAt(p, a, max(0, h), NECKLINE + min(0, h) * RISE, o, (t, y, q) => fold(t, y, q) + (over ? THICK : 0), sewn); const [layer, low] = cloth[o.slot]; o.layer = layer; o.u = a / TAU; o.v = h > 0 ? SPLIT * (1 - h / 1.27) : SPLIT + ((-h * RISE) / (NECKLINE - low)) * (1 - SPLIT); o.ao *= edge ? 0.45 : hollow(o.fold - (over ? THICK : 0)) * (0.7 + 0.3 * smooth(0, 6, j));
    if (j === 46) { o.x *= 0.86; o.z = (o.z - mid) * 0.86 + mid; o.y += 0.012; o.ao = 0.22; }
  }, weigh, { group: G.top, option: TOP.vested, slot: S.top, layer: CLOTH.top, over: 2 }, { flip: true, steps: [1, 2, 0], rough: 2 });
  // The words on the back stand on a panel of their own. It takes them from the map of the vest that it lies on.
  s.add(16, 8, (u, v, o) => { const a = Math.PI + (u - 0.5) * 1.26; const y = 1.2735 - 0.133 * v; const edge = min(u, 1 - u, v, 1 - v) < 1e-6; trunkAt(p, a, 0, y, o, (t, q, k) => fold(t, q, k) + THICK + (edge ? 0.0035 : 0.006), sewn); o.u = a / TAU; o.v = SPLIT + ((NECKLINE - y) / (NECKLINE - LOW.vest)) * (1 - SPLIT); o.ao *= edge ? 0.7 : hollow(o.fold - THICK); }, weigh, { group: G.top, option: TOP.vested, slot: S.bag, layer: L.vest, over: 2 }, { closed: false, flip: true, steps: [1, 2, 0], rough: 2 });
}

// ---- shoes ----
function shoes(s, L) {
  const X = 0.093; const side = (x) => (x < 0 ? LEGS : 0); const weigh = (w, x, y, z) => (y > 0.1 ? weighLeg(w, x, y, z) : w.clear().hinge(FOOT + side(x), FOOT + side(x), TOE + side(x), (z - 0.06) / 0.09));
  const low = new Field().cone(0, 0.13, -0.022, 0.038, 0, 0.075, -0.024, 0.036, 0.02).ball(0, 0.05, -0.05, 0.032, 0.04, 0.038, 0.03).cone(0, 0.085, 0, 0.034, 0.002, 0.05, 0.085, 0.034, 0.035).ball(0.003, 0.038, 0.115, 0.041, 0.028, 0.058, 0.035).ball(-0.004, 0.034, 0.13, 0.034, 0.024, 0.052, 0.03).ball(0, 0.035, 0.03, 0.032, 0.028, 0.08, 0.025);
  const high = new Field().cone(0, 0.24, -0.02, 0.05, 0, 0.13, -0.022, 0.044, 0.02).cone(0, 0.13, -0.022, 0.044, 0, 0.09, -0.024, 0.042, 0.02).ball(0, 0.052, -0.05, 0.035, 0.044, 0.042, 0.03).cone(0, 0.09, 0, 0.038, 0.002, 0.052, 0.088, 0.037, 0.035).ball(0.003, 0.04, 0.115, 0.043, 0.031, 0.06, 0.035).ball(-0.004, 0.034, 0.128, 0.036, 0.027, 0.054, 0.03).ball(0, 0.036, 0.03, 0.034, 0.03, 0.082, 0.025);
  for (const [option, f, top, sole, slot] of [[SHOES.trainers, low, 0.115, 0.03, S.sole], [SHOES.boots, high, 0.225, 0.03, S.dark], [SHOES.shoes, low, 0.1, 0.016, S.dark]]) {
    const tag = { group: G.shoes, option, slot: S.shoes, layer: L.leather };
    s.add(16, 24, (u, t, o) => { const v = o.v = t < 5 / 6 ? t * 1.104 : 0.92 + (t - 5 / 6) * 0.48; shoePoint((x, y, z) => f.at(x, y, z), u, v, o, { top, tip: 0.128 }); // the lines are chosen so that the toe stays round when most of them are left out
      const l = abs(o.x); if (option !== SHOES.shoes && o.z > 0 && o.z < 0.09 && o.y > 0.06 && l < 0.022) { o.y += 0.0025 * max(0, sin(o.z * 380)); } o.z += 0.014 * smooth(-0.03, -0.06, o.z) * smooth(0.065, 0.1, o.y); o.x += X; // the heel leans inwards, away from the trouser leg
      o.ao = (0.65 + 0.35 * smooth(0.02, 0.06, o.y)) * (v < 0.04 ? 0.4 : 1); if (option !== SHOES.boots) o.v = max(v, 0.33); }, weigh, tag, { mirror: true, flip: true, steps: [1, 2, 0], rough: [2, 4] });
    s.add(20, 6, (u, v, o) => { solePoint((x, y, z) => f.at(x, y, z), u, v, o, { high: sole, rim: option === SHOES.shoes ? 0.001 : 0.0035 }); o.x += X; o.ao = v < 0.35 ? 0.75 : 0.92; }, weigh, { ...tag, slot, layer: L.plain }, { mirror: true, steps: [1, [2, 1], 0], rough: [2, 1] });
  }
}

// ---- round the neck ----
function neck(s, L, jacket, suit) {
  const onNeck = (w, x, y, z) => onHead(w, x * 0.8, y, z); const mid = jacket.middle; const ground = heightOf(jacket.trunk);
  // A stand-up collar, open at the throat.
  s.add(32, 8, (u, v, o) => {
    const a = (13 + 334 * u) * DEG; const c = cos(a); const n = sin(a); const inside = v > 0.6; const h = inside ? 1 - (v - 0.6) / 0.4 : v / 0.6; const end = smooth(0, 0.045, min(u, 1 - u)); const wide = 0.09 - 0.01 * smooth(0.2, -1, c); const r = wide - 0.006 * sin(h * 1.7) + 0.002 * sin(a * 5 + 1) * h + 0.007 * (1 - end) * h - (inside ? 0.0065 * smooth(0, 0.04, min(u, 1 - u)) : 0);
    const low = ground(n * wide, mid + c * wide) - 0.007; const top = 1.507 - 0.03 * c; o.x = n * r; o.z = mid + c * r; o.y = low + (top - low) * h * (0.8 + 0.2 * end); o.ao = inside ? 0.3 + 0.4 * h : 0.7 + 0.3 * smooth(0, 0.5, h); o.v = 0.05;
  }, onNeck, { group: G.neck, option: NECK.collar, slot: S.top, layer: CLOTH.plain }, { closed: false, steps: [1, 2, 0] });
  // A scarf: a thick loop, with one end down the front.
  s.add(40, 16, (u, v, o) => { const a = u * TAU; const q = v * TAU; const r = 0.09 + 0.006 * sin(a * 3); const t = 0.026 - 0.008 * abs(sin(q * 1.5 - a * 0.5 + 0.4)) ** 6 + 0.003 * sin(a * 7 + q) + 0.004 * sin(a * 3 - q); o.x = sin(a) * (r + cos(q) * t); o.z = -0.018 + cos(a) * (r * 1.02 + cos(q) * t); o.y = 1.492 - 0.016 * cos(a) + sin(q) * (t + 0.012) + 0.008 * sin(a * 2 + 0.6); o.ao = (0.55 + 0.45 * smooth(-0.6, 0.6, cos(q)) * smooth(-1, 0, sin(q) + 0.4)) * (1 - 0.5 * abs(sin(q * 1.5 - a * 0.5 + 0.4)) ** 6); o.u = u * 3; o.v = v; }, onNeck, { group: G.neck, option: NECK.scarf, slot: S.neck, layer: L.knit }, { steps: [1, 2, 4] });
  const end = curve([[0, 0.03, 1.475, 0.075], [0.25, 0.042, 1.4, 0.104], [0.55, 0.047, 1.3, 0.125], [1, 0.05, 1.14, 0.13]]);
  tube(s, 10, 12, (v) => [end(v, 1), end(v, 2), end(v, 3)], (v, a) => (0.034 + 0.006 * v) * Math.hypot(sin(a), cos(a) * 0.3) * (v > 0.97 ? 0.6 : 1), weighOne(CHEST), { group: G.neck, option: NECK.scarf, slot: S.neck, layer: L.knit }, { steps: [1, 2, 0] });
  // A shirt collar, folded over all the way round to two points at the throat and tucked into the jacket behind. Between the points its band closes at the throat, under the knot of a tie that lies on the shirt.
  const under = heightOf(suit.trunk); const profile = curve([[0, 0.0655, 0], [0.3, 0.066, 1], [0.4, 0.069, 1.05], [0.5, 0.0715, 0.95], [1, 0.079, 0]]);
  for (const q of [1, -1]) s.add(10, 14, (u, v, o) => {
    const a = (4 + 176 * v) * DEG; const point = max(0, 1 - v / 0.24); const n = sin(a); const c = cos(a); const r = profile(u, 1) + (0.004 * point - 0.009 * smooth(0.3, 0.6, v)) * u; const top = 1.488 + 0.034 * smooth(0, 0.75, v); const x = n * r * 1.02 + 0.017 * point * smooth(0.35, 0.9, u); const z = mid - 0.003 + c * r;
    const back = 0.03 * smooth(0.3, 0.7, v); const low = u < 0.3 ? 1.436 + 0.016 * v : max(top - 0.03 - 0.027 * point - back, under(n * 0.079, mid + c * 0.079) + 0.003 - 0.3 * back); o.x = q * x; o.z = z; o.y = low + (top - low) * profile(u, 2); o.ao = u < 0.3 ? 0.5 : 1;
  }, onNeck, { group: G.neck, option: NECK.shirt, slot: S.trim, layer: L.plain }, { closed: false, flip: q < 0, steps: [1, 2, 0] });
  s.add(6, 2, (u, v, o) => { const a = (u - 0.5) * 80 * DEG; o.x = sin(a) * 0.0668; o.z = mid - 0.003 + cos(a) * 0.0668; o.y = 1.487 - 0.065 * v; o.ao = 0.75; }, onNeck, { group: G.neck, option: NECK.shirt, slot: S.trim, layer: L.plain }, { closed: false, flip: true, steps: [1, 2, 0] });
  const line = curve([[0, 1.484, 0.012], [1, 1.479, 0.0155], [2, 1.464, 0.0142], [3, 1.4465, 0.0108], [4, 1.443, 0.009], [5, 1.43, 0.0115], [8, 1.35, 0.0165], [11, 1.265, 0.0215], [16.5, 1.135, 0.028], [18, 1.1, 0.003]]); const KNOT = [0.054, 0.055, 0.0605, 0.0665, 0.065];
  const tie = curve(Array.from({ length: 19 }, (_, k) => { const y = line(k, 1); return [k / 18, y, k < 5 ? mid + KNOT[k] : lay(suit.trunk, { x: 0, y, z: mid + reach(suit.trunk, 0, y, mid, 0, 0, 1, 0.3) }, 0.011).z, line(k, 2)]; }));
  tube(s, 8, 18, (v) => [0, tie(v, 1), tie(v, 2)], (v, a) => tie(v, 3) * Math.hypot(sin(a), cos(a) * (v < 0.2 ? 0.75 : 0.24)), weighOne(CHEST), { group: G.neck, option: NECK.shirt, slot: S.neck, layer: L.plain }, { steps: [1, 2, 0], rough: 2 });
}
// The collar and lapels of a suit or a coat: round the neck they stand up, highest at the nape, and fold over, down the front they lie on the chest as far as the first button.
function lapels(s, p, tag, { low, wide, open }) {
  const mid = p.middle; const ground = heightOf(p.trunk); const top = 1.424; const width = curve([[0, 0.012], [0.16, 0.017], [0.3, 0.026], [0.4, 0.043], [0.44, 0.036], [0.48, wide], [0.6, wide * 0.97], [0.8, wide * 0.62], [1, 0.012]]);
  for (const q of [1, -1]) s.add(8, 40, (u, v, o) => {
    // The line that it folds along, and which way the cloth goes from there.
    const f = min(1, v / 0.42); const a = (180 - 146 * f) * DEG; const n = sin(a); const c = cos(a); const d = min(1, max(0, (v - 0.42) / 0.58)); const y = top - (top - low) * d; const way = smooth(0.3, 0.52, v); const r = 0.073 + 0.009 * smooth(0.5, 1, f);
    const x0 = d > 0 ? 0.005 + open * (1 - d) ** 0.85 : n * r; const z0 = mid + c * r; o.x = x0; o.z = d > 0 ? mid + reach(p.trunk, x0, y, mid, 0, 0, 1, 0.3) : z0; o.y = d > 0 ? y : ground(x0, z0);
    const k = [0, 0.03, 0.2, 0.4, 0.6, 0.8, 1, 1][Math.round(u * 8) - 1] ?? -0.12; const w = width(v, 1) * k; let ex = n * (1 - way) + 0.96 * way; let ey = -0.35 * (1 - way) + 0.24 * way; const ez = c * (1 - way) - 0.12 * way; const l = Math.hypot(ex, ey, ez); ex /= l; ey /= l; o.x += ex * w; o.y += ey * w; o.z += (ez / l) * w;
    const stand = 0.011 * (1 - smooth(0.25, 0.5, v)); const i = Math.round(u * 8); lay(p.trunk, o, i === 0 ? -0.008 : i === 8 ? 0.002 : (i < 3 ? 0.012 : 0.0085) + stand * (1 - k) ** 1.5); const nape = i ? max(0, 1.507 - o.y) * smooth(0.83, 0.25, c) * (1 - k) : 0; // the line it folds along is level round the back of the neck
    o.y += nape; o.z += 0.2 * nape; o.x *= q; o.ao = i === 0 ? 0.35 : i === 8 ? 0.6 : 1; o.v = 0.02; o.u = u * 0.2;
  }, (w, x, y, z) => weighTrunk(w, x, y, z, 0), tag, { closed: false, flip: q > 0, steps: [1, 2, 0] });
}

// ---- bags ----
function bags(s, L, thick) {
  const pack = { group: G.bag, option: BAG.pack, slot: S.bag, layer: L.pack }; const box = (r) => (a) => 1 / (abs(cos(a)) ** r + abs(sin(a)) ** r) ** (1 / r); const square = box(4);
  s.add(32, 24, (u, v, o) => { const a = u * TAU; const q = v * 2 - 1; const end = (1 - abs(q) ** 6) ** (1 / 3); const y = 1.2 + q * 0.215; const d = 0.075 + 0.025 * smooth(0.5, -0.7, q); o.x = sin(a) * square(a) * 0.142 * end; o.z = -0.215 - 0.5 * (0.02 * (1 - q)) - cos(a + Math.PI) * square(a) * d * end * -1; o.y = y; o.z = min(-0.135, o.z); o.ao = 0.75 + 0.25 * smooth(-0.14, -0.2, o.z); o.u = u; o.v = 1 - v; }, weighOne(CHEST), pack, { flip: true, steps: [1, 2, 4] });
  // Straps lie on the coat: from the pack over the shoulder, down the chest and back under the arm.
  const coat = pattern({ rows: CUTS.parka.rows, shoulder: ARMHOLE.normal, sleeve: SLEEVES.normal, nape: [1.449, 0.046] }); const mid = coat.middle; const on = (x, y, z, dx, dy, dz) => { const t = reach(coat.trunk, x, y, z, dx, dy, dz, 0.4); return [x + dx * t, y + dy * t, z + dz * t]; };
  const strap = curve([on(0.085, 1.36, mid, 0, 0, -1), on(0.088, 1.43, mid, 0, 0, -1), on(0.092, 1.3, mid, 0, 1, 0), on(0.098, 1.44, mid, 0, 0, 1), on(0.112, 1.34, mid, 0, 0, 1), on(0.126, 1.24, mid, 0, 0, 1), on(0, 1.15, mid, 0.8, 0, 0.6), on(0, 1.09, mid, 1, 0, -0.05), on(0, 1.06, mid, 0.72, 0, -0.69), on(0.09, 1.04, mid, 0, 0, -1)].map((q, i) => [i / 9, ...q]));
  for (const q of [1, -1]) s.add(6, 32, (u, v, o) => {
    const top = u <= 0.5; const wide = (top ? u * 2 : 2 - u * 2) - 0.5; const at = (t) => [strap(t, 1), strap(t, 2), strap(t, 3)]; const p = at(v); const a = at(max(0, v - 0.01)); const b = at(min(1, v + 0.01)); const t = b.map((k, i) => k - a[i]); const out = [p[0] * 0.6, v > 0.1 && v < 0.35 ? 0.12 : 0, p[2] - mid];
    const w = [out[1] * t[2] - out[2] * t[1], out[2] * t[0] - out[0] * t[2], out[0] * t[1] - out[1] * t[0]]; const l = Math.hypot(...w) || 1; const half = 0.038 - 0.016 * smooth(0.5, 0.62, v); o.x = p[0] + (w[0] / l) * wide * half; o.y = p[1] + (w[1] / l) * wide * half; o.z = p[2] + (w[2] / l) * wide * half; lay(coat.trunk, o, top ? 0.012 : 0.001, 3); o.x *= q; o.ao = top ? 1 : 0.4;
  }, (w, x, y, z) => weighTrunk(w, x, y, z, 0), { ...pack, slot: S.dark, layer: L.plain }, { steps: [1, [3, 2], 0], rough: [3, 4], flip: q > 0 });
  // A big canvas bag on the shoulder: thick at the bottom, pressed flat at the top, where it opens. Its handles run up the cloth, in front of the armpit and behind it, and over the shoulder; on a padded jacket they lie further out.
  const tote = { group: G.bag, option: 9, slot: S.bag, layer: L.tote }; const X = 0.245;
  s.add(32, 24, (u, v, o) => {
    const a = -u * TAU; const y = min(1, v / 0.92); const end = v < 0.1 ? sqrt(1 - (1 - v / 0.1) ** 2) : 1; const into = max(0, (v - 0.92) / 0.08); const n = (0.005 * noise(u * 9, v * 2.4 + 3, 9) + 0.004 * noise(u * 21, v * 3, 21)) * smooth(0, 0.3, v);
    const z = sin(a) * square(a) * (0.93 + 0.07 * end); o.z = -0.02 + z * (0.15 + 0.03 * y); o.x = X + cos(a) * square(a) * ((0.05 - 0.036 * smooth(0.25, 1, y)) * end - 0.006 * into) + n + 0.012 * sin(y * 3) * (1 - z * z); o.y = 0.69 + 0.34 * y - 0.05 * into - 0.018 * y * (1 - z * z) + 0.02 * (1 - end);
    o.ao = into ? 0.25 : 0.72 + 0.28 * smooth(0.22, 0.27, o.x); o.u = u; o.v = 1 - y;
  }, (w) => weighTrunk(w, 0, 1.0, 0, 0), tote, { steps: [1, 2, 4] });
  for (const [option, cloth, lift] of [[BAG.tote, coat, 0.011], [BAG.padded, thick, 0.014]]) for (const q of [1, -1]) {
    const top = 0.122 + q * 0.008; const line = curve([[X + q * 0.018, 0.9, 0.06], [X + q * 0.015, 1.02, 0.062], [0.222 + q * 0.008, 1.2, 0.075], [top + 0.012, 1.38, 0.1], [top, 1.5, mid], [top + 0.012, 1.38, -0.14], [0.222 + q * 0.008, 1.2, -0.11], [X + q * 0.015, 1.02, -0.102], [X + q * 0.018, 0.9, -0.1]].map((p, i) => [i / 8, ...p]));
    const lies = (v) => { const o = { x: line(v, 1), y: line(v, 2), z: line(v, 3) }; const f = o.y > 1.3 ? cloth.both : cloth.trunk; if (o.y > 1.1) lay(f, o, lift + max(0, f(o.x, o.y, o.z) - lift) * smooth(1.36, 1.2, o.y), 3); return [o.x, o.y, o.z]; };
    const moves = (w, x, y, z) => { const o = { x, y, z }; const held = smooth(1.12, 1.3, y); if (held) lay(cloth.trunk, o, 0, 1); return weighTrunk(w, min(x, 0.13) * (1 - held) + o.x * held, o.y, o.z, 0); }; // as the cloth under it does
    tube(s, 6, 32, lies, () => 0.0062, moves, { ...tote, option, slot: S.dark, layer: L.plain }, { steps: [1, 2, 0], rough: [2, 4] });
  }
}

// ---- far away, in mirrors and in shadows: a few plain shapes, each standing for several kinds ----
function simple(s, L, base, skin, cutOut, hang, upper) {
  const far = { flip: true, steps: [0, 0, 1] }; const both = { ...far, mirror: true }; const all = { group: 0, option: 9 }; const jacket = cutOut('jacket');
  head(s, base, { ...all, option: 10, slot: S.skin, layer: L.skin }, { nu: 14, nv: 12, steps: far.steps }); plainHair(s, skin, { group: G.hair, option: 8, slot: S.hair, layer: L.hair }, { group: G.tail, option: 8, slot: S.hair, layer: L.hair }, far.steps); beanie(s, skin, { group: G.hat, option: 10, slot: S.hat, layer: L.plain }, { nu: 12, nv: 6, steps: far.steps });
  s.add(12, 8, (u, v, o) => { hoodPoint(u, v, o); o.ao = 0.8; }, onHead, { group: G.hat, option: HAT.hoodUp, slot: S.top, layer: CLOTH.plain }, { ...far, closed: false });
  for (const [option, name] of [[1, 'jacket'], [2, 'parka'], [3, 'coat']]) {
    const c = CUTS[name]; const p = cutOut(name); const fold = hang(name);
    s.add(14, 10, (u, v, o) => { trunkPoint(p, u, min(1, v * 1.11), o, fold, { low: LOW[name], split: SPLIT, sewn: -1 }); o.v = min(1, v * 1.11); o.ao = 0.85 * hollow(o.fold); if (!v) o.y += 0.025 * max(0, cos(u * TAU)); if (v > 0.99) { o.x *= 0.8; o.z *= 0.8; o.ao = 0.2; } }, upper(c.long ? LOOSE : 0), { group: G.far, option, slot: S.top, layer: CLOTH.top, over: c.long ? 1 : 2 }, far);
  }
  s.add(14, 6, (u, v, o) => { trunkPoint(jacket, u, 0.04 + 0.96 * v, o, () => 0.02, { low: LOW.vest, split: SPLIT, sewn: -1 }); o.v = 0.04 + 0.96 * v; }, upper(0), { group: G.vest, option: 1, slot: S.vest, layer: L.vest, over: 2 }, far);
  s.add(6, 9, (u, v, o) => { const q = sleevePoint(jacket, u, Math.round(v * 9), 9, o, null, SLEEVE_END); o.u = u * 0.5; o.v = (q + CAP) / (SLEEVE_END + CAP); o.ao = 0.85; }, weighSleeve, { group: G.sleeves, option: 8, slot: S.sleeve, layer: CLOTH.sleeves }, both);
  const leg = trousers({ rows: [[1.0, 0.13, 0.07, 0.08], [0.85, 0.16, 0.08, 0.108], [0.76, 0.166, 0.082, 0.105]], leg: [[1.0, 0.07, -0.012, 0.06], [0.85, 0.085, -0.009, 0.084], [0.5, 0.092, 0.002, 0.066], [0.3, 0.093, -0.013, 0.06], [0.05, 0.093, -0.014, 0.058]] }); s.add(6, 8, (u, v, o) => { leg(u, 0.98 - 0.92 * v, o); o.ao = 0.9 - 0.4 * smooth(0.72, 0.86, o.y); }, weighLeg, { group: G.legs, option: 8, slot: S.legs, layer: CLOTH.legs }, both);
  s.add(12, 2, (u, v, o) => { const a = u * TAU; o.x = sin(a) * (0.18 + 0.03 * v); o.z = -0.015 + cos(a) * (0.12 + 0.036 * v); o.y = 0.85 - 0.31 * v; o.ao = 0.85; }, upper(LOOSE), { group: G.skirt, option: 8, slot: S.skirt, layer: L.skirt, over: 1 }, far);
  const foot = new Field().cone(0, 0.13, -0.02, 0.045, 0, 0.06, -0.04, 0.045, 0.02).cone(0, 0.06, -0.03, 0.045, 0, 0.04, 0.11, 0.045, 0.04); s.add(6, 7, (u, v, o) => { shoePoint((x, y, z) => foot.at(x, y, z), u, v, o, { top: 0.12, tip: 0.128 }); o.x += 0.093; o.y = max(0, o.y - 0.008); o.ao = 0.8; }, (w, x, y, z) => weighOne(FOOT, FOOT + LEGS)(w, x, y, z), { ...all, slot: S.shoes, layer: L.leather }, both);
  const H = rest(HAND); const { down } = HAND_AXES; tube(s, 5, 3, (v) => H.map((q, i) => q + down[i] * (v * 0.17 - 0.02)), (v) => 0.03 * Math.sqrt(1 - 0.8 * (v - 0.4) ** 2) * (v > 0.99 ? 0.4 : 1), weighOne(HAND, HAND + ARMS), { ...all, slot: S.skin, layer: L.skin }, { mirror: true, steps: far.steps });
}
