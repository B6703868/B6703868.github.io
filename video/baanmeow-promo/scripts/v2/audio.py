"""เพลง + เสียงประกอบของ V2 สังเคราะห์เองทั้งหมด (ต้นฉบับ ไม่มีลิขสิทธิ์ติด)
ฟังกี้/เด้ง/กวน 120 BPM 50 วินาที · หยุดเพลงตรงจังหวะมุก (CUTS) · รัน: python3 scripts/v2/audio.py"""
import os, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
OUT = os.path.join(ROOT, 'public/v2/audio')
SR, BEAT, DUR = 48000, 0.5, 50.0
rng = np.random.default_rng(11)
# ช่วงที่เพลงเงียบ (วินาที) — ต้องตรงกับ src/v2/timeline.ts
CUTS = [(1.2, 3.2), (6.25, 8.0), (26.2, 26.5), (28.0, 29.0)]

def save(path, x, peak=0.89):
    x = np.asarray(x, float)
    x = x / max(1e-9, np.abs(x).max()) * peak
    with wave.open(os.path.join(OUT, path), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

t = lambda d: np.arange(int(d * SR)) / SR
env = lambda n, a=0.004, k=8.0: np.minimum(1, np.arange(n) / SR / a) * np.exp(-np.arange(n) / SR * k)

def tone(freq, d, k=8, harm=(1,), a=0.004):
    x = t(d)
    return sum(h * np.sin(2 * np.pi * freq * (i + 1) * x) for i, h in enumerate(harm)) * env(len(x), a, k)

def osc(f):  # f = ความถี่ต่อแซมเปิล → เฟส
    return 2 * np.pi * np.cumsum(f) / SR

def sweep(f0, f1, d, k=8):
    x = t(d)
    return np.sin(osc(f0 + (f1 - f0) * (x / d))) * env(len(x), 0.004, k)

def noise(d, lo, hi):
    n = int(d * SR)
    sp = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    sp *= 1 / (1 + (lo / np.maximum(fr, 1)) ** 4) / (1 + (fr / hi) ** 4)
    y = np.fft.irfft(sp, n)
    return y / np.abs(y).max()

def mix(total, *parts):
    y = np.zeros(int(total * SR))
    for at, sig, g in parts:
        i = int(at * SR); j = min(len(y), i + len(sig))
        if j > i: y[i:j] += sig[:j - i] * g
    return y

# ---------- SFX ----------
os.makedirs(os.path.join(OUT, 'sfx'), exist_ok=True)
sfx = {}
sfx['pop'] = sweep(280, 900, 0.11, 22)
sfx['box'] = mix(0.35, (0, sweep(150, 55, 0.3, 14), 1), (0, noise(0.12, 100, 1500) * env(int(0.12 * SR), .001, 35), .6))
x = t(0.42); sfx['whoosh'] = noise(0.42, 300, 3500) * np.sin(np.pi * x / 0.42) ** 3
sfx['click'] = mix(0.12, (0, tone(2100, 0.03, 160), 1), (0.035, tone(1400, 0.05, 120), .8), (0, noise(0.02, 2000, 9000) * env(int(.02 * SR), .001, 200), .6))
sfx['ding'] = mix(0.9, (0, tone(1568, 0.8, 5, (1, .3, .1)), .8), (0.08, tone(2093, 0.8, 5, (1, .25)), 1))
sfx['paper'] = noise(0.28, 1500, 9000) * np.sin(np.pi * t(0.28) / 0.28) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 31 * t(0.28))))
sfx['type'] = mix(0.55, *[(i * 0.06 + rng.random() * .015, noise(0.025, 1200, 6000) * env(int(.025 * SR), .001, 140), .6 + rng.random() * .4) for i in range(8)])
sfx['stamp'] = mix(0.2, (0, sweep(210, 70, 0.16, 26), 1), (0, noise(0.05, 300, 2500) * env(int(.05 * SR), .001, 70), .6))
# แผ่นเสียงสะดุด: เสียงถูไปมา
x = t(0.62); u = x / 0.62
pos = np.interp(u, [0, .18, .34, .55, .72, 1], [0, 1.0, .35, 1.25, .5, .2])
spd = np.abs(np.gradient(pos)) * SR
src = noise(1.0, 250, 4200) * 0.6 + np.sin(2 * np.pi * 330 * t(1.0)) * 0.4
sfx['scratch'] = np.interp(pos * 0.7 % 1.0 * SR, np.arange(len(src)), src) * np.clip(spd / 6, 0, 1) * np.minimum(1, (1 - u) * 6)
# บูมหนัก ๆ ตอนซูมเข้าหน้า
x = t(1.1); sfx['boom'] = np.tanh(2.2 * np.sin(osc(46 + 70 * np.exp(-x * 18))) * env(len(x), .003, 3.6))
# แป๊ก: ว้า ว้า วาาา
def brass(f0, d, bend=0.0, vib=0.0):
    x = t(d); f = f0 * (1 - bend * (x / d)) * (1 + vib * np.sin(2 * np.pi * 6 * x))
    ph = osc(f)
    y = sum(np.sin(ph * h) / h ** 1.1 for h in range(1, 9))
    wah = 0.55 + 0.45 * np.sin(np.pi * np.minimum(1, x / (d * 0.7)))
    return y * wah * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .06)
sfx['wahwah'] = mix(1.3, (0, brass(294, .24), 1), (0.26, brass(277, .24), 1), (0.52, brass(262, .7, .08, .025), 1))
sfx['error'] = mix(0.5, *[(i * 0.17, np.sign(np.sin(2 * np.pi * 160 * t(0.13))) * env(int(.13 * SR), .004, 6) + tone(322, .13, 8), .5) for i in range(2)])
sfx['load'] = mix(1.1, *[(i * 0.13, tone(520 + i * 45, 0.06, 50), .8) for i in range(8)])
sfx['boing'] = np.sin(osc(220 + 180 * t(0.5) + 90 * np.sin(2 * np.pi * 14 * t(0.5)) * np.exp(-t(0.5) * 5))) * env(int(.5 * SR), .01, 5)
x = t(0.5); sfx['slide'] = np.sin(osc(380 * 2 ** (1.7 * np.sin(np.pi * x / 0.5 * 0.85)))) * np.minimum(1, x / .02) * np.minimum(1, (0.5 - x) / .08)
sfx['coin'] = mix(0.55, (0, np.sign(np.sin(2 * np.pi * 988 * t(.09))) * env(int(.09 * SR), .004, 14), .5), (0.08, np.sign(np.sin(2 * np.pi * 1319 * t(.42))) * env(int(.42 * SR), .004, 7), .5))
sfx['sparkle'] = mix(0.7, *[(i * 0.055, tone(f, 0.35, 11, (1, .2)), .7) for i, f in enumerate([2093, 2637, 3136, 2794, 4186, 3520])])
sfx['chime'] = mix(1.5, *[(i * 0.09, tone(f, 1.1, 3.2, (1, .35, .12)), .7) for i, f in enumerate([1047, 1319, 1568, 2093, 2637])])
def meow(d=0.6, base=1.0):
    x = t(d); u = x / d
    f = base * np.interp(u, [0, .18, .55, 1], [520, 830, 760, 500]) * (1 + 0.012 * np.sin(2 * np.pi * 6 * x))
    ph = osc(f)
    form = np.interp(u, [0, .3, .7, 1], [2600, 1700, 1100, 800])
    y = sum(np.sin(ph * h) * np.exp(-((f * h - form) / 700.0) ** 2) + np.sin(ph * h) * 0.5 / h ** 1.6 for h in range(1, 9))
    return y * np.minimum(1, u / .12) * np.minimum(1, (1 - u) / .35)
sfx['meow'] = meow()
sfx['mew'] = meow(0.34, 1.35)
x = t(1.6); sfx['purr'] = noise(1.6, 40, 420) * (0.5 + 0.5 * np.sin(2 * np.pi * 25 * x)) ** 2 * np.minimum(1, x / .3) * np.minimum(1, (1.6 - x) / .4)
x = t(0.9); sfx['snore'] = noise(0.9, 60, 500) * np.sin(np.pi * x / 0.9) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * x))
for k, v in sfx.items():
    save(f'sfx/{k}.wav', v, 0.8)

# ---------- เพลง: ฟังก์เด้ง ๆ ----------
N = lambda m: 440 * 2 ** ((m - 69) / 12)
song = np.zeros(int(DUR * SR))
def put(at, sig, g):
    i = int(at * SR); j = min(len(song), i + len(sig))
    if 0 <= i < j: song[i:j] += sig[:j - i] * g

def bass(m, d=0.2):
    x = t(d); f = N(m) * (1 + 0.5 * np.exp(-x * 90)); ph = osc(f)
    bright = np.exp(-x * 16)
    y = np.sin(ph) + bright * sum(np.sin(ph * h) / h for h in range(2, 9)) * 0.9
    return np.tanh(y * 1.4) * np.minimum(1, x / .004) * np.minimum(1, (d - x) / .02) * np.exp(-x * 4)

def clav(m, d=0.13):
    x = t(d); ph = osc(np.full(len(x), N(m)))
    y = sum(np.sin(ph * h) * np.sin(np.pi * h * 0.18) / h ** 0.7 for h in range(1, 14))
    return y * np.minimum(1, x / .002) * np.exp(-x * 26)

def pluck(m, d=0.3, bend=0.0):
    x = t(d); f = N(m) * (1 + bend * np.exp(-x * 30)); ph = osc(f)
    return (np.sin(ph) + .35 * np.sin(ph * 3) * np.exp(-x * 20) + .2 * np.sin(ph * 2)) * np.minimum(1, x / .004) * np.exp(-x * 9)

kick = sweep(140, 46, 0.2, 18)
clap = mix(0.2, *[(i * 0.011, noise(0.05, 900, 5000) * env(int(.05 * SR), .001, 80), 1) for i in range(3)], (0.033, noise(0.14, 900, 6000) * env(int(.14 * SR), .001, 26), .9))
hat = noise(0.045, 7500, 16000) * env(int(.045 * SR), .001, 100)
openhat = noise(0.16, 6500, 15000) * env(int(.16 * SR), .001, 22)
wood = tone(880, 0.06, 70, (1, .5))
# คอร์ด: C9 · C9 · F9 · D7→G7 (ราก + เสียงบน)
prog = [(36, [64, 70, 74]), (36, [64, 70, 74]), (41, [63, 67, 72]), (38, [66, 72, 69])]
bassline = [(0, 0), (0.75, 12), (1.5, 0), (1.75, 7), (2.25, 10), (2.75, 12), (3.25, 3), (3.5, 4)]
riffs = [[(0.5, 76), (0.75, 79), (1.5, 82), (2.0, 79), (2.5, 75), (2.75, 76)], [],
         [(0.0, 84), (0.5, 81), (0.75, 79), (1.5, 75), (1.75, 76), (3.0, 72)], [(2.0, 74), (2.25, 77), (2.5, 78), (3.0, 79)]]
SW = 0.025  # สวิง
for bar in range(25):
    s0 = bar * 4 * BEAT
    root, stab = prog[bar % 4]
    demo = 8.0 <= s0 < 40.0   # ช่วงเดโม: เบาลง ให้อ่านหน้าจอและฟังพากย์ได้
    cute = 40.0 <= s0 < 44.0
    for b in range(4):
        at = s0 + b * BEAT
        put(at, kick, .85 if b in (0, 2) else 0)
        if b == 2: put(at + BEAT * 0.75, kick, .5)
        if b in (1, 3): put(at, clap, .34)
        for k in range(4):
            put(at + k * BEAT / 4 + (SW if k % 2 else 0), hat, [.14, .06, .1, .07][k])
        if b == 3: put(at + BEAT / 2, openhat, .1)
        put(at + BEAT / 2 + SW, clav(stab[0]) + clav(stab[1]) + clav(stab[2]), .07 if demo else .1)
        if b in (1, 3): put(at + BEAT * 0.75 + SW, clav(stab[0]) + clav(stab[2]), .05)
    for beat, iv in bassline:
        put(s0 + beat * BEAT, bass(root + iv), .46 if demo else .56)
    for beat, m in riffs[bar % 4]:
        if demo and bar % 4 == 2: continue
        put(s0 + beat * BEAT, pluck(m, .32, -0.06 if m in (82, 78) else 0), (.1 if demo else .2) if not cute else .24)
    if bar % 4 == 1:
        put(s0 + 3.5 * BEAT, wood, .25); put(s0 + 3.75 * BEAT, wood, .2)
# ฟิลก่อนเข้าช่วงใหม่
for at in (15.5, 21.0, 29.0, 35.3, 40.6, 44.6):
    for i, f in enumerate([190, 150, 115]):
        put(at - 0.375 + i * 0.125, sweep(f, f * .6, .1, 30), .4)
# คัตเพลงตามมุก แล้วจบด้วยคอร์ด
for a, b in CUTS:
    i, j, r = int(a * SR), int(b * SR), int(0.008 * SR)
    song[i:i + r] *= np.linspace(1, 0, r); song[i + r:j] = 0
song[int(49.0 * SR):] = 0
for m, g in ((36, .6), (64, .12), (70, .12), (74, .12), (84, .12)):
    put(49.0, tone(N(m), 0.95, 3.2, (1, .4, .15)), g)
x = np.arange(len(song)) / SR
song *= np.clip((DUR - x) / 0.2, 0, 1) * np.minimum(1, x / 0.005)
save('music.wav', np.tanh(song * 0.85), 0.8)
print('ok', len(sfx), 'sfx')
