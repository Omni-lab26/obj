import cv2,numpy as np,subprocess,sys
S='..'; W,H=1920,1080
def pipe(out,fps=24): return subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r',str(fps),'-i','-','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
def wb(a,b,out):
    # the interview: 640x360, black studio.  Enlarged 2.55x on black, so the face is not blown up more than needed; the site's logo sits on empty black and is painted over (credited in the description)
    v=cv2.VideoCapture('../mof_hi.mp4'); v.set(cv2.CAP_PROP_POS_MSEC,a*1000); p=pipe(out,23.976); sc=2.62; w,h=int(640*sc),int(360*sc); x0=W-w+30; y0=H-h; prev=None
    fx=np.clip((np.arange(w)-0)/150,0,1)[None,:,None]; fy=np.clip(np.arange(h)/90,0,1)[:,None,None]
    for i in range(int((b-a)*23.976)):
        ok,f=v.read(); f=f.astype('f'); f[:60,560:]=0
        g=f if prev is None else f*.72+prev*.28; prev=f                               # a little temporal smoothing against block noise
        g=cv2.resize(g,(w,h),interpolation=cv2.INTER_LANCZOS4); bl=cv2.GaussianBlur(g,(0,0),2.2); g=g+(g-bl)*.55
        g=np.clip((g-14)/(255-14),0,1); L=g.mean(2,keepdims=True); g=(L+(g-L)*.80)*np.array([.93,.99,1.0],'f'); g=g**1.04
        o=np.zeros((H,W,3),'f'); ww=min(w,W-x0); o[y0:,x0:x0+ww]=(g*fx*fy)[:,:ww]
        o+=np.random.normal(0,.010,(H//2,W//2)).repeat(2,0).repeat(2,1)[...,None]*(.4+o.mean(2,keepdims=True))
        p.stdin.write((np.clip(o,0,1)*255).astype('uint8').tobytes())
    p.stdin.close(); p.wait()
def sf():
    v=cv2.VideoCapture(S+'/../doc7/sf/pan.mov'); f0=None; F=[]
    n=int(v.get(7)); ok,f=v.read(); m=f.max(2).mean(1); r=np.where(m>40)[0]; c=np.where(f.max(2).mean(0)>30)[0]; print('picture rows',r[0],r[-1],'cols',c[0],c[-1],f.shape,n)
def room(sec,out):
    r=lambda k:(cv2.imread(f'{S}/../blend/out/room_{k}/0000.png').astype('f')/255)**2.2
    N,D=r('night'),r('dawn'); p=pipe(out); n=int(sec*24); hh,ww=N.shape[:2]; st=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
    for i in range(n):
        t=i/n; d=st((t-.30)/.62); a=1-st((t-.45)/.4); im=(N*1.9*a+D*(d**1.7)*.95)
        z=1.0+.085*t; w,h=1920*1.16/z,1080*1.16/z; w,h=min(w,ww),min(h,hh); cx,cy=ww*.5-ww*.012*t,hh*.5+hh*.012*t
        M=np.array([[w/1920,0,cx-w/2],[0,h/1080,cy-h/2]],'f'); g=cv2.warpAffine(im,M,(1920,1080),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
        g=np.clip(g,0,1)**(1/2.2); g+=np.random.normal(0,.012,(540,960)).repeat(2,0).repeat(2,1)[...,None]
        p.stdin.write((np.clip(g,0,1)*255).astype('uint8').tobytes())
    p.stdin.close(); p.wait()
k=sys.argv[1]
if k=='wb1': wb(42.0,54.2,'src/wb1.mp4')
if k=='wb2': wb(100.2,121.5,'src/wb2.mp4')
if k=='sf': sf()
if k=='room': room(float(sys.argv[2]),'src/room.mp4')
