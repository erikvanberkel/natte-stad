// Paint on walls: old advertisements, graffiti, names and numbers on sheds, what a shop sells on its boards; and the neon in its windows. All of it
// comes from one sheet that is drawn at start-up.
import * as THREE from 'three';
import { CLOTH } from './fabrics.js';
import { TAU } from '../core/util.js';
import { spend } from './thrift.js';

// The sheet: eight pictures of 512 pixels, below them eight chalked boards of 256 by 320, six names of 1024 by 128, the figures, lines of 64 pixels high for shops, eight boards
// for house fronts and eight neon signs of 256 by 192, eight graffiti of 512 by 192, and the news, one
// line that goes round.
const W = 2048; const H = 4032; const SIZE = 512; const CHALKED = 1024; const NAMED = 1376; const FIGURES = 1776; const LINES = 1920; const NOTICES = 3200; const NEON = 3392; const SPRAY = 3584; const NEWS = 3968;
export const SHEET = { across: W / SIZE, down: H / SIZE };
export const PLAIN_PAINT = [4 / W, 1 - (CHALKED + 4) / H]; // a place on it without holes, for shapes that need no picture
const SLAB = 'Rockwell, "Roboto Slab", Georgia, serif'; const SANS = '"Bahnschrift", "DIN Condensed", "Arial Narrow", Arial, sans-serif'; const HAND = '"Segoe Script", "Brush Script MT", Georgia, cursive';
const NAMES = ['MEEUW TRANSPORT', 'DRIJFHOUT OPSLAG', 'BOUT & MOER B.V.', 'KOUDE KADE VRIESHUIS', 'NATTE HANDEL B.V.', 'SLEEPDIENST DE TROS'];
const WORDS = {
  fish: ['GEROOKT · GEBAKKEN · RAUW', 'HARING · PALING · MOSSELEN', 'VERS VAN DE BOOT'], butcher: ['WORST · GEHAKT · SOEPBOT', 'EIGEN WORSTMAKERIJ', 'VLEES · WILD · GEVOGELTE'], bakery: ['BROOD · TAART · KOEK', 'WARME BROODJES', 'BANKET · GEBAK · BESCHUIT'],
  bikes: ['VERKOOP · VERHUUR · REPARATIE', 'NIEUW EN TERUGGEVONDEN', 'BANDEN · BELLEN · SLOTEN'], cafe: ['KOFFIE · BIER · BITTERBAL', 'EETCAFÉ · BILJART', 'BIER · WIJN · GEZELSCHAP'], grocer: ['DAG EN NACHT OPEN', 'GROENTE · FRUIT · FRISDRANK', 'LEVENSMIDDELEN'],
  umbrellas: ['DROOG THUIS OF GELD TERUG', 'REGENKLEDING · LAARZEN', 'PARAPLU’S IN ALLE MATEN'], barber: ['KNIPPEN · SCHEREN · KLETSEN', 'DAMES · HEREN · KINDEREN', 'ZONDER AFSPRAAK'], cheese: ['JONG · BELEGEN · OUD', 'KAAS · NOTEN · WIJN', 'BOERENKAAS · ROOMBOTER'],
  snacks: ['FRIET · KROKET · FRIKANDEL', 'FRIET MET · FRIET ZONDER', 'AFHAAL · EETHOEK'], laundry: ['WASSEN · DROGEN · WACHTEN', 'STOMERIJ · STRIJKGOED', 'ZEVEN DAGEN OPEN'], books: ['BOEKEN · PLATEN · PRULLEN', 'ANTIQUARIAAT · STRIPS', 'NIEUW EN STUKGELEZEN'],
  flowers: ['BLOEMEN · PLANTEN', 'BOEKETTEN · KRANSEN · SPIJT', 'VERSE BLOEMEN'], hardware: ['SPIJKERS · VERF · TOUW', 'SLEUTELS · SLOTEN', 'GEREEDSCHAP · VERHUUR'], junk: ['INKOOP · VERKOOP · RUIL', 'LAMPEN · MEUBELS · RAADSELS', 'WIJ KOPEN ALLES'],
  clothes: ['JASSEN · SCHOENEN · PETTEN', 'DAMESMODE · HERENMODE', 'UITVERKOOP WEGENS REGEN'], shoes: ['SCHOENEN · LAARZEN · KLOMPEN', 'PANTOFFELS · VETERS', 'OOK LINKS EN RECHTS APART'], records: ['ELPEES · SINGLES · CASSETTES', 'NIEUW · OUD · GRIJSGEDRAAID', 'DRAAIT DE HELE DAG'], sweets: ['ZUUR · ZOET · ZOUT', 'DROP · TOFFEES · SPEELGOED', 'SNOEP PER ONS'], chemist: ['ZEEP · DROP · PLEISTERS', 'DROGISTERIJ · PARFUMERIE', 'HOESTSIROOP · ZAKDOEKEN'],
  hospital: ['SPOEDHULP · POLIKLINIEK'], police: ['AANGIFTE · BALIE · BOETES'], station: ['TREINEN · KAARTJES · VERTRAGING'], brain: ['WIJ ZIEN U GRAAG'],
};
// Every line has a place on the sheet: in the first of the 20 rows with room for it.
const PLACES = (() => { const rows = []; return Object.fromEntries(Object.entries(WORDS).map(([k, list]) => [k, list.map((s) => { const w = Math.min(676, s.length * 28); let i = rows.findIndex((x) => x + w <= W); if (i < 0) i = rows.push(0) - 1; rows[i] += w; return { s, x: rows[i] - w, y: LINES + i * 64, w }; })])); })();

// A line of text, made to fit in w. bend: how far the middle rises above the ends.
function say(x, text, y, px, w, color, font = SLAB, bend = 0) {
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${px}px ${font}`; const k = Math.min(1, w / x.measureText(text).width);
  if (!bend) { x.save(); x.translate(256, y); x.scale(k, 1); x.fillText(text, 0, 0); x.restore(); return; }
  const r = (w * w) / 8 / bend; let at = -x.measureText(text).width / 2; for (const c of text) { const l = x.measureText(c).width; const a = ((at + l / 2) * k) / r; x.save(); x.translate(256 + Math.sin(a) * r, y + r - Math.cos(a) * r); x.rotate(a); x.scale(k, 1); x.fillText(c, 0, 0); x.restore(); at += l; }
}
const dot = (x, a, b, r, color) => { x.fillStyle = color; x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); };
const shape = (x, d, color) => { x.fillStyle = color; x.fill(new Path2D(d)); };
const line = (x, d, color, w) => { x.strokeStyle = color; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(new Path2D(d)); };
const field = (x, back, edge) => { x.fillStyle = back; x.fillRect(0, 0, 512, 512); x.strokeStyle = edge; x.lineWidth = 9; x.strokeRect(24, 24, 464, 464); x.lineWidth = 3; x.strokeRect(37, 37, 438, 438); };

const PICTURES = [
  (x) => { const [ink, cream] = ['#4a2a1a', '#e8d6b0']; field(x, ink, cream); say(x, 'KADE', 132, 128, 330, cream, SLAB, 30); shape(x, 'M150 232 H346 C346 330 312 372 248 372 C184 372 150 330 150 232 Z', cream); line(x, 'M340 254 C402 244 402 322 326 324', cream, 18); shape(x, 'M112 384 H384 L356 402 H140 Z', cream); for (const u of [204, 248, 292]) line(x, `M${u} 220 C${u - 13} 210 ${u + 13} 204 ${u} 192`, '#c08a4a', 8); say(x, 'KOFFIE', 304, 58, 140, ink); say(x, 'zwart als het water', 440, 44, 390, '#d8a860', HAND); },
  (x) => { const [blue, gold] = ['#2c5674', '#e6b840']; field(x, blue, gold); dot(x, 356, 214, 58, '#f0dca0'); shape(x, 'M58 372 L196 196 C214 176 236 176 252 196 L306 262 L342 232 C354 222 368 224 378 236 L454 372 Z', gold); shape(x, 'M196 196 C214 176 236 176 252 196 L276 226 L252 218 L232 236 L212 216 L176 222 Z', '#f8ecc8'); say(x, 'BOTERBERG', 104, 92, 400, '#f8ecc8'); say(x, 'smeert ’m overal', 428, 46, 390, '#f8ecc8', HAND); },
  (x) => { const [cream, sea] = ['#dcd4bc', '#22666a']; field(x, cream, sea); for (const [a, b, r] of [[420, 116, 38], [452, 176, 16], [92, 352, 32], [146, 356, 15], [420, 356, 26], [84, 122, 18], [376, 350, 12]]) { dot(x, a, b, r, '#7fb0ac'); dot(x, a - r * 0.1, b - r * 0.1, r * 0.78, cream); dot(x, a - r * 0.35, b - r * 0.35, r * 0.2, '#7fb0ac'); } say(x, 'ZEEP VAN', 122, 62, 250, sea); say(x, 'SOP', 248, 220, 360, sea, SLAB); say(x, 'voor schone handen', 424, 46, 300, '#a8442e', HAND); },
  (x) => { const [navy, red, cream] = ['#23344e', '#b03a2c', '#e4dac0']; field(x, navy, cream); line(x, 'M256 150 V352 C256 392 206 392 206 352', cream, 13); for (let i = 0; i < 6; i++) { const [a, b] = [96 + i * 53.4, 96 + (i + 1) * 53.4]; shape(x, `M256 150 Q${a + (i < 3 ? -4 : 14)} 190 ${a} 292 Q${(a + b) / 2} 262 ${b} 292 Q${b + (i < 2 ? -14 : i > 2 ? 4 : 0)} 190 256 150 Z`, i % 2 ? cream : red); } say(x, 'DE DRUP', 98, 84, 380, cream); say(x, 'al tachtig jaar nat', 436, 44, 390, '#d8a860', HAND); },
  (x) => { const [ink, cream] = ['#1f2224', '#dccfa8']; field(x, cream, ink); say(x, 'SLOTEN & SLEUTELS', 84, 44, 380, '#8a2f22'); say(x, 'KRAAK', 188, 138, 400, ink); say(x, '& ZN.', 296, 74, 160, ink); line(x, 'M96 362 H352 M300 362 V396 M334 362 V404', ink, 15); x.lineWidth = 15; x.strokeStyle = ink; x.beginPath(); x.arc(396, 362, 34, 0, TAU); x.stroke(); say(x, 'wij komen er wel in', 446, 40, 380, '#8a2f22', HAND); },
  (x) => { const [red, cream] = ['#8f2c22', '#ecdcb4']; field(x, red, cream); say(x, 'MEEUWENBIER', 112, 84, 400, cream, SLAB, 34); shape(x, 'M186 172 H308 L298 384 H196 Z', '#e0a030'); shape(x, 'M180 176 C160 140 200 128 214 146 C224 122 262 122 268 146 C286 126 326 142 312 176 C318 204 296 206 290 190 C278 206 262 204 256 192 C244 208 226 204 220 192 C206 206 182 204 180 176 Z', '#f8f0dc'); line(x, 'M304 220 C352 214 352 320 300 318', '#e0a030', 16); for (const u of [222, 247, 272]) line(x, `M${u} 222 V360`, '#c07f20', 5); say(x, 'laat je niet pikken', 436, 46, 390, cream, HAND); },
  // Two murals of today: a gull over the harbour, and a row of houses that stand in the water.
  (x) => { x.fillStyle = '#e8b04a'; x.fillRect(0, 0, 512, 512); dot(x, 340, 190, 118, '#e2643c'); dot(x, 340, 190, 86, '#f0d070'); for (let k = 0; k < 5; k++) { let d = `M0 512 V${322 + k * 40}`; for (let i = 0; i < 8; i++) d += ` q32 ${i % 2 === k % 2 ? -34 : 34} 64 0`; shape(x, `${d} V512 Z`, ['#7fc4c0', '#3a94a4', '#24667e', '#1c4460', '#152c44'][k]); } shape(x, 'M40 150 C110 90 170 110 214 176 C252 96 330 60 424 84 C362 104 312 150 282 214 C330 226 352 246 372 262 C330 270 290 268 262 256 C232 282 196 296 150 292 C176 276 190 252 194 226 C160 178 104 150 40 150 Z', '#f6f2e6'); shape(x, 'M372 262 L404 272 L366 276 Z', '#e87a2c'); shape(x, 'M424 84 C384 92 350 108 326 130 C340 100 380 82 424 84 Z M40 150 C80 146 116 156 146 172 C110 150 76 142 40 150 Z', '#3a4048'); dot(x, 336, 250, 5, '#1c2024'); },
  (x) => { x.fillStyle = '#22405c'; x.fillRect(0, 0, 512, 512); const C = ['#e0633c', '#f0c050', '#58a89c', '#e8dcc0', '#b04a6a', '#7fb8d0']; for (let i = 0; i < 6; i++) { const u = 8 + i * 83; const h = [150, 196, 172, 214, 160, 186][i]; const c = C[i]; const top = 330 - h; shape(x, i % 3 === 0 ? `M${u} 330 V${top + 40} L${u + 40} ${top} L${u + 80} ${top + 40} V330 Z` : i % 3 === 1 ? `M${u} 330 V${top + 44} H${u + 14} V${top + 24} H${u + 27} V${top} H${u + 53} V${top + 24} H${u + 66} V${top + 44} H${u + 80} V330 Z` : `M${u} 330 V${top + 46} C${u + 18} ${top + 44} ${u + 18} ${top} ${u + 40} ${top} C${u + 62} ${top} ${u + 62} ${top + 44} ${u + 80} ${top + 46} V330 Z`, c); x.fillStyle = '#22405c'; for (let r = 0; r * 38 < h - 74; r++) for (const k of [14, 48]) x.fillRect(u + k, 330 - 34 - r * 38, 18, 24); for (let k = 0; k < 6; k++) { x.fillStyle = c; x.globalAlpha = 0.85 - k * 0.12; x.fillRect(u + (k % 2 ? 6 : 0), 342 + k * 26, 80 - k * 4, 15); } x.globalAlpha = 1; } dot(x, 432, 66, 30, '#f4ead0'); },
];

// What is chalked on the boards on the pavement. The middle is at 256, as in the big pictures.
const chalk = (x, rows) => { let y = 0; for (const [s, px, color = '#e8e4d8', font = HAND] of rows) { y += px * 0.62; say(x, s, y + 14, px, 224, color, font); y += px * 0.62; } };
const [YELLOW, PINK, BLUE] = ['#f0cf6a', '#eaa0a8', '#9fc8dc'];
const BOARDS = [
  (x) => chalk(x, [['Vandaag', 44, YELLOW], ['SOEP', 72, '#e8e4d8', SANS], ['van', 34], ['gisteren', 48, PINK], ['2,50', 50, YELLOW, SANS]]),
  (x) => { chalk(x, [['Koffie', 62, YELLOW], ['met koekje', 38], ['1,75', 56, PINK, SANS]]); line(x, 'M206 236 H292 C292 286 276 302 249 302 C222 302 206 286 206 236 Z M292 246 C322 244 320 280 286 280', '#e8e4d8', 6); for (const u of [230, 249, 268]) line(x, `M${u} 226 C${u - 9} 216 ${u + 9} 208 ${u} 196`, BLUE, 4); },
  (x) => { chalk(x, [['Binnen', 60], ['is het', 40, BLUE], ['DROOG', 78, YELLOW, SANS]]); line(x, 'M180 262 H324 M290 232 L326 262 L290 292', PINK, 11); },
  (x) => { chalk(x, [['HEDEN', 58, YELLOW, SANS], ['verse', 48], ['haring', 58, BLUE]]); line(x, 'M170 262 C204 226 262 226 296 258 L330 234 V290 L296 266 C262 298 204 298 170 262 Z M200 254 V255', '#e8e4d8', 7); },
  (x) => { chalk(x, [['Warm uit', 46], ['de oven', 50, YELLOW], ['BROOD', 66, PINK, SANS]]); line(x, 'M176 276 C168 232 206 226 256 226 C306 226 344 232 336 276 C336 292 176 292 176 276 Z M216 234 L204 258 M256 230 L244 256 M296 234 L284 258', YELLOW, 6); },
  (x) => chalk(x, [['2 halen', 58, YELLOW], ['3', 96, PINK, SANS], ['betalen', 56]]),
  (x) => { chalk(x, [['Paraplu', 56, BLUE], ['kwijt?', 56], ['Wij hebben hem', 32, YELLOW]]); line(x, 'M184 262 C188 206 324 206 328 262 C310 248 294 248 280 262 C270 250 244 250 232 262 C216 248 200 248 184 262 Z M256 258 V304 C256 318 238 318 238 304', PINK, 6); },
  (x) => { chalk(x, [['FRIET', 76, YELLOW, SANS], ['met', 36], ['of zonder', 46, PINK], ['spijt', 46, BLUE]]); },
];

// Boards on house fronts: four of an estate agent, then enamel signs.
const INK = '#22282c'; const card = (x, back, edge, w = 9) => { x.fillStyle = edge; x.fillRect(128, 0, 256, 192); x.fillStyle = back; x.fillRect(128 + w, w, 256 - 2 * w, 192 - 2 * w); };
const HOUSE = [
  (x) => { card(x, '#f4f0e4', '#c8401e'); say(x, 'TE KOOP', 56, 70, 214, '#c8401e', SANS); say(x, 'Makelaardij', 114, 32, 190, INK, SANS); say(x, 'Lek & Zn.', 151, 40, 190, INK, HAND); },
  (x) => { card(x, '#b8281e', '#f4f0e4'); say(x, 'VERKOCHT', 62, 66, 220, '#f4f0e4', SANS); say(x, 'onder voorbehoud', 118, 30, 200, '#f4f0e4', SANS); say(x, 'van droogte', 150, 32, 190, '#f0cf6a', HAND); },
  (x) => { card(x, '#1f4a78', '#f4f0e4'); say(x, 'TE HUUR', 58, 68, 214, '#f0cf6a', SANS); say(x, 'etage met', 114, 30, 190, '#f4f0e4', SANS); say(x, 'eigen lekkage', 148, 34, 196, '#f4f0e4', HAND); },
  (x) => { card(x, '#e8b428', INK); say(x, 'KLUSHUIS', 56, 64, 214, INK, SANS); say(x, 'TE KOOP', 110, 42, 190, '#a8301e', SANS); say(x, 'gratis emmers', 152, 32, 200, INK, HAND); },
  (x) => { card(x, '#f0c22c', INK, 7); say(x, 'PAS OP', 40, 52, 216, INK, SANS); shape(x, 'M196 104 C196 78 222 70 240 80 C262 90 292 90 318 82 C300 112 268 128 240 124 C216 122 200 118 196 104 Z M198 92 L172 101 L198 105 Z M238 122 L234 136 H240 L246 122 Z', INK); shape(x, 'M236 88 C256 84 290 84 330 66 C304 106 262 114 240 102 Z', '#f4f2ea'); dot(x, 212, 92, 4, '#f0c22c'); say(x, 'VOOR DE MEEUW', 158, 40, 222, INK, SANS); },
  (x) => { card(x, '#f4f2ea', '#1f4a88', 7); say(x, 'HIER GEEN', 44, 42, 200, '#1f4a88', SANS); say(x, 'FIETSEN', 94, 62, 210, '#b8281e', SANS); say(x, 'PLAATSEN', 146, 42, 200, '#1f4a88', SANS); },
  (x) => { card(x, '#1f4a88', '#f4f2ea', 7); shape(x, 'M176 66 C206 24 306 24 336 66 C306 108 206 108 176 66 Z', '#f4f2ea'); dot(x, 256, 66, 24, '#e8b428'); dot(x, 256, 66, 11, INK); say(x, 'DE BUREN', 124, 38, 200, '#f4f2ea', SANS); say(x, 'KIJKEN MEE', 158, 34, 200, '#f4f2ea', SANS); },
  (x) => { card(x, '#efe9d6', '#cfc6ac', 4); say(x, 'Bel stuk.', 58, 56, 200, '#2a3a6a', HAND); say(x, 'Roep maar.', 124, 54, 206, '#2a3a6a', HAND); },
];

// Neon: a white-hot line in a coloured haze, on a dark plate, or nobody would see it in a bright window.
const tube = (x, d, color) => { x.save(); x.shadowColor = color; x.shadowBlur = 16; line(x, d, color, 9); line(x, d, color, 9); x.restore(); line(x, d, '#fff', 3); };
const lights = (x, text, y, px, w, color) => { x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${px}px ${SANS}`; x.translate(256, y); x.scale(Math.min(1, w / x.measureText(text).width), 1); x.lineJoin = 'round'; x.shadowColor = color; x.shadowBlur = 16; x.strokeStyle = color; x.lineWidth = 9; x.strokeText(text, 0, 0); x.strokeText(text, 0, 0); x.shadowBlur = 0; x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeText(text, 0, 0); x.restore(); };
const [RED, AMBER, GREEN, CYAN, ROSE] = ['#ff2a1c', '#ff9a1e', '#20ff6a', '#28b8ff', '#ff3a9a']; const oval = 'M256 26 C330 26 364 56 364 96 C364 136 330 166 256 166 C182 166 148 136 148 96 C148 56 182 26 256 26 Z';
const SIGNS = [
  (x) => { tube(x, oval, CYAN); lights(x, 'OPEN', 98, 76, 176, RED); },
  (x) => { tube(x, 'M212 74 V158 C212 166 280 166 280 158 V74 M280 92 C312 88 312 140 280 138', AMBER); tube(x, 'M206 72 C190 52 212 36 226 48 C234 26 262 28 264 46 C286 34 302 58 284 72 Z', '#e8e8ff'); tube(x, 'M232 92 V146 M258 92 V146', AMBER); },
  (x) => { tube(x, 'M164 96 C196 52 268 50 306 92 L348 60 V132 L306 100 C268 142 196 140 164 96 Z', CYAN); tube(x, 'M222 72 C234 88 234 104 222 120 M194 88 V89', CYAN); lights(x, 'VERS', 160, 34, 90, GREEN); },
  (x) => { tube(x, 'M176 44 L302 132 M176 148 L302 60', ROSE); tube(x, 'M302 132 C322 118 350 134 340 154 C328 172 298 158 302 132 Z M302 60 C322 74 350 58 340 38 C328 20 298 34 302 60 Z', ROSE); },
  (x) => { tube(x, 'M212 88 H300 L272 166 H240 Z M221 112 H291', RED); tube(x, 'M222 82 L214 36 M240 82 L238 24 M257 82 V30 M274 82 L278 22 M291 82 L300 38', AMBER); },
  (x) => { tube(x, 'M234 30 H278 V74 H322 V118 H278 V162 H234 V118 H190 V74 H234 Z', GREEN); },
  (x) => { tube(x, 'M232 122 C232 98 196 86 178 106 C160 128 182 158 208 152 C224 148 232 136 232 122 Z M340 122 C340 98 304 86 286 106 C268 128 290 158 316 152 C332 148 340 136 340 122 Z', CYAN); tube(x, 'M202 122 L232 62 H294 L312 122 M232 62 L264 122 L294 62 M264 122 H202 M294 62 L290 44 H312 M220 58 H244', AMBER); },
  (x) => { tube(x, 'M256 26 C296 26 306 88 262 92 C224 92 222 44 256 48 C276 52 272 74 258 72 M256 96 V172', ROSE); tube(x, 'M198 60 C184 66 184 84 198 90 M314 60 C328 66 328 84 314 90', '#ffd84a'); },
];
// What each trade hangs in its window; the others say that they are open.
const SIGN = { cafe: 1, fish: 2, barber: 3, snacks: 4, chemist: 5, bikes: 6, sweets: 7 };

// Graffiti: fat letters in two colours with a dark rim and a shadow, each a little askew. All of them are about the weather.
const spray = (word, a, b, rim = '#14161c') => (x) => {
  x.font = '900 128px "Arial Black", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const L = [...word].map((c) => [c, x.measureText(c).width * 0.92]); const k = Math.min(1, 430 / L.reduce((n, [, w]) => n + w, 0)); let at = -L.reduce((n, [, w]) => n + w, 0) / 2;
  const P = L.map(([c, w], i) => { at += w; return [c, 256 + (at - w / 2) * k, 96 + (i % 2 ? 7 : -5), (((i * 5) % 7) - 3) * 0.045, k * (1 + (i % 3 ? 0 : 0.1))]; }); const each = (draw, dx = 0, dy = 0) => { for (const [c, u, v, turn, s] of P) { x.save(); x.translate(u + dx, v + dy); x.rotate(turn); x.scale(s, s); draw(c); x.restore(); } };
  x.strokeStyle = rim; x.lineWidth = 34; for (let i = 9; i >= 0; i -= 3) each((c) => x.strokeText(c, 0, 0), i, i); const fill = x.createLinearGradient(0, -60, 0, 60); fill.addColorStop(0, a); fill.addColorStop(1, b);
  each((c) => { x.strokeStyle = rim; x.lineWidth = 24; x.strokeText(c, 0, 0); x.strokeStyle = fill; x.lineWidth = 13; x.strokeText(c, 0, 0); x.fillStyle = fill; x.fillText(c, 0, 0); }); x.globalAlpha = 0.8; each((c) => { x.save(); x.beginPath(); x.rect(-70, -62, 140, 40); x.clip(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeText(c, -2, -1); x.restore(); }); x.globalAlpha = 1;
};
const scribble = (x, text, u, v, px, turn, color) => { x.save(); x.translate(u - 256, v); x.rotate(turn); say(x, text, 0, px, 480, color, HAND); x.restore(); };
const GRAFFITI = [
  spray('LEK', '#ffe14a', '#f0641e'), spray('DRUP', '#7fe8f0', '#2458c8'), spray('KWAK', '#c8f06a', '#1f9a5a'), spray('BLUB', '#ffb0d8', '#b02a8a'), spray('NAT', '#f4f6f8', '#8fa4b8', '#1c3a8a'), spray('PLONS', '#ff9a8a', '#c8203a'),
  (x) => { scribble(x, 'Kees was hier', 220, 62, 52, -0.08, '#14161c'); scribble(x, 'en droog', 330, 128, 40, 0.05, '#1f4ac0'); line(x, 'M90 122 C150 104 210 142 236 118 L222 110 M236 118 L228 134', '#c0281e', 6); },
  (x) => { scribble(x, 'wie dit leest', 240, 54, 50, 0.04, '#1f4ac0'); scribble(x, 'WORDT NAT', 296, 126, 54, -0.05, '#14161c'); for (const u of [58, 88]) line(x, `M${u} 104 C${u - 14} 126 ${u - 10} 142 ${u} 142 C${u + 10} 142 ${u + 14} 126 ${u} 104 Z`, '#14161c', 5); },
];

// Draws the sheet; size: 1024 for the full one.
export function adverts(size) {
  const k = size / 1024; const c = document.createElement('canvas'); c.width = W * k; c.height = H * k; const x = c.getContext('2d');
  PICTURES.forEach((draw, i) => { x.setTransform(k, 0, 0, k, (i % 4) * SIZE * k, (i >> 2) * SIZE * k); x.save(); x.beginPath(); x.rect(0, 0, SIZE, SIZE); x.clip(); draw(x); x.restore(); });
  x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#1b1f1e'; x.fillRect(0, CHALKED, W, 320); BOARDS.forEach((draw, i) => { x.setTransform(k, 0, 0, k, (i * 256 - 128) * k, CHALKED * k); draw(x); });
  for (const [list, y] of [[HOUSE, NOTICES], [SIGNS, NEON]]) list.forEach((draw, i) => { x.setTransform(k, 0, 0, k, (i * 256 - 128) * k, y * k); if (y === NEON) { x.fillStyle = '#06080cee'; x.beginPath(); x.roundRect(134, 6, 244, 180, 18); x.fill(); } draw(x); });
  GRAFFITI.forEach((draw, i) => { x.setTransform(k, 0, 0, k, (i % 4) * 512 * k, (SPRAY + (i >> 2) * 192) * k); draw(x); });
  x.setTransform(k, 0, 0, k, (W / 2 - 256) * k, NEWS * k); say(x, 'MEEUW STEELT 400STE FRIET · BRUG WEER OPEN, DAARNA WEER DICHT · REGEN TOT EN MET DONDERDAG, DAN BUIEN · FIETS TERECHT, SLOT NOG ZOEK · ', 34, 50, W, '#fff', SANS);
  NAMES.forEach((s, i) => { x.setTransform(k, 0, 0, k, ((i % 2) * 1024 + 256) * k, (NAMED + (i >> 1) * 128) * k); say(x, s, 70, 124, 960, '#fff', SANS); });
  for (let i = 0; i < 10; i++) { x.setTransform(k, 0, 0, k, (i * 128 - 192) * k, FIGURES * k); say(x, String(i), 70, 134, 110, '#fff', SANS); }
  Object.values(PLACES).forEach((list, i) => { for (const p of list) { x.setTransform(k, 0, 0, k, (p.x + p.w / 2 - 256) * k, p.y * k); say(x, p.s, 34, 50, p.w - 8, '#fff', i % 3 ? SLAB : SANS); } });
  const t = spend(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}

// Paints a piece of the sheet on a wall, h metres high. cloth: what the wall is made of, because the bricks show through the paint.
// lit: how bright the lamps above it make it after dark; which: the number of a big picture from 1, 9 for a small one, 11 for neon, 12
// for the news, 0 for lettering in the colour that is given.
function daub(f, a, b, w, height, u, v, h, cloth, color, out = 0.04, lit = 0, which = 0) {
  const o = f.c.paint; o.room(4, 6);
  for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = o.corner(...f.at(u + (i * h * w) / height, v + j * h, out), f.nx, 0, f.nz); o.run[q / 2] = (a + i * w) / W; o.run[q / 2 + 1] = 1 - (b + (1 - j) * height) / H; o.tint[q] = color >> 16; o.tint[q + 1] = (color >> 8) & 255; o.tint[q + 2] = color & 255; o.tint[q + 3] = lit * 255; o.skin[q] = 9; o.skin[q + 1] = which; o.skin[q + 2] = cloth; }
  o.close(4);
}
const picture = (f, k, u, v, s, cloth) => daub(f, (k % 4) * SIZE, (k >> 2) * SIZE, SIZE, SIZE, u, v, s, cloth, 0xffffff, 0.04, 0, k + 1);
// A chalked board that suits a trade, h high with its middle at u.
const SUITS = { cafe: [0, 1, 2], fish: [3], bakery: [4, 1], snacks: [7, 0], umbrellas: [2, 6], grocer: [5, 0], junk: [5, 6] };
export function chalked(f, trade, rng, u, v, h, out) { daub(f, rng.pick(SUITS[trade] ?? [2, 5, 5]) * 256, CHALKED, 256, 320, u - h * 0.4, v, h, CLOTH.PLAIN, 0xffffff, out, 0.12, 9); }
// The biggest picture that fits on a bare wall between two heights; returns its left, foot, right and top.
export function billboard(f, v0, v1, cloth, rng) {
  const s = Math.min(f.len - 1, v1 - v0, 8); if (s < 3.6) return null; const u = rng.range(0.5, f.len - 0.5 - s); const v = v0 + (v1 - v0 - s) * 0.6; picture(f, rng.int(0, 7), u, v, s, cloth); return [u, v, u + s, v + s];
}
// One of the boards for house fronts, h high; its foot is at (u, v).
export const notice = (f, k, u, v, h, out) => daub(f, k * 256, NOTICES, 256, 192, u - h / 1.5, v, h, CLOTH.PLAIN, 0xffffff, out, 0, 9);
// The neon of a shop, h high with its middle at (u, v). Some of it buzzes.
export function neon(f, trade, u, v, h, out, buzzes) { daub(f, (SIGN[trade] ?? 0) * 256, NEON, 256, 192, u - h / 1.5, v - h / 2, h, CLOTH.PLAIN, 0xffffff, out, buzzes ? 0.5 : 1, 11); }
// The news between u0 and u1, h high; v is its foot.
export const news = (f, u0, u1, v, h, out, color) => daub(f, 0, NEWS, ((u1 - u0) / h) * 64, 64, u0, v, h, CLOTH.PLAIN, color, out, 1, 12);
// Graffiti somewhere between u0 and u1, if there is room; v is its foot.
export function scrawl(f, u0, u1, v, cloth, rng, k = rng.int(0, 7)) { const h = Math.min(rng.range(1.2, 1.8), (u1 - u0) / 2.67); if (h > 0.8) daub(f, (k % 4) * 512, SPRAY + (k >> 2) * 192, 512, 192, rng.range(u0, u1 - h * 2.667), v, h, cloth, 0xffffff, 0.04, 0, 9); }
// Paint that shows on a wall of this colour.
export const ink = (c) => ((c >> 16) * 0.3 + ((c >> 8) & 255) * 0.6 + (c & 255) * 0.1 > 105 ? 0x2a343c : 0xe8e2d0);
export const name = (f, k, u, v, h, cloth, color, lit) => daub(f, (k % 2) * 1024, NAMED + ((k % NAMES.length) >> 1) * 128, 1024, 128, u, v, h, cloth, color, undefined, lit);
export function number(f, n, u, v, h, cloth, color, out) { [...String(n)].forEach((d, i) => daub(f, Number(d) * 128 + 16, FIGURES, 96, 128, u + i * h * 0.62, v, h, cloth, color, out)); }
// What a shop sells, on a board from u0 to u1 that is out metres in front of the wall; v is the middle of the board, nth: which of its lines.
export function words(f, trade, nth, u0, u1, v, out, color) {
  const list = PLACES[trade]; if (!list) return; const p = list[nth % list.length]; const n = Math.max(1, Math.round((u1 - u0) / 13)); const room = (u1 - u0) / n; const h = Math.min(0.66, ((room - 0.6) * 64) / p.w);
  for (let i = 0; i < n; i++) daub(f, p.x, p.y, p.w, 64, u0 + (i + 0.5) * room - (h * p.w) / 128, v - h / 2, h, CLOTH.PLAIN, color, out, 0.3);
}
