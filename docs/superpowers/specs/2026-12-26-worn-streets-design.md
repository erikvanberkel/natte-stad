# Streets that have been used

Approved on 26 December 2026.

**Intent.** "The streets look too flat. Give them more texture and realism." Pictures of ten spots show where it comes from: asphalt and red cycle paths are one even colour from kerb to kerb, and brick streets and pavements look freshly laid everywhere.

**Goals**
- Asphalt: coarser grain, paler and polished wheel tracks, a dark oily strip mid-lane, cracks with tar repairs, patches in a different shade, seams between lanes.
- Cycle paths: faded red, with cracks and patches of their own.
- Brick streets: sunken wheel tracks, relaid patches that do not quite match, moss and sand in the joints near the kerb.
- Pavements: a few cracked or tilted tiles, stains, chewing gum, weeds along walls and kerbs.
- Ironwork: manhole covers in the road, drains along the gutter.
- Rain: water collects in the tracks, dips and cracks, so puddles follow the wear.
- Busy roads wear most, squares stay neater.

**Not included.** Bumps that can be felt; changes to driving, kerbs, the map, people or traffic; new settings.

**Would make it a failure.** Wear that visibly repeats or shimmers in the distance; a town that looks derelict instead of used; lines and signs that are harder to read; ironwork half under a kerb or a painted line that floats over it; more than 1 ms extra per frame at 7680x2160 on High.

**Constraints.** `src/sim` knows no graphics. No new files to download: everything is computed. The graphics card is tested one browser at a time, briefly, with a frame limit. Pictures are drawn by the processor.

**Approaches**
1. *Chosen:* extend the ground shader, which already knows where lanes, kerbs and walls are. Wear lands in logical places and never visibly repeats.
2. Photo textures. Repeat, add megabytes, and clash with a city that is drawn by computation.
3. Real relief in the road mesh. Changes the driving and costs more.

**Left to the builder.** How much of everything, sizes and spacing, colours, what lighter picture settings leave out.
