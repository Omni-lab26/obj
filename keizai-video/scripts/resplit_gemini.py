"""Re-split group narrations into lines, using Gemini's listening (not the speech quota) to find where each line starts.

Gemini hears the group audio with the known script lines and returns each line's start time. Every boundary
is then moved to the nearest silence (within 0.9 s), so no word is cut. Falls back to the length-based split.

    python scripts/resplit_gemini.py --script src/talk/loan.lines.json --out public/talk/voice-loan \
        --manifest src/talk/loan.voice-manifest.json --groups a+b,c,d,e,f,g+h,i+j
"""
import base64
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from split_align import align  # noqa: E402
from tts_gemini import duration, opt, post, spoken  # noqa: E402
from tts_gemini_batch import cut, silences  # noqa: E402


def small_mp3(wav):
    """A long narration as WAV is too big to send inline; a small MP3 keeps the timing."""
    import subprocess
    mp3 = Path(wav).with_suffix(".listen.mp3")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(wav), "-ac", "1", "-b:a", "48k", str(mp3)],
                   check=True)
    return mp3.read_bytes()


def starts_from_gemini(wav, texts, model):
    listing = "\n".join(f"{i + 1}. {t}" for i, t in enumerate(texts))
    prompt = (
        "This Japanese narration reads the following lines in this exact order, with no other speech.\n"
        f"{listing}\n\n"
        "For each line, give the time in seconds (from the start of the audio, with 2 decimals) at which "
        'that line begins to be spoken. Answer only JSON: {"starts": [s1, s2, ...]} with exactly '
        f"{len(texts)} numbers in ascending order."
    )
    res = post(f"models/{model}:generateContent", {
        "contents": [{"parts": [
            {"inlineData": {"mimeType": "audio/mp3", "data": base64.b64encode(small_mp3(wav)).decode()}},
            {"text": prompt},
        ]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0},
    })
    text = res["candidates"][0]["content"]["parts"][0]["text"]
    starts = json.loads(re.search(r"\{.*\}", text, re.S).group(0))["starts"]
    if len(starts) != len(texts) or any(b <= a for a, b in zip(starts, starts[1:])):
        raise ValueError(f"bad starts: {starts}")
    return [float(s) for s in starts]


def main():
    script = Path(opt("--script", "src/talk/loan.lines.json"))
    out = Path(opt("--out", "public/talk/voice-loan"))
    manifest_path = Path(opt("--manifest", "src/talk/loan.voice-manifest.json"))
    model = opt("--model", "gemini-2.5-flash")
    groups = opt("--groups", "a+b,c,d,e,f,g+h,i+j").split(",")
    lines = json.loads(script.read_text())["lines"]
    for g in groups:
        wav = out / "_groups" / f"{g}.wav"
        part = [l for l in lines if l["id"][0] in g.split("+")]
        texts = [spoken(l) for l in part]
        total = duration(wav)
        sil = silences(wav)
        try:
            hints = starts_from_gemini(wav, texts, model)
            how = "listened+lengths"
        except Exception as e:  # noqa: BLE001
            print(g, "listening failed, using lengths only:", e, flush=True)
            hints = None
            how = "lengths"
        bounds = align(sil, total, texts, hints=hints)
        for l, a, b in zip(part, bounds, bounds[1:]):
            cut(wav, max(0.0, a - 0.05), b, out / f"{l['id']}.m4a")
        print(g, how, ", ".join(f"{l['id']} {b - a:.1f}" for l, a, b in zip(part, bounds, bounds[1:])), flush=True)
    manifest = {l["id"]: duration(out / f"{l['id']}.m4a") for l in lines if (out / f"{l['id']}.m4a").exists()}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"total narration: {sum(manifest.values()):.1f}s over {len(manifest)}/{len(lines)} lines")


if __name__ == "__main__":
    main()
