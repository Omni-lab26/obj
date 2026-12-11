#!/usr/bin/env python3
"""声が話しているのに、画面がほぼ背景だけになっている時間を探す。

使い方: python3 scripts/blank_scan.py out/<動画>.mp4 [回の名前] [秒数のしきい=1.5]

1秒に5コマを 320x180 の白黒で取り出し、ぼかした絵との差（文字や図のふち）が
ほとんど無いコマを「ほぼ空」と数える。写真の場面はふちが多いので引っかからない
（写真だけの時間は、目で確かめる）。回の名前を付けると、そのとき話している行も出す。
"""
import subprocess, sys
import numpy as np

mp4 = sys.argv[1]
ep = sys.argv[2] if len(sys.argv) > 2 else None
need = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
W, H, FPS = 320, 180, 5
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", mp4, "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
    capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)

def blur(a, k=9):
    p = np.pad(a, ((0, 0), (k, k), (k, k)), mode="edge").astype(np.float32)
    c = p.cumsum(1).cumsum(2)
    n = 2 * k + 1
    s = c[:, n:, n:] - c[:, :-n, n:] - c[:, n:, :-n] + c[:, :-n, :-n]
    return s / (n * n)

ink = np.empty(len(fr))
for i in range(0, len(fr), 500):
    a = fr[i:i + 500]
    b = blur(a)[:, : H - 1, : W - 1]
    ink[i:i + 500] = (np.abs(a[:, 1:, 1:] - b) > 14).mean(axis=(1, 2))

lines = []
if ep:
    out = subprocess.run([sys.executable, "scripts/talk_times.py", ep], capture_output=True, text=True).stdout
    for l in out.splitlines():
        p = l.split()
        if len(p) >= 4 and p[0] != "total":
            lines.append((float(p[2]), p[0]))

def who(t):
    cur = "?"
    for s, i in lines:
        if s <= t + 0.05:
            cur = i
    return cur

empty = ink < 0.012
runs, i = [], 0
while i < len(empty):
    if empty[i]:
        j = i
        while j < len(empty) and empty[j]:
            j += 1
        if (j - i) / FPS >= need:
            runs.append((i / FPS, (j - i) / FPS))
        i = j
    else:
        i += 1
for t, d in runs:
    print(f"{int(t // 60)}:{t % 60:04.1f}  {d:4.1f}秒  {who(t)}〜{who(t + d)}")
print(f"ほぼ空の時間（{need}秒以上）: {len(runs)}か所")
