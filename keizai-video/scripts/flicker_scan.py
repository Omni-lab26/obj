#!/usr/bin/env python3
"""Look for elements that blink in a rendered video (a box that drops out for a few frames).

    python3 scripts/flicker_scan.py out/buffett4-v2.mp4

Every frame is shrunk to 64x36 gray. A cell "blinks" when its brightness jumps by more than JUMP,
stays away, and comes back to where it was within WINDOW frames. A cut or a fade does not come back,
so it is not counted. A frame is reported when at least CELLS cells blink together (a typing caret
is 1-2 cells; a dropped card or box is many).
"""
import subprocess
import sys

import numpy as np

W, H = 64, 36
JUMP, BACK, WINDOW, CELLS = 25, 8, 12, 8


def main() -> int:
    path = sys.argv[1]
    raw = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
        capture_output=True,
        check=True,
    ).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
    n = len(f)
    hits = []
    for t in range(1, n - 1):
        base = f[t - 1]
        d = f[t] - base
        jumped = np.abs(d) > JUMP
        if jumped.sum() < CELLS:
            continue
        away = jumped.copy()
        back = np.zeros_like(jumped)
        for k in range(1, WINDOW + 1):
            if t + k >= n:
                break
            dk = f[t + k] - base
            back |= away & (np.abs(dk) < BACK)
            away &= (np.abs(dk) > JUMP) & (np.sign(dk) == np.sign(d))
        c = int(back.sum())
        if c >= CELLS:
            hits.append((t, c))
    print(f"{path}: {n} frames, {len(hits)} suspicious")
    for t, c in hits[:60]:
        print(f"  frame {t}  {t / 30:.2f}s  cells {c}")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
