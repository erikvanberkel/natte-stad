// What is sewn into, printed on and pressed into the clothes of everybody but Sjaan: one map per piece of clothing.
import { noise, Relief } from './relief.js';
import { smooth } from './bones.js';

export const NECKLINE = 1.27; export const SPLIT = 0.24; // the shoulders take the first quarter of a map
export const LOW = { jacket: 0.87, parka: 0.68, coat: 0.5, hoodie: 0.89, suit: 0.8, puffer: 0.88, uniform: 0.87, vest: 0.93 }; // height of each hem
export const QUILT = 0.074; const CUFF = 0.589; const WAY = 0.96; const N = 512; const ROUND = 1.14; const { abs, max, min, sin, cos } = Math;
export const MAPS = ['jacket', 'parka', 'coat', 'hoodie', 'suit', 'puffer', 'uniform', 'sleeve', 'denim', 'trousers', 'knit', 'pack', 'vest', 'tote', 'shoe'];

export function crowdMaps() {
  const made = {}; const X = (deg) => (deg / 360) * ROUND;
  // A trunk: X turns degrees into metres round it, Y a height into metres from the neck, S a share of the shoulder.
  const trunk = (name, draw) => { const r = new Relief(N); const low = LOW[name]; const top = ((NECKLINE - low) / (1 - SPLIT)) * SPLIT; const p = r.part(0, 1, ROUND, top + NECKLINE - low); p.crumple(1.5, 0.12, 0.12, name.length); draw(p, (y) => top + NECKLINE - y, (t) => t * top, top + NECKLINE - low); made[name] = r; };
  const folds = (p, Y, low, k = 1, seed = 1) => { for (const [a, b, t] of [[95, 175, 0.95], [185, 265, -0.95], [15, 85, -1.05], [275, 345, 1.05]]) p.creases(6, X(a), Y(1.34), X(b), Y(1.08), { turn: t, play: 0.24, long: [0.12, 0.28], wide: [0.012, 0.021], high: [2.6 * k, 5.4 * k], seed: seed + a, soft: true }); p.creases(15, 0, Y(1.12), ROUND, Y(max(low + 0.03, 0.92)), { play: 0.22, long: [0.09, 0.22], wide: [0.011, 0.018], high: [2 * k, 4.6 * k], seed, soft: true }); }; // thin ones would look like scratches
  const zip = (p, y0, y1) => p.line([[0, y0], [0, y1]], 0.02, (d) => -1.6 * Math.exp(-((d / 0.003) ** 2)) + 1.1 * smooth(0.014, 0.011, d)).stitches([[0.017, y0], [0.017, y1]]).stitches([[-0.017, y0], [-0.017, y1]]);
  const sides = (p, y0, y1) => { for (const d of [90, 270]) p.seam([[X(d), y0], [X(d), y1]], { rows: [0.006] }); };
  const pocket = (p, x, y, w, h, flap = 0.3) => { p.flap(x - w / 2, y, x + w / 2, y + h, { r: 0.012, lift: 2.2 }); if (flap) p.flap(x - w / 2 - 0.004, y - 0.012, x + w / 2 + 0.004, y + h * flap, { r: 0.008, lift: 2.4 }).stud(x, y + h * flap - 0.014, 0.0065, 1.7); };

  trunk('jacket', (p, Y, S, end) => {
    folds(p, Y, LOW.jacket, 1, 3); sides(p, Y(1.24), end); zip(p, 0, end); p.seam([[X(97), Y(1.25)], [X(180), Y(1.235)], [X(263), Y(1.25)]]).seam([[X(20), Y(1.27)], [X(84), Y(1.25)]]).seam([[X(340), Y(1.27)], [X(276), Y(1.25)]]);
    for (const m of [1, -1]) { const x = X(m > 0 ? 50 : 310); p.line([[x - m * 0.03, Y(1.06)], [x + m * 0.03, Y(0.95)]], 0.016, (d) => 2 * smooth(0.012, 0.009, d) - 2.4 * Math.exp(-((d / 0.003) ** 2))); }
    p.each(0, end - 0.052, ROUND, end, (x) => 0.9 * sin(x * 700)).stitches([[0, end - 0.055], [ROUND, end - 0.055]], 1.2);
  });
  trunk('parka', (p, Y, S, end) => {
    folds(p, Y, LOW.parka, 1, 5); sides(p, Y(1.24), end); p.flap(-0.036, S(0.1), 0.036, end + 0.05, { r: 0.004, lift: 3, sewn: 0.007 }); for (let k = 0; k < 6; k++) p.stud(-0.014, Y(1.3 - k * 0.105), 0.0075, 2);
    for (const c of [50, 310]) pocket(p, X(c), Y(0.92), 0.17, 0.18); for (const c of [40, 320]) pocket(p, X(c), Y(1.24), 0.12, 0.12, 0.36);
    p.line([[0, Y(1.05)], [ROUND, Y(1.05)]], 0.02, (d) => 1.6 * Math.exp(-(((d - 0.008) / 0.005) ** 2)) - 2 * Math.exp(-((d / 0.004) ** 2))).creases(26, 0, Y(1.09), ROUND, Y(1.0), { turn: Math.PI / 2, play: 0.3, long: [0.05, 0.1], high: [1.6, 3.2], seed: 21 });
    p.each(X(96), 0, X(264), Y(1.24), (x, y) => 2.4 * smooth(Y(1.258), Y(1.262), y) * smooth(X(96), X(98), x) * smooth(X(264), X(262), x)).stitches([[0, end - 0.03], [ROUND, end - 0.03]]).seam([[X(180), Y(1.24)], [X(180), end]]);
  });
  trunk('coat', (p, Y, S, end) => {
    folds(p, Y, LOW.coat, 0.75, 7); sides(p, Y(1.24), end); 
    front(p, Y, 1.16); p.line([[0.012, Y(1.17)], [0.012, end]], 0.012, (d) => -1.6 * Math.exp(-((d / 0.003) ** 2))); for (const y of [1.1, 0.99, 0.88]) for (const q of [0.05, -0.05]) p.stud(q, Y(y), 0.0125, 2.8);
    for (const m of [1, -1]) { const x = X(m > 0 ? 54 : 306); p.flap(x - 0.08, Y(0.985), x + 0.08, Y(0.94), { r: 0.006, lift: 3 }); } p.seam([[X(180), Y(1.27)], [X(180), Y(0.8)]]).line([[X(180), Y(0.8)], [X(180), end]], 0.012, (d) => -3 * Math.exp(-((d / 0.004) ** 2)));
    p.flap(X(140), Y(1.07), X(220), Y(1.02), { r: 0.01, lift: 3 }).stud(X(145), Y(1.045), 0.011, 2.4).stud(X(215), Y(1.045), 0.011, 2.4);
  });
  trunk('hoodie', (p, Y, S, end) => {
    folds(p, Y, LOW.hoodie, 1.25, 9); p.creases(20, 0, Y(1.06), ROUND, Y(0.94), { play: 0.25, long: [0.08, 0.2], wide: [0.009, 0.016], high: [2, 4], seed: 33, soft: true });
    p.each(X(302), Y(1.08), X(418), Y(0.93), (x, y) => { const t = (y - Y(1.08)) / (Y(0.93) - Y(1.08)); const half = 0.1 + 0.072 * smooth(0, 0.62, t); const d = half - abs(x - X(360)); return 3 * smooth(-0.002, 0.003, d) * smooth(0, 0.03, t) - 1.2 * Math.exp(-(((d - 0.006) / 0.0022) ** 2)); });
    p.each(0, Y(0.935), ROUND, end, (x) => 1.3 * sin((x / ROUND) * 6.2832 * 110)).seam([[0, Y(0.937)], [ROUND, Y(0.937)]], { deep: 2.2, rows: [] }).text('GRACHT 7', X(360), Y(1.2), 0.052);
  });
  trunk('suit', (p, Y, S, end) => {
    folds(p, Y, LOW.suit, 0.55, 11); sides(p, Y(1.24), end); p.seam([[X(180), Y(1.27)], [X(180), end]]); // the shirt shows between the lapels
    front(p, Y, 1.12); p.line([[0.008, Y(1.12)], [0.008, end]], 0.012, (d) => -1.6 * Math.exp(-((d / 0.003) ** 2))); for (const y of [1.1, 1.01]) p.stud(-0.006, Y(y), 0.0095, 2.2);
    for (const m of [1, -1]) { const x = X(m > 0 ? 52 : 308); p.flap(x - 0.075, Y(0.965), x + 0.075, Y(0.92), { r: 0.008, lift: 2.6 }); } p.flap(X(36) - 0.045, Y(1.245), X(36) + 0.045, Y(1.225), { r: 0.003, lift: 1.8 }).line([[X(180), Y(0.93)], [X(180), end]], 0.012, (d) => -2.6 * Math.exp(-((d / 0.004) ** 2)));
  });
  trunk('puffer', (p, Y, S, end) => {
    quilts(p, ROUND, (k) => Y(LOW.puffer + k * QUILT), 9, 13); zip(p, 0, end); for (const m of [1, -1]) { const x = X(m > 0 ? 52 : 308); p.line([[x, Y(1.06)], [x + m * 0.02, Y(0.95)]], 0.01, (d) => -2.6 * Math.exp(-((d / 0.004) ** 2))); }
  });
  trunk('uniform', (p, Y, S, end) => {
    folds(p, Y, LOW.uniform, 0.85, 15); sides(p, Y(1.24), end); zip(p, 0, end); p.each(0, 0, ROUND, S(0.92), (x, y, k) => { p.map.ink[k] = 255; }).seam([[0, S(0.92)], [ROUND, S(0.92)]], { rows: [0.006] }); for (const c of [36, 324]) pocket(p, X(c), Y(1.21), 0.115, 0.13, 0.36);
    for (const c of [50, 310]) p.flap(X(c) - 0.07, Y(0.99), X(c) + 0.07, Y(0.955), { r: 0.005, lift: 2.4 }); p.stitches([[0, end - 0.03], [ROUND, end - 0.03]]).text('STADSWACHT', X(180), Y(1.2), 0.046);
  });
  // Sleeves: plain ones on the left half of the map, quilted ones on the right.
  { const r = new Relief(N); const a = r.part(0, 0.5, 0.36, CUFF); const S = (q) => q + 0.044;
    a.crumple(1.2, 0.09, 0.09, 3).creases(7, 0, S(0.02), 0.36, S(0.2), { turn: 1.2, play: 0.3, long: [0.08, 0.17], wide: [0.01, 0.016], high: [1.2, 2.6], seed: 7, soft: true }).creases(12, 0, S(0.2), 0.36, S(0.36), { play: 0.3, long: [0.07, 0.15], wide: [0.009, 0.015], high: [1.5, 3.2], seed: 8, soft: true }).creases(8, 0, S(0.42), 0.36, S(0.5), { play: 0.25, long: [0.06, 0.13], wide: [0.008, 0.013], high: [1.3, 2.8], seed: 9, soft: true }).seam([[0.2, S(0.05)], [0.2, S(0.54)]], { deep: 0.8, rows: [] }).stitches([[0, S(0.518)], [0.36, S(0.518)]], 0.8).flap(0.11, S(0.505), 0.2, S(0.532), { r: 0.01, lift: 2 }).stud(0.125, S(0.519), 0.0065, 1.8);
    a.each(0, S(0.235), 0.36, S(0.285), (x, y, k) => { a.map.ink[k] = 255; }); const b = r.part(0.5, 1, 0.42, CUFF); quilts(b, 0.42, (k) => S(-0.02 + k * QUILT), 8, 17); b.each(0, S(0.51), 0.42, CUFF, (x) => sin((x / 0.42) * 6.2832 * 40)); made.sleeve = r; }
  // Trousers: from the waist to the ankle, one leg.
  for (const jeans of [true, false]) {
    const r = new Relief(N); const wide = 0.52; const p = r.part(0, 1, wide, WAY); const knee = 0.5; p.crumple(1.4, 0.13, 0.16, jeans ? 21 : 22);
    p.creases(9, 0, 0.2, wide, 0.34, { turn: 0.2, play: 0.3, long: [0.08, 0.2], wide: [0.01, 0.017], high: [1.5, 3.4], seed: 5, soft: true }).creases(15, 0, knee - 0.06, wide, knee + 0.1, { play: 0.24, long: [0.07, 0.18], wide: [0.009, 0.016], high: [1.7, 3.8], seed: 6, soft: true }).creases(14, 0, WAY - 0.16, wide, WAY - 0.02, { play: 0.2, long: [0.09, 0.22], wide: [0.009, 0.016], high: [1.9, 4], seed: 7, soft: true });
    const rows = jeans ? [0.006, 0.012] : [0.006]; p.seam([[wide * 0.25, 0], [wide * 0.25, WAY]], { rows, deep: jeans ? 1.6 : 1.1 }).seam([[wide * 0.75, 0.2], [wide * 0.75, WAY]], { rows, deep: 1.2 }).line([[0, 0.052], [wide, 0.052]], 0.01, (d) => -1.4 * Math.exp(-((d / 0.003) ** 2))).stitches([[0, WAY - 0.024], [wide, WAY - 0.024]], 1);
    if (jeans) { p.flap(wide * 0.42, 0.12, wide * 0.64, 0.26, { r: 0.014, lift: 2 }).stitches([[wide * 0.43, 0.14], [wide * 0.53, 0.155], [wide * 0.63, 0.14]], 0.8).seam([[wide * 0.08, 0.055], [wide * 0.14, 0.12], [wide * 0.25, 0.14]]); // worn pale on the thighs and the knees, at the hem and along the seams, with whiskers from the hips
      p.all((x, y, k) => {
        const front = min(x, wide - x) / wide; const side = min(abs(x - wide * 0.25), abs(x - wide * 0.75)); const patch = 0.85 + 0.35 * noise(x * 40, y * 22, 21) + 0.2 * noise(x * 210, y * 120, 109); const wear = (at, size) => Math.exp(-(((front - at) / size) ** 2));
        const worn = 0.2 * wear(0.01, 0.12) * smooth(0.12, 0.34, y) * smooth(0.74, 0.44, y) + 0.07 * wear(0, 0.1) * Math.exp(-(((y - knee) / 0.06) ** 2)) + 0.12 * wear(0.5, 0.12) * smooth(0.12, 0.24, y) * smooth(0.42, 0.3, y); const whisker = 0.2 * Math.exp(-(((front - 0.09) / 0.09) ** 2)) * smooth(0.1, 0.13, y) * smooth(0.27, 0.2, y) * max(0, sin(y * 210 + front * 34)) ** 3;
        r.ink[k] = 255 * min(0.5, max(0, worn * patch) + whisker + (0.16 * Math.exp(-(((side - 0.005) / 0.004) ** 2)) + 0.22 * smooth(WAY - 0.03, WAY - 0.004, y)) * (0.5 + 0.5 * sin((y + x) * 520)) + 0.09 * (0.5 + 0.5 * sin((x + y * 0.9) * 2600)));
      }); } else p.line([[0.004, 0.08], [0.004, WAY]], 0.012, (d) => 1.7 * Math.exp(-((d / 0.0035) ** 1.4))).line([[wide * 0.5, 0.12], [wide * 0.5, WAY]], 0.012, (d) => 1.7 * Math.exp(-((d / 0.0035) ** 1.4))).seam([[wide * 0.16, 0.055], [wide * 0.24, 0.2]], { rows: [] });
    made[jeans ? 'denim' : 'trousers'] = r;
  }
  { const r = new Relief(N); r.part(0, 1, 0.3, 0.3).all((x, y) => { const a = (x / 0.3) * 6.2832 * 26; return 2.6 * abs(sin(a / 2)) ** 0.7 + 0.8 * sin(y * 1100 + abs(sin(a / 2)) * 3.4); }); made.knit = r; }
  { const r = new Relief(N); const p = r.part(0, 1, 0.8, 0.46); p.crumple(1.6, 0.1, 0.1, 31); const c = 0.4; p.flap(c - 0.115, 0.2, c + 0.115, 0.42, { r: 0.03, lift: 4, sewn: 0.007 }).line([[c - 0.1, 0.235], [c + 0.1, 0.235]], 0.012, (d) => -2.4 * Math.exp(-((d / 0.004) ** 2)) + 1.2 * Math.exp(-(((d - 0.007) / 0.003) ** 2))).line([[c - 0.17, 0.2], [c - 0.14, 0.06], [c, 0.03], [c + 0.14, 0.06], [c + 0.17, 0.2]], 0.014, (d) => -2.6 * Math.exp(-((d / 0.004) ** 2)) + 1.4 * Math.exp(-(((d - 0.008) / 0.003) ** 2))).flap(c - 0.035, 0.12, c + 0.035, 0.165, { r: 0.006, lift: 1.6, ink: 255 }).each(c - 0.12, 0.33, c + 0.12, 0.342, (x, y, k) => { r.ink[k] = 255; }); made.pack = r; }
  { const r = new Relief(N); const p = r.part(0, 1, 0.86, 0.36); p.crumple(1.8, 0.09, 0.12, 41).creases(16, 0, 0.05, 0.86, 0.33, { turn: 1.4, play: 0.7, long: [0.06, 0.16], wide: [0.006, 0.011], high: [1, 2.4], seed: 43, soft: true }).line([[0, 0.034], [0.86, 0.034]], 0.01, (d) => -1.6 * Math.exp(-((d / 0.003) ** 2))).stitches([[0, 0.028], [0.86, 0.028]], 1).seam([[0.215, 0.03], [0.215, 0.36]]).seam([[0.645, 0.03], [0.645, 0.36]]).seam([[0, 0.31], [0.86, 0.31]]);
    p.text('HOLLANDS', 0, 0.135, 0.044).text('WEER', 0, 0.19, 0.06).each(-0.1, 0.228, 0.1, 0.234, (x, y, k) => { r.ink[k] = 255; }); made.tote = r; }
  // A shoe, from its opening over the instep to the toe: laces over the tongue, a toe cap, a tab at the heel and a band on either side.
  { const r = new Relief(N); const wide = 0.25; const high = 0.3; const p = r.part(0, 1, wide, high); const Y = (v) => v * high; const mark = (k, h) => { r.ink[k] = 255; return h; }; p.crumple(0.5, 0.03, 0.03, 51).creases(5, -0.05, Y(0.72), 0.05, Y(0.83), { play: 0.12, long: [0.04, 0.09], wide: [0.004, 0.006], high: [0.5, 1.1], seed: 52 });
    p.each(-0.018, 0, 0.018, Y(0.73), (x) => -1.4 * smooth(0.018, 0.015, abs(x))); for (const x of [0.023, wide - 0.023]) p.seam([[x, 0], [x, Y(0.735)]], { rows: [0.004] }); for (const v of [0.05, 0.11, 0.17, 0.23, 0.29, 0.35, 0.6, 0.635, 0.67, 0.705]) p.each(-0.021, Y(v), 0.021, Y(v) + 0.0062, (x, y, k) => mark(k, 2.2 * sin(((y - Y(v)) / 0.0062) * Math.PI)));
    p.seam([[0, Y(0.87)], [wide, Y(0.87)]], { rows: [0.004] }).each(0, Y(0.88), wide, high, (x, y, k) => mark(k, 0)).flap(wide / 2 - 0.026, Y(0.3), wide / 2 + 0.026, Y(0.52), { r: 0.01, lift: 1.2, ink: 255 }).seam([[0.06, 0], [0.075, Y(0.62)], [0.05, Y(0.87)]], { rows: [0.004] }).seam([[wide - 0.06, 0], [wide - 0.075, Y(0.62)], [wide - 0.05, Y(0.87)]], { rows: [0.004] });
    for (const q of [1, -1]) p.each(wide / 2 + q * 0.055 - 0.035, Y(0.46), wide / 2 + q * 0.055 + 0.035, Y(0.76), (x, y, k) => (abs((x - wide / 2) * q - 0.055 - (y - Y(0.61)) * 0.45) < 0.0065 ? mark(k, 0.5) : 0)); made.shoe = r; }
  trunk('vest', (p, Y, S, end) => {
    folds(p, Y, LOW.vest, 0.8, 19); p.seam([[0, 0], [0, end]], { deep: 2.4, rows: [0.012] }); const band = (x0, y0, x1, y1) => p.each(x0, y0, x1, y1, (x, y, k) => { p.map.ink[k] = 255; return 0.7; });
    band(0, Y(1.115), ROUND, Y(1.06)); band(0, Y(1.005), ROUND, Y(0.95)); for (const d of [32, 328, 130, 230]) band(X(d) - 0.026, 0, X(d) + 0.026, Y(1.115)); p.text('STADS', X(180), Y(1.246), 0.045).text('WACHT', X(180), Y(1.186), 0.045).stitches([[0, end - 0.012], [ROUND, end - 0.012]], 1);
  });
  return MAPS.map((k) => made[k]);
}
// What shows between the lapels of an open jacket, down to its top button: the shirt or the jumper.
function front(p, Y, low) { p.each(-0.12, 0, 0.12, Y(low), (x, y, k) => { const a = min(abs(x), ROUND - abs(x)); p.map.ink[k] = 255 * max(0, min(1, (0.09 * ((Y(low) - y) / Y(low)) ** 0.85 - a) / p.sx + 0.5)); }); }
// Down between seams: each row puckers along its stitches.
function quilts(p, wide, at, rows, seed) {
  for (let k = 0; k <= rows; k++) { const y = at(k); if (y < 0) continue; p.line([[0, y], [wide, y]], 0.03, (d, t) => -3 * Math.exp(-((d / 0.0035) ** 2)) - 1.5 * Math.exp(-((d / 0.014) ** 2)) * (0.6 + 0.4 * cos(t * 6.2832 * Math.round(wide / 0.021) / wide + k * 2.4 + 1.5 * sin(t * 40 + k)))).creases(Math.round(wide * 26), 0, y - 0.022, wide, y + 0.022, { turn: Math.PI / 2, play: 0.5, long: [0.02, 0.045], wide: [0.004, 0.007], high: [0.9, 2], seed: seed + k }); }
}
