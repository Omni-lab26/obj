import sys,cv2,numpy as np,subprocess,glob
sys.path.insert(0,'../d13'); B='../blend/out/'
def out(n): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',n],stdin=subprocess.PIPE)
cv2.setNumThreads(2); w=sys.argv[1]
def seq(d,step,j,mx):
    j=min(max(j,0),mx); a=int(j//step*step); r=(j-a)/step; g=lambda q:cv2.resize(cv2.imread(f'{B}{d}/{min(q,mx):04d}.png'),(1920,1080),interpolation=cv2.INTER_CUBIC).astype('float32'); return g(a)*(1-r)+(g(a+step)*r if r>.02 else 0) if r>.02 else g(a)
if w=='names':
    import os; os.chdir('../d13'); import paper as M; p=out('../d14/src/names.mp4')
    for f in range(24*9): p.stdin.write((np.clip(M.names(min(f/24,99)*.55,(.55,1.05,1.55)),0,1)[:,:,::-1]*255).astype('uint8').tobytes())
elif w=='slips':
    p=out('src/slips.mp4'); mx=int(sorted(glob.glob(B+'slips2/*.png'))[-1][-8:-4]); st=int(sorted(glob.glob(B+'slips2/*.png'))[1][-8:-4])
    for f in range(24*9): p.stdin.write(seq('slips2',st,np.interp(f/24,[0,1.2,3.0,4.8,8.6],[0,15.6,58.7,100.8,mx]),mx).clip(0,255).astype('uint8').tobytes())
else:
    p=out('src/pen.mp4'); mx=int(sorted(glob.glob(B+'pen2/*.png'))[-1][-8:-4]); st=int(sorted(glob.glob(B+'pen2/*.png'))[1][-8:-4])
    for f in range(24*11): p.stdin.write(seq('pen2',st,f/(24*10.5)*mx,mx).clip(0,255).astype('uint8').tobytes())
p.stdin.close(); p.wait()
