# Walls that have stood in the rain

Approved on 26 December 2026.

**Intent.** "Can we improve textures." Pictures of eighteen places show that walls now look flattest next to the streets, which were done before: every brick is one even colour with joints that look drawn on, concrete has holes sprinkled evenly like a pattern, metal sheds are one clean colour, and smooth bark is blurry and blocky.

**Goals**
- Brick: grain, chipped edges and colour differences within each brick; deeper joints with worn mortar. No dark brick that comes back every 2.6 metres.
- Wear where one expects it: streaks under window sills, damp and moss near the ground, rust round bolts and seams.
- Concrete: marks of the casting and stains in place of the sprinkled holes. Metal: faded paint and dents.
- Smooth bark (beech and cherry) drawn again, sharply.

**Not included.** Grass, paving, cars, people and shop interiors, which look good. The shape of buildings, new settings, new files to download.

**Would make it a failure.** Wear that visibly repeats or shimmers in the distance; a town that looks derelict instead of used; streets of houses that change colour as a whole; more than 0.5 ms extra per frame at 7680x2160 on High; a shader that no longer fits in a phone.

**Constraints.** Only `src/render` changes. Pictures are drawn by the processor; the graphics card is measured one browser at a time, briefly, at 60 frames per second.

**Approaches**
1. *Chosen:* draw the pictures again, which costs nothing per frame, and let the wall shader put the wear in place, since it knows where sills, ground and joints are.
2. Photo textures. Repeat, add megabytes, and clash with a town that is drawn by computation.
3. Real depth in the joints (parallax). The most work per pixel on a wide screen, and only to be seen from a metre or two.

**Left to the builder.** How much of everything, colours and sizes. Low goes without the wear in the shader, but gets the new pictures.
