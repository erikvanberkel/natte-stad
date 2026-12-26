# Worn Streets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Streets, cycle paths and pavements look used: tracks, cracks, repairs, stains, weeds, manholes and drains.

**Architecture:** Two halves. What has a place of its own (repairs, tar seams, lids, drains) is worked out as plain data by `wear(city)` and laid as patches in the existing overlay mesh, before the painted lines. What is everywhere (tracks, cracks, stains, moss, gum, odd stones) is worked out per pixel in the ground shader, from one new texture that is painted at the start.

**Tech Stack:** JavaScript ES modules, Three.js 0.188, GLSL, esbuild, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-26-worn-streets-design.md`

## Global Constraints

- `src/sim` and `src/world` stay as they are: only the look changes.
- No new files to download; no new settings.
- At most 1 ms extra per frame at 7680x2160 on High.
- Pictures are made with `--use-angle=d3d11-warp`. On the graphics card: one browser, a frame limit of 60, seconds and not minutes; stop at the first lost context.
- Kinds of paving are sent as a number below 64 (64, 128 and 256 are flags); new kinds go at the end of the table.
- Work happens on `main`, no branch (the user's choice). Nothing is committed unless the user asks.

## Review Focus

1. Junctions, roundabout, bridges, tram stops and ramps: nothing half on a kerb, on rails, on a platform or floating. (Task 1)
2. Painted lines and give-way teeth: no lid on or under them, still easy to read. (Tasks 1 and 3)
3. Fine detail far away or at a grazing angle: fades out instead of shimmering. (Task 3)
4. Medium and low picture quality: no shader errors, and less to compute. (Task 3)
5. Very wet, dry and night: puddles follow the wear, and tar or iron is no black hole. (Task 3)

---

### Task 1: Where repairs, seams, lids and drains lie

**Files:** Create `src/render/wear.js`, `test/wear.test.js`.

**Interfaces — produces:** `wear(city)` returns `{ bands: [{ path, half, from, to, a, b, kind }], irons: [{ x, z, yaw, kind }] }`. `a < b`: metres right of the middle; `kind`: a name in `KINDS` of `paving.js` (`fresh`, `aged`, `redfresh`, `tar`, `lid`, `grate`). Dice of its own, so the same town every time.

**Decisions:** Only pieces of street that are no bridge and not the roundabout, and only from 6 m past the kerb of a crossing. On asphalt: a repair every 25 to 70 m, 2 to 14 m long, within one lane, or a trench 0.5 to 0.9 m wide across lane and cycle path; each with a tar edge of 4 cm. A tar seam 0.32 m beside the middle line, in pieces with gaps. Lids of 0.32 m radius in the middle of a lane every 35 to 70 m, on asphalt and brick. Drains every 16 to 24 m on both sides, in the gutter. Relaid brick is left to the shader, which knows every stone.

- [x] Tests: the same list twice; every iron lies on `S.ROAD` or `S.BIKE` by `city.surface`; drains 0.1 to 0.4 m from the kerb by `city.kerb`; lids over 0.5 m from the middle line, from the line of the cycle path and from every other lid; everything over 6 m from a crossing's edge, over 13 m from ramps and off the platforms; no band crosses a kerb or the rails; at least 150 drains, 60 lids and 40 repairs.
- [x] See them fail, implement, see them pass.

### Task 2: New kinds of ground

**Files:** Modify `src/render/paving.js`, `src/render/ground.js`. Test: `test/wear.test.js`.

**Interfaces — produces:** kinds `fresh`, `aged`, `redfresh`, `tar`, `lid`, `grate` at the end of `KINDS`; layers `LID` and `GRATE`; `paving()` returns `{ stone, stain, years, fine }`. `years` holds three layers: the slow noise of `stain`, the scars, and which way the ground slopes. Scars: a repeating picture of 12 m; r: distance to the nearest long crack (0 to 0.25 m), g: to the nearest hair crack (0 to 0.06 m), b: drips and spots, a: mottle.

- [x] Tests: kinds stay below 64 and keep their old numbers; every kind that `wear` names exists.
- [x] Implement; in `ground.js` lay bands and irons before the painted lines, lids as round outlines.

### Task 3: Wear in the shader

**Files:** Modify `src/render/groundshader.js`, `src/render/ground.js` (bridge decks tell how far they are from the kerb).

**Decisions:** Per pixel: tracks and an oily strip from the distance to the kerb; cracks and tar-filled cracks where slow noise says so; stains and mottle. Per stone (tiles, both bricks, natural stone): the middle of the stone picks its tint, its tilt and whether it belongs to a relaid patch, so that no stone is half one thing. Moss and weeds at kerb and fronts; gum on pavements. Everything thinner than a pixel fades by its width over the size of the pixel. Medium and low skip gum, single stones and hair cracks (`#define FINE`).

- [x] Implement in steps, with pictures after each: dry, wet and night; main road, brick street, pavement, bridge, square; also `?q=medium` and `?q=low`. No shader errors in the console.
- [x] Whole test suite, `npm run build`.
- [x] Time per frame on the card before and after, at three places, briefly and with a frame limit.
- [x] Review of the whole change by a fresh reader; fix what holds up.

## Added while building

- A shader can look at 16 pictures and the ground was close to that, so the new ones share one picture with layers.
- Reflections in wet streets bend over ground that is not quite level.
- From the review: tracks, puddles and leaves run on over repairs, ironwork and painted lines instead of stopping at their edges; slopes point the same way on repairs as on the road; relaid patches fade out in the distance; no weeds on top of the kerb stones; both halves of a trench meet under the line of the cycle path; sharper tests, tried on broken copies of `wear.js`.
- Measured on the user's card at 7680x2160 on High, the ground alone, median per frame before and after: main road 1.08 and 1.52 ms, brick street 1.04 and 1.29, square 1.09 and 1.67, night in the rain 1.71 and 2.03.
