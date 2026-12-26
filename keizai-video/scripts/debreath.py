"""Silence the audible breaths (inhales) in narration clips, without changing their length.

The owner asked for it on 2026-12-04 (「息継ぎの音が気になるから消して」). Gemini TTS breathes in before a
line, after its last word and at some commas (「、」); trim_clips.py keeps those breaths, because a breath
is louder than its -55 dB threshold. Run this after trim_clips.py:

    python scripts/debreath.py public/talk/voice-buffett              # every clip, rewritten in place
    python scripts/debreath.py public/talk/voice-buffett c04 d02      # some clips only
    python scripts/debreath.py public/talk/voice-buffett --dry        # only report what it would do
    python scripts/debreath.py public/talk/voice-buffett --report breaths.tsv   # also write the table
    python scripts/debreath.py public/talk/voice-buffett --src DIR    # read DIR/<id>.wav instead of the m4a

--src takes lossless wavs of the same clips (same start, same length or a little shorter); the result is
then encoded once instead of decoding and re-encoding the m4a (every clip is encoded again, breath or not).
Without --src, clips without a breath are not rewritten, so running it twice changes nothing. Every clip
keeps its exact length, so the manifest stays valid (the script checks this after encoding and keeps the
old clip if a length would change).

How a breath is told apart from speech (5 ms frames of 25 ms; every threshold is a constant below):
1. Speech is every frame that is voiced (periodic, energy mostly under 1 kHz), sibilant (energy mostly over
   4 kHz: s, sh, ts, the whispered す of です/ます) or within 14 dB of the clip's speech level, together with
   the rise into it and the fall out of it, followed until the level is silent or rises again by 2 dB.
   Soft onsets (h, s, sh, f), whispered endings and devoiced syllables belong to the word they touch.
   One exception: this voice often starts an inhale with a short, weakly voiced catch (a soft "ha") that
   then fades for a while; a voiced run of at most 60 ms, 14 dB under the speech, followed by at least
   0.1 s of fading sound is not a word by itself (a syllable like the は of はっきり stops short instead).
2. A candidate is the remaining sound above -55 dB: noise in a pause, or noise that rises again after the
   fall of a word.
3. It is a breath only if all of these hold: 0.12-0.9 s long (0.15 s with a voiced catch); followed by
   at least 60 ms of silence, by a voiced sound after at least 10 ms of silence (the voice bar of b/d/g,
   m, n or a vowel: never an h/s/f onset), or by the end of the clip; quieter than speech (peak 12 dB under
   the speech level and under -24 dBFS) but audible (peak above -50 dBFS); hardly voiced after its first
   80 ms; a breath's spectrum, not a sibilant's or a voice bar's (median share over 4 kHz under 60 %,
   under 1 kHz under 50 %). It is left alone when it may be a whispered syllable: a jump of 12 dB in
   10 ms after a pause shorter than 0.15 s, or of 10 dB right after a word (a consonant release, like the
   た of a whispered ました); shorter than 0.2 s and louder than -30 dBFS right after a word; shorter than
   0.15 s and followed within 0.15 s by an unvoiced sound (like ひ in ひとつ before its t).
4. A breath is faded down by 60 dB with 15 ms raised-cosine fades. The fade starts at the bottom of the
   fall of the preceding word (the quietest 5 ms between the word and the breath) or in the silence
   before the breath, and ends in the silence after it, so no sample of a word is changed. Anything in
   doubt is left alone and listed with the reason (--report).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
HOP = 0.005          # seconds per frame step
WIN = 0.025          # analysis window for level and spectrum
PWIN = 0.040         # window for periodicity (two periods of an 80 Hz voice)
SILENCE_DB = -55.0   # same as trim_clips.py: quieter than this is a pause
LOUD_UNDER_REF = 14  # within this many dB of the speech level counts as speech
MIN_LEN, MAX_LEN = 0.12, 0.9
CATCH_MIN_LEN = 0.15  # a breath that holds a voiced catch must be at least this long
GAP_AFTER = 0.060    # silence needed after a breath before the next word
PEAK_MIN = -50.0     # quieter breaths are left alone (inaudible in the mix)
PEAK_MAX = -24.0     # louder than this is not treated as a breath
PEAK_UNDER_REF = 12  # a breath peaks at least this far under the speech level
ATTEN_DB = -60.0     # how far a breath is turned down
FADE = 0.015
NEW_SOUND_DB = 2.0   # a rise of this much after a fall starts a new sound


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                          "default=nw=1:nk=1", str(path)], capture_output=True, text=True, check=True).stdout
    return round(float(out), 3)


def load(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def encode(x, dest):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-c:a", "aac", "-b:a", "160k", str(dest)], input=x.astype(np.float32).tobytes(), check=True)


def _frames(x, win, hop):
    n = max(1, int(np.ceil(len(x) / hop)))
    pad = np.concatenate([np.zeros(win // 2), x, np.zeros(win + hop * n)])
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    return pad[idx]


def features(x):
    """Per 5 ms frame: level (dBFS), share of energy 80-1000 Hz and over 4 kHz, centroid, periodicity."""
    hop, win = int(SR * HOP), int(SR * WIN)
    f = _frames(x, win, hop)
    db = 10 * np.log10(np.mean(f ** 2, axis=1) + 1e-12)
    spec = np.abs(np.fft.rfft(f * np.hanning(win), n=2048, axis=1)) ** 2
    freq = np.fft.rfftfreq(2048, 1 / SR)
    band = (freq >= 80) & (freq <= 16000)
    tot = spec[:, band].sum(axis=1) + 1e-20
    low = spec[:, (freq >= 80) & (freq < 1000)].sum(axis=1) / tot
    high = spec[:, (freq >= 4000) & (freq <= 16000)].sum(axis=1) / tot
    cent = (spec[:, band] * freq[band]).sum(axis=1) / tot
    # Periodicity: highest normalised autocorrelation for a pitch of 70-400 Hz (window effect divided out).
    pw = int(SR * PWIN)
    g = _frames(x, pw, hop)
    g = (g - g.mean(axis=1, keepdims=True)) * np.hanning(pw)
    nfft = 4096
    ac = np.fft.irfft(np.abs(np.fft.rfft(g, n=nfft, axis=1)) ** 2, axis=1)[:, :pw]
    wac = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(pw), n=nfft)) ** 2)[:pw]
    lo, hi = SR // 400, SR // 70
    r = ac[:, lo:hi] / (ac[:, :1] + 1e-20) / (wac[lo:hi] / wac[0])
    per = np.clip(r.max(axis=1), 0, 1)
    return db, low, high, cent, per


def _runs(mask):
    """[(start, end)) of the True runs."""
    m = np.concatenate([[False], mask, [False]]).astype(np.int8)
    e = np.flatnonzero(np.diff(m))
    return list(zip(e[::2], e[1::2]))


def find(x):
    """Breaths to silence and candidates left alone. Times in seconds; levels in dBFS (10 ms RMS peak)."""
    db, low, high, cent, per = features(x)
    n = len(db)
    sm = np.convolve(np.pad(db, 1, mode="edge"), np.ones(3) / 3, mode="valid")  # 15 ms, for rises and falls
    silent = sm < SILENCE_DB
    ref = float(np.percentile(db, 95))                  # the clip's speech level
    voiced = (per >= 0.5) & (low >= 0.35) & (db >= -45)
    sibilant = (high >= 0.6) & (db >= -45)
    core = voiced | sibilant | (db >= ref - LOUD_UNDER_REF)

    def fall(i, step):
        """Follow the level away from a speech run until it is silent or rises again by NEW_SOUND_DB
        (a new sound); returns the last frame that still belongs to the run (the bottom of the fall)."""
        low_i = i
        while 0 <= i + step < n and not silent[i + step] and sm[i + step] <= sm[low_i] + NEW_SOUND_DB:
            i += step
            if sm[i] < sm[low_i]:
                low_i = i
        return low_i if 0 <= i + step < n and not silent[i + step] else i

    # Each run of speech frames, with the rise into it and the fall out of it; a short voiced catch that
    # then fades for 0.1 s is not a word by itself (see 1. above), unless the rise or fall of a word covers it.
    speech = np.zeros(n, bool)
    catch = np.zeros(n, bool)
    for a, b in _runs(core):
        lo, hi = fall(a, -1), fall(b - 1, 1)
        if ((b - a) * HOP <= 0.06 and voiced[a:b].all() and not sibilant[a:b].any()
                and db[a:b].max() <= ref - LOUD_UNDER_REF and (hi + 1 - b) * HOP >= 0.1):
            catch[a:b] = True
        else:
            speech[lo:hi + 1] = True
    t = lambda i: round(i * HOP, 3)  # noqa: E731
    breaths, left = [], []
    for a, b in _runs(~silent & ~speech):
        if (b - a) * HOP < 0.05:
            continue
        peak = float(sm[a:b].max())
        if peak < PEAK_MIN - 3:
            continue
        # What is around it: the pause after it and the sound that follows, the pause before it.
        after_speech = a > 0 and speech[a - 1]
        j = b
        while j < n and silent[j]:
            j += 1
        gap = (j - b) * HOP
        to_end = j >= n
        nxt = slice(j, min(n, j + 6))
        next_voiced = not to_end and float(np.median(low[nxt])) >= 0.8   # voice bar, nasal, vowel: not h/s/f
        k = a
        while k > 0 and silent[k - 1]:
            k -= 1
        pause_before = (a - k) * HOP
        where = "head" if k == 0 and not after_speech else ("tail" if to_end else "inside")
        length = (b - a) * HOP
        vshare = float(voiced[a + 16:b].mean()) if b > a + 16 else 0.0  # a catch in the first 80 ms is allowed
        med_high, med_low = float(np.median(high[a:b])), float(np.median(low[a:b]))
        # How sharply it starts: from the silence before it, or from the bottom of the fall of the word.
        jump = float(np.max(db[a + 2:min(b, a + 4)] - db[a:min(b, a + 4) - 2], initial=0.0))
        rise = float(db[min(b - 1, a + 1)] - db[a - 1]) if after_speech else 0.0
        why = []
        if not to_end and gap < GAP_AFTER and not (next_voiced and gap >= 0.01):
            why.append(f"runs into the next word ({gap * 1000:.0f} ms gap)")
        if length < MIN_LEN:
            why.append(f"short ({length:.2f} s)")
        elif not to_end and not next_voiced and gap < 0.15 and length < 0.15:
            why.append(f"short ({length:.2f} s) and soon followed by an unvoiced sound: may be a whispered syllable")
        if length > MAX_LEN:
            why.append(f"long ({length:.2f} s)")
        if peak > min(PEAK_MAX, ref - PEAK_UNDER_REF):
            why.append(f"loud ({peak:.0f} dB, speech {ref:.0f})")
        if peak < PEAK_MIN:
            why.append(f"faint ({peak:.0f} dB)")
        if vshare > 0.1:
            why.append(f"voiced ({vshare:.0%})")
        if med_high >= 0.6:
            why.append(f"sibilant ({med_high:.0%} over 4 kHz)")
        if med_low >= 0.5:
            why.append(f"low-pitched ({med_low:.0%} under 1 kHz)")
        if k > 0 and not after_speech and pause_before < 0.15 and jump > 12:
            why.append(f"may be a consonant released after a {pause_before * 1000:.0f} ms closure")
        has_catch = bool(catch[a:b].any())
        if has_catch and length < CATCH_MIN_LEN:
            why.append(f"short ({length:.2f} s) with a voiced catch: may be a syllable")
        if after_speech and length < 0.2 and peak > -30:
            why.append("short and loud right after the word: may be a whispered syllable")
        if rise > 10:
            why.append(f"starts with a jump of {rise:.0f} dB right after the word: may be a whispered syllable")
        info = dict(where=where, start=t(a), end=t(b), peak=round(peak, 1), mean=round(float(np.mean(sm[a:b])), 1),
                    ref=round(ref, 1), centroid=int(np.median(cent[a:b])), high=round(med_high, 2),
                    low=round(med_low, 2), gap=round(gap, 3), after_speech=bool(after_speech),
                    pause_before=round(pause_before, 3), jump=round(jump, 1), next_voiced=next_voiced,
                    catch=has_catch)
        if why:
            left.append({**info, "why": "; ".join(why)})
            continue
        # The part to turn down: from the bottom of the preceding fall (or a little into the silence
        # before), to a little into the silence after (never closer than 30 ms to the next sound,
        # or 10 ms when that sound is voiced and the pause is short).
        s = bottom(x, a * HOP) if after_speech else max(k * HOP + 0.01, a * HOP - 0.02, 0.0)
        e = len(x) / SR if to_end else min(b * HOP + 0.02, j * HOP - (0.03 if gap >= GAP_AFTER else 0.01))
        breaths.append({**info, "cut_start": round(s, 3), "cut_end": round(e, 3)})
    return breaths, left


def bottom(x, t):
    """The quietest 5 ms (in 1 ms steps) from 25 ms before t to 5 ms after it: where the fall of the word
    really ends. The frames above are 25 ms long, so their bottom can lie a little after it."""
    w, step = int(SR * 0.005), int(SR * 0.001)
    a, b = max(0, int((t - 0.025) * SR)), min(len(x) - w, int((t + 0.005) * SR))
    if b <= a:
        return t
    e = [float(np.mean(x[i:i + w] ** 2)) for i in range(a, b + 1, step)]
    return round((a + step * int(np.argmin(e)) + w / 2) / SR, 4)


def silence(x, breaths):
    """Gain envelope: 1 outside the breaths, ATTEN_DB inside, raised-cosine fades inside each cut."""
    gain = np.ones(len(x))
    floor = 10 ** (ATTEN_DB / 20)
    nf = int(SR * FADE)
    ramp = floor + (1 - floor) * 0.5 * (1 + np.cos(np.linspace(0, np.pi, nf)))  # 1 -> floor
    for br in breaths:
        a, b = int(round(br["cut_start"] * SR)), min(len(x), int(round(br["cut_end"] * SR)))
        seg = np.full(b - a, floor)
        if a > 0:
            seg[:nf] = ramp[:len(seg[:nf])]
        if b < len(x):
            seg[-nf:] = np.minimum(seg[-nf:], ramp[::-1][-len(seg[-nf:]):])
        gain[a:b] = np.minimum(gain[a:b], seg)
    return x * gain


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    valued = {"--src", "--report"}
    argv = sys.argv[1:]
    pos = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in valued)]
    if not pos:
        sys.exit(__doc__)
    voice, only = Path(pos[0]), set(pos[1:])
    src = Path(opt("--src")) if opt("--src") else None
    dry = "--dry" in sys.argv
    report = opt("--report")
    clips = sorted(p for p in voice.glob("*.m4a") if "." not in p.stem)
    rows = ["clip\tkind\twhere\tstart\tend\tpeak_db\tmean_db\tspeech_db\tcentroid_hz\tgap_after\tsilenced\tnote"]
    found, with_breaths, done = 0, 0, 0
    for p in clips:
        if only and p.stem not in only:
            continue
        total = duration(p)
        want = int(round(total * SR))
        x = load(src / f"{p.stem}.wav") if src else load(p)
        if len(x) > want + 1024 or len(x) < want - int(0.1 * SR):
            sys.exit(f"{p.stem}: source has {len(x) / SR:.3f} s, the clip {total:.3f} s; not the same clip?")
        x = np.concatenate([x, np.zeros(max(0, want - len(x)))])[:want]
        breaths, left = find(x)
        for br in breaths:
            note = ", ".join(w for w in ("right after a word" if br["after_speech"] else "after a pause",
                                         "starts with a voiced catch" if br["catch"] else "") if w)
            rows.append(f"{p.stem}\tbreath\t{br['where']}\t{br['start']:.3f}\t{br['end']:.3f}\t{br['peak']}\t{br['mean']}\t"
                        f"{br['ref']}\t{br['centroid']}\t{br['gap']:.3f}\t{br['cut_start']:.3f}-{br['cut_end']:.3f}\t{note}")
        for c in left:
            rows.append(f"{p.stem}\tleft alone\t{c['where']}\t{c['start']:.3f}\t{c['end']:.3f}\t{c['peak']}\t{c['mean']}\t"
                        f"{c['ref']}\t{c['centroid']}\t{c['gap']:.3f}\t\t{c['why']}")
        found += len(breaths)
        with_breaths += bool(breaths)
        done += 1
        desc = ", ".join(f"{b['where']} {b['start']:.2f}-{b['end']:.2f} ({b['peak']:.0f} dB)" for b in breaths) or "none"
        print(f"{p.stem}  {total:.3f}s  breaths: {desc}" + (f"  | left alone: {len(left)}" if left else ""), flush=True)
        if dry or (not breaths and not src):  # with --src every clip is encoded again from the better source
            continue
        y = silence(x, breaths) if breaths else x
        tmp = p.with_name(p.stem + ".debreath.m4a")
        encode(y, tmp)
        got = duration(tmp)
        if got != total:
            tmp.unlink()
            print(f"   {p.stem}: length would change ({got} s), clip left as it was", flush=True)
            continue
        tmp.replace(p)
    if report:
        Path(report).parent.mkdir(parents=True, exist_ok=True)
        Path(report).write_text("\n".join(rows) + "\n")
    print(f"{found} breaths {'found' if dry else 'silenced'} in {with_breaths} of {done} clips")


if __name__ == "__main__":
    main()
