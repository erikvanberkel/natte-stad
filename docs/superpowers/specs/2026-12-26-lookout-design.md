# Up De Spriet

Approved on 26 December 2026.

**Intent.** "I cannot enter de euromast." De Spriet, the Euromast of Natte Stad, was scenery: a solid post with a glass hall without a door, and a lift that only went up and down for show.

**Goals**
- A door in the hall, on the side of the lift. E there takes Sjaan up in the glass lift, with the city dropping away below.
- At the top she steps out onto the open gallery, some 90 metres up, walks all the way round and looks out over the city. E at the lift takes her down.
- She can climb over the railing. Under her umbrella she floats down, without it she ends up in hospital.
- Nobody goes up while the Stadswacht is after them.

**Not included.** The restaurant under the gallery: what is behind its windows is a painted picture. Other buildings. Missions, prices or tickets. The walking improvements, which come after this.

**Would make it a failure.** Falling through the floor or getting stuck; people on the ground who bump into, grab or shoot somebody 90 metres above them; a camera inside the concrete; a picture that no longer keeps up at 7680x2160.

**Constraints.** `src/sim` and `src/world` know no graphics. No new files to download. The graphics card is measured one browser at a time, briefly, at 60 frames per second; pictures are drawn by the processor. From the gallery a frame on High takes at most 12 ms of card time at 7680x2160; if it takes more, what is far away gets simpler up there.

**Approaches**
1. *Chosen:* the lift as a state of its own, as the crane has, and the gallery as a floor that only counts for whoever is up there. The city stays one flat map with one exception.
2. Real floors above each other everywhere. Needed for buildings one can walk around in, far too much for one gallery.
3. Only a camera at the top, as with a coin telescope. Cheap, but no walking and no jumping.

**Our calls**
- The ride takes 9 seconds and is seen from the cabin, looking out; the mouse looks round.
- Trouble that starts at the top does not blow over there: they know where she is, and wait at the foot until she comes down, one way or the other.
- The railing is climbed with the jump key, as every fence.

**Left to the builder.** Looks of the doors, sounds, texts.
