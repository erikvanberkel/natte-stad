# Relief in the Streets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cracks, tar, repairs, manhole covers, wheel tracks and dips look as if they have height.

**Architecture:** Two halves, as with the wear itself. What has a place of its own (tar edges, covers) gets corner normals that lean, so that the card rounds it off by itself. What the ground shader works out per pixel (cracks, tracks, dips) gets a slope there, added to the normal and to the bend of the reflections.

**Tech Stack:** JavaScript ES modules, Three.js 0.188, GLSL, esbuild, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-26-road-relief-design.md`

## Global Constraints

- Only `src/render` changes. The road stays level: no corner of the ground moves up or down, except new collars at the height of the covers.
- No new pictures for the shader to look at (16 at most), no new files to download, no new settings.
- At most 0.5 ms extra per frame at 7680x2160 on High. Low goes without the new relief.
- Pictures with `--use-angle=d3d11-warp`. On the graphics card: one browser, a frame limit of 60, seconds and not minutes; stop at the first lost context.
- Work happens on `main`, no branch. Nothing is committed unless the user asks.

## Review Focus

1. Far away or at a grazing angle: slopes fade out by the size of a pixel instead of shimmering. (Task 2)
2. Light from the right side: the wall of a crack that faces the sun is the lit one, a bead the other way round. (Tasks 1 and 2)
3. Bridges, quay walls and kerbs: slopes only on what lies flat. (Task 2)
4. Medium and Low: no shader errors, and Low looks as it did. (Task 2)
5. Junctions, where the distance to the kerb jumps: no ridges across the road. (Tasks 2 and 4)

---

### Task 1: Beads of tar and collars round covers

**Files:** Modify `src/render/ground.js`. Create `test/relief.test.js`.

**Interfaces — produces:** `Patches.band(..., { bead })`: how far the corner normals lean outwards over the narrow side of the band, 0 by default. In `worn`: every band of kind `tar` gets `bead: 0.45`; every lid gets a collar, 20 pieces from `LID` to `LID + 0.1`, of `aged` on asphalt and of `gutter` on brick (its courses run round the lid), with normals that lean 0.14 towards the lid (0.25 shone white in the rain). `wear(city)` tells which by `paved` on each iron.

- [x] Tests on `buildGround(city, { fine: true, relief: true })`, which runs without a browser: every corner of tar has a normal of length 1 that leans, and the corners of one piece lean away from its middle; every corner of a collar leans towards the nearest lid; all other patches on the road stand straight up; every lid has one collar and it stays clear of the painted lines.
- [x] See them fail, implement, see them pass.

### Task 2: Slopes in the shader

**Files:** Modify `src/render/groundshader.js`, `src/render/paving.js`, `src/render/view.js`.

**Interfaces — produces:** `paving(renderer, size, fine, relief)` hands on `relief`, true on High and Medium; the material defines `RELIEF` by it. The slopes are painted once: a fourth layer of `years` holds the direction away from the nearest long and hair crack, the third also the unevenness over a foot or two. `gLie`: wide slopes, bends reflections by 0.13. `gCut`: sharp ones, by 0.035.

**Decisions:** A slope is the profile's own derivative times a painted direction, for tracks the direction of the street. Open cracks: V-shaped, steepest 0.7. Tar in cracks: rounded, 0.45. Tracks: 1 cm deep on asphalt, 2 cm on brick, exaggerated where pictures ask for it. Dips: `SLOPE` as it is, stronger on brick. Everything narrower than two pixels fades. Hollows up to 15% darker. Beads flatten with distance too. Tar gets rougher, so that a lamp no longer turns it white.

- [x] Implement in steps, with pictures after each: main road at 324, 490 and brick street at -310, 396, in sun, at dusk and in the rain. No shader errors in the console.
- [x] Light from the right side, seen at 9, 13 and 16.30 hours on cracks and beads.

### Task 3: The user judges

- [x] Pictures before and after of the two streets, side by side. **Stop here:** the user says whether it is too much or too little. Verdict on 26 December 2026: "Relief is much better". The strength stays.

### Task 4: The rest of the town

- [x] Adjust to what the user said. Pictures of a junction, a bridge, a square, the pavement and a street at night; also `?q=medium` and `?q=low`.
- [x] Two pictures 5 cm apart, to see whether anything far away jumps. That also counts real detail moving by, so each picture was compared with one of four times as many pixels as well: the new ground strays from it less than the old one did, near and far, dry and wet.
- [x] Time of the ground on the card before and after, at four places, 45 frames each at 60 per second.
- [x] Whole test suite (274 pass), `npm run build`, review of the whole change by a fresh reader; fix what holds up.

## Added while building

- Slopes from the difference between neighbouring pixels gave moiré in the tracks and on brick, so they are painted into the pattern textures instead.
- Asphalt had nothing between its grain and the dips of some metres: it is now uneven over a foot or two, and so are brick and, less, pavements.
- Repairs on the left half of a street had their pattern in mirror image, so that light fell on it from the wrong side. That was there before; there is a test for it now.
- Tar shone white under a lamp because it was flat and smooth. It is round and rougher now.
- Measured on the user's card at 7680x2160 on High, the ground alone, median per frame before and after: main road 1.53 and 1.61 ms, brick street 1.29 and 1.36, square 1.64 and 1.61, night in the rain 2.03 and 2.14.
- The user sent a picture of the quay. Setts, tiles and natural stone had hardly changed there, so they got more unevenness.
- Reflections on wet ground wound from side to side as if on water. What lies uneven now moves them up and down, and much less to the side. That was there before.
- A film of water levels the unevenness for the light of lamps; without that, the street at night looked like rippling water.
- Tar still turned pale in a low sun. It now loses most of its direct shine, on every quality level. Low also gets the collars round covers and the repairs that are no longer in mirror image; the rest of its ground is as it was.
- Measured again at the end, the same way, tenth percentile of two runs in opposite order: main road 1.54 to 1.64 ms before and 1.60 to 1.62 after, brick street 1.29 to 1.31 and 1.36 to 1.37, square 1.48 to 1.51 and 1.56 to 1.57, night in the rain 2.03 to 2.04 and 2.16 to 2.17. (The medians of the first run were spoilt by something else on the card.)
- The review by a fresh reader found four faults, all put right: reflections moved the wrong way on ground that leans (a bump mirrored like a dent); beads of tar and collars kept their lean in the strength of the reflection, however far away; collars in brick streets did not flatten with distance as those in asphalt do; hollows were darker on grass, walls and painted lines too, not only on paving.
- It also showed that the tests let ten deliberately broken versions pass. Eight of them are caught now. What stays out of reach of a test without a browser is the sign of a slope in the shader itself, of cracks and of tracks: check those in a picture with a low sun.
- The final version, measured once more, median: main road 1.59 ms, brick street 1.35, square 1.55, night in the rain 2.15.
