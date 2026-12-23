import cv2, numpy as np, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
B='../blend/out'; W,H=1920,1080; FPS=24; TOT=int(11.2*24)
FT='/home/user/kv/keizai-video/public/fonts/NotoSansJP-Bold.ttf'
rng=np.random.default_rng(1)
import json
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

PH='/home/user/kv/keizai-video/public/line/photos/'
T=json.load(open('cues.json')); FPS=24; TOT=int(T['end']*FPS); PG=json.load(open('pages.json'))
def lerp(a,b,x): return a+(b-a)*x
def smooth(x): x=np.clip(x,0,1); return x*x*(3-2*x)
hx,hy=xx[::3,::3],yy[::3,::3]
tex={}
def tx(n):
    if n not in tex: 
        a=cv2.imread(n)[:,:,::-1].astype('float32')/255; tex[n]=[a**1.5]+[cv2.GaussianBlur(a**1.5,(0,0),s) for s in (4,10,24)]
    return tex[n]
def page(n,cam,tgt,lens,spots,foc,amb=1.):
    """Paper lying on a desk seen by a pinhole camera. Units: texture px. spots: [(x,y,rx,ry,gain)]."""
    cam,tgt=np.float32(cam),np.float32(tgt); z=tgt-cam; z/=np.linalg.norm(z); r=np.cross(z,np.float32([0,0,-1])); r/=np.linalg.norm(r); u=np.cross(z,r)
    if np.dot(u,np.float32([0,1,0]))<0: u=-u
    if r[0]<0: r=-r
    R=np.stack([r,u,z]); t=-R@cam; K=np.float32([[lens*W/36,0,W/2],[0,lens*W/36,H/2],[0,0,1]])
    Hm=K@np.stack([R[:,0],R[:,1],t],1); Hi=np.linalg.inv(Hm); w=Hi[2,0]*hx+Hi[2,1]*hy+Hi[2,2]; px=(Hi[0,0]*hx+Hi[0,1]*hy+Hi[0,2])/w; py=(Hi[1,0]*hx+Hi[1,1]*hy+Hi[1,2])/w
    dep=(R[2,0]*px+R[2,1]*py+t[2]); fd=R[2,0]*foc[0]+R[2,1]*foc[1]+t[2]; c=np.clip(np.abs(dep-fd)/fd*9-.5,0,3); c=cv2.resize(c.astype('float32'),(W,H))
    L=[cv2.warpPerspective(q,Hm,(W,H),flags=cv2.INTER_AREA if i==0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(.02,.012,.008)) for i,q in enumerate(tx(n))]
    im=np.zeros((H,W,3),'float32')
    for i in range(4): im+=L[i]*np.clip(1-np.abs(c-i),0,1)[...,None]
    li=np.zeros_like(px,dtype='float32')
    for sx,sy,rx,ry,g in spots: li+=g*np.exp(-(((px-sx)/rx)**2+((py-sy)/ry)**2)**1.4)
    li=cv2.resize(li.astype('float32'),(W,H))[...,None]
    return im*(li*np.float32([1,.70,.42])*.72+np.float32([.045,.07,.11])*amb)
def night(n,s,cx,cy,k,skyh,cool=1.):
    """Daylight record photo printed down to night. The sky is held back; nothing is added."""
    a=tx(n)[0]**(1/1.5); h,w=a.shape[:2]; sc=max(W/w,H/h)*s; M=np.float32([[sc,0,W/2-cx*w*sc],[0,sc,H/2-cy*h*sc]]); im=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC if sc>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    im=np.clip(im,0,1); g=im@np.float32([.3,.59,.11]); sky=np.clip((im[...,2]-im[...,0])*5+(g-.62)*2.2,0,1)*np.clip((skyh*H-yy)/160,0,1); sky=cv2.GaussianBlur(sky,(0,0),5)
    im=g[...,None]*.7+im*.3; im=im**1.9*.62*(1-.86*sky)[...,None]; pool=np.exp(-(((xx/W-.5)/.42)**2+((yy/H-.56)/.38)**2)); return im*np.float32([.62,.82,1.15])*(.25+1.0*pool)[...,None]
def port(s,k):
    """2015 portrait, relit with one soft light from the left; the room behind goes dark. The face itself is untouched."""
    a=tx(PH+'bf3_buffett_2015.jpg')[0]**(1/1.5); h,w=a.shape[:2]; sc=H/h*s; cx,cy=.55,.34; X,Y=.70*W,.42*H; im=np.clip(cv2.warpAffine(a,np.float32([[sc,0,X-cx*w*sc],[0,sc,Y-cy*h*sc]]),(W,H),flags=cv2.INTER_CUBIC,borderValue=(0,0,0)),0,1)
    g=im@np.float32([.3,.59,.11]); im=g[...,None]*.66+im*.34; side=1.1-.8*smooth((xx-X+20)/330); L=np.exp(-(np.maximum(0,X-190-xx)/190)**2)*smooth((1.3-yy/H)*1.5)
    return im**1.3*1.35*(side*(.03+.97*L)*smooth((xx-(X-cx*w*sc)-30)/420))[...,None]*np.float32([1.04,.96,.86])
SH=T['shots']
def frame(f):
    global rng; rng=np.random.default_rng(9000+f); t=f/FPS; TX=[]; im=None; sh=1.
    for i,(n,a,b) in enumerate(SH):
        if a<=t<b: break
    k=t-a; d=b-a; e=k/d; F=lambda x,y=None:float(ease((t-x)/.5)*(1-ease((t-(y or b)+.22)/.22)))
    if n=='desk':
        j=k*24*108/(d*24); j0=int(j//2*2); fr=(j-j0)/2; q=lambda z:rd(f'{B}/desk/{min(z,106):04d}.png'); im=q(j0)*(1-fr)+q(j0+2)*fr
        TX+=[('遺言　2024年7月24日 署名',120,872,38,F(a+2.0),3),('再現イメージ（CG）',-120,882,28,F(a+.6),1)]
    if n=='iv': im=noir(rd(f'f60/iv{min(int(k*10)+1,98):03d}.jpg'),e); TX+=[('資料映像　2011年2月 ホワイトハウス公開',120,880,30,F(a-.3),1),('映像：The White House（Public Domain）',120,922,24,F(a-.3)*.85,1)]
    if n=='house':
        im=night(PH+'bf3_house.jpg',1.06+.07*e,.5,.47,k,.62); s=1-.62*smooth((t-T['turn'])/.6); im*=1.45*(.55+.45*s)
        TX+=[('子どもに財産を',150,400,84,F(a+.15)*(.35+.65*s),4),('残さなかった',150,520,84,F(a+.15)*s*s,4),('大富豪',150,640,84,F(a+.15)*(.35+.65*s),4),('バフェットさんの自宅とされる家（米オマハ）　写真：Smallbones（Public Domain・色を加工）',-120,930,22,F(a)*.75,1)]
    if n=='pg8':
        x=PG['8']; c=x['children,']; m=x['($20,000,000).']; g=smooth((t-T['money']+.35)/.9); lx,ly=lerp(c[0]-300,(m[0]+m[2])/2-120,g),lerp(c[1]+30,(m[1]+m[3])/2,g)
        z=lerp(1,.80,smooth(e)); im=page('pg8.png',(lerp(1150,1420,smooth(e)),lerp(2050,1720,smooth(e)),820*z),(lerp(1250,1560,smooth(e)),lerp(640,730,smooth(e)),0),40,[(lx,ly,lerp(700,430,g),lerp(210,120,g),1.5*smooth(k/.35))],(lx,ly))
        TX+=[('遺言 第8条　1人2,000万ドル（約32億円）',120,850,38,F(T['money']),2),('文面は原文どおり（抜粋）・紙は再現',-120,900,24,F(a+.3)*.8,1),('1ドル159.62円で換算',120,908,24,F(T['money'])*.8,1)]
    if n=='solo':
        im=port(1.22+.16*smooth(e),k)
        TX+=[('約0.04%',150,420,150,F(T['hush'],b),4),('遺言 第8条の3人分（約96億円）÷ 株の額（約25兆円）',156,640,30,F(T['hush']+.25,b),1),('農場・不動産などと、それに合わせた上乗せの現金は含まない',156,690,22,F(T['hush']+.25,b)*.85,1),('株の額は2026年12月1日の終値で計算',156,724,22,F(T['hush']+.25,b)*.85,1),('2015年　米国での投資サミット',120,890,26,F(a,T['hush']),1),('写真：U.S. International Trade Administration（Public Domain）',120,928,22,F(a,T['hush'])*.85,1)]
    if n=='omaha': im=night(PH+'bf5_omaha_aerial_2026.jpg',1.10+.05*e,.5,.5,k,.36); TX+=[('米オマハ',120,872,34,F(a),3),('写真：Quintin Soloviev（CC BY 4.0・色を加工）',-120,930,22,F(a)*.75,1)]
    if n=='pg12':
        x=PG['12']; o=x['All']; y=x['BUFFETT']; z=x['FOUNDATION,']; g=smooth((t-T['fund']+.4)/1.0); lx,ly=lerp(o[0]+330,(y[0]+z[2])/2,g),lerp(o[1]+30,y[1]+32,g); q=smooth(e)
        im=page('pg12.png',(lerp(1050,1700,q),lerp(1850,1600,q),760),(lerp(1080,1790,q),lerp(590,650,q),0),42,[(lx,ly,lerp(520,560,g),130,1.5*smooth(k/.35))],(lx,ly))
        TX+=[('遺言 第12条　整理のあとに残るバークシャー株は、すべて新しい財団へ',120,840,36,F(T['fund']),2),('文面は原文どおり（抜粋）・紙は再現',120,900,24,F(a+.3)*.8,1)]
    if n=='chairs':
        L=T['lights']; key=[(a,0),(L[0],4),(L[1],16),(L[2],28),(L[2]+1.6,63)]; j=63
        for (t0,v0),(t1,v1) in zip(key,key[1:]):
            if t0<=t<t1: j=v0+(v1-v0)*(t-t0)/(t1-t0) if v1 in(4,16,28) else lerp(v0,v1,1-(1-(t-t0)/(t1-t0))**1.6)
        if t<L[0]: j=min(j,2)
        elif t<L[1]: j=min(j,14)
        elif t<L[2]: j=min(j,26)
        j=min(j,62); j0=int(j//2*2); fr=(j-j0)/2; im=rd(f'{B}/chairs/{j0:04d}.png'); im=im*(1-fr)+rd(f'{B}/chairs/{min(j0+2,64):04d}.png')*fr if fr>.02 else im
        im=xf(im,1+.09*smooth(max(0,t-L[2])/(b-L[2]+.6)),.5,.52); TX+=[('再現イメージ（CG）',-120,882,28,F(a+.2),1)]
    if n=='eyes':
        im=noir(rd(f'f60/iv{min(int(k*12)+1,98):03d}.jpg'),0); im=xf(im,2.0+.14*smooth(e),.80,.30); im*=smooth(k/.4); TX+=[('資料映像　2011年2月 ホワイトハウス公開',120,890,26,F(a+.3),1)]
    if n=='quote':
        x=PG['q']; ks=[x['enough'],x['anything'],x['nothing']]; ts=[a+.2,T['any'],T['noth']]; lx,ly=ks[0][0]+500,ks[0][1]+190
        g1=smooth((t-ts[1]+.5)/1.0); g2=smooth((t-ts[2]+.5)/1.1); tgt=[((v[0]+v[2])/2,(v[1]+v[3])/2) for v in ks]
        lx=lerp(lerp(lx,tgt[1][0],g1),tgt[2][0]-60,g2); ly=lerp(lerp(ly,tgt[1][1],g1),tgt[2][1],g2); rx=lerp(lerp(900,620,g1),430,g2); ry=lerp(lerp(300,170,g1),160,g2); q=smooth(e); out=1-smooth((t-T['out'])/.12)
        im=page('pgq.png',(lerp(1150,760,q),lerp(2250,2380,q),lerp(1050,880,q)),(lerp(1130,900,q),lerp(760,1180,q),0),36,[(lx,ly,rx,ry,1.5*smooth((t-T['lamp'])/.08)*out)],(lx,ly),out)
        TX+=[('子どもに残す理想の額について　1986年 米フォーチュン誌の記事より（番組訳）',120,868,30,F(T['lamp']+.2,T['out']+.1),2),('紙は再現・読み上げはAI音声',120,914,22,F(T['lamp']+.2,T['out']+.1)*.85,1)]
    if im is None or n=='title':
        im=np.zeros((H,W,3),'float32'); al=float(smooth((k-.25)/.9)*(1-smooth((t-T['end']+.55)/.5))); al=al if n=='title' else 0
        f1,f2='子どもに財産を残さなかった','大富豪の考え方'; dd=ImageDraw.Draw(Image.new('L',(8,8)))
        for s,y in ((f1,430),(f2,548)):
            w=sum(dd.textlength(c,font=fnt(80))+5 for c in s)-5; TX.append((s,(W-w)/2,y,80,al,5))
    im=film(xf(im,1.006,dx=np.sin(f*.55)*.7+np.sin(f*.21)*.8+rng.normal(0,.2),dy=np.cos(f*.43)*.6+rng.normal(0,.2)),f)
    TX=[x for x in TX if x[4]>0]
    if TX: im=text(im,TX)
    im[:60]=0; im[-60:]=0
    return (np.clip(im,0,1)*255+rng.uniform(-.5,.5,im.shape)).round().clip(0,255).astype('uint8')
if __name__=='__main__':
    if sys.argv[1]=='chk':
        fs=[float(v) for v in sys.argv[2].split(',')]; ims=[cv2.resize(frame(min(TOT-1,int(v*FPS)))[:,:,::-1],(800,450),interpolation=cv2.INTER_AREA) for v in fs]
        while len(ims)%2: ims.append(ims[-1]*0)
        cv2.imwrite('chk60.jpg',np.vstack([np.hstack(ims[i:i+2]) for i in range(0,len(ims),2)]))
    else:
        cv2.setNumThreads(1); a,b=int(sys.argv[2]),min(TOT,int(sys.argv[3])); p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-c:v','libx264','-threads','1','-crf','17','-preset','fast','-pix_fmt','yuv420p',sys.argv[1]],stdin=subprocess.PIPE)
        for f in range(a,b): p.stdin.write(frame(f).tobytes())
        p.stdin.close(); print(sys.argv[1],p.wait())
