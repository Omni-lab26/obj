"""Per-character start times for each script line, from whisper word timestamps.

    python3 scripts/char_times.py <lines.json> <words.json> <out.json>

words.json: {id: [[word, start, end], ...]} (from faster-whisper, seconds inside the clip).
The recognised text is lined up with the script (difflib on normalised text), so a misheard word
(唯言 for 遺言) still gives the right time. Script characters with no match get times interpolated
between their neighbours. Output: {id: {"text": script text without '|', "t": [seconds per char]}}.
"""
import difflib, json, sys, unicodedata
sys.path.insert(0, __import__("os").path.dirname(__file__))
from split_asr import norm

lines = {x["id"]: x["text"].replace("|", "") for x in json.load(open(sys.argv[1]))["lines"]}
words = json.load(open(sys.argv[2]))
out = {}
for i, ws in words.items():
    text = lines[i]
    # script chars that survive normalisation, with their index in text
    keep = [(k, norm(c)) for k, c in enumerate(text)]
    keep = [(k, n) for k, n in keep if n]
    s_norm = "".join(n for _, n in keep)
    s_idx = [k for k, n in keep for _ in n]
    # recognised chars with times (spread each word's time over its chars)
    a_norm, a_t = "", []
    for w, st, en in ws:
        n = norm(w)
        for j, c in enumerate(n):
            a_norm += c
            a_t.append(st + (en - st) * j / max(1, len(n)))
    t = [None] * len(text)
    sm = difflib.SequenceMatcher(None, s_norm, a_norm, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for d in range(i2 - i1):
                k = s_idx[i1 + d]
                if t[k] is None:
                    t[k] = a_t[j1 + d]
        elif tag == "replace":
            for d in range(i2 - i1):
                k = s_idx[i1 + d]
                if t[k] is None:
                    t[k] = a_t[j1] + (a_t[j2 - 1] - a_t[j1]) * d / max(1, i2 - i1)
    # fill gaps by interpolation
    known = [k for k in range(len(text)) if t[k] is not None]
    for k in range(len(text)):
        if t[k] is None:
            prev = max([q for q in known if q < k], default=None)
            nxt = min([q for q in known if q > k], default=None)
            if prev is None: t[k] = t[nxt]
            elif nxt is None: t[k] = t[prev]
            else: t[k] = t[prev] + (t[nxt] - t[prev]) * (k - prev) / (nxt - prev)
    out[i] = {"text": text, "t": [round(x, 3) for x in t], "match": round(sm.ratio(), 3)}
    print(i, out[i]["match"])
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False)
