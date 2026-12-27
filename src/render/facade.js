// The materials buildings are drawn with. Walls draw their own windows: frame, reveal, curtains and the room behind the glass are found
// by following the line of sight a little way into the wall, so a flat patch of wall has depth.
import * as THREE from 'three';
import { GLOW, NOISE, OVER, U } from './materials.js';
import { BOND, CLOTH, GRID, SPAN, TONES } from './fabrics.js';
import { NEAR, SHOW } from './interiors.js';
import { SHEET } from './adverts.js';
import { WIND } from './living.js';

// Every brick once more a tone of its own, on what the picture says. px: how many metres of wall a pixel holds; far away the tones run together, and are not worked out. h: a number that differs per brick.
const KILN = `${BOND}
  vec3 fired(int cloth, float seed, float joint, vec2 px) {
    float near = clamp(1.5 - 18. * max(px.x * .5, px.y), 0., 1.) * (1. - joint); if (near <= 0. || !gBare) return vec3(1.); vec2 f; vec3 id = brick(vRun / SPAN[cloth] * ${GRID}, cloth == ${CLOTH.OLD}, f); float h = h12(id.xy + seed * 3.7); vec3 tint = vec3(${TONES.at(-1)[1].map((v) => v.toFixed(3)).join(', ')});
    ${TONES.slice(0, -1).map(([, t], k) => `${k ? 'else ' : ''}if (h < ${TONES.slice(0, k + 1).reduce((n, [share]) => n + share, 0).toFixed(3)}) tint = vec3(${t.map((v) => v.toFixed(3)).join(', ')});`).join(' ')}
    return mix(vec3(1.), tint * (.93 + .14 * fract(h * 91.7)), near);
  }`;
// Tables are uniforms, because the compiler takes far longer over constant ones.
const SHARED = (fine) => `uniform highp sampler2DArray uCloth; uniform float uNight, uWet, uTime; uniform vec2 SPAN[${SPAN.length / 2}];
  varying vec3 vW, vAlong; varying vec2 vRun; float gStripe = 0., gMark = 0.; bool gBare = true; ${NOISE} ${fine ? KILN : ''}
  vec3 upward() { return normalize(cross(vNormal, vAlong)); } // up along the surface. Worked out here: a phone lets only fifteen things through from the corners to the pixels
  // How much of a pixel w wide around x lies between a and b.
  float span(float x, float a, float b, float w) { return clamp((min(x + .5 * w, b) - max(x - .5 * w, a)) / w, 0., 1.); }
  // The same for a whole row of openings, 2h wide and one every P metres, because from the side a pixel can hold several of them. x counts from the middle of one.
  float comb(float x, float P, float h, float w) { vec2 e = (clamp(x, -.5 * P, .5 * P) + vec2(-.5, .5) * w) / P + .5, n = floor(e) * 2. * h + clamp((fract(e) - .5) * P + h, 0., 2. * h); return clamp((n.y - n.x) / w, 0., 1.); }
  // Colour and relief of a surface. gMark: joints, holes and where rust begins. gBare: false behind a window or a door, where nobody sees the wall.
  vec3 clad(int cloth, vec3 paint, float seed, out vec3 n) {
    vec2 px = fwidth(vRun);
    if (cloth == ${CLOTH.STRIPES}) { cloth = ${CLOTH.PLAIN}; paint = mix(paint, vec3(.8, .75, .64), clamp((abs(fract(gStripe) - .5) - .25) / max(fwidth(gStripe), 1e-4) + .5, 0., 1.)); }
    bool painted = cloth == ${CLOTH.PAINTED}; if (painted) cloth = ${CLOTH.OLD}; vec4 t = texture(uCloth, vec3(vRun / SPAN[cloth], float(cloth))); n = vec3((t.gb * 255. - 128.) / 127., 1.); float v = t.r - .5; gMark = t.a;
    if (cloth == ${CLOTH.TILES}) paint = mix(paint, vec3(.075, .08, .05), t.a * .5);
    if (painted) return max(paint * (1. + v * .5), 0.) * (1. - t.a * .2);
    if (cloth == ${CLOTH.BRICK} || cloth == ${CLOTH.OLD}) return mix(max(paint${fine ? ' * fired(cloth, seed, t.a, px)' : ''} * (1. + v * vec3(1.7, 2.1, 2.2)), 0.), mix(mix(vec3(.17, .155, .14), vec3(.42, .38, .32), fract(seed * .137)), paint * 1.3 + .015, .45) * .84, t.a * .85); // joints lie deep, so less light gets there
    return max(paint * (1. + v * 2.), 0.) * (1. - t.a * .22);
  }`;

// The sun with its shadow, as three.js filters it, but without looking anything up for walls that face away from it.
// It takes the place of getShadow by a macro, which leaves the chunk with the lights as it is for whoever else wants to change it.
const SUN = `
  float sunlight(float facing, sampler2DShadow map, vec2 size, float strength, float bias, float radius, vec4 at) {
    if (facing <= 0. || gSun <= 0.) return 0.; vec3 p = at.xyz / at.w; p.z += bias; if (min(p.x, p.y) < 0. || max(p.x, max(p.y, p.z)) > 1.) return gSun;
    float phi = interleavedGradientNoise(gl_FragCoord.xy) * PI2, s = 0.; for (int i = 0; i < 5; i++) s += textureGrad(map, vec3(p.xy + vogelDiskSample(i, 5, phi) * radius / size, p.z), vec2(0.), vec2(0.)); return gSun * mix(1., s * .2, strength); }
  #define getShadow(map, size, strength, bias, radius, at) sunlight(dot(geometryNormal, directLight.direction), map, size, strength, bias, radius, at)`;

const VERTEX = `varying vec3 vW, vAlong; varying vec2 vRun;
  vec3 linear(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }`;
const PLACE = `vW = position; vec3 along = abs(normal.y) > .999 ? vec3(1., 0., 0.) : normalize(vec3(normal.z, 0., -normal.x)); vec3 up = normalize(cross(normal, along));
  vRun = vec2(dot(vW, along), dot(vW, up)); vAlong = (viewMatrix * vec4(along, 0.)).xyz;`;

// Everything the standard shader needs to know comes from the g... variables above.
function hook(s, fine, uniforms, vertexHead, vertexBody, fragmentHead, look) {
  Object.assign(s.uniforms, uniforms, { uNight: U.night, uWet: U.wet, uTime: U.time });
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERTEX}\n${vertexHead}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${PLACE}\n${vertexBody}`);
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nfloat gRough = .9, gMetal = 0., gShade = 1., gSun = 1., gPane = 0., gF0 = .04, gSky = 1., gGloss = 1.; vec3 gN = vec3(0., 0., 1.), gGlow = vec3(0.);')
    .replace('#include <lights_physical_pars_fragment>', `${THREE.ShaderChunk.lights_physical_pars_fragment.replace('max( material.roughness, 0.045 )', 'material.roughness')}\n${SHARED(fine)}\n${fragmentHead}`)
    .replace('#include <color_fragment>', look)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gMetal;')
    .replace('#include <normal_fragment_maps>', 'normal = normalize(vAlong * gN.x + upward() * gN.y + normal * gN.z);')
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gGlow;')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = mix(material.specularColor, vec3(gF0), gPane); material.specularColorBlended = mix(material.specularColorBlended, vec3(gF0), gPane); material.roughness = mix(material.roughness, .018, gPane);') // glass is smoother than three.js allows for: a street lamp would show in it as a big soft blot
    .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n${SUN}\n#endif`)
    .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= gSky;')
    .replace('#include <aomap_fragment>', '#if NUM_DIR_LIGHTS > 0\n#ifdef CORNERS\nconst float back = .04;\n#else\nconst float back = .07;\n#endif\nvec3 up = viewMatrix[1].xyz, sun = directionalLights[0].direction; reflectedLight.indirectDiffuse += material.diffuseColor * RECIPROCAL_PI * directionalLights[0].color * (back * max(dot(sun, up), 0.) * (1. - dot(normal, up)) * (1. - .7 * max(dot(normal, sun), 0.)));\n#endif\nreflectedLight.indirectDiffuse *= gShade; reflectedLight.indirectSpecular *= gShade; reflectedLight.directSpecular *= gGloss;'); // a street in the sun lights the walls in the shade; where there are CORNERS, most of that comes from light.js, which knows which streets do
}

const WALL_VERTEX = `attribute vec2 cell; attribute vec4 size, form, bars, kind, wall, frame, trim; varying vec2 vCell;
  varying vec4 vSize, vForm, vBars, vKind, vWall, vFrame, vTrim;`;
const WALL_BODY = `vCell = cell;
  vSize = size; vForm = vec4((form.x / 255. - .5) * 4., form.y / 255., form.z / 127., form.w); vBars = vec4(bars.x, bars.y / 255., bars.z / 1000., bars.w); vKind = kind;
  vWall = vec4(linear(wall.rgb), wall.a); vFrame = vec4(linear(frame.rgb), frame.a * 255. / 2000.); vTrim = vec4(linear(trim.rgb), trim.a);`;
const WALL_HEAD = `varying vec2 vCell; varying vec4 vSize, vForm, vBars, vKind, vWall, vFrame, vTrim; uniform highp sampler2DArray uRooms, uGoods;
  // Height of the top of the opening at x: straight or an arch.
  float crown(float x) { if (vForm.z < .004) return vSize.w; float R = (vSize.z * vSize.z + vForm.z * vForm.z) / (2. * vForm.z); return vSize.w - R + sqrt(max(R * R - x * x, 0.)); }
  // Glazing bars between n panes over a width of 2h: how much of the pixel they cover, and how far to which side of the nearest one x is.
  float bars(float x, float h, float n, float w, out float far) { float q = (x / h * .5 + .5) * n, i = floor(q + .5); far = (q - i) * 2. * h / n; return n < 1.5 ? 0. : mix(i < .5 || i > n - .5 ? 0. : span(far, -vFrame.w, vFrame.w, w), vFrame.w * (n - 1.) / h, smoothstep(.4, .8, w * n / h * .5)); }
  // Woodwork of the window at p, measured from the middle of the opening: 1 where there is wood. pane tells the panes apart, low is 1 below the transom.
  float joinery(vec2 p, vec2 w, vec2 P, vec4 b, out vec2 pane, out float low, out vec2 far) {
    float f = vBars.z; vec2 h = vSize.zw - f; float top = crown(p.x) - f, open = comb(p.x, P.x, h.x, w.x) * comb(p.y - (top - h.y) * .5, P.y, (top + h.y) * .5, w.y), n = b.x, m = b.y, t = 2. * h.y * vBars.y - h.y; low = 0.;
    bool shut = vBars.y > .99, above = vBars.y > 0. && !shut && p.y > t;
    if (shut) low = 1.; else if (vBars.y > 0.) { low = 1. - span(p.y, t, 99., w.y); open *= 1. - span(p.y, t - f * .5, t + f * .5, w.y); if (above) { n = b.z; m = vBars.y < .6 ? m : 1.; } }
    float base = above ? t : -h.y, tall = vBars.y > 0. && !shut && !above ? t + h.y : h.y - base; pane = floor(vec2((p.x / h.x * .5 + .5) * n, (p.y - base) / tall * m)) + vec2(0., above ? 7. : 0.);
    return 1. - open * (1. - bars(p.x, h.x, n, w.x, far.x)) * (1. - bars(p.y - base - tall * .5, tall * .5, m, w.y, far.y));
  }
  // Every room is painted as seen from the middle in front of its window: where in that picture does a line of sight end?
  // q: where it passes the glass, from the middle of the room; k: how far it moves sideways per metre of depth; h: half the room.
  vec2 spot(vec2 q, vec2 k, vec2 h, float deep, float z) { deep *= ${NEAR}; return (q + k * z) / h * .5 * deep / (deep + z) + .5; }
  float reach(vec2 q, vec2 k, vec2 h, float deep) { vec2 t = (h * sign(k) - q) / (k + sign(k) * 1e-4); return clamp(min(t.x, t.y), 0., deep); }
  uniform vec4 ${Object.entries(SHOW).map(([k, v]) => `${k}[${v.length / 4}]`)};
  // Picture nth of a trade on a card that stands upright and turns towards the viewer. at: where along the wall, how far behind the glass, and how high its foot is; o: where the
  // line of sight passes the glass, along the wall and in height; k as above; l: how many metres of glass a pixel holds, as a power of two. Its colour comes back times its alpha.
  vec4 card(int set, float nth, float mirror, vec3 at, vec2 o, vec2 k, float l) {
    vec4 C = CARD[set]; vec2 T = vec2(C.y, 2. * C.z); float turn = 1. / (1. + k.x * k.x), dx = o.x + k.x * at.y - at.x; vec2 q = vec2(dx * sqrt(turn) / C.x + .5, (o.y + k.y * (at.y - dx * k.x * turn) - at.z) / (C.x * T.x / T.y));
    if (min(q.x, q.y) < 0. || max(q.x, q.y) > 1.) return vec4(0.); if (mirror > .5) q.x = 1. - q.x;
    float size_ = float(textureSize(uGoods, 0).x); l = clamp(l + .25 * log2(turn) + log2(size_ / (C.x * T.x)), 0., 8.); vec2 m = min(.5 * exp2(ceil(l)) * T / size_, .5);
    vec4 t = textureLod(uGoods, vec3((vec2(mod(nth, T.x), floor(nth / T.x)) + clamp(q, m, 1. - m)) / T, float(set)), l); t.rgb *= t.rgb / max(t.a, .004); return t;
  }
  // What is behind the glass of a shop in front of its room: goods on two steps, on a bar or hanging from a rail, and customers, one in every other stretch of 2.6 m. room: the
  // picture of the room, z: how far the line of sight goes in it, lot: a number for the shop; show: whether there are goods. All of it is one loop, and one that ends where only
  // the graphics card can tell, because the compiler takes most of a second longer otherwise.
  vec3 shown(vec3 room, float z, int set, bool show, vec2 o, vec2 k, float l, float lot, vec3 lamp, vec3 day) {
    vec4 C = CARD[set], P = ROWS[set * 2], Q = ROWS[set * 2 + 1]; bool bar = P.w > 2., two = Q.w > 0., own = two && Q.x > 0. && !bar; float z0 = abs(P.x), z1 = abs(Q.x), mid = bar ? z1 + .04 : own ? (z0 + z1) * .5 : z0 + .3, side_ = k.x < 0. ? -1. : 1.;
    // Where the line of sight ends on a step, on its front or on its top, which is darker around the goods.
    float y0 = o.y + k.y * .05, y1 = o.y + k.y * mid, down = min(k.y, -1e-4), t0 = (P.y - o.y) / down, t1 = (Q.y - o.y) / down, hit = 99., face = 0.; vec2 top = vec2(9.); show = show && P.w > 0.;
    if (show) {
      if (y0 < P.y) { if (!bar || y0 > P.y - .05) { hit = .05; face = P.y - y0; } }
      else if (t0 > 0. && t0 < mid) { hit = t0; top = vec2((fract((o.x + k.x * t0) / P.z) - .5) * P.z, t0 - z0); }
      else if (own && y1 < Q.y) { hit = mid; face = Q.y - y1; }
      else if (own && t1 > 0. && t1 < z1 + .25) { hit = t1; top = vec2((fract((o.x + k.x * t1) / Q.z) - .5) * Q.z, t1 - z1); }
    }
    int more = int(clamp(ceil(.42 * C.x * sqrt(1. + k.x * k.x) / (two ? min(P.z, Q.z) : P.z) - .44), 0., 2.)), row = 2 * more + 1, goods = show ? two ? 2 * row : row : 0; vec4 A = vec4(0.); float ground = k.y < 0. ? -o.y / k.y : 99.;
    for (int i = 0; i < goods + 2 && A.a < .97; i++) {
      bool who = i >= goods; if (who && hit < 90.) break; int r = i / row; vec4 R = who ? vec4(2., 0., 2.6, .55) : r < 1 ? P : Q; vec2 pick = who ? vec2(0., 8.) : r < 1 ? PICK[set].xy : PICK[set].zw; float x = (o.x + k.x * abs(R.x)) / R.z, n = floor(x);
      // The nearest one first. The pictures take turns, so that neighbours are never the same; on the second row every other turn may come from another trade.
      n += who ? i == goods ? 0. : fract(x) < .5 ? -1. : 1. : float(i - r * row - more) * side_; float a = h12(vec2(n + (who ? 90. : 40. * float(r)), lot)), c = fract(a * 13.7), m = mod(n + lot * (1. + float(r)), pick.y * 2.); if (a > (R.w > 2. ? R.w - 2. : R.w)) continue;
      vec3 at = vec3((n + .5 + (c - .5) * (who ? .4 : .12)) * R.z, who ? 1.5 + 1.4 * fract(a * 37.1) : abs(R.x), R.y); if (who && ground < z + .02) { vec2 q = vec2(o.x + k.x * ground - at.x, ground - at.y) / .34; room *= 1. - .5 * exp(-dot(q, q)); }
      if (at.y > (who ? z : hit)) continue; vec4 t = card(who ? CARD.length() - 1 : r > 0 && m >= pick.y ? int(C.w) : set, pick.x + mod(m, pick.y), step(.5, fract(a * 57.3)), at, o, k, who ? l + log2(1. + at.y / length(vViewPosition)) : l);
      t.rgb *= lamp + day * (who ? mix(.3, .04, at.y / 5.5) : .42); A += (1. - A.a) * t;
    }
    if (show && two && Q.x < 0.) A += (1. - A.a) * vec4(.15 * lamp, 1.) * span(o.y + k.y * z1, Q.y + C.x * C.y / C.z * .5 - .012, Q.y + C.x * C.y / C.z * .5 + .012, exp2(l));
    if (hit < 90.) room = STEP[set].rgb * (lamp + day * .42) * (face > 0. ? (.56 - .16 * min(face, 1.)) * (1. + .3 * step(face, .015) - .35 * span(abs(fract((o.x + k.x * hit) / .55) - .5) * .55, 0., .006, exp2(l))) : 1. - .55 * exp(-1.3 * dot(top, top) / (.16 * C.x * C.x))); return room * (1. - A.a) + A.rgb;
  }`;

// What years of rain leave on a wall, and where: damp that climbs out of the ground, with moss in its joints and salt along its edge; and on steel rust, and paint that the sun has bleached.
const WEAR = `
  vec4 G = vec4(.5); if (gBare) { vec2 fine_ = 5.3 / SPAN[${CLOTH.WEATHER}]; G = textureLod(uCloth, vec3(vRun * fine_ + seed * vec2(.21, .47), ${CLOTH.WEATHER}.), log2(max(px.x * fine_.x, px.y * fine_.y) * float(textureSize(uCloth, 0).x))); // the same weather, but finer; looked up once, which is a good deal cheaper than from all sides
  if (abs(vKind.x - ${CLOTH.STEEL}.) < .5) {
    float rust = .82 * gMark * smoothstep(.42, .8, .65 * patches + .5 * G.b), pale = smoothstep(.42, .85, patches * .75 + G.r * .35);
    c = mix(c, vec3(dot(c, vec3(.4, .4, .2))) * 1.25 + .03, .34 * pale); c *= 1. - .2 * smoothstep(.5, .85, G.g) * W.g; c = mix(c, vec3(.125, .052, .024) * (.45 + 1.1 * G.r), rust);
  } else if (shop < .5) {
    if (vW.y < 1.7) {
      float rise = .14 + .85 * W.b * W.b + .3 * (G.r - .4), damp = smoothstep(rise + .08, rise * .4, vW.y + (G.b - .5) * .2), moss = damp * smoothstep(.42, .72, G.r * .6 + W.r * .5) * (.22 + .78 * gMark), salt = abs(vKind.x - ${CLOTH.BRICK}.) < 1.5 ? smoothstep(.3, 0., abs(vW.y - rise - .2)) * smoothstep(.45, .85, G.b) : 0.;
      c *= 1. - .26 * damp; c = mix(c, vec3(.05, .062, .022), .8 * moss); c = mix(c, vec3(.5, .47, .42), .2 * salt);
    }
    c *= 1. - .16 * smoothstep(.5, .85, G.g) * smoothstep(.45, .8, W.g);
  } }`;
const WALL_LOOK = (fine) => `
  vec3 E = normalize(vec3(dot(vViewPosition, vAlong), dot(vViewPosition, upward()), dot(vViewPosition, vNormal))); vec2 px = max(fwidth(vRun), vec2(1e-4)); float seed = floor(vKind.z + .5);
  vec4 W = texture(uCloth, vec3(vRun / SPAN[${CLOTH.WEATHER}] + seed * vec2(.37, .61), ${CLOTH.WEATHER}.));
  vec2 cell_ = vec2(vCell.x, vCell.y - 40. * floor((vCell.y + .5) / 40.)), H = vSize.zw, id = floor(vCell), q = vCell - id, p0 = vec2(q.x - .5, .5 - q.y) * vSize.xy; p0.y -= vForm.x; int flags = int(vForm.w + .5);
  // Flag 128: one window in the middle of an odd shape instead of a grid.
  bool window = H.x > 0. && ((flags & 128) == 0 || (id.x == 0. && floor(cell_.y) == 0.)); float top = window ? crown(p0.x) : 0.; gBare = !window || abs(vKind.y - 6.) < .5 || abs(p0.x) > H.x - px.x || p0.y < px.y - H.y || p0.y > top - px.y;
  vec3 c = clad(int(vKind.x + .5), vWall.rgb, seed, gN); float patches = W.r; if (abs(vKind.x - ${CLOTH.STEEL}.) < .5) W.rb = mix(W.rb, vec2(.5, .8), .75); if (abs(vKind.x - ${CLOTH.PLASTER}.) < .5 || abs(vKind.x - ${CLOTH.PAINTED}.) < .5) W.rg = mix(vec2(.52, .4), W.rg, .65);
  // Weather: patches, streaks, splashes near the ground, and the dark soaked look of wet stone.
  float shop = step(7.5, vKind.y), fromTop = cell_.y * vSize.y, foot = exp(-max(vW.y, 0.) * 1.4), wet = uWet * mix(.35, 1., W.b);
  c *= (.84 + .32 * W.r) * (1. - foot * (.12 + .4 * W.b)) * (1. - .2 * smoothstep(.55, 1., W.g) * (.4 + .6 * exp(-fromTop * .5)));${fine ? WEAR : ''}
  c *= 1. - .3 * wet; gRough = mix(.92, .55, wet * .7);
  gShade = (1. - vWall.a * (1. - shop) * exp(-fromTop * 1.3)) * (1. - .35 * foot);
  if (vTrim.a > 0.) gShade *= 1. - vTrim.a * exp(-fract(cell_.y) * vSize.y * 1.5);
  if (window) {
    // Sill, lintel, joints and stone courses on the face of the wall.
    if ((flags & 16) > 0) { float b = span(p0.y, H.y - vForm.z - .02, H.y - vForm.z + .16, px.y) + span(p0.y, -H.y - .16, -H.y + .02, px.y); c = mix(c, vTrim.rgb * (.8 + .3 * W.r) * (1. - .25 * wet), b); gN.xy *= 1. - b; }
    if ((flags & 64) > 0) { float j = max(span(abs(q.x - .5) * vSize.x, vSize.x * .5 - .012, 99., px.x), span(abs(q.y - .5) * vSize.y, vSize.y * .5 - .012, 99., px.y)); c *= 1. - .6 * j; }
    float lt = p0.y - top, wide = span(p0.x, -H.x - .13, H.x + .13, px.x); int lint = flags & 15;
    if (lint > 0) {
      float l = lint == 3 ? span(max(abs(p0.x) - H.x, lt), 0., .15, max(px.x, px.y)) * step(-H.y, p0.y) : wide * span(lt, 0., .23, px.y); vec3 lc = vTrim.rgb * (.85 + .3 * W.r) * (1. - .25 * wet);
      if (lint == 2) { float fan = p0.x * 1.4 / (1.4 + max(lt, 0.)), j = abs(fract(fan / .072) - .5) * .072; lc = vWall.rgb * 1.12 * (.8 + .4 * h12(vec2(floor(fan / .072), seed))) * mix(1., mix(1.35, 1., span(j, 0., .031, px.x)), clamp(1.6 - px.x * 40., 0., 1.)) * (1. - .25 * wet); }
      c = mix(c, lc, l); gN.xy *= 1. - l; gShade *= 1. - .3 * wide * span(lt, .23, .27, px.y);
    }
    if ((flags & 32) > 0) {
      float s = wide * span(p0.y, -H.y - .09, -H.y, px.y), under = wide * step(p0.y, -H.y - .09) * exp((p0.y + H.y + .09) * 9.);
      c = mix(c, vTrim.rgb * (1. - .25 * wet), s); gN.xy *= 1. - s; gShade *= 1. - .45 * under; gSun *= 1. - .7 * wide * span(p0.y, -H.y - .17, -H.y - .09, px.y); ${fine
    // Water runs off a sill at both ends most of all, and draws long thin streaks.
    ? 'float drop = -p0.y - H.y - .09; if (drop > 0. && gBare) c *= 1. - (.34 * exp(-abs(abs(p0.x) - H.x - .07) * 20.) * smoothstep(.2, .6, G.g) + .3 * wide * smoothstep(.45, .8, G.g)) * exp(-drop * mix(2.6, 1., h12(id + seed)));'
    : 'c *= 1. - .22 * wide * W.g * step(p0.y, -H.y) * exp((p0.y + H.y) * 1.6);'}
    }
    vec2 P = (flags & 128) > 0 ? vec2(99.) : vSize.xy; float hole = comb(p0.x, P.x, H.x, px.x) * comb(p0.y - (top - H.y) * .5, P.y, (top + H.y) * .5, px.y);
    if (hole > 0.) {
      float d = vForm.y; vec2 k = -E.xy / max(E.z, .14), p = p0 + k * d; float topP = crown(p.x);
      vec3 L = directionalLights[0].direction, S = vec3(dot(L, vAlong), dot(L, upward()), dot(L, normalize(vNormal)));
      // The sides of the opening.
      vec2 t = (vec2(H.x, k.y > 0. ? top : H.y) * sign(k) - p0) / (k + sign(k) * 1e-4); float side_ = step(t.x, t.y), deep = clamp(min(t.x, t.y) / d, 0., 1.);
      vec3 rc = mix(k.y < 0. ? vTrim.rgb : vWall.rgb, vWall.rgb, side_) * .92 * (1. - .3 * wet), rn = side_ > .5 ? vec3(-sign(k.x), 0., .05) : vec3(0., -sign(k.y), .05);
      // Frame and glass. The woodwork is looked up twice, the second time a little deeper, which gives it thickness. calm: 0 when a pixel holds more than one window.
      vec4 b = vec4(mod(floor(vBars.x + .5), 16.), floor((vBars.x + .5) / 16.), mod(floor(vBars.w + .5), 16.), floor((vBars.w + .5) / 16.));
      float in1 = comb(p.x, P.x, H.x, px.x) * comb(p.y - (topP - H.y) * .5, P.y, (topP + H.y) * .5, px.y), calm = clamp(1.4 - 1.6 * max(px.x / P.x, px.y / P.y), 0., 1.), low, low2; vec2 pane, pane2, far, far2, p2 = p + k * .035; int set = int(vKind.y + .5);
      float wood = joinery(p, px, P, b, pane, low, far), wood2 = joinery(p2, px, P, b, pane2, low2, far2), leaf = b.w > .5 && b.w < 1.5 ? low2 : 0., tint = b.w > 1.5 ? low2 : 0., lite = set == 3 && b.y > 2.5 ? span(p2.y, (2. * vBars.y * (1. - 1. / b.y) - 1.) * (H.y - vBars.z), 99., px.y) : 0., glass = set == 6 ? 0. : (1. - wood) * (1. - wood2) * (1. - leaf * (1. - lite));
      float edge = min(H.x - abs(p.x), min(topP - p.y, p.y + H.y)), open = span(p.x + S.x / max(S.z, .1) * d, -H.x, H.x, .03 + px.x) * span(p.y + S.y / max(S.z, .1) * d, -H.y, topP, .03 + px.y) * step(0., S.z);
      // Doors and panels: the lower part is closed and has bevelled fields; a front door also has a brass knob and letter box, and glass in the top row if it has three.
      float inner = leaf * step(vBars.z, edge) * clamp(1.5 - px.x * 60., 0., 1.), m1 = min(abs(far2.x), abs(far2.y)), sink = inner * (smoothstep(.05, .056, m1) - smoothstep(.066, .072, m1)), rise = inner * (smoothstep(.085, .092, m1) - smoothstep(.115, .122, m1)), brass = 0.;
      vec2 to = abs(far2.x) < abs(far2.y) ? vec2(sign(far2.x), 0.) : vec2(0., sign(far2.y)), slope = to * (sink * .8 - rise * .35) * E.z;
      vec3 fc = mix(vFrame.rgb, vTrim.rgb * (1. + to.y * (sink * .55 - rise * .25)) * (1. - .3 * inner * smoothstep(.05, .06, m1) * smoothstep(.1, .09, m1)), leaf * step(vBars.z, edge)) * mix(.5, 1., max(wood, leaf)), view = vec3(0.), gc = vec3(0.);
      if (set == 3 && leaf > .5) { vec2 r = vec2(p.x - H.x + vBars.z + .075, p.y + H.y - 1.05); brass = clamp((.035 - length(r)) / px.x + .5, 0., 1.); if (brass > 0.) slope = r * 22.; float flap = span(p.x, -.14, .14, px.x) * span(r.y, -.028, .028, px.y); brass = max(brass, flap); fc = mix(fc, vec3(.58, .4, .15) * (1. - .7 * flap * span(p.x, -.12, .12, px.x) * span(r.y, -.022, -.008, px.y)), brass); }
      if (glass > .002) {
        float share = mod(floor(vKind.w + .5), 16.), drape = floor((vKind.w + .5) / 16.), lod = .5 * log2(px.x * px.y); vec3 sky = hemisphereLights[0].skyColor;
        if (set > 7) {
          // One room behind several windows: vKind.w is its width, vWall.a where in it this patch of wall begins. Those of shopfronts.js reach from the pavement to 3.2 m, where the
          // windows end, and have customers and a display. Their seed is 200, plus 1 where there is no display, 2 for a room seen in a mirror, and 4 times a number for the shop.
          bool real = seed > 199.; float bits = seed - 200., lot = floor(bits * .25); vec2 room = vec2(floor(vKind.w + .5) * .1, real ? 3.2 : vSize.y), h = room * .5, g = vec2(mod(vWall.a * 25.5 + vCell.x * vSize.x + p2.x - p0.x, room.x) - h.x, p2.y + vForm.x + h.y - vSize.y * .5);
          float size_ = float(textureSize(uGoods, 0).x), l = lod + log2(size_ / room.x), m = 1.5 * exp2(max(l, 0.)) / size_, z = reach(g, k, h, 5.5); vec2 uv = spot(g, k, h, 5.5, z); if (real && mod(bits, 4.) > 1.5) uv.x = 1. - uv.x;
          vec4 in_ = textureLod(uGoods, vec3(uv.x, .5 + .5 * clamp(uv.y, m, 1. - m), float(set - 8)), l); vec3 lamp = vec3(1., .9, .74) * mix(.42, 1.35, uNight), day = sky * (1. - uNight); view = in_.rgb * in_.rgb * (lamp + day * mix(.3, .04, z / 5.5) + in_.a * uNight * 1.5);
          if (real) view = shown(view, z, set - 8, mod(bits, 2.) < .5, vec2(vRun.x + p2.x - p0.x, g.y + h.y), k, lod, lot, lamp, day);
        } else {
          vec2 rid = vec2(floor(id.x / share), id.y) + seed * 3.; float a = h12(rid + 1.5), b2 = fract(a * 57.31), e = h12(id + seed * 5. + 3.3), n = fract(a * 411.7);
          float layer = set < 2 ? (set > 0 && n > .72 ? 6. + step(.94, n) : floor(fract(n * 7.) * 6.)) : set < 3 ? 8. + floor(n * 4.) : float(set + 9), D = set == 2 ? 7. : 4.5; bool tv = layer > 4.5 && layer < 5.5;
          float lit = set == 2 ? .36 : set < 2 ? mix(.05, tv ? .85 : .6, uNight) : set == 3 ? mix(.3, .92, uNight) : set == 4 ? 1. : .4; lit = mix(lit, step(h12(vec2(a * 917., floor(uTime * .0025 + a * 31.))), lit), calm); // now and then somebody comes home or goes to bed
          vec3 lamp = set == 2 ? (b2 < .7 ? vec3(.87, .95, 1.) : vec3(1., .86, .64)) : b2 < .55 ? vec3(1., .7, .4) : b2 < .84 ? vec3(1., .82, .58) : b2 < .92 ? vec3(.9, .95, 1.) : vec3(1., .55, .32); if (tv) lamp = vec3(.4, .62, 1.) * (.5 + .6 * fract(sin(floor(uTime * 7.) * 12.99 + a * 90.) * 437.6));
          vec2 room = vec2(share * vSize.x, vSize.y), h = room * .5, g = vec2(p2.x + (mod(id.x, share) + .5) * vSize.x - h.x, p2.y + vForm.x);
          float z = reach(g, k, h, D); vec4 in_ = textureLod(uRooms, vec3(spot(g, k, h, D, z), layer), lod + log2(float(textureSize(uRooms, 0).x) / room.x));
          vec3 night = lamp * lit * mix(.3, set == 2 ? .95 : 1.4 + fract(a * 91.7), uNight), day = sky * mix(.6, .1, sqrt(z / D)); view = in_.rgb * in_.rgb * (night + day * (1. - .8 * uNight) + in_.a * lit * lamp * 1.3 * uNight);
          // Curtains and blinds, and now and then something on the window sill.
          float cur = 0.; vec3 cc = vec3(.8, .77, .7);
          if (drape > .5) {
            vec2 p3 = p + k * .1; float x = abs(p3.x) / H.x, y = p3.y / H.y * .5 + .5;
            if (drape < 1.5) {
              float fold = sin(p3.x * 58. + sin(p3.x * 17. + b2 * 9.) * 2.), shut = b2 < .34 ? .0 : b2 < .7 ? .2 + .2 * a : b2 < .84 ? .42 : 1.02; cc = e < .58 ? vec3(.7, .67, .59) : e < .7 ? vec3(.56, .47, .36) : e < .79 ? vec3(.24, .1, .08) : e < .88 ? vec3(.15, .2, .25) : e < .95 ? vec3(.36, .3, .19) : vec3(.18, .22, .16);
              cur = span(x, 1. - shut + .015 * fold, 2., px.x / H.x); cc *= .72 + .28 * fold * clamp(1.4 - px.x * 25., 0., 1.);
              if (e > .7 && shut < .9) {
                float web = fract(a * 733.1), high = .34 + .24 * fract(web * 7.); vec2 loop = vec2(.1, .08) * (web < .4 ? .7 : web < .75 ? .9 : .5), g2 = abs(fract(vec2(p3.x / loop.x + .5 * floor(p3.y / loop.y), p3.y / loop.y)) - .5);
                float r = web < .4 ? length(g2) : web < .75 ? .85 * (g2.x + g2.y) : g2.x * 1.1, knot = smoothstep(.13, .07, abs(r - .3)) + smoothstep(.14, .08, r) - .4, hem = smoothstep(.02, .0, abs(p3.y - (2. * high - 1.02) * H.y)) * .3, lace = (.62 + .24 * knot * clamp(1.6 - px.x * 7. / loop.x, 0., 1.) + hem) * span(y, 0., high, px.y / H.y);
                cc = mix(cc, vec3(.82, .82, .78) * (.85 + .15 * fold), lace * (1. - cur)); cur = max(cur, lace); }
              vec2 s = vec2(p3.x / 1.6 + .5, (p3.y + H.y - vBars.z) / .6); if (a > .42 && shut < .9 && s.y > 0. && s.y < 1. && abs(s.x - .5) < .5) { vec4 item = textureLod(uRooms, vec3(s.x, (floor(e * 4.) + s.y) * .25, 15. + step(.5, n)), lod + log2(float(textureSize(uRooms, 0).x) / 1.6)); float o = item.a * (1. - .6 * cur); view = view * (1. - o) + item.rgb * item.rgb * (sky * .4 * (1. - .7 * uNight) + night * .5) * (1. - .6 * cur); }
            } else { float down = b2 < .55 ? 0. : (1. - floor(e * 5.) / 5.) * .8, slat = abs(fract(p3.y * 18.) - .5) * 2.; cur = span(y, 1. - down, 2., px.y / H.y); cc = mix(vec3(.55, .56, .54), vec3(.2, .22, .23), step(1.5, b.w)) * mix(.8, .6 + .4 * slat, clamp(1.5 - px.y * 40., 0., 1.)); }
          }
          view = mix(view, cc * lamp * lit * mix(.05, .7, uNight), cur); gc = cc * cur * .75;
        }
      }
      // Old glass is never quite flat, so every pane mirrors its own piece of sky; near the ground it mirrors the houses across the street.
      float roll = h12(pane2 + id * 3. + seed), gables = vRun.x * .13 - E.x * 6.; vec2 tilt = (vec2(roll, fract(roll * 57.31)) - .5) * calm; float skyline = clamp((13. - vW.y) / 22., -.3, .6) + fract(sin(floor(gables) * 7.3) * 91.7) * .16 - abs(fract(gables) - .5) * .2;
      gF0 = mix(.12, .3, step(1.5, b.w)); float fres = gF0 + (1. - gF0) * pow(clamp(1. - E.z, 0., 1.), 5.), shut2 = 1. - glass; gPane = hole * in1 * glass; gSky = mix(1., mix(.3, 1., smoothstep(skyline - .07, skyline + .07, -E.y)), gPane);
      // Put it together from back to front.
      vec3 ic = mix(mix(gc, vTrim.rgb * .5, tint), fc, shut2), in_ = mix(vec3(tilt * .022, 1.), vec3(slope, 1.), shut2); float ir = mix(.05, mix(.42, .28, brass), shut2);
      if (set == 6) { ic = c * .82; in_ = gN; ir = gRough; } // bricked up: the wall goes on behind the opening
      c = mix(c, mix(rc, ic, in1), hole); gN = mix(gN, mix(rn, in_, in1), hole); gRough = mix(gRough, mix(.8, ir, in1), hole); gMetal = brass * hole * in1 * .85;
      gGlow = view * (1. - fres) * (1. - tint) * gPane; gSun = mix(gSun, mix(1. - deep, open, in1), hole); gShade *= mix(1., mix(1. - .5 * deep, .72 + .28 * smoothstep(0., .16, edge), in1), hole);
    }
  }
  diffuseColor.rgb = c;`;

const SOLID_LOOK = `
  int cloth = int(vSkin.x + .5); if (cloth == ${CLOTH.STRIPES}) gStripe = vSkin.z / 16. + .25 + step(vSkin.y, 60.) * uTime * .4; // the number of the stripe comes with the corners, so that all parts of an awning match; a smooth one is the pole of a barber, which turns
  vec4 W = texture(uCloth, vec3(vRun / SPAN[${CLOTH.WEATHER}] + vSkin.x * .13, ${CLOTH.WEATHER}.)); vec3 c = clad(cloth, vTint.rgb, 3., gN);
  float level = smoothstep(.86, 1., vLevel), wet = uWet * mix(mix(.35, 1., W.b), 1., level), foot = exp(-max(vW.y, 0.) * 1.4), own = vSkin.y / 255.;
  c *= (.88 + .24 * W.r) * (1. - .16 * smoothstep(.55, 1., W.g) * (1. - level)); c *= 1. - .3 * wet; gRough = mix(own, min(own, mix(.58, .42, level)), wet * .75); gMetal = cloth == ${CLOTH.STRIPES} ? 0. : vSkin.z / 255.; float dull = smoothstep(.45, .8, own); gSky = mix(1., .4, dull * (1. - .5 * level)); gGloss = 1. - .7 * dull * (1. - .7 * wet);
  gShade = vTint.a * (1. - .25 * foot); float glow = vSkin.w; gGlow = c * (glow < 127.5 ? glow / 32. : (glow - 128.) / 32. * uNight) + c * hemisphereLights[0].skyColor * (.18 * max(-vLevel, 0.)); // and what the street throws up at undersides
  // A lamp that is off is grey glass. Rough things only catch light after dark and keep their colour.
  if (glow > 127.5 && own < .5) c = mix(vec3(dot(c, vec3(.3)) * .55), c, uNight); diffuseColor.rgb = c;`;

// Old paint on a wall. p: its place on the sheet of adverts.js; which: 0 for lettering, which only takes its shape from the sheet, 10 for the fresher paint of murals, 11 for neon,
// 12 for the news, which runs past in rows of lamps, 13 for smoke, or else the number of a picture; 1 to 8 keep to their own square. The wall shows through where the weather has been at it.
const DAUB = `uniform sampler2D uPaint; varying vec2 vPlace; varying vec4 vTint, vSkin;
  vec4 daub(vec2 p, vec3 ink, float which, int cloth, out vec3 n) {
    float lamps = 1.; if (which > 11.5) { p.x += uTime * .035; vec2 g = vRun / .042; lamps = mix(.55, smoothstep(.52, .3, length(fract(g) - .5)), clamp(1.6 - 3. * max(fwidth(g.x), fwidth(g.y)), 0., 1.)); }
    if (which > .5 && which < 8.5) { const vec2 T = vec2(${SHEET.across}, ${SHEET.down}); vec2 r = vec2(p.x, 1. - p.y) * T, k = vec2(mod(which - 1., 4.), floor((which - 1.) * .25)), m = .75 * fwidth(r) + .001; r = clamp(r, k + m, k + 1. - m) / T; p = vec2(r.x, 1. - r.y); }
    vec4 t = texture(uPaint, p), b = texture(uCloth, vec3(vRun / SPAN[cloth], float(cloth))), W = texture(uCloth, vec3(vRun / SPAN[${CLOTH.WEATHER}] * 1.6 + .37, ${CLOTH.WEATHER}.)); n = vec3((b.gb * 255. - 128.) / 127., 1.);
    return vec4(ink * lamps * (which > .5 && which < 11.5 && abs(which - 10.) > .5 ? t.rgb : vec3(1.)) * (.82 + .2 * W.r) * (1. + (b.r - .5) * .9) * (1. - b.a * .35), t.a * (1. - (abs(which - 10.) < .5 ? .14 : which > 8.5 ? 0. : .38) * smoothstep(.6, .1, W.r + (b.r - .5) * .5 - .25 * W.g)));
  }`;
// Smoke, as wide as in PLUME below and vSkin.z decimetres high: clouds that rise, and let more and more through.
const SMOKE = `if (vSkin.y > 12.5) {
    float v = clamp(vPlace.y, 0., 1.), l = vSkin.z * .1; vec2 m = vec2(vPlace.x * l * mix(.04, .2, v) * .28, -(v * l - uTime * .9) * .3) + vSkin.w * vec2(.37, .61);
    float n = .62 * texture(uCloth, vec3(m, ${CLOTH.WEATHER}.)).r + .38 * texture(uCloth, vec3(m * 2.3 + .4, ${CLOTH.WEATHER}.)).b, w = max(1. - vPlace.x * vPlace.x, 0.);
    diffuseColor = vec4(vTint.rgb, .8 * w * w * smoothstep(0., .05, v) * pow(1. - v, 1.2) * smoothstep(.3, .75, n + .3 * (1. - v))); gRough = 1.; gGlow = vec3(0.);
  } else {`;
const PLUME = `if (skin.y > 12.5) { float l = skin.z * .1, s = run.y; vec2 to = normalize(cameraPosition.xz - position.xz + 1e-3); transformed += vec3(to.y * run.x * l * mix(.04, .2, s) + ${WIND[0]} * l * s * s * .5, l * s, -to.x * run.x * l * mix(.04, .2, s) + ${WIND[1]} * l * s * s * .5); }`;
const PAINT_LOOK = SMOKE + 'vec4 d = daub(vPlace, vTint.rgb, floor(vSkin.y + .5), int(vSkin.z + .5), gN); gRough = .88; gGlow = d.rgb * (vSkin.y < 10.5 ? vTint.a * uNight : (.8 + 2.4 * uNight) * (vTint.a > .8 ? 1. : .3 + .7 * step(.25, h12(vec2(floor(uTime * 12.), 7.))))); diffuseColor = vec4(d.rgb * (1. - .2 * uWet), d.a); }';

// Thin things on a flat sheet. Railings: 0 upright bars, 1 bars under a row of rings, 2 curled bars, 3 level rails, 4 wire mesh, 5 glass. Then 6 a bush, 7 a climbing plant, 8 a bicycle, 9 paint on a wall (the walls of
// houses have a material of their own for that), 10 the edge of an awning, where x counts the stripes, 11 washing on a line, 12 a flag.
const IRON_HEAD = `${DAUB}
  float stroke(vec2 p, vec2 a, vec2 b, float r, float w) { vec2 d = b - a, q = p - a; return clamp((r - length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.))) / w + .5, 0., 1.); }
  float hoop(vec2 p, vec2 c, float r, float t, float w) { return clamp((t - abs(length(p - c) - r)) / w + .5, 0., 1.); }
  // Two layers of small leaves, as many as dense says; which one is seen comes back in id.
  float leaves(vec2 p, float dense, float w, out float id) {
    float a = 0.; id = .5; for (int k = 0; k < 2; k++) { vec2 g = p / .085 + float(k) * vec2(.43, .57), i = floor(g), f = fract(g) - .5; float r = h12(i + 3. + float(k) * 31.), t = r * 19.; f -= (vec2(h12(i + 9.), h12(i + 14.)) - .5) * .4; f = mat2(cos(t), -sin(t), sin(t), cos(t)) * f; float q = step(h12(i + 5.), dense) * clamp((.48 - length(f * vec2(1., 1.75))) * .085 / w + .5, 0., 1.); if (q > a) { a = q; id = fract(r * 7.); } }
    return mix(a, dense * .8, smoothstep(.03, .075, w)); }`;
const IRON_LOOK = `
  float w = max(fwidth(vPlace.x), 1e-4), wy = max(fwidth(vPlace.y), 1e-4); int kind = int(vSkin.x + .5); float h = vSkin.w / (kind > 5 ? 20. : 60.); vec2 p = vPlace; vec3 c = vTint.rgb;
  float gap = .115, x = abs(fract(p.x / gap) - .5) * gap, blur = smoothstep(.35, .8, w / gap), bar_ = mix(clamp((.009 - (gap * .5 - x)) / w + .5, 0., 1.), .16, blur), line = kind > 5 ? 0. : max(span(p.y, h - .035, h, wy), span(p.y, .05, .075, wy));
  if (kind == 0) line = max(line, bar_);
  else if (kind == 1) { float r = abs(length(vec2(x, p.y - h + .11)) - .045); line = max(max(line, max(bar_ * step(p.y, h - .17), clamp((.008 - r) / w + .5, 0., 1.) * step(h - .17, p.y) * (1. - blur))), span(p.y, h - .18, h - .165, wy)); }
  else if (kind == 2) { float f = p.y / h, b = p.x + .034 * sin(f * 9.4) * step(.08, f), x2 = abs(fract(b / gap) - .5) * gap; vec2 o = vec2((fract(p.x / (gap * 4.)) - .5) * gap * 4., p.y - h * .5); line = max(max(line, mix(clamp((.008 - (gap * .5 - x2)) / w + .5, 0., 1.), .15, blur)), clamp((.009 - abs(length(o) - .1)) / w + .5, 0., 1.) * (1. - blur)); }
  else if (kind == 3) { float y = abs(fract(p.y / .16) - .5) * .16; line = max(line, mix(clamp((.011 - (.08 - y)) / wy + .5, 0., 1.), .14, smoothstep(.35, .8, wy / .16))); }
  else if (kind == 4) { vec2 g = abs(fract(p / .05) - .5) * .05; line = max(line, mix(clamp((.003 - (.025 - max(g.x, g.y))) / w + .5, 0., 1.), .2, smoothstep(.2, .7, w / .05))); }
  else if (kind == 5) { float u = abs(fract(p.x / 1.15) - .5) * 1.15; line = max(line, clamp((u - .556) / w + .5, 0., 1.)); if (line < .5) c = vec3(.05, .09, .095) * (.4 + 1.6 * p.y / h); line = max(line, .4 * span(p.y, .1, h - .07, wy)); }
  else if (kind < 8) {
    float L = vTint.a * 12.75, id; vec2 q = vec2(p.x / L * 2. - 1., p.y / h); p += floor(vSkin.z + .5) * vec2(1.7, 3.1);
    float n = vnoise(p * 6.), dense = kind == 6 ? 1. - smoothstep(.62, 1., length(vec2(q.x * .92, max(q.y - .15, 0.) * 1.12)) + (n - .5) * .45) : smoothstep(.0, .3, .16 + .8 * smoothstep(.02, .5, q.y) * smoothstep(1.03, .5, q.y) - abs(q.x - .5 * sin(p.y * 1.1) * q.y) + (n - .5) * .8);
    line = leaves(p, dense, max(w, wy), id); vec3 green = mix(vec3(.022, .06, .018), kind == 6 ? vec3(.1, .2, .045) : vec3(.075, .15, .035), id) * (.45 + .75 * smoothstep(-.1, .9, kind == 6 ? q.y : n)); c = id > .84 && (kind == 7 || q.y > .3) ? c * (.7 + .5 * n) : green;
  } else if (kind == 9) {
    vec4 d = daub(p, c, floor(vSkin.y + .5), int(vSkin.z + .5), gN); c = d.rgb; line = d.a; gGlow = c * vTint.a * uNight;
  } else if (kind == 10) {
    float q = abs(fract(p.x) - .5) * 2., edge = p.y - .07 * (1. - sqrt(max(1. - q * q, 0.))); line = clamp(edge / wy + .5, 0., 1.);
    if (vTint.a > .5) c = mix(c, vec3(.8, .75, .64), clamp((abs(fract(p.x * .5 + .25) - .5) - .25) / (w * .5) + .5, 0., 1.)); c *= .7 + .3 * smoothstep(.008, .02 + wy, edge); gGlow = c * .16;
  } else if (kind == 11) {
    // Every half metre something else: a shirt, trousers, a towel or a pair of socks, all swinging a little.
    float n = floor(vSkin.z + .5), i = floor(p.x / .48), r = h12(vec2(i, n)); if ((i + 1.) * .48 > vTint.a * 12.75 + .05) r = 1.; /* no room for another */ float hue = fract(r * 71.3), d = h - p.y; vec2 q = vec2((fract(p.x / .48) - .5) * .48 - .06 * d * sin(uTime * 1.7 + i * 2.1 + d * 1.5 + n), d); float a = abs(q.x);
    float e = r < .4 ? max(min(max(a - .15 - .02 * d, d - .64), max(a - .225, abs(d - .105) - .08)), .055 - length(q)) : r < .6 ? max(max(a - .135, d - .92), .012 + .04 * d - a - step(d, .28)) : r < .82 ? max(a - .2, d - .74) : r < .94 ? max(abs(a - .09) - .042, d - .25) : 9.;
    line = clamp(-max(e, .02 - d) / max(w, wy) + .5, 0., 1.); c = hue < .3 ? vec3(.78, .77, .72) : hue < .45 ? vec3(.3, .48, .66) : hue < .57 ? vec3(.62, .09, .07) : hue < .7 ? vec3(.06, .09, .2) : hue < .82 ? vec3(.8, .55, .12) : hue < .91 ? vec3(.14, .34, .2) : vec3(.72, .4, .45);
    if (r > .6 && r < .82) c = mix(c, vec3(.8), span(abs(d - .6), .03, .06, wy)); c *= .8 + .2 * sin(q.x * 46. + i * 3.); float rope = span(d, 0., .014, wy); if (rope > line) { line = rope; c = vec3(.5); }
  } else if (kind == 12) {
    // The country, the town (waves and a drop) or the football club; light and shade follow the waves that the corners make.
    float s = p.y / h, k = floor(vSkin.z + .5), x = p.x; c = k < .5 ? s > .667 ? vec3(.55, .03, .035) : s > .333 ? vec3(.8) : vec3(.02, .06, .26) : k < 1.5 ? mix(vec3(.8), vec3(.015, .11, .25), clamp((.45 + .07 * sin(x * 13.) - s) * h / wy + .5, 0., 1.)) : mix(vec3(.04, .3, .1), vec3(.85, .8, .7), clamp((.16 - abs(s - .5 + (x - .7) * .5)) * h / wy + .5, 0., 1.));
    if (k > .5 && k < 1.5) { vec2 q = vec2(x - .42, p.y - h * .72); c = mix(c, vec3(.75, .42, .03), clamp((.12 - length(q * vec2(1. + max(q.y, 0.) * 5., .8))) / w + .5, 0., 1.)); } c *= .8 + .25 * cos(x * 5. - uTime * 4. + vW.x); line = 1.;
  } else {
    vec2 a = vec2(.42, .34), b = vec2(1.46, .34), s = vec2(.78, .82), k = vec2(.9, .3), t = vec2(1.3, .78), g = vec2(1.24, .98); float tyre = max(hoop(p, a, .325, .02, w), hoop(p, b, .325, .02, w)), rim = max(max(hoop(p, a, .295, .006, w), hoop(p, b, .295, .006, w)), max(stroke(p, a, k, .012, w), max(hoop(p, k, .075, .012, w), max(stroke(p, vec2(.1, .66), vec2(.62, .66), .01, w), stroke(p, vec2(.18, .66), a, .008, w)))));
    float spokes = .35 * clamp(1.5 - w * 90., 0., 1.) * max(step(length(p - a), .3) * step(.93, abs(cos(atan(p.y - a.y, p.x - a.x) * 9.))), step(length(p - b), .3) * step(.93, abs(cos(atan(p.y - b.y, p.x - b.x) * 9.)))), frame = max(max(stroke(p, a, s, .014, w), stroke(p, k, s, .019, w)), max(max(stroke(p, k, t, .021, w), stroke(p, s, t, .017, w)), max(stroke(p, b, g, .017, w), max(hoop(p, a, .36, .012, w) * step(.3, p.y), hoop(p, b, .36, .012, w) * step(.42, p.y)))));
    float black = max(stroke(p, vec2(.7, .9), vec2(.92, .91), .035, w), stroke(p, g, vec2(1.12, 1.06), .016, w)); line = max(max(tyre, black), max(max(rim, spokes), frame)); c = frame > max(tyre, max(rim, black)) ? c : rim + spokes > max(tyre, black) ? vec3(.3) : vec3(.012);
  }
  if (line < .04) discard; diffuseColor = vec4(c * (1. - .2 * uWet), line); gRough = kind == 9 ? .88 : vSkin.y / 255.; gMetal = kind > 5 ? 0. : vSkin.z / 255.;`;

// fine: with the wear of single bricks, sills and bolts.
export function materials({ cloth, rooms, shops, paint, fine = true }) {
  const uniforms = { uCloth: { value: cloth }, uRooms: { value: rooms }, uGoods: { value: shops }, uPaint: { value: paint }, ...Object.fromEntries(Object.entries({ SPAN, ...SHOW }).map(([k, value]) => [k, { value }])) };
  const make = (o, ...parts) => { const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, shadowSide: THREE.DoubleSide, ...o }); m.onBeforeCompile = (s) => hook(s, fine, uniforms, ...parts); m.customProgramCacheKey = () => `${fine} ${parts[3]}`; return m; };
  const SKIN = 'varying vec4 vTint, vSkin;'; const sheet = [`attribute vec2 run; attribute vec4 tint, skin; varying vec2 vPlace; ${SKIN}`, 'vTint = vec4(linear(tint.rgb), tint.a); vSkin = skin; vPlace = run;'];
  return {
    wall: make({}, WALL_VERTEX, WALL_BODY, WALL_HEAD, WALL_LOOK(fine)),
    solid: make({}, `attribute vec4 tint, skin; varying float vLevel; ${SKIN}`, 'vTint = vec4(linear(tint.rgb), tint.a); vSkin = skin; vLevel = normal.y;', `varying float vLevel; ${SKIN}`, SOLID_LOOK),
    // Drawn first, without colour: what a wall hides need not be worked out at all.
    depth: new THREE.ShaderMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, vertexShader: 'void main() { vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; }', fragmentShader: 'void main() { gl_FragColor = vec4(0.); }' }),
    glow: new THREE.ShaderMaterial({
      ...GLOW, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uNight: U.night },
      vertexShader: 'attribute vec2 run; attribute vec4 tint; varying vec2 r; varying vec3 c; void main() { r = run; c = tint.rgb * tint.rgb; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uNight; varying vec2 r; varying vec3 c; void main() { gl_FragColor = vec4(c * pow(max(1. - length(r), 0.), 2.2) * uNight * .45, 1.); }',
    }),
    iron: make({ side: THREE.DoubleSide, alphaToCoverage: true }, `${sheet[0]} uniform float uTime;`, `${sheet[1]} if (skin.x > 11.5) transformed += normal * (.17 * run.x * sin(run.x * 5. - uTime * 4. + position.x));`, IRON_HEAD, IRON_LOOK),
    // Far away the paint would lie as deep as its wall, so it is pulled forward.
    paint: make({ ...OVER, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }, sheet[0], sheet[1] + PLUME, DAUB, PAINT_LOOK),
  };
}
