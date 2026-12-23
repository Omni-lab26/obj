import cv2, numpy as np, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
B='../blend/out'; W,H=1920,1080; FPS=24; TOT=int(11.2*24)
FT='/home/user/kv/keizai-video/public/fonts/NotoSansJP-Bold.ttf'
rng=np.random.default_rng(1)
import json
yy,xx=np.mgrid[0:H,0:W].astype('float32'); xn=(xx/W-.5)*2; yn=(yy/H-.5)*2
vig=1-.42*np.clip((xn**2*.75+yn**2*.8)-.25,0,1.3)**1.2
grains=[cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype('float32'),(0,0),.9) for _ in range(9)]; grains=[g/g.std() for g in grains]
def rd(p):
    im=cv2.imread(p); 
    if im is None: return np.zeros((H,W,3),'float32')
    return cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC).astype('float32')[:,:,::-1]/255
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
    g=np.roll(grains[f%9],(rng.integers(0,400),rng.integers(0,400)),(0,1)); s=s+(g*(.007+.030*np.sqrt(np.clip(l,0,1))*(1-l*.6)))[...,None]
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


import film as MF, glob
B='../blend/out'; C=json.load(open('cues.json')); SH=C['shots']; A=C['at']; E=C['e']; FPS=24; TOT=int(C['end']*FPS); SRC=json.load(open('src.json'))
def lerp(a,b,x): return a+(b-a)*x
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def clip(n,k,rate=1.):
    """Archive film, extracted to clips/<n>/%04d.jpg at 24 fps. Blends neighbours when slowed down."""
    fs=clip.d.setdefault(n,sorted(glob.glob(f'clips/{n}/*.jpg'))); j=min(max(k*24*rate,0),len(fs)-1); a=int(j); r=j-a if rate<1 else 0; g=lambda q:cv2.imread(fs[min(q,len(fs)-1)])[:,:,::-1].astype('float32')/255
    return g(a) if r<.05 else g(a)*(1-r)+g(a+1)*r
clip.d={}
def cover(a,z=1.,cx=.5,cy=.5,W2=W,H2=960):
    h,w=a.shape[:2]; sc=max(W2/w,H2/h)*z; x=np.clip(cx*w*sc,W2/2,w*sc-W2/2); y=np.clip(cy*h*sc,H2/2,h*sc-H2/2)
    return np.clip(cv2.warpAffine(a,np.float32([[sc,0,W/2-x],[0,sc,H/2-y]]),(W,H),flags=cv2.INTER_CUBIC if sc>1 else cv2.INTER_AREA,borderValue=(0,0,0)),0,1)
def mono(im,gam=1.35,gain=.95,tint=(1.02,.98,.90),keep=0.):
    g=im@np.float32([.3,.59,.11]); g=np.clip((g-.05)/.88,0,1)**gam*gain; return g[...,None]*np.float32(tint)*(1-keep)+np.clip(im,0,1)**gam*gain*keep
def gate(im,w=1240,h=930,s=3.):
    """The film as projected: 4:3 picture floating in the dark with a soft, slightly breathing edge."""
    m=np.clip((w/2-np.abs(xx-W/2))/s,0,1)*np.clip((h/2-np.abs(yy-H/2))/s,0,1); r=cv2.GaussianBlur(cv2.resize(im*m[...,None],(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),16); return im*m[...,None]+cv2.resize(r,(W,H))*.16*(1-m)[...,None]
def seq(d,j,mx):
    j=np.clip(j,0,mx); j0=int(j//2*2); r=(j-j0)/2; a=rd(f'{B}/{d}/{j0:04d}.png'); return a if r<.03 or j0>=mx else a*(1-r)+rd(f'{B}/{d}/{min(j0+2,mx):04d}.png')*r
def center(TX,s,y,z,al,sp):
    dd=ImageDraw.Draw(Image.new('L',(8,8))); w=sum(dd.textlength(c,font=fnt(z))+sp for c in s)-sp; TX.append((s,(W-w)/2,y,z,al,sp))
def frame(f):
    global rng; rng=np.random.default_rng(9000+f); t=f/FPS; TX=[]; gr=True
    for n,a,b in SH:
        if a<=t<b: break
    k=t-a; d=b-a; e=k/d; F=lambda x,y=None,o=.25:float(ease((t-x)/.45)*(1-ease((t-(y or b)+o)/o)))
    if n=='film':
        im=MF.frame(k)*smooth(k/.25); q=A['q1']
        TX+=[('「私の個人的な書類は、すべて、すみやかに破棄すること」',150,742,44,F(q+.1),2),('※所得税に必要な書類と、長女（できないときは代わりの1人）が残すと選んだものは除く',152,812,33,F(q+.2),1),('遺言 第5条(C)より（番組訳）　写しの白黒を反転・読み上げはAI音声（本人の声ではありません）',152,868,24,F(q+.5)*.8,1)]
    elif n=='run2':
        tz=A['n4a']-a-.35; im=MF.frame2(k,tz); TX+=[('1人 2,000万ドル（約32億円）',150,742,58,F(A['n4b']+.1),2),('遺言 第8条(A)　1ドル159.62円（2026年12月1日）で計算',152,836,28,F(A['n4b']+.35),1),('長女と次男には、長男が受け取る農場の評価額と同じ額を上乗せ（第6条(A)）',152,882,26,F(A['n4b']+.35)*.85,1),('遺言の写し（白黒を反転）',-120,884,24,F(a+.3)*.8,1)]
    elif n=='kids':
        NT=[A['n6c']-a+x for x in (.95,1.40,1.85)]; im=MF.names(k,NT); TX+=[('長女 スーザンさん',150,748,36,F(a+NT[0]),1),('長男 ハワードさん',560,748,36,F(a+NT[1]),1),('次男 ピーターさん',970,748,36,F(a+NT[2]),1),('映っているのは第8条。任せる決まりは第2条(A)・第12条(D)(3)',152,824,26,F(a+.1)*.85,1)]
    elif n in SRC:
        c=SRC[n]; z=lerp(c.get('z0',1.),c.get('z1',1.05),smooth(e) if c.get('ez',1) else e); cx=lerp(c.get('x0',.5),c.get('x1',c.get('x0',.5)),smooth(e)); cy=lerp(c.get('y0',.5),c.get('y1',c.get('y0',.5)),smooth(e))
        if 'img' in c:
            if c['img'] not in clip.d: clip.d[c['img']]=cv2.imread(c['img'])[:,:,::-1].astype('float32')/255
            src=clip.d[c['img']]
        else: src=clip(c.get('dir',n),k+c.get('off',0),c.get('rate',1.))
        im=mono(cover(src,z,cx,cy),c.get('gam',1.35),c.get('gain',.95),c.get('tint',(1.02,.98,.90)),c.get('keep',0.))
        if c.get('gate'): im=gate(im)
        if c.get('side'): im*=(lerp(1,.18,smooth((xx/W-c['side'])/.35)) if c['side']>0 else lerp(1,.18,smooth((-c['side']-xx/W)/.35)))[...,None]
        im*=smooth(k/c['fi']) if c.get('fi') else 1; im*=smooth((b-t)/c['fo']) if c.get('fo') else 1
        for s,x,y,sz,t0,al,sp in c.get('txt',[]): 
            T=F(a+t0 if isinstance(t0,(int,float)) else (E|A)[t0[1:]])*al; TX.append((s,x,y,sz,T,sp)) if x!=0 else center(TX,s,y,sz,T,sp)
    elif n=='zero':
        im=np.zeros((H,W,3),'float32'); g=F(a+.18,b,.3); center(TX,'約0.04%',430,120,g,4); center(TX,'3人分の現金は、バフェットさんの株の',372,34,g*.9,2); center(TX,'長女・次男への上乗せの現金、農場・不動産などは含まない',606,28,g*.8,1)
    elif n=='slips':
        im=xf(rd(f"{B}/slips2/{int(np.interp(k,[0]+[x-a for x in C['land']]+[C['land'][2]-a+2.6],[0,15.6,58.7,100.8,163])):04d}.png"),1+.03*smooth(e),.5,.5)
        TX+=[('遺言 第12条(D)(4)　寄付などは全員一致、株の議決権だけは多数決',120,900,30,F(A['n7b']),1),('再現イメージ（CG）',-120,906,24,F(a+.2),1)]
    elif n=='pen':
        im=np.clip(xf(rd(f'{B}/pen2/{min(int(k*24),122):04d}.png'),1.20+.05*e,0,.62),0,1)**1.5*.95; q=A['q2']; px,py=.52*W,.62*H
        im=im*(np.exp(-(((xx-px)/900)**2+((yy-py)/520)**2))*.9+.10)[...,None]*np.float32([1.10,1.0,.84])     # one pool of warm light where the nib waits
        TX+=[('「子どもが大人になったら、遺言は、',150,140,44,F(q+.05),2),('署名する前に、読んでもらいなさい」',150,204,44,F(q+.05),2),('2024年11月25日　本人が公表した手紙より（番組訳）',164,280,26,F(q+.3)*.9,1),('読み上げはAI音声（本人の声ではありません）',164,320,24,F(q+.3)*.8,1),('再現イメージ（CG）',-120,906,24,F(a+.2),1)]
    else:
        im=np.zeros((H,W,3),'float32'); al=float(smooth((k-.35)/1.1)*(1-smooth((t-C['end']+.6)/.5))); center(TX,'子どもに財産を残さなかった',430,80,al,5+2*k/4); center(TX,'大富豪の考え方',548,80,al,5+2*k/4)
    sh=dict(kids=.86,run2=.6*float(smooth((t-A['n4b']+.4)/.5)),b1=.45,b2=.35,b5=.6,b6=.6,b7=.55,b8=.6,b9=.6,court=.6,road=.5,slips=.75).get(n,0)
    if n=='kids': im=im*(1-.96*smooth((yy/H-.625)/.045))[...,None]
    elif sh: im=im*(1-sh*smooth((yy/H-.60)/.17))[...,None]            # the lower edge falls into shadow so captions stay readable
    j=1 if n not in('zero','title') else 0
    im=film(xf(im,1.006,dx=j*(np.sin(f*.55)*.5+rng.normal(0,.15)),dy=j*(np.cos(f*.43)*.5+rng.normal(0,.15))),f); TX=[x for x in TX if x[4]>0]
    if TX: im=text(im,TX)
    im[:60]=0; im[-60:]=0
    return (np.clip(im,0,1)*255+rng.uniform(-.5,.5,im.shape)).round().clip(0,255).astype('uint8')
if __name__=='__main__':
    if sys.argv[1]=='chk':
        fs=[float(v) for v in sys.argv[2].split(',')]; ims=[cv2.resize(frame(min(TOT-1,int(v*FPS)))[:,:,::-1],(800,450),interpolation=cv2.INTER_AREA) for v in fs]
        while len(ims)%2: ims.append(ims[-1]*0)
        cv2.imwrite('chk.jpg',np.vstack([np.hstack(ims[i:i+2]) for i in range(0,len(ims),2)]))
    else:
        cv2.setNumThreads(1); a,b=int(sys.argv[2]),min(TOT,int(sys.argv[3])); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-threads','1','-crf','17','-preset','fast','-pix_fmt','yuv420p',sys.argv[1]],stdin=subprocess.PIPE)
        for f in range(a,b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); print(sys.argv[1],p.wait())
