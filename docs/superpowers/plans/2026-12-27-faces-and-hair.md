# Faces and hair: plan

**Goal:** people who no longer look like shop dummies from up close.
**Spec:** docs/superpowers/specs/2026-12-27-faces-and-hair-design.md
**How:** by me, in this session, test first; a fresh reviewer at the end. No commit until the user asks.

### Task 1: Shade in a face (`src/render/head.js`: `head()`)
- [x] Tests (`test/heads.test.js`): `o.ao` is lower in the eye socket, beside the nose and under the lower lip than on the forehead and the cheekbone; nowhere below 0.35; left and right the same.
- [x] Take it from the field: how far the skin is from points a little way out along the slope.

### Task 2: Skin (`src/render/skin.js`: `FACES`, the lighting of skin)
- [x] Portraits before and after, sun and shade, light and dark skin: no patch, no orange neck.

### Task 3: Locks (`src/render/head.js`: `locks()`, used by `hairStyles()` and for Sjaan)
- [x] Tests: every lock begins in the hair, no point of it lies in the head or more than 2 cm above the hair; only in the closest level of detail; none for styles under a hat or hood; at most 9600 triangles for the hair of one person (this said 3000; with 8300 there was no difference to be measured on the card).
- [x] Strips that follow the strands of the style they lie on.

### Task 4: Edge and shine (`src/render/skin.js`: the hair part)
- [x] Portraits before and after, black, brown, blond and grey, sun, shade and night.

### Task 5: The whole street
- [x] Hats, hoods, cyclists, in a car, talking close-up. Flicker while the camera moves. No shader errors on High, Medium and Low.
- [x] Time on the card, briefly, before and after. Whole test suite, `npm run build`, a fresh reviewer.
- [ ] The user judges.
