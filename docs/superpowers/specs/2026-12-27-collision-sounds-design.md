# Collisions you can tell apart by ear

Asked for on 27 December 2026: "go improve the collision sound effects".

**Intent.** A collision should tell what hit what, and how hard. Until now there were two sounds for everything: a light one below 8 m/s and a heavy one above. A wall, a tree, a mesh fence, a container and a bicycle sounded the same, a bicycle crunched like a van, and somebody hit by a car sounded like somebody who trips.

**Goals**
- What is hit can be heard: stone, wood, mesh, hollow steel, solid steel, hedges, plastic, another car, a tram, a bicycle, a person.
- What hits it too: the heavier, the deeper. A bicycle rattles and does not crunch.
- From a tap to a wreck in small steps. Glass and falling parts only when it is hard.
- Metal that crumples instead of ringing like a bell.
- What is knocked over sounds like what it is made of, also when it comes down.

**Not included.** Engines, tyres, kerbs, landings after a jump, explosions, blows and umbrellas; the scraping along a wall; voices; new settings.

**Would make it a failure.** Collisions that drown out speech or the radio more than they did; rattling while a car stays pressed against something; every crash the same recording; a hitch on impact; a longer start.

**Constraints.** Every sound is worked out in code, without recordings. `src/sim` knows nothing of sound: it reports what happened. How cars drive, break and get damaged stays as it is.

**Approaches**
1. *Chosen:* a dozen short recordings, one for every material and every part of a crash, mixed at the moment of the hit by force, weight and material. Few recordings, many outcomes.
2. A complete recording for every combination. Simplest to play, but hundreds of them.
3. Working out every collision as it happens. Most varied, but costs time at the worst moment.

**Left to the builder.** Which material is what, levels, limits, how long a hit keeps quieter ones silent.
