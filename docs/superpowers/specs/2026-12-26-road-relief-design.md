# Relief in the streets

Approved on 26 December 2026.

**Intent.** "Can we use bump or displacement mapping to make the roads less flat looking?" Pictures from the chase camera show why they look flat. Bump mapping is there, but only for the grain of the asphalt and the joints between stones, which blur away some ten metres from the camera. Cracks, tar, repairs and wheel tracks are colour alone: ribbons painted on a tabletop.

**Goals**
- Open cracks sink in, with a lit and a shaded edge. Tar lies on top as a low, rounded bead.
- Repairs have an edge that shows, and lie slightly higher or lower than the road. Manhole covers sit in a shallow hollow.
- Wheel tracks and dips have real slopes, strongest on brick, and bend the reflections in the wet.
- Hollows are slightly darker, so that relief shows in the rain too, when the sun drops to a fifth.
- Tar no longer lights up white: at dusk half of a seam did, on the main road at 324, 490.

**Not included.** Real height: the road stays level, and driving, people, kerbs, painted lines and the wet mirror stay as they are. Parallax mapping. New settings or files to download.

**Would make it a failure.** Relief that shimmers or crawls in the distance; a road that looks like a ploughed field; light that falls from the wrong side; lines that are harder to read; more than 0.5 ms extra per frame at 7680x2160 on High.

**Constraints.** Only `src/render` changes. A shader can look at 16 pictures and the ground is close to that. Low quality goes without the new relief. Pictures are drawn by the processor; the graphics card is measured one browser at a time, briefly, at 60 frames per second.

**Approaches**
1. *Chosen:* larger bump mapping. The ground shader already knows where cracks, tracks and repairs are; it now also works out which way they slope. Shows at the distance the camera has, and costs little.
2. Parallax mapping. Depth in the joints of brick, close by only. Nothing for asphalt, whose grain is under 3 mm deep, and the most work per pixel on a wide screen. The joints already read well.
3. Real displacement. The road is a few large triangles that WebGL cannot divide on the card, and cars, people, lines and reflections all take it to be level.

**How it is done.** The main road and the brick street first, with pictures before and after, in sun, at dusk and in the rain. The user says whether it is too much or too little before the rest is finished.

**Left to the builder.** Heights and widths, how slopes are worked out, how much darker hollows are, what Medium leaves out.
