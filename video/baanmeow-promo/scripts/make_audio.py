"""สังเคราะห์เพลง + เสียงประกอบเองทั้งหมด (ต้นฉบับ ไม่มีลิขสิทธิ์ติด) และเช็กไฟล์เสียงพากย์ใน public/vo
เพลง 120 BPM, C major, ยาวเท่าคลิป · รัน: npm run audio"""
import json, os, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(__file__), '..')
SR = 48000
rng = np.random.default_rng(7)

def save(path, x, peak=0.89):
    x = np.asarray(x, float)
    x = x / max(1e-9, np.abs(x).max()) * peak
    with wave.open(os.path.join(ROOT, 'public/audio', path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

t = lambda d: np.arange(int(d * SR)) / SR
env = lambda n, a=0.004, k=8.0: np.minimum(1, np.arange(n) / SR / a) * np.exp(-np.arange(n) / SR * k)
def tone(freq, d, k=8, harm=(1,), a=0.004):
    x = t(d)
    return sum(h * np.sin(2 * np.pi * freq * (i + 1) * x) for i, h in enumerate(harm)) * env(len(x), a, k)
def sweep(f0, f1, d, k=8):
    x = t(d); f = f0 + (f1 - f0) * (x / d)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.004, k)
def noise(d, lo, hi):
    n = int(d * SR)
    sp = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    sp *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4)
    y = np.fft.irfft(sp, n); return y / np.abs(y).max()
def mix(total, *parts):
    y = np.zeros(int(total * SR))
    for at, sig, g in parts:
        i = int(at * SR); j = min(len(y), i + len(sig))
        if j > i: y[i:j] += sig[:j - i] * g
    return y

# ---------- SFX ----------
os.makedirs(os.path.join(ROOT, 'public/audio/sfx'), exist_ok=True)
sfx = {}
sfx['box'] = mix(0.35, (0, sweep(150, 55, 0.3, 14), 1), (0, noise(0.12, 100, 1500) * env(int(0.12 * SR), .001, 35), .6))
sfx['pop'] = sweep(280, 900, 0.11, 22)
sfx['boing'] = np.sin(2 * np.pi * np.cumsum(220 + 180 * t(0.5) + 90 * np.sin(2 * np.pi * 14 * t(0.5)) * np.exp(-t(0.5) * 5)) / SR) * env(int(.5 * SR), .01, 5)
x = t(0.42); sfx['whoosh'] = noise(0.42, 300, 3500) * np.sin(np.pi * x / 0.42) ** 3
sfx['paper'] = noise(0.28, 1500, 9000) * np.sin(np.pi * t(0.28) / 0.28) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 31 * t(0.28))))
sfx['flip'] = mix(0.2, (0, noise(0.07, 2000, 10000) * env(int(.07 * SR), .002, 40), 1), (0.07, noise(0.1, 1000, 7000) * env(int(.1 * SR), .002, 30), .8))
sfx['crumple'] = mix(0.55, *[(rng.random() * 0.45, noise(0.025, 1800, 11000) * env(int(.025 * SR), .001, 120), 0.3 + rng.random() * .7) for _ in range(38)])
sfx['click'] = mix(0.09, (0, tone(2200, 0.03, 160), 1), (0.04, tone(1500, 0.03, 160), .7))
sfx['type'] = mix(0.75, *[(i * 0.085 + rng.random() * .02, noise(0.03, 1200, 6000) * env(int(.03 * SR), .001, 130), .6 + rng.random() * .4) for i in range(8)])
sfx['shutter'] = mix(0.22, (0, noise(0.05, 900, 8000) * env(int(.05 * SR), .001, 60), 1), (0.09, noise(0.07, 700, 6000) * env(int(.07 * SR), .001, 45), .8))
sfx['sparkle'] = mix(0.7, *[(i * 0.055, tone(f, 0.35, 11, (1, .2)), .7) for i, f in enumerate([2093, 2637, 3136, 2794, 4186, 3520])])
sfx['chime'] = mix(1.5, *[(i * 0.09, tone(f, 1.1, 3.2, (1, .35, .12)), .7) for i, f in enumerate([1047, 1319, 1568, 2093, 2637])])
sfx['notify'] = mix(0.55, (0, tone(1319, .3, 9, (1, .25)), 1), (0.11, tone(1976, .4, 8, (1, .2)), .9))
sfx['pencil'] = noise(0.42, 2500, 7000) * np.sin(np.pi * t(0.42) / 0.42) ** 0.5 * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * t(0.42)))
def meow(d=0.6, base=1.0):
    x = t(d); u = x / d
    f = base * np.interp(u, [0, .18, .55, 1], [520, 830, 760, 500]) * (1 + 0.012 * np.sin(2 * np.pi * 6 * x))
    ph = 2 * np.pi * np.cumsum(f) / SR
    form = np.interp(u, [0, .3, .7, 1], [2600, 1700, 1100, 800])  # "มี-อาว": ฟอร์แมนต์เลื่อนลง
    y = sum(np.sin(ph * h) * np.exp(-((f * h - form) / 700.0) ** 2) + np.sin(ph * h) * 0.5 / h ** 1.6 for h in range(1, 9))
    return y * np.minimum(1, u / .12) * np.minimum(1, (1 - u) / .35)
sfx['meow'] = meow()
x = t(1.6); sfx['purr'] = noise(1.6, 40, 420) * (0.5 + 0.5 * np.sin(2 * np.pi * 25 * x)) ** 2 * np.minimum(1, x / .3) * np.minimum(1, (1.6 - x) / .4)
sfx['stamp'] = mix(0.16, (0, sweep(210, 80, 0.12, 30), 1), (0, noise(0.05, 300, 2500) * env(int(.05 * SR), .001, 70), .5))
sfx['rain'] = mix(4.0, (0, noise(4.0, 900, 6000), .25), *[(rng.random() * 3.9, noise(0.02, 2000, 9000) * env(int(.02 * SR), .001, 180), .2 + rng.random() * .5) for _ in range(260)])  # ตัวเลือก ยังไม่ได้วางในคลิป
for k, v in sfx.items():
    save(f'sfx/{k}.wav', v, 0.8)

# ---------- เพลง ----------
import re
_secs = {k: float(v) for k, v in re.findall(r"id: '(\w+)', seconds: (\d+)", open(os.path.join(ROOT, 'src/content.ts'), encoding='utf-8').read())}
_ids = list(_secs)
DUR = sum(_secs.values())
WARM_AT = sum(_secs[i] for i in _ids[:_ids.index('warm')])
BEAT = 0.5
N = lambda m: 440 * 2 ** ((m - 69) / 12)
song = np.zeros(int(DUR * SR))
def put(at, sig, g):
    i = int(at * SR); j = min(len(song), i + len(sig))
    if j > i: song[i:j] += sig[:j - i] * g
chords = [([60, 64, 67, 71], 36), ([57, 60, 64, 67], 45), ([53, 57, 60, 64], 41), ([55, 59, 62, 65], 43)]
melody = [[76, 0, 79, 76, 0, 72, 74, 0], [72, 0, 76, 72, 69, 0, 72, 0], [69, 72, 0, 77, 76, 0, 72, 0], [74, 0, 71, 74, 79, 0, 0, 0]]
kick = sweep(130, 45, 0.22, 16)
snare = mix(0.16, (0, noise(0.14, 1200, 7000) * env(int(.14 * SR), .001, 28), 1), (0, tone(190, .1, 30), .5))
hat = noise(0.05, 7000, 16000) * env(int(.05 * SR), .001, 90)
BARS = int(np.ceil(DUR / (4 * BEAT)))
for bar in range(BARS):
    s0 = bar * 4 * BEAT
    notes, root = chords[bar % 4]
    hook, drop, warm = bar < 2, 3 <= bar < 4, WARM_AT <= s0 + 1 < WARM_AT + _secs['warm']
    # Hook = เบาและกระชับ, ช่วง Reveal เว้นเงียบ, ช่วงอบอุ่น = นุ่มลง
    for b in range(4):
        at = s0 + b * BEAT
        if 7.0 <= at < 7.9: continue  # จังหวะเงียบก่อนอุ้งเท้าปัด
        if not warm:
            if b in (0, 2): put(at, kick, .9)
            if b in (1, 3) and bar >= 1: put(at, snare, .34)
            put(at, hat, .12); put(at + BEAT * 0.62, hat, .2)
        else:
            if b == 0: put(at, kick, .5)
            put(at + BEAT * .5, hat, .08)
        put(at, tone(N(root if b % 2 == 0 else root + 7), 0.3, 9, (1, .5, .15)), .5 if not warm else .35)
        if not warm:
            for n in notes:
                put(at + BEAT * 0.5, tone(N(n), 0.22, 14, (1, .4, .2)), .11)
    if warm or bar >= BARS - 2:
        for n in notes:
            put(s0, tone(N(n), 2.1, 1.2, (1, .3, .08), a=.08), .13)
    for i, m in enumerate(melody[bar % 4]):
        at = s0 + i * BEAT / 2 + (0.035 if i % 2 else 0)
        if m and bar >= 2 and not (7.0 <= at < 7.9) and not drop:
            put(at, tone(N(m), 0.42, 7.5 if not warm else 4, (1, .12, 0, .22)), .24 if not warm else .2)
# จบเพลงด้วยคอร์ด แล้วเฟดให้ต่อกับต้นคลิปตอนลูป
x = np.arange(len(song)) / SR
song *= np.minimum(1, (DUR - x) / 0.35).clip(0, 1) * np.minimum(1, x / 0.01)
save('music.wav', np.tanh(song * 0.9), 0.8)

# ---------- เสียงพากย์ ----------
vo = {}
for sid in ['hook', 'problem', 'reveal', 'product', 'studio', 'tracking', 'warm', 'end']:
    for ext in ('wav', 'mp3', 'm4a'):
        if os.path.exists(os.path.join(ROOT, f'public/vo/{sid}.{ext}')):
            vo[sid] = f'vo/{sid}.{ext}'; break
json.dump(vo, open(os.path.join(ROOT, 'src/vo.json'), 'w'), indent=1)
print('audio ok · voice files:', list(vo) or 'none')
