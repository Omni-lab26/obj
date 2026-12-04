"""When each line of a talk episode starts: the same arithmetic as src/talk/timeline.ts, without Remotion.

    python scripts/talk_times.py buffett                       # id startFrame startSec durationFrames shotIndex
    python scripts/talk_times.py buffett --srt out/buffett.srt # also YouTube subtitles, lines split at "|"
    python scripts/talk_times.py loan | tail -1                # total <frames> <sec>

Reads src/talk/<ep>.lines.json, <ep>.voice-manifest.json, <ep>.shots.ts and <ep>.pacing.ts
("denkidai" uses lines.json, voice-manifest.json, shots.ts and pacing.ts).
Shots come from the exported `…SHOTS: Shot[] = [` array: each shot's `lines: [...]`, a chapter card
(`overlay: { kind: "chapter" }`) and a scene that opens a chapter (`scene: { chapter: … }`).
Pacing comes from `id: { before?: n, after?: n }` in seconds; n may use the file's constants
(`const land = 0.3;`). Episodes told with scenes are those episode.ts counts as TALKY.
Keep this in step with timeline.ts when its numbers change.
"""
import ast
import json
import math
import operator
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TALK = ROOT / "src" / "talk"

FPS = 30
LEAD = 20
TAIL = 75
GAP = 7  # shortest pause between lines
SHOT_GAP = 5  # extra pause when the picture changes
CHAPTER_LEAD = 26  # a chapter card sits alone for a moment
# Episodes told with scenes (TALKY in episode.ts) run tighter.
TALKY_GAP = 6
TALKY_COMMA_GAP = 2  # after a line that ends on 「、」
SCENE_CHAPTER_LEAD = 54


def js_round(x):
    """Math.round: halves go up (Python's round() goes to the even number)."""
    return math.floor(x + 0.5)


def js_len(s):
    """String length as JavaScript counts it (UTF-16 code units)."""
    return len(s.encode("utf-16-le")) // 2


# ---------------------------------------------------------------- reading the .ts files

def scan(src):
    """Per character: bracket depth, and whether it is code (not inside a string or comment)."""
    n = len(src)
    depth = [0] * n
    code = [False] * n
    i = d = 0
    while i < n:
        c = src[i]
        if c in "\"'`":
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == "\\" else 1
            for k in range(i, min(j + 1, n)):
                depth[k] = d
            i = j + 1
            continue
        if src.startswith("//", i) or src.startswith("/*", i):
            j = src.find("\n", i) if src[i + 1] == "/" else src.find("*/", i + 2) + 2
            j = n if j <= 1 else j
            for k in range(i, j):
                depth[k] = d
            i = j
            continue
        if c in "{[(":
            depth[i] = d
            d += 1
        elif c in "}])":
            d -= 1
            depth[i] = d
        else:
            depth[i] = d
        code[i] = True
        i += 1
    return depth, code


class Source:
    def __init__(self, path):
        self.path = path
        self.src = path.read_text()
        self.depth, self.code = scan(self.src)

    def close(self, o):
        """Index of the bracket that closes the one at o."""
        for k in range(o + 1, len(self.src)):
            if self.code[k] and self.src[k] in "}])" and self.depth[k] == self.depth[o]:
                return k
        raise ValueError(f"{self.path.name}: unclosed bracket at {o}")

    def find(self, pattern, lo=0, hi=None, depth=None):
        """Matches of pattern in code between lo and hi, optionally only at one bracket depth."""
        hi = len(self.src) if hi is None else hi
        for m in re.finditer(pattern, self.src[lo:hi]):
            p = lo + m.start()
            # a quoted key ("a01": …) starts with its quote, which belongs to a string
            if (self.code[p] or m.group(0)[0] in "\"'") and (depth is None or self.depth[p] == depth):
                yield p, m

    def key(self, o, name):
        """Where the value of a top-level key of the object opening at o starts, or None."""
        for p, m in self.find(rf"(?<![\w$])([\"']?){name}\1\s*:\s*", o + 1, self.close(o), self.depth[o] + 1):
            return p + m.end() - m.start()
        return None

    def items(self, o):
        """(start, end) of each top-level element of the array opening at o."""
        end = self.close(o)
        out, start = [], o + 1
        for k in range(o + 1, end + 1):
            if k == end or (self.code[k] and self.src[k] == "," and self.depth[k] == self.depth[o] + 1):
                if self.src[start:k].strip() and self.code_text(start, k).strip():
                    out.append((start, k))
                start = k + 1
        return out

    def code_text(self, a, b):
        return "".join(c if ok else " " for c, ok in zip(self.src[a:b], self.code[a:b]))

    def object_at(self, p):
        """The object literal at p, or the one a `const NAME = {` in this file names."""
        p = self.skip(p)
        if self.src[p] == "{":
            return p
        m = re.match(r"[A-Za-z_$][\w$]*", self.src[p:])
        if m:
            for q, d in self.find(rf"\bconst\s+{re.escape(m.group(0))}\s*(?::[^=]+)?=\s*", depth=0):
                return self.object_at(q + d.end() - d.start())
        return None

    def skip(self, p):
        while p < len(self.src) and (self.src[p].isspace() or not self.code[p]):
            p += 1
        return p


def read_shots(path, known):
    s = Source(path)
    starts = [p + m.end() - m.start() - 1 for p, m in
              s.find(r"export\s+const\s+[\w$]*SHOTS\s*(?::\s*Shot\[\])?\s*=\s*\[", depth=0)]
    if not starts:
        sys.exit(f"{path.name}: no exported ...SHOTS array")
    shots = []
    for a, b in s.items(starts[0]):
        o = s.skip(a)
        if s.src[o] != "{":
            sys.exit(f"{path.name}: a shot that is not an object literal: {s.src[a:b].strip()[:60]}")
        lp = s.key(o, "lines")
        if lp is None or s.src[s.skip(lp)] != "[":
            sys.exit(f"{path.name}: a shot without lines: [...] near {s.src[o:o + 60]!r}")
        la = s.skip(lp)
        ids = [m.group(2) for m in re.finditer(r"([\"'])(.*?)\1", s.src[la:s.close(la) + 1])]
        for i in ids:
            if i not in known:
                sys.exit(f"{path.name}: unknown line {i}")
        chapter_card = scene_chapter = False
        op = s.key(o, "overlay")
        if op is not None:
            ov = s.object_at(op)
            kp = s.key(ov, "kind") if ov is not None else None
            chapter_card = kp is not None and re.match(r"[\"']chapter[\"']", s.src[kp:]) is not None
        sp = s.key(o, "scene")
        if sp is not None:
            sc = s.object_at(sp)
            cp = s.key(sc, "chapter") if sc is not None else None
            # shot.scene?.chapter is truthy: anything but an empty string, false, null or undefined
            scene_chapter = cp is not None and not re.match(r"undefined\b|null\b|false\b|0\b|\"\"|''|``", s.src[cp:])
        shots.append({"lines": ids, "chapter": chapter_card, "scene_chapter": scene_chapter})
    return shots


_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.USub: operator.neg, ast.UAdd: operator.pos}


def evaluate(expr, names):
    def ev(n):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.Name) and n.id in names:
            return names[n.id]
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.operand))
        raise ValueError(f"cannot read pacing value: {expr}")
    return ev(ast.parse(expr.strip(), mode="eval").body)


def read_pacing(path):
    if not path.exists():
        return {}
    s = Source(path)
    names = {}
    for p, m in s.find(r"\bconst\s+([A-Za-z_$][\w$]*)\s*(?::\s*number\s*)?=\s*([^;\n]+);?", depth=0):
        try:
            names[m.group(1)] = evaluate(m.group(2), names)
        except (ValueError, SyntaxError):
            pass
    starts = [p + m.end() - m.start() - 1 for p, m in s.find(r"export\s+const\s+[\w$]*PACING\b[^=]*=\s*\{", depth=0)]
    if not starts:
        sys.exit(f"{path.name}: no exported ...PACING object")
    o = starts[0]
    pacing = {}
    for p, m in s.find(r"([\"']?)([\w$]+)\1\s*:\s*\{", o + 1, s.close(o), s.depth[o] + 1):
        inner = p + m.end() - m.start() - 1
        body = s.code_text(inner + 1, s.close(inner))
        entry = {}
        for k in ("before", "after"):
            v = re.search(rf"\b{k}\s*:\s*([^,}}]+)", body)
            if v:
                entry[k] = evaluate(v.group(1), names)
        pacing[m.group(2)] = entry
    return pacing


def talky_episodes():
    """Episodes that episode.ts counts as TALKY (told with scenes)."""
    src = (TALK / "episode.ts").read_text()
    flags = dict(re.findall(r"export const (\w+) = EPISODE === \"(\w+)\"", src))
    m = re.search(r"export const TALKY\s*=\s*([^;]+);", src)
    if not m:
        return {"buffett"}
    return {flags[n] for n in re.findall(r"\w+", m.group(1)) if n in flags}


def files(ep):
    if ep == "denkidai":
        return TALK / "lines.json", TALK / "voice-manifest.json", TALK / "shots.ts", TALK / "pacing.ts"
    return (TALK / f"{ep}.lines.json", TALK / f"{ep}.voice-manifest.json", TALK / f"{ep}.shots.ts",
            TALK / f"{ep}.pacing.ts")


# ---------------------------------------------------------------- the timeline

def weight(s):
    return js_len(re.sub(r"[、。「」*\s]", "", s)) or 1


def build(ep):
    lines_path, manifest_path, shots_path, pacing_path = files(ep)
    text = {l["id"]: l["text"] for l in json.loads(lines_path.read_text())["lines"]}
    seconds = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    shots = read_shots(shots_path, text)
    pacing = read_pacing(pacing_path)
    for i in pacing:
        if i not in text:
            sys.exit(f"{pacing_path.name} names an unknown line: {i}")
    talky = ep in talky_episodes()

    def gap_after(raw):
        if not talky:
            return GAP
        return TALKY_COMMA_GAP if re.sub(r"[|*\s]+$", "", raw).endswith("、") else TALKY_GAP

    out = []
    t = LEAD
    for index, shot in enumerate(shots):
        if shot["chapter"]:
            t += CHAPTER_LEAD
        if shot["scene_chapter"]:
            t += SCENE_CHAPTER_LEAD
        for i in shot["lines"]:
            raw = text[i]
            sec = seconds.get(i)
            dur = math.ceil((sec if sec is not None else js_len(raw) * 0.19) * FPS)
            pace = pacing.get(i, {})
            t += js_round(pace.get("before", 0) * FPS)
            gap = gap_after(raw) + js_round(pace.get("after", 0) * FPS)
            parts = raw.split("|")
            total = sum(weight(p) for p in parts)
            acc = 0
            chunks = []
            for k, part in enumerate(parts):
                a = js_round(t + dur * acc / total)
                acc += weight(part)
                b = t + dur + gap - 3 if k == len(parts) - 1 else js_round(t + dur * acc / total)
                chunks.append((part, a, b))
            out.append({"id": i, "start": t, "duration": dur, "shot": index, "chunks": chunks})
            t += dur + gap
        if not talky:
            t += SHOT_GAP
    return out, t + TAIL


def srt_time(frame):
    ms = round(frame * 1000 / FPS)
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    ep = args[0]
    lines, total = build(ep)
    if "--srt" in sys.argv:
        dest = Path(sys.argv[sys.argv.index("--srt") + 1])
        cues = [(a, b, part.replace("*", "").strip()) for l in lines for part, a, b in l["chunks"]]
        cues = [c for c in cues if c[2]]
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text("\n".join(f"{n}\n{srt_time(a)} --> {srt_time(b)}\n{txt}\n"
                                  for n, (a, b, txt) in enumerate(cues, 1)), encoding="utf-8")
        print(f"{dest}: {len(cues)} subtitles", file=sys.stderr)
    for l in lines:
        print(f"{l['id']} {l['start']} {l['start'] / FPS:.2f} {l['duration']} {l['shot']}")
    print(f"total {total} {total / FPS:.2f}")


if __name__ == "__main__":
    main()
