# The real court copy lying on a dark desk. No sliding: the camera leans in, window light creeps over the page, focus finds the sentence.
import cv2, numpy as np
W,H=1920,1080; yy,xx=np.mgrid[0:H,0:W].astype('float32'); _P={}
def sm(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def page(i):
    if i not in _P:
        a=cv2.imread(f'w-0{i}.png',0).astype('float32')/255; h,w=a.shape; r=np.random.default_rng(i); n=cv2.resize(r.normal(0,1,(h//24,w//24)).astype('float32'),(w,h),interpolation=cv2.INTER_CUBIC)*.012+cv2.resize(r.normal(0,1,(h//3,w//3)).astype('float32'),(w,h))*.014
        a=np.clip((a-.12)/.80,0,1); a=cv2.GaussianBlur(a,(0,0),1.1); _P[i]=np.clip(.13+a*.80+n*(a>.4),0,1)
    return _P[i]
def cam(C,T,fov,roll=0):
    """Homography from page units (x right, y down, width 1) to the screen, with the depth row."""
    C,T=np.float64(C),np.float64(T); f=T-C; f/=np.linalg.norm(f); up=np.float64([np.sin(roll),-np.cos(roll),0]); r=np.cross(up,f)*-1; r=np.cross(f,up); r=r*(1 if r[0]>0 else -1); r/=np.linalg.norm(r); u=np.cross(r,f); u=u*(1 if u@up>0 else -1); F=W/2/np.tan(np.radians(fov)/2); R=np.stack([r,-u,f]); K=np.float64([[F,0,W/2],[0,F,H/2],[0,0,1]]); M=K@R; return np.stack([M[:,0],M[:,1],-M@C],1)
def shoot(i,C,T,fov,roll,fy,light,ap=26.,lit=None):
    a=page(i); h,w=a.shape; M=cam(C,T,fov,roll); S=np.diag([1/w,1/w,1.]); G=M@S; Gi=np.linalg.inv(M); q=np.stack([xx,yy,np.ones_like(xx)],-1)@Gi.T.astype('float32'); d=1/np.abs(q[...,2]); X=q[...,0]/q[...,2]; Y=q[...,1]/q[...,2]
    big=np.float64([[1.5,0,0],[0,1.5,0],[0,0,1]])@G; im=cv2.resize(cv2.warpPerspective(a,big,(W*3//2,H*3//2),flags=cv2.INTER_AREA,borderValue=.0),(W,H),interpolation=cv2.INTER_AREA)
    on=cv2.GaussianBlur(((X>0)&(X<1)&(Y>0)&(Y<h/w)).astype('float32'),(0,0),1.2); im=im*on+.03*(1-on)*(1+.5*np.sin(Y*70+3*np.sin(X*4)))
    df=float((M@np.float64([T[0],fy,1]))[2]); coc=np.abs(1-df/d)*ap*4; coc=np.clip(coc,0,26); L=[0,2.2,5,10,18,26]; B=[im]+[cv2.GaussianBlur(im,(0,0),s) for s in L[1:]]; o=np.zeros_like(im)
    for k in range(len(L)):
        up=np.clip((coc-L[k-1])/(L[k]-L[k-1]),0,1) if k else 1.; dn=np.clip((L[k+1]-coc)/(L[k+1]-L[k]),0,1) if k+1<len(L) else 1.
        o+=B[k]*np.minimum(up,dn)
    g=light(X,Y); 
    if lit is not None: g=np.maximum(g,lit(X,Y))
    o=o[...,None]*g[...,None]*np.float32([1.06,.96,.80])+o[...,None]*np.float32([.020,.028,.042]); hi=cv2.GaussianBlur(np.clip(o-.45,0,1),(0,0),30); return np.clip(o+hi*.5,0,1)
def slats(X,Y,off,ang=.42,p=.30,duty=.62,soft=.10):
    v=X*np.sin(ang)+Y*np.cos(ang)+off; k=np.abs(((v/p)%1)-.5)*2; return sm((duty-k)/soft/2+.5)
S1Y=3639/2847; 
def open_(t,D):
    """5(C). Dark -> the light of a window moves up the page and reaches the sentence as it is read."""
    e=sm(t/D); g=1-(1-min(t/2.6,1))**3; C=(.40+.05*e,S1Y+.62-.10*e,-(1.02-.26*e)); T=(.47+.02*e,S1Y+.02-.0*e,0)
    r=.30+.70*float(sm((t+.1)/1.9)); f=S1Y+.55*(1-float(sm((t-.5)/1.7)))
    def light(X,Y): c=S1Y+.9*(1-r); band=np.exp(-((Y-c-(X-.5)*.28)/.17)**2); return .95*band*(.42+.58*slats(X,Y,t*.012))*min(1,.25+t/.5)
    return shoot(5,C,T,36,.036,f,light)
def amount(k,tz):
    """8(A). The same desk later in the day, from the other side: the camera is already close and comes down to the amount."""
    e=sm(k/(tz+1.6)); T=(.40-.0*e,0.9491,0); C=(.66-.20*e,0.9491+.50-.14*e,-(.78-.30*e)); f=0.9491+.30*(1-float(sm((k-.2)/(tz+.5))))
    return shoot(9,C,T,36,-.05+.02*e,f,lambda X,Y:np.exp(-(((X-.44)/.42)**2+((Y-0.9491)/.16)**2))*(.35+.65*slats(X,Y,.16+k*.01,ang=-.5,p=.34)),lit=lambda X,Y:float(sm((k-tz)/.7))*.95*np.exp(-(((X-.40)/.30)**4+((Y-0.9491)/.020)**4)))
def names(k,ts):
    q=0.0010688; z=.001063; e=k/3; YN=825*q+.02; C=(.50,YN+.32-.03*e,-(.93-.04*e)); T=(.52,YN,0)
    def lit(X,Y):
        g=np.zeros_like(X)
        for bs,tt in zip(([(351,442,847)],[(702,818,799),(182,263,848)],[(478,645,844)]),ts):
            a=float(sm((k-tt)/.22))
            for x0,x1,y in bs: g=np.maximum(g,a*np.clip(np.minimum(X-(x0-(80 if y==847 else 0))*z+.006,x1*z+.006-X)/.008,0,1)*np.clip((.020-np.abs(Y-y*q))/.007,0,1))
        return g*1.05
    return shoot(9,C,T,40,.02,YN,lambda X,Y:.10+0*X,ap=12,lit=lit)
if __name__=='__main__' and len(__import__('sys').argv)>1:
    cv2.imwrite('pp.jpg',np.vstack([np.hstack([cv2.resize((im[:,:,::-1]*255).astype('uint8'),(800,450),interpolation=cv2.INTER_AREA) for im in r]) for r in ((amount(.2,1.2),amount(1.2,1.2)),(amount(2.6,1.2),amount(4.5,1.2)),(names(.6,(.2,.9,1.5)),names(2.2,(.2,.9,1.5))))]))
elif __name__=='__main__':
    cv2.imwrite('pp.jpg',np.vstack([np.hstack([cv2.resize((open_(t,6)[:,:,::-1]*255).astype('uint8'),(800,450),interpolation=cv2.INTER_AREA) for t in r]) for r in ((.6,1.3),(2.0,2.8),(4,6))]))
