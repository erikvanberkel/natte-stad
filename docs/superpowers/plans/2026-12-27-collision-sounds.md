# Collisions you can tell apart by ear: plan

**Goal:** a collision tells what hit what, and how hard.
**Spec:** docs/superpowers/specs/2026-12-27-collision-sounds-design.md
**How:** by me, in this session, test first; a fresh reviewer at the end. No commit until the user asks.

### Task 1: What goes into a collision (`src/audio/impact.js`)
- [x] Tests (`test/impact.test.js`): everything in town that can be hit has a material; harder is never quieter; glass and loose parts only when it is hard; heavier is deeper; a bicycle never crunches.
- [x] `stuffOf(thing)` and `impact(hit)`: a list of recordings, each with a strength and a speed.

### Task 2: The recordings (`src/audio/samples.js`)
- [x] Tests: materials differ in how bright they are and how long they last; metal has no pure notes; all takes differ; making them takes no time worth mentioning.
- [x] tap, dent, crash, glass, bits, stone, wood, mesh, hollow, steel, hedge, plastic, bike, bonnet.

### Task 3: The game reports what happened
- [x] Tests: a car against a wall, a tree, a fence, another car, a bicycle and a person each give their own sound; pressed against a wall it stays quiet; a second hit that is harder does sound.
- [x] `fx.bang` in `game.js`, `missions.js` and `props.js`; `Audio.bang` in `index.js`.

### Task 4: As a whole
- [x] Levels compared with before and with speech, engine and weather. Pictures of the sounds, and a page on which old and new can be heard side by side.
- [x] Whole test suite, `npm run build`, a fresh reviewer.
- [x] The user judges.
