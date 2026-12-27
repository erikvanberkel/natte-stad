# Light that reaches into corners

Approved on 27 December 2026.

**Intent.** "Improve the visuals overall." Pictures of about twenty spots show what holds the game back most: everything looks stuck on. There is no soft shadow where things meet (lamp posts and pavement, walls and ground, window recesses, awnings, benches), and shaded streets are one even grey-blue. It touches every picture, so it comes first; faces and hair are next, shop interiors after that.

**Goals**
- Soft shadows in corners and where things touch, moving people and cars included.
- Streets and walls in the sun throw some warm light back into the shade near them.
- Colours, weather, night and the shape of things stay as they are.

**Not included.** Shadows from street lamps; blades of grass and leaves, which are so fine that they would flicker, and have a shade of their own; new settings; anything on Low quality or on phones.

**Would make it a failure.** Dark halos round people; walls that look dirty; flickering or crawling; a darker game overall; more than 2 ms extra per frame at 7680x2160 on High.

**Constraints.** Only `src/render` changes. No shader gets another picture to look at: the ground is close to the limit of 16. Pictures are drawn by the processor; the graphics card is measured one browser at a time, briefly, at 60 frames per second.

**Approaches**
1. *Chosen:* work it out for every picture from the depth of what the camera sees.
2. Work it out once at start-up. Costs nothing while playing, but skips everything that moves.
3. Ray tracing. Too heavy for a browser on a screen this wide.

**How it is done.** Materials note in the unused alpha of the picture how much of their light comes from all round (sky, haze, shop light, and most of what lamps give, as those cast no shadows). Only that share gets darker in a corner; sunlight, lamps, screens and the sky do not. Smoke and glass in front fade it by themselves. Between light-coloured things a corner stays lighter and takes on their colour, because light goes to and fro there; without that, cream window frames looked dirty. The returned sunlight sits in the map that already knows how high the shadow of the town reaches.

**Left to the builder.** How dark, how wide, how warm, what Medium leaves out.
