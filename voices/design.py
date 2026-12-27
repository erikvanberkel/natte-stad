# Makes candidates for a new voice from its description in cast.json:    python voices/design.py B
# Eight ordinary ones and four raised ones, in voices/candidates. Listen, and give the two you like best the part: python voices/design.py B 3 1
# Needs the same as record.py.
import shutil, sys
import torch
from record import CAST, HERE, Studio, level, trim, write

COUNT = {'calm': 8, 'loud': 4}; AT_ONCE = 4
place = lambda who, mood, n: HERE / f'candidates/{who}-{mood}-{n}.ogg'


@torch.no_grad()
def design(who):
    m = Studio().m
    for mood in (q for q in COUNT if q in CAST[who]):
        how, text = CAST[who][mood]
        for n in range(0, COUNT[mood], AT_ONCE):
            k = min(AT_ONCE, COUNT[mood] - n); sounds, _ = m.generate_voice_design(text=[text] * k, language=['English'] * k, instruct=[f"{CAST[who]['voice']} {how}"] * k, max_new_tokens=int(40 + 1.4 * len(text)))
            for i, x in enumerate(sounds): x = trim(x); f = place(who, mood, n + i + 1); write(f, x * min(0.9 / abs(x).max(), 10 ** ((-19 - level(x)) / 20)), 48); print(f.relative_to(HERE.parent).as_posix(), flush=True)


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in CAST: sys.exit('Which voice? Describe it in voices/cast.json first')
    who, chosen = sys.argv[1], sys.argv[2:]
    if not chosen: design(who)
    for mood, n in zip(COUNT, chosen): shutil.copy(place(who, mood, n), HERE / f'refs/{who}-{mood}.ogg'); print(f'voices/refs/{who}-{mood}.ogg is number {n}')
