# Records every line that has no recording yet:        python voices/record.py
# Or some of them again, by voice and part of the line: python voices/record.py R "snack bar"
# A line is said a few times over. The take with every word in place, at an easy pace, is finished and put in voices/takes.
# Needs an NVIDIA card with 8 GB or more, and: pip install qwen-tts faster-whisper av scipy soundfile
import difflib, json, math, pathlib, re, subprocess, sys
from fractions import Fraction
import av, numpy as np, scipy.signal as sg, soundfile as sf, torch
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel

HERE = pathlib.Path(__file__).resolve().parent; TAKES = 6; RATE = 24000
book = lambda name: json.loads((HERE / name).read_text(encoding='utf8'))
CAST, DIRECTION = book('cast.json'), book('direction.json')


class Studio:
    def __init__(self):
        self.m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', dtype=torch.bfloat16); self.known = {}
        for part in (self.m, self.m.model.speech_tokenizer): part.model.to('cuda:0'); part.device = part.model.device  # by way of ordinary memory: straight to the card crashes now and then
        self.m.model.generate_speaker_prompt = lambda prompt: prompt['ref_spk_embedding']  # who speaks follows from the reference recording alone

    def voice(self, who, mood):
        if (who, mood) not in self.known: x, sr = sf.read(HERE / f'refs/{who}-{mood}.ogg', dtype='float32'); self.known[who, mood] = self.m.model.speech_tokenizer.encode(x, sr=sr).audio_codes[0], CAST[who][mood][1]
        return self.known[who, mood]

    @torch.no_grad()
    def speak(self, text, how, voice, n):
        m, (code, said) = self.m, voice; ids = lambda t: m._tokenize_texts([t])[0]
        prompt = dict(ref_code=[code] * n, ref_spk_embedding=[None] * n, x_vector_only_mode=[False] * n, icl_mode=[True] * n)
        codes, _ = m.model.generate(input_ids=[ids(m._build_assistant_text(text))] * n, instruct_ids=[ids(m._build_instruct_text(how))] * n, ref_ids=[ids(m._build_ref_text(said))] * n, voice_clone_prompt=prompt, languages=['English'] * n, non_streaming_mode=True, max_new_tokens=int(40 + 1.4 * len(text)))
        for c in codes:  # the end of the reference goes first, so that the voice does not have to warm up
            lead = code[-30:].to(c.device); x = np.asarray(m.model.speech_tokenizer.decode([{'audio_codes': torch.cat([lead, c])}])[0][0]); yield x[int(len(lead) / (len(lead) + len(c)) * len(x)):]


# From a take to a recording: cut to size, evened out, as loud as all the others.
def loudness(x, ms=10): n = RATE * ms // 1000; return np.sqrt(np.convolve(x * x, np.ones(n) / n, 'same'))
def level(x): n = int(0.03 * RATE); e = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)); return 20 * np.log10(np.sqrt((e[e > e.max() * 0.1] ** 2).mean()) + 1e-9)
def trim(x): e = loudness(x); on = np.where(e > np.percentile(e, 97) * 0.035)[0]; return x[max(0, on[0] - int(0.025 * RATE)):on[-1] + int(0.11 * RATE)]
def shorten(x, most=0.6):  # no silence in the middle longer than this
    e = loudness(x); quiet = e < np.percentile(e, 97) * 0.03; cuts = [0, *(np.where(np.diff(quiet))[0] + 1), len(x)]; h, f = int(most / 2 * RATE), int(0.01 * RATE); out = []
    for a, b in zip(cuts, cuts[1:]):
        if not quiet[a] or b - a <= 2 * h: out.append(x[a:b]); continue
        p, q = x[a:a + h].copy(), x[b - h:b].copy(); p[-f:] *= np.linspace(1, 0, f); q[:f] *= np.linspace(0, 1, f); out += [p, q]
    return np.concatenate(out)
def even(x, over=-24.0, ratio=2.6):  # a gentle compressor, a millisecond at a time
    n = RATE // 1000; m = -(-len(x) // n); env = np.abs(np.pad(x, (0, m * n - len(x)))).reshape(m, n).max(1) + 1e-9; up, down = math.exp(-0.001 / 0.004), math.exp(-0.001 / 0.09); v = 0.0
    for i, s in enumerate(env.tolist()): v = (up if s > v else down) * (v - s) + s; env[i] = v
    cut = np.maximum(0, 20 * np.log10(env) - over) * (1 - 1 / ratio); return x * 10 ** (-np.interp(np.arange(len(x)), (np.arange(m) + 0.5) * n, cut) / 20)
def machine(x):  # Kees comes from a loudspeaker: a small box, a trace of metal
    y = sg.sosfilt(sg.butter(2, [170, 6800], 'band', fs=RATE, output='sos'), x); out = y.copy()
    for ms, g in ((5.3, 0.30), (8.9, -0.22), (13.7, 0.14)): d = int(ms / 1000 * RATE); out[d:] += g * y[:-d]
    return out + 0.35 * sg.lfilter(*sg.iirpeak(1150, 3.5, fs=RATE), y)
def finish(x, who):
    x = sg.sosfilt(sg.butter(2, 75, 'high', fs=RATE, output='sos'), np.pad(shorten(trim(x.astype(np.float64))), (0, int(0.03 * RATE)))); x = machine(x) if who == 'K' else x
    x = even(x * 10 ** ((-20 - level(x)) / 20)); x = x * 10 ** ((-17 - level(x)) / 20); x = np.where(np.abs(x) < 0.6, x, np.sign(x) * (0.6 + 0.29 * np.tanh((np.abs(x) - 0.6) / 0.29)))
    a, b = int(0.006 * RATE), int(0.05 * RATE); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b) ** 1.5; return x.astype(np.float32)
def write(f, x, kbit=32):  # as Ogg Opus
    f.parent.mkdir(parents=True, exist_ok=True)
    with av.open(str(f), 'w', format='ogg', options={'page_duration': '1000000', 'flush_packets': '0'}) as c:
        s = c.add_stream('libopus', rate=48000, layout='mono', options={'application': 'audio', 'vbr': 'on', 'compression_level': '10', 'frame_duration': '20'}); s.bit_rate = kbit * 1000
        r = av.AudioResampler(format='flt', layout='mono', rate=48000, frame_size=960); a = av.AudioFrame.from_ndarray(x[None], format='flt', layout='mono'); a.sample_rate = RATE
        for k, q in enumerate([*r.resample(a), *r.resample(None)]): q.pts, q.time_base = k * 960, Fraction(1, 48000); c.mux(s.encode(q))  # without its time a frame makes the file claim more than it holds
        c.mux(s.encode(None))


def spoken(text):  # names as they sound
    for a, b in DIRECTION['say'].items(): text = text.replace(a, b)
    return text
def directed(l):  # what the voice is like, how this kind of line is said, and this one in particular
    h = DIRECTION['lines'].get(l['who'], {}).get(l['text']) or DIRECTION['street'].get(l['kind']) or {'how': ''}; mood = 'loud' if h.get('loud') and 'loud' in CAST[l['who']] else 'calm'
    return mood, ' '.join([CAST[l['who']]['voice'], h['how'], DIRECTION['cue'].get(l['text'], '')]).strip()
def judged(x, text, ears):  # how good a take is, and what it was heard to say
    if np.abs(x).max() < 0.02: return -9, '(silence)'
    x = trim(x); secs = len(x) / RATE; seg = list(ears.transcribe(sg.resample_poly(np.pad(x, (2400, 12000)), 2, 3).astype(np.float32), language='en', beam_size=5, condition_on_previous_text=False)[0]); said = ' '.join(s.text.strip() for s in seg)
    plain = lambda t: re.sub(r'[^a-z0-9 ]', '', t.lower().replace('-', ' ')); right = difflib.SequenceMatcher(None, plain(text), plain(said), False).ratio(); pace = (len(text) + 4) / 14 / secs
    if not (0.4 < secs and len(text) * 0.036 < secs < 1.1 + len(text) * 0.108): right -= 1  # the tests of the game would refuse it
    return 8 * right + (np.mean([s.avg_logprob for s in seg]) if seg else -3) - max(0, abs(math.log(pace)) - 0.22), said


if __name__ == '__main__':
    who, part = (sys.argv[1:] + ['', ''])[:2]; lines = json.loads(subprocess.run(['node', str(HERE / 'lines.mjs')], capture_output=True, text=True, encoding='utf8', check=True).stdout)
    todo = [l for l in lines if (l['who'] == who and part.lower() in l['text'].lower() if who else not (HERE / l['file']).exists())]; print(f"{len(todo)} line{'' if len(todo) == 1 else 's'} to record")
    if todo: studio = Studio(); ears = WhisperModel('large-v3-turbo', device='cuda', compute_type='int8_float16')
    for l in todo:
        mood, how = directed(l); text = spoken(l['text']); takes = [(*judged(x, text, ears), x) for x in studio.speak(text, how, studio.voice(l['who'], mood), TAKES)]; best = max(takes, key=lambda t: t[0])
        write(HERE / l['file'], finish(best[2], l['who'])); print(f"{l['who']}: {l['text']}\n    heard as: {best[1]}")
