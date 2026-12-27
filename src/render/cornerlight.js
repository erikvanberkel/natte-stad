// The light of light.js worked out for the corners of a shape instead of for every pixel. Leaves and grass lie over one another in many layers, which makes
// that much cheaper, and soft shadows are what they want. Whoever uses it gets the numbers starting with uTown and those of the haze from light.js, which
// hands them to every material; it counts on one sun and one sky (HemisphereLight).
import { ROUND } from './bounce.js';
import { FALLOFF } from './light.js';
import { HAZE } from './sky.js';

export const CORNER_LIGHT = /* glsl */`
  struct HemisphereLight { vec3 direction; vec3 skyColor; vec3 groundColor; }; uniform HemisphereLight hemisphereLights[1]; struct DirectionalLight { vec3 direction; vec3 color; }; uniform DirectionalLight directionalLights[1];
  uniform vec4 uTown, uDrift; uniform sampler2D uTownShade, uTownShops, uClouds; uniform highp sampler2D uTownLampMap, uTownLamps; uniform float uTownLit, uTownShadeAt, uTownPatches, uCover; uniform int uTownMost;
  uniform highp sampler2DShadow directionalShadowMap[1]; uniform samplerCube envMap; uniform mat3 envMapRotation; uniform float envMapIntensity; ${HAZE}${FALLOFF}
  #ifdef CORNERS
    uniform highp sampler3D uTownBounce;${ROUND}
    vec4 aroundAt(vec3 p, vec3 n) { vec4 a = roundAt(uTownBounce, uTown, p, n); return vec4(a.rgb, mix(a.a, 1., .4 * uTownLit)); }
  #else
    uniform sampler2D uTownOpen; vec4 aroundAt(vec3 p, vec3 n) { vec2 o = textureLod(uTownOpen, (p.xz - uTown.xy) * uTown.zw, 0.).rg; return vec4(vec3(0.), mix(mix(o.x, 1., .4 * uTownLit), 1., smoothstep(0., 1., p.y / max(o.y, 1.)))); }
  #endif
  // The share of the sun that is left between houses, trees and clouds.
  float sunAt(vec3 p, vec3 n) {
    vec3 c = (directionalShadowMatrix[0] * vec4(p, 1.)).xyz; vec2 e = abs(c.xy - .5), uv = (p.xz - uTown.xy) * uTown.zw; float far = smoothstep(.43, .49, max(e.x, e.y)), sun = far < 1. ? mix(texture(directionalShadowMap[0], vec3(c.xy, c.z + directionalLightShadows[0].shadowBias)), 1., far) : 1.;
    if (far > 0.) { vec2 s = textureLod(uTownShade, uv + n.xz * 1.2 * uTown.zw, 0.).rg; sun *= mix(1., smoothstep(-1.1, .7, p.y - mix(s.x, s.y, uTownShadeAt)), far); }
    if (uTownPatches > 0.) { vec4 k = textureLod(uClouds, p.xz * .000217 + uSunAt.xz * .13 / (max(uSunAt.y, 0.) + .1) + uDrift.xy, 1.); sun *= 1. - uTownPatches * smoothstep(.03, .16, k.r * .78 + .1 + (k.a - .5) * .3 - mix(.68, .24, uCover)); } return sun;
  }
  // Light from the sky, the shop windows and the lamps. open: how much of the sky the leaves around it leave free; sky: the share that comes from there.
  vec3 softAt(vec3 p, vec3 n, float open, out float sky) {
    vec2 uv = (p.xz - uTown.xy) * uTown.zw; vec4 round_ = aroundAt(p, n); vec3 sum = (mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, .5 * n.y + .5) + PI * textureLod(envMap, envMapRotation * n, 20.).rgb * envMapIntensity) * open * round_.a; sky = 1.; sum += directionalLights[0].color * round_.rgb * open;
    if (uTownLit > .01) { sky = sum.g;
      sum += uTownLit * shineAt(textureLod(uTownShops, uv, 0.), p.y); ivec4 near = lampsAt(uTownLampMap, uTown, p.xz); float room = lampRoom(uTownLamps, near, uTownMost, p.xz);
      for (int q = 0; q < uTownMost; q++) { int k = lampNo(near, q); if (k == 0) break; vec4 head = texelFetch(uTownLamps, ivec2(k - 1, 0), 0), tint = texelFetch(uTownLamps, ivec2(k - 1, 1), 0); vec3 to = head.xyz - p; float d = dot(to, to), l = lampShare(room, to.xz); to *= inversesqrt(d); l *= head.w * lampFall(d) * mix(tint.w, 1., smoothstep(.05, .45, to.y)) * clamp(dot(n, to) * .6 + .4, 0., 1.); sum += tint.rgb * (uTownLit * l / (1. + l * .05)); } // leaves may touch a lantern, and should not burn out
      sky /= max(sum.g, 1e-5);
    } return sum * RECIPROCAL_PI;
  }
  // The haze in front of it as in light.js: its colour, and what it lets through.
  vec4 airAt(vec3 away) {
    float far = length(away), rise = away.y / uThick.y, column = exp(-max(cameraPosition.y, 0.) / uThick.y) * (abs(rise) > 1e-3 ? (1. - exp(-rise)) / rise : 1.), thick = max(1. - exp(-uThick.x * max(far - 20., 0.) * column), smoothstep(700., 1500., far));
    return vec4(dim(away) * thick, 1. - thick);
  }`;
