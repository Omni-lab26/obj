"""Gemini narration in a few large requests (for the free tier's 10 requests a day), split back into lines.

Each group of lines is read in one request. The audio is then cut at the silence nearest to where each
line should end (estimated from character counts), and written as one file per line, like the other voices.

    python scripts/tts_gemini_batch.py --voice voice_qgvp0jgeldf3 --script src/talk/loan.lines.json \
        --out public/talk/voice-loan --manifest src/talk/loan.voice-manifest.json --groups a+b,c,d,e,f,g+h,i+j
    python scripts/tts_gemini_batch.py ... --groups c       # redo one group only
"""
import base64
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from tts_gemini import duration, opt, post, spoken  # noqa: E402


def silences(wav, noise="-38dB", min_len=0.18):
    out = subprocess.run(["ffmpeg", "-nostdin", "-v", "info", "-i", str(wav), "-af",
                          f"silencedetect=noise={noise}:d={min_len}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return [(s, e) for s, e in zip(starts, ends)]


def cut(src, start, end, dest):
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", str(src), "-ss", f"{start:.3f}", "-to",
                    f"{end:.3f}", "-af", "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000", "-c:a", "aac", "-b:a",
                    "160k", str(dest)], check=True)


def main():
    script = Path(opt("--script", "src/talk/loan.lines.json"))
    out = Path(opt("--out", "public/talk/voice-loan"))
    manifest_path = Path(opt("--manifest", "src/talk/loan.voice-manifest.json"))
    voice = opt("--voice")
    model = opt("--model", "gemini-3.8-flash-tts")
    groups = opt("--groups", "a+b,c,d,e,f,g+h,i+j").split(",")
    lines = json.loads(script.read_text())["lines"]
    out.mkdir(parents=True, exist_ok=True)
    raw_dir = out / "_groups"
    raw_dir.mkdir(exist_ok=True)

    for g in groups:
        letters = g.split("+")
        part = [l for l in lines if l["id"][0] in letters]
        text = "\n\n".join(spoken(l) for l in part)
        res = post(f"models/{model}:generateContent", {
            "contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "maxOutputTokens": 16384,
                                 "speechConfig": {"voiceConfig": {"voice": voice}}},
        })
        cand = res["candidates"][0]
        print(g, "finish:", cand.get("finishReason"), "usage:", res.get("usageMetadata", {}).get("candidatesTokenCount"),
              flush=True)
        data = cand["content"]["parts"][0]["inlineData"]
        wav = raw_dir / f"{g}.wav"
        src = raw_dir / f"{g}.bin"
        src.write_bytes(base64.b64decode(data["data"]))
        pcm = "pcm" in data.get("mimeType", "") or "L16" in data.get("mimeType", "")
        inp = ["-f", "s16le", "-ar", "24000", "-ac", "1"] if pcm else []
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", *inp, "-i", str(src), str(wav)], check=True)
        src.unlink()

        total = duration(wav)
        sil = silences(wav)
        chars = [len(spoken(l)) for l in part]
        # Expected end of each line, then the middle of the nearest silence to it.
        bounds = [0.0]
        acc = 0
        used = set()
        for c in chars[:-1]:
            acc += c
            want = total * acc / sum(chars)
            cands = [(abs((s + e) / 2 - want) - 0.5 * (e - s), i) for i, (s, e) in enumerate(sil)
                     if i not in used and (s + e) / 2 > bounds[-1] + 0.4]
            if not cands:
                bounds.append(want)
                continue
            _, i = min(cands)
            used.add(i)
            s, e = sil[i]
            bounds.append((s + e) / 2)
        bounds.append(total)
        for l, a, b in zip(part, bounds, bounds[1:]):
            cut(wav, max(0.0, a - 0.05), b, out / f"{l['id']}.m4a")
        print(g, f"{total:.1f}s", "->", ", ".join(f"{l['id']} {b - a:.1f}" for l, a, b in zip(part, bounds, bounds[1:])),
              flush=True)

    manifest = {l["id"]: duration(out / f"{l['id']}.m4a") for l in lines if (out / f"{l['id']}.m4a").exists()}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"total narration: {sum(manifest.values()):.1f}s over {len(manifest)}/{len(lines)} lines")


if __name__ == "__main__":
    main()
