#!/usr/bin/env python3
"""tools.py - everything around doc.py: material, maps, voice, listening back.

  python tools.py setup                          what is missing on this machine
  python tools.py buzz 深海 深海生物 沈没船 ...  what people look for around these words (YouTube suggestions, daily trends, Wikipedia views)
  python tools.py find "omaha 1957" [--where archive,commons,loc,nasa] [--kind video|image|audio]
  python tools.py look file.mp4 [n]              n stills of a clip (or a photo) -> look.jpg
  python tools.py map land.geojson               the coastlines of the world (Natural Earth, public domain)
  python tools.py voice project.json [who]       Gemini reads every line of one speaker in one call -> voice/<who>.wav
  python tools.py split project.json voice/a.wav [who]   finds each line in one long recording, writes file/ss/to
  python tools.py hear project.json mix.wav      what a machine hears, line by line, next to the script
Extra installs: pip install faster-whisper (split, hear). voice needs GEMINI_API_KEY in the environment.
"""
import base64, difflib, io, json, os, re, subprocess, sys, tarfile, time, urllib.error, urllib.parse, urllib.request
import numpy as np

UA = {"User-Agent": "documentary-kit/1.0 (research script)"}
opt = lambda n, d=None: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
plain = lambda x: re.sub(r"[\s、。，．,.…・「」『』（）()？！?!ー〜―—-]", "", x)


def get(url, params=None, raw=False):
    u = url + ("?" + urllib.parse.urlencode(params, doseq=True) if params else "")
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: b = r.read()
    except urllib.error.HTTPError as e:
        print(f"  {urllib.parse.urlparse(u).netloc}: HTTP {e.code}" + ("（混雑の制限。続けて呼ばず、時間を空ける）" if e.code == 429 else "")); return None
    except Exception as e: print(f"  {urllib.parse.urlparse(u).netloc}: つながらない（{type(e).__name__}）"); return None
    return b if raw else json.loads(b)


def setup():
    for c in ("ffmpeg", "ffprobe", "fc-list"): print(("ok   " if subprocess.run(["which", c], capture_output=True).returncode == 0 else "なし ") + c)
    for m in ("numpy", "scipy", "cv2", "PIL", "faster_whisper"):
        r = subprocess.run([sys.executable, "-c", f"import {m}"], capture_output=True); print(("ok   " if r.returncode == 0 else "なし ") + m + ("" if r.returncode == 0 else f"  → python3 -m pip install {dict(cv2='opencv-python-headless', PIL='pillow').get(m, m)}"))
    try: import doc; print("ok   日本語の書体", doc.japanese_font())
    except ImportError: print("？   日本語の書体（上の「なし」を入れてから、もう一度 setup）")
    except BaseException as e: print("なし 日本語の書体", e)
    print("ok   " if os.environ.get("GEMINI_API_KEY") else "なし ", "GEMINI_API_KEY（AIの声を使うときだけ）")


def buzz():
    """Signals of interest, not a forecast. With YOUTUBE_API_KEY: also videos that did far better than their channel's size."""
    W = [a for a in sys.argv[2:] if not a.startswith("--")]; seen = set(); now = time.gmtime()
    print("■ YouTube の検索で、続けて打たれている言葉")
    for w in W:
        for tail in ("", " なぜ", " 理由", " 謎", " その後", " ドキュメンタリー"):
            d = get("https://suggestqueries.google.com/complete/search", dict(client="firefox", ds="yt", hl="ja", q=w + tail)); new = [x for x in (d or [0, []])[1] if x not in seen and x != w]; seen.update(new); time.sleep(.4)
            if new: print(f"  {w + tail}: " + " / ".join(new[:10]))
    b = get("https://trends.google.com/trending/rss", dict(geo=opt("--geo", "JP")), raw=True)
    if b: print("■ きょうの急上昇（ジャンルに合う物だけ拾う）\n  " + " / ".join(re.findall(r"<item>\s*<title>([^<]+)", b.decode("utf8", "ignore"))[:20]))
    print("■ Wikipedia で月に読まれた回数（直近12か月の平均 → 先月）")
    for w in W:
        y, m = (now.tm_year, now.tm_mon - 1) if now.tm_mon > 1 else (now.tm_year - 1, 12); d = get(f"https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/ja.wikipedia/all-access/user/{urllib.parse.quote(w.replace(' ', '_'), safe='')}/monthly/{y - 1}{m:02d}0100/{y}{m:02d}2800"); v = [x["views"] for x in (d or {}).get("items", [])]; time.sleep(6)
        print(f"  {w}: " + (f"{sum(v) // len(v):,} → {v[-1]:,}" if v else "取れない（記事名が違うか、制限中）"))
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key: print("■ 伸びた動画の一覧は、YOUTUBE_API_KEY がないので省略。Web検索で補う"); return
    print("■ チャンネルの大きさのわりに、よく見られた動画（倍率＝再生数÷登録者数）"); A = "https://www.googleapis.com/youtube/v3/"; R = []
    for w in W:
        q = get(A + "search", dict(part="snippet", q=w, type="video", order="viewCount", videoDuration=opt("--length", "any"), relevanceLanguage="ja", maxResults=25, publishedAfter=f"{now.tm_year - 1}-{now.tm_mon:02d}-01T00:00:00Z", key=key)); I = [x["id"]["videoId"] for x in (q or {}).get("items", [])]
        if not I: continue
        v = get(A + "videos", dict(part="snippet,statistics", id=",".join(I), key=key)); c = get(A + "channels", dict(part="statistics", id=",".join({x["snippet"]["channelId"] for x in v["items"]}), key=key)); S = {x["id"]: int(x["statistics"].get("subscriberCount", 0)) for x in c["items"]}
        R += [(int(x["statistics"].get("viewCount", 0)) / max(S.get(x["snippet"]["channelId"], 0), 1000), int(x["statistics"].get("viewCount", 0)), x["snippet"]["publishedAt"][:10], x["snippet"]["title"]) for x in v["items"]]
    for k, n, d, t in sorted(set(R), reverse=True)[:25]: print(f"  {k:6.1f}倍  {n:>11,}回  {d}  {t}")


def find():
    """Titles, dates and licence lines only. The licence must still be read on the item's own page."""
    q, where, kind, n = sys.argv[2], opt("--where", "archive,commons,loc,nasa").split(","), opt("--kind", "video"), int(opt("--n", "8"))
    if "archive" in where:
        t = dict(video="movies", image="image", audio="audio")[kind]; d = get("https://archive.org/advancedsearch.php", {"q": f"({q}) AND mediatype:{t}", "fl[]": ["identifier", "title", "date", "licenseurl", "collection"], "rows": n, "output": "json", "sort[]": "downloads desc"})
        for x in (d or {}).get("response", {}).get("docs", []): print(f"archive  {str(x.get('date', '?'))[:10]}  {x['title']}\n         権利: {x.get('licenseurl', '記載なし → ページで確かめる')}\n         https://archive.org/details/{x['identifier']}")
    if "noaa" in where:
        d = get("https://archive.org/advancedsearch.php", {"q": f"identifier:noaa-oe-video* AND ({q})", "fl[]": ["identifier", "title", "date", "description"], "rows": n, "output": "json"})
        for x in (d or {}).get("response", {}).get("docs", []): print(f"noaa     {str(x.get('date', '?'))[:10]}  {x['title']}\n         {re.sub('<[^>]+>', '', str(x.get('description', '')))[:140]}\n         権利: 原則自由（ページの表示を確かめる）\n         https://archive.org/details/{x['identifier']}")
    if "commons" in where:
        t = dict(video="filetype:video", image="filetype:bitmap", audio="filetype:audio")[kind]; d = get("https://commons.wikimedia.org/w/api.php", dict(action="query", format="json", generator="search", gsrsearch=f"{q} {t}", gsrnamespace=6, gsrlimit=n, prop="imageinfo", iiprop="url|size|extmetadata")); time.sleep(1)
        for x in (d or {}).get("query", {}).get("pages", {}).values():
            i = x["imageinfo"][0]; m = i["extmetadata"]; g = lambda k: re.sub("<[^>]+>", "", m.get(k, {}).get("value", "?")).strip()[:80]; print(f"commons  {g('DateTimeOriginal')}  {x['title'][5:]}  {i['width']}x{i['height']}\n         権利: {g('LicenseShortName')} / 作者: {g('Artist')}\n         {i['descriptionurl']}")
    if "loc" in where:
        d = get("https://www.loc.gov/" + dict(video="film-and-videos", image="photos", audio="audio")[kind] + "/", dict(q=q, fo="json", c=n))
        for x in (d or {}).get("results", [])[:n]: print(f"loc      {x.get('date', '?')}  {x.get('title')}\n         権利: ページの Rights 欄で確かめる\n         {x.get('id')}")
    if "nasa" in where:
        d = get("https://images-api.nasa.gov/search", dict(q=q, media_type=kind, page_size=n))
        for x in (d or {}).get("collection", {}).get("items", [])[:n]: i = x["data"][0]; print(f"nasa     {i.get('date_created', '?')[:10]}  {i['title']}\n         権利: 原則自由（人物・ロゴ・他社の素材は別）\n         https://images.nasa.gov/details/{i['nasa_id']}")


def look():
    import cv2
    p, n = sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 12; c = cv2.VideoCapture(p); N = int(c.get(7)); fps = c.get(5) or 1; sar = (c.get(40) or 1) / (c.get(41) or 1); r = []
    if N < 2: r = [cv2.imread(p)]
    else:
        for i in range(n):
            f = int(N * (i + .5) / n); c.set(1, f); ok, a = c.read()
            if ok: cv2.putText(a, f"{f/fps:.1f}s", (10, 40), 0, a.shape[0] / 600, (80, 230, 255), 2); r.append(a)
    r = [cv2.resize(a, (int(a.shape[1] * sar * 270 / a.shape[0]), 270)) for a in r]; k = 4; r += [r[0] * 0] * (-len(r) % k if len(r) > 1 else 0); cv2.imwrite("look.jpg", np.vstack([np.hstack(r[i:i + k]) for i in range(0, len(r), k)]) if len(r) > 1 else r[0]); print(f"look.jpg / {N/fps:.1f}秒 / {int(c.get(3))}x{int(c.get(4))}")


def world(out):
    b = get("https://registry.npmjs.org/world-atlas/-/world-atlas-2.0.2.tgz", raw=True)
    if not b: raise SystemExit("地図の元データが取れない")
    T = json.loads(tarfile.open(fileobj=io.BytesIO(b)).extractfile("package/countries-50m.json").read()); (sx, sy), (tx, ty) = T["transform"]["scale"], T["transform"]["translate"]; A = []
    for arc in T["arcs"]:
        x = y = 0; L = []
        for dx, dy in arc: x += dx; y += dy; L.append([round(x * sx + tx, 4), round(y * sy + ty, 4)])
        A.append(L)
    ring = lambda ids: sum([(A[i] if i >= 0 else A[~i][::-1])[1 if j else 0:] for j, i in enumerate(ids)], []); F = []
    for g in T["objects"]["countries"]["geometries"]:
        if g["type"] in ("Polygon", "MultiPolygon"): c = [ring(r) for r in g["arcs"]] if g["type"] == "Polygon" else [[ring(r) for r in p] for p in g["arcs"]]; F.append(dict(type="Feature", properties=g.get("properties", {}), geometry=dict(type=g["type"], coordinates=c)))
    json.dump(dict(type="FeatureCollection", features=F), open(out, "w", encoding="utf8"), ensure_ascii=False); print(out, len(F), "か国。画面には「地図：Natural Earth」と出す。国境は争いのある所がある")


def lines_of(path, who): d = json.load(open(path, encoding="utf8")); return d, [l for l in d["lines"] if l.get("who", "narrator") == who]


def voice():
    path = sys.argv[2]; who = sys.argv[3] if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else "narrator"; d, L = lines_of(path, who); v = d["voices"][who]; name = v["voice"]; os.makedirs("voice", exist_ok=True)
    vc = {"voice": name} if name.startswith("voice") else {"prebuiltVoiceConfig": {"voiceName": name}}; body = {"contents": [{"parts": [{"text": "\n\n".join(l.get("say") or l["text"] for l in L)}]}], "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": vc}}}
    r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{v['model']}:generateContent", data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": os.environ.get("GEMINI_API_KEY", "set-by-proxy")})
    try: p = json.loads(urllib.request.urlopen(r, timeout=280).read())["candidates"][0]["content"]["parts"][0]["inlineData"]
    except urllib.error.HTTPError as e: raise SystemExit(f"HTTP {e.code}: {e.read().decode()[:600]}")
    inp = ["-f", "s16le", "-ar", "24000", "-ac", "1"] if re.search("pcm|L16", p.get("mimeType", "pcm")) else []; o = f"voice/{who}.wav"; subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-i", "-", "-af", "loudnorm=I=-17:TP=-2:LRA=11,aresample=48000", "-ac", "1", o], input=base64.b64decode(p["data"]), check=True); print(o, len(L), "行")


def words(p, size=None):
    try: from faster_whisper import WhisperModel
    except ImportError: raise SystemExit("faster_whisper がない。`python3 tools.py setup` で入れる")
    x = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", p, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "float32"); m = WhisperModel(size or opt("--ears", "small"), device="cpu", compute_type="int8"); W = []
    for s in m.transcribe(x, language=opt("--lang", "ja"), word_timestamps=True, condition_on_previous_text=False)[0]: W += [(w.word, w.start, w.end) for w in s.words]
    return x, W


def marks(L, W):
    """Where each line starts and ends in the heard words (letters matched, so misheard words do no harm)."""
    C = [(c, a + (b - a) * i / max(len(plain(w)), 1), a + (b - a) * (i + 1) / max(len(plain(w)), 1)) for w, a, b in W for i, c in enumerate(plain(w))]; S = [(c, j) for j, l in enumerate(L) for c in plain(l.get("say") or l["text"])]
    R = [[None, None, 0] for _ in L]
    for b in difflib.SequenceMatcher(None, "".join(c for c, _ in S), "".join(c for c, *_ in C), autojunk=False).get_matching_blocks():
        for k in range(b.size): r = R[S[b.a + k][1]]; q = C[b.b + k]; r[0] = q[1] if r[0] is None else r[0]; r[1] = q[2]; r[2] += 1
    return R


def split():
    path, wav = sys.argv[2], sys.argv[3]; who = sys.argv[4] if len(sys.argv) > 4 and not sys.argv[4].startswith("--") else "narrator"; d, L = lines_of(path, who); x, W = words(wav); R = marks(L, W); sr = 16000; n = sr // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(n * 3) / (n * 3), "same")[::n] + 1e-12); q = 20 * np.log10(e + 1e-9) < max(20 * np.log10(np.percentile(e, 95)) - 34, -60)
    cut = [0.]                                                # between two lines: the longest quiet stretch near the border
    for i in range(1, len(L)):
        a = R[i - 1][1] if R[i - 1][1] is not None else cut[-1]; b = R[i][0] if R[i][0] is not None else a + .5; lo, hi = int(max(a - .5, cut[-1]) * 100), int((b + .5) * 100); best = (0, (a + b) / 2 * 100); k = lo
        while k < min(hi, len(q)):
            m = k
            while m < len(q) and q[m]: m += 1
            best = max(best, (m - k, (k + m) / 2)); k = max(m, k) + 1
        cut.append(best[1] / 100)
        if best[0] < 8: print(f"  △ {L[i]['id']} の前に無音が見つからない。前後を耳か波形で確かめる")
    cut.append(len(x) / sr)
    for i, l in enumerate(L):
        a, b = int(cut[i] * 100), int(cut[i + 1] * 100); on = [k for k in range(a, min(b, len(q))) if not q[k]]
        if not on: print(f"  × {l['id']}: 声が見つからない"); continue
        l["file"], l["ss"], l["to"] = wav, round(max(on[0] / 100 - .05, cut[i]), 2), round(min(on[-1] / 100 + .12, cut[i + 1]), 2); c = R[i][2] / max(len(plain(l.get("say") or l["text"])), 1); print(f"  {l['ss']:7.2f}-{l['to']:7.2f}  一致{c*100:3.0f}%  {l['id']} {l['text'][:30]}{'' if c > .55 else '   ← 読みを確かめる'}")
    for a, b in zip(d["lines"], d["lines"][1:]):              # keep the reader's own pauses when both lines come from this take
        b.pop("take", None)
        if a.get("file") == b.get("file") == wav and b["ss"] >= a["to"]: b["take"] = round(b["ss"] - a["to"], 2)
    json.dump(d, open(path, "w", encoding="utf8"), ensure_ascii=False, indent=1)


def hear():
    import doc
    here = os.path.abspath(sys.argv[3]); p = doc.Project(sys.argv[2])
    if not any(l.get("file") for l in p.lines): raise SystemExit("声のファイルがまだない。聞き取る物がありません")
    _, W = words(here)
    for l in p.lines:
        a, b = p.at[l["id"]], p.end[l["id"]]; h = "".join(w for w, s, e in W if a - .25 <= (s + e) / 2 <= b + .25); t = l.get("say") or l["text"]; r = difflib.SequenceMatcher(None, plain(t), plain(h)).ratio(); num = re.findall(r"[\d０-９]+", l["text"]); print(f"{'  ' if r > .8 else '△ '}{l['id']} {r*100:3.0f}%\n    台本 {l['text']}\n    耳   {h}" + (f"\n    数字を確かめる: {num}" if num else ""))


if __name__ == "__main__":
    import signal; signal.signal(signal.SIGPIPE, signal.SIG_DFL)
    c = sys.argv[1] if len(sys.argv) > 1 else ""; f = dict(setup=setup, buzz=buzz, find=find, look=look, map=lambda: world(sys.argv[2]), voice=voice, split=split, hear=hear).get(c)
    if not f: raise SystemExit(__doc__)
    f()
