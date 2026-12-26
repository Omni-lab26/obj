"""Self-made sound for the 3-minute film: a quiet pad under the voice and a few small effects.

    python3 scripts/short_sound.py <total_seconds> <sections.json>

sections.json: [[start_sec, "mood"], ...]  mood in {"warm", "low", "bright"}. Writes public/short/*.wav.
Everything is synthesised here (no samples), so there is nothing to license.
"""
import json, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def lp(x, cut):
    # one-pole low-pass, run twice
    a = np.exp(-2 * np.pi * cut / SR)
    for _ in range(2):
        y = np.empty_like(x); acc = 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc; y[i] = acc
        x = y
    return x

def lp_fast(x, cut):
    from scipy.signal import butter, lfilter
    b, a = butter(2, cut / (SR / 2))
    return lfilter(b, a, x)

def bp(x, lo, hi):
    from scipy.signal import butter, lfilter
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)

def midi(n): return 440 * 2 ** ((n - 69) / 12)

def pad(total, sections):
    n = int(total * SR); t = np.arange(n) / SR
    out = np.zeros((n, 2))
    # chord per mood (midi notes), voiced low and open
    CH = {
        "warm": [[38, 50, 57, 60, 64], [34, 46, 53, 57, 62], [41, 48, 55, 57, 64], [36, 48, 55, 59, 62]],
        "low": [[38, 45, 50], [38, 45, 50]],
        "bright": [[41, 53, 57, 60, 67], [36, 48, 55, 62, 64], [38, 50, 57, 62, 65], [34, 46, 53, 60, 62]],
    }
    bounds = [s for s, _ in sections] + [total]
    for k, (s0, mood) in enumerate(sections):
        s1 = bounds[k + 1]
        chords = CH[mood]; dur = 7.5 if mood != "low" else 12
        c0 = s0
        j = 0
        while c0 < s1:
            c1 = min(s1, c0 + dur)
            a, b = int(c0 * SR), int(min(total, c1 + 1.5) * SR)  # 1.5 s tail overlaps next
            tt = np.arange(b - a) / SR; L = (c1 - c0)
            env = np.minimum(1, tt / 1.8) * np.clip((L + 1.5 - tt) / 1.5, 0, 1)
            for v, note in enumerate(chords[j % len(chords)]):
                f0 = midi(note)
                det = 1 + 0.0025 * (v - 2)
                ph = rng.uniform(0, 6.28)
                w = (np.sin(2 * np.pi * f0 * det * tt + ph) + 0.35 * np.sin(2 * np.pi * 2 * f0 * tt + ph * 1.3)
                     + 0.12 * np.sin(2 * np.pi * 3 * f0 * tt))
                trem = 1 + 0.06 * np.sin(2 * np.pi * (0.11 + 0.03 * v) * tt + v)
                gain = 0.16 if note < 45 else 0.1
                pan = 0.5 + 0.25 * np.sin(v * 1.7)
                out[a:b, 0] += w * env * trem * gain * (1 - pan) * 2
                out[a:b, 1] += w * env * trem * gain * pan * 2
            c0 = c1; j += 1
    for c in range(2):
        out[:, c] = lp_fast(out[:, c], 1400)
    # soft air on top
    air = lp_fast(rng.standard_normal(n), 900) * 0.02
    out += air[:, None]
    # fade in/out
    out *= np.clip(t / 2.0, 0, 1)[:, None] * np.clip((total - t) / 3.0, 0, 1)[:, None]
    return out / (np.abs(out).max() + 1e-9) * 0.7

def env_ar(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)

def paper():
    n = int(0.55 * SR); x = bp(rng.standard_normal(n), 900, 7000)
    x *= env_ar(n, 0.06, 0.16) * (1 + 0.5 * np.sin(np.arange(n) / SR * 2 * np.pi * 23))
    return x / np.abs(x).max() * 0.6

def pencil():
    n = int(0.5 * SR); x = bp(rng.standard_normal(n), 2500, 9000)
    grain = (rng.random(n) < 0.012).astype(float)
    grain = np.convolve(grain, np.hanning(120), "same")
    x = x * (0.3 + grain) * env_ar(n, 0.03, 0.3)
    return x / np.abs(x).max() * 0.45

def tick():
    n = int(0.12 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.018) + 0.5 * np.sin(2 * np.pi * 660 * t) * np.exp(-t / 0.03)
    return x / np.abs(x).max() * 0.5

def thud():
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 110 * np.exp(-t * 3)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    x += lp_fast(rng.standard_normal(n), 300) * np.exp(-t / 0.05) * 0.4
    return x / np.abs(x).max() * 0.7

def whoosh(d=0.7):
    n = int(d * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n)
    # sweep a band from low to high by blending fixed bands
    bands = [(200, 600), (500, 1500), (1200, 3500), (3000, 8000)]
    pos = t / d
    for k, (lo, hi) in enumerate(bands):
        w = np.exp(-((pos - (0.2 + 0.2 * k)) ** 2) / 0.02)
        out += bp(x, lo, hi) * w
    out *= np.sin(np.pi * pos) ** 2   # loudest in the middle
    return out / np.abs(out).max() * 0.5

def shimmer():
    # the grid forming: many tiny ticks
    n = int(1.2 * SR); out = np.zeros(n)
    for k in range(60):
        st = int(rng.uniform(0, 0.9) * SR); tk = tick() * rng.uniform(0.15, 0.4)
        f = rng.uniform(0.8, 1.4)
        idx = (np.arange(int(len(tk) / f)) * f).astype(int)
        tk = tk[idx]
        out[st:st + len(tk)] += tk[: n - st]
    return out / np.abs(out).max() * 0.4

if __name__ == "__main__":
    total = float(sys.argv[1]); sections = json.load(open(sys.argv[2]))
    write("public/short/pad.wav", pad(total, sections))
    write("public/short/paper.wav", paper())
    write("public/short/pencil.wav", pencil())
    write("public/short/tick.wav", tick())
    write("public/short/thud.wav", thud())
    write("public/short/whoosh.wav", whoosh())
    write("public/short/shimmer.wav", shimmer())
    print("ok")
