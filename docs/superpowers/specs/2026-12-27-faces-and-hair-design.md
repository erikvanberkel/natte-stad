# Faces and hair

Agreed on 27 December 2026, as the second job after the soft light.

**Intent.** "Improve the visuals overall." Up close people look like shop dummies. Eight portraits show why:
- Hair is one closed shell. The outline is smooth, the edge along the forehead is a row of teeth, and on the crown all strands meet in a star.
- A face has hardly any depth: no shade in the eye sockets, beside the nose or under the lower lip. Cheeks have a pink patch with a border.
- The neck is orange below a pale face.

**Goals**
- Loose locks over the hair, so that the outline is uneven and layers show. The edge thins out gradually, with skin showing between the hairs.
- Hair that shines in two bands, as real hair does, with locks that differ a little in colour. Black hair is no longer a black hole.
- Shade in a face that follows from its shape. Colours that run into each other: redder in the middle, yellower on the forehead, cooler along the jaw.
- A neck that belongs to the face.

**Not included.** Other faces, hair styles or clothes; new pictures from outside; hair that moves in the wind; how people walk. Everybody keeps the hair, colours and age they have now.

**Would make it a failure.** Locks that float, or that stick through a hat, a hood or a face; hair that flickers further away; faces that look dirty or scarred; more than 1 ms extra per frame on a busy street at 7680x2160 on High.

**Constraints.** Only `src/render`. No material gets another picture to look at. The locks are for close by: further away, in mirrors and in shadows, nothing is added. Low quality has the same people, but they turn simple sooner, as now.

**Approaches**
1. *Chosen:* keep the heads and hair styles, lay narrow strips of hair over them that follow the same strands, take the shade from the shape of the head when it is built, and improve how skin and hair take the light.
2. Hair out of nothing but strips. Looks best, but costs several times as much for every person, and every style has to be made again.
3. Ready-made heads from outside. Would not fit the clothes, hats and movements that are there, and brings licences along.

**Left to the builder.** How many locks, how far they stand out, how strong the shade and the shine are.
