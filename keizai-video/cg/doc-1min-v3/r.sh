N=$(python3 -c "import json;print(int(json.load(open('cues.json'))['end']*24))")
seq 0 7 | xargs -P4 -I{} sh -c "../cvenv/bin/python comp.py p{}.mp4 \$(( {}*$N/8 )) \$(( ({}+1)*$N/8 ))"
for i in 0 1 2 3 4 5 6 7; do echo "file p$i.mp4"; done > p.txt
ffmpeg -nostdin -v error -y -f concat -i p.txt -i mix.wav -c:v libx264 -crf 25.5 -preset fast -pix_fmt yuv420p -c:a aac -b:a 256k -af alimiter=limit=0.84:level=false -shortest -movflags +faststart ../buffett-doc-1min-v3.mp4 && ls -la ../buffett-doc-1min-v3.mp4 && echo DONE
