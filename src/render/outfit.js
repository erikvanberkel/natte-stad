// Who somebody is, made up from the few colours that the game gives them: clothes, hair, face, build and habits.
// The same look always gives the same person.
import { makeRng } from '../core/util.js';
import { isMan } from '../sim/people.js';
import { HAIR_CAP as H, HAIR_TAIL as T } from './head.js';
import { BAG, G, HAT, LEGWEAR, NECK, S, SHOES, TOP } from './wardrobe.js';

const mix = (a, b, t) => { let c = 0; for (const s of [16, 8, 0]) c |= Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t) << s; return c; };
const light = (c) => (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.6 + (c & 255) * 0.1) / 255;
const draw = (r, table) => { let k = r.range(0, table.reduce((n, q) => n + q[1], 0)); for (const [v, w] of table) { k -= w; if (k <= 0) return v; } return table[0][0]; };
// Dyed cloth that hangs in the rain all winter is duller than paint.
const dull = (c, by, dark = 1) => { const g = Math.round(light(c) * 255); const m = mix(c, (g << 16) | (g << 8) | g, by); return dark === 1 ? m : mix(0, m, dark); };
// Pure white would burn out in the sun to a shape without folds.
const worn = (c) => mix(c, 0x8f877a, Math.max(0, light(c) - 0.7) * 2.2);
// Real skin, from dark to light: the game's own list is too orange for it.
const SKINS = [[0.15, 0x3d2d26], [0.271, 0x5a4338], [0.396, 0x7d5f4f], [0.537, 0xa07c68], [0.689, 0xbd9882], [0.817, 0xcaa28d], [0.87, 0xd2ac98]];
export const flesh = (c) => { const l = light(c); let i = 0; while (i < SKINS.length - 2 && l > SKINS[i + 1][0]) i++; const [a, b] = [SKINS[i], SKINS[i + 1]]; return mix(mix(a[1], b[1], Math.max(0, Math.min(1, (l - a[0]) / (b[0] - a[0])))), c, 0.08); };
const TEAL = 0x17988f; const SILVER = 0xaab2b6; const BLACK = 0x17191b; const WHITE = 0xe9e6df;
const LEATHER = [0x1b1a19, 0x3a2a1f, 0x5b3d26, 0x20242a]; const CANVAS = [0xd9d6cd, 0x23272b, 0x8c2f2c, 0x2d4664, 0x6f7478, 0xb8b0a0]; const CHINOS = [0x8a7a62, 0x2c3a4e, 0x232528, 0x565b4a, 0x6b6f73, 0x4a2e2c];
const WARM = [0x8e2f33, 0xc98a2b, 0x3d5a73, 0x5d6b54, 0x9a9489, 0x2a3038, 0xb5563a, 0x6d5578];

// L: the numbers of the layers of cloth. Fills in what stays the same for as long as somebody is about.
export function dress(look, role, name, L) {
  let seed = 7; for (const v of [look.coat, look.pants, look.skin, look.hair, Math.round((look.scale ?? 1) * 1e6), look.brolly ?? 3, look.hatColor ?? 5]) seed = (Math.imul(seed ^ v, 16777619) + 2531011) | 0;
  const r = makeRng(Math.abs(seed) % 1e9); const pick = new Array(16).fill(0); const paint = new Array(22).fill(0); const some = (p) => r.next() < p; const grey = Math.abs(((look.hair >> 16) & 255) - (look.hair & 255)) < 14 && light(look.hair) > 0.35; const dark = light(look.skin) < 0.5;
  let man = isMan(look); let old = grey ? r.range(0.65, 1.05) : r.next() ** 2 * 0.7; let build = r.range(0.92, 1.1); let full = r.range(-0.5, 0.4) + (build - 1) * 4; let nose = r.range(-0.45, 0.9); let kind; let cut = null; let hair; let tail = 0; let beard = 0; let glasses = some(0.16 + old * 0.2); let tall = 1; let cloth = null;
  const style = { seed: r.next(), calm: r.range(0.7, 1.3), stoop: r.range(-0.01, 0.05) + old * 0.05, wide: r.range(0.1, 0.17), feet: r.range(0.92, 1.1), uneven: r.next(), sway: 1, arms: r.range(0.75, 1.15), curious: r.range(0.4, 1.2), habit: draw(r, [[0, 28], [1, 24], [2, 18], [3, 12], [4, 9], [5, 6], [6, old * 14]]), lively: r.next(), tall: 1, head: 1, waist: 1 };
  if (role === 'officer' || role === 'guard') { kind = role === 'officer' ? 'uniform' : 'jacket'; style.habit = draw(r, [[0, 4], [5, 2], [4, 2], [6, 3]]); old = Math.min(old, 0.5); build = r.range(1, 1.08); style.wide = 0.2; } else if (name === 'Rinus') { man = true; old = 0.7; build = 1.17; full = 1.5; nose = 0.8; kind = 'jacket'; beard = 0.5; glasses = false; style.habit = 5; style.lively = 1; } else if (name === 'Fenna') { man = false; old = 0; build = 0.95; full = -0.2; nose = 0.1; kind = 'jacket'; glasses = false; style.habit = 4; style.lively = 0.9; } else if (name === 'Van Weelde') { man = true; old = 0.3; build = 0.98; full = 0; nose = 0.6; kind = 'suit'; glasses = false; style.habit = 0; style.lively = 0.8; }
  kind ??= man ? draw(r, [['jacket', 22], ['parka', 18], ['raincoat', 13], ['hoodie', 18], ['puffer', 11], ['coat', 10], ['suit', 8]]) : draw(r, [['raincoat', 20], ['coat', 24], ['parka', 15], ['jacket', 15], ['puffer', 15], ['hoodie', 11]]);
  // ---- hair and face ----
  hair = man ? draw(r, [[H.crop, dark ? 50 : 32], [H.swept, dark ? 6 : 32], [H.curls, dark ? 30 : 9], [H.ring, 6 + old * 22], [H.fringe, 6], [H.parted, 4]]) : draw(r, [[H.parted, 48], [H.combed, 32], [H.curls, dark ? 24 : 7], [H.fringe, 13]]);
  if (hair === H.parted) tail = some(man ? 0.3 : 0.55) ? T.bob : T.long; else if (hair === H.combed) tail = some(0.55) ? T.pony : T.bun; if (role !== 'ped' && (hair === H.curls || (man && hair === H.parted))) { hair = H.crop; tail = 0; } if (name === 'Rinus') { hair = H.ring; tail = 0; } else if (name === 'Fenna') { hair = H.parted; tail = T.bob; } else if (name === 'Van Weelde') { hair = H.swept; tail = 0; }
  if (man) { beard ||= some(0.3) ? r.range(0.8, 1.15) : r.range(0, 0.45); style.sway = 0.8; tall = 1.012; style.head = 1.015; } else { style.sway = 1.2; tall = 0.968; style.head = 0.985; build *= 0.955; style.wide -= 0.03; style.waist = r.range(0.88, 0.97); }
  // ---- clothes ----
  const long = kind === 'coat' || kind === 'parka' || kind === 'raincoat'; const smart = kind === 'suit' || (kind === 'coat' && some(0.5)); let legs = role !== 'ped' || smart || kind === 'suit' ? 'trousers' : some(0.62) ? 'denim' : 'trousers'; let bottom = LEGWEAR.trousers;
  if (!man && role === 'ped' && !name) bottom = draw(r, [[LEGWEAR.trousers, 45], [LEGWEAR.wide, 25], [LEGWEAR.skirt, 28]]); const skirt = bottom === LEGWEAR.skirt; if (skirt) legs = 'plain';
  const shape = { jacket: TOP.jacket, uniform: TOP.jacket, parka: TOP.parka, raincoat: TOP.parka, coat: TOP.coat, hoodie: TOP.hoodie, suit: TOP.suit, puffer: TOP.puffer }[kind]; cut = kind === 'raincoat' && !man && some(0.45) ? TOP.coat : shape;
  cloth = { jacket: ['jacket', 'sleeve', 'plain'], uniform: ['uniform', 'sleeve', 'plain'], parka: ['parka', 'sleeve', 'plain'], raincoat: ['raincoat', 'rubberSleeve', 'rubber'], coat: ['coat', 'woolSleeve', 'wool'], hoodie: ['hoodie', 'woolSleeve', 'wool'], suit: ['suit', 'sleeve', 'plain'], puffer: ['puffer', 'rubberSleeve', 'rubber'] }[kind];
  pick[G.top] = cut; pick[G.sleeves] = kind === 'puffer' ? 2 : 1; pick[G.legs] = bottom; pick[G.skirt] = !skirt || cut === TOP.coat ? 0 : cut === TOP.parka ? 2 : 1; pick[G.far] = long && cut === TOP.coat ? 3 : cut === TOP.parka || kind === 'suit' ? 2 : 1;
  const hood = kind === 'hoodie' || kind === 'raincoat' || (kind === 'parka' && some(0.8)) || (kind === 'puffer' && some(0.4)); pick[G.neck] = kind === 'suit' ? NECK.shirt : role === 'ped' && some(hood ? 0.12 : 0.36) ? NECK.scarf : hood || kind === 'coat' ? NECK.open : NECK.collar;
  pick[G.shoes] = role !== 'ped' ? SHOES.boots : smart ? SHOES.shoes : draw(r, [[SHOES.trainers, 50], [SHOES.boots, 32], [SHOES.shoes, 14]]); pick[G.eyes] = glasses ? 1 : 0;
  if (role === 'ped' && !name) pick[G.bag] = smart ? (some(0.2) ? BAG.tote : 0) : some(0.3) && kind !== 'puffer' && !hood ? BAG.pack : !man && some(0.34) ? BAG.tote : 0;
  style.bag = pick[G.bag] === BAG.tote ? 1 : pick[G.bag] && style.uneven > 0.5 ? 2 : 0; if (style.bag && style.habit !== 3) style.habit = 0;
  if (role === 'officer') { pick[G.top] = TOP.vested; pick[G.vest] = pick[G.badge] = 1; }
  // ---- colours ----
  // The game knows eleven colours of coat and five of trousers. No two of the same colour are quite alike, and nobody goes about in a long white coat.
  const own = role === 'ped' && !name; const dye = long && light(look.coat) > 0.6 ? mix(look.coat, kind === 'coat' ? 0x8f7048 : 0x7f7a5c, 0.7) : look.coat; const coat = worn(own ? dull(dye, some(0.6) ? r.range(0.45, 0.8) : 0.3, 0.7 + 0.4 * style.uneven) : look.coat);
  const pants = own ? dull(mix(look.pants, CHINOS[Math.floor(style.uneven * CHINOS.length)], 0.45), 0.12, 0.78 + 0.5 * style.seed) : look.pants;
  const sport = kind === 'jacket' && !name && some(0.3); const trim = role === 'officer' ? TEAL : role === 'guard' ? look.hatColor : kind === 'suit' ? (name || some(0.6) ? 0xe8ebee : 0xb9cbe0) : kind === 'hoodie' && some(0.5) ? (light(look.coat) > 0.6 ? 0x2b3a48 : [WHITE, 0xc99a45, 0x9fb6c2][Math.floor(style.seed * 3)]) : coat; const accent = r.pick(WARM); const inner = kind === 'suit' ? trim : role !== 'ped' ? 0x1b2127 : r.pick([0x8f8b82, 0x2a2f36, 0x6d2f32, 0x35507a, 0xb9b2a3, 0x4b5a48, 0x9a7a4a]);
  paint[S.skin] = flesh(look.skin); paint[S.hair] = dark && !grey ? mix(look.hair, 0x15100d, 0.88) : grey ? mix(look.hair, 0x8d7c6c, 0.12) : (look.hair >> 16) - ((look.hair >> 8) & 255) > 70 ? mix(look.hair, 0x6b5a42, 0.62) : mix(look.hair, 0x7d6a50, 0.6 * Math.min(1, light(look.hair) * 2)); paint[S.top] = paint[S.sleeve] = coat; paint[S.trim] = cut === TOP.coat ? inner : trim; paint[S.band] = role !== 'ped' ? trim : sport ? accent : paint[S.top]; paint[S.legs] = skirt ? draw(r, [[0x1c1c20, 6], [0x3a3f47, 2], [dull(mix(paint[S.skin], 0x5a463c, 0.35), 0.25), 3]]) : pants; paint[S.fade] = legs !== 'denim' ? pants : mix(pants, (pants & 255) > ((pants >> 16) & 255) + 12 ? 0xb9c7d4 : mix(pants, WHITE, 0.7), 0.62);
  paint[S.sole] = pick[G.shoes] === SHOES.trainers ? (some(0.7) ? 0xdedcd4 : 0x2a2c2e) : BLACK; paint[S.metal] = 0x9aa0a4; paint[S.brolly] = look.brolly ?? 0x2b3036; paint[S.dark] = BLACK; paint[S.bag] = pick[G.bag] === BAG.tote ? r.pick([0xcfc4ae, 0x6b3f2a, 0x23262a, 0x7d2f33]) : r.pick([0x24303c, 0x4a4f3a, 0x7a3b2c, 0x202326, 0x2f5a63, 0xc08a2e]); paint[S.neck] = kind === 'suit' ? r.pick([0x7d2230, 0x23395b, 0x2f4a3f]) : accent;
  if (pick[G.bag] && kind !== 'suit' && pick[G.neck] !== NECK.scarf) paint[S.neck] = light(paint[S.bag]) > 0.4 ? mix(accent, BLACK, 0.4) : mix(paint[S.bag], WHITE, 0.6); // print and piping
  paint[S.hat] = own && look.hatColor ? dull(look.hatColor, 0.4, 0.85) : look.hatColor ?? BLACK; paint[S.vest] = look.vest ?? 0; if (role === 'officer') { paint[S.bag] = 0x0d5a58; paint[S.neck] = WHITE; } // the panel with the words on the back
  paint[S.silver] = role === 'guard' ? 0x2b3a42 : SILVER; paint[S.inner] = paint[S.inner + 1] = inner; paint[S.shoes] = role !== 'ped' ? 0x15171a : pick[G.shoes] === SHOES.trainers ? r.pick(CANVAS) : kind === 'raincoat' && pick[G.shoes] === SHOES.boots ? r.pick([0x2b4a3a, 0x1f2f45, 0xa33a30, 0x22262a]) : r.pick(LEATHER); paint[S.skirt] = r.pick([0x2b3440, 0x5a3638, 0x4b4238, 0x434c45, 0x22262a, 0x6e5b46, 0x4b4356]);
  paint[S.laces] = pick[G.shoes] !== SHOES.trainers ? mix(paint[S.shoes], BLACK, 0.45) : light(paint[S.shoes]) > 0.5 ? r.pick(WARM) : some(0.4) ? WHITE : mix(paint[S.shoes], some(0.5) ? WHITE : BLACK, 0.35); // toe caps and bands as well
  if (kind === 'puffer' && pick[G.bag] === BAG.tote) pick[G.bag] = BAG.padded;
  const iris = dark || some(0.3) ? [0.16, 0.085, 0.04] : r.pick([[0.16, 0.27, 0.36], [0.2, 0.29, 0.3], [0.17, 0.25, 0.14], [0.24, 0.17, 0.08]]);
  // The state of the face, see ROW.state: what changes from moment to moment is left open. lines: how far the eyes open, how much they slant, how full the lips are and how wide the mouth is.
  const state = [1, 0, 0, 0, 0, 0, 0, r.range(-0.15, 0.45), ...iris, man ? 0 : 0.8, r.range(-0.001, 0.0015), man ? r.range(1, 1.3) : r.range(0.65, 0.95), r.range(-0.0016, 0.0022), light(look.hair) > 0.5 ? 0.72 : 0.6, r.range(0.3, 0.7), man ? beard : 0, old]; if (name === 'Rinus' || name === 'Fenna') state[7] = 0.5; if (name === 'Van Weelde') state[7] = -0.05;
  return { pick, paint, state, wear: [L[cloth[0]], L[cloth[1]], L[legs], L[cloth[2]]], face: [man ? r.range(0.7, 1.1) : r.range(-0.25, 0.1), old, full, nose * (man ? 1 : 0.55), (dark ? r.range(0.1, 1.1) : r.range(-0.7, 0.5)), r.range(-1, 1), r.range(-1, 1) * (man ? 1 : 0.6), r.range(-0.9, 0.9)], lines: [r.range(0.78, 1.14), r.range(-0.0006, 0.0024), man ? r.range(0.65, 1.1) : r.range(0.8, 1.3), r.range(0.92, 1.1)], style: { ...style, tall, short: !long && kind !== 'suit' }, build, cloth: long || kind === 'suit' || skirt, room: (long ? 0.203 : skirt ? 0.19 : 0.182) * build, hood, hair, tail, phone: style.habit === 3 };
}
// Under a hat or a hood only the edge of the hair shows; the quarter tells the shader that this person has hair at the temples as well. drawn: whether the hood, if there is one, is over the head.
export function headwear(o, look, drawn) {
  const hat = look.hat === 'beanie' ? HAT.beanie : look.hat === 'cap' ? HAT.cap : look.hat === 'helmet' ? HAT.helmet : 0; const up = !hat && o.hood && drawn; o.pick[G.hat] = hat || (o.hood ? (up ? HAT.hoodUp : HAT.hoodDown) : 0);
  const covered = hat || up; const hangs = hat && hat !== HAT.helmet && (o.tail === T.bob ? T.hatBob : o.tail === T.long ? T.hatLong : 0); o.pick[G.hair] = !covered ? o.hair : hat === HAT.helmet || hangs ? 0 : up ? H.crop : H.ring + (o.hair === H.ring ? 0 : 0.25); o.pick[G.tail] = hangs || (up || hat === HAT.helmet || (hat && o.tail === T.bun) ? 0 : o.tail); if (o.hood && !up && o.tail === T.long) o.pick[G.hat] = hat;
}
