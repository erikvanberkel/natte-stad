# Weathered Walls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Walls and smooth bark look as if they are made of something and have stood in the rain.

**Architecture:** `fabrics.js` paints brick, concrete and steel once; those pictures get better. `facade.js` puts what must not repeat or has a place of its own on top: a tone per brick, damp, moss, streaks, rust. `bark.js` paints smooth bark.

**Tech Stack:** JavaScript ES modules, Three.js 0.188, GLSL, esbuild, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-26-weathered-walls-design.md`

## Global Constraints

- Only `src/render` changes. No new files to download, no new settings, no new pictures for a shader to look at.
- At most 0.5 ms extra per frame at 7680x2160 on High. Low goes without the wear in the shader.
- Pictures with `--use-angle=d3d11-warp`. On the graphics card: one browser, a frame limit of 60, seconds and not minutes; stop at the first lost context.
- Work happens on `main`. Nothing is committed unless the user asks.

## Review Focus

1. Far away: a tone per brick fades by the size of a pixel, and its average is 1, so that a street does not change colour. (Tasks 1 and 2)
2. The tone lies exactly on the painted brick, in both bonds. (Task 1)
3. Pictures repeat without a seam. (Task 1)
4. Upper floors, bridges and boats: damp and moss only at the ground. (Task 2)
5. Low and phones: no shader errors, still within the rows and lanes of a phone. (Task 2)

---

### Task 1: The pictures

**Files:** Modify `src/render/fabrics.js`. Create `test/walls.test.js`.

**Interfaces — produces:** `COURSES = [12, 40]`: bricks across and up in one picture. `BOND(old)`: GLSL that turns `g`, a place counted in bricks, into `row`, `wide` and the brick `g` lies in; the painter and the wall shader both use it.

- [x] Tests: the shader and the painter use the same courses and the same bond; the tones per brick have an average within 1% of 1.
- [x] See them fail, implement, see them pass. Brick, concrete and steel drawn again.
- [x] Read the pictures back from the browser: no seam where they repeat, and the average lightness within 2% of what it was.

### Task 2: Wear in its place

**Files:** Modify `src/render/facade.js`, `src/render/buildings.js` (hands on `fine`: true on High and Medium).

- [x] Tests: without `fine` the wall shader holds none of the wear; with it, it still fits in a phone (`test/room.test.js`).
- [x] Tone per brick, shaded joints, damp and moss, streaks under sills, rust and faded paint. Pictures after each.

### Task 3: Smooth bark

**Files:** Modify `src/render/bark.js`.

- [x] Draw it again, with pictures of a beech from 2 and 10 metres.
- [x] Found on the way: a slit in trunks where pieces with 24 and 12 sides met. `WOOD` in `thicket.js` now covers a whole trunk with the same number (`test/trunk.test.js`).

### Task 4: The whole town

- [x] Before and after at the eighteen places, plus rain, dusk, Medium and Low. No shader errors.
- [x] Time on the card before and after, briefly: 0.2 to 0.4 ms extra. At first it was 1 ms; wear is now left out behind windows and doors, and the tones of bricks where they fade out.
- [x] Whole test suite (364 pass), `npm run build`.
- [ ] The user judges.
