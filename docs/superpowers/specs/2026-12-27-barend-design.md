# Barend Kwast, the second player

Approved on 27 December 2026.

**Intent.** "Can we make the game more fun. Can we add a 2nd protagonist." He has to be a man, and funny in the way of absurd Dutch stage comedy: perfectly reasonable, far too sure of himself, and then the sentence goes somewhere it should not. After chapter six there is little left to do in Natte Stad but umbrellas and snack runs.

**Who he is.** Barend Kwast, about fifty, performed for nineteen years in Theater De Goot, until the theatre replaced him with a copy of Kees that tells jokes with a proven average. He is an invention: own name, face, voice and jokes. He does not look or sound like an existing comedian, is not named after one, and uses nobody's routines, songs or catchphrases.
- Looks: big and broad, a ring of ginger hair round a bald head, a short ginger beard, an aubergine suit that has been slept in, a mustard umbrella. Yellow is Sjaan's.
- Voice: deep and warm, much too calm, English with a Brabant accent (Erik's wish, 27 December: soft g, sing-song, unhurried); when it tips over it is suddenly very loud. The accent belongs to millions of people; the voice is his own and imitates nobody.
- Tone, as shown to Erik: "Lovely umbrella. Did you choose it yourself? Lovely. GIVE IT BACK TO THE SEA." / "I need this car. It has told me things about you." / "This song is about my father. He was a ferry. People walked over him, and he came back every twenty minutes." Absurd and a little alarming. No swearing, no sex, nobody mocked for what they are.

## Goals

**Meeting him.** After chapter 2 a marker appears at De Vette Meeuw, also in saves that are further on. Sjaan walks up to it: a short scene in which Barend tries to pay Rinus with an anecdote. From then on you can be either of them.

**Switching.** T, up on the d-pad, or a button on a touch screen. The picture cuts to the other one, who turns out to be in the middle of something, at one of three places each, with one remark about it. Not during a job or a scene, while the Stadswacht is after you, or in a vehicle, in the water, in the air, in the lift or while knocked out; then a short text says why not. Money, umbrellas found and ammunition are shared.

**What each can do.** Both walk, drive, fight and take snack runs. Only Sjaan gets her chapters and Crane 12, only Barend gets his chapters and the microphone. The yellow Tuffer stays hers, but he may borrow it.

**Performing.** The microphone is a fifth thing to hold, for Barend only, from the moment you meet him. The wheel, the shoulder buttons and the touch button that go through what is in hand reach it as they are; key 5 is new. The hit button performs.
1. The first press starts a show, on foot and on dry land. Passers-by who can hear him, within 40 metres, come up at a brisk walk, stop at a few metres and form a half circle on the pavement. So the crowd grows during the show. Measured at 40 places: about 6 people within 40 metres, about 12 within 60, and only 1 within 18. After *Open Mic* he has his loudspeaker back and is heard at 60 metres. Fifteen people at most. Nobody appears out of thin air for it.
2. Every press is the next line of an act of five, from charming, through strange, to alarming. One line cannot be cut off by the next. Each line adds to the hat; later lines and a larger crowd pay more.
3. Two bars show the hat in euros and the mood. The first two lines are always safe. From the third on a line may put the crowd on edge: they step back and mutter, and the bar says so. A line without that warning never tips them. After the warning the next one does about half the time, and brings double if it does not. So who stops at the warning never loses a hat, and who goes on is gambling and knows it.
4. Walking away, or taking something else in hand, is the bow: the hat is his, and the crowd applauds for some ten seconds before it breaks up. If the crowd tips, the hat is lost, most people leave and up to three run after him for some ten seconds and hit him.
5. A full act that ends well pays roughly as much as a snack run. The same people do not stop again for a few minutes, so he has to move on.

**The crowd against the Stadswacht.** With one or two stars officers on foot who come close stop to listen too, once each, for at most six seconds; meanwhile they neither see nor grab him. While at least five people stand round him, applause included, he is as hard to spot as under an umbrella. So a line or two, a bow and a quiet exit during the applause is a way out. From three stars on nobody in uniform has a sense of humour.

**Remarks.** Barend says things in the street, now and then and never twice in a row: on taking a car, on bumping into somebody, near an officer, after a hard landing, on opening his umbrella.

**Three chapters**, from the theatre, a front with a door and a lit sign on an existing building in the centre. They make sense both before and after Sjaan's chapter 6: this Kees is the theatre's own copy, and nobody mentions how her story goes.
1. *Open Mic.* The theatre has sold his loudspeaker to a karaoke van. Follow the van and take the loudspeaker back, then perform on the market until ten people watch, and bow in time. This teaches performing.
2. *On Tour.* Steal back the theatre's van with the scenery and play three places before closing time. At the last one somebody has complained: get away from the Stadswacht with the help of the crowd.
3. *Opening Night.* A contest with Kees on the market, in three rounds. Kees is a screen on a stand with a loudspeaker. He tells a joke that is correct, and that sets an amount; Barend has to get more into his hat and bow before the crowd tips. In the last round Kees has an amount nobody can beat, and asks for Barend's last line. The crowd falls silent, and Rinus, in the front row, remarks that sometimes you just put the lid back on the fryer. Whoever says nothing and walks away wins. Losing a round means playing that round again, not the chapter.

In chapters the audience is brought along by the chapter and stands on the pavement at the edge of the market, so that it is always large enough: nobody walks through the middle of the hall.

Between them they pay about as much as Sjaan's chapters 3 to 5.

**Saving.** Who you are, whether you have met him and his chapters. Saves from before this keep working, and lose nothing.

## Not included

Two players at once. Barend in Sjaan's chapters, or the other way round, beyond the scene in which they meet. Going into the theatre. Weapons of his own. Songs with music: he speaks them. Dutch speech; the game is in English.

## Would make it a failure

- Anyone recognising a real person in him, or a joke that somebody else made.
- The same line so often that it stops being funny.
- Performing that pays so well that nothing else is worth doing, or that tips without warning.
- A crowd that stands on the road, in walls or in water, or that never goes away.
- An old save that does not open, or any of Sjaan's six chapters playing differently.

## Constraints

- `src/sim` knows no graphics. The bot in `test` plays his three chapters too.
- He is drawn with the clothes, hair and faces the passers-by have, at their finest level. His beard is the painted one they have; the microphone, the loudspeaker and the screen of Kees are new shapes. At most 0.5 ms of card time extra per frame at 7680x2160 on High with a full crowd; if it takes more, the people in it get simpler, not fewer.
- About 110 new recordings, made as in `voices/README.md`: some 30 lines for performing (six for each step), 20 remarks, 6 for switching, and the chapters, with Rinus, Kees and Sjaan. `B` is his letter. The voice is described in words; no recording of a real person goes in. The README covers new lines, not a new voice: the script that made the reference recordings is only in the temporary folder with the speech model, so it goes into `voices` first.
- The recording runs on the only graphics card, which has dropped out under load before: in small batches, nothing else on the card, and stop at the first sign of trouble. Until a line is recorded the game shows it as text for as long as it takes to read, which it already does. The voice letters are spelled out in `voices/lines.mjs` and `src/audio/index.js`, and need his. The full test run does ask for every recording, so it only passes at the very end.
- Erik chooses the voice, and how strong the accent is, from a handful of samples before the rest is recorded.

## Approaches

1. *Chosen by Erik:* switch between the two at will, from chapter 2 on. He is there early and leaves something to do after the end. Asks for a player who can be two people, and for saves that know it.
2. He takes over after chapter six. Simpler, and a longer story of his own, but nobody meets him without finishing the game.
3. He rides along with Sjaan. By far the least work, since Fenna does so already, but you cannot play as him.

## Our calls, not Erik's

The name and looks; performing as something to hold; a warning that is always given, and a gamble after it; the shared purse; T for switching; the three chapters and their order; the tone of the jokes, since Erik chose A without a word about the samples; cutting to the other one instead of a flight over the city.

## Order of work

Each step can be played by itself: (1) being Barend and switching, (2) performing and the crowd, (3) meeting him and the three chapters, (4) the voices.

## Left to the builder

Exact amounts, chances and times; which building becomes the theatre; the places where the two are found; all further lines, within the tone above; sounds of the crowd; texts on the screen.
