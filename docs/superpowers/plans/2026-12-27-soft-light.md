# Soft Light Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Things stand in the town instead of on top of the picture, and shade is not one flat colour.

**Architecture:** `light.js` lets every lit material write 1 + its share of light from all round into alpha. New `corners.js` works out from the depth picture, at half size, how much of that light a spot misses. `post.js` applies it before glow, exposure and colour. `light.js` also adds sunlight that comes back from streets and walls to the map of the town's shadow.

**Tech Stack:** JavaScript ES modules, Three.js 0.188, GLSL, esbuild, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-27-soft-light-design.md`

## Global Constraints

- Only `src/render` changes. No new files to download, no new settings, no extra picture for any material to look at.
- At most 2 ms extra per frame at 7680x2160 on High. Low and phones go without, and compile nothing of it.
- Pictures with `--use-angle=d3d11-warp`. On the graphics card: one browser, a frame limit of 60, seconds and not minutes; stop at the first lost context.
- Work happens on `main`. Nothing is committed unless the user asks.

## Review Focus

1. Somebody in front of a wall far behind them: no dark rim. (Task 2)
2. Leaves, hair and railings, which use alpha for their edges: those stay as they were. (Task 1)
3. Smoke, rain, glass and light beams in front of a corner: no dark shapes through them. (Task 1)
4. The camera standing still and moving slowly: no crawling. (Task 2)
5. Sunset, night and rain: no light that comes back from a sun that is gone. (Task 3)

---

### Task 1: The share of light from all round

**Files:** Modify `src/render/light.js`; the additive materials in `effects.js`, `facade.js`, `heli.js`, `markers.js`, `stonework.js`. Create `test/corners.test.js`.

**Interfaces, produces:** `corners(on)` in `light.js`: switches the bookkeeping on before the first shader is made. `GLOW` in `materials.js`: blending that adds light and leaves alpha alone. In the picture, alpha 1 means none, 2 all of it.

- [x] Tests: the shader of a solid material writes it only with `CORNERS`; nothing that adds light touches alpha; opacity below 1 is never changed.
- [x] See them fail, implement, see them pass.

### Task 2: The corners

**Files:** Create `src/render/corners.js`. Modify `src/render/post.js`, `src/render/view.js` (`QUALITY.*.corners`: taps, 0 for none).

**Interfaces, produces:** `class Corners { constructor(renderer, taps); size(w, h); draw(depth, camera, quad); texture }`: red is how much light arrives (1 = all), green how far away it is. `RING`, `BLUR`: the pattern of taps and the weights that take it away again.

- [x] Tests: sixteen different turns in every four by four pixels; the blur covers each exactly once; Low has none and its last pass does not read depth.
- [x] In the browser: a box on a floor gets darker towards the edge, evenly and without a pattern; a screen 3 m in front of a wall leaves no rim; sky and sunlight unchanged.

### Task 3: Sunlight that comes back

**Files:** Modify `src/render/light.js`.

- [x] Tests: no returned light without the richer picture settings; sunlit ground next to shade gives some, night and rain hardly any.
- [x] Implement: two channels in the shown shadow map (before and now), blurred over some 8 metres.

### Task 4: The whole town

The corners are applied in the last pass; what glows and how far eyes open is worked out from the picture before that, which hardly differs.

- [x] The survey again, before and after: sun, dusk, night, rain, Medium, Low. No shader errors.
- [x] Time on the card, briefly, before and after.
- [x] Whole test suite, `npm run build`, a fresh reviewer.
- [ ] The user judges.
