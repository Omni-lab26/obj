#!/usr/bin/env bash
# Render a talk episode in parts of 7000 frames, so a stopped job keeps the parts already finished.
# Run it again with the same arguments to carry on: finished parts have a .done file and are skipped.
#
#   scripts/render_parts.sh buffett buffett-v1 draft    # 1280x720, small file for review (out/buffett-v1.mp4)
#   scripts/render_parts.sh buffett buffett-final final # 1920x1080, only for the version the owner approved
#
# Parts and the audio go to out/parts-<name>-<mode>/ (delete it to start over). The picture is
# rendered muted, the audio once as a wav, and both are joined with the ffmpeg concat demuxer.
# The frame count comes from scripts/talk_times.py (the same arithmetic as timeline.ts).
set -euo pipefail

if [[ $# -ne 3 || ( $3 != draft && $3 != final ) ]]; then
  echo "usage: $0 <episode> <name> draft|final" >&2
  exit 2
fi
ep=$1
name=$2
mode=$3
cd "$(dirname "$0")/.."

PART=7000
BROWSER=/opt/pw-browsers/chromium
dir=out/parts-$name-$mode
mkdir -p "$dir"

total=$(python3 scripts/talk_times.py "$ep" | awk '$1 == "total" { print $2 }')
if [[ -z $total ]]; then
  echo "could not get the frame count from talk_times.py" >&2
  exit 1
fi

if [[ $mode == draft ]]; then
  # 0.6667 would make the height a fraction and Remotion stops; this is exactly 2/3.
  scale=0.6666666666666666
  vopts=(-vf scale=1280:720 -c:v libx264 -crf 30 -maxrate 450k -bufsize 900k -preset medium)
  aopts=(-af "pan=mono|c0=0.5*c0+0.5*c1,alimiter=limit=0.84:level=false" -c:a aac -b:a 80k)
else
  scale=1
  vopts=(-c:v libx264 -crf 26 -maxrate 1200k -bufsize 2400k -preset slow)
  aopts=(-af alimiter=limit=0.84:level=false -c:a aac -b:a 160k)
fi

# One tab only: with 2 or more tabs, Chromium sometimes drops an element for a few frames (a green box
# blinked in buffett4, Dec 2026), while single stills look fine. One tab was as fast in a 300-frame test.
render() {
  REMOTION_EPISODE=$ep npx remotion render Talk "$@" \
    --browser-executable="$BROWSER" --concurrency=1 --log=error
}

echo "$ep: $total frames ($((total / 30)) s), parts of $PART, $mode"
list=$dir/list.txt
: > "$list"
n=0
for ((a = 0; a < total; a += PART)); do
  b=$((a + PART - 1))
  ((b > total - 1)) && b=$((total - 1))
  part=$(printf "p%02d" "$n")
  if [[ -f $dir/$part.done ]]; then
    echo "$part  frames $a-$b  done before"
  else
    echo "$part  frames $a-$b  rendering ($(date +%H:%M:%S))"
    render "$dir/$part.mp4" --frames="$a-$b" --muted --scale="$scale"
    touch "$dir/$part.done"
  fi
  echo "file '$part.mp4'" >> "$list"
  n=$((n + 1))
done

if [[ -f $dir/audio.done ]]; then
  echo "audio  done before"
else
  echo "audio  rendering ($(date +%H:%M:%S))"
  render "$dir/audio.wav" --codec=wav --frames="0-$((total - 1))"
  touch "$dir/audio.done"
fi

dest=out/$name.mp4
ffmpeg -nostdin -y -v error -f concat -safe 0 -i "$list" -i "$dir/audio.wav" -map 0:v:0 -map 1:a:0 \
  "${vopts[@]}" "${aopts[@]}" -pix_fmt yuv420p -movflags +faststart "$dest"

size=$(du -h "$dest" | cut -f1)
secs=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$dest")
echo "$dest  $size  ${secs}s  (expected $(python3 -c "print(f'{$total / 30:.2f}')")s)"
