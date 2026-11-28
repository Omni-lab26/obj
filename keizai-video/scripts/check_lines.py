"""Check each cut line: Gemini transcribes every clip of a group, then we compare with the script text.

    python scripts/check_lines.py --script src/talk/loan.lines.json --dir public/talk/voice-loan --groups c,d
"""
import base64
import difflib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from tts_gemini import opt, post, spoken  # noqa: E402


def norm(s):
    return re.sub(r"[\s、。？！「」『』,.!?]", "", s)


def main():
    lines = json.loads(Path(opt("--script", "src/talk/loan.lines.json")).read_text())["lines"]
    d = Path(opt("--dir", "public/talk/voice-loan"))
    model = opt("--model", "gemini-3.5-flash")
    for g in opt("--groups", "a+b,c,d,e,f,g+h,i+j").split(","):
        part = [l for l in lines if l["id"][0] in g.split("+")]
        parts = []
        for i, l in enumerate(part):
            parts.append({"text": f"Clip {i + 1}:"})
            parts.append({"inlineData": {"mimeType": "audio/mp4",
                                         "data": base64.b64encode((d / f"{l['id']}.m4a").read_bytes()).decode()}})
        parts.append({"text": f"Transcribe each of the {len(part)} Japanese audio clips separately, exactly as spoken "
                              '(numbers as spoken words or digits). Answer only JSON: {"clips": ["...", ...]}.'})
        res = post(f"models/{model}:generateContent", {
            "contents": [{"parts": parts}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0},
        })
        txt = res["candidates"][0]["content"]["parts"][0]["text"]
        clips = json.loads(re.search(r"\{.*\}", txt, re.S).group(0))["clips"]
        for l, heard in zip(part, clips):
            want = norm(spoken(l))
            got = norm(heard)
            r = difflib.SequenceMatcher(None, want, got).ratio()
            flag = "OK " if r > 0.75 else "BAD"
            print(flag, l["id"], f"{r:.2f}", "|", heard[:60], flush=True)


if __name__ == "__main__":
    main()
