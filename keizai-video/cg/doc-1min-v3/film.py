# Shot 1: the real court copy of the will, inverted, run through like microfilm until one sentence stops under the lens.
import cv2,numpy as np
W,H=1920,1080
P=[255-cv2.imread(f'w-0{i}.png',0) for i in (1,2,3,4,5)]; h=max(p.shape[0] for p in P); wm=max(p.shape[1] for p in P); P=[cv2.copyMakeBorder(p,0,h-p.shape[0],90,90+wm-p.shape[1],cv2.BORDER_CONSTANT,value=0) for p in P]; strip=np.hstack(P).astype('float32')/255; pw=P[0].shape[1]; assert len({p.shape[1] for p in P})==1,[p.shape for p in P]
half=cv2.resize(strip,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
# target line on page 5 ("of my personal files shall be promptly destroyed"), in 330-dpi pixels
X0=pw*4+90; LX,LY=X0+475*3,1213*3
def sm(x): x=np.clip(x,0,1); return x*x*(3-2*x)
yy,xx=np.mgrid[0:H,0:W].astype('float32')
def pos(t):
    # 0-1.9 s: fast run with two hesitations, then settle on the page; 2.3-3.4 s: jump of the lens to the sentence; then a slow creep
    k=np.interp(t,[0,.55,.8,1.3,1.5,2.0,2.25],[0,1.25,1.42,2.6,2.75,3.96,4.0]); cx=pw*(k+.5); cy=h*.5; z=.40
    g=sm((t-2.55)/.75); g=g*g*(3-2*g) if g<1 else 1
    cx=cx*(1-g)+LX*g; cy=cy*(1-g)+LY*g; z=z*(1-g)+1.12*g; z*=1+.055*max(0,t-3.3)/6
    return cx,cy,z
def frame(t):
    v=abs(pos(t+.02)[0]-pos(t-.02)[0])*pos(t)[2]+abs(pos(t+.02)[2]-pos(t-.02)[2])*900; n=int(np.clip(v/2.2,3,30)); acc=np.zeros((H,W),'float32')
    for i in range(n):
        cx,cy,z=pos(t+(i/n-.5)/24*.9); src,s=(half,.5) if z<.5 else (strip,1.); M=np.float32([[z/s,0,W/2-cx*z],[0,z/s,H/2-cy*z]]); acc+=cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_LINEAR)
    a=acc/n; g=float(sm((t-3.2)/.8))
    if g>0:
        d=np.clip((np.abs(yy-H*.5-(xx-W/2)*-.036)-48)/120,0,1)*g; b1,b2=cv2.GaussianBlur(a,(0,0),3.5),cv2.GaussianBlur(a,(0,0),11); a=np.where(d<.5,a*(1-2*d)+b1*2*d,b1*(2-2*d)+b2*(2*d-1)); a*=1-.62*d
    r=np.sqrt(((xx-W/2)/1150)**2+((yy-H/2)/700)**2); a=a*(1-.75*np.clip(r-.35,0,1)); halo=cv2.GaussianBlur(a,(0,0),16)
    a=a*1.05+halo*.55+.012*(1-np.clip(r,0,1)); return np.clip(a[...,None]*np.float32([.93,1.0,.92]),0,1)

_c={}
def strip2():
    if 's' not in _c:
        Q=[255-cv2.imread(f'w-0{i}.png',0) for i in (5,6,7,8,9)]; Q=[cv2.resize(q,(3010,4700)) for q in Q]; a=np.hstack([cv2.copyMakeBorder(q,0,0,90,90,cv2.BORDER_CONSTANT,value=0) for q in Q]).astype('float32')/255; _c['s']=a; _c['h']=cv2.resize(a,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    return _c['s'],_c['h']
PW=3190; K2=([0,.12,.65,.85,1.2,1.65],[0,.05,1.5,1.75,3.1,4.0])   # second run: slower, it is being read now
AM=(PW*4+90+372*3.2,888*3.013); NM=(PW*4+90+500*3.2,822*3.013)
def soft(a,g,lines,half=48,drop=.62):
    d=np.ones((H,W),'float32')
    for ly,sl in lines: d=np.minimum(d,np.clip((np.abs(yy-ly-(xx-W/2)*sl)-half)/120,0,1))
    d*=g; b1,b2=cv2.GaussianBlur(a,(0,0),3.5),cv2.GaussianBlur(a,(0,0),11); a=np.where(d<.5,a*(1-2*d)+b1*2*d,b1*(2-2*d)+b2*(2*d-1)); return a*(1-drop*d)
def fin(a):
    r=np.sqrt(((xx-W/2)/1150)**2+((yy-H/2)/700)**2); a=a*(1-.75*np.clip(r-.35,0,1)); halo=cv2.GaussianBlur(a,(0,0),16); a=a*1.05+halo*.55+.012*(1-np.clip(r,0,1)); return np.clip(a[...,None]*np.float32([.93,1.0,.92]),0,1)
def shot(pf,t):
    full,hf=strip2(); v=np.hypot((pf(t+.02)[0]-pf(t-.02)[0])*pf(t)[2],abs(pf(t+.02)[2]-pf(t-.02)[2])*900); n=int(np.clip(v/2.2,3,30)); acc=np.zeros((H,W),'float32')
    for i in range(n):
        cx,cy,z=pf(t+(i/n-.5)/24*.9); src,s=(hf,.5) if z<.5 else (full,1.); acc+=cv2.warpAffine(src,np.float32([[z/s,0,W/2-cx*z],[0,z/s,H/2-cy*z]]),(W,H),flags=cv2.INTER_LINEAR)
    return acc/n
def frame2(t,tz):
    """tz: when the lens starts to close in on the amount."""
    def pf(t):
        k=np.interp(t,*K2); cx=PW*(k+.5); cy=4700*.5; z=.40; g=sm((t-tz)/.9); g=sm(g); cx=cx*(1-g)+AM[0]*g; cy=cy*(1-g)+AM[1]*g; z=z*(1-g)+1.25*g; return cx,cy,z*(1+.012*max(0,t-tz-.9))
    a=shot(pf,t); g=float(sm((t-tz-.55)/.7)); return fin(soft(a,g,[(H*.5,-.012)]) if g>0 else a)
def names(t,ts):
    """The same page again: the three names, lit one after another."""
    z=.86*(1+.01*t); a=shot(lambda q:(NM[0],NM[1]+25,.86*(1+.01*q)),t); a=a*.16+cv2.GaussianBlur(a,(0,0),3)*.10+0; raw=shot(lambda q:(NM[0],NM[1]+25,.86*(1+.01*q)),t)
    px=lambda x:W/2+(PW*4+90+x*3.2-NM[0])*z; py=lambda y:H/2+(y*3.013-NM[1]-25)*z; m=np.zeros((H,W),'float32')
    for (bx,tt) in zip(([(351,442,847)],[(702,818,799),(182,263,848)],[(478,645,844)]),ts):
        g=float(sm((t-tt)/.16))
        for x0,x1,y in bx: m=np.maximum(m,g*np.clip(np.minimum(xx-px(x0-(80 if y==847 else 0))+14,px(x1)+14-xx)/14,0,1)*np.clip((48-np.abs(yy-py(y)+0))/12,0,1))
    return fin(a*(1-m)+raw*m*1.15)
if __name__=='__main__':
    cv2.imwrite('s1.jpg',np.vstack([np.hstack([cv2.resize((frame(t)*255).astype('uint8'),(800,450),interpolation=cv2.INTER_AREA) for t in r]) for r in ((.3,.8),(1.45,2.4),(2.95,6.0))]))
