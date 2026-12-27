# Light that goes on from wall to wall: plan

**Goal:** daylight that takes on the colour of what it falls on, and finds its way into streets.
**Spec:** docs/superpowers/specs/2026-12-27-bounced-light-design.md
**How:** by me, in this session, test first; a fresh reviewer at the end. No commit until the user asks.

### Task 1: The grid (`src/render/bounce.js`)
- [x] Tests (`test/bounce.test.js`): the points cover the town; the shader finds a height between the same two layers as the script does; the rays of a side lie in its half of the sphere and together weigh the sky as they should; every slice is drawn once per round; the picture in use is never the one being drawn; once the sun stands still it stops.
- [x] `class Bounce`: `whole()` for the start, `step()` for every frame, `texture`. `paintMap(city)`: the colours of walls and ground from above.

### Task 2: Materials use it (`light.js`, `cornerlight.js`, `facade.js`)
- [x] Tests: High and Medium look at the grid and no longer at the map of the open sky, so no material looks at more pictures than before; Low and phones do not know the grid; walls do not get returned sunlight twice.
- [x] The returned light of `light.js` (`LIT`, `SPREAD`, `BACK`) goes.

### Task 3: The whole town
- [x] The same twelve pictures before and after: sun, rain, sunset, night, from above, a face. No patches at walls or on roofs. No shader errors on High, Medium and Low.
- [x] Time on the card, briefly, before and after. Whole test suite, `npm run build`, a fresh reviewer.
- [ ] The user judges.
