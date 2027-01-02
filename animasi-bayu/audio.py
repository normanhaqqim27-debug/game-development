# Semua bunyi disintesis: angin, kain, hentakan, tenaga, gendang dan petikan -> audio.wav
import os, wave
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; DUR = 8; N = SR * DUR
rng = np.random.default_rng(7); out = np.zeros((N, 2)); t = np.arange(N) / SR
T = lambda d: np.arange(int(d * SR)) / SR
def band(n, lo, hi):
    f = np.fft.rfft(rng.standard_normal(n)); q = np.fft.rfftfreq(n, 1 / SR); f *= np.exp(-((np.log(np.maximum(q, 1)) - np.log((lo * hi) ** .5)) / (np.log(hi / lo) / 2)) ** 4); x = np.fft.irfft(f, n); return x / np.abs(x).max()
def add(a, x, g=1, pan=0):
    i = int(a * SR); x = x[:max(0, N - i)] * g; out[i:i + len(x), 0] += x * np.sqrt(1 - pan); out[i:i + len(x), 1] += x * np.sqrt(1 + pan)
# angin mengikut kelajuan; perlahan semasa syot dekat
v = np.interp(t, [0, .48, .6, .74, .9, 2.24, 2.36, 2.5, 2.65, 3.45, 3.65, 4.95, 5.05, 8], [.7, .6, .15, .15, 1, .7, .15, .15, 1, .8, .15, .15, 1, 1.2])
add(0, band(N, 250, 1100) * v * (.75 + .25 * band(N, 1, 9)), .3, -.2); add(0, band(N, 900, 4200) * v ** 2 * (.7 + .3 * band(N, 1, 12)), .2, .25)
def desir(a, d, g, p=0): # kibasan kain/desiran
    x = T(d); add(a, (band(len(x), 300, 900) * (1 - x / d) + band(len(x), 1200, 5200) * (x / d)) * np.sin(np.pi * x / d) ** 2, g, p)
def dum(a, g, f=62): x = T(.9); add(a, (np.sin(2 * np.pi * np.cumsum(f + 110 * np.exp(-x * 34)) / SR) * np.exp(-x * 5) + band(len(x), 300, 2400) * np.exp(-x * 50) * .6), g)
for a in (.62, 2.38): # mendarat, kemudian menolak
    dum(a, .42, 70); x = T(.25); add(a, band(len(x), 900, 6000) * np.exp(-x * 22), .28, .1); desir(a + .14, .45, .5, -.3)
desir(1.35, .5, .22, .4); desir(3.0, .6, .3, -.3)
# tenaga: dengung berpusar
p = np.interp(t, [0, 3.66, 3.7, 4.25, 5, 6.5, 7, 7.5, 7.95], [.05, .07, .5, .75, .5, .7, 1, 1.25, 0]); f = np.interp(t, [0, 3.68, 4.9, 5, 7, 7.9], [92, 92, 185, 150, 230, 420]); ph = 2 * np.pi * np.cumsum(f) / SR
sw = .6 + .4 * np.sin(2 * np.pi * np.cumsum(np.interp(t, [0, 3.7, 7, 8], [6, 8, 15, 24])) / SR)
add(0, (np.tanh(2.5 * np.sin(ph) + 1.3 * np.sin(ph * 1.503)) * .35 + np.sin(ph * 4.01) * .16 + band(N, 1800, 7500) * .55) * p * sw, .3)
for _ in range(34):
    a = rng.uniform(3.7, 7.5); x = T(.05); add(a, band(len(x), 2200, 9000) * np.exp(-x * 90), .13, rng.uniform(-.6, .6))
# bingkai hentaman dan letupan akhir
for a, g in ((3.68, .5), (7.0, .6)): dum(a, g, 48); x = T(.5); add(a, band(len(x), 1500, 8000) * np.exp(-x * 11), .28)
x = T(.55); add(6.45, band(len(x), 700, 6000) * (x / .55) ** 3, .35); dum(7.5, .55, 40)
# gendang 150 bpm dan petikan pentatonik asal (D minor); senyap semasa syot dekat
b = .2
for n in range(int(DUR / b)):
    a = n * b
    if 3.6 < a < 4.95 or a > 7.3: continue
    if n % 8 in (0, 3, 6): dum(a, .3, 66)
    if n % 2: x = T(.08); add(a, band(len(x), 3500, 9500) * np.exp(-x * 60), .07, .3)
def petik(a, m, g, d=.9):
    fr = 440 * 2 ** ((m - 69) / 12); P = int(SR / fr); k = int(d * SR); y = np.empty(k); y[:P] = rng.uniform(-1, 1, P)
    for i in range(P, k, P): e = min(P, k - i); z = y[i - P:i]; y[i:i + e] = (.992 * (.55 * z + .45 * np.roll(z, 1)))[:e]
    add(a, np.tanh(y * 1.6) * np.exp(-np.arange(k) / SR * 2.2), g, -.15)
for bar, motif in enumerate([[50, 57, 62, 60, 57, 62, 65, 64], [46, 53, 58, 62, 65, 62, 60, 58], None, [48, 55, 60, 64, 67, 64, 60, 67], [50, 62, 65, 69, 74, 69]]):
    for n, m in enumerate(motif or []):
        a = bar * 1.6 + n * b
        if not (3.6 < a < 4.95) and a < 7.3: petik(a, m, .17)
for m in (38, 45, 50): petik(5.0, m, .15, 2)
for i, m in enumerate((62, 69, 74, 77)): petik(3.72 + i * .28, m + 12, .09, 1.6)
for d, g in ((.09, .18), (.17, .11), (.29, .07)): k = int(d * SR); out[k:] += out[:-k, ::-1].copy() * g
fade = np.ones(N); fade[-int(.3 * SR):] = np.linspace(1, 0, int(.3 * SR)); out *= fade[:, None]
out = np.tanh(out * 1.5); out *= .87 / np.abs(out).max()
with wave.open(D + '/audio.wav', 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes())
