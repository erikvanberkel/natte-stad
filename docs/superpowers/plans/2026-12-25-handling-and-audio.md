# Handling and Audio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make driving in Natte Stad responsive, weighty and smooth, and give the city sound that has direction, distance and character.

**Architecture:** The simulation gains a stiffer tyre model with slides, a gearbox and body springs, still at a fixed 60 Hz. Drawing blends between the last two steps. Sound samples are computed in plain JavaScript (so Node can test them) and played through a Web Audio graph that places every source around the listener.

**Tech Stack:** JavaScript ES modules, Three.js 0.188, Web Audio, esbuild, `node --test`.

**Spec:** The request was "improve handling and audio". There is no design doc: the user skipped the design questions. The measurements below stand in for it.

## What was measured (commit c0635a8)

| Finding | Before | Target | Result |
| --- | --- | --- | --- |
| Key press to 90% of final turn rate, sedan at 8 / 15 / 25 m/s | 567 / 433 / 333 ms | 300 / 250 / 230 ms | 200 / 233 / 167 ms |
| Turn rate overshoot at 25 m/s (direct steer) | 23 to 32% | at most 12% | 4 to 9% |
| Handbrake, 54 km/h, 1 s: hatchback / sedan / sports car | 52 / 47 / 62°, 24 to 28 km/h left | at least 75°, at least 34 km/h left | 96 / 89 / 86°, 35 to 36 km/h left |
| Full throttle in a corner, rear-wheel drive | 6° of slip, runs wide | tail steps out at least 8°, never spins | 19° |
| Body roll | leans into the corner | leans out of it | leans out |
| Frames that stand still or jump double, 59.94 Hz, 2 min | 11 to 43 | 0 | 0 |
| Sound direction, Doppler, echo | none | all three | all three |
| Traffic engines, tyres and horns | silent | audible | audible |

Heavier vehicles turn less on the handbrake, though all of them further than before: police car 54 → 82°, SUV 43 → 74°, van 37 → 62°, truck 28 → 46°.

## Global Constraints

- Runs from `file://`, offline, with nothing to install. No recorded audio, no new dependencies.
- `src/sim`, `src/world` and `src/core` import neither the DOM nor Three.js.
- Fixed 1/60 s simulation step. x east, z south, yaw 0 looks along +z, `v.w` positive turns left.
- `buildCity` must not draw extra numbers from its shared generator.
- 0 to 100 km/h stays within 10% of today for every car.
- At 7680x2160 on High a frame may cost at most 0.5 ms more than today (12.2 ms).
- `dist/natte-stad.js` is rebuilt at the end; the README stays true.
- Nothing is committed unless the user asks.

## Review Focus

1. No audio device, or audio blocked by the browser: the game plays on, silently, without exceptions.
2. Pausing, losing the car (wreck, water, arrest) or switching vehicles: no loop keeps sounding.
3. New game, retry or teleport: nothing smears across the map, and the camera cuts.
4. Low or uneven frame rates (15 to 30 fps): camera and blending stay stable.
5. Half-pressed gamepad sticks: proportional steering, no jump at the dead zone.

---

### Task 1: Steering, tyres and slides

**Files:** Modify `src/sim/vehicle.js`, `src/sim/game.js` (`drive`). Create `test/drive.js` (helpers), `test/handling.test.js`.

**Produces:** `steerInput(v, want, dt)` moves `v.steer`; `stepVehicle(v, dt, city)`; `SPECS[*].drive` is `'f' | 'r' | 'a'`; `v.loose` 0..1; `v.ax`, `v.ay` in m/s².

- [x] Tests: key-to-turn times and overshoot from the table; release at 20 m/s is straight within 350 ms; a 60 ms tap at 25 m/s changes heading by 0.2 to 4°; half stick gives 35 to 70% of full-stick cornering at 15 m/s; handbrake row; a held slide stays between 12 and 50°; letting go straightens it within 1.2 s; throttle row for `sedan` and `sport`, while `hatch` stays under 8°.
- [x] See them fail, implement, see them pass, run the whole suite.

Approach: saturating tyre curve with a peak slip angle; load shifts with `v.ax`; driven wheels trade sideways grip for pull. In a slide the front wheels line up with the direction of travel and the key adds to that, with less authority as the angle grows, so a held key settles at a steady angle.

### Task 2: Gearbox

**Files:** Create `src/sim/engine.js`. Modify `src/sim/vehicle.js`. Test in `test/handling.test.js`.

**Produces:** `IDLE = 0.13`; `gearTop(spec, gear)` in m/s; `stepEngine(v, th, dt)` returns the pull multiplier and sets `v.gear` (-1, 1..n), `v.rpm` (IDLE..1.02), `v.load` (0..1), `v.shift` (s).

- [x] Tests: flat out, every gear is used once and in order; revs drop at each shift; slowing to a stop ends in first at idle; steady speeds from 5 m/s to 90% of top never shift more than once in 10 s; wheels in the air rev freely; 0 to 100 km/h within 10% of the recorded times.

### Task 3: Weight and surfaces

**Files:** Modify `src/sim/vehicle.js`, `src/sim/game.js` (`step`), `src/render/actors.js`. Test in `test/handling.test.js`.

**Produces:** `v.roll`, `v.dive` (rad, nose down positive), `v.heave` (m), `v.surf` (code from `S`), `v.bump` and `v.scrape` 0..1; `fx.sound('kerb', x, z, vol)`.

- [x] Tests: the body leans out of a corner, dives under braking, squats under power and settles again; vans lean more than sports cars; grass brakes and slides more than road; a kerb at speed gives one bump per axle side; sliding along a wall raises `v.scrape`.
- [x] Wheels are drawn from the ground position, the body from the springs.

### Task 4: Smooth drawing

**Files:** Create `src/core/blend.js`, `test/blend.test.js`. Modify `src/main.js` (`frame`).

**Produces:** `class Blend { capture(game); apply(game, a); restore() }`.

- [x] Tests: replaying browser-like timestamps at 59.94, 120 and 144 Hz, a car at 25 m/s moves within 2% of the ideal distance every frame; `restore()` returns the exact simulation state; a jump of more than 3 m is not smeared; angles take the short way round.

### Task 5: Driving camera and gamepad

**Files:** Create `src/render/chase.js`, `test/camera.test.js`. Modify `src/render/view.js` (`follow`), `src/input.js`.

**Produces:** `class Chase { update(dt, v, yaw, idle) }` giving `yaw, dist, high, fov`; `fovFor(deg, aspect)`; `stick(value)`.

- [x] Tests: same path within 1° at 30, 60 and 144 fps; settles behind the car after a 90° turn without swinging past by more than 3°; hands off while the mouse moves; backs away under power and closes in under braking; `fovFor` leaves 16:9 alone and keeps 32:9 under 125° wide; `stick` is 0 inside the dead zone, continuous at its edge and 1 at full.

### Task 6: Sound samples

**Files:** Create `src/audio/dsp.js`, `src/audio/engines.js`, `src/audio/samples.js`, `src/audio/voice.js`, `test/audio.test.js`.

**Produces:** `engineLoop(kind, k, load, rate)`, `engineMix(rev, load)`, `ENGINES`, `REVS`, `SOUNDS[name].make(rng, rate)`, `LOOPS[name].make(rng, rate)`, `speech(text, who, rate)`; all return `Float32Array` or `[left, right]`.

- [x] Tests: every sample is finite, within ±1, free of DC, and starts and ends in silence; every loop joins without a click; the loudest pitch of an engine loop is its firing frequency or a multiple; load makes it brighter; `engineMix` keeps level across revs; speech follows the pitch of its speaker.

### Task 7: Hearing

**Files:** Create `src/audio/space.js`. Test in `test/audio.test.js`.

**Produces:** `hear(ear, src)` returns `{ gain, pan, cut, rate }`; `enclosure(city, x, z)` 0..1.

- [x] Tests: right is right for any camera direction; farther is quieter and duller; approaching is higher than leaving; a source on top of the listener is centred and finite; a downtown street is more enclosed than the quay.

### Task 8: The mixer and the city

**Files:** Create `src/audio/index.js`. Delete `src/audio.js`. Modify `src/main.js`, `src/ui.js`.

**Produces:** `class Audio { start(ctx?); play(name, at, vol); talk(who, text); mumble(person, text); setVolume(m, mu); update(game, view, playing, dt) }`, `STATIONS`.

- [x] Own engine, five nearest traffic voices with tyre hiss, sirens per car, trams, helicopter, jet, horns; rain on street, roof and umbrella; wipers when the radio is off; footsteps by surface; street echo by enclosure.
- [x] Tests against a recording stub of the Web Audio interface for Review Focus 1 and 2.

### Task 9: Radio and chase score

**Files:** Create `src/audio/radio.js`. Test in `test/audio.test.js`.

**Produces:** `notes(station, step)` as plain events; `score(level, seen, step)`; `class Radio`.

- [x] Tests: every station plays in every bar and stays in key; the score is empty at heat 0, grows with heat and thins out when nobody sees you. It plays on foot or with the radio off.

### Task 10: Balance and proof

- [x] Render real scenes offline in Chrome, before and after: peak, loudness, stereo balance, clicks, spectrograms.
- [x] Repeat the handling table, bot success rate, frame cost at 7680x2160, screenshots at 16:9 and 32:9.
- [x] Update the README, build `dist`, run the whole suite, independent review of the diff.

## Found along the way

Beyond the plan, these had to be fixed for the targets to hold in the real game. Each has a test.

- Reversing and parking: the new tyre model at first turned too little backwards and too sharply below 25 km/h, and let a car held in a circle roll on for ever.
- Handbrake turns: letting go of the handbrake jerked the car, its turn rate changing by up to 177 °/s in one step, or swung the nose back by up to 34°. Now it is as calm as before this work: at most 21 °/s and 2°.
- Ramps: only bicycles and the hatchback got over them; crossing one from the side threw a car 2.7 m up, and driving slowly off the end shoved it metres along. Most landings were never registered.
- Parked cars: one that was hit could stand still and drive off with that speed when you got in later.
- Police cars steer better too, so they hit head-on more often than before. They now ease off when you come towards them.
- Sirens stayed on after a chase, wrecks crackled for ever, and on foot any car hitting a wall counted as your crash.
- Retrying the first chapter gave the old car back with its fire or as a wreck, and a shout cut short by the pause menu was finished in the next game.
- The bot that plays chapter 2 finished 23 of 32 runs before this work and 18 of 32 after it. It rammed traffic with grease on board and never steered round what blocked it. Now it does both better: 32 of 32. Per try the new bot does equally well in the old game (70%) and the new one (71%).
