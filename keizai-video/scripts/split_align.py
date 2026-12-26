"""Split one long narration into lines: pick the silences that best fit each line's expected length.

Expected length comes from the spoken text (digits take longer to say; punctuation adds a pause).
A dynamic program chooses, in order, one silence per line boundary, preferring long silences."""
import re


def weight(text):
    digits = len(re.findall(r"\d", text))
    punct = len(re.findall(r"[、。？！,]", text))
    plain = len(re.sub(r"[\d、。？！,\s]", "", text))
    return plain + 2.2 * digits + 1.5 * punct


def align(sil, total, texts, lam=1.2, hints=None, mu=0.15):
    """hints: optional start time of each line (from listening); a soft pull toward them."""
    n = len(texts)
    w = [weight(t) for t in texts]
    exp = [total * x / sum(w) for x in w]
    mids = [((s + e) / 2, e - s) for s, e in sil]
    pts = [(0.0, 0.0)] + mids + [(total, 0.0)]
    INF = float("inf")
    # best[k][j]: lowest cost with line k ending at point j
    best = [[INF] * len(pts) for _ in range(n + 1)]
    prev = [[-1] * len(pts) for _ in range(n + 1)]
    best[0][0] = 0.0
    for k in range(1, n + 1):
        js = [len(pts) - 1] if k == n else range(1, len(pts) - 1)
        for j in js:
            for i in range(j):
                if best[k - 1][i] == INF:
                    continue
                d = pts[j][0] - pts[i][0]
                if d < 0.6:
                    continue
                c = best[k - 1][i] + ((d - exp[k - 1]) / exp[k - 1]) ** 2 - lam * pts[j][1]
                if hints and k < n:
                    c += mu * (pts[j][0] - hints[k]) ** 2
                if c < best[k][j]:
                    best[k][j], prev[k][j] = c, i
    bounds, j = [], len(pts) - 1
    for k in range(n, 0, -1):
        bounds.append(pts[j][0])
        j = prev[k][j]
    bounds.append(0.0)
    return bounds[::-1]
