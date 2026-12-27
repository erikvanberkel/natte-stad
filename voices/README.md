# The voices

Everybody in Natte Stad speaks with a recorded voice: over 500 lines in 19 voices. They are synthetic, made with
[Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) (Apache 2.0) from descriptions in words. No real person's voice was copied.

- `cast.json`: what each voice is like, and what is said in its two reference recordings, ordinary and raised
- `refs`: those reference recordings; they keep a voice the same person from line to line
- `direction.json`: how names are pronounced (`say`), and how a kind of remark (`street`), one remark (`cue`) or a line of the story (`lines`) is to be said
- `takes`: the chosen recording of every line
- `lines.mjs`: collects everything that is said from the source of the game
- `record.py`: records what is missing
- `design.py`: makes candidates for a new voice
- `pack.mjs`: packs the recordings into `dist/voices.js` and their lengths into `src/sim/takes.js`, as part of `npm run build`
- `listen.html`: open it in a browser to hear every voice and every line, and to mark what sounds wrong

## To change a line

1. Change it in `src/sim/missions.js` or `src/sim/people.js`, and its direction in `direction.json` if it has one of its own.
2. `python voices/record.py` records every line without a recording, on a computer with an NVIDIA card (8 GB or more).
   It says what a speech recogniser heard. `python voices/record.py R "snack bar"` does some of Rinus' lines again.
3. `npm run build`, then `npm test`, and listen for yourself in `listen.html`.

## To add a voice

1. Describe it in `cast.json`: what it is like, and for `calm` and `loud` how it speaks and what it says in its reference recording. Describe somebody who does not exist.
2. `python voices/design.py B` makes eight candidates for voice B, in `voices/candidates`. Listen, and choose.
3. `python voices/design.py B 3` makes number 3 the voice, and has it say the raised recording four times over, so that it stays the same person.
4. `python voices/design.py B 3 1` makes number 1 of those the raised voice.

The voices are S for Sjaan, B for Barend, R for Rinus, F for Fenna, K for Kees and W for Van Weelde. The others go by their name in `cast.json`.
