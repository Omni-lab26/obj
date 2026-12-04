"""Trim the silence at the head and tail of every narration clip, then rewrite the manifest with exact lengths.

Keeps 0.08 s before the first sound and 0.10 s after the last. Sound is anything above -55 dB
(silencedetect, d=0.03), low enough that soft onsets like h and s are kept. Clips that are already
tight are left alone, so running it twice changes nothing.

    python scripts/trim_clips.py public/talk/voice-buffett src/talk/buffett.voice-manifest.json
    python scripts/trim_clips.py public/talk/voice-buffett src/talk/buffett.voice-manifest.json c04 d02   # some only

The manifest keeps its order; every clip in the folder gets its exact length from ffprobe, and lines
without a clip keep the length they had.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

HEAD = 0.08
TAIL = 0.10
NOISE = "-55dB"
MIN_SILENCE = 0.03
SLACK = 0.03  # leave a clip alone when it is within this much of the target


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                          "default=nw=1:nk=1", str(path)], capture_output=True, text=True, check=True).stdout
    return round(float(out), 3)


def sound_span(path, total):
    """(first sound, last sound) in seconds, or None for a silent clip.

    ffmpeg also prints a silence_end when a silence runs to the end of the file, so a trailing silence
    is the one whose end reaches the end of the clip, not one without an end."""
    err = subprocess.run(["ffmpeg", "-nostdin", "-v", "info", "-i", str(path), "-af",
                          f"silencedetect=noise={NOISE}:d={MIN_SILENCE}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", err)]
    ends += [total] * (len(starts) - len(ends))  # older ffmpeg: no end printed at the end of the file
    first, last = 0.0, total
    for s, e in zip(starts, ends):
        if s <= 0.001:
            first = e
        if e >= total - 0.02:
            last = s
    if last <= first:
        return None
    return first, last


def trim(path, a, b):
    tmp = path.with_name(path.stem + ".trim.m4a")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(path), "-af",
                    f"atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS", "-ar", "48000", "-c:a", "aac",
                    "-b:a", "160k", str(tmp)], check=True)
    tmp.replace(path)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 2:
        sys.exit(__doc__)
    voice, manifest_path, only = Path(args[0]), Path(args[1]), set(args[2:])
    if not voice.is_dir():
        sys.exit(f"no folder {voice}")
    clips = sorted(p for p in voice.glob("*.m4a") if not p.stem.endswith(".trim"))
    for p in clips:
        if only and p.stem not in only:
            continue
        total = duration(p)
        span = sound_span(p, total)
        if span is None:
            print(f"{p.stem}  {total:.2f}s  SILENT, left alone", flush=True)
            continue
        first, last = span
        a, b = max(0.0, first - HEAD), min(total, last + TAIL)
        if a <= SLACK and b >= total - SLACK:
            print(f"{p.stem}  {total:.2f}s  already tight", flush=True)
            continue
        trim(p, a, b)
        print(f"{p.stem}  {total:.2f}s -> {duration(p):.2f}s  (head -{a:.2f}, tail -{total - b:.2f})", flush=True)
    old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    have = {p.stem: p for p in clips}
    manifest = {k: duration(have[k]) if k in have else v for k, v in old.items()}
    manifest.update({k: duration(have[k]) for k in sorted(have) if k not in old})
    for k in old:
        if k not in have:
            print(f"manifest: {k} has no clip, its length is left as it was", flush=True)
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"manifest: {len(have)} clips, {len(manifest)} lines, {sum(manifest.values()):.1f}s")


if __name__ == "__main__":
    main()
