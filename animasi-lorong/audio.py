# Adun suara + ambien malam, muzik petik, tapak kaki, desir satay dan neon -> audio.wav
import json, os, subprocess, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000
S = json.load(open(D + '/cerita.json')); N = int(S['durasi'] * SR); TN = S['tandaMenyala']
rng = np.random.default_rng(4); out = np.zeros((N, 2)); wet = np.zeros(N)
def add(t, x, g=1, pan=0, rev=0):
    i = int(t * SR); x = x[:max(0, N - i)] * g
    out[i:i + len(x), 0] += x * np.sqrt((1 - pan) / 2) * 1.414; out[i:i + len(x), 1] += x * np.sqrt((1 + pan) / 2) * 1.414
    wet[i:i + len(x)] += x * rev
T = lambda d: np.arange(int(d * SR)) / SR
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR); f[(q < lo) | (q > hi)] = 0
    x = np.fft.irfft(f, n); return x / np.abs(x).max()
t = T(S['durasi'])
# suara, disamakan kelantangannya; muzik merendah semasa dialog
duck = np.ones(N)
for d in S['dialog']:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{D}/{d['fail']}", '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(float); loud = np.abs(x) > .02
    x = np.tanh(x * .16 / np.sqrt(np.mean(x[loud] ** 2)) * 1.1) * .95
    add(d['mula'], x, 1, -.12 if d['siapa'] == 'Mia' else .14, .12)
    a, b = int((d['mula'] - .15) * SR), int((d['mula'] + len(x) / SR) * SR); duck[a:b] = .5
k = np.hanning(SR // 4); duck = np.convolve(np.pad(duck, SR, 'edge'), k / k.sum(), 'same')[SR:-SR]
# ambien: dengung bandar, cengkerik, desir satay
amb = band(N, 60, 420) * .035 + band(N, 3000, 9000) * .012 * (1 + 1.6 * np.clip((t - 12.5) / 2, 0, 1)) * (.6 + .4 * band(N, .5, 12))
cr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 27 * t) > .1) * (np.sin(2 * np.pi * .8 * t) > .2)
add(0, amb); add(0, np.convolve(cr, np.ones(60) / 60, 'same'), .03, .6, .02); add(0, cr * np.roll(np.ones(N), 9), .005, -.6)
# muzik petik ala kalimba (100 bpm)
def pluck(f, d=1.5): u = T(d); return (np.sin(2 * np.pi * f * u) + .35 * np.sin(2 * np.pi * f * 2.0 * u) * np.exp(-u * 7) + .18 * np.sin(2 * np.pi * f * 5.4 * u) * np.exp(-u * 22)) * np.exp(-u * 3.6) * np.minimum(1, u * 400)
mus = np.zeros(N); hz = lambda m: 440 * 2 ** ((m - 69) / 12); bt = .3
prog = [(45, [69, 72, 76, 79]), (41, [69, 72, 77, 76]), (48, [67, 72, 76, 74]), (43, [67, 71, 74, 79])]
for n in range(int(TN / bt)):
    ba, ar = prog[(n // 8) % 4]
    def m(note, g, d=1.5):
        i = int(n * bt * SR); x = pluck(hz(note), d) * g; x = x[:N - i]; mus[i:i + len(x)] += x
    if n % 8 in (0, 3, 6): m(ba, .16, 1.2)
    if n % 8 in (0, 2, 3, 5, 6): m(ar[(n * 3 + n // 8) % 4], .075)
mus *= np.where(t > TN - .1, np.exp(-np.maximum(0, t - TN + .1) * 9), 1) # muzik berhenti untuk jenaka
i = int((TN + .5) * SR)
for j, nn in enumerate([60, 67, 72, 76, 79, 84]):
    a = i + int(j * .07 * SR); x = pluck(hz(nn), 2)[:N - a] * .13; mus[a:a + len(x)] += x
add(0, mus * duck, .95, 0, .25)
# tapak kaki Mia (selari dengan fasa jalan dalam babak.js)
u = np.clip(t / 2.7, 0, 1); ph = (-3.6 + 3.52 * (1 - (1 - u) ** 1.7) + 3.6) * 5.4
for a in np.flatnonzero(np.diff(np.floor(ph / np.pi)) > 0): 
    v = T(.12); add(a / SR, (band(len(v), 200, 2600) * .5 + np.sin(2 * np.pi * 95 * v)) * np.exp(-v * 45), .13, -.2, .15)
for a in np.arange(.1, 1.3, np.pi / 17): v = T(.04); add(a, band(len(v), 900, 5000) * np.exp(-v * 120), .035, .2, .1)
v = T(.35); add(1.35, np.sin(2 * np.pi * np.cumsum(320 + 900 * v) / SR) * np.exp(-v * 9), .07, .25, .2)
v = T(.5); add(1.95, (np.sin(2 * np.pi * 118 * v) + .5 * np.sin(2 * np.pi * 287 * v) + .3 * np.sin(2 * np.pi * 611 * v)) * np.exp(-v * 11), .2, .28, .3)
# neon berkelip
for a, b in [(0, .07), (.14, .35), (.42, .49), (.55, 1.85)]:
    v = T(b - a); add(TN + a, np.sign(np.sin(2 * np.pi * 100 * v)) * .4 * np.exp(-v * 1.2) + band(len(v), 2000, 7000) * np.exp(-v * 60) * 2, .045, .4, .2)
# gema lorong pendek
for d, g in [(.031, .5), (.047, .42), (.073, .33), (.113, .24), (.171, .16), (.241, .1)]:
    n = int(d * SR); ch = int(d * 1000) % 2; out[n:, ch] += wet[:-n] * g; out[n + 211:, 1 - ch] += wet[:-n - 211] * g * .7
f = np.ones(N); f[:SR // 20] = np.linspace(0, 1, SR // 20); f[-SR // 4:] = np.linspace(1, 0, SR // 4); out *= f[:, None]
out = np.tanh(out * 1.15); out *= .89 / np.abs(out).max()
with wave.open(D + '/audio.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
