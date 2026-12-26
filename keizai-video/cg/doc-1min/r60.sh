for i in 0 1 2 3 4 5 6 7; do echo $i; done | xargs -P4 -I{} sh -c '../cvenv/bin/python comp60.py p{}.mp4 $(( {}*1603/8 )) $(( ({}+1)*1603/8 ))'
for i in 0 1 2 3 4 5 6 7; do echo "file p$i.mp4"; done > p.txt
ffmpeg -v error -y -f concat -i p.txt -i mix60.wav -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -c:a aac -b:a 256k -af alimiter=limit=0.84:level=false -shortest -movflags +faststart ../buffett-doc-1min-v1.mp4 && echo DONE
