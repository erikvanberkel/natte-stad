# Disco De Dweil, the first thing you can own

Approved on 27 December 2026.

**Intent.** "I want to be able to spend money to buy property. Casino, strip club, something like in GTA Vice City." The best memory of owning places there: "The disco clubs", and about the picture below: "Yes, music dancing, exactly." So this is about being inside a disco that is yours, with music and people dancing, and about money that finally leads somewhere: today a kroket of €4 is all there is to buy.

**What it is.** De Dweil ("the mop") is a disco in a house like any other, cheap because the roof leaks. When you buy it there are buckets on the dance floor and six people round them. Three jobs bring in a mirror ball, a sound system and a DJ of 78, and each makes it fuller, louder and brighter. It has no windows: inside it is always half past eleven at night, so it is never closed.

## Goals

**Buying.** From chapter 2 on, also in saves that are further, there is a "for sale" board on the front and a mark on the map. Walk up to it, E, €1,000. The estate agent, a clerk with an umbrella, says a few words in a short scene ("It has character. The character is damp."). Too little money: the text says how much is missing. Sjaan and Barend share the purse, so they share the disco. Before that the front is there, dark, with a board across the door.

**Going in and out.** E at the door, a short dark cut with the sound of a door, and you are inside; the same on the way out, where you stand on the pavement with your back to the door. Not while the Stadswacht is after you, and not during a chapter or a job, except the disco's own; then a short text says why, as at the lift of De Spriet. The town outside stands still meanwhile, only the clock and the till go on. The car or bicycle you came with is still where you left it.

**The room.** One room of about 22 by 15 metres and 5 high, that you walk through as you do outside, with the camera behind you. A dance floor of about 8 by 8 metres with tiles that light up, a stage, a DJ booth, a bar, seats along the walls, and an office in a corner with the till. Dark, warm and colourful, with light that moves with the music.

**Dancing people.** 6 when you buy it, then 12, 18 and 25: the most important thing in the room. They dance in time with the song that is playing, each with moves and a manner of their own, look at each other, now and then go to the bar and come back. At least eight moves, and slow ones for a slow song. They look like the people in the street but dressed for the evening, without raincoats, hoods and umbrellas, except for one man who never takes his off.

**Dancing yourself.** On the dance floor the hit button dances, on every device. Every press is a move; on the beat it flows on from the last one, off the beat it is a stumble, and that is all that goes wrong. Eight in a row on the beat and the people near you copy your move; sixteen and they make a circle round you and clap, and €10 goes into the till, at most five times a day in the game. Each has five moves of their own. Sjaan's come from the crane and the quay: hauling a rope, swinging a boom, stacking boxes. Barend hardly moves at all, with great confidence, and then all at once far too much.

**The music.** The three songs of the game, chosen with E at the booth: Polderpop when you buy it, Havenbonk 132, and Regen FM for slow dancing. In the room they are fuller and louder than on a car radio. The choice is saved. The chase music never plays inside.

**What it earns.** €100 for each day in the game (22 minutes), and €75 more for each job done, so €325 at most, dancing not counted. The till holds three days. You empty it with E in the office. What is in the till cannot be lost to a fine or the hospital, as cash can. It only earns while you play.

**The bar.** A drink with a small umbrella in it, €6, gives half your health back, like a kroket.

**Barend on stage.** On the stage he can take the microphone: the music fades, the dancers turn to him, and the rules of the street apply, hat, warning, tipping and all, with fifteen listeners at most. If it goes wrong up to three of them come after him, but not through the door. In the street he has to move on to be paid again, and here he does not, so only the first show of each day in the game fills his hat; after that it is for the applause. For Sjaan the stage is a place to stand.

**Three jobs**, given by Rinus over the telephone in the office, one after another, for whichever of the two you are. They pay €150 each. Failing one means trying it again.
1. *Eight Hundred Mirrors.* The mirror ball has been in the lost property office of Centraal since 1979. Fetch it with a van. Every bump costs mirrors, and what is left decides the bonus. Afterwards the ball hangs and turns, and the roof no longer leaks. One bucket stays, with a card: "Art".
2. *The Loud Part.* The loudspeakers are those of the Tub, the football stadium, on a lorry, and nobody knows how to turn them off. Havenbonk sounds across town, you have two stars, and while it plays the Stadswacht knows where you are from 150 metres, twice as far as they see a car, and also through buildings. A hard bump makes a loose wire go quiet for ten seconds. Then they have to see you as usual, and time out of sight counts double, so that one silence is just enough to disappear. Afterwards there is a wall of loudspeakers, and more light.
3. *Truus.* The DJ is Truus, 78, from Old East, and she only plays for people who can drive. Her mood sinks while you go slower than 50 km/h and rises with speed, slides and jumps. If it runs out she falls asleep and you have to start again. Afterwards she stands in the booth in her cardigan, with headphones.

**The outside.** A front with a door and a neon sign on an existing building, made as Theater De Goot was. Somebody big at the door, and a queue under umbrellas that gets longer as the disco gets better, never on the road. The bass comes through the wall from some 30 metres, and more of the song near the door.

**Saving.** Whether it is yours, which jobs are done, what is in the till, which song is on, and what dancing and the stage have already paid that day. Older saves open as before and lose nothing.

## Not included

The casino and the raincoat club: they come after this, each with a design of its own. What De Dweil needs to be owned, entered and earn money is written so that a second place can use it, and no further. Buildings you walk into without a cut. Looking out from the inside, and seeing the inside from the street. Being both Sjaan and Barend at the same time: T does not work inside. New songs. Hiring, prices, decorating. The Stadswacht or fights inside; whatever is in your hands stays in the cloakroom, except the microphone.

## Would make it a failure

- People who dance beside the beat, or all do the same thing at the same moment.
- A room that looks like a box with lamps in it, or in which the camera is in a wall most of the time.
- A press on the beat that counts as beside it, so that dancing feels broken.
- An income that makes snack runs, performing and chapters pointless.
- Getting stuck: no way out, or coming out into a wall, a car or the river.
- Anyone recognising a real club, DJ or song.
- An old save that does not open, or a chapter that plays differently.

## Constraints

- `src/sim` and `src/world` know no graphics or sound, and the bot in `test` buys the disco, plays its three jobs, dances and empties the till. So the game has to know the beat without hearing it, and what is heard has to agree with that, on a phone with slow sound too. Today only `Radio` in `src/audio/radio.js` knows where a song is, by the clock of the sound card.
- `Game.teleport` removes every vehicle that is not kept and fills the street again. Going in and out must not cost you your car.
- Buildings are solid to people, cars, light and camera, so the room is a place of its own, away from the town, and the town is not drawn while you are in it. People, their clothes and their light come from what there is.
- At 7680x2160 on High a frame in the full disco takes no more time on the graphics card than one in the street, 9 ms. If it does, the people get simpler, not fewer. On Low it runs on a phone as the street does.
- Light that flashes over a large part of the picture does so at most twice a second, never as a strobe, because of people with epilepsy. Havenbonk has 2.2 beats a second, so large lights follow every second beat, and the tiles of the floor change a few at a time.
- The start takes no more than half a second longer than now, and neither does the door.
- No nudity, no sex, no drugs, no swearing. All dancers are adults.
- Some 45 new lines: Rinus, Sjaan, Barend, the agent (the voice `clerk`) and Truus (the voice `granny`), so no new voices. They are recorded last, as `voices/README.md` says, with the rules for the graphics card from Barend's design. Until then the game shows them as text. The 131 lines still missing for Barend are separate from this, and may be recorded before.
- It is built on the branch `barend`, on a new branch `disco`, because of the stage.

## Approaches

1. *Chosen by the user:* through the door with a short cut into a separate room. The room can be as large as we like, and what drawing the town costs is free for light and people. You cannot see the street from inside.
2. A real room in the building itself, without a cut. The most beautiful, but a building is a solid block to everything in the game: several times the work, again for each place, and never larger than the house.
3. Only the outside: neon, a queue and bass through the wall. Quick, but nobody dances. This is now the outside of 1.

## Decided by the user

Buying places with money, as in Vice City; the disco first; music and dancing inside; way 1. Also seen and agreed: the leaking roof, the three things that jobs bring in, the till that is safe from fines, and Barend on the stage.

## Our calls, not the user's

The price, income and limit; what the three jobs are; Rinus as the one who calls, because Fenna first meets Sjaan in chapter 3; dancing with the hit button and what the beat does; no closing time; the drink; the queue; one paid show a day on the stage; how the loudspeakers give you away. The last two came out of a check of this design against the code: the Stadswacht can only see now, and needs 18 seconds without seeing you at two stars, so being heard is new and belongs to this job only.

## Order of work

Each step can be played by itself: (1) buying it, the door, the room and the till, (2) music, light and dancing people, (3) dancing yourself, the booth, the bar and the stage, (4) the three jobs, (5) the outside, (6) the voices.

## Left to the builder

Which building: south of the river, within some 200 metres of De Vette Meeuw, with a front of at least 8 metres and room for a queue. How large the window round the beat is. Exact amounts within what is said above, times, routes, all lines in the tone of the game, moves, colours, and what the room looks like in detail.
