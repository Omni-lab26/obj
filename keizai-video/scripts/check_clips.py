"""Listen to every narration clip with local speech recognition and compare it with the script.

Each clip is transcribed with whisper small (faster-whisper, CPU) and compared with the line's `say`
(or `text`, whichever is closer): similarity of the whole line, and of its first and last ~4 characters,
which is where a bad cut shows (a clipped first syllable, the next line's first word at the end).
Weak lines are flagged, and the last line of output is `FLAGGED [...]`.

    python scripts/check_clips.py buffett                    # every clip of src/talk/buffett.lines.json
    python scripts/check_clips.py buffett c04 d02             # some clips only
    python scripts/check_clips.py buffett --medium c04 d02    # re-check with whisper medium, with word times
    python scripts/check_clips.py --script src/talk/loan.lines.json --voice public/talk/voice-loan

The small model often mishears names and numbers, so a flag is a reason to listen (or re-check with
--medium), not proof of a bad clip. --min sets the whole-line threshold (default 0.75).
"""
import difflib
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from split_asr import load_audio, load_model, norm, transcribe  # noqa: E402
from tts_gemini import duration, opt  # noqa: E402

EDGE = 4  # characters compared at each end
VALUED = {"--script", "--voice", "--min", "--model"}


def sim(a, b):
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if a or b else 1.0


def edge_sim(ref, hyp, head):
    """How well the first (or last) ~4 characters of the line were heard at that end of the clip.
    The heard window is a little wider, so one extra or missing character elsewhere does not count."""
    r = ref[:EDGE] if head else ref[-EDGE:]
    h = hyp[:EDGE + 2] if head else hyp[-(EDGE + 2):]
    m = difflib.SequenceMatcher(None, r, h, autojunk=False)
    return sum(b.size for b in m.get_matching_blocks()) / max(1, len(r))


def score(line, heard):
    """(whole, head, tail), each the better of the line's say and text."""
    refs = {norm(x) for x in (line.get("say"), line["text"]) if x}
    hyp = norm(heard)
    return (max(sim(r, hyp) for r in refs), max(edge_sim(r, hyp, True) for r in refs),
            max(edge_sim(r, hyp, False) for r in refs))


def args():
    argv = sys.argv[1:]
    pos, medium, i = [], [], 0
    while i < len(argv):
        a = argv[i]
        if a in VALUED:
            i += 2
            continue
        if a == "--medium":
            i += 1
            while i < len(argv) and not argv[i].startswith("--"):
                medium.append(argv[i])
                i += 1
            continue
        pos.append(a)
        i += 1
    return pos, medium


def main():
    pos, medium = args()
    ep = pos[0] if pos and not opt("--script") else None
    ids = pos[1:] if ep else pos
    script = Path(opt("--script") or f"src/talk/{ep or 'buffett'}.lines.json")
    voice = Path(opt("--voice") or f"public/talk/voice-{ep or script.name.split('.')[0]}")
    floor = float(opt("--min", "0.75"))
    lines = json.loads(script.read_text())["lines"]

    if medium:
        model = load_model("medium")
        for l in lines:
            if l["id"] not in medium:
                continue
            clip = voice / f"{l['id']}.m4a"
            if not clip.exists():
                print(f"{l['id']}  missing clip")
                continue
            segs = transcribe(model, load_audio(clip), words=True)
            heard = "".join(s.text for s in segs)
            whole, head, tail = score(l, heard)
            print(f"{l['id']}  {duration(clip):.2f}s  whole {whole:.2f}  head {head:.2f}  tail {tail:.2f}")
            print(f"   script: {l.get('say') or l['text']}")
            print(f"   heard:  {heard}")
            print("   words (text@start):", " ".join(f"{w.word.strip()}@{w.start:.2f}" for s in segs
                                                  for w in (s.words or [])), flush=True)
        return

    model = load_model(opt("--model", "small"))
    flagged = []
    print(f"{'id':6} {'sec':>6} {'whole':>5} {'head':>5} {'tail':>5}  heard")
    for l in lines:
        if ids and l["id"] not in ids:
            continue
        clip = voice / f"{l['id']}.m4a"
        if not clip.exists():
            print(f"{l['id']:6}  missing clip")
            flagged.append(l["id"])
            continue
        heard = "".join(s.text for s in transcribe(model, load_audio(clip), words=False))
        whole, head, tail = score(l, heard)
        weak = whole < floor or head < 0.5 or tail < 0.5
        mark = " <-" if weak else ""
        print(f"{l['id']:6} {duration(clip):6.2f} {whole:5.2f} {head:5.2f} {tail:5.2f}  {heard.strip()}{mark}", flush=True)
        if weak:
            print(f"{'':32}script: {l.get('say') or l['text']}", flush=True)
            flagged.append(l["id"])
    print("FLAGGED", json.dumps(flagged))


if __name__ == "__main__":
    main()
