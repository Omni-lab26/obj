#!/usr/bin/env python3
"""doc.py - builds a documentary video from one file, project.json (voice + shots + sound).

  python doc.py times  project.json            when every line and shot starts, and the pauses
  python doc.py check  project.json            finds problems before rendering
  python doc.py still  project.json 1.5,8,20   stills at these seconds  -> stills.jpg
  python doc.py sheet  project.json            two stills of every shot -> sheet.jpg
  python doc.py mix    project.json            sound only               -> mix.wav
  python doc.py render project.json out.mp4 [--jobs 4] [--crf 22] [--small] [--to 20]
  python doc.py scan   project.json out.mp4    length, loudness, black, frozen parts, flicker
  python doc.py srt    project.json [out.srt]  subtitles from the lines
  python doc.py thumb  project.json            the picture described under "thumb" (one, or a list of them) -> thumb.jpg / thumb1.jpg, thumb2.jpg (1280x720)
  python doc.py join   film.mp4 ch1/project.json ch2/project.json ...   chapters into one film (+ film.srt, chapter times)

Needs: ffmpeg, python3, pip install numpy scipy opencv-python-headless pillow
"""
import glob, hashlib, json, os, re, subprocess, sys, time, wave
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, fftconvolve, oaconvolve, sosfilt

Q = 2 / 3 if "--draft" in sys.argv or os.environ.get("DOC_DRAFT") else 1.   # draft: the whole film at 1280x720, about 3 times faster; project numbers stay in 1920x1080
W, H, SR = round(1920 * Q), round(1080 * Q), 48000
# lum: average brightness (0-1) wanted for normal shots / gam: >1 darker mid-tones / sat: colour / vig: dark corners / grain / shade: how dark the foot of the picture gets behind captions
TONES = {
    "dark":     dict(lum=(.05, .24), gam=1.35, gain=.95, sat=.82, vig=.45, grain=.030, shade=.65, black=(.006, .010, .017)),
    "low":      dict(lum=(.10, .34), gam=1.18, gain=1.0, sat=.90, vig=.34, grain=.024, shade=.58, black=(.006, .008, .012)),
    "balanced": dict(lum=(.18, .48), gam=1.04, gain=1.0, sat=.98, vig=.22, grain=.016, shade=.50, black=(.004, .004, .006)),
    "bright":   dict(lum=(.30, .66), gam=.94,  gain=1.03, sat=1.05, vig=.10, grain=.008, shade=.28, black=(0, 0, 0)),
}
yy, xx = np.mgrid[0:H, 0:W].astype("float32")
rad = ((xx / W - .5) * 2) ** 2 * .75 + ((yy / H - .5) * 2) ** 2 * .8
smooth = lambda x: (lambda q: q * q * (3 - 2 * q))(np.clip(x, 0., 1.))
lerp = lambda a, b, x: a + (b - a) * x
run = lambda *c: subprocess.run(c, capture_output=True, text=True, stdin=subprocess.DEVNULL)


def duration(p):
    r = run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p).stdout.strip()
    return float(r) if r and r != "N/A" else 0.


def japanese_font(want=None):
    """The first bold gothic on this machine that really has the characters (fc-match alone can answer with a Latin font)."""
    fs = [want] if want else []; near = os.path.dirname(os.path.abspath(__file__))
    for d in (".", near): fs += sorted(glob.glob(d + "/fonts/*.[ot]t[fc]"))
    L = [q.split(":")[0].strip() for q in run("fc-list", ":lang=ja", "file").stdout.splitlines()]
    fs += [q for k in ("NotoSansCJK-Bold", "NotoSansJP-Bold", "NotoSansJP", "NotoSansCJK", "BIZUDGothic-Bold", "Hiragino", "ipaexg", "ipag") for q in L if k.lower() in os.path.basename(q).lower()]
    for f in fs:
        if os.path.exists(f):
            t = ImageFont.truetype(f, 40)
            if bytes(t.getmask("語")) != bytes(t.getmask("\U0010fffe")) and bytes(t.getmask("語")) != bytes(t.getmask("題")): return f
    raise SystemExit("日本語の書体がない。fonts/ に NotoSansJP-Bold.ttf を置く（仕様書の「準備」）")


# flat pictures (maps, charts): paper, land/bars, lines, ink, accent
PAPER = {"dark": ((13, 16, 21), (52, 60, 70), (88, 98, 110), (236, 231, 220), (226, 168, 74)), "low": ((22, 27, 34), (66, 76, 88), (104, 116, 128), (240, 236, 226), (232, 170, 72)),
         "balanced": ((226, 223, 213), (190, 187, 174), (142, 140, 128), (34, 36, 40), (188, 74, 38)), "bright": ((244, 243, 237), (206, 214, 206), (154, 164, 156), (28, 34, 40), (206, 82, 36))}


class Project:
    def __init__(s, path):
        s.path = os.path.abspath(path); s.dir = os.path.dirname(s.path); os.chdir(s.dir)
        s.d = json.load(open(s.path, encoding="utf8")); d = s.d
        s.fps = d.get("fps", 24); s.box = d.get("letterbox", 0); s.rate = d.get("voice_rate", 1.0)
        s.tone_name = d.get("tone", "low"); s.lines = d["lines"]; s.shots = d["shots"]
        s.at, s.end, t = {}, {}, 0.
        for l in s.lines:                                     # the voice is the clock. take = the reader's own pause (split writes it), hold = room added to it; without a take, gap
            l["ss"] = l.get("ss", 0.); l["to"] = l.get("to") or (duration(l["file"]) if l.get("file") and os.path.exists(l["file"]) else l["ss"] + len(re.sub(r"[\s、。…「」]", "", l["text"])) / 6.5)
            t += l["take"] / s.rate + l.get("hold", 0) if "take" in l else l.get("gap", .8); s.at[l["id"]] = t; t += (l["to"] - l["ss"]) / s.rate; s.end[l["id"]] = t
        s.total = s.T(d["total"]) if "total" in d else t + d.get("tail", 2.5)
        for i, h in enumerate(s.shots):
            h["a"] = s.T(h.get("from", 0)); h.setdefault("id", f"s{i+1}")
        for i, h in enumerate(s.shots): h["b"] = s.shots[i + 1]["a"] if i + 1 < len(s.shots) else s.total
        s.font = (d["font"] if d.get("lang", "ja") != "ja" else japanese_font(d.get("font")))
        s.cache = {}

    def T(s, e):
        """12.5 | "a3" (start of line a3) | "a3.end" | "a3-0.4" | "a3.end+0.6" | "end" """
        if isinstance(e, (int, float)): return float(e)
        m = re.fullmatch(r"\s*([A-Za-z_]\w*?)?(\.end)?\s*([+-]\s*[\d.]+)?\s*", e)
        if not m or (m[1] and m[1] != "end" and m[1] not in s.at): raise SystemExit(f"時刻が読めません: {e!r}")
        base = 0. if not m[1] else s.total if m[1] == "end" else (s.end if m[2] else s.at)[m[1]]
        return base + (float(m[3].replace(" ", "")) if m[3] else 0.)

    # ---------- pictures ----------
    def keep(s, k, v):
        """A long film has hundreds of pictures: hold only the last few in memory."""
        s.cache[k] = v; old = [q for q in s.cache if str(q).startswith("img:")]
        for q in old[:-4]: del s.cache[q]
        return v

    def clip(s, h, t):
        p, rate, off = h["src"], h.get("rate", 1), h.get("off", 0); need = round((h["b"] - h["a"]) * rate + 1, 2)
        if not os.path.exists(p): raise SystemExit(f"映像がありません: {p}")
        key = hashlib.md5(f"{os.path.abspath(p)}{s.fps}{off}{int(need) + 1}{os.path.getmtime(p)}{W}".encode()).hexdigest()[:12]; d = f".cache/{key}"
        if key not in s.cache:
            if not os.path.exists(f"{d}/done"):
                os.makedirs(d, exist_ok=True); subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(off), "-t", str(int(need) + 1), "-i", p, "-vf", f"fps={s.fps},scale='trunc(min(iw*if(sar,sar,1),{W})/2)*2':'trunc(ow/dar/2)*2',setsar=1", "-q:v", "2", f"{d}/%05d.jpg"], check=True); open(f"{d}/done", "w").close()
            s.cache[key] = sorted(glob.glob(f"{d}/*.jpg"))
        fs = s.cache[key]
        if not fs: raise SystemExit(f"{h['id']}: {off}秒から先の映像がない（{p}）")
        j = min(max(t * s.fps * rate, 0), len(fs) - 1); a = int(j); r = j - a if rate < 1 else 0
        g = lambda q: cv2.imread(fs[min(q, len(fs) - 1)])[:, :, ::-1].astype("float32") / 255
        return g(a) if r < .05 else g(a) * (1 - r) + g(a + 1) * r

    def image(s, p):
        if "img:" + p not in s.cache:
            a = cv2.imread(p)
            if a is None: raise SystemExit(f"画像が開けません: {p}")
            m = max(a.shape[:2]); a = cv2.resize(a, None, fx=5200 * Q / m, fy=5200 * Q / m, interpolation=cv2.INTER_AREA) if m > 5200 * Q else a
            s.keep("img:" + p, a[:, :, ::-1].astype("float32") / 255)
        return s.cache["img:" + p]

    def cover(s, a, z, cx, cy):
        h, w = a.shape[:2]; h2 = H - 2 * s.box; k = max(W / w, h2 / h) * z
        x = np.clip(cx * w * k, W / 2, w * k - W / 2); y = np.clip(cy * h * k, h2 / 2, h * k - h2 / 2)
        if k < .5: f = max(k * 1.2, .05); a = cv2.resize(a, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); k /= f
        return np.clip(cv2.warpAffine(a, np.float32([[k, 0, W / 2 - x], [0, k, H / 2 - y]]), (W, H), flags=cv2.INTER_CUBIC if k > 1 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), 0, 1)

    def travel(s, h, t):
        """One photograph shown like a scene: views = [[when, x, y, zoom], ...]. It rests on each view (still creeping in), then glides to the next."""
        V = [(s.T(q[0]) if i else h["a"], *q[1:4]) for i, q in enumerate(h["views"])]; x, y, z = V[0][1:]; mv = h.get("glide", 1.8)
        for a, x1, y1, z1 in V[1:]: e = float(smooth((t - a) / mv)); x, y, z = lerp(x, x1, e), lerp(y, y1, e), z * (z1 / z) ** e
        return z * (1 + h.get("creep", .016) * (t - h["a"])), x, y

    def gate(s, a, h, t):
        """Old 4:3 film shown whole, as film: nothing cropped off, a hair of gate weave, its own dark blur behind."""
        ih, iw = a.shape[:2]; k = H * h.get("fill", 1.) / ih; w = iw * k; j = np.random.default_rng(int(t * 12) + 5).normal(0, .35 * Q, 2); M = np.float32([[k, 0, (W - w) / 2 + j[0]], [0, k, (H - ih * k) / 2 + j[1]]])
        b = cv2.resize(cv2.GaussianBlur(cv2.resize(a, (64, 36), interpolation=cv2.INTER_AREA), (0, 0), 3), (W, H), interpolation=cv2.INTER_CUBIC) * h.get("around", .10); im = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_CUBIC if k > 1 else cv2.INTER_AREA)
        m = np.clip(np.minimum(np.minimum(xx - (W - w) / 2, (W + w) / 2 - xx), np.minimum(yy - (H - ih * k) / 2, (H + ih * k) / 2 - yy) + (99 if h.get("fill", 1.) >= 1 else 0)) / (7 * Q), 0, 1)[..., None]; return np.clip(b * (1 - m) + im * m, 0, 1)

    def depth(s, h, k, e):
        """A photograph with depth: the person (cut out beforehand by cut.py) comes forward faster than the room behind."""
        key = "cut:" + h["depth"]
        if key not in s.cache:
            f = cv2.imread(h["depth"] + "_fg.png", -1)
            if f is None: raise SystemExit(f"切り抜きがありません: {h['depth']}")
            f = f[:, :, [2, 1, 0, 3]].astype("float32") / 255; f[..., :3] *= f[..., 3:]; s.keep(key, f)
        f = s.cache[key]; b = s.image(h["depth"] + "_bg.jpg"); z, x, y = h.get("frame", [1.08, .5, .5]); dx, dy = h.get("drift", [.012, .0]); u = smooth(e) * .5 + e * .5; near, far = h.get("near_rate", .055), h.get("far_rate", .015)
        def put(a, zz, cx, cy):
            ih, iw = a.shape[:2]; q = max(W / iw, H / ih) * zz; X = np.clip(cx * iw * q, W / 2, iw * q - W / 2); Y = np.clip(cy * ih * q, H / 2, ih * q - H / 2); return cv2.warpAffine(a, np.float32([[q, 0, W / 2 - X], [0, q, H / 2 - Y]]), (W, H), flags=cv2.INTER_AREA if q < 1 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        bg = put(b, z * (1 + far * u), x + dx * u, y + dy * u); bg = cv2.GaussianBlur(bg, (0, 0), h.get("soft", 2.2) * Q); fg = put(f, z * (1 + near * u), x - dx * u, y - dy * u).clip(0, 1); return np.clip(bg * (1 - fg[..., 3:]) + fg[..., :3], 0, 1)

    def framed(s, a, h, k, L):
        """An old photograph as an object: whole, pale border, on a dark ground with a slow patch of light."""
        ih, iw = a.shape[:2]; q = min(H * h.get("framed", .84) / ih, W * .76 / iw) * (1 + .0045 * k); w, hh = iw * q, ih * q; x0, y0 = (W - w) / 2, (H - hh) / 2; e = 9 * Q
        g = np.float32([.052, .046, .042]) + np.float32([.075, .055, .036]) * np.exp(-((xx / W - .12 - .22 * k / max(L, 1)) / .2) ** 2)[..., None]
        ins = lambda m, o=0: np.clip(np.minimum(np.minimum(xx - x0 - o + m, x0 + w - xx + o + m), np.minimum(yy - y0 - o + m, y0 + hh - yy + o + m)) + .5, 0, 1)
        sh = cv2.resize(cv2.GaussianBlur(cv2.resize(ins(e, 12 * Q), (W // 4, H // 4)), (0, 0), 6 * Q), (W, H)); g = g * (1 - .6 * sh)[..., None]; bd = ins(e)[..., None]; g = g * (1 - bd) + np.float32([.80, .77, .70]) * bd
        im = cv2.warpAffine(a, np.float32([[q, 0, x0], [0, q, y0]]), (W, H), flags=cv2.INTER_AREA); m = ins(0)[..., None]; return np.clip(g * (1 - m) + im * m, 0, 1)

    def marked(s, h, t):
        """The paper with a marker line drawn under our eyes: mark = [x0, y0, x1, y1] (0-1), mark_at, mark_sec."""
        a = s.image(h["src"])
        if not h.get("mark"): return a
        ph, pw = a.shape[:2]; rows = h["mark"] if isinstance(h["mark"][0], list) else [h["mark"]]; u = np.clip((t - s.T(h["mark_at"])) / h.get("mark_sec", .9), 0, 1) * len(rows)
        if u <= 0: return a
        a = a.copy()
        for i, (x0, y0, x1, y1) in enumerate(rows):
            v = float(smooth(np.clip(u - i, 0, 1)))
            if v > 0: a[int(y0 * ph):int(y1 * ph), int(x0 * pw):int(lerp(x0, x1, v) * pw)] *= np.float32(h.get("mark_color", [1., .86, .36]))
        return a

    def page(s, h, t):
        """A document: the camera travels from view to view; the passage in focus stays sharp, the rest falls away."""
        a = s.marked(h, t); a = 1 - a if h.get("invert") else a; ph, pw = a.shape[:2]
        v0, v1 = h.get("view0", [.5, .5, 1.15]), h.get("view1", h.get("view0", [.5, .5, 1.15])); m0, m1 = (s.T(q) for q in h.get("move", [h["a"], h["b"]]))
        def view(q): e = smooth((q - m0) / max(m1 - m0, .01)); e = smooth(e) if h.get("snap") else e; c = [lerp(p, r, e) for p, r in zip(v0, v1)]; c[2] *= 1 - .012 * (q - h["a"]); return c
        d = view(t + .02), view(t - .02); sp = np.hypot((d[0][0] - d[1][0]) * W / d[0][2], (d[0][1] - d[1][1]) * ph / pw * W / d[0][2]); n = int(np.clip(sp / 3, 1, 16)); acc = 0
        for i in range(n):
            cx, cy, w = view(t + ((i + .5) / n - .5) / s.fps * .8); k = W / (w * pw)
            acc = acc + cv2.warpAffine(a, np.float32([[k, 0, W / 2 - cx * pw * k], [0, k, H / 2 - cy * ph * k]]), (W, H), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC, borderValue=(0, 0, 0) if h.get("invert") else (.10, .095, .085))
        a = np.clip(acc / n, 0, 1)
        if "focus" in h:
            g = float(smooth((t - s.T(h.get("focus_at", h["a"]))) / .7)); cx, cy, w = view(t); k = W / (w * pw); x0, y0, x1, y1 = h["focus"]
            X = lambda q: W / 2 + (q - cx) * pw * k; Y = lambda q: H / 2 + (q - cy) * ph * k
            out = np.clip(np.maximum(np.maximum(X(x0) - xx, xx - X(x1)), np.maximum(Y(y0) - yy, yy - Y(y1))) / 70, 0, 1)[..., None] * g
            a = (a * (1 - out) + cv2.GaussianBlur(a, (0, 0), 6 * Q) * out) * (1 - h.get("drop", .55) * out)
        return a

    def flat(s, h, t):
        """A map or a chart, drawn to order: the still part once, the moving part every frame."""
        bg, fill, line, ink, acc = PAPER[h.get("tone", s.tone_name)]; key = "flat" + h["id"]; e = float(smooth((t - s.T(h.get("grow_at", h["a"] + .3))) / h.get("grow", 1.6))); F = lambda z: ImageFont.truetype(s.font, max(8, round(z * Q)))
        if h["kind"] == "map":                                # box = [west, south, east, north]; needs a GeoJSON of the land (Natural Earth, public domain)
            w0, s0, e0, n0 = h["box"]; q = np.cos(np.radians((s0 + n0) / 2)); k = min(W / ((e0 - w0) * q), H / (n0 - s0)) * .94; P = lambda lo, la: (W / 2 + (lo - (w0 + e0) / 2) * q * k, H / 2 - (la - (s0 + n0) / 2) * k)
            if key not in s.cache:
                im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im); g = json.load(open(h["geo"], encoding="utf8"))
                for f in g["features"]:
                    G = f["geometry"]
                    for poly in ([G["coordinates"]] if G["type"] == "Polygon" else G["coordinates"] if G["type"] == "MultiPolygon" else []):
                        pts = [P(*c[:2]) for c in poly[0]]
                        if max(x for x, _ in pts) > 0 and min(x for x, _ in pts) < W: d.polygon(pts, fill=fill); d.line(pts + pts[:1], fill=line, width=2)
                s.cache[key] = im
            im = s.cache[key].copy(); d = ImageDraw.Draw(im); pts = h.get("points", [])
            if h.get("route"):
                R = [P(*c) for c in h["route"]]; L = np.cumsum([0] + [np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(R, R[1:])]); D = L[-1] * e; out = [R[0]]
                for i in range(1, len(R)):
                    if L[i] <= D: out.append(R[i])
                    else: u = (D - L[i - 1]) / max(L[i] - L[i - 1], 1e-6); out.append((lerp(R[i - 1][0], R[i][0], u), lerp(R[i - 1][1], R[i][1], u))); break
                if len(out) > 1: d.line(out, fill=acc, width=7, joint="curve")
            for p in pts:                                     # {"at": [lon, lat], "name": "...", "from": time, "side": "left"}
                if t < s.T(p.get("from", h["a"])): continue
                x, y = P(*p["at"]); d.ellipse((x - 11, y - 11, x + 11, y + 11), fill=acc, outline=ink, width=3); d.text((x + (-24 if p.get("side") == "left" else 24), y), p["name"], font=F(p.get("size", 38)), fill=ink, anchor="rm" if p.get("side") == "left" else "lm", stroke_width=5, stroke_fill=bg)
        else:                                                 # chart: bars or line. data = [[label, value], ...]
            D = h["data"]; V = [v for _, v in D]; lo, hi = h.get("range", [min(0, min(V)), max(V) * 1.12]); x0, x1, y0, y1 = 220 * Q, W - 220 * Q, H - 300 * Q, 250 * Q; Y = lambda v: y0 - (v - lo) / (hi - lo) * (y0 - y1); im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im); n = len(D); hot = h.get("hot", []); fmt = h.get("format", "{:,g}")
            d.text((x0, 120 * Q), h["title"], font=F(46), fill=ink, anchor="lm"); d.text((x0, 180 * Q), h.get("unit", ""), font=F(28), fill=tuple((a + 2 * b) // 3 for a, b in zip(line, ink)), anchor="lm"); d.line((x0, Y(lo), x1, Y(lo)), fill=line, width=3)
            if h.get("style", "bars") == "bars":
                c = (x1 - x0) / n
                for i, (a, v) in enumerate(D):
                    u = float(np.clip(e * (1 + .12 * n) - .12 * i, 0, 1)); X = x0 + c * (i + .5); on = i in hot or not hot
                    d.rectangle((X - c * .31, min(Y(lerp(lo, v, u)), Y(lo) - 1), X + c * .31, Y(lo)), fill=acc if on else fill); d.text((X, Y(lo) + 34 * Q), str(a), font=F(30), fill=ink, anchor="mm")
                    if u > .95: d.text((X, Y(v) - 30 * Q), fmt.format(v), font=F(40 if on else 32), fill=ink, anchor="mm")
            else:
                X = lambda i: lerp(x0 + 30, x1 - 90, i / max(n - 1, 1)); m = e * (n - 1); j = int(m); pts = [(X(i), Y(V[i])) for i in range(j + 1)]
                if j < n - 1: pts.append((X(m), Y(lerp(V[j], V[j + 1], m - j))))
                if len(pts) > 1: d.line(pts, fill=acc, width=8, joint="curve")
                d.ellipse((pts[-1][0] - 11, pts[-1][1] - 11, pts[-1][0] + 11, pts[-1][1] + 11), fill=acc)
                for i in range(0, n, max(1, -(-n // 9))): d.text((X(i), Y(lo) + 34 * Q), str(D[i][0]), font=F(28), fill=ink, anchor="mm")
                for i in (hot or [n - 1]):
                    if m >= i - .01: d.text((X(i), Y(V[i]) - 40 * Q), fmt.format(V[i]), font=F(42), fill=ink, anchor="mm", stroke_width=5, stroke_fill=bg)
        return np.asarray(im).astype("float32") / 255

    def under(s, h):
        """Where the marked passage of a desk shot ends on screen: centre x, lowest y (0-1080), found over the whole time its translation is up."""
        key = "under" + h["id"]
        if key not in s.cache:
            a = s.image(h["src"]); ar = a.shape[0] / a.shape[1]; x0, y0, x1, y1 = h["focus"]; fx, fy = (x0 + x1) / 2, (y0 + y1) / 2 * ar; L = max(h["b"] - h["a"], .01); side = h.get("side", -1); d = max((x1 - x0) * h.get("room", 1.5), h.get("near", .32)); m = h.get("under") or h.get("mark") or h["focus"]; m = m if isinstance(m[0], list) else [m]; P = []
            for t in np.linspace(s.T(h["scrim"]), h["b"], 6):
                e = float(smooth((t - h["a"]) / L)); C = np.float64([fx + side * d * (.16 - .06 * e), fy + d * (.86 - .14 * e), -d * (1.42 - .30 * e)]); T_ = np.float64([fx, fy + .04 * d, 0]); f = T_ - C; f /= np.linalg.norm(f); up = np.float64([.036 * -side, -1, 0]); R = np.cross(f, up); R *= np.sign(R[0]) / np.linalg.norm(R); U = np.cross(R, f); U *= np.sign(U @ up)
                F = W / 2 / np.tan(np.radians(18)); M = np.float64([[F, 0, W / 2], [0, F, H / 2], [0, 0, 1]]) @ np.stack([R, -U, f]); M = np.stack([M[:, 0], M[:, 1], -M @ C], 1)
                for r in m:
                    for x in (r[0], r[2]): q = M @ np.float64([x, r[3] * ar, 1]); P.append((q[0] / q[2] / Q, q[1] / q[2] / Q))
            X = [min(max(x, 0), 1920) for x, _ in P]; s.cache[key] = ((min(X) + max(X)) / 2, max(y for _, y in P), max(X) - min(X))
        return s.cache[key]

    def desk(s, h, t):
        """The paper lies on a desk: a low camera leans in, window light creeps up to the passage, focus finds it. Nothing slides."""
        a = s.marked(h, t); ph, pw = a.shape[:2]; x0, y0, x1, y1 = h["focus"]; ar = ph / pw; fx, fy = (x0 + x1) / 2, (y0 + y1) / 2 * ar; k = t - h["a"]; L = max(h["b"] - h["a"], .01)
        go = s.T(h.get("focus_at", h["a"] + 1.2)) - h["a"]; e = float(smooth(k / L)); r = 1. if h.get("lit") else float(smooth((k - max(go - 1.6, 0)) / 1.6)); side = h.get("side", -1); d = max((x1 - x0) * h.get("room", 1.5), h.get("near", .32))
        C = np.float64([fx + side * d * (.16 - .06 * e), fy + d * (.86 - .14 * e), -d * (1.42 - .30 * e)]); T_ = np.float64([fx, fy + .04 * d, 0]); f = T_ - C; f /= np.linalg.norm(f); up = np.float64([.036 * -side, -1, 0]); R = np.cross(f, up); R *= np.sign(R[0]) / np.linalg.norm(R); U = np.cross(R, f); U *= np.sign(U @ up)
        F = W / 2 / np.tan(np.radians(18)); M = np.float64([[F, 0, W / 2], [0, F, H / 2], [0, 0, 1]]) @ np.stack([R, -U, f]); M = np.stack([M[:, 0], M[:, 1], -M @ C], 1); q = np.stack([xx, yy, np.ones_like(xx)], -1) @ np.linalg.inv(M).T.astype("float32"); X, Y, dist = q[..., 0] / q[..., 2], q[..., 1] / q[..., 2], 1 / np.abs(q[..., 2])
        im = cv2.warpPerspective(a, M @ np.diag([1 / pw, 1 / pw, 1.]), (W, H), flags=cv2.INTER_AREA, borderValue=(.03, .028, .025)) * .84; at = lambda y: float((M @ np.float64([fx, y, 1]))[2])
        coc = np.clip(np.abs(1 - at(fy + .45 * d * (1 - r)) / dist) * 105, 0, 26); V = [0, 2.2, 5, 10, 18, 26]; out = 0; out = np.zeros_like(im)          # shallow focus, travelling to the passage
        cl, ch = float(coc.min()), float(coc.max()); small = cv2.resize(im, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
        for i, v in enumerate(V):
            if (i and V[i - 1] >= ch) or (i + 1 < len(V) and V[i + 1] <= cl): continue          # nothing in the picture is this blurred
            bl = im if not v else cv2.GaussianBlur(im, (0, 0), v * Q) if v < 6 else cv2.resize(cv2.GaussianBlur(small, (0, 0), v * Q / 4), (W, H), interpolation=cv2.INTER_CUBIC)
            wt = np.minimum(np.clip((coc - V[i - 1]) / (v - V[i - 1]), 0, 1) if i else np.float32(1), np.clip((V[i + 1] - coc) / (V[i + 1] - v), 0, 1) if i + 1 < len(V) else np.float32(1)).astype("float32"); out = out + bl * wt[..., None]
        v = (X * .41 * -side + Y * .91 + k * .010 - fy * .91 - fx * .41 * -side) / (.62 * d) + .5; bars = smooth((.62 - np.abs(v % 1 - .5) * 2) / .22 + .5); g = np.exp(-(((Y - fy) - (1 - r) * .8 * d) / (.36 * d)) ** 2) * (.42 + .58 * bars) * (1. if h.get("lit") else min(1., k / .6 + .15))
        lit = r * np.exp(-((X - fx) / (.62 * (x1 - x0) + .05)) ** 4 - ((Y - fy) / (.9 * (y1 - y0) * ar + .012)) ** 4) * .85; g = np.maximum(g, lit)[..., None]; out = out * g * np.float32(h.get("light_color", [1.05, .96, .82])) + out * np.float32([.022, .030, .044]); 
        if h.get("scrim"): out = out * (1 - float(smooth((t - s.T(h["scrim"])) / .7)) * .95 * smooth((yy / Q - s.under(h)[1] - 6) / 62))[..., None].astype("float32")          # the paper below the passage sinks into shadow: room for the translation
        return np.clip(out + cv2.resize(cv2.GaussianBlur(cv2.resize(np.clip(out - .5, 0, 1), (W // 8, H // 8), interpolation=cv2.INTER_AREA), (0, 0), 28 * Q / 8), (W, H)) * .45, 0, 1)

    def picture(s, h, t):
        k, e = t - h["a"], (t - h["a"]) / max(h["b"] - h["a"], .01); kind = h["kind"]; c = h.get("cam", {}); g = lambda n, d: (lambda v: lerp(v[0], v[-1], smooth(e)))(np.atleast_1d(c.get(n, d)))
        T_ = dict(TONES[h.get("tone", s.tone_name)]); T_.update(h.get("grade", {}))
        if kind in ("map", "chart"): im = s.flat(h, t); raw = True; T_["vig"] *= .4
        elif kind in ("black", "title"): im = np.zeros((H, W, 3), "float32"); im += np.float32(h.get("bg", [0, 0, 0])); raw = True
        else:
            raw = False
            if kind == "clip": im = s.gate(s.clip(h, k), h, t) if h.get("fit") == "gate" else s.cover(s.clip(h, k), g("z", [1.02, 1.07]), g("x", .5), g("y", .5))
            elif kind == "photo" and h.get("depth"): im = s.depth(h, k, e)
            elif kind == "photo" and h.get("framed"): im = s.framed(s.image(h["src"]), h, k, h["b"] - h["a"])
            elif kind == "photo": im = s.cover(s.image(h["src"]), *(s.travel(h, t) if h.get("views") else (g("z", [1.0, 1.08]), g("x", .5), g("y", .5))))
            elif kind == "frames": fs = s.cache.setdefault(h["src"], sorted(glob.glob(h["src"]))); im = s.cover(cv2.imread(fs[min(int(k * s.fps), len(fs) - 1)])[:, :, ::-1].astype("float32") / 255, g("z", 1.), g("x", .5), g("y", .5))
            elif kind == "page": im = s.desk(h, t) if h.get("desk") else s.page(h, t)
            else: raise SystemExit(f"知らない kind: {kind}")
            y = im @ np.float32([.3, .59, .11]); look = h.get("look", "color")
            im = y[..., None] * np.float32(h.get("tint", [1.02, .98, .91])) if look == "bw" else np.clip(y[..., None] + (im - y[..., None]) * T_["sat"], 0, 1)
            im = np.clip(im, 0, 1) ** T_["gam"] * T_["gain"]
            if h.get("light"):                               # one pool of light: [x, y, radius] in 0-1
                lx, ly, r = h["light"]; im = im * (.14 + .86 * np.exp(-(((xx / W - lx) * 1.5) ** 2 + (yy / H - ly) ** 2) / r ** 2))[..., None]
        if not raw:
            if h.get("text"):
                top = any(x.get("y", 900) < 1080 * .4 for x in h["text"]); foot = any(x.get("y", 900) > 1080 * .55 for x in h["text"]); sh = h.get("shade", T_["shade"])
                if foot: im = im * (1 - sh * smooth((yy / H - .58) / .2))[..., None]
                if top: im = im * (1 - sh * smooth((.42 - yy / H) / .2))[..., None]
            hi = cv2.resize(np.clip(im - .6, 0, 1), (W // 8, H // 8), interpolation=cv2.INTER_AREA); im = 1 - (1 - np.clip(im, 0, 1)) * (1 - np.clip(cv2.resize(cv2.GaussianBlur(hi, (0, 0), 12 * Q), (W, H)) * .7, 0, 1))
        f0, f1 = (h.get("fade", [0, 0]) + [0])[:2]
        if f0: im = im * float(smooth(k / f0))
        if f1: im = im * float(smooth((h["b"] - t) / f1))
        im = im * (1 - T_["vig"] * np.clip(rad - .25, 0, 1.3) ** 1.2)[..., None]; l = im @ np.float32([.3, .59, .11]); im = im + np.float32(T_["black"]) * (1 - l)[..., None]
        rng = np.random.default_rng(int(t * s.fps) + 7); n = cv2.resize(rng.standard_normal((H // 2, W // 2), "float32"), (W, H), interpolation=cv2.INTER_LINEAR) * 1.5
        return im + (n * T_["grain"] * (.25 + np.sqrt(np.clip(l, 0, 1)) * (1 - .5 * l)))[..., None]

    def texts(s, h):
        for x in h.get("text", []):
            a = s.T(x["at"]) if "at" in x else h["a"] + .15; yield x, a, s.T(x["to"]) if "to" in x else h["b"]

    def frame(s, n):
        t = n / s.fps; h = next((q for q in s.shots if q["a"] <= t < q["b"]), s.shots[-1]); im = s.picture(h, t); lay = None
        i = s.shots.index(h); x = h.get("dissolve", s.d.get("dissolve", 0)); o = s.shots[i - 1] if i else None         # soft change: the old picture keeps moving under the new one
        if o and x and t < h["a"] + x and o["kind"] not in ("black", "title") and h["kind"] not in ("black", "title"): im = lerp(s.picture(o, t), im, float(smooth((t - h["a"]) / x)))
        burn = [(dict(s=row, y=s.d.get("burn_y", 950) - 58 * (len(q.split("\n")) - 1 - i), size=44, align="center"), a, b) for a, b, q in (s.cues() if s.d.get("burn") else []) if a - .1 <= t < b for i, row in enumerate(q.split("\n"))]
        for x, a, b in list(s.texts(h)) + burn:
            al = float((1. if x.get("stay") else smooth((t - a) / .4)) * smooth((b - t) / .25)) * x.get("alpha", 1.)
            if al <= .01: continue
            if lay is None: lay = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(lay)
            if "under" in x:
                ux, uy, uw = s.under(h); x = {**x, "y": uy + x["under"], "x": 960 if uw > 900 else ux, "align": "center"}; half = ImageDraw.Draw(Image.new("L", (4, 4))).textlength(x["s"], font=ImageFont.truetype(x.get("font", s.font), x["size"])) / 2 + len(x["s"]) * x.get("space", 1) / 2; x["x"] = min(max(x["x"], 120 + half), 1800 - half)
            z = round(x.get("size", 30) * Q); f = ImageFont.truetype(x.get("font", s.font), z); sp = x.get("space", 1) * Q; flat = h["kind"] in ("map", "chart"); col = tuple(x.get("color", PAPER[h.get("tone", s.tone_name)][3] if flat else [238, 233, 222])); roman = not re.search("[ぁ-龥]", x["s"]); w = (d.textlength(x["s"], font=f) if roman else sum(d.textlength(c, font=f) + sp for c in x["s"]) - sp)
            X = {"left": x.get("x", 120) * Q, "right": x.get("x", 1800) * Q - w, "center": x.get("x", 960) * Q - w / 2}[x.get("align", "left")]
            if roman: d.text((X, x.get("y", 900) * Q), x["s"], font=f, fill=col + (int(255 * al),))
            for c in "" if roman else x["s"]: d.text((X, x.get("y", 900) * Q), c, font=f, fill=col + (int(255 * al),)); X += d.textlength(c, font=f) + sp
        if lay is not None:
            q = np.asarray(lay).astype("float32") / 255; al = q[..., 3:]; lite = (q[..., :3] @ np.float32([.3, .59, .11]) > .4)[..., None]; im = im if h["kind"] in ("map", "chart") else im * (1 - np.clip(np.maximum(cv2.GaussianBlur(al * lite, (0, 0), 7 * Q) * .85, cv2.GaussianBlur(al * lite, (0, 0), 24 * Q) * 1.7), 0, .82)[..., None]); im = im * (1 - al) + q[..., :3] * al
        if s.box: im[:s.box] = 0; im[-s.box:] = 0
        return (np.clip(im, 0, 1) * 255 + np.random.default_rng(n).random(im.shape, "float32") - .5).round().clip(0, 255).astype("uint8")

    # ---------- sound ----------
    def groups(s, N):
        """cuts the film near every 30 s where a shot starts; a part is made again only when something in it changed"""
        S = s.shots; cut = sorted({0} | {next((i for i, h in enumerate(S) if h["a"] >= 30 * k), 0) for k in range(1, int(s.total // 30) + 1)}); cut = [i for i in cut if not i or S[i]["a"] * s.fps < N - 1]; G = []; first = lambda i: int(-(-S[i]["a"] * s.fps // 1)) if i else 0
        base = [Q, hashlib.md5(open(__file__, "rb").read()).hexdigest(), {k: v for k, v in s.d.items() if k not in ("lines", "shots", "sound", "thumb")}]
        for i, j in zip(cut, cut[1:] + [len(S)]):
            a, b = first(i), min(N, first(j)) if j < len(S) else N; near = [{x: v for x, v in h.items() if x not in ("id", "credit", "again", "role")} for h in S[max(i - 1, 0):j]]
            m = [os.path.getmtime(h["src"]) for h in near if h.get("src") and os.path.exists(h["src"])]; at = {x: round(v, 3) for x, v in s.at.items() if S[i]["a"] - 30 < v < S[j - 1]["b"] + 30}
            G.append((a, b, ".parts/" + hashlib.md5(json.dumps([base, near, a, b, m, at], sort_keys=True, ensure_ascii=False, default=str).encode()).hexdigest()[:12] + ".mp4"))
        return G

    def mix(s, out="mix.wav"):
        N = int(s.total * SR); t = np.arange(N) / SR; snd = s.d.get("sound", {}); rng = np.random.default_rng(3)
        def raw(p, ss=0, to=None, af="anull"):
            if not os.path.exists(p): raise SystemExit(f"音のファイルがありません: {p}")
            r = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(ss)] + (["-to", str(to)] if to else []) + ["-i", p, "-af", af, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True); return np.frombuffer(r.stdout, "float32").copy()
        def filt(x, lo=None, hi=None):
            if lo: x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x)
            return sosfilt(butter(2, hi, "low", fs=SR, output="sos"), x) if hi else x
        def rev(x, sec, bright=2600, seed=1):
            n = int(sec * SR); r = np.random.default_rng(seed); ir = np.stack([filt(r.standard_normal(n), 90, bright) * np.exp(-np.arange(n) / SR * 6.9 / sec) for _ in "ab"], 1); ir /= np.sqrt((ir ** 2).sum(0)); ir = ir.astype("f4"); return np.stack([oaconvolve(x.astype("f4"), ir[:, c])[:N if len(x) == N else None] for c in (0, 1)], 1)
        def put(x, at): z = np.zeros(N); a = min(max(int(at * SR), 0), N); b = min(N, a + len(x)); z[a:b] = x[:b - a]; return z
        def lay(bus, x, at):                                  # add a short stereo sound to a bus
            a = int(at * SR); x = x[max(-a, 0):]; a = max(a, 0); n = min(len(x), N - a)
            if n > 0: bus[a:a + n] += x[:n]
        st = lambda x: np.stack([x, x], 1); lev = lambda x, db: x / (np.sqrt((x ** 2).mean()) + 1e-9) * 10 ** (db / 20)
        def env(n, f): e = np.ones(n); q = np.arange(n) / SR; return e * np.clip(q / max(f[0], .005), 0, 1) * np.clip((n / SR - q) / max(f[-1], .005), 0, 1)
        def place(kind, sec):                                 # wind / rain / sea, made here: write 「音は合成」 on real footage
            n = int(sec * SR); u = np.arange(n) / SR; w = rng.standard_normal(n); slow = lambda f, k: .5 + .5 * np.sin(2 * np.pi * f * u + k + 1.7 * np.sin(2 * np.pi * f * .37 * u))
            return filt(w, 120, 520) * (.35 + slow(.11, 0)) + filt(w, 500, 1300) * .35 * slow(.17, 2) ** 2 if kind == "wind" else filt(w, 900, 7000) * (.8 + .2 * slow(.2, 1)) if kind == "rain" else filt(w, 90, 2200) * (.12 + slow(.12, 0) ** 3) + filt(w, 2000, 6000) * .25 * slow(.12, -.6) ** 5
        dry, room = np.zeros(N), np.zeros(N)
        for l in s.lines:
            if l.get("file") and os.path.exists(l["file"]):
                x = put(raw(l["file"], l["ss"], l["to"], f"atempo={s.rate},highpass=f=70,afade=t=in:d=0.01"), s.at[l["id"]])
                if l.get("room"): room += x
                else: dry += x
        voice = st(dry) + rev(dry, .5, 3500) * .03 + st(filt(room, 110, 5200)) + rev(room, 1.5, 2600, 7) * .13; bed, mus = np.zeros((N, 2), "f4"), np.zeros((N, 2), "f4")
        for q in snd.get("amb", []):                          # the sound of a place
            x = filt(raw(q["src"], q.get("ss", 0), q.get("to")), q.get("lo", 80), q.get("hi", 7000)) if "src" in q else place(q["synth"], s.T(q.get("to", "end")) - s.T(q["at"])); x = lev(x, q.get("db", -36)) * env(len(x), q.get("fade", [.6, .8])); lay(bed, st(x), s.T(q["at"])); lay(bed, rev(x, .9) * .25, s.T(q["at"]))
        for q in snd.get("fx", []):                           # one thing making one sound
            if "src" in q: x = raw(q["src"], q.get("ss", 0), q.get("to"))
            else:
                n = int(.6 * SR); u = np.arange(n) / SR
                x = filt(rng.standard_normal(n), 350, q.get("hi", 2800)) * np.exp(-u / .08) if q["synth"] == "paper" else np.sin(2 * np.pi * (58 + 50 * np.exp(-u / .03)) * u) * np.exp(-u / .16)
            x = x / (np.abs(x).max() + 1e-9) * 10 ** (q.get("db", -20) / 20); lay(bed, st(x) * .7, s.T(q["at"])); lay(bed, rev(x, q.get("tail", .8), q.get("hi", 2800), 5) * .5, s.T(q["at"]))
        for q in snd.get("music", []):
            a, b = s.T(q.get("at", 0)), s.T(q.get("to", "end")); note = lambda n: 440 * 2 ** ((dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[n[0]] + n.count("#") - n[1:].count("b") + 12 * (int(n[-1]) + 1) - 69) / 12)
            if "src" in q:
                x = raw(q["src"], q.get("ss", 0), q.get("ss", 0) + b - a); ride = q.get("ride", snd.get("ride", 0))
                if ride: e = np.sqrt(uniform_filter1d(np.concatenate([x[:5 * SR][::-1], x, x[-5 * SR:][::-1]]).astype("f8") ** 2, 4 * SR).clip(0))[len(x[:5 * SR]):][:len(x)]; x = x * np.clip(np.sqrt((x ** 2).mean()) / (e + 1e-6), .3, 5) ** ride          # soft passages come up, loud ones down: a quiet opening does not vanish under the voice
                lay(mus, st(lev(x, q.get("db", -30)) * env(len(x), q.get("fade", [1.5, 2]))), a)
            elif q["synth"] == "pad":                         # a low held chord, close to strings
                a0 = max(a - .1, 0); T0 = t; t = t[int(a0 * SR):int(min(b + .1, s.total) * SR)] - 0; z = np.zeros(len(t))
                for n in q["notes"]: f = note(n); p = 2 * np.pi * np.cumsum(f * (1 + .003 * np.sin(2 * np.pi * 4.6 * t + f))) / SR; z += sum(np.sin(k * p) / k ** 1.7 for k in range(1, 6))
                e = np.clip((t - a) / q.get("fade", [2.5])[0], 0, 1) * np.clip((b - t) / max(q.get("fade", [2.5, 2.5])[-1], .01), 0, 1); w = (t >= a) & (t <= b); z = filt(z * e, 60, 1400); z *= 10 ** (q.get("db", -33) / 20) / (np.sqrt((z[w] ** 2).mean()) + 1e-9); lay(mus, (st(z) * .4 + rev(z, 1.9, 1700, 11)[:len(z)] * .9) * w[:, None], int(a0 * SR) / SR); t = T0
            else:                                             # piano: [[time, note, strength], ...]
                a0 = min(s.T(o[0]) for o in q["notes"]); z = np.zeros(int((max(s.T(o[0]) for o in q["notes"]) - a0 + 5.2) * SR))
                for at, n, g in q["notes"]:
                    f = note(n); m = int(5 * SR); u = np.arange(m) / SR; x = sum(np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * u) * np.exp(-u * (.55 + .42 * k) * (f / 220) ** .35) / k ** 1.55 for k in range(1, 8)); x[:192] *= np.linspace(0, 1, 192); i = int((s.T(at) - a0) * SR); z[i:i + m] += x[:len(z) - i] * g
                z = filt(z, 40, 3400) * 10 ** (q.get("db", -24) / 20); lay(mus, st(z) * .5, a0); lay(mus, rev(z, 2.6, 2600, 13) * .8, a0)
        air = rev(filt(rng.standard_normal(N), 90, 1100), .4, 1500, 17); air = air / air.std() * 10 ** (snd.get("room_db", -54) / 20); gate = np.ones(N)
        for a, b in snd.get("silence", []): gate[(t >= s.T(a)) & (t < s.T(b))] = 0           # true silence: everything but the voice
        gate = np.convolve(gate, np.ones(240) / 240, "same"); act = np.clip(np.convolve(np.abs(dry + room), np.ones(9600) / 9600, "same") * 14, 0, 1); duck = 1 - (1 - 10 ** (snd.get("duck_db", -6) / 20)) * act
        talk = np.abs(dry + room) > .02                       # music may never come nearer to the voice than music_under dB
        if talk.any() and np.abs(mus).max() > 0:
            vr = np.sqrt(((dry + room)[talk] ** 2).mean()); lv = np.sqrt(uniform_filter1d((mus.mean(1) * duck) ** 2, int(1.5 * SR), mode="constant").clip(0).max()); cap = vr * 10 ** (-snd.get("music_under", 20) / 20)
            if lv > cap: mus *= cap / lv
            print(f"音楽は、いちばん大きい所で声より{20 * np.log10(vr / min(lv, cap)):.0f}dB小さい{'（大きすぎたので下げた）' if lv > cap else ''}")
        lift = np.ones(N); quiet = [(s.T(a), s.T(b)) for a, b in snd.get("silence", [])]; ends = [0.] + [s.end[l["id"]] for l in s.lines]; starts = [s.at[l["id"]] for l in s.lines] + [s.total]
        if talk.any() and snd.get("gap_db"):                  # where nobody speaks, music and place come up to gap_db under the voice, and are down again before the next word
            vr = np.sqrt(((dry + room)[talk] ** 2).mean()); low = (mus * duck[:, None] + bed).mean(1)
            for a, b in zip(ends, starts):
                if b - a < 1.8 or any(x < b - .3 and y > a + .3 for x, y in quiet): continue
                w = low[int((a + .4) * SR):int((b - .4) * SR)]; g = vr * 10 ** (-dict(snd.get("gap_at", [])).get(next((l["id"] for l in s.lines if s.at[l["id"]] == b), "end"), snd["gap_db"]) / 20) / (np.sqrt((w ** 2).mean()) + 1e-9); up = np.clip((t - a - .1) / 1., 0, 1) * np.clip((b - .1 - t) / 1., 0, 1); lift *= np.clip(g, 1, 12) ** (up * up * (3 - 2 * up))
        mus, bed = mus * lift[:, None], bed * lift[:, None]
        if talk.any() and np.abs(mus).max() > 0:              # what the listener gets, measured: second by second, music against voice
            vr = np.sqrt(((dry + room)[talk] ** 2).mean()); k = N // SR; mm = np.sqrt((((mus * (duck * gate)[:, None]).mean(1)[:k * SR]) ** 2).reshape(k, SR).mean(1)); tk = talk[:k * SR].reshape(k, SR).mean(1); D = lambda w: 20 * np.log10(vr / (np.median(mm[w]) + 1e-9)) if w.any() else 0
            print(f"音楽の大きさ（真ん中の値）：語りの下 声−{D(tk > .15):.0f}dB／語りの休み 声−{D(tk < .02):.0f}dB／音楽が聞こえる時間 {(mm > vr * 10 ** (-26 / 20)).mean() * 100:.0f}%")
        m = np.tanh((voice + (mus * duck[:, None] + bed * (.6 + .4 * duck)[:, None] + air) * gate[:, None]) * 1.02); m[-int(.3 * SR):] *= np.linspace(1, 0, int(.3 * SR))[:, None]
        with wave.open("raw.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(m, -1, 1) * 32000).astype("<i2").tobytes())
        i = loud("raw.wav")[0]; subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "raw.wav", "-af", f"volume={snd.get('lufs', -14.5 if talk.any() else -23) - i:.2f}dB,alimiter=limit=0.84:level=false", out], check=True); os.remove("raw.wav"); return out

    # ---------- subtitles ----------
    def cues(s, shift=0.):
        """At most 2 rows of 22 letters; a long line is cut at its commas, timed by letters."""
        out = []
        for l in s.lines:
            a, b = s.at[l["id"]], s.end[l["id"]]; bits = [q for q in re.findall(r"[^、。？！]*[、。？！」]*", l["text"]) if q]; rows = [""]
            for q in bits:
                if rows[-1] and len(rows[-1] + q) > 40: rows.append("")
                rows[-1] += q
            n = sum(map(len, rows)); t = a
            for q in rows: d = (b - a) * len(q) / max(n, 1); out.append((t + shift, t + d + (.25 if q is rows[-1] else 0) + shift, q if len(q) <= 22 else wrap(q))); t += d
        return out

    # ---------- checks ----------
    def gaps(s): return [(l["id"], round(l["take"] / s.rate + l.get("hold", 0) if "take" in l else l.get("gap", .8), 2)) for l in s.lines]

    def check(s):
        bad, warn = [], []; seen = {}; prev = None; col = bw = 0.
        for h in s.shots:
            n, L = h["id"], h["b"] - h["a"]; src = h.get("src")
            if L <= 0: bad.append(f"{n}: 長さが{L:.2f}秒。from の順番を見直す")
            if h["kind"] in ("clip", "photo", "page") and not (src and os.path.exists(src)): bad.append(f"{n}: 素材がない {src}"); continue
            if h["kind"] == "clip":
                need = (h.get("off", 0)) + L * h.get("rate", 1); have = duration(src)
                if have + .05 < need: bad.append(f"{n}: 映像が{need-have:.1f}秒足りない（最後で止まって見える）")
            if h["kind"] in ("map", "chart") and not h.get("credit"): bad.append(f"{n}: credit（数字や地図の出どころ。概要欄に書く）が空")
            if h["kind"] == "map":
                for p in h.get("points", []):
                    if not (h["box"][0] <= p["at"][0] <= h["box"][2] and h["box"][1] <= p["at"][1] <= h["box"][3]): bad.append(f"{n}: 地図の「{p['name']}」が枠の外（at は [経度, 緯度]、box は [西, 南, 東, 北]）")
            if h["kind"] == "chart" and h.get("style", "bars") == "bars" and h.get("range", [0])[0] != 0: bad.append(f"{n}: 棒グラフの目盛りが0から始まっていない（差が大きく見える）")
            if h["kind"] in ("clip", "photo", "page", "frames") and not h.get("credit"): bad.append(f"{n}: credit（出どころと権利）が空")
            if src and src in seen and not h.get("again"): bad.append(f"{n}: {seen[src]} と同じ素材。2回目で何が変わるかを again に書くか、替える")
            if src: seen.setdefault(src, n)
            if h.get("label_needed") and not any(k in "".join(x["s"] for x in h.get("text", [])) for k in ("再現", "イメージ", "CG")): bad.append(f"{n}: 再現の札がない")
            if prev and prev["kind"] == h["kind"] and prev.get("look") == h.get("look") and h["kind"] not in ("black", "title"): warn.append(f"{prev['id']}→{n}: 同じ種類の画（{h['kind']}）が続く")
            if h["kind"] == "photo" and L > 6.5:
                v = [h["a"]] + [s.T(q[0]) for q in h.get("views", [])[1:]] + [h["b"]]; r = max(y - x for x, y in zip(v, v[1:]))
                if r > 6.5: warn.append(f"{n}: 写真1枚を同じ見せ方で{r:.1f}秒。退屈に見える。views で細部→視線→全体と動かす")
            for q in h.get("views", [])[1:]:
                if not h["a"] < s.T(q[0]) < h["b"] - .8: bad.append(f"{n}: views の時刻 {q[0]} が場面の外か、終わりに近すぎる")
            if L > 13 and h["kind"] not in ("page",): warn.append(f"{n}: {L:.1f}秒は長い。寄りを替えるか分ける")
            if L < 4 and h["kind"] not in ("black", "title"): warn.append(f"{n}: {L:.1f}秒は短い。画がせわしない")
            for x in h.get("text", []):
                if re.search("写真：|映像：|資料映像|出典|提供|CC BY|Public Domain|https?:", x["s"]): bad.append(f"{n}: 画面に出どころの文字「{x['s'][:14]}」。概要欄に移す")
            for x, a, b in s.texts(h):
                c = len(re.sub(r"\s", "", x["s"])); need = c / (4 if x.get("size", 30) >= 28 else 6) + .3
                if a < h["a"] - .01 or b > h["b"] + .01: bad.append(f"{n}: 文字「{x['s'][:12]}」が場面の外の時刻")
                if not x.get("fine") and b - a < min(need, 6): warn.append(f"{n}: 文字「{x['s'][:14]}…」{c}字が{b-a:.1f}秒。読むには{need:.1f}秒")
                if x.get("size", 30) < 24: bad.append(f"{n}: 文字が小さい（{x['size']}px。24以上に）")
            if h["kind"] in ("clip", "photo", "frames", "page"): bw += L * (h.get("look") == "bw"); col += L * (h.get("look", "color") != "bw")
            prev = h
        g = [v for _, v in s.gaps()][1:]
        for i in range(len(g) - 2):
            if not all("take" in l for l in s.lines[i + 1:i + 4]) and max(g[i:i + 3]) - min(g[i:i + 3]) < .12: warn.append(f"間: {s.lines[i+1]['id']}〜{s.lines[i+3]['id']} の前が同じくらいの長さ {g[i:i+3]}。棒読みに聞こえる")
        for l in s.lines:
            if len(l["text"]) > 60: warn.append(f"{l['id']}: 1文が{len(l['text'])}字。60字まで")
            if l.get("file") and not os.path.exists(l["file"]): warn.append(f"{l['id']}: 声がまだない（長さは字数からの見積もり）")
        k = sum(not l.get("file") for l in s.lines)
        if k: warn.append(f"声がまだない行が{k}つ。長さは字数からの見積もり（声なしの見本なら \"burn\": true で字幕を出す）")
        chars = sum(len(re.sub(r"[\s、。…「」]", "", l["text"])) for l in s.lines); print(f"長さ {s.total:.1f}秒 / 語り {chars}字（1分あたり{chars/s.total*60:.0f}字） / 場面 {len(s.shots)}（平均{s.total/len(s.shots):.1f}秒） / カラー {col/max(col+bw,.01)*100:.0f}%・白黒 {bw/max(col+bw,.01)*100:.0f}%（黒と題名を除く） / 明暗の型 {s.tone_name}")
        print("\n直す（このままでは渡せない）:"); [print(" ×", b) for b in bad] or print("  なし"); print("\n見直す（理由があれば残してよい）:"); [print(" △", w) for w in warn] or print("  なし"); return not bad

    def brightness(s, ims):
        print("\n明るさ（0〜1。場面ごとの型の目安と比べる。外してよいのは、わざとの所だけ。暗すぎたら grade の gam を0.7〜0.8、gain を1.1に）"); vs = []
        for h, im in ims:
            tn = h.get("tone", s.tone_name); lo, hi = TONES[tn]["lum"]; v = float((im.astype("float32") @ np.float32([.3, .59, .11])).mean() / 255); vs.append(v); print(f"  {h['a']:6.1f}秒 {h['id']:<8}{h['kind']:<7}{v:.2f} {'#' * int(v * 50)}{'' if h['kind'] in ('black','title','map','chart','frames') or lo <= v <= hi else f'  ← {tn} の目安 {lo}〜{hi} の外'}")
        run_ = 0
        for (h, _), v in zip(ims, vs):
            run_ = run_ + h["b"] - h["a"] if v < .12 else 0
            if run_ > 20: print(f"  △ {h['a']:.0f}秒まで、暗い画が{run_:.0f}秒続く。明るい画を1つはさむ"); run_ = 0


def wrap(q):
    m = len(q) // 2; c = [i + 1 for i, x in enumerate(q[:-1]) if x in "、。？！」"]; i = min(c, key=lambda v: abs(v - m)) if c and min(abs(v - m) for v in c) < 9 else m
    while i < len(q) and q[i] in "、。？！」』ーっゃゅょん": i += 1
    while 0 < i < len(q) and "ぁ" <= q[i] <= "ん" and "一" <= q[i - 1] <= "龥": i += 1   # 扱｜う
    return q[:i] + "\n" + q[i:] if i < len(q) else q


def write_srt(cues, out):
    f = lambda t: "%02d:%02d:%02d,%03d" % (t // 3600, t // 60 % 60, t % 60, t * 1000 % 1000); open(out, "w", encoding="utf8").write("".join(f"{i}\n{f(a)} --> {f(b)}\n{q}\n\n" for i, (a, b, q) in enumerate(cues, 1))); print("->", out)


def join(out, projects):
    """Chapters rendered as chN/out.mp4 (next to their project.json) become one film."""
    here = os.getcwd(); t = 0.; cues, seen, lst, chap = [], {}, [], []
    for q in projects:
        os.chdir(here); d = os.path.dirname(os.path.abspath(q)); mp4 = os.path.join(d, "out.mp4"); p = Project(q); L = duration(mp4) if os.path.exists(mp4) else 0
        if not L: raise SystemExit(f"{mp4} がない。先に各章を out.mp4 に書き出す")
        if abs(L - p.total) > .3: raise SystemExit(f"{q}: 書き出した長さ {L:.1f}秒と、設計図の {p.total:.1f}秒が違う。書き出し直す")
        for h in p.shots:
            k = os.path.realpath(h["src"]) if h.get("src") else None
            if k and k in seen and seen[k] != q and not h.get("again"): print(f"  △ {os.path.basename(k)}: 前の章と同じ素材。2回目の意味（again）がない")
            if k: seen.setdefault(k, q)
        cues += p.cues(t); chap.append((t, p.d.get("title", d))); lst.append(mp4); t += L
    os.chdir(here); open("join.txt", "w").write("".join(f"file '{m}'\n" for m in lst)); subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "join.txt", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], check=True); os.remove("join.txt")
    print("->", out, f"{duration(out) / 60:.1f}分 / 音量 %.1f LUFS, 最大 %.1f dB" % loud(out)); write_srt(cues, os.path.splitext(out)[0] + ".srt"); [print(f"{int(a // 60)}:{int(a % 60):02d} {n}") for a, n in chap]


def loud(p):
    if not os.path.exists(p): raise SystemExit(f"ファイルがありません: {p}")
    e = run("ffmpeg", "-nostdin", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-").stderr.split("Summary")[-1]; g = lambda k: float(re.search(k + r":\s+(-?[\d.]+|-inf)", e)[1]); return g("I"), g("Peak")


def main():
    if len(sys.argv) < 3 or "--help" in sys.argv: raise SystemExit(__doc__)
    if sys.argv[1] == "join": return join(sys.argv[2], sys.argv[3:])
    cmd, args = sys.argv[1], sys.argv[3:]; opt = lambda n, d: args[args.index(n) + 1] if n in args else d; out = os.path.abspath(args[0]) if args and not args[0].startswith("--") and cmd in ("render", "scan", "part") else None
    p = Project(sys.argv[2]); p.total = min(p.total, float(opt("--to", 1e9))); N = int(p.total * p.fps)
    if cmd == "times":
        for l in p.lines: print(f"{p.at[l['id']]:7.2f} -{p.end[l['id']]:7.2f}  前の間 {dict(p.gaps())[l['id']]:.2f}  {l['id']} {l['text']}")
        print(); [print(f"{h['a']:7.2f} -{h['b']:7.2f}  {h['b']-h['a']:5.2f}秒  {h['id']} {h['kind']} {h.get('src','')}") for h in p.shots]; print(f"\n合計 {p.total:.2f}秒")
    elif cmd == "check": sys.exit(0 if p.check() else 1)
    elif cmd in ("still", "sheet"):
        ts = [float(v) for v in args[0].split(",")] if cmd == "still" else [h["a"] + (h["b"] - h["a"]) * q for h in p.shots for q in (.35, .85)]
        ims = [cv2.resize(p.frame(min(N - 1, int(v * p.fps))), (800, 450) if cmd == "still" else (480, 270), interpolation=cv2.INTER_AREA) for v in ts]; c = 2 if cmd == "still" else 4
        if cmd == "sheet": p.brightness(list(zip(p.shots, ims[0::2])))
        ims = [cv2.putText(np.vstack([np.zeros((26, i.shape[1], 3), i.dtype), i]), f"{v:.1f}", (8, 20), 0, .6, (255, 230, 90), 2) for i, v in zip(ims, ts)]; ims += [ims[0] * 0] * (-len(ims) % c); o = "stills.jpg" if cmd == "still" else "sheet.jpg"; cv2.imwrite(o, np.vstack([np.hstack(ims[i:i + c]) for i in range(0, len(ims), c)])[:, :, ::-1]); print("->", os.path.join(p.dir, o))
    elif cmd == "srt": write_srt(p.cues(), args[0] if args else "subtitles.srt")
    elif cmd == "thumb":
        L = p.d["thumb"]; L = L if isinstance(L, list) else [L]
        for i, x in enumerate(L):
            o = "thumb.jpg" if len(L) == 1 else f"thumb{i + 1}.jpg"; p.shots = [dict(x, id=o, a=0., b=4.)]; cv2.imwrite(o, cv2.resize(p.frame(int(2 * p.fps)), (1280, 720), interpolation=cv2.INTER_AREA)[:, :, ::-1], [1, 92]); print("->", os.path.join(p.dir, o))
    elif cmd == "mix": print(p.mix(), "%.1f LUFS, 最大 %.1f dB" % loud("mix.wav"))
    elif cmd == "part":
        cv2.setNumThreads(1); a, b = int(args[1]), int(args[2]); q = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(p.fps), "-i", "-", "-c:v", "libx264", "-threads", "1", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for f in range(a, b): q.stdin.write(p.frame(f).tobytes())
        q.stdin.close(); sys.exit(q.wait())
    elif cmd == "render":
        if not p.check(): raise SystemExit("\n「直す」を0にしてから書き出す")
        p.mix(); [p.clip(h, 0) for h in p.shots if h["kind"] == "clip"]; j = int(opt("--jobs", min(4, os.cpu_count() or 1))); os.makedirs(".parts", exist_ok=True); me = os.path.abspath(__file__)
        snap = os.path.join(p.dir, ".render.json"); json.dump(json.load(open(p.path, encoding="utf8")), open(snap, "w", encoding="utf8"), ensure_ascii=False)   # the parts read this copy, so project.json can be edited meanwhile
        G = p.groups(N); todo = [g for g in G if not os.path.exists(g[2])]; k = len(todo); live = []; print(f"{len(G)}組のうち、作り直すのは{k}組", flush=True)
        while todo or live:
            while todo and len(live) < j: g = todo.pop(0); live.append((g, subprocess.Popen([sys.executable, me, "part", snap, g[2] + ".tmp.mp4", str(g[0]), str(g[1])] + (["--draft"] if Q < 1 else []))))
            time.sleep(.3)
            for g, q in [x for x in live if x[1].poll() is not None]:
                live.remove((g, q))
                if q.returncode: [x[1].terminate() for x in live]; raise SystemExit(f"書き出しに失敗（{g[0] / p.fps:.0f}〜{g[1] / p.fps:.0f}秒）")
                os.replace(g[2] + ".tmp.mp4", g[2]); print(f"{k-len(todo)-len(live)}/{k}", flush=True)
        open(".parts/list.txt", "w").write("".join(f"file {os.path.basename(g[2])}\n" for g in G))
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-i", ".parts/list.txt", "-i", "mix.wav"] + (["-vf", "scale=1280:-2"] if "--small" in args else []) + ["-c:v", "libx264", "-crf", opt("--crf", "22"), "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", out], check=True); print("->", out, f"{os.path.getsize(out)/1e6:.0f}MB")
    elif cmd == "scan":
        i, pk = loud(out); d = duration(out); print(f"長さ {d:.1f}秒（予定 {p.total:.1f}） / 音量 {i:.1f} LUFS（-16〜-13） / 最大 {pk:.1f} dB（-1以下）")
        e = run("ffmpeg", "-nostdin", "-i", out, "-vf", "blackdetect=d=0.4:pix_th=0.08,freezedetect=n=0.002:d=3", "-an", "-f", "null", "-").stderr
        for k, name in ((r"black_start:([\d.]+) black_end:([\d.]+)", "黒い画面"), (r"freeze_start: ([\d.]+)[\s\S]*?freeze_end: ([\d.]+)", "止まって見える")):
            for a, b in re.findall(k, e): h = next((q["id"] for q in p.shots if q["a"] - .1 <= float(a) < q["b"]), "?"); print(f"  {name}: {float(a):.1f}〜{float(b):.1f}秒（{h}）")
        g = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", out, "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout, "uint8").reshape(-1, 2304).astype("float32") / 255; m = g.mean(1); cuts = [h["a"] for h in p.shots]
        for i in range(2, len(m) - 1):
            if abs(m[i] - (m[i - 1] + m[i + 1]) / 2) > .025 and (m[i] - m[i - 1]) * (m[i + 1] - m[i]) < 0 and min(abs(i / p.fps - c) for c in cuts) > .12: print(f"  ちらつき: {i / p.fps:.2f}秒")


if __name__ == "__main__":
    import signal; signal.signal(signal.SIGPIPE, signal.SIG_DFL); main()
