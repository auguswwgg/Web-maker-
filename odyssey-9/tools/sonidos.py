# Banco de sonidos de terror de Odyssey-9, sintetizado con modelos de garganta, metal y cuerdas.
# Uso: python sonidos.py <carpeta con las voces de Piper> <salida src/sonidos.js>   (necesita numpy, piper_tts y ffmpeg)
import numpy as np, subprocess, sys, base64, wave, os
from concurrent.futures import ProcessPoolExecutor
SR = 32000; PI = np.pi
def T(d): return np.arange(int(d * SR)) / SR
def nz(n, r): return r.standard_normal(n)
def mix(*L):
    n = max(len(x) for x in L); o = np.zeros(n)
    for x in L: o[:len(x)] += x
    return o
def at(x, t): return np.concatenate([np.zeros(int(t * SR)), x])
def conv(x, h):
    n = len(x) + len(h); m = 1 << int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[:n]
def bp(x, lo, hi, s=0.35):
    f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-3; g = 1 / (1 + (lo / f) ** (2 / s)) / (1 + (f / hi) ** (2 / s)); return np.fft.irfft(np.fft.rfft(x) * g, len(x))
def tv(x, fn, W=1024):
    """Filtro que cambia con el tiempo: fn(t, f) -> ganancia"""
    H = W // 4; w = np.hanning(W); f = np.fft.rfftfreq(W, 1 / SR); y = np.zeros(len(x) + 2 * W); p = np.concatenate([np.zeros(W), x, np.zeros(W)])
    for i in range(0, len(p) - W, H): y[i:i + W] += np.fft.irfft(np.fft.rfft(p[i:i + W] * w) * fn((i - W / 2) / SR, f), W) * w
    return y[W:W + len(x)] / 1.5
def fm(f, F, B, A): return sum(a / (1 + ((f - q) / b) ** 2) for q, b, a in zip(F, B, A))
def curve(P, t): a = np.array(P, float); return np.interp(t, a[:, 0], a[:, 1])
def verb(x, d, lo=90, hi=5000, wet=0.5, r=None, pre=0.012):
    r = r or np.random.default_rng(1); t = T(d); h = bp(nz(len(t), r) * np.exp(-t * 6.2 / d), lo, hi); h /= np.sqrt((h ** 2).sum()); return mix(x * (1 - wet * 0.35), at(conv(x, h) * wet, pre))
def fade(x, a=0.004, b=0.05):
    x = x.copy(); n, m = int(a * SR), int(b * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m) ** 2; return x
def nrm(x, p=0.93, sat=0.0):
    x = x / (np.abs(x).max() + 1e-9)
    if sat: x = np.tanh(x * sat) / np.tanh(sat)
    return x * p
def plate(f0, n, d, r, hi=9000, tilt=0.7):
    """Modos de una placa de metal: muchos, desafinados y con caída propia"""
    t = T(d); f = f0 * np.sort(r.uniform(1, hi / f0, n) ** r.uniform(0.7, 1.0, n)); y = np.zeros(len(t))
    for q in f:
        if q < SR / 2.2: y += np.sin(2 * PI * q * t + r.uniform(0, 6)) * (f0 / q) ** tilt * np.exp(-t * (2.2 + q / 900) * 3 / d) * r.uniform(0.3, 1)
    return y * np.minimum(1, (d - t) / (d * 0.3))
def slip(f, r, jit=0.25):
    """Fricción: el metal se pega y se suelta; f = saltos por segundo en cada instante"""
    ph = np.cumsum(f / SR * (1 + jit * bp(nz(len(f), r), 5, 60) * 4)); k = np.floor(ph); return np.where(np.diff(k, prepend=0) > 0, r.uniform(0.4, 1, len(f)), 0.0)
def throat(d, f0, form, r, rough=0.4, breath=0.2, rr=70, jit=0.02):
    """Garganta: pulsos glóticos irregulares y soplo a través de formantes móviles"""
    t = T(d); j = bp(nz(len(t), r), 3, 45); j /= j.std() + 1e-9; q = curve(f0, t) * (1 + jit * j); ph = np.cumsum(q / SR) % 1; g = np.where(ph < 0.6, np.sin(PI * ph / 0.6) ** 2, 0); g = np.diff(g, prepend=0) * SR / 6000
    am = 1 - rough * (0.5 + 0.5 * np.sin(2 * PI * np.cumsum(rr * (1 + 0.25 * j) / SR))) - rough * 0.35 * (np.sin(PI * np.cumsum(q / SR)) > 0); n = nz(len(t), r); n = np.diff(n, prepend=0)
    s = (g / (np.abs(g).std() + 1e-9) * (1 - breath) + n * breath * 1.6) * am; F = [np.array(x, float) for x in form]
    def fn(tt, f):
        P = [np.interp(tt, x[:, 0], x[:, 1]) for x in F]; return fm(f, P, [70 + p * 0.07 for p in P], [1, 0.85, 0.7, 0.5, 0.35][:len(P)]) + 0.02
    return tv(s, fn)
R = lambda s: np.random.default_rng(s)
def env(P, n): return curve(P, np.arange(n) / SR)
def sub(d, f1, f2, k=5): t = T(d); return np.sin(2 * PI * np.cumsum(f2 + (f1 - f2) * np.exp(-t * 9)) / SR) * np.exp(-t * k) * np.minimum(1, (d - t) / (d * 0.3))

def shriek(s):
    r = R(s); d = [1.5, 1.8, 1.25][s % 3]; k = [1, 0.8, 1.2][s % 3]; f0 = [[0, 380 * k], [0.09, 1050 * k], [d * 0.45, 1240 * k], [d * 0.7, 900 * k], [d, 420 * k]]; fo = [[[0, 700], [0.1, 1250], [d, 800]], [[0, 1500], [0.12, 2300], [d, 1500]], [[0, 3100], [d, 2900]], [[0, 4300], [d, 4000]]]
    a = throat(d, f0, fo, r, 0.75, 0.32, 62 + s * 9, 0.045); b = throat(d, [[p, q * 0.497] for p, q in f0], fo, r, 0.9, 0.5, 41, 0.07); t = T(d); m = conv(slip(curve([[0, 500], [0.2, 1300], [d, 600]], t), r, 0.4), plate(900, 50, 0.4, r))[:len(t)]
    x = nrm(a) + 0.6 * nrm(b) + 0.3 * nrm(m); x *= env([[0, 0], [0.03, 1], [d * 0.75, 0.9], [d, 0]], len(x)); return nrm(verb(nrm(x, 1, 3.2), 1.0, 200, 6000, 0.35, r), sat=1.6)
def growl(s):
    r = R(40 + s); d = 2.0 + s * 0.3; f0 = [[0, 48 + s * 7], [0.5, 66 + s * 5], [d, 38]]; fo = [[[0, 260], [0.6, 520], [d, 240]], [[0, 800], [0.7, 1150], [d, 700]], [[0, 2300], [d, 1900]]]; x = nrm(throat(d, f0, fo, r, 0.85, 0.25, 23 + s * 5, 0.12), 1, 3); t = T(d)
    click = conv((r.random(len(t)) < 26 / SR) * r.uniform(0.3, 1, len(t)), bp(nz(900, r) * np.exp(-np.arange(900) / 140), 500, 3500))[:len(t)]; return nrm(fade(verb((x + 0.4 * nrm(click) + 0.6 * nrm(bp(nz(len(t), r), 20, 90))) * env([[0, 0], [0.25, 1], [d - 0.6, 0.8], [d, 0]], len(t)), 0.9, 50, 3000, 0.3, r)), sat=1.5)
def sting(s):
    r = R(70 + s); d = 2.6; t = T(d); y = np.zeros(len(t)); base = [1244, 1480, 932][s]; gl = [[[0, 1], [d, 0.985]], [[0, 0.84], [0.5, 1], [d, 1.03]], [[0, 1.12], [0.25, 1], [d, 0.9]]][s]
    for i in range(22):
        f = base * 2 ** ((i % 11 - 5 + r.uniform(-0.35, 0.35)) / 12) * [1, 0.5, 0.25][i % 3]; q = f * curve(gl, t) * (1 + 0.007 * np.sin(2 * PI * (5 + r.uniform(0, 3)) * t + i) + 0.002 * bp(nz(len(t), r), 8, 90) * 5); ph = np.cumsum(q / SR) + r.random(); y += (2 * (ph % 1) - 1) * (1 - 0.45 * (np.sin(2 * PI * r.uniform(9, 14) * t + i) > 0.2))
    y = tv(y + 2.2 * nz(len(t), r), lambda tt, f: (fm(f, [460, 1150, 2800, 4300], [180, 380, 900, 1300], [0.6, 1, 1, 0.45])) * (f > 180)); y *= env([[0, 0], [0.006, 1], [0.35, 0.62], [d - 0.9, 0.3], [d, 0]], len(t))
    hit = conv(nz(int(0.012 * SR), r), plate(48, 46, 1.6, r, 1800, 0.9)); return nrm(verb(mix(nrm(y), 0.8 * nrm(hit), 1.0 * sub(1.8, 95, 31, 2.4)), 1.8, 90, 6500, 0.45, r), sat=2.1)
def boom(s):
    r = R(90 + s); t = T(2.6); n = nz(len(t), r); x = 1.3 * np.tanh(2.4 * sub(2.4, 130, 26 + 4 * s, 1.9)); x = mix(x, 1.1 * bp(n * np.exp(-t * 26), 60, 6000), 0.7 * bp(n * np.exp(-t * 2.6), 25, 190), 0.35 * nrm(conv(nz(300, r), plate(37, 40, 2.2, r, 1500)))); return nrm(fade(verb(x, 1.6, 40, 2500, 0.4, r), 0.001, 0.4), sat=1.9)
def bang(s):
    r = R(110 + s); h = plate([72, 96, 58][s], 70, 1.9, r, 5200, 0.55); e = nz(int(0.006 * SR), r) * np.linspace(1, 0, int(0.006 * SR)); x = nrm(conv(e, h)); t = T(0.5); x = mix(x, 0.9 * sub(0.7, 150, 48, 7), 0.6 * bp(nz(len(t), r) * np.exp(-t * 55), 200, 5000)); q = conv(slip(np.full(int(0.35 * SR), 48.0), r, 0.8) * env([[0, 0.5], [0.35, 0]], int(0.35 * SR)), h)[:int(1.6 * SR)]; return nrm(fade(verb(mix(x, at(0.22 * nrm(q), 0.05)), 1.7, 60, 3500, 0.45, r), 0.001, 0.3), sat=1.8)
def skitter(s):
    r = R(130 + s); d = 1.15; o = np.zeros(int(d * SR) + 4000); t = 0.01
    while t < d - 0.05:
        n = 700; k = bp(nz(n, r) * np.exp(-np.arange(n) / r.uniform(25, 60)), 1200, 9000) + 0.35 * plate(r.uniform(1400, 3200), 7, n / SR, r, 9000, 0.2); i = int(t * SR); o[i:i + n] += nrm(k) * r.uniform(0.25, 1) * np.sin(PI * min(1, t / d + 0.12)); t += r.choice([0.018, 0.03, 0.045, 0.085], p=[0.35, 0.35, 0.2, 0.1])
    return nrm(fade(verb(o, 0.5, 300, 7000, 0.3, r)), sat=1.4)
def scrape(s):
    r = R(150 + s); d = 1.3; t = T(d); f = curve([[0, 60], [0.3, 210 + s * 60], [0.8, 150], [d, 40]], t); x = conv(slip(f, r, 0.5), plate(310 + s * 140, 42, 0.7, r, 7500, 0.25))[:len(t)]; sq = tv(nz(len(t), r), lambda tt, q: fm(q, [2150 + 300 * np.sin(tt * 9 + s), 3380 + 240 * np.sin(tt * 7)], [28, 40], [1, 0.7])); return nrm(fade(verb((nrm(x) + 0.55 * nrm(sq) + 0.3 * nrm(bp(nz(len(t), r), 90, 420))) * env([[0, 0], [0.2, 1], [0.9, 0.8], [d, 0]], len(t)), 1.1, 150, 6000, 0.4, r)), sat=1.4)
def moan(s):
    r = R(170 + s); d = 3.4; k = [1, 0.78][s]; f0 = [[0, 190 * k], [0.8, 262 * k], [1.8, 247 * k], [d, 139 * k]]; fo = [[[0, 330], [1, 760], [d, 340]], [[0, 850], [1, 1180], [d, 760]], [[0, 2600], [d, 2500]], [[0, 3500], [d, 3400]]]; x = nrm(throat(d, f0, fo, r, 0.18, 0.3, 27, 0.018)) + 0.6 * nrm(throat(d, [[p, q * 0.943] for p, q in f0], fo, r, 0.3, 0.45, 19, 0.03)); return nrm(fade(verb(x * env([[0, 0], [0.9, 1], [2.3, 0.8], [d, 0]], len(x)), 2.6, 150, 3600, 0.7, r), 0.02, 0.5), sat=1.2)
def sob(s):
    r = R(180 + s); o = np.zeros(int(4.2 * SR)); t = 0.05
    for i in range(6):
        d = r.uniform(0.16, 0.34); f = r.uniform(300, 400) * (1 - i * 0.03); x = throat(d, [[0, f], [d * 0.3, f * 1.16], [d, f * 0.8]], [[[0, 640], [d, 520]], [[0, 1280], [d, 1150]], [[0, 2800], [d, 2700]]], r, 0.35, 0.4, 24, 0.03) * env([[0, 0], [0.04, 1], [d, 0]], int(d * SR)); n = int(0.14 * SR); g = bp(nz(n, r) * np.hanning(n), 900, 4200); a = int(t * SR); o[a:a + len(x)] += nrm(x) * r.uniform(0.5, 1); a += len(x) + 900; o[a:a + n] += 0.35 * nrm(g); t += d + r.uniform(0.12, 0.26)
    return nrm(fade(verb(o, 1.4, 200, 4500, 0.45, r)), sat=1.3)
def laugh(s):
    r = R(190 + s); o = np.zeros(int(2.6 * SR)); t = 0.04; n = 9
    for i in range(n):
        d = 0.115; f = [470, 300][s] * (1.25 - i * 0.045) * r.uniform(0.96, 1.05); x = throat(d + 0.03, [[0, f * 0.9], [0.03, f * 1.12], [d, f * 0.86]], [[[0, 820], [d, 680]], [[0, 1500], [d, 1350]], [[0, 3000], [d, 2900]]], r, 0.25, 0.38, 33, 0.02); x *= env([[0, 0], [0.02, 1], [d + 0.03, 0]], len(x)); a = int(t * SR); o[a:a + len(x)] += nrm(x) * (1 - i * 0.07); t += 0.165 + i * 0.012
    return nrm(fade(verb(o, 2.4, 250, 4500, 0.75, r), 0.004, 0.4), sat=1.2)
def rattle(s):
    r = R(200 + s); d = 2.7; t = T(d); pu = slip(curve([[0, 34], [1.1, 21], [1.5, 30], [d, 13]], t), r, 0.6); c = conv(pu, bp(nz(1400, r) * np.exp(-np.arange(1400) / 260), 180, 2600))[:len(t)]; b = tv(nz(len(t), r), lambda tt, f: fm(f, [520 + 260 * np.sin(tt * 2), 1500, 2700], [160, 240, 400], [1, 0.8, 0.5])); return nrm(fade((nrm(c) + 0.75 * nrm(b)) * env([[0, 0], [0.5, 1], [1.2, 0.7], [1.35, 0.1], [1.6, 0.9], [d, 0]], len(t)), 0.02, 0.2), sat=1.7)
def crack(s):
    r = R(210 + s); o = np.zeros(int(0.9 * SR)); t = 0.0
    for i in range([7, 11][s]): n = int(r.uniform(0.006, 0.03) * SR); i0 = int(t * SR); o[i0:i0 + n] += nrm(bp(nz(n, r) * np.exp(-np.arange(n) / (n / 5)), r.uniform(250, 900), 6500)) * r.uniform(0.35, 1); t += r.uniform(0.012, 0.1)
    return nrm(verb(mix(o, 0.7 * sub(0.3, 170, 70, 14)), 0.5, 120, 5000, 0.25, r), sat=2)
def munch(s):
    r = R(220 + s); o = np.zeros(int(1.7 * SR)); t = 0.0
    for i in range(7):
        n = int(r.uniform(0.09, 0.2) * SR); x = tv(nz(n, r) * (0.3 + (slip(np.full(n, 130.0), r, 0.9) > 0) * 9), lambda tt, f, a=r.uniform(300, 700): fm(f, [a + 1700 * tt, a * 2.4, 3100], [120, 260, 700], [1, 0.8, 0.35])); i0 = int(t * SR); o[i0:i0 + n] += nrm(x * np.hanning(n)) * r.uniform(0.6, 1); t += r.uniform(0.13, 0.26)
    return nrm(mix(o, 0.7 * crack(s)[:int(0.7 * SR)], 0.6 * sub(0.4, 120, 50, 9)), sat=2)
def step(s):
    r = R(230 + s); h = plate(210 + 35 * s, 34, 0.42, r, 5200, 0.45); e = np.zeros(int(0.09 * SR)); e[0:90] = nz(90, r); k = int(r.uniform(0.045, 0.075) * SR); e[k:k + 130] = nz(130, r) * 0.55; return nrm(fade(mix(0.55 * nrm(conv(e, h)), 0.9 * sub(0.18, 130, 62, 22), 0.35 * nrm(bp(nz(int(0.12 * SR), r) * np.exp(-T(0.12) * 45), 300, 2600))), 0.001, 0.1), sat=1.3)
def paso(s):
    r = R(240 + s); n = int(0.24 * SR); g = tv(nz(n, r) * (0.25 + (r.random(n) < 0.02) * 6), lambda tt, f: (f > 300) / (1 + (f / 4200) ** 2)); return nrm(fade(mix(0.8 * nrm(g * env([[0, 0], [0.01, 1], [0.1, 0.4], [0.24, 0]], n)), 0.8 * sub(0.16, 105, 55, 24)), 0.001, 0.05), sat=1.3)
def creak(s):
    r = R(250 + s); d = 2.1 + 0.4 * s; t = T(d); f = curve([[0, 14], [0.5, 46 + 14 * s], [1.1, 30], [1.6, 74], [d, 16]], t); x = conv(slip(f, r, 0.35), plate(150 + 60 * s, 40, 0.5, r, 3600, 0.3))[:len(t)]; y = throat(d, [[0, 88], [1, 126 + 20 * s], [d, 71]], [[[0, 420], [d, 360]], [[0, 980], [1, 1300], [d, 900]], [[0, 2100], [d, 2300]]], r, 0.5, 0.1, 17, 0.05); return nrm(fade(verb((nrm(x) + 0.45 * nrm(y)) * env([[0, 0], [0.3, 1], [d - 0.5, 0.8], [d, 0]], len(t)), 2.2, 70, 3200, 0.6, r), 0.01, 0.4), sat=1.4)
def keys(s):
    r = R(260 + s); o = np.zeros(int(1.3 * SR)); t = 0.0
    for i in range(14): h = plate(r.uniform(1900, 3600), 9, 0.4, r, 14000, 0.1); i0 = int(t * SR); m = min(len(h), len(o) - i0); o[i0:i0 + m] += nrm(h)[:m] * r.uniform(0.2, 1); t += r.uniform(0.015, 0.1)
    return nrm(fade(verb(o, 1.2, 600, 9000, 0.35, r)), sat=1.2)
def clatter(s):
    r = R(270); o = np.zeros(int(1.9 * SR)); t = 0.0; g = 1.0
    while t < 1.4: h = plate(r.uniform(260, 1300), 22, 0.5, r, 8000, 0.3); i0 = int(t * SR); m = min(len(h), len(o) - i0); o[i0:i0 + m] += nrm(h)[:m] * g * r.uniform(0.4, 1); t += r.uniform(0.02, 0.17); g *= 0.93
    return nrm(fade(verb(o, 1.4, 150, 6000, 0.35, r)), sat=1.6)
def thud(s): r = R(280); return nrm(fade(verb(mix(1.2 * sub(0.9, 120, 36, 5), 0.6 * bp(nz(int(0.3 * SR), r) * np.exp(-T(0.3) * 30), 50, 900), 0.3 * nrm(conv(nz(120, r), plate(90, 30, 0.8, r, 2000)))), 1.0, 40, 1800, 0.4, r), 0.001, 0.2), sat=1.7)
def duct(s):
    r = R(290 + s); o = np.zeros(int(1.9 * SR)); h = plate(118, 52, 0.6, r, 2600, 0.5)
    for i in range(8): e = nz(int(0.01 * SR), r); x = nrm(conv(e, h)); i0 = int((0.05 + i * 0.19 + r.uniform(0, 0.07)) * SR); m = min(len(x), len(o) - i0); o[i0:i0 + m] += x[:m] * r.uniform(0.4, 1)
    return nrm(fade(verb(mix(o, 0.35 * scrape(0)[:len(o)]), 1.5, 70, 2200, 0.5, r)), sat=1.5)
def door(s): r = R(300); n = int(0.95 * SR); a = tv(nz(n, r), lambda tt, f: fm(f, [900 - 500 * tt, 2600], [350, 900], [1, 0.4])) * env([[0, 0], [0.05, 1], [0.7, 0.6], [0.95, 0]], n); m = conv(slip(np.full(n, 74.0), r, 0.2), plate(160, 26, 0.3, r, 2600))[:n] * env([[0, 0], [0.1, 1], [0.75, 1], [0.95, 0]], n); return nrm(fade(verb(mix(0.5 * nrm(a), 0.5 * nrm(m), at(bang(1)[:int(0.9 * SR)], 0.72)), 0.9, 70, 4000, 0.3, r)), sat=1.4)
def hb(s):
    def b(f, g): return g * mix(sub(0.24, f * 1.9, f, 15), 0.25 * bp(nz(int(0.09 * SR), R(5)) * np.exp(-T(0.09) * 50), 60, 420))
    return nrm(fade(mix(b(47, 1), at(b(41, 0.75), 0.2)), 0.002, 0.05), sat=1.8)
def gasp(s): r = R(310); d = 0.85; n = int(d * SR); x = tv(nz(n, r), lambda tt, f: fm(f, [600 + 700 * tt, 1700 + 500 * tt, 3300], [130, 210, 420], [0.7, 1, 0.6])) * env([[0, 0], [0.45, 1], [0.58, 0.05], [0.64, 0.5], [d, 0]], n); return nrm(mix(x, 0.35 * nrm(throat(d, [[0, 180], [d, 300]], [[[0, 600], [d, 900]], [[0, 1500], [d, 1800]]], r, 0.5, 0.5) * env([[0, 0], [0.4, 1], [0.55, 0]], n)) * np.abs(x).max()))
def riser(s):
    r = R(320); d = 2.9; t = T(d); y = np.zeros(len(t))
    for i in range(16): f = 110 * 2 ** (i % 8 * 0.41) * 2 ** (1.7 * (t / d) ** 2); y += 2 * ((np.cumsum(f * (1 + 0.01 * np.sin(t * (20 + i)))) / SR + r.random()) % 1) - 1
    y = tv(y + 5 * nz(len(t), r), lambda tt, f: np.exp(-((np.log2(f + 1) - (8.4 + 3.2 * tt / d)) / 1.1) ** 2)); return nrm(fade(y * (t / d) ** 2.4 * (1 - 0.4 * (np.sin(2 * PI * np.cumsum(6 + 14 * t / d) / SR) > 0)), 0.01, 0.015), sat=1.6)
def drone(s): r = R(330); d = 4.8; t = T(d); h = plate(41, 60, d, r, 2400, 0.8); b = conv(nz(int(0.5 * SR), r) * np.hanning(int(0.5 * SR)), h)[:len(t)]; c = sum(np.sin(2 * PI * f * t + 2.5 * np.sin(2 * PI * 0.21 * t * (i + 1))) for i, f in enumerate([43.7, 46.2, 65.4, 92.5])); return nrm(fade(verb((nrm(b) + 0.8 * nrm(np.tanh(c))) * env([[0, 0], [1.4, 1], [3, 0.8], [d, 0]], len(t)), 2.0, 40, 2000, 0.5, r), 0.05, 0.6), sat=1.5)
def powerdown(s): r = R(340); d = 3.0; t = T(d); f = 128 * np.exp(-t * 1.15) + 9; ph = np.cumsum(f) / SR; x = np.tanh(3 * np.sin(2 * PI * ph)) + 0.5 * np.sin(2 * PI * ph * 7.02) * np.exp(-t); return nrm(fade(verb(mix(x * np.exp(-t * 0.75) * 0.8, bang(0)[:int(1.2 * SR)] * 0.9, 0.4 * bp(nz(len(t), r) * np.exp(-t * 3), 200, 5000)), 1.6, 50, 3000, 0.4, r), 0.001, 0.4), sat=1.5)
def click(s):
    r = R(350 + s); o = np.zeros(int(0.75 * SR)); t = 0.0
    while t < 0.55: n = 900; x = bp(nz(n, r) * np.exp(-np.arange(n) / 90), 700, 5500); i0 = int(t * SR); o[i0:i0 + n] += nrm(x) * r.uniform(0.4, 1); t += r.uniform(0.028, 0.075)
    return nrm(verb(o, 0.4, 300, 5000, 0.25, r), sat=1.6)
def knock(s):
    r = R(360); h = plate(84, 60, 1.2, r, 2600, 0.6); o = np.zeros(int(2.8 * SR))
    for i, q in enumerate([0, 0.62, 1.24]): x = nrm(mix(nrm(conv(nz(160, r), h)), 1.0 * sub(0.4, 130, 62, 10))); i0 = int(q * SR); m = min(len(x), len(o) - i0); o[i0:i0 + m] += x[:m] * (0.7 + i * 0.15)
    return nrm(fade(verb(o, 1.9, 50, 2600, 0.5, r), 0.001, 0.4), sat=1.5)
def smg(s): r = R(370 + s); t = T(0.42); n = nz(len(t), r); return nrm(mix(1.0 * bp(n * np.exp(-t * 60), 150, 11000), 0.9 * sub(0.25, 260, 62, 18), 0.35 * bp(n * np.exp(-t * 11), 200, 2600), 0.25 * at(nrm(plate(2300, 8, 0.12, r)), 0.035)), sat=3)
def mini(s): r = R(380 + s); t = T(0.2); n = nz(len(t), r); return nrm(mix(1.0 * bp(n * np.exp(-t * 75), 180, 11000), 0.95 * sub(0.17, 210, 70, 26), 0.3 * bp(n * np.exp(-t * 20), 200, 2400)), sat=3.2)

# Ambientes en bucle: se generan circulares para que no se note la unión
def circ(d, fn, r): n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); X = fn(f) * (r.standard_normal(len(f)) + 1j * r.standard_normal(len(f))); return nrm(np.fft.irfft(X, n))
def lo(x): return np.concatenate([x, x[:int(0.4 * SR)]])
def wrap(x, n): y = np.zeros(n); [np.add.at(y, np.arange(i, min(i + n, len(x))) - i, x[i:i + n]) for i in range(0, len(x), n)]; return y
LD = 11.0
def cyc(k, p=0): return np.sin(2 * PI * k * np.arange(int(LD * SR)) / (LD * SR) + p)
def l_nave(s):
    r = R(400); n = int(LD * SR); x = circ(LD, lambda f: (f > 18) / (1 + (f / 70) ** 2.2), r) * (0.8 + 0.2 * cyc(3)); y = circ(LD, lambda f: fm(f, [57, 114, 171, 340], [0.6, 0.8, 1, 4], [1, 0.6, 0.4, 0.25]), r); z = wrap(mix(at(creak(0), 1.2) * 0.5, at(moan(1), 6.0) * 0.13, at(duct(0), 8.6) * 0.16, at(bang(2), 4.4) * 0.12), n); return nrm(lo(x + 0.4 * y + 0.55 * z), 0.9)
def l_viento(s):
    r = R(410); n = int(LD * SR); y = np.zeros(n)
    for i, (f0, a) in enumerate([(310, 1), (520, 0.7), (870, 0.45), (1400, 0.2)]): b = circ(LD, lambda f: fm(f, [f0], [22 + i * 12], [1]), r); y += a * b * (0.5 + 0.5 * cyc(2 + i, i * 2)) ** 2
    return nrm(lo(y + 0.7 * circ(LD, lambda f: (f > 25) / (1 + (f / 180) ** 2), r) * (0.7 + 0.3 * cyc(3, 1)) + 0.16 * wrap(at(moan(0), 5), n)), 0.9)
def l_coro(s):
    r = R(420); n = int(LD * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f in [98, 103.8, 138.6, 146.8, 196, 207.7]:
        for q in range(3): k = round(f * r.uniform(0.992, 1.008) * LD) / LD; ph = k * t + 0.05 * np.sin(2 * PI * round(4.6 * LD + q) / LD * t + q); y += (2 * ((ph + r.random()) % 1) - 1) * (0.6 + 0.4 * cyc(1 + q, f))
    m = wrap(tv(np.tile(y, 2), lambda tt, f: fm(f, [560, 890, 2500], [90, 120, 220], [1, 0.7, 0.2]))[n // 2:n // 2 + n], n); m = np.roll(m, n // 2); return nrm(lo(m + 0.5 * circ(LD, lambda f: (f > 25) / (1 + (f / 60) ** 3), r) * np.abs(m).max()), 0.9)
def l_tension(s):
    r = R(430); n = int(LD * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for i in range(20): f = 1108 * 2 ** ((i % 7 - 3 + r.uniform(-0.3, 0.3)) / 12) * [1, 0.5, 2][i % 3]; k = round(f * LD) / LD; w = round(r.uniform(9, 14) * LD) / LD; y += (2 * ((k * t + 0.02 * np.sin(2 * PI * w * t) + r.random()) % 1) - 1) * (0.55 + 0.45 * np.sin(2 * PI * w * t + i))
    m = y + 2.5 * r.standard_normal(n); F = np.fft.rfftfreq(n, 1 / SR); m = np.fft.irfft(np.fft.rfft(m) * fm(F, [1150, 2700, 4200], [420, 900, 1200], [1, 0.8, 0.3]) * (F > 200), n); return nrm(lo(m), 0.9)

# Susurros: se toma la voz de Piper y se cambia la garganta por aire
W = {'wh1': ('lessac', 1.35, 'Behind you.'), 'wh2': ('norman', 1.4, "Don't turn around."), 'wh3': ('lessac', 1.45, 'I can see you.'), 'wh4': ('john', 1.5, 'Captain. Captain.'), 'wh5': ('lessac', 1.4, 'Let me in.'), 'wh6': ('hfc_male', 1.4, 'You are already dead.'), 'wh7': ('lessac', 1.5, 'Come closer.'), 'wh8': ('bryce', 1.35, "That thing is wearing my face."), 'wh9': ('norman', 1.3, 'It is standing right next to you.')}
def rd(p):
    w = wave.open(p); q = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; return np.interp(np.arange(int(len(x) * SR / q)) * q / SR, np.arange(len(x)), x)
def whisper(x, r, st=1.0):
    N = 1024; H = 256; w = np.hanning(N); y = np.zeros(len(x) + N); f = np.fft.rfftfreq(N, 1 / SR); x = np.diff(x, prepend=0)
    for i in range(0, len(x) - N, H):
        s = x[i:i + N] * w; a = np.fft.irfft(np.abs(np.fft.rfft(s, 2 * N)) ** 2)[:29]; e = a[0]
        if e < 1e-7: continue
        M = a[np.abs(np.arange(28)[:, None] - np.arange(28))] + np.eye(28) * e * 1e-4; c = np.linalg.solve(M, a[1:29]); g = np.sqrt(max(e - c @ a[1:29], 1e-12)); A = 1 - np.exp(-2j * PI * np.outer(f / SR / st, np.arange(1, 29))) @ c; y[i:i + N] += np.fft.irfft(np.fft.rfft(r.standard_normal(N) * w) * np.minimum(g / np.abs(A), 60 * g) * (f > 260), N) * w
    return y
def wh(k):
    x = rd(f'/tmp/_{k}.wav'); r = R(int(k[2]) + 500); y = whisper(x, r) + 0.0; y = nrm(y, 1, 1.8); z = whisper(x, r, 0.84); return nrm(fade(verb(mix(y, at(0.5 * nrm(z, 1, 1.5), 0.045)), 0.7, 500, 6000, 0.25, r), 0.01, 0.1), sat=1.4)
def l_gente(s):
    r = R(440); n = int(LD * SR); y = np.zeros(n)
    for i in range(34): x = wh(f'wh{i % 9 + 1}'); y += np.roll(wrap(x, n), int(r.uniform(0, n))) * r.uniform(0.3, 1)
    return nrm(lo(y), 0.9)

J = {**{f'{f.__name__}{i}': (f, i) for f, n in [(shriek, 3), (growl, 3), (sting, 3), (boom, 2), (bang, 3), (skitter, 3), (scrape, 2), (moan, 2), (sob, 2), (laugh, 2), (rattle, 2), (crack, 2), (munch, 2), (step, 4), (paso, 4), (creak, 2), (keys, 2), (clatter, 1), (thud, 1), (duct, 2), (door, 1), (hb, 1), (gasp, 1), (riser, 1), (drone, 1), (powerdown, 1), (click, 2), (knock, 1), (smg, 2), (mini, 2)] for i in range(n)}, **{k: (wh, k) for k in W}, 'l_nave': (l_nave, 0), 'l_viento': (l_viento, 0), 'l_coro': (l_coro, 0), 'l_tension': (l_tension, 0), 'l_gente': (l_gente, 0)}
def go(k):
    f, a = J[k]
    try: x = f(a)
    except Exception as e: raise RuntimeError(k + ': ' + repr(e))
    x = x[:np.flatnonzero(np.abs(x) > 0.004)[-1] + 1]; x = np.clip(x, -1, 1); o = f'/tmp/_s_{k}'
    with wave.open(o + '.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32000).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', o + '.wav', '-ac', '1', '-b:a', '40k' if k[:2] == 'l_' or k[:2] == 'wh' else '56k', o + '.mp3'], check=True); return k, base64.b64encode(open(o + '.mp3', 'rb').read()).decode(), len(x) / SR, float(np.sqrt((x ** 2).mean()))
if __name__ == '__main__':
    from piper_tts import PiperVoice, SynthesisConfig
    for k, (v, ls, s) in W.items():
        if os.path.exists(f'/tmp/_{k}.wav'): continue
        with wave.open(f'/tmp/_{k}.wav', 'wb') as w: PiperVoice.load(f'{sys.argv[1]}/en_US-{v}-medium.onnx').synthesize_wav(s, w, syn_config=SynthesisConfig(length_scale=ls))
    with ProcessPoolExecutor(4) as p: L = list(p.map(go, [k for k in J if not os.environ.get("K") or k[:-1] in os.environ["K"].split(",")]))
    open(sys.argv[2], 'w').write('// Banco de sonidos en MP3 base64. Generado con tools/sonidos.py\nexport default {\n' + ''.join(f"  {k}: '{b}',\n" for k, b, _, _ in L) + '};\n'); print(' '.join(f'{k}:{d:.1f}s/{r:.2f}' for k, _, d, r in L), sum(len(b) for _, b, _, _ in L) // 1024, 'KB')
