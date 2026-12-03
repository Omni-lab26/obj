"""Re-cut group narrations into one clip per line, using local speech recognition to find where each line starts.

tts_gemini_batch.py saves each group's raw audio to <out>/_groups/<group>.wav and splits it roughly by
character counts. This script listens to that audio with faster-whisper (on the CPU, int8, with word
timestamps), lines the recognised text up with the script (difflib, after dropping punctuation), and
cuts each line at the pause just before it starts. Clips are written like the other voices (m4a, aac
160k, 48 kHz, loudnorm I=-17) and the manifest is rewritten.

    pip install faster-whisper      # once; the model downloads from Hugging Face on first use
    python scripts/split_asr.py --script src/talk/buffett.lines.json --out public/talk/voice-buffett \
        --manifest src/talk/buffett.voice-manifest.json --groups a+b+c,d,e,f+g
    python scripts/split_asr.py ... --groups d          # one group only
    python scripts/split_asr.py ... --model medium      # better with names and numbers, slower
    python scripts/split_asr.py ... --fresh             # transcribe again instead of reusing <group>.<model>.json
    python scripts/split_asr.py ... --noise -45         # pause threshold in dBFS (default: 35 dB under the speech)

It prints, per group, how much of the script was recognised (match ratio), every clip's length, and the
lines it could not find (their cut is then estimated from character counts: listen to them).
Afterwards: trim_clips.py (silence at the ends), then check_clips.py (listen to every clip with whisper).
"""
import difflib
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from tts_gemini import duration, opt, spoken  # noqa: E402

SR = 16000
HOP = 0.01  # seconds per loudness frame


def load_audio(path, sr=SR):
    """Decode any audio file to mono float32 at `sr` with ffmpeg (PyAV's decoding is unreliable here)."""
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(sr),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def load_model(name="small"):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper is missing: pip install faster-whisper")
    return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count() or 4)


def transcribe(model, audio, words=True):
    """Segments from whisper, in Japanese, without carrying text over between windows (avoids loops)."""
    segs, _ = model.transcribe(audio, language="ja", beam_size=5, word_timestamps=words, vad_filter=False,
                               condition_on_previous_text=False)
    return list(segs)


_DROP = re.compile(r"[\s\W_]", re.UNICODE)
_DIGITS = str.maketrans("〇一二三四五六七八九", "0123456789")


def norm(s):
    """Text for comparison: no markup or punctuation, full-width folded (NFKC), katakana as hiragana,
    kanji digits as numerals (一つ and 1つ are the same when heard)."""
    s = unicodedata.normalize("NFKC", s.replace("|", "").replace("*", ""))
    s = _DROP.sub("", s).lower().translate(_DIGITS)
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def silences(audio, min_len=0.15, noise=None):
    """Pauses as (start, end) seconds: 10 ms frames quieter than `noise` dBFS (default: 35 dB under speech)."""
    win = int(SR * 0.02)
    hop = int(SR * HOP)
    n = max(0, (len(audio) - win) // hop + 1)
    if n == 0:
        return []
    idx = np.arange(win)[None, :] + hop * np.arange(n)[:, None]
    db = 20 * np.log10(np.sqrt(np.mean(audio[idx] ** 2, axis=1)) + 1e-10)
    thr = noise if noise is not None else max(-60.0, float(np.percentile(db, 95)) - 35)
    quiet = np.concatenate([[False], db < thr, [False]])
    edges = np.flatnonzero(np.diff(quiet.astype(np.int8)))
    out = []
    for a, b in zip(edges[::2], edges[1::2]):
        s, e = a * HOP, (b - 1) * HOP + win / SR
        if e - s >= min_len:
            out.append((round(s, 3), round(e, 3)))
    return out


def words_of(model, wav, cache, fresh):
    """[(text, start, end)] for the whole group, cached next to the wav per model."""
    if cache.exists() and not fresh and cache.stat().st_mtime >= wav.stat().st_mtime:
        return [tuple(w) for w in json.loads(cache.read_text())]
    segs = transcribe(model, load_audio(wav))
    words = [(w.word, round(w.start, 3), round(w.end, 3)) for s in segs for w in (s.words or [])]
    cache.write_text(json.dumps(words, ensure_ascii=False))
    return words


def char_times(words):
    """Recognised text as normalised characters, each with a start and end time (spread evenly over its word)."""
    chars = []
    for text, start, end in words:
        t = norm(text)
        for i, c in enumerate(t):
            a = start + (end - start) * i / len(t)
            chars.append((c, a, start + (end - start) * (i + 1) / len(t)))
    return chars


def match(texts, chars):
    """Line the script up with the recognised characters. Per line: characters matched, and anchors
    (offset in the line, start, end) from runs of at least 2 matching characters."""
    owner = [k for k, t in enumerate(texts) for _ in t]
    offset = [j for t in texts for j in range(len(t))]
    sm = difflib.SequenceMatcher(None, "".join(texts), "".join(c for c, _, _ in chars), autojunk=False)
    blocks = [b for b in sm.get_matching_blocks() if b.size]
    got = [0] * len(texts)
    anchors = [[] for _ in texts]
    for i, j, n in blocks:
        for d in range(n):
            k = owner[i + d]
            got[k] += 1
            if n >= 2:
                anchors[k].append((offset[i + d], chars[j + d][1], chars[j + d][2]))
    return got, anchors, blocks


def find_starts(part, chars, total):
    """Where each line begins and ends in the recording (seconds), and how much of each line was recognised.

    Whisper writes standard spelling, so the line's text usually matches best; `say` (the reading aid) is
    tried too, and each line uses whichever matched more of it."""
    variants = [[norm(l["text"]) or norm(spoken(l)) for l in part], [norm(spoken(l)) for l in part]]
    results = [match(v, chars) for v in variants]
    pick = [max(range(2), key=lambda v: results[v][0][k] / max(1, len(variants[v][k]))) for k in range(len(part))]
    texts = [variants[v][k] for k, v in enumerate(pick)]
    got = [results[v][0][k] for k, v in enumerate(pick)]
    anchors = [results[v][1][k] for k, v in enumerate(pick)]
    ref = "".join(texts)
    blocks = results[0][2]
    ratio = sum(got) / max(1, len(ref))
    # Seconds per character (pauses included), from the matched part of the recording.
    big = [b for b in blocks if b.size >= 2]
    if big and big[-1].a > big[0].a:
        cps = (chars[big[-1].b][1] - chars[big[0].b][1]) / (big[-1].a - big[0].a)
    else:
        cps = total / max(1, len(ref))
    starts, ends = [], []
    for k, t in enumerate(texts):
        a = anchors[k]
        head = [x for x in a if x[0] <= 6]
        tail = [x for x in a if x[0] >= len(t) - 7]
        starts.append(head[0][1] - head[0][0] * cps if head else None)
        ends.append(tail[-1][2] + (len(t) - 1 - tail[-1][0]) * cps if tail else None)
    heard = [s is not None for s in starts]
    # Lines that were not heard at their start: place them by character counts between known neighbours.
    cum = np.cumsum([0] + [len(t) for t in texts])
    for k in range(len(texts)):
        if starts[k] is not None:
            continue
        lo = max([(i, s) for i, s in enumerate(starts[:k]) if s is not None], default=(0, 0.0))
        hi = min([(i, s) for i, s in enumerate(starts) if i > k and s is not None], default=(len(texts), total))
        span = cum[hi[0]] - cum[lo[0]]
        starts[k] = lo[1] + (hi[1] - lo[1]) * (cum[k] - cum[lo[0]]) / max(1, span)
    return starts, ends, heard, [g / max(1, len(t)) for g, t in zip(got, texts)], ratio


def cut_points(starts, ends, sil, total):
    """Boundary before each line: inside the pause that ends nearest to where the line was heard to start."""
    bounds = [0.0]
    notes = {}
    for k in range(1, len(starts)):
        start = starts[k]
        prev_end = ends[k - 1] if ends[k - 1] is not None else start
        lo, hi = min(prev_end, start) - 0.2, start + 0.4
        lo = max(lo, bounds[-1] + 0.3)
        cands = [(min(e, hi) - max(s, lo), s, e) for s, e in sil if e > lo and s < hi]
        if cands:
            _, s, e = max(cands)
            c = max((s + e) / 2, e - 0.3, bounds[-1] + 0.3)
        else:
            c = max(start - 0.05, bounds[-1] + 0.3)
            notes[k] = "no pause found before it"
        bounds.append(min(c, total))
    bounds.append(total)
    return bounds, notes


def cut(src, start, end, dest):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(src), "-ss", f"{start:.3f}", "-to",
                    f"{end:.3f}", "-af", "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000", "-ar", "48000",
                    "-c:a", "aac", "-b:a", "160k", str(dest)], check=True)


def main():
    script = Path(opt("--script", "src/talk/buffett.lines.json"))
    out = Path(opt("--out", "public/talk/voice-buffett"))
    manifest_path = Path(opt("--manifest", "src/talk/buffett.voice-manifest.json"))
    groups = opt("--groups", "a+b+c,d,e,f+g").split(",")
    model_name = opt("--model", "small")
    noise = float(opt("--noise")) if opt("--noise") else None
    fresh = "--fresh" in sys.argv
    lines = json.loads(script.read_text())["lines"]
    model = None
    missing, done = [], []
    for g in groups:
        wav = out / "_groups" / f"{g}.wav"
        if not wav.exists():
            print(g, "no recording at", wav, flush=True)
            continue
        part = [l for l in lines if l["id"][0] in g.split("+")]
        cache = wav.with_name(f"{g}.{model_name}.json")
        if model is None and not (cache.exists() and not fresh and cache.stat().st_mtime >= wav.stat().st_mtime):
            model = load_model(model_name)
        words = words_of(model, wav, cache, fresh)
        total = duration(wav)
        starts, ends, heard, per_line, ratio = find_starts(part, char_times(words), total)
        bounds, notes = cut_points(starts, ends, silences(load_audio(wav), noise=noise), total)
        for l, a, b in zip(part, bounds, bounds[1:]):
            cut(wav, a, b, out / f"{l['id']}.m4a")
        done.append(g)
        print(f"{g}  {total:.1f}s  match {ratio:.2f}  ->", ", ".join(
            f"{l['id']} {b - a:.1f}" for l, a, b in zip(part, bounds, bounds[1:])), flush=True)
        for k, (l, r) in enumerate(zip(part, per_line)):
            why = [w for w in ("start not heard" if not heard[k] else "",
                               f"only {r:.0%} recognised" if r < 0.5 else "", notes.get(k, "")) if w]
            if why:
                print(f"   not recognised: {l['id']} ({', '.join(why)}): listen to it", flush=True)
                missing.append(l["id"])
    if not done:
        sys.exit("no group was cut; the manifest is unchanged")
    # Lengths of the clips on disk; lines without a clip keep what the manifest had.
    old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    manifest = {}
    for l in lines:
        clip = out / f"{l['id']}.m4a"
        if clip.exists():
            manifest[l["id"]] = duration(clip)
        elif l["id"] in old:
            manifest[l["id"]] = old[l["id"]]
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"total narration: {sum(manifest.values()):.1f}s over {len(manifest)}/{len(lines)} lines")
    print("not recognised:", missing if missing else "none")


if __name__ == "__main__":
    main()
