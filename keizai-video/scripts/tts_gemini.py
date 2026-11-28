"""Narration with Gemini text-to-speech (one audio file per script line), plus voice design.

The API key is added by the environment's network secrets (header x-goog-api-key), or read from
GEMINI_API_KEY when run on your own computer. Uses only the Python standard library and ffmpeg.
Credit line for the video: "音声：AI（Google Gemini）".

Design a narrator voice (prints the voice id and saves its sample to the out folder):
    python scripts/tts_gemini.py design --name "落ち着いた解説" --prompt "…" --out public/talk/voice-samples

Read the script with a voice (a prebuilt name like Charon, or a designed id like voice_abc123):
    python scripts/tts_gemini.py read --voice voice_abc123 --script src/talk/loan.lines.json \
        --out public/talk/voice-loan --manifest src/talk/loan.voice-manifest.json [a01 c04 …]
"""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

API = "https://generativelanguage.googleapis.com/v1beta"
VALUED = {"--script", "--out", "--manifest", "--voice", "--model", "--name", "--prompt", "--gender", "--pitch", "--rpm"}
STYLE = (
    "落ち着いた大人の声で、経済の解説を目の前の一人に語りかけるように、ややゆっくり読んでください。"
    "読点では軽く間を取り、数字ははっきり区切ってください。大げさな抑揚や明るすぎる調子は避けてください。"
    "次の文を、言葉を足したり変えたりせず、そのまま読んでください："
)


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def post(path, body, tries=6):
    """POST with the key; on the free tier's per-minute limit (429), wait as told and try again."""
    for _ in range(tries):
        req = urllib.request.Request(
            f"{API}/{path}", data=json.dumps(body).encode(), method="POST",
            headers={"x-goog-api-key": os.environ.get("GEMINI_API_KEY", "set-by-proxy"),
                     "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            text = e.read().decode()
            if e.code not in (429, 500, 503):
                sys.exit(f"HTTP {e.code}: {text[:800]}")
            wait = 60 if e.code == 429 else 20  # 5xx: the model is busy for a moment
            try:
                for d in json.loads(text)["error"].get("details", []):
                    if "retryDelay" in d:
                        wait = int(float(d["retryDelay"].rstrip("s"))) + 2
            except (ValueError, KeyError):
                pass
            print(f"rate limit: waiting {wait}s", flush=True)
            time.sleep(wait)
    sys.exit("gave up after repeated rate limits")


def to_m4a(raw, mime, dest):
    """Gemini returns 24 kHz 16-bit mono PCM (or a container); normalise loudness like the other voices."""
    src = dest.with_suffix(".raw")
    src.write_bytes(raw)
    inp = ["-f", "s16le", "-ar", "24000", "-ac", "1"] if "pcm" in mime or "L16" in mime else []
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", *inp, "-i", str(src), "-af",
                    "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000", "-c:a", "aac", "-b:a", "160k", str(dest)], check=True)
    src.unlink()


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                          "default=nw=1:nk=1", str(path)], capture_output=True, text=True, check=True).stdout
    return round(float(out), 3)


def spoken(line):
    return line.get("say") or line["text"].replace("|", "").replace("*", "").replace("　", "")


def design():
    out = Path(opt("--out", "public/talk/voice-samples"))
    out.mkdir(parents=True, exist_ok=True)
    voice = {"type": "prompted", "display_name": opt("--name", "narrator"), "language_code": "ja-JP",
             "prompted": {"input": opt("--prompt")}, "context": "News", "persona": "Narrator"}
    if opt("--gender"):
        voice["gender"] = opt("--gender")
    if opt("--pitch"):
        voice["pitch"] = opt("--pitch")
    res = post("voices", {"store": True, "voice": voice})
    vid = res.get("id")
    print("voice id:", vid)
    sample = res.get("sample_audio") or res.get("sampleAudio")
    if sample:
        dest = out / f"{vid or 'sample'}.m4a"
        to_m4a(base64.b64decode(sample["data"]), sample.get("mime_type") or sample.get("mimeType", ""), dest)
        print("sample:", dest)


def read():
    script = Path(opt("--script", "src/talk/loan.lines.json"))
    out = Path(opt("--out", "public/talk/voice-loan"))
    manifest_path = Path(opt("--manifest", "src/talk/loan.voice-manifest.json"))
    voice = opt("--voice", "Charon")
    model = opt("--model", "gemini-2.5-flash-preview-tts")
    argv = sys.argv[2:]
    only = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in VALUED)]
    lines = json.loads(script.read_text())["lines"]
    out.mkdir(parents=True, exist_ok=True)
    # A designed voice is passed by id; a prebuilt one by name.
    gap = 60 / float(opt("--rpm", "3"))  # stay under the free tier's requests per minute
    vc = {"voice": voice} if voice.startswith(("voice_", "voicekey_")) else {"prebuiltVoiceConfig": {"voiceName": voice}}
    for line in lines:
        if only and line["id"] not in only:
            continue
        res = post(f"models/{model}:generateContent", {
            "contents": [{"parts": [{"text": (STYLE if "--style" in sys.argv else "") + spoken(line)}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": vc}},
        })
        part = res["candidates"][0]["content"]["parts"][0]["inlineData"]
        dest = out / f"{line['id']}.m4a"
        to_m4a(base64.b64decode(part["data"]), part.get("mimeType", "pcm"), dest)
        print(line["id"], duration(dest), flush=True)
        time.sleep(gap)
    manifest = {l["id"]: duration(out / f"{l['id']}.m4a") for l in lines if (out / f"{l['id']}.m4a").exists()}
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"total narration: {sum(manifest.values()):.1f}s over {len(manifest)}/{len(lines)} lines")


if __name__ == "__main__":
    {"design": design, "read": read}[sys.argv[1]]()
