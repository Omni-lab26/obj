import cv2, numpy as np, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
B='../blend/out'; W,H=1920,1080; FPS=24; TOT=int(11.2*24)
FT='/home/user/kv/keizai-video/public/fonts/NotoSansJP-Bold.ttf'
rng=np.random.default_rng(1)
CUTS=[('desk',0,106),('iv',106,143),('blocks',143,191),('chairs',191,256),('black',256,TOT)]
yy,xx=np.mgrid[0:H,0:W].astype('float32'); xn=(xx/W-.5)*2; yn=(yy/H-.5)*2
vig=1-.55*np.clip((xn**2*.75+yn**2*.8)-.25,0,1.3)**1.2
grains=[cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype('float32'),(0,0),.9) for _ in range(9)]; grains=[g/g.std() for g in grains]
def rd(p):
    im=cv2.imread(p); 
    if im is None: return np.zeros((H,W,3),'float32')
    return cv2.resize(im,(W,H),interpolation=cv2.INTER_LANCZOS4).astype('float32')[:,:,::-1]/255
def xf(im,s,cx=.5,cy=.5,dx=0,dy=0):
    M=np.float32([[s,0,(1-s)*cx*W+dx],[0,s,(1-s)*cy*H+dy]]); return cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
def noir(im,k):
    im=xf(im,1.03+.045*k,.70,.5,dy=26)
    g=im@np.float32([.3,.59,.11]); im=g[...,None]*.62+im*.38            # nearly monochrome
    u=np.clip((xx/W-.56)/.26,0,1); side=1.12-.90*(u*u*(3-2*u))      # soft light from the left
    im=im*side[...,None]; im=np.clip(im,0,1)**1.3*1.75
    return im*np.float32([1.05,.97,.86])*(.25+.75*np.clip(g*2.2,0,1))[...,None]+np.float32([.004,.008,.015])
def film(im,f):
    s=im**1.0; hi=np.clip(s-.55,0,1); small=cv2.resize(hi,(W//4,H//4),interpolation=cv2.INTER_AREA)
    gl=cv2.GaussianBlur(small,(0,0),7)*np.float32([1,.52,.28])*.9+cv2.GaussianBlur(small,(0,0),32)*np.float32([1,.62,.4])*.8
    s=1-(1-np.clip(s,0,1))*(1-np.clip(cv2.resize(gl,(W,H)),0,1)*.8)
    s=s*vig[...,None]; l=s@np.float32([.3,.59,.11]); s=s+np.float32([.006,.010,.017])*(1-l)[...,None]    # cool lifted blacks
    g=np.roll(grains[f%9],(rng.integers(0,400),rng.integers(0,400)),(0,1)); s=s+(g*(.010+.030*np.sqrt(np.clip(l,0,1))*(1-l*.6)))[...,None]
    return s
def ease(x): x=np.clip(x,0,1); return 1-(1-x)**3
def fnt(z): return ImageFont.truetype(FT,z)
def text(im,items):
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(lay)
    for s,x,y,z,a,sp in items:
        if a<=0: continue
        f=fnt(z); w=[d.textlength(c,font=f)+sp for c in s]; X=x if x>=0 else W+x-sum(w)+sp
        for c,cw in zip(s,w): d.text((X,y),c,font=f,fill=(236,230,218,int(255*a))); X+=cw
    a=np.asarray(lay).astype('float32')/255; al=a[...,3:]; sh=cv2.GaussianBlur(al,(0,0),7)[...,None]*.75
    return (im*(1-sh))*(1-al)+a[...,:3]*al
def fade(f,a,b): return ease((f-a)/12)*(1-ease((f-b+5)/5))
def frame(f):
    for n,a,b in CUTS:
        if a<=f<b: break
    k=f-a; im=np.zeros((H,W,3),'float32') if n=='black' else None
    if n in('desk','blocks','chairs'):
        q=lambda j:f'{B}/{n}/{j:04d}.png'
        if os.path.exists(q(k)): im=rd(q(k))
        elif os.path.exists(q(k+1)): im=(rd(q(k-1))+rd(q(k+1)))/2   # CG is rendered every other frame
        else: im=rd(q(k-1))
    if n=='blocks': im=im**1.12*.68 if k<17 else im
    if n=='iv': im=noir(rd(f'iv/{min(k+1,46):03d}.png'),k/37)
    jx,jy=np.sin(f*1.7)*.5+rng.normal(0,.35),np.cos(f*1.3)*.4+rng.normal(0,.3)
    im=film(xf(im,1.006,dx=jx,dy=jy),f)
    T=[]
    if n=='desk': T+=[('遺言　2024年7月24日 署名',120,872,38,fade(f,46,b),3),('再現イメージ（CG）',-120,882,28,fade(f,14,b),1)]
    if n=='iv': T+=[('資料映像　2011年2月 ホワイトハウス公開',120,880,30,ease((k+6)/12),1),('映像：The White House（Public Domain）',120,922-4+4,24,ease((k+6)/12)*.85,1)]
    if n=='blocks': T+=[('ブロック1個＝株全体の1%',120,842,38,ease((k+4)/10),2),('光の幅＝子ども3人に残す現金',120,896,38,ease((k-17)/8),2),('遺言第8条・APが報じた株の額から計算',-120,908,24,ease((k+4)/10)*.8,1)]
    if n=='chairs': T+=[('再現イメージ（CG）',-120,882,28,ease((k+2)/10),1)]
    if T: im=text(im,T)
    im[:60]=0; im[-60:]=0
    return (np.clip(im,0,1)*255+rng.uniform(-.5,.5,im.shape)).round().clip(0,255).astype('uint8')
if len(sys.argv)>1:
    for f in map(int,sys.argv[1].split(',')): cv2.imwrite(f'chk{f:03d}.jpg',cv2.resize(frame(f)[:,:,::-1],(960,540),interpolation=cv2.INTER_AREA))
else:
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i','mix.wav','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart','doc-sample-v1.mp4'],stdin=subprocess.PIPE)
    for f in range(TOT): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); print(p.wait())
