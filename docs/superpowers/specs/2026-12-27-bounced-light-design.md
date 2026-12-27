# Light that goes on from wall to wall

Asked for on 27 December 2026: "Is it possible to implement global illumination", and "ok" to starting with light points for daylight in the streets.

**Intent.** Daylight in the town should come from what stands there. A red street in the sun throws red light on the houses, a square lets more sky in than an alley, and the shady side of a street is no longer one even grey. Until now a map from above said how much sky a spot sees, the same for every wall, and sunlight came back in one fixed tint.

**Goals**
- Sunlight that streets, walls and roofs throw back, in their own colour, more than once.
- Light of the sky that depends on where a wall faces and how high up it is, not only on the street below.
- It follows the sun through the day without steps or flicker.

**Not included.** Lamps, neon and shop windows (their light does not go on from wall to wall; a next job if wanted), interiors, light thrown back by cars and people, mirror-like light from glass towers, new settings. Low quality, phones and tablets keep what they have.

**Would make it a failure.** Dark or light patches at the foot of walls or on roofs, light that leaks through houses, orange faces, a game that is lighter or darker overall, hitches, more than 1 ms extra per frame at 7680x2160 on High.

**Constraints.** Only `src/render`. The ground may look at 16 pictures and uses about 15, so the new one takes the place of the map of the open sky. The graphics card is measured briefly, one browser, 60 frames per second.

**Approaches**
1. *Chosen:* a grid of points through the whole town, every 4 metres and at six heights up to 78 metres, that knows what light arrives from each of six sides. The card works it out from the maps of heights and shadows that are there already, a little every frame, and what is shown goes over into each new round bit by bit. Steady, several bounces, whole town.
2. From the picture itself, as with the soft dark in corners. Takes cars and people along, but light goes out as soon as its source leaves the picture, and it costs most on a wide screen.
3. Real rays for every pixel. A browser cannot reach that part of the card.

**Left to the builder.** Spacing, number of rays, strength, how much colour the light carries.
