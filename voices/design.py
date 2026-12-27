# Makes a new voice from its description in cast.json. Listen to the candidates in voices/candidates after each step.
#   python voices/design.py B        eight ordinary ones
#   python voices/design.py B 3      number 3 is the voice; four raised ones, said by that same voice
#   python voices/design.py B 3 1    and number 1 is how it sounds when raised
# Needs the same as record.py.
import shutil, sys
import torch
from record import CAST, HERE, Studio, level, trim, write

CALM, LOUD, AT_ONCE = 8, 4, 4


def candidate(who, mood, n): return HERE / f'candidates/{who}-{mood}-{n}.ogg'
def keep(who, mood, sounds):
    for n, x in enumerate(sounds, 1): x = trim(x); f = candidate(who, mood, n); write(f, x * min(0.9 / abs(x).max(), 10 ** ((-19 - level(x)) / 20)), 48); print(f.relative_to(HERE.parent).as_posix(), flush=True)
def choose(who, mood, n): shutil.copy(candidate(who, mood, n), HERE / f'refs/{who}-{mood}.ogg'); print(f'voices/refs/{who}-{mood}.ogg is number {n}')
@torch.no_grad()
def ordinary(who):
    m = Studio().m; how, text = CAST[who]['calm']
    for _ in range(0, CALM, AT_ONCE): yield from m.generate_voice_design(text=[text] * AT_ONCE, language=['English'] * AT_ONCE, instruct=[f"{CAST[who]['voice']} {how}"] * AT_ONCE, max_new_tokens=int(40 + 1.4 * len(text)))[0]
def raised(who): s = Studio(); how, text = CAST[who]['loud']; return s.speak(text, f"{CAST[who]['voice']} {how}", s.voice(who, 'calm'), LOUD)


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in CAST: sys.exit('Which voice? Describe it in voices/cast.json first')
    who, *chosen = sys.argv[1:]
    if not chosen: keep(who, 'calm', ordinary(who))
    elif len(chosen) == 1:
        choose(who, 'calm', chosen[0])
        if 'loud' in CAST[who]: keep(who, 'loud', raised(who))
    else: choose(who, 'loud', chosen[1])
