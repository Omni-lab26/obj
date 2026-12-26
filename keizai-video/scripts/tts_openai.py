"""Narration with OpenAI text-to-speech (one audio file per script line).

Reads the API key from OPENAI_API_KEY. Uses only the Python standard library and ffmpeg.
Credit line for the video: "音声：AI（OpenAI）".

    python scripts/tts_openai.py --script src/talk/loan.lines.json \
        --out public/talk/voice-loan --manifest src/talk/loan.voice-manifest.json
    python scripts/tts_openai.py ... a01 c04          # only these lines (to try the voice)
    python scripts/tts_openai.py ... --voice sage      # pick another voice
"""
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

VALUED = {"--script", "--out", "--manifest", "--voice", "--model", "--speed"}
# How the narrator should sound. Kept calm: an explainer, not an announcer reading headlines.
INSTRUCTIONS = (
    "日本語のナレーション。落ち着いた大人の声で、経済の解説を、目の前の一人に語りかけるように読む。"
    "テンポはややゆっくり。読点では軽く間を取り、数字ははっきり区切って読む。"
    "大げさな抑揚や明るすぎる調子は避ける。書かれた文をそのまま読み、言葉を足したり変えたりしない。"
)


def opt(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout
    return round(float(out), 3)


def spoken(line):
    return line.get("say") or line["text"].replace("|", "").replace("*", "").replace("　", "")


def speak(text, voice, model, speed):
    body = json.dumps({
        "model": model, "voice": voice, "input": text, "instructions": INSTRUCTIONS,
        "response_format": "wav", "speed": speed,
    }).encode()
    req = urllib.request.Request(
        "https://api.openai.com/v1/audio/speech", data=body, method="POST",
        headers={"Authorization": f"Bearer {os.environ.get('OPENAI_API_KEY', 'set-by-proxy')}",
                 "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def main():
    script = Path(opt("--script", "src/talk/loan.lines.json"))
    out = Path(opt("--out", "public/talk/voice-loan"))
    manifest_path = Path(opt("--manifest", "src/talk/loan.voice-manifest.json"))
    voice = opt("--voice", "sage")
    model = opt("--model", "gpt-4o-mini-tts")
    speed = float(opt("--speed", "1.0"))
    argv = sys.argv[1:]
    only = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in VALUED)]
    lines = json.loads(script.read_text())["lines"]
    out.mkdir(parents=True, exist_ok=True)
    for line in lines:
        if only and line["id"] not in only:
            continue
        wav = out / f"{line['id']}.wav"
        wav.write_bytes(speak(spoken(line), voice, model, speed))
        m4a = out / f"{line['id']}.m4a"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-af",
             "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "160k", str(m4a)],
            check=True,
        )
        wav.unlink()
        print(line["id"], duration(m4a), flush=True)
    manifest = {l["id"]: duration(out / f"{l['id']}.m4a") for l in lines if (out / f"{l['id']}.m4a").exists()}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"total narration: {sum(manifest.values()):.1f}s over {len(manifest)}/{len(lines)} lines")


if __name__ == "__main__":
    main()
